import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY,
  { auth: { persistSession: true, autoRefreshToken: true, storageKey: 'gobiras-auth' } },
)

export function fotoUrl(path) {
  if (!path) return null
  return supabase.storage.from('fotos').getPublicUrl(path).data.publicUrl
}

export const ERRO_CONEXAO = 'Não foi possível conectar. Confira a internet e tente de novo.'
