import React, { Suspense, lazy, useState, useEffect } from 'react';
import type { AuthUser, PvpRoomState, TranslationDirection } from '../shared/types.js';
import { SwissHeader } from './components/SwissHeader.js';
import { SiteFooter } from './components/SiteFooter.js';
import { PasswordGate } from './components/PasswordGate.js';
import { HomeView } from './views/HomeView.js';
import { SoloView } from './views/SoloView.js';
import { PvpLobbyView } from './views/PvpLobbyView.js';
import { PvpMatchView } from './views/PvpMatchView.js';
import { HistoryView } from './views/HistoryView.js';
import {
  getAuthToken,
  removeAuthToken,
  getStoredUser,
  setStoredUser,
  getPlayerNickname,
  setPlayerNickname,
  getSpectatorId,
  getStoredTheme,
  setStoredTheme,
  getStoredDirection,
  setStoredDirection,
  clearActivePvpRoom,
  getActivePvpRoom,
  type AppTheme,
} from './utils/storage.js';
import type { PvpSocket } from './utils/pvpSocket.js';

const ReciteView = lazy(() => import('./recite/ReciteView.js'));

interface SpectateRoute {
  ticket?: string;
}

/**
 * Parse `#/pvp/<CODE>[?spectate=1&t=<ticket>]`.
 *
 * The query lives inside the hash fragment, so it never reaches the server (and
 * therefore never lands in an access log) while still being shareable as one link.
 */
function parsePvpRoute(hash: string): { roomCode: string; spectate: boolean; ticket?: string } | null {
  const raw = hash.startsWith('#') ? hash.slice(1) : hash;
  const [pathPart, queryPart = ''] = raw.split('?');
  const match = pathPart.match(/^\/pvp\/([A-Za-z0-9]+)/);
  if (!match || !match[1]) return null;

  const params = new URLSearchParams(queryPart);
  const spectateRaw = params.get('spectate');
  const spectate = spectateRaw === '1' || spectateRaw === 'true';
  return {
    roomCode: match[1].toUpperCase(),
    spectate,
    ticket: params.get('t') || undefined,
  };
}

export const App: React.FC = () => {
  const [theme, setTheme] = useState<AppTheme>(() => getStoredTheme());
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStoredUser());
  const [currentView, setCurrentView] = useState<
    'home' | 'solo' | 'pvp-lobby' | 'pvp-match' | 'history' | 'recite'
  >('home');
  /** A recitation round is focused mobile work: hide the site footer behind its fixed action bar. */
  const [reciteSessionActive, setReciteSessionActive] = useState(false);
  /**
   * Canonical paper id (`2024-translation`, `2004-cloze`, `2004-reading-2`).
   * A year alone is no longer unique now that one year has several papers.
   */
  // Empty until the player picks a paper: the homepage then defaults to the newest
  // paper of the newest bank instead of a hard-coded 2024 translation paper.
  const [selectedExamId, setSelectedExamId] = useState<string>('');
  const [direction, setDirection] = useState<TranslationDirection>(() => getStoredDirection());
  /** Direction actually used by the paper just opened (cloze/reading force en-zh). */
  const [sessionDirection, setSessionDirection] = useState<TranslationDirection>(() =>
    getStoredDirection()
  );
  const [nickname, setNickname] = useState<string>(() => getPlayerNickname());

  // Read-only spectate session (shareable link): no account required, and the
  // viewer gets a per-tab identity so watching can never collide with a player seat.
  const [spectateRoute, setSpectateRoute] = useState<SpectateRoute | null>(null);
  const spectatorId = useState<string>(() => getSpectatorId())[0];
  const isSpectateMode = spectateRoute !== null;

  // Player ID is tied to authenticated user ID for 100% online persistence
  const playerId = isSpectateMode ? spectatorId : currentUser?.id || '';

  // PVP Active State
  const [pvpState, setPvpState] = useState<{
    roomState: PvpRoomState;
    socket: PvpSocket;
  } | null>(null);
  const [initialRoomCode, setInitialRoomCode] = useState<string | undefined>();
  const [initialSpectate, setInitialSpectate] = useState<boolean>(false);
  const [autoJoinRoom, setAutoJoinRoom] = useState(false);

  // Leaving the recitation session (header/back/logout) must restore the footer.
  useEffect(() => {
    if (currentView !== 'recite') setReciteSessionActive(false);
  }, [currentView]);

  // Check auth on mount
  useEffect(() => {
    checkAuth();
    parseHashRoute();
    window.addEventListener('hashchange', parseHashRoute);
    return () => window.removeEventListener('hashchange', parseHashRoute);
  }, []);

  // Every view starts at the top. Switching from a long lobby/history page to the
  // live match used to keep the old scroll offset, hiding the active question card.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [currentView]);

  // Resume a match that was interrupted by a refresh / app switch. The room code is
  // persisted when a match starts and cleared when it truly ends.
  useEffect(() => {
    if (isAuthenticated !== true || currentView !== 'home' || isSpectateMode) return;
    if (window.location.hash.match(/#\/pvp\/[A-Za-z0-9]+/)) return;
    const activeRoom = getActivePvpRoom();
    if (!activeRoom) return;
    console.log(`[PVP] Resuming interrupted match in room ${activeRoom}`);
    setInitialRoomCode(activeRoom);
    setInitialSpectate(false);
    setAutoJoinRoom(true);
    setCurrentView('pvp-lobby');
    // Intentionally only reacts to auth resolution; navigation changes must not re-trigger.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const parseHashRoute = () => {
    const route = parsePvpRoute(window.location.hash);
    if (!route) return;
    setInitialRoomCode(route.roomCode);
    setInitialSpectate(route.spectate);
    setSpectateRoute(route.spectate ? { ticket: route.ticket } : null);
    setAutoJoinRoom(false);
    setCurrentView('pvp-lobby');
  };

  const checkAuth = async () => {
    const token = getAuthToken();
    if (!token) {
      setIsAuthenticated(false);
      return;
    }
    try {
      const res = await fetch('/api/auth/check', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        if (data.user) {
          setCurrentUser(data.user);
          setNickname(data.user.nickname);
          setStoredUser(data.user);
        }
        setIsAuthenticated(true);
      } else {
        removeAuthToken();
        setCurrentUser(null);
        setIsAuthenticated(false);
      }
    } catch {
      // In case server is temporarily restarting, keep session if token exists
      setIsAuthenticated(true);
    }
  };

  const handleToggleTheme = () => {
    const next: AppTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    setStoredTheme(next);
  };

  const handleAuthSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    setNickname(user.nickname);
    setStoredUser(user);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    if (pvpState?.socket) {
      pvpState.socket.close();
    }
    clearActivePvpRoom();
    setPvpState(null);
    setCurrentView('home');
    removeAuthToken();
    setCurrentUser(null);
    setIsAuthenticated(false);
  };

  const handleChangeNickname = async () => {
    const next = prompt('请输入新的对战与练习昵称：', nickname);
    if (next && next.trim()) {
      const trimmed = next.trim().slice(0, 20);
      setNickname(trimmed);
      setPlayerNickname(trimmed);

      // Persist to server database
      try {
        const token = getAuthToken();
        const res = await fetch('/api/user/nickname', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ nickname: trimmed }),
        });
        if (res.ok && currentUser) {
          const updatedUser = { ...currentUser, nickname: trimmed };
          setCurrentUser(updatedUser);
          setStoredUser(updatedUser);
        }
      } catch (err) {
        console.error('Failed to update nickname online:', err);
      }
    }
  };

  const handleDirectionChange = (next: TranslationDirection) => {
    setDirection(next);
    setStoredDirection(next);
  };

  const handleStartSolo = (examId: string, sessionDir: TranslationDirection) => {
    setSelectedExamId(examId);
    setSessionDirection(sessionDir);
    setCurrentView('solo');
  };

  const handleEnterPvpLobby = (examId: string, sessionDir: TranslationDirection) => {
    setSelectedExamId(examId);
    setSessionDirection(sessionDir);
    setInitialRoomCode(undefined);
    setInitialSpectate(false);
    setAutoJoinRoom(false);
    setCurrentView('pvp-lobby');
  };

  const handleStartMatch = (roomState: PvpRoomState, socket: PvpSocket) => {
    setPvpState({ roomState, socket });
    setCurrentView('pvp-match');
  };

  const handleExitMatch = () => {
    if (pvpState?.socket) {
      pvpState.socket.close();
    }
    clearActivePvpRoom();
    setPvpState(null);
    setCurrentView('home');
  };

  if (isAuthenticated === null) {
    return (
      <div className="min-h-screen flex items-center justify-center font-mono text-xs text-zinc-500">
        加载凭据中...
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-swiss-paper dark:bg-swiss-paper-dark text-swiss-black dark:text-zinc-100 font-sans swiss-grid-bg transition-colors duration-150">
      {/* Spectate links are public by design: watching never asks for an account. */}
      {!isAuthenticated && !isSpectateMode && (
        <PasswordGate onSuccess={handleAuthSuccess} />
      )}

      {currentView !== 'pvp-match' && (
        <SwissHeader
          currentView={currentView}
          onNavigate={(view) => setCurrentView(view)}
          nickname={isSpectateMode ? '观众' : nickname}
          username={currentUser?.username}
          onChangeNickname={handleChangeNickname}
          onLogout={handleLogout}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          spectatorMode={isSpectateMode}
        />
      )}

      <main className="flex-1 pb-safe">
        {/* Never mount authenticated views (or their API calls) behind the gate. */}
        {(isAuthenticated === true || isSpectateMode) && (
          <>

        {currentView === 'home' && (
          <HomeView
            direction={direction}
            onChangeDirection={handleDirectionChange}
            initialExamId={selectedExamId || undefined}
            onStartSolo={handleStartSolo}
            onEnterPvpLobby={handleEnterPvpLobby}
            onViewHistory={() => setCurrentView('history')}
            onEnterRecite={
              isAuthenticated === true && !isSpectateMode
                ? () => setCurrentView('recite')
                : undefined
            }
          />
        )}

        {currentView === 'solo' && (
          <SoloView
            examId={selectedExamId}
            direction={sessionDirection}
            onBack={() => setCurrentView('home')}
          />
        )}

        {currentView === 'pvp-lobby' && (
          <PvpLobbyView
            initialExamId={selectedExamId || undefined}
            initialDirection={direction}
            onDirectionChange={handleDirectionChange}
            playerId={playerId}
            nickname={isSpectateMode ? getPlayerNickname() : nickname}
            initialRoomCode={initialRoomCode}
            initialSpectate={initialSpectate}
            spectateTicket={spectateRoute?.ticket}
            isAuthenticated={isAuthenticated === true}
            autoJoin={autoJoinRoom}
            onBack={() => setCurrentView('home')}
            onStartMatch={handleStartMatch}
          />
        )}

        {currentView === 'pvp-match' && pvpState && (
          <PvpMatchView
            initialRoomState={pvpState.roomState}
            socket={pvpState.socket}
            playerId={playerId}
            onExit={handleExitMatch}
          />
        )}

        {currentView === 'history' && (
          <HistoryView onBack={() => setCurrentView('home')} />
        )}

        {currentView === 'recite' && (
          <Suspense
            fallback={
              <div className="mx-auto flex min-h-[50vh] max-w-3xl items-center justify-center gap-2 px-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">
                <span className="h-2 w-2 animate-pulse bg-swiss-red" />
                加载知识点背诵模块…
              </div>
            }
          >
            <ReciteView
              onBack={() => setCurrentView('home')}
              onSessionChange={setReciteSessionActive}
            />
          </Suspense>
        )}
          </>
        )}
      </main>

      {!reciteSessionActive && <SiteFooter />}
    </div>
  );
};
