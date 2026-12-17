'use client';
import Link from 'next/link';
import { useCallback,useEffect,useRef,useState } from 'react';
import { ArrowRight,KeyRound,RefreshCw,ShieldCheck } from 'lucide-react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import { usePreferences } from '@/components/AccountPreferences';
import { trialCredits } from '@/lib/developerCatalog';
import { Copy } from './Console';

type Meter={active:boolean;used:number;limit:number;remaining:number;createdAt:string|null};
export default function Access(){
  const {ready,signedIn}=usePreferences();
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [view,setView]=useState<Meter|null>(null);
  const [credential,setCredential]=useState('');
  const [reveal,setReveal]=useState(false);
  const [pending,setPending]=useState(false);
  const [notice,setNotice]=useState('');
  const controller=useRef<AbortController|null>(null);
  const clear=useCallback(()=>{setCredential('');setReveal(false)},[]);
  const call=useCallback(async(method:'GET'|'POST'|'DELETE')=>{
    controller.current?.abort();
    const active=new AbortController();
    controller.current=active;
    setError('');setNotice('');setPending(false);setBusy(true);
    if(method!=='GET')clear();
    const timer=window.setTimeout(()=>active.abort(),18000);
    try{
      const {data}=await getSupabaseBrowser().auth.getSession();
      if(!data.session){setError('Reconnectez-vous à votre compte.');return}
      const r=await fetch('/api/developer/key',{method,cache:'no-store',credentials:'omit',
        headers:{Authorization:'Bearer '+data.session.access_token},
        signal:active.signal,redirect:'error',referrerPolicy:'no-referrer'});
      const obj=await r.json();
      if(r.status===401){setView(null);setError('Reconnectez-vous avec une adresse confirmée.');return}
      if(!r.ok||typeof obj.active!=='boolean')throw Error('request');
      if(controller.current!==active)return;
      const {active:enabled,used,remaining,limit,createdAt}=obj;
      setView({active:enabled,used,remaining,limit,createdAt});
      if(method==='POST'&&obj.key){
        if(!document.hidden)setCredential(obj.key);
        else setNotice('Clé créée pendant votre absence. Révoquez-la si vous ne l’avez pas copiée.');
      }
      if(method==='DELETE')setNotice('Clé révoquée. Votre solde reste disponible.');
      if(!enabled)clear();
    }catch{
      if(controller.current===active)setError('Accès temporairement indisponible. Actualisez le solde avant de réessayer.');
    }finally{
      window.clearTimeout(timer);
      if(controller.current===active)setBusy(false);
    }
  },[clear]);
  useEffect(()=>{
    if(ready&&signedIn)void call('GET');
    return ()=>{controller.current?.abort();controller.current=null};
  },[ready,signedIn,call]);
  useEffect(()=>{
    if(!credential)return;
    const timeout=window.setTimeout(clear,90000);
    window.addEventListener('pagehide',clear);
    return ()=>{window.clearTimeout(timeout);window.removeEventListener('pagehide',clear)};
  },[credential,clear]);
  return <section className="dx-access" id="cle" aria-labelledby="access-title">
    <div>
      <span className="dx-kicker"><KeyRound size={15}/> Clé développeur</span>
      <h2 id="access-title">{trialCredits} crédits d’essai</h2>
      <p>Un seul solde pour REST, MCP et n8n. Chaque réponse non vide d’un outil avec clé coûte un crédit. Les erreurs et les listes vides sont gratuites.</p>
      <p>Essai unique par profil, sans carte bancaire. Aucun renouvellement automatique. Les abonnements VIP du site restent séparés.</p>
    </div>
    <div className="dx-meter">
      {!ready?<p>Vérification du compte…</p>:!signedIn?<><ShieldCheck size={26}/><h3>Utiliser les données publiées</h3>
        <p>Connectez-vous avec une adresse confirmée pour créer votre clé personnelle.</p>
        <Link className="dx-btn" href="/client">Ouvrir mon espace <ArrowRight size={16}/></Link>
      </>:<>
        <div className="dx-line"><b>{view?view.remaining+' / '+view.limit+' crédits disponibles':'Mon solde'}</b>
          <button type="button" className="dx-copy" disabled={busy} onClick={()=>call('GET')} aria-label="Actualiser le solde"><RefreshCw size={17}/></button>
        </div>
        {view&&<><progress value={view.remaining} max={view.limit} aria-label="Solde des crédits"/>
          {view.active?<><p>Clé active. Elle ne s’affiche qu’à sa création. En cas de perte, révoquez-la puis créez-en une autre.</p>
            {credential&&<div className="dx-secret">
              <strong>Copiez maintenant votre clé</strong>
              <p>Elle disparaît après 90 secondes ou dès que vous quittez la page. Gardez-la dans votre gestionnaire de secrets.</p>
              {reveal&&<input aria-label="Clé à conserver" type="text" readOnly value={credential} autoComplete="off" spellCheck={false} onFocus={e=>e.currentTarget.select()}/>}
              <div className="dx-line"><Copy value={credential} label="Copier la clé"/>
                <button className="dx-copy" type="button" onClick={()=>setReveal(v=>!v)}>{reveal?'Masquer':'Afficher'}</button>
                <button className="dx-copy" type="button" onClick={clear}>Fermer</button></div>
            </div>}
            {pending?<div><p>Les applications utilisant cette clé perdront leur accès. Le solde sera conservé.</p>
              <div className="dx-run"><button type="button" className="dx-btn danger" disabled={busy} onClick={()=>call('DELETE')}>Confirmer la révocation</button>
                <button type="button" className="dx-copy" onClick={()=>setPending(false)}>Annuler</button></div></div>:
              <button type="button" className="dx-copy warning" disabled={busy} onClick={()=>setPending(true)}>Révoquer la clé</button>}
          </>:view.remaining>0?<button type="button" disabled={busy} className="dx-btn" onClick={()=>call('POST')}><KeyRound size={16}/>Créer ma clé</button>:null}
          {!view.remaining&&<p>Essai terminé. Les trois outils sans clé restent ouverts. <Link href="/support">Demander plus de volume</Link></p>}
        </>}
        <p role="status">{busy?'Chargement…':notice}</p>
        {error&&<p role="alert">{error}</p>}
      </>}
    </div>
  </section>;
}
