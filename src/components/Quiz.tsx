import { useState } from 'react'
import {
  isCorrect,
  isLatinPartCorrect,
  normalizeLatin,
  splitLatin,
  type Answer,
  type Test,
} from '../tests'
import type { Question } from '../data/questions'

type Props = {
  test: Test
  mistakes: boolean
  initialIndex: number
  initialAnswers: Answer[]
  onProgress: (answers: Answer[], index: number) => void
  onExit: () => void
  onFinish: (answers: Answer[]) => void
}

function Quiz({
  test,
  mistakes,
  initialIndex,
  initialAnswers,
  onProgress,
  onExit,
  onFinish,
}: Props) {
  const [index, setIndex] = useState(initialIndex)
  const [answers, setAnswers] = useState<Answer[]>(initialAnswers)
  const [draft, setDraft] = useState('')

  const question = test.questions[index]
  const selected = answers[index]
  const answered = selected !== undefined
  const isLast = index === test.questions.length - 1

  const answer = (value: Answer) => {
    if (answered) return
    const next = [...answers]
    next[index] = value
    setAnswers(next)
    onProgress(next, index)
  }

  const goNext = () => {
    if (isLast) {
      onFinish(answers)
    } else {
      setIndex(index + 1)
      setDraft('')
      onProgress(answers, index + 1)
    }
  }

  const correct = isCorrect(question, selected)

  return (
    <main className="page">
      <div className="quiz-top">
        <button className="link-button" onClick={onExit}>
          ← На головну
        </button>
        <span className="muted">
          {test.sectionTitle} · {test.title}
          {mistakes && ' · помилки'} · {index + 1} / {test.questions.length}
        </span>
      </div>
      <div className="progress thin">
        <div
          className="progress-fill"
          style={{ width: `${(index / test.questions.length) * 100}%` }}
        />
      </div>

      <section className="question-card">
        <span className="question-number">№ {question.n}</span>
        <h2 className="question-text">{question.question}</h2>

        {question.latin ? (
          <LatinInput
            key={question.n}
            question={question}
            answer={typeof selected === 'string' ? selected : undefined}
            draft={draft}
            onDraft={setDraft}
            onSubmit={() => answer(draft)}
          />
        ) : (
          <div className="options">
            {question.options.map((option, i) => {
              let state = ''
              if (answered) {
                if (i === question.correct) state = 'correct'
                else if (i === selected) state = 'wrong'
                else state = 'dim'
              }
              return (
                <button
                  key={i}
                  className={`option ${state}`}
                  onClick={() => answer(i)}
                  disabled={answered}
                >
                  <span className="option-letter">{i + 1}</span>
                  <span>{option}</span>
                </button>
              )
            })}
          </div>
        )}

        {answered && (
          <div className="feedback-row">
            <span className={`feedback ${correct ? 'correct' : 'wrong'}`}>
              {correct ? 'Правильно!' : 'Неправильно'}
            </span>
            <button className="primary-button" onClick={goNext} autoFocus>
              {isLast ? 'Завершити' : 'Далі →'}
            </button>
          </div>
        )}
      </section>
    </main>
  )
}

type LatinProps = {
  question: Question
  answer?: string
  draft: string
  onDraft: (value: string) => void
  onSubmit: () => void
}

// Поле для відповіді латиною; після перевірки — розбір по складових
function LatinInput({ question, answer, draft, onDraft, onSubmit }: LatinProps) {
  const latin = question.latin ?? []
  const count = latin.length
  if (answer === undefined) {
    return (
      <form
        className="latin-form"
        onSubmit={(e) => {
          e.preventDefault()
          if (draft.trim()) onSubmit()
        }}
      >
        <p className="muted">
          Запишіть латиною через кому — {count}{' '}
          {count === 1 ? 'складова' : count < 5 ? 'складові' : 'складових'}, порядок
          не важливий
        </p>
        <textarea
          className="latin-input"
          value={draft}
          onChange={(e) => onDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault()
              if (draft.trim()) onSubmit()
            }
          }}
          rows={3}
          autoFocus
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          lang="la"
          placeholder="наприклад: os nasale, vomer"
        />
        <button className="primary-button" type="submit" disabled={!draft.trim()}>
          Перевірити
        </button>
      </form>
    )
  }

  const given = splitLatin(answer)
  const extra = given.filter((part) => !isLatinPartCorrect(question, part))
  return (
    <div className="latin-review">
      <p className="muted">Ваша відповідь: {answer}</p>
      <ul className="latin-parts">
        {latin.map((part) => {
          const hit = given.includes(normalizeLatin(part))
          return (
            <li key={part} className={hit ? 'hit' : 'miss'}>
              <span className="latin-mark">{hit ? '✓' : '✗'}</span>
              {part}
            </li>
          )
        })}
        {extra.map((part, i) => (
          <li key={`extra-${i}`} className="extra">
            <span className="latin-mark">–</span>
            {part} <span className="muted">(зайве або з помилкою)</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default Quiz
