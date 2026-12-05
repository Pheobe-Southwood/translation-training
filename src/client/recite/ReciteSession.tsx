import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpenCheck,
  Check,
  ChevronRight,
  Loader2,
  RefreshCw,
  RotateCcw,
  Target,
  Undo2,
  X,
} from 'lucide-react';
import type {
  ReciteAnswerResult,
  ReciteCardPrompt,
  ReciteDeck,
} from '../../shared/recite.js';
import { fetchDeck, finishSession, markAnswerUnknown, submitAnswer } from './api.js';
import { MathContent } from './MathContent.js';
import { ReciteFigures } from './ReciteFigures.js';
import { formatPercent } from './format.js';

interface ReciteSessionProps {
  subjectId: string;
  chapterId: string;
  onExit: () => void;
}

type Choice = 'known' | 'unknown';

function createId(): string {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
  } catch {
    // Fall through to the deterministic-enough fallback below.
  }
  return `r_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}

export const ReciteSession: React.FC<ReciteSessionProps> = ({
  subjectId,
  chapterId,
  onExit,
}) => {
  const [deck, setDeck] = useState<ReciteDeck | null>(null);
  const [roundCards, setRoundCards] = useState<ReciteCardPrompt[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<Choice | null>(null);
  const [answer, setAnswer] = useState<ReciteAnswerResult | null>(null);
  const [pendingChoice, setPendingChoice] = useState<Choice | null>(null);
  const [correcting, setCorrecting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [finished, setFinished] = useState(false);
  const [roundKnown, setRoundKnown] = useState(0);
  const [roundUnknown, setRoundUnknown] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);
  const [sessionId, setSessionId] = useState<string>(() => createId());

  const attemptIdRef = useRef<string | null>(null);
  const answerRef = useRef<HTMLDivElement | null>(null);
  const loadSeq = useRef(0);

  const resetCardState = useCallback(() => {
    setSelected(null);
    setAnswer(null);
    setSubmitError('');
    setCorrecting(false);
    attemptIdRef.current = null;
  }, []);

  const startRound = useCallback((cards: ReciteCardPrompt[]) => {
    setRoundCards(cards);
    setIndex(0);
    setRoundKnown(0);
    setRoundUnknown(0);
    setWrongIds([]);
    setFinished(false);
    resetCardState();
    setSessionId(createId());
  }, [resetCardState]);

  const loadDeck = useCallback(async () => {
    const seq = ++loadSeq.current;
    setLoading(true);
    setLoadError('');
    try {
      const nextDeck = await fetchDeck(subjectId, chapterId);
      if (seq !== loadSeq.current) return;
      setDeck(nextDeck);
      startRound(nextDeck.cards);
    } catch (err) {
      if (seq !== loadSeq.current) return;
      setLoadError(err instanceof Error ? err.message : '背诵内容加载失败');
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, [subjectId, chapterId, startRound]);

  useEffect(() => {
    // Entering a round from a long chapter list must start at the question top.
    window.scrollTo({ top: 0, behavior: 'auto' });
    void loadDeck();
    return () => {
      loadSeq.current += 1;
    };
  }, [loadDeck]);

  const currentCard = roundCards[index];
  const total = roundCards.length;
  const answered = roundKnown + roundUnknown;

  const handleChoose = async (choice: Choice) => {
    if (!currentCard || selected !== null || pendingChoice !== null) return;
    const known = choice === 'known';
    const attemptId = attemptIdRef.current ?? createId();
    attemptIdRef.current = attemptId;

    setPendingChoice(choice);
    setSubmitError('');
    try {
      const result = await submitAnswer({
        subjectId,
        cardId: currentCard.id,
        attemptId,
        sessionId,
        known,
      });
      setAnswer(result);
      setSelected(choice);
      if (known) {
        setRoundKnown((count) => count + 1);
      } else {
        setRoundUnknown((count) => count + 1);
        setWrongIds((ids) => (ids.includes(currentCard.id) ? ids : [...ids, currentCard.id]));
      }
      window.setTimeout(() => {
        answerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : '答题记录提交失败，请重试');
    } finally {
      setPendingChoice(null);
    }
  };

  const handleMarkUnknown = async () => {
    if (!answer || selected !== 'known' || correcting) return;
    setCorrecting(true);
    setSubmitError('');
    try {
      const result = await markAnswerUnknown(answer.attemptId);
      setAnswer(result);
      setSelected('unknown');
      setRoundKnown((count) => Math.max(0, count - 1));
      setRoundUnknown((count) => count + 1);
      setWrongIds((ids) =>
        ids.includes(result.cardId) ? ids : [...ids, result.cardId]
      );
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : '改选失败，请重试');
    } finally {
      setCorrecting(false);
    }
  };

  const handleNext = () => {
    if (selected === null) return;
    if (index + 1 < total) {
      setIndex((current) => current + 1);
      resetCardState();
      window.scrollTo({ top: 0, behavior: 'auto' });
      return;
    }

    setFinished(true);
    setSubmitError('');
    void finishSession(sessionId).catch(() => {
      // The answer rows are already saved; finishing the session is best-effort.
    });
  };

  const handleExit = () => {
    if (!finished && answered > 0) {
      const confirmed = window.confirm('退出本轮背诵？已答记录会保留在服务端。');
      if (!confirmed) return;
    }
    onExit();
  };

  const handleRestart = () => {
    if (!deck) return;
    startRound(deck.cards);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleReviewWrong = () => {
    if (!deck) return;
    const ids = new Set(wrongIds);
    const cards = deck.cards.filter((card) => ids.has(card.id));
    if (cards.length === 0) return;
    startRound(cards);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  // ---- loading / load error -------------------------------------------------

  if (loading && !deck) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-3xl flex-col items-center justify-center gap-3 px-4">
        <Loader2 className="h-6 w-6 animate-spin text-swiss-red" />
        <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">加载背诵题目中…</p>
      </div>
    );
  }

  if (loadError && !deck) {
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-3 py-8 sm:px-6">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-2 font-mono text-xs font-bold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回章节列表
        </button>
        <div className="border-2 border-rose-300 bg-rose-50 px-4 py-4 font-mono text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          <p className="font-bold">题目加载失败</p>
          <p className="mt-1 leading-5">{loadError}</p>
          <button
            type="button"
            onClick={() => void loadDeck()}
            className="mt-2 inline-flex items-center gap-1 border border-rose-400 px-2 py-1 font-bold"
          >
            <RefreshCw className="h-3 w-3" />
            重试
          </button>
        </div>
      </div>
    );
  }

  if (!deck) {
    return null;
  }

  // ---- round summary -------------------------------------------------------

  if (finished) {
    const accuracy = answered > 0 ? roundKnown / answered : 0;
    return (
      <div className="mx-auto max-w-3xl space-y-4 px-3 py-5 sm:px-6 sm:py-8">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-2 font-mono text-xs font-bold text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回章节列表
        </button>

        <div className="border-2 sm:border-4 border-swiss-black bg-white p-5 shadow-[5px_5px_0px_0px_#09090b] sm:p-7 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[5px_5px_0px_0px_#000000]">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center bg-emerald-500 text-white">
              <Check className="h-4 w-4" />
            </span>
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              ROUND COMPLETE // 本轮完成
            </span>
          </div>
          <h2 className="text-2xl font-black tracking-tight text-swiss-black dark:text-zinc-100">
            {deck.chapterTitle}
          </h2>
          <p className="mt-1 font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
            {deck.subjectName} · 共 {answered} 题
          </p>

          <div className="mt-5 grid grid-cols-3 gap-2">
            <div className="border border-zinc-200 bg-emerald-50 px-3 py-3 text-center dark:border-zinc-700 dark:bg-emerald-950/30">
              <div className="font-mono text-2xl font-black text-emerald-600 dark:text-emerald-400">
                {roundKnown}
              </div>
              <div className="mt-1 font-mono text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                知道
              </div>
            </div>
            <div className="border border-zinc-200 bg-rose-50 px-3 py-3 text-center dark:border-zinc-700 dark:bg-rose-950/30">
              <div className="font-mono text-2xl font-black text-rose-600 dark:text-rose-400">
                {roundUnknown}
              </div>
              <div className="mt-1 font-mono text-[10px] font-bold text-rose-700 dark:text-rose-300">
                不知道
              </div>
            </div>
            <div className="border border-zinc-200 bg-white px-3 py-3 text-center dark:border-zinc-700 dark:bg-zinc-900">
              <div className="font-mono text-2xl font-black text-swiss-black dark:text-zinc-100">
                {formatPercent(accuracy, answered)}
              </div>
              <div className="mt-1 font-mono text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                本轮正确率
              </div>
            </div>
          </div>

          <p className="mt-4 text-[12px] leading-6 text-zinc-600 dark:text-zinc-400">
            {roundUnknown === 0
              ? '本轮全部选择「知道」。建议稍后再来一轮，确认不是短期记忆。'
              : '没记住的知识点已经进入「待巩固」。可以只看本轮没记住的，趁热再背一遍。'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {roundUnknown > 0 ? (
            <>
              <button
                type="button"
                onClick={handleReviewWrong}
                className="flex min-h-[52px] items-center justify-center gap-2 bg-swiss-red px-4 py-3 font-mono text-xs font-bold text-white transition-colors hover:bg-rose-700 active:scale-[0.99]"
              >
                <Target className="h-4 w-4" />
                只背本轮没记住的（{roundUnknown} 题）
              </button>
              <button
                type="button"
                onClick={handleRestart}
                className="flex min-h-[52px] items-center justify-center gap-2 border-2 border-swiss-black bg-white px-4 py-3 font-mono text-xs font-bold text-swiss-black transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <RotateCcw className="h-4 w-4" />
                再背一轮全部
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleRestart}
                className="flex min-h-[52px] items-center justify-center gap-2 bg-swiss-red px-4 py-3 font-mono text-xs font-bold text-white transition-colors hover:bg-rose-700 active:scale-[0.99]"
              >
                <RotateCcw className="h-4 w-4" />
                再背一轮
              </button>
              <button
                type="button"
                onClick={onExit}
                className="flex min-h-[52px] items-center justify-center gap-2 border-2 border-swiss-black bg-white px-4 py-3 font-mono text-xs font-bold text-swiss-black transition-colors hover:bg-zinc-50 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
              >
                <ArrowLeft className="h-4 w-4" />
                返回章节列表
              </button>
            </>
          )}
        </div>

        {roundUnknown > 0 && (
          <button
            type="button"
            onClick={onExit}
            className="w-full py-2 text-center font-mono text-[11px] text-zinc-500 underline underline-offset-4 hover:text-swiss-red dark:text-zinc-400"
          >
            返回章节列表
          </button>
        )}
      </div>
    );
  }

  if (!currentCard) {
    return (
      <div className="mx-auto max-w-3xl space-y-3 px-3 py-10 text-center">
        <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">本章节暂无题目。</p>
        <button
          type="button"
          onClick={onExit}
          className="border border-zinc-300 px-3 py-2 font-mono text-xs font-bold dark:border-zinc-700"
        >
          返回章节列表
        </button>
      </div>
    );
  }

  // ---- active question -----------------------------------------------------

  const progress = total > 0 ? Math.round(((index + 1) / total) * 100) : 0;

  return (
    <div className="mx-auto min-h-[calc(100vh_-_3.5rem)] min-h-[calc(100dvh_-_3.5rem)] max-w-3xl px-3 pb-36 pt-4 sm:min-h-[calc(100vh_-_4rem)] sm:min-h-[calc(100dvh_-_4rem)] sm:px-6 sm:pb-40 sm:pt-6">
      {/* Session top bar */}
      <div className="mb-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleExit}
          className="inline-flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-2 font-mono text-xs font-bold text-zinc-700 transition-colors hover:border-swiss-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          退出
        </button>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          {deck.chapterTitle} · {index + 1}/{total}
        </span>
      </div>

      <div className="mb-4">
        <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
          <span>PROGRESS // 本轮进度</span>
          <span>
            已答 {answered} · 知道 {roundKnown} · 不知道 {roundUnknown}
          </span>
        </div>
        <div className="h-2 w-full overflow-hidden border border-zinc-300 bg-white dark:border-zinc-700 dark:bg-zinc-900">
          <div
            className="h-full bg-swiss-red transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Question cue: knowledge-point name only */}
      <div
        data-recite-card={currentCard.id}
        className="border-2 sm:border-4 border-swiss-black bg-white p-5 shadow-[4px_4px_0px_0px_#09090b] sm:p-7 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[4px_4px_0px_0px_#000000]"
      >
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            <BookOpenCheck className="h-3.5 w-3.5 text-swiss-red" />
            KNOWLEDGE POINT // 知识点
          </span>
          <span className="border border-zinc-300 px-1.5 py-0.5 font-mono text-[9px] font-bold text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
            NO. {String(index + 1).padStart(2, '0')}
          </span>
        </div>

        <div className="mb-3 flex items-start gap-2">
          <span className="mt-1 h-7 w-1.5 shrink-0 bg-swiss-red" />
          <h1 className="text-balance break-words text-[22px] font-black leading-tight tracking-tight text-swiss-black sm:text-3xl dark:text-zinc-100">
            {currentCard.title}
          </h1>
        </div>

        <p className="border-l-2 border-zinc-200 pl-3 text-[12px] leading-6 text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          先在心里默一遍这个知识点的公式、条件或结论，再选择「知道」或「不知道」。答案会在选择后公布。
        </p>
      </div>

      {/* Submit error */}
      {submitError && (
        <div className="mt-3 border border-rose-300 bg-rose-50 px-3 py-2 font-mono text-[11px] leading-5 text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          记录失败：{submitError}
          <span className="ml-1 text-rose-500">请再点一次按钮重试。</span>
        </div>
      )}

      {/* Answer reveal */}
      {selected && answer && (
        <div
          ref={answerRef}
          aria-live="polite"
          className="mt-4 scroll-mt-20 border-2 sm:border-4 border-swiss-black bg-white shadow-[4px_4px_0px_0px_#09090b] sm:p-7 p-5 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[4px_4px_0px_0px_#000000]"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 pb-3 dark:border-zinc-700">
            <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              <Check className="h-3.5 w-3.5 text-emerald-500" />
              ANSWER // 参考答案
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {selected === 'known' && (
                <button
                  type="button"
                  data-recite-action="mark-unknown"
                  onClick={() => void handleMarkUnknown()}
                  disabled={correcting}
                  className="inline-flex items-center gap-1 border border-zinc-300 bg-white px-2 py-1 font-mono text-[10px] font-bold text-zinc-600 transition-colors hover:border-swiss-red hover:text-swiss-red disabled:opacity-60 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-swiss-red dark:hover:text-swiss-red"
                >
                  {correcting ? (
                    <Loader2 className="h-3 w-3 animate-spin" />
                  ) : (
                    <Undo2 className="h-3 w-3" />
                  )}
                  {correcting ? '改选中' : '改为不知道'}
                </button>
              )}
              <span
                className={`px-2 py-0.5 font-mono text-[10px] font-black ${
                  selected === 'known'
                    ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                    : 'bg-rose-100 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                }`}
              >
                你的选择：{selected === 'known' ? '知道' : '不知道'}
              </span>
            </div>
          </div>

          <MathContent text={answer.answer} />
          <ReciteFigures figures={answer.figures} />
          <p className="mt-2 font-mono text-[9px] text-zinc-400 dark:text-zinc-500 sm:hidden">
            长公式可左右滑动查看 →
          </p>

          <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 border-t border-zinc-100 pt-3 font-mono text-[10px] text-zinc-400 dark:border-zinc-800 dark:text-zinc-500">
            <span>本题累计：答 {answer.cardState.attempts} 次</span>
            <span>知道 {answer.cardState.knownCount} 次</span>
            <span>不知道 {answer.cardState.unknownCount} 次</span>
            <span>章节正确率 {formatPercent(answer.chapterStats.accuracy, answer.chapterStats.attempts)}</span>
          </div>
        </div>
      )}

      {/* Fixed action bar: thumb-reachable on phones */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-2 border-swiss-black bg-swiss-paper/95 backdrop-blur-sm dark:border-zinc-700 dark:bg-swiss-paper-dark/95">
        <div className="mx-auto max-w-3xl px-3 pb-safe pt-3 sm:px-6">
          {selected ? (
            <button
              type="button"
              onClick={handleNext}
              disabled={correcting}
              className="flex min-h-[56px] w-full items-center justify-center gap-2 bg-swiss-black px-4 py-3 font-mono text-sm font-black text-white transition-colors hover:bg-swiss-red active:scale-[0.99] disabled:opacity-60 dark:bg-zinc-100 dark:text-swiss-black dark:hover:bg-swiss-red dark:hover:text-white"
            >
              {index + 1 < total ? '下一题' : '完成本轮'}
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  data-recite-action="unknown"
                  onClick={() => void handleChoose('unknown')}
                  disabled={pendingChoice !== null}
                  className="flex min-h-[56px] items-center justify-center gap-2 border-2 border-rose-500 bg-white px-3 py-3 font-mono text-sm font-black text-rose-600 transition-colors hover:bg-rose-50 active:scale-[0.99] disabled:opacity-60 dark:border-rose-500 dark:bg-zinc-900 dark:text-rose-400 dark:hover:bg-rose-950/30"
                >
                  {pendingChoice === 'unknown' ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <X className="h-5 w-5" />
                  )}
                  {pendingChoice === 'unknown' ? '记录中' : '不知道'}
                </button>
                <button
                  type="button"
                  data-recite-action="known"
                  onClick={() => void handleChoose('known')}
                  disabled={pendingChoice !== null}
                  className="flex min-h-[56px] items-center justify-center gap-2 border-2 border-emerald-600 bg-emerald-600 px-3 py-3 font-mono text-sm font-black text-white transition-colors hover:bg-emerald-700 active:scale-[0.99] disabled:opacity-60 dark:border-emerald-500 dark:bg-emerald-600 dark:hover:bg-emerald-700"
                >
                  {pendingChoice === 'known' ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Check className="h-5 w-5" />
                  )}
                  {pendingChoice === 'known' ? '记录中' : '知道'}
                </button>
              </div>
              <p className="mt-2 text-center font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                按真实记忆自评 · 选择后立即公布答案
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
