import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  // Fails loudly in dev instead of silently breaking auth calls later.
  console.error('Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY in your .env')
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
