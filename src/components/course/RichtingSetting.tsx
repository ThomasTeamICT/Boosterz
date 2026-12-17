// Het blokje "Studierichting" in de instellingen van een cursus: de klas van de cursus, de andere klassen ("Ook voor") en de
// knoppen om te wijzigen. Een eigen bestand dat de cursuseditor lui laadt, zodat de editor zelf klein blijft.

import { useRef, useState, type ComponentType } from 'react';
import type { Course } from '../../lib/courseTypes';
import { doelgroepTekst, sanitizeDoelgroep } from '../../lib/doelgroep';
import { Field, useToast } from '../ui';
import type { RichtingKiezerModalProps } from '../richting/RichtingKiezerModal';
import '../../styles/richtingcursus.css';

/**
 * De studierichting (en het jaar) van de cursus: zo telt ze mee in de dekking per studierichting. Het venster om een
 * richting te kiezen wordt pas geladen als je erom vraagt, zodat de cursuseditor klein blijft; lukt het laden niet
 * (offline), dan blijft de editor gewoon werken.
 */
export function RichtingSetting({
  course, onChange, onKiezerOpen,
}: {
  course: Course;
  onChange: (patch: Partial<Course>) => void;
  onKiezerOpen: (open: boolean) => void;
}) {
  const toast = useToast();
  const [Kiezer, setKiezer] = useState<ComponentType<RichtingKiezerModalProps> | null>(null);
  const [open, setOpen] = useState(false);
  const [laadt, setLaadt] = useState(false);
  const kiesRef = useRef<HTMLButtonElement>(null);
  const dg = sanitizeDoelgroep(course.doelgroep);

  const zet = (waarde: boolean) => {
    setOpen(waarde);
    onKiezerOpen(waarde);
  };
  const openKiezer = () => {
    if (laadt) return;
    if (Kiezer) { zet(true); return; }
    setLaadt(true);
    import('../richting/RichtingKiezerModal').then(
      (m) => { setKiezer(() => m.RichtingKiezerModal); setLaadt(false); zet(true); },
      () => { setLaadt(false); toast('De lijst met studierichtingen kon niet geladen worden. Controleer je verbinding en herlaad de pagina.', 'err'); },
    );
  };

  return (
    <>
      <Field label="Studierichting" hint="Zo telt de cursus mee in de dekking per studierichting.">
        <div className="rc-instelling" role="group" aria-label="Studierichting van deze cursus">
          <p className="rc-waarde">{dg ? doelgroepTekst(dg) : 'Nog geen studierichting gekozen.'}</p>
          {/* Een cursus voor meer klassen: de andere klassen, elk weg te halen. */}
          {dg?.ook && (
            <ul className="rc-ook">
              {dg.ook.map((k, i) => {
                const naam = doelgroepTekst(k, { zonderVak: true });
                return (
                  <li key={naam + i}>
                    <span>Ook voor: {naam}</span>
                    <button
                      type="button" className="btn btn-sm btn-quiet"
                      onClick={() => {
                        onChange({ doelgroep: sanitizeDoelgroep({ ...dg, ook: dg.ook?.filter((_, j) => j !== i) }) });
                        // De rij verdwijnt: de focus gaat naar "Wijzig", en de melding zegt wat er gebeurd is.
                        kiesRef.current?.focus();
                        toast(`${naam} hoort niet meer bij deze cursus.`, 'ok');
                      }}
                    >
                      Haal weg<span className="sr-only"> ({naam})</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <div className="rc-instelling-knoppen">
            <button ref={kiesRef} type="button" className="btn btn-sm btn-ghost" onClick={openKiezer} aria-busy={laadt || undefined}>
              {dg ? 'Wijzig' : 'Kies een richting'}{dg && <span className="sr-only"> de studierichting</span>}
            </button>
            {dg && (
              <button
                type="button" className="btn btn-sm btn-quiet"
                // De knop verdwijnt: de focus gaat naar "Kies een richting", anders is ze kwijt.
                onClick={() => { onChange({ doelgroep: undefined }); setTimeout(() => kiesRef.current?.focus(), 0); }}
              >
                {dg.ook ? 'Haal alle klassen weg' : 'Geen richting'}
              </button>
            )}
          </div>
        </div>
      </Field>
      {open && Kiezer && (
        <Kiezer
          titel="Studierichting van deze cursus"
          huidig={dg}
          // "Wijzig" verandert de eerste klas; de andere klassen ("Ook voor") blijven.
          onKies={(d) => { onChange({ doelgroep: d && dg?.ook ? { ...d, ook: dg.ook } : d }); zet(false); }}
          onClose={() => zet(false)}
        />
      )}
    </>
  );
}
