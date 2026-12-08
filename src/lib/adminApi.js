import { supabase } from './supabase';

export class AdminApiError extends Error {
  constructor(code, status) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

// Calls the admin-recipients Edge Function. supabase-js attaches the signed-in admin's token.
async function invoke(body) {
  const { data, error } = await supabase.functions.invoke('admin-recipients', { body });
  if (error) {
    let code = 'unknown';
    let status = 0;
    if (error.name === 'FunctionsFetchError') {
      code = 'network';
    } else {
      try {
        status = error.context.status;
        const payload = await error.context.json();
        code = payload.error ?? code;
      } catch {
        /* keep defaults */
      }
    }
    throw new AdminApiError(code, status);
  }
  return data;
}

export const listRecipients = () => invoke({ action: 'list' });
export const saveRecipient = (fields) => invoke({ action: 'save', ...fields });
export const deleteRecipient = (id) => invoke({ action: 'delete', id });

// Letters are read and written directly; Row Level Security only allows admins to do this.
export async function getLetter(recipientId, type) {
  const { data, error } = await supabase
    .from('letters')
    .select('id, content, release_at')
    .eq('recipient_id', recipientId)
    .eq('type', type)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveLetterContent(letterId, content) {
  const { error } = await supabase.from('letters').update({ content }).eq('id', letterId);
  if (error) throw error;
}
