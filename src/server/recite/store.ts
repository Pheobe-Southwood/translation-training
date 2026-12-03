import fs from 'fs';
import path from 'path';
import { DatabaseSync } from 'node:sqlite';
import { APP_DB_PATH } from '../db.js';
import type { ReciteAnswerRequest } from '../../shared/recite.js';

export interface ReciteCardStateRow {
  user_id: string;
  card_id: string;
  subject_id: string;
  chapter_id: string;
  last_known: number;
  attempts: number;
  known_count: number;
  unknown_count: number;
  first_answered_at: number;
  last_answered_at: number;
}

export interface ReciteAttemptRow {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id: string;
  card_id: string;
  session_id: string;
  known: number;
  answered_at: number;
}

export interface ReciteSessionRow {
  id: string;
  user_id: string;
  subject_id: string;
  chapter_id: string;
  started_at: number;
  updated_at: number;
  completed_at: number | null;
  answered_count: number;
  known_count: number;
}

export class ReciteAttemptConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ReciteAttemptConflictError';
  }
}

/**
 * Persistence for the recitation module.
 *
 * It opens its own connection to the shared app.db so the module owns its
 * tables without threading every query through the translation database class.
 * The tables reference `users(id)` with `ON DELETE CASCADE`, which keeps the
 * existing account-deletion promise intact: deleting the account removes the
 * recitation history too, even though a different connection performs the delete.
 */
class ReciteStore {
  private db: DatabaseSync;

  constructor() {
    const dataDir = path.dirname(APP_DB_PATH);
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

    this.db = new DatabaseSync(APP_DB_PATH);
    this.db.exec('PRAGMA journal_mode = WAL');
    this.db.exec('PRAGMA foreign_keys = ON');
    this.db.exec('PRAGMA busy_timeout = 5000');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS recite_attempts (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subject_id TEXT NOT NULL,
        chapter_id TEXT NOT NULL,
        card_id TEXT NOT NULL,
        session_id TEXT NOT NULL,
        known INTEGER NOT NULL CHECK (known IN (0, 1)),
        answered_at INTEGER NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_recite_attempts_user_time
        ON recite_attempts (user_id, answered_at DESC);
      CREATE INDEX IF NOT EXISTS idx_recite_attempts_user_card
        ON recite_attempts (user_id, card_id);

      CREATE TABLE IF NOT EXISTS recite_card_states (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        card_id TEXT NOT NULL,
        subject_id TEXT NOT NULL,
        chapter_id TEXT NOT NULL,
        last_known INTEGER NOT NULL CHECK (last_known IN (0, 1)),
        attempts INTEGER NOT NULL,
        known_count INTEGER NOT NULL,
        unknown_count INTEGER NOT NULL,
        first_answered_at INTEGER NOT NULL,
        last_answered_at INTEGER NOT NULL,
        PRIMARY KEY (user_id, card_id)
      );

      CREATE INDEX IF NOT EXISTS idx_recite_states_user_subject
        ON recite_card_states (user_id, subject_id);

      CREATE TABLE IF NOT EXISTS recite_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        subject_id TEXT NOT NULL,
        chapter_id TEXT NOT NULL,
        started_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        completed_at INTEGER,
        answered_count INTEGER NOT NULL DEFAULT 0,
        known_count INTEGER NOT NULL DEFAULT 0
      );

      CREATE INDEX IF NOT EXISTS idx_recite_sessions_user_time
        ON recite_sessions (user_id, started_at DESC);
    `);
  }

  public getCardStates(userId: string, subjectId: string): ReciteCardStateRow[] {
    return this.db
      .prepare('SELECT * FROM recite_card_states WHERE user_id = ? AND subject_id = ?')
      .all(userId, subjectId) as unknown as ReciteCardStateRow[];
  }

  public getCardState(userId: string, cardId: string): ReciteCardStateRow | null {
    const row = this.db
      .prepare('SELECT * FROM recite_card_states WHERE user_id = ? AND card_id = ?')
      .get(userId, cardId) as unknown as ReciteCardStateRow | undefined;
    return row ?? null;
  }

  public getSessions(userId: string, subjectId: string, limit = 8): ReciteSessionRow[] {
    return this.db
      .prepare(
        `SELECT * FROM recite_sessions
         WHERE user_id = ? AND subject_id = ? AND answered_count > 0
         ORDER BY started_at DESC
         LIMIT ?`
      )
      .all(userId, subjectId, limit) as unknown as ReciteSessionRow[];
  }

  public getSession(userId: string, sessionId: string): ReciteSessionRow | null {
    const row = this.db
      .prepare('SELECT * FROM recite_sessions WHERE id = ? AND user_id = ?')
      .get(sessionId, userId) as unknown as ReciteSessionRow | undefined;
    return row ?? null;
  }

  /**
   * Record one self-assessment exactly once.
   *
   * `attemptId` is minted by the client and reused across retries, so a lost
   * response can be retried without inflating the accuracy statistics. The whole
   * write is one transaction; a duplicate still returns the current session.
   */
  public recordAttempt(
    userId: string,
    input: ReciteAnswerRequest,
    chapterId: string,
    answeredAt: number
  ): { inserted: boolean; session: ReciteSessionRow } {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const existingAttempt = this.db
        .prepare('SELECT user_id, card_id, session_id FROM recite_attempts WHERE id = ?')
        .get(input.attemptId) as
        | { user_id?: string; card_id?: string; session_id?: string }
        | undefined;

      if (existingAttempt) {
        if (
          existingAttempt.user_id !== userId ||
          existingAttempt.card_id !== input.cardId ||
          existingAttempt.session_id !== input.sessionId
        ) {
          throw new ReciteAttemptConflictError('attemptId is already used by another answer');
        }
        this.db.exec('COMMIT');
        return {
          inserted: false,
          session:
            this.getSession(userId, input.sessionId) ??
            this.emptySession(userId, input, chapterId, answeredAt),
        };
      }

      this.db
        .prepare(
          `INSERT INTO recite_attempts (
             id, user_id, subject_id, chapter_id, card_id, session_id, known, answered_at
           ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
        )
        .run(
          input.attemptId,
          userId,
          input.subjectId,
          chapterId,
          input.cardId,
          input.sessionId,
          input.known ? 1 : 0,
          answeredAt
        );

      this.db
        .prepare(
          `INSERT INTO recite_card_states (
             user_id, card_id, subject_id, chapter_id,
             last_known, attempts, known_count, unknown_count,
             first_answered_at, last_answered_at
           ) VALUES (?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
           ON CONFLICT(user_id, card_id) DO UPDATE SET
             subject_id = excluded.subject_id,
             chapter_id = excluded.chapter_id,
             last_known = excluded.last_known,
             attempts = recite_card_states.attempts + 1,
             known_count = recite_card_states.known_count + excluded.known_count,
             unknown_count = recite_card_states.unknown_count + excluded.unknown_count,
             last_answered_at = excluded.last_answered_at`
        )
        .run(
          userId,
          input.cardId,
          input.subjectId,
          chapterId,
          input.known ? 1 : 0,
          input.known ? 1 : 0,
          input.known ? 0 : 1,
          answeredAt,
          answeredAt
        );

      const existingSession = this.getSession(userId, input.sessionId);
      if (existingSession) {
        if (
          existingSession.subject_id !== input.subjectId ||
          existingSession.chapter_id !== chapterId
        ) {
          throw new ReciteAttemptConflictError('sessionId belongs to another chapter');
        }
        this.db
          .prepare(
            `UPDATE recite_sessions
             SET updated_at = ?,
                 answered_count = answered_count + 1,
                 known_count = known_count + ?
             WHERE id = ? AND user_id = ?`
          )
          .run(answeredAt, input.known ? 1 : 0, input.sessionId, userId);
      } else {
        // sessionId is client-generated. If another account already owns this
        // id, fail with a conflict instead of leaking a raw UNIQUE constraint.
        const sessionOwner = this.db
          .prepare('SELECT user_id FROM recite_sessions WHERE id = ?')
          .get(input.sessionId) as { user_id?: string } | undefined;
        if (sessionOwner && sessionOwner.user_id !== userId) {
          throw new ReciteAttemptConflictError('sessionId is already used by another account');
        }
        this.db
          .prepare(
            `INSERT INTO recite_sessions (
               id, user_id, subject_id, chapter_id,
               started_at, updated_at, completed_at, answered_count, known_count
             ) VALUES (?, ?, ?, ?, ?, ?, NULL, 1, ?)`
          )
          .run(
            input.sessionId,
            userId,
            input.subjectId,
            chapterId,
            answeredAt,
            answeredAt,
            input.known ? 1 : 0
          );
      }

      const session = this.getSession(userId, input.sessionId);
      if (!session) throw new Error('session disappeared after write');

      this.db.exec('COMMIT');
      return { inserted: true, session };
    } catch (err) {
      try {
        this.db.exec('ROLLBACK');
      } catch {
        // The transaction may already be closed by a thrown statement.
      }
      throw err;
    }
  }

  public getAttempt(userId: string, attemptId: string): ReciteAttemptRow | null {
    const row = this.db
      .prepare('SELECT * FROM recite_attempts WHERE id = ? AND user_id = ?')
      .get(attemptId, userId) as unknown as ReciteAttemptRow | undefined;
    return row ?? null;
  }

  /**
   * Correct one recorded “知道” answer to “不知道”.
   *
   * This is a correction, not a new attempt: the attempt row keeps its original
   * timestamp, attempts stay unchanged, and the known/unknown counters are moved
   * from known to unknown. The operation is idempotent and transactional so a
   * double click or retried request cannot flip the counters twice.
   */
  public markAttemptUnknown(
    userId: string,
    attemptId: string,
    correctedAt: number
  ): ReciteAttemptRow | null {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const row = this.db
        .prepare('SELECT * FROM recite_attempts WHERE id = ? AND user_id = ?')
        .get(attemptId, userId) as unknown as ReciteAttemptRow | undefined;
      if (!row) {
        this.db.exec('COMMIT');
        return null;
      }
      if (row.known === 0) {
        this.db.exec('COMMIT');
        return row;
      }

      this.db
        .prepare(
          'UPDATE recite_attempts SET known = 0 WHERE id = ? AND user_id = ? AND known = 1'
        )
        .run(attemptId, userId);

      this.db
        .prepare(
          `UPDATE recite_card_states
           SET last_known = 0,
               known_count = CASE WHEN known_count > 0 THEN known_count - 1 ELSE 0 END,
               unknown_count = unknown_count + 1,
               last_answered_at = ?
           WHERE user_id = ? AND card_id = ?`
        )
        .run(correctedAt, userId, row.card_id);

      this.db
        .prepare(
          `UPDATE recite_sessions
           SET updated_at = ?,
               known_count = CASE WHEN known_count > 0 THEN known_count - 1 ELSE 0 END
           WHERE id = ? AND user_id = ?`
        )
        .run(correctedAt, row.session_id, userId);

      this.db.exec('COMMIT');
      return { ...row, known: 0 };
    } catch (err) {
      try {
        this.db.exec('ROLLBACK');
      } catch {
        // The transaction may already be closed by a thrown statement.
      }
      throw err;
    }
  }

  public finishSession(userId: string, sessionId: string): ReciteSessionRow | null {
    const existing = this.getSession(userId, sessionId);
    if (!existing) return null;

    if (existing.completed_at === null) {
      this.db
        .prepare(
          'UPDATE recite_sessions SET completed_at = ?, updated_at = ? WHERE id = ? AND user_id = ?'
        )
        .run(Date.now(), Date.now(), sessionId, userId);
    }
    return this.getSession(userId, sessionId);
  }

  public exportUser(userId: string): {
    attempts: Array<Record<string, unknown>>;
    sessions: Array<Record<string, unknown>>;
    cardStates: Array<Record<string, unknown>>;
  } {
    return {
      attempts: this.db
        .prepare('SELECT * FROM recite_attempts WHERE user_id = ? ORDER BY answered_at ASC')
        .all(userId) as unknown as Array<Record<string, unknown>>,
      sessions: this.db
        .prepare('SELECT * FROM recite_sessions WHERE user_id = ? ORDER BY started_at ASC')
        .all(userId) as unknown as Array<Record<string, unknown>>,
      cardStates: this.db
        .prepare('SELECT * FROM recite_card_states WHERE user_id = ? ORDER BY last_answered_at ASC')
        .all(userId) as unknown as Array<Record<string, unknown>>,
    };
  }

  private emptySession(
    userId: string,
    input: ReciteAnswerRequest,
    chapterId: string,
    answeredAt: number
  ): ReciteSessionRow {
    return {
      id: input.sessionId,
      user_id: userId,
      subject_id: input.subjectId,
      chapter_id: chapterId,
      started_at: answeredAt,
      updated_at: answeredAt,
      completed_at: null,
      answered_count: 0,
      known_count: 0,
    };
  }
}

export const reciteStore = new ReciteStore();
