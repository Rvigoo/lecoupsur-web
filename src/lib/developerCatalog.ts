export const apiBase = 'https://lecoupsur.com';
export const trialCredits = 20;
export const sports = ['football','basketball','hockey','american_football','rugby'] as const;
export const games = ['loto','euromillions','keno','amigo'] as const;
export const sportName:Record<string,string> = {
  football:'Football',basketball:'Basket-ball',hockey:'Hockey sur glace',american_football:'Football américain',rugby:'Rugby'
};
export type Schema = {
  type:'string'|'integer'|'object'|'array'; description?:string;
  enum?:readonly (string|number)[]; minimum?:number; maximum?:number;
  pattern?:string; maxLength?:number; items?:Schema; minItems?:number; maxItems?:number;
  required?:string[]; properties?:Record<string,Schema>; additionalProperties?:false; uniqueItems?:boolean;
};
function fields(properties:Record<string,Schema>,required=Object.keys(properties)):Schema {
  return {type:'object',properties,required,additionalProperties:false};
}
const sport:Schema = {type:'string',enum:sports,description:'Identifiant du sport dans le registre.'};
const customSport:Schema = {type:'string',maxLength:40,pattern:'^[a-z][a-z0-9_-]{1,39}$',description:'Nom court du sport. Exemples possibles, tennis, volleyball ou handball.'};
const limit:Schema = {type:'integer',minimum:1,maximum:40,description:'Jusqu’à 40 éléments. Par défaut, 10.'};
const history:Schema = {type:'array',minItems:3,maxItems:30,items:fields({
  scored:{type:'integer',minimum:0,maximum:9999,description:'Points marqués.'},
  conceded:{type:'integer',minimum:0,maximum:9999,description:'Points encaissés.'}
}),description:'De 3 à 30 scores, du plus ancien au plus récent, dans une même unité.'};
const league:Schema={type:'string',maxLength:64,pattern:'^[a-zA-Z0-9_.-]{1,64}$',description:'Identifiant retourné par leagues, par exemple fra.1.'};
const numbers:Schema = {type:'array',items:{type:'integer',minimum:1,maximum:28},minItems:7,maxItems:7,uniqueItems:true,description:'Sept numéros distincts choisis de 1 à 28.'};
const windowSize:Schema={type:'integer',enum:[20,50,100],description:'Nombre de tirages récents à prendre en compte, 100 par défaut.'};
const first=[{scored:2,conceded:1},{scored:0,conceded:0},{scored:3,conceded:1},{scored:1,conceded:2}];
const second=[{scored:0,conceded:2},{scored:1,conceded:3},{scored:2,conceded:0},{scored:1,conceded:1}];
const picks=[2,5,8,11,14,22,25];
const duo=fields({sport:customSport,a:history,b:history});
export type Operation = {
  id:string; title:string; category:'Sports'|'Modèles'|'Turf'|'Loterie';
  intro:string; example:Record<string,unknown>; schema:Schema; paid:boolean; usage:string; caveat:string;
};
export const operations:Operation[]=[
  {
    id:'sports',title:'Catalogue des sports',category:'Sports',paid:false,
    intro:'Repérez les sports du registre et le nombre de compétitions disponibles dans chacun.',
    example:{},schema:fields({}),
    usage:'Pour alimenter un sélecteur, utilisez les identifiants retournés par le catalogue. Le champ leagues compte les compétitions dont la synchronisation a abouti.',
    caveat:'La présence d’une ligue au catalogue ne garantit aucun match pour la journée.'
  },
  {
    id:'leagues',title:'Ligues et saisons',category:'Sports',paid:true,
    intro:'Filtrez les compétitions par sport et récupérez les clés de ligue, les pays et les saisons.',
    example:{sport:'rugby'},schema:fields({sport},[]),
    usage:'Demandez le rugby et réutilisez la valeur league de la compétition choisie dans l’outil teams. Laissez le filtre vide pour obtenir tout le registre.',
    caveat:'Les saisons peuvent chevaucher deux années. Utilisez le libellé de saison retourné par la ligue.'
  },
  {
    id:'teams',title:'Équipes par compétition',category:'Sports',paid:true,
    intro:'Retrouvez les clubs d’une ligue sans ressaisir leur nom dans un tableau.',
    example:{league:'fra.1'},schema:fields({league}),
    usage:'Commencez par leagues. Conservez la clé de la ligue et le nom de l’équipe pour distinguer les clubs homonymes dans des compétitions différentes.',
    caveat:'Le nombre de clubs correspond à la dernière synchronisation disponible du registre.'
  },
  {
    id:'fixtures',title:'Matchs de la journée',category:'Sports',paid:true,
    intro:'Consultez les rencontres publiées avec les adversaires, le championnat et l’horaire.',
    example:{sport:'football',limit:5},schema:fields({sport,limit},['sport']),
    usage:'Sélectionnez un sport du catalogue. Le champ live reprend l’état remonté par le calendrier et l’heure est celle de Paris. Affichez aussi le champ checkedAt.',
    caveat:'La couverture varie selon le sport et le jour. Une liste vide signifie qu’aucune rencontre n’est publiée pour cette sélection.'
  },
  {
    id:'form',title:'Forme d’une équipe',category:'Modèles',paid:false,
    intro:'Transformez vos derniers scores en bilan de victoires, nuls, défaites et écarts moyens.',
    example:{sport:'football',results:first},schema:fields({sport:customSport,results:history}),
    usage:'Saisissez les points de l’équipe suivie dans scored et ceux de son adversaire dans conceded, même à l’extérieur. Gardez la même unité sur toute la série.',
    caveat:'Une victoire vaut un point dans l’indice, un nul un demi-point et une défaite zéro. L’indice est descriptif.'
  },
  {
    id:'compare',title:'Comparer deux séries',category:'Modèles',paid:false,
    intro:'Comparez la forme récente de deux équipes ou de deux joueurs de votre choix.',
    example:{sport:'football',a:first,b:second},schema:duo,
    usage:'Renseignez les séries a et b pour une même discipline. L’écart difference correspond à l’indice de a moins celui de b, en points sur 100.',
    caveat:'Les adversaires, le lieu et la difficulté des compétitions peuvent différer. Le résultat ne mesure pas une probabilité de victoire.'
  },
  {
    id:'model',title:'Modèle de forme pondérée',category:'Modèles',paid:true,
    intro:'Mesurez l’effet des derniers résultats sur la dynamique de deux adversaires, quel que soit le sport à score.',
    example:{sport:'tennis',a:[{scored:2,conceded:0},{scored:1,conceded:2},{scored:2,conceded:1}],b:[{scored:2,conceded:1},{scored:2,conceded:0},{scored:0,conceded:2}]},schema:duo,
    usage:'Classez les scores du plus ancien au plus récent. Le poids d’un résultat est divisé par deux tous les cinq matchs. Deux résultats neutres stabilisent chaque indice sur les petits échantillons.',
    caveat:'Ce modèle statistique compare vos historiques. Il ne tient compte ni des blessures ni des cotes et ne donne aucune garantie de résultat.'
  },
  {
    id:'turf',title:'Programme hippique',category:'Turf',paid:true,
    intro:'Récupérez les courses publiées du jour avec leur hippodrome, leur discipline et leur distance.',
    example:{limit:8},schema:fields({limit},[]),
    usage:'Triez les courses par startsAt. Pour associer une réunion à sa course dans un calendrier, conservez la date avec l’identifiant R et C.',
    caveat:'Le nombre de partants peut évoluer avant le départ. Ce flux se limite au programme public.'
  },
  {
    id:'lotofoot',title:'Résultats Loto Foot',category:'Loterie',paid:true,
    intro:'Retrouvez les dernières grilles terminées et leurs combinaisons 1, N ou 2.',
    example:{format:8,limit:3},schema:fields({format:{type:'integer',enum:[7,8,12,15],description:'Nombre de rencontres de la grille.'},limit},[]),
    usage:'Filtrez par format et associez chaque combinaison à sa date et son numéro de grille. Le signe N correspond au match nul.',
    caveat:'La sélection porte sur les grilles achevées du lot publié. Les grilles ouvertes et les conseils VIP sont exclus.'
  },
  {
    id:'lottery',title:'Dernier tirage publié',category:'Loterie',paid:true,
    intro:'Lisez les numéros du dernier Loto, EuroMillions, Keno ou Amigo disponible sur le site.',
    example:{game:'amigo'},schema:fields({game:{type:'string',enum:games,description:'Jeu demandé.'}}),
    usage:'Utilisez la date du tirage pour repérer une nouvelle publication. Amigo distingue les numéros bleus et jaunes, EuroMillions les étoiles, et le Loto son numéro Chance.',
    caveat:'Le dernier résultat enregistré peut être décalé par rapport au tirage. Vérifiez tout gain auprès de l’opérateur officiel.'
  },
  {
    id:'amigo-profile',title:'Profil d’une grille Amigo',category:'Loterie',paid:true,
    intro:'Situez vos sept numéros parmi les profils observés lors des derniers tirages bleus.',
    example:{numbers:picks,draws:100},schema:fields({numbers,draws:windowSize},['numbers']),
    usage:'Le regroupement k-means utilise la somme, la parité, les valeurs de 1 à 14, l’étendue et les paires consécutives. Comparez la taille du groupe au nombre de tirages retenus.',
    caveat:'Les groupes sont recalculés à chaque fenêtre et leurs identifiants peuvent varier. Une ressemblance historique ne prédit rien.'
  },
  {
    id:'amigo-simulate',title:'Simulation Amigo à 2 €',category:'Loterie',paid:true,
    intro:'Examinez tirage par tirage les mises, les gains bruts et le bilan net d’une grille.',
    example:{numbers:picks,draws:20},schema:fields({numbers,draws:windowSize},['numbers']),
    usage:'Sept numéros distincts et une mise fixe de 2 € sont utilisés pour chaque tirage valide. Chaque ligne indique le nombre de bleus, de jaunes et le gain brut, même à zéro.',
    caveat:'Simulation rétrospective avec le barème de base, hors plafonnement ou événement spécial. Aucun pari n’est placé.'
  }
];
export const operation=(id:string)=>operations.find(op=>op.id===id);
export const mcpName=(id:string)=>'lecoupsur_'+id.replaceAll('-','_');
