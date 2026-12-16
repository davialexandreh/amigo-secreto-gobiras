# Amigo Secreto Gobiras — Especificação

## 1. Escopo (decidido)

- Site **só de listas de presentes** (o sorteio foi feito em app externo).
- **24 participantes pré-cadastrados**: cada pessoa escolhe o próprio nome.
- **Todos veem todas as listas**; para editar, é preciso o PIN do próprio perfil.
- **PIN de 4 dígitos criado pela própria pessoa no 1º acesso**; o admin reseta pelo Supabase.
- Campos do presente: **nome** (obrigatório) + links, tamanho, cor, faixa de preço, prioridade, observações e foto (opcionais).
- Stack: **React + Vite** (site estático) → **GitHub Pages**; backend **Supabase** (Postgres + Auth + Storage).
- Visual natalino, mobile-first.

## 2. Telas

1. **Início**: cards com os nomes (ordem alfabética) e o nº de presentes de cada um.
2. **Lista da pessoa**: presentes visíveis a todos e botão "Esta lista é minha / Editar".
3. **PIN**: "Criar PIN" (1º acesso, digitado 2x) ou "Digitar PIN".
4. **Formulário de presente**: criar, editar, excluir e enviar foto.

Depois do PIN, a sessão dura **7 dias** no aparelho (com botão "Sair").

## 3. Arquitetura

O site conversa direto com o Supabase (`supabase-js` + chave pública). A segurança fica no banco (RLS), não no navegador.

**Como o PIN funciona** (sem e-mail e sem senha do Supabase Auth):
1. Só **ver** listas não exige login.
2. Ao clicar em "Editar", o site faz `signInAnonymously()`, o que dá ao aparelho um `auth.uid()`.
3. O site chama a função `criar_pin` ou `entrar` com `participante_id` e PIN.
4. Se o PIN confere, a função grava em `sessao` o vínculo **`auth.uid()` → participante**, válido por 7 dias.
5. As políticas RLS (tabela `presente` e bucket `fotos`) liberam escrita só quando o participante dono do registro é o que está em `sessao`.

## 4. Banco — Tabelas (schema `public`, RLS ligado em todas)

### `participante` — público
| Coluna | Tipo | Regras |
|---|---|---|
| id | bigint identity | PK |
| nome | text | obrigatório, único |
| tem_pin | boolean | default `false` (mantido pelas funções) |
| created_at | timestamptz | default `now()` |

### `participante_pin` — privado (RLS sem políticas: só funções acessam)
| Coluna | Tipo | Regras |
|---|---|---|
| participante_id | bigint | PK, FK → `participante` (on delete cascade) |
| pin_hash | text | `crypt(pin, gen_salt('bf'))` (pgcrypto) |
| tentativas_falhas | int | default `0` |
| bloqueado_ate | timestamptz | nulo |

### `sessao` — privado (RLS sem políticas: só funções acessam)
| Coluna | Tipo | Regras |
|---|---|---|
| user_id | uuid | PK, FK → `auth.users` (on delete cascade) |
| participante_id | bigint | FK → `participante` (on delete cascade) |
| expira_em | timestamptz | `now() + 7 dias` |

### `presente` — leitura pública, escrita só do dono
| Coluna | Tipo | Regras |
|---|---|---|
| id | bigint identity | PK |
| participante_id | bigint | FK → `participante` (on delete cascade), obrigatório |
| nome | text | obrigatório, 1–120 caracteres |
| links | text[] | default `{}` |
| tamanho | text | opcional |
| cor | text | opcional |
| faixa_preco | text | opcional |
| prioridade | text | `alta` \| `media` \| `baixa` \| nulo (check) |
| observacoes | text | opcional, máx. 1000 caracteres |
| foto_path | text | caminho no bucket `fotos`, nulo |
| created_at / updated_at | timestamptz | default `now()`; `updated_at` por trigger |

### Participantes (seed)
Valdemar, Renan, Francielle, Francini, Fernando, Mara, Murilo, Neneca, Beatriz, Gilmara, Seu João, Fernanda, Gilson, Biel, Juninho, Lúcia, Jullya, Mayara, Arleide, Davi, Aline, Flavio, Carolina, Acsa.

## 5. Funções (RPC)

Todas `security definer` com `set search_path = ''`. Exigem `auth.uid()` não nulo (sessão anônima) e têm `execute` liberado só para `authenticated`.

**Formato de retorno**: `{ ok: boolean, erro?: text, participante?: { id, nome } }`. Falhas **retornam** o JSON em vez de `raise exception`; senão, o rollback desfaria o contador de tentativas.

| Função | Comportamento |
|---|---|
| `participante_logado()` → bigint | `participante_id` da `sessao` de `auth.uid()` com `expira_em > now()`, ou nulo. Usada nas políticas RLS. |
| `criar_pin(p_participante_id, p_pin)` | Valida `^\d{4}$` ("O PIN deve ter 4 números"). Insere em `participante_pin`; se já existir → "Este perfil já tem PIN" (a PK impede corrida). Marca `tem_pin = true`. Faz upsert da `sessao` (7 dias). |
| `entrar(p_participante_id, p_pin)` | Sem PIN → "PIN ainda não criado". `bloqueado_ate > now()` → "Muitas tentativas. Tente de novo em 15 minutos". PIN errado → `tentativas_falhas + 1`; na 5ª → bloqueia 15 min e zera o contador; retorna "PIN incorreto". PIN certo → zera o contador e faz upsert da `sessao` (7 dias). |
| `minha_sessao()` | `{ id, nome }` do participante logado, ou nulo. Chamada ao abrir o site. |
| `sair()` | Apaga a `sessao` de `auth.uid()`. |
| `resetar_pin(p_participante_id)` | **Só admin** (sem `execute` para `anon`/`authenticated`; rodar no SQL Editor). Apaga `participante_pin` e as sessões do participante e marca `tem_pin = false`. |

## 6. Segurança (RLS)

- `participante`: `select` para todos; sem escrita via API.
- `participante_pin` e `sessao`: nenhuma política (inacessíveis via API).
- `presente`:
  - `select`: todos.
  - `insert`: `with check (participante_id = participante_logado())`.
  - `update`: `using` e `with check (participante_id = participante_logado())`.
  - `delete`: `using (participante_id = participante_logado())`.
- Rodar o Security Advisor do Supabase depois da migration.
- **Frontend**: só renderizar links que comecem com `http://` ou `https://` (evita `javascript:`).

## 7. Storage

- Bucket **`fotos`**, público (leitura por URL pública); limite de 2 MB; tipos `image/jpeg`, `image/png` e `image/webp`.
- Caminho: `{participante_id}/{uuid}.jpg`.
- Políticas em `storage.objects` (bucket `fotos`): `insert`/`update`/`delete` para `authenticated` quando `(storage.foldername(name))[1] = participante_logado()::text`.
- O frontend redimensiona a foto (máx. ~1200 px, JPEG) antes de enviar e apaga o arquivo antigo ao trocar a foto ou excluir o presente.

## 8. Configuração e operação

**Pelo MCP do Supabase (feito pelo Claude)**: criar o projeto (região São Paulo), migrations (tabelas, funções, RLS, bucket, seed), conferir os advisors e pegar a URL e a chave pública.

**Manual no painel (você)**:
- Authentication → Sign In / Providers → ativar **Allow anonymous sign-ins**.

**Resetar o PIN de alguém**: no SQL Editor, `select resetar_pin(<id>);`.

**Plano gratuito**: o projeto **pausa após 7 dias sem acesso**; para reativar, é um clique no painel.

## 9. Frontend

- React + Vite + React Router com **HashRouter** (evita 404 no GitHub Pages ao recarregar).
- `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` (públicas por natureza; a proteção é o RLS).
- Sessão anônima persistida pelo `supabase-js`; `minha_sessao()` ao carregar; `sair()` + `auth.signOut()` no botão "Sair".
- Deploy via **GitHub Actions** → GitHub Pages (Settings → Pages → Source: *GitHub Actions*).
- URL final: `https://davialexandreh.github.io/amigo-secreto-gobiras/`
- **Dev neste ambiente**: para testar contra o Supabase, o host `<ref>.supabase.co` pode precisar ser liberado na rede do ambiente.

## 10. Próximos passos (nova sessão)

1. Você conecta o Supabase em claude.ai/customize/connectors e abre uma nova sessão.
2. Claude cria o projeto e aplica as migrations (pasta `supabase/migrations/`).
3. Você ativa os logins anônimos (anonymous sign-ins) no painel.
4. Claude desenvolve o frontend e o workflow de deploy.
5. Você ativa o GitHub Pages; testamos juntos e o link vai para o grupo da família.
