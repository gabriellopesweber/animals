# Vuetify Kit

Boilerplate para iniciar aplicações Vue 3 + Vuetify 3 — é clonado para virar outro projeto, não é produto. Sem domínio, sem backend, sem estado global: o que entra aqui é infraestrutura que todo projeto derivado vai querer. Ver `.claude/rules/project/stack.md`.

## Stack
- **Components**: Vue 3 `<script setup>` + Vuetify (registro global, alias `@` → `src/`)
- **Rotas**: vue-router (`createWebHistory`), uma view por rota em `src/views/`
- **Qualidade**: ESLint via `vite-plugin-checker`, só em `--mode development`

## Carregar regras conforme o contexto da tarefa

`shared/` é sincronizado do upstream (**não editar**). `project/` é o inventário deste repositório.

| Tarefa envolve | Princípio (shared) | Inventário (project) |
|---|---|---|
| Criar/editar componentes `.vue`, props, emits, template | `.claude/rules/shared/vue.md` | `.claude/rules/project/catalog-ui.md` |
| Reutilização de UI, evitar duplicação, extrair componentes | `.claude/rules/shared/dry.md` | `.claude/rules/project/catalog-ui.md` |
| Cores, tokens de tema, layout mobile, componentes Vuetify | `.claude/rules/shared/vuetify.md` | `.claude/rules/project/stack.md` |
| Adotar uma primitiva que a regra exige (`useAsync`, toast…) | `.claude/rules/shared/scaffold.md` | `.claude/rules/project/stack.md` |

> Profile `minimal` — as regras fora dele não são carregadas de propósito, porque este projeto não pratica o que elas exigem. Ver `.claude/rules/project/stack.md`.

## Regras universais (sempre aplicar)
- Sempre `<script setup>` — sem Options API, sem `export default {}`
- Nenhuma cor hardcoded — usar `rgb(var(--v-theme-*))` ou classes do tema
- Verificar o que já existe antes de criar componente, composable

## Regras compartilhadas — como funcionam

- `.claude/rules/shared/` é **gerado** por `pnpm rules:sync`. Editar ali é perda garantida no próximo sync.
- Mudou um **princípio** (vale para todos os projetos) → PR no upstream, sobe a versão, sincroniza aqui.
- Mudou o **inventário** (componente novo, composable novo, endpoint novo) → editar `.claude/rules/project/` **no mesmo PR** da mudança de código. Catálogo desatualizado faz o agente duplicar código que já existe.
- **Precedência:** em conflito, `project/` vence `shared/` — divergir é permitido, mas a divergência tem que estar escrita.
- Versão em vigor: `.claude/rules/.rules-version` · `pnpm rules:check` acusa edição manual, versão defasada ou adoção incompleta.
