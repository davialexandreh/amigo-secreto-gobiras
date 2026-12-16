import { Link } from 'react-router-dom'
import Icone from './Icone.jsx'

// Barra verde de cada tela: "Voltar" com texto, título e ações opcionais
export default function BarraTopo({ voltar, rotuloVoltar = 'Voltar', titulo, subtitulo, inicio, acoes }) {
  return (
    <header className="barra">
      <div className="barra-conteudo">
        {voltar && (
          <Link to={voltar} className="barra-voltar">
            <Icone nome="voltar" /> {rotuloVoltar}
          </Link>
        )}
        <div className="barra-linha">
          {inicio}
          <div className="barra-titulos">
            <h1>{titulo}</h1>
            {subtitulo && <p>{subtitulo}</p>}
          </div>
          {acoes && <div className="barra-acoes">{acoes}</div>}
        </div>
      </div>
    </header>
  )
}
