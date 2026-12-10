import { ArrowRight, CalendarClock, CircleCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Empty, IconTile, PageHeading } from '../components/ui'
import { modulesById } from '../data/curriculum'
import { drillsById } from '../data/drills'
import { reviewTopic } from '../data/review-questions'
import { useAcademy } from '../state/AcademyContext'
import type { ReviewRecord } from '../state/progress'

const dateFormat = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium' })

function reviewTitle(item: ReviewRecord) {
  return (item.kind === 'lesson' ? modulesById.get(item.targetId) : drillsById.get(item.targetId))?.title ?? 'Review this concept'
}

function ReviewQuestion({ itemKey, item, close }: { itemKey: string; item: ReviewRecord; close: () => void }) {
  const { recordReview } = useAcademy()
  const questionId = useId()
  const message = useRef<HTMLDivElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const [choice, setChoice] = useState<number | null>(null)
  const [result, setResult] = useState<'correct' | 'incorrect' | null>(null)
  const topic = reviewTopic(item.targetId)
  const question = topic.questions[item.stage]
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => { if (result) message.current?.focus() }, [result])

  return <section className="panel learner-panel learner-subsection" aria-labelledby={`${questionId}-title`}>
    <h2 id={`${questionId}-title`} tabIndex={-1} ref={heading}>{topic.title}</h2>
    <form onSubmit={event => {
      event.preventDefault()
      if (choice === null || result) return
      const passed = choice === question.answer
      recordReview(itemKey, item.stage, passed)
      setResult(passed ? 'correct' : 'incorrect')
    }}>
      <fieldset className="quiz-question">
        <legend>{question.question}</legend>
        {question.choices.map((option, index) => <label className={`quiz-choice ${choice === index ? 'selected' : ''}`} key={option}>
          <input type="radio" name={questionId} checked={choice === index} disabled={Boolean(result)} onChange={() => setChoice(index)} />
          <span>{option}</span>
        </label>)}
      </fieldset>
      {result && <div className={`quiz-feedback ${result === 'correct' ? 'correct' : ''}`} tabIndex={-1} ref={message}>
        <p><strong>{result === 'correct' ? 'Correct.' : 'Review this scenario.'}</strong> {question.explanation}</p>
        <p>{result === 'incorrect' ? 'Try the concept again in three days.' : item.stage === 0 ? 'The next review is scheduled in seven days.' : 'You completed this review cycle.'}</p>
      </div>}
      <div className="learner-actions">
        {!result && <button className="button button-primary" type="submit" disabled={choice === null}>Check review answer</button>}
        <button type="button" className="button button-secondary" onClick={close}>{result ? 'Back to review queue' : 'Cancel review'}</button>
      </div>
    </form>
  </section>
}

export function ReviewView() {
  const { progress } = useAcademy()
  const [session, setSession] = useState<{ key: string; item: ReviewRecord } | null>(null)
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(id)
  }, [])
  const entries = Object.entries(progress.reviewQueue).sort(([, a], [, b]) => Date.parse(a.dueAt) - Date.parse(b.dueAt))
  const due = entries.filter(([, item]) => Date.parse(item.dueAt) <= now)
  const upcoming = entries.filter(([, item]) => Date.parse(item.dueAt) > now)

  return <div className="container page learner-page">
    <PageHeading title="Review queue" description="Revisit missed knowledge checks and verification drills with a new scenario. Your queue is saved in this browser." back={{ href: '#/practice', label: 'Practice' }} />
    {session ? <ReviewQuestion key={session.key} itemKey={session.key} item={session.item} close={() => {
      setSession(null)
      document.getElementById('main')?.focus({ preventScroll: true })
    }} />
      : entries.length ? <>
        <section className="panel learner-panel access-next" aria-label="Review schedule"><IconTile icon={CalendarClock} /><div><strong>{due.length} due now</strong><p>{upcoming.length} upcoming. You can practise any item ahead of schedule.</p></div></section>
        {[{ heading: 'Due now', items: due }, { heading: 'Upcoming', items: upcoming }].map(group => group.items.length > 0 && <section className="learner-subsection" key={group.heading}>
          <h2>{group.heading}</h2>
          <div className="lesson-list panel review-list">{group.items.map(([key, item]) => <article className="lesson-row" key={key} aria-label={reviewTitle(item)}>
            <div><strong>{reviewTopic(item.targetId).title}</strong><span>{reviewTitle(item)}</span><span>{item.stage === 0 ? 'First review' : 'Follow-up review'} · {dateFormat.format(new Date(item.dueAt))}</span></div>
            <button className="button button-secondary button-small" type="button" onClick={() => setSession({ key, item })}>Review now <ArrowRight size={15} /></button>
          </article>)}</div>
        </section>)}
      </> : <Empty title="Your review queue is clear" description="A missed answer adds an alternate scenario to review here."><a className="button button-secondary" href="#/drills"><CircleCheck size={16} /> Try a verification drill</a></Empty>}
  </div>
}
