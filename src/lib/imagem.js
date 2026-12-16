const LIMITE_BYTES = 1.9 * 1024 * 1024

async function carregarImagem(arquivo) {
  if ('createImageBitmap' in window) {
    try {
      return await createImageBitmap(arquivo, { imageOrientation: 'from-image' })
    } catch {
      // segue para o fallback com <img>
    }
  }
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(arquivo)
    const img = new Image()
    img.onload = () => { URL.revokeObjectURL(url); resolve(img) }
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('imagem')) }
    img.src = url
  })
}

// Redimensiona para no máx. `max` px no maior lado e converte para JPEG (< 2 MB)
export async function prepararFoto(arquivo, max = 1200) {
  const img = await carregarImagem(arquivo)
  const largura = img.naturalWidth || img.width
  const altura = img.naturalHeight || img.height
  const escala = Math.min(1, max / Math.max(largura, altura))
  const w = Math.round(largura * escala)
  const h = Math.round(altura * escala)
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffffff'
  ctx.fillRect(0, 0, w, h)
  ctx.drawImage(img, 0, 0, w, h)
  img.close?.()
  for (const qualidade of [0.85, 0.75, 0.6, 0.45]) {
    const blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', qualidade))
    if (blob && blob.size <= LIMITE_BYTES) return blob
  }
  throw new Error('grande')
}

export function novoId() {
  if (crypto?.randomUUID) return crypto.randomUUID()
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}
