import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Loader2,
  RefreshCw,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import type { ReciteSubjectDetail, ReciteSubjectSummary } from '../../shared/recite.js';
import { fetchSubjectDetail, fetchSubjects } from './api.js';
import { formatDateTime, formatPercent, formatShortDate } from './format.js';

interface ReciteHomeProps {
  /** Subject to reopen after leaving a chapter; falls back to the first available. */
  initialSubjectId?: string;
  onBack: () => void;
  onStartChapter: (subjectId: string, chapterId: string) => void;
}

function StatTile({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent?: 'red' | 'green' | 'amber';
}) {
  const accentClass =
    accent === 'red'
      ? 'text-swiss-red'
      : accent === 'green'
        ? 'text-emerald-600 dark:text-emerald-400'
        : accent === 'amber'
          ? 'text-amber-600 dark:text-amber-400'
          : 'text-swiss-black dark:text-zinc-100';

  return (
    <div className="border border-zinc-200 bg-white px-3 py-3 dark:border-zinc-700 dark:bg-zinc-900">
      <div className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
        {label}
      </div>
      <div className={`mt-1.5 font-mono text-2xl font-black leading-none ${accentClass}`}>{value}</div>
      <div className="mt-1.5 font-mono text-[10px] leading-4 text-zinc-400 dark:text-zinc-500">{hint}</div>
    </div>
  );
}

export const ReciteHome: React.FC<ReciteHomeProps> = ({
  initialSubjectId,
  onBack,
  onStartChapter,
}) => {
  const [subjects, setSubjects] = useState<ReciteSubjectSummary[]>([]);
  const [activeSubjectId, setActiveSubjectId] = useState('');
  const [detail, setDetail] = useState<ReciteSubjectDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const loadSeq = useRef(0);

  const loadDetail = useCallback(async (subjectId: string) => {
    const seq = ++loadSeq.current;
    setLoading(true);
    setError('');
    try {
      const nextDetail = await fetchSubjectDetail(subjectId);
      if (seq !== loadSeq.current) return;
      setDetail(nextDetail);
      setActiveSubjectId(subjectId);
    } catch (err) {
      if (seq !== loadSeq.current) return;
      setError(err instanceof Error ? err.message : '背诵内容加载失败');
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, []);

  const load = useCallback(async (preferredSubjectId?: string) => {
    const seq = ++loadSeq.current;
    setLoading(true);
    setError('');
    try {
      const nextSubjects = await fetchSubjects();
      if (seq !== loadSeq.current) return;
      setSubjects(nextSubjects);
      const preferred = preferredSubjectId
        ? nextSubjects.find(
            (item) => item.id === preferredSubjectId && item.status === 'available'
          )
        : undefined;
      const firstAvailable =
        preferred ??
        nextSubjects.find((subject) => subject.status === 'available') ??
        nextSubjects.find((subject) => subject.status === 'coming-soon');
      if (!firstAvailable) {
        setDetail(null);
        setLoading(false);
        return;
      }
      const nextDetail = await fetchSubjectDetail(firstAvailable.id);
      if (seq !== loadSeq.current) return;
      setActiveSubjectId(firstAvailable.id);
      setDetail(nextDetail);
    } catch (err) {
      if (seq !== loadSeq.current) return;
      setError(err instanceof Error ? err.message : '背诵内容加载失败');
    } finally {
      if (seq === loadSeq.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    void load(initialSubjectId);
    return () => {
      // Invalidate any in-flight request when the view unmounts.
      loadSeq.current += 1;
    };
  }, [initialSubjectId, load]);

  const subject = detail?.subject;
  const stats = subject?.stats;
  const chapters = detail?.chapters ?? [];
  const sessions = detail?.recentSessions ?? [];

  return (
    <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 sm:py-8 space-y-4 sm:space-y-6">
      {/* Top bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1.5 border border-zinc-300 bg-white px-3 py-2 font-mono text-xs font-bold text-zinc-700 transition-colors hover:border-swiss-black dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-400"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          返回题库首页
        </button>
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500">
          RECITATION // 背诵
        </span>
      </div>

      {/* Hero */}
      <div className="border-2 sm:border-4 border-swiss-black bg-white p-4 shadow-[4px_4px_0px_0px_#09090b] sm:p-6 dark:border-zinc-700 dark:bg-zinc-900 dark:shadow-[4px_4px_0px_0px_#000000]">
        <div className="mb-2 flex flex-wrap items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center bg-swiss-red text-white">
            <BookMarked className="h-3.5 w-3.5" />
          </span>
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
            KNOWLEDGE POINT RECITATION // 知识点背诵入口
          </span>
          <span className="border border-swiss-red px-1.5 py-0.5 font-mono text-[9px] font-black uppercase text-swiss-red">
            NEW
          </span>
        </div>
        <h1 className="text-2xl font-black tracking-tight text-swiss-black sm:text-3xl dark:text-zinc-100">
          {subject?.name ?? '知识点背诵'}
          <span className="ml-2 text-base font-bold text-swiss-red sm:text-lg">· 先自问，再看答案</span>
        </h1>
        <p className="mt-2 text-[12px] leading-6 text-zinc-600 sm:text-xs dark:text-zinc-400">
          {subject?.description ??
            '把公式与结论拆成章节和知识点。题目只显示知识点名称，不显示公式；选择「知道 / 不知道」后立即公布答案，并把自评记录保存在服务端。'}
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5 font-mono text-[10px] font-bold">
          <span className="border border-zinc-300 px-2 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            手机端优先
          </span>
          <span className="border border-zinc-300 px-2 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            自评正确率
          </span>
          <span className="border border-zinc-300 px-2 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            服务端保存
          </span>
          <span className="border border-zinc-300 px-2 py-1 text-zinc-600 dark:border-zinc-700 dark:text-zinc-300">
            {subject?.examLabel ?? '考研 / 期末复习'}
          </span>
        </div>
      </div>

      {/* Subject switcher (signals + bioelectronics + DSP, extensible) */}
      <div className="border-2 border-swiss-black bg-white dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2 border-b-2 border-swiss-black px-4 py-3 dark:border-zinc-700">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-600 dark:text-zinc-300">
            SUBJECT // 科目
          </span>
          <span className="font-mono text-[10px] font-bold text-zinc-400 dark:text-zinc-500">
            {subjects.length} 个科目
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3">
          {subjects.map((item, index) => {
            const active = item.id === activeSubjectId;
            const comingSoon = item.status !== 'available';
            return (
              <button
                key={item.id}
                type="button"
                data-recite-subject={item.id}
                disabled={comingSoon}
                onClick={() => {
                  if (!comingSoon && item.id !== activeSubjectId) void loadDetail(item.id);
                }}
                className={`flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                  index > 0 ? 'border-t-2 sm:border-t-0 sm:border-l-2' : ''
                } border-swiss-black dark:border-zinc-700 ${
                  active
                    ? 'bg-swiss-black text-white dark:bg-zinc-100 dark:text-swiss-black'
                    : comingSoon
                      ? 'cursor-not-allowed bg-zinc-50 text-zinc-400 dark:bg-zinc-900 dark:text-zinc-500'
                      : 'bg-white text-swiss-black hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800'
                }`}
              >
                <span className="min-w-0">
                  <span className="block font-mono text-[9px] font-bold uppercase tracking-widest opacity-60">
                    SUBJECT {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-black">{item.name}</span>
                  <span className="mt-0.5 block truncate font-mono text-[10px] opacity-70">
                    {comingSoon ? '即将上线' : `${item.chapterCount} 章 · ${item.cardCount} 个知识点`}
                  </span>
                </span>
                {comingSoon ? (
                  <span className="shrink-0 border border-zinc-300 px-1.5 py-0.5 font-mono text-[9px] font-bold text-zinc-400 dark:border-zinc-700">
                    SOON
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 opacity-60" />
                )}
              </button>
            );
          })}
          {subjects.length === 0 && !loading && (
            <div className="px-4 py-4 font-mono text-xs text-zinc-500 dark:text-zinc-400">
              暂无可用科目。
            </div>
          )}
          {subjects.length > 0 && subjects.length < 2 && (
            <div className="flex items-center justify-between gap-3 border-t-2 border-swiss-black bg-zinc-50 px-4 py-3 dark:border-zinc-700 dark:bg-zinc-950/40 sm:border-l-2 sm:border-t-0">
              <span className="font-mono text-[10px] leading-4 text-zinc-500 dark:text-zinc-400">
                更多科目接入中
              </span>
              <span className="font-mono text-[9px] font-bold text-zinc-400 dark:text-zinc-500">
                SOON
              </span>
            </div>
          )}
        </div>
      </div>

      {loading && !detail && (
        <div className="flex items-center justify-center gap-2 border-2 border-dashed border-zinc-300 py-12 font-mono text-xs text-zinc-500 dark:border-zinc-700 dark:text-zinc-400">
          <Loader2 className="h-4 w-4 animate-spin" />
          加载背诵内容中…
        </div>
      )}

      {error && (
        <div className="border-2 border-rose-300 bg-rose-50 px-4 py-4 font-mono text-xs text-rose-700 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-300">
          <div className="flex items-start gap-2">
            <CircleHelp className="mt-0.5 h-4 w-4 shrink-0" />
            <div className="min-w-0">
              <p className="font-bold">加载失败</p>
              <p className="mt-1 leading-5">{error}</p>
              <button
                type="button"
                onClick={() => void load()}
                className="mt-2 inline-flex items-center gap-1 border border-rose-400 px-2 py-1 font-bold hover:bg-rose-100 dark:hover:bg-rose-950"
              >
                <RefreshCw className="h-3 w-3" />
                重新加载
              </button>
            </div>
          </div>
        </div>
      )}

      {detail && subject && stats && (
        <>
          {/* Overall stats */}
          <div className="border-2 border-swiss-black bg-white p-4 dark:border-zinc-700 dark:bg-zinc-900">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-zinc-600 dark:text-zinc-300">
                <TrendingUp className="h-3.5 w-3.5 text-swiss-red" />
                MY STATS // 我的背诵数据
              </span>
              <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                {stats.lastStudiedAt ? `最近 ${formatDateTime(stats.lastStudiedAt)}` : '尚无记录'}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              <StatTile
                label="正确率"
                value={formatPercent(stats.accuracy, stats.attempts)}
                hint="选择「知道」占比"
                accent="red"
              />
              <StatTile
                label="已掌握"
                value={`${stats.masteredCards}/${stats.cardCount}`}
                hint="最近一次选择知道"
                accent="green"
              />
              <StatTile
                label="待巩固"
                value={`${stats.reviewCards}`}
                hint="最近一次选择不知道"
                accent="amber"
              />
              <StatTile
                label="累计答题"
                value={`${stats.attempts}`}
                hint={`覆盖 ${stats.attemptedCards} 个知识点`}
              />
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
              <div
                className="h-full bg-swiss-red transition-all duration-500"
                style={{
                  width: `${stats.cardCount > 0 ? Math.round((stats.masteredCards / stats.cardCount) * 100) : 0}%`,
                }}
              />
            </div>
            <p className="mt-2 font-mono text-[10px] leading-4 text-zinc-400 dark:text-zinc-500">
              正确率 = 选择「知道」的累计次数 / 累计答题次数；先自评，再核对答案。
            </p>
          </div>

          {/* Chapter list */}
          <div>
            <div className="mb-2 flex items-end justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-mono text-sm font-black uppercase tracking-wider text-swiss-black dark:text-zinc-100">
                <Target className="h-4 w-4 text-swiss-red" />
                章节背诵
              </h2>
              <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                {chapters.length} 章 · {stats.cardCount} 个知识点
              </span>
            </div>
            <div className="space-y-2">
              {chapters.map((chapter) => {
                const progress =
                  chapter.cardCount > 0
                    ? Math.round((chapter.stats.masteredCards / chapter.cardCount) * 100)
                    : 0;
                const started = chapter.stats.attemptedCards > 0;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    data-recite-chapter={chapter.id}
                    onClick={() => onStartChapter(subject.id, chapter.id)}
                    className="group w-full border-2 border-swiss-black bg-white px-3 py-3 text-left transition-colors hover:border-swiss-red active:scale-[0.995] sm:px-4 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-swiss-red"
                  >
                    <div className="flex items-center gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center border-2 border-swiss-black bg-swiss-paper font-mono text-sm font-black text-swiss-black dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100">
                        {String(chapter.index).padStart(2, '0')}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                          <span className="text-sm font-black text-swiss-black sm:text-base dark:text-zinc-100">
                            {chapter.title}
                          </span>
                          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                            {chapter.cardCount} 题
                          </span>
                        </span>
                        <span className="mt-0.5 block truncate font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                          {chapter.subtitle}
                        </span>
                        <span className="mt-2 flex items-center gap-2">
                          <span className="h-1.5 flex-1 overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                            <span
                              className="block h-full bg-emerald-500 transition-all duration-500"
                              style={{ width: `${progress}%` }}
                            />
                          </span>
                          <span className="shrink-0 font-mono text-[10px] font-bold text-zinc-500 dark:text-zinc-400">
                            {started
                              ? `掌握 ${chapter.stats.masteredCards}/${chapter.cardCount} · ${formatPercent(
                                  chapter.stats.accuracy,
                                  chapter.stats.attempts
                                )}`
                              : '未开始'}
                          </span>
                        </span>
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-400 transition-transform group-hover:translate-x-0.5 group-hover:text-swiss-red" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Recent sessions */}
          <div>
            <div className="mb-2 flex items-end justify-between gap-2">
              <h2 className="flex items-center gap-1.5 font-mono text-sm font-black uppercase tracking-wider text-swiss-black dark:text-zinc-100">
                <Sparkles className="h-4 w-4 text-swiss-red" />
                最近背诵记录
              </h2>
              <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                服务端保存
              </span>
            </div>
            {sessions.length === 0 ? (
              <div className="border border-dashed border-zinc-300 bg-white px-4 py-5 font-mono text-xs leading-5 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                完成一轮背诵后，这里会显示每一轮的章节、题数与正确率。
              </div>
            ) : (
              <div className="divide-y divide-zinc-200 border-2 border-swiss-black bg-white dark:divide-zinc-800 dark:border-zinc-700 dark:bg-zinc-900">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                        <span className="truncate text-xs font-bold text-swiss-black dark:text-zinc-100">
                          {session.chapterTitle}
                        </span>
                        <span className="font-mono text-[9px] text-zinc-400 dark:text-zinc-500">
                          {formatShortDate(session.startedAt)}
                        </span>
                      </div>
                      <div className="mt-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400">
                        答 {session.answeredCount} 题 · 知道 {session.knownCount} 题
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="font-mono text-base font-black text-swiss-black dark:text-zinc-100">
                        {formatPercent(session.accuracy, session.answeredCount)}
                      </div>
                      <div className="font-mono text-[9px] text-zinc-400 dark:text-zinc-500">
                        {session.completedAt ? '已完成' : '未完成'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Attribution / disclaimer */}
          <div className="border border-zinc-300 bg-zinc-50 px-3 py-3 font-mono text-[10px] leading-5 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
            <p>
              <span className="font-bold text-zinc-700 dark:text-zinc-300">内容说明 // </span>
              {subject.sourceNote ??
                '本模块用于个人背诵自测，答案仅供参考；如涉版权请联系站点邮箱删除。'}
            </p>
            <p className="mt-1">
              本功能与翻译练习、PVP 对战相互独立；登录后可访问，答题记录仅属于当前账号。
            </p>
          </div>
        </>
      )}

      {!loading && !detail && !error && (
        <div className="flex flex-col items-center gap-2 border-2 border-dashed border-zinc-300 py-12 text-center dark:border-zinc-700">
          <CheckCircle2 className="h-6 w-6 text-zinc-300 dark:text-zinc-600" />
          <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
            暂无可背诵的科目，请稍后再试。
          </p>
          <button
            type="button"
            onClick={onBack}
            className="mt-1 inline-flex items-center gap-1 border border-zinc-300 px-3 py-2 font-mono text-xs font-bold dark:border-zinc-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回题库首页
          </button>
        </div>
      )}

      {/* Keep the CTA obvious on long pages */}
      {detail && subject && (
        <div className="flex items-center justify-between gap-2 border-t border-dashed border-zinc-300 pt-3 dark:border-zinc-700">
          <span className="font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
            选择一个章节开始本轮背诵
          </span>
          <button
            type="button"
            onClick={() => {
              const firstChapter = chapters[0];
              if (firstChapter) onStartChapter(subject.id, firstChapter.id);
            }}
            className="inline-flex items-center gap-1.5 bg-swiss-black px-3 py-2 font-mono text-xs font-bold text-white transition-colors hover:bg-swiss-red dark:bg-zinc-100 dark:text-swiss-black dark:hover:bg-swiss-red dark:hover:text-white"
          >
            从第一章开始
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
