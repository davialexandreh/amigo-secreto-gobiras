import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import { supabase, fotoUrl, ERRO_CONEXAO } from '../lib/supabase.js'
import { normalizarLink } from '../lib/links.js'
import { prepararFoto, novoId } from '../lib/imagem.js'
import { PRIORIDADES } from '../lib/texto.js'
import { useSessao } from '../sessao.jsx'
import Modal from '../componentes/Modal.jsx'
import { Carregando, ErroCarga, NaoEncontrado } from '../componentes/Estados.jsx'
import BarraTopo from '../componentes/BarraTopo.jsx'
import Icone from '../componentes/Icone.jsx'

const MAX_LINKS = 10
const FAIXAS = ['Até R$ 20', 'Até R$ 30', 'Até R$ 50']
const FORM_VAZIO = { nome: '', links: [''], tamanho: '', cor: '', faixa_preco: '', prioridade: null, observacoes: '' }

class SessaoExpirada extends Error {}

export default function FormPresente() {
  const { id, presenteId } = useParams()
  const pid = Number(id)
  const editando = presenteId !== undefined
  const navigate = useNavigate()
  const { participante, pronto, conferir } = useSessao()
  const dono = participante?.id === pid

  const [form, setForm] = useState(null)
  const [original, setOriginal] = useState(null)
  const [fotoAtual, setFotoAtual] = useState(null)
  const [fotoNova, setFotoNova] = useState(null) // { arquivo, preview }
  const [removerFoto, setRemoverFoto] = useState(false)
  const [faixaOutra, setFaixaOutra] = useState(false)
  const [erro, setErro] = useState('')
  const [erroNome, setErroNome] = useState('')
  const campoNome = useRef(null)
  const [erroCarga, setErroCarga] = useState(false)
  const [naoEncontrado, setNaoEncontrado] = useState(false)
  const [etapa, setEtapa] = useState('')
  const [modal, setModal] = useState(null) // 'apagar' | 'cancelar'
  const [expirou, setExpirou] = useState(false)
  const [tentativa, setTentativa] = useState(0)
  const inputFoto = useRef(null)
  const caixaErro = useRef(null)

  useEffect(() => {
    if (!pronto || !dono) return
    if (!editando) {
      setForm(FORM_VAZIO); setOriginal(FORM_VAZIO)
      return
    }
    let ativo = true
    ;(async () => {
      setErroCarga(false)
      const { data, error } = await supabase
        .from('presente').select('*')
        .eq('id', Number(presenteId)).eq('participante_id', pid).maybeSingle()
      if (!ativo) return
      if (error) { console.error(error); setErroCarga(true); return }
      if (!data) { setNaoEncontrado(true); return }
      const f = {
        nome: data.nome,
        links: data.links?.length ? data.links : [''],
        tamanho: data.tamanho || '',
        cor: data.cor || '',
        faixa_preco: data.faixa_preco || '',
        prioridade: data.prioridade,
        observacoes: data.observacoes || '',
      }
      setForm(f); setOriginal(f); setFotoAtual(data.foto_path)
      setFaixaOutra(!!f.faixa_preco && !FAIXAS.includes(f.faixa_preco))
    })()
    return () => { ativo = false }
  }, [pronto, dono, editando, presenteId, pid, tentativa])

  useEffect(() => () => { if (fotoNova) URL.revokeObjectURL(fotoNova.preview) }, [fotoNova])

  useEffect(() => { if (erro) caixaErro.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }) }, [erro])

  const casca = (conteudo) => (
    <>
      <BarraTopo voltar={`/p/${pid}`} rotuloVoltar="Minha lista" titulo={editando ? 'Editar presente' : 'Novo presente'} />
      <main className="pagina">{conteudo}</main>
    </>
  )

  if (!pronto) return casca(<Carregando linhas={3} />)
  if (!dono) {
    return (
      <Navigate
        to={`/p/${pid}/senha`}
        replace
        state={expirou ? { aviso: 'Por segurança, digite sua senha de novo e salve outra vez.', avisoTipo: 'info' } : undefined}
      />
    )
  }
  if (naoEncontrado) return casca(<NaoEncontrado />)
  if (erroCarga) return casca(<ErroCarga aoTentar={() => setTentativa((t) => t + 1)} />)
  if (!form) return casca(<Carregando linhas={3} />)

  const salvando = etapa !== ''
  const alterado = JSON.stringify(form) !== JSON.stringify(original) || !!fotoNova || removerFoto
  const urlFoto = fotoNova?.preview || (!removerFoto && fotoUrl(fotoAtual)) || null
  const voltarPara = `/p/${pid}`

  const mudar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value })
  const mudarLink = (i, valor) => setForm({ ...form, links: form.links.map((l, j) => (j === i ? valor : l)) })
  const removerLink = (i) => {
    const links = form.links.filter((_, j) => j !== i)
    setForm({ ...form, links: links.length ? links : [''] })
  }

  function escolherFoto(e) {
    const arquivo = e.target.files?.[0]
    e.target.value = ''
    if (!arquivo) return
    if (!arquivo.type.startsWith('image/')) { setErro('Esse arquivo não é uma foto.'); return }
    if (fotoNova) URL.revokeObjectURL(fotoNova.preview)
    setFotoNova({ arquivo, preview: URL.createObjectURL(arquivo) })
    setRemoverFoto(false)
    setErro('')
  }

  function removerFotoEscolhida() {
    if (fotoNova) URL.revokeObjectURL(fotoNova.preview)
    setFotoNova(null)
    setRemoverFoto(!!fotoAtual)
  }

  async function tratarFalha(e) {
    console.error(e)
    if (e?.message === 'grande') return setErro('Foto grande demais. Tente outra.')
    if (e?.message === 'imagem') return setErro('Não deu para abrir essa foto. Tente outra.')
    const { data: sessao, error } = await supabase.rpc('minha_sessao')
    if (!error && sessao?.id !== pid) {
      setExpirou(true)
      await conferir()
      return
    }
    if (!error && e instanceof SessaoExpirada) {
      return setErro('Este presente não existe mais. Volte para a sua lista.')
    }
    setErro(`Não foi possível salvar. ${ERRO_CONEXAO.replace('Não foi possível conectar. ', '')}`)
  }

  async function salvar(e) {
    e.preventDefault()
    setErro('')
    const nome = form.nome.trim()
    if (!nome) {
      setErroNome('Escreva o nome do presente.')
      campoNome.current?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      campoNome.current?.focus({ preventScroll: true })
      return
    }
    setErroNome('')

    const links = []
    for (const [i, texto] of form.links.entries()) {
      const link = normalizarLink(texto)
      if (link === null) {
        setErro(`O link ${form.links.length > 1 ? `nº ${i + 1} ` : ''}não parece um endereço de internet. Confira ou apague.`)
        return
      }
      if (link) links.push(link)
    }

    const dados = {
      nome,
      links,
      tamanho: form.tamanho.trim() || null,
      cor: form.cor.trim() || null,
      faixa_preco: form.faixa_preco.trim() || null,
      prioridade: form.prioridade,
      observacoes: form.observacoes.trim() || null,
    }

    let caminhoNovo = null
    try {
      if (fotoNova) {
        setEtapa('Enviando a foto…')
        const blob = await prepararFoto(fotoNova.arquivo)
        caminhoNovo = `${pid}/${novoId()}.jpg`
        const { error } = await supabase.storage.from('fotos')
          .upload(caminhoNovo, blob, { contentType: 'image/jpeg', cacheControl: '31536000', upsert: false })
        if (error) { caminhoNovo = null; throw error }
        dados.foto_path = caminhoNovo
      } else if (removerFoto) {
        dados.foto_path = null
      }

      setEtapa('Salvando…')
      let idSalvo = Number(presenteId)
      if (editando) {
        const { data, error } = await supabase.from('presente').update(dados).eq('id', Number(presenteId)).select('id')
        if (error) throw error
        if (!data?.length) throw new SessaoExpirada()
      } else {
        const { data, error } = await supabase.from('presente').insert({ ...dados, participante_id: pid }).select('id').single()
        if (error) throw error
        idSalvo = data.id
      }

      if (fotoAtual && (caminhoNovo || removerFoto)) {
        await supabase.storage.from('fotos').remove([fotoAtual])
      }
      navigate(voltarPara, { state: { aviso: editando ? 'Presente atualizado!' : 'Anotado! Presente na lista.', destaque: idSalvo } })
    } catch (falha) {
      if (caminhoNovo) await supabase.storage.from('fotos').remove([caminhoNovo])
      setEtapa('')
      await tratarFalha(falha)
    }
  }

  async function apagar() {
    setModal(null)
    setErro('')
    setEtapa('Apagando…')
    try {
      const { data, error } = await supabase.from('presente').delete().eq('id', Number(presenteId)).select('id')
      if (error) throw error
      if (!data?.length) throw new SessaoExpirada()
      if (fotoAtual) await supabase.storage.from('fotos').remove([fotoAtual])
      navigate(voltarPara, { state: { aviso: 'Presente apagado.' } })
    } catch (falha) {
      setEtapa('')
      await tratarFalha(falha)
    }
  }

  function cancelar() {
    if (alterado) setModal('cancelar')
    else navigate(voltarPara)
  }

  return casca(
    <>
      <form className="painel formulario" onSubmit={salvar} noValidate>
        <div className="campo">
          <label htmlFor="nome">Nome do presente</label>
          <input id="nome" ref={campoNome} type="text" value={form.nome} maxLength={120}
            onChange={(e) => { setForm({ ...form, nome: e.target.value }); if (erroNome) setErroNome('') }}
            placeholder="Ex.: perfume, livro, camisa do time" autoComplete="off" required
            aria-invalid={erroNome ? 'true' : undefined} aria-describedby={erroNome ? 'nome-erro' : undefined} />
          {erroNome && <p className="erro-campo" id="nome-erro" role="alert">{erroNome}</p>}
        </div>

        <fieldset className="campo">
          <legend>Foto <span className="opcional">(opcional)</span></legend>
          {urlFoto ? (
            <div className="foto-previa">
              <img src={urlFoto} alt="Foto do presente" />
              <div className="linha-botoes">
                <button type="button" className="botao botao-contorno" onClick={() => inputFoto.current?.click()}>
                  <Icone nome="camera" /> Trocar
                </button>
                <button type="button" className="botao botao-contorno" onClick={removerFotoEscolhida}>
                  <Icone nome="lixeira" /> Remover
                </button>
              </div>
            </div>
          ) : (
            <button type="button" className="botao botao-contorno botao-largo botao-foto" onClick={() => inputFoto.current?.click()}>
              <Icone nome="camera" /> Adicionar foto
            </button>
          )}
          <input ref={inputFoto} type="file" accept="image/*" onChange={escolherFoto} hidden />
        </fieldset>

        <fieldset className="campo">
          <legend>Link da loja <span className="opcional">(opcional)</span></legend>
          {form.links.map((link, i) => (
            <div className="linha-link" key={i}>
              <input
                type="url"
                inputMode="url"
                value={link}
                onChange={(e) => mudarLink(i, e.target.value)}
                placeholder="Cole o link aqui"
                aria-label={`Link ${i + 1}`}
                autoComplete="off"
                maxLength={2000}
              />
              {(form.links.length > 1 || link) && (
                <button type="button" className="botao botao-icone" onClick={() => removerLink(i)} aria-label={`Apagar link ${i + 1}`}>
                  <Icone nome="lixeira" />
                </button>
              )}
            </div>
          ))}
          {form.links.length < MAX_LINKS && form.links[form.links.length - 1] && (
            <button type="button" className="botao-texto" onClick={() => setForm({ ...form, links: [...form.links, ''] })}>
              <Icone nome="mais" tamanho={20} /> Outro link
            </button>
          )}
        </fieldset>

        <fieldset className="campo">
          <legend>Quanto você quer? <span className="opcional">(opcional)</span></legend>
          <div className="opcoes">
            {[...PRIORIDADES, { valor: null, rotulo: 'Não informar', estrelas: 0 }].map((p) => (
              <label key={p.valor ?? 'nenhuma'} className={`opcao ${form.prioridade === p.valor ? 'marcada' : ''}`}>
                <input type="radio" name="prioridade" checked={form.prioridade === p.valor}
                  onChange={() => setForm({ ...form, prioridade: p.valor })} />
                {p.rotulo}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="campo">
          <legend>Preço <span className="opcional">(opcional)</span></legend>
          <div className="opcoes">
            {FAIXAS.map((f) => (
              <label key={f} className={`opcao ${!faixaOutra && form.faixa_preco === f ? 'marcada' : ''}`}>
                <input type="radio" name="faixa" checked={!faixaOutra && form.faixa_preco === f}
                  onChange={() => { setFaixaOutra(false); setForm({ ...form, faixa_preco: f }) }} />
                {f}
              </label>
            ))}
            <label className={`opcao ${faixaOutra ? 'marcada' : ''}`}>
              <input type="radio" name="faixa" checked={faixaOutra}
                onChange={() => { setFaixaOutra(true); setForm({ ...form, faixa_preco: '' }) }} />
              Outro
            </label>
            <label className={`opcao ${!faixaOutra && !form.faixa_preco ? 'marcada' : ''}`}>
              <input type="radio" name="faixa" checked={!faixaOutra && !form.faixa_preco}
                onChange={() => { setFaixaOutra(false); setForm({ ...form, faixa_preco: '' }) }} />
              Não informar
            </label>
          </div>
          {faixaOutra && (
            <input type="text" value={form.faixa_preco} onChange={mudar('faixa_preco')} maxLength={100}
              aria-label="Escreva o preço" placeholder="Ex.: uns R$ 40" autoFocus />
          )}
        </fieldset>

        <div className="campos-duplos">
          <div className="campo">
            <label htmlFor="tamanho">Tamanho <span className="opcional">(opcional)</span></label>
            <input id="tamanho" type="text" value={form.tamanho} onChange={mudar('tamanho')} maxLength={100}
              placeholder="Ex.: M, 42" autoComplete="off" />
          </div>
          <div className="campo">
            <label htmlFor="cor">Cor <span className="opcional">(opcional)</span></label>
            <input id="cor" type="text" value={form.cor} onChange={mudar('cor')} maxLength={100}
              placeholder="Ex.: azul" autoComplete="off" />
          </div>
        </div>

        <div className="campo">
          <label htmlFor="observacoes">Observações <span className="opcional">(opcional)</span></label>
          <textarea id="observacoes" rows={3} value={form.observacoes} onChange={mudar('observacoes')}
            maxLength={1000} placeholder="Marca, modelo, onde achar…" />
          {form.observacoes.length > 800 && <p className="contador">{form.observacoes.length} de 1000 letras</p>}
        </div>

        {erro && <p className="erro" role="alert" ref={caixaErro}>{erro}</p>}

        <div className="acoes-formulario">
          <button type="submit" className="botao botao-principal botao-largo" disabled={salvando}>
            {salvando ? etapa : <><Icone nome="check" /> Salvar</>}
          </button>
          <button type="button" className="botao botao-contorno botao-largo" onClick={cancelar} disabled={salvando}>
            Cancelar
          </button>
        </div>
        {editando && (
          <button type="button" className="botao botao-perigo-contorno botao-largo" onClick={() => setModal('apagar')} disabled={salvando}>
            <Icone nome="lixeira" /> Apagar presente
          </button>
        )}
      </form>

      {modal === 'apagar' && (
        <Modal titulo="Apagar este presente?" confirmar="Sim, apagar" cancelar="Não, manter" perigo
          aoConfirmar={apagar} aoCancelar={() => setModal(null)}>
          <p><strong>{original?.nome}</strong> sai da sua lista. Não dá para desfazer.</p>
        </Modal>
      )}
      {modal === 'cancelar' && (
        <Modal titulo="Sair sem salvar?" confirmar="Sair sem salvar" cancelar="Continuar editando" perigo
          aoConfirmar={() => navigate(voltarPara)} aoCancelar={() => setModal(null)}>
          <p>O que você mudou não vai ser guardado.</p>
        </Modal>
      )}
    </>
  )
}
