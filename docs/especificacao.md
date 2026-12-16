# Amigo Secreto Gobiras — Especificação

## 1. Escopo (decidido)

- Site **só de listas de presentes** (o sorteio foi feito em app externo).
- **24 participantes pré-cadastrados**: cada pessoa escolhe o próprio nome.
- **Todos veem todas as listas**; para editar, é preciso o PIN do próprio perfil.
- **PIN de 4 dígitos criado pela própria pessoa no 1º acesso**; o admin reseta pelo painel do Xano.
- Campos do presente: **nome** (obrigatório) + links, tamanho, cor, faixa de preço, prioridade, observações e foto (opcionais).
- Stack: **React + Vite** (site estático) → **GitHub Pages**; backend **Xano**.
- Visual natalino, mobile-first.

## 2. Telas

1. **Início**: cards com os nomes (ordem alfabética) e o nº de presentes de cada um.
2. **Lista da pessoa**: presentes visíveis a todos e botão "Esta lista é minha / Editar".
3. **PIN**: "Criar PIN" (1º acesso, digitado 2x) ou "Digitar PIN".
4. **Formulário de presente**: criar, editar, excluir e enviar foto.

Depois do PIN, a sessão dura **7 dias** no aparelho (com botão "Sair").

## 3. Xano — Tabelas

### `participante` (Authentication habilitada nesta tabela)

| Campo | Tipo | Regras |
|---|---|---|
| id | int | auto |
| created_at | timestamp | auto |
| nome | text | obrigatório, único |
| pin | password | opcional (vazio até a pessoa criar) |
| tem_pin | bool | default `false` |
| tentativas_falhas | int | default `0` |
| bloqueado_ate | timestamp | opcional |

- Importar os nomes de [`xano/participantes.csv`](../xano/participantes.csv) (coluna `nome`, UTF-8).
- **Validação de senha**: ajustar o campo `pin` e os inputs `pin` dos endpoints para aceitar 4 dígitos (mínimo 4 caracteres, sem exigir letra, maiúscula ou símbolo).

### `presente`

| Campo | Tipo | Regras |
|---|---|---|
| id | int | auto |
| created_at | timestamp | auto |
| participante_id | table reference → `participante` | obrigatório |
| nome | text | obrigatório |
| links | text (**list**) | opcional |
| tamanho | text | opcional |
| cor | text | opcional |
| faixa_preco | text | opcional |
| prioridade | enum: `alta`, `media`, `baixa` | opcional |
| observacoes | text | opcional |
| foto | image | opcional |

## 4. Xano — Endpoints (API group `amigo-secreto`)

**Convenções**
- **Nunca** retornar `pin`, `tentativas_falhas` e `bloqueado_ate` (customizar o output).
- 🔒 = *Requires Authentication* com a tabela `participante`; o dono é `auth.id`.
- Erros via **Precondition**, com o status HTTP indicado.

### Públicos

**`GET /participantes`**
- Query All Records `participante`, ordenado por `nome` asc.
- Output: `[{ id, nome, tem_pin }]`

**`GET /presentes`**
- Input: `participante_id` (int, opcional).
- Query All Records `presente`; filtra por `participante_id` se informado; ordenado por `created_at` asc.
- Output: lista de presentes com todos os campos (`foto` com `url`).

### Autenticação

**`POST /auth/criar-pin`**
- Inputs: `participante_id` (int), `pin` (text).
1. Precondition: `pin` casa com `^\d{4}$` → **400** "O PIN deve ter 4 números".
2. Get Record `participante` → não existe: **404**.
3. Precondition: `tem_pin == false` → **409** "Este perfil já tem PIN".
4. Edit Record: `pin = input.pin`, `tem_pin = true`.
5. Create Authentication Token (`participante`, id, expiração `604800` s = 7 dias).
- Output: `{ authToken, participante: { id, nome } }`

**`POST /auth/entrar`**
- Inputs: `participante_id` (int), `pin` (text).
1. Get Record `participante` → não existe: **404**.
2. Precondition: `tem_pin == true` → **409** "PIN ainda não criado".
3. Precondition: `bloqueado_ate` vazio ou `< agora` → **429** "Muitas tentativas. Tente de novo em 15 minutos".
4. Validate Password (`input.pin`, `registro.pin`).
5. **Inválido**: `tentativas_falhas + 1`; ao chegar a 5 → `bloqueado_ate = agora + 15 min` e `tentativas_falhas = 0`. Retornar **401** "PIN incorreto".
6. **Válido**: `tentativas_falhas = 0`; Create Authentication Token (expiração `604800`).
- Output: igual ao de `criar-pin`.

### Presentes 🔒

**`POST /presentes`**
- Inputs: `nome` (obrigatório), `links` (text list), `tamanho`, `cor`, `faixa_preco`, `prioridade` (enum), `observacoes`.
- Add Record com `participante_id = auth.id`.
- Output: presente criado.

**`PATCH /presentes/{presente_id}`**
- Inputs: os mesmos do POST (o frontend sempre envia **todos**).
1. Get Record → **404**.
2. Precondition: `participante_id == auth.id` → **403**.
3. Edit Record (não altera `foto` nem `participante_id`).
- Output: presente atualizado.

**`DELETE /presentes/{presente_id}`**
1. Get Record → **404**; Precondition dono → **403**.
2. Delete Record.
- Output: `{ "ok": true }`

**`POST /presentes/{presente_id}/foto`**
- Input: `arquivo` (file resource).
1. Get Record → **404**; Precondition dono → **403**.
2. Create Image Metadata (`arquivo`) → Edit Record `foto = metadados`.
- Output: presente atualizado.

**`DELETE /presentes/{presente_id}/foto`**
1. Get Record → **404**; Precondition dono → **403**.
2. Edit Record `foto = null`.
- Output: presente atualizado.

## 5. Xano — Configurações e operação

- **CORS** do API group: permitir `https://davialexandreh.github.io` (ou `*`).
- **Para o frontend**: Base URL do API group (ex.: `https://xxxx.xano.io/api:abcd`).
- **Resetar o PIN de alguém**: na tabela `participante`, limpar `pin`, definir `tem_pin = false` e `tentativas_falhas = 0` e limpar `bloqueado_ate`.

## 6. Frontend

- React + Vite + React Router com **HashRouter** (evita 404 no GitHub Pages ao recarregar).
- Token no `localStorage`, enviado como `Authorization: Bearer <token>`; um 401 limpa a sessão e pede o PIN de novo.
- Fotos redimensionadas no navegador (máx. ~1200 px, JPEG) antes do upload.
- Deploy via **GitHub Actions** → GitHub Pages (Settings → Pages → Source: *GitHub Actions*).
- URL final: `https://davialexandreh.github.io/amigo-secreto-gobiras/`
