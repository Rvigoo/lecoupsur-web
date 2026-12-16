'use client';

import { useEffect } from 'react';

export interface InstallRequest extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{outcome:'accepted'|'dismissed'}>;
}
declare global {
  interface Window { lecoupsurInstall?:InstallRequest }
}
export default function SiteInstall() {
  useEffect(()=>{
    if('serviceWorker' in navigator && window.isSecureContext) {
      navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{});
    }
    const available=(event:Event)=>{
      event.preventDefault();
      window.lecoupsurInstall=event as InstallRequest;
      window.dispatchEvent(new Event('lcs-install-ready'));
    };
    const installed=()=>{delete window.lecoupsurInstall};
    window.addEventListener('beforeinstallprompt',available);
    window.addEventListener('appinstalled',installed);
    return ()=>{
      window.removeEventListener('beforeinstallprompt',available);
      window.removeEventListener('appinstalled',installed);
    };
  },[]);
  return null;
}
