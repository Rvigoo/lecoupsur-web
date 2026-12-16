import React from 'react';

export default function CgvPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-sm text-slate-300">
      <h1 className="text-2xl font-black text-white">Conditions Générales de Vente (CGV)</h1>
      <div className="spotlight-card rounded-2xl p-6 space-y-3 leading-relaxed">
        <p>
          <strong>1. Objet :</strong> Les présentes CGV régissent l’accès aux outils numériques d’analyse statistique Le Coup Sûr (lecoupsur.com) via l’Espace Client Web et l’Application Mobile officielle (ainsi que l’option secondaire WhatsApp).
        </p>
        <p>
          <strong>2. Formules &amp; Paiement :</strong> Les paiements sont traités de manière sécurisée par Stripe. Les abonnements sont sans engagement de durée et résiliables en un clic depuis votre espace client ou sur simple demande au support.
        </p>
        <p>
          <strong>3. Livraison immédiate :</strong> L’activation des droits VIP sur votre compte et dans l’Application Mobile est immédiate dès confirmation du règlement.
        </p>
      </div>
    </div>
  );
}
