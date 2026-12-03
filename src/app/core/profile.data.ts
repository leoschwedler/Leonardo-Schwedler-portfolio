/** Dados do portfólio. Tudo o que aparece no terminal sai daqui. */

export const NAME = 'Leonardo Schwedler';
export const ROLE = 'AI Software Engineer, Full Stack';
export const HEADLINE =
  'AI Software Engineer | Fullstack Software Engineer | Spring Boot, Angular & TypeScript | AWS, Docker & Microservices | LLMs, RAG & AI Agents';
export const EMAIL = 'leonardoschwedler@gmail.com';
export const LINKEDIN_URL = 'https://www.linkedin.com/in/leonardo-schwedler/';
export const LINKEDIN_LABEL = 'linkedin.com/in/leonardo-schwedler';
export const LOCATION = 'Curitiba, PR';
export const AVAILABILITY = 'remoto, híbrido ou presencial em Curitiba';
export const CV_FILE = 'curriculo-leonardo-schwedler.pdf';

export interface Job {
  role: string;
  company: string;
  place: string;
  period: string;
  items: string[];
  tech: string;
}

export const JOBS: Job[] = [
  {
    role: 'Desenvolvedor Full Stack',
    company: 'KSC Brasil Technologies Ltda',
    place: 'Curitiba, PR',
    period: '02/2026 – atual',
    items: [
      'Construí funcionalidades e interfaces web com React, TypeScript e JavaScript, integradas ao back-end.',
      'Automatizei o deploy, antes totalmente manual, com um script em PowerShell que identifica os arquivos alterados no SVN, monta o pacote, conecta ao servidor via WinSCP, faz backup da versão atual e publica a nova, com rollback garantido.',
      'Introduzi testes unitários com JUnit e Mockito em um sistema sem cobertura de testes, reduzindo regressões.',
      'Implementei injeção de dependência com Google Guice, reduzindo o acoplamento e viabilizando testes com mocks.',
    ],
    tech: 'Java, Spring Boot, React, TypeScript, JavaScript, SQL, JUnit, Mockito, Google Guice, PowerShell, SVN, WinSCP',
  },
  {
    role: 'Desenvolvedor Mobile',
    company: 'Ibra Consulting s.r.l.',
    place: 'Turim, Itália',
    period: '09/2024 – 08/2025',
    items: [
      'Intesa Sanpaolo: desenvolvi o fluxo de onboarding de novos clientes no app Android, integrado às APIs REST do banco.',
      'Estruturei o módulo em arquitetura MVI, com componentes modulares e desacoplados.',
      'Divitech: desenvolvi o app de venda de bilhetes ferroviários offline-first, com sincronização posterior, adaptado a terminais com impressora integrada.',
      'Participei da versão web do sistema de bilhetes com React e Docker, implementando o token de compra que conecta a venda ao back-end.',
      'Atuei em equipe internacional, com comunicação diária em italiano.',
    ],
    tech: 'Kotlin, Android, Jetpack Compose, MVI, APIs REST, React, Docker',
  },
  {
    role: 'Desenvolvedor Android',
    company: 'Foursys',
    place: 'Curitiba, PR',
    period: '01/2021 – 01/2023',
    items: [
      'Banco Next (Bradesco): desenvolvi a jornada de contratação de empréstimo e crédito pessoal, do formulário à integração com as APIs REST do banco.',
      'Implementei o tratamento de chamadas assíncronas, mantendo a interface responsiva durante as consultas de crédito.',
      'Otimizei a jornada com o time de UX/UI, contribuindo para o aumento da conversão nas solicitações de crédito.',
      'Garanti a qualidade com testes unitários, code review e ajustes de performance, em arquitetura MVVM.',
    ],
    tech: 'Kotlin, Android, MVVM, Coroutines, Retrofit, APIs REST, testes unitários',
  },
];

export const STACK: [string, string[]][] = [
  ['ia', ['LLMs', 'RAG', 'Agentes de IA']],
  ['backend', ['Java', 'Python', 'Spring Boot', 'APIs REST', 'Microsserviços', 'RabbitMQ']],
  ['frontend', ['Angular', 'React', 'TypeScript', 'JavaScript', 'HTML', 'CSS']],
  ['dados', ['PostgreSQL', 'MySQL', 'SQL']],
  ['testes', ['JUnit', 'Mockito', 'code review', 'SOLID']],
  ['devops', ['AWS', 'Docker', 'Docker Compose', 'GitHub Actions', 'PowerShell', 'Git', 'SVN']],
  ['arquitetura', ['Clean Architecture', 'MVC', 'MVVM', 'MVI']],
  ['mobile', ['Kotlin', 'Jetpack Compose', 'Coroutines', 'Hilt', 'Retrofit', 'Ktor', 'Room', 'Flutter']],
];

export const EDUCATION = [
  { course: 'Bacharelado em Engenharia de Software', where: 'Universidade Positivo, 2025 – 2028 (em andamento)' },
  { course: 'Tecnólogo em Análise e Desenvolvimento de Sistemas', where: 'Grupo Educacional Opet, 2020 – 2022' },
];

export const COURSES = [
  'Treinamento de Formação Android',
  'Curso Completo de Kotlin para Android',
  'Lógica de Programação com Dart',
];

export const LANGUAGES = [
  { name: 'português', level: 'nativo', filled: 10, note: '' },
  { name: 'italiano', level: 'profissional', filled: 8, note: 'trabalhei em Turim' },
  { name: 'inglês', level: 'intermediário', filled: 5, note: 'leitura técnica' },
];

/** Comandos listados no help e nos atalhos. Os demais funcionam, mas ficam ocultos. */
export const HELP: { cmd: string; desc: string; highlight?: boolean }[] = [
  { cmd: 'leo-ia', desc: 'converse com uma IA sobre a minha carreira', highlight: true },
  { cmd: 'sobre', desc: 'quem eu sou e o que faço' },
  { cmd: 'stack', desc: 'tecnologias que uso' },
  { cmd: 'contato', desc: 'e-mail e LinkedIn' },
  { cmd: 'clear', desc: 'limpa a tela' },
];

export const SUGGESTIONS = [
  'Quais bancos ele já atendeu?',
  'Ele trabalha com Spring Boot e Angular?',
  'Qual a experiência dele com IA?',
  'Como ele leva IA para produção?',
  'Ele já trabalhou fora do Brasil?',
  'Como falo com ele?',
];

/** Respostas prontas do leo-agent, escolhidas por palavras-chave. */
const ANSWERS: [RegExp, string][] = [
  [/sal[aá]ri|pretens|remunera/i, `Não tenho a pretensão salarial do Leonardo aqui. O melhor é perguntar direto para ele pelo e-mail ${EMAIL}.`],
  [/\brag\b|embedding|vetor|vector|busca sem/i, `Em **RAG**, a ideia é dividir documentos em trechos, gerar embeddings, buscar o contexto mais relevante e entregar ao modelo uma resposta com fonte. A força do Leonardo está na engenharia em volta: API em **Spring Boot**, banco de dados, testes e deploy. Detalhes de projetos específicos, o melhor é perguntar a ele: ${EMAIL}.`],
  [/agente|agent|tool|ferramenta|function call/i, `Em **agentes de IA**, o foco do Leonardo é o modelo chamar APIs internas para executar tarefas de verdade, com **limites claros de permissão**, validação das entradas e logs de cada chamada. É o mesmo cuidado que ele aplica em integrações bancárias: o sistema nunca confia cegamente na saída do modelo.`],
  [/\bia\b|\bai\b|intelig|llm|gpt|claude|modelo|produ[cç][aã]o/i, `IA aplicada é o foco atual do Leonardo: **LLMs, RAG e agentes de IA**, construídos sobre uma base sólida de engenharia em **Java, Spring Boot e TypeScript**.\n- **LLMs**: integração com APIs de modelos em serviços Spring Boot, com validação das respostas e controle de custo.\n- **RAG**: busca de contexto em documentos para respostas com fonte.\n- **Agentes**: modelos que chamam APIs internas, com permissões limitadas.\nO diferencial dele é levar IA para produção com a disciplina de quem já entregou sistemas bancários: testes, arquitetura limpa e deploy automatizado. Este próprio leo-agent é um exemplo. Quer ver mais? Escreva para ele: ${EMAIL}.`],
  [/banco|bradesco|next|intesa|financ|fintech/i, 'Ele já atuou para dois bancos:\n- **Banco Next (Bradesco)**, na Foursys (2021 a 2023): jornada de contratação de empréstimo e crédito pessoal no app.\n- **Intesa Sanpaolo**, na Ibra Consulting em Turim (2024 a 2025): onboarding de novos clientes no app Android.'],
  [/it[aá]lia|turim|torino|exterior|internacional|fora do brasil/i, 'Sim. De 09/2024 a 08/2025 o Leonardo trabalhou em **Turim, na Itália**, pela Ibra Consulting, em projetos para o Intesa Sanpaolo e a startup Divitech, com comunicação diária em italiano.'],
  [/ingl[eê]s|english|italiano|idioma|l[ií]ngua/i, 'Ele fala **português** (nativo), **italiano** em nível profissional, por ter trabalhado na Itália, e **inglês** intermediário, voltado à leitura técnica.'],
  [/spring|java|back.?end|api|microsservi|rabbit/i, 'No back-end o Leonardo desenvolve **APIs REST com Java e Spring Boot**, integradas a PostgreSQL e MySQL, com testes em JUnit e Mockito. Também usa RabbitMQ, Clean Architecture, SOLID e injeção de dependência (incluindo Google Guice).'],
  [/angular|react|front|typescript|javascript|interface/i, 'No front-end ele trabalha com **TypeScript e JavaScript**. Usa React no trabalho atual na KSC e na versão web do sistema de bilhetes da Divitech, e Angular aparece no título do LinkedIn dele.'],
  [/docker|aws|devops|\bci\b|\bcd\b|deploy|cloud|powershell/i, 'Ele usa **Docker, Docker Compose, AWS e GitHub Actions**. Na KSC automatizou um deploy que era manual: um script PowerShell detecta mudanças no SVN, monta o pacote, publica via WinSCP e faz backup com rollback garantido.'],
  [/mobile|android|kotlin|flutter|\bapp\b/i, 'Antes do foco em web e IA, o Leonardo fez vários apps Android em **Kotlin** (Jetpack Compose, Coroutines, Hilt, Retrofit, Room), como os do Banco Next e do Intesa Sanpaolo, e conhece Flutter.'],
  [/forma|faculdade|gradua|estud|curso|universidade/i, 'Ele cursa **Engenharia de Software** na Universidade Positivo (2025 a 2028) e é tecnólogo em **Análise e Desenvolvimento de Sistemas** pela Opet (2020 a 2022).'],
  [/dispon|remoto|h[ií]brido|presencial|mora|onde|curitiba|mudar/i, 'O Leonardo mora em **Curitiba, PR** e está disponível para trabalho **remoto, híbrido ou presencial** em Curitiba.'],
  [/contato|e-?mail|\bfal[aoe]r?\b|contrat|entrevista|linkedin|reach|contact/i, `Você pode falar com ele pelo e-mail **${EMAIL}** ou pelo LinkedIn (${LINKEDIN_LABEL}). Também dá para baixar o currículo com o comando curriculo.`],
  [/experi|anos|tempo|carreira|quem|resum|sobre/i, 'O Leonardo é **AI Software Engineer e Full Stack**, com mais de 3 anos em sistemas para bancos e fintechs no Brasil e na Itália. Hoje está na KSC Brasil Technologies, com Java, Spring Boot, React e TypeScript, e foca em LLMs, RAG e agentes de IA.'],
];

export function answer(question: string): string {
  const hit = ANSWERS.find(([re]) => re.test(question));
  return hit
    ? hit[1]
    : `Não tenho essa informação nas respostas prontas. Tente perguntar sobre experiência, bancos, stack, IA, idiomas, formação ou disponibilidade. Ou fale direto com ele: ${EMAIL}.`;
}

export interface Project {
  name: string;
  url: string;
  /** Emoji ou texto curto mostrado no ícone. */
  icon: string;
  /** Cor de fundo do ícone (qualquer cor CSS). */
  color: string;
  /** Opcional: caminho de uma imagem em public/ (ex.: 'projetos/meu-app.png'). Substitui o emoji. */
  image?: string;
}

/**
 * Projetos que aparecem no menu "Projetos" do Dock.
 * Ainda vazio. Para adicionar, inclua um item, por exemplo:
 * { name: 'Meu app', url: 'https://github.com/leoschwedler/meu-app', icon: '🚀', color: '#2E93F0' }
 */
export const PROJECTS: Project[] = [];
