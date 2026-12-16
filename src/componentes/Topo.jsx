import { Link, useNavigate } from 'react-router-dom'
import { useSessao } from '../sessao.jsx'

export default function Topo() {
  const { participante, sair } = useSessao()
  const navigate = useNavigate()

  async function aoSair() {
    // Navega antes de limpar a sessão, para a página atual não redirecionar para a tela de senha
    navigate('/', { state: { aviso: 'Pronto! Você saiu. Para mexer na sua lista de novo, use sua senha.' } })
    await sair()
  }

  return (
    <header className="topo">
      <div className="topo-faixa" aria-hidden="true" />
      <div className="topo-conteudo">
        <Link to="/" className="topo-titulo">
          <span aria-hidden="true">🎄</span> Amigo Secreto dos Gobiras
        </Link>
        {participante && (
          <div className="topo-sessao">
            <span>
              Você entrou como <strong>{participante.nome}</strong>
            </span>
            <button type="button" className="botao botao-pequeno botao-claro" onClick={aoSair}>
              Sair
            </button>
          </div>
        )}
      </div>
    </header>
  )
}
