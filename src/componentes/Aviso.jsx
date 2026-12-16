import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Icone from './Icone.jsx'

// Mostra a mensagem passada em navigate(..., { state: { aviso } }) e some sozinha
export default function Aviso() {
  const location = useLocation()
  const navigate = useNavigate()
  const [texto, setTexto] = useState(null)
  const [tipo, setTipo] = useState('sucesso')
  const caminho = useRef(location.pathname)

  useEffect(() => {
    const aviso = location.state?.aviso
    const trocouDeTela = caminho.current !== location.pathname
    caminho.current = location.pathname
    if (!aviso) {
      // ao mudar de tela sem aviso novo, o anterior some para não cobrir a tela nova
      if (trocouDeTela) setTexto(null)
      return
    }
    setTexto(aviso)
    setTipo(location.state?.avisoTipo || 'sucesso')
    navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  useEffect(() => {
    if (!texto) return
    const t = setTimeout(() => setTexto(null), 6000)
    return () => clearTimeout(t)
  }, [texto])

  return (
    <div className="aviso-area" role="status" aria-live="polite">
      {texto && (
        <div className={`aviso aviso-${tipo}`}>
          <Icone nome={tipo === 'info' ? 'info' : 'check'} />
          <span>{texto}</span>
          <button type="button" className="aviso-fechar" onClick={() => setTexto(null)} aria-label="Fechar aviso">
            <Icone nome="fechar" tamanho={20} />
          </button>
        </div>
      )}
    </div>
  )
}
