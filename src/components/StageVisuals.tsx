'use client';

import { useEffect, useState, type RefObject } from 'react';
import { Pause, Play } from 'lucide-react';

export type Scene = 'foot'|'lotofoot'|'live'|'arene'|'loto'|'euromillions'|'keno'|'amigo';

// Visibility is shared by the whole group. There is no animation timer or render loop in React.
export function useStage(ref:RefObject<HTMLDivElement|null>){
  const [paused,setPaused] = useState(false);
  const [quiet,setQuiet] = useState(false);
  useEffect(()=>{
    const root=ref.current;
    if(!root)return;
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    const save=Boolean((navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData);
    const change=()=>setQuiet(reduced.matches||save);
    const visible=()=>root.toggleAttribute('data-away',document.hidden);
    change();visible();
    reduced.addEventListener('change',change);
    document.addEventListener('visibilitychange',visible);
    const observer=typeof IntersectionObserver!=='undefined'?new IntersectionObserver(entries=>{
      entries.forEach(entry=>entry.target.toggleAttribute('data-onstage',entry.isIntersecting));
    },{threshold:0.01}):null;
    root.querySelectorAll('[data-stage]').forEach(node=>observer?observer.observe(node):node.toggleAttribute('data-onstage',true));
    return ()=>{ observer?.disconnect();reduced.removeEventListener('change',change);document.removeEventListener('visibilitychange',visible) };
  },[ref]);
  return {paused,quiet,toggle:()=>setPaused(p=>!p)};
}

export function FinishLine({paused,quiet,toggle}:{paused:boolean;quiet:boolean;toggle:()=>void}){
  return <>
    <div className="lcs-track" aria-hidden="true">
      <div className="lcs-distance"/>
      <span className="lcs-rail"/>
      <div className="lcs-runner">
        <span className="lcs-speed"/><span className="lcs-sprite"/>
        <i/><i/><i/>
      </div>
      <span className="lcs-post"/>
    </div>
    {!quiet&&<button type="button" className="lcs-toggle" onClick={toggle}
      aria-label={paused?'Relancer les animations':'Mettre les animations en pause'} title={paused?'Relancer les animations':'Mettre les animations en pause'}>
      {paused?<Play size={16} aria-hidden/>:<Pause size={16} aria-hidden/>}
    </button>}
  </>;
}

function Orb({x,y,c,r=13}:{x:number;y:number;c:string;r?:number}){
  return <g transform={'translate('+x+' '+y+')'}>
    <g className="lcs-orb"><circle cy="2" r={r} fill="#071325" opacity=".66"/>
      <circle r={r} fill={c}/><path d={'M-'+r+' 0A'+r+' '+r+' 0 0 0 '+r+' 0Q0 '+(r*.88)+' -'+r+' 0'} fill="#0b2452" opacity=".3"/>
      <ellipse cx="-4" cy="-6" rx="4" ry="2.2" fill="white" opacity=".74" transform="rotate(-25 -4 -6)"/>
      <circle r={r*.37} fill="#fff" opacity=".85"/>
    </g>
  </g>;
}

export function GameScene({name}:{name:Scene}){
  return <svg viewBox="0 0 94 58" focusable="false" aria-hidden="true" className={'lcs-scene lcs-'+name}>
    {name==='foot'?<>
      <path d="M0 49Q45 30 94 45V58H0Z" fill="#18705b"/><path d="M0 54L65 40L93 48M61 40V18L84 21V43M66 21L66 39M72 21V40M78 21V41M62 27L84 29M62 33L84 35" stroke="#92efd4" strokeWidth="1.2" opacity=".81" fill="none"/>
      <ellipse className="lcs-shadow" cx="34" cy="49" rx="16" ry="2.6" fill="#051c28" opacity=".54"/>
      <g className="lcs-kick"><g className="lcs-roll"><circle cx="33" cy="29" r="17" fill="#edfff8"/>
        <path d="M33 21L41 27L38 36H28L25 27Z M18 22L24 15L29 14L27 19L22 23ZM44 16L49 23L45 22L40 17ZM49 31L46 39L39 45L40 39L44 33ZM20 36L25 39L26 44L20 40ZM16 25L19 30L17 35Z" fill="#0a2335"/>
        <path d="M27 29L21 22M35 24L41 17M39 32L45 34M30 33L25 40" stroke="#0a2335" fill="none" strokeWidth="1.4"/>
      </g></g>
    </>:name==='lotofoot'?<g transform="rotate(-9 47 29)">
      <rect x="22" y="6" width="50" height="46" rx="5" fill="#fff0d0"/><rect x="22" y="6" width="50" height="11" rx="3" fill="#ffae49"/>
      <path d="M30 12H46M61 12H65" stroke="#7e461a" strokeWidth="2" strokeLinecap="round"/>
      {[0,1,2].map(i=><g key={i} transform={'translate('+(i*14)+' 0)'}>
        <rect x="28" y="21" width="10" height="10" rx="2" fill="#dcb684"/><rect x="28" y="36" width="10" height="10" rx="2" fill="#dcb684"/>
      </g>)}
      <path className="lcs-mark" pathLength="1" d="M29 25L33 29L40 20M56 40L60 44L68 34" stroke="#135d56" strokeLinecap="round" strokeWidth="3.5" fill="none"/>
    </g>:name==='live'?<>
      <path d="M15 20Q15 13 22 13H72Q79 13 79 20V37Q79 44 72 44H38L26 52V44H22Q15 44 15 37Z" fill="#22539c"/>
      {[9,16,24,13,20,10,6].map((h,i)=><rect key={h} className="lcs-bar" style={{animationDelay:-i*.18+'s'}} y={29-h/2} x={24+7*i} rx="2" height={h} width="4" fill={i===2?'#63ffe0':'#b0e5ff'}/>)}
      <circle cx="75" cy="13" r="6" fill="#ff696d" stroke="#111d32" strokeWidth="2"/>
    </>:name==='arene'?<>
      <path d="M36 15H20Q21 34 39 34M58 15H74Q73 34 55 34" stroke="#ffb849" strokeWidth="5" fill="none"/>
      <path d="M31 9H63Q64 31 50 36V43H58V48H36V43H44V36Q30 32 31 9" fill="#ffce69"/>
      <path d="M33 11H39Q39 29 44 32Q34 28 33 11" fill="#fff2b0"/>
      <path d="M34 50H60" stroke="#ffae49" strokeWidth="4" strokeLinecap="round"/><path className="lcs-stars" d="M72 1L74 9L82 11L74 13L72 21L70 13L62 11L70 9Z" fill="#fff9cd"/>
    </>:name==='keno'?<>
      {[...Array(15)].map((_,i)=><rect key={i} x={15+(i%5)*13} y={10+Math.floor(i/5)*13} width="11" height="11" rx="3" className={[0,4,7,10,14].includes(i)?'lcs-diode':''} style={{animationDelay:-i*.21+'s'}} fill={[0,4,7,10,14].includes(i)?'#ffc565':'#9855e1'}/>)}
    </>:name==='euromillions'?<>
      <Orb x={39} y={31} r={18} c="#3987ff"/>
      <path className="lcs-stars" d="M64 5L68 17L81 18L71 26L74 38L64 31L53 38L56 25L47 18L60 17Z" fill="#ffd257"/>
      <path d="M18 10L20 16L26 18L20 20L18 26L16 20L10 18L16 16Z" fill="#fff1ba"/>
    </>:name==='amigo'?<>
      <Orb x={30} y={32} r={15} c="#4ab7ff"/><Orb x={62} y={32} r={15} c="#ffc343"/><Orb x={46} y={20} r={12} c="#3185fb"/>
    </>:<>
      <Orb x={27} y={34} r={13} c="#ff6574"/><Orb x={66} y={34} r={13} c="#6adaed"/><Orb x={47} y={22} r={16} c="#fa4559"/>
    </>}
  </svg>;
}
