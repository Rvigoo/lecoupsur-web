'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ShieldCheck, SlidersHorizontal, X } from 'lucide-react';

interface ConsentState {
  essential: true;
  analytics: boolean;
  ads: boolean;
  updatedAt: string;
}

const STORAGE_KEY = 'lecoupsur_consent_v1';

function pushGoogleConsent(analytics: boolean, ads: boolean) {
  if (typeof window === 'undefined') return;
  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...a: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  function gtag(...args: unknown[]) {
    w.dataLayer!.push(args);
  }
  const fn = w.gtag || gtag;
  fn('consent', 'update', {
    ad_storage: ads ? 'granted' : 'denied',
    ad_user_data: ads ? 'granted' : 'denied',
    ad_personalization: ads ? 'granted' : 'denied',
    analytics_storage: analytics ? 'granted' : 'denied',
  });
}

export function ManageCookiesButton() {
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event('open-cookie-consent'))}
      className="hover:text-cyan-300 transition-colors cursor-pointer text-left"
    >
      Gérer les cookies
    </button>
  );
}

export default function CookieConsentBanner() {
  const [visible, setVisible] = useState(false);
  const [customOpen, setCustomOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [ads, setAds] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setVisible(true);
      } else {
        const parsed = JSON.parse(raw) as ConsentState;
        setAnalytics(Boolean(parsed.analytics));
        setAds(Boolean(parsed.ads));
        pushGoogleConsent(Boolean(parsed.analytics), Boolean(parsed.ads));
      }
    } catch {
      setVisible(true);
    }

    const onOpen = () => {
      setVisible(true);
      setCustomOpen(true);
    };
    window.addEventListener('open-cookie-consent', onOpen);
    return () => window.removeEventListener('open-cookie-consent', onOpen);
  }, []);

  function saveChoice(nextAnalytics: boolean, nextAds: boolean) {
    const payload: ConsentState = {
      essential: true,
      analytics: nextAnalytics,
      ads: nextAds,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
    pushGoogleConsent(nextAnalytics, nextAds);
    setAnalytics(nextAnalytics);
    setAds(nextAds);
    window.dispatchEvent(new CustomEvent('lcs-consent',{detail:{ads:nextAds,analytics:nextAnalytics}}));
    setVisible(false);
    setCustomOpen(false);
  }

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Gestion des cookies et conditions d’utilisation"
      className="fixed bottom-3 left-3 right-3 sm:left-5 sm:right-auto sm:max-w-lg z-[100] max-h-[85dvh] overflow-y-auto rounded-2xl border border-cyan-500/30 bg-[#081224]/95 backdrop-blur-xl shadow-2xl shadow-black/70 p-4 sm:p-5 text-slate-200"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
          </div>
          <div>
            <h2 className="text-xs sm:text-sm font-black text-white">
              Vos choix de cookies
            </h2>

          </div>
        </div>
        <button
          type="button"
          onClick={() => saveChoice(false, false)}
          aria-label="Continuer sans accepter"
          className="text-slate-400 hover:text-white p-1 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="mt-2.5 text-[11.5px] leading-relaxed text-slate-300">
        Les cookies nécessaires permettent la connexion. Vous pouvez aussi autoriser la mesure d’audience et la publicité.{' '}
        <Link href="/confidentialite" className="text-cyan-300 underline">En savoir plus</Link>
      </p>

      {customOpen && (
        <div className="mt-3 space-y-2 rounded-xl bg-white/[0.03] border border-white/10 p-3 text-xs">
          <label className="flex items-center justify-between gap-2 text-slate-300">
            <span>
              <strong className="text-white">Essentiels</strong> (connexion, sécurité, thème)
            </span>
            <span className="text-[10px] font-bold text-cyan-400">Toujours actif</span>
          </label>
          <label className="flex items-center justify-between gap-2 cursor-pointer text-slate-300">
            <span>
              <strong className="text-white">Mesure d’audience</strong> (performance du site)
            </span>
            <input
              type="checkbox"
              checked={analytics}
              onChange={(e) => setAnalytics(e.target.checked)}
              className="accent-cyan-400 w-4 h-4 cursor-pointer"
            />
          </label>
          <label className="flex items-center justify-between gap-2 cursor-pointer text-slate-300">
            <span>
              <strong className="text-white">Publicité &amp; AdSense</strong> (annonces adaptées)
            </span>
            <input
              type="checkbox"
              checked={ads}
              onChange={(e) => setAds(e.target.checked)}
              className="accent-cyan-400 w-4 h-4 cursor-pointer"
            />
          </label>
        </div>
      )}

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => saveChoice(true, true)}
          className="flex-1 min-w-[108px] min-h-11 px-2 py-2 rounded-xl bg-slate-800 border border-slate-500 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer transition-colors"
        >
          Tout accepter
        </button>
        <button
          type="button"
          onClick={() => saveChoice(false, false)}
          className="flex-1 min-w-[108px] min-h-11 px-2 py-2 rounded-xl bg-slate-800 border border-slate-500 hover:bg-slate-700 text-white text-xs font-bold cursor-pointer transition-colors"
        >
          Tout refuser
        </button>
        {customOpen ? (
          <button
            type="button"
            onClick={() => saveChoice(analytics, ads)}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black cursor-pointer transition-colors"
          >
            Enregistrer mes choix
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCustomOpen(true)}
            className="px-3 py-2 rounded-xl bg-transparent hover:bg-white/[0.06] border border-white/10 text-slate-300 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Personnaliser</span>
          </button>
        )}
      </div>
    </div>
  );
}
