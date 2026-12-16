import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { semAcento, porNome, plural } from '../lib/texto.js'
import { useSessao } from '../sessao.jsx'
import BarraTopo from '../componentes/BarraTopo.jsx'
import Avatar from '../componentes/Avatar.jsx'
import Icone from '../componentes/Icone.jsx'
import { Carregando, ErroCarga } from '../componentes/Estados.jsx'

export default function Inicio() {
  const { participante, sair } = useSessao()
  const navigate = useNavigate()
  const [pessoas, setPessoas] = useState(null)
  const [erro, setErro] = useState(false)
  const [busca, setBusca] = useState('')

  const carregar = useCallback(async () => {
    setErro(false)
    const { data, error } = await supabase.from('participante').select('id, nome, presente(count)')
    if (error) { console.error(error); setErro(true); return }
    setPessoas(data.map((p) => ({ id: p.id, nome: p.nome, total: p.presente?.[0]?.count ?? 0 })).sort(porNome))
  }, [])

  useEffect(() => { carregar() }, [carregar])

  async function aoSair() {
    navigate('/', { replace: true, state: { aviso: 'Você saiu. Para editar de novo, use sua senha.' } })
    await sair()
  }

  const filtro = semAcento(busca)
  const visiveis = pessoas?.filter((p) => semAcento(p.nome).includes(filtro)) ?? []
  const eu = participante && pessoas?.find((p) => p.id === participante.id)

  return (
    <>
      <BarraTopo
        titulo="Amigo Secreto dos Gobiras"
        subtitulo="Troca 24/12 · até R$ 50"
        acoes={participante && (
          <button type="button" className="botao botao-barra" onClick={aoSair}>
            <Icone nome="sair" tamanho={20} /> Sair
          </button>
        )}
      />
      <main className="pagina">
        <p className="instrucao">Toque em quem você tirou para espiar a lista. Para montar a sua, toque no seu nome.</p>

        <label className="busca">
          <Icone nome="busca" />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Procurar nome"
            aria-label="Procurar nome"
            autoComplete="off"
          />
        </label>

        {erro && <ErroCarga aoTentar={carregar} />}
        {!erro && !pessoas && <Carregando linhas={8} />}

        {eu && !filtro && (
          <Link to={`/p/${eu.id}`} className="linha linha-minha">
            <Avatar id={eu.id} nome={eu.nome} />
            <span className="linha-texto">
              <span className="linha-nome">Minha lista</span>
              <span className="linha-sub">{eu.total === 0 ? 'Vazia: toque para adicionar' : plural(eu.total, 'presente', 'presentes')}</span>
            </span>
            <Icone nome="seta" className="linha-seta" />
          </Link>
        )}

        {pessoas && (
          <>
            {visiveis.length === 0 && <p className="vazio">Ninguém com “{busca}”.</p>}
            <ul className="lista-linhas">
              {visiveis.map((p) => (
                <li key={p.id}>
                  <Link to={`/p/${p.id}`} className="linha">
                    <Avatar id={p.id} nome={p.nome} />
                    <span className="linha-texto">
                      <span className="linha-nome">{p.nome}</span>
                      <span className="linha-sub">
                        {p.total === 0 ? 'Ainda sem presentes' : plural(p.total, 'presente', 'presentes')}
                      </span>
                    </span>
                    {participante?.id === p.id && <span className="selo">Você</span>}
                    <Icone nome="seta" className="linha-seta" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
    </>
  )
}
