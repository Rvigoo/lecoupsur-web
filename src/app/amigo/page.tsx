'use client';
import { usePreferences } from '@/components/AccountPreferences';


import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import dynamic from 'next/dynamic';
import AmigoGenerator from '@/components/loterie/AmigoGenerator';
import { Sparkles, ArrowUpRight, Check, Copy, Pause, Play, RefreshCw, ScanSearch } from 'lucide-react';
import { LotteryNav } from '@/components/loterie/LotteryNav';
import { AmigoNumbers, AmigoHistory, type AmigoResult } from '@/components/loterie/AmigoHistory';
import { AmigoSimulation, type SimChoice } from '@/components/loterie/AmigoSimulation';
import { AmigoStats, AmigoBoard, authHeaders, type AmigoAnalytics } from '@/components/loterie/AmigoTools';
import { AMIGO_PAYOUTS, validNumbers, windowDraws, amigoPeriods, type AmigoPeriod } from '@/lib/amigoSimulation';

const AmigoLab=dynamic(()=>import('@/components/loterie/AmigoLab'),{loading:()=> <p role="status" className="draw-card">Ouverture de l’atelier…</p>});
type ResponseData = {draws:AmigoResult[];asOf:number;healthy:boolean;partial:boolean;period:AmigoPeriod;
  isSubscribed:boolean;isAuthenticated:boolean;analytics:AmigoAnalytics|null};
const sections=[['history','Historique'],['board','Ma grille'],['analyse','Analyse IA'],['stats','Stats VIP']] as const;

export default function AmigoPage(){
  const {chosen,setChosen,period,setPeriod}=usePreferences();
  const [data,setData]=useState<ResponseData|null>(null);
  const [tab,setTab]=useState<typeof sections[number][0]>('history');
  const [generationRequest,setGenerationRequest]=useState(0);
  const [profileRequest,setProfileRequest]=useState(0);
  const vip=!!data?.isSubscribed;
  const [busy,setBusy]=useState(true);
  const [error,setError]=useState(false);
  const [active,setActive]=useState(true);
  const [copy,setCopy]=useState('');
  const [report,setReport]=useState<{choice:SimChoice;data:ResponseData}|null>(null);
  const seq=useRef(0);
  const snapshots=useRef<ResponseData|null>(null);
  const controller=useRef<AbortController|null>(null);
  const lastFull=useRef(0);
  useEffect(()=>{
    function openHash(){
      if(window.location.hash==='#analyse'){
        setTab('analyse');
        requestAnimationFrame(()=>document.getElementById('analyse')?.scrollIntoView({block:'start'}));
      }
    }
    openHash();window.addEventListener('hashchange',openHash);
    return ()=>window.removeEventListener('hashchange',openHash);
  },[]);
  const chooseTab=(key:typeof sections[number][0])=>{
    setTab(key);
    if(key==='analyse'||location.hash==='#analyse'){
      history.replaceState(history.state,'',location.pathname+location.search+(key==='analyse'?'#analyse':''));
    }
  };

  useEffect(()=>{
    if(vip&&location.hash==='#analyse')requestAnimationFrame(()=>document.getElementById('generateur-vip')?.scrollIntoView({block:'start'}));
  },[vip]);
  const showGenerator=()=>{
    if(vip){
      document.getElementById('generateur-vip')?.scrollIntoView({block:'start'});return;
    }
    chooseTab('analyse');setGenerationRequest(n=>n+1);
    requestAnimationFrame(()=>document.getElementById('analyse')?.scrollIntoView({block:'start'}));
  };
  const load=useCallback(async(light=false)=>{
    if(light&&controller.current)return;
    controller.current?.abort();
    const req=new AbortController();
    controller.current=req;
    const id=++seq.current;
    const timeout=setTimeout(()=>req.abort(),16000);
    if(!light)setBusy(true);
    try{
      const current=snapshots.current;
      if(light && current && !current.isAuthenticated && current.period===period && Date.now()-lastFull.current<275000){
        const r=await fetch('/api/amigo?summary=1',{cache:'no-store',signal:req.signal});
        const d=await r.json();
        if(id!==seq.current)return;
        if(r.ok&&d?.success&&d.latestDraw?.id===current.draws[0]?.id&&
          Number.isFinite(d.asOf)&&d.asOf>=current.asOf&&d.healthy===current.healthy){
          const next={...current,asOf:d.asOf};
          snapshots.current=next;
          setData(next);setError(false);return;
        }
      }
      const res=await fetch('/api/amigo?history=full&period='+period,{headers:await authHeaders(),cache:'no-store',signal:req.signal});
      const json=await res.json();
      if(!res.ok||!json?.success||!json.draws?.length||!Number.isFinite(json.asOf))throw Error();
      if(seq.current===id){
        snapshots.current=json;lastFull.current=Date.now();setData(json);setError(false);
      }
    }catch{if(seq.current===id)setError(true)}
    finally{clearTimeout(timeout);if(seq.current===id){controller.current=null;setBusy(false)}}
  },[period]);
  const refresh=useCallback(()=>{void load(false)},[load]);
  useEffect(()=>{
    refresh();
    return ()=>{seq.current++;controller.current?.abort();controller.current=null};
  },[refresh]);
  useEffect(()=>{
    if(!active||report)return;
    const update=()=>{if(!document.hidden)void load(true)};
    const timer=setInterval(update,30000);
    document.addEventListener('visibilitychange',update);
    return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',update)};
  },[active,load,report]);
  const draws=useMemo(()=>data?windowDraws(data.draws,period,data.asOf):[],[data,period]);
  useEffect(()=>{
    if(!data || !location.hash.startsWith('#grille='))return;
    const numbers=location.hash.slice(8).split('-').map(Number);
    if(validNumbers(numbers,7)){setChosen(numbers);setReport({choice:{numbers},data})}
    history.replaceState(history.state,'',location.pathname+location.search);
  },[data]);
  const latest=data?.draws[0];
  const elapsed=data&&latest?Math.max(0,Math.floor((data.asOf-latest.timestamp)/60000)):null;
  const onTest=(choice:SimChoice)=>{if(!choice.origin)setChosen(choice.numbers);if(data)setReport({choice,data})};
  const fromDraw=(origin:AmigoResult)=>onTest({origin,numbers:origin.blueBalls});
  async function copyDraw(){
    if(!latest)return;
    try{
      await navigator.clipboard.writeText('Amigo · '+latest.dateLabel+' · N° '+latest.rankLabel+' · Bleus '+latest.blueBalls.join(' ')+' · Jaunes '+latest.yellowBalls.join(' '));
      setCopy('Copié');
    }catch{setCopy('Copie impossible')}
    setTimeout(()=>setCopy(''),1800);
  }
  return <div className="amigo-page tabular-nums">
    <LotteryNav active="AMIGO"/>
    {vip&&<section className="draw-card amigo-lab vip-first" id="generateur-vip" aria-labelledby="vip-title">
      <AmigoGenerator vip={true} period={period} onPeriod={setPeriod} rows={draws} chosen={chosen} onTest={onTest}
        onUse={numbers=>{
          setChosen(numbers);setProfileRequest(v=>v+1);chooseTab('analyse');
          requestAnimationFrame(()=>document.getElementById('analyse')?.scrollIntoView({block:'start'}));
        }}/>
    </section>}
    <section className="draw-card amigo-main" aria-labelledby="amigo-title">
      <div className="amigo-title">
        <div>
          <div className="amigo-eyebrow">DERNIER TIRAGE PUBLIÉ</div>
          <h1 id="amigo-title">Amigo {latest && <span>n° {latest.rankLabel}</span>}</h1>
          {latest && <p className="mt-1 text-slate-300 text-sm">{latest.dateLabel} · {latest.time}</p>}
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className="draw-button" aria-label="Actualiser les tirages" disabled={busy} onClick={refresh}><RefreshCw size={17} className={busy?'animate-spin':''}/></button>
          <button type="button" className="draw-button" aria-label={active?'Suspendre les actualisations':'Activer les actualisations'} onClick={()=>{if(!active)refresh();setActive(v=>!v)}}>{active?<Pause size={17}/>:<Play size={17}/>}</button>
        </div>
      </div>
      {latest?<div className="amigo-result lcs-latest" key={latest.id}>
        <AmigoNumbers draw={latest}/>
        <div className="flex gap-2 items-center flex-wrap">
          <button type="button" className="draw-button primary" onClick={()=>fromDraw(latest)}><ScanSearch size={18}/> Simuler à 2 €</button>
          <button type="button" className="draw-button" onClick={showGenerator}><Sparkles size={16}/> Générer IA</button>
          <button type="button" className="draw-button" onClick={copyDraw}>{copy==='Copié'?<Check size={16}/>:<Copy size={16}/>}{copy||'Copier'}</button>
        </div>
      </div>:<p className="py-5 text-sm" role="status">{busy?'Chargement des tirages FDJ…':'Résultats momentanément indisponibles.'}</p>}
      <div className="amigo-cadence">
        <span><i aria-hidden className={error||!active||!data?.healthy||elapsed===null||elapsed>=10?'waiting':''}/>
          {elapsed===null?'Vérification en cours':elapsed===0?'Dernier tirage il y a moins d’une minute':'Dernier tirage il y a '+elapsed+' min'}
          {(!active||error||!data?.healthy)&&elapsed!==null?' au dernier relevé':''}
        </span>
        <span>Cadence habituelle de 5 min</span>
      </div>
      <div className="flex flex-wrap gap-2 justify-between text-xs items-center text-slate-400 pt-3 border-t border-white/10">
        <span role="status">{error||data&&!data.healthy?'Actualisation indisponible · vérifiez la date':!active?'Actualisation suspendue':data?'Actualisé à '+new Date(data.asOf).toLocaleTimeString('fr-FR',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit'})+' · heure de Paris':'Actualisation en cours'}</span>
        <a className="inline-flex items-center gap-1 text-cyan-200 hover:underline" target="_blank" rel="noopener noreferrer" href="https://www.fdj.fr/jeux-de-tirage/amigo/resultats">Source FDJ <ArrowUpRight size={14}/></a>
      </div>
      {data?.partial && <p role="status" className="text-sm text-amber-200 pt-3">Historique partiel. Seuls les tirages disponibles sont comptés.</p>}
    </section>
    <div className="amigo-controls" id="analyse">
      <div className="view-tabs" role="group" aria-label="Outils Amigo">
        {sections.map(([key,label])=><button type="button" key={key} aria-pressed={tab===key} onClick={()=>chooseTab(key)}>{label}</button>)}
      </div>
      <select aria-label="Période de l’historique" value={period} onChange={e=>setPeriod(e.target.value as AmigoPeriod)}>
        {amigoPeriods.map(([id,label])=><option key={id} value={id}>{id==='24h'?'Dernières 24 h':id==='48h'?'Dernières 48 h':label}</option>)}
      </select>
    </div>
    <div hidden={tab!=='history'}>
      <AmigoHistory period={period} chosen={chosen} setChosen={setChosen} draws={draws} loading={busy} onTest={fromDraw} onRetry={refresh}/>
    </div>
    <div hidden={tab!=='board'}><AmigoBoard onGenerate={showGenerator} grid={chosen} setGrid={setChosen} vip={vip} onTest={onTest}/></div>
    {tab==='analyse' && (data?<AmigoLab key={String(vip)+'-'+profileRequest} onGenerate={showGenerator} generationRequest={generationRequest} period={period} vip={!!data.isSubscribed} draws={draws} chosen={chosen} setChosen={setChosen} onTest={onTest} selectPeriod={()=>setPeriod('100')}/>:<p className="draw-card" role="status">{busy?'Chargement des tirages…':'Historique indisponible. Actualisez les résultats.'}</p>)}
    {tab==='stats' && <AmigoStats vip={!!data?.isSubscribed} logged={!!data?.isAuthenticated} stats={data?.period===period?data.analytics:null}/>}
    <details className="draw-card">
      <summary className="font-bold cursor-pointer">Barème des gains pour 2 €</summary>
      <p className="my-3 text-sm text-slate-300">Les montants sont bruts, hors plafonds et opérations spéciales. Le calcul déduit 2 € à chaque tirage pour obtenir le bilan net.</p>
      <table className="w-full text-center tabular-nums text-sm"><thead><tr><th className="text-sky-300">Bleus</th><th className="text-amber-300">Jaunes</th><th>Gain brut</th></tr></thead>
        <tbody>{Object.entries(AMIGO_PAYOUTS).map(([key,amount])=><tr key={key} className="border-t border-white/10"><td>{key[0]}</td><td>{key[2]}</td><td className="py-2 font-semibold">{amount.toLocaleString('fr-FR')} €</td></tr>)}</tbody>
      </table>
    </details>
    <p className="text-sm text-slate-400 leading-relaxed">Les tirages sont indépendants. Une simulation historique ne prédit pas un gain futur. Jeu réservé aux personnes majeures.</p>
    {report && <AmigoSimulation draws={report.data.draws} asOf={report.data.asOf} choice={report.choice} initialPeriod={period} onDismiss={()=>setReport(null)}/>}
  </div>;
}
