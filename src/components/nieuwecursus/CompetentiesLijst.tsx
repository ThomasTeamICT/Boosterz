// De gekozen competenties met hun tekst, voor de uitklapper op "Klopt dit?" (NC-4). Dit bestand zit in een eigen lui chunk: het
// laadt de bestanden van de beroepskwalificaties en pas als de leerkracht de uitklapper opent.

import { useEffect, useMemo, useState } from 'react';
import { competentieSelectie } from '../../lib/nieuweCursusPraktijk';
import { COMPETENTIES_LADEN, FOUT_COMPETENTIES_TONEN } from '../../lib/nieuweCursusTeksten';
import { LaadBericht } from '../curriculum/LaadStatus';
import { competentieRijen, laadBkGegevens } from '../richting/bk/BkKeuze';
import type { WizardStand } from '../../lib/nieuweCursus';

interface Groep {
  versie: string;
  titel: string;
  teksten: string[];
}

export function CompetentiesLijst({ competenties }: { competenties: WizardStand['competenties'] }) {
  const selectie = useMemo(() => competentieSelectie(competenties), [competenties]);
  const [groepen, setGroepen] = useState<Groep[] | 'fout' | undefined>(undefined);

  useEffect(() => {
    let weg = false;
    laadBkGegevens([...selectie.keys()], false).then(
      (g) => {
        if (weg) return;
        const uit: Groep[] = [];
        for (const [versie, ids] of selectie) {
          const bestand = g.bestanden.get(versie);
          if (!bestand) continue;
          const gekozen = new Set(ids);
          uit.push({ versie, titel: bestand.titel, teksten: competentieRijen(bestand).filter((r) => gekozen.has(r.id)).map((r) => r.tekst) });
        }
        setGroepen(uit);
      },
      () => { if (!weg) setGroepen('fout'); },
    );
    return () => { weg = true; };
  }, [selectie]);

  if (groepen === undefined) return <LaadBericht tekst={COMPETENTIES_LADEN} />;
  if (groepen === 'fout') return <p className="nc-melding">{FOUT_COMPETENTIES_TONEN}</p>;
  return (
    <div className="nc-meer-inhoud">
      {groepen.map((g) => (
        <div key={g.versie}>
          {groepen.length > 1 && <p className="nc-kopje">{g.titel}</p>}
          <ul className="nc-doellijst">{g.teksten.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      ))}
    </div>
  );
}
