'use client';

import { AMIGO_PAYOUTS } from '@/lib/amigoSimulation';

export type GainFilter = {
  order:'recent'|'desc'|'asc';
  mode:'all'|'paid'|'amounts'|'range';
  amounts:number[];
  minimum:string;
  maximum:string;
};

export const defaultGains:GainFilter={order:'recent',mode:'all',amounts:[],minimum:'',maximum:''};
const tiers=[0,...new Set(Object.values(AMIGO_PAYOUTS))].sort((a,b)=>a-b);
export const formatMoney=(n:number)=>n.toLocaleString('fr-FR')+' €';

export function gainList<T extends {prize:number;counted:boolean;draw:{timestamp:number}}>(rows:T[],filter:GainFilter){
  const min=Number(filter.minimum||0),max=Number(filter.maximum||Infinity);
  const items=rows.filter(row=>{
    if(filter.mode==='all')return true;
    if(!row.counted)return false;
    if(filter.mode==='paid')return row.prize>0;
    if(filter.mode==='amounts')return !filter.amounts.length||filter.amounts.includes(row.prize);
    return row.prize>=min&&row.prize<=max;
  });
  const direction=filter.order==='desc'?-1:filter.order==='asc'?1:0;
  return items.sort((a,b)=>{
    if(direction&&a.counted!==b.counted)return a.counted?-1:1;
    return direction*(a.prize-b.prize)||b.draw.timestamp-a.draw.timestamp;
  });
}

export function AmigoGainFilters({filter,onChange,count,total}:{
  filter:GainFilter; onChange:(filter:GainFilter)=>void;count:number;total:number;
}){
  const patch=(part:Partial<GainFilter>)=>onChange({...filter,...part});
  const invalid=filter.mode==='range'&&filter.maximum!==''&&Number(filter.minimum)>Number(filter.maximum);
  return <div className="gain-filters">
    <div className="gain-controls">
      <label>Trier par
        <select value={filter.order} onChange={e=>patch({order:e.target.value as GainFilter['order']})}>
          <option value="recent">Plus récents</option>
          <option value="desc">Gains décroissants ↓</option>
          <option value="asc">Gains croissants ↑</option>
        </select>
      </label>
      <label>Gain brut par tirage
        <select value={filter.mode} onChange={e=>patch({mode:e.target.value as GainFilter['mode']})}>
          <option value="all">Tous les résultats</option>
          <option value="paid">Avec gain</option>
          <option value="amounts">Montants au choix</option>
          <option value="range">Minimum et maximum</option>
        </select>
      </label>
    </div>
    {filter.mode==='amounts'&&<div className="gain-tiers" role="group" aria-label="Montants à afficher, plusieurs choix possibles">
      {tiers.map(n=><button type="button" key={n} aria-pressed={filter.amounts.includes(n)}
        onClick={()=>patch({amounts:filter.amounts.includes(n)?filter.amounts.filter(x=>x!==n):[...filter.amounts,n]})}>{formatMoney(n)}</button>)}
    </div>}
    {filter.mode==='range'&&<div className="gain-controls">
      {(['minimum','maximum'] as const).map(key=><label key={key}>{key==='minimum'?'Minimum (€)':'Maximum (€)'}
        <input type="text" inputMode="numeric" placeholder={key==='minimum'?'0':'Sans limite'} maxLength={5} value={filter[key]}
          onChange={event=>patch({[key]:event.target.value.replace(/\D/g,'').slice(0,5)})}/>
      </label>)}
    </div>}
    <div className="gain-status">
      <span role="status">{invalid?'Le minimum dépasse le maximum.':count+' sur '+total+' tirages affichables'}</span>
      {(filter.mode!=='all'||filter.order!=='recent')&&<button type="button" onClick={()=>onChange(defaultGains)}>Réinitialiser les filtres</button>}
    </div>
  </div>;
}
