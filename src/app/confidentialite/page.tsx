import Link from 'next/link';
import React from 'react';

export default function ConfidentialitePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-sm text-slate-300">
      <h1 className="text-2xl font-black text-white">Politique de Confidentialité (RGPD)</h1>
      <div className="spotlight-card rounded-2xl p-6 space-y-3 leading-relaxed">
        <h2 className="pub-topic">Données collectées</h2>
        <p>Adresse e-mail d’authentification, préférences de notification (Push App Mobile prioritaire / numéro WhatsApp secondaire optionnel) et grilles Loto sauvegardées par l’utilisateur.
        </p>
        <h2 className="pub-topic">Publicité et Cookies Google AdSense</h2>
        <p>Ce site utilise Google AdSense, un service de régie publicitaire fourni par Google LLC. Des fournisseurs tiers, y compris Google, utilisent des cookies pour diffuser des annonces en fonction des visites antérieures des utilisateurs sur ce site Web ou sur d’autres sites Web.
        </p>
        <p>
          Grâce aux cookies publicitaires, Google et ses partenaires peuvent adapter les annonces diffusées en fonction de votre navigation. Vous pouvez désactiver la publicité personnalisée à tout moment depuis les{' '}
          <a
            href="https://adssettings.google.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 underline hover:text-cyan-300"
          >
            Paramètres des annonces Google
          </a>{' '}
          ou sur{' '}
          <a
            href="https://www.aboutads.info/choices/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-cyan-400 underline hover:text-cyan-300"
          >
            aboutads.info
          </a>
          .
        </p>
        <h2 className="pub-topic">Sécurité</h2>
        <p>Aucune donnée bancaire n’est stockée sur nos serveurs (délégation PCI-DSS niveau 1 à Stripe). Les mots de passe sont hachés et isolés par notre service d’authentification sécurisé.
        </p>
        <h2 className="pub-topic">Droits RGPD</h2>
        <p>Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez à tout moment d’un droit d’accès, de rectification, de portabilité et de suppression intégrale de vos données depuis l’Espace Client ou en contactant l’éditeur via les Mentions Légales.
        </p>
      </div>
      <aside className="pub-overview">
        <h2>Gérer vos préférences sur cet appareil</h2>
        <p>Depuis <Link href="/client">votre profil</Link>, vous pouvez changer le fond et effacer les préférences conservées dans ce navigateur. Sur un appareil partagé, pensez aussi à vous déconnecter.</p>
        <p>Si vous avez créé une clé pour n8n, ouvrez <Link href="/developpeurs">l’espace développeur</Link> pour la révoquer. En cas de demande au support, ne joignez ni clé privée ni code de connexion.</p>
        <nav className="pub-links" aria-label="Aide et confidentialité"><Link href="/support">Demande sur mes données</Link><Link href="/mentions-legales">Mentions légales</Link><Link href="/cgv">Conditions de vente</Link></nav>
      </aside>
    </div>
  );
}
