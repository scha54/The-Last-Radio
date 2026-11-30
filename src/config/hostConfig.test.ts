import { describe, expect, it } from 'vitest';
import netlifyToml from '../../netlify.toml?raw';
import vercelJson from '../../vercel.json?raw';

interface VercelHeader {
  key: string;
  value: string;
}
interface VercelConfig {
  buildCommand: string;
  headers: { source: string; headers: VercelHeader[] }[];
}

const REQUIRED = [
  'Strict-Transport-Security',
  'Content-Security-Policy',
  'X-Content-Type-Options',
  'Referrer-Policy',
  'X-Frame-Options',
];

function vercelHeaders(): Record<string, string> {
  const cfg = JSON.parse(vercelJson) as VercelConfig;
  const all = cfg.headers.find((h) => h.source === '/(.*)');
  return Object.fromEntries((all?.headers ?? []).map((h) => [h.key, h.value]));
}

function netlifyHeaders(): Record<string, string> {
  const toml = netlifyToml;
  const out: Record<string, string> = {};
  for (const m of toml.matchAll(/^\s*([A-Za-z-]+)\s*=\s*"(.*)"\s*$/gm)) {
    if (REQUIRED.includes(m[1])) out[m[1]] = m[2];
  }
  return out;
}

describe('host security headers', () => {
  it('sets every required header on Vercel and Netlify', () => {
    for (const name of REQUIRED) {
      expect(vercelHeaders()[name], `vercel ${name}`).toBeTruthy();
      expect(netlifyHeaders()[name], `netlify ${name}`).toBeTruthy();
    }
  });

  it('keeps both hosts identical', () => {
    expect(netlifyHeaders()).toEqual(vercelHeaders());
  });

  it('uses a CSP with no third-party origin and no inline scripts', () => {
    const csp = vercelHeaders()['Content-Security-Policy'];
    expect(csp).not.toMatch(/https?:/);
    expect(csp).toContain("script-src 'self'");
    expect(csp).not.toMatch(/script-src[^;]*unsafe/);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("media-src 'self'");
  });

  it('gates both host builds on validate', () => {
    expect(netlifyToml).toContain('command = "npm run validate && npm run build"');
    expect((JSON.parse(vercelJson) as VercelConfig).buildCommand).toBe('npm run validate && npm run build');
  });
});
