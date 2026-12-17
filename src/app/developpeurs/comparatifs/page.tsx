import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { buildRouteMetadata } from '@/lib/seo';
import { comparisons } from '@/lib/developerComparisons';
import { More,Title } from '@/components/developpeurs/Blocks';

export const metadata=buildRouteMetadata({path:'/developpeurs/comparatifs',title:'Comparer les API de sport pour développeurs',
 description:'Comparez cinq API sportives à Le Coup Sûr selon les besoins de calendrier, classement, cotes, équipes et analyse de scores.'});
export default function CompareAll(){
 return <>
   <Title tag="Choisir une API" title="Quelle API pour votre projet sportif ?">Partez du besoin de votre application. Ces cinq comparaisons indiquent les données disponibles, le modèle de facturation et un test concret à réaliser.</Title>
   <div className="dx-files">{comparisons.map(c=><div key={c.slug}>
      <Link href={'/developpeurs/comparatifs/'+c.slug}>Le Coup Sûr et {c.name}<small>{c.use}</small></Link><ArrowUpRight size={16}/>
   </div>)}</div>
   <p className="dx-fine">Tarifs consultés sur les sites des éditeurs le 17 décembre 2026. Vérifiez le prix applicable à votre usage, les taxes et les droits de diffusion avant de souscrire.</p>
   <More ids={['sports','form','n8n']}/>
 </>;
}
