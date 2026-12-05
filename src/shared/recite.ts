/**
 * Shared contract for the 知识点背诵 (recitation) module.
 *
 * The module is deliberately independent of the translation / PVP feature:
 * it has its own content bank, tables, routes and client bundle, and only
 * reuses the site's login session. These types are the single contract
 * between the API, the content bank and the mobile client.
 */

export type ReciteSubjectStatus = 'available' | 'coming-soon';

/**
 * One illustration attached to a revealed answer. `src` is a public path such
 * as `/recite/signals/convolution-rectangles.webp`; the asset is served by the
 * same site, never by a third-party host.
 */
export interface ReciteFigure {
  src: string;
  alt: string;
  caption?: string;
}

/** One memorisation card: the cue is the title, the answer is revealed later. */
export interface ReciteCardContent {
  id: string;
  /** Knowledge-point name only — formulas / key facts must never leak here. */
  title: string;
  /** Markdown-lite: paragraphs, `- ` bullets, `> ` notes and `$...$` / `$$...$$` math. */
  answer: string;
  /** Diagrams from the source handout, shown only together with the answer. */
  figures?: ReciteFigure[];
}

export interface ReciteChapterContent {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  cards: ReciteCardContent[];
}

export interface ReciteSubjectContent {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  examLabel: string;
  status: ReciteSubjectStatus;
  /**
   * Whether every answer must contain at least one `$...$` formula.
   * Defaults to true; text-heavy subjects may opt out.
   */
  requiresMathInAnswers?: boolean;
  /** Public attribution / provenance note shown at the bottom of the subject page. */
  sourceNote?: string;
  chapters: ReciteChapterContent[];
}

/** Aggregate self-assessment numbers for a subject, a chapter or the current deck. */
export interface ReciteStats {
  cardCount: number;
  /** Cards with at least one recorded answer. */
  attemptedCards: number;
  /** Cards whose latest self-assessment was “知道”. */
  masteredCards: number;
  /** Cards whose latest self-assessment was “不知道”. */
  reviewCards: number;
  attempts: number;
  knownAttempts: number;
  /** `knownAttempts / attempts`, 0 when there are no attempts. */
  accuracy: number;
  lastStudiedAt: number | null;
}

export interface ReciteSubjectSummary {
  id: string;
  name: string;
  subtitle: string;
  description: string;
  examLabel: string;
  status: ReciteSubjectStatus;
  sourceNote?: string;
  chapterCount: number;
  cardCount: number;
  stats: ReciteStats;
}

export interface ReciteChapterSummary {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  cardCount: number;
  stats: ReciteStats;
}

export interface ReciteSessionSummary {
  id: string;
  chapterId: string;
  chapterTitle: string;
  startedAt: number;
  completedAt: number | null;
  answeredCount: number;
  knownCount: number;
  accuracy: number;
}

export interface ReciteSubjectDetail {
  subject: ReciteSubjectSummary;
  chapters: ReciteChapterSummary[];
  recentSessions: ReciteSessionSummary[];
}

/** A card as shown before the user self-assesses; the answer is absent by design. */
export interface ReciteCardPrompt {
  id: string;
  title: string;
}

export interface ReciteDeck {
  subjectId: string;
  subjectName: string;
  chapterId: string;
  chapterTitle: string;
  cards: ReciteCardPrompt[];
  stats: ReciteStats;
}

export interface ReciteCardState {
  lastKnown: boolean;
  attempts: number;
  knownCount: number;
  unknownCount: number;
  lastAnsweredAt: number;
}

export interface ReciteSessionProgress {
  id: string;
  answeredCount: number;
  knownCount: number;
}

/** Revealed after an answer is recorded; the answer never appears in a deck payload. */
export interface ReciteAnswerResult {
  /** The attempt that produced this result; used to correct a known answer. */
  attemptId: string;
  cardId: string;
  answer: string;
  /** Figures are part of the revealed answer, not the deck prompt. */
  figures: ReciteFigure[];
  cardState: ReciteCardState;
  chapterStats: ReciteStats;
  subjectStats: ReciteStats;
  session: ReciteSessionProgress;
}

export interface ReciteAnswerRequest {
  subjectId: string;
  cardId: string;
  attemptId: string;
  sessionId: string;
  known: boolean;
}
