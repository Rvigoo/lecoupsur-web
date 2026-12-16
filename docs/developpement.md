# Développement de l’interface

[Présentation et accès aux pages](../README.md) · [Guide des utilisateurs](./guide.md)

## Construire le site

Utilisez Node.js 24 et npm. Exécutez `npm ci` pour respecter le fichier de verrouillage. La commande `npm run typecheck` génère les types de routes Next.js avant de vérifier le TypeScript. `npm run build` produit le site et `npm start` démarre cette version. Utilisez `npm run dev` pour travailler avec le rechargement des pages.

Le dossier de construction `.next` est généré. Il reste exclu du dépôt, comme les fichiers d’environnement.

## Organisation des sources

| Répertoire ou fichier | Rôle |
| --- | --- |
| [Structure générale](../src/app/layout.tsx) | Métadonnées, navigation, consentement et pied de page |
| [Football](../src/app/foot/page.tsx) et [écussons](../src/components/sports/TeamCrest.tsx) | Calendrier multisports, filtres et vue des rencontres |
| [Turf](../src/app/turf/page.tsx) et [statistiques hippiques](../src/components/turf/TurfEditorialAndStats.tsx) | Programme, réunions et partants |
| [Loto Foot](../src/app/lotofoot/page.tsx) | Formats, sélection des signes, réducteur et archives |
| [Arène](../src/app/arene/page.tsx) et [salon](../src/app/live/page.tsx) | Rencontres, classements et publications |
| [Composants de loterie](../src/components/loterie) et [panneau Keno](../src/components/KenoStudioPanel.tsx) | Résultats, historique et grilles |
| [Calcul Amigo](../src/lib/amigoSimulation.ts) et [filtres](../src/components/loterie/AmigoGainFilters.tsx) | Gains à 2 €, bilan et tri des résultats |
| [Manifeste](../public/site.webmanifest) et [service worker](../public/sw.js) | Installation et écran de repli hors connexion |
| [Styles généraux](../src/app/globals.css) et [styles du site](../src/app/site-public.css) | Mise en page et adaptation aux petits écrans |

## Raccorder les services

Les appels réseau des pages utilisent des chemins relatifs à leur origine. L’hébergement fournit les services correspondants. Ce dépôt ne suffit pas à exploiter un service de comptes, à encaisser des paiements ou à synchroniser les résultats. Les décisions d’accès VIP appartiennent aux services protégés.

Les paramètres suivants sont facultatifs pour la compilation. Toute valeur destinée au navigateur est visible par les visiteurs.

| Fonction | Paramètres publics de la plateforme |
| --- | --- |
| Authentification | `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_ANON_KEY` |
| Vérification des formulaires | `NEXT_PUBLIC_TURNSTILE_SITE_KEY` |
| Annonces après consentement | `NEXT_PUBLIC_ADSENSE_CLIENT` et `NEXT_PUBLIC_ADSENSE_SLOT` |

Ne placez aucun secret de serveur ni donnée personnelle dans ces variables. Les identifiants réels sont à configurer dans l’environnement de déploiement. La vidéo de démonstration et la version complète des mentions légales restent hébergées sur le site officiel.

## Contrôles fonctionnels

- **Football et Turf** — distinguer un flux indisponible d’un filtre sans résultat. Vérifier la recherche d’équipe et le passage du programme à une course.
- **Loto Foot** — vérifier les formats 7, 8, 12, 14 et 15. Un format sans grille doit proposer les archives.
- **Amigo** — comparer sept numéros sur 24 h, 48 h et 100 tirages. Vérifier le gain brut et le net, le tri dans les deux sens et les montants multiples.
- **Mobile** — contrôler le menu, les tableaux et les boutons en portrait. Vérifier que seules l’icône et la page de repli sont conservées dans le cache du service worker.
- **Compte** — tester une session autorisée dans un environnement prévu à cet effet. Ne jamais archiver de session ni de fichier de configuration dans Git.
