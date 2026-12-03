import type {
  ReciteAnswerRequest,
  ReciteAnswerResult,
  ReciteDeck,
  ReciteSessionSummary,
  ReciteSubjectDetail,
  ReciteSubjectSummary,
} from '../../shared/recite.js';
import { getAuthToken } from '../utils/storage.js';

export class ReciteApiError extends Error {
  constructor(
    message: string,
    public readonly status: number
  ) {
    super(message);
    this.name = 'ReciteApiError';
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAuthToken();
  if (!token) throw new ReciteApiError('登录已失效，请重新登录', 401);

  let response: Response;
  try {
    response = await fetch(path, {
      ...init,
      headers: {
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        Authorization: `Bearer ${token}`,
        ...(init.headers || {}),
      },
    });
  } catch {
    throw new ReciteApiError('网络连接失败，请检查网络后重试', 0);
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      typeof data?.error === 'string' && data.error.trim()
        ? data.error
        : response.status === 401
          ? '登录已失效，请重新登录'
          : '背诵服务暂时不可用，请稍后再试';
    throw new ReciteApiError(message, response.status);
  }
  return data as T;
}

export async function fetchSubjects(): Promise<ReciteSubjectSummary[]> {
  const data = await request<{ subjects?: ReciteSubjectSummary[] }>('/api/recite/subjects');
  return Array.isArray(data.subjects) ? data.subjects : [];
}

export function fetchSubjectDetail(subjectId: string): Promise<ReciteSubjectDetail> {
  return request<ReciteSubjectDetail>(`/api/recite/subjects/${encodeURIComponent(subjectId)}`);
}

export async function fetchDeck(
  subjectId: string,
  chapterId: string
): Promise<ReciteDeck> {
  const data = await request<{ deck?: ReciteDeck }>(
    `/api/recite/subjects/${encodeURIComponent(subjectId)}/chapters/${encodeURIComponent(
      chapterId
    )}/deck`
  );
  if (!data.deck || !Array.isArray(data.deck.cards)) {
    throw new ReciteApiError('背诵内容暂不可用，请稍后再试', 502);
  }
  return data.deck;
}

export async function submitAnswer(
  payload: ReciteAnswerRequest
): Promise<ReciteAnswerResult> {
  const data = await request<{ result?: ReciteAnswerResult }>('/api/recite/answers', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  if (!data.result || typeof data.result.answer !== 'string') {
    throw new ReciteApiError('答题结果异常，请稍后再试', 502);
  }
  return data.result;
}

export async function markAnswerUnknown(
  attemptId: string
): Promise<ReciteAnswerResult> {
  const data = await request<{ result?: ReciteAnswerResult }>(
    `/api/recite/answers/${encodeURIComponent(attemptId)}/mark-unknown`,
    { method: 'POST', body: '{}' }
  );
  if (!data.result || typeof data.result.answer !== 'string') {
    throw new ReciteApiError('改选结果异常，请稍后再试', 502);
  }
  return data.result;
}

export async function finishSession(sessionId: string): Promise<ReciteSessionSummary> {
  const data = await request<{ session?: ReciteSessionSummary }>(
    `/api/recite/sessions/${encodeURIComponent(sessionId)}/finish`,
    { method: 'POST', body: '{}' }
  );
  if (!data.session) throw new ReciteApiError('会话结算失败', 502);
  return data.session;
}
