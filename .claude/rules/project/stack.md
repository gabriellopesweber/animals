# Configuração da stack deste projeto

> Inventário local. Regras de *como/quando*: as regras de `.claude/rules/shared/`.
> **Atualizar no mesmo PR** que muda o código correspondente.

## O que este projeto é

**Boilerplate distribuído**: ponto de partida para aplicações Vue 3 + Vuetify 3, clonado (não instalado como pacote) para virar outro projeto. Não é produto — não tem domínio, backend nem regra de negócio, e isso é intencional.

Consequências para quem trabalha aqui:

- **Não adicione funcionalidade de exemplo.** O que entra no kit é infraestrutura que todo projeto derivado vai querer (config, plugin, padrão de pasta). View de demonstração já existe (`HomeView`) e basta uma.
- **Catálogos vazios não são catálogo desatualizado.** `catalog-ui.md` está vazio porque não há componente reutilizável — o kit entrega a estrutura, o projeto derivado preenche.
- **Adoção do vue-claude-rules em modo `--dist`** (`init --dist`): nenhuma `devDependency` `github:` entra no `package.json`, os scripts `rules:*` chamam `npx` com a tag fixada. Justificativa: quem clona o kit não pode ter o `pnpm install` amarrado a um repositório de terceiro. Ao empacotar uma entrega, `pnpm rules:dist` gera o `.claude/` autocontido.

## Ao derivar um projeto deste kit

O `.claude/` vem junto no clone e **fica desatualizado no minuto seguinte** — o profile foi detectado para o kit vazio, não para o que você vai construir. Faça isto antes de escrever a primeira feature:

1. **Renomeie o projeto** — `name` no `package.json`, título do `CLAUDE.md`, `<title>` do `index.html`, `README.md`.
2. **Redetecte o profile.** `claudeRules.profile` está em `minimal`, que carrega só 4 regras. Assim que entrar pinia, axios, vue-i18n ou vitest, isso passa a ser mentira: rode `npx -y github:gabriellopesweber/vue-claude-rules init --force` para redetectar (ou troque o profile à mão) e depois `pnpm rules:sync`. Confira o que sincronizou com `ls .claude/rules/shared/` — a tabela do `CLAUDE.md` não pode apontar para arquivo ausente.
3. **Decida se o derivado também é distribuído.** Se **não** for (aplicação interna, produto), a adoção normal é melhor — `pnpm add -D github:gabriellopesweber/vue-claude-rules` e os scripts `rules:*` sem `npx`, com a versão travada no lockfile. E remova o `rules:dist`, que só serve para empacotar entrega.
4. **Esvazie o que é placeholder do kit** — `HomeView.vue`, o favicon `cog-outline.svg`.
5. **Resolva a fonte:** ou carregue a Poppins no `index.html`, ou tire `fonts` do tema (ver "Defaults de componentes" abaixo).
6. **Reescreva este arquivo e o `catalog-ui.md`.** São inventário do kit vazio; herdados sem revisão, descrevem um projeto que não é o seu. Comece por "O que este projeto é" — é o que justifica toda divergência das regras compartilhadas.

## Prefixo de persistência

Nenhuma chave persistida — não há uso de `localStorage`/`sessionStorage` no `src/`.

Ao introduzir a primeira, defina aqui o prefixo do projeto derivado (ex.: `@meuApp:`) antes de espalhar chaves soltas.

## Autenticação / `api.js`

Não há `src/services/api.js` — o projeto não consome API própria.

## Defaults de componentes (`src/plugins/vuetify.js`)

| Componente | Defaults aplicados |
|---|---|
| `VCard` | `rounded: 'xl'` |
| `VBtn` | `rounded: 'lg'` |
| `VTextField` | `rounded: 'lg', density: 'comfortable'` |
| `VAutocomplete` | `rounded: 'lg', density: 'comfortable'` |
| `VNumberInput` | `rounded: 'lg', density: 'comfortable'` |

Registro **global** de `components`/`directives` (`import * as`) — qualquer componente Vuetify pode ser usado no template sem import. Isso anula o auto-import do `vite-plugin-vuetify` (que segue no `vite.config.js` pelos estilos e pelo `transformAssetUrls`) e leva o bundle inteiro do Vuetify: é conveniência de kit, e trocar por auto-import é uma otimização legítima no projeto derivado.

**Tema:** só `light`, e sem paleta própria — as cores são as padrão do Vuetify. `theme.themes.light.fonts` define Poppins para `body` e `heading`, mas **nenhuma fonte é carregada** (o `index.html` não tem `<link>` para o Google Fonts nem `@font-face`): na prática cai no `sans-serif`. Ao derivar um projeto, ou carregue a Poppins ou troque o valor — não é para copiar o descasamento adiante.

Cor hardcoded continua proibida (`shared/vuetify.md`): use `rgb(var(--v-theme-*))` ou as classes do tema, mesmo com um tema só.

## i18n

O projeto **não usa vue-i18n**: texto direto no template é o correto aqui.

O que existe é o **locale do Vuetify** fixado em `pt` (`locale: { locale: 'pt', messages: { pt } }`) — isso traduz só os textos internos dos componentes Vuetify (paginação, data picker, "no data available"), não o conteúdo do app. O `index.html` declara `lang="pt-BR"`.

Internacionalizar é decisão de produto, com custo de manutenção permanente. Não instalar vue-i18n nem criar `src/locales/` por conta própria — proponha, se fizer sentido.

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | `vite --mode development` |
| `pnpm build-dev` | `vite build --mode development` |
| `pnpm build-release` | `vite build --mode release` |
| `pnpm build-prod` | `vite build --mode production` |
| `pnpm preview` | `vite preview` |
| `pnpm rules:sync` | `npx -y github:gabriellopesweber/vue-claude-rules#v1.4.1 sync` |
| `pnpm rules:check` | `npx -y github:gabriellopesweber/vue-claude-rules#v1.4.1 sync --check` |
| `pnpm rules:dist` | `npx -y github:gabriellopesweber/vue-claude-rules#v1.4.1 build --standalone --out dist-claude/.claude` |

Não há script `lint`, apesar de existir `eslint.config.js` (flat config, `eslint-plugin-vue` + `eslint-plugin-vuetify`). O lint roda **em tempo de build/dev**, via `vite-plugin-checker`, e só quando `mode === 'development'` — ou seja, `pnpm dev` e `pnpm build-dev`; `build-release` e `build-prod` **não lintam**. Para rodar avulso: `npx eslint "./src/**/*.{js,vue}"`.

## Estrutura e roteamento

| Caminho | Papel |
|---|---|
| `src/main.js` | Entrada: monta o app com o plugin do Vuetify e o router |
| `src/App.vue` | Shell: `v-app` > `v-main` > `router-view` com `v-scroll-x-transition` (`mode="out-in"`) entre rotas |
| `src/router/index.js` | `createWebHistory`; rota `home` em `/` e catch-all `/:pathMatch(.*)*` redirecionando para `/` |
| `src/views/` | Uma view por rota — hoje só `HomeView.vue` (tela de boas-vindas do kit) |
| `src/plugins/vuetify.js` | `createVuetify`: tema, locale e defaults |

Alias `@` → `src/` (definido em `vite.config.js` **e** no `jsconfig.json`). Use `@/...` em import de módulo do projeto; mexeu em um, mexa no outro.

Não há `src/components/` nem `src/composables/` ainda — criar a pasta é o primeiro passo de quem for extrair algo (ver `catalog-ui.md`).

## Testes e CI

**Não há suíte de teste** — por isso o profile é `minimal` e a regra de testes não é carregada.

**Não há CI**: o repositório não tem `.github/workflows/`. Nenhum gate automático roda em push ou PR; a verificação acontece na máquina de quem desenvolve (`vite-plugin-checker` no `dev`, `pnpm rules:check` para as regras).

Não crie a primeira suíte, o config nem job de CI por conta própria. Adotar testes é decisão do dono do projeto, com custo de manutenção real — proponha antes.
