import { redirect } from 'next/navigation';
import { createClient } from './supabase/server';

export const ADMIN_ROLES = ['admin', 'superadmin'] as const;

export type AdminProfile = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: string;
};

export type AdminContext = {
  supabase: Awaited<ReturnType<typeof createClient>>;
  user: { id: string; email: string | null };
  admin: AdminProfile;
};

export function isAdminRole(role: string | null | undefined) {
  return !!role && (ADMIN_ROLES as readonly string[]).includes(role);
}

/**
 * Returns the signed-in admin, or null when the visitor is signed out or does
 * not have an admin role. Used by the login page to skip an unnecessary form.
 */
export async function getAdmin(): Promise<
  | { supabase: Awaited<ReturnType<typeof createClient>>; user: null; admin: null }
  | {
      supabase: Awaited<ReturnType<typeof createClient>>;
      user: { id: string; email: string | null };
      admin: AdminProfile | null;
    }
> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { supabase, user: null, admin: null };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', user.id)
    .maybeSingle();

  return {
    supabase,
    user: { id: user.id, email: user.email ?? null },
    admin:
      profile && isAdminRole(profile.role)
        ? {
            id: profile.id,
            email: profile.email ?? user.email ?? null,
            fullName: profile.full_name ?? null,
            role: profile.role,
          }
        : null,
  };
}

/** Page guard: redirects to /login unless the visitor is an admin. */
export async function requireAdmin(): Promise<AdminContext> {
  const context = await getAdmin();

  if (!context.user) {
    redirect('/login');
  }

  if (!context.admin) {
    redirect('/login?error=forbidden');
  }

  return {
    supabase: context.supabase,
    user: context.user,
    admin: context.admin,
  };
}
