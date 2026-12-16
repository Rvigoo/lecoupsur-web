# Le Coup Sûr

© 2026 Le Coup Sûr · Tous droits réservés. La réutilisation des créations protégées nécessite une autorisation, sous réserve des exceptions applicables. [Conditions de réutilisation](./LICENSE).

Interface web Next.js, React et TypeScript pour les courses, le football, les résultats des loteries et les simulations Amigo. L’illustration d’accueil est fournie en WebP.

## Construction

Utiliser Node.js 24 et npm. Exécuter `npm ci`, puis `npm run build` et `npm start`.

## Périmètre du dépôt

Le dépôt contient uniquement l’interface et ses ressources publiques. Les écrans appellent les services du site sur la même origine. Le serveur, les données des membres, les archives des jeux, les clés, les identifiants publicitaires et l’administration sont exclus. Un hébergement sans ces services peut afficher l’interface, mais les résultats, la connexion et les abonnements nécessitent leurs services respectifs.

Le lecteur de démonstration utilise la vidéo publique hébergée sur le site. Les mentions légales renvoient à leur version publiée.

Les paramètres publics d’authentification, de contrôle de formulaire et de publicité sont fournis par la plateforme d’hébergement. Aucune valeur privée ne doit être placée dans une variable accessible au navigateur.

## Simulations

Les sept numéros sont comparés aux tirages publiés. Le barème de base utilise 2 € par tirage et ne tient pas compte des plafonds ni des opérations spéciales. Le tirage utilisé pour choisir les numéros est affiché hors bilan par défaut. Les résultats passés ne prédisent aucun gain.
