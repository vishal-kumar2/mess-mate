import { createClient } from "@supabase/supabase-js";

// Service role key — server-side only, NEVER expose this to the frontend.
// Used to validate user access tokens sent by the frontend.
const supabaseAdmin = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  { auth: { autoRefreshToken: false, persistSession: false } }
);

export default supabaseAdmin;
