import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { semAcento, porNome, plural } from '../lib/texto.js'
import { useSessao } from '../sessao.jsx'
import { Carregando, ErroCarga } from '../componentes/Estados.jsx'

export default function Inicio() {
  const { participante } = useSessao()
  const [pessoas, setPessoas] = useState(null)
  const [erro, setErro] = useState(false)
  const [busca, setBusca] = useState('')

  const carregar = useCallback(async () => {
    setErro(false)
    const { data, error } = await supabase.from('participante').select('id, nome, presente(count)')
    if (error) { console.error(error); setErro(true); return }
    setPessoas(
      data.map((p) => ({ id: p.id, nome: p.nome, total: p.presente?.[0]?.count ?? 0 })).sort(porNome),
    )
  }, [])

  useEffect(() => { carregar() }, [carregar])

  const filtro = semAcento(busca)
  const visiveis = pessoas?.filter((p) => semAcento(p.nome).includes(filtro)) ?? []

  return (
    <>
      <section className="boas-vindas">
        <h1>Listas de presentes <span aria-hidden="true">🎁</span></h1>
        <p>Toque no nome de uma pessoa para ver o que ela gostaria de ganhar.</p>
      </section>

      {participante && (
        <Link to={`/p/${participante.id}`} className="botao botao-principal botao-largo">
          <span aria-hidden="true">📝</span> Ver e editar a minha lista
        </Link>
      )}

      {!participante && (
        <details className="ajuda">
          <summary>Como montar a minha lista?</summary>
          <ol>
            <li>Procure o <strong>seu nome</strong> abaixo e toque nele.</li>
            <li>Toque no botão <strong>“Esta lista é minha”</strong>.</li>
            <li>Na primeira vez, crie uma <strong>senha de 4 números</strong>. Anote para não esquecer!</li>
            <li>Toque em <strong>“Adicionar presente”</strong> e preencha.</li>
          </ol>
        </details>
      )}

      {erro && <ErroCarga aoTentar={carregar} />}
      {!erro && !pessoas && <Carregando texto="Carregando os nomes…" />}

      {pessoas && (
        <>
          <div className="campo campo-busca">
            <label htmlFor="busca">Procurar um nome</label>
            <input
              id="busca"
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Digite um nome"
              autoComplete="off"
            />
          </div>

          {visiveis.length === 0 && (
            <p className="vazio">Nenhum nome encontrado com “{busca}”.</p>
          )}

          <ul className="grade-pessoas">
            {visiveis.map((p, i) => (
              <li key={p.id}>
                <Link
                  to={`/p/${p.id}`}
                  className={`cartao-pessoa ${participante?.id === p.id ? 'eu' : ''}`}
                >
                  <span className={`avatar avatar-${i % 3}`} aria-hidden="true">
                    {p.nome.charAt(0)}
                  </span>
                  <span className="cartao-pessoa-nome">{p.nome}</span>
                  <span className="cartao-pessoa-total">
                    {p.total === 0 ? 'Nenhum presente ainda' : plural(p.total, 'presente', 'presentes')}
                  </span>
                  {participante?.id === p.id && <span className="selo">Você</span>}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}
