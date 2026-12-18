# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Os 25 participantes do Amigo Secreto da família Gobiras, de crianças/jovens a idosos, vários com pouca familiaridade com o mundo digital. Acessam pelo link enviado no grupo da família, quase sempre pelo celular. Dois trabalhos: (1) ver o que o seu amigo secreto quer ganhar; (2) montar a própria lista de desejos.

## Product Purpose

Site só de listas de presentes (o sorteio foi feito em outro app). Cada pessoa mantém a sua lista; todos veem todas. Sucesso: todo mundo consegue montar a própria lista sozinho, sem pedir ajuda, e quem vai comprar encontra o presente certo (foto, link da loja, tamanho, cor).

## Positioning

Feito para uma família específica: nomes já cadastrados, sem cadastro nem e-mail, senha de 4 números criada pela própria pessoa. Nada de contas, sorteio ou anúncios.

## Operating Context

- Link compartilhado no WhatsApp da família; uso no celular, inclusive por idosos.
- Troca de presentes na véspera de Natal, **24 de dezembro** (Natal 2026).
- Valor combinado do presente: **até R$ 50**.
- O organizador reseta senhas esquecidas pelo painel do Supabase.

## Capabilities and Constraints

- 25 participantes pré-cadastrados (Valdemar, Renan, Francielle, Francini, Fernando, Mara, Murilo, Neneca, Beatriz, Gilmara, Seu João, Fernanda, Gilson, Biel, Juninho, Lúcia, Jullya, Mayara, Arleide, Davi, Aline, Flavio, Carolina, Acsa, Cristina).
- Presente: nome (obrigatório), links, tamanho, cor, faixa de preço, prioridade (alta/média/baixa), observações, foto.
- Editar exige a senha de 4 números do perfil; 5 erros bloqueiam por 15 minutos; sessão de 7 dias no aparelho.
- Stack existente: React + Vite (HashRouter), Supabase (Postgres, RLS, Storage), GitHub Pages.
- Só para este Natal (pode citar "Natal 2026").
- Na interface, "PIN" é chamado de "senha de 4 números".

## Brand Commitments

- Nome: "Amigo Secreto dos Gobiras".
- Voz: **brincalhona**, de família, com frases curtas; humor nunca atrapalha a instrução.
- Visual: preferência registrada pelo **Natal tradicional** (verde e vermelho, superfícies brancas), executado sem enfeites genéricos. Barra de acabamento: **WhatsApp** (lista familiar, alvos grandes, ícones consistentes, zero decoração).

## Evidence on Hand

Sem fotos, logotipo ou outros materiais da família. Não inventar depoimentos, números ou fatos sobre os participantes.

## Product Principles

1. Ninguém fica perdido: cada tela tem uma ação principal óbvia.
2. Menos texto, mais clareza: instrução curta no ponto em que é necessária.
3. Nada de cadastro: escolher o próprio nome e uma senha basta.
4. Errar é seguro: confirmação antes de apagar, mensagens que dizem como resolver.

## Accessibility & Inclusion

Público com idosos e baixa familiaridade digital: letras grandes (base ≥ 18 px), alvos de toque grandes (≥ 48 px), alto contraste (WCAG AA), linguagem simples, nada que dependa só de ícone ou cor.
