import type { Context, MiddlewareHandler } from 'hono';
import type { Env, LogEntryInput, Variables } from './types';

type AppContext = Context<{ Bindings: Env; Variables: Variables }>;

const MAX_LOG_ROWS = 10_000;
const RETENTION_DAYS = 30;

/**
 * Safely schedules background work via `c.executionCtx.waitUntil` when available.
 * In local test runners or environments without ExecutionContext, `c.executionCtx` throws;
 * this helper guards against that so logging never crashes a request.
 */
export function safeWaitUntil(c: AppContext, promise: Promise<unknown>): void {
  const safePromise = promise.catch((err) => {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'ERROR',
        event_type: 'BACKGROUND_TASK_ERROR',
        error: err instanceof Error ? err.message : String(err),
      })
    );
  });

  try {
    c.executionCtx.waitUntil(safePromise);
  } catch {
    // ExecutionContext is unavailable (e.g. direct app.request() in unit tests).
  }
}

/**
 * Prunes event_logs older than 30 days and caps total rows at 10,000.
 */
async function pruneEventLogs(db: D1Database): Promise<void> {
  const cutoffIso = new Date(Date.now() - RETENTION_DAYS * 24 * 60 * 60 * 1000).toISOString();
  await db
    .prepare('DELETE FROM event_logs WHERE timestamp < ?')
    .bind(cutoffIso)
    .run();

  await db
    .prepare(
      `DELETE FROM event_logs
       WHERE id NOT IN (
         SELECT id FROM event_logs ORDER BY id DESC LIMIT ?
       )`
    )
    .bind(MAX_LOG_ROWS)
    .run();
}

/**
 * Emits a structured JSON log to Cloudflare Workers console logs and persists
 * the event to D1 `event_logs`. When `c` is provided, D1 insertion and
 * periodic retention pruning run inside `waitUntil` to keep latency near zero.
 */
export function logEvent(
  db: D1Database | undefined,
  entry: LogEntryInput,
  c?: AppContext
): Promise<void> {
  const timestamp = new Date().toISOString();
  const metadataJson = entry.metadata ? JSON.stringify(entry.metadata) : null;

  const structured = {
    timestamp,
    level: entry.level,
    event_type: entry.eventType,
    user_id: entry.userId ?? null,
    route: entry.route ?? null,
    method: entry.method ?? null,
    status_code: entry.statusCode ?? null,
    duration_ms: entry.durationMs ?? null,
    metadata: entry.metadata ?? null,
  };

  console.log(JSON.stringify(structured));

  if (!db) {
    return Promise.resolve();
  }

  const writePromise = (async () => {
    await db
      .prepare(
        `INSERT INTO event_logs (
          timestamp, level, event_type, user_id, route, method, status_code, duration_ms, metadata_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        timestamp,
        entry.level,
        entry.eventType,
        entry.userId ?? null,
        entry.route ?? null,
        entry.method ?? null,
        entry.statusCode ?? null,
        entry.durationMs ?? null,
        metadataJson
      )
      .run();

    // Run retention guard probabilistically (~5% of writes) to avoid extra queries on every request.
    if (Math.random() < 0.05) {
      await pruneEventLogs(db);
    }
  })().catch((err) => {
    console.error(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level: 'ERROR',
        event_type: 'LOG_PERSIST_ERROR',
        error: err instanceof Error ? err.message : String(err),
      })
    );
  });

  if (c) {
    safeWaitUntil(c, writePromise);
    return Promise.resolve();
  }

  return writePromise;
}

/**
 * Hono middleware that measures request duration, records API_REQUEST logs,
 * and catches unhandled exceptions to log API_ERROR with stack traces.
 */
export function requestLoggerMiddleware(): MiddlewareHandler<{
  Bindings: Env;
  Variables: Variables;
}> {
  return async (c, next) => {
    const startMs = Date.now();
    const method = c.req.method;
    const route = c.req.path;

    try {
      await next();
    } catch (err) {
      const durationMs = Date.now() - startMs;
      const errorMessage = err instanceof Error ? err.message : 'Internal server error';
      const stack = err instanceof Error ? err.stack : undefined;

      void logEvent(
        c.env?.DB,
        {
          level: 'ERROR',
          eventType: 'API_ERROR',
          userId: c.get('userId') ?? null,
          route,
          method,
          statusCode: 500,
          durationMs,
          metadata: {
            error: errorMessage,
            stack,
          },
        },
        c
      );

      return c.json({ ok: false, error: 'Internal server error' }, 500);
    }

    const durationMs = Date.now() - startMs;

    if (c.error) {
      const err = c.error;
      const errorMessage = err instanceof Error ? err.message : String(err);
      const stack = err instanceof Error ? err.stack : undefined;

      void logEvent(
        c.env?.DB,
        {
          level: 'ERROR',
          eventType: 'API_ERROR',
          userId: c.get('userId') ?? null,
          route,
          method,
          statusCode: 500,
          durationMs,
          metadata: {
            error: errorMessage,
            stack,
          },
        },
        c
      );

      return c.json({ ok: false, error: 'Internal server error' }, 500);
    }

    if (route.startsWith('/api/')) {
      const statusCode = c.res.status;
      const level = statusCode >= 500 ? 'ERROR' : statusCode >= 400 ? 'WARN' : 'INFO';

      void logEvent(
        c.env?.DB,
        {
          level,
          eventType: 'API_REQUEST',
          userId: c.get('userId') ?? null,
          route,
          method,
          statusCode,
          durationMs,
        },
        c
      );
    }
  };
}

