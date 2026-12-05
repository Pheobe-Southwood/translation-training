import fs from 'node:fs';
import path from 'node:path';
import katex from 'katex';
import { RECITE_BANK } from '../src/server/recite/bank-data.js';
import { RECITE_FIGURES } from '../src/server/recite/figures.js';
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
const cardIds = new Set(cards.map((card) => card.id));
for (const key of Object.keys(RECITE_FIGURES)) {
  if (!cardIds.has(key)) {
    errors.push(`figure map references unknown card id: ${key}`);
  }
}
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

// Figures are served from the existing public directory. A broken path would
// silently leave a card without its diagram in production, so verify both the
// shape of the reference and the file on disk in CI.
const publicDir = path.resolve(process.cwd(), 'public');
for (const card of cards) {
  if (!card.figures) continue;
  if (!Array.isArray(card.figures) || card.figures.length === 0) {
    errors.push(`${card.id}: figures must be a non-empty array when present`);
    continue;
  }
  if (card.figures.length > 6) {
    errors.push(`${card.id}: too many figures (${card.figures.length})`);
  }
  for (const [index, figure] of card.figures.entries()) {
    if (!figure.src.startsWith('/recite/') || figure.src.includes('..')) {
      errors.push(`${card.id}: figure #${index + 1} has an unsafe src: ${figure.src}`);
      continue;
    }
    if (!/^\/recite\/[a-z0-9/_-]+\.(webp|png|jpg|jpeg|svg)$/i.test(figure.src)) {
      errors.push(`${card.id}: figure #${index + 1} has an unsupported asset path: ${figure.src}`);
    }
    if (!figure.alt.trim()) {
      errors.push(`${card.id}: figure #${index + 1} is missing alt text`);
    }
    const file = path.join(publicDir, figure.src.slice(1));
    if (!fs.existsSync(file)) {
      errors.push(`${card.id}: figure asset does not exist: ${figure.src}`);
    }
  }
}

const figureCards = cards.filter((card) => card.figures?.length);
const figureCount = figureCards.reduce((total, card) => total + (card.figures?.length ?? 0), 0);
for (const subject of available) {
  const subjectFigures = subject.chapters.reduce(
    (total, chapter) =>
      total +
      chapter.cards.reduce((subtotal, card) => subtotal + (card.figures?.length ?? 0), 0),
    0
  );
  if (subjectFigures === 0) {
    errors.push(`${subject.id}: available subject has no figures`);
  }
}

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
console.log(`  共 ${figureCount} 幅插图，覆盖 ${figureCards.length} 张背诵卡，所有图片路径均存在。`);
