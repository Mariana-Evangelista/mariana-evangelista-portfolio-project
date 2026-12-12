<div align="center">

# Mariana Evangelista — Portfólio

**Portfólio bilíngue de desenvolvimento de software e design UI/UX.**

O site reúne minha apresentação profissional, serviços, projetos e canais de contato. Este README documenta principalmente as decisões de implementação que sustentam a experiência.

**[Acesse o site](https://mevangelista.com)**

![Astro](https://img.shields.io/badge/Astro-7-BC52EE?logo=astro&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-testes_E2E-2EAD33?logo=playwright&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-CI-2088FF?logo=githubactions&logoColor=white)

<img width="1920" height="1080" alt="mevangelista-banner" src="https://github.com/user-attachments/assets/b02c79fa-6704-4849-95b6-676224b05860" />


</div>

---

## Visão geral

O portfólio é um site estático construído com Astro. Ele tem duas versões localizadas — inglês em `/` e português brasileiro em `/pt-br/` — e usa componentes React apenas onde há interação no navegador. A estrutura separa conteúdo, rotas, componentes visuais e metadados, permitindo evoluir cada parte sem concentrar a lógica em uma única página.

## Decisões de arquitetura

| Necessidade | Decisão | Como foi aplicada |
| --- | --- | --- |
| Entregar páginas rápidas e simples de hospedar | Renderização estática com Astro | As rotas são geradas para `/` e `/pt-br/`; JavaScript de cliente fica restrito às interações que precisam dele. |
| Manter texto separado da apresentação | Conteúdo em arquivos de dados | `src/static-data/copy.json` concentra textos de interface por seção e idioma; `projects.json` guarda conteúdo localizado dos projetos. |
| Detectar erros de conteúdo cedo | Leitura tipada e validação explícita | Os leitores de copy exigem valores não vazios em ambos os idiomas e interrompem a geração quando falta conteúdo esperado. |
| Localizar sem duplicar páginas e componentes | Rotas e seleção de idioma explícitas | Um mesmo conjunto de componentes recebe o locale da rota e resolve textos, navegação e metadados correspondentes. |
| Evitar carregar mídia pesada antes da interação | Carregamento sob demanda | Imagens de projetos e posters usam carregamento lazy; os vídeos começam com `preload="none"` e só recebem a origem quando a pessoa aciona a reprodução. |
| Verificar comportamento em diferentes telas | Testes E2E e visuais com viewports definidos | Playwright cobre desktop, tablet e mobile, com verificações de navegação, conteúdo, responsividade, SEO e screenshots. |

## Conteúdo e copy

Os textos da interface são organizados em `src/static-data/copy.json`, agrupados por seção e locale (`en` e `pt-BR`). Os módulos em `src/i18n/sections/` descrevem os campos esperados para cada seção. `src/i18n/copy.ts` centraliza a leitura e valida que os campos sejam strings preenchidas ou listas de strings não vazias.

Os dados dos projetos ficam separados em `src/static-data/projects.json`. Descrições, tags, links, vídeos, textos alternativos e blocos de estudos de caso são tratados como dados, não como marcação embutida nos componentes. A montagem dos cartões em `src/components/projects/utils/entries.ts` associa os dados ao idioma e verifica correspondência entre entradas localizadas.

Essa separação torna copy e interface mais fáceis de revisar. Conteúdo ausente ou incompleto pode ser identificado durante o desenvolvimento ou build, em vez de resultar silenciosamente em uma seção vazia.

## Internacionalização

O site possui inglês (`en`) e português brasileiro (`pt-BR`). O idioma padrão fica em `/`; a versão pt-BR usa `/pt-br/`. `src/i18n/routing.ts` centraliza o mapeamento entre locale e caminho, e as páginas passam o idioma ao layout antes da renderização.

A seleção do idioma troca entre as rotas correspondentes. A preferência também é gravada em um cookie, mas não determina o idioma da resposta: o caminho acessado controla o conteúdo. Assim, `/` continua em inglês independentemente da preferência do navegador, e `/pt-br/` continua em português.

Essa regra é testada em `tests/project/e2e/locale-resolution.spec.ts`. O `lang` do elemento HTML, a navegação localizada e as versões alternativas para mecanismos de busca são derivados do locale da página.

## SEO técnico

A implementação concentra os metadados em `src/components/seo/SeoHead.astro`, incluído pelo layout compartilhado. A configuração localizada define title e description; cada página recebe canonical, metadados Open Graph e Twitter Card, além de links `hreflang` para inglês, pt-BR e `x-default`.

O componente também gera JSON-LD para `Person`, `WebSite`, `ProfilePage`, lista de projetos e catálogo de serviços. O conteúdo estruturado é serializado por uma função que escapa caracteres especiais antes de inseri-lo no HTML.

`src/pages/sitemap.xml.ts` gera as URLs localizadas e seus alternates. `src/pages/robots.txt.ts` publica as regras de rastreamento e a URL do sitemap. Um teste dedicado verifica metadados, canonical, hreflang, JSON-LD, sitemap, robots, manifest e recursos relacionados em `tests/project/e2e/seo.spec.ts`.

## Imagens e vídeos

Os assets são versionados localmente em `src/assets/`. Componentes que exibem imagens usam o componente `Image` de `astro:assets`. Imagens dos cartões de projeto e posters usam `loading="lazy"` e `decoding="async"`, com texto alternativo para as imagens de conteúdo e `alt` vazio quando a imagem é decorativa.

As ilustrações responsivas usam layouts constrained e atributos `sizes` nos componentes correspondentes. A apresentação de projetos mantém uma proporção de mídia estável para organizar imagens e vídeos nos cartões.

Os vídeos de projeto começam sem fonte anexada ao elemento `<video>` e com `preload="none"`. O poster funciona como prévia; ao acionar a reprodução, o script `src/components/projects/scripts/project-video.ts` atribui a URL do vídeo, ativa o carregamento e mostra os controles nativos. Isso evita baixar os arquivos de vídeo antes de uma intenção explícita de assistir.

## Testes e qualidade

A suíte Playwright cobre comportamento das seções, navegação e menu móvel, seleção de idioma, rotas de erro, presença de metadados, verificações de acessibilidade implementadas no projeto e estabilidade do layout. Testes visuais mantêm snapshots de áreas principais em viewports de desktop, tablet e mobile.

A configuração em `playwright.config.ts` define três projetos e usa o servidor de preview do Astro para testar a saída gerada. Os testes visuais têm comando próprio e não fazem parte da execução E2E do CI, que filtra os casos marcados como `@visual`.

O workflow `.github/workflows/ci.yml` executa lint, verificação de tipos, build e testes E2E em pull requests e pushes para `master` e `develop`. Quando os testes falham, o relatório Playwright é publicado como artefato do workflow.

## Métricas Lighthouse e acessibilidade WCAG

Medição da página inicial em `https://mevangelista.com`, realizada em 12/12/2026 com Lighthouse 13.6.0, Chrome 159 e perfil Desktop emulado. As pontuações reportadas para mobile são iguais às de desktop.

| Lighthouse | Desktop emulado | Mobile |
| --- | --- | --- |
| Performance | 100 | 100 |
| Acessibilidade | 100 | 100 |
| Boas práticas | 100 | 100 |
| SEO | 100 | 100 |


<img width="1917" height="928" alt="lightsouse-report" src="https://github.com/user-attachments/assets/a3a7f080-643f-4596-96bc-e50f6e5d53ed" />

As métricas detalhadas abaixo são as exibidas no relatório Lighthouse recebido.

| Métrica de desempenho | Resultado |
| --- | --- |
| First Contentful Paint (FCP) | 0,3 s |
| Largest Contentful Paint (LCP) | 0,3 s |
| Total Blocking Time (TBT) | 0 ms |
| Cumulative Layout Shift (CLS) | 0 |
| Speed Index | 0,3 s |

O relatório também apresenta **2/2 em Agentic Browsing**. Entre as oportunidades estimadas, aponta economia de 35 KiB com cache e 119 KiB na entrega de imagens.

### Auditoria WCAG

A auditoria de acessibilidade reporta **100/100** e não identifica barreiras significativas. Todos os critérios WCAG A e AA avaliados passaram; o relatório registra um apontamento exclusivo de AAA e uma verificação manual de contraste.

| Padrão | Aprovados | Reprovados |
| --- | --- | --- |
| WCAG A | 7 | 0 |
| WCAG AA | 11 | 0 |
| WCAG AAA | 12 | 1 |
| EN 301 549 | 10 | 0 |

O apontamento AAA refere-se ao contraste do texto na seção de serviços: a ferramenta mediu 5:1, abaixo do alvo aprimorado de 7:1 exigido por AAA. Essa relação atende ao mínimo AA de 4,5:1 para texto normal. A escolha visual é mantida; o resultado não reprova os níveis A ou AA nem impede a leitura do conteúdo segundo os critérios avaliados.

<img width="967" height="946" alt="Captura de tela 2026-12-12 181720" src="https://github.com/user-attachments/assets/d46ddef8-06f5-4b28-9807-f0b3c1357807" />



| Comando | Descrição |
| --- | --- |
| `npm run lint` | Executa ESLint. |
| `npm run typecheck` | Verifica tipos e componentes Astro. |
| `npm run build` | Gera o site estático. |
| `npm run test:e2e:ci` | Executa a suíte E2E sem os testes visuais. |
| `npm run test:e2e:visual` | Executa os testes de regressão visual. |
| `npm run test:e2e:visual:update` | Atualiza os snapshots visuais. |

## Stack

**Framework:** Astro 7 · React 19 · TypeScript 6
**Estilos:** Tailwind CSS 4
**Testes:** Playwright
**Qualidade e CI:** ESLint · Astro Check · GitHub Actions

## Executar localmente

**Requisitos:** Node.js `22.23.4` ou superior e npm.

```bash
git clone https://github.com/Mariana-Evangelista/mariana-evangelista-portfolio-project.git
cd mariana-evangelista-portfolio-project
npm install
npm run dev
```

Para executar os testes Playwright, gere primeiro o build; a configuração de testes inicia `astro preview`.

```bash
npm run build
npm run test:e2e:ci
```

## Estrutura do repositório

```
src/
├── assets/              # Imagens, ilustrações, posters e vídeos locais
├── components/          # Seções, UI, SEO e comportamento interativo
├── config/              # Configuração do site e metadados localizados
├── i18n/                # Resolução de copy, rotas e locale
├── layouts/             # Layouts compartilhados
├── pages/               # Rotas em inglês e português
├── static-data/         # Copy, configurações e dados de projetos
├── styles/              # Estilos globais e tokens visuais
└── types/               # Tipos de conteúdo e componentes

tests/project/
├── e2e/                 # Fluxos, conteúdo, SEO, acessibilidade e responsividade
├── foundation/          # Verificações de tokens e estrutura
└── visual/              # Testes e snapshots visuais

.github/workflows/ci.yml # Verificações automatizadas no GitHub Actions
```

## Links

- [Portfólio online](https://mevangelista.com)

- [GitHub](https://github.com/Mariana-Evangelista)

- [LinkedIn](https://www.linkedin.com/in/mariananascimentoevangelista/)

- [Instagram](https://www.instagram.com/mevangelista.dev/)

- [Contato por e-mail](mailto:marianadonascimentoevangelista@gmail.com)
