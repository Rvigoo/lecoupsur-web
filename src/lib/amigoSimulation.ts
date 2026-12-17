/** Barème de base FDJ Amigo, article 8.1. Hors plafonnement et événements spéciaux. */
export const MISE_AMIGO = 2;
export const AMIGO_PAYOUTS: Readonly<Record<string, number>> = {
  '7-0': 25000, '6-1': 500, '6-0': 250, '5-2': 120,
  '4-3': 100, '3-4': 100, '2-5': 100, '5-1': 55, '5-0': 50,
  '4-2': 20, '3-3': 15, '2-4': 15, '1-5': 15,
  '4-1': 8, '4-0': 5, '3-2': 3, '2-3': 3, '1-4': 3, '0-5': 3,
  '3-1': 2, '2-2': 2, '1-3': 2, '0-4': 2,
};

export function validNumbers(nums: unknown, length: number): nums is number[] {
  return Array.isArray(nums) && nums.length === length && new Set(nums).size === length &&
    nums.every(n => Number.isInteger(n) && n > 0 && n <= 28);
}

export type Draw = { id: string; blueBalls: number[]; yellowBalls: number[] };

export function simulateAmigo<T extends Draw>(numbers: number[], draws: T[], originId?: string, includeOrigin = false) {
  if (!validNumbers(numbers, 7)) throw new Error('Choisissez 7 numéros distincts entre 1 et 28.');
  const played = new Set(numbers);
  const seen = new Set<string>();
  const rows = [];
  let won = 0, paid = 0, wins = 0, best = 0;
  for (const draw of draws) {
    if (!draw.id || seen.has(draw.id) || !validNumbers(draw.blueBalls, 7) ||
        !validNumbers(draw.yellowBalls, 5) || !validNumbers([...draw.blueBalls, ...draw.yellowBalls], 12)) continue;
    seen.add(draw.id);
    const blue = draw.blueBalls.filter(n => played.has(n));
    const yellow = draw.yellowBalls.filter(n => played.has(n));
    const prize = AMIGO_PAYOUTS[blue.length + '-' + yellow.length] ?? 0;
    const origin = draw.id === originId;
    const counted = !origin || includeOrigin;
    rows.push({ draw, blue, yellow, prize, net: prize - MISE_AMIGO, origin, counted });
    if (!counted) continue;
    paid += MISE_AMIGO;
    won += prize;
    if (prize) wins++;
    best = Math.max(best, prize);
  }
  return { rows, won, paid, wins, best, net: won - paid, count: paid / MISE_AMIGO };
}

export const amigoPeriods = [
  ['24h','24 h'], ['48h','48 h'], ['100','100 tirages'], ['20','20 tirages'],
  ['50','50 tirages'], ['5m','5 min'], ['15m','15 min'], ['30m','30 min'], ['60m','60 min'], ['250','250 tirages'], ['today',"Aujourd’hui"], ['all','Tout le lot chargé'],
] as const;
export type AmigoPeriod = (typeof amigoPeriods)[number][0];

export function windowDraws<T extends { timestamp: number; isoDate: string }>(source: T[], period: AmigoPeriod, asOf: number) {
  if(period==='all') return source;
  if(period==='today') {
    const date=new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Paris', year:'numeric', month:'2-digit', day:'2-digit'}).format(asOf);
    return source.filter(d=>d.isoDate===date);
  }
  if(period==='5m'||period==='15m'||period==='30m'||period==='60m'){
    const from=asOf-Number.parseInt(period,10)*60000;
    return source.filter(d=>d.timestamp>from&&d.timestamp<=asOf);
  }
  if(period==='24h'||period==='48h'){
    const from = asOf - (period==='24h' ? 24 : 48) * 3600000;
    return source.filter(d => d.timestamp > from && d.timestamp <= asOf);
  }
  return source.slice(0,Number(period));
}
