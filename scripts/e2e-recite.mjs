#!/usr/bin/env node
/**
 * End-to-end checks for the 知识点背诵 module.
 *
 * Two layers:
 *  1. API: auth gate, subject/chapter/deck projection, answer recording,
 *     idempotent retries, stats, session finish, per-user isolation.
 *  2. Mobile UI (Playwright): the signed-in homepage entry leads to the mobile
 *     recitation flow; the answer is absent before self-assessment and the
 *     revealed answer renders KaTeX math.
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
