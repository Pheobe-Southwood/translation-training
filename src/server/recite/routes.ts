import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ReciteAnswerRequest } from '../../shared/recite.js';
import { SlidingWindowLimiter } from '../rateLimit.js';
import {
  ReciteBadRequestError,
  ReciteBankUnavailableError,
  ReciteConflictError,
  ReciteNotFoundError,
  answer,
  finishSession,
  getDeck,
  getSubjectDetail,
  listSubjectSummaries,
  markAnswerUnknown,
} from './service.js';

type Handler = (request: FastifyRequest, reply: FastifyReply) => Promise<unknown> | unknown;

/**
 * Small Fastify wrapper for the recitation endpoints.
 *
 * Personalised stats must never be cached by a shared proxy, and a broken
 * content bank must fail this feature only — not the translation site.
 */
function safe(handler: Handler) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    reply.header('Cache-Control', 'no-store');
    try {
      return await handler(request, reply);
    } catch (err) {
      if (err instanceof ReciteBankUnavailableError) {
        request.log.error({ event: 'recite.bank.unavailable' }, err.message);
        return reply.code(503).send({ error: '背诵内容暂不可用，请稍后再试' });
      }
      if (err instanceof ReciteBadRequestError) {
        return reply.code(400).send({ error: err.message });
      }
      if (err instanceof ReciteNotFoundError) {
        return reply.code(404).send({ error: err.message });
      }
      if (err instanceof ReciteConflictError) {
        return reply.code(409).send({ error: err.message });
      }
      request.log.error({ event: 'recite.request.failed' }, err instanceof Error ? err.stack : String(err));
      return reply.code(500).send({ error: '背诵服务暂时不可用，请稍后再试' });
    }
  };
}

function userIdOrNull(request: FastifyRequest, reply: FastifyReply): string | null {
  const userId = request.user?.userId;
  if (!userId) {
    reply.code(401).send({ error: 'Unauthorized: 请先登录账号' });
    return null;
  }
  return userId;
}

export function registerReciteRoutes(app: FastifyInstance): void {
  const answerLimiter = new SlidingWindowLimiter(900, 10 * 60 * 1000);

  app.get(
    '/api/recite/subjects',
    safe(async (request, reply) => {
      const userId = userIdOrNull(request, reply);
      if (!userId) return;
      return { subjects: listSubjectSummaries(userId) };
    })
  );

  app.get(
    '/api/recite/subjects/:subjectId',
    safe(async (request, reply) => {
      const userId = userIdOrNull(request, reply);
      if (!userId) return;
      const { subjectId } = request.params as { subjectId: string };
      return getSubjectDetail(userId, subjectId);
    })
  );

  app.get(
    '/api/recite/subjects/:subjectId/chapters/:chapterId/deck',
    safe(async (request, reply) => {
      const userId = userIdOrNull(request, reply);
      if (!userId) return;
      const { subjectId, chapterId } = request.params as {
        subjectId: string;
        chapterId: string;
      };
      return { deck: getDeck(userId, subjectId, chapterId) };
    })
  );

  app.post(
    '/api/recite/answers',
    safe(async (request, reply) => {
      const userId = userIdOrNull(request, reply);
      if (!userId) return;

      const gate = answerLimiter.consume(userId);
      if (!gate.allowed) {
        return reply
          .code(429)
          .header('Retry-After', String(gate.retryAfterSec))
          .send({ error: '答题操作过于频繁，请稍后再试' });
      }

      const body = (request.body ?? {}) as Partial<ReciteAnswerRequest>;
      if (typeof body.known !== 'boolean') {
        throw new ReciteBadRequestError('known 必须为布尔值');
      }
      const payload: ReciteAnswerRequest = {
        subjectId: typeof body.subjectId === 'string' ? body.subjectId : '',
        cardId: typeof body.cardId === 'string' ? body.cardId : '',
        attemptId: typeof body.attemptId === 'string' ? body.attemptId : '',
        sessionId: typeof body.sessionId === 'string' ? body.sessionId : '',
        known: body.known,
      };
      return { result: answer(userId, payload) };
    })
  );

  app.post(
    '/api/recite/answers/:attemptId/mark-unknown',
    safe(async (request, reply) => {
      const userId = userIdOrNull(request, reply);
      if (!userId) return;

      const gate = answerLimiter.consume(userId);
      if (!gate.allowed) {
        return reply
          .code(429)
          .header('Retry-After', String(gate.retryAfterSec))
          .send({ error: '答题操作过于频繁，请稍后再试' });
      }

      const { attemptId } = request.params as { attemptId: string };
      return { result: markAnswerUnknown(userId, attemptId) };
    })
  );

  app.post(
    '/api/recite/sessions/:sessionId/finish',
    safe(async (request, reply) => {
      const userId = userIdOrNull(request, reply);
      if (!userId) return;
      const { sessionId } = request.params as { sessionId: string };
      return { session: finishSession(userId, sessionId) };
    })
  );
}
