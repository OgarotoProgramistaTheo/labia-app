Use a skill [NOME DA SKILL AQUI] em todo o trabalho. Leia a skill inteira antes de começar e siga o método dela pra estrutura, animação, renderização e exportação. Quando algo deste briefing entrar em conflito com a skill, siga este briefing no conteúdo e na marca, e siga a skill na parte técnica.

# MISSÃO

Criar um motion graphic curto, de 20 a 30 segundos, de UI/UX que apresenta a Lábia, um app brasileiro de aprendizado gamificado. O vídeo precisa mostrar, de forma clara e muito bem animada, três coisas:
1. O que é a Lábia e pra quem ela serve.
2. Como é a trilha de aprendizado (o mapa de lições, as seções, as unidades, os chefões).
3. Como o app funciona na prática: escolher a trilha, fazer uma lição, acertar, errar, treinar com a IA, ganhar recompensas e voltar no dia seguinte.

Você não conhece a Lábia. Tudo que você precisa saber está neste briefing. Não invente funções, números, depoimentos, parceiros ou resultados que não estejam aqui.

# PARTE 1. TUDO SOBRE A LÁBIA

## 1.1 O que é

A Lábia é um app e site no estilo Duolingo que ensina a criar com inteligência artificial e a vender o que você criou. A tese da marca é: "Aprenda a criar com IA e a vender o que você criou."

O problema que ela resolve: muita gente jovem aprendeu (ou quer aprender) a fazer site, app, vídeo e automação com IA, mas trava na hora de conseguir cliente e ganhar dinheiro. Curso de programação não ensina a vender. Curso de vendas não ensina a construir. E curso em vídeo de 10 horas ninguém termina. A Lábia junta as duas coisas em lições de 4 a 6 minutos, com hábito diário, vidas, sequência de dias e ranking.

O nome junta "lábia" (o jeito de falar de quem vende bem) com "IA". A grafia de marca é "lábIA": "láb" em minúsculo e "IA" em maiúsculo. No texto corrido, escreva "Lábia".

## 1.2 Público

Jovens brasileiros de 16 a 28 anos. Vivem no TikTok e no Instagram. Querem o primeiro dinheiro na internet ou sair do emprego atual. Já ouviram que "dá pra criar site com IA", mas não sabem por onde começar, ou até sabem criar e não conseguem cliente. O cliente desses alunos é o pequeno negócio do bairro: barbearia, pizzaria, academia, oficina, floricultura, salão. Por isso os exemplos dentro do app usam esses negócios.

## 1.3 Tom de voz

Informal, português do Brasil, gíria leve, um pouco de zoeira, como um amigo que já vende bem e te dá um toque. Frases curtas. Nada de linguagem corporativa ("utilizar", "realizar", "soluções inovadoras").

Regras obrigatórias de texto em tela:
- Português do Brasil, com acentos corretos.
- Não usar travessão (o traço longo). Use vírgula, ponto ou dois-pontos.
- Não usar o separador " · " (ponto no meio).
- Não usar emojis em lugar nenhum. Ícones devem ser desenhados em vetor.
- Não usar ponto e vírgula.
- Não escrever números de usuários, avaliações, depoimentos ou resultados que não existem. O app ainda vai ser lançado.

## 1.4 Mascote: Papo

O Papo é uma arara laranja, o mascote e a cara da marca. Ele é um vendedor carismático, tagarela e zoeiro. Comemora quando você acerta, faz careta quando você erra, cobra quando você some ("o cliente não vai se prospectar sozinho") e fica orgulhoso quando você fecha uma venda. O rosto dele é o ícone do app.

Formas do Papo (versão v4, aprovada):
- Corpo em formato de gota arredondada, laranja #FF6B1A, com um topete de uma pena só no alto da cabeça.
- Uma "máscara" mais clara (#FF9A55) em volta dos olhos, como óculos. O "V" entre os dois círculos forma a sobrancelha.
- Olhos grandes, brancos, com pupila escura #12161C olhando pro lado e um brilho branco.
- Bico amarelo #FFC23D curvo, aberto como se estivesse falando, com o lado de dentro marrom #7A2A10 e a língua vermelha #FF4D5E.
- Barriga clara #FF9A55.
- Asas azuis #2F7BFF em formato de pétala, uma de cada lado.
- Pés amarelos #FFC23D, ovais.
- Uma sombra oval suave embaixo.

Código SVG oficial do Papo. Use exatamente estas formas como base. Separe as partes em grupos (asas, corpo, olhos, pupilas, bico, pés) pra poder animar cada uma:

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -10 300 325">
  <ellipse id="sombra" cx="150" cy="306" rx="104" ry="9" fill="#000" opacity="0.1"/>
  <path id="asa-esquerda" d="M62 162 C32 182 14 222 20 254 C22 264 33 266 41 259 C57 245 67 222 72 200 Z" fill="#2F7BFF"/>
  <path id="asa-direita" d="M238 162 C268 182 286 222 280 254 C278 264 267 266 259 259 C243 245 233 222 228 200 Z" fill="#2F7BFF"/>
  <path id="topete" d="M144 34 C136 8 154 -6 174 2 C160 8 156 20 162 34 Z" fill="#FF6B1A"/>
  <path id="corpo" d="M150 26 C226 26 262 80 262 150 L262 200 C262 262 214 294 150 294 C86 294 38 262 38 200 L38 150 C38 80 74 26 150 26 Z" fill="#FF6B1A"/>
  <ellipse id="barriga" cx="150" cy="246" rx="74" ry="44" fill="#FF9A55"/>
  <circle id="mascara-esquerda" cx="104" cy="130" r="58" fill="#FF9A55"/>
  <circle id="mascara-direita" cx="196" cy="130" r="58" fill="#FF9A55"/>
  <ellipse id="olho-esquerdo" cx="106" cy="132" rx="40" ry="44" fill="#fff"/>
  <ellipse id="olho-direito" cx="194" cy="132" rx="40" ry="44" fill="#fff"/>
  <ellipse id="pupila-esquerda" cx="119" cy="140" rx="18" ry="25" fill="#12161C"/>
  <ellipse id="pupila-direita" cx="207" cy="140" rx="18" ry="25" fill="#12161C"/>
  <circle id="brilho-esquerdo" cx="112" cy="127" r="8" fill="#fff"/>
  <circle id="brilho-direito" cx="200" cy="127" r="8" fill="#fff"/>
  <path id="boca" d="M126 182 C130 232 170 232 174 182 Z" fill="#E0A21A"/>
  <path id="boca-dentro" d="M134 186 C137 220 163 220 166 186 Z" fill="#7A2A10"/>
  <ellipse id="lingua" cx="150" cy="210" rx="11" ry="6" fill="#FF4D5E"/>
  <path id="bico" d="M120 170 C122 150 178 150 180 170 C182 190 168 206 152 214 C156 202 154 194 146 190 L126 182 C121 179 120 175 120 170 Z" fill="#FFC23D"/>
  <ellipse id="pe-esquerdo" cx="120" cy="294" rx="24" ry="11" fill="#FFC23D"/>
  <ellipse id="pe-direito" cx="180" cy="294" rx="24" ry="11" fill="#FFC23D"/>
</svg>
```

Expressões que você deve criar a partir dessas formas, sem mudar o desenho base:
- Neutro: como no SVG.
- Piscadinha: um dos olhos fecha (achatar o olho e a pupila no eixo vertical até virar uma linha curva) e volta. É a assinatura do Papo, aparece na tela de carregamento.
- Feliz / comemorando: olhos em formato de arco pra cima (meia-lua), asas levantadas, pulinho com squash and stretch.
- Triste / errou: pupilas pra baixo, asas caídas, corpo encolhe um pouco.
- Pensando: pupilas pra cima e pro lado, uma asa no "queixo".
- Falando: o bico abre e fecha em ritmo de fala.
- Orgulhoso / fechou negócio: peito estufado, olhos semicerrados, um brilho amarelo rápido em volta.

Animações base do Papo:
- Respiração idle: o corpo escala de 1.00 a 1.02 no eixo vertical, ciclo de 2,4 s, ease in-out.
- Piscar natural a cada 3 a 5 s (os dois olhos, 120 ms fechando, 80 ms fechado, 120 ms abrindo).
- As pupilas seguem o elemento importante da tela (o botão, a resposta certa, a nota).
- Asas com leve atraso em relação ao corpo (overlapping action).

## 1.5 Identidade visual

Paleta principal. Cada cor tem uma "sombra" mais escura que vira a borda de baixo dos botões e cards, criando o efeito 3D característico do app:

| Nome | Cor | Sombra | Uso |
|---|---|---|---|
| Laranja Papo | #FF6B1A | #D9520A | marca, trilha atual, destaque principal |
| Azul arara | #2F7BFF | #1C5CD6 | botões de ação, links, seleção |
| Amarelo ouro | #FFC23D | #E0A21A | XP, comissão (moeda), dias de corre, lição concluída |
| Verde acerto | #3DD68C | #22A96A | resposta certa, botão "Continuar" depois de acertar |
| Vermelho vida | #FF4D5E | #D93445 | erro, vidas (corações) |

Tema escuro (padrão do vídeo):
- Fundo "Noite": #12161C
- Card: #1C222B
- Borda: #2A323D
- Texto principal: #F2F4F7
- Texto secundário: #8A94A3

Tema claro (usar só se precisar de contraste em alguma cena):
- Fundo #FFFFFF, card #F4F6F9, texto #12161C

Tipografia (as duas são gratuitas no Google Fonts):
- Baloo 2 (peso 700 e 800) pra títulos, números grandes e botões.
- Nunito (peso 600, 700 e 800) pra textos, opções de resposta e legendas.

Logo: wordmark "lábIA" arredondado em Baloo 2 peso 800. O acento agudo do "á" vira um raio pequeno. Em fundo laranja, "láb" em branco e "IA" em #12161C. Em fundo escuro, "láb" em #F2F4F7 e "IA" em laranja #FF6B1A.

Linguagem visual da interface:
- Cantos bem arredondados: botões com raio de 16 a 20 px, cards com 24 a 32 px, telas de celular com 48 px.
- Botões "3D": a cor principal em cima e uma borda inferior de 6 a 8 px na cor de sombra. Quando o botão é tocado, ele desce 4 a 6 px e a borda inferior encolhe (efeito de apertar uma tecla física). Esse é o micro-movimento mais importante da marca, use em todo toque.
- Trilha com bolinhas: lições são círculos grandes com o mesmo efeito 3D, ligados num caminho em zigue-zague.
- Ícones em vetor, chapados, arredondados, nas cores da paleta. Nada de ícone fino de linha.
- Visual limpo, simples e caprichado. Sem gradiente roxo, sem brilho neon, sem glassmorphism, sem partículas aleatórias.

## 1.6 Como o app funciona

Hierarquia do conteúdo: Trilha > Seção > Unidade > Lição.
- Cada trilha é um curso separado (igual cada idioma é um curso no Duolingo). O aluno escolhe a trilha e pode fazer várias ao mesmo tempo.
- Cada trilha tem 4 ou 5 seções, do básico ao avançado.
- Cada seção tem 3 unidades.
- Cada unidade tem 4 lições, e a última é sempre um chefão.

Três tipos de lição:
1. Normal (4 min): primeiro 2 ou 3 cartões curtos explicando a ideia, depois uns 6 exercícios.
2. Treino com IA (5 min): o aluno conversa por chat com um personagem simulado por IA (um cliente, um dono de negócio) e no fim recebe uma nota e um feedback curto: o que mandou bem, o que faltou e uma dica.
3. Chefão (6 min): fecha a unidade com 10 questões que misturam tudo.

Tipos de exercício:
- Múltipla escolha: 3 ou 4 opções em cards empilhados.
- Completar: uma frase com uma lacuna "___" e 3 palavras pra escolher.
- Ordenar: 3 passos embaralhados que o aluno arrasta pra ordem certa.
- Conversa com IA: chat com o personagem.

Toda resposta, certa ou errada, mostra o porquê numa faixa de feedback na parte de baixo da tela.

Gamificação (com nomes próprios da marca):
- Vidas: corações vermelhos. Errou, perde uma. No plano grátis são 5, e elas voltam juntas depois de 24 h.
- Dias de corre: é a sequência de dias seguidos estudando (o "streak"). Ícone de chama em amarelo e laranja.
- Comissão: a moeda do app. Ícone de moeda amarela.
- XP: pontos ganhos em cada lição.
- Ranking: tabela semanal com outros alunos.
- Protetor de corre: salva a sequência se a pessoa perder um dia.
- Imagem de ofensiva: o app gera uma imagem pronta pra postar no Stories ou no Status do WhatsApp com o número de dias de corre, o Papo e o link de convite da pessoa.
- Link de convite: quem convida alguém que assina ganha 1 mês do plano Lábia.

Planos:
| Plano | Mensal | Anual | Principais coisas |
|---|---|---|---|
| Grátis | R$ 0 | | Todas as lições, 5 vidas, 2 treinos com IA por dia, ranking, convite |
| Corre | R$ 9,90 | R$ 79,90 | 15 vidas, 5 treinos por dia, revisão dos erros |
| Lábia | R$ 19,90 | R$ 149,90 | 30 vidas, 20 treinos por dia, treino de negociação, Papo tutor, chefões extras |
| Fechador | R$ 39,90 | R$ 299,90 | Vidas infinitas, treinos sem limite diário, IA revisa sua proposta e seu site, certificados |

O plano Lábia pode aparecer com o selo "Recomendado". Não use "o mais escolhido" nem "o mais vendido".

## 1.7 As 7 trilhas do lançamento

São 396 lições, 2.582 exercícios e 38 treinos com IA no total.

| Trilha | Cor sugerida do ícone | Seções |
|---|---|---|
| Vendas | Laranja #FF6B1A | 1 Fundamentos, 2 Conversa, 3 Fechamento, 4 Vendas avançadas |
| Prospecção | Azul #2F7BFF | 1 Fundamentos, 2 Onde encontrar clientes, 3 Primeira mensagem, 4 Follow-up, 5 Máquina de clientes |
| Vibe coding | Verde #3DD68C | 1 Fundamentos, 2 Pedindo do jeito certo, 3 Sites que vendem, 4 Do site ao app, 5 Publicar e entregar |
| Inteligência artificial | Amarelo #E0A21A | 1 Fundamentos, 2 Prompts, 3 IA no dia a dia, 4 IA pra ganhar dinheiro, 5 Uso profissional |
| Vídeo e conteúdo com IA | Vermelho #FF4D5E | 1 Fundamentos, 2 Roteiro com IA, 3 Criando com IA, 4 Edição, 5 Conteúdo que vende |
| Automação e agentes de IA | Azul escuro #1C5CD6 | 1 Fundamentos, 2 Primeiras automações, 3 Atendente de IA no WhatsApp, 4 Agentes que trabalham sozinhos, 5 Vender automação |
| Cibersegurança | Laranja escuro #D9520A | 1 Proteja-se, 2 Segurança pra quem cria com IA, 3 Protegendo o cliente, 4 Segurança como serviço |

Crie um ícone vetorial simples e chapado pra cada trilha (por exemplo: balão de conversa pra Vendas, alvo pra Prospecção, chaves de código pra Vibe coding, faísca pra IA, botão de play pra Vídeo, engrenagem pra Automação, cadeado pra Cibersegurança).

## 1.8 Conteúdo real pra usar nas telas

Use estes textos de verdade, tirados das lições do app. Ajuste só quebra de linha.

Lição de exemplo: trilha Vendas, seção 1 "Fundamentos", unidade "O que é vender", lição "Vender é resolver problemas".

Cartões da lição:
1. "Vender não é convencer alguém a comprar qualquer coisa. É entender um problema e oferecer uma solução que faça sentido."
2. "Imagine uma barbearia que perde clientes porque demora pra responder no WhatsApp. Um site com agendamento pode ajudar a resolver esse problema."
3. Fala do Papo: "Antes de pensar no dinheiro, pensa no problema que você consegue resolver."

Exercício de múltipla escolha:
- Pergunta: "Uma pizzaria perde pedidos porque demora pra responder. Qual solução tá mais ligada ao problema?"
- Opções: "Um sistema que organiza os pedidos" (certa), "Uma nova identidade visual", "Uma página contando a história da pizzaria".
- Feedback de acerto: título "Mandou bem!", texto "Organizar os pedidos ataca o problema direto. As outras podem ajudar, mas não resolvem a demora."

Exercício de completar:
- "Antes de oferecer uma solução, você precisa entender o ___ do cliente."
- Opções: "orçamento", "concorrente", "problema" (certa).

Exercício de ordenar:
- "Organize o começo de uma venda."
- Ordem certa: "Conhecer o cliente", "Entender o problema", "Apresentar uma solução".

Exercício pra mostrar o erro (múltipla escolha):
- Pergunta: "Uma academia tá satisfeita com o sistema atual. O que você faz?"
- Opções: "Oferecer um desconto na hora", "Insistir que sua tecnologia é melhor", "Investigar outras necessidades ou respeitar a decisão" (certa).
- O aluno escolhe "Insistir que sua tecnologia é melhor". Feedback de erro: título "Quase!", texto "Nem todo cliente precisa da sua solução. Respeitar isso também é vender bem."

Treino com IA de exemplo (conversa demonstrativa, criada pro vídeo):
- Personagem: Dona Cida, dona de uma pizzaria. Avatar: círculo com as iniciais "DC" em fundo azul.
- Dona Cida: "Gostei do site, mas achei caro. Meu sobrinho faz de graça."
- Aluno: "Faz sentido. Hoje quantos pedidos a senhora perde por não responder a tempo?"
- Dona Cida: "Ah, no sábado uns dez, fácil."
- Aluno: "Se o site com pedido online recuperar metade disso, ele se paga em poucas semanas. Quer testar um mês?"
- Dona Cida: "Hm. Um mês dá pra testar."
- Tela de resultado: nota "86" dentro de um anel de progresso, com três linhas: "Mandou bem: perguntou antes de defender o preço." "Faltou: confirmar o valor médio de um pedido." "Dica: use os números da própria cliente."

Chefão de exemplo: barra de progresso com "Questão 7 de 10", Papo com expressão determinada e um selo de coroa no ícone da lição.

Ranking de exemplo (nomes fictícios): 1 Ana 1.240 XP, 2 Rafa 1.180 XP, 3 Você 1.090 XP (linha destacada em laranja), 4 Duda 980 XP, 5 Leo 910 XP.

# PARTE 2. O VÍDEO

## 2.1 Formato

- Versão principal: vertical 1080 x 1920, 60 fps (se a skill ou a máquina não aguentar, 30 fps), pra TikTok, Reels e Shorts.
- Duração alvo: 20 a 30 segundos. Esse limite é obrigatório.
- Exportar em MP4 (H.264), além de um arquivo de projeto editável conforme a skill.
- Zona segura pra interface do TikTok e do Reels: nada de texto importante nos 220 px de cima, nos 380 px de baixo e nos 140 px da direita.
- Se a skill permitir, gerar também uma versão horizontal 1920 x 1080 reaproveitando as cenas, com o celular centralizado e textos ao lado.

## 2.2 Direção de arte do vídeo

- A maior parte do vídeo acontece dentro de um celular estilizado (moldura #2A323D, cantos de 48 px, sem marca de fabricante), flutuando sobre o fundo Noite #12161C.
- A câmera é viva, mas calma: aproximações suaves, leve parallax entre o celular e os elementos que saltam pra fora da tela (cards, moedas, corações, o Papo).
- Elementos da interface "escapam" do celular nos momentos importantes: a opção certa cresce e sai da tela, a moeda voa pro contador, a chama dos dias de corre sobe.
- Textos grandes de apoio (headlines) ficam fora do celular, em Baloo 2 peso 800, 72 a 96 px, entrando palavra por palavra.
- Cada cena tem uma cor dominante da paleta: laranja na abertura, azul na escolha da trilha, verde nos acertos, vermelho no erro, amarelo nas recompensas.

## 2.3 Princípios de motion

- Curvas: entradas com ease-out forte (cubic-bezier(0.22, 1, 0.36, 1)), saídas com ease-in (cubic-bezier(0.55, 0, 1, 0.45)). Elementos com personalidade (o Papo, moedas, corações, badges) usam spring com leve overshoot (rigidez média, amortecimento entre 12 e 16).
- Durações (versão curta, ritmo rápido): microinterações de 120 a 200 ms, transições de tela de 300 a 450 ms, entradas de destaque de 450 a 700 ms.
- Stagger: listas e grades entram em cascata com 30 a 50 ms entre itens.
- Toque: mostre um cursor de toque (círculo branco a 30% de opacidade, 56 px) que encolhe ao tocar e solta uma onda. Todo botão tocado faz o efeito 3D de descer e voltar.
- Transição entre telas: o conteúdo da tela atual sai 40 px pra esquerda com fade, o novo entra da direita. Pra ir mais fundo (trilha > lição), use zoom a partir do elemento tocado.
- Números (XP, comissão, dias de corre, nota) sempre sobem contando, nunca aparecem prontos.
- Nada pisca de forma agressiva e nada treme. É um app de estudo, a energia é alegre, não frenética.
- Mantenha o Papo vivo sempre que ele estiver em cena (respiração e piscadas).

## 2.4 Roteiro cena a cena

O vídeo inteiro tem de 20 a 30 segundos, então o ritmo é rápido, mas cada texto precisa ficar na tela tempo suficiente pra ser lido (regra prática: 0,3 s por palavra, mínimo 1 s). Prefira menos texto e mais interface em movimento. Os tempos abaixo somam 27 s e são uma referência: ajuste pra fechar entre 20 e 30 s.

CENA 1. Piscadinha e gancho (0,0 a 3,0 s)
- Fundo laranja #FF6B1A. A cabeça do Papo, dentro de um círculo #12161C, surge com spring a partir de 0, olha pra câmera e dá a piscadinha.
- Logo em seguida o fundo vira Noite e entra a headline palavra por palavra: "Cria site com IA..." e, em laranja, "...mas não acha cliente?"

CENA 2. Logo (3,0 a 5,0 s)
- O wordmark "lábIA" se monta letra por letra em Baloo 2. O acento do "á" cai como um raio e as letras balançam 2 px.
- Subtítulo curto em Nunito: "Aprenda a criar com IA e a vender."

CENA 3. Escolha da trilha (5,0 a 8,0 s)
- O celular entra de baixo, girando de leve até ficar reto.
- Tela "O que você quer aprender?" com as 7 trilhas em cards entrando em cascata rápida (40 ms entre eles).
- O cursor toca em "Vendas". O card faz o efeito 3D, ganha borda laranja e um check.

CENA 4. A trilha (8,0 a 12,0 s)
- Zoom pra tela da trilha de Vendas. Topo do app: chama com "4", moeda com "120", coração com "5".
- Faixa laranja "Seção 1. Fundamentos" e o caminho em zigue-zague: bolinhas concluídas em amarelo com check, a lição atual em laranja pulsando com o balão "COMEÇAR", um treino com IA (ícone de balão de conversa), lições futuras com cadeado e o chefão com coroa no fim.
- A câmera desce rápido pelo caminho e volta pra lição atual. O Papo acena ao lado.
- Texto de apoio fora do celular: "Lições de 4 minutos."

CENA 5. Lição, acerto e erro (12,0 a 18,0 s)
- Toque em "COMEÇAR": a bolinha cresce e vira a tela da lição (zoom).
- Pergunta da pizzaria com as 3 opções em cascata. O cursor toca em "Um sistema que organiza os pedidos" e em "VERIFICAR".
- A opção fica verde, a faixa verde sobe com "Mandou bem!", a barra de progresso avança e um "+10 XP" amarelo sobe. O Papo dá um pulinho no canto.
- Corte rápido pra pergunta da academia: o aluno erra, a opção fica vermelha com uma leve sacudida, um coração cai e quebra, o contador vai de 5 pra 4 e a faixa vermelha mostra "Quase!". O Papo faz cara triste e logo pisca de "bora de novo".
- Texto de apoio: "Errou? Aprende o porquê na hora."

CENA 6. Treino com IA (18,0 a 22,0 s)
- Tela de chat "Treino com IA" com "Dona Cida, pizzaria".
- Só duas mensagens, com indicador de digitação antes de cada uma: Dona Cida "Gostei, mas achei caro." / Aluno "Quantos pedidos a senhora perde no sábado?"
- Transição pra tela de resultado: o anel laranja se preenche enquanto a nota conta de 0 a 86, e o Papo aparece orgulhoso.
- Texto de apoio: "Treina a venda com um cliente de IA."

CENA 7. Recompensas (22,0 a 24,5 s)
- Três cards em cascata contando: "XP 140", "Comissão +25", "Dias de corre 5".
- A chama cresce do 4 pro 5 e as moedas voam pro contador do topo.

CENA 8. Fechamento (24,5 a 27,0 s)
- Fundo laranja. O Papo no centro faz a piscadinha, com o wordmark "lábIA" acima.
- Botão 3D branco com texto laranja: "Começar de graça". O cursor toca, o botão desce e volta.
- Fade pro laranja.

Ficam de fora desta versão curta, de propósito: os exercícios de completar e ordenar, o chefão, o ranking, a imagem de ofensiva e a tela de planos. Não tente encaixar essas partes.

## 2.5 Som (se a skill suportar)

- Trilha instrumental leve, animada, com batida de 100 a 115 BPM. Use só música livre de direitos ou gerada.
- Efeitos curtos e suaves: toque (clique macio), acerto (dois tons subindo), erro (um tom descendo, nada agressivo), moeda (brilho metálico curto), chama (sopro curto), coroa (sino curto).
- Sincronize os cortes principais com a batida. Em 20 a 30 s, cada cena deve durar um número inteiro de compassos.
- Se não houver como gerar áudio, deixe os marcadores de tempo de cada efeito anotados num arquivo de texto ao lado do vídeo.

## 2.6 Estrutura técnica

- Monte cada tela do app como componente reutilizável (TopoDoApp, CardDeTrilha, BolinhaDaTrilha, OpcaoDeResposta, FaixaDeFeedback, BalaoDeChat, CardDePlano, Papo) pra manter consistência entre as cenas.
- Defina as cores e as fontes como tokens num lugar só e use só esses tokens.
- O Papo deve ser um componente com as expressões como estados (neutro, piscadinha, feliz, triste, pensando, falando, orgulhoso), animados a partir das partes do SVG.
- Carregue Baloo 2 e Nunito antes de renderizar o primeiro quadro, pra não sair com fonte de reserva.
- Organize as cenas com início e fim configuráveis, pra eu poder mudar os tempos depois sem refazer a animação.

## 2.7 O que não fazer

- Não copiar telas, cores, a coruja, o nome ou qualquer elemento visual do Duolingo. A referência é só o formato gamificado. A identidade é toda da Lábia.
- Não inventar números de alunos, notas de loja, depoimentos, logos de empresas ou frases como "mais de mil alunos".
- Não usar emojis, travessão, ponto e vírgula nem " · " em nenhum texto.
- Não usar gradiente roxo, neon, glassmorphism, brilho exagerado ou fundos com bolhas desfocadas.
- Não deixar texto pequeno demais: nada abaixo de 28 px na versão 1080 x 1920, exceto rótulos secundários dentro do celular (mínimo 22 px).
- Não colocar texto importante nas zonas cobertas pela interface do TikTok e do Reels.
- Não mudar o desenho do Papo. Só animar as partes que já existem.

## 2.8 Checagem antes de entregar

Antes de dar o trabalho por terminado, renderize e confira quadro a quadro:
1. Todos os textos estão em português correto, com acentos, sem travessão, sem emoji, sem ponto e vírgula.
2. As cores batem com a paleta (sem tons inventados fora dela, exceto transparências).
3. As fontes carregaram (Baloo 2 nos títulos, Nunito nos textos).
4. Cada texto fica na tela tempo suficiente pra ser lido.
5. Nada importante cai na zona segura do TikTok e do Reels.
6. O Papo está sempre com as formas do SVG oficial e nunca fica parado e sem vida em cena.
7. Os números contam até o valor final e o valor final está certo.
8. O efeito 3D de toque aparece em todos os botões tocados.
9. A duração final ficou entre 20 e 30 segundos.
10. O MP4 abre e toca sem travar.

No fim, me diga o que foi entregue (arquivos e onde estão), a duração final, o que você teve que adaptar e por quê, e o que ficou de fora se algo não coube.
