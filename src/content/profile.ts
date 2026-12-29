export interface Project {
  title: string;
  summary: string;
  highlights: string[];
  /** Tecnologias e observações, em uma linha de apoio. */
  details: string;
  screenshot: string;
  screenshotAlt: string;
  screenshotCaption: string;
  demo?: string;
  repository?: string;
}

export interface TimelineItem {
  title: string;
  detail: string;
  facts?: { label: string; text: string }[];
}

export const profile = {
  name: 'João Furtado',
  fullName: 'João Guilherme Pereira Furtado',
  city: 'Cabo Frio',
  intro:
    'Sou João Furtado, estudante de Sistemas de Informação e estagiário de suporte de TI no Grupo Rio Mais. Lá eu cuido de rede, racks e câmeras e desenvolvo o sistema de contratos da empresa, com React, TypeScript e Laravel.',
  portrait: '/images/joao-furtado-recorte.webp',
  email: 'joaogpfurtado@gmail.com',
  whatsapp: { label: '(22) 97600-2248', url: 'https://wa.me/5522976002248' },
  github: 'https://github.com/FurtadoRDS',
  linkedin: 'https://www.linkedin.com/in/joao-guilherme-pereira-furtado',
  resume: '/curriculo-joao-furtado.pdf',
};

export const projects: Project[] = [
  {
    title: 'Mais Contratos',
    summary:
      'Sistema interno de gestão de contratos do Grupo Rio Mais, em desenvolvimento. Faço o front-end e o back-end, a convite da empresa.',
    highlights: [
      'A IA lê o PDF e preenche o cadastro',
      'Avisa por e-mail 90 dias antes de cada contrato acabar',
      'Mais de 400 testes automatizados',
    ],
    details:
      'React, TypeScript, Tailwind CSS, Laravel, PostgreSQL, Docker e API da OpenAI. O código é privado, da empresa.',
    screenshot: '/images/projects/mais-contratos-visao-geral.jpg',
    screenshotAlt:
      'Visão geral do Mais Contratos com contratos fictícios: indicadores da carteira, linha do tempo dos próximos 90 dias, contratos que vencem em até 30 dias e custo mensal do ano.',
    screenshotCaption: 'Visão geral, com dados fictícios',
  },
  {
    title: 'FechaFolha',
    summary: 'Aplicação web que fecha salários e comissões de várias lojas.',
    highlights: [
      'Comissão fixa ou em porcentagem',
      'Relatório em Excel para celular e computador',
      'Dados salvos no navegador, sem servidor',
    ],
    details: 'React, TypeScript, Tailwind CSS e Vite.',
    screenshot: '/images/projects/fechafolha-dashboard.jpg',
    screenshotAlt:
      'Tela do FechaFolha com uma loja e funcionários fictícios, indicadores de vendas, salários e comissões.',
    screenshotCaption: 'Fechamento por loja, com dados fictícios',
    demo: 'https://fechafolha-phi.vercel.app/',
    repository: 'https://github.com/FurtadoRDS/fechafolha-agilizador-de-folha',
  },
];

/** Cada ferramenta é uma porta do painel, nesta ordem. */
export const toolGroups = [
  { title: 'Front-end', tools: ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Vite'] },
  { title: 'Back-end', tools: ['PHP', 'Laravel', 'APIs REST', 'API da OpenAI'] },
  { title: 'Banco de dados', tools: ['PostgreSQL'] },
  { title: 'Testes', tools: ['Vitest', 'Testing Library', 'PHPUnit'] },
  { title: 'Ferramentas e DevOps', tools: ['Git', 'GitHub', 'GitHub Actions', 'Docker', 'Vercel'] },
  { title: 'Infraestrutura de TI', tools: ['Redes', 'Cabeamento', 'CFTV', 'Help desk'] },
] as const;

export type Tool = (typeof toolGroups)[number]['tools'][number];

export interface ToolUse {
  name: string;
  tools: Tool[];
}

const webTools: Tool[] = ['React', 'TypeScript', 'JavaScript', 'HTML', 'CSS', 'Tailwind CSS', 'Vite', 'Git', 'GitHub'];

/** Onde usei cada ferramenta. Cada item vira um botão acima do painel. */
export const toolUses: [ToolUse, ...ToolUse[]] = [
  {
    name: 'Mais Contratos',
    tools: [
      ...webTools, 'PHP', 'Laravel', 'APIs REST', 'API da OpenAI', 'PostgreSQL',
      'Vitest', 'Testing Library', 'PHPUnit', 'GitHub Actions', 'Docker',
    ],
  },
  { name: 'FechaFolha', tools: [...webTools, 'Vercel'] },
  { name: 'Este site', tools: [...webTools, 'Vercel'] },
  { name: 'Estágio de TI', tools: ['Redes', 'Cabeamento', 'CFTV', 'Help desk'] },
];

export const timeline: TimelineItem[] = [
  {
    title: 'Estagiário de suporte de TI',
    detail: 'Grupo Rio Mais, em Cabo Frio. De junho de 2026 até hoje.',
    facts: [
      {
        label: 'Sistema interno',
        text: 'A convite da empresa, desenvolvo o Mais Contratos, do front-end ao back-end.',
      },
      { label: 'Atendimento', text: 'Computadores, impressoras, e-mail e acessos, com registro no Auvo.' },
      { label: 'Rede e racks', text: 'Roteadores, switches, Wi-Fi e racks organizados em diversas franquias.' },
      { label: 'Câmeras', text: 'Cerca de 50 instalações de câmeras e DVR em clínicas e bases da empresa.' },
    ],
  },
  { title: 'Sistemas de Informação', detail: 'Estácio, 4º período. Conclusão prevista em 2029.' },
  { title: 'Técnico em Eletrotécnica', detail: 'Escola Técnica Star Brasil. Concluído.' },
];

/** Assuntos do formulário. Cada um é uma porta no bloco de contato, nesta ordem. */
export const contactTopics = [
  { name: 'Proposta de trabalho', hint: 'Empresa, função e formato de trabalho…' },
  { name: 'Site ou sistema', hint: 'O que ele precisa fazer e para quando…' },
  { name: 'Outro assunto', hint: 'Pode escrever à vontade…' },
];
