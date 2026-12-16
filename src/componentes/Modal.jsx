import { useEffect, useRef } from 'react'

export default function Modal({ titulo, children, confirmar, cancelar, perigo = false, aoConfirmar, aoCancelar }) {
  const botaoCancelar = useRef(null)
  const cancelarRef = useRef(aoCancelar)
  cancelarRef.current = aoCancelar

  useEffect(() => {
    botaoCancelar.current?.focus()
    const aoTeclar = (e) => { if (e.key === 'Escape') cancelarRef.current() }
    document.addEventListener('keydown', aoTeclar)
    return () => document.removeEventListener('keydown', aoTeclar)
  }, [])

  return (
    <div className="modal-fundo" onClick={aoCancelar}>
      <div
        className="modal"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="modal-titulo">{titulo}</h2>
        <div className="modal-texto">{children}</div>
        <div className="modal-botoes">
          <button
            type="button"
            className={`botao ${perigo ? 'botao-perigo' : 'botao-principal'}`}
            onClick={aoConfirmar}
          >
            {confirmar}
          </button>
          <button type="button" ref={botaoCancelar} className="botao botao-secundario" onClick={aoCancelar}>
            {cancelar}
          </button>
        </div>
      </div>
    </div>
  )
}
