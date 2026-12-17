'use client';

import { useMemo,useRef,useState } from 'react';
import { ArrowDownToLine,ArrowRight,Check,Clipboard,Play,RotateCcw } from 'lucide-react';
import Link from 'next/link';
import { apiBase,operation,operations } from '@/lib/developerCatalog';

export function Copy({value,label='Copier'}:{value:string;label?:string}){
  const [status,setStatus]=useState('');
  async function copy(){
    try{await navigator.clipboard.writeText(value);setStatus('Copié')}
    catch{setStatus('Copie indisponible')}
    window.setTimeout(()=>setStatus(''),2400);
  }
  return <button type="button" className="dx-copy" onClick={copy} aria-live="polite">
    {status==='Copié'?<Check size={15}/>:<Clipboard size={15}/>}{status||label}
  </button>;
}
export function N8nDownload({id,label='Télécharger le nœud n8n'}:{id:string;label?:string}){
  return <a className="dx-btn muted" href={'/developpeurs/n8n/'+id+'.json'} download><ArrowDownToLine size={16}/>{label}</a>;
}
const languages=['JSON','cURL','Node.js'] as const;
const names:Record<string,string>={sports:'Sports',form:'Forme',compare:'Comparer'};
function format(value:unknown){
  return JSON.stringify(value,null,2).replace(/\{\n\s+"scored": (\d+),\n\s+"conceded": (\d+)\n\s+\}/g,'{"scored":$1,"conceded":$2}');
}
function sample(id:string) {
  const op=operation(id)!;
  return format(op.example);
}
function expression(id:string,input:string,language:string,paid:boolean) {
  const url=apiBase+'/api/v1/'+id;
  if(language==='JSON')return input;
  try{input=format(JSON.parse(input))}
  catch{return 'Corrigez la saisie dans l’onglet JSON avant de copier cette requête.'}
  if(language==='cURL'){
    const auth=paid?'  -H "Authorization: Bearer $LCS_KEY" \\\n':'';
    return "curl -sS -X POST '"+url+"' \\\n"+auth+"  -H 'Content-Type: application/json' \\\n  --data '"+input.replaceAll("'","'\\''")+"'";
  }
  const auth=paid?",\n    Authorization: 'Bearer ' + process.env.LCS_KEY":'';
  return "const response = await fetch('"+url+"', {\n  method: 'POST',\n  headers: {\n    'Content-Type': 'application/json'"+auth+"\n  },\n  body: JSON.stringify("+input+")\n});\nconst result = await response.json();\nif (!response.ok) throw Error(result.error.message);\nconsole.log(result.data);";
}
export default function Console({fixed}:{fixed?:string}){
  const [id,setId]=useState(fixed??'form');
  const op=operation(id)!;
  const [input,setInput]=useState(()=>sample(id));
  const [lang,setLang]=useState<typeof languages[number]>(op.paid?'cURL':'JSON');
  const [busy,setBusy]=useState(false);
  const [reply,setReply]=useState('');
  const [summary,setSummary]=useState('');
  const [error,setError]=useState('');
  const [code,setCode]=useState<number|null>(null);
  const area=useRef<HTMLTextAreaElement>(null);
  const formatted=useMemo(()=>expression(id,input,lang,op.paid),[id,input,lang,op.paid]);
  function reset(next:string){
    setId(next);setInput(sample(next));setReply('');setSummary('');setCode(null);setError('');
    if(!fixed)setLang('JSON');
  }
  async function run(){
    if(op.paid||busy)return;
    setError('');setSummary('');setReply('');setCode(null);
    let value;
    try{value=JSON.parse(input)}
    catch{setError('JSON invalide. Vérifiez les virgules et les accolades.');setLang('JSON');area.current?.focus();return}
    setBusy(true);
    try{
      const response=await fetch('/api/v1/'+id,{method:'POST',credentials:'omit',
        headers:{'Content-Type':'application/json'},cache:'no-store',body:JSON.stringify(value),signal:AbortSignal.timeout(18000)});
      const output=await response.json();
      setCode(response.status);
      if(!response.ok){setError(output?.error?.message||'Requête refusée.');return}
      setReply(format(output));
      if(id==='form')setSummary(output.data.wins+' V · '+output.data.draws+' N · '+output.data.losses+' D   /   Indice '+Number(output.data.index).toLocaleString('fr-FR')+' sur 100');
      if(id==='compare')setSummary('A   '+Number(output.data.a.index).toLocaleString('fr-FR')+'     ·     B   '+Number(output.data.b.index).toLocaleString('fr-FR')+'     ·     Écart   '+Number(output.data.difference).toLocaleString('fr-FR'));
      if(id==='sports')setSummary(output.data.items.map((row:{name:string})=>row.name).join(' · '));
    }catch{setError('Réponse indisponible. Relancez le test dans un instant.')}
    finally{setBusy(false)}
  }
  return <section className="dx-console" aria-label="Console de requêtes" id="essai">
    {!fixed&&<div className="dx-switch" role="group" aria-label="Tests sans clé">
      {operations.filter(o=>!o.paid).map(o=><button type="button" key={o.id} aria-pressed={id===o.id} disabled={busy} onClick={()=>reset(o.id)}>{names[o.id]}</button>)}
    </div>}
    <div className="dx-address"><b>POST</b><code>/api/v1/{id}</code><span>{op.paid?'1 crédit':'Sans clé'}</span></div>
    <div className="dx-line"><div className="dx-lang" role="group" aria-label="Langage">
      {languages.map(l=><button key={l} type="button" aria-pressed={l===lang} onClick={()=>setLang(l)}>{l}</button>)}
    </div><Copy value={formatted}/></div>
    {lang==='JSON'&&!op.paid?
      <textarea ref={area} autoComplete="off" aria-label="Paramètres JSON de démonstration" spellCheck={false} rows={id==='sports'?3:9}
        value={input} disabled={busy} maxLength={8192} onChange={event=>{setInput(event.target.value);setError('');setReply('');setCode(null);setSummary('')}}/>
      :<pre className="dx-example" tabIndex={0}><code>{formatted}</code></pre>}
    {op.paid?<div className="dx-run">
      <Link href="/developpeurs#cle" className="dx-btn">Gérer ma clé <ArrowRight size={16}/></Link>
      <N8nDownload id={id} label="n8n"/>
    </div>:<div className="dx-run">
      <button type="button" className="dx-btn" onClick={run} disabled={busy}><Play size={16}/>{busy?'Calcul en cours…':'Exécuter le test'}</button>
      <button type="button" className="dx-copy" disabled={busy} onClick={()=>reset(id)}><RotateCcw size={14}/>Réinitialiser</button>
    </div>}
    <p className="dx-note">{op.paid?'Définissez LCS_KEY dans l’environnement de votre serveur. Ne mettez aucune clé dans le corps JSON.':
      id==='sports'?'Le catalogue chargé provient du registre du site.':'Scores d’exemple modifiables, du plus ancien au plus récent. Utilisez uniquement des scores anonymes.'}</p>
    <div role="status" className="dx-feedback">{error?<p role="alert">{code&&code+' · '}{error}</p>:summary&&<p><b>{code} OK</b> {summary}</p>}</div>
    {reply&&<details className="dx-response"><summary>Afficher la réponse JSON</summary><Copy value={reply} label="Copier la réponse"/><pre tabIndex={0}>{reply}</pre></details>}
  </section>;
}
