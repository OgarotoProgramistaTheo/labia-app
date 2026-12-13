# Ideia base: o "Duolingo de vendas"

Sócios: Theo e Felipe
Criado em: 06/12/2026
Status: ideia, nada decidido ainda

---

## 1. O que é (em uma frase)

Um app/site gamificado, com lições curtas, vidas, sequência de dias (streak) e ranking, que ensina na prática:
**vendas, prospecção, marketing e criação de sites.**
É grátis até um certo ponto. Depois a pessoa paga o Premium.

## 2. O que o Theo falou nos áudios (resumo)

| # | Ideia |
|---|---|
| 1 | Divulgar MUITO no TikTok e no Instagram, com vídeos do tipo "olha essa plataforma que eu achei, dá pra aprender tudo de graça, é tipo um Duolingo". |
| 2 | Premium no modelo Duolingo: na versão grátis a pessoa tem 5 vidas, errou 5 vezes e só volta daqui a 24h. No Premium as vidas são infinitas e ela estuda o quanto quiser. |
| 3 | Vídeos em estilo motion com o gancho: *"Você cria sites mas não vende? Criar o site é só uma parte. Quer aprender a prospectar e ter lábia? Usa o app, é de graça."* |
| 4 | O objetivo é conseguir **clientes** de graça, e não só seguidores. Pra isso a interface precisa ser muito boa e o conteúdo precisa prender. Aí vende um Premium de uns R$50. |
| 5 | Vamos ter que investir um pouco. Começar pelo site e depois lançar na Play Store e na App Store. |
| 6 | Ordem: identidade visual, depois ideia e estrutura, depois os cursos prontos, depois divulgar ANTES de lançar, e só então lançar. Chamar amigos (Davi, Eduardo, Victor) pra ajudar a divulgar, talvez pagando. |

## 3. O que está forte

- **Dor real e mercado gigante no Brasil.** Muita gente quer renda extra (freelancer, social media, quem faz sites) e trava na hora de vender. Curso em vídeo de 10h ninguém termina. Lição de 3 minutos com streak a pessoa termina.
- **O gancho "você cria sites mas não vende"** é muito bom. Ele fala com um público específico e mostra uma dor clara.
- **Freemium com vidas** é um modelo já validado. A pessoa experimenta, cria o hábito e só depois paga.
- **Site primeiro, app depois** é a ordem certa: é mais barato, mais rápido e não paga taxa das lojas no começo.

## 4. Pontos de atenção (resolver antes de começar)

### 4.1 "Vídeo como se não fosse nosso": cuidado
Fingir ser um usuário que "achou" a plataforma, ou pagar amigos pra postar sem avisar que é publi, é propaganda disfarçada. No Brasil o CONAR e o Código de Defesa do Consumidor exigem que a publicidade seja identificável. O TikTok e o Instagram também exigem o selo de parceria paga. E tem um risco extra pra gente: **somos um app que ensina vendas**. Se alguém descobrir que a gente enganou o público pra vender, a credibilidade acaba.

Dá pra fazer o mesmo formato viral sem esse risco:
- **Perfil da marca no estilo "dica"** (faceless, motion, narração): conteúdo útil de verdade, com o app aparecendo como ferramenta. Fica claro que é a marca, e mesmo assim viraliza.
- **"Construindo em público" (founder-led):** "Somos 2 moleques criando um Duolingo de vendas, dia 1/100". Esse formato funciona muito bem e gera torcida.
- **Amigos e criadores pagos postando com #publi.** O formato "olha esse app" continua funcionando com o selo.
- **Afiliados:** quem indica ganha comissão ou meses de Premium grátis.

### 4.2 Premium de R$50: pagamento único ou assinatura?
Pagamento único de R$50 rende uma vez só. Sugestão inicial (a testar):
- **Mensal:** R$ 19,90 a 29,90
- **Anual:** R$ 149 a 199 (a pessoa vê como "R$12/mês")
- Pix + cartão. Dá pra usar a Cakto, que já está conectada aqui, ou Stripe/Mercado Pago.

### 4.3 O que vai fazer a gente ser diferente de verdade: simulação com IA
Lição de múltipla escolha sobre vendas qualquer um copia. O diferencial seria o **"Treino de Lábia"**: a pessoa conversa por chat (e depois por voz) com um **cliente simulado por IA** que levanta objeções ("tá caro", "vou pensar", "já tenho alguém"). No fim, a IA dá uma nota e diz o que melhorar.
- Isso é impossível de aprender só vendo vídeo, e é exatamente a "lábia" que o Theo citou.
- Cada simulação tem custo de API, então ela vira uma ótima **trava natural do Premium**: no grátis são 2 simulações por dia, no Premium é ilimitado.

### 4.4 Escopo: começar pequeno
"Vendas + marketing + prospecção + sites" são 4 cursos inteiros. Lançar com tudo pode levar meses.
**MVP sugerido:** 1 trilha só, com cerca de 20 a 30 lições: **"Prospecção e vendas pra quem cria sites / presta serviço digital"**. Ela combina com o gancho do vídeo. As outras trilhas entram depois, como novidade (e cada uma rende conteúdo pra divulgar).

### 4.5 Divulgar antes de lançar: sim, mas com lista de espera
Concordo com divulgar antes. Só que, em vez de "não sabe, não sabe" sem destino, cada vídeo leva para uma **lista de espera** (página simples com e-mail/WhatsApp). Assim a gente mede o interesse real antes de construir tudo e já tem gente pra avisar no dia do lançamento.

## 5. Plano proposto (ordem)

1. **Definições** (1 a 2 dias): público, nome, tom de voz, preço inicial.
2. **Identidade visual**: logo, cores, mascote (o Duolingo tem a coruja, a gente precisa do nosso personagem) e tipografia.
3. **Página de lista de espera** no ar + perfis no TikTok e no Instagram criados.
4. **Conteúdo da trilha 1**: roteiro das lições (eu ajudo a escrever tudo).
5. **Produto MVP (site/PWA)**: lições, vidas, streak, XP, login, pagamento e o Treino de Lábia com IA.
   - Stack sugerida: Next.js + Supabase (login e banco) + pagamento via Pix/cartão + API do Claude para as simulações.
   - PWA = o site já pode ser "instalado" no celular. Depois a gente empacota pra Play Store e App Store sem reescrever.
6. **Divulgação contínua** já desde o passo 3 (construindo em público + vídeos de dica em motion).
7. **Lançamento** para a lista de espera, depois abrir para todos.
8. **Lojas de app**, quando já tiver gente pagando. Atenção: nas lojas, a assinatura feita dentro do app paga 15% de taxa (programa para pequenas empresas).

## 6. Público e cursos (proposta, 06/12)

Temas que Theo e Felipe querem: vendas, prospecção, vibe coding / IA, segurança.

### Público principal: o "freelancer digital da era da IA"
- **De 16 a 28 anos**, vive no TikTok e no Instagram e quer ganhar o primeiro dinheiro na internet (ou sair do emprego atual).
- Já ouviu que "dá pra criar site e app com IA", mas não sabe por onde começar. Ou até sabe criar, mas **não consegue cliente**.
- **Por que esse público:**
  - Vocês SÃO esse público. Isso deixa o conteúdo e o "construindo em público" autênticos.
  - Vibe coding está em alta.
  - A dor é clara: "aprendi a fazer, e agora, como ganho dinheiro?".
- **Cuidado:** esse público tem pouco dinheiro, então o preço precisa ser acessível (R$19,90/mês). Isso também puxa a ideia de afiliados e de "indique e ganhe".

### A tese que une todos os cursos
**"Aprenda a criar com IA e a vender o que você criou."**
Ninguém junta as duas coisas: cursos de programação não ensinam a vender, e cursos de vendas não ensinam a construir. Esse é o nosso posicionamento.

### Jornada de trilhas
| Ordem | Trilha | Conteúdo |
|---|---|---|
| 1 (MVP) | **Do zero ao 1º cliente** | Criar um site com IA (vibe coding básico), montar portfólio, prospectar no WhatsApp/Instagram, fechar a venda, cobrar. |
| 2 | **Lábia e vendas** | Objeções, negociação, follow-up, precificação, contrato. É aqui que entra o Treino de Lábia com IA. |
| 3 | **Vibe coding de verdade** | Apps, automações, agentes de IA, coisas que vendem por mais. |
| 4 | **Marketing e conteúdo** | Criar a própria audiência, vídeos, anúncios. |
| 5 | **Segurança pra quem cria com IA** | Não vazar chave de API, não expor dados do cliente, LGPD básica. Esse ângulo tem a ver com o resto: app feito com IA costuma sair inseguro. |

A trilha 1 sozinha já entrega o resultado que o marketing promete ("seu primeiro cliente"). As outras entram depois, como novidades.

### Públicos que ficam pra depois
- **Vendedor CLT / de loja:** o conteúdo é diferente e esse público é mais difícil de alcançar no TikTok. Pode virar uma trilha futura.
- **Dono de pequeno negócio:** paga mais, mas quer o serviço pronto, não aprender a fazer. Ele é o **cliente** dos nossos alunos, e não o aluno.

## 6.1 Estrutura de cursos: DECIDIDO (06/12)

Formato igual ao Duolingo: **cada tema é um curso com a sua própria trilha**, assim como espanhol e inglês são cursos separados no Duolingo. O aluno escolhe o tema e segue a trilha daquele tema. Dá para fazer vários ao mesmo tempo.

Hierarquia: **Tema → Seções → Unidades → Lições (3 a 5 min)**

Catálogo de temas (proposta):
- 💰 Vendas
- 🎯 Prospecção
- 🤝 Negociação
- ✍️ Copywriting
- 📣 Marketing digital
- 📱 Social media e conteúdo
- 📊 Tráfego pago
- 🤖 Inteligência artificial (ferramentas e prompts)
- 💻 Vibe coding (criar sites e apps com IA)
- ⚙️ Automação com IA
- 🔐 Cybersegurança
- 🎨 Design com IA
- 🎬 Edição de vídeo
- 🗣️ Oratória e comunicação
- 📋 Finanças e MEI

Lançamento: ~~3 ou 4 temas~~. Atualizado em 08/12: todas as trilhas que estiverem prontas entram publicadas no lançamento (Vendas, Prospecção, Vibe coding, IA, Vídeo e conteúdo com IA, Automação e Cibersegurança). Conteúdo em `conteudo/<trilha>-secao-N.json`, fechado em 08/12: 7 trilhas, 396 lições, 2.582 exercícios. Vendas e Cibersegurança têm 4 seções (renumeradas em sequência na importação), as outras têm 5. Importação: `python supabase/seed/gerar.py` gera um SQL por trilha em `supabase/seed/`.

### Pesquisa de tendências (06/12)
Temas principais (núcleo): Vendas, Prospecção, Vibe coding, IA.

Temas em alta, com tendência de subir e que combinam com o núcleo (ordem de prioridade):
1. **Automação e agentes de IA** (n8n, WhatsApp): Upwork registrou integração de IA +178% e chatbots +71%; "IA agêntica" está entre as habilidades que mais crescem (Coursera/Udemy).
2. **Vídeo e conteúdo com IA:** vídeo com IA foi a habilidade que mais cresceu na Upwork (+329%); criação de conteúdo é a skill de IA generativa que mais cresce (Coursera); a creator economy no Brasil tem projeção de crescer cerca de 30% ao ano.
3. **TikTok Shop / vendas em redes sociais:** em 1 ano no Brasil, o GMV cresceu 102x, os afiliados ativos 46x e a receita das lives 161x. Pico em Black Friday e Natal.
4. **Cybersegurança:** 2ª habilidade que mais cresce (WEF) e top 5 do LinkedIn Brasil.
5. **Comunicação e storytelling:** top 5 do LinkedIn Brasil 2026 (combina com "lábia").
6. **Trabalho remoto em dólar** (inglês pra vender pra gringo): buscas por trabalho remoto subiram 1.570% em 5 anos (Google).

Sazonalidade: picos em janeiro (resoluções de ano novo; buscas por curso de IA +95% em jan/26) e em novembro/dezembro (Black Friday e Natal, para vendas e social commerce).

## 7. Marca e preço (proposta, 06/12)

- **Nome:** Lábia, escrito "lábIA". O nome junta vendas (lábia) com IA.
  - Falta checar domínio e INPI.
  - Reservas: Fechô, Corre, Vendaí.
- **Cores do app** (atualizado: estilo SaaS gamificado, ref. Duolingo/SideMe). Cada cor tem uma "sombra", usada na borda de baixo para o efeito 3D dos botões:
  - Laranja Papo `#FF6B1A` / sombra `#D9520A` (marca, trilha atual)
  - Azul arara `#2F7BFF` / sombra `#1C5CD6` (botões de ação, links)
  - Amarelo ouro `#FFC23D` / sombra `#E0A21A` (XP, moedas, streak, lição concluída)
  - Verde acerto `#3DD68C` / sombra `#22A96A` (resposta certa)
  - Vermelho vida `#FF4D5E` / sombra `#D93445` (erro, vidas)
  - Modo escuro:
    - Noite `#12161C` (fundo)
    - Card `#1C222B`
    - Borda `#2A323D`
    - Texto `#F2F4F7`
    - Texto 2 `#8A94A3`
  - Modo claro:
    - Fundo `#FFFFFF`
    - Card `#F4F6F9`
    - Texto `#12161C`
  - A paleta vermelho/preto (ref. Code Makers) fica para o site institucional e os vídeos, se quisermos.
- **Logo:** wordmark "lábIA" arredondado; o acento do "á" vira um raio. Ícone de app: o rosto do Papo.
- **Mascote: Papo, a arara. ✅ APROVADO: versão v4** (arquivo: `marca/papo-v4.svg`).
  - Formas da v4:
    - Corpo em gota laranja, com um topete de uma pena só
    - Máscara clara em forma de óculos (o "V" no meio faz a sobrancelha)
    - Olhos grandes olhando de lado
    - Bico amarelo curvo, aberto "falando", com a língua vermelha
    - Barriga clara
    - Asas azuis em pétala e pés amarelos
  - Próximo passo: refinar com um ilustrador ou IA de imagem e criar as expressões (feliz, comemorando, triste, bravo, pensando, fechando negócio).
  - Laranja, com asas amarelas e pontas azuis: as 3 cores da marca saem dele.
  - Formas redondas e simples, olhos grandes.
  - Personalidade: vendedor carismático, tagarela e zoeiro, que cobra quando você some ("o cliente não vai se prospectar sozinho").
- **Identidade:**
  - Fonte: Nunito (texto) + Baloo 2 (títulos), as duas gratuitas.
  - Visual: botões "3D", cantos bem arredondados, trilha com bolinhas.
  - Gamificação com nomes próprios:
    - Streak = "dias de corre" 🔥
    - Moeda = "comissão" 🪙
    - Vidas = ❤️
  - Tom de voz: informal, gíria BR, zoeira, como um amigo que já vende bem.
- **Preço (versão de 07/12; vidas ajustadas pelo Theo, falta o Felipe confirmar):**

  | Plano | Mensal | Anual | Vidas | Treinos com IA | Extras |
  |---|---|---|---|---|---|
  | Grátis | R$ 0 | | 5 (voltam em 24h) | 2 por dia | Todas as lições, dias de corre, ranking, link de convite |
  | Corre | R$ 9,90 | R$ 79,90 | 15 | 5 por dia | 1 protetor de corre por mês, revisão dos erros |
  | Lábia (o do meio) | R$ 19,90 | R$ 149,90 | 30 | 20 por dia | Treino de negociação, chefões extras, Papo tutor, 3 protetores por mês, acessórios do Papo |
  | Fechador | R$ 39,90 | R$ 299,90 | Infinitas | Sem limite diário (uso justo, ex.: até 60 por dia) | Treino por voz (pode entrar depois, é o mais caro), IA analisa conversa real e corrige site/proposta/roteiro, certificados |

  - Volta das vidas (Theo, 07/12), sempre até o máximo do plano:
    - Grátis: as 5 voltam juntas depois de 24h
    - Corre: 1 vida a cada 5 horas
    - Lábia: 1 vida a cada 2 horas
    - Fechador: vidas infinitas
  - Cada plano inclui tudo do anterior. Anual com uns 35% de desconto.
  - O prêmio do convite (7.1) é 1 mês do plano Lábia.
  - Lançamento: Lábia Anual por R$ 99 no 1º ano para a lista de espera.
  - Vender a assinatura pelo site: nas lojas de app, Apple e Google ficam com 15%.
  - **Pagamentos: Stripe (DECIDIDO 07/12, Theo).** Cartão e Pix Automático na assinatura; tela pronta do Stripe para cancelar e trocar de plano; o plano só é liberado quando o Stripe avisa o servidor (webhook) que o pagamento foi confirmado. Motivo: a Cakto cobra R$ 2,49 fixos por venda (até 34% num plano de R$ 9,90); no Stripe a taxa fica entre 2% (Pix) e 9% (cartão). Falta confirmar com o Stripe: preço do Pix Automático e exigência de CNPJ.

## 7.1 Crescimento: convite e ofensiva compartilhável (DECIDIDO 07/12, Theo)

**Link de convite**
- Cada pessoa tem o seu link de convite (ex.: `labia.com.br/c/joao23`).
- Quando alguém **assina um plano** entrando pelo link, quem convidou ganha **1 mês grátis do plano médio (Lábia)**.
- Regras pra não virar golpe:
  - O prêmio só sai depois que o pagamento é confirmado pelo provedor e passa o prazo de arrependimento de 7 dias (CDC). Se o convidado pedir reembolso nesse prazo, não tem prêmio.
  - Não vale convidar a si mesmo (mesmo e-mail, CPF, cartão ou aparelho).
  - Tudo calculado no servidor; o app só mostra.
  - Limite de meses acumulados por ano (sugestão: 12).

**Imagem de ofensiva pra postar**
- O app gera uma imagem pronta dos "dias de corre" pra postar em Stories, Status do WhatsApp e feed.
- Inspiração: as telas de ofensiva do Duolingo (número grande, fogo, mascote, frase de efeito). Com a cara da Lábia: Papo, laranja, Fredoka, tom zoeiro.
- Formatos: 9:16 (Stories e Status) e 1:1 (feed).
- A imagem leva o link de convite da pessoa, então cada post também traz gente nova.
- Momentos de compartilhar: marcos (7, 30, 50, 100, 200, 365 dias) e "a ofensiva vai voltar" quando a pessoa perde a sequência.

## 8. Decisões em aberto

- [x] Público principal: freelancer digital da era da IA, de 16 a 28 anos (proposta, falta confirmar)
- [ ] Nome e domínio (.com.br)
- [ ] Mascote / personagem
- [ ] Preço e formato dos planos: proposta de 4 planos na seção 7 (Grátis, Corre, Lábia, Fechador). Falta o Felipe confirmar nomes e preços.
- [ ] Quem faz o quê: Theo × Felipe
- [ ] Quanto dá pra investir no começo (domínio, ferramentas, publi com amigos)
