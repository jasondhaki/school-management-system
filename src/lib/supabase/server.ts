import "server-only";
import { cookies } from "next/headers";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createServerClient } from "@supabase/ssr";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

/**
 * Service-role client used by every Server Action under src/lib/actions/**.
 * This bypasses RLS entirely, so authorization for these actions is enforced
 * by the admin-only gate in proxy.ts, not by the database policies.
 */
export function createServiceRoleClient() {
  return createSupabaseClient(supabaseUrl, supabaseServiceRoleKey, {
    auth: { persistSession: false },
  });
}

/**
 * Session-aware client for use in Server Components and Server Actions that
 * need to know who is logged in (e.g. the login/logout actions, auth checks).
 * Reads/writes the admin's session via cookies.
 */
export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component without a mutable cookie jar.
          // Session refresh is handled by proxy.ts in that case.
        }
      },
    },
  });
}
