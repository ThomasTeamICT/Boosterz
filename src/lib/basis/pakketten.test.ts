// Het register van de pakketten: het klopt met het manifest van het bewijsmodel en met de lesmachine.

import { describe, expect, it } from 'vitest';
import { lichtkamerMoment } from './bewijs/lichtkamerManifest';
import { EIND_SLUG } from './basisRoutes';
import { WERKT_NAAR } from './kalender';
import {
  BEGINSCHERMEN,
  PAKKET_BEGINSCHERMEN,
  PAKKET_LIJST,
  PAKKETTEN,
  pakketBeginScherm,
  pakketBijMoment,
  pakketLeerjaar,
  pakketVan,
  pakketVoor,
  pakkettenVoorLeerjaar,
  volledigAdres,
} from './pakketten';

describe('het register en het manifest', () => {
  const p = PAKKETTEN.lichtkamer;
  const moment = lichtkamerMoment(p.moment);

  it('het moment van het register staat in het manifest, met hetzelfde eindmoment en dezelfde set', () => {
    expect(moment, p.moment).toBeDefined();
    expect(moment?.eindmoment).toBe(p.eind);
    expect(EIND_SLUG[p.eind]).toBe(p.moment);
    for (const d of p.doelen) expect(d.set).toBe(moment?.set);
  });

  it('register en manifest noemen precies dezelfde doelen, in dezelfde volgorde', () => {
    const uitManifest = (moment?.doelen ?? []).map((d) => `${d.set}/${d.id}`);
    expect(p.doelen.map((d) => `${d.set}/${d.id}`)).toEqual(uitManifest);
    expect(p.doelen).toHaveLength(3);
  });

  it('de leerjaren werken naar het eindmoment van het pakket, het laatste is het leerjaar van het eindmoment zelf', () => {
    for (const lj of p.leerjaren) expect(WERKT_NAAR[lj]).toBe(p.eind);
    expect(p.leerjaren).toEqual(['L3', 'L4']);
  });

  it('elk pakket staat onder zijn eigen naam', () => {
    for (const [naam, pak] of Object.entries(PAKKETTEN)) expect(pak.naam).toBe(naam);
  });
});

describe('opzoeken', () => {
  it('pakketVan en pakketBijMoment kennen alleen wat bestaat', () => {
    expect(pakketVan('lichtkamer')?.titel).toBe('Lichtkamer: schaduwtheater');
    expect(pakketVan('toString')).toBeUndefined();
    expect(pakketVan('__proto__')).toBeUndefined();
    expect(pakketVan(undefined)).toBeUndefined();
    expect(pakketBijMoment('lichtkamer', 'einde-4de')).toBe(PAKKETTEN.lichtkamer);
    expect(pakketBijMoment('lichtkamer', 'einde-6de')?.titel).toBe('Lichtkamer: lichtlabo');
    expect(pakketBijMoment('lichtkamer', 'einde-kleuter')?.titel).toBe('Lichtkamer: poppenhuis');
    expect(pakketBijMoment('lichtkamer', 'einde-2de')).toBeUndefined();
    expect(pakketBijMoment('lichtkamer', undefined)).toBeUndefined();
  });

  it('pakketLeerjaar leest alleen de leerjaren van het pakket', () => {
    const p = PAKKETTEN.lichtkamer;
    expect(pakketLeerjaar(p, 'L3')).toBe('L3');
    expect(pakketLeerjaar(p, ' l4 ')).toBe('L4');
    for (const x of ['L5', 'K3', 'alle', '', null, undefined]) expect(pakketLeerjaar(p, x)).toBeUndefined();
  });

  it('pakketBeginScherm leest alleen de bekende schermen', () => {
    for (const s of PAKKET_BEGINSCHERMEN) expect(pakketBeginScherm(s)).toBe(s);
    expect(pakketBeginScherm('xyz')).toBeUndefined();
    expect(pakketBeginScherm(null)).toBeUndefined();
  });
});

describe('volledigAdres', () => {
  it('zet de plaats van de app, een hekje en het pad aan elkaar, zonder zoekopdracht of oude hash', () => {
    expect(volledigAdres('/basis/oefen/lichtkamer/einde-4de', { origin: 'https://thomasteamict.github.io', pathname: '/Boosterz/' })).toBe(
      'https://thomasteamict.github.io/Boosterz/#/basis/oefen/lichtkamer/einde-4de',
    );
    expect(volledigAdres('/basis/oefen/lichtkamer/einde-4de', { origin: 'http://localhost:4188', pathname: '/' })).toBe(
      'http://localhost:4188/#/basis/oefen/lichtkamer/einde-4de',
    );
  });
});

describe('de drie momenten van de Lichtkamer (LM-7)', () => {
  it('de lijst loopt van jong naar oud: kleuter, 4de, 6de; PAKKETTEN.lichtkamer blijft het 4de', () => {
    expect(PAKKET_LIJST.map((p) => p.moment)).toEqual(['einde-kleuter', 'einde-4de', 'einde-6de']);
    expect(PAKKET_LIJST.map((p) => p.titel)).toEqual(['Lichtkamer: poppenhuis', 'Lichtkamer: schaduwtheater', 'Lichtkamer: lichtlabo']);
    expect(PAKKET_LIJST[1]).toBe(PAKKETTEN.lichtkamer);
    expect(PAKKETTEN.lichtkamer.tegelSub).toBe('wetenschap en techniek, licht en schaduw, 3de en 4de leerjaar');
  });

  it.each(PAKKET_LIJST.map((p) => [p.moment, p] as const))('%s: register en manifest noemen dezelfde set en dezelfde doelen, in dezelfde volgorde', (_naam, p) => {
    const moment = lichtkamerMoment(p.moment);
    expect(moment, p.moment).toBeDefined();
    expect(moment?.eindmoment).toBe(p.eind);
    expect(EIND_SLUG[p.eind]).toBe(p.moment);
    for (const d of p.doelen) expect(d.set).toBe(moment?.set);
    expect(p.doelen.map((d) => `${d.set}/${d.id}`)).toEqual((moment?.doelen ?? []).map((d) => `${d.set}/${d.id}`));
    for (const lj of p.leerjaren) expect(WERKT_NAAR[lj]).toBe(p.eind);
    expect(p.leerjaren[p.leerjaren.length - 1]).toBe(p.eind);
  });

  it('leerjaren (Z4): kleuter alleen K3, het 6de L5 en L6', () => {
    expect(pakketBijMoment('lichtkamer', 'einde-kleuter')?.leerjaren).toEqual(['K3']);
    expect(pakketBijMoment('lichtkamer', 'einde-6de')?.leerjaren).toEqual(['L5', 'L6']);
  });

  it('pakketVoor geeft het pakket van een eindmoment, en zonder pakket het 4de', () => {
    expect(pakketVoor('lichtkamer', 'K3').moment).toBe('einde-kleuter');
    expect(pakketVoor('lichtkamer', 'L4')).toBe(PAKKETTEN.lichtkamer);
    expect(pakketVoor('lichtkamer', 'L6').moment).toBe('einde-6de');
  });

  it('de beginschermen van elk moment zijn de oefeningen van het manifest, naast de keuze, de check en Wat ik al kan', () => {
    expect(BEGINSCHERMEN['einde-4de']).toBe(PAKKET_BEGINSCHERMEN);
    for (const p of PAKKET_LIJST) {
      const oefeningen = lichtkamerMoment(p.moment)?.oefeningen.map((o) => o.id) ?? [];
      expect([...BEGINSCHERMEN[p.moment]].sort(), p.moment).toEqual(['check', 'kan', 'keuze', ...oefeningen].sort());
    }
  });

  it('pakketBeginScherm leest alleen de schermen van het moment; zonder moment het 4de', () => {
    expect(pakketBeginScherm('drie-kaartjes')).toBe('drie-kaartjes');
    expect(pakketBeginScherm('wie-maakt-licht')).toBeUndefined();
    expect(pakketBeginScherm('wie-maakt-licht', 'einde-kleuter')).toBe('wie-maakt-licht');
    expect(pakketBeginScherm('drie-kaartjes', 'einde-kleuter')).toBeUndefined();
    expect(pakketBeginScherm('onderzoek-gordijn', 'einde-6de')).toBe('onderzoek-gordijn');
    expect(pakketBeginScherm('onderzoek-schaduw', 'einde-6de')).toBeUndefined();
    expect(pakketBeginScherm('kan', 'einde-6de')).toBe('kan');
  });

  it('pakketLeerjaar werkt per moment: L5 hoort bij het 6de en niet bij het 4de', () => {
    expect(pakketLeerjaar(pakketVoor('lichtkamer', 'L6'), 'l5')).toBe('L5');
    expect(pakketLeerjaar(PAKKETTEN.lichtkamer, 'L5')).toBeUndefined();
    expect(pakketLeerjaar(pakketVoor('lichtkamer', 'K3'), 'K3')).toBe('K3');
    expect(pakketLeerjaar(pakketVoor('lichtkamer', 'K3'), 'K2')).toBeUndefined();
  });

  it('Klaar om te geven: K3 het poppenhuis, L3 en L4 het schaduwtheater, L5 en L6 het lichtlabo; niet in het buitengewoon onderwijs', () => {
    const titels = (lj: Parameters<typeof pakkettenVoorLeerjaar>[1]) => pakkettenVoorLeerjaar('bao', lj).map((p) => p.titel);
    expect(titels('K3')).toEqual(['Lichtkamer: poppenhuis']);
    expect(titels('L3')).toEqual(['Lichtkamer: schaduwtheater']);
    expect(titels('L4')).toEqual(['Lichtkamer: schaduwtheater']);
    expect(titels('L5')).toEqual(['Lichtkamer: lichtlabo']);
    expect(titels('L6')).toEqual(['Lichtkamer: lichtlabo']);
    for (const lj of ['K1', 'K2', 'L1', 'L2'] as const) expect(titels(lj), lj).toEqual([]);
    expect(pakkettenVoorLeerjaar('bubao', 'K3')).toEqual([]);
  });
});
