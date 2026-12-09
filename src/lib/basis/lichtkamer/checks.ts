// De checkvragen van 'einde 4de leerjaar' (4c1 tot 4c3) met hun nakijken. Zuivere code.
// De prenten bij de antwoorden (svg) horen bij de kijkdoos en het paneel (LK-6): daar hoort bij elke vraag
// en letter een prent. Hier staan de vraag, de antwoorden, het juiste antwoord en het foutpatroon.

export type CheckOptie = {
  /** Wat op de knop staat: 'A', 'groter', ... */
  t: string;
  /** Een uitgebreide naam voor de schermlezer en voor 'Het juiste antwoord is: ...'. */
  label?: string;
  juist?: true;
  /** Het foutpatroon dat deze keuze verraadt (voor de spiekkaart van de leerkracht). */
  fout?: string;
};

export type CheckVraag = {
  id: '4c1' | '4c2' | '4c3' | 'kc1' | 'kc2' | 'kc3' | '6c1' | '6c2' | '6c3';
  /** Het doel in de Vlaamse minimumdoelen (92767: 'licht gaat rechtdoor'; kleuter 92730 en 92734; 6de 92833 en 92849). */
  doel: string;
  vraag: string;
  uitleg?: string;
  opties: readonly CheckOptie[];
};

export const CHECKS_4: readonly CheckVraag[] = [
  {
    id: '4c1',
    doel: '92767',
    vraag: 'Van boven gezien: de zaklamp staat links voor het boompje. Waar valt de schaduw op het scherm?',
    opties: [
      { t: 'A', label: 'A: de schaduw valt links op het scherm', fout: 'schaduw aan de kant van de lamp' },
      { t: 'B', label: 'B: de schaduw valt recht achter het boompje', fout: 'schaduw altijd recht achter het voorwerp' },
      { t: 'C', label: 'C: de schaduw valt rechts op het scherm', juist: true },
    ],
  },
  {
    id: '4c2',
    doel: '92767',
    vraag: 'Je zet de zaklamp dichter bij het boompje. De schaduw op het scherm wordt …',
    opties: [
      { t: 'groter', juist: true },
      { t: 'kleiner', fout: 'verwacht een kleinere schaduw als de lamp dichterbij staat' },
      { t: 'even groot', fout: 'verwacht dat de afstand niets uitmaakt' },
    ],
  },
  {
    id: '4c3',
    doel: '92767',
    vraag: 'Van opzij gezien. Bij welke opstelling komt er licht op het scherm?',
    uitleg: 'De zaklamp staat links, hoog. Kaartje 1 staat het dichtst bij de lamp, kaartje 3 het dichtst bij het scherm.',
    opties: [
      { t: 'A', label: 'A: gaatje 1 hoog, gaatje 2 in het midden, gaatje 3 laag', juist: true },
      { t: 'B', label: 'B: de drie gaatjes zitten laag, even hoog', fout: 'zet de gaatjes even hoog, niet op één lijn met de lamp' },
      { t: 'C', label: 'C: gaatje 1 hoog, gaatje 2 laag, gaatje 3 hoog', fout: 'verwacht dat licht een bocht maakt' },
    ],
  },
];

// ─── Einde kleuter (kc1 tot kc3) en einde 6de leerjaar (6c1 tot 6c3), LM-1 ───
// Letterlijk uit CHECKS.k en CHECKS[6] van het prototype (lk.html r. 855-869 en 882-886); de foutpatronen zijn die van het
// manifest (src/lib/basis/bewijs/lichtkamerManifest.ts). De prenten bij de keuzes van de kleuters (svg) horen bij het
// paneel (LM-6), net als bij het 4de; de keuzes van het 6de zijn tekst, zonder prent.

export const CHECKS_K: readonly CheckVraag[] = [
  {
    id: 'kc1',
    doel: '92730',
    vraag: 'Welk ding maakt licht?',
    opties: [
      { t: 'De spiegel', fout: 'verwart glimmen met zelf licht maken' },
      { t: 'De kaars', juist: true },
      { t: 'De bal', fout: 'verwart glimmen met zelf licht maken' },
    ],
  },
  {
    id: 'kc2',
    doel: '92734',
    vraag: 'De lamp staat links van de boom. Waar komt de schaduw?',
    opties: [{ t: 'Links', fout: 'schaduw aan de kant van de lamp' }, { t: 'Rechts', juist: true }],
  },
  {
    id: 'kc3',
    doel: '92730',
    vraag: 'De zaklamp schijnt. De beer zit in het donker achter de kast. Waarmee breng je het licht bij de beer?',
    opties: [
      { t: 'Met een spiegel', juist: true },
      { t: 'Met een bal', fout: 'kiest niet de spiegel om licht terug te kaatsen' },
      { t: 'Met een boek', fout: 'kiest niet de spiegel om licht terug te kaatsen' },
    ],
  },
];

export const CHECKS_6: readonly CheckVraag[] = [
  {
    id: '6c1',
    doel: '92833',
    vraag: 'Je houdt een ruit van glas in de lichtstraal. Wat doet het glas vooral?',
    opties: [
      { t: 'Het laat licht door (doorlaten)', juist: true },
      { t: 'Het reflecteert licht (kaatst het terug)', fout: 'verwacht dat glas vooral reflecteert' },
      { t: 'Het absorbeert licht (slorpt het op)', fout: 'verwacht dat glas licht absorbeert' },
    ],
  },
  {
    id: '6c2',
    doel: '92833',
    vraag: 'Welke stof absorbeert het meeste licht (slorpt het meeste licht op)?',
    opties: [
      { t: 'Aluminiumfolie', fout: 'verwart reflecteren met absorberen' },
      { t: 'Zwart karton', juist: true },
      { t: 'Calqueerpapier', fout: 'verwart doorlaten met absorberen' },
    ],
  },
  {
    id: '6c3',
    doel: '92849',
    vraag: 'Lotte wil weten welk gordijn het meeste licht tegenhoudt. Welke proef is eerlijk?',
    opties: [
      { t: 'Twee gordijnen, dezelfde zaklamp, allebei op 30 cm', juist: true },
      { t: 'Twee gordijnen, maar bij het tweede staat de zaklamp op 10 cm', fout: 'verandert meer dan één ding' },
      { t: 'Hetzelfde gordijn, eerst op 30 cm en dan op 10 cm', fout: 'onderzoekt een andere vraag' },
    ],
  },
];

export type CheckUitkomst = {
  vraagId: CheckVraag['id'];
  keuze: number;
  juist: boolean;
  fout: string | null;
  doel: string;
  juisteIdx: number;
  juisteTekst: string;
  soort: 'ok' | 'warn';
  titel: string;
  /** Alleen bij een fout antwoord: het juiste antwoord. */
  uitleg: string | null;
  /** Wat de voorleesstem zegt. */
  spreek: string;
  /** Het bewijs zoals het bewijsmodel het krijgt: het eerste antwoord telt. */
  bewijs: { juist: boolean; fout: string | null; doel: string; keuze: number };
};

export function juisteIndex(vraag: CheckVraag): number {
  return vraag.opties.findIndex((o) => o.juist);
}

/** Kijkt één antwoord na. `eerder` is waar als het kind de vraag al beantwoord had en we haar eerste antwoord tonen. */
export function kijkCheckNa(vraag: CheckVraag, keuze: number, eerder = false): CheckUitkomst {
  const optie = vraag.opties[keuze];
  if (!Number.isInteger(keuze) || !optie) throw new RangeError(`Keuze ${keuze} bestaat niet bij vraag ${vraag.id}.`);
  const juisteIdx = juisteIndex(vraag);
  const juistOptie = vraag.opties[juisteIdx] as CheckOptie;
  const juist = !!optie.juist;
  const juisteTekst = juistOptie.label ?? juistOptie.t;
  return {
    vraagId: vraag.id,
    keuze,
    juist,
    fout: optie.fout ?? null,
    doel: vraag.doel,
    juisteIdx,
    juisteTekst,
    soort: juist ? 'ok' : 'warn',
    titel: (eerder ? 'Je eerste antwoord telt: ' : '') + (eerder ? (juist ? 'juist.' : 'nog niet.') : juist ? 'Juist.' : 'Nog niet.'),
    uitleg: juist ? null : `Het juiste antwoord is ${juisteTekst}.`,
    spreek: juist ? 'Juist' : `Nog niet. Het juiste antwoord is ${juisteTekst}`,
    bewijs: { juist, fout: optie.fout ?? null, doel: vraag.doel, keuze },
  };
}
