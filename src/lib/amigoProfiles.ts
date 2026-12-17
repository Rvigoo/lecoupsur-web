import { validNumbers, type Draw } from './amigoSimulation';

export function parsePicks(s:string) {
  const cleaned=s.trim();
  if (!cleaned) return [];
  if (!/^\d{1,2}(?:[\s,./·;-]+\d{1,2})*$/.test(cleaned)) return null;
  const nums=cleaned.split(/[\s,./·;-]+/).map(Number);
  return nums.length<=7 && validNumbers(nums,nums.length)?nums.sort((a,b)=>a-b):null;
}
export function cleanDraws<T extends Draw & {timestamp:number}>(draws:T[]) {
  const seen=new Set<string>();
  return draws.filter(d=>{
    if(!d.id||!Number.isFinite(d.timestamp)||seen.has(d.id)||!validNumbers(d.blueBalls,7)||!validNumbers(d.yellowBalls,5)||
       !validNumbers([...d.blueBalls,...d.yellowBalls],12))return false;
    seen.add(d.id);return true;
  });
}
export function describeGrid(numbers:number[]){
  const ordered=[...numbers].sort((a,b)=>a-b);
  return [
    ordered.reduce((s,n)=>s+n,0),
    ordered.filter(n=>n%2===0).length,
    ordered.filter(n=>n<=14).length,
    ordered[6]-ordered[0],
    ordered.filter((n,i)=>i>0&&ordered[i-1]+1===n).length
  ];
}
const distance=(a:number[],b:number[])=>a.reduce((s,x,i)=>s+(x-b[i])**2,0);
const center=(rows:number[][])=>rows[0].map((_,i)=>rows.reduce((s,r)=>s+r[i],0)/rows.length);
function nearest(v:number[],centers:number[][]){
  let index=0, best=Infinity;
  centers.forEach((c,i)=>{const d=distance(c,v);if(d<best){best=d;index=i}});
  return index;
}

/** K-means déterministe. Une couleur de référence, les 7 bleus. Les jaunes ne composent jamais une grille.
 * Aucune extrapolation au prochain tirage. Exclut la référence de la base d'apprentissage. */
export function fitProfiles<T extends Draw>(draws:T[]){
  if(draws.length<12)return null;
  const raw=draws.map(d=>describeGrid(d.blueBalls));
  const means=center(raw);
  const deviations=means.map((m,i)=>Math.sqrt(raw.reduce((s,x)=>s+(x[i]-m)**2,0)/raw.length)||1);
  const standard=(a:number[])=>a.map((v,i)=>(v-means[i])/deviations[i]);
  const points=raw.map(standard);
  // Starts from thirds along each axis avoid anchoring two groups on isolated
  // outliers. Minimize within-group variance, including for uniform datasets.
  const dimensions=means.length;
  const n=points.length;
  let bestLoss=Infinity;
  let centers:number[][]=[];
  let membership:number[]=[];
  const base=points.map((_,i)=>i);
  for(let axis=0;axis<dimensions;axis++){
    if(points.every(p=>p[axis]===points[0][axis])&&axis>0)continue;
    const order=base.slice().sort((i,j)=>points[i][axis]-points[j][axis]||
      points[i][(axis+1)%dimensions]-points[j][(axis+1)%dimensions]);
    const start=[0,1,2].map(g=>center(order.slice(Math.floor(g*n/3),Math.floor((g+1)*n/3)).map(i=>points[i])));
    let labels:number[]=[];
    for(let turn=0;turn<18;turn++){
      const next=points.map(p=>nearest(p,start));
      if(next.every((id,i)=>labels[i]===id))break;
      labels=next;
      const bins:number[][][]=[[],[],[]];
      for(let i=0;i<n;++i)bins[labels[i]].push(points[i]);
      for(let k=0;k<bins.length;k++)if(bins[k].length)start[k]=center(bins[k]);
    }
    const final=points.map(p=>nearest(p,start));
    const loss=points.reduce((s,p,i)=>s+distance(p,start[final[i]]),0);
    if(loss<bestLoss){bestLoss=loss;centers=start;membership=final}
    if(loss===0)break;
  }
  const groups=centers.map((_,id)=>({
    id, rows:raw.filter((_,i)=>membership[i]===id)
  })).filter(group=>group.rows.length);
  const available=groups.map(g=>centers[g.id]);
  function match(metrics:number[]){
    const q=standard(metrics);
    const index=nearest(q,available);
    return {selected:groups[index],q,distance:distance(q,available[index])};
  }
  return {match,groups,points,membership};
}

export function profileGrid<T extends Draw>(numbers:number[],draws:T[]){
  if(!validNumbers(numbers,7))return null;
  const model=fitProfiles(draws);
  if(!model)return null;
  const {match,groups,points,membership}=model;
  const metrics=describeGrid(numbers);
  const {selected,q}=match(metrics);
  const similar=draws.map((draw,i)=>({draw,distance:distance(q,points[i]),id:membership[i]}))
    .filter(x=>x.id===selected.id).sort((a,b)=>a.distance-b.distance).slice(0,3);
  return {count:draws.length,size:selected.rows.length,groups:groups.length,selectedIndex:groups.indexOf(selected),distribution:groups.map(g=>g.rows.length),metrics,means:center(selected.rows),similar};
}

export function searchPicks<T extends Draw>(picks:number[],rows:T[],scope:'any'|'blue'|'yellow'){
  if(!picks.length||!validNumbers(picks,picks.length)||picks.length>7)return [];
  return rows.filter(d=>picks.every(n=>(scope!=='yellow'&&d.blueBalls.includes(n))||(scope!=='blue'&&d.yellowBalls.includes(n))));
}
