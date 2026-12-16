'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { getSupabaseBrowser } from '@/lib/supabase/client';

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT || '';
const ADSENSE_SLOT = process.env.NEXT_PUBLIC_ADSENSE_SLOT || '';
const HIDDEN_AD_PATHS = ['/admin', '/auth', '/client', '/tarifs'];

declare global {
  interface Window {
    adsbygoogle?: any[];
  }
}

export default function AdBannerSlot({ position = 'bottom' }: { position?: 'top' | 'bottom' }) {
  const pathname = usePathname() || '/';
  const [isPaidVip,setIsPaidVip]=useState(true);
  const [allowed,setAllowed]=useState(false);
  useEffect(()=>{
    try{setAllowed(JSON.parse(localStorage.getItem('lecoupsur_consent_v1')||'{}').ads===true)}catch{}
    const update=(e:Event)=>setAllowed((e as CustomEvent).detail?.ads===true);
    window.addEventListener('lcs-consent',update);
    return ()=>window.removeEventListener('lcs-consent',update);
  },[]);
  const pushedRef = useRef(false);
  const isHiddenRoute = HIDDEN_AD_PATHS.some((p) => pathname.startsWith(p));

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const supabase = getSupabaseBrowser();
        const { data } = await supabase.auth.getSession();
        const plan = String(data.session?.user?.app_metadata?.plan || '').toUpperCase();
        if(mounted)setIsPaidVip(plan.includes('PRO')||plan.includes('VIP_PAID')||plan.includes('STRIPE'));
      } catch {}
    })();
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!allowed || !ADSENSE_CLIENT || !ADSENSE_SLOT || isPaidVip || isHiddenRoute) {pushedRef.current=false;return}
    if (pushedRef.current) return;
    if(!document.getElementById('lcs-ad-script')){
      const script=document.createElement('script');
      script.id='lcs-ad-script';script.async=true;script.crossOrigin='anonymous';
      script.src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client='+ADSENSE_CLIENT;
      document.head.appendChild(script);
    }
    try {
      (window.adsbygoogle = window.adsbygoogle || []).push({});
      pushedRef.current = true;
    } catch {}
  }, [isPaidVip, isHiddenRoute, allowed]);

  if (!allowed || isPaidVip || isHiddenRoute || !ADSENSE_CLIENT || !ADSENSE_SLOT) return null;

  return (
    <div
      className={`w-full max-w-7xl mx-auto px-4 ${position === 'top' ? 'pt-3' : 'pb-4'}`}
      aria-label="Publicité"
    >
      <div className="w-full rounded-2xl bg-[#070d18] border border-white/5 p-2 text-center overflow-hidden">
        <div className="flex items-center justify-between text-[10px] text-slate-500 px-2 pb-1">
          <span>Sponsorisé</span>
          <Link href="/tarifs" className="text-cyan-400 hover:text-cyan-300 font-semibold">
            Passer VIP sans pub →
          </Link>
        </div>
        <ins
          className="adsbygoogle block w-full"
          style={{ display: 'block', minWidth: '250px', minHeight: '90px' }}
          data-ad-client={ADSENSE_CLIENT}
          data-ad-slot={ADSENSE_SLOT}
          data-ad-format="auto"
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
}
