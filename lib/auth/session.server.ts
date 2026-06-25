import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import type { Profile } from './session';

/** Server-side Supabase client — use ONLY in Server Components and API Routes */
export async function createSupabaseServer() {
  const cookieStore = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll(); },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // Ignored in read-only Server Components
          }
        },
      },
    }
  );
}

/** Get the currently authenticated user (server-side only) */
export async function getServerUser() {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

/** Get the current user's full profile (server-side only) */
export async function getServerProfile(): Promise<Profile | null> {
  const supabase = await createSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user.id)
    .single();
  return data as Profile | null;
}
