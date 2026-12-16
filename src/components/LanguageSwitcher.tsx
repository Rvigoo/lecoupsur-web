'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Globe, Check } from 'lucide-react';

export type AppLang = 'fr' | 'en' | 'de' | 'ar';

const LANG_OPTIONS: Array<{ code: AppLang; label: string; short: string; flag: string }> = [
  { code: 'fr', label: 'Français', short: 'FR', flag: '🇫🇷' },
  { code: 'en', label: 'English', short: 'EN', flag: '🇬🇧' },
  { code: 'de', label: 'Deutsch', short: 'DE', flag: '🇩🇪' },
  { code: 'ar', label: 'العربية', short: 'AR', flag: '🇲🇦' },
];

// Dictionnaire léger en mémoire (0 stockage disque/localStorage)
const PHRASES: Record<string, Record<Exclude<AppLang, 'fr'>, string>> = {
  // Navigation principale
  'Accueil': { en: 'Home', de: 'Startseite', ar: 'الرئيسية' },
  'Salon Live': { en: 'Live Room', de: 'Live-Raum', ar: 'البث المباشر' },
  'Arène': { en: 'Arena', de: 'Arena', ar: 'الساحة' },
  'Foot': { en: 'Football', de: 'Fußball', ar: 'كرة القدم' },
  'Turf PMU': { en: 'Turf PMU', de: 'Pferdewetten', ar: 'سباق الخيل' },
  'Loto Foot': { en: 'Loto Foot', de: 'Fußball-Toto', ar: 'توتو الكرة' },
  'Loterie': { en: 'Lottery', de: 'Lotterie', ar: 'اليانصيب' },
  'Tarifs': { en: 'Pricing', de: 'Preise', ar: 'الأسعار' },
  'Espace Client': { en: 'Client Area', de: 'Kundenbereich', ar: 'حساب العميل' },
  'Mon Profil': { en: 'My Profile', de: 'Mein Profil', ar: 'ملفي الشخصي' },
  'Client': { en: 'Client', de: 'Kunde', ar: 'العميل' },

  // Loterie & Jeux
  'Loto FDJ': { en: 'Loto FDJ', de: 'Loto FDJ', ar: 'لوتو FDJ' },
  'EuroMillions': { en: 'EuroMillions', de: 'EuroMillions', ar: 'يورومليونز' },
  'Keno FDJ': { en: 'Keno FDJ', de: 'Keno FDJ', ar: 'كينو FDJ' },
  'Amigo FDJ': { en: 'Amigo FDJ', de: 'Amigo FDJ', ar: 'أميغو FDJ' },
  '3 Mois IA VIP Offerts': { en: '3 Months AI VIP Free', de: '3 Monate KI-VIP Gratis', ar: '3 أشهر VIP مجانية' },
  'Activer IA VIP': { en: 'Activate AI VIP', de: 'KI-VIP aktivieren', ar: 'تفعيل VIP' },
  'Sync Direct': { en: 'Live Sync', de: 'Live-Sync', ar: 'تحديث مباشر' },
  'Actualiser': { en: 'Refresh', de: 'Aktualisieren', ar: 'تحديث' },
  'Copier le tirage': { en: 'Copy draw', de: 'Ziehung kopieren', ar: 'نسخ السحب' },
  'Résultat copié': { en: 'Result copied', de: 'Ergebnis kopiert', ar: 'تم النسخ' },
  'Analyser ce tirage': { en: 'Analyze this draw', de: 'Ziehung analysieren', ar: 'تحليل هذا السحب' },
  'Résultat Officiel Loto FDJ': { en: 'Official Loto FDJ Result', de: 'Offizielles Loto FDJ Ergebnis', ar: 'النتيجة الرسمية للوتو FDJ' },
  'Résultat Officiel EuroMillions': { en: 'Official EuroMillions Result', de: 'Offizielles EuroMillions Ergebnis', ar: 'النتيجة الرسمية ليورومليونز' },
  'Résultat Officiel Keno FDJ': { en: 'Official Keno FDJ Result', de: 'Offizielles Keno FDJ Ergebnis', ar: 'النتيجة الرسمية لكينو FDJ' },
  'Tirages Officiels Précédents': { en: 'Previous Official Draws', de: 'Vorherige offizielle Ziehungen', ar: 'السحوبات الرسمية السابقة' },
  'Période :': { en: 'Period:', de: 'Zeitraum:', ar: 'الفترة:' },
  'Tirages :': { en: 'Draws:', de: 'Ziehungen:', ar: 'السحوبات:' },
  "Aujourd'hui": { en: 'Today', de: 'Heute', ar: 'اليوم' },
  'Tous': { en: 'All', de: 'Alle', ar: 'الكل' },
  '20 tirages': { en: '20 draws', de: '20 Ziehungen', ar: '20 سحب' },
  '50 tirages': { en: '50 draws', de: '50 Ziehungen', ar: '50 سحب' },
  '100 tirages': { en: '100 draws', de: '100 Ziehungen', ar: '100 سحب' },
  '250 tirages': { en: '250 draws', de: '250 Ziehungen', ar: '250 سحب' },
  'Optimiseur 2€': { en: '2€ Optimizer', de: '2€-Optimierer', ar: 'محسّن 2 يورو' },
  'Équilibre IA': { en: 'AI Balance', de: 'KI-Balance', ar: 'توازن الذكاء الاصطناعي' },
  'Chauds': { en: 'Hot', de: 'Heiß', ar: 'الأكثر خروجاً' },
  'Écarts': { en: 'Overdue', de: 'Überfällig', ar: 'المتأخرة' },
  'Top Numéros Chauds': { en: 'Top Hot Numbers', de: 'Top heiße Zahlen', ar: 'أكثر الأرقام سخونة' },
  'Plus Grands Écarts (Retards)': { en: 'Largest Gaps (Overdue)', de: 'Größte Rückstände', ar: 'أكبر الفجوات (المتأخرة)' },
  'Numéros Froids': { en: 'Cold Numbers', de: 'Kalte Zahlen', ar: 'الأرقام الباردة' },
  'Afficher le barème': { en: 'Show payout table', de: 'Gewinntabelle anzeigen', ar: 'إظهار جدول الأرباح' },
  'Masquer le barème': { en: 'Hide payout table', de: 'Gewinntabelle ausblenden', ar: 'إخفاء جدول الأرباح' },
  'Copier': { en: 'Copy', de: 'Kopieren', ar: 'نسخ' },
  'Copié': { en: 'Copied', de: 'Kopiert', ar: 'تم النسخ' },
  'Simuler': { en: 'Simulate', de: 'Simulieren', ar: 'محاكاة' },
  'Scanner': { en: 'Scan', de: 'Scannen', ar: 'فحص' },
  'Débloquer': { en: 'Unlock', de: 'Freischalten', ar: 'فتح' },
  'Réduire': { en: 'Collapse', de: 'Einklappen', ar: 'تقليص' },
  'Voir les Tarifs': { en: 'View Pricing', de: 'Preise ansehen', ar: 'عرض الأسعار' },
  '3 Mois VIP Offerts': { en: '3 Months VIP Free', de: '3 Monate VIP Gratis', ar: '3 أشهر VIP مجانية' },

  // Footer & Général
  'Univers Pronostics': { en: 'Predictions Hub', de: 'Prognosen-Welt', ar: 'عالم التوقعات' },
  'Espace Membre': { en: 'Member Area', de: 'Mitgliederbereich', ar: 'فضاء الأعضاء' },
  'Légal & Sécurité': { en: 'Legal & Security', de: 'Rechtliches & Sicherheit', ar: 'القانون والأمان' },
  'Mentions Légales': { en: 'Legal Notice', de: 'Impressum', ar: 'إشعار قانوني' },
  'Conditions Générales de Vente (CGV)': { en: 'Terms of Sale', de: 'AGB', ar: 'شروط البيع' },
  'Confidentialité & RGPD': { en: 'Privacy & GDPR', de: 'Datenschutz & DSGVO', ar: 'الخصوصية' },
  'Support & Assistance': { en: 'Support & Help', de: 'Support & Hilfe', ar: 'الدعم والمساعدة' },
};

const originalTextMap = new WeakMap<Text, string>();

function applyDomTranslation(lang: AppLang) {
  if (typeof document === 'undefined') return;
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';

  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const nodes: Text[] = [];
  let current = walker.nextNode();
  while (current) {
    if (current.nodeType === Node.TEXT_NODE) {
      nodes.push(current as Text);
    }
    current = walker.nextNode();
  }

  for (const node of nodes) {
    const parentTag = node.parentElement?.tagName;
    if (parentTag === 'SCRIPT' || parentTag === 'STYLE' || parentTag === 'NOSCRIPT') continue;

    if (!originalTextMap.has(node)) {
      originalTextMap.set(node, node.nodeValue || '');
    }
    const orig = originalTextMap.get(node) || '';
    const trimmed = orig.trim();
    if (!trimmed) continue;

    if (lang === 'fr') {
      if (node.nodeValue !== orig) node.nodeValue = orig;
      continue;
    }

    const entry = PHRASES[trimmed];
    if (entry && entry[lang]) {
      const leading = orig.slice(0, orig.indexOf(trimmed));
      const trailing = orig.slice(orig.indexOf(trimmed) + trimmed.length);
      node.nodeValue = `${leading}${entry[lang]}${trailing}`;
    } else if (node.nodeValue !== orig) {
      node.nodeValue = orig;
    }
  }
}

export default function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const [lang, setLang] = useState<AppLang>('fr');
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    applyDomTranslation(lang);
  }, [lang]);

  const currentOpt = LANG_OPTIONS.find((o) => o.code === lang) || LANG_OPTIONS[0];

  return (
    <div ref={boxRef} className="relative shrink-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        title="Langue / Language (FR, EN, DE, AR)"
        aria-label="Changer de langue"
        aria-expanded={open}
        className={`${
          compact ? 'px-2 py-1.5' : 'px-2 py-1.5'
        } rounded-full bg-white/[0.05] hover:bg-white/[0.12] border border-white/10 text-slate-200 hover:text-cyan-300 transition-colors cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold`}
      >
        <Globe className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
        <span>{currentOpt.short}</span>
      </button>

      {open ? (
        <div
          dir="ltr"
          className="absolute right-0 mt-2 w-40 rounded-2xl bg-[#0d1424]/95 border border-white/15 shadow-2xl backdrop-blur-xl p-1.5 z-50 space-y-0.5"
        >
          {LANG_OPTIONS.map((opt) => {
            const active = opt.code === lang;
            return (
              <button
                key={opt.code}
                type="button"
                onClick={() => {
                  setLang(opt.code);
                  setOpen(false);
                }}
                className={`w-full px-2.5 py-2 rounded-xl text-xs font-bold flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/35'
                    : 'text-slate-200 hover:bg-white/[0.08]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span>{opt.flag}</span>
                  <span>{opt.label}</span>
                </span>
                {active ? <Check className="w-3.5 h-3.5 text-cyan-300" /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
