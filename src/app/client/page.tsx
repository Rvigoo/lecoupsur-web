'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  User,
  Smartphone,
  Download,
  CheckCircle2,
  Crown,
  Dices,
  Trash2,
  LogOut,
  MessageCircle,
  BellRing,
  Copy,
  Check,
  Sparkles,
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  Sun,
  Moon,
  KeyRound,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import { CLIENT_AVATARS, getAvatarById } from '@/lib/avatars';
import TurnstileWidget from '@/components/TurnstileWidget';

const TURNSTILE_SITE_KEY =
  process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || '';

const INSTALL_URL = '/app';

export default function ClientPortalPage() {
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [forgotStep, setForgotStep] = useState<'email' | 'verify'>('email');
  const [captchaToken, setCaptchaToken] = useState('');
  const [captchaReset, setCaptchaReset] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsappSecondary, setWhatsappSecondary] = useState(false);

  const [loadingAuth, setLoadingAuth] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [profile, setProfile] = useState<any>(null);
  const [savedGrids, setSavedGrids] = useState<any[]>([]);
  const [predictions, setPredictions] = useState<any[]>([]);
  const [copiedId, setCopiedId] = useState('');
  const [lifetimeCode, setLifetimeCode] = useState<string | null>(null);
  const [generatingCode, setGeneratingCode] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lcs_theme');
      if (saved === 'light') {
        setThemeMode('light');
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      }
    } catch {}
  }, []);

  const handleToggleTheme = (next: 'dark' | 'light') => {
    setThemeMode(next);
    try {
      localStorage.setItem('lcs_theme', next);
    } catch {}
    if (next === 'light') {
      document.documentElement.classList.add('light');
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.remove('light');
      document.documentElement.classList.add('dark');
    }
  };

  const loadClientPortal = async (accessToken?: string) => {
    try {
      const supabase = getSupabaseBrowser();
      const token =
        accessToken || (await supabase.auth.getSession()).data.session?.access_token || '';
      if (!token) {
        setProfile(null);
        setCheckingSession(false);
        return;
      }

      const res = await fetch('/api/client/profile', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data?.success) {
        setProfile(data.profile);
        setDisplayName(data.profile.displayName || '');
        setPhone(data.profile.phone || '');
        setWhatsappSecondary(Boolean(data.profile.whatsappSecondary));
        setSavedGrids(data.savedGrids || []);
        setPredictions(data.predictions || []);
        try {
          const lcRes = await fetch('/api/client/lifetime-code', {
            headers: { Authorization: `Bearer ${token}` },
          });
          const lcData = await lcRes.json();
          if (lcRes.ok && lcData?.code) {
            setLifetimeCode(lcData.code);
          }
        } catch {}
      } else {
        setProfile(null);
      }
    } catch {
      setProfile(null);
    }
    setCheckingSession(false);
  };

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('payment') === 'success') {
        const plan = params.get('plan') || 'VIP';
        setStatusMsg(`✓ Paiement Stripe confirmé (${plan}) ! Votre accès VIP est en cours de synchronisation.`);
      }
    }
    loadClientPortal();
  }, []);

  const handleGoogleLogin = async () => {
    setErrorMsg('');
    setStatusMsg('');
    setLoadingAuth(true);
    try {
      const supabase = getSupabaseBrowser();
      const origin = window.location.origin;
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${origin}/auth/callback?next=/client`,
        },
      });
      if (error) {
        setErrorMsg(error.message);
        setLoadingAuth(false);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Impossible de lancer la connexion Google.');
      setLoadingAuth(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setLoadingAuth(true);

    try {
      const supabase = getSupabaseBrowser();
      const needsCaptcha = Boolean(TURNSTILE_SITE_KEY) && !(mode === 'forgot' && forgotStep === 'verify');
      if (needsCaptcha && !captchaToken) {
        setErrorMsg('Veuillez valider la vérification anti-robot (CAPTCHA).');
        setLoadingAuth(false);
        return;
      }

      if (needsCaptcha && captchaToken) {
        const tvRes = await fetch('/api/turnstile/verify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: captchaToken }),
        });
        const tvData = await tvRes.json().catch(() => ({ success: false }));
        if (!tvRes.ok || !tvData?.success) {
          setErrorMsg(tvData?.error || 'Vérification anti-robot refusée. Veuillez réessayer.');
          setCaptchaReset((n) => n + 1);
          setCaptchaToken('');
          setLoadingAuth(false);
          return;
        }
      }

      if (mode === 'register') {
        const origin = window.location.origin;
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: `${origin}/auth/callback?next=/client`,
            ...(captchaToken ? { captchaToken } : {}),
            data: {
              display_name: displayName.trim() || email.split('@')[0],
              phone: phone.trim(),
              whatsapp_secondary: whatsappSecondary,
            },
          },
        });

        if (signUpError) {
          setErrorMsg(signUpError.message || 'Impossible de créer le compte.');
          setLoadingAuth(false);
          return;
        }

        if (signUpData.session?.access_token) {
          // Synchronise les métadonnées VIP / Android côté serveur avec le token de session
          await fetch('/api/client/register', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${signUpData.session.access_token}`,
            },
            body: JSON.stringify({
              email,
              password,
              displayName,
              phone,
              whatsappSecondary,
              userId: signUpData.user?.id,
            }),
          }).catch(() => {});
        }

        if (!signUpData.session) {
          setStatusMsg(
            `✉️ Un lien de confirmation vient d'être envoyé à ${email.trim().toLowerCase()}. Cliquez sur ce lien dans votre boîte mail pour activer votre compte.`
          );
          setLoadingAuth(false);
          return;
        }

        await loadClientPortal(signUpData.session.access_token);
        setLoadingAuth(false);
        return;
      }

      if (mode === 'forgot') {
        const cleanEmail = email.trim().toLowerCase();
        if (forgotStep === 'email') {
          const { error: otpErr } = await supabase.auth.signInWithOtp({
            email: cleanEmail,
            options: {
              shouldCreateUser: false,
              ...(captchaToken ? { captchaToken } : {}),
            },
          });
          if (otpErr) {
            setErrorMsg(otpErr.message || "Impossible d'envoyer le code.");
            setLoadingAuth(false);
            return;
          }
          setForgotStep('verify');
          setStatusMsg(`✉️ Un code de vérification à 6 chiffres a été envoyé à ${cleanEmail}.`);
          setLoadingAuth(false);
          return;
        }

        const { data: verifyData, error: verifyErr } = await supabase.auth.verifyOtp({
          email: cleanEmail,
          token: otpCode.trim(),
          type: 'email',
        });
        if (verifyErr || !verifyData.session) {
          setErrorMsg(verifyErr?.message || 'Code invalide ou expiré.');
          setLoadingAuth(false);
          return;
        }
        const { error: updErr } = await supabase.auth.updateUser({ password: newPassword });
        if (updErr) {
          setErrorMsg(updErr.message || 'Impossible de mettre à jour le mot de passe.');
          setLoadingAuth(false);
          return;
        }
        setStatusMsg('✓ Mot de passe mis à jour avec succès !');
        await loadClientPortal(verifyData.session.access_token);
        setLoadingAuth(false);
        return;
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim().toLowerCase(),
        password,
        options: captchaToken ? { captchaToken } : undefined,
      });

      if (error || !data.session) {
        setErrorMsg(error?.message || 'Identifiants incorrects.');
        setLoadingAuth(false);
        return;
      }

      await loadClientPortal(data.session.access_token);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Erreur de connexion.');
    } finally {
      if (TURNSTILE_SITE_KEY) {
        setCaptchaToken('');
        setCaptchaReset((n) => n + 1);
      }
      setLoadingAuth(false);
    }
  };

  const handleSavePreferences = async () => {
    setStatusMsg('');
    setErrorMsg('');
    const supabase = getSupabaseBrowser();
    const token = (await supabase.auth.getSession()).data.session?.access_token || '';
    const res = await fetch('/api/client/profile', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        displayName,
        phone,
        mobilePriority: true,
        whatsappSecondary,
      }),
    });
    const data = await res.json();
    if (res.ok && data?.success) {
      setProfile(data.profile);
      setStatusMsg('✓ Vos préférences App Mobile & WhatsApp secondaire sont mises à jour !');
    } else {
      setErrorMsg(data?.error || 'Erreur lors de la mise à jour.');
    }
  };

  const handleDeleteGrid = async (gridId: string) => {
    const supabase = getSupabaseBrowser();
    const token = (await supabase.auth.getSession()).data.session?.access_token || '';
    const res = await fetch('/api/client/profile', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ action: 'delete_grid', gridId }),
    });
    const data = await res.json();
    if (res.ok && data?.success) {
      setSavedGrids(data.savedGrids || []);
    }
  };

  const handleUpgrade = async (planKey: string) => {
    const res = await fetch('/api/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ plan: planKey, email: profile?.email, phone, userId: profile?.id }),
    });
    const data = await res.json();
    if (data?.url) window.location.assign(data.url);
  };

  const handleGenerateLifetimeCode = async () => {
    setGeneratingCode(true);
    setErrorMsg('');
    setStatusMsg('');
    try {
      const supabase = getSupabaseBrowser();
      const token = (await supabase.auth.getSession()).data.session?.access_token || '';
      const res = await fetch('/api/client/lifetime-code', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data?.code) {
        setLifetimeCode(data.code);
        setStatusMsg(data.message || '✓ Code à 6 chiffres généré !');
      } else {
        setErrorMsg(data?.error || 'Impossible de générer le code.');
      }
    } catch {
      setErrorMsg('Erreur réseau lors de la génération du code.');
    } finally {
      setGeneratingCode(false);
    }
  };

  const handleLogout = async () => {
    const supabase = getSupabaseBrowser();
    await supabase.auth.signOut();
    setProfile(null);
  };

  if (checkingSession) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center text-sm text-slate-400">
        Connexion sécurisée en cours…
      </div>
    );
  }

  if (!profile) {
    const passScore =
      (password.length >= 6 ? 1 : 0) +
      (password.length >= 10 || /[A-Z]/.test(password) ? 1 : 0) +
      (/[0-9]/.test(password) && /[^A-Za-z0-9]/.test(password) ? 1 : 0);

    return (
      <div className="min-h-[calc(100dvh-110px)] flex items-center justify-center px-4 py-8 overflow-x-hidden">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* COLONNE GAUCHE : AVANTAGES VIP */}
          <div className="lg:col-span-5 spotlight-card rounded-3xl p-6 sm:p-8 border border-cyan-500/25 bg-gradient-to-br from-[#071326] via-[#060d1b] to-[#050911] flex flex-col justify-between gap-6">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-[11px] font-bold uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>3 Mois VIP Offerts</span>
              </span>
              <h2 className="text-2xl sm:text-3xl font-black text-white leading-tight">
                Votre Espace Client Le Coup Sûr
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Un seul compte sécurisé pour débloquer vos pronostics IA sur le Web et synchroniser votre code VIP sur l’Application Mobile Android.
              </p>

              <ul className="space-y-3 pt-2 text-xs text-slate-200">
                {[
                  'Turf PMU Quinté+ & Réunions R1–R5 + Cartes PNG HD',
                  'Football H2H, Scores Exacts & Value Bets en direct',
                  'Loto Foot 7–15, Loto FDJ, EuroMillions & Keno',
                  'Code d’activation Android 6 chiffres généré en 1 clic',
                  'Sans engagement • Paiement Stripe & Support 7j/7',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
              <Link href="/tarifs" className="text-cyan-300 font-bold hover:underline">
                Voir les formules VIP →
              </Link>
              <Link href="/app" className="text-emerald-300 font-bold hover:underline">
                Installation web →
              </Link>
            </div>
          </div>

          {/* COLONNE DROITE : FORMULAIRE AUTH */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="lg:col-span-7 w-full rounded-3xl bg-[#09111f]/95 backdrop-blur-xl border border-white/10 shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-5 sm:p-7 space-y-4 flex flex-col justify-center"
          >
          {/* Logo + En-tête compact */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-br from-cyan-500/20 to-teal-500/10 border border-cyan-400/30 flex items-center justify-center">
              <img
                src="/lecoupsur-pro-logo.svg"
                alt="Le Coup Sûr"
                className="w-6 h-6 object-contain"
              />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-black tracking-tight text-white leading-tight">
                {mode === 'forgot'
                  ? 'Mot de passe oublié'
                  : mode === 'register'
                  ? 'Créer votre compte'
                  : 'Connexion'}
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-400 truncate">
                {mode === 'forgot'
                  ? 'Code à usage unique par e-mail'
                  : mode === 'register'
                  ? '3 mois VIP offerts Web & App Mobile'
                  : 'Accès espace VIP, grilles & pronostics'}
              </p>
            </div>
          </div>

          {/* Onglets Inscription / Connexion */}
          <div className="grid grid-cols-2 p-1 rounded-2xl bg-[#050a14] border border-white/10">
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setStatusMsg('');
                setForgotStep('email');
                setMode('register');
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Inscription
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMsg('');
                setStatusMsg('');
                setForgotStep('email');
                setMode('login');
              }}
              className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                mode === 'login' || mode === 'forgot'
                  ? 'bg-cyan-500 text-slate-950 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Se connecter
            </button>
          </div>

          {errorMsg ? (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200">
              {errorMsg}
            </div>
          ) : null}

          {statusMsg ? (
            <div className="p-3 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-xs text-cyan-200">
              {statusMsg}
            </div>
          ) : null}

          {mode !== 'forgot' ? (
            <>
              <button
                type="button"
                disabled={loadingAuth}
                onClick={handleGoogleLogin}
                className="w-full py-3 rounded-2xl bg-white hover:bg-slate-100 text-slate-900 font-bold text-sm flex items-center justify-center gap-2.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                  <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                </svg>
                <span>Continuer avec Google</span>
              </button>

              <div className="relative flex items-center py-0.5">
                <div className="flex-grow border-t border-white/10" />
                <span className="shrink mx-3 text-[10.5px] uppercase tracking-wider text-slate-500 font-bold">
                  ou par e-mail
                </span>
                <div className="flex-grow border-t border-white/10" />
              </div>
            </>
          ) : null}

          <form onSubmit={handleAuthSubmit} className="space-y-3">
            {mode === 'register' ? (
              <div>
                <label htmlFor="client-name" className="block text-xs font-semibold text-slate-300 mb-1.5">
                  Prénom ou Pseudo
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="client-name"
                    type="text"
                    name="name"
                    autoComplete="name"
                    placeholder="Votre prénom"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-[#050a14] border border-white/15 focus:border-cyan-400/60 focus:outline-none text-base sm:text-sm text-white transition-colors"
                  />
                </div>
              </div>
            ) : null}

            <div>
              <label htmlFor="client-email" className="block text-xs font-semibold text-slate-300 mb-1.5">
                Adresse E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                <input
                  id="client-email"
                  type="email"
                  name="email"
                  required
                  spellCheck={false}
                  autoComplete="email"
                  placeholder="Votre adresse e-mail"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl bg-[#050a14] border border-white/15 focus:border-cyan-400/60 focus:outline-none text-sm text-white transition-colors"
                />
              </div>
            </div>

            {mode === 'forgot' ? (
              forgotStep === 'verify' ? (
                <div className="space-y-3">
                  <div>
                    <label htmlFor="client-otp" className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Code reçu par e-mail
                    </label>
                    <input
                      id="client-otp"
                      type="text"
                      inputMode="numeric"
                      required
                      maxLength={8}
                      placeholder="123456"
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-[#050a14] border border-white/15 focus:border-cyan-400/60 focus:outline-none text-sm text-white tracking-widest font-mono text-center"
                    />
                  </div>
                  <div>
                    <label htmlFor="client-new-pass" className="block text-xs font-semibold text-slate-300 mb-1.5">
                      Nouveau mot de passe (6 caractères min.)
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="client-new-pass"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={6}
                        autoComplete="new-password"
                        placeholder="••••••••"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        className="w-full pl-10 pr-10 py-2 rounded-xl bg-[#050a14] border border-white/15 focus:border-cyan-400/60 focus:outline-none text-base sm:text-sm text-white transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              ) : null
            ) : (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="client-pass" className="block text-xs font-semibold text-slate-300">
                    Mot de passe
                  </label>
                  {mode === 'login' ? (
                    <button
                      type="button"
                      onClick={() => {
                        setErrorMsg('');
                        setStatusMsg('');
                        setForgotStep('email');
                        setMode('forgot');
                      }}
                      className="text-[11px] text-cyan-400 hover:text-cyan-300 font-semibold cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  ) : null}
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="client-pass"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    minLength={6}
                    autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                    placeholder="6 caractères minimum"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-2 rounded-xl bg-[#050a14] border border-white/15 focus:border-cyan-400/60 focus:outline-none text-base sm:text-sm text-white transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {mode === 'register' && password.length > 0 ? (
                  <div className="mt-2 flex items-center gap-2">
                    <div className="flex-1 grid grid-cols-3 gap-1">
                      {[1, 2, 3].map((lvl) => (
                        <div
                          key={lvl}
                          className={`h-1 rounded-full transition-colors ${
                            passScore >= lvl
                              ? passScore === 1
                                ? 'bg-rose-400'
                                : passScore === 2
                                ? 'bg-amber-400'
                                : 'bg-cyan-400'
                              : 'bg-white/10'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-400">
                      {passScore <= 1 ? 'Faible' : passScore === 2 ? 'Moyen' : 'Fort'}
                    </span>
                  </div>
                ) : null}
              </div>
            )}

            {mode === 'register' ? (
              <div className="p-2.5 rounded-xl bg-[#050a14] border border-white/10 space-y-2">
                <label className="flex items-center gap-2 text-[11px] sm:text-xs text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappSecondary}
                    onChange={(e) => setWhatsappSecondary(e.target.checked)}
                    className="accent-cyan-500 shrink-0"
                  />
                  <span>Alertes VIP WhatsApp (optionnel)</span>
                </label>

                {whatsappSecondary ? (
                  <input
                    id="client-phone"
                    type="tel"
                    name="tel"
                    autoComplete="tel"
                    placeholder="Votre numéro de téléphone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-1.5 rounded-lg bg-[#09111f] border border-white/15 text-base sm:text-xs text-white focus:border-cyan-400/60 focus:outline-none"
                  />
                ) : null}
              </div>
            ) : null}

            {TURNSTILE_SITE_KEY && !(mode === 'forgot' && forgotStep === 'verify') ? (
              <div className="max-w-full overflow-hidden flex justify-center">
                <TurnstileWidget
                  siteKey={TURNSTILE_SITE_KEY}
                  resetSignal={captchaReset}
                  onToken={setCaptchaToken}
                />
              </div>
            ) : null}

            <button
              type="submit"
              disabled={loadingAuth}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-teal-300 text-slate-950 font-black text-sm shadow-lg shadow-cyan-500/20 transition-all cursor-pointer disabled:opacity-60"
            >
              {loadingAuth
                ? 'Traitement en cours…'
                : mode === 'forgot'
                ? forgotStep === 'email'
                  ? 'Recevoir le code par e-mail'
                  : 'Valider et changer le mot de passe'
                : mode === 'register'
                ? 'Créer mon compte VIP'
                : 'Se connecter'}
            </button>

            {mode === 'forgot' ? (
              <button
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setStatusMsg('');
                  setForgotStep('email');
                  setMode('login');
                }}
                className="w-full text-center text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                ← Retour à la connexion
              </button>
            ) : null}
          </form>

          <div className="pt-3 border-t border-white/10 flex items-center justify-center gap-2 text-[11px] text-slate-500">
            <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" aria-hidden="true" />
            <span>Protection Cloudflare Turnstile • Connexion chiffrée</span>
          </div>
        </motion.div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8 tabular-nums">
      {/* EN-TÊTE CLIENT */}
      <div className="spotlight-card rounded-3xl p-6 border border-cyan-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-xs font-bold inline-flex items-center gap-1.5">
              <span>✓ CONNECTÉ</span>
              {profile.provider === 'google' ? (
                <span className="inline-flex items-center gap-1 pl-1.5 border-l border-cyan-400/30 text-white">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                    />
                  </svg>
                  <span className="text-[11px] font-semibold">Google</span>
                </span>
              ) : profile.provider === 'github' ? (
                <span className="inline-flex items-center gap-1 pl-1.5 border-l border-cyan-400/30 text-amber-200 text-[11px] font-semibold">
                  GitHub
                </span>
              ) : null}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs font-bold">
              Formule :{' '}
              {profile.plan === 'ESSAI_PLAY_90J'
                ? 'Essai Offert 90J (App Mobile)'
                : profile.plan === 'VIP_MENSUEL_29'
                  ? 'Offre Web 30J (VIP Mensuel)'
                  : profile.plan === 'PASS_SEMAINE_9'
                    ? 'Pass Web 7J'
                    : profile.plan === 'PASS_JOUR_199'
                      ? 'Pass Web 24h'
                      : profile.plan === 'CHAMPION_99'
                        ? 'Pack Champion 90J'
                        : profile.plan}
            </span>
            {typeof profile.daysRemaining === 'number' ? (
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-bold">
                {profile.daysRemaining}j restants
              </span>
            ) : null}
            <Link
              href="/tarifs"
              className="px-2.5 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-slate-200 text-[11px] font-semibold transition-colors"
            >
              Offres Web 30J / Pass →
            </Link>
          </div>
          <div className="flex items-center gap-3.5 pt-1">
            {(() => {
              const av = getAvatarById(profile.avatarId);
              return (
                <div
                  className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${av.gradient} flex items-center justify-center text-2xl shadow-lg shrink-0`}
                  title={av.label}
                >
                  {av.emoji}
                </div>
              );
            })()}
            <div>
              <h1 className="text-2xl font-black text-white">
                Bienvenue, {profile.displayName} ({profile.email})
              </h1>
              <p className="text-xs text-slate-400">
                Accès VIP actif jusqu’au{' '}
                <strong className="text-cyan-300">
                  {profile.vipUntil
                    ? new Intl.DateTimeFormat('fr-FR', { dateStyle: 'long' }).format(new Date(profile.vipUntil))
                    : 'Illimité'}
                </strong>
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/live"
            className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-2"
          >
            <span>💬 Ouvrir le Salon Pronos Live</span>
          </Link>
          <a
            href={INSTALL_URL}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-black text-xs inline-flex items-center gap-2"
          >
            <Download className="w-4 h-4" aria-hidden="true" />
            <span>Installer le site</span>
          </a>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-400/30 text-rose-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </div>
      </div>

      {statusMsg ? (
        <div
          role="status"
          aria-live="polite"
          className="p-3.5 rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-xs text-cyan-200 font-semibold"
        >
          {statusMsg}
        </div>
      ) : null}

      {/* BARRE DE PROGRESSION VIP + ACCÈS RAPIDE UNIVERS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 spotlight-card rounded-2xl p-4 border border-emerald-400/25 bg-gradient-to-r from-emerald-950/30 to-[#060d19] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-emerald-300">Progression Accès VIP</span>
            <span className="text-white font-mono">
              {typeof profile.daysRemaining === 'number' ? `${profile.daysRemaining}j restants` : 'Actif'}
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/50 overflow-hidden border border-white/10">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-cyan-400 transition-all"
              style={{
                width: `${Math.min(100, Math.max(8, Math.round(((profile.daysRemaining || 30) / 90) * 100)))}%`,
              }}
            />
          </div>
        </div>
        <div className="lg:col-span-7 spotlight-card rounded-2xl p-3.5 border border-white/10 flex flex-wrap items-center gap-2">
          {[
            { href: '/turf', label: '🏇 Turf Quinté+' },
            { href: '/foot', label: '⚽ Foot H2H' },
            { href: '/lotofoot', label: '🎫 Loto Foot' },
            { href: '/loto', label: '🎲 Loto' },
            { href: '/euromillions', label: '⭐ EuroMillions' },
            { href: '/live', label: '📡 Salon Live' },
          ].map((u) => (
            <Link
              key={u.href}
              href={u.href}
              className="px-3 py-1.5 rounded-xl bg-white/[0.05] hover:bg-cyan-500/20 border border-white/10 hover:border-cyan-400/40 text-xs font-bold text-slate-200 hover:text-cyan-200 transition-colors"
            >
              {u.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* COLONNE GAUCHE : CODE À VIE ANDROID + AVATAR + THÈME + PRÉFÉRENCES */}
        <div className="lg:col-span-5 space-y-6">
          {/* SÉLECTEUR D'AVATAR PROFIL */}
          <div className="spotlight-card rounded-3xl p-5 space-y-3 border border-cyan-400/25">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <User className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                <span>Choisir votre Avatar</span>
              </h2>
              <span className="text-[11px] text-slate-400">
                {savingAvatar ? 'Enregistrement…' : getAvatarById(profile.avatarId).label}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {CLIENT_AVATARS.map((av) => {
                const active = (profile.avatarId || 'crown') === av.id;
                return (
                  <button
                    key={av.id}
                    type="button"
                    disabled={savingAvatar}
                    onClick={async () => {
                      setSavingAvatar(true);
                      try {
                        const supabase = getSupabaseBrowser();
                        const token = (await supabase.auth.getSession()).data.session?.access_token || '';
                        const res = await fetch('/api/client/profile', {
                          method: 'PATCH',
                          headers: {
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                          },
                          body: JSON.stringify({ avatarId: av.id }),
                        });
                        const d = await res.json();
                        if (res.ok && d?.profile) {
                          setProfile(d.profile);
                          setStatusMsg(`✓ Avatar "${av.label}" enregistré !`);
                        }
                      } catch {}
                      setSavingAvatar(false);
                    }}
                    className={`p-2 rounded-2xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
                      active
                        ? 'border-cyan-400 bg-cyan-500/15 ring-2 ring-cyan-400/40 scale-[1.03]'
                        : 'border-white/10 bg-black/35 hover:border-white/25'
                    }`}
                  >
                    <span className={`w-9 h-9 rounded-xl bg-gradient-to-br ${av.gradient} flex items-center justify-center text-lg`}>
                      {av.emoji}
                    </span>
                    <span className="text-[10px] font-bold text-slate-200 truncate w-full text-center">
                      {av.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* CODE 6 CHIFFRES ACCÈS ANDROID GRATUIT À VIE */}
          <div className="spotlight-card rounded-3xl p-6 space-y-4 border border-amber-400/35 bg-gradient-to-br from-amber-950/20 to-[#060d19]">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <KeyRound className="w-5 h-5 text-amber-400" aria-hidden="true" />
                <span>Code App Android à Vie</span>
              </h2>
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 text-[10px] font-black">
                GRATUIT À VIE
              </span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Si vous utilisez déjà l’application Android, saisissez ce code à <strong>6 chiffres</strong> sur son écran de connexion. Sur le <Link href="/app" className="text-cyan-300 underline font-bold">site installé</Link>, connectez-vous avec votre compte habituel.
            </p>

            {lifetimeCode ? (
              <div className="p-4 rounded-2xl bg-[#040914] border border-amber-400/40 flex items-center justify-between gap-3">
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-amber-300 font-bold">
                    Votre code à vie
                  </div>
                  <div className="text-2xl font-black font-mono tracking-[0.25em] text-white mt-0.5">
                    {lifetimeCode}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(lifetimeCode);
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="px-3 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedCode ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedCode ? 'Copié' : 'Copier'}</span>
                </button>
              </div>
            ) : null}

            <button
              type="button"
              disabled={generatingCode}
              onClick={handleGenerateLifetimeCode}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-60"
            >
              {generatingCode
                ? 'Génération en cours…'
                : lifetimeCode
                ? 'Régénérer un nouveau code à 6 chiffres'
                : 'Générer mon code à 6 chiffres (Accès à Vie)'}
            </button>
          </div>

          {/* PROFIL : THÈME & APPARENCE (DARK / LIGHT) */}
          <div className="spotlight-card rounded-3xl p-6 space-y-3 border border-white/10">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              {themeMode === 'dark' ? (
                <Moon className="w-4 h-4 text-cyan-400" aria-hidden="true" />
              ) : (
                <Sun className="w-4 h-4 text-amber-400" aria-hidden="true" />
              )}
              <span>Apparence &amp; Thème du Site</span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Choisissez votre mode d’affichage préféré sur tout le site.
            </p>
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-[#040914] border border-white/10">
              <button
                type="button"
                onClick={() => handleToggleTheme('dark')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  themeMode === 'dark'
                    ? 'bg-cyan-500 text-slate-950 font-black'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Moon className="w-3.5 h-3.5" />
                <span>Mode Sombre</span>
              </button>
              <button
                type="button"
                onClick={() => handleToggleTheme('light')}
                className={`py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                  themeMode === 'light'
                    ? 'bg-amber-400 text-slate-950 font-black'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sun className="w-3.5 h-3.5" />
                <span>Mode Clair</span>
              </button>
            </div>
          </div>

          <div className="spotlight-card rounded-3xl p-6 space-y-4 border border-cyan-500/25">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-cyan-400" aria-hidden="true" />
                <span>Priorité Application Mobile &amp; Canaux</span>
              </h2>
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-black">
                SYNCHRONISÉ
              </span>
            </div>

            <div className="p-3.5 rounded-2xl bg-cyan-950/40 border border-cyan-400/30 space-y-1 text-xs">
              <div className="flex items-center justify-between font-bold text-cyan-200">
                <span className="flex items-center gap-1.5">
                  <BellRing className="w-4 h-4 text-cyan-400" aria-hidden="true" />
                  Notifications Push App Mobile
                </span>
                <span>PRIORITAIRE ⚡</span>
              </div>
              <p className="text-slate-300 text-[11px]">
                Connectez-vous sur <strong>l’application mobile</strong> avec <strong>{profile.email}</strong> pour recevoir vos pronostics en temps réel.
              </p>
            </div>

            <div className="space-y-3 pt-1">
              <div>
                <label htmlFor="pref-name" className="block text-xs font-bold text-slate-300 mb-1">
                  Nom d’affichage
                </label>
                <input
                  id="pref-name"
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs text-white"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-300 cursor-pointer p-3 rounded-xl bg-[#040914] border border-white/10">
                <input
                  type="checkbox"
                  checked={whatsappSecondary}
                  onChange={(e) => setWhatsappSecondary(e.target.checked)}
                  className="mt-0.5 accent-cyan-500"
                />
                <div>
                  <span className="font-bold text-slate-200 flex items-center gap-1.5">
                    <MessageCircle className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                    Canal Secondaire WhatsApp (Optionnel)
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Maintenu temporairement en complément de l’application mobile.
                  </span>
                </div>
              </label>

              {whatsappSecondary ? (
                <div>
                  <label htmlFor="pref-phone" className="block text-xs font-bold text-slate-300 mb-1">
                    Numéro WhatsApp secondaire
                  </label>
                  <input
                    id="pref-phone"
                    type="tel"
                    placeholder="Votre numéro de téléphone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#040914] border border-white/15 text-xs text-white"
                  />
                </div>
              ) : null}

              <button
                type="button"
                onClick={handleSavePreferences}
                className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                Enregistrer mes préférences
              </button>
            </div>
          </div>

          {/* Upgrade VIP */}
          <div className="spotlight-card rounded-3xl p-6 space-y-3">
            <h2 className="text-base font-black text-white flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-400" aria-hidden="true" />
              <span>Prolonger Mon Accès VIP</span>
            </h2>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <button
                type="button"
                onClick={() => handleUpgrade('week')}
                className="p-3 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 font-bold text-white cursor-pointer"
              >
                Pass Hebdo • 9€
              </button>
              <button
                type="button"
                onClick={() => handleUpgrade('month')}
                className="p-3 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-400/40 font-black text-cyan-200 cursor-pointer"
              >
                VIP Mensuel • 29€
              </button>
            </div>
          </div>
        </div>

        {/* COLONNE DROITE : PRONOSTICS VIP DÉBLOQUÉS + GRILLES LOTO SAUVEGARDÉES */}
        <div className="lg:col-span-7 space-y-6">
          {/* Pronostics Officiels */}
          <div className="spotlight-card rounded-3xl p-6 space-y-4">
            <h2 className="text-base font-black text-white">
              🔥 Vos Pronostics VIP Débloqués en Direct
            </h2>
            <div className="space-y-3">
              {predictions.map((p) => (
                <div key={p.id} className="p-4 rounded-2xl bg-[#040914] border border-white/[0.08] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-black text-cyan-300">{p.category} • {p.title}</span>
                    <span className="font-mono text-cyan-300 font-bold">{p.confidence}%</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-cyan-950/40 border border-cyan-400/30 font-mono text-xs font-bold text-white">
                    {p.selection}
                  </div>
                  <p className="text-xs text-slate-400">{p.analysis}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Grilles Loto Sauvegardées */}
          <div className="spotlight-card rounded-3xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-black text-white flex items-center gap-2">
                <Dices className="w-5 h-5 text-cyan-400" aria-hidden="true" />
                <span>Mes Grilles Loto Sauvegardées ({savedGrids.length})</span>
              </h2>
              <Link
                href="/loto"
                className="px-3 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-200 text-xs font-bold"
              >
                + Générer sur /loto
              </Link>
            </div>

            {savedGrids.length === 0 ? (
              <div className="p-6 rounded-2xl bg-[#040914] border border-white/[0.06] text-center space-y-2">
                <p className="text-xs text-slate-400">
                  Vous n’avez pas encore sauvegardé de grilles Loto dans votre espace.
                </p>
                <Link href="/loto" className="inline-block text-xs font-bold text-cyan-300 underline">
                  Ouvrir le Radar Loto Markov pour générer 5 grilles →
                </Link>
              </div>
            ) : (
              <div className="space-y-2.5">
                {savedGrids.map((g) => {
                  const txt = `${g.numbers.join(' - ')} + Chance ${g.chance}`;
                  return (
                    <div
                      key={g.id}
                      className="p-3.5 rounded-2xl bg-[#040914] border border-white/[0.08] flex flex-wrap items-center justify-between gap-3 text-xs"
                    >
                      <div className="flex items-center gap-1.5">
                        {g.numbers.map((n: number) => (
                          <span
                            key={n}
                            className="w-7 h-7 rounded-full bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 font-black flex items-center justify-center"
                          >
                            {n}
                          </span>
                        ))}
                        <span className="text-slate-500">+</span>
                        <span className="w-7 h-7 rounded-full bg-rose-500 text-white font-black flex items-center justify-center">
                          {g.chance}
                        </span>
                      </div>

                      <span className="text-slate-400 font-mono">{g.note}</span>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          aria-label="Copier cette grille"
                          onClick={() => {
                            navigator.clipboard?.writeText(txt).catch(() => {});
                            setCopiedId(g.id);
                            setTimeout(() => setCopiedId(''), 1800);
                          }}
                          className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-slate-200 cursor-pointer"
                        >
                          {copiedId === g.id ? (
                            <Check className="w-3.5 h-3.5 text-cyan-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Supprimer cette grille"
                          onClick={() => handleDeleteGrid(g.id)}
                          className="p-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
