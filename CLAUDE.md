# Portfólio do Leonardo Schwedler

Este arquivo dá ao Claude o contexto do projeto. Leia antes de mudar qualquer coisa.

## O que é

Portfólio pessoal de Leonardo Schwedler (AI Software Engineer e Full Stack, Curitiba). A página inteira imita
uma mesa do macOS: barra de menus no topo, uma janela do Terminal no centro e um Dock embaixo. O visitante
navega digitando comandos no terminal. Atrás de tudo há uma cena 3D neon em wireframe.

O texto da interface é em português do Brasil.

## Stack

- Angular 22 (componentes standalone, signals, sem zone.js, controle de fluxo `@if`/`@for`/`@switch`)
- three.js, carregado sob demanda com `import('three')` para não pesar no bundle inicial
- Sem bibliotecas de UI. CSS puro por componente, tokens em `src/styles.css`

Comandos: `npm start` (dev em http://localhost:4200), `npm run build` (saída em `dist/leonardo-portfolio/browser`).

## Estrutura

- `src/app/core/profile.data.ts`: todos os dados do currículo (experiências, stack, formação, idiomas),
  a lista de comandos visíveis (`HELP`), as perguntas sugeridas e as respostas prontas do leo-agent.
  Para mudar conteúdo, mude aqui.
- `src/app/core/services.ts`: `SceneBus` (eventos do terminal para a cena 3D), `WindowState`
  (janela minimizada ou maximizada), `Toast`, `Actions` (copiar e-mail, baixar currículo) e `Agent` (respostas prontas).
- `src/app/terminal/`: o terminal. As saídas são um array de linhas tipadas (`Line`) renderizadas por
  template, nunca por `innerHTML`.
- `src/app/neon-city/`: a cena 3D de fundo.
- `src/app/dock/`, `src/app/menu-bar/`: Dock e barra de menus.
- `public/curriculo-leonardo-schwedler.pdf`: o currículo baixado pelo Dock e pelo comando `curriculo`.

## Como deve funcionar

### Terminal
- Ao abrir: linha de "Último login", nome e cargo, e o `help`. Nada mais, a abertura deve ser limpa.
- Comandos visíveis (no `help` e nos atalhos abaixo da janela): `leo-ia`, `sobre`, `stack`, `contato`, `clear`.
  O usuário pediu explicitamente só esses seis. Não adicione outros à lista.
- O foco em IA (LLMs, RAG, agentes) aparece dentro do `sobre`. O comando `ia` continua funcionando, oculto.
- Comandos ocultos que continuam funcionando: `experiencia`, `formacao`, `idiomas`, `curriculo`, `neofetch`,
  `ls`, `cat <arquivo>`, `whoami`, `pwd`, `date`, `echo`, `exit` e o easter egg `sudo contratar`.
- Setas para cima e para baixo navegam no histórico, Tab completa, Ctrl+L limpa, Ctrl+C interrompe.
- Clicar num comando (no help ou nos atalhos) digita o comando letra por letra e executa.
- Saídas aparecem com uma animação curta: as linhas sobem e saem de um desfoque.
- A janela abre com uma animação 3D, inclina levemente seguindo o mouse e os botões funcionam:
  vermelho e amarelo minimizam para o Dock, verde maximiza.

### leo-agent (comando `leo-ia`)
- `leo-ia` (ou `claude`, `chat`, `llm`, `ai`, `agent`, `ask`) abre um modo de conversa dentro do terminal.
  O prompt muda para `◆ leo-agent ›`. `/sair` volta ao shell. `leo-ia "pergunta"` já envia a pergunta.
- A caixa de boas-vindas mostra perguntas sugeridas clicáveis.
- Enquanto pensa, mostra um indicador girando. A resposta aparece em streaming.
- As respostas são prontas, em `profile.data.ts` (`ANSWERS`), escolhidas por palavras-chave. Não há LLM nem back-end,
  por decisão do Leonardo. Para melhorar uma resposta, edite lá.

### Dock
- Ícones no estilo de apps do macOS, com ampliação ao passar o mouse: Terminal (reabre a janela, pula ao
  restaurar), LinkedIn (abre o perfil), E-mail (copia o endereço), separador, Projetos (abre um Launchpad em tela
  cheia, como o do macOS: fundo desfocado, busca no topo e grade de ícones, cada um abre o link; Esc fecha) e PDF (baixa o currículo). Os projetos ficam em `PROJECTS`
  em `profile.data.ts` (hoje vazio, mostra "Projetos em breve").
- Ao minimizar o terminal, os atalhos abaixo da janela também somem.

### Fundo 3D (neon-city)
- Inspirado no visual de cursos de programação com cenário retrô: corredor entre prédios em wireframe azul,
  pórticos de treliça sobre o corredor e piso xadrez com ladrilhos ciano que acendem.
  É uma cena original, não uma cópia de nenhum asset.
- A câmera avança devagar em loop e acompanha o mouse. Por cima há linhas de monitor CRT e vinheta.
- Cada tecla manda uma onda de luz pelo piso. Enter e perguntas ao leo-agent mandam uma onda maior
  e fazem os prédios brilharem.

### Acessibilidade e movimento
- Com `prefers-reduced-motion`, nada se move: sem animações de entrada, sem câmera andando, sem ondas.
- Foco visível em todos os controles.
- Funciona no celular: atalhos substituem a digitação e a janela ocupa a largura da tela.

## Pendências conhecidas

- LinkedIn oficial: `linkedin.com/in/leonardo-schwedler`. O currículo em PDF é gerado de HTML pelo Chrome headless, em coluna única e texto puro, para passar em filtros ATS. Se mudar o conteúdo, regere o PDF.
- O currículo não lista projetos de IA. Se o Leonardo passar projetos, adicione em `profile.data.ts`
  (seção `ia` e respostas do leo-agent).
- O PDF em `public/` contém o telefone dele. Ele sabe disso.
