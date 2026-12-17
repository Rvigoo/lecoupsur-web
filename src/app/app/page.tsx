'use client';

import { useEffect, useState } from 'react';
import { ArrowRight, Check, Download, Monitor, Share, Smartphone } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const instructions = {
  ios: {label:'iPhone et iPad',icon:Share,browser:'Safari', steps:[
    'Ouvrez lecoupsur.com dans Safari.',
    'Touchez Partager, puis « Sur l’écran d’accueil ». Si nécessaire, ouvrez d’abord le menu Plus.',
    'Activez « Ouvrir comme app web » si cette option est proposée, puis touchez Ajouter.'
  ]},
  android: {label:'Android',icon:Smartphone,browser:'Chrome', steps:[
    'Ouvrez lecoupsur.com dans Chrome.',
    'Touchez les trois points, puis « Ajouter à l’écran d’accueil ».',
    'Choisissez « Installer » ou « Créer un raccourci » et confirmez.'
  ]},
  desktop: {label:'Ordinateur',icon:Monitor,browser:'Chrome ou Edge', steps:[
    'Ouvrez lecoupsur.com dans Chrome ou Edge.',
    'Utilisez l’icône d’installation dans la barre d’adresse ou cherchez « Installer » dans le menu du navigateur.',
    'Confirmez l’installation. Si elle est indisponible, ajoutez la page à vos favoris.'
  ]}
} as const;
type Platform = keyof typeof instructions;

export default function AppPage() {
  const [platform,setPlatform]=useState<Platform>('android');
  const [canInstall,setCanInstall]=useState(false);
  const [installed,setInstalled]=useState(false);
  const [busy,setBusy]=useState(false);
  const [hint,setHint]=useState('');
  useEffect(()=>{
    const nav=navigator as Navigator & {standalone?:boolean};
    setPlatform(/iPhone|iPad|iPod/.test(nav.userAgent)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1)?'ios':/Android/i.test(nav.userAgent)?'android':'desktop');
    const sync=()=>setCanInstall(!!window.lecoupsurInstall);
    const done=()=>{setInstalled(true);setCanInstall(false);setHint('')};
    sync();
    if(nav.standalone || matchMedia('(display-mode: standalone)').matches)done();
    window.addEventListener('lcs-install-ready',sync);
    window.addEventListener('appinstalled',done);
    return ()=>{window.removeEventListener('lcs-install-ready',sync);window.removeEventListener('appinstalled',done)};
  },[]);
  async function install(){
    const req=window.lecoupsurInstall;
    if(!req || busy)return;
    setBusy(true);
    try{
      await req.prompt();
      const choice=await req.userChoice;
      setHint(choice.outcome==='accepted'?'Installation demandée au navigateur.':'Vous pouvez reprendre l’installation depuis le menu du navigateur.');
    }catch{setHint('Utilisez les étapes ci-dessous pour continuer.')}
    finally{delete window.lecoupsurInstall;setBusy(false);setCanInstall(false)}
  }
  const guide=instructions[platform];
  return <div className="install-guide">
    <section className="draw-card install-lead">
      <Image src="/icon-192.png" width={76} height={76} alt="" className="rounded-2xl mb-5" unoptimized/>
      <p className="amigo-eyebrow">LE COUP SÛR SUR VOTRE ÉCRAN</p>
      <h1>{installed?'Le site est installé':'Installer Le Coup Sûr sur votre appareil'}</h1>
      <p>Ouvrez directement les courses, les matchs et les derniers tirages depuis votre écran d’accueil. Le site se met à jour à chaque ouverture en ligne.</p>
      {installed?<Link className="draw-button primary" href="/"><Check size={18}/>Revenir à l’accueil</Link>:
        canInstall?<button className="draw-button primary" disabled={busy} onClick={install}><Download size={18}/>Installer Le Coup Sûr</button>:null}
      {!installed&&hint&&<p role="status">{hint}</p>}
    </section>
    {!installed&&<section className="draw-card install-steps">
      <h2 className="draw-heading">Comment l’installer ?</h2>
      <div className="game-nav" role="group" aria-label="Appareil">
        {(Object.keys(instructions) as Platform[]).map(id=>{
          const {icon:Icon,label}=instructions[id];
          return <button type="button" key={id} onClick={()=>setPlatform(id)} aria-pressed={platform===id}><Icon size={16}/>{label}</button>;
        })}
      </div>
      <div aria-live="polite">
        <h3 className="font-bold mt-6">Avec {guide.browser}</h3>
        <ol>{guide.steps.map((item,i)=><li key={item}><span aria-hidden="true">{i+1}</span>{item}</li>)}</ol>
      </div>
      <p className="text-sm text-slate-400 mt-5">Une connexion est nécessaire pour consulter les tirages et votre compte. L’installation est gratuite.</p>
    </section>}
    <nav className="home-more" aria-label="Accès rapides"><Link href="/amigo">Dernier Amigo <ArrowRight size={16}/></Link><Link href="/keno">Keno du soir <ArrowRight size={16}/></Link><Link href="/turf">Courses <ArrowRight size={16}/></Link></nav>
    <section className="pub-overview">
      <h2>Besoin d’aide pour l’installation ?</h2>
      <details>
        <summary>Je ne vois pas le bouton Installer</summary>
        <p>Ouvrez le site dans le navigateur de votre téléphone, en dehors de votre messagerie. Sur iPhone, passez par le menu de partage de Safari. Si l’icône est déjà présente sur l’écran d’accueil, ouvrez-la directement.</p>
      </details>
      <details>
        <summary>Comment retrouver mes grilles sur un autre appareil ?</summary>
        <p>Reconnectez-vous au même <Link href="/client">compte</Link> pour voir les grilles enregistrées dans votre espace. Les préférences conservées dans le navigateur restent sur l’appareil où vous les avez choisies.</p>
      </details>
      <details>
        <summary>Comment vérifier que le résultat est à jour ?</summary>
        <p>Vérifiez votre connexion, ouvrez le jeu et comparez la date du tirage à celle de votre ticket. Utilisez le bouton Actualiser sur la page du jeu pour récupérer les résultats publiés.</p>
      </details>
      <nav className="pub-links" aria-label="Accès depuis votre appareil"><Link href="/loto" prefetch={false}>Résultats Loto</Link><Link href="/euromillions" prefetch={false}>EuroMillions</Link><Link href="/foot" prefetch={false}>Matchs</Link><Link href="/support">Assistance</Link></nav>
    </section>
  </div>;
}
