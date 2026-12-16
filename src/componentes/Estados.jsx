import { Link } from 'react-router-dom'
import Icone from './Icone.jsx'
import BarraTopo from './BarraTopo.jsx'

// Esqueleto de carregamento em linhas (no lugar de um spinner no meio da tela)
export function Carregando({ linhas = 6, tipo = 'linha' }) {
  return (
    <div className={`esqueleto esqueleto-${tipo}`} role="status" aria-live="polite">
      <span className="sr-only">Carregando…</span>
      {Array.from({ length: linhas }, (_, i) => (
        <div key={i} className="esqueleto-item" aria-hidden="true">
          <span className="esqueleto-bola" />
          <span className="esqueleto-barras"><span /><span /></span>
        </div>
      ))}
    </div>
  )
}

export function ErroCarga({ aoTentar }) {
  return (
    <div className="estado" role="alert">
      <Icone nome="wifi" tamanho={40} />
      <p>Não deu para carregar. Confira a internet.</p>
      <button type="button" className="botao botao-principal" onClick={aoTentar}>
        Tentar de novo
      </button>
    </div>
  )
}

export function NaoEncontrado() {
  return (
    <div className="estado">
      <Icone nome="busca" tamanho={40} />
      <p>Essa página não existe.</p>
      <Link to="/" className="botao botao-principal">Ver todos os nomes</Link>
    </div>
  )
}

export function PaginaNaoEncontrada() {
  return (
    <>
      <BarraTopo voltar="/" rotuloVoltar="Todos os nomes" titulo="Ops!" />
      <main className="pagina"><NaoEncontrado /></main>
    </>
  )
}
