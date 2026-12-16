import React from 'react';

export default function ConfidentialitePage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-sm text-slate-300">
      <h1 className="text-2xl font-black text-white">Politique de Confidentialité (RGPD)</h1>
      <div className="spotlight-card rounded-2xl p-6 space-y-3 leading-relaxed">
        <p>
          <strong>Données collectées :</strong> Adresse e-mail d’authentification, préférences de notification (Push App Mobile prioritaire / numéro WhatsApp secondaire optionnel) et grilles Loto sauvegardées par l’utilisateur.
        </p>
        <p>
          <strong>Publicité et Cookies Google AdSense :</strong> Ce site utilise Google AdSense, un service de régie publicitaire fourni par Google LLC. Des fournisseurs tiers, y compris Google, utilisent des cookies pour diffuser des annonces en fonction des visites antérieures des utilisateurs sur ce site Web ou sur d’autres sites Web.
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
        <p>
          <strong>Sécurité :</strong> Aucune donnée bancaire n’est stockée sur nos serveurs (délégation PCI-DSS niveau 1 à Stripe). Les mots de passe sont hachés et isolés par notre service d’authentification sécurisé.
        </p>
        <p>
          <strong>Droits RGPD :</strong> Conformément au Règlement Général sur la Protection des Données (RGPD), vous disposez à tout moment d’un droit d’accès, de rectification, de portabilité et de suppression intégrale de vos données depuis l’Espace Client ou en contactant l’éditeur via les Mentions Légales.
        </p>
      </div>
    </div>
  );
}
