import { Link } from 'react-router-dom'

export function Carregando({ texto = 'Carregando…' }) {
  return (
    <div className="estado" role="status" aria-live="polite">
      <div className="spinner" aria-hidden="true" />
      <p>{texto}</p>
    </div>
  )
}

export function ErroCarga({ aoTentar }) {
  return (
    <div className="estado" role="alert">
      <p className="estado-icone" aria-hidden="true">📡</p>
      <p>Não foi possível carregar. Confira a internet.</p>
      <button type="button" className="botao botao-principal" onClick={aoTentar}>
        Tentar de novo
      </button>
    </div>
  )
}

export function NaoEncontrado() {
  return (
    <div className="estado">
      <p className="estado-icone" aria-hidden="true">🔍</p>
      <p>Página não encontrada.</p>
      <Link to="/" className="botao botao-principal">Ver todas as listas</Link>
    </div>
  )
}

export function Voltar({ para, children }) {
  return (
    <Link to={para} className="voltar">
      <span aria-hidden="true">←</span> {children}
    </Link>
  )
}
