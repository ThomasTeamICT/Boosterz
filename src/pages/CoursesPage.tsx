import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { FileBraces, FlaskConical, Hash, LoaderCircle } from 'lucide-react';
import type { Course } from '../lib/courseTypes';
import type { Curriculum } from '../lib/curriculumTypes';
import type { Widget } from '../lib/types';
import {
  adoptSharedCourse, conflictKey, createCourse, deleteCourse, ensureDemoCourse,
  exportCourseJson, findSharedConflicts, getCourse, getCourseProgressAll, getCourses,
  importCourseJson, pdfReferenceCount, restoreCoursePdfs, saveCourse,
  type CoursePdf, type SharedChoice, type SharedConflict,
} from '../lib/courses';
import { getCurricula } from '../lib/curriculum';
import { computeCoverage, geplandeRijen } from '../lib/coverage';
import { uitwerkKaartje, uitwerkTelling, uitwerkZin, type UitwerkTelling } from '../lib/uitwerkZinnen';
import { doelgroepTekst, doelgroepVoorCursus, sanitizeDoelgroep, type Doelgroep } from '../lib/doelgroep';
import { setHandoff, takeHandoff } from '../lib/handoff';
import {
  bouwSamenvatting, bouwStanden, leesBouwStand, ruimBouwStandenOp, wisBouwStand, type BouwStand,
} from '../lib/aiBouwStand';
import { EXAMPLE_COURSE_ID } from '../lib/library';
import { onStorageChange, getPrefs, getWidgets } from '../lib/storage';
import { downloadFile, formatDateShort, makeCode, uid } from '../lib/utils';
import { ConfirmModal, EmptyState, Field, Modal, useToast } from '../components/ui';
import { MenuButton, type MenuItem } from '../components/Menu';
import {
  AddIcon, CourseIcon, DeleteIcon, DuplicateIcon, EditIcon, ExportIcon, GoalIcon, ImportIcon, MoreIcon, PrintIcon,
  ResultsIcon, RetryIcon, RichtingIcon, ShareIcon, StudentIcon,
} from '../components/icons';
import { CourseShareModal } from '../components/course/CourseShareModal';
import { GEVORDERD_RIJ, TITEL as NIEUWE_CURSUS } from '../lib/nieuweCursusTeksten';
import { useNewParam } from '../lib/useNewParam';
import '../styles/materiaal.css';
import '../styles/richtingcursus.css';
import '../styles/cursusbouwer.css';

// De AI-cursusbouwer is een eigen chunk: pas geladen als de leerkracht hem opent. We laden hem eerst los in (`laadBouwer`):
// lukt dat niet (de verbinding viel weg), dan blijft de pagina staan met een melding, in plaats van een foutpagina.
const laadBouwer = () => import('../components/course/CursusBouwer');
const CursusBouwer = lazy(() => laadBouwer().then((m) => ({ default: m.CursusBouwer })));
const BOUWER_LAADT_NIET = 'De AI-cursusbouwer kon niet geladen worden. Controleer je verbinding en laad de pagina opnieuw.';

/** Alles wat de AI-cursusbouwer vooringevuld kan krijgen. */
interface AIStart {
  focus: 'source' | 'curriculum';
  source?: string;
  title?: string;
  curriculumId?: string;
  goalCodes?: string[];
  originNote?: string;
  /** Studierichting (en jaar) uit de overdracht van "Voor een studierichting": komt op de cursus die de AI maakt. */
  doelgroep?: Doelgroep;
  /** "Verder bouwen": de bouwstand van een cursus die nog niet af is. */
  hervat?: BouwStand;
}

/** Per cursus-id de bouwstand van een AI-bouw die niet af is. */
function leesStanden(): Map<string, BouwStand> {
  return new Map(bouwStanden().map((st) => [st.cursusId, st]));
}

function n(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

export function CoursesPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  // Meteen uit de opslag lezen: zo flitst de lege toestand niet eerst op.
  const [courses, setCourses] = useState<Course[]>(getCourses);
  const [curricula, setCurricula] = useState<Curriculum[]>(getCurricula);
  const [widgets, setWidgets] = useState<Widget[]>(getWidgets);
  const [newOpen, setNewOpen] = useState(false);
  useNewParam(() => setNewOpen(true));
  const [aiStart, setAiStart] = useState<AIStart | null>(null);
  const [standen, setStanden] = useState<Map<string, BouwStand>>(leesStanden);
  const [stopBouwTarget, setStopBouwTarget] = useState<Course | null>(null);
  const bouwerLaadt = useRef(false);
  const [shareTarget, setShareTarget] = useState<Course | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Course | null>(null);
  const [reloadExampleAsk, setReloadExampleAsk] = useState(false);
  const [importConflict, setImportConflict] = useState<{ bundle: ImportBundle; conflicten: SharedConflict[] } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [exampleBusy, setExampleBusy] = useState(false);
  // Tijdens het installeren van de voorbeeldcursus schrijft de opslag honderden
  // keren; dan niet telkens alles opnieuw inlezen, maar één keer op het einde.
  const holdReload = useRef(false);

  const reload = () => {
    if (holdReload.current) return;
    setCourses(getCourses());
    setCurricula(getCurricula());
    setWidgets(getWidgets());
    setStanden(leesStanden());
  };

  /**
   * Na het sluiten van de bouwer of na "Niet meer verder bouwen" kan het blok "AI-bouw niet af" weg zijn, en dan valt de
   * focus op de pagina: ze gaat naar "Bewerken" op het kaartje van die cursus, anders naar de kop van de pagina.
   */
  const focusNaBouw = (cursusId?: string) => {
    requestAnimationFrame(() => {
      const actief = document.activeElement;
      if (actief && actief !== document.body && actief.isConnected) return;
      const kaart = cursusId ? document.getElementById(`cursus-${cursusId}`) : null;
      const doel = kaart?.querySelector<HTMLElement>('.mat-card-actions a') ?? document.querySelector<HTMLElement>('main h1');
      if (doel && !doel.hasAttribute('tabindex') && doel.tagName === 'H1') doel.setAttribute('tabindex', '-1');
      doel?.focus();
    });
  };

  /** Opent de AI-cursusbouwer, nadat zijn chunk geladen is. `bijFout` loopt als dat niet lukt. */
  const openBouwer = (start: AIStart, bijFout?: () => void) => {
    if (bouwerLaadt.current) return;
    bouwerLaadt.current = true;
    laadBouwer().then(
      () => { bouwerLaadt.current = false; setAiStart(start); },
      () => { bouwerLaadt.current = false; bijFout?.(); toast(BOUWER_LAADT_NIET, 'err'); },
    );
  };
  useEffect(() => {
    reload();
    // Voorbeeldinhoud lui laden (zoals in App.tsx): het voorbeeldleerplan moet
    // er eerst staan, want de democursus hangt zich eraan vast.
    void import('../lib/seed')
      .then((m) => m.ensureExampleCurriculum())
      .catch(() => { /* zonder voorbeeldleerplan werkt alles gewoon verder */ })
      .then(() => {
        ensureDemoCourse();
        // Een bouwstand van een cursus die niet meer bestaat, hoort weg (de bron van de leerkracht blijft niet slingeren).
        ruimBouwStandenOp(getCourses().map((c) => c.id));
        reload();
      });
    return onStorageChange(reload);
  }, []);

  // Binnenkomen vanaf de importpagina: /cursussen?ai=nieuw met het
  // bronmateriaal in sessionStorage (lib/handoff.ts). Eén keer ophalen, de
  // query daarna wissen zodat een herlaadbeurt niets opnieuw opent.
  const handoffDone = useRef(false);
  useEffect(() => {
    if (handoffDone.current || searchParams.get('ai') !== 'nieuw') return;
    handoffDone.current = true;
    const h = takeHandoff();
    const start: AIStart = {
      focus: h?.source?.trim() ? 'source' : 'curriculum',
      source: h?.source,
      title: h?.title,
      curriculumId: h?.curriculumId,
      goalCodes: h?.goalCodes,
      // Zonder `kader`, `kaderVolledig` en `volgtKader`: die horen bij een leerplan, niet bij een cursus.
      doelgroep: doelgroepVoorCursus(h?.doelgroep),
      originNote: h?.origin ? `Bron uit ${h.origin}` : h?.source ? 'Bron uit de importpagina' : undefined,
    };
    const wisParameter = () => setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('ai');
      return next;
    }, { replace: true });
    laadBouwer().then(
      () => {
        setAiStart(start);
        if (h?.origin) toast(`Bron uit ${h.origin} overgenomen`, 'ok');
        wisParameter();
      },
      () => {
        // De bron niet verliezen: de overdracht en de parameter blijven, zodat herladen het venster alsnog opent.
        if (h) setHandoff(h);
        handoffDone.current = false;
        toast(BOUWER_LAADT_NIET, 'err');
      },
    );
  }, [searchParams, setSearchParams, toast]);

  /**
   * Leerplantitel + wat uitgewerkt is en wat alleen gepland staat, per cursus (alleen met curriculumId). Een doel op een lege
   * sectie telt voor `computeCoverage` als gedekt; op het kaartje is het gepland, niet uitgewerkt (zie uitwerkZinnen.ts).
   */
  const coverageByCourse = useMemo(() => {
    const map = new Map<string, { title: string; telling: UitwerkTelling }>();
    for (const course of courses) {
      if (!course.curriculumId) continue;
      const cur = curricula.find((c) => c.id === course.curriculumId);
      if (!cur) continue;
      const res = computeCoverage(course, cur, widgets);
      map.set(course.id, { title: cur.title, telling: uitwerkTelling(res, geplandeRijen(res, course, widgets).length) });
    }
    return map;
  }, [courses, curricula, widgets]);

  const readersByCourse = useMemo(
    () => new Map(courses.map((c) => [c.id, getCourseProgressAll(c.id).length])),
    [courses]
  );

  const exampleInstalled = courses.some((c) => c.id === EXAMPLE_COURSE_ID);

  const duplicate = (course: Course) => {
    const copy: Course = JSON.parse(JSON.stringify(course));
    copy.id = uid();
    copy.code = makeCode();
    copy.title = `${course.title} (kopie)`;
    copy.createdAt = Date.now();
    saveCourse(copy);
    toast('Cursus gedupliceerd', 'ok');
  };

  // Voorbeeldcursus (bestaand materiaal van een leerkracht, 14 hoofdstukken):
  // lui opgehaald uit public/voorbeelden, zie lib/examples.ts. Knop en
  // ?voorbeeld=1 gebruiken dezelfde installatie.
  const busyRef = useRef(false);
  const loadExample = async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    setExampleBusy(true);
    holdReload.current = true;
    try {
      const m = await import('../lib/examples');
      const res = await m.installExampleCourse();
      toast(res.message, 'ok');
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Voorbeeldcursus laden mislukt', 'err');
    } finally {
      holdReload.current = false;
      busyRef.current = false;
      setExampleBusy(false);
      reload();
    }
  };

  // /cursussen?voorbeeld=1 (bv. vanaf de startpagina): één keer installeren
  // en de parameter wegnemen, zodat terugkeren of herladen niets herhaalt.
  // Staat de cursus er al, dan overschrijven we ze niet via een link: eigen
  // aanpassingen blijven. Opnieuw laden kan bewust via het menu van de cursus.
  const exampleParamDone = useRef(false);
  useEffect(() => {
    // De vlag vangt de dubbele uitvoering van StrictMode op; zodra de
    // parameter weg is, mag een volgende link (ook op deze pagina) weer werken.
    if (searchParams.get('voorbeeld') !== '1') { exampleParamDone.current = false; return; }
    if (exampleParamDone.current) return;
    exampleParamDone.current = true;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete('voorbeeld');
      return next;
    }, { replace: true });
    if (getCourse(EXAMPLE_COURSE_ID)) {
      toast('De voorbeeldcursus staat al in je cursussen', 'info');
      requestAnimationFrame(() => {
        document.getElementById(`cursus-${EXAMPLE_COURSE_ID}`)?.scrollIntoView({ block: 'center' });
      });
      return;
    }
    void loadExample();
    // loadExample is stabiel genoeg: enkel de URL is de trigger
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, setSearchParams, toast]);

  /**
   * Cursusbestand overnemen (na de vraag, als die nodig was): de cursus en haar
   * widgets, daarna de pdf's (CU4). De pdf's komen pas na de keuze en alleen
   * voor wat bewaard werd: bij "Mijn versie houden" blijven er anders pdf's
   * zonder verwijzing in IndexedDB staan. Eerlijk melden wat er gebeurde, ook
   * als de opslag vol was.
   */
  const finishImport = async (bundle: ImportBundle, keuze?: { choice: SharedChoice; conflicten: SharedConflict[] }) => {
    try {
      const hadCourse = Boolean(getCourse(bundle.course.id));
      const res = adoptSharedCourse(
        bundle.course,
        bundle.widgets,
        keuze ? { conflicts: { choice: keuze.choice, keys: keuze.conflicten.map(conflictKey) } } : {}
      );
      const pdf = await restoreCoursePdfs(bundle.pdfs.filter((p) => pdfReferenceCount(p.id) > 0));
      const titel = bundle.course.title;
      let melding: string;
      if (keuze?.choice === 'kopie') melding = `"${titel}" geïmporteerd: wat al bestond, staat ernaast als kopie`;
      else if (keuze?.choice === 'houden') melding = `"${titel}" geïmporteerd: je eigen versie bleef staan`;
      else if (keuze?.choice === 'bijwerken') melding = `"${titel}" vervangen door de versie uit het bestand`;
      else if (!hadCourse) melding = `Cursus "${titel}" geïmporteerd${bundle.widgets.length ? ` (met ${n(bundle.widgets.length, 'oefening', 'oefeningen')})` : ''}`;
      else if (res.updated > 0 || res.added > 0) melding = `Cursus "${titel}" bijgewerkt`;
      else melding = `Cursus "${titel}" stond al zo op dit toestel`;
      if (pdf.restored > 0) melding += ` · ${n(pdf.restored, 'pdf', "pdf's")} teruggezet`;
      if (!res.ok || pdf.failed > 0) {
        toast(`${melding}. Let op: niet alles kon bewaard worden, de opslag van dit toestel is vol.`, 'err');
      } else {
        toast(melding, 'ok');
      }
    } catch {
      toast('Importeren mislukt', 'err');
    }
  };

  const importFile = async (f: File) => {
    try {
      const res = importCourseJson(await f.text());
      if (!res) {
        toast('Dit is geen geldig cursusbestand', 'err');
        return;
      }
      // Staat er al een andere versie van deze cursus of van een van haar
      // widgets als eigen werk? Dan nooit stil overschrijven en ook geen
      // stille no-op: vraag het (V3). Ook oudere versies, want een bestand
      // terugzetten (back-up) is een bewuste keuze.
      const conflicten = await findSharedConflicts([res.course], res.widgets, { includeOlder: true });
      if (conflicten.length > 0) {
        setImportConflict({ bundle: res, conflicten });
        return;
      }
      await finishImport(res);
    } catch {
      toast('Importeren mislukt', 'err');
    }
  };

  const courseMenu = (course: Course): MenuItem[] => {
    const items: MenuItem[] = [
      { label: 'Volgen', hint: 'Voortgang van je leerlingen', Icon: ResultsIcon, to: `/cursus/volg/${course.id}` },
      { label: 'Delen', hint: 'Link, code of insluiten in je leerplatform', Icon: ShareIcon, onSelect: () => setShareTarget(course) },
      { label: 'Dupliceren', Icon: DuplicateIcon, onSelect: () => duplicate(course) },
      {
        label: 'Afdrukken', hint: 'Opent in een nieuw tabblad', Icon: PrintIcon,
        onSelect: () => { window.open(`#/cursus/print/${course.id}`, '_blank', 'noopener'); },
      },
      {
        label: 'Exporteren', hint: 'Als bestand (.json), met de oefeningen', Icon: ExportIcon,
        onSelect: () => {
          exportCourseJson(course)
            .then((json) => downloadFile(`${course.title || 'cursus'}.json`, json))
            .catch(() => toast('Exporteren mislukt. Probeer opnieuw; lukt het niet, dan is de cursus misschien te groot voor dit toestel.', 'err'));
        },
      },
    ];
    if (course.id === EXAMPLE_COURSE_ID) {
      items.push({ label: 'Voorbeeld opnieuw laden', hint: 'Terug naar de originele versie', Icon: RetryIcon, onSelect: () => setReloadExampleAsk(true) });
    }
    items.push({ label: 'Verwijderen', Icon: DeleteIcon, danger: true, separator: true, onSelect: () => setDeleteTarget(course) });
    return items;
  };

  const exampleButton = (className: string) => (
    <button
      type="button"
      className={className}
      onClick={() => { void loadExample(); }}
      disabled={exampleBusy}
      aria-busy={exampleBusy}
      title="Een echte cursus natuurwetenschappen (14 hoofdstukken, uit pdf's ingelezen) als voorbeeld in je bibliotheek zetten"
    >
      {exampleBusy ? <LoaderCircle size={18} className="mat-spin" /> : <FlaskConical size={18} />}
      {exampleBusy ? 'Voorbeeldcursus wordt geladen…' : 'Voorbeeldcursus laden'}
    </button>
  );

  return (
    <div className="page mat-page">
      <div className="page-head">
        <div>
          <h1>Cursussen</h1>
          <p className="sub">Digitale cursussen die je per hoofdstuk deelt en opvolgt, met oefeningen erin.</p>
        </div>
        <div className="page-head-actions">
          <Link to="/cursussen/nieuw" className="btn btn-primary" title="Stap voor stap: je klas, je vak, je doelen">
            <CourseIcon size={18} /> {NIEUWE_CURSUS}
          </Link>
          <Link to="/importeren" className="btn btn-ghost" title="Vertrek van een Word-document, een pdf of een presentatie die je al hebt">
            <ImportIcon size={18} /> Uit Word of pdf
          </Link>
          {!exampleInstalled && courses.length > 0 && exampleButton('btn btn-quiet')}
        </div>
      </div>

      <div className="mat-gevorderd" role="group" aria-labelledby="mat-gevorderd-kop">
        <span id="mat-gevorderd-kop" className="mat-gevorderd-kop">{GEVORDERD_RIJ}</span>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => setNewOpen(true)} title="Begin met een leeg hoofdstuk, zonder officiële doelen">
          <AddIcon size={16} /> Lege cursus
        </button>
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => openBouwer({ focus: 'curriculum' })}
          title="Kies je leerplandoelen; de AI bouwt een cursus die ze allemaal dekt"
        >
          <GoalIcon size={16} /> Blanco vanuit leerplan
        </button>
        <Link to="/cursussen/richtingen" className="btn btn-quiet btn-sm" title="Kies een richting en een jaar: de cursus hangt meteen aan de juiste doelen">
          <RichtingIcon size={16} /> Voor een studierichting
        </Link>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => fileRef.current?.click()} title="Een cursusbestand (.json) terugzetten">
          <FileBraces size={16} /> JSON openen
        </button>
        <input ref={fileRef} type="file" accept="application/json,.json" hidden
          onChange={(e) => { const f = e.target.files?.[0]; if (f) void importFile(f); e.target.value = ''; }} />
      </div>

      {courses.length === 0 ? (
        <EmptyState icon={<CourseIcon size={40} />} title="Nog geen cursussen">
          <p>
            Begin met &lsquo;Nieuwe cursus&rsquo;: stap voor stap kies je je klas, je vak en je doelen. De andere
            manieren staan hieronder. Je kan achteraf altijd alles zelf aanpassen, en de AI blijft een voorzet die jij nakijkt.
          </p>
          <div className="mat-starts">
            <div className="card card-pad">
              <strong><AddIcon size={18} /> {NIEUWE_CURSUS}</strong>
              <p className="hint">Je klas, je vak en je doelen, stap voor stap. Daarna kom je in je cursus en geef je ze aan je klas.</p>
              <Link to="/cursussen/nieuw" className="btn btn-sm btn-primary">Beginnen</Link>
            </div>
            <div className="card card-pad">
              <strong><ImportIcon size={18} /> Uit Word of pdf</strong>
              <p className="hint">Je hebt al een cursustekst, een pdf of een presentatie? Lees ze in en laat er een digitale cursus van maken.</p>
              <Link to="/importeren" className="btn btn-sm btn-ghost">Materiaal inlezen</Link>
            </div>
            <div className="card card-pad">
              <strong><GoalIcon size={18} /> Blanco vanuit leerplan</strong>
              <p className="hint">Kies je leerplandoelen; de AI bouwt een dekkende cursus met de doelcodes al op de secties.</p>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => openBouwer({ focus: 'curriculum' })}>Doelen kiezen</button>
            </div>
            <div className="card card-pad">
              <strong><AddIcon size={18} /> Lege cursus</strong>
              <p className="hint">Begin met een leeg hoofdstuk en bouw sectie per sectie, met of zonder AI-hulp onderweg.</p>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => setNewOpen(true)}>Leeg beginnen</button>
            </div>
            <div className="card card-pad">
              <strong><RichtingIcon size={18} /> Voor een studierichting</strong>
              <p className="hint">Kies je richting en je jaar. De cursus krijgt meteen de officiële minimumdoelen, ook zonder AI.</p>
              <Link to="/cursussen/richtingen" className="btn btn-sm btn-ghost">Richting kiezen</Link>
            </div>
          </div>
          <p className="hint" style={{ marginTop: 14 }}>
            Eerst eens zien hoe een ingelezen cursus eruitziet? Laad de <strong>voorbeeldcursus natuurwetenschappen</strong>:
            14 hoofdstukken uit de pdf's van een leerkracht, met afbeeldingen, doelcodes en oefeningen.
          </p>
          {exampleButton('btn btn-sm btn-ghost')}
        </EmptyState>
      ) : (
        <ul className="mat-grid">
          {courses.map((course) => {
            const sections = course.chapters.reduce((a, c) => a + c.sections.length, 0);
            const readers = readersByCourse.get(course.id) ?? 0;
            const cov = coverageByCourse.get(course.id);
            const dg = sanitizeDoelgroep(course.doelgroep);
            const richting = dg ? doelgroepTekst(dg) : '';
            // Een cursus uit de richtingenhulp heet vaak al zo: dan hoort de regel niet nog eens onder de titel.
            // Een cursus voor meer klassen: "… en 2 andere klassen" erbij, zodat de kaart niet doet alsof er maar één klas is.
            const ook = dg?.ook?.length ?? 0;
            const ookTekst = ook > 0 ? ` en ${ook} andere ${ook === 1 ? 'klas' : 'klassen'}` : '';
            const toonRichting = richting !== '' && (richting !== course.title.trim() || ook > 0);
            const bouw = standen.get(course.id);
            const bouwTelling = bouw ? bouwSamenvatting(bouw) : null;
            return (
              <li key={course.id}>
                <article className="card mat-card" id={`cursus-${course.id}`}>
                  <div className="mat-card-head">
                    <span className="mat-card-icon" aria-hidden="true"><CourseIcon size={20} /></span>
                    <div className="mat-card-titles">
                      <h2 className="mat-card-title">{course.title}</h2>
                      {course.subtitle && course.subtitle !== richting && <p className="mat-card-sub">{course.subtitle}</p>}
                      {toonRichting && (
                        <p className="rc-doelgroep">
                          <RichtingIcon size={14} />
                          <span><span className="sr-only">Studierichting: </span>{richting}{ookTekst}</span>
                        </p>
                      )}
                    </div>
                  </div>
                  <ul className="mat-facts">
                    <li>
                      <CourseIcon size={16} />
                      <span>{n(course.chapters.length, 'hoofdstuk', 'hoofdstukken')} · {n(sections, 'sectie', 'secties')}</span>
                    </li>
                    <li>
                      <Hash size={16} />
                      <span>Code <span className="mat-code">{course.code}</span> · bijgewerkt {formatDateShort(course.updatedAt)}</span>
                    </li>
                    {cov && (
                      <li>
                        <GoalIcon size={16} />
                        <span>
                          {cov.title}
                          <span className="mat-cover">
                            <span className="badge badge-brand" title={uitwerkZin(cov.telling)}>
                              {uitwerkKaartje(cov.telling)}
                            </span>
                          </span>
                        </span>
                      </li>
                    )}
                    <li>
                      <StudentIcon size={16} />
                      <span>{n(readers, 'lezer', 'lezers')}</span>
                    </li>
                  </ul>
                  {bouwTelling && (
                    <div className="cb-kaart-bouw">
                      <p>AI-bouw niet af: {bouwTelling.klaar} van {bouwTelling.totaal} {bouwTelling.totaal === 1 ? 'hoofdstuk' : 'hoofdstukken'} klaar</p>
                      <div className="cb-kaart-knoppen">
                        <button type="button" className="btn btn-sm btn-primary" onClick={() => {
                          const st = leesBouwStand(course.id);
                          if (st) openBouwer({ focus: 'source', hervat: st });
                          else reload();
                        }}>
                          Verder bouwen<span className="sr-only">: {course.title}</span>
                        </button>
                        <button type="button" className="btn btn-sm btn-ghost" onClick={() => setStopBouwTarget(course)}>
                          Niet meer verder bouwen<span className="sr-only">: {course.title}</span>
                        </button>
                      </div>
                    </div>
                  )}
                  <div className="mat-card-actions">
                    <Link to={`/cursus/bewerk/${course.id}`} className="btn btn-sm btn-primary">
                      <EditIcon size={16} /> Bewerken
                      <span className="sr-only">: {course.title}</span>
                    </Link>
                    <MenuButton
                      items={courseMenu(course)}
                      Icon={MoreIcon}
                      ariaLabel={`Acties voor ${course.title}`}
                      className="btn btn-quiet btn-icon"
                    />
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      )}

      {newOpen && (
        <NewCourseModal
          onClose={() => setNewOpen(false)}
          onCreate={(title) => {
            const c = createCourse(title, getPrefs().teacherName);
            saveCourse(c);
            navigate(`/cursus/bewerk/${c.id}`);
          }}
        />
      )}
      {aiStart && (
        <Suspense fallback={null}>
          <CursusBouwer
            focus={aiStart.focus}
            initialSource={aiStart.source}
            initialTitle={aiStart.title}
            initialSubject={aiStart.doelgroep?.vak}
            initialAudience={aiStart.doelgroep ? doelgroepTekst(aiStart.doelgroep, { zonderVak: true }) : undefined}
            initialCurriculumId={aiStart.curriculumId}
            initialGoalCodes={aiStart.goalCodes}
            originNote={aiStart.originNote}
            // De AI zet nooit een studierichting: die komt uit de overdracht van "Voor een studierichting".
            doelgroep={aiStart.doelgroep}
            hervat={aiStart.hervat}
            onClose={() => { const id = aiStart.hervat?.cursusId; setAiStart(null); reload(); focusNaBouw(id); }}
            onOpen={(id) => { setAiStart(null); navigate(`/cursus/bewerk/${id}`); }}
          />
        </Suspense>
      )}
      {stopBouwTarget && (
        <ConfirmModal
          title="Niet meer verder bouwen?"
          message={`"${stopBouwTarget.title}" blijft staan zoals ze nu is. De hoofdstukken zonder inhoud blijven leeg: je kan ze zelf vullen in de editor. Wat de AI-cursusbouwer van je bron bewaarde, wordt van dit toestel gewist.`}
          confirmLabel="Niet meer verder bouwen"
          onConfirm={() => { wisBouwStand(stopBouwTarget.id); reload(); toast('De AI-bouw is gestopt. De cursus blijft staan.', 'ok'); focusNaBouw(stopBouwTarget.id); }}
          onClose={() => setStopBouwTarget(null)}
        />
      )}
      {importConflict && (
        <ImportConflictModal
          conflicten={importConflict.conflicten}
          onKies={(choice) => {
            const { bundle, conflicten } = importConflict;
            setImportConflict(null);
            void finishImport(bundle, { choice, conflicten });
          }}
          onClose={() => setImportConflict(null)}
        />
      )}
      {reloadExampleAsk && (
        <ConfirmModal
          title="Voorbeeldcursus opnieuw laden?"
          message="De voorbeeldcursus wordt vervangen door de originele versie. Wat je in de cursus zelf aanpaste, gaat verloren. De oefeningen en de leesvoortgang van je leerlingen blijven staan."
          confirmLabel="Opnieuw laden"
          onConfirm={() => { void loadExample(); }}
          onClose={() => setReloadExampleAsk(false)}
        />
      )}
      {shareTarget && <CourseShareModal course={shareTarget} onClose={() => setShareTarget(null)} />}
      {deleteTarget && (
        <ConfirmModal
          title="Cursus verwijderen?"
          message={`"${deleteTarget.title}" en de bijhorende leesvoortgang van leerlingen worden definitief verwijderd. De oefeningen uit de cursus blijven bestaan bij Oefeningen.`}
          onConfirm={() => { deleteCourse(deleteTarget.id); wisBouwStand(deleteTarget.id); toast('Cursus verwijderd', 'ok'); }}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </div>
  );
}

type ImportBundle = { course: Course; widgets: Widget[]; pdfs: CoursePdf[] };

/**
 * Het bestand bevat een andere versie van een cursus of widget die hier al als
 * eigen werk staat. Drie keuzes, nooit stil overschrijven (V3). Sluiten
 * (Escape of Annuleren) importeert niets.
 */
function ImportConflictModal({
  conflicten, onKies, onClose,
}: {
  conflicten: SharedConflict[];
  onKies: (choice: SharedChoice) => void;
  onClose: () => void;
}) {
  const keuzes: { choice: SharedChoice; label: string; uitleg: string; primary?: boolean }[] = [
    {
      choice: 'bijwerken',
      label: 'Vervangen door de versie uit het bestand',
      uitleg: 'Je huidige versie gaat verloren (exporteer ze eerst als je twijfelt).',
      primary: true,
    },
    { choice: 'houden', label: 'Mijn versie houden', uitleg: 'Wat hier staat, blijft; de rest van het bestand komt erbij.' },
    { choice: 'kopie', label: 'Als kopie bewaren', uitleg: 'De versie uit het bestand komt ernaast, met “(kopie)” in de titel.' },
  ];
  return (
    <Modal
      title="Er staat al een versie op dit toestel"
      onClose={onClose}
      footer={<button type="button" className="btn btn-ghost" onClick={onClose}>Annuleren</button>}
    >
      <p>Het bestand bevat een andere versie van:</p>
      <ul>
        {conflicten.map((c) => (
          <li key={conflictKey(c)}>
            {c.kind === 'course' ? 'Cursus' : 'Oefening'} <strong>“{c.title}”</strong>
            {c.localTitle !== c.title && <> (hier: “{c.localTitle}”)</>}
            {c.older && <> — de versie in het bestand is <strong>ouder</strong> dan die op dit toestel</>}
          </li>
        ))}
      </ul>
      <div style={{ display: 'grid', gap: 12 }}>
        {keuzes.map((k) => (
          <div key={k.choice}>
            <button
              type="button"
              className={`btn ${k.primary ? 'btn-primary' : 'btn-ghost'}`}
              style={{ width: '100%' }}
              aria-describedby={`import-keuze-${k.choice}`}
              onClick={() => onKies(k.choice)}
            >
              {k.label}
            </button>
            <p id={`import-keuze-${k.choice}`} className="hint" style={{ margin: '4px 0 0' }}>{k.uitleg}</p>
          </div>
        ))}
      </div>
      <p className="hint">Leesvoortgang van leerlingen blijft altijd staan.</p>
    </Modal>
  );
}

function NewCourseModal({ onClose, onCreate }: { onClose: () => void; onCreate: (title: string) => void }) {
  const [title, setTitle] = useState('');
  const submit = () => { if (title.trim()) onCreate(title.trim()); };
  return (
    <Modal
      title="Lege cursus"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost" onClick={onClose}>Annuleren</button>
          <button className="btn btn-primary" disabled={!title.trim()} onClick={submit}>Aanmaken</button>
        </>
      }
    >
      <Field label="Titel van de cursus">
        <input
          className="input" value={title} autoFocus
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') submit(); }}
          placeholder="bv. De waterkringloop"
        />
      </Field>
    </Modal>
  );
}
