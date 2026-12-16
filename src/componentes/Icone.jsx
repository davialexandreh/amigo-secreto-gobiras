// Ícones SVG de traço único (24 px, traço 2), no lugar de emojis
const TRACOS = {
  voltar: <><path d="M19 12H5" /><path d="m12 19-7-7 7-7" /></>,
  seta: <path d="m9 6 6 6-6 6" />,
  mais: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
  lapis: <><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></>,
  lixeira: <><path d="M3 6h18" /><path d="M8 6V4h8v2" /><path d="m19 6-1 14H6L5 6" /><path d="M10 11v5" /><path d="M14 11v5" /></>,
  camera: <><path d="M4 8h3l2-3h6l2 3h3v11H4Z" /><circle cx="12" cy="13" r="3.5" /></>,
  externo: <><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M18 14v6H4V6h6" /></>,
  cadeado: <><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></>,
  busca: <><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>,
  fechar: <><path d="M6 6l12 12" /><path d="M18 6 6 18" /></>,
  check: <path d="M5 12l5 5L20 7" />,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v5" /><path d="M12 8h.01" /></>,
  presente: <><path d="M4 11h16v9H4Z" /><path d="M3 7h18v4H3Z" /><path d="M12 7v13" /><path d="M12 7C10 3 6 3 6 6c0 1 1 1 6 1" /><path d="M12 7c2-4 6-4 6-1 0 1-1 1-6 1" /></>,
  sair: <><path d="M9 21H5V3h4" /><path d="m16 17 5-5-5-5" /><path d="M21 12H9" /></>,
  wifi: <><path d="M5 12.5a10 10 0 0 1 14 0" /><path d="M8.5 16a5 5 0 0 1 7 0" /><path d="M12 19.5h.01" /><path d="M2 9a15 15 0 0 1 20 0" /></>,
}

export default function Icone({ nome, tamanho = 24, className = '' }) {
  return (
    <svg
      className={`icone ${className}`}
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {TRACOS[nome]}
    </svg>
  )
}

export function Estrelas({ quantas }) {
  return (
    <span className="estrelas" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <svg key={i} width="16" height="16" viewBox="0 0 24 24" className={i < quantas ? 'cheia' : 'vazia'}>
          <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8Z" />
        </svg>
      ))}
    </span>
  )
}
