# Configuração da stack deste projeto

> Inventário local. Regras de *como/quando*: as regras de `.claude/rules/shared/`.
> **Atualizar no mesmo PR** que muda o código correspondente.

## O que este projeto é

Site de **página única** que exibe animais 3D num canvas fixo em tela cheia. Rolar a página troca o animal: o atual sai de cena enquanto o próximo entra, com câmera, luzes e cor de fundo interpolando. O percurso atravessa quatro capítulos — floresta, campo, oceano, pré-história.

Não é aplicação de negócio: **não há backend, autenticação, formulário nem CRUD**. Consequências para quem trabalha aqui:

- **O scroll é o eixo do tempo da animação**, não um mecanismo de paginação. Tudo é contínuo em função da posição, nunca ligado/desligado por seção.
- **Performance por quadro é requisito, não otimização.** O que roda no loop de render não pode passar pela reatividade do Vue.
- Não existem `src/services/`, `src/repositories/`, `src/stores/` nem `src/locales/` — e a ausência é deliberada.

## Stack

| Camada | Escolha |
|---|---|
| UI | Vue 3 `<script setup>` + Vuetify 4 (auto-import via `vite-plugin-vuetify`) |
| 3D | Three.js `^0.185`, `GLTFLoader` + `AnimationMixer` |
| Build | Vite 6, `base: '/animals/'` |
| Testes | Vitest (env `node`, `globals: false`) |
| Ícones | `@mdi/js` (SVG) com o iconset `mdi-svg` — sem webfont |

**Sem vue-router** — é uma página só; uma rota não paga a dependência, e sem router o GitHub Pages dispensa fallback de 404.
**Sem Pinia** — a única preferência global é o tema, e `useAppTheme` encapsula o `localStorage` (ver `shared/scaffold.md`).

## Estrutura

| Caminho | Papel |
|---|---|
| `src/data/animals.js` | **Fonte de verdade**: um objeto por animal, na ordem do scroll |
| `src/utils/` | Matemática pura de scroll, easing, enquadramento e clipes — é o que os testes cobrem |
| `src/composables/core/` | `useAppTheme`, `useReducedMotion` |
| `src/composables/experience/` | Orquestrador + filiações da experiência 3D |
| `src/components/experience/` | Intro, legenda, navegação, dica, fallback |
| `src/views/HomeView.vue` | Compõe a experiência; sem lógica própria |
| `scripts/` | Pipeline de assets (Node, fora do bundle) |

## A experiência 3D — orquestrador e filiações

`useAnimalsExperience` instancia as quatro filiações, fia o estado entre elas e devolve uma API plana. Não tem regra própria além do fio.

| Composable | Dono de | O que **não** sabe |
|---|---|---|
| `useThreeScene` | renderer, câmera, luzes, sombra de chão, loop, descarte | o que é um animal, o que é scroll |
| `useModelLoader` | `LoadingManager`, `GLTFLoader`, progresso do carregamento | o que é uma cena |
| `useScrollProgress` | listener de scroll, teclado, `goTo` | o que é Three |
| `useAnimalStage` | atores, mixers, coreografia, paleta, câmera por quadro | de onde veio o progresso |

Cada uma registra a própria limpeza. Quem quer o quadro se inscreve em `scene.onFrame(cb)`.

## Duas regras não-negociáveis de performance

1. **Nenhum objeto do Three em `ref()`.** Um proxy reativo sobre o grafo da cena custa caro a cada quadro e não serve para nada. Use variável de closure ou `shallowRef`.
2. **O estado contínuo do scroll não é reativo.** `useScrollProgress` expõe `progress` como objeto mutável comum porque quem o lê é o loop de render. Só `index` — que muda oito vezes na página inteira — é `ref`. Tornar `t` reativo re-renderizaria a página dezenas de vezes por segundo sem nada mudar na tela.

## Enquadramento — por que não é só uma escala

Os modelos vêm em escalas que não conversam (2,7 a 15 unidades de altura) e com proporções muito diferentes (o tiranossauro tem 30 unidades de comprimento). `src/utils/fitModel.js` resolve:

- `modelFit` enquadra pela **pegada projetada** — a caixa delimitadora girada em torno de Y, exigindo caber na largura *e* na altura do palco. Enquadrar só pela altura faz bicho comprido avançar na direção da câmera e estourar o quadro por perspectiva.
- `presence` (0 a 1) é **quanto do palco o animal reivindica**, não um multiplicador livre: acima de 1 quebraria o enquadramento que a função existe para garantir.
- `cameraDistance` recalcula a distância a partir do `fov` e do **aspect**. Sem isso o enquadramento só funciona na proporção em que foi calibrado, e em retrato o animal sai pelas laterais.

`pnpm models:inspect` é o gate: aplica o mesmo `modelFit`, amostra o clipe inteiro (a pose de repouso não é a maior) e **falha** se algum animal estourar largura, altura ou teto. Roda no CI.

## Modelos 3D — pipeline

Os `.glb` de `public/models/` são versionados mas **não são os originais**. `pnpm models:fetch` lê `scripts/models.manifest.mjs`, baixa da Poly Pizza (espelho CC0 do Quaternius) e poda os clipes que a cena não usa, renomeando os que sobram para `Idle` e `Move`.

A poda leva o conjunto de 5,5 MB para 1,9 MB: os packs trazem de 6 a 26 clipes por modelo (`Death`, `Attack`, `Eating`, e metade duplicada com prefixo de armature) e animação é ~70% do peso do arquivo.

**Acrescentar um animal** = entrada em `models.manifest.mjs` + objeto em `src/data/animals.js` + `pnpm models:fetch && pnpm models:inspect`.

Evite modelos com **textura embutida**: destoam do resto (que é vertex color), pesam muito mais e não carregam fora do navegador, o que cega o `models:inspect`.

## Prefixo de persistência

`animals_` — hoje só `animals_ui` (tema), gravado por `useAppTheme`. Nada mais toca `localStorage`.

## Caminho de asset e a base do Vite

O site vive em `https://gabriellopesweber.github.io/animals/`, então `vite.config.js` tem `base: '/animals/'`.

**Caminho absoluto de asset quebra em produção.** `src/data/animals.js` guarda caminho relativo (`models/fox.glb`) e `useModelLoader` resolve com `import.meta.env.BASE_URL`. O teste de dados garante que ninguém escreva `/models/...`.

## Defaults de componentes (`src/plugins/vuetify.js`)

| Componente | Defaults aplicados |
|---|---|
| `VCard` | `rounded: 'xl'` |
| `VBtn` | `rounded: 'lg'` |
| `VTextField` / `VAutocomplete` / `VNumberInput` | `rounded: 'lg', density: 'comfortable'` |

Temas `dark` (padrão) e `light`, ambos com paleta própria. A paleta do **palco 3D** é outra coisa: mora em `src/data/animals.js`, uma por animal, e a versão diurna é derivada puxando a noturna para o branco — não há paleta duplicada.

Cor hardcoded continua proibida no CSS (`shared/vuetify.md`): usar `rgb(var(--v-theme-*))`. Dentro da cena Three, cor vem da paleta do animal.

## i18n

O projeto **não usa vue-i18n**: texto em pt-BR direto no template é o correto aqui. Internacionalizar é decisão de produto, com custo permanente — proponha, não instale por conta própria.

## Scripts

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento (ESLint via `vite-plugin-checker`) |
| `pnpm build` | Build de produção |
| `pnpm preview` | Serve o build — é como se valida o `base` |
| `pnpm lint` / `lint:fix` | ESLint sobre `src` **e** `scripts` |
| `pnpm test` / `test:watch` | Vitest |
| `pnpm models:fetch` | Rebaixa e poda os `.glb` |
| `pnpm models:inspect` | Gate de enquadramento |
| `pnpm rules:sync` / `rules:check` | Regras compartilhadas |

Adoção do vue-claude-rules mantida em **modo distribuição** (`npx` com tag fixa, sem devDependency) mesmo o projeto não sendo distribuído: as regras são ferramenta de autoria, não dependência de build, e uma devDependency `github:` faria todo `pnpm install --frozen-lockfile` do CI pagar por ela. Por isso não há `rules:dist` — não empacotamos entrega.

## Testes e CI

Vitest cobre o que é **puro**: `src/utils/*` e os helpers de persistência de `useAppTheme`, mais um teste de contrato sobre `src/data/animals.js` (ids únicos, capítulos contíguos, paleta válida, `.glb` presente em `public/models`). Three e componentes não são testados — é topo da pirâmide, sem retorno aqui.

**O gate roda no CI**, não em script de build: `.github/workflows/pages.yml`, push em `main` → `lint` → `test` → `models:inspect` → `build` → GitHub Pages.
