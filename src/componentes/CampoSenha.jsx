import { forwardRef } from 'react'

// Campo de 4 números: abre o teclado numérico do celular e esconde os dígitos se `oculto`
const CampoSenha = forwardRef(function CampoSenha({ id, rotulo, valor, aoMudar, oculto, dica }, ref) {
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      {dica && <p className="campo-dica" id={`${id}-dica`}>{dica}</p>}
      <input
        ref={ref}
        id={id}
        className={`campo-senha ${oculto ? 'oculto' : ''}`}
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        autoComplete="off"
        maxLength={4}
        value={valor}
        aria-describedby={dica ? `${id}-dica` : undefined}
        onChange={(e) => aoMudar(e.target.value.replace(/\D/g, '').slice(0, 4))}
      />
    </div>
  )
})

export default CampoSenha
