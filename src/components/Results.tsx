import {
  correctAnswerText,
  formatAnswer,
  isCorrect,
  type Answer,
  type Test,
  type TestResult,
} from '../tests'

type Props = {
  test: Test
  mistakes: boolean
  answers: Answer[]
  overall?: TestResult
  canRetryMistakes: boolean
  onHome: () => void
  onRetry: () => void
  onRetryMistakes: () => void
}

function Results({
  test,
  mistakes,
  answers,
  overall,
  canRetryMistakes,
  onHome,
  onRetry,
  onRetryMistakes,
}: Props) {
  const total = test.questions.length
  const correct = test.questions.filter((q, i) => isCorrect(q, answers[i])).length
  const percent = Math.round((correct / total) * 100)
  const mistakesLeft = overall?.wrong?.length ?? 0

  return (
    <main className="page">
      <header className="results-header">
        <h1>
          {test.sectionTitle} · {test.title}
          {mistakes ? ' · помилки виправлено' : ' завершено'}
        </h1>
        <p className="score">
          {correct} з {total} · <strong>{percent}%</strong>
        </p>
        {mistakes && overall && (
          <p className="muted">
            Весь тест: {overall.correct} з {overall.total} ·{' '}
            {Math.round((overall.correct / overall.total) * 100)}%
          </p>
        )}
        <div className="results-actions">
          {canRetryMistakes && (
            <button className="primary-button" onClick={onRetryMistakes}>
              Перепройти неправильні ({mistakesLeft})
            </button>
          )}
          <button
            className={canRetryMistakes ? 'secondary-button' : 'primary-button'}
            onClick={onRetry}
          >
            Пройти ще раз
          </button>
          <button className="secondary-button" onClick={onHome}>
            На головну
          </button>
        </div>
      </header>

      <ol className="review-list">
        {test.questions.map((q, i) => {
          const ok = isCorrect(q, answers[i])
          return (
            <li key={q.n} className={`review-item ${ok ? 'correct' : 'wrong'}`}>
              <div className="review-head">
                <span className="question-number">№ {q.n}</span>
                <span className={`badge ${ok ? 'correct' : 'wrong'}`}>
                  {ok ? '✓ правильно' : '✗ неправильно'}
                </span>
              </div>
              <p className="review-question">{q.question}</p>
              <p className="review-answer">
                <span className="muted">Ваша відповідь: </span>
                <span className={ok ? 'text-correct' : 'text-wrong'}>
                  {formatAnswer(q, answers[i])}
                </span>
              </p>
              {!ok && (
                <p className="review-answer">
                  <span className="muted">Правильна відповідь: </span>
                  <span className="text-correct">{correctAnswerText(q)}</span>
                </p>
              )}
            </li>
          )
        })}
      </ol>
    </main>
  )
}

export default Results
