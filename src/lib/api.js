const base = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1`;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

async function call(fn, body, sessionToken) {
  let res;
  try {
    res = await fetch(`${base}/${fn}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: anonKey,
        Authorization: `Bearer ${anonKey}`,
        ...(sessionToken ? { 'x-letter-session': sessionToken } : {}),
      },
      body: JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'network');
  }
  const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(res.status, data.error ?? data.message ?? 'unknown');
  return data;
}

// -> { token, expires_at, recipient: { name, timezone } }
export const verifyCode = (code) => call('verify-code', { code });

// -> { recipient, server_now, letters: [{ id, type, release_at, released, opened }] }
export const getLetters = (token) => call('get-letters', {}, token);

// type is 'christmas' | 'end_of_year' -> { type, content, first_opened_at }
export const openLetter = (token, type) => call('open-letter', { type }, token);

// -> { reply: { reaction, message, updated_at } | null }
export const getReply = (token, type) => call('send-reply', { action: 'get', type }, token);

// reaction: 'heart' | 'hug' | 'laugh' | 'tears' | '' ; message: up to 600 characters
export const sendReply = (token, type, reaction, message) =>
  call('send-reply', { action: 'save', type, reaction, message }, token);