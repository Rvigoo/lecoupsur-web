'use client';

import { useEffect, useMemo, useState } from 'react';
import AmigoGenerator from './AmigoGenerator';
import type { AmigoPeriod } from '@/lib/amigoSimulation';
import { Dices, ArrowRight, BrainCircuit, Check, ChevronDown, Columns2, Search, Sparkles } from 'lucide-react';
import { AmigoNumbers, type AmigoResult } from './AmigoHistory';
import { formatMoney } from './AmigoGainFilters';
import type { SimChoice } from './AmigoSimulation';
import { simulateAmigo } from '@/lib/amigoSimulation';
import { cleanDraws, parsePicks, profileGrid, searchPicks } from '@/lib/amigoProfiles';

const pad=(n:number)=>String(n).padStart(2,'0');
const show=(n:number)=>n.toLocaleString('fr-FR',{maximumFractionDigits:1});
const options=[['generate','Générer',Dices],['profile','Profil IA',BrainCircuit],['find','Mes numéros',Search],['compare','Comparer',Columns2]] as const;
const legends=['Somme','Pairs','De 1 à 14','Amplitude','Paires consécutives'];
const format=(d:AmigoResult)=>'N° '+d.rankLabel+' · '+d.isoDate.slice(5).split('-').reverse().join('/')+' · '+(d.time||'Heure inconnue');
type Mode=typeof options[number][0];
type Props={onGenerate:()=>void;generationRequest:number;period:AmigoPeriod;vip:boolean;draws:AmigoResult[];chosen:number[];setChosen:(n:number[])=>void;onTest:(pick:SimChoice)=>void;selectPeriod:()=>void};
const badInput='Entrez des nombres différents de 1 à 28, séparés par des espaces. Maximum 7.';

function Profile({rows,numbers,selectPeriod}:{rows:AmigoResult[];numbers:number[];selectPeriod:()=>void}){
  const info=useMemo(()=>profileGrid(numbers,rows),[numbers,rows]);
  if(!info)return <div className="lab-hint">Il faut au moins 12 tirages de référence pour former les groupes. <button onClick={selectPeriod} type="button">Voir 100 tirages</button></div>;
  const pct=100*info.size/info.count;
  return <>
    <div className="lab-insight">
      <div className="lab-summary">
        <h3>Le profil de cette grille</h3>
        <p><strong>{info.size} sur {info.count}</strong> tirages appartiennent au groupe le plus proche de votre grille.</p>
        <div className="lab-meter" aria-hidden="true">{info.distribution.map((count,i)=>
          <span key={i} data-nearest={i===info.selectedIndex} style={{flex:count}}/>)}</div>
        <small>Part du groupe proche · {show(pct)} %</small>
        <div className="lab-groups" aria-label="Nombre de tirages par groupe">
          {info.distribution.map((count,i)=><span key={i} data-nearest={i===info.selectedIndex}>
           {i===info.selectedIndex?'Le plus proche':'Groupe '+(i+1)} <b>{count}</b>
          </span>)}
        </div>
      </div>
      <table className="lab-metrics"><thead><tr><th>Critère</th><th>Grille</th><th>Moy. groupe</th></tr></thead>
        <tbody>{legends.map((label,i)=><tr key={label}><td>{label}</td><td>{info.metrics[i]}</td><td>{show(info.means[i])}</td></tr>)}</tbody>
      </table>
    </div>
    <div className="lab-similar"><h3>Tirages de profil proche</h3>
      {info.similar.map(({draw})=><div key={draw.id} className="lab-row"><span>{format(draw)}</span>
        <div className="lab-pills">{draw.blueBalls.map(n=><b className={numbers.includes(n)?'hit':''} key={n}>{pad(n)}</b>)}</div>
      </div>)}
      <small>Les numéros communs sont entourés. Les profils peuvent se ressembler sans partager les mêmes numéros.</small>
    </div>
    <details className="lab-explain"><summary>Comment fonctionne cette IA ?</summary>
      <p>Un algorithme de regroupement (k-means) classe les sept bleus de chaque tirage selon cinq critères. Ils sont normalisés pour peser de façon comparable. Plusieurs répartitions initiales sont testées. La plus homogène est retenue. La grille est comparée aux membres du groupe le plus proche.</p>
      <p>L’amplitude est la différence entre le plus grand et le plus petit numéro. Par exemple, 4, 5 et 6 forment deux paires consécutives. Le pourcentage indique la taille du groupe. Il ne donne aucune probabilité de gain.</p>
    </details>
  </>;
}

function Compare({a,rows,draft,setDraft}:{a:number[];rows:AmigoResult[];draft:string;setDraft:(v:string)=>void}){
  const b=parsePicks(draft);
  const same=b?.length===7&&b.every(n=>a.includes(n));
  const results=b?.length===7&&!same&&rows.length?[simulateAmigo(a,rows),simulateAmigo(b,rows)]:null;
  return <div className="lab-compare">
    <label className="lab-field">Grille B
      <input type="text" maxLength={42} autoComplete="off" autoCorrect="off" placeholder="7 autres numéros" value={draft} aria-invalid={!b||same} onChange={e=>setDraft(e.target.value)}/>
    </label>
    {!b?<p className="lab-warning">{badInput}</p>:same?<p className="lab-warning">Les grilles sont identiques. Modifiez au moins un numéro.</p>:
      !rows.length?<p>Aucun autre tirage sur cette période.</p>:!results?<p>Ajoutez {7-b.length} numéro{b.length===6?'':'s'} pour comparer les gains à 2 € par grille.</p>:<>
      <p>{rows.length} tirage{rows.length===1?'':'s'} pour chaque grille. Les mises sont déduites du bilan net.</p>
      <table className="lab-metrics"><thead><tr><th>Simulation</th><th>Grille A</th><th>Grille B</th></tr></thead>
        <tbody>{(['paid','won','best','net'] as const).map((field,i)=><tr key={field}>
          <td>{['Mises','Gains bruts','Meilleur gain','Bilan net'][i]}</td>
          {results.map((r,j)=><td key={j} className={field==='net'?(r.net<0?'negative':'positive'):''}>{formatMoney(r[field])}</td>)}
        </tr>)}</tbody>
      </table>
      <p className="lab-hint">{results[0].net===results[1].net?'Même bilan net sur cette période.':'Écart de bilan net de '+formatMoney(Math.abs(results[0].net-results[1].net))+' en faveur de la grille '+(results[0].net>results[1].net?'A':'B')+'.'}</p>
    </>}
  </div>;
}

export default function AmigoLab({onGenerate,generationRequest,period,vip,draws,chosen,setChosen,onTest,selectPeriod}:Props){
  const [mode,setMode]=useState<Mode>(vip?'profile':'generate');
  useEffect(()=>{if(!vip)setMode('generate')},[generationRequest,vip]);
  const [draft,setDraft]=useState<string|null>(null);
  const [scope,setScope]=useState<'any'|'blue'|'yellow'>('any');
  const [limit,setLimit]=useState(5);
  const [second,setSecond]=useState('');
  const [example,setExample]=useState<AmigoResult|undefined>();
  const valid=useMemo(()=>cleanDraws(draws),[draws]);
  const origin=mode!=='find'&&draft===null&&!chosen.length?(mode==='compare'&&example?example:valid[0]):undefined;
  const text=draft??(origin?.blueBalls??chosen).map(pad).join(' ');
  const numbers=useMemo(()=>parsePicks(text),[text]);
  const samples=useMemo(()=>origin?valid.filter(r=>r.id!==origin.id):valid,[valid,origin]);
  const matches=useMemo(()=>mode==='find'&&numbers?searchPicks(numbers,valid,scope):[],[mode,valid,numbers,scope]);
  const ready=numbers?.length===7;
  const inGrid=ready&&numbers?.every(n=>chosen.includes(n));
  return <section className="draw-card amigo-lab" aria-labelledby="amigo-lab-title">
    <div className="lab-title"><div><h2 className="draw-heading" id="amigo-lab-title"><Sparkles size={20} aria-hidden/> Atelier Amigo</h2>
      <p>{valid.length} tirage{valid.length===1?'':'s'} dans la période choisie</p></div>
      <div className="lab-options" role="group" aria-label="Analyses disponibles">
        {options.map(([id,label,Icon])=><button type="button" key={id} aria-pressed={mode===id} onClick={()=>{if(id==='generate'&&vip){onGenerate();return}if(id==='compare'&&!second)setExample(valid[0]);setMode(id);setLimit(5)}}><Icon size={16} aria-hidden/>{label}</button>)}
      </div>
    </div>
    {!vip&&<div hidden={mode!=='generate'}>
      <AmigoGenerator period={period} vip={false} rows={valid} chosen={chosen} onTest={onTest}
        onUse={numbers=>{setChosen(numbers);setDraft(numbers.join(' '));setMode('profile');document.getElementById('analyse')?.scrollIntoView({block:'start'})}}/>
    </div>}
    {mode!=='generate'&&<>
    <div className="lab-inputs">
      <label className="lab-field">{mode==='find'?'Chercher ensemble de 1 à 7 numéros':mode==='compare'?'Grille A':'Mes 7 numéros'}
        <input type="text" autoComplete="off" autoCorrect="off" maxLength={42} value={text} placeholder="Ex. 2 3 5 8" aria-invalid={!numbers}
          onChange={e=>{setDraft(e.target.value);setLimit(5)}}/>
      </label>
      <div className="lab-actions">
        {text&&<button type="button" className="draw-button" onClick={()=>{setDraft('');setLimit(5)}}>Effacer</button>}
        {draft!==null&&<button type="button" className="draw-button" onClick={()=>{setDraft(null);setExample(valid[0]);setLimit(5)}}>{chosen.length?'Ma sélection':'Réinitialiser'}</button>}
        {ready&&numbers&&!origin&&!inGrid&&<button type="button" className="draw-button" onClick={()=>setChosen(numbers)}><Check size={16}/>Utiliser cette grille</button>}
        {ready&&numbers&&mode==='profile'&&<button type="button" className="draw-button primary" onClick={()=>onTest({numbers,origin})}>Simuler à 2 € <ArrowRight size={16}/></button>}
      </div>
    </div>
    {origin&&<p className="lab-note">Exemple avec les sept bleus du tirage n° {origin.rankLabel} du {origin.isoDate.slice(5).split('-').reverse().join('/')}. Ce tirage est exclu des calculs.</p>}
    {!numbers?<p role="status" className="lab-warning">{badInput}</p>:mode==='find'?<>
      <div className="lab-options" role="group" aria-label="Couleur des numéros recherchés">
        {([['any','Toutes couleurs'],['blue','Bleus'],['yellow','Jaunes']] as const).map(([v,label])=><button type="button" key={v} aria-pressed={scope===v} onClick={()=>{setScope(v);setLimit(5)}}>{label}</button>)}
      </div>
      {!numbers.length?<p>Entrez vos numéros pour retrouver les tirages où ils apparaissent ensemble.</p>:scope==='yellow'&&numbers.length>5?<p className="lab-warning">Il y a cinq jaunes par tirage. Sélectionnez au maximum cinq numéros.</p>:<>
        <p role="status"><strong>{matches.length} sur {valid.length}</strong> avec tous les numéros recherchés.</p>
        {matches.slice(0,limit).map(r=><div key={r.id} className="lab-match"><span>{format(r)}</span><AmigoNumbers draw={r} selected={numbers}/></div>)}
        {limit<matches.length&&<button type="button" className="draw-button" onClick={()=>setLimit(n=>n+10)}>Voir plus de tirages <ChevronDown size={16}/></button>}
      </>}
    </>:!ready?<p>Complétez la grille avec {7-numbers.length} numéro{numbers.length===6?'':'s'} de 1 à 28.</p>:mode==='compare'?
      <Compare a={numbers} rows={samples} draft={second} setDraft={setSecond}/>:<Profile numbers={numbers} rows={samples} selectPeriod={selectPeriod}/>}
    </>}
    <p className="lab-disclaimer">{mode==='generate'?'Les contraintes sont traitées par le serveur du site.':'L’analyse de votre sélection se fait dans votre navigateur.'} Chaque tirage est indépendant. Aucun gain n’est garanti.</p>
  </section>;
}
