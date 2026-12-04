import React, { useState } from 'react';
import { ReciteHome } from './ReciteHome.js';
import { ReciteSession } from './ReciteSession.js';

type ReciteRoute =
  | { kind: 'home'; subjectId?: string }
  | { kind: 'session'; subjectId: string; chapterId: string };

interface ReciteViewProps {
  onBack: () => void;
  /** Lets the app hide the site footer while the fixed answer bar is on screen. */
  onSessionChange?: (active: boolean) => void;
}

/**
 * Lazy-loaded entry point for the 知识点背诵 module.
 *
 * Keeping the whole feature behind a dynamic import means KaTeX, the answer
 * renderer and the recitation views are only downloaded when a signed-in user
 * actually opens the entry.
 */
export const ReciteView: React.FC<ReciteViewProps> = ({ onBack, onSessionChange }) => {
  const [route, setRoute] = useState<ReciteRoute>({ kind: 'home' });

  if (route.kind === 'session') {
    return (
      <ReciteSession
        key={`${route.subjectId}:${route.chapterId}`}
        subjectId={route.subjectId}
        chapterId={route.chapterId}
        onExit={() => {
          setRoute({ kind: 'home', subjectId: route.subjectId });
          onSessionChange?.(false);
        }}
      />
    );
  }

  return (
    <ReciteHome
      initialSubjectId={route.subjectId}
      onBack={() => {
        onSessionChange?.(false);
        onBack();
      }}
      onStartChapter={(subjectId, chapterId) => {
        setRoute({ kind: 'session', subjectId, chapterId });
        onSessionChange?.(true);
      }}
    />
  );
};

export default ReciteView;
