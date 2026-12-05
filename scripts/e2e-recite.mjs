#!/usr/bin/env node
/**
 * End-to-end checks for the 知识点背诵 module.
 *
 * Two layers:
 *  1. API: auth gate, all subjects (including 270 bio and 132 DSP points), subject/chapter/deck
 *     projection, answer recording, correction to “不知道”, idempotent retries,
 *     stats, session finish, per-user isolation.
 *  2. Mobile UI (Playwright): the signed-in homepage entry leads to the mobile
 *     recitation flow; the answer is absent before self-assessment, the revealed
 *     answer renders KaTeX math, subject switching works, and a known answer can
 *     be corrected to unknown.
 *
 * CI: E2E_BASE_URL=http://127.0.0.1:8890 E2E_MODE=mock E2E_INVITE_CODE=tt8888
 */
import fs from 'fs';
import path from 'path';
import assert from 'assert';
import { chromium } from 'playwright';

const BASE = (process.env.E2E_BASE_URL || 'http://127.0.0.1:5173').replace(/\/$/, '');
const INVITE = process.env.E2E_INVITE_CODE || 'tt8888';
const SHOTS = process.env.E2E_SCREENSHOT_DIR || '/tmp/zh-en-e2e';

fs.mkdirSync(SHOTS, { recursive: true });
const log = (message) => console.log(`[e2e-recite] ${message}`);

async function api(pathname, { token, ...options } = {}) {
  const response = await fetch(`${BASE}${pathname}`, {
    ...options,
    headers: {
      ...(options.body ? { 'content-type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  const data = await response.json().catch(() => ({}));
  return { response, data };
}

async function expectOk(pathname, options) {
  const { response, data } = await api(pathname, options);
  assert(response.ok, `${pathname} failed (${response.status}): ${JSON.stringify(data)}`);
  return data;
}

async function register(suffix) {
  const username = `krec_${suffix}`.slice(0, 24);
  const password = 'e2e-pass-1234';
  const result = await expectOk('/api/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      username,
      password,
      invitationCode: INVITE,
      agreedTerms: true,
      nickname: `REC-${suffix.slice(-4)}`,
    }),
  });
  return result;
}

function newId() {
  return crypto.randomUUID();
}

async function apiFlow() {
  const unauth = await api('/api/recite/subjects');
  assert.strictEqual(unauth.response.status, 401, 'recitation API must require login');

  const suffix = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  const user = await register(`${suffix}a`);
  const other = await register(`${suffix}b`);
  assert(user.token && other.token, 'register should return tokens');
  log(`registered ${user.user.username} and ${other.user.username}`);

  const subjectsPayload = await expectOk('/api/recite/subjects', { token: user.token });
  const subjects = subjectsPayload.subjects || [];
  assert(subjects.length >= 1, 'at least one subject should exist');
  const subject = subjects.find((item) => item.status === 'available');
  assert(subject, 'an available subject should exist');
  assert(subject.cardCount >= 120, `expected >= 120 cards, got ${subject.cardCount}`);
  assert(subject.chapterCount >= 10, `expected >= 10 chapters, got ${subject.chapterCount}`);
  assert(subject.stats.attempts === 0, 'fresh user should have zero attempts');

  const bio = subjects.find((item) => item.id === 'biomedical-electronics');
  assert(bio && bio.status === 'available', 'biomedical-electronics subject should be available');
  assert.strictEqual(bio.cardCount, 270, `bio subject should keep all 270 source points, got ${bio.cardCount}`);
  assert.strictEqual(bio.chapterCount, 15, `bio subject should have 15 chapters, got ${bio.chapterCount}`);

  const dsp = subjects.find((item) => item.id === 'dsp');
  assert(dsp && dsp.status === 'available', 'dsp subject should be available');
  assert.strictEqual(dsp.cardCount, 132, `dsp subject should keep all 132 source points, got ${dsp.cardCount}`);
  assert.strictEqual(dsp.chapterCount, 11, `dsp subject should have 11 chapters, got ${dsp.chapterCount}`);

  const detail = await expectOk(`/api/recite/subjects/${subject.id}`, { token: user.token });
  assert(Array.isArray(detail.chapters) && detail.chapters.length >= 10);
  assert(Array.isArray(detail.recentSessions));
  assert.strictEqual(detail.recentSessions.length, 0, 'fresh user should have no sessions');
  assert(!JSON.stringify(detail).includes('"answer"'), 'subject detail must not include answers');

  const chapter = detail.chapters[0];
  assert(chapter.cardCount >= 3, 'first chapter should have cards');
  const deckPayload = await expectOk(
    `/api/recite/subjects/${subject.id}/chapters/${chapter.id}/deck`,
    { token: user.token }
  );
  const deck = deckPayload.deck;
  assert(deck && Array.isArray(deck.cards) && deck.cards.length === chapter.cardCount);
  assert(
    deck.cards.every((card) => card.id && card.title && !('answer' in card)),
    'deck cards must be prompts only'
  );
  assert(!JSON.stringify(deck).includes('"answer"'), 'deck payload must not include answers');
  log(`deck ${subject.name}/${chapter.title}: ${deck.cards.length} cards`);

  const sessionId = newId();
  const firstCard = deck.cards[0];
  const firstAttempt = newId();
  const firstAnswer = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: subject.id,
      cardId: firstCard.id,
      attemptId: firstAttempt,
      sessionId,
      known: true,
    }),
  });
  const firstResult = firstAnswer.result;
  assert(typeof firstResult.answer === 'string' && firstResult.answer.includes('$'));
  assert.strictEqual(firstResult.cardState.attempts, 1);
  assert.strictEqual(firstResult.cardState.knownCount, 1);
  assert.strictEqual(firstResult.session.answeredCount, 1);
  assert.strictEqual(firstResult.session.knownCount, 1);
  assert.strictEqual(firstResult.chapterStats.accuracy, 1);

  // A retry with the same attemptId must not inflate stats.
  const retried = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: subject.id,
      cardId: firstCard.id,
      attemptId: firstAttempt,
      sessionId,
      known: true,
    }),
  });
  assert.strictEqual(retried.result.cardState.attempts, 1, 'idempotent retry must not double count');
  assert.strictEqual(retried.result.session.answeredCount, 1);
  log('idempotent retry ok');

  const secondCard = deck.cards[1];
  const second = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: subject.id,
      cardId: secondCard.id,
      attemptId: newId(),
      sessionId,
      known: false,
    }),
  });
  assert.strictEqual(second.result.session.answeredCount, 2);
  assert.strictEqual(second.result.session.knownCount, 1);
  assert.strictEqual(second.result.subjectStats.attempts, 2);
  assert.strictEqual(second.result.subjectStats.knownAttempts, 1);
  assert.strictEqual(second.result.subjectStats.accuracy, 0.5);
  assert.strictEqual(second.result.subjectStats.reviewCards, 1);

  const finished = await expectOk(`/api/recite/sessions/${sessionId}/finish`, {
    method: 'POST',
    token: user.token,
    body: '{}',
  });
  assert.strictEqual(finished.session.answeredCount, 2);
  assert.strictEqual(finished.session.knownCount, 1);
  assert(finished.session.completedAt, 'finished session should have completedAt');

  const after = await expectOk(`/api/recite/subjects/${subject.id}`, { token: user.token });
  assert.strictEqual(after.subject.stats.attempts, 2);
  assert.strictEqual(after.subject.stats.masteredCards, 1);
  assert.strictEqual(after.subject.stats.reviewCards, 1);
  assert.strictEqual(after.recentSessions.length, 1);
  assert.strictEqual(after.recentSessions[0].id, sessionId);

  // Bioelectronics subject: every one of the 270 points is present, and a
  // recorded “知道” can be corrected to “不知道” without inflating attempts.
  const bioDetail = await expectOk(`/api/recite/subjects/${bio.id}`, { token: user.token });
  assert.strictEqual(bioDetail.chapters.length, 15);
  assert.strictEqual(
    bioDetail.chapters.reduce((total, item) => total + item.cardCount, 0),
    270,
    'bio chapters should add up to 270 cards'
  );
  assert(!JSON.stringify(bioDetail).includes('"answer"'), 'bio detail must not include answers');
  const bioChapter = bioDetail.chapters[0];
  const bioDeckPayload = await expectOk(
    `/api/recite/subjects/${bio.id}/chapters/${bioChapter.id}/deck`,
    { token: user.token }
  );
  const bioDeck = bioDeckPayload.deck;
  assert(bioDeck && bioDeck.cards.length === bioChapter.cardCount);
  assert(!JSON.stringify(bioDeck).includes('"answer"'), 'bio deck must not include answers');

  const bioSession = newId();
  const bioCard = bioDeck.cards[0];
  const bioAttempt = newId();
  const bioAnswer = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: bio.id,
      cardId: bioCard.id,
      attemptId: bioAttempt,
      sessionId: bioSession,
      known: true,
    }),
  });
  assert.strictEqual(bioAnswer.result.session.knownCount, 1);
  assert.strictEqual(bioAnswer.result.subjectStats.accuracy, 1);

  const corrected = await expectOk(`/api/recite/answers/${bioAttempt}/mark-unknown`, {
    method: 'POST',
    token: user.token,
    body: '{}',
  });
  assert.strictEqual(corrected.result.attemptId, bioAttempt);
  assert.strictEqual(corrected.result.cardState.attempts, 1, 'correction must not create a new attempt');
  assert.strictEqual(corrected.result.cardState.knownCount, 0);
  assert.strictEqual(corrected.result.cardState.unknownCount, 1);
  assert.strictEqual(corrected.result.session.answeredCount, 1);
  assert.strictEqual(corrected.result.session.knownCount, 0);
  assert.strictEqual(corrected.result.subjectStats.attempts, 1);
  assert.strictEqual(corrected.result.subjectStats.knownAttempts, 0);
  assert.strictEqual(corrected.result.subjectStats.accuracy, 0);

  const correctedAgain = await expectOk(`/api/recite/answers/${bioAttempt}/mark-unknown`, {
    method: 'POST',
    token: user.token,
    body: '{}',
  });
  assert.strictEqual(correctedAgain.result.cardState.attempts, 1, 'idempotent correction must not double count');
  assert.strictEqual(correctedAgain.result.cardState.unknownCount, 1);

  const dspDetail = await expectOk(`/api/recite/subjects/${dsp.id}`, { token: user.token });
  assert.strictEqual(dspDetail.chapters.length, 11);
  assert.strictEqual(
    dspDetail.chapters.reduce((total, item) => total + item.cardCount, 0),
    132,
    'dsp chapters should add up to 132 cards'
  );
  assert(!JSON.stringify(dspDetail).includes('"answer"'), 'dsp detail must not include answers');
  const dspChapter = dspDetail.chapters[0];
  const dspDeckPayload = await expectOk(
    `/api/recite/subjects/${dsp.id}/chapters/${dspChapter.id}/deck`,
    { token: user.token }
  );
  const dspDeck = dspDeckPayload.deck;
  assert(dspDeck && dspDeck.cards.length === dspChapter.cardCount);
  assert(!JSON.stringify(dspDeck).includes('"answer"'), 'dsp deck must not include answers');

  const foreignCorrection = await api(`/api/recite/answers/${bioAttempt}/mark-unknown`, {
    method: 'POST',
    token: other.token,
    body: '{}',
  });
  assert.strictEqual(foreignCorrection.response.status, 404, "a different user must not correct another user's answer");

  // Per-user isolation: the second user sees nothing from the first user.
  const otherSubjects = await expectOk('/api/recite/subjects', { token: other.token });
  assert.strictEqual(otherSubjects.subjects[0].stats.attempts, 0);
  const otherFinish = await api(`/api/recite/sessions/${sessionId}/finish`, {
    method: 'POST',
    token: other.token,
    body: '{}',
  });
  assert.strictEqual(otherFinish.response.status, 404, "a different user must not finish another user's session");

  const invalidCard = await api('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: subject.id,
      cardId: 'not-a-real-card',
      attemptId: newId(),
      sessionId: newId(),
      known: true,
    }),
  });
  assert.strictEqual(invalidCard.response.status, 404);

  const invalidKnown = await api('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: subject.id,
      cardId: firstCard.id,
      attemptId: newId(),
      sessionId,
      known: 'yes',
    }),
  });
  assert.strictEqual(invalidKnown.response.status, 400);

  // Figures travel only with a revealed answer. The deck projection must stay
  // image-free, and the answer projection must give the client a safe local
  // asset path plus alt text for accessibility.
  const figureChapter = detail.chapters.find((item) => item.id === 'convolution');
  assert(figureChapter, 'signals convolution chapter should exist');
  const figureDeckPayload = await expectOk(
    `/api/recite/subjects/${subject.id}/chapters/${figureChapter.id}/deck`,
    { token: user.token }
  );
  const figureDeck = figureDeckPayload.deck;
  assert(!JSON.stringify(figureDeck).includes('/recite/'), 'deck payload must not include figure paths');
  const figureCard = figureDeck.cards.find((item) => item.id === 'ss-convolution-rectangles');
  assert(figureCard, 'convolution rectangle card should exist');
  const figureAnswer = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: subject.id,
      cardId: figureCard.id,
      attemptId: newId(),
      sessionId: newId(),
      known: true,
    }),
  });
  const figureResult = figureAnswer.result;
  assert(Array.isArray(figureResult.figures) && figureResult.figures.length > 0, 'answer must include figures');
  assert(
    figureResult.figures.every(
      (figure) =>
        typeof figure.src === 'string' &&
        figure.src.startsWith('/recite/signals/') &&
        typeof figure.alt === 'string' &&
        figure.alt.trim().length > 0
    ),
    'answer figures should be local paths with alt text'
  );
  log('answer figure projection ok');

  // Bioelectronics and DSP have their own figure sets; check both projections
  // and their local asset prefixes so a regression in one subject cannot hide.
  const bioFigureChapter = bioDetail.chapters.find((item) => item.id === 'bio-capacitive');
  assert(bioFigureChapter, 'bio capacitive chapter should exist');
  const bioFigureDeckPayload = await expectOk(
    `/api/recite/subjects/${bio.id}/chapters/${bioFigureChapter.id}/deck`,
    { token: user.token }
  );
  const bioFigureCard = bioFigureDeckPayload.deck.cards.find((item) => item.id === 'bio-capacitive-02');
  assert(bioFigureCard, 'bio capacitive figure card should exist');
  const bioFigureAnswer = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: bio.id,
      cardId: bioFigureCard.id,
      attemptId: newId(),
      sessionId: newId(),
      known: true,
    }),
  });
  assert(
    bioFigureAnswer.result.figures.some((figure) => figure.src.startsWith('/recite/bio/')),
    'bio answer should carry a local bio figure'
  );

  const dspFigureChapter = dspDetail.chapters.find((item) => item.id === 'dsp-dtft-basic');
  assert(dspFigureChapter, 'DSP DTFT chapter should exist');
  const dspFigureDeckPayload = await expectOk(
    `/api/recite/subjects/${dsp.id}/chapters/${dspFigureChapter.id}/deck`,
    { token: user.token }
  );
  const dspFigureCard = dspFigureDeckPayload.deck.cards.find((item) => item.id === 'dsp-dtft-basic-02');
  assert(dspFigureCard, 'DSP periodicity figure card should exist');
  const dspFigureAnswer = await expectOk('/api/recite/answers', {
    method: 'POST',
    token: user.token,
    body: JSON.stringify({
      subjectId: dsp.id,
      cardId: dspFigureCard.id,
      attemptId: newId(),
      sessionId: newId(),
      known: true,
    }),
  });
  assert(
    dspFigureAnswer.result.figures.some((figure) => figure.src.startsWith('/recite/dsp/')),
    'DSP answer should carry a local DSP figure'
  );
  log('bio and DSP figure projections ok');

  log('API flow ok');
  return { user, subject, chapter, deck };
}

async function uiFlow(user, subject, chapter) {
  const browser = await chromium.launch({ headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
    await context.addInitScript(
      ({ token, authUser }) => {
        localStorage.setItem('tt_auth_token', token);
        localStorage.setItem('tt_auth_user', JSON.stringify(authUser));
      },
      { token: user.token, authUser: user.user }
    );
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto(`${BASE}/`, { waitUntil: 'domcontentloaded' });
    const entry = page.locator('[data-recite-entry="1"]').first();
    await entry.waitFor({ state: 'visible', timeout: 30_000 });
    await page.screenshot({ path: path.join(SHOTS, 'recite-01-home-entry-mobile.png'), fullPage: true });
    log('homepage entry visible');

    await entry.click();
    await page.locator(`[data-recite-subject="${subject.id}"]`).first().waitFor({ timeout: 30_000 });
    await page.locator(`[data-recite-chapter="${chapter.id}"]`).first().waitFor({ timeout: 30_000 });
    assert(
      (await page.locator('.recite-math').count()) === 0,
      'no answer content should exist before a chapter is opened'
    );
    await page.screenshot({ path: path.join(SHOTS, 'recite-02-home-mobile.png'), fullPage: true });
    log('recitation home rendered');

    // Multi-subject switcher: bioelectronics is discoverable and has chapters.
    const bioSubject = page.locator('[data-recite-subject="biomedical-electronics"]').first();
    await bioSubject.waitFor({ state: 'visible', timeout: 10_000 });
    await bioSubject.click();
    await page.locator('[data-recite-chapter^="bio-"]').first().waitFor({ timeout: 30_000 });
    assert(
      (await page.locator('[data-recite-chapter^="bio-"]').count()) === 15,
      'bioelectronics should expose 15 chapters'
    );
    log('bioelectronics subject switch ok');

    // DSP is the third subject; it exposes eleven chapters and no answers.
    const dspSubject = page.locator('[data-recite-subject="dsp"]').first();
    await dspSubject.waitFor({ state: 'visible', timeout: 10_000 });
    await dspSubject.click();
    await page.locator('[data-recite-chapter^="dsp-"]').first().waitFor({ timeout: 30_000 });
    assert(
      (await page.locator('[data-recite-chapter^="dsp-"]').count()) === 11,
      'DSP should expose 11 chapters'
    );
    log('DSP subject switch ok');

    // Regression: leaving a DSP chapter must return to the DSP subject home,
    // not silently reset the subject switcher to the first subject.
    await page.locator('[data-recite-chapter^="dsp-"]').first().click();
    await page.locator('[data-recite-card]').first().waitFor({ state: 'visible', timeout: 30_000 });
    await page.getByRole('button', { name: '退出', exact: true }).click();
    await page.locator('[data-recite-chapter^="dsp-"]').first().waitFor({ timeout: 30_000 });
    assert(
      (await page.locator('[data-recite-chapter^="dsp-"]').count()) === 11,
      'leaving a DSP chapter should keep the DSP subject selected'
    );
    log('DSP subject preserved after leaving chapter');
    await page.locator('[data-recite-subject="signals-systems"]').first().click();
    await page.locator(`[data-recite-chapter="${chapter.id}"]`).first().waitFor({ timeout: 30_000 });

    await page.locator(`[data-recite-chapter="${chapter.id}"]`).first().click();
    const card = page.locator('[data-recite-card]').first();
    await card.waitFor({ state: 'visible', timeout: 30_000 });
    assert((await page.locator('.recite-math').count()) === 0, 'cue must not reveal the answer');
    await page.screenshot({ path: path.join(SHOTS, 'recite-03-question-mobile.png') });
    log('question card rendered without answer');

    const knownButton = page.locator('[data-recite-action="known"]').first();
    await knownButton.waitFor({ state: 'visible', timeout: 10_000 });
    await knownButton.click();
    await page.waitForFunction(
      () => document.body.innerText.includes('参考答案'),
      null,
      { timeout: 20_000 }
    );
    await page.locator('.recite-math .katex').first().waitFor({ timeout: 20_000 });
    await page.screenshot({ path: path.join(SHOTS, 'recite-04-answer-mobile.png') });
    log('answer revealed and KaTeX rendered');

    // Correct “知道” to “不知道” before moving on. The badge and counters update
    // in place, and the correction control disappears once the selection is unknown.
    const markUnknown = page.locator('[data-recite-action="mark-unknown"]').first();
    await markUnknown.waitFor({ state: 'visible', timeout: 10_000 });
    await markUnknown.click();
    await page.waitForFunction(
      () => document.body.innerText.includes('你的选择：不知道'),
      null,
      { timeout: 20_000 }
    );
    assert(
      (await page.locator('[data-recite-action="mark-unknown"]').count()) === 0,
      'correction control should disappear after switching to unknown'
    );
    await page.screenshot({ path: path.join(SHOTS, 'recite-04b-corrected-mobile.png') });
    log('known answer corrected to unknown');

    const firstCardId = await card.getAttribute('data-recite-card');
    await page.getByRole('button', { name: /下一题|完成本轮/ }).click();
    await page.waitForFunction(
      (previousId) => {
        const current = document.querySelector('[data-recite-card]');
        return !!current && current.getAttribute('data-recite-card') !== previousId;
      },
      firstCardId,
      { timeout: 10_000 }
    );
    await page.screenshot({ path: path.join(SHOTS, 'recite-05-next-question-mobile.png') });
    log('next question rendered');

    // The answer renderer must show the source diagram only after the answer
    // is revealed, and the image must actually load from the local public path.
    // This session has answered cards, so exiting asks for confirmation.
    page.once('dialog', (dialog) => dialog.accept());
    await page.getByRole('button', { name: '退出', exact: true }).click();
    await page.locator('[data-recite-chapter="convolution"]').first().waitFor({ timeout: 30_000 });
    await page.locator('[data-recite-chapter="convolution"]').first().click();

    const targetCardId = 'ss-convolution-rectangles';
    let foundFigureCard = false;
    for (let step = 0; step < 14; step += 1) {
      const currentCard = page.locator('[data-recite-card]').first();
      await currentCard.waitFor({ state: 'visible', timeout: 30_000 });
      const currentId = await currentCard.getAttribute('data-recite-card');
      if (currentId === targetCardId) {
        foundFigureCard = true;
        break;
      }
      await page.locator('[data-recite-action="known"]').first().click();
      const previousId = currentId;
      await page.getByRole('button', { name: /下一题|完成本轮/ }).click();
      await page.waitForFunction(
        (id) => {
          const current = document.querySelector('[data-recite-card]');
          return !!current && current.getAttribute('data-recite-card') !== id;
        },
        previousId,
        { timeout: 10_000 }
      );
    }
    assert(foundFigureCard, 'figure-bearing convolution card should be reachable');
    assert(
      (await page.locator('[data-recite-figure]').count()) === 0,
      'figures must not be visible before the answer is revealed'
    );
    await page.locator('[data-recite-action="known"]').first().click();
    const figure = page.locator('[data-recite-figure]').first();
    await figure.waitFor({ state: 'visible', timeout: 20_000 });
    await figure.scrollIntoViewIfNeeded();
    const figureImage = figure.locator('img').first();
    const figureSource = await figureImage.getAttribute('src');
    assert(
      typeof figureSource === 'string' && figureSource.startsWith('/recite/signals/'),
      `unexpected figure source: ${figureSource}`
    );
    await page.waitForFunction(
      (img) => img.complete && img.naturalWidth > 0,
      await figureImage.elementHandle(),
      { timeout: 20_000 }
    );
    await page.screenshot({ path: path.join(SHOTS, 'recite-06-figure-mobile.png') });
    log('answer figure rendered and loaded');

    assert(errors.length === 0, `page errors: ${errors.join(' | ')}`);
    await context.close();
  } finally {
    await browser.close().catch(() => {});
  }
}

async function run() {
  log(`base=${BASE} mode=${process.env.E2E_MODE || 'real'}`);
  const context = await apiFlow();
  await uiFlow(context.user, context.subject, context.chapter);
  log('DONE');
}

run().catch((err) => {
  console.error('\n[e2e-recite] FAILED');
  console.error(err);
  process.exit(1);
});
