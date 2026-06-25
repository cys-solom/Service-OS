import { createServerClient } from '@supabase/ssr';
import { createBrowserClient } from '@supabase/ssr';

export type Profile = {
  id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  plan: 'free' | 'pro' | 'team';
  plan_expires_at: string | null;
  country: string | null;
  created_at: string;
};

/** Browser-side Supabase client — safe to import in Client Components */
export function createSupabaseBrowser() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

/** Check if user has active Pro or Team plan */
export function isPro(profile: Profile | null): boolean {
  if (!profile) return false;
  if (profile.plan === 'free') return false;
  if (!profile.plan_expires_at) return true;
  return new Date(profile.plan_expires_at) > new Date();
}
