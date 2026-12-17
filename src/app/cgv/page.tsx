import Link from 'next/link';
import React from 'react';

export default function CgvPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6 text-sm text-slate-300">
      <h1 className="text-2xl font-black text-white">Conditions Générales de Vente (CGV)</h1>
      <div className="spotlight-card rounded-2xl p-6 space-y-3 leading-relaxed">
        <h2 className="pub-topic">1. Objet</h2>
        <p>Les présentes CGV régissent l’accès aux outils numériques d’analyse statistique Le Coup Sûr (lecoupsur.com) via l’Espace Client Web et l’Application Mobile officielle (ainsi que l’option secondaire WhatsApp).
        </p>
        <h2 className="pub-topic">2. Formules &amp; Paiement</h2>
        <p>Les paiements sont traités de manière sécurisée par Stripe. Les abonnements sont sans engagement de durée et résiliables en un clic depuis votre espace client ou sur simple demande au support.
        </p>
        <h2 className="pub-topic">3. Livraison immédiate</h2>
        <p>L’activation des droits VIP sur votre compte et dans l’Application Mobile est immédiate dès confirmation du règlement.
        </p>
      </div>
      <aside className="pub-overview">
        <h2>Retrouver votre formule et vos justificatifs</h2>
        <p>Consultez les <Link href="/tarifs">tarifs VIP</Link> pour comparer les durées. Après une souscription, utilisez l’adresse associée au paiement dans <Link href="/client">votre espace client</Link>. Pour une demande de facture, précisez la formule et la date du règlement sans transmettre de données bancaires.</p>
        <nav className="pub-links" aria-label="Suivi de votre commande"><Link href="/support">Demander une facture</Link><Link href="/confidentialite">Données personnelles</Link><Link href="/mentions-legales">Mentions légales</Link></nav>
      </aside>
    </div>
  );
}
