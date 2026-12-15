// Dados de EXEMPLO para o painel administrativo Golden Life Academy.
// Tudo fictício (nomes, e-mails, valores). Nenhum dado real de cliente.
// Quando houver backend real, estes exports podem ser trocados por dados vindos da API.

// FONTE ÚNICA dos totais exibidos no painel. Dashboard, sidebar, telas e relatórios devem
// ler daqui para os números baterem entre si (as listas mostram só uma AMOSTRA paginada).
export const CANON = {
  students: 13026,        // total de alunos na base
  active7d: 443,          // ativos nos últimos 7 dias
  access30d: 1851,        // alunos com acesso nos últimos 30 dias
  accessToday: 46,
  neverAccessed: 2019,    // nunca acessaram
  newThisMonth: 15,       // novos no mês corrente (hoje é dia 4)
  new4w: 388,             // novos nas últimas 4 semanas (≈ 30 dias)
  salesError: 79,         // vendas com erro
  salesQueue: 3,          // vendas em fila
  bounces: 54,            // e-mails inválidos
  noOffer: 107,           // produtos sem oferta
  comments: 30,           // comentários aguardando aprovação
  questions: 164,         // perguntas sem resposta
  tickets: 89,            // tickets abertos
  attention: 283,         // = comments + questions + tickets
  webhooksFailed: 25,     // webhooks com falha
  certificates: 0,        // certificados emitidos (igual ao original)
  apiKeys: 4,             // chaves de API cadastradas
  apiKeysActive: 3,       // chaves de API ativas
};

// Relógio ÚNICO do painel: todos os horários fictícios ("há 3 min", "11:37", importações, drip…)
// devem ser calculados a partir daqui, para baterem com a saudação (que usa o relógio real).
export const APP_NOW = new Date();

// Estado de sessão das chaves de API (demo): Configurações › Chaves altera; hub e Conta › Plano leem.
export const apiKeyState = { total: CANON.apiKeys, active: CANON.apiKeysActive };

export const metrics = {
  students: { total: CANON.students, active7d: CANON.active7d, newThisMonth: CANON.newThisMonth, newDeltaPct: -98, accessToday: CANON.accessToday, certificatesIssued: CANON.certificates },
  registrations12m: {
    months: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    newRegistrations: [1000, 330, 350, 300, 480, 2250, 2380, 2230, 1380, 900, 560, 60],
    enrollments:      [1000, 520, 560, 520, 360, 2180, 2520, 2330, 1420, 920, 600, 90],
    last4wNew: CANON.new4w, last4wDeltaPct: -52,
  },
  // Rotas com query: a tela de destino lê a query (location.hash após '?') e já abre filtrada.
  attention: [
    { key: 'sales-error', label: 'Vendas com erro', group: 'Vendas', count: CANON.salesError, route: '#/sales?show=error' },
    { key: 'bounces', label: 'E-mails inválidos', group: 'E-mails', count: CANON.bounces, route: '#/reports/operation?r=bounces' },
    { key: 'no-offer', label: 'Produtos sem oferta', group: 'Conteúdo', count: CANON.noOffer, route: '#/content/products?pending=no_offer' },
    { key: 'comments', label: 'Comentários a aprovar', group: 'Atenção', count: CANON.comments, route: '#/support/comments' },
    { key: 'questions', label: 'Dúvidas sem resposta', group: 'Atenção', count: CANON.questions, route: '#/support/questions' },
    { key: 'tickets', label: 'Tickets abertos', group: 'Atenção', count: CANON.tickets, route: '#/support/tickets' },
    { key: 'webhooks', label: 'Webhooks com falha', group: 'Integrações', count: CANON.webhooksFailed, route: '#/settings/integrations?s=webhooks&status=error' },
    { key: 'never', label: 'Nunca acessaram', group: 'Alunos', count: CANON.neverAccessed, route: '#/students?access=never' },
  ],
  access30d: {
    total: CANON.access30d,
    buckets: [
      { label: 'Hoje', count: 46, pct: 2 },
      { label: 'Ontem', count: 185, pct: 10 },
      { label: '2–7 dias', count: 443, pct: 24 },
      { label: '8–14 dias', count: 376, pct: 20 },
      { label: '15–30 dias', count: 801, pct: 43 },
    ],
  },
  ranking: [
    { name: 'Ana Souza', points: 4820 },
    { name: 'Bruno Lima', points: 4415 },
    { name: 'Carla Nunes', points: 3990 },
    { name: 'Diego Prado', points: 3740 },
    { name: 'Elena Dias', points: 3510 },
    { name: 'Felipe Rocha', points: 3295 },
  ],
  activity: [
    { when: 'há 8 min', text: 'Ana Souza concluiu o módulo 4 de “ChatGPT na prática”.' },
    { when: 'há 22 min', text: 'Nova venda: “Claude do zero” — R$ 297,00.' },
    { when: 'há 1 h', text: 'Bruno Lima emitiu o certificado de “Midjourney essencial”.' },
    { when: 'há 2 h', text: 'Carla Nunes abriu um ticket de suporte (#4821).' },
    { when: 'há 3 h', text: '3 novos alunos matriculados em “Gemini para negócios”.' },
    { when: 'há 5 h', text: 'Venda reembolsada: “Pacote IA Completo” — R$ 497,00.' },
  ],
};

export const students = [
  { id: 'al-001', name: 'Ana Souza', email: 'aluno+01@exemplo.com', enrolledCount: 5, lastAccess: 'hoje', points: 4820, status: 'active' },
  { id: 'al-002', name: 'Bruno Lima', email: 'aluno+02@exemplo.com', enrolledCount: 4, lastAccess: 'hoje', points: 4415, status: 'active' },
  { id: 'al-003', name: 'Carla Nunes', email: 'aluno+03@exemplo.com', enrolledCount: 6, lastAccess: 'ontem', points: 3990, status: 'active' },
  { id: 'al-004', name: 'Diego Prado', email: 'aluno+04@exemplo.com', enrolledCount: 3, lastAccess: 'há 2 dias', points: 3740, status: 'active' },
  { id: 'al-005', name: 'Elena Dias', email: 'aluno+05@exemplo.com', enrolledCount: 4, lastAccess: 'há 3 dias', points: 3510, status: 'active' },
  { id: 'al-006', name: 'Felipe Rocha', email: 'aluno+06@exemplo.com', enrolledCount: 2, lastAccess: 'há 4 dias', points: 3295, status: 'active' },
  { id: 'al-007', name: 'Gabriela Reis', email: 'aluno+07@exemplo.com', enrolledCount: 3, lastAccess: 'há 6 dias', points: 2980, status: 'active' },
  { id: 'al-008', name: 'Henrique Alves', email: 'aluno+08@exemplo.com', enrolledCount: 1, lastAccess: 'há 9 dias', points: 2610, status: 'inactive' },
  { id: 'al-009', name: 'Isabela Castro', email: 'aluno+09@exemplo.com', enrolledCount: 5, lastAccess: 'há 12 dias', points: 2450, status: 'inactive' },
  { id: 'al-010', name: 'João Pereira', email: 'aluno+10@exemplo.com', enrolledCount: 2, lastAccess: 'há 15 dias', points: 2180, status: 'inactive' },
  { id: 'al-011', name: 'Karina Melo', email: 'aluno+11@exemplo.com', enrolledCount: 3, lastAccess: 'há 18 dias', points: 1975, status: 'inactive' },
  { id: 'al-012', name: 'Lucas Barros', email: 'aluno+12@exemplo.com', enrolledCount: 4, lastAccess: 'há 21 dias', points: 1820, status: 'inactive' },
  { id: 'al-013', name: 'Marina Costa', email: 'aluno+13@exemplo.com', enrolledCount: 2, lastAccess: 'há 25 dias', points: 1640, status: 'inactive' },
  { id: 'al-014', name: 'Nelson Faria', email: 'aluno+14@exemplo.com', enrolledCount: 1, lastAccess: 'há 28 dias', points: 1510, status: 'inactive' },
  { id: 'al-015', name: 'Olívia Ramos', email: 'aluno+15@exemplo.com', enrolledCount: 3, lastAccess: 'hoje', points: 1390, status: 'active' },
  { id: 'al-016', name: 'Paulo Teixeira', email: 'aluno+16@exemplo.com', enrolledCount: 2, lastAccess: 'ontem', points: 1250, status: 'active' },
  { id: 'al-017', name: 'Queila Moraes', email: 'aluno+17@exemplo.com', enrolledCount: 1, lastAccess: '—', points: 0, status: 'never' },
  { id: 'al-018', name: 'Rafael Gomes', email: 'aluno+18@exemplo.com', enrolledCount: 1, lastAccess: '—', points: 0, status: 'never' },
  { id: 'al-019', name: 'Sofia Martins', email: 'aluno+19@exemplo.com', enrolledCount: 2, lastAccess: '—', points: 0, status: 'never' },
  { id: 'al-020', name: 'Tiago Azevedo', email: 'aluno+20@exemplo.com', enrolledCount: 4, lastAccess: 'há 2 dias', points: 1180, status: 'active' },
  { id: 'al-021', name: 'Úrsula Pinto', email: 'aluno+21@exemplo.com', enrolledCount: 3, lastAccess: 'há 5 dias', points: 1040, status: 'active' },
  { id: 'al-022', name: 'Vitor Campos', email: 'aluno+22@exemplo.com', enrolledCount: 2, lastAccess: 'há 7 dias', points: 920, status: 'active' },
  { id: 'al-023', name: 'Wanda Freitas', email: 'aluno+23@exemplo.com', enrolledCount: 1, lastAccess: 'há 16 dias', points: 760, status: 'inactive' },
  { id: 'al-024', name: 'Xavier Monteiro', email: 'aluno+24@exemplo.com', enrolledCount: 1, lastAccess: '—', points: 0, status: 'never' },
];

export const sales = [
  { id: 'v-1042', date: '03/12/2026', product: 'ChatGPT na prática', student: 'Ana Souza', amount: 297, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1041', date: '03/12/2026', product: 'Claude do zero', student: 'Bruno Lima', amount: 297, currency: 'BRL', method: 'Pix', status: 'paid' },
  { id: 'v-1040', date: '02/12/2026', product: 'Pacote IA Completo', student: 'Carla Nunes', amount: 497, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1039', date: '02/12/2026', product: 'Midjourney essencial', student: 'Diego Prado', amount: 197, currency: 'BRL', method: 'Boleto', status: 'pending' },
  { id: 'v-1038', date: '02/12/2026', product: 'Gemini para negócios', student: 'Elena Dias', amount: 247, currency: 'BRL', method: 'Cartão', status: 'error' },
  { id: 'v-1037', date: '01/12/2026', product: 'ChatGPT na prática', student: 'Felipe Rocha', amount: 297, currency: 'BRL', method: 'Pix', status: 'paid' },
  { id: 'v-1036', date: '01/12/2026', product: 'Pacote IA Completo', student: 'Gabriela Reis', amount: 497, currency: 'BRL', method: 'Cartão', status: 'refunded' },
  { id: 'v-1035', date: '30/11/2026', product: 'Deepseek na prática', student: 'Henrique Alves', amount: 197, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1034', date: '30/11/2026', product: 'Grok do zero', student: 'Isabela Castro', amount: 197, currency: 'BRL', method: 'Pix', status: 'paid' },
  { id: 'v-1033', date: '29/11/2026', product: 'Lovable para criadores', student: 'João Pereira', amount: 247, currency: 'BRL', method: 'Cartão', status: 'error' },
  { id: 'v-1032', date: '29/11/2026', product: 'Gamma na prática', student: 'Karina Melo', amount: 197, currency: 'BRL', method: 'Boleto', status: 'pending' },
  { id: 'v-1031', date: '28/11/2026', product: 'Claude do zero', student: 'Lucas Barros', amount: 297, currency: 'BRL', method: 'Pix', status: 'paid' },
  { id: 'v-1030', date: '28/11/2026', product: 'ChatGPT na prática', student: 'Marina Costa', amount: 297, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1029', date: '27/11/2026', product: 'Midjourney essencial', student: 'Nelson Faria', amount: 197, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1028', date: '27/11/2026', product: 'Pacote IA Completo', student: 'Olívia Ramos', amount: 497, currency: 'BRL', method: 'Pix', status: 'paid' },
  { id: 'v-1027', date: '26/11/2026', product: 'Gemini para negócios', student: 'Paulo Teixeira', amount: 247, currency: 'BRL', method: 'Cartão', status: 'error' },
  { id: 'v-1026', date: '26/11/2026', product: 'Grok do zero', student: 'Tiago Azevedo', amount: 197, currency: 'BRL', method: 'Boleto', status: 'paid' },
  { id: 'v-1025', date: '25/11/2026', product: 'Claude do zero', student: 'Úrsula Pinto', amount: 297, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1024', date: '25/11/2026', product: 'Deepseek na prática', student: 'Vitor Campos', amount: 197, currency: 'BRL', method: 'Pix', status: 'refunded' },
  { id: 'v-1023', date: '24/11/2026', product: 'ChatGPT na prática', student: 'Wanda Freitas', amount: 297, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1022', date: '24/11/2026', product: 'Pacote IA Completo', student: 'Ana Souza', amount: 497, currency: 'BRL', method: 'Pix', status: 'paid' },
  { id: 'v-1021', date: '23/11/2026', product: 'Gamma na prática', student: 'Bruno Lima', amount: 197, currency: 'BRL', method: 'Cartão', status: 'paid' },
  { id: 'v-1020', date: '23/11/2026', product: 'Lovable para criadores', student: 'Carla Nunes', amount: 247, currency: 'BRL', method: 'Boleto', status: 'pending' },
  { id: 'v-1019', date: '22/11/2026', product: 'Midjourney essencial', student: 'Diego Prado', amount: 197, currency: 'BRL', method: 'Cartão', status: 'paid' },
];

export const certificates = [
  { id: 'c-501', student: 'Ana Souza', course: 'ChatGPT na prática', issuedAt: '02/12/2026', code: 'GL-CHA-8F21' },
  { id: 'c-502', student: 'Bruno Lima', course: 'Midjourney essencial', issuedAt: '02/12/2026', code: 'GL-MID-5C09' },
  { id: 'c-503', student: 'Carla Nunes', course: 'Claude do zero', issuedAt: '01/12/2026', code: 'GL-CLA-2B74' },
  { id: 'c-504', student: 'Diego Prado', course: 'Gemini para negócios', issuedAt: '30/11/2026', code: 'GL-GEM-9A13' },
  { id: 'c-505', student: 'Elena Dias', course: 'ChatGPT na prática', issuedAt: '29/11/2026', code: 'GL-CHA-6E55' },
  { id: 'c-506', student: 'Felipe Rocha', course: 'Deepseek na prática', issuedAt: '28/11/2026', code: 'GL-DEE-1F38' },
  { id: 'c-507', student: 'Gabriela Reis', course: 'Grok do zero', issuedAt: '27/11/2026', code: 'GL-GRO-7D22' },
  { id: 'c-508', student: 'Olívia Ramos', course: 'Claude do zero', issuedAt: '26/11/2026', code: 'GL-CLA-4A90' },
  { id: 'c-509', student: 'Paulo Teixeira', course: 'Midjourney essencial', issuedAt: '25/11/2026', code: 'GL-MID-3C67' },
  { id: 'c-510', student: 'Tiago Azevedo', course: 'Gamma na prática', issuedAt: '24/11/2026', code: 'GL-GAM-8B41' },
  { id: 'c-511', student: 'Lucas Barros', course: 'ChatGPT na prática', issuedAt: '23/11/2026', code: 'GL-CHA-0E19' },
  { id: 'c-512', student: 'Marina Costa', course: 'Gemini para negócios', issuedAt: '22/11/2026', code: 'GL-GEM-5F83' },
  { id: 'c-513', student: 'Vitor Campos', course: 'Lovable para criadores', issuedAt: '21/11/2026', code: 'GL-LOV-2D56' },
  { id: 'c-514', student: 'Úrsula Pinto', course: 'Claude do zero', issuedAt: '20/11/2026', code: 'GL-CLA-9C04' },
  { id: 'c-515', student: 'Karina Melo', course: 'Deepseek na prática', issuedAt: '19/11/2026', code: 'GL-DEE-6A72' },
  { id: 'c-516', student: 'Isabela Castro', course: 'Midjourney essencial', issuedAt: '18/11/2026', code: 'GL-MID-1B38' },
];

export const support = {
  comments: [
    { id: 'cm-01', student: 'Ana Souza', course: 'ChatGPT na prática · Módulo 3', text: 'Essa aula sobre prompts encadeados foi excelente, consegui aplicar no trabalho!', date: 'há 20 min' },
    { id: 'cm-02', student: 'Bruno Lima', course: 'Claude do zero · Módulo 1', text: 'Daria para incluir um exemplo com planilhas?', date: 'há 2 h' },
    { id: 'cm-03', student: 'Carla Nunes', course: 'Midjourney essencial · Módulo 5', text: 'Fiquei na dúvida sobre os parâmetros de proporção.', date: 'há 5 h' },
  ],
  questions: [
    { id: 'q-01', student: 'Diego Prado', course: 'Gemini para negócios', text: 'Como faço para integrar com a API dentro da empresa?', date: 'há 1 h' },
    { id: 'q-02', student: 'Elena Dias', course: 'ChatGPT na prática', text: 'O certificado vale para horas complementares?', date: 'há 3 h' },
    { id: 'q-03', student: 'Felipe Rocha', course: 'Deepseek na prática', text: 'Tem material em PDF para baixar?', date: 'há 6 h' },
    { id: 'q-04', student: 'Gabriela Reis', course: 'Grok do zero', text: 'Qual a diferença entre os planos?', date: 'ontem' },
  ],
  tickets: [
    { id: 'tk-4821', subject: 'Não consigo acessar o módulo 2', student: 'Carla Nunes', priority: 'alta', date: 'há 2 h', status: 'open' },
    { id: 'tk-4820', subject: 'Erro ao emitir certificado', student: 'Henrique Alves', priority: 'média', date: 'há 4 h', status: 'open' },
    { id: 'tk-4819', subject: 'Troca de e-mail de cadastro', student: 'Isabela Castro', priority: 'baixa', date: 'ontem', status: 'open' },
    { id: 'tk-4818', subject: 'Reembolso não processado', student: 'João Pereira', priority: 'alta', date: 'ontem', status: 'open' },
    { id: 'tk-4817', subject: 'Vídeo não carrega no celular', student: 'Karina Melo', priority: 'média', date: 'há 2 dias', status: 'open' },
  ],
};

export const bounces = [
  { email: 'aluno+17@exemplo.com', reason: 'Caixa de entrada cheia' },
  { email: 'aluno+24@exemplo.com', reason: 'Endereço inexistente' },
  { email: 'aluno+31@exemplo.com', reason: 'Bloqueado pelo servidor' },
];

export const webhooks = [
  { id: 'wh-01', event: 'venda.aprovada', url: 'https://hooks.exemplo.com/vendas', status: 'ok', lastAttempt: 'há 5 min' },
  { id: 'wh-02', event: 'aluno.matriculado', url: 'https://hooks.exemplo.com/matriculas', status: 'ok', lastAttempt: 'há 12 min' },
  { id: 'wh-03', event: 'certificado.emitido', url: 'https://hooks.exemplo.com/certificados', status: 'ok', lastAttempt: 'há 1 h' },
  { id: 'wh-04', event: 'venda.reembolsada', url: 'https://crm.exemplo.com/webhook', status: 'failed', lastAttempt: 'há 2 h' },
  { id: 'wh-05', event: 'aluno.concluiu', url: 'https://hooks.exemplo.com/conclusao', status: 'ok', lastAttempt: 'há 3 h' },
  { id: 'wh-06', event: 'comentario.novo', url: 'https://hooks.exemplo.com/comentarios', status: 'ok', lastAttempt: 'há 4 h' },
  { id: 'wh-07', event: 'ticket.aberto', url: 'https://suporte.exemplo.com/webhook', status: 'failed', lastAttempt: 'há 6 h' },
  { id: 'wh-08', event: 'venda.aprovada', url: 'https://email.exemplo.com/hook', status: 'ok', lastAttempt: 'ontem' },
  { id: 'wh-09', event: 'aluno.matriculado', url: 'https://zap.exemplo.com/hook', status: 'ok', lastAttempt: 'ontem' },
  { id: 'wh-10', event: 'carrinho.abandonado', url: 'https://ads.exemplo.com/hook', status: 'ok', lastAttempt: 'há 2 dias' },
];

export const news = [
  { id: 'n-01', category: 'Lançamentos', title: 'Nova trilha: Gemini para negócios', excerpt: 'Chegou a trilha completa de Gemini voltada para aplicações corporativas e produtividade.', date: '01/12/2026', readMins: 4 },
  { id: 'n-02', category: 'Melhorias', title: 'Certificados com novo layout dourado', excerpt: 'Os certificados emitidos agora seguem a identidade Golden Life Academy.', date: '26/11/2026', readMins: 2 },
  { id: 'n-03', category: 'Conteúdo', title: '12 novos módulos em ChatGPT na prática', excerpt: 'Ampliamos a trilha mais procurada com casos reais e novos prompts.', date: '20/11/2026', readMins: 3 },
  { id: 'n-04', category: 'Comunidade', title: 'Ranking de pontos agora é mensal', excerpt: 'O ranking reinicia todo mês para dar chance a todos os alunos.', date: '14/11/2026', readMins: 2 },
  { id: 'n-05', category: 'Integrações', title: 'Webhooks de venda reformulados', excerpt: 'Novos eventos e reentrega automática em caso de falha.', date: '08/11/2026', readMins: 5 },
  { id: 'n-06', category: 'Segurança', title: 'Verificação em duas etapas para administradores', excerpt: 'Proteja o acesso ao painel com 2FA direto no seu perfil.', date: '02/11/2026', readMins: 3 },
];
