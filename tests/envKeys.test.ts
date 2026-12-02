import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ENV_NEEDS, missingFor, refusal, variablesReadIn } from '../src/envKeys.ts';

const API = join(import.meta.dirname, '..', 'api');
const files = readdirSync(API).filter((name) => name.endsWith('.ts'));

describe('a missing key says its own name', () => {
  it('declares every variable the endpoints actually read', () => {
    const declared = new Set(ENV_NEEDS.map((need) => need.key));
    for (const need of ENV_NEEDS) if (need.alias) declared.add(need.alias);
    const read = files.flatMap((name) => variablesReadIn(readFileSync(join(API, name), 'utf8')).map((key) => ({ name, key })));
    const undeclared = read.filter((entry) => !declared.has(entry.key));
    expect(undeclared.map((entry) => `${entry.name}: ${entry.key}`)).toEqual([]);
  });

  it('names the variable in the refusal, and never its value', () => {
    const { status, body } = refusal('api/chat.ts', 'AI unavailable', {} as NodeJS.ProcessEnv);
    expect(status).toBe(503);
    expect(body.missing).toEqual(['OPENAI_API_KEY']);
    expect(body.fix.join(' ')).toContain('OPENAI_API_KEY');
    expect(body.fix.join(' ')).toContain('OPEN_AI_KEY');
  });

  it('accepts either spelling of the OpenAI key', () => {
    expect(missingFor('api/chat.ts', { OPENAI_API_KEY: 'x' } as NodeJS.ProcessEnv)).toEqual([]);
    expect(missingFor('api/chat.ts', { OPEN_AI_KEY: 'x' } as NodeJS.ProcessEnv)).toEqual([]);
    expect(missingFor('api/chat.ts', {} as NodeJS.ProcessEnv)).toHaveLength(1);
  });

  it('does not cry missing when everything is set', () => {
    const env = Object.fromEntries(ENV_NEEDS.map((need) => [need.key, 'set']));
    expect(refusal('api/notify.ts', 'Not quite', env as NodeJS.ProcessEnv).body.fix[0]).toContain('configured');
  });

  it('treats whitespace and empty strings as missing', () => {
    expect(missingFor('api/store.ts', { KV_REST_API_URL: '  ', KV_REST_API_TOKEN: '  ' } as NodeJS.ProcessEnv)).toHaveLength(2);
  });

  it('reads both spellings out of a source file', () => {
    const source = "process.env.KV_REST_API_URL; process.env['ADMIN_TOKEN']; process.env[\"SITE_URL\"]";
    expect(variablesReadIn(source)).toEqual(['ADMIN_TOKEN', 'KV_REST_API_URL', 'SITE_URL']);
  });
});
