'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { AmigoGainFilters, defaultGains, gainList } from './AmigoGainFilters';
import { ChevronDown, X } from 'lucide-react';
import { simulateAmigo, amigoPeriods, windowDraws, type AmigoPeriod } from '@/lib/amigoSimulation';
import { AmigoNumbers, type AmigoResult } from './AmigoHistory';

export type SimChoice = { numbers: number[]; origin?: AmigoResult };
const currency = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
const euro = (value: number, sign = false) => (sign && value > 0 ? '+' : '') + currency.format(value);
const tone = (n: number) => n > 0 ? 'text-emerald-300' : n < 0 ? 'text-rose-300' : 'text-slate-200';

export function AmigoSimulation({ draws, choice, initialPeriod, asOf, onDismiss }: {
  draws: AmigoResult[];
  choice: SimChoice;
  initialPeriod: AmigoPeriod;
  asOf: number;
  onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [include, setInclude] = useState(false);
  const [period, setPeriod] = useState<AmigoPeriod>(initialPeriod);
  const filtered = useMemo(() => windowDraws(draws,period,asOf),[draws,period,asOf]);
  const changePeriod = (p:AmigoPeriod) => { setPeriod(p); setLimit(25); setInclude(false); };
  const [filter,setFilter]=useState(defaultGains);
  const [limit, setLimit] = useState(25);
  const sim = useMemo(() => simulateAmigo(choice.numbers, filtered, choice.origin?.id, include), [choice, filtered, include]);
  const items = useMemo(()=>gainList(sim.rows,filter),[sim,filter]);
  const hasOrigin = sim.rows.some(row => row.origin);
  useEffect(() => {
    const dlg = ref.current;
    const overflow = document.body.style.overflow;
    dlg?.showModal();
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = overflow; dlg?.close(); };
  }, []);

  return (
    <dialog aria-labelledby="amigo-report" className="sim-dialog" ref={ref}
      onCancel={e => { e.preventDefault(); onDismiss(); }}
      onClick={e => { if (e.target === e.currentTarget) onDismiss(); }}>
      <div className="sim-content">
        <header className="sim-head">
          <div className="min-w-0">
            <h2 className="draw-heading" id="amigo-report">Résultats de la simulation</h2>
            <p className="text-sm text-slate-300 mt-1">2 € par tirage · {filtered.length} résultats</p>
          </div>
          <button type="button" className="draw-button shrink-0" aria-label="Fermer la simulation" onClick={onDismiss}><X size={19}/></button>
        </header>
        <div className="sim-inside">
          <div className="period-controls mb-4" role="group" aria-label="Période de simulation">
            {amigoPeriods.slice(0,3).map(([v,label])=><button type="button" key={v} onClick={()=>changePeriod(v)} aria-pressed={period===v}>{label}</button>)}
            <select aria-label="Autres périodes de simulation" value={amigoPeriods.slice(3).some(([v])=>v===period)?period:''}
              onChange={event=>{if(event.target.value)changePeriod(event.target.value as AmigoPeriod)}}>
              <option value="" disabled>Autre</option>
              {amigoPeriods.slice(3).map(([v,label])=><option key={v} value={v}>{label}</option>)}
            </select>
          </div>
          <div className="sim-selected" aria-label="Numéros simulés">
            {choice.numbers.map(n => <b key={n}>{String(n).padStart(2, '0')}</b>)}
          </div>
          {choice.origin && !hasOrigin && <p className="sim-note">Grille du n° {choice.origin.rankLabel} du {choice.origin.isoDate.split('-').reverse().join('/')} comparée aux tirages récents. Le tirage d’origine est hors période.</p>}
          {choice.origin && hasOrigin && (
            <div className="sim-note">
              Le n° {choice.origin.rankLabel} du {choice.origin.isoDate.split('-').reverse().join('/')} a servi à choisir ces numéros.
              Son gain théorique de 25 000 € est {include ? 'inclus' : 'exclu'} du bilan.
              <label className="flex items-center gap-2 min-h-11 cursor-pointer">
                <input type="checkbox" className="size-5 accent-cyan-300" checked={include}
                  onChange={e => setInclude(e.target.checked)} />
                Inclure aussi le tirage d’origine
              </label>
            </div>
          )}
          <dl className="sim-totals" aria-live="polite">
            <div><dt>Mises</dt><dd>{euro(sim.paid)}</dd></div>
            <div><dt>Gains bruts</dt><dd>{euro(sim.won)}</dd></div>
            <div><dt>Bilan net</dt><dd className={tone(sim.net)}>{euro(sim.net, true)}</dd></div>
          </dl>
          <p className="text-sm text-slate-300 leading-relaxed">
            {sim.count} tirage{sim.count > 1 ? 's' : ''} comptabilisé{sim.count > 1 ? 's' : ''} · {sim.wins} avec gain · Meilleur gain {euro(sim.best)}
          </p>
          <details className="mt-2 text-xs text-slate-400 leading-relaxed">
            <summary className="cursor-pointer py-2">Comment lire ce bilan ?</summary>
            Simulation rétrospective sur les résultats disponibles au moment de l’ouverture, y compris les horaires hors prise de jeu en France.
            Les résultats passés ne prédisent aucun gain. <a className="underline text-cyan-200" href="https://cdn-media.fdj.fr/static/contrib/files/pdf/2025-03-amigo.pdf#page=10" target="_blank" rel="noopener noreferrer">Barème FDJ</a> hors plafonds et opérations spéciales.
          </details>
          <AmigoGainFilters filter={filter} onChange={next=>{setFilter(next);setLimit(25)}} count={items.length} total={sim.rows.length}/>
          {filter.mode!=='all'&&<p className="mb-3 text-xs text-slate-400">Le bilan ci-dessus couvre toute la période. Le filtre s’applique à la liste.</p>}
          <ol className="grid gap-3">
            {items.slice(0, limit).map(row => (
              <li key={row.draw.id} className="sim-row" data-result={row.draw.id}>
                <div className="flex flex-wrap justify-between items-center gap-2">
                  <strong className="text-sm">N° {row.draw.rankLabel}</strong>
                  <span className="text-xs text-slate-300">{row.draw.isoDate.split('-').reverse().join('/')}{row.draw.time ? ' · ' + row.draw.time : ''}</span>
                </div>
                {row.origin && <p className="text-amber-200 font-semibold text-xs mt-1">Tirage d’origine · {row.counted ? 'inclus' : 'hors bilan'}</p>}
                <div className="sim-picks my-3" aria-label={'Bons numéros bleus ' + (row.blue.join(', ') || 'aucun') + '. Jaunes ' + (row.yellow.join(', ') || 'aucun')}>
                  {choice.numbers.map(n => <span aria-hidden="true" key={n} className={row.blue.includes(n) ? 'hit-blue' : row.yellow.includes(n) ? 'hit-yellow' : ''}>{String(n).padStart(2,'0')}</span>)}
                </div>
                <div className="flex flex-wrap gap-2 items-center justify-between text-xs text-slate-300">
                  <span>{row.blue.length} bleu{row.blue.length > 1 ? 's' : ''} · {row.yellow.length} jaune{row.yellow.length > 1 ? 's' : ''}</span>
                  <span>Gain <strong className={row.prize > 0 ? 'text-emerald-300 text-base' : 'text-white text-sm'}>{euro(row.prize)}</strong></span>
                  <span>Net <strong className={tone(row.net)}>{euro(row.net, true)}</strong></span>
                </div>
                <details className="mt-1">
                  <summary className="text-xs font-semibold text-cyan-200 cursor-pointer py-3">Voir les 12 numéros tirés</summary>
                  <AmigoNumbers draw={row.draw} />
                </details>
              </li>
            ))}
          </ol>
          {!items.length && <p className="text-sm text-slate-300 text-center py-4">{sim.rows.length ? 'Aucun tirage ne correspond à ces montants.' : 'Aucun tirage disponible.'}</p>}
          {limit < items.length && (
            <div className="flex items-center justify-center flex-wrap gap-2 mt-4">
              <button type="button" className="draw-button" onClick={() => setLimit(n => n + 25)}><ChevronDown size={16}/> Voir la suite</button>
              <button type="button" className="draw-button" onClick={() => setLimit(items.length)}>Tout afficher ({items.length})</button>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}
