import Link from 'next/link';
import { notFound } from 'next/navigation';
import { buildRouteMetadata } from '@/lib/seo';
import { comparisons } from '@/lib/developerComparisons';
import { More,Questions,Title } from '@/components/developpeurs/Blocks';

type Route={params:Promise<{service:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return comparisons.map(row=>({service:row.slug}))}
async function provider(params:Route['params']){
  const slug=(await params).service;
  const row=comparisons.find(c=>c.slug===slug);
  if(!row)notFound();
  return row;
}
export async function generateMetadata({params}:Route){
 const c=await provider(params);
 return buildRouteMetadata({path:'/developpeurs/comparatifs/'+c.slug,title:'Le Coup Sûr vs '+c.name+' · Comparatif API',description:c.use+' ? Comparez les conditions d’essai, les quotas et les outils disponibles.'});
}
export default async function CompareOne({params}:Route){
 const c=await provider(params);
 return <>
  <Title tag="Comparatif API" title={'Le Coup Sûr vs '+c.name}>{c.use} est votre priorité ? Commencez par examiner {c.name}. Pour analyser une série de scores en JSON, essayez Le Coup Sûr sans clé.</Title>
  <div className="dx-table"><table>
   <caption>Comparaison des usages et des tarifs au 17 décembre 2026</caption>
   <thead><tr><th scope="col">Critère</th><th scope="col">Le Coup Sûr</th><th scope="col">{c.name}</th></tr></thead>
   <tbody>
     <tr><th scope="row">Usage</th><td>Analyse de scores, programmes publics et tirages, avec exemples n8n et serveur MCP.</td><td>{c.use}.</td></tr>
     <tr><th scope="row">Essai</th><td>Trois outils sans clé et 20 crédits uniques par profil.</td><td>{c.free}</td></tr>
     <tr><th scope="row">Tarifs</th><td>Essai gratuit. Aucun forfait API payant en libre-service.</td><td>{c.price}</td></tr>
   </tbody>
  </table></div>
  <p className="dx-fine">Source consultée le 17 décembre 2026 — <a href={c.href} rel="noreferrer">tarifs officiels de {c.name}</a>. Les conditions et taxes peuvent évoluer.</p>
  <div className="dx-doc">
    <h2>Quand choisir {c.name}</h2><p>{c.edge}</p>
    <h2>Quand utiliser Le Coup Sûr</h2><p>{c.ours}</p>
    <h2>Un test avant de choisir</h2><p>{c.test}</p>
    <p><Link href={'/developpeurs/'+c.tool}>Consulter la requête {c.tool}</Link></p>
  </div>
  <Questions content={[
    [c.question,c.answer],
    ['Les crédits d’essai sont-ils mensuels ?','Les 20 crédits Le Coup Sûr sont attribués une fois au profil. Recréer la clé conserve le solde. Les limites des autres services sont celles de leur formule.'],
    ['Peut-on associer deux fournisseurs dans n8n ?','Oui, gardez des identifiants séparés. Vérifiez les conditions de réutilisation et les unités des scores avant d’associer deux jeux de données.']
  ]}/>
  <More ids={['comparatifs','n8n','mcp']}/>
 </>;
}
