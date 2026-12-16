// Só links http(s) são exibidos como clicáveis (evita "javascript:" e afins)
export function linkSeguro(url) {
  return typeof url === 'string' && /^https?:\/\//i.test(url)
}

// Aceita texto colado de apps ("Olha isso: https://...") e endereços sem "https://".
// Retorna '' (vazio), a URL normalizada ou null (inválido).
export function normalizarLink(texto) {
  let t = (texto || '').trim()
  if (!t) return ''
  const achado = t.match(/https?:\/\/[^\s]+/i)
  if (achado) t = achado[0]
  else if (/\s/.test(t)) return null
  else if (!/^[a-z][a-z0-9+.-]*:/i.test(t)) t = `https://${t}`
  try {
    const u = new URL(t)
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null
    if (!u.hostname.includes('.')) return null
    return u.href
  } catch {
    return null
  }
}

export function rotuloLink(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '')
  } catch {
    return 'link'
  }
}
