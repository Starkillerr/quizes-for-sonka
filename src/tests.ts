import { sections, type Question, type Section } from './data/questions'
import { sprotyvQuestions } from './data/questions-spr'
import { anatomyTopics } from './data/questions-anatomy'

export type Test = {
  id: string
  sectionTitle: string
  title: string
  from: number
  to: number
  questions: Question[]
}

export type SectionTests = { id: string; title: string; tests: Test[] }

const TEST_SIZE = 50

// Тести йдуть за номерами з файлу: 1–50, 51–100, ... (останній — до кінця розділу).
// withAllTest — додати в кінці тест з усіма питаннями розділу.
const toSectionTests = (section: Section, withAllTest = false): SectionTests => {
  const lastNumber = Math.max(...section.questions.map((q) => q.n))
  const tests = Array.from(
    { length: Math.ceil(lastNumber / TEST_SIZE) },
    (_, i): Test => {
      const from = i * TEST_SIZE + 1
      const to = Math.min(from + TEST_SIZE - 1, lastNumber)
      return {
        id: `${section.id}-${i + 1}`,
        sectionTitle: section.title,
        title: `Тест ${i + 1}`,
        from,
        to,
        questions: section.questions.filter((q) => q.n >= from && q.n <= to),
      }
    },
  ).filter((test) => test.questions.length > 0)
  if (withAllTest) {
    tests.push({
      id: `${section.id}-all`,
      sectionTitle: section.title,
      title: 'Всі питання',
      from: 1,
      to: lastNumber,
      questions: section.questions,
    })
  }
  return { id: section.id, title: section.title, tests }
}

export type Subject = {
  id: string
  title: string
  heading: string
  // У джерелі правильна відповідь завжди перша — перемішуємо варіанти
  shuffleOptions: boolean
  sections: SectionTests[]
}

export const subjects: Subject[] = [
  {
    id: 'biology',
    title: 'Біологія',
    heading: 'Тести з біології спеціально для Софійки',
    shuffleOptions: false,
    sections: sections.map((section) => toSectionTests(section)),
  },
  {
    id: 'sprotyv',
    title: 'Спротив',
    heading: 'Тести зі спротиву спеціально для Софійки',
    shuffleOptions: true,
    sections: [
      toSectionTests(
        { id: 'sprotyv', title: 'Спротив', questions: sprotyvQuestions },
        true,
      ),
    ],
  },
  {
    id: 'anatomy',
    title: 'Анатомія',
    heading: 'Тести з анатомії спеціально для Софійки',
    shuffleOptions: false,
    sections: [anatomySection()],
  },
]

// Кожна ямка — окремий тест, плюс тест з усіма питаннями
function anatomySection(): SectionTests {
  const range = (questions: Question[]) => ({
    from: Math.min(...questions.map((q) => q.n)),
    to: Math.max(...questions.map((q) => q.n)),
  })
  const tests: Test[] = anatomyTopics.map((topic) => ({
    id: topic.id,
    sectionTitle: 'Анатомія',
    title: topic.title,
    ...range(topic.questions),
    questions: topic.questions,
  }))
  const all = anatomyTopics.flatMap((t) => t.questions)
  tests.push({
    id: 'anatomy-all',
    sectionTitle: 'Анатомія',
    title: 'Всі питання',
    ...range(all),
    questions: all,
  })
  return { id: 'anatomy', title: 'Анатомія', tests }
}

export const subjectsById: Record<string, Subject> = Object.fromEntries(
  subjects.map((s) => [s.id, s]),
)

const allTests = subjects.flatMap((subject) =>
  subject.sections.flatMap((section) =>
    section.tests.map((test) => ({ test, subject })),
  ),
)

export const testsById: Record<string, Test> = Object.fromEntries(
  allTests.map(({ test }) => [test.id, test]),
)

export const subjectOfTest: Record<string, Subject> = Object.fromEntries(
  allTests.map(({ test, subject }) => [test.id, subject]),
)

// Незавершене проходження, щоб після виходу продовжити з того ж питання.
// questions зберігаємо цілими — разом із перемішаними варіантами.
export type Progress = {
  mistakes: boolean
  questions: Question[]
  answers: Answer[]
  index: number
}

// Номер обраного варіанту або введений текст (для питань з latin)
export type Answer = number | string

// Нормалізуємо одну складову: регістр, зайві пробіли й крапки не важливі
export const normalizeLatin = (part: string) =>
  part.toLowerCase().replace(/\s+/g, ' ').replace(/^[\s.]+|[\s.]+$/g, '')

export const splitLatin = (text: string) =>
  text.split(/[,;\n]/).map(normalizeLatin).filter(Boolean)

export const isLatinPartCorrect = (question: Question, part: string) =>
  (question.latin ?? []).some((l) => normalizeLatin(l) === normalizeLatin(part))

// Правильно лише якщо введено всі складові і нічого зайвого; порядок — будь-який
export function isCorrect(question: Question, answer: Answer | undefined): boolean {
  if (answer === undefined) return false
  if (!question.latin) return answer === question.correct
  if (typeof answer !== 'string') return false
  const given = new Set(splitLatin(answer))
  const expected = new Set(question.latin.map(normalizeLatin))
  return given.size === expected.size && [...expected].every((p) => given.has(p))
}

export function formatAnswer(question: Question, answer: Answer | undefined): string {
  if (answer === undefined) return '—'
  if (typeof answer === 'string') return answer.trim() || '—'
  return question.options[answer] ?? '—'
}

export const correctAnswerText = (question: Question) =>
  question.latin ? question.latin.join(', ') : question.options[question.correct]

const PROGRESS_KEY = 'bio-quiz-progress'

export function loadProgress(): Record<string, Progress> {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function saveProgress(testId: string, progress: Progress | null) {
  const all = loadProgress()
  if (progress) all[testId] = progress
  else delete all[testId]
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(all))
  } catch {
    // localStorage недоступний — прогрес просто не збережеться
  }
}

// 1–4 (крім 11–14) → few, решта → many; для «питання/питань», «тести/тестів»
export function plural(n: number, few: string, many: string) {
  const last = n % 10
  const teen = n % 100 >= 11 && n % 100 <= 14
  return !teen && last >= 1 && last <= 4 ? few : many
}

export function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export function shuffleOptions(question: Question): Question {
  const order = shuffle(question.options.map((_, i) => i))
  return {
    ...question,
    options: order.map((i) => question.options[i]),
    correct: order.indexOf(question.correct),
  }
}

// wrong — номери питань, на які ще не відповіли правильно
export type TestResult = { correct: number; total: number; wrong?: number[] }

// Менше помилок — окремий тест на помилки не пропонуємо
export const MIN_MISTAKES = 3

export function mistakesTest(test: Test, result?: TestResult): Test | null {
  const wrong = result?.wrong ?? []
  if (wrong.length < MIN_MISTAKES) return null
  return { ...test, questions: test.questions.filter((q) => wrong.includes(q.n)) }
}

const STORAGE_KEY = 'bio-quiz-results-v2'

export function loadResults(): Record<string, TestResult> {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}')
  } catch {
    return {}
  }
}

export function saveResult(testId: string, result: TestResult) {
  const all = loadResults()
  all[testId] = result
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
  } catch {
    // localStorage недоступний — результат просто не збережеться
  }
}
