import {
  mistakesTest,
  plural,
  type Progress,
  type Subject,
  type TestResult,
} from '../tests'

type Props = {
  subject: Subject
  results: Record<string, TestResult>
  progress: Record<string, Progress>
  onStart: (testId: string, mistakes?: boolean, fresh?: boolean) => void
  onBack: () => void
}

function Home({ subject, results, progress, onStart, onBack }: Props) {
  const showSectionTitles = subject.sections.length > 1
  return (
    <main className="page">
      <button className="link-button" onClick={onBack}>
        ← Усі предмети
      </button>
      <header className="page-header">
        <h1>{subject.heading}</h1>
        <p className="muted">Оберіть тест, щоб почати</p>
      </header>

      {subject.sections.map((section) => (
        <section key={section.id} className="section">
          {showSectionTitles && <h2 className="section-title">{section.title}</h2>}
          <ul className="test-list">
            {section.tests.map((test) => {
              const result = results[test.id]
              const percent = result
                ? Math.round((result.correct / result.total) * 100)
                : null
              const mistakes = mistakesTest(test, result)
              const saved = progress[test.id]
              const savedAt = saved && `${saved.index + 1} з ${saved.questions.length}`
              return (
                <li key={test.id}>
                  <button className="test-card" onClick={() => onStart(test.id)}>
                    <div className="test-card-top">
                      <span className="test-title">Тест {test.number}</span>
                      <span className="muted">
                        Питання {test.from}–{test.to} · {test.questions.length} шт.
                      </span>
                    </div>
                    <div className="progress-row">
                      <div className="progress">
                        <div
                          className={`progress-fill ${level(percent)}`}
                          style={{ width: `${percent ?? 0}%` }}
                        />
                      </div>
                      <span className="progress-label">
                        {percent === null ? 'не пройдено' : `${percent}%`}
                      </span>
                    </div>
                  </button>
                  {saved && !saved.mistakes && (
                    <div className="resume-row">
                      <button className="resume-link" onClick={() => onStart(test.id)}>
                        ▶ Продовжити · питання {savedAt}
                      </button>
                      <button
                        className="link-button small"
                        onClick={() => onStart(test.id, false, true)}
                      >
                        Почати заново
                      </button>
                    </div>
                  )}
                  {mistakes && (
                    <button
                      className="mistakes-link"
                      onClick={() => onStart(test.id, true)}
                    >
                      {saved?.mistakes
                        ? `↳ Продовжити неправильні · питання ${savedAt}`
                        : `↳ Перепройти неправильні · ${mistakes.questions.length} ${plural(mistakes.questions.length, 'питання', 'питань')}`}
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </main>
  )
}

function level(percent: number | null) {
  if (percent === null) return ''
  if (percent >= 80) return 'good'
  if (percent >= 50) return 'mid'
  return 'bad'
}

export default Home
