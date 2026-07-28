# Catálogo de UI do projeto

> Inventário local. Regras de *como/quando*: `.claude/rules/shared/dry.md`.
> **Atualizar no mesmo PR** que muda o código correspondente.

## `src/components/ui/`

**Vazio de propósito.** A pasta `src/components/` ainda nem existe: este repositório é o boilerplate (ver `stack.md`), e componente de exemplo aqui vira lastro em todo projeto derivado. Registre o primeiro **no mesmo commit** que o criar.

O critério para um componente morar aqui: o padrão de UI aparece em 2+ lugares, ou o bloco é complexo o bastante para poluir a view. Uso único e simples fica na própria view.

Para cada componente, registre uma linha do que faz e quando usar, mais props/emits/v-model. Quem lê precisa decidir, só por essa linha, se reusa ou cria outro.

## Componentes Vuetify

Todos estão registrados globalmente (`import * as components` em `src/plugins/vuetify.js`) — não há import a fazer no `.vue`, e não existe wrapper local de nenhum deles. Antes de criar um componente, verifique se o Vuetify já resolve; os defaults de arredondamento/densidade já vêm aplicados por `defaults` (ver `stack.md`).

## Views

| View | Rota | O que é |
|---|---|---|
| `src/views/HomeView.vue` | `/` (`home`) | Tela de boas-vindas do kit: ícone `mdi-vuetify` centralizado e título. É placeholder — o projeto derivado substitui o conteúdo, não acumula em cima. |

O shell (`v-app`/`v-main` e a transição entre rotas) mora em `src/App.vue`; a view não repete essa estrutura, começa direto no `v-container`.
