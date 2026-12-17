import Link from 'next/link';
import { ArrowDown,ArrowRight,ArrowUpRight,Box,Braces,Workflow } from 'lucide-react';
import { buildRouteMetadata } from '@/lib/seo';
import { operations } from '@/lib/developerCatalog';
import Console from '@/components/developpeurs/Console';
import Access from '@/components/developpeurs/Access';
import { Diagram,Questions } from '@/components/developpeurs/Blocks';

export const metadata=buildRouteMetadata({path:'/developpeurs',title:'API sport, Turf et loterie pour n8n et MCP',
  description:'Testez gratuitement une série de scores. Intégrez les calendriers sportifs, les courses et les tirages avec une API REST, des exemples n8n et un serveur MCP.'});

export default function Developers(){
  const info={
    '@context':'https://schema.org','@type':'WebAPI',name:'Le Coup Sûr · API sport, Turf et loterie',
    url:'https://lecoupsur.com/developpeurs',documentation:'https://lecoupsur.com/openapi.json',
    description:'Catalogue des sports, calcul de forme, courses et résultats de loterie en JSON.',
    provider:{'@type':'Organization',name:'Le Coup Sûr',url:'https://lecoupsur.com/'}
  };
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(info).replaceAll('<','\\u003c')}}/>
    <section className="dx-hero">
      <div className="dx-pitch">
        <span className="dx-kicker"><Braces size={15}/> Espace développeurs</span>
        <h1>L’API sport, Turf <br/>et <em>loterie.</em></h1>
        <p>Analysez vos scores et récupérez les résultats publiés. Testez une requête ici, puis utilisez-la dans n8n, votre application ou un agent IA.</p>
        <div className="dx-actions">
          <Link className="dx-btn" href="/developpeurs/n8n"><Workflow size={18}/>Utiliser avec n8n</Link>
          <a className="dx-btn muted" href="#cle">Obtenir ma clé <ArrowDown size={16}/></a>
        </div>
        <p className="dx-note">3 outils sans clé · 20 crédits d’essai par profil · Sans carte</p>
      </div>
      <Console/>
    </section>
    <section className="dx-band">
      <Diagram/>
      <div><h2>Votre première requête dans n8n</h2>
        <p>Téléchargez un nœud HTTP Request. Importez-le et exécutez le test avec vos propres scores.</p>
        <a className="dx-inline" href="/developpeurs/n8n/form.json" download>Exemple gratuit pour n8n <ArrowRight size={16}/></a>
      </div>
    </section>
    <section className="dx-catalog" id="catalogue">
      <div className="dx-section"><span className="dx-kicker">Référence REST</span><h2>{operations.length} outils à intégrer</h2>
        <p>Le registre couvre le football, le basket-ball, le hockey sur glace, le football américain et le rugby. Les outils de forme acceptent aussi les scores que vous fournissez pour d’autres disciplines.</p>
      </div>
      {['Sports','Modèles','Turf','Loterie'].map(group=><div key={group} className="dx-group">
        <h3>{group}</h3>
        <div>{operations.filter(op=>op.category===group).map(op=>
          <Link key={op.id} className="dx-row" href={'/developpeurs/'+op.id}>
            <div><strong>{op.title}</strong><code>/api/v1/{op.id}</code></div>
            <span className="dx-cost" data-free={!op.paid}>{op.paid?'1 crédit':'Sans clé'}</span><ArrowUpRight size={17}/>
          </Link>)}</div>
      </div>)}
    </section>
    <Access/>
    <nav className="dx-channels" aria-label="Documentation de l’API">
      <Link href="/developpeurs/mcp"><Box size={21}/><span><b>Serveur MCP</b>Découvrir les outils et connecter un agent.</span><ArrowRight size={17}/></Link>
      <a href="/openapi.json"><Braces size={21}/><span><b>OpenAPI 3.1</b>Importer le schéma et les exemples JSON.</span><ArrowUpRight size={17}/></a>
    </nav>
    <Questions content={[
      ['Comment démarrer sans inscription ?',<>Sélectionnez Sports, Forme ou Comparer dans la console, puis exécutez le test. Le <Link href="/developpeurs/n8n">guide n8n</Link> propose les mêmes requêtes sans clé.</>],
      ['Quelles données sont disponibles en direct ?',<>Le calendrier montre les rencontres remontées par le site. Une compétition peut être au catalogue sans événement publié aujourd’hui. Le champ <code>checkedAt</code> indique le dernier contrôle de la source. Une liste vide ne consomme aucun crédit.</>],
      ['Mon abonnement VIP donne-t-il accès à l’API ?','Le compte sert à créer la clé. Les crédits d’essai sont indépendants du VIP. Les statistiques réservées et les pronostics du compte ne sont jamais renvoyés par ces outils.'],
      ['Comment conserver la clé ?',<>Utilisez un identifiant Bearer Auth dans n8n ou une variable d’environnement sur votre serveur. Ne la publiez jamais dans un navigateur, une URL, un dépôt ou une conversation avec une IA.</>],
      ['Que faire en cas d’erreur ?',<>Vérifiez le JSON pour une erreur 400, puis la clé en cas de 401. Pour une erreur 429, lisez le code retourné avant de réessayer. Contactez le <Link href="/support">support</Link> avec le nom de l’outil et le code d’erreur, sans votre clé.</>],
      ['Comment choisir une API de sport ?',<>Comparez les données, la fréquence et le coût selon votre usage dans nos <Link href="/developpeurs/comparatifs">comparatifs pour développeurs</Link>.</>]
    ]}/>
  </>;
}
