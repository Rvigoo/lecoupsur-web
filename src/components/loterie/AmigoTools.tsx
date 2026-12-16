'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChartColumn, Crown, RotateCcw, ScanSearch, Sparkles } from 'lucide-react';
import type { AmigoPeriod } from '@/lib/amigoSimulation';
import type { SimChoice } from './AmigoSimulation';
import { getSupabaseBrowser } from '@/lib/supabase/client';

export async function authHeaders(): Promise<Record<string,string>> {
  try {
    const token = (await getSupabaseBrowser().auth.getSession()).data.session?.access_token;
    if(token) return { Authorization:'Bearer '+token };
  } catch {}
  return {};
}
type Stat = { number:number; totalOutputs:number; blueOutputs:number; yellowOutputs:number;currentGap:number; recent10Count:number; };
export type AmigoAnalytics = { numbersStats:Stat[]; analyzedDrawsCount:number; avgSumBlue:number; hotNumbers:number[]; dueNumbers:number[]; coldNumbers:number[] };

const pad=(n:number)=>String(n).padStart(2,'0');
export function AmigoStats({vip,logged,stats}:{vip:boolean;logged:boolean;stats?:AmigoAnalytics|null}){
  const [sort,setSort]=useState<keyof Stat>('totalOutputs');
  return <section className="draw-card">
    <h2 className="draw-heading flex gap-2 items-center"><ChartColumn aria-hidden="true" size={20}/> Statistiques avancées</h2>
    {!vip?<div className="mt-4 max-w-xl">
      <p className="text-sm text-slate-300 leading-relaxed">L’accès VIP regroupe les fréquences par couleur, les écarts et les derniers passages des 28 numéros.</p>
      <Link href={logged?'/tarifs':'/client'} className="draw-button primary mt-4"><Crown size={16}/> {logged?'Voir les offres VIP':'Découvrir l’accès VIP'}</Link>
    </div>:!stats?<p className="mt-4 text-slate-300">Aucune statistique sur cette période.</p>:<>
      <p className="mt-2 leading-relaxed text-sm text-slate-300">{stats.analyzedDrawsCount} tirages · Somme moyenne des bleus {stats.avgSumBlue}. L’écart compte les tirages depuis la dernière apparition, toutes couleurs confondues.</p>
      <label className="flex items-center flex-wrap mt-4 gap-3 text-sm">Trier par
        <select className="rounded-xl border border-slate-600 bg-slate-900 p-3" value={sort} onChange={e=>setSort(e.target.value as keyof Stat)}>
          <option value="number">Numéro</option><option value="totalOutputs">Fréquence</option>
          <option value="currentGap">Écart</option><option value="blueOutputs">Sorties en bleu</option>
          <option value="yellowOutputs">Sorties en jaune</option>
        </select>
      </label>
      <table className="w-full text-center tabular-nums text-xs sm:text-sm mt-4">
        <thead className="text-slate-300"><tr><th>N°</th><th className="text-sky-300">Bleus</th><th className="text-amber-300">Jaunes</th><th>Total</th><th>Écart</th></tr></thead>
        <tbody>{[...stats.numbersStats].sort((a,b)=>sort==='number'?a.number-b.number:b[sort]-a[sort]||a.number-b.number).map(row=>
          <tr className="border-t border-white/10" key={row.number}><th className="py-3">{pad(row.number)}</th><td>{row.blueOutputs}</td><td>{row.yellowOutputs}</td><td>{row.totalOutputs}</td><td>{row.currentGap}</td></tr>)}</tbody>
      </table>
    </>}
  </section>;
}

export function AmigoBoard({vip,period,onTest,grid,setGrid}:{grid:number[];setGrid:(nums:number[])=>void;vip:boolean;period:AmigoPeriod;onTest:(choice:SimChoice)=>void}){
  const [mode,setMode]=useState<'grid'|'must'|'exclude'>('grid');
  const [options,setOptions]=useState<{must:number[];exclude:number[]}>({must:[],exclude:[]});
  const lists={...options,grid};
  const [strategy,setStrategy]=useState('BALANCED');
  const [error,setError]=useState('');
  const [grids,setGrids]=useState<number[][]>([]);
  const [busy,setBusy]=useState(false);
  const {must,exclude}=lists;
  const pick=(n:number)=>{
    const selected=lists[mode];
    if(!selected.includes(n)&&selected.length>=(mode==='exclude'?21:7)){setError('Retirez un numéro avant d’en ajouter un autre.');return}
    const next=selected.includes(n)?selected.filter(v=>v!==n):[...selected,n].sort((a,b)=>a-b);
    setError('');
    const obj={...lists,[mode]:next};
    if(mode==='must')obj.exclude=exclude.filter(v=>v!==n);
    if(mode==='exclude')obj.must=must.filter(v=>v!==n);
    if(mode==='grid')setGrid(next);
    else setOptions({must:obj.must,exclude:obj.exclude});
  };
  async function generate(){
    setBusy(true);setError('');setGrids([]);
    try{
      const res=await fetch('/api/amigo',{method:'POST',headers:{...await authHeaders(),'Content-Type':'application/json'},
        body: JSON.stringify({action:'generate_tickets',mandatoryBalls:must,excludedBalls:exclude,strategy,period,stake:2})});
      const json=await res.json();
      if(!res.ok)throw Error(json.error || 'Génération impossible.');
      setGrids(json.grids.map((g:{numbers:number[]})=>g.numbers));
    } catch(e){setError(e instanceof Error?e.message:'Erreur de connexion.')}
    finally{setBusy(false)}
  }
  return <section className="draw-card">
    <div className="flex items-center flex-wrap justify-between gap-3"><h2 className="draw-heading">Tester mes 7 numéros</h2>
      <button type="button" className="draw-button" onClick={()=>{setGrid([]);setOptions({must:[],exclude:[]});setGrids([]);setError('')}}><RotateCcw size={15}/> Effacer</button>
    </div>
    <p className="text-sm text-slate-300 leading-relaxed mt-2">Choisissez une grille pour consulter les gains théoriques à 2 € par tirage.</p>
    {vip && <div className="period-controls flex-wrap mt-3">{([['grid','Ma grille'],['must','Favoris'],['exclude','Exclus']] as const).map(([v,label])=>
      <button key={v} type="button" aria-pressed={mode===v} onClick={()=>{setMode(v);setError('')}}>{label} ({lists[v].length})</button>)}</div>}
    <div className="amigo-keyboard">
      {Array.from({length:28},(_,i)=>i+1).map(n=>
        <button type="button" key={n} onClick={()=>pick(n)} aria-pressed={lists[mode].includes(n)}>{pad(n)}</button>)}
    </div>
    <button type="button" className="draw-button primary" disabled={grid.length!==7} onClick={()=>onTest({numbers:grid})}><ScanSearch size={18}/> Simuler ma grille ({grid.length}/7)</button>
    <div className="border-t border-white/10 mt-6 pt-5">
      {vip?<><h3 className="font-bold mb-3">Générateur VIP</h3>
        <div className="flex flex-wrap gap-3">
          <select className="min-h-11 bg-slate-900 px-3 rounded-xl text-sm" aria-label="Méthode de sélection" value={strategy} onChange={e=>setStrategy(e.target.value)}>
            <option value="BALANCED">Parité équilibrée</option><option value="HOT">Numéros fréquents</option>
            <option value="DUE">Grands écarts</option><option value="ZERO_DUP_2EUR">Sans doublon récent</option>
          </select>
          <button type="button" disabled={busy} onClick={generate} className="draw-button"><Sparkles size={16}/>{busy?'Calcul…':'Créer des grilles'}</button>
        </div>
        {grids.map(nums=><div key={nums.join('-')} className="flex flex-wrap items-center gap-3 justify-between py-3 border-b border-white/10">
          <span className="text-sm font-bold tabular-nums">{nums.map(pad).join(' · ')}</span>
          <button className="draw-button" type="button" onClick={()=>onTest({numbers:nums})}><ScanSearch size={16}/>Simuler</button>
        </div>)}</>:<Link className="text-cyan-200 underline underline-offset-4 text-sm" href="/?jeu=amigo#grilles-gratuites">Générer une grille gratuite avec une annonce</Link>}
      {error && <p className="mt-3 text-sm text-amber-200" role="alert">{error}</p>}
    </div>
  </section>
}
