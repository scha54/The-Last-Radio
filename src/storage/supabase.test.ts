import { describe, expect, it } from 'vitest';
import { defaultProgress } from './persistence';
import { createSupabaseProgress, readSupabaseConfig, type FetchLike } from './supabase';

const cfg = { url: 'https://x.supabase.co', anonKey: 'k', profileId: 'me' };

function fake(status: number, body: unknown, calls: { url: string; body?: string }[] = []): FetchLike {
  return async (url, init) => {
    calls.push({ url, body: init?.body });
    return { ok: status >= 200 && status < 300, status, json: async () => body };
  };
}

describe('supabase adapter', () => {
  it('is inert without config', async () => {
    expect(readSupabaseConfig({}, 'me')).toBeNull();
    expect(readSupabaseConfig({ VITE_SUPABASE_URL: 'u', VITE_SUPABASE_ANON_KEY: 'k' }, null)).toBeNull();
    const calls: { url: string }[] = [];
    const r = createSupabaseProgress(null, fake(200, [], calls));
    expect(await r.pull()).toBeNull();
    expect(await r.push(defaultProgress())).toBe(false);
    expect(calls).toHaveLength(0);
  });

  it('reads config and trims trailing slash', () => {
    const c = readSupabaseConfig({ VITE_SUPABASE_URL: 'https://a.co/', VITE_SUPABASE_ANON_KEY: 'k' }, 'p');
    expect(c).toEqual({ url: 'https://a.co', anonKey: 'k', profileId: 'p' });
  });

  it('pulls and validates remote data', async () => {
    const p = { ...defaultProgress(), solved: ['a'], volume: 5 };
    const r = createSupabaseProgress(cfg, fake(200, [{ data: p }]));
    const got = await r.pull();
    expect(got?.solved).toEqual(['a']);
    expect(got?.volume).toBe(1);
  });

  it('falls back to defaults on corrupt rows and null on failures', async () => {
    expect((await createSupabaseProgress(cfg, fake(200, [{ data: { version: 9 } }])).pull())?.solved).toEqual([]);
    expect(await createSupabaseProgress(cfg, fake(200, [])).pull()).toBeNull();
    expect(await createSupabaseProgress(cfg, fake(500, [])).pull()).toBeNull();
    const boom: FetchLike = async () => {
      throw new Error('offline');
    };
    expect(await createSupabaseProgress(cfg, boom).pull()).toBeNull();
    expect(await createSupabaseProgress(cfg, boom).push(defaultProgress())).toBe(false);
  });

  it('pushes an upsert', async () => {
    const calls: { url: string; body?: string }[] = [];
    const ok = await createSupabaseProgress(cfg, fake(201, null, calls)).push(defaultProgress());
    expect(ok).toBe(true);
    expect(calls[0].url).toContain('/rest/v1/progress?on_conflict=id');
    expect(JSON.parse(calls[0].body ?? '{}').id).toBe('me');
  });
});
