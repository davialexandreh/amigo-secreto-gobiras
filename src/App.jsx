import { useEffect } from 'react'
import { HashRouter, Route, Routes, useLocation } from 'react-router-dom'
import { SessaoProvider } from './sessao.jsx'
import Topo from './componentes/Topo.jsx'
import Aviso from './componentes/Aviso.jsx'
import { NaoEncontrado } from './componentes/Estados.jsx'
import Inicio from './paginas/Inicio.jsx'
import Lista from './paginas/Lista.jsx'
import Senha from './paginas/Senha.jsx'
import FormPresente from './paginas/FormPresente.jsx'

function RolarParaTopo() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

export default function App() {
  return (
    <HashRouter>
      <SessaoProvider>
        <RolarParaTopo />
        <Topo />
        <main className="conteudo">
          <Aviso />
          <Routes>
            <Route path="/" element={<Inicio />} />
            <Route path="/p/:id" element={<Lista />} />
            <Route path="/p/:id/senha" element={<Senha />} />
            <Route path="/p/:id/novo" element={<FormPresente />} />
            <Route path="/p/:id/presente/:presenteId" element={<FormPresente />} />
            <Route path="*" element={<NaoEncontrado />} />
          </Routes>
        </main>
        <footer className="rodape">
          <p>Feliz Natal! <span aria-hidden="true">🎅🎄</span></p>
        </footer>
      </SessaoProvider>
    </HashRouter>
  )
}
