// Питання з анатомії: відповідь — перелік складових латиною через кому.
// Порядок не важливий, але зараховується лише повний і точний перелік.
// Номери n наскрізні, щоб тест «Всі питання» міг відстежувати помилки.
import type { Question } from './questions'

export type AnatomyTopic = { id: string; title: string; questions: Question[] }

const q = (n: number, question: string, latin: string[]): Question => ({
  n,
  question,
  options: [],
  correct: -1,
  latin,
})

export const anatomyTopics: AnatomyTopic[] = [
  {
    id: 'anatomy-temporal',
    title: 'Скронева ямка',
    questions: [
      q(1, 'Скронева ямка: присередня стінка утворена', [
        'facies temporalis ossis frontalis',
        'facies temporalis alae majoris ossis sphenoidalis',
        'facies temporalis partis squamosae ossis temporalis',
        'facies externa ossis parietalis',
      ]),
      q(2, 'Скронева ямка: зовнішня стінка представлена', [
        'arcus zygomaticus',
        'processus zygomaticus ossis temporalis',
        'processus temporalis ossis zygomatici',
      ]),
      q(3, 'Скронева ямка: передня стінка представлена', ['os zygomaticum']),
    ],
  },
  {
    id: 'anatomy-pterygopalatine',
    title: 'Крило-піднебінна ямка',
    questions: [
      q(4, 'Крило-піднебінна ямка: передня стінка утворена', [
        'tuber maxillae',
        'facies infratemporalis maxillae',
      ]),
      q(5, 'Крило-піднебінна ямка: задня стінка представлена', [
        'processus pterygoideus ossis sphenoidalis',
      ]),
      q(6, 'Крило-піднебінна ямка: присередня стінка утворена', [
        'lamina perpendicularis ossis palatini',
      ]),
      q(7, 'Крило-піднебінна ямка: верхня стінка представлена', [
        'facies maxillaris alae majoris ossis sphenoidalis',
      ]),
    ],
  },
  {
    id: 'anatomy-orbit',
    title: 'Очна ямка',
    questions: [
      q(8, 'Очна ямка: верхня стінка представлена', [
        'pars orbitalis ossis frontalis',
        'ala minor ossis sphenoidalis',
      ]),
      q(9, 'Очна ямка: нижня стінка утворена', [
        'facies orbitalis maxillae',
        'facies orbitalis ossis zygomatici',
        'processus orbitalis ossis palatini',
      ]),
      q(10, 'Очна ямка: присередня стінка представлена', [
        'processus frontalis maxillae',
        'os lacrimale',
        'lamina orbitalis ossis ethmoidalis',
        'corpus ossis sphenoidalis',
      ]),
      q(11, 'Очна ямка: бічну стінку утворюють', [
        'facies orbitalis alae majoris ossis sphenoidalis',
        'facies orbitalis ossis zygomatici',
        'processus zygomaticus ossis frontalis',
      ]),
    ],
  },
  {
    id: 'anatomy-nasal',
    title: 'Кісткова носова порожнина',
    questions: [
      q(12, 'Кісткова носова порожнина: верхня стінка представлена', [
        'os nasale',
        'pars nasalis ossis frontalis',
        'lamina cribrosa ossis ethmoidalis',
        'corpus ossis sphenoidalis',
      ]),
      q(13, 'Кісткова носова порожнина: нижня стінка утворена', [
        'palatum durum',
        'processus palatinus maxillae',
        'lamina horizontalis ossis palatini',
      ]),
      q(14, 'Кісткова носова порожнина: бічну (латеральну) стінку утворюють', [
        'os lacrimale',
        'conchae nasales superior et media',
        'concha nasalis inferior',
        'facies nasalis maxillae',
        'processus frontalis maxillae',
        'lamina perpendicularis ossis palatini',
        'lamina medialis processus pterygoidei ossis sphenoidalis',
      ]),
      q(15, 'Кісткова носова порожнина: кісткову носову перегородку утворюють', [
        'lamina perpendicularis ossis ethmoidalis',
        'vomer',
        'crista nasalis processus palatini maxillae',
      ]),
    ],
  },
]
