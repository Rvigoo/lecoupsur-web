import Link from 'next/link';
import { buildRouteMetadata } from '@/lib/seo';
import { apiBase,mcpName,operations } from '@/lib/developerCatalog';
import { AccessLink,More,Questions,Snippet,Steps,Title } from '@/components/developpeurs/Blocks';

const url=apiBase+'/api/mcp';
export const metadata=buildRouteMetadata({path:'/developpeurs/mcp',title:'Serveur MCP sport, Turf et loterie · Le Coup Sûr',
  description:'Connectez un agent compatible MCP aux outils de forme, calendriers et tirages. Adresse du serveur, authentification, test sans clé et liste des fonctions.'});
const example=JSON.stringify({name:'lecoupsur_form',arguments:operations.find(op=>op.id==='form')!.example},null,2);
export default function McpDocs(){
  return <>
    <div className="dx-split">
      <Title tag="Model Context Protocol" title="Les données sportives dans votre agent">Connectez un client qui accepte un serveur MCP distant en Streamable HTTP. Les outils de découverte et de forme fonctionnent sans clé.</Title>
      <Snippet name="URL du serveur" text={url}/>
    </div>
    <div className="dx-doc">
      <h2>Configurer le client</h2>
      <Steps items={[
        ['Ajouter un serveur distant',<>Nommez-le Le Coup Sûr, choisissez le transport Streamable HTTP et utilisez l’adresse ci-dessus. Le serveur répond en JSON à des requêtes POST. Une visite directe par le navigateur renvoie le statut 405.</>],
        ['Lister les outils',<>Demandez au client d’actualiser <code>tools/list</code>. Essayez <code>lecoupsur_sports</code> avec un objet vide. Vous devez obtenir les sports et le nombre de ligues synchronisées.</>],
        ['Autoriser les outils à crédit',<>Ajoutez votre clé au gestionnaire de secrets du client comme jeton Bearer sur ce serveur uniquement. Ne l’insérez jamais dans les arguments ou le message envoyé au modèle. <AccessLink/></>],
        ['Maîtriser les appels',<>Vérifiez les appels à crédit avant leur exécution. Le solde est partagé avec l’API REST et n8n. Une nouvelle exécution réussie peut consommer un autre crédit.</>]
      ]}/>
      <h2>Exemple sans clé</h2>
      <p>Dans un client MCP, sélectionnez l’outil de forme et utilisez les arguments suivants. Il s’agit de scores d’exemple.</p>
      <Snippet name="Paramètres de tools/call" text={example}/>
      <p>Recherchez <code>structuredContent.data.index</code> dans la réponse. L’indice attendu est de 62,5 sur 100. Il décrit les scores fournis.</p>
      <h2>Outils disponibles</h2>
      <div className="dx-files">{operations.map(op=><div key={op.id}>
        <Link href={'/developpeurs/'+op.id}><code>{mcpName(op.id)}</code><small>{op.title}</small></Link>
        <span className="dx-cost" data-free={!op.paid}>{op.paid?'1 crédit':'Sans clé'}</span>
      </div>)}</div>
      <h2>Versions et limites</h2>
      <p>Les clients classiques commencent par <code>initialize</code>. Les révisions prises en charge sont 2025-03-26, 2025-06-18 et 2025-11-25. Pour la révision 2026-07-28, utilisez <code>server/discover</code> et les métadonnées par requête.</p>
      <p>La connexion est sans session persistante. L’API ne place aucun pari et ne donne aucun accès au compte. Pour les en-têtes et les méthodes, consultez le <a href="https://modelcontextprotocol.io/specification/2026-07-28/basic/transports/streamable-http" rel="noreferrer">transport HTTP officiel de MCP</a>.</p>
    </div>
    <Questions content={[
      ['Mon client impose OAuth. Puis-je y coller ma clé ?',<>Ce serveur prend en charge les outils publics et les clés Bearer configurées par le client. Il ne propose pas de connexion OAuth déléguée. Si votre client ne permet pas cet en-tête, utilisez les outils publics ou <Link href="/developpeurs/n8n">n8n</Link>.</>],
      ['Comment reconnaître une erreur ?',<>Une erreur d’exécution renvoie <code>isError</code> à vrai avec un message. Vérifiez le nom de l’outil, ses paramètres et le solde avant de relancer.</>],
      ['Quelles données envoyer ?','Des scores anonymes et des paramètres de recherche suffisent. Évitez les noms de clients, les coordonnées et toute information de connexion.']
    ]}/>
    <More ids={['sports','form','n8n']}/>
  </>;
}
