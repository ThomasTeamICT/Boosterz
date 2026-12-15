// ── De AI-cursusbouwer in etappes (docs/NIEUWE-CURSUS.md § 4.1) ─────────────
//
// Eén venster met drie stappen: 1 Wat wil je (het formulier), 2 Opbouw (het kader van de AI, aan te passen), 3 Inhoud (de
// AI schrijft hoofdstuk per hoofdstuk, twee tegelijk; elk hoofdstuk dat klaar is, staat al bewaard). De logica staat in
// `lib/aiBouw.ts`; dit bestand is alleen het scherm. Lui geladen vanuit `CoursesPage` (eigen chunk).
//
// Vaste afspraken:
// - De cursus wordt pas bewaard bij "Maak de cursus", en de bouwstand pas als de cursus bewaard is.
// - Zonder AI-sleutel start er niets: alle logica zit in `BouwerInhoud`, binnen de `AIGate`.
// - Elke bouw krijgt een volgnummer; alleen de laatste mag het scherm bijwerken. Bij het sluiten (unmount) breekt alles af.
// - De teller per hoofdstuk gaat hoogstens twee keer per seconde naar het scherm; een statuswissel meteen.

import { useCallback, useEffect, useId, useMemo, useRef, useState, type MutableRefObject } from 'react';
import type { Course } from '../../lib/courseTypes';
import type { CurriculumGoal } from '../../lib/curriculumTypes';
import { getCurriculum, normalizeGoalCode } from '../../lib/curriculum';
import { checkMissingTopics, MAX_SOURCE_CHARS } from '../../lib/aiCourse';
import {
  bewaarBouwStand, bouwCursus, bronAlineas, bronZonderHoofdstuk, cursusUitKader, haalDoelUitSectie, kaderDekking,
  kaderTelling, kaderUitGeraamte, maakBouwOmgeving, nieuweBouwStand, schrapHoofdstuk, schrapSectie, vraagKader,
  wijzigHoofdstukTitel, wijzigKaderTitel, wijzigSectieTitel, zetDoelBijSectie,
  type BouwStand, type BouwVoortgang, type BouwVraag, type CursusKader, type HoofdstukVoortgang,
} from '../../lib/aiBouw';
import { maakBegrenzer, type Begrenzer } from '../../lib/aiStroom';
import type { Doelgroep } from '../../lib/doelgroep';
import { getCourse, saveCourse } from '../../lib/courses';
import { getPrefs } from '../../lib/storage';
import { AIErrorBox, AIGate, AIReviewNote } from '../aiCommon';
import { CurriculumPicker, type CurriculumSelection } from '../curriculum/CurriculumPicker';
import { PdfImportButton } from '../PdfImportButton';
import { ConfirmModal, Field, Modal, useToast } from '../ui';
import {
  AIIcon, BackIcon, CheckIcon, DeleteIcon, GoalIcon, ImportIcon, RetryIcon, WarningIcon,
} from '../icons';
import '../../styles/cursusbouwer.css';

/** De teller per hoofdstuk: hoogstens twee keer per seconde naar het scherm (§ 4.5). */
const TELLER_INTERVAL = 500;

export interface CursusBouwerProps {
  /** Bronmateriaal dat al klaarstaat (bv. uit de importpagina). */
  initialSource?: string;
  /** Voorgestelde cursustitel. */
  initialTitle?: string;
  /** Vooraf ingevuld "Vak / onderwerp". */
  initialSubject?: string;
  /** Vooraf ingevulde "Doelgroep" (tekst voor de AI). */
  initialAudience?: string;
  /** Voorgekozen leerplan. */
  initialCurriculumId?: string;
  /** Voorgekozen leerplandoelen (codes). */
  initialGoalCodes?: string[];
  /** Welk vertrekpunt bovenaan staat in stap 1. */
  focus?: 'source' | 'curriculum';
  /** Korte melding bovenaan, bv. "Bron uit hoofdstuk-3.docx". */
  originNote?: string;
  /** De studierichting uit de overdracht: komt op de cursus (nooit iets wat de AI verzint). */
  doelgroep?: Doelgroep;
  /** "Verder bouwen": opent meteen op stap 3 en schrijft de hoofdstukken die nog niet klaar zijn. */
  hervat?: BouwStand;
  /** Naar de editor van de cursus. */
  onOpen: (cursusId: string) => void;
  onClose: () => void;
}

type Stap = 1 | 2 | 3;

const STAPPEN: { stap: Stap; naam: string }[] = [
  { stap: 1, naam: 'Wat wil je' },
  { stap: 2, naam: 'Opbouw' },
  { stap: 3, naam: 'Inhoud' },
];

export function CursusBouwer(props: CursusBouwerProps) {
  // Het venster vraagt de inhoud wat sluiten betekent (bevestigen, afbreken); zonder sleutel sluit het gewoon.
  const sluitRef = useRef<(() => void) | null>(null);
  const sluit = () => (sluitRef.current ? sluitRef.current() : props.onClose());
  return (
    <Modal title="AI-cursusbouwer" onClose={sluit} wide>
      <AIGate>
        <BouwerInhoud {...props} sluitRef={sluitRef} />
      </AIGate>
    </Modal>
  );
}

function n(aantal: number, een: string, meer: string): string {
  return `${aantal.toLocaleString('nl-BE')} ${aantal === 1 ? een : meer}`;
}

/** "8 hoofdstukken, 31 secties: reken op ongeveer 3 à 5 minuten." Twee hoofdstukken tegelijk, elk ±45 tot 75 seconden. */
export function bouwSchatting(hoofdstukken: number, secties: number): string {
  const rondes = Math.ceil(hoofdstukken / 2);
  const min = Math.max(1, Math.ceil((rondes * 45) / 60));
  const max = Math.max(min, Math.ceil((rondes * 75) / 60));
  const duur = min === max ? `ongeveer ${n(min, 'minuut', 'minuten')}` : `ongeveer ${min} à ${max} minuten`;
  return `${n(hoofdstukken, 'hoofdstuk', 'hoofdstukken')}, ${n(secties, 'sectie', 'secties')}: reken op ${duur}.`;
}

/** Een lege titel wordt "Hoofdstuk 2" of "Sectie 3": zo heeft de cursus nooit een leeg kopje. */
function kaderZonderLegeTitels(kader: CursusKader): CursusKader {
  return {
    ...kader,
    titel: kader.titel.trim() || 'Nieuwe cursus',
    hoofdstukken: kader.hoofdstukken.map((h, i) => ({
      ...h,
      titel: h.titel.trim() || `Hoofdstuk ${i + 1}`,
      secties: h.secties.map((s, j) => ({ ...s, titel: s.titel.trim() || `Sectie ${j + 1}` })),
    })),
  };
}

/** De rijen van stap 3 zoals ze in de bouwstand staan (vóór een nieuwe bouw). */
function rijenUitStand(stand: BouwStand): Record<string, HoofdstukVoortgang> {
  const uit: Record<string, HoofdstukVoortgang> = {};
  for (const h of stand.kader.hoofdstukken) {
    const st = stand.status[h.id];
    uit[h.id] = st === 'klaar'
      ? { status: 'klaar', tekens: 0, waarschuwingen: [] }
      : st === 'mislukt'
        ? { status: 'mislukt', tekens: 0, fout: stand.fouten[h.id], waarschuwingen: [] }
        : { status: 'wachten', tekens: 0, waarschuwingen: [] };
  }
  return uit;
}

const FOUT_OPSLAG_CURSUS = 'De cursus kon niet bewaard worden: de opslag van dit toestel is vol. Maak eerst wat plaats vrij en probeer het dan opnieuw.';
const MELDING_STAND_VOL = 'Verder bouwen na het sluiten zal niet werken: de opslag van dit toestel is vol.';

type Bevestig = null | 'sluiten' | 'andereOpbouw' | 'nieuweOpbouw';

function BouwerInhoud({
  initialSource, initialTitle, initialSubject, initialAudience, initialCurriculumId, initialGoalCodes,
  focus = 'source', originNote, doelgroep, hervat, onOpen, onClose, sluitRef,
}: CursusBouwerProps & { sluitRef: MutableRefObject<(() => void) | null> }) {
  const toast = useToast();
  // Elke bewaring van de bouwstand meldt of ze lukte: zo klopt de melding "opslag vol" ook halverwege en bij "Verder bouwen".
  const omgeving = useMemo(() => maakBouwOmgeving((ok) => setStandVol(!ok)), []);
  const kopId = useId();

  // ── Stap 1: de invoer ──
  const [subject, setSubject] = useState(initialSubject ?? '');
  const [audience, setAudience] = useState(initialAudience ?? '');
  const [goals, setGoals] = useState('');
  const [chapterCount, setChapterCount] = useState(0);
  const [extraWishes, setExtraWishes] = useState('');
  const [withQuizzes, setWithQuizzes] = useState(true);
  const [source, setSource] = useState(initialSource ?? '');
  const [title, setTitle] = useState(initialTitle ?? '');
  const [selection, setSelection] = useState<CurriculumSelection>(() => {
    const cur = initialCurriculumId ? getCurriculum(initialCurriculumId) : undefined;
    const codes = (initialGoalCodes ?? []).map(normalizeGoalCode).filter(Boolean);
    return {
      curriculumId: cur?.id,
      goalCodes: codes,
      goals: (cur?.goals ?? []).filter((g) => codes.includes(normalizeGoalCode(g.code))),
    };
  });

  const [stap, setStap] = useState<Stap>(hervat ? 3 : 1);
  const [bevestig, setBevestig] = useState<Bevestig>(null);

  // ── Stap 2: het kader ──
  const [kaderBezig, setKaderBezig] = useState(false);
  const [kaderFout, setKaderFout] = useState('');
  const [kader, setKader] = useState<CursusKader | null>(null);
  const [kaderBewerkt, setKaderBewerkt] = useState(false);
  /** Het laatste dat geschrapt is, met de opbouw van net ervoor: voor "Ongedaan maken". Elke andere wijziging wist het. */
  const [geschrapt, setGeschrapt] = useState<{ vorig: CursusKader; bewerkt: boolean; tekst: string } | null>(null);
  const [kaderWaarschuwingen, setKaderWaarschuwingen] = useState<string[]>([]);
  /** De vraag waarmee het huidige kader gevraagd is (gaat mee in de bouwstand). */
  const [vraag, setVraag] = useState<BouwVraag | null>(hervat?.vraag ?? null);
  const [startFout, setStartFout] = useState('');
  const kaderCtrl = useRef<AbortController | null>(null);

  // ── Stap 3: de inhoud ──
  const [stand, setStand] = useState<BouwStand | null>(hervat ?? null);
  const [rijen, setRijen] = useState<Record<string, HoofdstukVoortgang>>(() => (hervat ? rijenUitStand(hervat) : {}));
  const [bouwBezig, setBouwBezig] = useState(false);
  const [standVol, setStandVol] = useState(false);
  const [bouwFout, setBouwFout] = useState('');
  const [onderwerpMist, setOnderwerpMist] = useState<string[]>([]);
  const [ooitGebouwd, setOoitGebouwd] = useState(false);
  const bouwCtrl = useRef<AbortController | null>(null);
  const bouwVolgnummer = useRef(0);
  const begrenzer = useRef<Begrenzer | null>(null);

  const kopRef = useRef<HTMLHeadingElement>(null);
  const ongedaanRef = useRef<HTMLButtonElement>(null);
  const eersteRender = useRef(true);

  // Bij elke stapwissel gaat de focus naar de kop van de stap (ook bij het openen op stap 3).
  useEffect(() => {
    if (eersteRender.current) {
      eersteRender.current = false;
      if (stap === 1) return;
    }
    kopRef.current?.focus();
  }, [stap]);

  // Een knop die verdwijnt zodra je erop klikt (schrappen, "Haal weg", "Stop", "Opnieuw proberen") laat de focus op de
  // pagina achter het venster vallen: dan gaat ze naar "Ongedaan maken" als die er staat, anders naar de kop van de stap.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const actief = document.activeElement;
      if (actief && actief !== document.body && actief.isConnected) return;
      (ongedaanRef.current ?? kopRef.current)?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [kader, bouwBezig]);

  // Bij het sluiten: alles afbreken.
  useEffect(() => () => {
    kaderCtrl.current?.abort();
    bouwCtrl.current?.abort();
    begrenzer.current?.stop();
    bouwVolgnummer.current++;
  }, []);

  // ── De bouw (stap 3) ──
  const startBouw = useCallback(async (beginStand: BouwStand, ids: string[], basis: Record<string, HoofdstukVoortgang>) => {
    if (ids.length === 0) return;
    bouwCtrl.current?.abort();
    begrenzer.current?.stop();
    const mijn = ++bouwVolgnummer.current;
    const ctrl = new AbortController();
    bouwCtrl.current = ctrl;
    setBouwBezig(true);
    setBouwFout('');
    setOnderwerpMist([]);
    setOoitGebouwd(true);
    const start: Record<string, HoofdstukVoortgang> = { ...basis };
    for (const id of ids) start[id] = { status: 'wachten', tekens: 0, waarschuwingen: [] };
    setRijen(start);

    let laatste: BouwVoortgang | null = null;
    const statussen = new Map(ids.map((id) => [id, 'wachten']));
    const zetOpScherm = () => {
      if (mijn !== bouwVolgnummer.current || !laatste) return;
      const v = laatste;
      setRijen({ ...basis, ...v.hoofdstukken });
      setStand(v.stand);
    };
    const b = maakBegrenzer(zetOpScherm, TELLER_INTERVAL);
    begrenzer.current = b;
    try {
      const res = await bouwCursus(omgeving, beginStand, {
        hoofdstukIds: ids,
        signal: ctrl.signal,
        opVoortgang: (v) => {
          laatste = v;
          // Een statuswissel meteen; de teller hoogstens twee keer per seconde.
          let gewisseld = false;
          for (const [id, h] of Object.entries(v.hoofdstukken)) {
            if (statussen.get(id) !== h.status) {
              statussen.set(id, h.status);
              gewisseld = true;
            }
          }
          if (gewisseld) b.nu();
          else b.roep();
        },
      });
      b.stop();
      if (mijn !== bouwVolgnummer.current) return;
      setRijen({ ...basis, ...res.hoofdstukken });
      setStand(res.stand);
      if (res.cursusWeg) {
        setBouwFout('De cursus bestaat niet meer: de bouw is gestopt.');
        return;
      }
      // Zachte controle aan het einde, zoals vroeger: mist de cursus een kernwoord uit de titel of de wensen?
      const cursus = getCourse(res.stand.cursusId);
      if (cursus) {
        const v = res.stand.vraag;
        const check = checkMissingTopics([v.titel, v.vak, v.wensen].filter((x) => x.trim()).join(' '), cursus);
        setOnderwerpMist(check.missing);
      }
    } catch (e) {
      b.stop();
      if (mijn !== bouwVolgnummer.current) return;
      setBouwFout(e instanceof Error && e.message ? e.message : 'Er ging iets mis tijdens de bouw.');
    } finally {
      if (mijn === bouwVolgnummer.current) {
        setBouwBezig(false);
        bouwCtrl.current = null;
      }
    }
  }, [omgeving]);

  // "Verder bouwen": meteen verder met wat niet klaar is.
  useEffect(() => {
    if (!hervat) return;
    const basis = rijenUitStand(hervat);
    const ids = hervat.kader.hoofdstukken.map((h) => h.id).filter((id) => hervat.status[id] !== 'klaar');
    void startBouw(hervat, ids, basis);
    // Afbreken bij het sluiten doet het effect hierboven.
    // Eén keer, bij het openen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Stap 1 → 2: het kader vragen ──
  const huidigeVraag = (): BouwVraag => ({
    titel: title.trim(),
    vak: subject.trim(),
    doelgroepTekst: audience.trim(),
    wensen: extraWishes.trim(),
    vrijeDoelen: goals.trim(),
    ...(selection.curriculumId ? { leerplanId: selection.curriculumId } : {}),
    doelen: selection.goals,
    bronAlineas: bronAlineas(source),
    hoofdstukken: chapterCount,
    metQuiz: withQuizzes,
  });

  const vraagOpbouw = async (v: BouwVraag) => {
    kaderCtrl.current?.abort();
    const ctrl = new AbortController();
    kaderCtrl.current = ctrl;
    setKaderFout('');
    setStartFout('');
    setKaderBezig(true);
    try {
      const res = await vraagKader(omgeving, v, ctrl.signal);
      if (ctrl.signal.aborted) return;
      if (!res.kader) {
        setKaderFout(res.waarschuwingen[res.waarschuwingen.length - 1] ?? 'De AI gaf geen bruikbare opbouw terug. Probeer het opnieuw.');
        return;
      }
      setVraag(v);
      setKader(res.kader);
      setKaderWaarschuwingen(res.waarschuwingen);
      setKaderBewerkt(false);
      setGeschrapt(null);
      setStap(2);
    } catch (e) {
      if (ctrl.signal.aborted || (e as Error)?.name === 'AbortError') return;
      setKaderFout(e instanceof Error && e.message ? e.message : 'Er ging iets mis.');
    } finally {
      if (kaderCtrl.current === ctrl) {
        kaderCtrl.current = null;
        setKaderBezig(false);
        // De knop verdween tijdens het wachten: de focus terug naar de kop van de stap.
        requestAnimationFrame(() => {
          const actief = document.activeElement;
          if (!actief || actief === document.body) kopRef.current?.focus();
        });
      }
    }
  };

  const annuleerKader = () => {
    kaderCtrl.current?.abort();
    kaderCtrl.current = null;
    setKaderBezig(false);
    requestAnimationFrame(() => kopRef.current?.focus());
  };

  const kanVragen = goals.trim().length > 0 || source.trim().length > 0 || selection.goals.length > 0;

  const stelOpbouwVoor = () => {
    if (!kanVragen || kaderBezig) return;
    if (kader && kaderBewerkt) {
      setBevestig('nieuweOpbouw');
      return;
    }
    void vraagOpbouw(huidigeVraag());
  };

  /** Zonder AI: het geraamte van het leerplan (een hoofdstuk per thema). */
  const standaardOpbouw = () => {
    const leerplan = selection.curriculumId ? getCurriculum(selection.curriculumId) : undefined;
    const k = leerplan ? kaderUitGeraamte(leerplan, selection.goalCodes, title) : null;
    if (!k) {
      setKaderFout('Uit dit leerplan kon geen standaardopbouw gemaakt worden. Probeer het opnieuw met de AI.');
      return;
    }
    setVraag(huidigeVraag());
    setKader(k);
    setKaderWaarschuwingen([]);
    setKaderBewerkt(false);
    setGeschrapt(null);
    setKaderFout('');
    setStap(2);
  };

  // ── Stap 2: het kader bewerken ──
  const bewerk = (f: (k: CursusKader) => CursusKader) => {
    setKader((k) => (k ? f(k) : k));
    setKaderBewerkt(true);
    setGeschrapt(null);
  };

  /** Schrapt een hoofdstuk of een sectie en onthoudt de opbouw van net ervoor. `tekst` is de melding, bv. "Hoofdstuk 2 geschrapt: Water." */
  const schrap = (tekst: string, f: (k: CursusKader) => CursusKader) => {
    if (!kader) return;
    setGeschrapt({ vorig: kader, bewerkt: kaderBewerkt, tekst });
    setKader(f(kader));
    setKaderBewerkt(true);
  };

  const maakOngedaan = () => {
    if (!geschrapt) return;
    setKader(geschrapt.vorig);
    setKaderBewerkt(geschrapt.bewerkt);
    setGeschrapt(null);
  };

  const andereOpbouw = () => {
    if (!vraag || kaderBezig) return;
    if (kaderBewerkt) {
      setBevestig('andereOpbouw');
      return;
    }
    void vraagOpbouw(vraag);
  };

  // ── Stap 2 → 3: de cursus maken ──
  const maakCursus = () => {
    if (!kader || !vraag || kaderTelling(kader).secties === 0) return;
    setStartFout('');
    const k = kaderZonderLegeTitels(kader);
    let cursus: Course;
    try {
      cursus = cursusUitKader(k, { auteur: getPrefs().teacherName, leerplanId: vraag.leerplanId, doelgroep });
    } catch (e) {
      setStartFout(e instanceof Error ? e.message : 'De opbouw is leeg.');
      return;
    }
    if (!saveCourse(cursus)) {
      setStartFout(FOUT_OPSLAG_CURSUS);
      return;
    }
    const nieuw = nieuweBouwStand(cursus.id, vraag, k);
    setStandVol(!bewaarBouwStand(nieuw));
    setStand(nieuw);
    const basis = rijenUitStand(nieuw);
    setRijen(basis);
    setStap(3);
    void startBouw(nieuw, k.hoofdstukken.map((h) => h.id), basis);
  };

  // ── Sluiten ──
  const nietKlaar = stand ? stand.kader.hoofdstukken.filter((h) => rijen[h.id]?.status !== 'klaar').length : 0;
  const invoerIngevuld = source.trim().length > 0 || goals.trim().length > 0 || selection.goals.length > 0;

  const vraagSluiten = () => {
    if (bevestig !== null) return;
    if (stap === 3) {
      bouwCtrl.current?.abort();
      if (stand && nietKlaar > 0 && getCourse(stand.cursusId)) {
        const wacht = nietKlaar === 1 ? '1 hoofdstuk wacht nog op inhoud' : `${nietKlaar} hoofdstukken wachten nog op inhoud`;
        toast(standVol
          ? `De cursus staat bij je cursussen. ${wacht}.`
          : `De cursus staat bij je cursussen. ${wacht}: kies 'Verder bouwen' op het kaartje.`, 'info');
      }
      onClose();
      return;
    }
    if ((stap === 2 && kader) || (stap === 1 && invoerIngevuld)) {
      setBevestig('sluiten');
      return;
    }
    onClose();
  };
  sluitRef.current = vraagSluiten;

  // ── Weergave ──
  const stappen = (
    <ol className="cb-stappen" aria-label="Stappen">
      {STAPPEN.map((s) => (
        <li key={s.stap} className={s.stap === stap ? 'cb-stap cb-stap-nu' : s.stap < stap ? 'cb-stap cb-stap-klaar' : 'cb-stap'}
          aria-current={s.stap === stap ? 'step' : undefined}>
          <span className="cb-stap-nr" aria-hidden="true">{s.stap}</span>
          <span><span className="sr-only">Stap {s.stap}: </span>{s.naam}</span>
        </li>
      ))}
    </ol>
  );

  const bevestiging = bevestig && (
    <ConfirmModal
      title={bevestig === 'sluiten' ? 'Venster sluiten?' : 'Een andere opbouw vragen?'}
      message={bevestig === 'sluiten'
        ? stap === 2
          ? 'De voorgestelde opbouw is nog niet bewaard: er bestaat nog geen cursus. Sluit je het venster, dan gaan de opbouw en je invoer verloren.'
          : 'Je invoer (je bron en je doelen) gaat verloren als je het venster sluit.'
        : 'Je wijzigingen aan de opbouw gaan verloren: de AI stelt een nieuwe opbouw voor.'}
      confirmLabel={bevestig === 'sluiten' ? 'Sluiten' : 'Vraag een andere opbouw'}
      danger={bevestig === 'sluiten'}
      onConfirm={() => {
        if (bevestig === 'sluiten') onClose();
        else if (bevestig === 'andereOpbouw' && vraag) void vraagOpbouw(vraag);
        else if (bevestig === 'nieuweOpbouw') void vraagOpbouw(huidigeVraag());
      }}
      onClose={() => setBevestig(null)}
    />
  );

  return (
    <div className="cb">
      {stappen}
      {stap === 1 && (
        <section aria-labelledby={kopId}>
          <h3 id={kopId} ref={kopRef} tabIndex={-1} className="cb-kop">Wat wil je?</h3>
          {originNote && (
            <p className="callout cb-melding"><ImportIcon size={16} aria-hidden /> <span>{originNote}</span></p>
          )}
          {kaderBezig ? (
            <BezigMelding tekst="De AI stelt een opbouw voor: hoofdstukken en secties, nog zonder lestekst. Dat duurt meestal maar enkele seconden." onAnnuleer={annuleerKader} />
          ) : (
            <StapEenFormulier
              focus={focus} subject={subject} setSubject={setSubject} audience={audience} setAudience={setAudience}
              title={title} setTitle={setTitle} source={source} setSource={setSource} goals={goals} setGoals={setGoals}
              selection={selection} setSelection={setSelection} chapterCount={chapterCount} setChapterCount={setChapterCount}
              extraWishes={extraWishes} setExtraWishes={setExtraWishes} withQuizzes={withQuizzes} setWithQuizzes={setWithQuizzes}
            />
          )}
          {kaderFout && !kaderBezig && (
            <div className="cb-fout">
              <AIErrorBox error={kaderFout} onRetry={() => void vraagOpbouw(huidigeVraag())} />
              {selection.curriculumId && selection.goals.length > 0 && (
                <button type="button" className="btn btn-ghost cb-knop" onClick={standaardOpbouw}>
                  Verder met de standaardopbouw (per thema, zonder AI)
                </button>
              )}
            </div>
          )}
          {!kaderBezig && (
            <div className="cb-knoppen">
              <button type="button" className="btn btn-ai cb-knop" disabled={!kanVragen} onClick={stelOpbouwVoor}
                aria-describedby={kanVragen ? undefined : 'cb-reden-1'}>
                <AIIcon size={16} aria-hidden /> Stel een opbouw voor
              </button>
            </div>
          )}
          {!kanVragen && !kaderBezig && (
            <p id="cb-reden-1" className="hint cb-reden">Plak eerst je bron, kies doelen uit een leerplan of schrijf je doelen in eigen woorden.</p>
          )}
        </section>
      )}

      {stap === 2 && kader && vraag && (
        <section aria-labelledby={kopId}>
          <h3 id={kopId} ref={kopRef} tabIndex={-1} className="cb-kop">Opbouw</h3>
          {kaderBezig ? (
            <BezigMelding tekst="De AI stelt een andere opbouw voor. Dat duurt meestal maar enkele seconden." onAnnuleer={annuleerKader} />
          ) : (
            <StapTweeOpbouw
              kader={kader} vraag={vraag} waarschuwingen={kaderWaarschuwingen} bewerk={bewerk} schrap={schrap}
              geschrapt={geschrapt?.tekst ?? ''} onOngedaan={maakOngedaan} ongedaanRef={ongedaanRef}
            />
          )}
          {kaderFout && !kaderBezig && <AIErrorBox error={kaderFout} onRetry={() => void vraagOpbouw(vraag)} />}
          {startFout && <p className="callout err cb-melding" role="alert"><WarningIcon size={16} aria-hidden /> <span>{startFout}</span></p>}
          {!kaderBezig && (
            <>
              {kaderTelling(kader).secties === 0 && (
                <p id="cb-reden-2" className="hint cb-reden">
                  Er blijft geen enkele sectie over. Vraag een andere opbouw of ga terug naar stap 1.
                </p>
              )}
              <div className="cb-knoppen">
                <button type="button" className="btn btn-ghost cb-knop" onClick={() => { setKaderFout(''); setStartFout(''); setStap(1); }}>
                  <BackIcon size={16} aria-hidden /> Terug
                </button>
                <button type="button" className="btn btn-ghost cb-knop" onClick={andereOpbouw}>
                  <RetryIcon size={16} aria-hidden /> Vraag een andere opbouw
                </button>
                <button type="button" className="btn btn-primary cb-knop" onClick={maakCursus}
                  disabled={kaderTelling(kader).secties === 0}
                  aria-describedby={kaderTelling(kader).secties === 0 ? 'cb-reden-2' : undefined}>
                  <CheckIcon size={16} aria-hidden /> Maak de cursus
                </button>
              </div>
            </>
          )}
        </section>
      )}

      {stap === 3 && stand && (
        <section aria-labelledby={kopId}>
          <h3 id={kopId} ref={kopRef} tabIndex={-1} className="cb-kop">Inhoud</h3>
          <StapDrieInhoud
            stand={stand} rijen={rijen} bezig={bouwBezig} ooitGebouwd={ooitGebouwd} standVol={standVol} bouwFout={bouwFout}
            onderwerpMist={onderwerpMist}
            onStop={() => bouwCtrl.current?.abort()}
            onOpnieuw={(ids) => { if (!bouwBezig) void startBouw(stand, ids, rijen); }}
            onOpen={() => onOpen(stand.cursusId)}
          />
        </section>
      )}
      {bevestiging}
    </div>
  );
}

// ── Kleine bouwstenen ───────────────────────────────────────────────────────

function BezigMelding({ tekst, onAnnuleer }: { tekst: string; onAnnuleer: () => void }) {
  const knop = useRef<HTMLButtonElement>(null);
  // De knop die de vraag startte, is weg: de focus naar "Annuleren", zodat ze in het venster blijft.
  useEffect(() => { knop.current?.focus(); }, []);
  return (
    <div className="cb-bezig card" role="status">
      <span className="ai-pulse" aria-hidden><AIIcon size={18} /></span>
      <p>{tekst}</p>
      <button ref={knop} type="button" className="btn btn-ghost cb-knop" onClick={onAnnuleer}>Annuleren</button>
    </div>
  );
}

function StapEenFormulier(p: {
  focus: 'source' | 'curriculum';
  subject: string; setSubject: (v: string) => void;
  audience: string; setAudience: (v: string) => void;
  title: string; setTitle: (v: string) => void;
  source: string; setSource: (v: string) => void;
  goals: string; setGoals: (v: string) => void;
  selection: CurriculumSelection; setSelection: (s: CurriculumSelection) => void;
  chapterCount: number; setChapterCount: (n: number) => void;
  extraWishes: string; setExtraWishes: (v: string) => void;
  withQuizzes: boolean; setWithQuizzes: (v: boolean) => void;
}) {
  const sourceField = (
    <Field
      key="source"
      label="Bronmateriaal (aanbevolen)"
      hint="Plak je cursustekst, een hoofdstuk uit het handboek of lees een pdf in. De AI bouwt de hoofdstukken en secties op uit dít materiaal en verzint er niets bij."
    >
      <textarea className="textarea" rows={7} value={p.source} onChange={(e) => p.setSource(e.target.value)}
        placeholder="Plak hier je eigen tekst, of kies hieronder een pdf." />
      <div className="cb-bronrij">
        <PdfImportButton onText={(t) => {
          if (p.source.trim().length > 200 && !window.confirm('Het bronveld bevat al tekst. Vervangen door de tekst uit de pdf?')) return;
          p.setSource(t);
        }} />
        <span className="hint">
          {p.source.length > 0
            ? `${p.source.length.toLocaleString('nl-BE')} tekens${p.source.length > MAX_SOURCE_CHARS ? `: alleen de eerste ${MAX_SOURCE_CHARS.toLocaleString('nl-BE')} gaan mee; knip lange boeken per hoofdstuk` : ''}`
            : 'Werkt met tekst-pdf’s; een gescande pdf (foto’s) bevat geen leesbare tekst.'}
        </span>
      </div>
    </Field>
  );

  const curriculumField = (
    <div key="curriculum" className="card card-pad cb-leerplan">
      <strong className="cb-rij"><GoalIcon size={16} aria-hidden /> Blanco vanuit leerplan</strong>
      <p className="hint cb-uitleg">
        Kies je doelen: de AI stelt een opbouw voor die ze allemaal een plaats geeft en zet de doelcodes op elke
        sectie. Zo zie je achteraf meteen de dekking, en werkt het klasoverzicht per doel.
      </p>
      <CurriculumPicker curriculumId={p.selection.curriculumId} goalCodes={p.selection.goalCodes} onChange={p.setSelection} compact />
      {p.selection.goals.length > 0 && (
        <p className="hint cb-rij cb-gekozen" aria-live="polite">
          <CheckIcon size={14} aria-hidden /> {n(p.selection.goals.length, 'doel gaat', 'doelen gaan')} mee in de opdracht.
        </p>
      )}
    </div>
  );

  const freeGoalsField = (
    <Field
      key="freegoals"
      label={p.source.trim() || p.selection.goals.length ? 'Extra leerdoelen in eigen woorden (optioneel)' : 'Leerdoelen (verplicht zonder bronmateriaal)'}
      hint="Voor doelen die (nog) niet in een leerplanlijst staan. Ze komen bij de doelen van de secties, maar zonder code."
    >
      <textarea className="textarea" rows={p.selection.goals.length ? 3 : 7} value={p.goals} onChange={(e) => p.setGoals(e.target.value)}
        placeholder={'bv.\n• De leerlingen kunnen de fasen van de waterkringloop benoemen en uitleggen.\n• De leerlingen kunnen verdamping en condensatie onderzoeken met een eenvoudige proef.'} />
    </Field>
  );

  return (
    <div className="cb-formulier">
      <div className="cb-twee">
        <Field label="Vak / onderwerp">
          <input className="input" value={p.subject} onChange={(e) => p.setSubject(e.target.value)} placeholder="bv. Natuurwetenschappen: de waterkringloop" />
        </Field>
        <Field label="Doelgroep">
          <input className="input" value={p.audience} onChange={(e) => p.setAudience(e.target.value)} placeholder="bv. 1e graad A-stroom" />
        </Field>
      </div>
      {p.title.trim().length > 0 && (
        <Field label="Voorgestelde titel">
          <input className="input" value={p.title} onChange={(e) => p.setTitle(e.target.value)} />
        </Field>
      )}
      {p.focus === 'curriculum' ? [curriculumField, sourceField, freeGoalsField] : [sourceField, curriculumField, freeGoalsField]}
      <div className="cb-twee cb-twee-smal">
        <Field label="Aantal hoofdstukken" hint="0 = de AI kiest">
          <input className="input" type="number" min={0} max={12} inputMode="numeric"
            value={p.chapterCount} onChange={(e) => p.setChapterCount(Math.min(12, Math.max(0, parseInt(e.target.value) || 0)))} />
        </Field>
        <Field label="Extra wensen (optioneel)">
          <input className="input" value={p.extraWishes} onChange={(e) => p.setExtraWishes(e.target.value)}
            placeholder="bv. veel voorbeelden uit het dagelijks leven" />
        </Field>
      </div>
      <label className="checkbox-row cb-vink">
        <input type="checkbox" checked={p.withQuizzes} onChange={(e) => p.setWithQuizzes(e.target.checked)} />
        <span>Per hoofdstuk ook een oefenquiz maken (een aparte oefening, ingebed achteraan het hoofdstuk)</span>
      </label>
    </div>
  );
}

function StapTweeOpbouw({
  kader, vraag, waarschuwingen, bewerk, schrap, geschrapt, onOngedaan, ongedaanRef,
}: {
  kader: CursusKader;
  vraag: BouwVraag;
  waarschuwingen: string[];
  bewerk: (f: (k: CursusKader) => CursusKader) => void;
  schrap: (tekst: string, f: (k: CursusKader) => CursusKader) => void;
  /** De melding over wat net geschrapt is ('' als er niets ongedaan te maken valt). */
  geschrapt: string;
  onOngedaan: () => void;
  ongedaanRef: React.RefObject<HTMLButtonElement>;
}) {
  const telling = kaderTelling(kader);
  const doelen = vraag.doelen ?? [];
  const dekking = doelen.length > 0 ? kaderDekking(kader, doelen) : null;
  const perCode = new Map(doelen.map((d) => [normalizeGoalCode(d.code), d]));
  const zonderHoofdstuk = bronZonderHoofdstuk(kader, vraag.bronAlineas.length);
  const alleWaarschuwingen = [
    ...waarschuwingen,
    ...zonderHoofdstuk.map(([a, b]) => (a === b
      ? `Alinea ${a} van je bron hoort bij geen enkel hoofdstuk.`
      : `Alinea's ${a} tot ${b} van je bron horen bij geen enkel hoofdstuk.`)),
  ];
  const gewoneSecties = kader.hoofdstukken.flatMap((h) => h.secties.filter((s) => !s.optioneel).map((s) => ({ h, s })));

  return (
    <div className="cb-opbouw">
      <p className="hint cb-uitleg">
        Dit is alleen de opbouw: nog zonder lestekst. Pas de titels aan, schrap wat je niet wil en kijk of elk doel een plaats
        heeft. Daarna schrijft de AI de inhoud, hoofdstuk per hoofdstuk.
      </p>
      <Field label="Titel van de cursus">
        <input className="input" value={kader.titel} onChange={(e) => bewerk((k) => wijzigKaderTitel(k, e.target.value))} />
      </Field>

      {dekking && dekking.totaal > 0 && (
        <div className={dekking.ontbrekend.length ? 'callout warn cb-dekking' : 'callout cb-dekking'}>
          <p role="status" className="cb-dekking-zin">
            <GoalIcon size={16} aria-hidden />{' '}
            {dekking.ontbrekend.length === 0
              ? dekking.totaal === 1 ? 'Het gekozen doel heeft een plaats.' : `Alle ${dekking.totaal} gekozen doelen hebben een plaats.`
              : dekking.ontbrekend.length === 1 ? '1 doel heeft nog geen plaats.' : `${dekking.ontbrekend.length} doelen hebben nog geen plaats.`}
          </p>
          {dekking.ontbrekend.length > 0 && (
            <ul className="cb-ontbrekend">
              {dekking.ontbrekend.map((d) => (
                <OntbrekendDoel key={d.code} doel={d} secties={gewoneSecties}
                  onZet={(sectieId) => bewerk((k) => zetDoelBijSectie(k, sectieId, d.code))} />
              ))}
            </ul>
          )}
        </div>
      )}

      {alleWaarschuwingen.length > 0 && (
        <details className="cb-details">
          <summary>{n(alleWaarschuwingen.length, 'opmerking', 'opmerkingen')} bij deze opbouw</summary>
          <ul>{alleWaarschuwingen.map((w, i) => <li key={i}>{w}</li>)}</ul>
        </details>
      )}

      {telling.secties > 0 && <p className="cb-schatting">{bouwSchatting(telling.hoofdstukken, telling.secties)}</p>}

      {/* De regio staat er altijd, zodat een schermlezer de melding voorleest zodra ze verschijnt. */}
      <div className="cb-geschrapt" role="status">
        {geschrapt && (
          <>
            <span>{geschrapt}</span>
            <button type="button" ref={ongedaanRef} className="btn btn-ghost cb-knop" onClick={onOngedaan}>
              <RetryIcon size={16} aria-hidden /> Ongedaan maken
            </button>
          </>
        )}
      </div>

      <ol className="cb-hoofdstukken">
        {kader.hoofdstukken.map((h, i) => (
          <li key={h.id} className="cb-hoofdstuk card">
            <div className="cb-titelrij">
              <Field label={`Titel van hoofdstuk ${i + 1}`}>
                <input className="input" value={h.titel} onChange={(e) => bewerk((k) => wijzigHoofdstukTitel(k, h.id, e.target.value))} />
              </Field>
              <button type="button" className="btn btn-quiet btn-icon cb-icoonknop" title="Schrap dit hoofdstuk"
                aria-label={`Schrap dit hoofdstuk: ${h.titel || `hoofdstuk ${i + 1}`}`}
                onClick={() => schrap(`Hoofdstuk ${i + 1} geschrapt${h.titel.trim() ? `: ${h.titel.trim()}` : ''}.`, (k) => schrapHoofdstuk(k, h.id))}>
                <DeleteIcon size={18} aria-hidden />
              </button>
            </div>
            <ol className="cb-secties">
              {h.secties.map((s, j) => (
                <li key={s.id} className="cb-sectie">
                  <div className="cb-titelrij">
                    <Field label={`Titel van sectie ${i + 1}.${j + 1}`}>
                      <input className="input" value={s.titel} onChange={(e) => bewerk((k) => wijzigSectieTitel(k, s.id, e.target.value))} />
                    </Field>
                    <button type="button" className="btn btn-quiet btn-icon cb-icoonknop" title="Schrap deze sectie"
                      aria-label={`Schrap deze sectie: ${s.titel || `sectie ${i + 1}.${j + 1}`}`}
                      onClick={() => schrap(`Sectie ${i + 1}.${j + 1} geschrapt${s.titel.trim() ? `: ${s.titel.trim()}` : ''}.`, (k) => schrapSectie(k, s.id))}>
                      <DeleteIcon size={18} aria-hidden />
                    </button>
                  </div>
                  {s.optioneel && <span className="badge badge-brand cb-etiket">verdieping</span>}
                  {s.doelCodes.length > 0 && (
                    <ul className="cb-doelen" aria-label={`Doelen van ${s.titel || `sectie ${i + 1}.${j + 1}`}`}>
                      {s.doelCodes.map((c) => {
                        const doel = perCode.get(normalizeGoalCode(c));
                        return (
                          <li key={c} className="cb-doel">
                            <span className="cb-doel-tekst"><strong className="cb-code">{c}</strong> {doel?.text ?? ''}</span>
                            <button type="button" className="btn btn-quiet cb-knop cb-haalweg"
                              aria-label={`Haal weg: ${c} uit sectie ${s.titel || `${i + 1}.${j + 1}`}`}
                              onClick={() => bewerk((k) => haalDoelUitSectie(k, s.id, c))}>
                              Haal weg
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  )}
                  {s.doelen && s.doelen.length > 0 && (
                    <p className="hint cb-leerlingdoelen">Doelen: {s.doelen.join(' · ')}</p>
                  )}
                </li>
              ))}
            </ol>
          </li>
        ))}
      </ol>
    </div>
  );
}

function OntbrekendDoel({
  doel, secties, onZet,
}: {
  doel: CurriculumGoal;
  secties: { h: CursusKader['hoofdstukken'][number]; s: CursusKader['hoofdstukken'][number]['secties'][number] }[];
  onZet: (sectieId: string) => void;
}) {
  const id = useId();
  return (
    <li className="cb-ontbreekt">
      <span className="cb-doel-tekst"><strong className="cb-code">{normalizeGoalCode(doel.code)}</strong> {doel.text}</span>
      {secties.length > 0 && (
        <span className="cb-zet">
          <label htmlFor={id}>Zet bij sectie <span className="sr-only">(doel {normalizeGoalCode(doel.code)})</span></label>
          <select id={id} className="input" value="" onChange={(e) => { if (e.target.value) onZet(e.target.value); }}>
            <option value="">Kies een sectie…</option>
            {secties.map(({ h, s }) => (
              <option key={s.id} value={s.id}>{h.titel} › {s.titel}</option>
            ))}
          </select>
        </span>
      )}
    </li>
  );
}

function statusTekst(h: HoofdstukVoortgang | undefined): string {
  switch (h?.status) {
    case 'bezig': return h.tekens > 0 ? `bezig: ${h.tekens.toLocaleString('nl-BE')} tekens geschreven` : 'bezig';
    case 'klaar': return 'klaar';
    case 'mislukt': return 'mislukt';
    case 'geannuleerd': return 'gestopt';
    default: return 'wacht';
  }
}

function StapDrieInhoud({
  stand, rijen, bezig, ooitGebouwd, standVol, bouwFout, onderwerpMist, onStop, onOpnieuw, onOpen,
}: {
  stand: BouwStand;
  rijen: Record<string, HoofdstukVoortgang>;
  bezig: boolean;
  ooitGebouwd: boolean;
  standVol: boolean;
  bouwFout: string;
  onderwerpMist: string[];
  onStop: () => void;
  onOpnieuw: (ids: string[]) => void;
  onOpen: () => void;
}) {
  // Titels zoals ze nu in de cursus staan (de leerkracht kan intussen iets veranderd hebben); anders die uit het kader.
  // Niet bij elke teller opnieuw uit de opslag lezen: alleen als de bouw start of stopt.
  const [cursus, setCursus] = useState(() => getCourse(stand.cursusId));
  useEffect(() => { setCursus(getCourse(stand.cursusId)); }, [stand.cursusId, bezig, bouwFout]);
  const titelVan = new Map((cursus?.chapters ?? []).map((c) => [c.id, c.title]));
  const hoofdstukken = stand.kader.hoofdstukken;
  const totaal = hoofdstukken.length;
  const klaar = hoofdstukken.filter((h) => rijen[h.id]?.status === 'klaar').length;
  const mislukt = hoofdstukken.filter((h) => rijen[h.id]?.status === 'mislukt').length;
  const overige = hoofdstukken.filter((h) => rijen[h.id]?.status !== 'klaar').map((h) => h.id);
  const waarschuwingen = [...new Set(hoofdstukken.flatMap((h) => rijen[h.id]?.waarschuwingen ?? []))];
  const voortgangZin = `${klaar} van ${totaal} ${totaal === 1 ? 'hoofdstuk' : 'hoofdstukken'} klaar${mislukt > 0 ? `, ${mislukt} mislukt` : ''}${!bezig && ooitGebouwd && overige.length > 0 && mislukt === 0 ? ', de rest is gestopt' : ''}.`;

  return (
    <div className="cb-inhoud">
      <p className="cb-uitleg">Elk hoofdstuk dat klaar is, staat al bewaard in je cursus.</p>
      {standVol && <p className="callout warn cb-melding"><WarningIcon size={16} aria-hidden /> <span>{MELDING_STAND_VOL}</span></p>}
      <div className="cb-voortgang">
        <progress max={Math.max(1, totaal)} value={klaar} aria-label="Hoofdstukken klaar" />
        <p aria-live="polite" className="cb-voortgang-zin">{voortgangZin}</p>
      </div>
      <ol className="cb-rijen">
        {hoofdstukken.map((h) => {
          const r = rijen[h.id];
          const titel = titelVan.get(h.id) ?? h.titel;
          return (
            <li key={h.id} className={`cb-rij-h cb-st-${r?.status ?? 'wachten'}`}>
              <span className="cb-rij-titel">{titel}</span>
              <span className="cb-rij-status">
                {r?.status === 'klaar' && <CheckIcon size={16} aria-hidden />}
                {r?.status === 'mislukt' && <WarningIcon size={16} aria-hidden />}
                {statusTekst(r)}
              </span>
              {r?.status === 'mislukt' && r.fout && <span className="cb-rij-fout">{r.fout}</span>}
              {!bezig && r?.status === 'mislukt' && (
                <button type="button" className="btn btn-ghost cb-knop" onClick={() => onOpnieuw([h.id])}
                  aria-label={`Opnieuw proberen: ${titel}`}>
                  <RetryIcon size={16} aria-hidden /> Opnieuw proberen
                </button>
              )}
            </li>
          );
        })}
      </ol>
      {bouwFout && <p className="callout err cb-melding" role="alert"><WarningIcon size={16} aria-hidden /> <span>{bouwFout}</span></p>}
      {bezig ? (
        <div className="cb-knoppen">
          <button type="button" className="btn btn-ghost cb-knop" onClick={onStop}>Stop</button>
        </div>
      ) : (
        <>
          {klaar > 0 && <AIReviewNote />}
          {onderwerpMist.length > 0 && (
            <p className="callout warn cb-melding">
              <WarningIcon size={16} aria-hidden />
              <span>
                Kwam mogelijk niet aan bod in de cursus: {onderwerpMist.join(', ')}. Controleer of je bron (of je opdracht) dit
                onderdeel wel bevatte.
              </span>
            </p>
          )}
          {waarschuwingen.length > 0 && (
            <details className="cb-details">
              <summary>{n(waarschuwingen.length, 'opmerking', 'opmerkingen')} bij de bouw</summary>
              <ul>{waarschuwingen.map((w, i) => <li key={i}>{w}</li>)}</ul>
            </details>
          )}
          <div className="cb-knoppen">
            {overige.length > 0 && !bouwFout && (
              <button type="button" className="btn btn-ghost cb-knop" onClick={() => onOpnieuw(overige)}>
                <RetryIcon size={16} aria-hidden /> Probeer de overige opnieuw
              </button>
            )}
            {cursus && (
              <button type="button" className="btn btn-primary cb-knop" onClick={onOpen}>
                <CheckIcon size={16} aria-hidden /> Open de cursus
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
