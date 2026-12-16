import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'

// Mostra a mensagem passada em navigate(..., { state: { aviso } }) e some sozinha
export default function Aviso() {
  const location = useLocation()
  const navigate = useNavigate()
  const [texto, setTexto] = useState(null)
  const [tipo, setTipo] = useState('sucesso')

  useEffect(() => {
    const aviso = location.state?.aviso
    if (!aviso) return
    setTexto(aviso)
    setTipo(location.state?.avisoTipo || 'sucesso')
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  useEffect(() => {
    if (!texto) return
    const t = setTimeout(() => setTexto(null), 6000)
    return () => clearTimeout(t)
  }, [texto])

  if (!texto) return null
  return (
    <div className={`aviso aviso-${tipo}`} role="status" aria-live="polite">
      <span aria-hidden="true">{tipo === 'info' ? 'ℹ️' : '✅'}</span>
      <span>{texto}</span>
      <button type="button" className="aviso-fechar" onClick={() => setTexto(null)} aria-label="Fechar aviso">
        ✕
      </button>
    </div>
  )
}
