import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { maakBegrenzer, maakStroomVerzamelaar, stroomStaart, type StroomStand } from './aiStroom';

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(1_000_000);
});
afterEach(() => {
  vi.useRealTimers();
});

describe('maakBegrenzer', () => {
  it('roept de eerste keer meteen, en daarna hoogstens één keer per interval', () => {
    const fn = vi.fn();
    const b = maakBegrenzer(fn, 500);
    b.roep();
    expect(fn).toHaveBeenCalledTimes(1);
    for (let i = 0; i < 50; i++) {
      vi.advanceTimersByTime(10);
      b.roep();
    }
    // 500 ms voorbij: één naloop; de vraag op 500 ms zelf komt nog één keer na, op 1000 ms
    expect(fn).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(2000);
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('de laatste vraag komt altijd door (naloop), ook zonder nieuwe vraag', () => {
    const fn = vi.fn();
    const b = maakBegrenzer(fn, 500);
    b.roep();
    b.roep();
    b.roep();
    expect(fn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(499);
    expect(fn).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(1);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('nu() roept meteen en vergeet de wachtende naloop', () => {
    const fn = vi.fn();
    const b = maakBegrenzer(fn, 500);
    b.roep();
    b.roep();
    b.nu();
    expect(fn).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(2);
  });

  it('na stop() roept hij nooit meer, ook niet de wachtende naloop', () => {
    const fn = vi.fn();
    const b = maakBegrenzer(fn, 500);
    b.roep();
    b.roep();
    b.stop();
    vi.advanceTimersByTime(1000);
    b.roep();
    b.nu();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('maakStroomVerzamelaar', () => {
  it('telt alle tekens, maar het scherm krijgt hoogstens vijf keer per seconde een stand', () => {
    const standen: StroomStand[] = [];
    const v = maakStroomVerzamelaar((s) => standen.push(s));
    // 1000 stukjes van 10 tekens, één per milliseconde: één seconde lang
    for (let i = 0; i < 1000; i++) {
      v.voegToe('abcdefghij');
      vi.advanceTimersByTime(1);
    }
    vi.advanceTimersByTime(500);
    expect(standen.length).toBeLessThanOrEqual(7);
    expect(standen.length).toBeGreaterThanOrEqual(5);
    const laatste = standen[standen.length - 1];
    expect(laatste.tekens).toBe(10_000);
    expect(laatste.tekst.length).toBe(3000);
    expect(laatste.tekst.endsWith('abcdefghij')).toBe(true);
  });

  it('het laatste stuk is het einde van de tekst, ook na veel knippen', () => {
    let laatste: StroomStand | null = null;
    const v = maakStroomVerzamelaar((s) => { laatste = s; }, { staart: 5, interval: 100 });
    for (const c of 'abcdefghijklmnopqrstuvwxyz') v.voegToe(c);
    vi.advanceTimersByTime(100);
    expect(laatste).toEqual({ tekst: 'vwxyz', tekens: 26 });
  });

  it('een korte tekst komt volledig door', () => {
    let laatste: StroomStand | null = null;
    const v = maakStroomVerzamelaar((s) => { laatste = s; });
    v.voegToe('Hallo ');
    v.voegToe('wereld');
    vi.advanceTimersByTime(200);
    expect(laatste).toEqual({ tekst: 'Hallo wereld', tekens: 12 });
  });

  it('wis() begint opnieuw en zet dat meteen op het scherm', () => {
    let laatste: StroomStand | null = null;
    const v = maakStroomVerzamelaar((s) => { laatste = s; });
    v.voegToe('oud');
    v.wis();
    expect(laatste).toEqual({ tekst: '', tekens: 0 });
    vi.advanceTimersByTime(200);
    v.voegToe('nieuw');
    vi.advanceTimersByTime(200);
    expect(laatste).toEqual({ tekst: 'nieuw', tekens: 5 });
  });

  it('negeert lege stukjes en iets wat geen tekst is', () => {
    const fn = vi.fn();
    const v = maakStroomVerzamelaar(fn);
    v.voegToe('');
    v.voegToe(undefined as unknown as string);
    vi.advanceTimersByTime(1000);
    expect(fn).not.toHaveBeenCalled();
  });

  it('na stop() (unmount) gaat er niets meer naar het scherm en staat er geen timer meer', () => {
    const fn = vi.fn();
    const v = maakStroomVerzamelaar(fn);
    v.voegToe('a');
    v.voegToe('b');
    v.stop();
    v.voegToe('c');
    vi.advanceTimersByTime(1000);
    expect(fn).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('stroomStaart', () => {
  it('knipt alleen als de tekst te lang is', () => {
    expect(stroomStaart('abc', 5)).toBe('abc');
    expect(stroomStaart('abcdefgh', 5)).toBe('defgh');
  });
});
