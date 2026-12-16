import { createBrowserClient } from '@supabase/ssr';

export function getSupabaseBrowser() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !key) throw new Error('Connexion au compte indisponible.');
  return createBrowserClient(url, key);
}

/** Les pages publiques peuvent fonctionner sans session. */
export async function getOptionalAccessToken(): Promise<string> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return '';
  try {
    const { data } = await getSupabaseBrowser().auth.getSession();
    return data.session?.access_token ?? '';
  } catch {
    return '';
  }
}
