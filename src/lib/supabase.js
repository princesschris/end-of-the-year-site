import { createClient } from '@supabase/supabase-js';

// Used by the administrator studio only (Supabase Auth + RLS).
// Recipients never touch this client: they go through the Edge Functions in api.js.
export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
);