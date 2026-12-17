import Link from 'next/link';
import { buildRouteMetadata } from '@/lib/seo';
import { operations } from '@/lib/developerCatalog';
import { N8nDownload } from '@/components/developpeurs/Console';
import { AccessLink,Diagram,More,Questions,Steps,Title } from '@/components/developpeurs/Blocks';

export const metadata=buildRouteMetadata({path:'/developpeurs/n8n',title:'n8n et API sport · 12 exemples HTTP Request',
  description:'Importez une requête n8n pour analyser des scores, consulter des matchs ou simuler une grille Amigo. Trois guides et fichiers JSON sans identifiants.'});
const outputs:Record<string,string>={form:'index',fixtures:'items','amigo-simulate':'net'};
const guides=[
  {id:'form',title:'Analyser vos scores sans clé',description:'Renseignez de 3 à 30 résultats dans results. Chaque ligne représente un match du point de vue de l’équipe suivie. Ordonnez la liste du plus ancien au plus récent.',check:'Le jeu d’essai donne deux victoires, un nul et une défaite. Vérifiez que data.index vaut 62,5 avant de remplacer les scores.'},
  {id:'fixtures',title:'Afficher les matchs publiés',description:'Dans le corps JSON, choisissez un identifiant du catalogue, par exemple football, et indiquez le nombre de rencontres souhaité avec limit.',check:'Lisez data.items dans la sortie. Si la liste est vide, aucune rencontre n’est publiée pour cette sélection. Ne réutilisez pas une ancienne rencontre pour remplir la liste.'},
  {id:'amigo-simulate',title:'Simuler une grille Amigo à 2 €',description:'Choisissez sept numéros différents de 1 à 28 dans numbers et fixez draws à 20, 50 ou 100. Le montant reste fixé à 2 € par tirage.',check:'Pour 20 tirages, data.paid vaut 40 €. Lisez data.items pour le détail et data.net pour le bilan. Ces résultats historiques ne prédisent aucun gain.'}
];
export default function N8nPage(){
  return <>
    <div className="dx-split">
      <div><Title tag="Intégration n8n" title="Du fichier JSON au premier résultat">Un seul nœud HTTP Request par exemple. Aucun déclencheur, aucun secret et aucune installation supplémentaire dans n8n.</Title>
      <div className="dx-actions"><a className="dx-btn" href="/lecoupsur-n8n.zip" download>Télécharger les 12 exemples · ZIP</a></div>
      <p className="dx-note">Décompressez l’archive, puis choisissez un fichier JSON à importer.</p></div><Diagram/>
    </div>
    <div className="dx-doc">
      <h2>Importer un exemple</h2>
      <Steps items={[
        ['Télécharger le fichier',<>Commencez avec la forme d’une équipe. Le test utilise des scores d’exemple et ne nécessite aucune clé.</>],
        ['Importer dans un espace vide',<>Dans l’éditeur n8n, ouvrez le menu puis choisissez <b>Import from File</b>. Sélectionnez le JSON téléchargé et ouvrez le nœud HTTP Request.</>],
        ['Configurer l’accès si nécessaire',<>Pour les outils à crédit, choisissez <b>Generic Credential Type</b> puis <b>Bearer Auth</b>. Enregistrez uniquement la clé dans le champ du jeton. Laissez le préfixe Bearer à n8n. <AccessLink/></>],
        ['Exécuter le nœud',<>Cliquez sur <b>Execute step</b> et ouvrez la sortie JSON. Contrôlez <code>data</code> et <code>credits.charged</code>. L’exemple importé reste inactif.</>]
      ]}/>
      <p className="dx-fine">Les exemples utilisent HTTP Request 4.5. Consultez les guides n8n sur <a href="https://docs.n8n.io/workflows/export-import/" rel="noreferrer">l’import de fichiers</a> et <a href="https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.httprequest/" rel="noreferrer">le nœud HTTP Request</a>.</p>
      <h2>Trois cas pratiques</h2>
      {guides.map((g,i)=><article className="dx-recipe" key={g.id} id={g.id}>
        <span className="dx-kicker">Guide 0{i+1} · {i?'1 crédit si résultat':'Sans clé'}</span><h3>{g.title}</h3>
        <p>{g.description}</p><p>{g.check}</p>
        <p>Pour réutiliser ce résultat dans un champ n8n en mode Expression, indiquez <code>{'{{ $json.data.'+outputs[g.id]+' }}'}</code>.</p>
        <div className="dx-actions"><N8nDownload id={g.id}/><Link href={'/developpeurs/'+g.id}>Voir les champs</Link></div>
      </article>)}
      <h2>Les douze fichiers pour n8n</h2>
      <div className="dx-files">{operations.map(op=><div key={op.id}><Link href={'/developpeurs/'+op.id}>{op.title}<small>{op.paid?'Avec clé':'Gratuit'}</small></Link><N8nDownload id={op.id} label="JSON"/></div>)}</div>
    </div>
    <Questions content={[
      ['Résoudre une erreur 401','Vérifiez que la clé du profil est active et sélectionnée dans Bearer Auth. Ne collez pas la clé dans une URL ou un champ de données.'],
      ['Résoudre une erreur 429','Le code rate_limited signale une rafale. Attendez une minute. Avec credits_exhausted, cessez les tentatives et consultez votre solde.'],
      ['Traiter une source indisponible','Une réponse 503 signale que les données ou le compteur ne sont pas disponibles. Les exemples arrêtent la requête sans boucle de relance.'],
      ['Partager un exemple avec un collègue','Partagez le fichier original de cette page. Un export de votre propre instance peut contenir des noms d’identifiants, des en-têtes ou des valeurs internes.']
    ]}/>
    <More ids={['sports','model','mcp']}/>
  </>;
}
