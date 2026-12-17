'use client';

import Link from 'next/link';
import { useState } from 'react';
import { ChartColumn, Crown, RotateCcw, ScanSearch, Sparkles } from 'lucide-react';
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

export function AmigoBoard({vip,onTest,grid,setGrid,onGenerate}:{onGenerate:()=>void;grid:number[];setGrid:(nums:number[])=>void;vip:boolean;onTest:(choice:SimChoice)=>void}){
  const pick=(n:number)=>{
    if(grid.includes(n))setGrid(grid.filter(x=>x!==n));
    else if(grid.length<7)setGrid([...grid,n].sort((a,b)=>a-b));
  };
  return <section className="draw-card">
    <button type="button" className="vip-board-link" onClick={onGenerate}><Sparkles size={18}/>{vip?'Ouvrir le Générateur VIP':'Générer avec l’IA par somme'}</button>
    <div className="flex items-center flex-wrap justify-between gap-3"><h2 className="draw-heading">Tester mes 7 numéros</h2>
      <button type="button" className="draw-button" onClick={()=>setGrid([])}><RotateCcw size={15}/> Effacer</button>
    </div>
    <p className="text-sm text-slate-300 leading-relaxed mt-2">Choisissez une grille pour consulter les gains théoriques à 2 € par tirage.</p>
    <div className="amigo-keyboard">
      {Array.from({length:28},(_,i)=>i+1).map(n=>
        <button type="button" key={n} disabled={!grid.includes(n)&&grid.length===7} onClick={()=>pick(n)} aria-pressed={grid.includes(n)}>{pad(n)}</button>)}
    </div>
    <div className="flex items-center flex-wrap gap-3">
      <button type="button" className="draw-button primary" disabled={grid.length!==7} onClick={()=>onTest({numbers:grid})}><ScanSearch size={18}/> Simuler ma grille ({grid.length}/7)</button>
      {grid.length>0&&<b>Somme {grid.reduce((a,b)=>a+b,0)}</b>}
    </div>
  </section>;
}
