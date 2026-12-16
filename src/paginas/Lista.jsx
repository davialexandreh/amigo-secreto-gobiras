import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { supabase, fotoUrl } from '../lib/supabase.js'
import { linkSeguro, rotuloLink } from '../lib/links.js'
import { porPrioridade, prioridadeInfo, plural } from '../lib/texto.js'
import { useSessao } from '../sessao.jsx'
import BarraTopo from '../componentes/BarraTopo.jsx'
import Avatar from '../componentes/Avatar.jsx'
import Icone, { Estrelas } from '../componentes/Icone.jsx'
import { Carregando, ErroCarga, PaginaNaoEncontrada } from '../componentes/Estados.jsx'

export default function Lista() {
  const { id } = useParams()
  const pid = Number(id)
  const { participante, pronto } = useSessao()
  const [pessoa, setPessoa] = useState(undefined)
  const [presentes, setPresentes] = useState(null)
  const [erro, setErro] = useState(false)
  const [fotoAberta, setFotoAberta] = useState(null)
  const location = useLocation()
  const [destaque] = useState(() => location.state?.destaque ?? null)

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

  if (pessoa === null) return <PaginaNaoEncontrada />

  const carregado = pessoa && presentes && pronto
  const dono = carregado && participante?.id === pessoa.id

  return (
    <>
      <BarraTopo
        voltar="/"
        rotuloVoltar="Todos os nomes"
        inicio={pessoa && <Avatar id={pessoa.id} nome={pessoa.nome} grande />}
        titulo={!pessoa ? 'Carregando…' : dono ? 'Minha lista' : pessoa.nome}
        subtitulo={presentes && (presentes.length === 0 ? 'Ainda sem presentes' : plural(presentes.length, 'presente', 'presentes'))}
      />
      <main className={`pagina ${dono ? 'pagina-com-acao' : ''}`}>
        {erro && <ErroCarga aoTentar={carregar} />}
        {!erro && !carregado && <Carregando linhas={2} tipo="cartao" />}

        {carregado && presentes.length === 0 && (
          <div className="estado">
            <Icone nome="presente" tamanho={44} />
            {dono
              ? <p>Sua lista está vazia. Bora pedir o primeiro presente?</p>
              : <p>{pessoa.nome} ainda não pediu nada. Volte mais tarde!</p>}
          </div>
        )}

        {carregado && presentes.length > 0 && (
          <ul className="lista-presentes">
            {presentes.map((p) => (
              <CartaoPresente key={p.id} presente={p} dono={dono} aoAbrirFoto={setFotoAberta} recem={p.id === destaque} />
            ))}
          </ul>
        )}

        {carregado && !dono && (
          <Link to={`/p/${pessoa.id}/senha`} className="botao botao-contorno botao-largo lista-minha-acao">
            <Icone nome="cadeado" /> É você, {pessoa.nome}? Editar lista
          </Link>
        )}

        {dono && (
          <div className="acao-fixa">
            <Link to={`/p/${pessoa.id}/novo`} className="botao botao-principal botao-largo">
              <Icone nome="mais" /> Adicionar presente
            </Link>
          </div>
        )}
      </main>

      {fotoAberta && <FotoAmpliada foto={fotoAberta} aoFechar={() => setFotoAberta(null)} />}
    </>
  )
}

function CartaoPresente({ presente: p, dono, aoAbrirFoto, recem }) {
  const ref = useRef(null)
  useEffect(() => {
    if (recem) ref.current?.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [recem])
  const prioridade = prioridadeInfo(p.prioridade)
  const url = fotoUrl(p.foto_path)
  const links = (p.links || []).filter(linkSeguro)
  const campos = [['Tamanho', p.tamanho], ['Cor', p.cor], ['Preço', p.faixa_preco]].filter(([, v]) => v)

  return (
    <li className={`presente ${recem ? 'recem' : ''}`} ref={ref}>
      {url && (
        <button type="button" className="presente-foto" onClick={() => aoAbrirFoto({ url, nome: p.nome })}
          aria-label={`Ver foto maior: ${p.nome}`}>
          <img src={url} alt="" loading="lazy" />
        </button>
      )}
      <div className="presente-corpo">
        <h2>{p.nome}</h2>
        {prioridade && (
          <p className={`prioridade prioridade-${p.prioridade}`}>
            <Estrelas quantas={prioridade.estrelas} /> {prioridade.rotulo}
          </p>
        )}
        {campos.length > 0 && (
          <dl className="campos">
            {campos.map(([rotulo, valor]) => (
              <div key={rotulo}><dt>{rotulo}</dt><dd>{valor}</dd></div>
            ))}
          </dl>
        )}
        {p.observacoes && <p className="observacoes">{p.observacoes}</p>}
        {(links.length > 0 || dono) && (
          <div className="presente-acoes">
            {links.map((link, i) => (
              <a key={i} href={link} target="_blank" rel="noopener noreferrer nofollow" className="botao botao-loja">
                <Icone nome="externo" />
                <span className="loja-texto"><span>Ver na loja</span><span className="loja">{rotuloLink(link)}</span></span>
              </a>
            ))}
            {dono && (
              <Link to={`/p/${p.participante_id}/presente/${p.id}`} className="botao botao-contorno">
                <Icone nome="lapis" /> Editar
              </Link>
            )}
          </div>
        )}
      </div>
    </li>
  )
}

function FotoAmpliada({ foto, aoFechar }) {
  const botao = useRef(null)
  useEffect(() => {
    botao.current?.focus()
    const tecla = (e) => { if (e.key === 'Escape') aoFechar() }
    document.addEventListener('keydown', tecla)
    return () => document.removeEventListener('keydown', tecla)
  }, [aoFechar])

  return (
    <div className="foto-ampliada" onClick={aoFechar} role="dialog" aria-modal="true" aria-label={`Foto: ${foto.nome}`}>
      <img src={foto.url} alt={foto.nome} />
      <button ref={botao} type="button" className="botao botao-claro">
        <Icone nome="fechar" /> Fechar
      </button>
    </div>
  )
}
