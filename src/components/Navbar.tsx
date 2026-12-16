'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Dices,
  Trophy,
  Crown,
  User,
  Menu,
  X,
  CheckCircle2,
  MessageSquareText,
  Star,
  Sliders,
  Award,
  Home,
  Sun,
  Moon,
} from 'lucide-react';
import { getSupabaseBrowser } from '@/lib/supabase/client';
import LanguageSwitcher from '@/components/LanguageSwitcher';

export default function Navbar() {
  const pathname = usePathname() || '/';
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    try {
      const saved = localStorage.getItem('lcs_theme');
      if (saved === 'light') {
        setThemeMode('light');
        document.documentElement.classList.add('light');
        document.documentElement.classList.remove('dark');
      } else {
        setThemeMode('dark');
        document.documentElement.classList.remove('light');
        document.documentElement.classList.add('dark');
      }
    } catch {}
  }, []);

  const toggleTheme = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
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

  useEffect(() => {
    let supabase;
    try { supabase=getSupabaseBrowser() } catch { return }
    supabase.auth
      .getSession()
      .then(({ data }) => {
        const u = data.session?.user;
        setUserEmail(u?.email || null);
      })
      .catch(() => {});

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user;
      setUserEmail(u?.email || null);
    });
    return () => {
      sub.subscription.unsubscribe();
    };
  }, []);

  const navItems = [
    { href: '/', label: 'Accueil', icon: Home },
    { href: '/live', label: 'Salon Live', icon: MessageSquareText },
    { href: '/arene', label: 'Arène', icon: Trophy },
    { href: '/foot', label: 'Foot', icon: Trophy },
    { href: '/turf', label: 'Turf PMU', icon: Award },
    { href: '/loto', label: 'Loterie', icon: Dices },
    { href: '/tarifs', label: 'Tarifs', icon: Crown },
  ];

  const isNavItemActive = (href: string) => {
    if (href === '/loto') {
      return (
        pathname === '/loto' ||
        pathname.startsWith('/loto/') ||
        pathname === '/euromillions' ||
        pathname.startsWith('/euromillions/') ||
        pathname === '/keno' ||
        pathname.startsWith('/keno/') ||
        pathname === '/amigo' ||
        pathname.startsWith('/amigo/')
      );
    }
    return pathname === href || (href !== '/' && pathname.startsWith(`${href}/`));
  };

  useEffect(()=>{
    setMobileOpen(false);
  },[pathname]);
  useEffect(()=>{
    if(!mobileOpen)return;
    const escape=(event:KeyboardEvent)=>{if(event.key==='Escape')setMobileOpen(false)};
    window.addEventListener('keydown',escape);
    return ()=>window.removeEventListener('keydown',escape);
  },[mobileOpen]);
  const settings=<>
    <LanguageSwitcher compact/>
    <button className="nav-action" type="button" aria-label={themeMode==='dark'?'Passer en mode clair':'Passer en mode sombre'} onClick={toggleTheme}>
      {themeMode==='dark'?<Sun size={18}/>:<Moon size={18}/>}
    </button>
  </>;
  return <header className="site-bar">
    <div className="site-bar-row">
      <Link href="/" className="site-brand" aria-label="Le Coup Sûr, accueil">
        <img src="/lecoupsur-pro-logo.svg" alt="" width={35} height={35}/>
        <span>Le Coup <b>Sûr</b></span>
      </Link>
      <nav className="wide-nav" aria-label="Navigation principale">
        {navItems.map(item=><Link key={item.href} href={item.href} aria-current={isNavItemActive(item.href)?'page':undefined}>{item.label}</Link>)}
      </nav>
      <div className="site-actions">
        <div className="site-prefs">{settings}</div>
        <Link className="client-action" href="/client">
          <User size={16}/><span>{userEmail?'Mon compte':'Mon espace'}</span>
        </Link>
        <button type="button" className="nav-action nav-menu" aria-label={mobileOpen?'Fermer le menu':'Ouvrir le menu'} aria-expanded={mobileOpen} aria-controls="site-mobile" onClick={()=>setMobileOpen(v=>!v)}>{mobileOpen?<X size={21}/>:<Menu size={21}/>}</button>
      </div>
    </div>
    {mobileOpen&&<nav id="site-mobile" aria-label="Navigation mobile">
      {navItems.map(({href,label,icon:Icon})=><Link key={href} href={href} onClick={()=>setMobileOpen(false)} aria-current={isNavItemActive(href)?'page':undefined}><Icon size={17}/>{label}</Link>)}
      <Link href="/app" onClick={()=>setMobileOpen(false)}><Star size={17}/>Installer le site</Link>
      <div className="nav-settings">{settings}</div>
    </nav>}
  </header>
}
