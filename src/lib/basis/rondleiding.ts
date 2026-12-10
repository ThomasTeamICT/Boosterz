// De rondleiding van vijf minuten (#/basis/rondleiding): een geordende lijst haltes waarmee de eigenaar, of een leerkracht,
// het deel basisonderwijs kan tonen aan een collega of een directie. Elke halte zegt wat je toont, wat je erbij zegt en naar
// welk scherm de knop gaat. Het scherm is een BasisScherm, zodat het adres altijd uit basisPad komt.
//
// De zinnen volgen wat de schermen echt tonen (geen beloftes over bewijs per kind, accounts of AI). rondleiding.test.ts
// bewaakt dat elk adres leesbaar is en dat het lesplan, het onderdeel, het pakket, het doel en de bordles bestaan.
//
// Zuiver en klein (geen React, geen opslag, nergens de klok); het importeert alleen het type van basisRoutes.

import type { BasisScherm } from './basisRoutes';

export interface Halte {
  /** Een vaste naam voor de halte (voor tests en voor de sleutel in de lijst). */
  id: string;
  /** Korte titel, als kop van de halte. */
  titel: string;
  /** Wat je toont: één zin. */
  toon: string;
  /** Wat je erbij zegt: één of twee zinnen in gewone taal. */
  zeg: string;
  /** Het scherm waar de knop 'Open halte N' naartoe gaat. */
  scherm: BasisScherm;
}

export const HALTES: readonly Halte[] = [
  {
    id: 'leerjaar',
    titel: 'Wat geldt voor je leerjaar?',
    toon: 'De pagina van het 3de leerjaar in het gewoon onderwijs.',
    zeg: 'De leerkracht kiest één keer het leerjaar. Daarna ziet ze naar welke doelen de klas werkt, welke vakken dit schooljaar verplicht zijn en welke oude doelen nog gelden. Alles komt uit de officiële gegevens van de overheid, met erbij hoe zeker het is.',
    scherm: { s: 'leerjaar', soort: 'bao', leerjaar: 'L3' },
  },
  {
    id: 'minimumdoel',
    titel: 'Eén minimumdoel, letterlijk van de overheid',
    toon: 'Doel 3.5.4 van wetenschap en techniek, over licht en rechtlijnige beweging.',
    zeg: 'De tekst van elk doel komt letterlijk uit de officiële gegevens van de Vlaamse overheid. We vatten niets samen en schrijven niets om, zodat je altijd kunt nagaan waar een doel vandaan komt.',
    scherm: { s: 'doel', setId: 'ODS_3408', doelId: '92767' },
  },
  {
    id: 'go-leerplan',
    titel: 'Het leerplan van het GO!',
    toon: 'Het overzicht van het leerplan en de lesplannen van het GO!, met een tegel per vak.',
    zeg: 'Naast de doelen van de overheid heeft het GO! een eigen leerplan. Boosterz toont het letterlijk, met toestemming van het GO!. Je ziet drie lagen: het minimumdoel, het leerplandoel en het lesplan.',
    scherm: { s: 'go' },
  },
  {
    id: 'lesplan',
    titel: 'Een lesplan van het GO!, letterlijk',
    toon: 'Lesplan LP0065, Dieren classificeren, volledig en letterlijk, met bovenaan een overzicht in het kort.',
    zeg: 'Dit is het lesplan zoals het GO! het schreef, voor kleuters van 2,5 tot 4 jaar. Bovenaan staat het belangrijkste in het kort.',
    scherm: { s: 'lesplan', code: 'LP0065' },
  },
  {
    id: 'kleuterles',
    titel: 'Een kant-en-klare kleuterles op het bord',
    toon: 'Het onderdeel Dier of plant? En wat eet het? op het bord, bij lesplan LP0065.',
    zeg: 'Bij dit lesplan staat een les klaar die de leerkracht op het bord voordoet, stap voor stap. Op het bord wordt niets bewaard.',
    scherm: { s: 'aanbod', code: 'LP0065', onderdeel: 'dier-of-plant' },
  },
  {
    id: 'lichtkamer-les',
    titel: 'De Lichtkamer: de lespagina voor de leerkracht',
    toon: 'De pagina Lichtkamer: schaduwtheater voor het 3de en 4de leerjaar, wetenschap en techniek.',
    zeg: 'Alles voor de voorbereiding staat op één pagina, met een spiekkaart om af te drukken. De leerkracht kan de oefeningen eerst zelf uitproberen.',
    scherm: { s: 'pakket', pakket: 'lichtkamer', eind: 'L4' },
  },
  {
    id: 'lichtkamer-bord',
    titel: 'De Lichtkamer op het bord',
    toon: 'Het bordscherm voor het digibord: grote letters, een klasvraag en een knop om de uitkomst te tonen.',
    zeg: 'Dit zet je op het digibord, zonder namen in beeld en zonder dat er iets bewaard wordt. Met een presenter gaat PageDown naar de volgende oefening.',
    scherm: { s: 'bord', pakket: 'lichtkamer', eind: 'L4' },
  },
  {
    id: 'lichtkamer-kind',
    titel: 'De Lichtkamer voor het kind',
    toon: 'Het scherm van het kind, geopend op Wat ik al kan: per doel een woord dat zegt of het kind het al kan.',
    zeg: 'Vóór de oefeningen staat bij elk doel "dat komt nog"; erna ziet het kind per doel "ik kan het", "ik ben er bijna" of "ik oefen nog". Het kind geeft geen naam op en maakt geen account. De antwoorden blijven alleen in dit tabblad en verdwijnen als het tabblad sluit.',
    scherm: { s: 'oefen', pakket: 'lichtkamer', eind: 'L4', scherm: 'kan' },
  },
  {
    id: 'lichtkamer-kleuter',
    titel: 'De Lichtkamer voor de kleuters: het poppenhuis',
    toon: 'Het bordscherm van Lichtkamer: poppenhuis, met de oefeningen van Beer over lichtbronnen, een spiegel en schaduw.',
    zeg: 'Het is dezelfde leerlijn over licht als in het 4de en het 6de leerjaar, nu voor de kleuters: de leerkracht doet het op het bord, daarna speelt één kind of een duo in de hoek. Alles wordt voorgelezen en de hoek bewaart niets, ook geen naam.',
    scherm: { s: 'bord', pakket: 'lichtkamer', eind: 'K3' },
  },
  {
    id: 'lichtkamer-6de',
    titel: 'De Lichtkamer voor het 6de leerjaar: het lichtlabo',
    toon: 'De lespagina Lichtkamer: lichtlabo voor het 5de en 6de leerjaar, met de spiekkaart om af te drukken.',
    zeg: 'Het is dezelfde leerlijn over licht, nu als onderzoek: de kinderen meten stoffen in de lichtstraal en zoeken uit welk gordijn het meeste licht tegenhoudt. Alles gaat met knoppen en keuzelijsten, er wordt niets getypt.',
    scherm: { s: 'pakket', pakket: 'lichtkamer', eind: 'L6' },
  },
  {
    id: 'bordles-lager',
    titel: 'Een bordles voor het lager: cijferend optellen',
    toon: 'De bordles Cijferend optellen: onthouden voor het 3de en 4de leerjaar, met de doelen van de overheid erboven.',
    zeg: 'Een bordles doet voor op een schoolbord: een hand schrijft en tekent, stap voor stap. Dit is een losse les die bij twee minimumdoelen van wiskunde hoort, niet bij een lesplan.',
    scherm: { s: 'bordles', id: 'cijferend-optellen' },
  },
];
