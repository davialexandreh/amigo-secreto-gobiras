import { useCallback, useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { useSessao } from '../sessao.jsx'
import CampoSenha from '../componentes/CampoSenha.jsx'
import { Carregando, ErroCarga, NaoEncontrado, Voltar } from '../componentes/Estados.jsx'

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

  if (erroCarga) return <ErroCarga aoTentar={carregar} />
  if (pessoa === null) return <NaoEncontrado />
  if (!pessoa || !pronto) return <Carregando />
  if (participante?.id === pessoa.id) {
    return entrouAgora.current ? <Carregando /> : <Navigate to={`/p/${pessoa.id}`} replace />
  }

  async function aoEnviar(e) {
    e.preventDefault()
    setErro('')
    if (senha.length !== 4) { setErro('A senha precisa ter 4 números.'); return }
    if (criando && senha !== senha2) { setErro('As duas senhas estão diferentes. Digite de novo.'); setSenha2(''); return }

    setEnviando(true)
    entrouAgora.current = true
    const r = criando ? await criarSenha(pessoa.id, senha) : await entrar(pessoa.id, senha)
    setEnviando(false)
    entrouAgora.current = !!r?.ok

    if (r?.ok) {
      navigate(`/p/${pessoa.id}`, {
        replace: true,
        state: { aviso: criando ? 'Senha criada! Agora você já pode montar sua lista.' : `Olá, ${pessoa.nome}! Agora você pode editar sua lista.` },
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
      setErro('Sua senha foi apagada. Crie uma nova senha.')
      return
    }
    setErro(traduzir(r?.erro))
    setSenha('')
    primeiroCampo.current?.focus()
  }

  if (criando && !confirmouIdentidade) {
    return (
      <>
        <Voltar para={`/p/${pessoa.id}`}>Voltar</Voltar>
        <section className="cartao-central">
          <p className="estado-icone" aria-hidden="true">🙋</p>
          <h1>Você é {pessoa.nome}?</h1>
          <p>Só continue se esta lista for <strong>sua</strong>. Você vai criar uma senha para que só você possa mexer nela.</p>
          <div className="pilha-botoes">
            <button type="button" className="botao botao-principal botao-largo" onClick={() => setConfirmouIdentidade(true)}>
              Sim, sou {pessoa.nome}
            </button>
            <button type="button" className="botao botao-secundario botao-largo" onClick={() => navigate('/')}>
              Não, voltar
            </button>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      <Voltar para={`/p/${pessoa.id}`}>Voltar</Voltar>
      <form className="cartao-central" onSubmit={aoEnviar} noValidate>
        <p className="estado-icone" aria-hidden="true">🔒</p>
        {criando ? (
          <>
            <h1>Crie sua senha</h1>
            <p>Escolha <strong>4 números</strong> fáceis de lembrar. <strong>Anote</strong> em algum lugar para não esquecer.</p>
          </>
        ) : (
          <>
            <h1>Olá, {pessoa.nome}!</h1>
            <p>Digite sua senha de <strong>4 números</strong> para editar sua lista.</p>
          </>
        )}

        {participante && (
          <p className="nota">Neste aparelho, você está como <strong>{participante.nome}</strong>. Ao continuar, vai trocar para {pessoa.nome}.</p>
        )}

        <CampoSenha
          id="senha"
          ref={primeiroCampo}
          rotulo={criando ? 'Nova senha (4 números)' : 'Senha (4 números)'}
          valor={senha}
          aoMudar={setSenha}
          oculto={!mostrar}
        />
        {criando && (
          <CampoSenha
            id="senha2"
            rotulo="Repita a mesma senha"
            valor={senha2}
            aoMudar={setSenha2}
            oculto={!mostrar}
          />
        )}

        <label className="caixa-marcar">
          <input type="checkbox" checked={mostrar} onChange={(e) => setMostrar(e.target.checked)} />
          Mostrar os números
        </label>

        {erro && <p className="erro" role="alert">{erro}</p>}

        <button type="submit" className="botao botao-principal botao-largo" disabled={enviando}>
          {enviando ? 'Aguarde…' : criando ? 'Criar senha e entrar' : 'Entrar'}
        </button>

        {!criando && (
          <div className="esqueci">
            <button type="button" className="botao-texto" onClick={() => setMostrarEsqueci((v) => !v)} aria-expanded={mostrarEsqueci}>
              Esqueci minha senha
            </button>
            {mostrarEsqueci && (
              <p className="nota">
                Sem problema! Peça ao <strong>organizador do amigo secreto</strong> para apagar sua senha.
                Depois, é só voltar aqui e criar uma nova. Seus presentes não serão perdidos.
              </p>
            )}
          </div>
        )}
      </form>
    </>
  )
}

const MENSAGENS = {
  'PIN incorreto': 'Senha errada. Confira os números e tente de novo.',
  'PIN incorreto. Muitas tentativas: tente de novo em 15 minutos':
    'Senha errada. Foram muitas tentativas: espere 15 minutos para tentar de novo.',
  'Muitas tentativas. Tente de novo em 15 minutos':
    'Foram muitas tentativas erradas. Espere 15 minutos para tentar de novo.',
  'PIN ainda não criado': 'Esta pessoa ainda não criou senha. Volte e tente de novo.',
  'O PIN deve ter 4 números': 'A senha precisa ter 4 números.',
}

function traduzir(erro) {
  return MENSAGENS[erro] || erro || 'Algo deu errado. Tente de novo.'
}
