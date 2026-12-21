import { createClient } from '@supabase/supabase-js';

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && !supabaseUrl.includes('SEU-PROJETO'));
export const supabase = supabaseConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;
