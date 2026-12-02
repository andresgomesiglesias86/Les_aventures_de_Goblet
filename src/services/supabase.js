import { createClient } from '@supabase/supabase-js'

// Clé publique (publishable/anon), protégée côté serveur par les policies RLS
// de `supabase/schema.sql` : sûre à exposer dans le code client.
const url = import.meta.env.VITE_SUPABASE_URL
const cle = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && cle ? createClient(url, cle) : null
