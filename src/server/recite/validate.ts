import type { ReciteSubjectContent } from '../../shared/recite.js';

/** Characters that must not appear in a cue title: a title is a name, not a formula. */
const TITLE_FORMULA_CHARS = /[$\\=^_∫∑∞πωδ]/;

/**
 * Structural checks shared by the runtime loader and the CI content validator.
 *
 * The cue-title rule is a product rule, not a style preference: the whole point
 * of the module is to show a knowledge-point name and hide the formula until the
 * user has answered. A formula leaked into a title would break that contract.
 */
export function validateReciteBank(bank: ReciteSubjectContent[]): string[] {
  const errors: string[] = [];
  if (!Array.isArray(bank) || bank.length === 0) {
    return ['bank must be a non-empty array of subjects'];
  }

  const subjectIds = new Set<string>();
  const chapterIds = new Set<string>();
  const cardIds = new Set<string>();

  for (const subject of bank) {
    if (!subject || typeof subject !== 'object') {
      errors.push('subject is not an object');
      continue;
    }
    if (!subject.id || !/^[a-z0-9][a-z0-9-]*$/.test(subject.id)) {
      errors.push(`subject ${subject.id || '(missing id)'}: invalid id`);
    }
    if (subjectIds.has(subject.id)) errors.push(`duplicate subject id: ${subject.id}`);
    subjectIds.add(subject.id);

    if (!subject.name?.trim()) errors.push(`subject ${subject.id}: empty name`);
    if (!subject.subtitle?.trim()) errors.push(`subject ${subject.id}: empty subtitle`);
    if (!subject.description?.trim()) errors.push(`subject ${subject.id}: empty description`);
    if (subject.status !== 'available' && subject.status !== 'coming-soon') {
      errors.push(`subject ${subject.id}: invalid status`);
    }
    if (!Array.isArray(subject.chapters) || subject.chapters.length === 0) {
      errors.push(`subject ${subject.id}: no chapters`);
      continue;
    }

    subject.chapters.forEach((chapter, chapterIndex) => {
      const label = `${subject.id}/${chapter.id || '(missing chapter id)'}`;
      if (!chapter.id || !/^[a-z0-9][a-z0-9-]*$/.test(chapter.id)) {
        errors.push(`${label}: invalid chapter id`);
      }
      if (chapterIds.has(chapter.id)) errors.push(`duplicate chapter id: ${chapter.id}`);
      chapterIds.add(chapter.id);

      if (chapter.index !== chapterIndex + 1) {
        errors.push(`${label}: chapter index ${chapter.index} should be ${chapterIndex + 1}`);
      }
      if (!chapter.title?.trim()) errors.push(`${label}: empty title`);
      if (!chapter.subtitle?.trim()) errors.push(`${label}: empty subtitle`);
      if (!Array.isArray(chapter.cards) || chapter.cards.length === 0) {
        errors.push(`${label}: no cards`);
        return;
      }

      for (const card of chapter.cards) {
        const cardLabel = `${label}/${card.id || '(missing card id)'}`;
        if (!card.id || !/^[a-z0-9][a-z0-9-]*$/.test(card.id)) {
          errors.push(`${cardLabel}: invalid card id`);
        }
        if (cardIds.has(card.id)) errors.push(`duplicate card id: ${card.id}`);
        cardIds.add(card.id);

        if (!card.title?.trim()) errors.push(`${cardLabel}: empty title`);
        if (!card.answer?.trim()) errors.push(`${cardLabel}: empty answer`);
        if (card.title.length > 48) {
          errors.push(`${cardLabel}: title too long (${card.title.length} > 48)`);
        }
        if (TITLE_FORMULA_CHARS.test(card.title)) {
          errors.push(`${cardLabel}: title contains a formula character: ${card.title}`);
        }
        if (subject.requiresMathInAnswers !== false && !card.answer.includes('$')) {
          errors.push(`${cardLabel}: answer contains no math`);
        }
        if (card.answer.length > 3000) {
          errors.push(`${cardLabel}: answer too long (${card.answer.length} > 3000)`);
        }
      }
    });
  }

  for (const subject of bank) {
    const cards = subject.chapters.reduce((total, chapter) => total + chapter.cards.length, 0);
    if (subject.status === 'available' && cards === 0) {
      errors.push(`available subject ${subject.id} has zero cards`);
    }
  }

  if (bank.every((subject) => subject.status !== 'available')) {
    errors.push('bank has no available subject');
  }

  return errors;
}
