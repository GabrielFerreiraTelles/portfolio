# QA para publicação na Vercel

## Trilha visual da trajetória — 15/12/2026

**Resultado: build e verificação local em Chromium e WebKit aprovados.** A trilha substitui a apresentação anterior por quatro estações conectadas, preservando datas e detalhes existentes.

| Verificação | Resultado |
| --- | --- |
| Responsividade | Nove larguras entre 320 e 2560 px, PT/EN e painéis abertos/fechados: 36 combinações por motor, 72 no total. Sem transbordamento de textos ou alvos menores que 44 px. |
| Percurso | Etec e Freelancer na primeira fileira; UNAERP e Orpheus na segunda, seguindo a curva e as setas. Abaixo de 761 px, quatro estações verticais na ordem do HTML. |
| Conexões | Curva continua ligada à estação seguinte quando os detalhes da primeira fileira são expandidos. |
| Leitura | Texto ampliado a 200% em 320, 375, 768 e 1440 px nos dois idiomas, sem transbordamento nos elementos verificados. |
| Interação | Detalhes nativos abrem e fecham com Enter; foco visível. Contatos apontam para o e-mail e LinkedIn configurados. |
| Conteúdo | Datas conhecidas preservadas, data do freelancer traduzida para inglês e graduação identificada como cursando, em paralelo aos projetos. |
| Execução | Build aprovado e nenhum erro de JavaScript durante os cenários da trilha. |

Durante o QA, foram corrigidas a compressão do texto do convite em telas pequenas e a correspondência da chave de tradução da data do freelancer. Verificação com arquivos do build via HTTP local, respostas verificadas locais das APIs e fontes de sistema; não inclui deploy ou teste em dispositivos físicos.

## QA aprofundado do Perfil em 30 segundos — 15/12/2026

**Resultado: aprovado no ambiente local após duas correções.**

Correções aplicadas:

- **Retorno do foco:** o WebKit não devolvia o foco ao botão de origem depois de fechar o projeto. A abertura agora registra o botão acionado, e o fechamento restaura seu foco explicitamente, sem forçar rolagem. A mesma rotina atende o perfil e o carrossel.
- **Idioma do selo técnico:** o selo de tecnologias usa `REST APIs` em inglês e `APIs REST` em português.

| Área | Resultado |
| --- | --- |
| Navegadores | Chromium 158.0.8127.18 e WebKit 27.2, em execução sem interface gráfica. |
| Responsividade | 17 larguras entre 320 e 2560 px, três áreas, PT/EN e evidências abertas/fechadas: 204 combinações por motor. Sem cortes horizontais, textos excedendo seus blocos ou alvos visíveis menores que 44 px. |
| Texto ampliado | Tamanho raiz de 32 px, equivalente a 200% do padrão, a 320, 844 e 1280 px; três áreas e dois idiomas. Sem transbordamento no bloco. A largura de 844 px foi testada com altura de 390 px para paisagem. |
| Entrada no bloco | O atalho da abertura chega a `#perfil` sem deixar o conteúdo sob o cabeçalho fixo. |
| Seleção | Enter, Espaço e clique atualizam a seleção exclusiva, contribuição, projeto, status e presença do repositório. |
| Projetos | Os três projetos do perfil abrem corretamente. Escape e botão de fechar funcionam; foco e rolagem são restaurados. Os seis projetos do carrossel também passaram na verificação de regressão em PT/EN, mobile e desktop. |
| Teclado e semântica | Grupo identificado, `aria-pressed`, `aria-controls`, região de anúncio, IDs únicos, foco visível e painéis nativos verificados. Conteúdo fechado fica fora da navegação. |
| PDFs | Download real nos dois motores e idiomas: HTTP 200, `application/pdf`, nome esperado e SHA-256 idêntico ao original. |
| Contatos | Assunto do e-mail acompanha a área; links externos usam HTTPS e `noreferrer`. Não foram enviados e-mails ou mensagens. |
| Idiomas | Troca de idioma mantém a área selecionada; preferência de idioma permanece após recarregar. |
| Recuperação | Perfil utilizável por toque com movimento habilitado, APIs retornando 503 e acesso ao armazenamento local bloqueado. |
| Execução e build | Sem erros de JavaScript ou recursos HTTP locais com falha nos cenários normais. Build, 17 testes existentes e verificações de diff aprovados. |

Escopo: arquivos do build servidos por HTTP local, respostas verificadas locais para o GitHub e um cenário isolado de erro 503. Fontes externas foram bloqueadas para testar a alternativa do sistema; a fonte remota e os destinos externos não foram validados nesta rodada. Firefox não iniciou devido a restrição de acesso ao registro do Windows neste ambiente. O teste de WebKit não equivale a testar Safari em um aparelho real. Neste WebKit, Tab pula links nativos também em uma página de controle independente; os painéis foram testados por teclado e os links por foco explícito. Nenhum deploy foi realizado.

## Atualização da apresentação para recrutadores — 15/12/2026

Build de produção e 17 testes existentes aprovados. A verificação em Chromium usou os arquivos do build e respostas locais verificadas para as APIs do GitHub; não valida a disponibilidade atual de serviços externos nem uma publicação na Vercel.

| Área alterada | Verificação |
| --- | --- |
| Perfil em 30 segundos | Os três caminhos atualizam projeto, seleção acessível e assunto do e-mail. A navegação da abertura aponta para o bloco. |
| Currículos | Os dois idiomas apontam para PDFs presentes no build e com assinatura de arquivo válida. |
| Leitura técnica | Os seis projetos abrem os painéis por teclado em PT/EN, a 375 e 1440 px. Cada painel contém três etapas e o contato inclui o projeto correspondente. |
| Diálogos | Escape fecha e o foco retorna ao botão de origem. Os painéis técnicos iniciam fechados ao trocar de projeto. |
| Evidências do portfólio | Painel nativo abre por teclado. Os quatro links apontam para arquivos existentes na branch `master` do repositório configurado. |
| Leitura e interação | Bloco de perfil com evidências abertas sem corte horizontal entre 320 e 1440 px, nos dois idiomas. Links e botões do bloco têm pelo menos 44 px de altura. |
| Execução | Nenhum erro de JavaScript nos cenários verificados; `git diff --check` aprovado. |

## Verificação anterior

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
