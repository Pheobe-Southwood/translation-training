import type {
  ReciteAnswerRequest,
  ReciteAnswerResult,
  ReciteCardContent,
  ReciteCardPrompt,
  ReciteCardState,
  ReciteChapterSummary,
  ReciteDeck,
  ReciteSessionSummary,
  ReciteStats,
  ReciteSubjectDetail,
  ReciteSubjectSummary,
} from '../../shared/recite.js';
import {
  ReciteBankUnavailableError,
  countCards,
  findCard,
  findChapter,
  findSubject,
  listSubjects,
} from './bank.js';
import {
  ReciteAttemptConflictError,
  reciteStore,
  type ReciteCardStateRow,
  type ReciteSessionRow,
} from './store.js';

export class ReciteNotFoundError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReciteNotFoundError';
  }
}

export class ReciteBadRequestError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReciteBadRequestError';
  }
}

export class ReciteConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReciteConflictError';
  }
}

export { ReciteBankUnavailableError };

const ID_PATTERN = /^[A-Za-z0-9_-]{8,80}$/;
const RECENT_SESSION_LIMIT = 8;

function flattenCards(subjectId: string, chapterId?: string): ReciteCardContent[] {
  const subject = findSubject(subjectId);
  if (!subject) return [];
  const chapters = chapterId
    ? subject.chapters.filter((chapter) => chapter.id === chapterId)
    : subject.chapters;
  return chapters.flatMap((chapter) => chapter.cards);
}

function emptyStats(cardCount: number): ReciteStats {
  return {
    cardCount,
    attemptedCards: 0,
    masteredCards: 0,
    reviewCards: 0,
    attempts: 0,
    knownAttempts: 0,
    accuracy: 0,
    lastStudiedAt: null,
  };
}

/** Aggregate one set of cards from the per-card latest state. */
function buildStats(
  cards: ReciteCardContent[],
  stateByCardId: Map<string, ReciteCardStateRow>
): ReciteStats {
  const stats = emptyStats(cards.length);
  for (const card of cards) {
    const state = stateByCardId.get(card.id);
    if (!state) continue;
    stats.attemptedCards += 1;
    if (state.last_known === 1) stats.masteredCards += 1;
    else stats.reviewCards += 1;
    stats.attempts += state.attempts;
    stats.knownAttempts += state.known_count;
    if (stats.lastStudiedAt === null || state.last_answered_at > stats.lastStudiedAt) {
      stats.lastStudiedAt = state.last_answered_at;
    }
  }
  stats.accuracy = stats.attempts > 0 ? stats.knownAttempts / stats.attempts : 0;
  return stats;
}

function statesFor(
  userId: string,
  subjectId: string
): Map<string, ReciteCardStateRow> {
  return new Map(
    reciteStore.getCardStates(userId, subjectId).map((state) => [state.card_id, state])
  );
}

function subjectSummary(userId: string, subjectId: string): ReciteSubjectSummary {
  const subject = findSubject(subjectId);
  if (!subject) throw new ReciteNotFoundError('科目不存在');
  const states = statesFor(userId, subject.id);
  return {
    id: subject.id,
    name: subject.name,
    subtitle: subject.subtitle,
    description: subject.description,
    examLabel: subject.examLabel,
    status: subject.status,
    sourceNote: subject.sourceNote,
    chapterCount: subject.chapters.length,
    cardCount: countCards(subject),
    stats: buildStats(flattenCards(subject.id), states),
  };
}

function chapterSummaries(
  userId: string,
  subjectId: string
): ReciteChapterSummary[] {
  const subject = findSubject(subjectId);
  if (!subject) throw new ReciteNotFoundError('科目不存在');
  const states = statesFor(userId, subject.id);
  return subject.chapters.map((chapter) => ({
    id: chapter.id,
    index: chapter.index,
    title: chapter.title,
    subtitle: chapter.subtitle,
    cardCount: chapter.cards.length,
    stats: buildStats(chapter.cards, states),
  }));
}

function sessionSummary(row: ReciteSessionRow): ReciteSessionSummary {
  const subject = findSubject(row.subject_id);
  const chapter = subject?.chapters.find((item) => item.id === row.chapter_id);
  const accuracy = row.answered_count > 0 ? row.known_count / row.answered_count : 0;
  return {
    id: row.id,
    chapterId: row.chapter_id,
    chapterTitle: chapter?.title || '章节已下线',
    startedAt: row.started_at,
    completedAt: row.completed_at,
    answeredCount: row.answered_count,
    knownCount: row.known_count,
    accuracy,
  };
}

function cardState(row: ReciteCardStateRow | null): ReciteCardState {
  if (!row) {
    return {
      lastKnown: false,
      attempts: 0,
      knownCount: 0,
      unknownCount: 0,
      lastAnsweredAt: 0,
    };
  }
  return {
    lastKnown: row.last_known === 1,
    attempts: row.attempts,
    knownCount: row.known_count,
    unknownCount: row.unknown_count,
    lastAnsweredAt: row.last_answered_at,
  };
}

// --- Public service API ----------------------------------------------------

export function listSubjectSummaries(userId: string): ReciteSubjectSummary[] {
  return listSubjects().map((subject) => subjectSummary(userId, subject.id));
}

export function getSubjectDetail(userId: string, subjectId: string): ReciteSubjectDetail {
  const subject = subjectSummary(userId, subjectId);
  const recentSessions = reciteStore
    .getSessions(userId, subjectId, RECENT_SESSION_LIMIT)
    .map(sessionSummary);
  return {
    subject,
    chapters: chapterSummaries(userId, subjectId),
    recentSessions,
  };
}

export function getDeck(userId: string, subjectId: string, chapterId: string): ReciteDeck {
  const chapterRef = findChapter(subjectId, chapterId);
  if (!chapterRef) throw new ReciteNotFoundError('章节不存在');

  const states = statesFor(userId, subjectId);
  const cards: ReciteCardPrompt[] = chapterRef.chapter.cards.map((card) => ({
    id: card.id,
    title: card.title,
  }));

  return {
    subjectId: chapterRef.subject.id,
    subjectName: chapterRef.subject.name,
    chapterId: chapterRef.chapter.id,
    chapterTitle: chapterRef.chapter.title,
    cards,
    stats: buildStats(chapterRef.chapter.cards, states),
  };
}

function validateAnswerInput(input: ReciteAnswerRequest): void {
  if (!input || typeof input !== 'object') {
    throw new ReciteBadRequestError('答题参数无效');
  }
  if (typeof input.subjectId !== 'string' || !input.subjectId.trim()) {
    throw new ReciteBadRequestError('缺少科目 id');
  }
  if (typeof input.cardId !== 'string' || !input.cardId.trim()) {
    throw new ReciteBadRequestError('缺少知识点 id');
  }
  if (typeof input.known !== 'boolean') {
    throw new ReciteBadRequestError('known 必须为布尔值');
  }
  if (typeof input.attemptId !== 'string' || !ID_PATTERN.test(input.attemptId)) {
    throw new ReciteBadRequestError('attemptId 格式无效');
  }
  if (typeof input.sessionId !== 'string' || !ID_PATTERN.test(input.sessionId)) {
    throw new ReciteBadRequestError('sessionId 格式无效');
  }
}

type FoundCard = NonNullable<ReturnType<typeof findCard>>;

function buildAnswerResult(
  userId: string,
  ref: FoundCard,
  attemptId: string,
  sessionRow: ReciteSessionRow
): ReciteAnswerResult {
  const states = statesFor(userId, ref.subject.id);
  const thisCardState = reciteStore.getCardState(userId, ref.card.id);
  const chapterStats = buildStats(ref.chapter.cards, states);
  const subjectStats = buildStats(flattenCards(ref.subject.id), states);

  return {
    attemptId,
    cardId: ref.card.id,
    answer: ref.card.answer,
    figures: ref.card.figures ?? [],
    cardState: cardState(thisCardState),
    chapterStats,
    subjectStats,
    session: {
      id: sessionRow.id,
      answeredCount: sessionRow.answered_count,
      knownCount: sessionRow.known_count,
    },
  };
}

export function answer(
  userId: string,
  input: ReciteAnswerRequest
): ReciteAnswerResult {
  validateAnswerInput(input);
  const ref = findCard(input.subjectId, input.cardId);
  if (!ref) throw new ReciteNotFoundError('知识点不存在');

  let sessionRow: ReciteSessionRow;
  try {
    sessionRow = reciteStore.recordAttempt(userId, input, ref.chapter.id, Date.now()).session;
  } catch (err) {
    if (err instanceof ReciteAttemptConflictError) {
      throw new ReciteConflictError(err.message);
    }
    throw err;
  }

  return buildAnswerResult(userId, ref, input.attemptId, sessionRow);
}

/**
 * Change one already recorded “知道” answer to “不知道”.
 *
 * The original attempt is corrected in place, so it must not increase the
 * attempt count. Unknown answers are a no-op, which makes the endpoint safe to
 * retry after a lost response.
 */
export function markAnswerUnknown(userId: string, attemptId: string): ReciteAnswerResult {
  if (typeof attemptId !== 'string' || !ID_PATTERN.test(attemptId)) {
    throw new ReciteBadRequestError('attemptId 格式无效');
  }
  const attempt = reciteStore.getAttempt(userId, attemptId);
  if (!attempt) throw new ReciteNotFoundError('答题记录不存在');
  const ref = findCard(attempt.subject_id, attempt.card_id);
  if (!ref) throw new ReciteNotFoundError('知识点不存在');

  const updated = reciteStore.markAttemptUnknown(userId, attemptId, Date.now());
  if (!updated) throw new ReciteNotFoundError('答题记录不存在');
  const sessionRow = reciteStore.getSession(userId, attempt.session_id);
  if (!sessionRow) throw new ReciteNotFoundError('背诵会话不存在');
  return buildAnswerResult(userId, ref, attemptId, sessionRow);
}

export function finishSession(userId: string, sessionId: string): ReciteSessionSummary {
  if (typeof sessionId !== 'string' || !ID_PATTERN.test(sessionId)) {
    throw new ReciteBadRequestError('sessionId 格式无效');
  }
  const row = reciteStore.finishSession(userId, sessionId);
  if (!row) throw new ReciteNotFoundError('背诵会话不存在');
  return sessionSummary(row);
}

/** Everything the operator stores for one account, including recitation data. */
export function exportUserData(userId: string) {
  const exported = reciteStore.exportUser(userId);
  const decorate = (row: Record<string, unknown>) => {
    const subjectId = String(row.subject_id ?? '');
    const chapterId = String(row.chapter_id ?? '');
    const cardId = String(row.card_id ?? '');
    const subject = subjectId ? findSubject(subjectId) : undefined;
    const chapter = subject?.chapters.find((item) => item.id === chapterId);
    const card = chapter?.cards.find((item) => item.id === cardId);
    return {
      ...row,
      subjectName: subject?.name,
      chapterTitle: chapter?.title,
      cardTitle: card?.title,
    };
  };

  return {
    summary: Object.fromEntries(
      listSubjects().map((subject) => [subject.id, subjectSummary(userId, subject.id)])
    ),
    attempts: exported.attempts.map(decorate),
    sessions: exported.sessions.map(decorate),
    cardStates: exported.cardStates.map(decorate),
    notes:
      'recitation 数据包含知识点背诵的自评记录、会话与统计来源；答案内容不随导出返回。',
  };
}
