import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight } from 'lucide-react';
import { buildRouteMetadata } from '@/lib/seo';
import { operations,operation,mcpName } from '@/lib/developerCatalog';
import Console,{ N8nDownload } from '@/components/developpeurs/Console';
import { AccessLink,More,Questions,Title } from '@/components/developpeurs/Blocks';

type Route={params:Promise<{outil:string}>};
export const dynamicParams=false;
export function generateStaticParams(){return operations.map(o=>({outil:o.id}))}
export async function generateMetadata({params}:Route){
  const op=operation((await params).outil);
  if(!op)notFound();
  return buildRouteMetadata({path:'/developpeurs/'+op.id,title:'API · '+op.title+' avec n8n et MCP',description:op.intro+' Exemples JSON, cURL, Node.js et téléchargement pour n8n.'});
}
const returnFields:Record<string,string>={
  sports:'items contient un identifiant par discipline, le libellé et le nombre de ligues. updatedAt donne la date de synchronisation du registre.',
  leagues:'Chaque élément de items contient sport, league, name, country, season et teams. Utilisez league pour la liste des équipes.',
  teams:'Retrouvez league, season et une liste items contenant le nom complet et, si disponible, le nom court de chaque club.',
  fixtures:'Les champs date et timezone situent le calendrier. items donne home, away, league, time, live et status pour chaque rencontre disponible.',
  form:'games compte les rencontres. wins, draws et losses détaillent le bilan. meanMargin mesure l’écart moyen. index est exprimé sur 100.',
  compare:'Les objets a et b contiennent chacun le bilan et l’indice brut. Une différence positive indique un indice supérieur pour la série a.',
  model:'Chaque série expose index, rawIndex, meanMargin et games. La différence compare les deux indices pondérés. Le modèle a pour identifiant lcs-form-v1.',
  turf:'Chaque course dans items fournit id, track, name, startsAt en UTC, discipline, distance et runners. Les données manquantes peuvent être nulles.',
  lotofoot:'Les éléments de items indiquent number, format, date et combination. Le format précise le nombre de signes attendus.',
  lottery:'Le champ date reprend le libellé fourni par la source. Pour Amigo, drawnAt donne aussi l’instant UTC. Les listes de numéros dépendent du jeu.',
  'amigo-profile':'sum, even, low, spread et consecutive décrivent la grille. clusterSize mesure la taille du groupe le plus proche. distribution donne la taille des groupes.',
  'amigo-simulate':'Les montants paid, won et net sont en euros. Chaque élément de items indique le tirage, son heure, les correspondances et le montant simulé.'
};
export default async function OperationPage({params}:Route){
  const op=operation((await params).outil);
  if(!op)notFound();
  const related=operations.filter(o=>o.id!==op.id&&o.category===op.category).slice(0,2).map(o=>o.id);
  return <>
    <div className="dx-split">
      <div>
        <Title tag={op.category+' / '+(op.paid?'1 crédit':'Sans clé')} title={op.title}>{op.intro}</Title>
        <div className="dx-actions"><N8nDownload id={op.id}/>{op.paid?<AccessLink/>:<Link className="dx-inline" href="/developpeurs/n8n">Guide n8n <ArrowRight size={16}/></Link>}</div>
        <p className="dx-fine">{op.caveat}</p>
      </div>
      <Console fixed={op.id}/>
    </div>
    <div className="dx-doc">
      <h2>Comment utiliser cette requête</h2><p>{op.usage}</p>
      <h2>Paramètres JSON</h2>
      {Object.keys(op.schema.properties??{}).length?<dl className="dx-fields">{Object.entries(op.schema.properties??{}).map(([field,s])=>
        <div key={field}><dt><code>{field}</code> · {op.schema.required?.includes(field)?'requis':'facultatif'}</dt>
          <dd>{s.description}{s.enum?' Valeurs possibles '+s.enum.join(', ')+'.':''}</dd></div>)}</dl>:<p>Envoyez un objet vide <code>{'{}'}</code>. Aucun filtre n’est nécessaire.</p>}
      <h2>Lire la réponse</h2>
      <p>Les résultats se trouvent dans <code>data</code>. {returnFields[op.id]}</p>
      <p>Les champs <code>source</code>, <code>checkedAt</code> et <code>credits.charged</code> permettent de contrôler la provenance, la date de lecture et le coût de l’appel.</p>
    </div>
    <Questions content={[
      ['Comment appeler cet outil depuis un agent IA ?',<>Utilisez <code>{mcpName(op.id)}</code> avec les mêmes arguments JSON. Le <Link href="/developpeurs/mcp">guide MCP</Link> détaille la connexion.</>],
      ['Comment le crédit est-il compté ?',op.paid?'Une réponse avec un résultat consomme un crédit du profil. Les erreurs et listes vides ne sont pas débitées.':'Aucune clé et aucun crédit ne sont requis. Une limite de fréquence protège la disponibilité du service.'],
      ['Comment importer la requête dans n8n ?',<>Téléchargez le fichier de cette page et choisissez l’import depuis un fichier dans l’éditeur. {op.paid?'Sélectionnez ensuite votre identifiant Bearer Auth dans le nœud HTTP Request.':'Le nœud peut être testé directement.'}</>]
    ]}/>
    <More ids={[...related,'n8n','mcp']}/>
  </>;
}
