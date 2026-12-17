import Link from 'next/link';
import { ArrowRight,ArrowUpRight,BookOpen,Check,CodeXml,FileJson,Workflow } from 'lucide-react';
import { operation } from '@/lib/developerCatalog';
import { Copy } from './Console';

export function Title({tag,title,children}:{tag:string;title:string;children:React.ReactNode}){
  return <header className="dx-heading"><span className="dx-kicker">{tag}</span><h1>{title}</h1><p>{children}</p></header>;
}
export function Steps({items}:{items:[string,React.ReactNode][]}){
  return <ol className="dx-steps">{items.map(([name,body],index)=><li key={name}>
    <span>{String(index+1).padStart(2,'0')}</span><div><h3>{name}</h3><div>{body}</div></div>
  </li>)}</ol>;
}
export function Snippet({name,text}:{name:string;text:string}){
  return <div className="dx-snippet"><div className="dx-line"><b>{name}</b><Copy value={text}/></div>
    <pre tabIndex={0}><code>{text}</code></pre></div>;
}
export function Questions({content}:{content:[string,React.ReactNode][]}){
  return <section className="dx-faq"><h2>Questions fréquentes</h2>
    {content.map(([title,reply])=><details key={title}><summary>{title}</summary><p>{reply}</p></details>)}
  </section>;
}
export function More({ids}:{ids:string[]}){
  return <nav className="dx-more" aria-label="Ressources complémentaires">{ids.map(id=>{
    const op=operation(id);
    return <Link key={id} href={'/developpeurs/'+id}><span>{op?.title||({mcp:'Connecter un agent MCP',n8n:'Configurer n8n',comparatifs:'Comparer les API'} as Record<string,string>)[id]}</span><ArrowUpRight size={17}/></Link>
  })}</nav>;
}
export function Diagram(){
  return <div className="dx-graph" aria-label="Une requête n8n vers l’API produit une réponse JSON">
    <div><Workflow size={25}/><b>n8n</b></div>
    <svg viewBox="0 0 70 30" aria-hidden="true"><path d="M1 15H69"/><circle cx="7" cy="15" r="3"/></svg>
    <div><CodeXml size={25}/><b>API v1</b></div>
    <svg viewBox="0 0 70 30" aria-hidden="true"><path d="M1 15H69"/><circle cx="7" cy="15" r="3"/></svg>
    <div><FileJson size={25}/><b>JSON</b></div>
  </div>;
}
export function GuideLinks(){
  return <div className="dx-actions">
    <Link href="/developpeurs/n8n" className="dx-btn"><Workflow size={16}/>Guide n8n</Link>
    <Link className="dx-btn muted" href="/developpeurs/mcp"><BookOpen size={16}/>Guide MCP</Link>
  </div>;
}
export function Fact({title,text}:{title:string;text:string}){
  return <div className="dx-fact"><Check size={17}/><div><b>{title}</b><p>{text}</p></div></div>;
}
export function AccessLink(){
  return <Link href="/developpeurs#cle" className="dx-inline">Gérer ma clé <ArrowRight size={16}/></Link>;
}
