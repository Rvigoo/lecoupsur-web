import Link from 'next/link';

const links = [
 ['LOTO','/loto','Loto'], ['EUROMILLIONS','/euromillions','EuroMillions'],
 ['KENO','/keno','Keno'], ['AMIGO','/amigo','Amigo'],
] as const;

export function LotteryNav({ active }:{ active:typeof links[number][0] }) {
 return <nav className="game-nav" aria-label="Jeux de loterie">
   {links.map(([game,href,label])=><Link key={href} href={href} aria-current={game===active?'page':undefined}>{label}</Link>)}
 </nav>;
}
