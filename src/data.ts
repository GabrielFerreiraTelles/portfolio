import englishResume from '../Gabriel_Ferreira_Telles_Resume.pdf?url'

export const profile = {
  name: 'Gabriel Ferreira Telles',
  email: 'gabrielferreiratelles@gmail.com',
  github: 'https://github.com/GabrielFerreiraTelles',
  linkedin: 'https://www.linkedin.com/in/gabriel-ferreira-telles/',
  portfolioRepository: 'https://github.com/GabrielFerreiraTelles/portfolio',
  resume: '/curriculo-gabriel-telles.pdf',
  resumeEnglish: englishResume,
}

export type Project = {
  id: string
  number: string
  name: string
  category: 'Site institucional' | 'Automação' | 'Produto' | 'Aplicação desktop'
  description: string
  tags: string[]
  status?: string
  repo?: string
  challenge: string
  solution: string
  workflow: [string, string, string]
  technicalFocus: string
  features: string[]
  visual: 'observer' | 'solar' | 'neexti' | 'bot' | 'legal' | 'remote'
  accent: string
}

export const projects: Project[] = [
  {
    id: 'observer', number: '01', name: 'Observer', category: 'Produto',
    description: 'Conectando os pontos entre o interesse em um produto e os dados que chegam ao lojista.',
    tags: ['Eventos', 'Integrações', 'E-commerce'], status: 'Em desenvolvimento',
    challenge: 'Receber eventos de diferentes pontos de uma operação de e-commerce sem perder a consistência dos dados.',
    solution: 'Um projeto pessoal que explora a coleta por pixel, SDK e integração com Shopify, com um contrato comum entre as fontes e o painel.',
    workflow: ['Eventos por pixel, SDK e Shopify', 'Contrato comum entre as fontes', 'Dados organizados no painel'],
    technicalFocus: 'Integração de fontes diferentes e consistência dos contratos de dados. O projeto está em desenvolvimento.',
    features: ['Coleta de eventos por diferentes fontes', 'Contratos consistentes de integração', 'Organização dos dados para o painel'], visual: 'observer', accent: '#b999ff',
  },
  {
    id: 'vrj', number: '02', name: 'VRJ Energia Solar', category: 'Site institucional',
    description: 'Energia solar com uma presença digital feita para aproximar a empresa de novos clientes.',
    tags: ['HTML', 'CSS', 'JavaScript'],
    repo: 'https://github.com/GabrielFerreiraTelles/vrj-site',
    challenge: 'Apresentar os serviços de energia solar de forma clara e facilitar o primeiro contato.',
    solution: 'Site sob medida com apresentação da empresa, produtos para diferentes perfis e simulação de sistema solar.',
    workflow: ['Apresentação das soluções solares', 'Simulação de sistema solar', 'Contato com a equipe no WhatsApp'],
    technicalFocus: 'Organização de serviços para diferentes públicos e conexão entre conteúdo, simulação e contato.',
    features: ['Soluções para residências, empresas e propriedades rurais', 'Simulação de sistema solar', 'Contato com a equipe via WhatsApp'], visual: 'solar', accent: '#f0c779',
  },
  {
    id: 'neexti', number: '03', name: 'neexTI', category: 'Site institucional',
    description: 'Uma vitrine digital para conectar uma equipe de tecnologia aos próximos desafios.',
    tags: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    repo: 'https://github.com/GabrielFerreiraTelles/neexTI',
    challenge: 'Comunicar os serviços e a identidade de uma equipe de desenvolvimento em uma experiência coesa.',
    solution: 'Página institucional com serviços, tecnologias, apresentação da equipe e formulário de contato.',
    workflow: ['Exploração dos serviços e tecnologias', 'Equipe filtrada por especialidade', 'Contato por formulário com PHP'],
    technicalFocus: 'Interação no front-end e integração do formulário com o envio no servidor.',
    features: ['Apresentação dos serviços e tecnologias', 'Equipe com filtros por especialidade', 'Formulário de contato com envio por PHP'], visual: 'neexti', accent: '#81c8ff',
  },
  {
    id: 'bot', number: '04', name: 'Mercado Livre Promos', category: 'Automação',
    description: 'Automação que transforma links de produtos em promoções prontas para compartilhar no WhatsApp.',
    tags: ['Node.js', 'JavaScript', 'Automação'],
    repo: 'https://github.com/GabrielFerreiraTelles/bot_grupo_promo_MercadoLivre',
    challenge: 'Simplificar a montagem e o compartilhamento de ofertas em contatos e grupos do WhatsApp.',
    solution: 'Um bot conectado a um dashboard para buscar informações dos anúncios, personalizar mensagens e escolher o destino do envio.',
    workflow: ['Leitura dos dados do anúncio', 'Template e prévia no dashboard', 'Envio ao destino no WhatsApp'],
    technicalFocus: 'Integração entre bot, painel e serviço de mensagens em um fluxo de automação com Node.js.',
    features: ['Leitura de informações dos anúncios', 'Templates de mensagem e prévia no painel', 'Integração entre bot, dashboard e WhatsApp'], visual: 'bot', accent: '#a6d9af',
  },
  {
    id: 'matheus', number: '05', name: 'Matheus Jorge', category: 'Site institucional',
    description: 'Uma presença digital para advocacia, com atenção à confiança e à clareza das informações.',
    tags: ['JavaScript', 'CSS', 'PHP'],
    repo: 'https://github.com/GabrielFerreiraTelles/Matheus-Jorge',
    challenge: 'Apresentar o escritório e tornar o contato e a solicitação de cálculos jurídicos mais acessíveis.',
    solution: 'Site com áreas de atuação, perfil dos sócios e formulários dedicados a contato e cálculos trabalhistas.',
    workflow: ['Consulta às áreas de atuação', 'Solicitação de contato ou cálculo', 'Envio por formulário ou WhatsApp'],
    technicalFocus: 'Tradução de demandas de um escritório em conteúdo e formulários específicos para cada solicitação.',
    features: ['Áreas de atuação e apresentação dos sócios', 'Formulário de cálculos jurídicos trabalhistas', 'Contato por formulário e WhatsApp'], visual: 'legal', accent: '#d7b99b',
  },
  {
    id: 'remote', number: '06', name: 'Controle remoto', category: 'Aplicação desktop',
    description: 'Tela, mouse, teclado e arquivos conectando dois dispositivos em uma aplicação Python.',
    tags: ['Python', 'Sockets', 'CustomTkinter'],
    repo: 'https://github.com/GabrielFerreiraTelles/sistema-para-controle-remoto-de-outro-dispositivo-',
    challenge: 'Conectar dois computadores para visualizar a tela e interagir com outro dispositivo.',
    solution: 'Aplicação cliente-servidor com interface desktop, transmissão de tela e envio de comandos pela rede.',
    workflow: ['Conexão entre cliente e servidor', 'Transmissão de tela e comandos', 'Interação e transferência de arquivos'],
    technicalFocus: 'Comunicação por sockets e integração entre a interface desktop e as operações de rede em Python.',
    features: ['Visualização da tela e captura de screenshots', 'Controle de mouse e teclado', 'Transferência de arquivos entre dispositivos'], visual: 'remote', accent: '#8ddbd3',
  },
]

export const stack = [
  { number: '01', title: 'Back-end & APIs', description: 'Onde a lógica ganha forma.', icon: 'terminal' as const, technologies: ['Node.js', 'TypeScript', 'JavaScript', 'Python', 'Go', 'APIs REST'] },
  { number: '02', title: 'Dados & persistência', description: 'Informação bem estruturada.', icon: 'database' as const, technologies: ['PostgreSQL', 'MySQL', 'MariaDB', 'Firebase', 'Modelagem de dados'] },
  { number: '03', title: 'Interfaces web', description: 'A conexão com quem usa.', icon: 'layout' as const, technologies: ['React', 'Next.js', 'Tailwind CSS', 'HTML', 'CSS'] },
  { number: '04', title: 'Ambiente & entrega', description: 'Do ambiente local à próxima versão.', icon: 'layers' as const, technologies: ['Docker', 'Linux', 'Git', 'GitHub', 'Shell Script', 'Scrum / Kanban'] },
]
