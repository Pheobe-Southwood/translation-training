import type {
  ReciteCardContent,
  ReciteChapterContent,
  ReciteSubjectContent,
} from '../../shared/recite.js';
import { RECITE_BANK } from './bank-data.js';
import { validateReciteBank } from './validate.js';

export class ReciteBankUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReciteBankUnavailableError';
  }
}

export interface ReciteCardRef {
  subject: ReciteSubjectContent;
  chapter: ReciteChapterContent;
  card: ReciteCardContent;
}

export interface ReciteChapterRef {
  subject: ReciteSubjectContent;
  chapter: ReciteChapterContent;
}

interface ReciteBankIndex {
  subjects: ReciteSubjectContent[];
  subjectById: Map<string, ReciteSubjectContent>;
  chapterById: Map<string, ReciteChapterRef>;
  cardById: Map<string, ReciteCardRef>;
}

/**
 * Build an index once. A bad content file must never take down the translation
 * site: the error is recorded and only the recitation routes return 503.
 */
function buildIndex(): ReciteBankIndex {
  const errors = validateReciteBank(RECITE_BANK);
  if (errors.length > 0) {
    const preview = errors.slice(0, 8).join('; ');
    throw new ReciteBankUnavailableError(
      `recitation bank has ${errors.length} structural error(s): ${preview}`
    );
  }

  const subjectById = new Map<string, ReciteSubjectContent>();
  const chapterById = new Map<string, ReciteChapterRef>();
  const cardById = new Map<string, ReciteCardRef>();

  for (const subject of RECITE_BANK) {
    subjectById.set(subject.id, subject);
    for (const chapter of subject.chapters) {
      chapterById.set(`${subject.id}:${chapter.id}`, { subject, chapter });
      for (const card of chapter.cards) {
        cardById.set(card.id, { subject, chapter, card });
      }
    }
  }

  return { subjects: RECITE_BANK, subjectById, chapterById, cardById };
}

let index: ReciteBankIndex | null = null;
let indexError: string | null = null;

try {
  index = buildIndex();
  const cardCount = index.cardById.size;
  const chapterCount = index.chapterById.size;
  console.log(
    `[recite] Loaded ${index.subjects.length} subject(s), ${chapterCount} chapter(s), ${cardCount} card(s)`
  );
} catch (err) {
  indexError = err instanceof Error ? err.message : String(err);
  console.error(`[recite] Content bank unavailable: ${indexError}`);
}

export function getReciteIndex(): ReciteBankIndex {
  if (!index) {
    throw new ReciteBankUnavailableError(indexError || 'recitation bank unavailable');
  }
  return index;
}

export function listSubjects(): ReciteSubjectContent[] {
  return getReciteIndex().subjects;
}

export function findSubject(subjectId: string): ReciteSubjectContent | undefined {
  return getReciteIndex().subjectById.get(subjectId);
}

export function findChapter(subjectId: string, chapterId: string): ReciteChapterRef | undefined {
  return getReciteIndex().chapterById.get(`${subjectId}:${chapterId}`);
}

export function findCard(subjectId: string, cardId: string): ReciteCardRef | undefined {
  const ref = getReciteIndex().cardById.get(cardId);
  if (!ref || ref.subject.id !== subjectId) return undefined;
  return ref;
}

export function countCards(subject: ReciteSubjectContent): number {
  return subject.chapters.reduce((total, chapter) => total + chapter.cards.length, 0);
}

export function getBankError(): string | null {
  return indexError;
}
