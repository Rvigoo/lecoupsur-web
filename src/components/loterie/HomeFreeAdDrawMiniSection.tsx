'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Check, Copy, Dices, Play, X } from 'lucide-react';
import Link from 'next/link';
import { getSupabaseBrowser } from '@/lib/supabase/client';

const games = {LOTO:'Loto',EUROMILLIONS:'EuroMillions',KENO:'Keno',AMIGO:'Amigo'};
type Game = keyof typeof games;
type Draw = {game:Game;numbers:number[];stars?:number[];chance?:number;drawsAnalyzed:number};
const label=(n:number)=>String(n).padStart(2,'0');
async function requestGrid(game?:Game,action?:'start'|'claim') {
  let token='';
  try {token=(await getSupabaseBrowser().auth.getSession()).data.session?.access_token||''}catch{}
  const res=await fetch('/api/free-ad-draw',{method:action?'POST':'GET',cache:'no-store',
    headers:{...(token?{Authorization:'Bearer '+token}:{}),...(action?{'Content-Type':'application/json'}:{})},
    ...(action?{body:JSON.stringify({game,action})}:{})});
  return res.json();
}

export function HomeFreeAdDrawMiniSection(){
  const [game,setGame]=useState<Game>('LOTO');
  const [remaining,setRemaining]=useState<number|null>(null);
  const [vip,setVip]=useState(false);
  const [draw,setDraw]=useState<Draw|null>(null);
  const [busy,setBusy]=useState(false);
  const [copy,setCopy]=useState('');
  const [err,setErr]=useState('');
  const [seconds,setSeconds]=useState<number|null>(null);
  const ad=useRef<HTMLDialogElement>(null);
  const running=useRef(false);
  useEffect(()=>{
    const value=new URLSearchParams(location.search).get('jeu')?.toUpperCase()||'';
    if(Object.hasOwn(games,value))setGame(value as Game);
    const refresh=()=>{
      if(document.hidden)return;
      requestGrid().then(d=>{if(d?.success){setRemaining(d.remaining);setVip(d.isSubscribed)}}).catch(()=>{});
    };
    refresh();
    document.addEventListener('visibilitychange',refresh);
    return ()=>document.removeEventListener('visibilitychange',refresh);
  },[]);
  useEffect(()=>{
    if(seconds===null){ad.current?.close();return}
    if(!ad.current?.open)ad.current?.showModal();
    if(seconds===0)return;
    const timer=setInterval(()=>{if(!document.hidden&&ad.current?.open)setSeconds(v=>v===null?null:Math.max(0,v-1))},1000);
    return ()=>clearInterval(timer);
  },[seconds]);

  const unlock=async(action:'start'|'claim')=>{
    if(running.current)return;
    running.current=true;setBusy(true);setErr('');
    try{
      const answer=await requestGrid(game,action);
      if(typeof answer.remaining==='number')setRemaining(answer.remaining);
      if(!answer.success)throw Error(answer.error||'Nouvel essai nécessaire.');
      setVip(Boolean(answer.isSubscribed));
      if(answer.draw){setDraw(answer.draw);setSeconds(null)}
      else if(answer.waitSeconds)setSeconds(answer.waitSeconds);
      else throw Error('Aucune grille reçue.');
    }catch(error){setErr(error instanceof Error?error.message:'Connexion interrompue.');setSeconds(null)}
    finally{running.current=false;setBusy(false)}
  };
  const copyDraw=async()=>{
    if(!draw)return;
    try{
      await navigator.clipboard.writeText(games[draw.game]+' '+draw.numbers.map(label).join(' · ')+(draw.chance?' + Chance '+draw.chance:'')+(draw.stars?' + étoiles '+draw.stars.join(' et '):''));
      setCopy('Copié');
    }catch{setCopy('Copie indisponible')}
    setTimeout(()=>setCopy(''),2000);
  };
  return <section className="free-grid draw-card" id="grilles-gratuites">
    <div id="tirage-gratuit-pub" className="free-intro">
      <div className="amigo-eyebrow">{vip?'AVANTAGE VIP':'SANS INSCRIPTION'}</div>
      <h2 className="draw-heading">{vip?'Générer une grille':'5 grilles gratuites par jour'}</h2>
      <p>{vip?'Accès direct à vos combinaisons.':'Une grille après chaque annonce de 5 secondes. Le compteur de ce navigateur se renouvelle à minuit, heure de Paris.'}</p>
      {!vip && remaining!==null && <p className="free-count" role="status">{remaining} sur 5 disponibles aujourd’hui</p>}
    </div>
    <div className="min-w-0">
      <div className="game-nav" role="group" aria-label="Jeu de la grille gratuite">
        {(Object.keys(games) as Game[]).map(id=><button type="button" disabled={busy} key={id} aria-pressed={game===id} onClick={()=>{setGame(id);setDraw(null);setErr('')}}>{games[id]}</button>)}
      </div>
      {remaining===0&&!vip?<Link className="draw-button primary mt-3" href="/client">Découvrir le compte VIP <ArrowUpRight size={17}/></Link>:
        <button type="button" className="draw-button primary mt-3" disabled={busy} onClick={()=>unlock('start')}>
          {vip?<Dices size={16}/>:<Play size={16}/>}{busy?'Chargement…':vip?'Générer · '+games[game]:'Voir l’annonce · 5 s'}
        </button>}
      {err && <p role="alert" className="mt-3 text-amber-200 text-sm">{err}</p>}
      {draw && <div className="mt-4 border-t border-white/10 pt-3" aria-live="polite">
        <p className="font-bold text-base">{games[draw.game]} · {draw.numbers.map(label).join(' · ')}
          {draw.chance && <span className="text-rose-300"> + Chance {draw.chance}</span>}
          {draw.stars && <span className="text-amber-200"> + étoiles {draw.stars.join(' et ')}</span>}</p>
        <p className="text-slate-400 text-xs mt-2">{draw.drawsAnalyzed?'Sélection pondérée sur '+draw.drawsAnalyzed+' tirages.':'Sélection aléatoire.'} Aucun gain garanti.</p>
        <div className="flex items-center flex-wrap gap-2 mt-3">
          <button type="button" className="draw-button" onClick={copyDraw}>{copy==='Copié'?<Check size={16}/>:<Copy size={16}/>}{copy||'Copier'}</button>
          {draw.game==='AMIGO'&&<Link className="draw-button" href={'/amigo#grille='+draw.numbers.join('-')}>Simuler à 2 €</Link>}
        </div>
      </div>}
    </div>
    <dialog className="house-ad" ref={ad} onCancel={e=>{e.preventDefault();if(!busy)setSeconds(null)}} aria-labelledby="ad-title">
      <div className="flex justify-between items-center mb-5">
        <span className="amigo-eyebrow">ANNONCE LE COUP SÛR</span>
        <button type="button" className="draw-button" disabled={busy} aria-label="Fermer sans utiliser de grille" onClick={()=>setSeconds(null)}><X size={17}/></button>
      </div>
      <h2 id="ad-title" className="text-xl font-extrabold">Les statistiques avec le Pass VIP</h2>
      <p className="text-sm text-slate-300 mt-3 leading-relaxed">Retrouvez les fréquences et les écarts des numéros. Composez des grilles avec vos favoris, sans attendre une annonce.</p>
      <progress className="block my-5 w-full accent-teal-300 h-2" value={5-(seconds??5)} max={5} aria-label="Durée écoulée"/>
      <button className="draw-button primary w-full" type="button" disabled={seconds!==0||busy} onClick={()=>unlock('claim')}>{busy?'Chargement…':seconds?'Votre grille dans '+seconds+' s':'Afficher ma grille '+games[game]}</button>
    </dialog>
  </section>;
}
