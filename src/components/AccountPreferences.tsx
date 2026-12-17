'use client';

import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import { amigoPeriods, validNumbers, type AmigoPeriod } from '@/lib/amigoSimulation';

const skins = [
  ['auto', 'Par rubrique'], ['ocean', 'Océan'], ['plum', 'Prune'], ['plain', 'Uni']
] as const;
type Theme = 'dark' | 'light';
type Skin = (typeof skins)[number][0];
type View = { theme:Theme; skin:Skin; chosen:number[]; period:AmigoPeriod; remember:boolean };
type Snapshot = { key:string; prefs:View; saved:boolean };
type Prefs = View & {
  ready:boolean; signedIn:boolean; saved:boolean; key:string;
  changeTheme:(v:Theme)=>void; setSkin:(v:Skin)=>void;
  setPeriod:(v:AmigoPeriod)=>void; setChosen:(v:number[])=>void;
  setRemember:(v:boolean)=>void; clear:()=>void;
};
const Context = createContext<Prefs|null>(null);
const prefix = 'lcs.view.2.';
const guest = prefix+'guest';
const maxAge = 30*24*60*60*1000;
const defaults:View = {theme:'dark',skin:'auto',chosen:[],period:'24h',remember:false};
const isMember = (k:string) => !!k && k!==guest;
function parseView(v:Partial<View>, member:boolean):View {
  const remember = member && v.remember===true;
  return {
    theme:v.theme==='light'?'light':'dark',
    skin:skins.find(([id])=>v.skin===id)?.[0]??'auto',
    period:member ? amigoPeriods.find(([id])=>v.period===id)?.[0]??'24h':'24h',
    remember,
    chosen:remember && Array.isArray(v.chosen) && v.chosen.length<=7 && validNumbers(v.chosen,v.chosen.length) ? v.chosen : [],
  };
}
function read(key:string):Snapshot {
  const initial = {key,prefs:defaults,saved:true};
  try {
    const raw=localStorage.getItem(key);
    if(!raw) {
      if(key===guest && localStorage.getItem('lcs_theme')==='light') {
        return {...initial,prefs:{...defaults,theme:'light'}};
      }
      return initial;
    }
    const data=raw.length<=600 ? JSON.parse(raw) : null;
    const age=Date.now()-data?.updated;
    if(data?.prefs && Number.isFinite(age) && age>=0 && age<maxAge) {
      return {key,prefs:parseView(data.prefs,isMember(key)),saved:true};
    }
    localStorage.removeItem(key);
    return initial;
  } catch { return {...initial,saved:false} }
}
export function AccountPreferences({children}:{children:ReactNode}) {
  const pathname=usePathname();
  const [snapshot,setSnapshot]=useState<Snapshot>({key:'',prefs:defaults,saved:true});
  const current=useRef(snapshot);
  const {key,prefs,saved}=snapshot;
  useEffect(()=>{
    let live=true;
    let owner:string|undefined;
    let sequence=0;
    function open(id:string) {
      if(!live||owner===id)return;
      owner=id;
      const ticket=++sequence;
      const swap=(value:Snapshot)=>{ current.current=value; setSnapshot(value) };
      if(!id){swap(read(guest));return}
      // Drop the previous view before resolving the next private browser namespace.
      swap({key:'',prefs:defaults,saved:true});
      const isolated=()=>{if(live&&sequence===ticket)swap({key:'memory-'+ticket,prefs:defaults,saved:false})};
      if(!globalThis.crypto?.subtle){isolated();return}
      crypto.subtle.digest('SHA-256',new TextEncoder().encode(prefix+id)).then(bytes=>{
        if(!live||sequence!==ticket)return;
        const hash=Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
        swap(read(prefix+hash));
      },isolated);
    }
    function sync(e:StorageEvent) {
      const currentKey=current.current.key;
      if(currentKey.startsWith(prefix)&&(e.key===currentKey||e.key===null)){
        current.current=read(currentKey);
        setSnapshot(current.current);
      }
    }
    let unsubscribe:(()=>void)|undefined;
    window.addEventListener('storage',sync);
    try {
      const auth=getSupabaseBrowser().auth;
      const {data}=auth.onAuthStateChange((_event,session)=>open(session?.user.id??''));
      unsubscribe=()=>data.subscription.unsubscribe();
      auth.getSession().then(({data})=>{if(owner===undefined)open(data.session?.user.id??'')},()=>{if(owner===undefined)open('')});
    } catch {open('')}
    return ()=>{live=false;unsubscribe?.();window.removeEventListener('storage',sync)};
  },[]);
  useEffect(()=>{
    const root=document.documentElement;
    root.classList.toggle('light',prefs.theme==='light');
    root.classList.toggle('dark',prefs.theme==='dark');
    root.dataset.skin=prefs.skin;
    root.dataset.section=pathname.split('/')[1]||'accueil';
  },[prefs.theme,prefs.skin,pathname]);
  const change=useCallback((patch:Partial<View>|null)=>{
    if(!key||current.current.key!==key)return;
    const next=patch?{...current.current.prefs,...patch}:defaults;
    let ok=key.startsWith(prefix);
    if(ok){
      try {
        if(patch)localStorage.setItem(key,JSON.stringify({updated:Date.now(),prefs:parseView(next,isMember(key))}));
        else localStorage.removeItem(key);
        if(key===guest)localStorage.removeItem('lcs_theme');
      } catch {ok=false}
    }
    current.current={key,prefs:next,saved:ok};
    setSnapshot(current.current);
  },[key]);
  const actions=useMemo(()=>({
    setPeriod:(period:AmigoPeriod)=>change({period}),
    setChosen:(chosen:number[])=>change({chosen}),
    setSkin:(skin:Skin)=>change({skin}),
    changeTheme:(theme:Theme)=>change({theme}),
    setRemember:(remember:boolean)=>change({remember}),
    clear:()=>change(null),
  }),[change]);
  const value=useMemo(()=>({...prefs,...actions,key,saved,ready:!!key,signedIn:isMember(key)}),[prefs,actions,key,saved]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export function usePreferences(){
  const prefs=useContext(Context);
  if(!prefs)throw new Error('Préférences indisponibles');
  return prefs;
}
export function AccountView({children}:{children:ReactNode}) {
  const {key}=usePreferences();
  return <Fragment key={key||guest}>{children}</Fragment>;
}
export function ProfileAppearance() {
  const {skin,setSkin,clear,signedIn,saved,remember,setRemember}=usePreferences();
  const [message,setMessage]=useState('');
  if(!signedIn)return null;
  return <section className="lcs-look" aria-label="Personnalisation du profil">
    <fieldset>
      <legend>Arrière-plan du site</legend>
      <div>{skins.map(([id,label])=><button type="button" key={id} aria-pressed={id===skin} onClick={()=>{setSkin(id);setMessage('Fond mis à jour.')}}>
        <span data-color={id} aria-hidden="true"/>{label}
      </button>)}</div>
    </fieldset>
    <p>Le thème, le fond et la période Amigo sont propres à ce profil sur cet appareil. Ces réglages expirent après 30 jours sans modification.</p>
    <label><input type="checkbox" checked={remember} onChange={e=>{setRemember(e.target.checked);setMessage(e.target.checked?'Grille mémorisée sur cet appareil.':'Grille retirée du cache.')}}/>Conserver aussi ma grille Amigo sur cet appareil</label>
    <p>Sur un appareil partagé, laissez cette case décochée.</p>
    <button className="lcs-reset" type="button" onClick={()=>{clear();setMessage('Cache de ce profil effacé.')}}>Effacer le cache de mon profil</button>
    <small role="status">{!saved?'Stockage indisponible. Réglages temporaires uniquement.':message}</small>
  </section>;
}
