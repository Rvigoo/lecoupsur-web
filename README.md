![Le Coup Sûr — Football, Turf, Loto Foot et loteries](./docs/lecoupsur.svg)

# Le Coup Sûr

[**Ouvrir le site**](https://lecoupsur.com/) · [Voir la démonstration](https://lecoupsur.com/demo) · [Installer sur mobile](https://lecoupsur.com/app) · [Mon compte](https://lecoupsur.com/client)

Suivez les rencontres sportives et les courses du jour, préparez une grille Loto Foot ou comparez vos numéros aux tirages publiés.

## Code source du site web

Les 18 pages de l’interface sont disponibles sous [src/app](./src/app). Les composants partagés se trouvent dans [src/components](./src/components). Le projet utilise Next.js, React, TypeScript et Tailwind CSS.

[Installation et configuration](./docs/developpement.md) · [Navigation et composants](./docs/developpement.md#organisation-des-sources) · [Guide du site](./docs/guide.md) · [Droits de réutilisation](./LICENSE)

| Domaine | Code source |
| --- | --- |
| Sports | [Football et multisports](./src/app/foot/page.tsx) · [Turf et Quinté+](./src/app/turf/page.tsx) · [Loto Foot](./src/app/lotofoot/page.tsx) |
| Direct et communauté | [Salon Live](./src/app/live/page.tsx) · [Arène Pronos](./src/app/arene/page.tsx) |
| Loteries | [Loto](./src/app/loto/page.tsx) · [EuroMillions](./src/app/euromillions/page.tsx) · [Keno](./src/app/keno/page.tsx) · [Amigo](./src/app/amigo/page.tsx) |
| Espace membre | [Compte](./src/app/client/page.tsx) · [Abonnements](./src/app/tarifs/page.tsx) · [Assistance](./src/app/support/page.tsx) |
| Découverte | [Accueil](./src/app/page.tsx) · [Installation](./src/app/app/page.tsx) · [Démonstration](./src/app/demo/page.tsx) |
| Informations | [Mentions légales](./src/app/mentions-legales/page.tsx) · [Conditions de vente](./src/app/cgv/page.tsx) · [Confidentialité](./src/app/confidentialite/page.tsx) |

### Démarrage

Avec Node.js 24 et npm, exécutez les commandes suivantes à la racine du dépôt.

```sh
npm ci
npm run typecheck
npm run build
npm start
```

L’interface se compile sans identifiant. Les flux de résultats, l’authentification, les abonnements et les opérations sur les comptes dépendent des services de l’hébergement. Le code de ces services, les données des membres et les archives de tirages sont exclus du dépôt.

## Football, courses et direct

| Rubrique | Ce que vous pouvez faire |
| --- | --- |
| [Football et autres sports](https://lecoupsur.com/foot) | Chercher une équipe, filtrer les matchs par jour ou par ligue, suivre les rencontres en direct et consulter les confrontations. |
| [Turf et Quinté+](https://lecoupsur.com/turf) | Parcourir les réunions du jour et ouvrir une course pour comparer partants, casaques et cotes disponibles. |
| [Loto Foot](https://lecoupsur.com/lotofoot) | Choisir le format 7, 8, 12, 14 ou 15, composer ses signes 1, N et 2, puis consulter le réducteur ou les archives. |
| [Salon Live](https://lecoupsur.com/live) | Retrouver les publications par sport, par course ou par ticket et distinguer les arrivées provisoires des résultats définitifs. |
| [Arène Pronos](https://lecoupsur.com/arene) | Sélectionner une rencontre de football, de tennis ou de basket et suivre le classement en points. |

La page multisports propose aussi des filtres pour le basket NBA, le hockey NHL, le football américain et le rugby. Les rencontres affichées dépendent du programme disponible.

## Loteries

| Jeu | Accès direct |
| --- | --- |
| [Loto](https://lecoupsur.com/loto) | Dernier tirage, numéro Chance et archives |
| [EuroMillions](https://lecoupsur.com/euromillions) | Résultats, étoiles et historique |
| [Keno](https://lecoupsur.com/keno) | Tirage du soir, multiplicateur et résultats précédents |
| [Amigo](https://lecoupsur.com/amigo#archives-officielles) | Historique par date, grille personnelle et tri des gains à 2 € |

[Comparer une grille Amigo](./docs/guide.md#comparer-une-grille-amigo) · [Accéder aux grilles gratuites](https://lecoupsur.com/#grilles-gratuites) · [Lire le guide des rubriques](./docs/guide.md)

## Compte et assistance

Certaines analyses et statistiques nécessitent un accès VIP. Les grilles gratuites sont proposées après une annonce interne, dans la limite de cinq par jour et par navigateur.

- [Consulter les formules VIP](https://lecoupsur.com/tarifs) et [gérer son compte](https://lecoupsur.com/client).
- [Contacter le support](https://lecoupsur.com/support) ou [signaler un problème de sécurité](./SECURITY.md).
- [Mentions légales](https://lecoupsur.com/mentions-legales) · [Conditions générales de vente](https://lecoupsur.com/cgv) · [Confidentialité](https://lecoupsur.com/confidentialite)

Jeux d’argent réservés aux personnes majeures. Les simulations et les résultats passés ne garantissent aucun gain.

© 2026 Le Coup Sûr · Tous droits réservés. [Conditions de réutilisation](./LICENSE).

## [Atelier Amigo](https://lecoupsur.com/amigo#analyse)

Créez une grille avec une somme exacte ou une fourchette, recherchez vos numéros par couleur, comparez deux grilles à 2 € par tirage et explorez les profils de tirages proches. La génération est traitée par le site et la comparaison se fait dans le navigateur. Les tirages passés ne prédisent aucun gain.

## Documentation et n8n

Les [exemples n8n](https://lecoupsur.com/developpeurs/n8n), le [guide MCP](https://lecoupsur.com/developpeurs/mcp) et la [console développeurs](https://lecoupsur.com/developpeurs) sont disponibles sur le site. Cette copie de l’interface dépend des services hébergés pour les actions serveur. Utilisez les liens du site pour télécharger les exemples.

---

## Auteur & Chaîne YouTube

- **Auteur / Mainteneur :** **علاء الدين دندن**
- **YouTube :** [@علاء_الدين_دندن](https://www.youtube.com/@%D8%B9%D9%84%D8%A7%D8%A1_%D8%A7%D9%84%D8%AF%D9%8A%D9%86_%D8%AF%D9%86%D8%AF%D9%86)
- **GitHub :** [علاء الدين دندن](https://github.com/alaa-denden)
