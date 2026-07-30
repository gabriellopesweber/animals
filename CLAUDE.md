# Animals

Site de **página única** em Vue 3 + Vuetify 4 + Three.js: um canvas fixo em tela cheia exibe um animal 3D animado, e rolar a página troca o animal com o atual saindo de cena enquanto o próximo entra. Sem backend, sem rotas, sem estado global. Ver `.claude/rules/project/stack.md`.

## Stack
- **Componentes**: Vue 3 `<script setup>` + Vuetify 4 (auto-import), alias `@` → `src/`
- **3D**: Three.js (`GLTFLoader` + `AnimationMixer`), modelos CC0 em `public/models/`
- **Sem** vue-router, Pinia ou vue-i18n — cada ausência é deliberada e está justificada em `stack.md`
- **Qualidade**: ESLint (`pnpm lint`, também em `--mode development` via checker) e Vitest (`pnpm test`)

## Carregar regras conforme o contexto da tarefa

`shared/` é sincronizado do upstream (**não editar**). `project/` é o inventário deste repositório.

| Tarefa envolve | Princípio (shared) | Inventário (project) |
|---|---|---|
| Criar/editar componentes `.vue`, props, emits, template | `.claude/rules/shared/vue.md` | `.claude/rules/project/catalog-ui.md` |
| Reutilização de UI, evitar duplicação, extrair componentes | `.claude/rules/shared/dry.md` | `.claude/rules/project/catalog-ui.md` |
| Cores, tokens de tema, layout mobile, componentes Vuetify | `.claude/rules/shared/vuetify.md` | `.claude/rules/project/stack.md` |
| Escrever/editar testes (Vitest), localização dos `.test`, mocks | `.claude/rules/shared/tests.md` | `.claude/rules/project/stack.md` |
| Adotar uma primitiva que a regra exige (`useAsync`, toast…) | `.claude/rules/shared/scaffold.md` | `.claude/rules/project/stack.md` |
| **Cena 3D, scroll, transição, câmera, modelos** | — | `.claude/rules/project/stack.md` |

> Regras em uso: `vue`, `dry`, `vuetify`, `tests`. As demais **não** são carregadas de propósito — este projeto não pratica o que elas exigem (sem HTTP, sem estado global, sem i18n). Catálogo completo e como mudar a seleção (`claudeRules.rules` no `package.json`): `npx vue-claude-rules list`.

## Regras universais (sempre aplicar)
- Sempre `<script setup>` — sem Options API, sem `export default {}`
- Nenhuma cor hardcoded no CSS — usar `rgb(var(--v-theme-*))` ou classes do tema
- Verificar o que já existe antes de criar componente ou composable

## Regras específicas desta experiência

Estas custam caro de descobrir de novo. Detalhe e justificativa em `project/stack.md`.

- **Nenhum objeto do Three em `ref()`** — proxy reativo sobre o grafo da cena custa a cada quadro. Closure ou `shallowRef`.
- **O estado contínuo do scroll não é reativo.** Só `index` é `ref`; `t` muda dezenas de vezes por segundo e quem o lê é o loop de render, não o template.
- **Caminho de asset é sempre relativo**, resolvido com `import.meta.env.BASE_URL` — o site vive em `/animals/` e caminho absoluto some em produção.
- **Tamanho de animal se ajusta no dado** (`presence`, `lift`, `rotationY` em `src/data/animals.js`), nunca com escala fixa no código. Depois, `pnpm models:inspect` — é gate de CI.
- **Lógica que dá para testar mora em `src/utils/`**, pura, fora do Three e do DOM.

## Regras compartilhadas — como funcionam

- `.claude/rules/shared/` é **gerado** por `pnpm rules:sync`. Editar ali é perda garantida no próximo sync.
- Mudou um **princípio** (vale para todos os projetos) → PR no upstream, sobe a versão, sincroniza aqui.
- Mudou o **inventário** (componente novo, composable novo, animal novo) → editar `.claude/rules/project/` **no mesmo PR** da mudança de código. Catálogo desatualizado faz o agente duplicar código que já existe.
- **Precedência:** em conflito, `project/` vence `shared/` — divergir é permitido, mas a divergência tem que estar escrita.
- Versão em vigor: `.claude/rules/.rules-version` · `pnpm rules:check` acusa edição manual, versão defasada ou adoção incompleta.
