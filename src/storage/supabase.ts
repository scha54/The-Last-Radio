import type { Progress } from '../domain/types';
import { parseProgress } from './persistence';

/** Optional cross-device sync. Inert unless URL and anon key are configured. */
export interface SupabaseConfig {
  url: string;
  anonKey: string;
  /** Identifies the player's row. Any stable string the player chooses. */
  profileId: string;
}

export interface FetchLike {
  (input: string, init?: { method?: string; headers?: Record<string, string>; body?: string }): Promise<{
    ok: boolean;
    status: number;
    json(): Promise<unknown>;
  }>;
}

export interface RemoteProgress {
  pull(): Promise<Progress | null>;
  push(progress: Progress): Promise<boolean>;
}

const TABLE = 'progress';

/** Returns a config only when every value is present. Otherwise null (local-only). */
export function readSupabaseConfig(
  env: Record<string, string | undefined>,
  profileId: string | null,
): SupabaseConfig | null {
  const url = env.VITE_SUPABASE_URL?.trim();
  const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();
  if (!url || !anonKey || !profileId) return null;
  return { url: url.replace(/\/+$/, ''), anonKey, profileId };
}

export function createSupabaseProgress(config: SupabaseConfig | null, fetchFn: FetchLike): RemoteProgress {
  if (!config) return { pull: async () => null, push: async () => false };
  const headers = {
    apikey: config.anonKey,
    Authorization: `Bearer ${config.anonKey}`,
    'Content-Type': 'application/json',
  };
  const endpoint = `${config.url}/rest/v1/${TABLE}`;
  return {
    async pull() {
      try {
        const res = await fetchFn(`${endpoint}?id=eq.${encodeURIComponent(config.profileId)}&select=data`, { headers });
        if (!res.ok) return null;
        const rows = await res.json();
        if (!Array.isArray(rows) || rows.length === 0) return null;
        const row: unknown = rows[0];
        const data = typeof row === 'object' && row !== null ? (row as { data?: unknown }).data : undefined;
        if (data === undefined) return null;
        return parseProgress(JSON.stringify(data));
      } catch {
        return null;
      }
    },
    async push(progress) {
      try {
        const res = await fetchFn(`${endpoint}?on_conflict=id`, {
          method: 'POST',
          headers: { ...headers, Prefer: 'resolution=merge-duplicates' },
          body: JSON.stringify({ id: config.profileId, data: progress }),
        });
        return res.ok;
      } catch {
        return false;
      }
    },
  };
}
