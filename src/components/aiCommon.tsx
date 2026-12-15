import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { hasAIKey } from '../lib/ai';
import { maakStroomVerzamelaar, type StroomStand, type StroomVerzamelaar } from '../lib/aiStroom';
import { AIIcon, InfoIcon, SettingsIcon, WarningIcon } from './icons';

/**
 * Poortje voor AI-functies: toont de kinderen alleen als er een API-sleutel
 * is; anders een vriendelijke uitleg met link naar de instellingen. `uitleg` vervangt de standaardtekst (over widgets
 * en cursussen) door een zin die bij de plek past, bv. bij de leerplannen. `wegZonderAi` zegt, onder die uitleg, hoe
 * de leerkracht hetzelfde zonder AI doet. Zonder die prop verandert er niets.
 */
export function AIGate({ children, uitleg, wegZonderAi }: { children: React.ReactNode; uitleg?: React.ReactNode; wegZonderAi?: React.ReactNode }) {
  if (hasAIKey()) return <>{children}</>;
  return (
    <div className="card" style={{ padding: 18, textAlign: 'center', display: 'grid', gap: 8, justifyItems: 'center' }}>
      <div aria-hidden><AIIcon size={32} /></div>
      <strong>AI-assistent nog niet ingesteld</strong>
      <p className="hint" style={{ maxWidth: 420, margin: 0 }}>
        {uitleg ?? (
          <>
            Voeg één keer een API-sleutel toe (Google Gemini, Anthropic of OpenAI) — of open de
            instel-link die je van je beheerder kreeg — en maak daarna in enkele seconden oefeningen
            en cursussen uit je eigen bronmateriaal. De sleutel blijft op dit toestel.
          </>
        )}
      </p>
      {wegZonderAi && (
        <p className="callout ai-gate-zonder" style={{ maxWidth: 420, margin: 0, textAlign: 'left', alignItems: 'flex-start' }}>
          <span aria-hidden style={{ flexShrink: 0, display: 'flex', paddingTop: 2 }}><InfoIcon size={16} /></span>
          <span>{wegZonderAi}</span>
        </p>
      )}
      <Link to="/ai-instellingen" className="btn btn-primary"><SettingsIcon size={18} aria-hidden /> AI instellen</Link>
    </div>
  );
}

/**
 * De meestromende tekst van de AI, begrensd (docs/NIEUWE-CURSUS.md § 4.5): de tekst verzamelt buiten de state, het scherm
 * krijgt hoogstens vijf keer per seconde het laatste stuk (±3.000 tekens) en het totaal aantal tekens. `opDelta` en `wis`
 * blijven dezelfde functies; de timer wordt opgeruimd bij unmount.
 */
export function useAIStroom(): { tekst: string; tekens: number; opDelta: (stukje: string) => void; wis: () => void } {
  const [stand, setStand] = useState<StroomStand>({ tekst: '', tekens: 0 });
  const verzamelaar = useRef<StroomVerzamelaar | null>(null);
  if (verzamelaar.current === null) verzamelaar.current = maakStroomVerzamelaar(setStand);
  useEffect(() => {
    // Na een unmount en een nieuwe mount (StrictMode) een verse verzamelaar: de oude is gestopt.
    if (verzamelaar.current === null) verzamelaar.current = maakStroomVerzamelaar(setStand);
    return () => {
      verzamelaar.current?.stop();
      verzamelaar.current = null;
    };
  }, []);
  const opDelta = useCallback((stukje: string) => verzamelaar.current?.voegToe(stukje), []);
  const wis = useCallback(() => verzamelaar.current?.wis(), []);
  return { tekst: stand.tekst, tekens: stand.tekens, opDelta, wis };
}

/**
 * Toont live wat de AI aan het schrijven is (meestromende tekst) met een
 * annuleerknop. Puur presentatie: de aanroeper beheert de stream (met
 * `useAIStroom`). `tekens`: het totaal, als "N tekens geschreven".
 */
export function AIWorkingBox({
  streamText, label = 'De AI schrijft…', onCancel, tekens,
}: { streamText: string; label?: string; onCancel?: () => void; tekens?: number }) {
  const boxRef = useRef<HTMLPreElement>(null);
  useEffect(() => {
    const el = boxRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [streamText]);
  return (
    <div style={{ display: 'grid', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
        <span className="ai-pulse" aria-hidden><AIIcon size={18} /></span>
        <strong aria-live="polite">{label}</strong>
        <span style={{ flex: 1 }} />
        {onCancel && (
          <button className="btn btn-sm btn-ghost" onClick={onCancel}>Annuleren</button>
        )}
      </div>
      {tekens !== undefined && tekens > 0 && (
        <p className="hint" style={{ margin: 0 }}>{tekens.toLocaleString('nl-BE')} tekens geschreven</p>
      )}
      <pre
        ref={boxRef}
        style={{
          maxHeight: 180, overflow: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word',
          background: 'var(--bg-sunken)', border: '1px solid var(--line)', borderRadius: 10,
          padding: 12, margin: 0, fontSize: '0.78rem', opacity: 0.8,
        }}
        aria-hidden
      >
        {streamText || '…'}
      </pre>
    </div>
  );
}

/** Nette foutweergave voor AI-aanroepen. */
export function AIErrorBox({ error, onRetry }: { error: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      style={{
        border: '1px solid var(--err)', borderRadius: 10, padding: '10px 14px',
        display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap',
      }}
    >
      <WarningIcon aria-hidden />
      <span style={{ flex: 1, minWidth: 200 }}>{error}</span>
      {onRetry && <button className="btn btn-sm" onClick={onRetry}>Opnieuw proberen</button>}
    </div>
  );
}

/** Kleine herbruikbare "gemaakt met AI, kijk na"-melding boven previews. */
export function AIReviewNote() {
  return (
    <p className="hint" style={{ margin: 0 }}>
      <AIIcon size={16} className="icon-inline" aria-hidden /> Dit is een AI-voorzet. <strong>Kijk alles na voor je het gebruikt</strong> — jij blijft
      de leerkracht; de AI kan zich vergissen.
    </p>
  );
}
