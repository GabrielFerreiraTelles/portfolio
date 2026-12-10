# Gabriel Ferreira Telles — Portfólio

Portfólio em português com React, TypeScript e Vite. Visual escuro, carrossel cilíndrico em 3D e atividade pública real do GitHub.

## Executar

Node.js 22.12+ ou 24 LTS.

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

O build valida os tipos e gera `dist/`. Os testes verificam agregação dos commits, datas em São Paulo, paginação, respostas parciais e falhas da API.

## Projetos selecionados

A seleção está em `src/data.ts`, nesta ordem:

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
- Arraste com mouse ou toque, botões anterior/próximo e seleção direta pelo nome.
- Rotação nativa contínua, sem reconstruir os cards a cada quadro. Hover, foco, diálogo ou menu aberto reduzem gradualmente a velocidade para 22%, mantendo o movimento. Superfícies fora da tela e abas ocultas economizam processamento.
- Digitação em passos dentro das palavras, com um observador compartilhado e sem criar um elemento por letra. As dimensões são reservadas para evitar saltos; o texto completo permanece disponível para leitores de tela. Os efeitos são removidos depois da primeira entrada.
- Preferência de movimento reduzido respeitada. O botão de animações no cabeçalho salva a escolha localmente.
- Menu móvel com Escape e foco contido; diálogo nativo com retorno do foco à origem.
- Link para pular navegação, foco visível, tabela semântica, calendário navegável com setas, Home e End.
- Contato por `mailto:` e botão para copiar o e-mail.

## Atividade do GitHub

`api/github-activity.mjs` consulta a busca de commits do GitHub, exclusivamente por `author:GabrielFerreiraTelles is:public`, nas branches padrão. Isso evita confundir commits com o total de contribuições (que também inclui issues e pull requests).

O painel oferece:

- Períodos de 30 dias, 90 dias e 12 meses (365 dias).
- Quantidade de commits, dias ativos, maior sequência de dias e pico diário.
- Calendário de intensidade, seleção de uma data e tabela paginada com os repositórios de cada dia.
- Opção para mostrar também dias sem commits.
- Data da última atualização, origem e indicação explícita de resultados parciais.

O dia corresponde à data de commit no fuso `America/Sao_Paulo`. SHAs repetidos são contados uma vez. Commits privados, de outras branches ou não associados ao usuário pelo GitHub não entram na contagem; o resultado pode diferir do gráfico geral de contribuições do perfil.

O resumo de perfil consulta `/api/github-profile` e usa também um registro público verificado em `public/github-profile.json`. Exibe a quantidade de repositórios públicos (11 na consulta de 10/12/2026) e a distribuição pela linguagem principal de cada repositório. Repositórios sem linguagem identificada são sinalizados; uma amostra limitada aparece como parcial. Essa distribuição descreve os repositórios, sem atribuir níveis de habilidade às linguagens.

Os formatadores e rótulos de datas do calendário são reutilizados. O painel não refaz centenas de formatações internacionais a cada mudança de foco ou de seção.

O servidor guarda a consulta por 30 minutos e usa cache de borda na Vercel. A busca pagina até 1.000 resultados; respostas incompletas, interrupções e esse limite são sinalizados como dados parciais. A indexação do GitHub pode atrasar a exibição de novos commits.

Se a API estiver indisponível, a interface carrega `public/github-activity.json`, um registro real verificado em 10/12/2026: **52 commits, 22 dias ativos, 9 repositórios**, no período de 11/12/2025 a 10/12/2026. O painel informa quando está usando esse registro e a data dele. Se ambas as fontes falharem, mostra indisponibilidade, sem inventar métricas.

Nenhuma variável é obrigatória. Opcionalmente, configure `GITHUB_TOKEN` no servidor para aumentar o limite da API pública. Consulte `.env.example`. Nunca use prefixo `VITE_` para esse token: ele não deve chegar ao navegador. Mesmo com token, a consulta continua restrita a commits públicos.

## Publicar na Vercel

Importe o repositório e utilize:

| Configuração | Valor |
| --- | --- |
| Framework | Vite |
| Build | `npm run build` |
| Output | `dist` |
| Node.js | 24.x |
| Variáveis obrigatórias | Nenhuma |
| Variável opcional | `GITHUB_TOKEN`, somente no servidor |

`vercel.json` configura os cabeçalhos e a função de atividade. A pasta `api/` deve ser enviada junto com `server/` e os demais arquivos do projeto para a atualização automática funcionar. Em hospedagem apenas estática, a página usa o registro salvo.

## Arquivos principais

| Arquivo | Responsabilidade |
| --- | --- |
| `src/data.ts` | Perfil, projetos, links e tecnologias |
| `src/App.tsx` | Seções, navegação e visualização dos projetos |
| `src/components/ProjectCarousel.tsx` | Cilindro 3D, arraste e controles |
| `src/components/ProjectVisual.tsx` | Artes conceituais dos projetos |
| `src/components/Motion.tsx` | Digitação, entrada de conteúdo e preferências de animação |
| `src/components/GitHubActivity.tsx` | Métricas, calendário e tabela diária |
| `src/components/GitHubProfile.tsx` | Repositórios públicos e linguagens predominantes |
| `src/components/Career.tsx` | Apresentação profissional, formação e trajetória |
| `server/github-activity.mjs` | Consulta, agregação e cache do GitHub |
| `api/github-activity.mjs` | Endpoint para a Vercel |
| `api/github-profile.mjs` | Perfil público e distribuição de linguagens |
| `public/github-activity.json` | Registro verificado para indisponibilidade da API |
| `src/styles.css` | Identidade visual e responsividade |

## Apresentação profissional

A página destaca atuação full stack com foco em Node.js/TypeScript, projetos em diferentes contextos de negócio e participação nas etapas de desenvolvimento. A trajetória inclui o técnico na Etec (2023–2025), o trabalho freelancer desde outubro de 2025, Engenharia de Software na UNAERP (2026–2029, em curso) e a atuação atual como cofundador da Orpheus, uma parceria entre dois desenvolvedores para projetos freelancer. A data de fundação da Orpheus não foi inferida.

Idiomas: português nativo e inglês intermediário B1, conforme o README público do perfil. Links de contato específicos para oportunidades profissionais facilitam a conversa com recrutadores. Os metadados e os dados estruturados da página refletem essa apresentação, sem inventar resultados comerciais ou senioridade.

## Verificação de fluidez

Na comparação de estrutura no mesmo navegador de teste, a página passou de 6.856 para 2.128 elementos, e o carrossel de 3.084 para 681 elementos. Os 4.575 elementos individuais usados para letras foram removidos, mantendo o efeito de digitação por palavras. A rotação usa a Web Animations API; o JavaScript sincroniza apenas a seleção e a acessibilidade, além das interações do usuário.

Os testes de navegador cobrem movimento contínuo durante hover e prévias, desaceleração gradual, controles, arraste, foco, preferência de movimento reduzido, dados públicos e larguras de 320 a 2.560 px. Medidas sintéticas em navegador sem interface ajudam a comparar versões, sem prometer uma taxa de quadros em qualquer dispositivo.

Documentação de referência: [Vite na Vercel](https://vercel.com/docs/frameworks/frontend/vite), [runtime Node.js](https://vercel.com/docs/functions/configuring-functions/runtime), [duração das funções](https://vercel.com/docs/functions/configuring-functions/duration) e [busca de commits no GitHub](https://docs.github.com/en/rest/search/search#search-commits).
