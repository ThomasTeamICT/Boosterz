import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { neemWelkom, WELKOM_SLEUTEL, zetWelkom } from './nieuwWelkom';

function nepOpslag(): Storage {
  const m = new Map<string, string>();
  return {
    get length() { return m.size; },
    clear: () => m.clear(),
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    key: (i: number) => [...m.keys()][i] ?? null,
    removeItem: (k: string) => { m.delete(k); },
    setItem: (k: string, v: string) => { m.set(k, String(v)); },
  };
}

describe('nieuwWelkom', () => {
  beforeEach(() => { vi.stubGlobal('sessionStorage', nepOpslag()); });
  afterEach(() => { vi.unstubAllGlobals(); });

  it('zonder vlag: onwaar', () => {
    expect(neemWelkom('c1')).toBe(false);
  });

  it('waar voor precies deze cursus, en maar één keer', () => {
    zetWelkom('c1');
    expect(neemWelkom('c1')).toBe(true);
    expect(neemWelkom('c1')).toBe(false);
    expect(sessionStorage.getItem(WELKOM_SLEUTEL)).toBeNull();
  });

  it('een vlag voor een andere cursus blijft staan', () => {
    zetWelkom('c1');
    expect(neemWelkom('c2')).toBe(false);
    expect(neemWelkom('c1')).toBe(true);
  });

  it('een lege of ongeldige id doet niets', () => {
    zetWelkom('');
    expect(sessionStorage.getItem(WELKOM_SLEUTEL)).toBeNull();
    expect(neemWelkom('')).toBe(false);
    zetWelkom(undefined as unknown as string);
    expect(neemWelkom(undefined as unknown as string)).toBe(false);
  });

  it('gooit nooit als de sessieopslag ontbreekt of faalt', () => {
    vi.stubGlobal('sessionStorage', {
      getItem: () => { throw new Error('geblokkeerd'); },
      setItem: () => { throw new Error('geblokkeerd'); },
      removeItem: () => { throw new Error('geblokkeerd'); },
    });
    expect(() => zetWelkom('c1')).not.toThrow();
    expect(neemWelkom('c1')).toBe(false);
    vi.unstubAllGlobals();
    expect(() => zetWelkom('c1')).not.toThrow();
    expect(() => neemWelkom('c1')).not.toThrow();
  });
});
