# Catálogo de UI do projeto

> Inventário local. Regras de *como/quando*: `.claude/rules/shared/dry.md`.
> **Atualizar no mesmo PR** que muda o código correspondente.

O catálogo é curto de propósito: a página tem uma tela só e quase toda a
expressividade está na cena 3D, não em componentes de UI. Antes de criar um
componente novo, confirme que ele não é na verdade um ajuste de `useAnimalStage`
ou de `src/data/animals.js`.

## `src/components/ui/`

### `ThemeToggleBtn`
Botão flutuante que alterna claro/escuro. Sem props — usa `useAppTheme` por
dentro. Já está montado na `HomeView`; não instanciar de novo.

## `src/components/experience/`

Todos são **apresentacionais**: recebem props e emitem eventos, sem acessar a
cena nem o scroll. Quem os alimenta é `useAnimalsExperience`, pela `HomeView`.

### `IntroOverlay`
Tela de abertura sobre a cena, com título, barra de progresso real do
carregamento e o botão "Explorar".
Props: `progress` (0–1), `ready`, `failed` · Emite: `start`

### `AnimalCard`
A legenda de um animal: capítulo, nome, nome científico, habitat e curiosidades.
Props: `animal`, `active`

**São todos renderizados e empilhados em posição fixa**, com só o ativo visível.
Não trocar por renderizar apenas o atual: as legendas já foram ancoradas às
seções uma vez e sumiam durante metade da rolagem — justo quando a transição
entre os dois animais acontece.

### `AnimalNav`
Pontos laterais para pular direto para um animal.
Props: `animals`, `index` · Emite: `go` (índice)

### `ScrollHint`
Dica "role para continuar", visível só no primeiro animal. Sem props.
Some no mobile, onde só brigaria por espaço com a legenda.

### `WebGLFallback`
Aviso para navegador sem WebGL. Sem props.
O conteúdo textual **nunca** depende do canvas — a página continua legível.

## Onde mexer para mudar o que se vê

| Quero mudar | Mexo em |
|---|---|
| Quais animais, ordem, texto, cor do ambiente | `src/data/animals.js` |
| Como o animal entra e sai, câmera, luz | `src/composables/experience/useAnimalStage.js` |
| Tamanho/enquadramento de um animal | `presence`, `lift`, `rotationY` no dado — nunca escala fixa no código |
| Ritmo da transição | o `damp` em `useAnimalStage.sync` e o easing em `src/utils/easing.js` |
| Tipografia e cor do texto | os componentes de `experience/` + tema em `src/plugins/vuetify.js` |
