/**
 * Fonte de verdade da experiência: um objeto por animal, na ordem do scroll.
 * Acrescentar um animal é acrescentar um objeto aqui e a entrada correspondente
 * em scripts/models.manifest.mjs.
 *
 * Não há escala nem câmera por animal: `modelFit` enquadra todo mundo na mesma
 * altura a partir da caixa delimitadora do .glb. O que se ajusta à mão é só o
 * que é decisão de direção — quanto o bicho impõe (`presence`), se ele flutua
 * (`lift`) e para onde olha (`rotationY`).
 */
export const animals = [
  {
    id: 'fox',
    name: 'Raposa-vermelha',
    scientificName: 'Vulpes vulpes',
    habitat: 'Florestas temperadas',
    chapter: 'Floresta',
    facts: [
      'Ouve um roedor se mexendo sob 60 cm de neve.',
      'Salta em arco e mergulha de cabeça para capturar o que só escutou.',
    ],
    model: 'models/fox.glb',
    presence: 0.72,
    rotationY: -1.15,
    palette: { bg: '#1d2b23', light: '#ffd9a0', accent: '#e8743b' },
  },
  {
    id: 'wolf',
    name: 'Lobo-cinzento',
    scientificName: 'Canis lupus',
    habitat: 'Florestas boreais e tundra',
    chapter: 'Floresta',
    facts: [
      'Em terreno aberto, o uivo viaja mais de 10 km.',
      'Uma alcateia quase sempre é só uma família: um casal e seus filhotes.',
    ],
    model: 'models/wolf.glb',
    presence: 0.82,
    rotationY: -1.15,
    palette: { bg: '#1b2430', light: '#cfe0ff', accent: '#8fa6bf' },
  },
  {
    id: 'stag',
    name: 'Veado-vermelho',
    scientificName: 'Cervus elaphus',
    habitat: 'Bosques e clareiras',
    chapter: 'Floresta',
    facts: [
      'A galhada cai e cresce inteira todo ano, até 2,5 cm por dia.',
      'É o tecido de crescimento mais rápido entre todos os mamíferos.',
    ],
    model: 'models/stag.glb',
    presence: 0.9,
    rotationY: -1.15,
    palette: { bg: '#2b3320', light: '#ffe9b8', accent: '#b98a4e' },
  },
  {
    id: 'horse',
    name: 'Cavalo',
    scientificName: 'Equus ferus caballus',
    habitat: 'Campos abertos',
    chapter: 'Campo',
    facts: [
      'Tem o maior olho entre os mamíferos terrestres.',
      'Enxerga quase 350° ao redor sem virar a cabeça.',
    ],
    model: 'models/horse.glb',
    presence: 0.92,
    rotationY: -1.15,
    palette: { bg: '#3a3324', light: '#ffdfa1', accent: '#d9a441' },
  },
  {
    id: 'alpaca',
    name: 'Alpaca',
    scientificName: 'Vicugna pacos',
    habitat: 'Altiplano andino',
    chapter: 'Campo',
    facts: [
      'A fibra é oca por dentro: aquece mais que a lã e pesa menos.',
      'O rebanho inteiro usa um único monte de esterco, sempre no mesmo lugar.',
    ],
    model: 'models/alpaca.glb',
    presence: 0.85,
    rotationY: -1.15,
    palette: { bg: '#3d4258', light: '#e5c9a8', accent: '#c9a227' },
  },
  {
    id: 'shark',
    name: 'Tubarão',
    scientificName: 'Carcharhinus',
    habitat: 'Oceanos temperados',
    chapter: 'Oceano',
    facts: [
      'Sente campos elétricos de um bilionésimo de volt pelas ampolas de Lorenzini.',
      'Precisa nadar para respirar: parar é deixar de passar água pelas guelras.',
    ],
    model: 'models/shark.glb',
    presence: 0.88,
    lift: 0.3,
    rotationY: -1.15,
    palette: { bg: '#0b2233', light: '#9fd8ff', accent: '#3f7fa6' },
  },
  {
    id: 'dolphin',
    name: 'Golfinho',
    scientificName: 'Delphinus delphis',
    habitat: 'Mares costeiros',
    chapter: 'Oceano',
    facts: [
      'Dorme com metade do cérebro por vez, um olho sempre aberto.',
      'Cada indivíduo inventa um assobio-assinatura — o equivalente a um nome próprio.',
    ],
    model: 'models/dolphin.glb',
    presence: 0.95,
    lift: 0.35,
    rotationY: -1.15,
    palette: { bg: '#0d3a4d', light: '#b8ecff', accent: '#4fc3d9' },
  },
  {
    id: 'trex',
    name: 'Tiranossauro',
    scientificName: 'Tyrannosaurus rex',
    habitat: 'Cretáceo tardio',
    chapter: 'Pré-história',
    facts: [
      'A mordida passava de 35 mil newtons — a mais forte já estimada em terra firme.',
      'Na adolescência ganhava perto de 2 kg por dia.',
    ],
    model: 'models/trex.glb',
    presence: 1,
    rotationY: -1.15,
    palette: { bg: '#2e1d1a', light: '#ffb27a', accent: '#c1440e' },
  },
]
