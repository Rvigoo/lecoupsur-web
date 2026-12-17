'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Copy, Crown, Dices, Play, ScanSearch, Sparkles, X } from 'lucide-react';
import Link from 'next/link';
import { simulateAmigo, validNumbers, amigoPeriods, type AmigoPeriod } from '@/lib/amigoSimulation';
import { describeGrid } from '@/lib/amigoProfiles';
import { authHeaders } from './AmigoTools';
import type { AmigoResult } from './AmigoHistory';
import type { SimChoice } from './AmigoSimulation';
import { formatMoney } from './AmigoGainFilters';

type Props={vip:boolean;onPeriod?:(p:AmigoPeriod)=>void;period:AmigoPeriod;rows:AmigoResult[];chosen:number[];onUse:(n:number[])=>void;onTest:(pick:SimChoice)=>void};
type Grid={numbers:number[];drawsAnalyzed:number};
const options=[['auto','Automatique'],['exact','Somme exacte'],['range','Min et max']] as const;
const sum=(values:number[])=>values.reduce((s,n)=>s+n,0);
const pad=(n:number)=>String(n).padStart(2,'0');
const bands=[28,60,75,90,105,120,135,150,176];
const errorText='Le calcul est momentanément indisponible. Réessayez.';
const currency=(value:number)=>(value>0?'+':'')+formatMoney(value);

const methods=[
  ['BALANCED','Parité équilibrée','3 ou 4 pairs','parity'],
  ['PROFILE','Profil IA','Groupes similaires','profile'],
  ['HOT','Bleus fréquents','Présence observée','frequency'],
  ['DUE','Grands écarts','Absences en bleu','delay']
] as const;
function MethodIcon({name}:{name:string}){
  return <svg className="gen-icon" viewBox="0 0 42 32" width={42} height={32} aria-hidden="true">
    {name==='parity'?<>
      <path d="M5 16H37M21 7V27M13 28H29" fill="none" stroke="#90d5db" strokeWidth="1.8" strokeLinecap="round"/>
      <circle cx="10" cy="12" r="7" fill="#6ec7ff"/><circle cx="32" cy="12" r="7" fill="#ffce6c"/>
      <path d="M7 10Q10 7 12 9M29 10Q31 7 34 9" stroke="#fff9" strokeWidth="2" fill="none"/>
    </>:name==='frequency'?<>
      {[10,16,12,25,20].map((n,i)=><rect key={n} x={i*8+2} y={29-n} width="6" height={n} rx="2" fill={i===3?'#ffc579':'#79c8ff'}/>)}
    </>:name==='profile'?<>
      <path stroke="#74a999" strokeWidth="2" d="M6 22L20 6L34 21H6L21 28L34 21M20 6L21 28"/>
      {[[6,22],[20,6],[34,21],[21,28]].map(([x,y])=><circle key={x} cx={x} cy={y} r={y===6?5:3.5} fill={y===6?'#ffcd68':'#68f3d9'}/>)}
    </>:<>
      <path d="M6 17H36" stroke="#b09af8" strokeDasharray="3 3" strokeWidth="2"/>
      <circle cx="7" cy="17" r="5" fill="#bdadf9"/><circle cx="35" cy="17" r="5" fill="#ffcc72"/>
      <path d="M7 7V4H35V7" stroke="#b7cde4" strokeWidth="1.5" fill="none"/>
    </>}
  </svg>;
}
function SelectedNumbers({favorites,exclusions,set}:{
  favorites:number[];exclusions:number[];set:(a:number[],b:number[])=>void;
}){
 const [kind,pick]=useState<'include'|'exclude'>('include');
 const inc=kind==='include',active=inc?favorites:exclusions;
 function change(n:number){
   const list=active.includes(n)?active.filter(v=>v!==n):[...active,n].sort((a,b)=>a-b);
   if(inc)set(list,exclusions.filter(v=>v!==n));
   else set(favorites.filter(v=>v!==n),list);
 }
 return <>
   <div role="group" aria-label="Sélection VIP" className="vip-selection">
     <button type="button" aria-pressed={inc} onClick={()=>pick('include')}>Favoris {favorites.length}/7</button>
     <button type="button" aria-pressed={!inc} onClick={()=>pick('exclude')}>Exclus {exclusions.length}/21</button>
     <button type="button" onClick={()=>set([],[])}>Effacer</button>
   </div>
   <div className="amigo-keyboard vip-keyboard" role="group" aria-label={inc?'Imposer mes numéros':'Exclure mes numéros'}>
     {Array.from({length:28},(_,i)=>i+1).map(n=><button type="button" key={n} onClick={()=>change(n)}
       aria-pressed={active.includes(n)} aria-label={'Numéro '+n+(favorites.includes(n)?', favori':exclusions.includes(n)?', exclu':'')}
       data-role={favorites.includes(n)?'in':exclusions.includes(n)?'out':'regular'}
       disabled={!active.includes(n)&&active.length>=(inc?7:21)}>{pad(n)}</button>)}
   </div>
 </>;
}

async function call(path:string,body?:object){
  const res=await fetch(path,{method:body?'POST':'GET',cache:'no-store',headers:{...await authHeaders(),...(body?{'Content-Type':'application/json'}:{})},
    ...(body?{body:JSON.stringify(body)}:{}),signal:AbortSignal.timeout(18000)});
  return res.json();
}

function Result({grid,rows,onUse,onTest,index}:{grid:Grid;index:number}&Pick<Props,'rows'|'onUse'|'onTest'>){
  const [copied,setCopied]=useState('');
  const [total,even,low,,pairs]=describeGrid(grid.numbers);
  const sim=useMemo(()=>simulateAmigo(grid.numbers,rows),[rows,grid]);
  const same=rows.filter(d=>sum(d.blueBalls)===total).length;
  const copy=async()=>{
    try{await navigator.clipboard.writeText(grid.numbers.map(pad).join(' '));setCopied('Copié')}
    catch{setCopied('Copie indisponible')}
    setTimeout(()=>setCopied(''),2300);
  };
  return <article className="gen-result">
    <div className="gen-result-title"><h4>Grille {index+1}</h4><strong>Somme {total}</strong></div>
    <div className="gen-balls">{grid.numbers.map(n=><span key={n}>{pad(n)}</span>)}</div>
    <p>{even} pairs · {7-even} impairs · {low} de 1 à 14 · {pairs} paire{pairs===1?'':'s'} consécutive{pairs===1?'':'s'}</p>
    <p>Somme {total} observée {same} fois sur les {rows.length} tirages affichés.</p>
    {!!sim.count&&<div className="gen-outcome">
      <span>Mises<b>{formatMoney(sim.paid)}</b></span>
      <span>Gains bruts<b>{formatMoney(sim.won)}</b></span>
      <span>Bilan net<b data-loss={sim.net<0}>{currency(sim.net)}</b></span>
    </div>}
    <div className="lab-actions">
      <button type="button" className="draw-button primary" onClick={()=>onTest({numbers:grid.numbers})}><ScanSearch size={16}/>Simuler à 2 €</button>
      <button type="button" className="draw-button" onClick={()=>onUse(grid.numbers)}>Analyser <ArrowRight size={15}/></button>
      <button type="button" className="draw-button" onClick={copy}>{copied?<Check size={15}/>:<Copy size={15}/>}{copied||'Copier'}</button>
    </div>
    <small>Grille créée à partir de {grid.drawsAnalyzed} tirages. Le bilan simule 2 € par tirage sur la période affichée.</small>
  </article>;
}

export default function AmigoGenerator({vip,period,onPeriod,rows,chosen,onUse,onTest}:Props){
  const [mode,setMode]=useState<typeof options[number][0]>('auto');
  const [target,setTarget]=useState('100');
  const [from,setFrom]=useState('90');
  const [to,setTo]=useState('115');
  const [must,setMust]=useState<number[]>([]);
  const [omit,setOmit]=useState<number[]>([]);
  const [quantity,setQuantity]=useState(3);
  const [strategy,setStrategy]=useState(vip?'BALANCED':'PROFILE');
  const [remaining,setRemaining]=useState<number|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [seconds,setSeconds]=useState<number|null>(null);
  const [results,setResults]=useState<Grid[]>([]);
  const ad=useRef<HTMLDialogElement>(null);
  const output=useRef<HTMLDivElement>(null);
  const running=useRef(false);
  const summary=useMemo(()=>{
    const sums=rows.map(d=>sum(d.blueBalls)).sort((a,b)=>a-b);
    const counts=bands.slice(0,-1).map((lo,i)=>sums.filter(n=>n>=lo&&n<bands[i+1]).length);
    return {lo:sums[0],hi:sums.at(-1),avg:sums.length?sum(sums)/sums.length:0,counts,peak:Math.max(...counts,1)};
  },[rows]);
  const available=Array.from({length:28},(_,i)=>i+1).filter(n=>!must?.includes(n)&&!omit?.includes(n));
  const needed=7-(must?.length??0);
  const low=sum(must??[])+sum(available.slice(0,needed));
  const high=sum(must??[])+sum(available.slice(available.length-needed));
  const minSum=mode==='auto'?28:Number(mode==='exact'?target:from);
  const maxSum=mode==='auto'?175:Number(mode==='exact'?target:to);
  const impossibleParity=strategy==='BALANCED'&&[0,1].some(v=>must.filter(n=>n%2===v).length>4||available.filter(n=>n%2===v).length+must.filter(n=>n%2===v).length<3);
  const problem=impossibleParity?'La parité équilibrée impose 3 ou 4 numéros pairs. Ajustez les favoris ou la méthode.':
    !Number.isInteger(minSum)||!Number.isInteger(maxSum)||minSum<28||maxSum>175||minSum>maxSum?'Choisissez une somme de 28 à 175 avec un minimum inférieur ou égal au maximum.':
    maxSum<low||minSum>high?'Avec ces numéros, la somme doit être comprise entre '+low+' et '+high+'.':'';
  useEffect(()=>{
    if(vip)return;
    let live=true;
    const update=()=>{if(!document.hidden)call('/api/free-ad-draw').then(d=>{if(live&&d.success&&!d.isSubscribed)setRemaining(d.remaining)}).catch(()=>{})};
    update();
    document.addEventListener('visibilitychange',update);
    return ()=>{live=false;document.removeEventListener('visibilitychange',update)};
  },[vip]);
  useEffect(()=>{
    if(seconds===null){ad.current?.close();return}
    if(!ad.current?.open)ad.current?.showModal();
    if(seconds===0)return;
    const handle=setInterval(()=>{if(!document.hidden&&ad.current?.open)setSeconds(s=>s===null?null:Math.max(s-1,0))},1000);
    return ()=>clearInterval(handle);
  },[seconds]);
  useEffect(()=>{
    if(results.length)output.current?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  },[results]);
  const generate=async(action:'start'|'claim')=>{
    if(running.current||problem)return;
    running.current=true;setBusy(true);setError('');
    try{
      const base={minSum,maxSum,stake:2,period};
      const response=vip
        ?await call('/api/amigo',{...base,action:'generate_tickets',strategy,count:quantity,mandatoryBalls:must,excludedBalls:omit})
        :await call('/api/free-ad-draw',{...base,game:'AMIGO',action});
      if(typeof response.remaining==='number'&&!response.isSubscribed)setRemaining(response.remaining);
      if(!response.success)throw Error(response.error||errorText);
      if(response.waitSeconds){setSeconds(response.waitSeconds);return}
      const list:Grid[]=response.grids??(response.draw?[response.draw]:[]);
      if(!list.length||!list.every(g=>validNumbers(g.numbers,7)&&sum(g.numbers)>=minSum&&sum(g.numbers)<=maxSum))throw Error(errorText);
      setSeconds(null);setResults(list);
    }catch(e){setError(e instanceof Error&&e.name==='Error'?e.message:errorText);setSeconds(null)}
    finally{running.current=false;setBusy(false)}
  };
  const reset=()=>{setResults([]);setError('')};
  const fixed=(v:string)=>v.replace(/\D/g,'').slice(0,3);
  const create=<button type="button" className="draw-button primary gen-go" disabled={busy||!!problem} onClick={()=>generate('start')}>
    {vip?<Dices size={18}/>:<Play size={17}/>}{busy?'Création en cours…':vip?(quantity===1?'Créer ma grille':'Créer '+quantity+' grilles'):'Générer avec l’IA · 5 s'}
    {vip&&<ArrowRight size={17}/>}
  </button>;
  return <div className={'generator-studio'+(vip?' gen-vip':' gen-access')}>
    {vip&&<>
      <div className="vip-titlebar">
        <div className="vip-identity">
          <div className="vip-emblem" aria-hidden="true"><Crown size={24}/></div>
          <div><h2 id="vip-title">Générateur VIP</h2><p>{rows.length} tirages · 7 numéros par grille</p></div>
        </div>
        <select aria-label="Période du générateur VIP" disabled={busy} value={period} onChange={e=>onPeriod?.(e.target.value as AmigoPeriod)}>
          {amigoPeriods.map(([k,label])=><option key={k} value={k}>{label}</option>)}
        </select>
      </div>
      <div className="vip-methods" role="group" aria-label="Méthode de génération">
        {methods.map(([id,label,desc,icon])=><button type="button" key={id} disabled={busy} aria-pressed={strategy===id}
          onClick={()=>{setStrategy(id);reset()}}>
          <MethodIcon name={icon}/>
          <span><b>{label}</b><small>{desc}</small></span>{strategy===id&&<Check size={14} className="vip-tick" aria-hidden/>}
        </button>)}
      </div>
      <div className="vip-actionbar">
        <div className="vip-qty" role="group" aria-label="Nombre de grilles">
          <span>Grilles</span>{[1,2,3].map(q=><button disabled={busy} type="button" key={q} aria-pressed={q===quantity} onClick={()=>{setQuantity(q);reset()}}>{q}</button>)}
        </div>
        {create}
      </div>
      <small>Jusqu’à {quantity} grille{quantity>1?'s':''} selon les filtres. Les combinaisons déjà tirées dans l’historique chargé sont écartées.</small>
      {(problem||error)&&<p role="alert" className="lab-warning">{problem||error}</p>}
    </>}
    <div className="gen-layout">
      <div className="gen-form">
        <h3 className="gen-h"><Sparkles size={18} aria-hidden/>{vip?'Affiner la somme':'Générer une grille IA'}</h3>
        <p>Choisissez la somme des 7 numéros. Chaque numéro compte une seule fois.</p>
        <div className="lab-options" role="group" aria-label="Contrainte de somme">
          {options.map(([id,label])=><button type="button" key={id} disabled={busy} aria-pressed={mode===id} onClick={()=>{setMode(id);reset()}}>{label}</button>)}
        </div>
        {mode==='exact'&&<label className="lab-field">Somme cible
          <input type="text" inputMode="numeric" maxLength={3} value={target} disabled={busy} onChange={e=>{setTarget(fixed(e.target.value));reset()}}/>
        </label>}
        {mode==='range'&&<div className="gen-range">
          <label className="lab-field">Minimum<input type="text" inputMode="numeric" maxLength={3} value={from} disabled={busy} onChange={e=>{setFrom(fixed(e.target.value));reset()}}/></label>
          <label className="lab-field">Maximum<input type="text" inputMode="numeric" maxLength={3} value={to} disabled={busy} onChange={e=>{setTo(fixed(e.target.value));reset()}}/></label>
        </div>}
        <small>Sommes possibles de {low} à {high}.</small>
        {vip?<details className="gen-constraints"><summary>Favoris et exclusions · {must.length} / {omit.length}</summary>
          {chosen.length>0&&<button type="button" className="draw-button" disabled={busy} onClick={()=>{setMust(chosen);setOmit(omit.filter(n=>!chosen.includes(n)));reset()}}>Ajouter ma sélection aux favoris</button>}
          <fieldset disabled={busy}><SelectedNumbers favorites={must} exclusions={omit} set={(a,b)=>{setMust(a);setOmit(b);reset()}}/></fieldset>
        </details>:<>
          {problem&&<p role="alert" className="lab-warning">{problem}</p>}
          {remaining===0?<Link className="draw-button primary" href="/tarifs">Quota atteint · Voir le VIP</Link>:create}
          <small>{(remaining!==null?remaining+' sur 5 disponibles aujourd’hui. ':'')+'Une grille gratuite par annonce de 5 secondes. Quota partagé avec l’accueil.'}</small>
          {error&&<p className="lab-warning" role="alert">{error}</p>}
        </>}
      </div>
      <div className="gen-trends">
        <h3>Somme des 7 bleus</h3>
        {!rows.length?<p>Aucun tirage sur cette période.</p>:<>
          <div className="gen-values"><span>Minimum<b>{summary.lo}</b></span><span>Moyenne<b>{summary.avg.toLocaleString('fr-FR',{maximumFractionDigits:1})}</b></span><span>Maximum<b>{summary.hi}</b></span></div>
          <div className="gen-hist" role="group" aria-label="Choisir une plage de sommes">
            {summary.counts.map((n,i)=>{
              const a=bands[i],b=bands[i+1]-1;
              return <button type="button" key={a} title={a+' à '+b+' · '+n+' tirages'} aria-label={'Sommes de '+a+' à '+b+', '+n+' tirages'} disabled={busy}
                aria-pressed={mode!=='auto'&&minSum<=b&&maxSum>=a}
                onClick={()=>{setFrom(String(a));setTo(String(b));setMode('range');reset()}}>
                <b>{n}</b><i style={{height:Math.max(n?4:1,n*74/summary.peak)+'px'}}/><span>{a}</span></button>
            })}
          </div>
          <small>Touchez une barre pour choisir sa plage. Le nombre en bas indique le début de la plage.</small>
          <button type="button" className="draw-button" disabled={busy} onClick={()=>{setMode('exact');setTarget(String(Math.round(summary.avg)));reset()}}>Utiliser la moyenne arrondie · {Math.round(summary.avg)}</button>
        </>}
        {rows.length<12&&<small>Pour le modèle, les 100 derniers tirages disponibles sont utilisés si la période en contient moins de 12.</small>}
      </div>
    </div>
    <div ref={output} className="gen-results" aria-live="polite">
      {results.map((grid,index)=><Result key={grid.numbers.join('-')} rows={rows} grid={grid} index={index} onUse={onUse} onTest={onTest}/>)}
    </div>
    <details className="lab-explain"><summary>Comment les grilles sont-elles créées ?</summary>
      <p>Le calcul recense les combinaisons compatibles avec votre somme et écarte les sept bleus déjà présents dans l’historique chargé. Il compare jusqu’à 96 possibilités aux groupes identifiés par l’IA selon la somme, la parité, les petits numéros, l’amplitude et les paires consécutives.</p>
      <p>La sélection varie entre les demandes. Une somme fréquente ne rend pas une grille plus probable. Les gains sont une simulation sur le passé.</p>
    </details>
    <dialog className="house-ad" ref={ad} onCancel={e=>{e.preventDefault();if(!busy)setSeconds(null)}} aria-labelledby="amigo-ad-title">
      <div className="flex justify-between items-center mb-5">
        <span className="amigo-eyebrow">Annonce Le Coup Sûr</span>
        <button type="button" className="draw-button" disabled={busy} aria-label="Fermer sans utiliser de grille" onClick={()=>setSeconds(null)}><X size={17}/></button>
      </div>
      <h2 id="amigo-ad-title" className="text-xl font-extrabold">Personnalisez vos grilles avec le Pass VIP</h2>
      <p className="text-sm text-slate-300 mt-3 leading-relaxed">Fixez vos favoris, excluez des numéros et comparez jusqu’à trois grilles en une seule fois.</p>
      <progress className="block my-5 w-full accent-teal-300 h-2" value={5-(seconds??5)} max={5} aria-label="Durée écoulée"/>
      <button className="draw-button primary w-full" type="button" disabled={seconds!==0||busy} onClick={()=>generate('claim')}>{busy?'Génération…':seconds?'Votre grille dans '+seconds+' s':'Afficher ma grille Amigo'}</button>
    </dialog>
  </div>;
}
