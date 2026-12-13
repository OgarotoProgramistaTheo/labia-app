/**
 * Quem vende a Lábia. O Decreto 7.962/2013 (comércio eletrônico) obriga o site a mostrar
 * nome, CPF ou CNPJ, endereço físico e um contato. A LGPD pede um canal de privacidade.
 *
 * ANTES DE PUBLICAR: troque tudo que começa com "PREENCHER". Enquanto tiver PREENCHER,
 * `dadosDaEmpresaPendentes` fica true e os documentos mostram um aviso no topo.
 */
export const empresa = {
  /** Nome completo (pessoa física) ou razão social (MEI/empresa). */
  responsavel: 'PREENCHER nome ou razão social',
  /** CPF ou CNPJ, com pontuação. */
  documento: 'PREENCHER CPF ou CNPJ',
  /** Endereço físico completo (rua, número, bairro, cidade, UF, CEP). */
  endereco: 'PREENCHER endereço',
  /** E-mail de atendimento (dúvidas, cancelamento, reembolso). */
  emailContato: 'labia.br.contato@gmail.com',
  /** E-mail para pedidos sobre dados pessoais (LGPD). Pode ser o mesmo do contato. */
  emailPrivacidade: 'labia.br.contato@gmail.com',
} as const;

export const dadosDaEmpresaPendentes = Object.values(empresa).some((v) => v.includes('PREENCHER'));
