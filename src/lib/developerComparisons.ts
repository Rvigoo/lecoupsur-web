export const comparisons=[
 {
  slug:'api-football',name:'API-Football',href:'https://www.api-football.com/pricing',
  use:'Suivre un match de football avec ses événements et ses compositions',
  free:'100 requêtes par jour. Certaines saisons sont exclues de la formule gratuite.',
  price:'Pro affiché à 16 $ par mois pour 7 500 requêtes quotidiennes.',
  edge:'Le catalogue de football couvre les compositions, les événements de match, les joueurs et les blessures.',
  ours:'Si votre application reçoit déjà les scores, envoyez-les à form pour obtenir gratuitement une synthèse. Pour afficher deux équipes côte à côte, compare renvoie un indice pour chacune.',
  question:'Quelle solution pour une feuille de match complète ?',
  answer:'Le flux spécialisé d’API-Football correspond à ce besoin. La route fixtures de Le Coup Sûr expose les adversaires, le championnat, l’horaire et le statut publiés.',
  test:'Vérifiez que la compétition et la saison recherchées sont incluses. Une grille quotidienne de rencontres et un suivi des changements de joueurs pendant le match ont des besoins de volume très différents.',
  tool:'fixtures'
 },
 {
  slug:'football-data',name:'football-data.org',href:'https://www.football-data.org/pricing',
  use:'Intégrer les classements et le calendrier d’un championnat',
  free:'10 appels par minute. Les scores et calendriers peuvent être différés.',
  price:'Formule avec scores en direct affichée à 12 € par mois et 20 appels par minute.',
  edge:'Les classements sont accessibles dès la formule gratuite. Le fournisseur distingue flux différé et option de suivi en direct.',
  ours:'Le registre de Le Coup Sûr permet de choisir une compétition et d’en obtenir les équipes. Il est pratique pour construire un sélecteur commun au rugby, au basket et au football.',
  question:'Comment obtenir le classement officiel d’une ligue ?',
  answer:'Pour les classements couverts, examinez les données de football-data.org. Un indice calculé sur vos derniers scores par Le Coup Sûr décrit une série et ne vaut pas classement du championnat.',
  test:'Choisissez une même compétition. Comparez le nombre de saisons dont vous avez besoin et le délai tolérable pour un changement de score. Mesurez séparément le coût de la récupération et celui des calculs.',
  tool:'leagues'
 },
 {
  slug:'sportmonks',name:'Sportmonks',href:'https://www.sportmonks.com/football-api/plans-pricing/',
  use:'Construire une application de données détaillées sur des ligues choisies',
  free:'Offre gratuite et essai de 14 jours sur les forfaits payants selon les conditions du fournisseur.',
  price:'Starter à partir de 29 € par mois en facturation mensuelle, avec cinq ligues au choix.',
  edge:'La formule Starter annonce une capacité de 2 000 appels par entité et par heure. Cela permet de dimensionner séparément les lectures de plusieurs types de données.',
  ours:'Pour un prototype qui compare des séries déjà disponibles, envoyez les deux historiques à compare. La même structure de données fonctionne pour un sport à buts ou à points.',
  question:'Peut-on comparer directement appels par entité et crédits ?',
  answer:'Il faut d’abord estimer le nombre de ligues et les entités consultées chaque heure. Les crédits Le Coup Sûr s’appliquent aux outils avec clé dont le résultat est non vide, indépendamment du nombre de ligues dans la réponse.',
  test:'Relevez vos besoins sur une journée de championnat. Comptez à part les lectures d’équipes, les lectures de rencontres et les calculs de forme. Un seul quota global peut masquer une pointe sur une entité.',
  tool:'compare'
 },
 {
  slug:'the-odds-api',name:'The Odds API',href:'https://the-odds-api.com/',
  use:'Consulter les marchés de cotes de plusieurs opérateurs',
  free:'500 crédits par mois sur le forfait Starter. Les cotes historiques en sont exclues.',
  price:'La formule à 20 000 crédits par mois est affichée à 30 $ américains.',
  edge:'The Odds API organise les données par sport, marché et opérateur. Ce choix convient à un besoin précis de cotes.',
  ours:'Le modèle de forme pondérée s’utilise avec vos propres scores et n’a besoin d’aucune cote. Il mesure plus fortement les résultats récents et restitue également l’indice brut.',
  question:'Un indice de forme donne-t-il une cote ?',
  answer:'Non. L’indice décrit les résultats saisis. Il ne contient ni prix de marché ni probabilité de victoire. Pour une cote publiée, il faut une source qui fournisse ce marché.',
  test:'Identifiez le besoin exact de votre écran. Pour afficher des prix, vérifiez les marchés couverts et les conditions du fournisseur. Pour suivre l’évolution d’une série de scores, testez la pondération à données constantes.',
  tool:'model'
 },
 {
  slug:'thesportsdb',name:'TheSportsDB',href:'https://www.thesportsdb.com/pricing',
  use:'Rechercher des joueurs, des événements et des saisons sportives',
  free:'30 requêtes par minute. Plusieurs types de recherche sont limités.',
  price:'La formule Single Developer est affichée à 9 $ par mois pour 100 requêtes par minute.',
  edge:'L’offre gratuite permet notamment de rechercher un joueur par son nom et de retrouver un événement sportif.',
  ours:'L’outil teams sert à retrouver les clubs d’une ligue du registre. Vous pouvez ensuite comparer vos résultats anonymes dans n8n sans importer de fiches personnelles de joueurs.',
  question:'Quel choix pour un moteur de recherche par joueur ?',
  answer:'TheSportsDB propose une recherche nominative. Le Coup Sûr privilégie la liste des équipes d’une ligue et le calcul sur des résultats anonymes.',
  test:'Testez une recherche avec un nom court, une variante orthographique et deux clubs homonymes. Pour la liste des équipes, conservez toujours aussi la saison et la ligue.',
  tool:'teams'
 }
];
