import { empresa } from '@/config/empresa';
import { site } from '@/config/site';

/**
 * Termos de Uso, Política de Privacidade e Política de Cookies.
 * Escritos para o que a Lábia faz HOJE (00-ideia-base.md, seção 7). Mudou o produto
 * (novo fornecedor, cookie de medição, novo plano)? Atualize aqui e a data em `atualizadoEm`.
 * Base: CDC (Lei 8.078/90), Decreto 7.962/2013, Marco Civil (Lei 12.965/14), LGPD (Lei 13.709/18).
 * Revisão por advogado recomendada antes de cobrar o primeiro cliente.
 */

export type Bloco = string | { lista: string[] };

export interface Secao {
  titulo: string;
  blocos: Bloco[];
}

export interface Documento {
  titulo: string;
  tituloDaAba: string;
  atualizadoEm: string;
  resumo: string[];
  secoes: Secao[];
}

const ATUALIZADO_EM = '7 de dezembro de 2026';
const quemSomos = `${site.nome} é um serviço de ${empresa.responsavel}, ${empresa.documento}, com endereço em ${empresa.endereco}.`;

export const termos: Documento = {
  titulo: 'Termos de Uso',
  tituloDaAba: 'Termos de Uso',
  atualizadoEm: ATUALIZADO_EM,
  resumo: [
    'Você precisa ter 16 anos ou mais. Menor de 18 só assina com autorização do responsável.',
    'A Lábia ensina, mas não promete venda, cliente nem renda. O resultado depende de você.',
    'Assinou e se arrependeu? Em até 7 dias você recebe o dinheiro de volta inteiro.',
    'Dá pra cancelar quando quiser, sem multa. O plano vale até o fim do período pago.',
    'Comissão, XP e vidas são do jogo: não valem dinheiro e não podem ser vendidos.',
  ],
  secoes: [
    {
      titulo: '1. Quem somos',
      blocos: [
        quemSomos,
        `Atendimento: ${empresa.emailContato}. Estes termos valem para o site, o app e tudo que a ${site.nome} oferece.`,
      ],
    },
    {
      titulo: '2. Aceitando os termos',
      blocos: [
        'Ao criar uma conta ou assinar um plano, você confirma que leu e concorda com estes Termos e com a Política de Privacidade. Se não concordar, não use a Lábia.',
      ],
    },
    {
      titulo: '3. Idade mínima',
      blocos: [
        'A Lábia é para quem tem 16 anos ou mais.',
        'Se você tem entre 16 e 17 anos, precisa da autorização do seu pai, mãe ou responsável legal para usar e, principalmente, para assinar um plano pago. O responsável responde pela assinatura e pode pedir o cancelamento e a exclusão da conta a qualquer momento.',
        'Se descobrirmos uma conta de alguém com menos de 16 anos, ela é encerrada e os dados são apagados.',
      ],
    },
    {
      titulo: '4. Sua conta',
      blocos: [
        {
          lista: [
            'Use dados verdadeiros. Uma conta por pessoa.',
            'Sua senha é só sua. Não compartilhe a conta.',
            `Achou que alguém entrou na sua conta? Troque a senha e avise a gente em ${empresa.emailContato}.`,
          ],
        },
      ],
    },
    {
      titulo: '5. O que a Lábia oferece',
      blocos: [
        'Lições curtas e treinos sobre vendas, prospecção, criação de sites e uso de inteligência artificial, em formato de jogo.',
        'A Lábia é um curso livre. Não é curso técnico, de graduação ou reconhecido pelo MEC. Os certificados mostram que você concluiu uma trilha na Lábia e não substituem diploma.',
        'O conteúdo pode mudar, ganhar novas lições ou sair do ar para ser melhorado.',
      ],
    },
    {
      titulo: '6. Sem promessa de resultado',
      blocos: [
        'A gente ensina técnica e dá treino, mas não garante que você vai vender, conseguir clientes ou ganhar qualquer valor. Isso depende do seu esforço, do seu mercado e de muita coisa fora do nosso controle.',
        'Exemplos, histórias e números que aparecem nas lições são ilustrativos.',
      ],
    },
    {
      titulo: '7. Inteligência artificial',
      blocos: [
        'Os treinos com IA e o Papo tutor usam modelos de inteligência artificial de outras empresas (veja a Política de Privacidade). A IA pode errar, inventar informação ou responder de um jeito estranho. Confira antes de usar com cliente de verdade.',
        'As respostas da IA não são conselho jurídico, contábil, financeiro ou médico.',
        {
          lista: [
            'Não mande dados sensíveis (saúde, religião, documentos, senhas) nem dados de outras pessoas.',
            'Vai mandar uma conversa real com cliente para análise? Apague antes nome, telefone, CPF e qualquer coisa que identifique a pessoa. Você declara que tem direito de compartilhar esse conteúdo.',
            'Os limites de uso de cada plano existem para manter o serviço no ar. Nos planos sem limite diário vale o uso justo: uso automatizado, revenda ou volume muito acima do normal pode ser limitado.',
          ],
        },
      ],
    },
    {
      titulo: '8. Planos, preços e pagamento',
      blocos: [
        'Existe o plano Grátis e planos pagos (Corre, Lábia e Fechador), com cobrança mensal ou anual. Preços e benefícios atualizados ficam na página de planos, com impostos inclusos.',
        {
          lista: [
            'O pagamento é processado pelo Stripe, por cartão de crédito ou Pix Automático. A Lábia não vê nem guarda o número do seu cartão.',
            'A assinatura renova sozinha no fim de cada período (mês ou ano), no mesmo valor, até você cancelar. No Pix Automático, seu banco avisa antes de cada cobrança.',
            'Se o preço mudar, avisamos com pelo menos 30 dias de antecedência. O valor novo só vale a partir da renovação seguinte, e você pode cancelar antes dela.',
            'Promoções e cupons valem só nas condições e no prazo anunciados.',
          ],
        },
      ],
    },
    {
      titulo: '9. Direito de arrependimento (7 dias)',
      blocos: [
        'Como a compra é feita pela internet, você pode desistir em até 7 dias contados da assinatura, sem precisar explicar o motivo (art. 49 do Código de Defesa do Consumidor). Devolvemos o valor inteiro, pelo mesmo meio de pagamento.',
        `É só cancelar em Minha conta dentro do prazo ou mandar um e-mail para ${empresa.emailContato}. O estorno no cartão pode levar até duas faturas para aparecer, conforme o banco.`,
      ],
    },
    {
      titulo: '10. Cancelamento',
      blocos: [
        'Você cancela quando quiser, em Minha conta, sem multa e sem precisar falar com ninguém.',
        'Depois dos 7 dias de arrependimento, o cancelamento interrompe as próximas cobranças e o plano continua valendo até o fim do período que você já pagou. Não devolvemos parte de mês ou de ano já iniciado, a não ser que a lei exija ou que o problema tenha sido culpa nossa.',
        'Se o pagamento de uma renovação falhar, tentamos de novo por alguns dias. Se não der certo, sua conta volta para o plano Grátis. Seu progresso continua salvo.',
      ],
    },
    {
      titulo: '11. Comissão, XP, vidas e outros itens do jogo',
      blocos: [
        'Comissão (a moeda da Lábia), XP, vidas, dias de corre, protetores, ligas e acessórios do Papo são itens virtuais do jogo.',
        {
          lista: [
            'Não têm valor em dinheiro e não podem ser trocados por dinheiro, vendidos ou transferidos para outra conta.',
            'Podemos ajustar saldos para corrigir erro do sistema ou trapaça.',
            'A Lábia não vende caixas de recompensa ou itens com resultado aleatório.',
          ],
        },
      ],
    },
    {
      titulo: '12. Programa de convite',
      blocos: [
        'Cada pessoa tem um link de convite. Quando alguém entra pelo seu link e assina um plano pago, você ganha 1 mês grátis do plano Lábia.',
        {
          lista: [
            'O prêmio só é liberado depois que o pagamento da pessoa é confirmado e passam os 7 dias de arrependimento sem cancelamento ou reembolso.',
            'Não vale convidar a si mesmo, criar contas falsas ou usar qualquer truque para ganhar prêmio. Prêmio obtido assim é cancelado e a conta pode ser suspensa.',
            'Limite de 12 meses grátis ganhos por convite a cada ano. O prêmio não vira dinheiro.',
            'Podemos mudar ou encerrar o programa avisando antes. Prêmios já liberados continuam valendo.',
          ],
        },
      ],
    },
    {
      titulo: '13. Regras de convivência',
      blocos: [
        'Não é permitido:',
        {
          lista: [
            'Ofender, assediar, ameaçar ou discriminar outras pessoas, inclusive no apelido.',
            'Publicar ou mandar para a IA conteúdo ilegal, violento, sexual ou que viole direito de outra pessoa.',
            'Usar a Lábia ou a IA para aplicar golpe, enganar consumidor, fazer spam ou qualquer coisa ilegal.',
            'Usar robôs, scripts ou falhas do sistema para ganhar XP, comissão, vidas ou posição no ranking.',
            'Copiar, gravar e revender as lições ou o conteúdo da Lábia.',
          ],
        },
        'Apelido ofensivo pode ser trocado por nós sem aviso.',
      ],
    },
    {
      titulo: '14. Direitos autorais e marca',
      blocos: [
        `A marca ${site.nome}, o Papo, as lições, os textos, os desenhos e o código são nossos ou licenciados para nós. Você ganha uma permissão pessoal e intransferível para usar tudo isso dentro da Lábia, para aprender.`,
        'O que você escreve nos exercícios e treinos continua sendo seu. Você só nos autoriza a guardar, processar e mostrar esse conteúdo dentro do serviço (por exemplo, para corrigir um exercício ou mostrar seu apelido no ranking).',
      ],
    },
    {
      titulo: '15. Suspensão e encerramento de conta',
      blocos: [
        'Podemos suspender ou encerrar uma conta que quebre estes Termos, avisando o motivo sempre que possível. Se encerrarmos a conta de um assinante sem que ele tenha quebrado as regras, devolvemos o valor proporcional ao tempo que faltava.',
        `Você pode excluir sua conta quando quiser, pela própria conta (quando disponível) ou por e-mail para ${empresa.emailPrivacidade}. Se tiver assinatura ativa, ela é cancelada junto.`,
      ],
    },
    {
      titulo: '16. Disponibilidade e responsabilidade',
      blocos: [
        'Trabalhamos para manter a Lábia no ar, mas podem acontecer pausas para manutenção ou problemas técnicos. Quando der, avisamos antes.',
        'Nada nestes Termos tira os direitos que o Código de Defesa do Consumidor garante a você.',
      ],
    },
    {
      titulo: '17. Mudanças nestes termos',
      blocos: [
        'Se mudarmos algo importante, avisamos por e-mail ou dentro do app com pelo menos 30 dias de antecedência. Se não concordar, você pode cancelar antes da mudança valer.',
      ],
    },
    {
      titulo: '18. Lei e foro',
      blocos: [
        'Estes Termos seguem as leis do Brasil. Qualquer discussão pode ser levada ao foro da cidade onde você mora.',
        `Antes disso, fala com a gente: ${empresa.emailContato}. Você também pode registrar reclamação no consumidor.gov.br ou no Procon.`,
      ],
    },
  ],
};

export const privacidade: Documento = {
  titulo: 'Política de Privacidade',
  tituloDaAba: 'Privacidade',
  atualizadoEm: ATUALIZADO_EM,
  resumo: [
    'Pegamos só o necessário pra você estudar, pagar e manter a conta segura.',
    'Não vendemos seus dados e não mostramos anúncio.',
    'Seu e-mail e seu nome nunca aparecem pra outros alunos. No ranking só vai o apelido.',
    'Você pode ver, corrigir, baixar ou apagar seus dados quando quiser.',
  ],
  secoes: [
    {
      titulo: '1. Quem cuida dos seus dados',
      blocos: [
        `${quemSomos} Somos o controlador dos seus dados pessoais, como diz a Lei Geral de Proteção de Dados (LGPD, Lei 13.709/2018).`,
        `Canal de privacidade: ${empresa.emailPrivacidade}. Como agente de tratamento de pequeno porte, não somos obrigados a nomear um encarregado (Resolução CD/ANPD nº 2/2022), mas esse canal faz o mesmo papel e responde a qualquer pedido seu.`,
      ],
    },
    {
      titulo: '2. Que dados pegamos',
      blocos: [
        {
          lista: [
            'Cadastro: e-mail, senha (guardada embaralhada, nem a gente consegue ler), e, se você quiser, nome e apelido.',
            'Estudo: lições feitas, respostas, XP, comissão, vidas, dias de corre, posição no ranking e convites.',
            'Assinatura: plano, período, situação do pagamento e histórico de cobranças. Os dados do cartão ou do Pix ficam com o Stripe. Para o Pix, o Stripe ou seu banco podem pedir seu CPF.',
            'Conversas com a IA: o que você escreve nos treinos e para o Papo tutor.',
            'Dados técnicos: endereço IP, tipo de aparelho e navegador, data e hora de acesso e registros de erro.',
          ],
        },
        'Não pedimos dados sensíveis (saúde, religião, origem racial, opinião política, biometria). Por favor, não mande esse tipo de informação nos treinos.',
      ],
    },
    {
      titulo: '3. Para que usamos e com que base legal',
      blocos: [
        {
          lista: [
            'Criar e manter sua conta, mostrar as lições, corrigir exercícios e guardar seu progresso: execução do contrato (art. 7º, V da LGPD).',
            'Cobrar e gerenciar sua assinatura: execução do contrato.',
            'Guardar registros de acesso por 6 meses: obrigação legal (Marco Civil da Internet, art. 15).',
            'Guardar dados de pagamento para notas e impostos: obrigação legal.',
            'Proteger a conta, evitar fraude no convite e trapaça no ranking: legítimo interesse.',
            'Melhorar as lições a partir de números gerais (por exemplo, qual pergunta todo mundo erra): legítimo interesse.',
            'Lembretes de estudo do Papo: legítimo interesse. Dá pra desligar quando quiser.',
            'Novidades e promoções por e-mail: só com seu consentimento, e você pode sair a qualquer momento pelo link do próprio e-mail.',
          ],
        },
      ],
    },
    {
      titulo: '4. Adolescentes (16 e 17 anos)',
      blocos: [
        'Tratamos os dados de quem tem 16 e 17 anos sempre no melhor interesse da pessoa (art. 14 da LGPD): só o necessário para o curso funcionar, sem publicidade direcionada e sem montar perfil para marketing. O responsável legal pode pedir acesso, correção ou exclusão dos dados pelo canal de privacidade.',
      ],
    },
    {
      titulo: '5. Com quem compartilhamos',
      blocos: [
        'Nunca vendemos seus dados. Compartilhamos só com empresas que fazem o serviço funcionar, e cada uma só recebe o que precisa:',
        {
          lista: [
            'Supabase: banco de dados e login.',
            'Cloudflare: hospedagem do site e proteção contra ataques.',
            'Stripe: processamento dos pagamentos.',
            'Anthropic: inteligência artificial dos treinos e do Papo tutor. Recebe o texto do treino, não seu e-mail. Pelos termos comerciais da Anthropic, esse conteúdo não é usado para treinar os modelos dela.',
            'Serviço de e-mail: envio de confirmação de conta, troca de senha e avisos.',
          ],
        },
        'Também podemos entregar dados a autoridades quando a lei ou uma ordem judicial obrigar.',
      ],
    },
    {
      titulo: '6. Dados fora do Brasil',
      blocos: [
        'Esses fornecedores guardam ou processam dados em servidores fora do Brasil, principalmente nos Estados Unidos. Essa transferência é feita com as garantias do art. 33 da LGPD, como cláusulas contratuais de proteção de dados, e só para as finalidades descritas aqui.',
      ],
    },
    {
      titulo: '7. Por quanto tempo guardamos',
      blocos: [
        {
          lista: [
            'Enquanto sua conta existir.',
            'Excluiu a conta? Apagamos ou anonimizamos seus dados em até 30 dias.',
            'Exceções: registros de acesso ficam 6 meses (Marco Civil) e dados de pagamento ficam 5 anos (obrigações fiscais). Também podemos guardar o necessário para nos defender num processo, enquanto ele puder existir.',
            'Contas grátis paradas há mais de 2 anos podem ser apagadas, com aviso por e-mail antes.',
          ],
        },
      ],
    },
    {
      titulo: '8. Seus direitos',
      blocos: [
        'Pela LGPD (art. 18), você pode pedir a qualquer momento:',
        {
          lista: [
            'Confirmação de que tratamos seus dados e acesso a eles.',
            'Correção de dado errado ou desatualizado.',
            'Anonimização, bloqueio ou exclusão de dado desnecessário.',
            'Uma cópia dos seus dados para levar a outro serviço (portabilidade).',
            'Saber com quem compartilhamos.',
            'Retirar um consentimento que você deu.',
            'Se opor a um uso baseado em legítimo interesse.',
            'Revisão de decisão tomada só por sistema automático (art. 20).',
          ],
        },
        `Para pedir, escreva para ${empresa.emailPrivacidade} usando o e-mail da sua conta. Respondemos em até 15 dias. Se não ficar satisfeito, você pode reclamar na Autoridade Nacional de Proteção de Dados (gov.br/anpd).`,
      ],
    },
    {
      titulo: '9. Segurança',
      blocos: [
        'Tudo trafega com criptografia (HTTPS), senhas são guardadas embaralhadas e o banco tem regras que impedem um aluno de ver os dados de outro. Só quem precisa para manter o serviço tem acesso aos dados.',
        'Se acontecer um incidente de segurança que possa trazer risco para você, avisamos você e a ANPD, como manda a lei.',
      ],
    },
    {
      titulo: '10. O que outros alunos veem',
      blocos: [
        'No ranking e nas ligas aparecem só seu apelido, seu XP e os acessórios do seu Papo. Seu e-mail e seu nome nunca aparecem para outros alunos.',
      ],
    },
    {
      titulo: '11. Cookies',
      blocos: ['Sobre cookies e armazenamento no navegador, veja a Política de Cookies.'],
    },
    {
      titulo: '12. Mudanças nesta política',
      blocos: [
        'Quando mudarmos algo importante, avisamos por e-mail ou dentro do app antes de a mudança valer. A data no topo mostra a última atualização.',
      ],
    },
  ],
};

export const cookies: Documento = {
  titulo: 'Política de Cookies',
  tituloDaAba: 'Cookies',
  atualizadoEm: ATUALIZADO_EM,
  resumo: [
    'A Lábia só usa o que é necessário pra funcionar: login, segurança e modo offline.',
    'Nada de cookie de anúncio, rastreamento ou rede social.',
    'Se um dia a gente quiser medir visitas, vai pedir sua permissão antes.',
  ],
  secoes: [
    {
      titulo: '1. O que são cookies',
      blocos: [
        'Cookies são pequenos arquivos que o site guarda no seu navegador. Aqui também falamos de tecnologias parecidas, como o armazenamento local do navegador e a memória do modo offline.',
      ],
    },
    {
      titulo: '2. O que a Lábia usa',
      blocos: [
        'Hoje usamos só itens estritamente necessários, sem os quais o site não funciona direito:',
        {
          lista: [
            'Login: lembra que você entrou na sua conta, para não pedir a senha a cada página. Dura até você sair.',
            'Segurança (labia_csrf): protege seus formulários contra ataques de outros sites. Dura enquanto a sessão estiver aberta.',
            'Aviso de cookies (labia_aviso_cookies): lembra que você já viu o aviso desta página, para ele não aparecer toda hora. Fica até você limpar o navegador.',
            'Modo offline: guarda os arquivos do site (textos, desenhos, fontes) para abrir rápido e funcionar sem internet. Não identifica você.',
          ],
        },
      ],
    },
    {
      titulo: '3. O que a Lábia não usa',
      blocos: [
        'Não usamos cookies de publicidade, de rastreamento entre sites, de redes sociais nem ferramentas de terceiros que montam perfil sobre você.',
        'Se um dia passarmos a usar algum cookie que não seja necessário (por exemplo, para medir quantas pessoas visitam o site), vamos pedir sua permissão antes e atualizar esta página.',
      ],
    },
    {
      titulo: '4. Por que não pedimos permissão',
      blocos: [
        'Cookies estritamente necessários não precisam de consentimento, porque sem eles o serviço que você pediu não funciona (LGPD e Guia Orientativo de Cookies da ANPD). Mesmo assim, contamos aqui tudo o que usamos.',
      ],
    },
    {
      titulo: '5. Como apagar',
      blocos: [
        'Você pode apagar cookies e dados do site nas configurações do seu navegador. Se apagar, você sai da sua conta e o site pode demorar um pouco mais para abrir na próxima vez.',
        `Dúvidas: ${empresa.emailPrivacidade}.`,
      ],
    },
  ],
};
