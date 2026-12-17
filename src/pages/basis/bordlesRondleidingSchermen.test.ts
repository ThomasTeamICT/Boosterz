// De losse bordlessen en de rondleiding als statische opmaak (renderToStaticMarkup in een StaticRouter, zonder jsdom). Effecten
// draaien niet; de stand van de sets en van het lesbestand wordt dus meegegeven aan de deelcomponenten.

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { createElement, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { BordlesTegel, KlaarOmTeGeven } from '../../components/basis/PakketTegel';
import { BORDLESSEN, bordlesVan, bordlessenBijDoel, bordlessenPerGroep, bordlessenTegelSub, bordlessenVoorLeerjaar } from '../../lib/basis/bordlessen';
import { basisPad } from '../../lib/basis/basisRoutes';
import { LEERJAREN_BASIS } from '../../lib/basis/kalender';
import { HALTES } from '../../lib/basis/rondleiding';
import type { MinimumdoelenSetBestand } from '../../lib/minimumdoelen';
import { BasisDeel } from './BasisDeel';
import { BordlesScherm, DoelenDeel, SpelerDeel } from './BordlesScherm';
import { BordlessenInhoud, BordlessenScherm } from './BordlessenScherm';
import { DOEL_DELEN, type DoelDeelProps } from './DoelScherm';
import { RondleidingScherm } from './RondleidingScherm';
import { StartInhoud } from './StartScherm';

const lees = (rel: string) => readFileSync(fileURLToPath(new URL(rel, import.meta.url)), 'utf8');
const tel = (html: string, patroon: RegExp) => (html.match(patroon) ?? []).length;
const tekst = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

function inRouter(el: ReactElement, pad = '/'): string {
  const spion = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    return renderToStaticMarkup(createElement(StaticRouter, { location: pad }, el));
  } finally {
    spion.mockRestore();
  }
}
function pagina(pad: string): string {
  return inRouter(createElement(Routes, null, createElement(Route, { path: '/basis/*', element: createElement(BasisDeel) })), pad);
}

const BORDLES = bordlesVan('cijferend-optellen')!;
/** De echte set, zoals de app hem laadt. */
const SET = JSON.parse(lees('../../../public/leerplannen/minimumdoelen/ODS_3406.json')) as MinimumdoelenSetBestand;
const klaar = { stand: () => ({ status: 'klaar' as const, bestand: SET }), opnieuw: () => {} };
const fout = { stand: () => ({ status: 'fout' as const, fout: 'Er is geen verbinding.' }), opnieuw: () => {} };
/** Zonder opmaak en zonder spatie voor een label als [I]: de weergave zet het label in een eigen span. */
const platteTekst = (html: string) => html.replace(/<[^>]+>/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const tekstVanDoel = (id: string) => SET.doelen.find((d) => String(d.id) === id)!;

describe('BordlesScherm', () => {
  it('toont de titel als enige h1, en opent zonder laden al met de kop en de weg terug', () => {
    const html = inRouter(createElement(BordlesScherm, { id: 'cijferend-optellen' }));
    expect(tel(html, /<h1[\s>]/g)).toBe(1);
    expect(html).toContain('<h1>Cijferend optellen: onthouden</h1>');
    expect(html).toContain('href="/basis"');
    expect(tekst(html)).toContain('Er wordt niets bewaard');
    expect(tel(html, /<main[\s>]/g)).toBe(0);
  });

  it('een onbekende id geeft de nette melding: één h1 en een weg terug', () => {
    for (const id of ['bestaat-niet', 'constructor', 'a']) {
      const html = inRouter(createElement(BordlesScherm, { id }));
      expect(tel(html, /<h1[\s>]/g), id).toBe(1);
      expect(html).toContain('<h1>Deze bordles vonden we niet</h1>');
      expect(html).toMatch(/href="\/basis"[^>]*>Terug naar de startpagina</);
      expect(html).not.toContain('Doel');
    }
  });

  it('in BasisDeel: één main, één h1 en de skiplink, ook bij een onbekende id', () => {
    for (const pad of ['/basis/bordles/cijferend-optellen', '/basis/bordles/bestaat-niet']) {
      const html = pagina(pad);
      expect(tel(html, /<main[\s>]/g), pad).toBe(1);
      expect(tel(html, /<h1[\s>]/g), pad).toBe(1);
      expect(html).toContain('class="skip-link"');
    }
  });
});

describe('DoelenDeel: de officiële tekst, letterlijk uit de set', () => {
  const html = inRouter(createElement(DoelenDeel, { bordles: BORDLES, sets: klaar }));

  it('heeft de kop Doel en per doel de code, de volledige tekst en een link naar de doelpagina', () => {
    expect(html).toContain('<h2 id="bl-doel">Doel</h2>');
    expect(tel(html, /<li class="b-bordles-doel"/g)).toBe(2);
    for (const d of BORDLES.doelen) {
      const doel = tekstVanDoel(d.id);
      expect(html, d.id).toContain(`<span class="b-bordles-code">${doel.code}</span>`);
      expect(html, d.id).toContain(`href="/basis/doel/${d.set}/${d.id}"`);
      // De tekst van de set (zonder opmaak) staat er woordelijk.
      expect(platteTekst(html), d.id).toContain(platteTekst(doel.tekst));
    }
  });

  it('zegt dat de tekst letterlijk is, en laat geen melding zien als alles geladen is', () => {
    expect(tekst(html)).toContain('letterlijk die van de officiële doelenset');
    expect(html).not.toContain('role="alert"');
    expect(html).not.toContain('Opnieuw proberen');
  });

  it('zonder de set: een melding met Opnieuw proberen, en de links naar de doelen blijven', () => {
    const f = inRouter(createElement(DoelenDeel, { bordles: BORDLES, sets: fout }));
    expect(f).toContain('role="alert"');
    expect(tekst(f)).toContain('De doelen konden niet geladen worden. Er is geen verbinding.');
    expect(tekst(f)).toContain('Opnieuw proberen');
    expect(tel(f, /href="\/basis\/doel\/ODS_3406\//g)).toBe(2);
    expect(tel(f, /b-bordles-code/g)).toBe(0);
    expect(f).toContain('<span class="sr-only"> 2.2.25</span>');
    expect(f).toContain('role="list"');
  });

  it('een doel dat niet in de geladen set staat, zegt dat eerlijk', () => {
    const leeg = { stand: () => ({ status: 'klaar' as const, bestand: { ...SET, doelen: [] } }), opnieuw: () => {} };
    expect(tekst(inRouter(createElement(DoelenDeel, { bordles: BORDLES, sets: leeg })))).toContain('Dit doel staat niet in de geladen set.');
  });
});

describe('SpelerDeel: het lesbestand', () => {
  const toon = (stand: Parameters<typeof SpelerDeel>[0]['stand']) => inRouter(createElement(SpelerDeel, { bordles: BORDLES, stand, opnieuw: () => {} }));

  it('zegt dat er niets bewaard wordt, en toont de laadregel zolang het bestand laadt', () => {
    const html = toon({ status: 'laden' });
    expect(tekst(html)).toContain('Er wordt niets bewaard: geen naam, geen antwoorden.');
    expect(tekst(html)).toContain('De bordles wordt geladen');
  });

  it('een bestand dat ontbreekt geeft een rustige melding, een andere fout een knop Opnieuw proberen', () => {
    expect(tekst(toon({ status: 'fout', fout: 'Deze bordles is nog niet klaar: het bestand ontbreekt nog.' }))).toContain('nog niet klaar');
    expect(toon({ status: 'fout', fout: 'Deze bordles is nog niet klaar: het bestand ontbreekt nog.' })).not.toContain('Opnieuw proberen');
    const html = toon({ status: 'fout', fout: 'Er is geen verbinding.' });
    expect(html).toContain('role="alert"');
    expect(tekst(html)).toContain('Opnieuw proberen');
  });
});

describe('vindbaar: het blok Klaar om te geven en de startpagina', () => {
  const klaarBlok = (soort: 'bao' | 'bubao', lj: (typeof LEERJAREN_BASIS)[number]) =>
    inRouter(createElement(KlaarOmTeGeven, { soort, leerjaar: lj }));

  it('toont naast het pakket ook de bordles, met de ondertitel, voor L3 en L4', () => {
    for (const lj of ['L3', 'L4'] as const) {
      const html = klaarBlok('bao', lj);
      expect(html).toContain('<h2 id="b-klaar-kop">Klaar om te geven</h2>');
      expect(html).toContain('href="/basis/pakket/lichtkamer/einde-4de"');
      expect(html).toContain('href="/basis/bordles/cijferend-optellen"');
      expect(tekst(html)).toContain('Cijferend optellen: onthouden wiskunde, 3de en 4de leerjaar');
      // Eén tegel voor het pakket en één per bordles van dit leerjaar (het register groeit).
      expect(tel(html, /class="b-tegel"/g)).toBe(1 + bordlessenVoorLeerjaar('bao', lj).length);
      for (const b of bordlessenVoorLeerjaar('bao', lj)) expect(html, `${b.id} bij ${lj}`).toContain(`href="/basis/bordles/${b.id}"`);
    }
  });

  it('LM-7: K3, L5 en L6 tonen hun eigen Lichtkamer (plus de bordlessen van hun leerjaar); L3 en L4 houden alleen het schaduwtheater en de bordlessen', () => {
    const verwacht = { K3: 'einde-kleuter', L5: 'einde-6de', L6: 'einde-6de' } as const;
    for (const [lj, slug] of Object.entries(verwacht) as ['K3' | 'L5' | 'L6', string][]) {
      const html = klaarBlok('bao', lj);
      expect(html, lj).toContain(`href="/basis/pakket/lichtkamer/${slug}"`);
      expect(tel(html, /class="b-tegel"/g), lj).toBe(1 + bordlessenVoorLeerjaar('bao', lj).length);
      expect(html, lj).not.toContain('/basis/pakket/lichtkamer/einde-4de');
    }
    for (const lj of ['L3', 'L4'] as const) {
      expect(klaarBlok('bao', lj)).not.toContain('einde-6de');
      expect(klaarBlok('bao', lj)).not.toContain('einde-kleuter');
    }
    expect(tekst(klaarBlok('bao', 'K3'))).toContain('Lichtkamer: poppenhuis wetenschap en techniek, licht en spiegels, 3de kleuterklas');
    expect(tekst(klaarBlok('bao', 'L5'))).toContain('Lichtkamer: lichtlabo wetenschap en techniek, licht en onderzoek, 5de en 6de leerjaar');
  });

  it('LM-7: de startpagina heeft drie tegels van de Lichtkamer, in de volgorde van de leeftijd: poppenhuis, schaduwtheater, lichtlabo', () => {
    const html = inRouter(createElement(StartInhoud, {}));
    const plek = ['einde-kleuter', 'einde-4de', 'einde-6de'].map((m) => html.indexOf(`href="/basis/pakket/lichtkamer/${m}"`));
    expect(plek.every((i) => i > 0)).toBe(true);
    expect([...plek].sort((x, y) => x - y)).toEqual(plek);
    expect(tel(html, /href="\/basis\/pakket\/lichtkamer\//g)).toBe(3);
  });

  it('zonder pakket én zonder bordles voor het leerjaar verandert de pagina niet: niets', () => {
    // Sinds LM-7 hebben ook K3, L5 en L6 een pakket (poppenhuis, lichtlabo).
    for (const lj of LEERJAREN_BASIS.filter((l) => !['K3', 'L3', 'L4', 'L5', 'L6'].includes(l) && bordlessenVoorLeerjaar('bao', l).length === 0)) expect(klaarBlok('bao', lj), lj).toBe('');
    expect(klaarBlok('bubao', 'L3')).toBe('');
  });

  it('de tegel is een gewone tegel met een adres uit basisPad', () => {
    const html = inRouter(createElement(BordlesTegel, { bordles: BORDLES }));
    expect(html).toContain(`href="${basisPad({ s: 'bordles', id: BORDLES.id })}"`);
    expect(html).toContain('class="b-tegel"');
  });

  it('de startpagina toont één tegel Bordlessen wiskunde (geen tegel per les) na de Lichtkamer, en de link naar de rondleiding onder de tegels', () => {
    const html = inRouter(createElement(StartInhoud, {}));
    for (const b of BORDLESSEN) expect(html, b.id).not.toContain(`href="/basis/bordles/${b.id}"`);
    expect(html).toMatch(/<a class="b-tegel" href="\/basis\/bordlessen">/);
    expect(tekst(html)).toContain(`Bordlessen wiskunde ${bordlessenTegelSub()}`);
    expect(html.indexOf('href="/basis/bordlessen"')).toBeGreaterThan(html.indexOf('href="/basis/pakket/lichtkamer/einde-4de"'));
    expect(html.indexOf('href="/basis/bordlessen"')).toBeLessThan(html.indexOf('href="/basis/go"'));
    expect(html).toMatch(/href="\/basis\/rondleiding"[^>]*>Rondleiding in vijf minuten<\/a>/);
    expect(html.indexOf('href="/basis/rondleiding"')).toBeGreaterThan(html.indexOf('href="/basis/go"'));
    expect(tel(html, /<h1[\s>]/g)).toBe(1);
  });
});

describe('BordlessenScherm: het overzicht', () => {
  const html = inRouter(createElement(BordlessenScherm));

  it('heeft één h1, de inleiding en per groep een h2 met een lijst', () => {
    expect(tel(html, /<h1[\s>]/g)).toBe(1);
    expect(html).toContain('<h1>Bordlessen wiskunde</h1>');
    expect(tekst(html)).toContain('Er wordt niets bewaard');
    expect(tel(html, /<h2[\s>]/g)).toBe(bordlessenPerGroep().length);
    expect(tel(html, /<main[\s>]/g)).toBe(0);
  });

  it('elke les is een link naar haar scherm en elke doelcode een link naar het doel, met de vaste zin', () => {
    for (const b of BORDLESSEN) {
      expect(html, b.id).toContain(`href="/basis/bordles/${b.id}"`);
      for (const d of b.doelen) expect(html, `${b.id} ${d.code}`).toContain(`href="/basis/doel/${d.set}/${d.id}"`);
    }
    expect(tekst(html)).toMatch(/Bij minimumdoel(en)? [\d.]+( en [\d.]+)?/);
    expect(tekst(html)).toContain('Bij minimumdoelen 2.2.25 en 2.2.27');
  });

  it('met een nagebootste lijst: drie doelen krijgen komma en "en", één doel enkelvoud, en een lege lijst een melding', () => {
    const doel = (n: number) => ({ set: 'ODS_1', id: String(n), code: `1.${n}` });
    const een = { ...BORDLESSEN[0], id: 'een', titel: 'Een', doelen: [doel(1)] };
    const drie = { ...BORDLESSEN[0], id: 'drie', titel: 'Drie', doelen: [doel(1), doel(2), doel(3)] };
    const t = tekst(inRouter(createElement(BordlessenInhoud, { groepen: bordlessenPerGroep([een, drie]) })));
    expect(t).toContain('Bij minimumdoel 1.1');
    expect(t.replace(/ ,/g, ',')).toContain('Bij minimumdoelen 1.1, 1.2 en 1.3');
    expect(tekst(inRouter(createElement(BordlessenInhoud, { groepen: [] })))).toContain('Er staan nog geen bordlessen klaar.');
  });

  it('in BasisDeel: één main, één h1 en de skiplink', () => {
    const p = pagina('/basis/bordlessen');
    expect(tel(p, /<main[\s>]/g)).toBe(1);
    expect(tel(p, /<h1[\s>]/g)).toBe(1);
    expect(p).toContain('class="skip-link"');
  });

  it('het scherm van één les heeft naast "Terug naar de startpagina" een link naar het overzicht', () => {
    const les = inRouter(createElement(BordlesScherm, { id: 'cijferend-optellen' }));
    expect(les).toMatch(/href="\/basis\/bordlessen"[^>]*>Alle bordlessen wiskunde</);
    expect(les).toMatch(/href="\/basis"[^>]*>Terug naar de startpagina</);
  });
});

describe('de doelpagina: Bordles bij dit doel', () => {
  const deel = DOEL_DELEN.find((d) => d.id === 'bordles')!;
  const toon = (set: string, id: string) =>
    inRouter(createElement(() => deel.Deel({ doel: { setId: set, id } } as unknown as DoelDeelProps) as ReactElement));

  it('toont een link naar elke les die het doel draagt', () => {
    for (const b of BORDLESSEN) {
      for (const d of b.doelen) {
        const html = toon(d.set, d.id);
        expect(html, `${b.id} ${d.code}`).toContain('<h2 id="b-bordles-bij-kop">Bordles bij dit doel</h2>');
        for (const x of bordlessenBijDoel(d.set, d.id)) expect(html).toContain(`href="/basis/bordles/${x.id}"`);
      }
    }
  });

  it('toont niets, ook geen kop, bij een doel zonder bordles', () => {
    expect(toon('ODS_3406', '1')).toBe('');
    expect(toon('ODS_9999', '93207')).toBe('');
  });
});

describe('RondleidingScherm', () => {
  const html = inRouter(createElement(RondleidingScherm));

  it('heeft één h1, de inleiding en een genummerde lijst met elf haltes', () => {
    expect(tel(html, /<h1[\s>]/g)).toBe(1);
    expect(html).toContain('<h1>Rondleiding in vijf minuten</h1>');
    expect(tekst(html)).toContain('Open elke halte en kom terug met de terugknop van je browser.');
    expect(tekst(html)).toContain('Deze rondleiding bewaart niets. Alleen je leerjaarkeuze blijft op dit toestel.');
    expect(tel(html, /<ol[\s>]/g)).toBe(1);
    expect(tel(html, /<li class="b-rl-halte"/g)).toBe(11);
    expect(tel(html, /<h2 class="b-rl-titel"/g)).toBe(11);
  });

  it('toont per halte Toon, Zeg en een knop Open halte N met het adres uit basisPad, in hetzelfde tabblad', () => {
    HALTES.forEach((h, i) => {
      expect(html).toContain(`class="b-knop" href="${basisPad(h.scherm)}">Open halte ${i + 1}<span class="sr-only">`);
      expect(html).toContain(`<span class="sr-only">: ${h.titel}</span>`);
      expect(tekst(html)).toContain(`Toon ${h.toon}`);
      expect(tekst(html)).toContain(`Zeg ${h.zeg}`);
    });
    expect(html).not.toContain('target=');
  });

  it('in BasisDeel: één main en één h1, en de voet verwijst niet naar zichzelf', () => {
    const p = pagina('/basis/rondleiding');
    expect(tel(p, /<main[\s>]/g)).toBe(1);
    expect(tel(p, /<h1[\s>]/g)).toBe(1);
    expect(p.match(/<footer[\s\S]*?<\/footer>/)?.[0]).not.toContain('Rondleiding in vijf minuten');
  });

  it('de voet van een ander scherm heeft de link naar de rondleiding', () => {
    expect(pagina('/basis/kies').match(/<footer[\s\S]*?<\/footer>/)?.[0]).toMatch(/href="\/basis\/rondleiding"[^>]*>Rondleiding in vijf minuten<\/a>/);
  });
});

describe('grenzen van de bestanden', () => {
  // Alleen regelcommentaar: de bestanden noemen in hun commentaar het pad '/basis/*', en dat is geen begin van een blokcommentaar.
  const zonderCommentaar = (t: string) => t.replace(/(^|[^:'"`\\])\/\/.*$/gm, '$1');

  it('de bordles-speler komt alleen binnen via een luie import, nooit in de hoofdbundel of in het chunk van BasisDeel', () => {
    const bordles = zonderCommentaar(lees('./BordlesScherm.tsx'));
    expect(bordles).not.toMatch(/from\s+['"][^'"]*widgets\/bordles['"]/);
    expect(bordles).toMatch(/lazy\(\(\) => import\('..\/..\/widgets\/bordles'\)/);
    const deel = zonderCommentaar(lees('./BasisDeel.tsx'));
    expect(deel).not.toMatch(/from\s+['"]\.\/(BordlesScherm|RondleidingScherm)['"]/);
    expect(deel).toMatch(/lazy\(\(\) => import\('\.\/BordlesScherm'\)/);
    expect(deel).toMatch(/lazy\(\(\) => import\('\.\/RondleidingScherm'\)/);
  });

  it('geen van beide schermen bewaart iets', () => {
    for (const f of ['./BordlesScherm.tsx', './RondleidingScherm.tsx', '../../lib/basis/rondleiding.ts', '../../lib/basis/bordlessen.ts']) {
      expect(zonderCommentaar(lees(f)), f).not.toMatch(/localStorage|sessionStorage|indexedDB|getPrefs|setPrefs/);
    }
  });
});
