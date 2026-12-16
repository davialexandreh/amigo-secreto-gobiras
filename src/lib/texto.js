// Comparação sem acentos e sem diferença de maiúsculas (busca de nomes)
export function semAcento(texto) {
  return (texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()
}

export function porNome(a, b) {
  return a.nome.localeCompare(b.nome, 'pt-BR', { sensitivity: 'base' })
}

export function plural(n, um, varios) {
  return `${n} ${n === 1 ? um : varios}`
}

export const PRIORIDADES = [
  { valor: 'alta', rotulo: 'Quero muito', estrelas: '★★★' },
  { valor: 'media', rotulo: 'Quero', estrelas: '★★' },
  { valor: 'baixa', rotulo: 'Seria legal', estrelas: '★' },
]

export function prioridadeInfo(valor) {
  return PRIORIDADES.find((p) => p.valor === valor) || null
}

const ORDEM = { alta: 0, media: 1, baixa: 2 }
export function porPrioridade(a, b) {
  const pa = ORDEM[a.prioridade] ?? 3
  const pb = ORDEM[b.prioridade] ?? 3
  if (pa !== pb) return pa - pb
  return new Date(a.created_at) - new Date(b.created_at)
}
