'use server';

import { redirect } from 'next/navigation';
import { isAdminRole } from '@/lib/auth';
import { createClient } from '@/lib/supabase/server';

type LoginState = { error: string } | null;

export async function signIn(
  _previous: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const email = String(formData.get('email') ?? '')
    .trim()
    .toLowerCase();
  const password = String(formData.get('password') ?? '');

  if (!email || !password) {
    return { error: 'Enter your email and password.' };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user) {
    return { error: 'Invalid email or password.' };
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', data.user.id)
    .maybeSingle();

  if (!profile || !isAdminRole(profile.role)) {
    await supabase.auth.signOut();
    return {
      error:
        'This account does not have admin access. Ask a superadmin to set your profile role to admin.',
    };
  }

  redirect('/');
}

export async function signOut(): Promise<never> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect('/login');
}
