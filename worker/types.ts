export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ADMIN_KEY?: string;
}

export interface Variables {
  userId?: string;
}

export interface UserRow {
  id: string;
  username: string;
  password_hash: string;
  salt: string;
  active_track: string;
  difficulty: string;
  created_at: string;
}

export interface SessionRow {
  token: string;
  user_id: string;
  expires_at: string;
  created_at: string;
}

export interface UserProgressRow {
  user_id: string;
  xp: number;
  streak: number;
  hearts: number;
  gems: number;
  league_tier: string;
  progress_json: string;
  updated_at: string;
}

export type LogLevel = 'INFO' | 'WARN' | 'ERROR';

export interface EventLogRow {
  id: number;
  timestamp: string;
  level: LogLevel;
  event_type: string;
  user_id: string | null;
  route: string | null;
  method: string | null;
  status_code: number | null;
  duration_ms: number | null;
  metadata_json: string | null;
}

export interface PublicUser {
  id: string;
  username: string;
  activeTrack: string;
  difficulty: string;
  createdAt: string;
}

export interface CloudProgress {
  xp: number;
  streak: number;
  hearts: number;
  gems: number;
  leagueTier: string;
  progressJson: string;
  updatedAt: string;
}

export interface ProgressSyncRequest {
  xp: number;
  streak: number;
  hearts: number;
  gems: number;
  leagueTier: string;
  progressJson: string;
  event?: string;
}

export interface LogEntryInput {
  level: LogLevel;
  eventType: string;
  userId?: string | null;
  route?: string | null;
  method?: string | null;
  statusCode?: number | null;
  durationMs?: number | null;
  metadata?: Record<string, unknown> | null;
}

