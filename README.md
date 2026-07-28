# Animals — uma jornada em 3D

Site de página única em Vue 3 + Vuetify 4 + Three.js. Um canvas fixo em tela cheia exibe um animal 3D animado; **rolar a página troca o animal**, com o atual saindo de cena enquanto o próximo entra, e a câmera, as luzes e a cor de fundo interpolando entre eles.

O percurso atravessa quatro ambientes: **floresta → campo → oceano → pré-história**.

🔗 **[gabriellopesweber.github.io/animals](https://gabriellopesweber.github.io/animals/)**

## Stack

- **Vue 3** (`<script setup>`) + **Vuetify 4** — sem router, sem Pinia, sem vue-i18n (é uma página só)
- **Three.js** — `GLTFLoader` + `AnimationMixer` para as animações esqueléticas
- **Vite 6** · **Vitest** (lógica pura) · **ESLint 9** flat config

## Como rodar

```bash
pnpm install
pnpm dev        # http://localhost:5173
```

| Script | O que faz |
|---|---|
| `pnpm dev` | Servidor de desenvolvimento (com ESLint via `vite-plugin-checker`) |
| `pnpm build` | Build de produção |
| `pnpm preview` | Serve o build — use para validar o `base` `/animals/` |
| `pnpm lint` / `lint:fix` | ESLint sobre `src` e `scripts` |
| `pnpm test` / `test:watch` | Vitest |
| `pnpm models:fetch` | Rebaixa e poda os `.glb` a partir de `scripts/models.manifest.mjs` |
| `pnpm models:inspect` | Imprime clipes e caixa delimitadora de cada modelo |

## Estrutura

```
public/models/            modelos .glb dos animais
src/
├── data/animals.js       fonte de verdade: um objeto por animal
├── utils/                matemática pura de scroll, easing e clipes (é o que os testes cobrem)
├── composables/
│   ├── core/             tema, reduced-motion
│   └── experience/       cena Three, loader, scroll, coreografia
├── components/           experience/ e ui/
└── views/HomeView.vue    compõe a experiência
```

Adicionar um animal é acrescentar um objeto em `src/data/animals.js` e o `.glb` correspondente em `public/models/`.

## Créditos dos modelos 3D

Modelos low-poly animados por **[Quaternius](https://quaternius.com/)**, distribuídos sob **[CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/)** (domínio público — uso livre, inclusive comercial):

- [Ultimate Animated Animal Pack](https://quaternius.com/packs/ultimateanimatedanimals.html) — raposa, lobo, veado, cavalo, alpaca
- [Animated Fish Pack](https://quaternius.com/packs/animatedfish.html) — tubarão, golfinho
- [Animated Dinosaur Pack](https://quaternius.com/packs/animateddinosaurs.html) — tiranossauro

Os `.glb` versionados aqui **não são os originais**: `pnpm models:fetch` baixa cada modelo da [Poly Pizza](https://poly.pizza) e poda os clipes de animação que a experiência não usa. Os packs trazem de 6 a 26 clipes (`Death`, `Attack`, `Eating`, `HitReact`, e metade duplicada com prefixo de armature) e a cena usa dois — `Idle` e `Move`. Como animação é ~70% do peso do arquivo, a poda leva o conjunto de **5,5 MB para 1,9 MB**.

A procedência de cada modelo está em [`scripts/models.manifest.mjs`](scripts/models.manifest.mjs).

## Origem

Iniciado a partir do boilerplate [vuetify-kit](https://github.com/gabriellopesweber/vuetify-kit).
