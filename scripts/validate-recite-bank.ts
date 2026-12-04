import katex from 'katex';
import { RECITE_BANK } from '../src/server/recite/bank-data.js';
import { validateReciteBank } from '../src/server/recite/validate.js';
import type { ReciteCardContent } from '../src/shared/recite.js';

/**
 * CI validator for the recitation banks (信号与系统, 801 生物电子学 and DSP).
 *
 * Structural rules live in `src/server/recite/validate.ts` so the runtime and
 * CI enforce the same contract. This script adds the part the runtime should
 * not pay for: every `$...$` / `$$...$$` formula must be parseable by KaTeX,
 * and every cue must be a pure knowledge-point name with no leaked formula.
 *
 * Run with: pnpm validate:recite
 */

const errors: string[] = [];

function collectCards(): ReciteCardContent[] {
  return RECITE_BANK.flatMap((subject) =>
    subject.chapters.flatMap((chapter) => chapter.cards)
  );
}

function checkFormulas(card: ReciteCardContent): void {
  const text = card.answer;
  const mathRe = /\$\$([\s\S]*?)\$\$|\$([^$\n]+?)\$/g;
  let stripped = '';
  let cursor = 0;
  let index = 0;

  for (const match of text.matchAll(mathRe)) {
    const start = match.index ?? 0;
    stripped += text.slice(cursor, start);
    cursor = start + match[0].length;
    const display = match[1] !== undefined;
    const formula = (display ? match[1] : match[2])?.trim() ?? '';
    index += 1;

    if (!formula) {
      errors.push(`${card.id}: empty formula #${index}`);
      continue;
    }

    try {
      katex.renderToString(formula, {
        displayMode: display,
        throwOnError: true,
        strict: 'ignore',
        trust: false,
      });
    } catch (err) {
      errors.push(
        `${card.id}: invalid ${display ? 'display' : 'inline'} formula #${index}: ${String(err).slice(0, 240)}`
      );
    }
  }

  stripped += text.slice(cursor);
  if (stripped.includes('$')) {
    const line = stripped.slice(0, stripped.indexOf('$')).split('\n').length;
    errors.push(`${card.id}: unbalanced '$' near answer line ${line}`);
  }
}

const structuralErrors = validateReciteBank(RECITE_BANK);
errors.push(...structuralErrors);

const cards = collectCards();
const chapters = RECITE_BANK.flatMap((subject) => subject.chapters);
const available = RECITE_BANK.filter((subject) => subject.status === 'available');

if (available.length === 0) errors.push('no available subject');
if (chapters.length < 25) errors.push(`expected >= 25 chapters, got ${chapters.length}`);
if (cards.length < 400) errors.push(`expected >= 400 cards, got ${cards.length}`);

// Coverage guard for the 801 bioelectronics bank: the source handout contains
// exactly 270 tagged knowledge points, and none may be dropped when the bank is
// reorganised into thematic chapters.
const bio = available.find((subject) => subject.id === 'biomedical-electronics');
if (!bio) {
  errors.push('biomedical-electronics subject is missing');
} else {
  if (bio.chapters.length !== 15) {
    errors.push(`biomedical-electronics: expected 15 chapters, got ${bio.chapters.length}`);
  }
  const bioCards = bio.chapters.reduce((total, chapter) => total + chapter.cards.length, 0);
  if (bioCards !== 270) {
    errors.push(`biomedical-electronics: expected 270 cards, got ${bioCards}`);
  }
}
const dsp = available.find((subject) => subject.id === 'dsp');
if (!dsp) {
  errors.push('dsp subject is missing');
} else {
  if (dsp.chapters.length !== 11) {
    errors.push(`dsp: expected 11 chapters, got ${dsp.chapters.length}`);
  }
  const dspCards = dsp.chapters.reduce((total, chapter) => total + chapter.cards.length, 0);
  if (dspCards !== 132) {
    errors.push(`dsp: expected 132 cards, got ${dspCards}`);
  }
}
for (const chapter of chapters) {
  if (chapter.cards.length < 3) {
    errors.push(`${chapter.id}: chapter has fewer than 3 cards`);
  }
}

for (const card of cards) checkFormulas(card);

// Cue titles are what the learner sees before answering: make the rule explicit
// here as well, so a future edit cannot quietly turn a title into a formula.
for (const card of cards) {
  if (/[\u4e00-\u9fff]/.test(card.title) === false) {
    errors.push(`${card.id}: title is not in Chinese`);
  }
}

if (errors.length > 0) {
  console.error(`\n✖ 知识点背诵内容校验失败（${errors.length} 项）：\n`);
  for (const error of errors.slice(0, 80)) console.error(`  - ${error}`);
  if (errors.length > 80) console.error(`  ... 其余 ${errors.length - 80} 项省略`);
  process.exit(1);
}

const subjectSummary = RECITE_BANK.map(
  (subject) => `${subject.name}（${subject.chapters.length} 章 / ${subject.chapters.reduce(
    (total, chapter) => total + chapter.cards.length,
    0
  )} 个知识点）`
).join('、');

console.log(`✔ 知识点背诵内容校验通过：${subjectSummary}`);
console.log(`  共 ${cards.length} 张背诵卡，所有公式均可被 KaTeX 解析。`);
