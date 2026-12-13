# QA para publicação na Vercel

Data: 12/12/2026.

**Resultado: QA local aprovado para criar um Preview na Vercel.** Nenhum bloqueio de código foi encontrado nas verificações realizadas. O ambiente hospedado ainda precisa de uma checagem após o primeiro deploy.

## Verificações realizadas

Ambiente: Windows, Node.js 24.12.0, npm 11.6.2 e Chromium sem interface gráfica.

| Área | Resultado |
| --- | --- |
| Instalação limpa | `npm ci` instalou as 21 dependências em uma cópia isolada do projeto, usando os arquivos de lock e o cache local, sem reutilizar o `node_modules` do projeto. |
| Build de produção | TypeScript e Vite passaram no projeto original e na cópia com instalação limpa. |
| Testes automatizados | 17 testes passaram, incluindo quatro novos testes dos handlers da Vercel. |
| Idiomas | PT/EN, preferência após recarregar, metadados, datas e funcionamento sem acesso ao armazenamento local passaram. |
| Currículos | Os dois botões, nos dois idiomas, baixaram os PDFs corretos, com nome e conteúdo idênticos aos arquivos originais. O PDF em inglês está presente no build. |
| Projetos | Os seis projetos, diálogos, links para código, fechamento com Escape e retorno do foco passaram. |
| Carrossel | Arraste, navegação com setas, seleção, rotação, desaceleração e preferência de movimento reduzido passaram. |
| GitHub | Contribuições e commits separados, filtros, paginação, seleção de datas e recuperação por registro verificado passaram. A falha total apresenta uma mensagem, sem inventar contagens. |
| Navegação | Menu, fechamento ao selecionar uma seção ou redimensionar, restauração da rolagem, foco, link para pular o menu e navegação do calendário por teclado passaram. |
| Contato | Cópia do e-mail, mensagem traduzida e tratamento de permissão negada passaram. |
| Responsividade | Sem rolagem horizontal da página entre 320 e 2560 px. Cabeçalho sem sobreposição em dez larguras entre 320 e 1920 px nos dois idiomas. |
| Semântica básica | Um `h1`, IDs únicos, imagens com descrição, botões com nome e âncoras internas válidas. |
| Arquivos publicados | 11 recursos responderam HTTP 200 na prévia local. Os PDFs retornaram `application/pdf`. |
| Compatibilidade de caminhos | 41 imports relativos de produção resolveram com a mesma capitalização dos arquivos, necessária no Linux. |
| Metadados da Vercel | Build adicional com domínio de teste gerou imagem social absoluta, canonical e `og:url` corretos, em uma pasta separada do `dist/` principal. |
| Dados privados | JavaScript do cliente sem token do GitHub. Testes confirmaram exclusão de nomes de repositórios privados e respostas de erro genéricas. |
| Erros de JavaScript | Nenhum erro de execução nos cenários de navegador aprovados. |

Os testes de navegador usaram registros conhecidos do GitHub para manter os resultados reproduzíveis e simular indisponibilidade. Os arquivos estáticos e downloads foram servidos pelo build real de produção via HTTP.

## Ajustes desta revisão

- Node.js fixado em `24.x` no `package.json` e no lockfile, correspondente à versão principal validada. A Vercel permite selecionar essa versão pelo campo `engines.node`. [Documentação de versões do Node.js](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions).
- Criado `server/api.test.mjs` para verificar os handlers: respostas, métodos HTTP, cache, indisponibilidade, dados inválidos e proteção dos dados privados.
- Criado `.vercelignore` para excluir capturas, cópias de QA, caches, builds locais, logs e arquivos de ambiente do envio pela CLI. As fontes, funções, dados públicos e o PDF em inglês permanecem disponíveis. [Documentação de exclusões da Vercel](https://vercel.com/docs/deployments/vercel-ignore).

## Comportamento observado do GitHub

A primeira consulta pública real, executada fora da restrição de rede do sandbox e sem credenciais, retornou 11 repositórios e 56 commits públicos. Em uma consulta posterior, o GitHub respondeu HTTP 403 com `x-ratelimit-remaining: 0`. O handler de perfil retornou HTTP 503; o navegador continuou apresentando o registro verificado, como previsto.

O `GITHUB_TOKEN` continua opcional. Configure-o no servidor da Vercel para sincronizar o calendário autorizado que inclui atividade privada. Sem ele, esse calendário usa o registro verificado, com a data visível. Não use prefixo `VITE_` no token.

## Preparação do deploy

| Configuração | Valor |
| --- | --- |
| Root Directory | Pasta que contém `package.json` e `vercel.json` |
| Framework | Vite |
| Node.js | 24.x |
| Build | `npm run build` |
| Output | `dist` |
| Variáveis obrigatórias | Nenhuma |

Os endpoints ficam em `api/` na raiz, conforme o suporte da Vercel a funções em projetos Vite. Envie o projeto completo, incluindo `server/` e `public/`. [Documentação de Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite).

Para publicação por Git, inclua todos os arquivos novos no commit, especialmente `Gabriel_Ferreira_Telles_Resume.pdf`, `src/Language.tsx` e `src/translations.ts`. O build remoto depende deles. Inclua também os testes, este relatório e `.vercelignore`.

## Verificação após criar o Preview

Abra a URL publicada, alterne PT/EN, baixe os dois currículos e confira o painel do GitHub. Valide também `/api/github-activity` e `/api/github-profile`, considerando o tratamento de limite da API descrito acima.

Esta revisão não executou `vercel build` nem criou um deployment: a CLI não está instalada e o diretório não está vinculado a um projeto Vercel. Domínio, configuração da conta e execução das funções hospedadas serão confirmados no Preview. A cobertura de navegador desta revisão foi em Chromium.
