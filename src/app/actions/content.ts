'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth';
import { describeWorkflowError } from '@/lib/errors';
import { getEntity } from '@/lib/entities';
import { parsePayload } from '@/lib/fields';

type FormState = { error: string } | null;

function readString(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === 'string' ? value.trim() : '';
}

/** Saves a create or update as a pending revision. */
export async function submitRevision(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const { supabase, user } = await requireAdmin();

  const entity = readString(formData, '__entity');
  const config = getEntity(entity);
  if (!config) {
    return { error: 'Unknown content type.' };
  }

  const mode = readString(formData, '__mode');
  const summary = readString(formData, '__summary') || null;
  const action = mode === 'create' ? 'create' : mode === 'edit' ? 'update' : null;

  if (!action) {
    return { error: 'Unknown save mode.' };
  }

  const parsed = parsePayload(config, formData);
  if (!parsed.ok) {
    return { error: parsed.error };
  }

  const payload = parsed.payload;

  if (action === 'create') {
    let key = readString(formData, config.key);
    if (!key && config.table === 'official_links') {
      key = crypto.randomUUID();
    }
    if (!key) {
      return { error: `${config.key} is required.` };
    }
    payload[config.key] = key;
  } else {
    const key = readString(formData, '__key');
    if (!key) {
      return { error: 'Missing row key.' };
    }
    payload[config.key] = key;
  }

  if (entity === 'fees') {
    payload.updated_by = user.id;
  }

  const { error } = await supabase.rpc('submit_content_revision', {
    p_entity: config.table,
    p_row_id: String(payload[config.key]),
    p_action: action,
    p_payload: payload,
    p_summary: summary,
  });

  if (error) {
    return { error: describeWorkflowError(error.message) };
  }

  revalidatePath('/', 'layout');
  redirect('/approvals?submitted=1');
}

/** Saves a delete request as a pending revision. */
export async function submitDelete(formData: FormData): Promise<never> {
  const { supabase } = await requireAdmin();

  const entity = readString(formData, '__entity');
  const config = getEntity(entity);
  if (!config) {
    redirect('/?error=Unknown+content+type');
  }

  const key = readString(formData, '__key');
  if (!key) {
    redirect(`/content/${config.slug}?error=Missing+row+key`);
  }

  const summary = readString(formData, '__summary') || null;

  const { error } = await supabase.rpc('submit_content_revision', {
    p_entity: config.table,
    p_row_id: key,
    p_action: 'delete',
    p_payload: {},
    p_summary: summary,
  });

  revalidatePath('/', 'layout');

  if (error) {
    redirect(
      `/content/${config.slug}/${encodeURIComponent(key)}?error=${encodeURIComponent(
        describeWorkflowError(error.message),
      )}`,
    );
  }

  redirect('/approvals?submitted=1');
}

async function review(formData: FormData, decision: 'approve' | 'reject') {
  const { supabase } = await requireAdmin();

  const revisionId = readString(formData, 'revisionId');
  const note = readString(formData, 'note') || null;

  if (!revisionId) {
    redirect('/approvals?error=Missing+revision');
  }

  const { error } = await supabase.rpc('review_content_revision', {
    p_revision_id: revisionId,
    p_decision: decision,
    p_note: note,
  });

  revalidatePath('/', 'layout');

  if (error) {
    redirect(
      `/approvals?error=${encodeURIComponent(
        describeWorkflowError(error.message),
      )}`,
    );
  }

  redirect(`/approvals?ok=${decision === 'approve' ? 'approved' : 'rejected'}`);
}

export async function approveRevision(formData: FormData): Promise<void> {
  return review(formData, 'approve');
}

export async function rejectRevision(formData: FormData): Promise<void> {
  return review(formData, 'reject');
}
