/**
 * De onde vem cada modelo e o que sobra dele depois da poda.
 *
 * Todos são low-poly do Quaternius (https://quaternius.com), licença CC0 1.0,
 * espelhados pela Poly Pizza — que serve o .glb direto, sem login.
 *
 * `clips` mapeia o nome de origem para o nome canônico usado pela cena.
 * O que não está listado é descartado: os packs trazem 6 a 26 clipes
 * (Death, Attack, Eating, HitReact, e metade duplicada com prefixo de
 * armature) e a experiência usa dois. Animação é ~70% do peso do arquivo.
 */
export const models = [
  { id: 'fox', uuid: 'e18e86df-1692-48d8-ac6e-1e25ab4ad574', clips: { Idle: 'Idle', Gallop: 'Move' } },
  { id: 'wolf', uuid: 'f1d12388-e39b-4157-b32a-646a1d089fc4', clips: { Idle: 'Idle', Gallop: 'Move' } },
  { id: 'stag', uuid: 'a9c69fbc-bf7c-4585-9a49-a82e0be1ac6b', clips: { Idle: 'Idle', Gallop: 'Move' } },
  { id: 'horse', uuid: 'd37dbc87-ca61-4b2c-a2da-d2f0c4240bef', clips: { Idle: 'Idle', Gallop: 'Move' } },
  { id: 'alpaca', uuid: '444228bb-745d-49b2-89ef-cc12805deaa8', clips: { Idle: 'Idle', Gallop: 'Move' } },
  // Único do elenco com textura (um atlas de 9 KB) e com malha bem mais densa
  // que o resto — 7.796 vértices contra ~1.900 dos peixes estilizados. É o que
  // custa a silhueta de tubarão de verdade.
  { id: 'shark', uuid: '840dac4f-e6b5-4015-88d7-ceb940a4b90e', clips: { Swim: 'Idle', Swim_Fast: 'Move' } },
  { id: 'dolphin', uuid: 'fcea284f-cafc-4be1-a701-2a0fd811ad5c', clips: { Swim: 'Idle' } },
  { id: 'trex', uuid: '34eed102-48f0-43dd-bc6f-ef7a6dfddfbb', clips: { TRex_Idle: 'Idle', TRex_Run: 'Move' } },
]
