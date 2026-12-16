'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUp, CalendarDays, ChevronDown, ScanSearch, Search, X } from 'lucide-react';
import { simulateAmigo, type AmigoPeriod } from '@/lib/amigoSimulation';
import { AmigoGainFilters, defaultGains, gainList, formatMoney } from './AmigoGainFilters';

export type AmigoResult = {
  id: string;
  rank: number;
  rankLabel: string;
  isoDate: string;
  dateLabel: string;
  time?: string;
  timestamp: number;
  blueBalls: number[];
  yellowBalls: number[];
  sumBlue: number;
};

export function AmigoNumbers({ draw, selected }: { draw: AmigoResult; selected?:number[] }) {
  return (
    <div className="amigo-balls">
      {([['blue', 'Bleus', draw.blueBalls], ['yellow', 'Jaunes', draw.yellowBalls]] as const).map(([color, label, numbers]) => (
        <div key={color} className={'amigo-line amigo-' + color} role="group" aria-label={label + ' ' + numbers.join(', ')}>
          <span className="amigo-color" aria-hidden="true">{label}</span>
          {numbers.map(n => <span className={'amigo-dot'+(selected?.includes(n)?' matched':'')} aria-hidden="true" key={n}>{String(n).padStart(2, '0')}</span>)}
        </div>
      ))}
    </div>
  );
}

export function AmigoHistory({ draws, onTest, loading, onRetry, chosen, setChosen, period }: {
  draws: AmigoResult[];
  onTest: (draw: AmigoResult) => void;
  loading: boolean;
  onRetry: () => void;
  chosen: number[];
  setChosen: (nums:number[])=>void;
  period: AmigoPeriod;
}) {
  const [shown, setShown] = useState(20);
  const [rank, setRank] = useState('');
  const [filter,setFilter]=useState(defaultGains);
  const [expanded,setExpanded]=useState(false);
  const ready=chosen.length===7;
  const toggle=(n:number)=>{
    if(chosen.includes(n))setChosen(chosen.filter(x=>x!==n));
    else if(chosen.length<7)setChosen([...chosen,n].sort((a,b)=>a-b));
    setShown(20);
  };
  const [day, setDay] = useState('');
  const [date, setDate] = useState('');
  const [archive, setArchive] = useState<AmigoResult[]>([]);
  const [archiveBusy,setArchiveBusy] = useState(false);
  const [message,setMessage] = useState('');
  const request = useRef<AbortController|null>(null);
  const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',year:'numeric'}).format(new Date());
  useEffect(()=>()=>request.current?.abort(),[]);
  const rows=date?archive:draws;
  const subset=useMemo(()=>rows.filter(d=>!rank||d.rank===Number(rank)),[rows,rank]);
  const sim=useMemo(()=>ready?simulateAmigo(chosen,subset):null,[ready,chosen,subset]);
  const matches=useMemo(()=>sim?gainList(sim.rows,filter).map(row=>({draw:row.draw,report:row})):
    subset.map(draw=>({draw,report:null})),[sim,subset,filter]);
  const recent = () => {
    request.current?.abort(); setArchiveBusy(false); setDay(''); setDate(''); setArchive([]); setShown(20); setMessage('');
  };
  useEffect(()=>{recent()},[period]);
  const lookup = async (target:string) => {
    if(!target){recent();return}
    request.current?.abort();
    const controller=new AbortController();
    request.current=controller;
    setArchiveBusy(true);setMessage('');setArchive([]);setDate(target);setShown(20);
    try {
      const res=await fetch('/api/amigo?date='+encodeURIComponent(target),{signal:controller.signal});
      const json=await res.json();
      if(!res.ok||!json?.success||json.date!==target||!Array.isArray(json.draws)){
        throw Error(res.status===404?'Aucun tirage disponible à cette date.':'Archives temporairement indisponibles.');
      }
      if(!controller.signal.aborted)setArchive(json.draws);
    }catch(error){
      if(!controller.signal.aborted)setMessage(error instanceof Error&&error.message.startsWith('Aucun')?error.message:'Impossible de charger cette journée. Réessayez.');
    }finally{if(!controller.signal.aborted)setArchiveBusy(false)}
  };
  const waiting=date?archiveBusy:loading&&!rows.length;

  return (
    <section className="amigo-history" id="archives-officielles" aria-labelledby="amigo-history-title">
      <div className="amigo-toolbar">
        <div>
          <h2 className="draw-heading" id="amigo-history-title">Historique Amigo</h2>
          <p aria-live="polite" className="text-sm text-slate-400 mt-1">
            {waiting ? 'Chargement des résultats…' : message ? message :
              matches.length + (matches.length === 1 ? ' tirage' : ' tirages') + (ready&&filter.order!=='recent'?(filter.order==='desc'?' · Gains décroissants':' · Gains croissants'):' · Du plus récent au plus ancien')}
          </p>
        </div>
        <form className="amigo-filter" onSubmit={event=>{event.preventDefault();lookup(day)}}>
          <label className="relative min-w-0">
            <Search size={16} aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="search" inputMode="numeric" aria-label="Rechercher un numéro de tirage" placeholder="N° tirage"
              value={rank} onChange={e => { setRank(e.target.value.replace(/\D/g, '').slice(0, 3)); setShown(20); }} />
          </label>
          <input aria-label="Date du tirage" type="date" min="2011-12-12" max={today} value={day}
            onChange={event=>{setDay(event.target.value);if(!event.target.value)recent()}}/>
          <button type="submit" className="draw-button" disabled={!day||archiveBusy} aria-label="Afficher les tirages de la date choisie"><CalendarDays size={16}/>Voir</button>
        </form>
      </div>
      {date?<div className="archive-summary">
        <div><p className="text-sm font-bold text-white">{date.split('-').reverse().join('/')}</p>
          <p>Le bouton « Simuler » compare les sept bleus de ce tirage aux résultats récents.</p></div>
        <button type="button" className="draw-button" onClick={recent}><X size={15}/>Tirages récents</button>
      </div>:<p className="archive-help">Choisissez une date depuis décembre 2011 pour afficher la journée complète.</p>}
      <div className="history-grid">
        <div className="history-grid-head">
          <div>
            <h3>Gains de ma grille</h3>
            <p>{chosen.length?chosen.map(n=>String(n).padStart(2,'0')).join(' · ')+'  ('+chosen.length+'/7)':'7 numéros de 1 à 28 · 2 € par tirage'}</p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {chosen.length>0&&<button type="button" className="history-reset" onClick={()=>{setChosen([]);setFilter(defaultGains);setShown(20)}}>Effacer</button>}
            <button type="button" className="draw-button" aria-expanded={expanded} aria-controls="mes-numeros" onClick={()=>setExpanded(v=>!v)}>
              {expanded?'Fermer':chosen.length?'Modifier':'Choisir mes numéros'}<ChevronDown size={16} aria-hidden="true"/>
            </button>
          </div>
        </div>
        <div hidden={!expanded} id="mes-numeros">
          <div className="amigo-keyboard history-picks" role="group" aria-label="Choisir sept numéros de 1 à 28">
            {Array.from({length:28},(_,i)=>i+1).map(n=><button type="button" key={n} aria-pressed={chosen.includes(n)}
              aria-label={'Numéro '+n} disabled={ready&&!chosen.includes(n)} onClick={()=>toggle(n)}>{String(n).padStart(2,'0')}</button>)}
          </div>
          <p role="status">{ready?'Retirez un numéro pour le remplacer.':'Il reste '+(7-chosen.length)+' numéro'+(chosen.length===6?'':'s')+' à choisir.'}</p>
        </div>
        {sim&&<>
          <AmigoGainFilters filter={filter} onChange={value=>{setFilter(value);setShown(20)}} count={matches.length} total={subset.length}/>
          <p className="history-total">Sur {sim.count} tirage{sim.count===1?'':'s'} avant filtre de gain · Mises <b>{formatMoney(sim.paid)}</b> · Gains <b>{formatMoney(sim.won)}</b> · Net <b>{formatMoney(sim.net)}</b></p>
          <p>Simulation à 2 € selon le barème actuel, hors plafonds et opérations spéciales.</p>
        </>}
      </div>
      <ol className="amigo-list">
        {matches.slice(0, shown).map(({draw,report}) => (
          <li key={draw.id} className="amigo-entry" data-draw={draw.rankLabel} data-gain={report?.prize}>
            <div className="amigo-meta">
              <strong>N° {draw.rankLabel}</strong>
              <time dateTime={draw.isoDate}>{draw.isoDate.split('-').reverse().join('/')}{draw.time ? ' · ' + draw.time : ''}</time>
            </div>
            <AmigoNumbers draw={draw} selected={ready?chosen:undefined}/>
            <div className="amigo-action">
              {report?<div className="history-prize">
                <strong>Gain {formatMoney(report.prize)}</strong>
                <span>Net {formatMoney(report.net)}</span>
                <small>{report.blue.length} bleu{report.blue.length===1?'':'s'} · {report.yellow.length} jaune{report.yellow.length===1?'':'s'}</small>
              </div>:<span>Somme des bleus <b>{draw.sumBlue}</b></span>}
              <button type="button" className="draw-button" aria-label={'Simuler les sept bleus du tirage ' + draw.rankLabel + ' du ' + draw.dateLabel} onClick={() => onTest(draw)}>
                <ScanSearch size={18} aria-hidden="true"/>Simuler
              </button>
            </div>
          </li>
        ))}
      </ol>
      {!matches.length && !waiting && (
        <div className="py-6 text-center">
          <p className="text-sm text-slate-300">{subset.length?'Aucun tirage avec ces gains.':rows.length ? 'Aucun tirage pour ce numéro.' : message ? 'Choisissez une autre date ou réessayez.' : 'Aucun résultat disponible pour cette période.'}</p>
          <button type="button" className="draw-button mx-auto mt-3" onClick={subset.length?()=>setFilter(defaultGains):rows.length ? ()=>{setRank('');setShown(20)} : date ? ()=>lookup(date) : onRetry}>
            {subset.length?'Tous les gains':rows.length ? 'Effacer le numéro' : 'Actualiser'}
          </button>
        </div>
      )}
      {matches.length > 20 && (
        <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
          {shown < matches.length && <button className="draw-button" type="button" onClick={() => setShown(n => n + 20)}>
            <ChevronDown size={16} /> Voir {Math.min(20, matches.length - shown)} de plus
          </button>}
          {shown > 20 && <a className="draw-button" href="#archives-officielles" onClick={() => setShown(20)}><ArrowUp size={16} /> Réduire</a>}
        </div>
      )}
    </section>
  );
}
