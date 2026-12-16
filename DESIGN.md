---
name: Amigo Secreto dos Gobiras
description: Listas de presentes da família para o Natal 2026, no celular, com a clareza de um app de mensagens.
colors:
  pinheiro: "#0e4630"
  pinheiro-2: "#165c40"
  pinheiro-claro: "#e2f0e8"
  vermelho: "#c0262d"
  vermelho-escuro: "#9e1d23"
  vermelho-claro: "#fbe5e5"
  fundo: "#f7f6f2"
  superficie: "#ffffff"
  texto: "#15201b"
  texto-2: "#4a5852"
  borda: "#dcd8cf"
  borda-forte: "#8c8577"
  foco: "#f2b705"
  pinheiro-texto-suave: "#cfe6da"
  foto-fundo: "#f3f1ec"
  esqueleto: "#e9e5dc"
  media-fundo: "#fbf1dc"
  media-texto: "#7a4a0c"
typography:
  titulo:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
    fontSize: "1.625rem"
    fontWeight: 800
    lineHeight: 1.15
    letterSpacing: "-0.01em"
  nome:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 700
    lineHeight: 1.2
  presente:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 800
    lineHeight: 1.25
  corpo:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.45
    fontFeature: "tnum"
  rotulo:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 700
    lineHeight: 1.45
  pequeno:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.45
  senha:
    fontFamily: "Atkinson Hyperlegible Next, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    letterSpacing: "0.55em"
rounded:
  pequeno: "8px"
  campo: "10px"
  entrada: "12px"
  raio: "14px"
  modal: "18px"
  pilula: "999px"
spacing:
  alvo: "56px"
  alvo-minimo: "48px"
  linha: "72px"
  coluna: "640px"
  margem: "16px"
  intervalo: "16px"
components:
  botao-principal:
    backgroundColor: "{colors.vermelho}"
    textColor: "{colors.superficie}"
    typography: "{typography.rotulo}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 1.2rem"
    height: "{spacing.alvo}"
  botao-principal-hover:
    backgroundColor: "{colors.vermelho-escuro}"
  botao-contorno:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.pinheiro}"
    typography: "{typography.rotulo}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 1.2rem"
    height: "{spacing.alvo}"
  botao-contorno-hover:
    backgroundColor: "{colors.pinheiro-claro}"
  botao-loja:
    backgroundColor: "{colors.pinheiro}"
    textColor: "{colors.superficie}"
    rounded: "{rounded.raio}"
    padding: "0.6rem 1.2rem"
    height: "{spacing.alvo}"
  botao-loja-hover:
    backgroundColor: "{colors.pinheiro-2}"
  barra-topo:
    backgroundColor: "{colors.pinheiro}"
    textColor: "{colors.superficie}"
    typography: "{typography.titulo}"
    padding: "0.5rem 1rem 1rem"
  linha-nome:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    typography: "{typography.nome}"
    padding: "0.6rem 0.75rem 0.6rem 1rem"
    height: "{spacing.linha}"
  linha-minha:
    backgroundColor: "{colors.pinheiro-claro}"
    textColor: "{colors.texto}"
    rounded: "{rounded.raio}"
    height: "{spacing.linha}"
  cartao-presente:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.raio}"
    padding: "1rem"
  busca:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.pilula}"
    padding: "0 1rem"
    height: "{spacing.alvo}"
  entrada:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.entrada}"
    padding: "0.7rem 0.9rem"
    height: "{spacing.alvo}"
  opcao:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.pilula}"
    padding: "0.4rem 1rem"
    height: "{spacing.alvo-minimo}"
  opcao-marcada:
    backgroundColor: "{colors.pinheiro}"
    textColor: "{colors.superficie}"
  aviso:
    backgroundColor: "{colors.texto}"
    textColor: "{colors.superficie}"
    rounded: "{rounded.entrada}"
    padding: "0.7rem 0.5rem 0.7rem 1rem"
  modal:
    backgroundColor: "{colors.superficie}"
    textColor: "{colors.texto}"
    rounded: "{rounded.modal}"
    padding: "1.5rem 1.25rem 1.25rem"
---

# Design System: Amigo Secreto dos Gobiras

## Overview

**Creative North Star: "O Grupo da Família no Natal"**

Natal tradicional (verde-pinheiro, vermelho de laço, branco) executado com o acabamento de um app que toda a família já sabe usar: o WhatsApp. O enfeite é um só, a fita listrada vermelho/branco que arremata o cabeçalho verde; todo o resto é lista em linhas, cartão branco, botão grande e ícone de traço único. Quem compra vê a foto do presente primeiro; quem monta a lista sempre tem uma ação principal óbvia.

O sistema recusa o "site de Natal genérico": emoji no lugar de ícone, fundo creme pontilhado, grade de cards com sombra suave, textos explicativos longos, cara de anúncio ou loja. A legibilidade para idosos manda em toda escolha: base de 18 px, alvos de 56 px, contraste AA, nada que dependa só de cor ou ícone.

**Key Characteristics:**
- Cabeçalho verde-pinheiro com fita listrada de 8 px: o único ornamento natalino.
- Listas em linhas de 72 px, como contatos: avatar com inicial, nome, contagem, seta.
- Uma família tipográfica (Atkinson Hyperlegible Next), só pesos 400, 700 e 800.
- Superfícies brancas planas com borda fina sobre um branco quente; sombra só no que flutua.
- Vermelho reservado à ação principal e à prioridade alta.

## Colors

Paleta de Natal com papéis rígidos: verde estrutura e navega, vermelho chama para a ação, branco carrega o conteúdo.

### Primary
- **Verde-Pinheiro** (#0e4630): cabeçalho, botão "Ver na loja", títulos de painel, opção marcada, contorno do botão secundário, selo "Minha lista". `pinheiro-2` (#165c40) é o hover e o link de texto; `pinheiro-claro` (#e2f0e8) é a linha "Minha lista", notas e prioridade baixa.

### Secondary
- **Vermelho de Laço** (#c0262d): botão principal ("Adicionar presente", "Salvar"), listras da fita, borda de campo inválido, pulso do presente recém-salvo. `vermelho-escuro` (#9e1d23) é hover e texto de erro; `vermelho-claro` (#fbe5e5) é fundo de erro e prioridade alta.

### Tertiary
- **Âmbar de Prioridade** (#fbf1dc fundo, #7a4a0c texto): só para o nível intermediário de prioridade.
- **Amarelo-Foco** (#f2b705): exclusivo do anel de foco (3 px) e do ícone do aviso informativo.

### Neutral
- **Branco Quente** (#f7f6f2): fundo da página.
- **Branco** (#ffffff): toda superfície de conteúdo.
- **Tinta** (#15201b): texto principal e fundo do aviso. **Tinta Suave** (#4a5852): instruções, subtítulos, rótulos.
- **Borda** (#dcd8cf) para divisórias e cartões; **Borda Forte** (#8c8577) para campos de entrada, chips de opção e a seta das linhas.
- **Fundo de Foto** (#f3f1ec) atrás das imagens em `contain`; **Esqueleto** (#e9e5dc) nos placeholders de carregamento.

### Named Rules
**The Um Enfeite Rule.** A fita listrada vermelho/branco (45°, faixas de 10 px, 8 px de altura) sob o cabeçalho é o único ornamento natalino. Sem flocos, sem emoji decorativo, sem texturas de fundo.

**The Vermelho é Ação Rule.** Vermelho cheio só aparece no botão principal da tela, na fita e em sinais de erro/prioridade alta. Se há dois botões vermelhos cheios no mesmo viewport, um deles está errado.

## Typography

**Fonte única:** Atkinson Hyperlegible Next (auto-hospedada, woff2, eixo de peso 200 a 800), com `system-ui` de reserva. Desenhada para baixa visão; distingue bem letras e números para um público com idosos. Raiz em 112,5% (1rem = 18 px) e números tabulares no corpo.

### Hierarchy
- **Título** (800, 1.625rem ≈ 29 px, entrelinha 1.15, -0.01em, `text-wrap: balance`): nome no cabeçalho, título de painel e de modal.
- **Nome** (700, 1.1875rem ≈ 21 px, 1.2): nome na linha da lista inicial.
- **Presente** (800, 1.1875rem, 1.25): nome do presente no cartão.
- **Corpo** (400, 1rem = 18 px, 1.45): instruções e observações.
- **Rótulo** (700, 1rem): botões, rótulos de campo, chips, valores de `dd`.
- **Pequeno** (400 ou 700, 0.875rem ≈ 15,75 px): contagens, domínio da loja, prioridade, `dt`, "opcional".
- **Senha** (700, 1.75rem, espaçamento 0.55em, centralizada): só o campo de 4 números.

## Layout

Coluna única centrada de no máximo 640 px, margens de 1rem (16 px) e respiro inferior de 3rem; com botão fixo, o respiro inferior sobe para 15rem para nada ficar escondido. A partir de 720 px só aumenta o topo da página (1.5rem) e as ações do cartão viram colunas (`minmax(220px, 1fr)`). O ritmo vertical é de 0.6 a 1rem entre itens; cartões de presente empilham com 1rem de intervalo. Ação principal do dono fica presa ao rodapé (`acao-fixa`, altura 60 px, máx. 608 px, com respeito a `safe-area-inset-bottom`), sobre um degradê do fundo.

## Elevation & Depth

Plano por padrão: hierarquia por borda de 1 px (#dcd8cf) e contraste branco sobre branco quente. Sombra só no que flutua sobre o conteúdo.

**Shadow Vocabulary**
- `0 4px 14px rgba(158, 29, 35, 0.3)`: botão vermelho fixo no rodapé.
- `0 6px 20px rgba(21, 32, 27, 0.3)`: aviso (toast).
- `0 16px 40px rgba(0,0,0,0.3)`: modal, sobre véu `rgba(12, 18, 15, 0.6)`; foto ampliada usa véu 0.92.
- `0 0 0 3px rgba(255,255,255,0.85)`: anel do avatar grande no cabeçalho.
- `0 0 0 3px #f2b705`: anel de foco dos campos.

**The Só Flutua Quem Sai do Lugar Rule.** Cartões, linhas e painéis nunca têm sombra; só o que está fixo ou sobreposto (botão de rodapé, aviso, modal) ganha profundidade.

## Shapes

Cantos amplos e amigáveis: 14 px (`raio`) para botões, cartões, painéis e o bloco da lista; 12 px para campos e aviso; 10 px para blocos internos (grade de detalhes, notas, erros, prévia de foto); 18 px no modal; pílula (999 px) para busca, chips de opção, selo e prioridade; círculo para avatares (48 px, 56 px no cabeçalho). Grupos de linhas são um único bloco com `overflow: hidden` e divisórias internas, como uma lista de contatos. Fotos ficam 4:3 em `object-fit: contain`, nunca cortadas. Ícones: SVG 24 px, traço 2, pontas e junções arredondadas, `currentColor`.

## Components

**Botões**: grandes e inequívocos. Altura mínima 56 px, raio 14 px, peso 700, ícone à esquerda com 0.5rem de folga, `:active` reduz a 0.98.
- *Principal*: vermelho cheio, branco; hover vermelho-escuro.
- *Contorno*: branco com borda 2 px pinheiro, texto pinheiro; hover pinheiro-claro. Usado para "Editar lista" e cancelar em modais.
- *Loja*: pinheiro cheio, alinhado à esquerda, com "Ver na loja" + domínio em pequeno (#cfe6da) abaixo.
- *Barra*: transparente com borda branca 70% dentro do cabeçalho, 48 px.
- *Ícone*: quadrado de 56 px, borda neutra; hover vira vermelho (apagar).
- *Perigo discreto*: texto sublinhado vermelho-escuro sem fundo; *Texto*: link sublinhado pinheiro-2, 48 px.
- Desabilitado: opacidade 0.55, cursor `progress`.

**Linhas de nome**: o coração da tela inicial. 72 px, avatar 48 px colorido com a inicial, nome em 21 px/700, contagem em pequeno, seta em borda-forte. Hover #faf9f6. A linha "Minha lista" fica separada no topo, com borda 2 px pinheiro, fundo pinheiro-claro e selo.

**Cartão de presente**: foto primeiro, na largura toda (toque amplia), depois nome, prioridade, grade de detalhes (`dt` pequeno / `dd` 700, divisórias de 1 px), observações e ações. Sem sombra.

**Prioridade**: pílula com três estrelas preenchidas (vazias a 25%) + texto, nunca só cor: alta em vermelho-claro/vermelho-escuro, média em âmbar, baixa em pinheiro-claro/pinheiro.

**Campos**: borda 2 px borda-forte, raio 12 px, 56 px; foco troca a borda para pinheiro e soma anel amarelo de 3 px; inválido borda vermelha + mensagem 700 vermelho-escuro. Rótulo 700 acima, "opcional" em pequeno. Chips de opção (pílula 48 px) viram pinheiro cheio quando marcados.

**Busca**: pílula branca de 56 px com ícone de lupa; borda pinheiro ao focar.

**Aviso (toast)**: barra escura (tinta) no rodapé, ícone verde-claro (#7fd6a6) de sucesso ou amarelo de info, botão fechar 44 px; sobe acima do botão fixo quando ele existe.

**Modal**: cartão branco de 440 px, raio 18 px, título em 29 px, botões empilhados na largura toda.

**Estados**: esqueleto que repete a forma real (linhas de 72 px ou cartões de 220 px) pulsando entre opacidade 1 e 0.55; erro e "não encontrado" centrados com ícone pinheiro-2 e uma ação.

**Movimento**: transições de cor 160 ms ease-out; toque 80 ms; aviso sobe 12 px em 220 ms `cubic-bezier(0.2, 0.8, 0.2, 1)`; o presente recém-salvo desliza 8 px e pulsa um anel vermelho de 4 px uma única vez (1.6 s, atraso 0.5 s). `prefers-reduced-motion` desliga toda animação e transição.

## Do's and Don'ts

### Do:
- **Do** manter todo alvo de toque com no mínimo 48 px e os botões de ação em 56 px (`--alvo`).
- **Do** usar só ícones SVG de traço único (24 px, traço 2, `currentColor`) e sempre acompanhados de texto.
- **Do** mostrar a foto do presente antes de qualquer texto no cartão, em 4:3 com `contain` sobre #f3f1ec.
- **Do** apresentar pessoas como linhas de 72 px com avatar de inicial, no estilo lista de contatos.
- **Do** usar o anel amarelo de foco (#f2b705, 3 px) em todo elemento focável.
- **Do** dar à prioridade estrelas + texto além da cor.

### Don't:
- **Don't** usar emoji como ícone ou enfeite.
- **Don't** adicionar ornamentos natalinos além da fita listrada do cabeçalho (sem flocos, texturas, fundo creme pontilhado).
- **Don't** colocar sombra em cartões, linhas ou painéis; sombra é só para o que flutua.
- **Don't** usar texto abaixo de 0.875rem (≈ 15,75 px) nem segunda família tipográfica.
- **Don't** pôr mais de um botão vermelho cheio por tela.
- **Don't** fazer a interface parecer loja: nada de preço em destaque, selos de oferta ou grades de produto.
