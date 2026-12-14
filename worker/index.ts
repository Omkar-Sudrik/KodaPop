import { Hono } from 'hono';
import type { Context } from 'hono';
import { generateSalt, generateSessionToken, hashPassword, verifyPassword } from './crypto';
import { logEvent, requestLoggerMiddleware } from './logger';
import type {
  CloudProgress,
  Env,
  EventLogRow,
  ProgressSyncRequest,
  PublicUser,
  UserProgressRow,
  UserRow,
  Variables,
} from './types';

type AppContext = Context<{ Bindings: Env; Variables: Variables }>;

const USERNAME_REGEX = /^[a-zA-Z0-9_]{3,20}$/;
const SESSION_TTL_DAYS = 30;
const DEFAULT_ADMIN_KEY = 'kodapop-dev-admin';

const app = new Hono<{ Bindings: Env; Variables: Variables }>();

app.use('/api/*', requestLoggerMiddleware());

app.onError((err, c) => {
  void logEvent(
    c.env?.DB,
    {
      level: 'ERROR',
      eventType: 'API_ERROR',
      userId: c.get('userId') ?? null,
      route: c.req.path,
      method: c.req.method,
      statusCode: 500,
      metadata: {
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      },
    },
    c
  );
  return c.json({ ok: false, error: 'Internal server error' }, 500);
});

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    username: row.username,
    activeTrack: row.active_track,
    difficulty: row.difficulty,
    createdAt: row.created_at,
  };
}

function toCloudProgress(row: UserProgressRow): CloudProgress {
  return {
    xp: row.xp,
    streak: row.streak,
    hearts: row.hearts,
    gems: row.gems,
    leagueTier: row.league_tier,
    progressJson: row.progress_json,
    updatedAt: row.updated_at,
  };
}

async function createSession(db: D1Database, userId: string): Promise<string> {
  const token = generateSessionToken();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000);

  await db
    .prepare('INSERT INTO sessions (token, user_id, expires_at, created_at) VALUES (?, ?, ?, ?)')
    .bind(token, userId, expiresAt.toISOString(), now.toISOString())
    .run();

  return token;
}

async function authenticateBearer(c: AppContext): Promise<{ user: UserRow; token: string } | null> {
  const authHeader = c.req.header('Authorization') ?? '';
  if (!authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return null;
  }

  const nowIso = new Date().toISOString();
  const row = await c.env.DB.prepare(
    `SELECT u.id, u.username, u.password_hash, u.salt, u.active_track, u.difficulty, u.created_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token = ? AND s.expires_at > ?`
  )
    .bind(token, nowIso)
    .first<UserRow>();

  if (!row) {
    return null;
  }

  c.set('userId', row.id);
  return { user: row, token };
}

// ---------------------------------------------------------------------------
// Health Check
// ---------------------------------------------------------------------------
app.get('/api/health', async (c) => {
  let dbConnected = false;
  try {
    const res = await c.env.DB.prepare('SELECT 1 AS ok').first<{ ok: number }>();
    dbConnected = res?.ok === 1;
  } catch {
    dbConnected = false;
  }

  return c.json({
    ok: true,
    service: 'kodapop-api',
    dbConnected,
    timestamp: new Date().toISOString(),
  });
});

// ---------------------------------------------------------------------------
// Auth: Signup
// ---------------------------------------------------------------------------
app.post('/api/auth/signup', async (c) => {
  const body = await c.req.json<{
    username?: string;
    password?: string;
    activeTrack?: string;
    difficulty?: string;
  }>().catch(() => null);

  if (!body) {
    return c.json({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';
  const activeTrack = typeof body.activeTrack === 'string' && body.activeTrack.trim()
    ? body.activeTrack.trim()
    : 'python';
  const difficulty = typeof body.difficulty === 'string' && body.difficulty.trim()
    ? body.difficulty.trim()
    : 'beginner';

  if (!USERNAME_REGEX.test(username)) {
    return c.json(
      { ok: false, error: 'Username must be 3-20 alphanumeric or underscore characters' },
      400
    );
  }

  if (password.length < 6) {
    return c.json({ ok: false, error: 'Password must be at least 6 characters' }, 400);
  }

  const existing = await c.env.DB.prepare('SELECT id FROM users WHERE username = ?')
    .bind(username)
    .first<{ id: string }>();

  if (existing) {
    return c.json({ ok: false, error: 'Username is already taken' }, 409);
  }

  const userId = crypto.randomUUID();
  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const nowIso = new Date().toISOString();

  await c.env.DB.prepare(
    `INSERT INTO users (id, username, password_hash, salt, active_track, difficulty, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  )
    .bind(userId, username, passwordHash, salt, activeTrack, difficulty, nowIso)
    .run();

  await c.env.DB.prepare(
    `INSERT INTO user_progress (user_id, xp, streak, hearts, gems, league_tier, progress_json, updated_at)
     VALUES (?, 0, 0, 5, 50, 'bronze', '{}', ?)`
  )
    .bind(userId, nowIso)
    .run();

  const token = await createSession(c.env.DB, userId);
  c.set('userId', userId);

  void logEvent(
    c.env.DB,
    {
      level: 'INFO',
      eventType: 'AUTH_SIGNUP',
      userId,
      route: c.req.path,
      method: c.req.method,
      statusCode: 201,
      metadata: { username, activeTrack, difficulty },
    },
    c
  );

  return c.json(
    {
      ok: true,
      token,
      user: {
        id: userId,
        username,
        activeTrack,
        difficulty,
        createdAt: nowIso,
      },
      progress: {
        xp: 0,
        streak: 0,
        hearts: 5,
        gems: 50,
        leagueTier: 'bronze',
        progressJson: '{}',
        updatedAt: nowIso,
      },
    },
    201
  );
});

// ---------------------------------------------------------------------------
// Auth: Login
// ---------------------------------------------------------------------------
app.post('/api/auth/login', async (c) => {
  const body = await c.req.json<{ username?: string; password?: string }>().catch(() => null);
  if (!body) {
    return c.json({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  const username = typeof body.username === 'string' ? body.username.trim() : '';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!username || !password) {
    return c.json({ ok: false, error: 'Username and password are required' }, 400);
  }

  const userRow = await c.env.DB.prepare(
    'SELECT id, username, password_hash, salt, active_track, difficulty, created_at FROM users WHERE username = ?'
  )
    .bind(username)
    .first<UserRow>();

  if (!userRow) {
    void logEvent(
      c.env.DB,
      {
        level: 'WARN',
        eventType: 'AUTH_LOGIN',
        route: c.req.path,
        method: c.req.method,
        statusCode: 401,
        metadata: { username, reason: 'user_not_found' },
      },
      c
    );
    return c.json({ ok: false, error: 'Invalid username or password' }, 401);
  }

  const valid = await verifyPassword(password, userRow.salt, userRow.password_hash);
  if (!valid) {
    void logEvent(
      c.env.DB,
      {
        level: 'WARN',
        eventType: 'AUTH_LOGIN',
        userId: userRow.id,
        route: c.req.path,
        method: c.req.method,
        statusCode: 401,
        metadata: { username, reason: 'invalid_password' },
      },
      c
    );
    return c.json({ ok: false, error: 'Invalid username or password' }, 401);
  }

  const token = await createSession(c.env.DB, userRow.id);
  c.set('userId', userRow.id);

  let progressRow = await c.env.DB.prepare(
    'SELECT user_id, xp, streak, hearts, gems, league_tier, progress_json, updated_at FROM user_progress WHERE user_id = ?'
  )
    .bind(userRow.id)
    .first<UserProgressRow>();

  if (!progressRow) {
    const nowIso = new Date().toISOString();
    await c.env.DB.prepare(
      `INSERT INTO user_progress (user_id, xp, streak, hearts, gems, league_tier, progress_json, updated_at)
       VALUES (?, 0, 0, 5, 50, 'bronze', '{}', ?)`
    )
      .bind(userRow.id, nowIso)
      .run();
    progressRow = {
      user_id: userRow.id,
      xp: 0,
      streak: 0,
      hearts: 5,
      gems: 50,
      league_tier: 'bronze',
      progress_json: '{}',
      updated_at: nowIso,
    };
  }

  void logEvent(
    c.env.DB,
    {
      level: 'INFO',
      eventType: 'AUTH_LOGIN',
      userId: userRow.id,
      route: c.req.path,
      method: c.req.method,
      statusCode: 200,
      metadata: { username },
    },
    c
  );

  return c.json({
    ok: true,
    token,
    user: toPublicUser(userRow),
    progress: toCloudProgress(progressRow),
  });
});

// ---------------------------------------------------------------------------
// Auth: Me
// ---------------------------------------------------------------------------
app.get('/api/auth/me', async (c) => {
  const auth = await authenticateBearer(c);
  if (!auth) {
    return c.json({ ok: false, error: 'Unauthorized' }, 401);
  }

  const progressRow = await c.env.DB.prepare(
    'SELECT user_id, xp, streak, hearts, gems, league_tier, progress_json, updated_at FROM user_progress WHERE user_id = ?'
  )
    .bind(auth.user.id)
    .first<UserProgressRow>();

  return c.json({
    ok: true,
    user: toPublicUser(auth.user),
    progress: progressRow ? toCloudProgress(progressRow) : null,
  });
});

// ---------------------------------------------------------------------------
// Progress Sync
// ---------------------------------------------------------------------------
app.post('/api/progress/sync', async (c) => {
  const auth = await authenticateBearer(c);
  if (!auth) {
    return c.json({ ok: false, error: 'Unauthorized' }, 401);
  }

  const body = await c.req.json<Partial<ProgressSyncRequest>>().catch(() => null);
  if (!body) {
    return c.json({ ok: false, error: 'Invalid JSON request body' }, 400);
  }

  const incomingXp = Number.isFinite(body.xp) ? Math.max(0, Math.floor(body.xp!)) : 0;
  const incomingStreak = Number.isFinite(body.streak) ? Math.max(0, Math.floor(body.streak!)) : 0;
  const incomingHearts = Number.isFinite(body.hearts) ? Math.max(0, Math.floor(body.hearts!)) : 5;
  const incomingGems = Number.isFinite(body.gems) ? Math.max(0, Math.floor(body.gems!)) : 50;
  const incomingTier =
    typeof body.leagueTier === 'string' && body.leagueTier.trim()
      ? body.leagueTier.trim().toLowerCase()
      : 'bronze';
  const incomingProgressJson =
    typeof body.progressJson === 'string' ? body.progressJson : JSON.stringify(body.progressJson ?? {});

  const existing = await c.env.DB.prepare(
    'SELECT user_id, xp, streak, hearts, gems, league_tier, progress_json, updated_at FROM user_progress WHERE user_id = ?'
  )
    .bind(auth.user.id)
    .first<UserProgressRow>();

  const nowIso = new Date().toISOString();

  // Preserve higher XP & progress state so offline/stale clients never overwrite backward.
  const keepExistingProgress = existing !== null && existing.xp > incomingXp;
  const finalXp = keepExistingProgress ? existing.xp : incomingXp;
  const finalProgressJson = keepExistingProgress ? existing.progress_json : incomingProgressJson;
  const finalLeagueTier = keepExistingProgress ? existing.league_tier : incomingTier;
  const finalStreak = existing ? Math.max(existing.streak, incomingStreak) : incomingStreak;
  const finalHearts = keepExistingProgress ? existing.hearts : incomingHearts;
  const finalGems = existing ? Math.max(existing.gems, incomingGems) : incomingGems;

  await c.env.DB.prepare(
    `INSERT INTO user_progress (user_id, xp, streak, hearts, gems, league_tier, progress_json, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON CONFLICT(user_id) DO UPDATE SET
       xp = excluded.xp,
       streak = excluded.streak,
       hearts = excluded.hearts,
       gems = excluded.gems,
       league_tier = excluded.league_tier,
       progress_json = excluded.progress_json,
       updated_at = excluded.updated_at`
  )
    .bind(
      auth.user.id,
      finalXp,
      finalStreak,
      finalHearts,
      finalGems,
      finalLeagueTier,
      finalProgressJson,
      nowIso
    )
    .run();

  const promoted =
    body.event === 'LEAGUE_PROMOTE' ||
    (existing !== null && !keepExistingProgress && existing.league_tier !== finalLeagueTier);

  void logEvent(
    c.env.DB,
    {
      level: 'INFO',
      eventType: promoted ? 'LEAGUE_PROMOTE' : 'PROGRESS_SYNC',
      userId: auth.user.id,
      route: c.req.path,
      method: c.req.method,
      statusCode: 200,
      metadata: {
        xp: finalXp,
        streak: finalStreak,
        leagueTier: finalLeagueTier,
        preservedHigherCloudState: keepExistingProgress,
      },
    },
    c
  );

  return c.json({
    ok: true,
    progress: {
      xp: finalXp,
      streak: finalStreak,
      hearts: finalHearts,
      gems: finalGems,
      leagueTier: finalLeagueTier,
      progressJson: finalProgressJson,
      updatedAt: nowIso,
    },
  });
});

// ---------------------------------------------------------------------------
// League Leaderboard
// ---------------------------------------------------------------------------
app.get('/api/league/leaderboard', async (c) => {
  const tier = c.req.query('tier')?.trim().toLowerCase();

  let rows: Array<{
    user_id: string;
    username: string;
    xp: number;
    streak: number;
    league_tier: string;
    updated_at: string;
  }>;

  if (tier) {
    const result = await c.env.DB.prepare(
      `SELECT up.user_id, u.username, up.xp, up.streak, up.league_tier, up.updated_at
       FROM user_progress up
       INNER JOIN users u ON u.id = up.user_id
       WHERE up.league_tier = ?
       ORDER BY up.xp DESC
       LIMIT 25`
    )
      .bind(tier)
      .all<{
        user_id: string;
        username: string;
        xp: number;
        streak: number;
        league_tier: string;
        updated_at: string;
      }>();
    rows = result.results ?? [];
  } else {
    const result = await c.env.DB.prepare(
      `SELECT up.user_id, u.username, up.xp, up.streak, up.league_tier, up.updated_at
       FROM user_progress up
       INNER JOIN users u ON u.id = up.user_id
       ORDER BY up.xp DESC
       LIMIT 25`
    ).all<{
      user_id: string;
      username: string;
      xp: number;
      streak: number;
      league_tier: string;
      updated_at: string;
    }>();
    rows = result.results ?? [];
  }

  return c.json({
    ok: true,
    leaderboard: rows.map((r, index) => ({
      rank: index + 1,
      userId: r.user_id,
      username: r.username,
      xp: r.xp,
      streak: r.streak,
      leagueTier: r.league_tier,
      updatedAt: r.updated_at,
    })),
  });
});

// ---------------------------------------------------------------------------
// Admin Log Inspector
// ---------------------------------------------------------------------------
app.get('/api/logs', async (c) => {
  const providedKey = c.req.header('X-Admin-Key') ?? '';
  const expectedKey = c.env.ADMIN_KEY || DEFAULT_ADMIN_KEY;

  if (!providedKey || providedKey !== expectedKey) {
    return c.json({ ok: false, error: 'Forbidden' }, 403);
  }

  const level = c.req.query('level')?.trim().toUpperCase();
  const eventType = c.req.query('event_type')?.trim();

  const clauses: string[] = [];
  const params: Array<string | number> = [];

  if (level && ['INFO', 'WARN', 'ERROR'].includes(level)) {
    clauses.push('level = ?');
    params.push(level);
  }

  if (eventType) {
    clauses.push('event_type = ?');
    params.push(eventType);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(' AND ')}` : '';
  const sql = `SELECT id, timestamp, level, event_type, user_id, route, method, status_code, duration_ms, metadata_json
               FROM event_logs
               ${whereSql}
               ORDER BY id DESC
               LIMIT 100`;

  const result = await c.env.DB.prepare(sql)
    .bind(...params)
    .all<EventLogRow>();

  return c.json({
    ok: true,
    logs: result.results ?? [],
  });
});

// Return JSON 404 for unmatched /api/* routes instead of serving SPA HTML.
app.all('/api/*', (c) => {
  return c.json({ ok: false, error: 'API route not found' }, 404);
});

// Fallback: forward all non-/api/* requests to static Vite SPA assets.
app.all('*', (c) => {
  return c.env.ASSETS.fetch(c.req.raw);
});

export default app;

