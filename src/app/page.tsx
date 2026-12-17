'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, BarChart3, CalendarDays, ChevronRight, Crown, Smartphone } from 'lucide-react';
import { FinishLine, GameScene, useStage } from '@/components/StageVisuals';
import LatestYouTubeVideos from '@/components/LatestYouTubeVideos';
import { HomeFreeAdDrawMiniSection } from '@/components/loterie/HomeFreeAdDrawMiniSection';
import { AmigoNumbers, type AmigoResult } from '@/components/loterie/AmigoHistory';
import { getSupabaseBrowser } from '@/lib/supabase/client';

type Race = {id:string;hippo:string;title:string;startTime:string;distance:string;isQuinte:boolean;runnersCount:number};
const quickLinks = [
  ['/foot','Football','Matchs et confrontations', 'foot'],
  ['/lotofoot','Loto Foot','Composition de grilles', 'lotofoot'],
  ['/live','Salon en direct','Analyses et échanges', 'live'],
  ['/arene','Arène','Jouer et comparer ses tickets','arene'],
] as const;
const gameLinks = [['/loto','Loto','loto'],['/euromillions','EuroMillions','euromillions'],['/keno','Keno','keno'],['/amigo','Amigo','amigo']] as const;
const when=(date:Date)=>date.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',day:'2-digit',month:'2-digit',year:'numeric'});
const label=(v:string)=>v.trim().toLocaleLowerCase('fr-FR').replace(/(^|[- ])\p{L}/gu,c=>c.toLocaleUpperCase('fr-FR'));

export default function Home(){
  const stage=useRef<HTMLDivElement>(null);
  const motion=useStage(stage);
  const [race,setRace]=useState<Race|null>(null);
  const [date,setDate]=useState('');
  const [latest,setLatest]=useState<AmigoResult|null>(null);
  const [failed,setFailed]=useState(false);
  const [logged,setLogged]=useState(false);
  useEffect(()=>{
    try{
      const auth=getSupabaseBrowser().auth;
      auth.getSession().then(d=>setLogged(!!d.data.session)).catch(()=>{});
      const {data}=auth.onAuthStateChange((_,session)=>setLogged(!!session));
      return ()=>data.subscription.unsubscribe();
    }catch{}
  },[]);
  useEffect(()=>{
    const controller=new AbortController();
    let lastRaceDay='', raceBusy=false, resultBusy=false;
    const update=async()=>{
      if(document.hidden)return;
      const now=new Date(),day=when(now);
      setDate(now.toLocaleDateString('fr-FR',{timeZone:'Europe/Paris',weekday:'long',day:'numeric',month:'long'}));
      if(!raceBusy&&lastRaceDay!==day){
        raceBusy=true;setRace(null);
        fetch('/api/turf',{signal:controller.signal,cache:'no-store'}).then(r=>r.json()).then(data=>{
          const item:Race|undefined=data?.races?.find((r:Race)=>r.id===data.quinteId&&r.isQuinte);
          if(data.success&&data.dateFormatted===day&&item?.hippo&&item?.title&&item.startTime){
            setRace(item);lastRaceDay=day;
          }
        }).catch(()=>{}).finally(()=>{raceBusy=false});
      }
      if(resultBusy)return;
      resultBusy=true;
      try{
        const r=await fetch('/api/amigo?summary=1',{signal:controller.signal,cache:'no-store'});
        const d=await r.json();
        if(!d?.success||!d.latestDraw)throw Error();
        setLatest(d.latestDraw);setFailed(!d.healthy);
      }catch{if(!controller.signal.aborted)setFailed(true)}
      finally{resultBusy=false}
    };
    update();const timer=setInterval(update,60000);
    document.addEventListener('visibilitychange',update);
    return ()=>{controller.abort();clearInterval(timer);document.removeEventListener('visibilitychange',update)};
  },[]);
  return <div ref={stage} className="portal" data-paused={motion.paused||undefined} data-quiet={motion.quiet||undefined}>
    <section data-stage="" className="main-race" aria-labelledby="main-race-title">
      <Image className="race-photo" src="/images/ligne-droite.webp" alt="" fill sizes="(max-width: 1280px) 100vw, 1240px" priority/>
      <div className="race-content">
        <p className="race-day"><CalendarDays size={16}/> {date || 'Programme des courses'}</p>
        <h1 id="main-race-title">Le Quinté+<br/><span>du jour</span></h1>
        {race ? <div className="race-info">
          <p>{label(race.hippo)} <span>·</span> {race.id} <span>·</span> {race.startTime.replace(':',' h ')}</p>
          <p>{label(race.title)}{race.distance?' · '+race.distance:''}{race.runnersCount?' · '+race.runnersCount+' partants':''}</p>
        </div>:<div className="race-info"><p>Programme et partants</p><p>Consultez les courses et les analyses hippiques.</p></div>}
        <div className="race-actions">
          <Link className="draw-button primary" href="/turf">Analyser la course <ArrowRight size={18}/></Link>
          <Link className="race-link" href={logged?'/live':'/client'}>{logged?'Salon en direct':'Créer mon compte'}<ArrowUpRight size={16}/></Link>
        </div>
      </div>
      <FinishLine {...motion}/>
    </section>
    <div className="home-featured">
      <section className="draw-card home-draw">
        <div className="home-draw-heading">
          <h2 className="draw-heading">Dernier tirage Amigo</h2>
          <div className="flex flex-wrap gap-3 text-sm text-teal-200 font-bold">
            <Link href="/amigo">Historique</Link>
            <Link href="/amigo#analyse" className="inline-flex gap-1 items-center">Analyse IA <ChevronRight size={16}/></Link>
          </div>
        </div>
        {latest?<><p className="text-sm text-slate-300 mt-2">N° {latest.rankLabel} · {latest.dateLabel} · {latest.time}</p>
          <div className="lcs-latest" key={latest.id}><AmigoNumbers draw={latest}/></div></>:<p className="text-slate-400 py-8">{failed?'Résultat momentanément indisponible.':'Chargement du résultat…'}</p>}
        {failed && latest && <p className="text-sm text-amber-200">Dernier résultat disponible, mise à jour en attente.</p>}
        <nav data-stage="" className="home-games" aria-label="Résultats de loterie">
          {gameLinks.map(([href,title,scene])=><Link key={href} href={href}><GameScene name={scene}/>{title}<ArrowUpRight className="lcs-corner" size={13} aria-hidden/></Link>)}
        </nav>
      </section>
      <section data-stage="" className="draw-card home-quick">
        <h2 className="draw-heading">À suivre aussi</h2>
        {quickLinks.map(([href,title,sub,scene])=>
          <Link key={href} href={href}><span><GameScene name={scene}/></span><div><h3>{title}</h3><p>{sub}</p></div><ChevronRight size={18}/></Link>)}
      </section>
    </div>
    <HomeFreeAdDrawMiniSection/>
    <section className="home-pass" id="pronostics">
      <div>
        <span className="amigo-eyebrow inline-flex items-center gap-2"><Crown size={16}/> PASS VIP</span>
        <h2 className="draw-heading">Explorez les statistiques avancées</h2>
        <p>Fréquences, écarts et filtres de grilles pour comparer vos sélections. Retrouvez aussi les analyses du salon et des courses.</p>
      </div>
      <div className="flex items-center flex-wrap gap-3">
        <Link className="draw-button primary" href={logged?'/live':'/client'}>{logged?'Ouvrir le salon':'Essayer 3 mois gratuitement'} <ArrowRight size={16}/></Link>
        <Link className="draw-button" href="/tarifs">Tarifs</Link>
      </div>
    </section>
    <div className="home-more"><Link href="/demo"><BarChart3 size={18}/>Découvrir les outils</Link><Link href="/app"><Smartphone size={18}/>Installer le site sur mon téléphone</Link></div>
    <LatestYouTubeVideos/>
    <p className="text-center text-xs text-slate-400 leading-relaxed">Réservé aux personnes majeures. Les statistiques et les simulations ne garantissent aucun gain.</p>
  </div>;
}
