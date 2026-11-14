import { plural, subjects, type TestResult } from '../tests'

type Props = {
  results: Record<string, TestResult>
  onOpen: (subjectId: string) => void
}

function Subjects({ results, onOpen }: Props) {
  return (
    <main className="page">
      <header className="page-header">
        <h1>Тести спеціально для Софійки</h1>
        <p className="muted">Оберіть предмет</p>
      </header>

      <ul className="test-list">
        {subjects.map((subject) => {
          const tests = subject.sections.flatMap((s) => s.tests)
          const questions = tests.reduce((sum, t) => sum + t.questions.length, 0)
          const passed = tests.filter((t) => results[t.id]).length
          return (
            <li key={subject.id}>
              <button className="test-card" onClick={() => onOpen(subject.id)}>
                <div className="test-card-top">
                  <span className="test-title">{subject.title}</span>
                  <span className="muted">
                    {tests.length} {plural(tests.length, 'тести', 'тестів')} ·{' '}
                    {questions} {plural(questions, 'питання', 'питань')}
                  </span>
                </div>
                <span className="muted">
                  Пройдено {passed} з {tests.length}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </main>
  )
}

export default Subjects
