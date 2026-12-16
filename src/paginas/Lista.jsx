import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { supabase, fotoUrl } from '../lib/supabase.js'
import { linkSeguro, rotuloLink } from '../lib/links.js'
import { porPrioridade, prioridadeInfo, plural } from '../lib/texto.js'
import { useSessao } from '../sessao.jsx'
import { Carregando, ErroCarga, NaoEncontrado, Voltar } from '../componentes/Estados.jsx'

export default function Lista() {
  const { id } = useParams()
  const pid = Number(id)
  const { participante, pronto } = useSessao()
  const [pessoa, setPessoa] = useState(undefined)
  const [presentes, setPresentes] = useState(null)
  const [erro, setErro] = useState(false)
  const [fotoAberta, setFotoAberta] = useState(null)

  const carregar = useCallback(async () => {
    setErro(false)
    if (!Number.isInteger(pid)) { setPessoa(null); return }
    const [r1, r2] = await Promise.all([
      supabase.from('participante').select('id, nome, tem_pin').eq('id', pid).maybeSingle(),
      supabase.from('presente').select('*').eq('participante_id', pid),
    ])
    if (r1.error || r2.error) { console.error(r1.error || r2.error); setErro(true); return }
    setPessoa(r1.data)
    setPresentes([...r2.data].sort(porPrioridade))
  }, [pid])

  useEffect(() => { carregar() }, [carregar])

  if (erro) return <ErroCarga aoTentar={carregar} />
  if (pessoa === null) return <NaoEncontrado />
  if (!pessoa || !presentes || !pronto) return <Carregando />

  const dono = participante?.id === pessoa.id

  return (
    <>
      <Voltar para="/">Ver todas as listas</Voltar>

      <section className="cabecalho-lista">
        <h1>{dono ? 'Minha lista' : `Lista de ${pessoa.nome}`}</h1>
        <p className="subtitulo">
          {presentes.length === 0 ? 'Nenhum presente ainda' : plural(presentes.length, 'presente', 'presentes')}
        </p>
      </section>

      {dono ? (
        <div className="painel-dono">
          <p>Esta é a sua lista. Você pode adicionar, mudar ou apagar presentes.</p>
          <Link to={`/p/${pessoa.id}/novo`} className="botao botao-principal botao-largo">
            <span aria-hidden="true">＋</span> Adicionar presente
          </Link>
        </div>
      ) : (
        <Link to={`/p/${pessoa.id}/senha`} className="botao botao-secundario botao-largo">
          <span aria-hidden="true">✏️</span> Esta lista é minha — quero editar
        </Link>
      )}

      {presentes.length === 0 ? (
        <div className="vazio">
          <p className="estado-icone" aria-hidden="true">🎁</p>
          {dono ? (
            <p>Sua lista está vazia. Toque em <strong>“Adicionar presente”</strong> para começar.</p>
          ) : (
            <p>{pessoa.nome} ainda não adicionou presentes. Volte mais tarde!</p>
          )}
        </div>
      ) : (
        <ul className="lista-presentes">
          {presentes.map((p) => (
            <CartaoPresente
              key={p.id}
              presente={p}
              dono={dono}
              aoAbrirFoto={setFotoAberta}
            />
          ))}
        </ul>
      )}

      {fotoAberta && (
        <div className="foto-ampliada" onClick={() => setFotoAberta(null)} role="dialog" aria-modal="true" aria-label="Foto ampliada">
          <img src={fotoAberta.url} alt={fotoAberta.nome} />
          <button type="button" className="botao botao-claro">Fechar foto</button>
        </div>
      )}
    </>
  )
}

function CartaoPresente({ presente: p, dono, aoAbrirFoto }) {
  const prioridade = prioridadeInfo(p.prioridade)
  const url = fotoUrl(p.foto_path)
  const links = (p.links || []).filter(linkSeguro)
  const detalhes = [
    ['Tamanho', p.tamanho],
    ['Cor', p.cor],
    ['Preço', p.faixa_preco],
  ].filter(([, v]) => v)

  return (
    <li className="cartao-presente">
      {url && (
        <button
          type="button"
          className="cartao-presente-foto"
          onClick={() => aoAbrirFoto({ url, nome: p.nome })}
          aria-label={`Ampliar foto de ${p.nome}`}
        >
          <img src={url} alt="" loading="lazy" />
        </button>
      )}
      <div className="cartao-presente-corpo">
        <h2>{p.nome}</h2>
        {prioridade && (
          <p className={`prioridade prioridade-${p.prioridade}`}>
            <span aria-hidden="true">{prioridade.estrelas}</span> {prioridade.rotulo}
          </p>
        )}
        {detalhes.length > 0 && (
          <dl className="detalhes">
            {detalhes.map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}:</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        )}
        {p.observacoes && <p className="observacoes">{p.observacoes}</p>}
        {links.length > 0 && (
          <div className="links">
            {links.map((link, i) => (
              <a key={i} href={link} target="_blank" rel="noopener noreferrer nofollow" className="botao botao-link">
                <span aria-hidden="true">🛒</span> Ver na loja: {rotuloLink(link)}
              </a>
            ))}
          </div>
        )}
        {dono && (
          <Link to={`/p/${p.participante_id}/presente/${p.id}`} className="botao botao-secundario botao-largo">
            <span aria-hidden="true">✏️</span> Mudar ou apagar
          </Link>
        )}
      </div>
    </li>
  )
}
