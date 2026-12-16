import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useSessao } from '../sessao.jsx'
import CampoSenha from '../componentes/CampoSenha.jsx'
import BarraTopo from '../componentes/BarraTopo.jsx'
import Avatar from '../componentes/Avatar.jsx'
import Icone from '../componentes/Icone.jsx'
import { Carregando, ErroCarga, PaginaNaoEncontrada } from '../componentes/Estados.jsx'

export default function Senha() {
  const { id } = useParams()
  const pid = Number(id)
  const navigate = useNavigate()
  const { participante, pronto, criarSenha, entrar } = useSessao()
  const [pessoa, setPessoa] = useState(undefined)
  const [erroCarga, setErroCarga] = useState(false)
  const [confirmouIdentidade, setConfirmouIdentidade] = useState(false)
  const [senha, setSenha] = useState('')
  const [senha2, setSenha2] = useState('')
  const [mostrar, setMostrar] = useState(false)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mostrarEsqueci, setMostrarEsqueci] = useState(false)
  const primeiroCampo = useRef(null)
  const entrouAgora = useRef(false) // evita o redirecionamento automático (sem aviso) logo após entrar

  const carregar = useCallback(async () => {
    setErroCarga(false)
    if (!Number.isInteger(pid)) { setPessoa(null); return }
    const { data, error } = await supabase.from('participante').select('id, nome, tem_pin').eq('id', pid).maybeSingle()
    if (error) { console.error(error); setErroCarga(true); return }
    setPessoa(data)
  }, [pid])

  useEffect(() => { carregar() }, [carregar])

  const criando = pessoa && !pessoa.tem_pin
  const pedindoSenha = pessoa && (!criando || confirmouIdentidade)

  useEffect(() => {
    if (pedindoSenha) primeiroCampo.current?.focus()
  }, [pedindoSenha])

  const barra = (
    <BarraTopo
      voltar={`/p/${pid}`}
      rotuloVoltar={pessoa ? `Lista de ${pessoa.nome}` : 'Voltar'}
      inicio={pessoa && <Avatar id={pessoa.id} nome={pessoa.nome} grande />}
      titulo={pessoa ? (criando ? 'Primeiro acesso' : 'Editar minha lista') : 'Carregando…'}
    />
  )

  if (pessoa === null) return <PaginaNaoEncontrada />
  if (erroCarga || !pessoa || !pronto || participante?.id === pessoa.id) {
    if (pessoa && participante?.id === pessoa.id && !entrouAgora.current) {
      return <Navigate to={`/p/${pessoa.id}`} replace />
    }
    return (
      <>
        {barra}
        <main className="pagina">{erroCarga ? <ErroCarga aoTentar={carregar} /> : <Carregando linhas={1} tipo="cartao" />}</main>
      </>
    )
  }

  async function aoEnviar(e) {
    e.preventDefault()
    setErro('')
    if (senha.length !== 4) { setErro('A senha precisa ter 4 números.'); return }
    if (criando && senha !== senha2) { setErro('As duas senhas ficaram diferentes. Digite de novo.'); setSenha2(''); return }

    setEnviando(true)
    entrouAgora.current = true
    const r = criando ? await criarSenha(pessoa.id, senha) : await entrar(pessoa.id, senha)
    setEnviando(false)
    entrouAgora.current = !!r?.ok

    if (r?.ok) {
      navigate(`/p/${pessoa.id}`, {
        replace: true,
        state: { aviso: criando ? 'Senha criada! Agora é só montar a lista.' : `Oi, ${pessoa.nome}! Pode editar sua lista.` },
      })
      return
    }
    // Alguém criou a senha deste perfil enquanto a tela estava aberta
    if (r?.erro === 'Este perfil já tem PIN') {
      setPessoa({ ...pessoa, tem_pin: true })
      setSenha(''); setSenha2('')
      setErro('Este perfil já tem senha. Digite a senha para entrar.')
      return
    }
    // A senha foi apagada pelo organizador enquanto a tela estava aberta
    if (r?.erro === 'PIN ainda não criado') {
      setPessoa({ ...pessoa, tem_pin: false })
      setConfirmouIdentidade(true)
      setSenha(''); setSenha2('')
      setErro('Sua senha foi apagada. Crie uma nova.')
      return
    }
    setErro(traduzir(r?.erro))
    setSenha('')
    primeiroCampo.current?.focus()
  }

  if (criando && !confirmouIdentidade) {
    return (
      <>
        {barra}
        <main className="pagina">
          <section className="painel">
            <h2 className="painel-titulo">Você é {pessoa.nome}?</h2>
            <p>Só continue se esta lista for sua.</p>
            <button type="button" className="botao botao-principal botao-largo" onClick={() => setConfirmouIdentidade(true)}>
              Sim, sou {pessoa.nome}
            </button>
            <button type="button" className="botao botao-contorno botao-largo" onClick={() => navigate('/')}>
              Não, voltar
            </button>
          </section>
        </main>
      </>
    )
  }

  return (
    <>
      {barra}
      <main className="pagina">
        <form className="painel" onSubmit={aoEnviar} noValidate>
          {criando ? (
            <>
              <h2 className="painel-titulo">Crie sua senha</h2>
              <p>São 4 números. Anote: nem o Papai Noel vai lembrar por você.</p>
            </>
          ) : (
            <>
              <h2 className="painel-titulo">Oi, {pessoa.nome}!</h2>
              <p>Digite sua senha de 4 números.</p>
            </>
          )}

          {participante && (
            <p className="nota">
              <Icone nome="info" /> <span>Agora você está como <strong>{participante.nome}</strong>. Vai trocar para {pessoa.nome}.</span>
            </p>
          )}

          <CampoSenha id="senha" ref={primeiroCampo} rotulo={criando ? 'Senha' : 'Sua senha'} valor={senha} aoMudar={setSenha} oculto={!mostrar} />
          {criando && (
            <CampoSenha id="senha2" rotulo="Repita a senha" valor={senha2} aoMudar={setSenha2} oculto={!mostrar} />
          )}

          <label className="caixa-marcar">
            <input type="checkbox" checked={mostrar} onChange={(e) => setMostrar(e.target.checked)} />
            Mostrar os números
          </label>

          {erro && <p className="erro" role="alert">{erro}</p>}

          <button type="submit" className="botao botao-principal botao-largo" disabled={enviando}>
            {enviando ? 'Só um instante…' : criando ? 'Criar senha e entrar' : 'Entrar'}
          </button>

          {!criando && (
            <div className="esqueci">
              <button type="button" className="botao-texto" onClick={() => setMostrarEsqueci((v) => !v)} aria-expanded={mostrarEsqueci}>
                Esqueci a senha
              </button>
              {mostrarEsqueci && (
                <p className="nota">
                  <Icone nome="info" /> <span>Peça ao organizador para apagar sua senha e crie outra. Seus presentes continuam aqui.</span>
                </p>
              )}
            </div>
          )}
        </form>
      </main>
    </>
  )
}

const MENSAGENS = {
  'PIN incorreto': 'Senha errada. Confira e tente de novo.',
  'PIN incorreto. Muitas tentativas: tente de novo em 15 minutos':
    'Senha errada de novo. Espere 15 minutos para tentar outra vez.',
  'Muitas tentativas. Tente de novo em 15 minutos':
    'Muitas tentativas erradas. Espere 15 minutos para tentar outra vez.',
  'PIN ainda não criado': 'Esta pessoa ainda não criou senha.',
  'O PIN deve ter 4 números': 'A senha precisa ter 4 números.',
}

function traduzir(erro) {
  return MENSAGENS[erro] || erro || 'Algo deu errado. Tente de novo.'
}
