import { useState } from 'react'
import Home from './components/Home'
import Quiz from './components/Quiz'
import Results from './components/Results'
import Subjects from './components/Subjects'
import {
  isCorrect,
  loadProgress,
  loadResults,
  mistakesTest,
  saveProgress,
  saveResult,
  shuffle,
  shuffleOptions,
  subjectOfTest,
  subjectsById,
  testsById,
  type Answer,
  type Progress,
  type Test,
} from './tests'

// questions — питання саме цього проходження (весь тест або лише помилки)
type Run = { testId: string; mistakes: boolean; questions: Test['questions'] }

type View =
  | { name: 'subjects' }
  | { name: 'home'; subjectId: string }
  | ({ name: 'quiz'; answers: Answer[]; index: number } & Run)
  | ({ name: 'results'; answers: Answer[] } & Run)

function App() {
  const [view, setView] = useState<View>({ name: 'subjects' })
  const [results, setResults] = useState(loadResults)
  const [progress, setProgress] = useState(loadProgress)

  const updateProgress = (testId: string, value: Progress | null) => {
    saveProgress(testId, value)
    setProgress(loadProgress())
  }

  // fresh — почати заново, навіть якщо є незавершене проходження
  const start = (testId: string, mistakes = false, fresh = false) => {
    const saved = progress[testId]
    if (!fresh && saved && saved.mistakes === mistakes) {
      setView({ name: 'quiz', testId, ...saved })
      return
    }
    const test = testsById[testId]
    const run = mistakes ? mistakesTest(test, results[testId]) : test
    if (!run) return
    // Порядок питань — випадковий щоразу; варіанти — лише якщо так задано для предмета
    const questions = shuffle(
      subjectOfTest[testId].shuffleOptions
        ? run.questions.map(shuffleOptions)
        : run.questions,
    )
    updateProgress(testId, null)
    setView({ name: 'quiz', testId, mistakes, questions, answers: [], index: 0 })
  }

  if (view.name === 'subjects') {
    return (
      <Subjects
        results={results}
        onOpen={(subjectId) => setView({ name: 'home', subjectId })}
      />
    )
  }

  if (view.name === 'home') {
    return (
      <Home
        subject={subjectsById[view.subjectId]}
        results={results}
        progress={progress}
        onStart={start}
        onBack={() => setView({ name: 'subjects' })}
      />
    )
  }

  const fullTest = testsById[view.testId]
  const runTest = { ...fullTest, questions: view.questions }
  const goHome = () =>
    setView({ name: 'home', subjectId: subjectOfTest[view.testId].id })

  if (view.name === 'quiz') {
    return (
      <Quiz
        test={runTest}
        mistakes={view.mistakes}
        initialIndex={view.index}
        initialAnswers={view.answers}
        onProgress={(answers, index) =>
          updateProgress(view.testId, {
            mistakes: view.mistakes,
            questions: view.questions,
            answers,
            index,
          })
        }
        onExit={goHome}
        onFinish={(answers) => {
          updateProgress(view.testId, null)
          // У режимі помилок решта питань уже правильні, тож рахуємо від усього тесту
          const wrong = runTest.questions
            .filter((q, i) => !isCorrect(q, answers[i]))
            .map((q) => q.n)
          const total = fullTest.questions.length
          saveResult(fullTest.id, { correct: total - wrong.length, total, wrong })
          setResults(loadResults())
          setView({ ...view, name: 'results', answers })
        }}
      />
    )
  }

  return (
    <Results
      test={runTest}
      mistakes={view.mistakes}
      answers={view.answers}
      overall={results[fullTest.id]}
      canRetryMistakes={mistakesTest(fullTest, results[fullTest.id]) !== null}
      onHome={goHome}
      onRetry={() => start(view.testId, false, true)}
      onRetryMistakes={() => start(view.testId, true, true)}
    />
  )
}

export default App
