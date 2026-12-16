import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { supabase, ERRO_CONEXAO } from './lib/supabase.js'

const SessaoContext = createContext(null)

async function garantirLoginAnonimo() {
  const { data: { session } } = await supabase.auth.getSession()
  if (session) return
  const { error } = await supabase.auth.signInAnonymously()
  if (error) throw error
}

export function SessaoProvider({ children }) {
  // participante = { id, nome } quando a pessoa digitou a senha neste aparelho
  const [participante, setParticipante] = useState(null)
  const [pronto, setPronto] = useState(false)

  const conferir = useCallback(async () => {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) { setParticipante(null); return null }
    const { data, error } = await supabase.rpc('minha_sessao')
    if (error) return undefined // sem internet: mantém o estado atual
    setParticipante(data || null)
    return data || null
  }, [])

  useEffect(() => {
    conferir().finally(() => setPronto(true))
  }, [conferir])

  const chamarSenha = useCallback(async (funcao, participanteId, pin) => {
    for (let tentativa = 0; tentativa < 2; tentativa++) {
      try {
        await garantirLoginAnonimo()
      } catch (e) {
        console.error(e)
        return { ok: false, erro: ERRO_CONEXAO }
      }
      const { data, error } = await supabase.rpc(funcao, { p_participante_id: participanteId, p_pin: pin })
      if (!error) {
        if (data?.ok) setParticipante(data.participante)
        return data
      }
      console.error(error)
      // Sessão anônima inválida (ex.: apagada no painel): descarta e tenta de novo uma vez
      await supabase.auth.signOut({ scope: 'local' })
    }
    return { ok: false, erro: ERRO_CONEXAO }
  }, [])

  const sair = useCallback(async () => {
    try { await supabase.rpc('sair') } catch { /* ignora */ }
    await supabase.auth.signOut({ scope: 'local' })
    setParticipante(null)
  }, [])

  const valor = useMemo(() => ({
    participante,
    pronto,
    criarSenha: (id, pin) => chamarSenha('criar_pin', id, pin),
    entrar: (id, pin) => chamarSenha('entrar', id, pin),
    sair,
    conferir,
  }), [participante, pronto, chamarSenha, sair, conferir])

  return <SessaoContext.Provider value={valor}>{children}</SessaoContext.Provider>
}

export function useSessao() {
  return useContext(SessaoContext)
}
