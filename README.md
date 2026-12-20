# Gabriel Ferreira Telles — Portfólio

Portfólio em português e inglês com React, TypeScript e Vite. Carrossel cilíndrico contínuo, grade de projetos com filtros e painel de atividade do GitHub.

## Executar

Node.js 24.x, fixado em `package.json` para manter o ambiente local e a Vercel na mesma versão principal.

```bash
npm ci
npm run dev
```

O endereço padrão é http://localhost:5173. O servidor Vite também atende `/api/github-activity` durante o desenvolvimento e a prévia.

```bash
npm test
npm run build
npm run preview
```

O build valida os tipos e gera `dist/`. Os testes verificam agregação dos commits por repositório, datas em São Paulo, validação do calendário, paginação, respostas parciais e falhas da API. A cobertura dos handlers da Vercel inclui cache, métodos HTTP e proteção dos dados privados.

Os resultados e os passos finais de publicação estão no [relatório de QA para Vercel](QA_VERCEL.md).

## Projetos selecionados

A seleção está em `src/data.ts`. O carrossel abre por padrão e segue a ordem do arquivo. A grade é uma visualização alternativa com filtros por categoria e destaca Observer e Mercado Livre Promos na primeira linha:

1. Observer.
2. VRJ Energia Solar (`vrj-site`).
3. neexTI — site institucional (`neexTI`).
4. Mercado Livre Promos (`bot_grupo_promo_MercadoLivre`).
5. Matheus Jorge (`Matheus-Jorge`).
6. Controle remoto (`sistema-para-controle-remoto-de-outro-dispositivo-`).

As descrições dos projetos públicos foram verificadas nos respectivos repositórios. O Observer mantém a apresentação existente: nenhum repositório público com esse nome foi encontrado na consulta de 10/12/2026.

As artes são estudos visuais originais em HTML/CSS, identificados como representações conceituais. Os projetos abrem em um diálogo dentro do portfólio, com arte, desafio, solução, funcionalidades e link para o código quando disponível. Não há demonstração ao vivo de aplicações que dependem de seus próprios servidores.

## Carrossel, animações e acessibilidade

- Cilindro 3D que ocupa a largura inteira da tela, com projetos repetidos para rotação contínua.
- Geometria ajustada à largura disponível, sem duplicar a seleção de seis projetos na navegação acessível.
- Arraste com mouse ou toque, botões anterior/próximo, pausa manual e seleção direta pelo nome.
- Rotação nativa sem reconstruir os cards a cada quadro. O mouse sobre o carrossel reduz a velocidade para 22%. A rotação pausa enquanto um card tem foco, enquanto um diálogo ou menu está aberto e quando o carrossel ou a aba fica fora de vista.
- Digitação em passos dentro das palavras, com um observador compartilhado e sem criar um elemento por letra. As dimensões são reservadas para evitar saltos; o texto completo permanece disponível para leitores de tela. Os efeitos são removidos depois da primeira entrada.
- Preferência de movimento reduzido respeitada. O botão de animações no cabeçalho salva a escolha localmente.
- Menu móvel com Escape e foco contido; diálogo nativo com retorno do foco à origem.
- Link para pular navegação, foco visível, tabela semântica, calendário navegável com setas, Home e End.
- Contato por `mailto:` e botão para copiar o e-mail.

## Atividade do GitHub

O painel apresenta duas visões explicitamente separadas:

| Visão | Conteúdo | Registro verificado em 10/12/2026 |
| --- | --- | --- |
| Contribuições do perfil | Calendário oficial, incluindo a atividade privada e em organizações, de forma agregada | 377 contribuições em 111 dias ativos |
| Commits públicos detalhados | Busca por commits públicos associados ao usuário nas branches padrão | 52 commits em 22 dias ativos |

Contribuições incluem commits, pull requests, issues e outras ações reconhecidas pelo GitHub. A contagem de commits públicos representa um recorte, e não deve substituir o calendário completo. O screenshot do usuário mostrava 375 contribuições; a consulta autenticada durante esta atualização já mostrava 377. O registro contém cada data e quantidade extraídas do calendário oficial, cuja soma foi validada contra o total do perfil. As intensidades também seguem os níveis oficiais do GitHub.

O calendário preserva as semanas visíveis do perfil, de 07/12/2025 a 10/12/2026 neste registro (369 dias, incluindo o início da primeira semana). Os controles de 30 e 90 dias recortam esse calendário. A opção de 12 meses exibe o período integral do perfil. A busca de commits públicos usa seu próprio intervalo de 365 dias e agrupa as datas no fuso de São Paulo; o calendário de contribuições mantém as datas oficiais do GitHub.

Ambas as visões oferecem calendário, métricas, seleção de data, tabela paginada e opção para incluir dias sem atividade. Os detalhes da atividade privada são apresentados como totais agregados; os links de cada dia remetem ao próprio GitHub. Somente a aba de commits públicos lista os repositórios públicos encontrados pela busca.

### Fonte e sincronização

- O endpoint de atividade usa a versão 2 do contrato, com os campos separados `contributions` e `publicCommits`.
- O calendário é consultado pela API GraphQL oficial, com autenticação da própria conta. A busca pública continua pela API REST.
- Sem credencial, com falha de rede ou com acesso insuficiente, o painel mantém o registro completo verificado em `public/github-activity.json`, com a data da verificação visível. Uma consulta limitada não pode trocar silenciosamente 377 contribuições por 52 commits ou por um calendário público incompleto.
- Para atualizar automaticamente a atividade privada, configure `GITHUB_TOKEN` em `.env.local` ou nas variáveis da Vercel, com acesso de leitura aos projetos relevantes, incluindo os da Orpheus. A credencial fica no servidor. Nunca use prefixo `VITE_` nesse token.
- O servidor entrega somente contagens diárias de contribuições privadas. O contrato não inclui nomes de repositórios privados, código ou credenciais. Não foi alterada nenhuma configuração de privacidade do GitHub.
- O cache de atividade dura 30 minutos. O status de cada visão distingue dado sincronizado de registro verificado; um timestamp de consulta não substitui a data do registro utilizado.
- Se uma atualização falhar, o painel mantém os dados mais recentes já carregados. Novos registros de commits usam o identificador completo do repositório, incluindo o proprietário. Registros antigos exibem o nome armazenado quando o proprietário é desconhecido.

O perfil público e as linguagens são consultados por `/api/github-profile`, com um registro verificado em `public/github-profile.json`. São 11 repositórios públicos na consulta de 10/12/2026. A distribuição é baseada na linguagem principal de cada repositório público, com itens sem classificação e amostras limitadas identificados.

Os formatadores e rótulos de datas do calendário são reutilizados para evitar centenas de formatações internacionais a cada atualização da interface.

## Tecnologias e download do currículo

A seção de stack agrupa as tecnologias e práticas do currículo em quatro áreas: back-end e APIs, dados e persistência, interfaces web, ambiente e entrega.

O currículo original em português está em `public/curriculo-gabriel-telles.pdf`, disponível para download no início e no contato. O arquivo de 97.401 bytes foi copiado sem modificar o conteúdo, com igualdade de SHA-256 confirmada em relação ao original local. O nome oferecido no download é `Gabriel_Ferreira_Telles_Curriculo.pdf`.

O seletor PT/EN no cabeçalho traduz as seções, os detalhes dos projetos, o painel do GitHub e seus rótulos de acessibilidade. Português é o idioma inicial, e a preferência fica salva em `localStorage`. Datas, números e o atributo `lang` acompanham a escolha. Os textos estão centralizados em `src/translations.ts`, com o estado compartilhado em `src/Language.tsx`.

Em inglês, os dois botões de download oferecem `Gabriel_Ferreira_Telles_Resume.pdf`, importado diretamente da raiz do projeto e incluído pelo Vite no build de produção. Em português, oferecem o currículo original. Os PDFs não têm seu conteúdo alterado.

## Publicar na Vercel

Importe o repositório e utilize:

| Configuração | Valor |
| --- | --- |
| Framework | Vite |
| Build | `npm run build` |
| Output | `dist` |
| Node.js | 24.x |
| Variáveis obrigatórias | Nenhuma |
| Sincronização do calendário completo | `GITHUB_TOKEN`, somente no servidor |

`vercel.json` configura os cabeçalhos e a função de atividade. A pasta `api/` deve ser enviada junto com `server/` e os demais arquivos do projeto para a atualização automática funcionar. Em hospedagem apenas estática, a página usa o registro salvo.

## Arquivos principais

| Arquivo | Responsabilidade |
| --- | --- |
| `src/data.ts` | Perfil, projetos, links e tecnologias |
| `src/App.tsx` | Seções, navegação e visualização dos projetos |
| `src/components/ProjectCarousel.tsx` | Cilindro 3D, arraste e controles |
| `src/components/ProjectVisual.tsx` | Artes conceituais dos projetos |
| `src/components/Projects.tsx` | Galeria, filtros e escolha do modo de visualização |
| `src/components/Motion.tsx` | Digitação, entrada de conteúdo e preferências de animação |
| `src/components/GitHubActivity.tsx` | Métricas, calendário e tabela diária |
| `src/components/GitHubProfile.tsx` | Repositórios públicos e linguagens predominantes |
| `src/components/Career.tsx` | Apresentação profissional, formação e trajetória |
| `server/github-dashboard.mjs` | Calendário oficial, autenticação e proteção de cobertura |
| `server/github-activity.mjs` | Consulta, agregação e cache do GitHub |
| `api/github-activity.mjs` | Endpoint para a Vercel |
| `api/github-profile.mjs` | Perfil público e distribuição de linguagens |
| `public/github-activity.json` | Calendário completo verificado e recorte público separados |
| `src/styles.css` | Identidade visual e responsividade |

## Apresentação profissional

Logo após a abertura, o bloco **Meu perfil em 30 segundos** conecta três áreas de atuação a projetos concretos: back-end e integrações (Observer), automação (Mercado Livre Promos) e aplicações web (VRJ Energia Solar). A seleção atualiza a contribuição apresentada, o projeto e o assunto do contato por e-mail. Repositórios públicos ficam acessíveis diretamente quando disponíveis. O bloco também oferece currículo no idioma selecionado e LinkedIn.

O painel expansível **Este portfólio também tem engenharia por trás** apresenta quatro exemplos da própria aplicação, com links para os arquivos no repositório: separação das métricas de atividade, preservação do registro verificado em falhas, proteção da atividade privada e testes dos handlers.

Os seis projetos incluem uma leitura expansível **Por dentro da solução**, com fluxo em três etapas e competências em contexto. Esses textos ficam em `workflow` e `technicalFocus`, em `src/data.ts`, e descrevem as funcionalidades já apresentadas. Cada diálogo também permite iniciar uma conversa com o nome do projeto no assunto do e-mail. O Observer mantém o status de desenvolvimento.

Componentes: `RecruiterSnapshot.tsx`, `PortfolioEvidence.tsx` e `ProjectEngineering.tsx`, em `src/components/`. Os painéis usam `details`/`summary` nativos, foco visível e textos em português e inglês.

A página destaca atuação full stack com foco em Node.js/TypeScript, projetos em diferentes contextos de negócio e participação nas etapas de desenvolvimento. A trajetória inclui o técnico na Etec (2023–2025), o trabalho freelancer desde outubro de 2025, Engenharia de Software na UNAERP (2026–2029, em curso) e a atuação atual como cofundador da Orpheus, uma parceria entre dois desenvolvedores para projetos freelancer. A data de fundação da Orpheus não foi inferida.

A seção **Minha trajetória** apresenta essas quatro etapas como estações de um caminho conectado: Etec → Freelancer → UNAERP → Orpheus. No desktop, o percurso faz uma curva entre duas fileiras, com setas e numeração; até 760 px, vira uma trilha vertical. A ordem no HTML permanece cronológica. A Orpheus recebe destaque visual de etapa atual, e o texto explica que graduação e projetos seguem em paralelo. Cada estação preserva os detalhes em um painel nativo expansível. As conexões em CSS acompanham o tamanho dos cards, inclusive quando os detalhes são abertos. A seção termina com contato sobre oportunidades e acesso ao LinkedIn.

Idiomas: português nativo e inglês intermediário B1, conforme o README público do perfil. Links de contato específicos para oportunidades profissionais facilitam a conversa com recrutadores. Os metadados e os dados estruturados da página refletem essa apresentação, sem inventar resultados comerciais ou senioridade.

## Verificação de fluidez

Na comparação de estrutura no mesmo navegador de teste, a página passou de 6.856 para 2.128 elementos, e o carrossel de 3.084 para 681 elementos. Os 4.575 elementos individuais usados para letras foram removidos, mantendo o efeito de digitação por palavras. A rotação usa a Web Animations API; o JavaScript sincroniza apenas a seleção e a acessibilidade, além das interações do usuário.

Os testes de navegador cobrem movimento contínuo durante hover e prévias, desaceleração gradual, controles, arraste, foco, preferência de movimento reduzido, dados públicos e larguras de 320 a 2.560 px. Medidas sintéticas em navegador sem interface ajudam a comparar versões, sem prometer uma taxa de quadros em qualquer dispositivo.

Documentação de referência: [Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite), [runtime Node.js](https://vercel.com/docs/functions/configuring-functions/runtime), [duração das funções](https://vercel.com/docs/functions/configuring-functions/duration) e [busca de commits no GitHub](https://docs.github.com/en/rest/search/search#search-commits).
