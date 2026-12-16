const CORES = ['#c0262d', '#13573f', '#9a5b0a', '#7f1d3a', '#0f6b62']

// Inicial do nome num círculo; a cor depende do id, então é a mesma em todas as telas
export default function Avatar({ id, nome, grande = false }) {
  return (
    <span className={`avatar ${grande ? 'avatar-grande' : ''}`} style={{ background: CORES[id % CORES.length] }} aria-hidden="true">
      {nome.charAt(0)}
    </span>
  )
}
