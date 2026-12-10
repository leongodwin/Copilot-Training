import { ArrowRight, CheckCircle2, ClipboardList, Lightbulb, ShieldAlert, Target } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { roleModules } from '../data/curriculum'
import { coworkModules } from '../data/cowork'
import { CoworkPracticeFiles } from './Cowork'
import { prompts } from '../data/prompts'
import { rolesById } from '../data/roles'
import { missingTools } from '../data/access'
import type { Module } from '../data/types'
import { PromptCard } from '../components/PromptCard'
import { PracticePack } from '../components/PracticePack'
import { VisualWalkthrough } from '../components/VisualWalkthrough'
import { Completed, Duration, IconTile, LevelBadge, PageHeading, Sources } from '../components/ui'
import { useAcademy } from '../state/AcademyContext'

const promptFramework = { label: 'Write a great prompt in Microsoft Copilot', url: 'https://support.microsoft.com/en-us/microsoft-365-copilot/write-a-great-prompt-in-microsoft-365-copilot' }

function KnowledgeCheck({ lesson }: { lesson: Module }) {
  const { progress, recordQuiz, finishLesson } = useAcademy()
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [submitted, setSubmitted] = useState(false)
  const [passed, setPassed] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const feedback = useRef<HTMLParagraphElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const quizId = useId()
  const complete = progress.completedModuleIds.includes(lesson.id)
  const best = progress.quizScores[lesson.id]?.best

  useEffect(() => { if (submitted) feedback.current?.focus() }, [submitted])

  return <section id="knowledge-check" className="lesson-section check-panel panel" aria-labelledby="check-title">
    <div className="check-heading"><IconTile icon={ClipboardList} /><div><h2 id="check-title" ref={heading} tabIndex={-1}>Knowledge check</h2><p>About 60 seconds</p></div>{complete && <Completed />}</div>
    {best !== undefined && !submitted && <p className="meta best-score">Best score: {best}%</p>}
    <form ref={form} onSubmit={event => {
      event.preventDefault()
      const correct = lesson.quiz.filter((question, index) => question.answer === answers[index]).length
      const score = Math.round(correct / lesson.quiz.length * 100)
      recordQuiz(lesson.id, score)
      setPassed(score === 100)
      setSubmitted(true)
    }}>
      {lesson.quiz.map((question, index) => <fieldset className="quiz-question" key={question.question}>
        <legend>{question.question}</legend>
        {question.choices.map((choice, choiceIndex) => <label className={`quiz-choice ${answers[index] === choiceIndex ? 'selected' : ''}`} key={choice}>
          <input type="radio" name={`${quizId}-${index}`} value={choiceIndex} required checked={answers[index] === choiceIndex} disabled={submitted} onChange={() => setAnswers({ ...answers, [index]: choiceIndex })} /><span>{choice}</span>
        </label>)}
        {submitted && <p className={answers[index] === question.answer ? 'quiz-feedback correct' : 'quiz-feedback'} ref={index === 0 ? feedback : undefined} tabIndex={-1}><strong>{answers[index] === question.answer ? 'Correct. ' : 'Review this scenario. '}</strong>{question.explanation}</p>}
      </fieldset>)}
      <div className="quiz-actions">
        {!submitted && <button type="submit" className="button button-primary" disabled={Object.keys(answers).length !== lesson.quiz.length}>Check {lesson.quiz.length === 1 ? 'answer' : 'answers'}</button>}
        {submitted && !passed && <button type="button" className="button button-secondary" onClick={() => {
          setAnswers({})
          setSubmitted(false)
          requestAnimationFrame(() => form.current?.querySelector('input')?.focus())
        }}>Try again</button>}
        {submitted && !passed && <a className="text-link" href="#/review">Review queue</a>}
        {!complete && (best === 100 || passed) && <button type="button" className="button button-primary" onClick={() => { finishLesson(lesson.id); heading.current?.focus() }}><CheckCircle2 size={17} /> Mark complete</button>}
      </div>
    </form>
  </section>
}

export function Lesson({ lesson }: { lesson: Module }) {
  const { progress } = useAcademy()
  const role = rolesById.get(lesson.roleId)
  const cowork = lesson.app === 'Cowork'
  const lessons = cowork ? coworkModules : roleModules(lesson.roleId)
  const next = [...lessons.slice(lessons.indexOf(lesson) + 1), ...lessons.slice(0, lessons.indexOf(lesson))].find(item => !progress.completedModuleIds.includes(item.id))
  const isComplete = progress.completedModuleIds.includes(lesson.id)
  const modulePrompts = prompts.filter(prompt => prompt.moduleId === lesson.id)
  const unavailable = progress.access === null ? [] : missingTools(lesson, progress.access)

  return <div className="container page lesson-page">
    <PageHeading title={lesson.title} description={lesson.objective} back={cowork ? { href: '#/cowork', label: 'Cowork training' } : { href: `#/path/${lesson.roleId}`, label: role?.name ?? 'Learning path' }} />
    <div className="lesson-meta"><LevelBadge level={lesson.level} /><span className="chip">{lesson.app}</span><Duration minutes={lesson.minutes} />{isComplete && <Completed />}</div>
    <div className="lesson-layout">
      <div className="lesson-content">
        <section className="lesson-section" aria-labelledby="scenario-title">
          <h2 id="scenario-title">The scenario</h2>
          <div className="scenario-grid"><article className="scenario panel"><h3>Before</h3><p>{lesson.before}</p></article><article className="scenario scenario-after panel"><h3>With Copilot</h3><p>{lesson.after}</p></article></div>
        </section>
        {unavailable.length > 0 && <div className="panel learner-panel access-note">
          <strong>Tools to check for this lesson</strong>
          <p>{unavailable.map(tool => tool.name).join(', ')}. {cowork ? 'Use the academy’s simulation while you check your work access.' : 'Use the practice pack and worked example while you check your access.'}</p>
          <a className="text-link" href="#/access">Update my Copilot access</a>
        </div>}
        {cowork ? <section className="panel learner-panel access-note" aria-label="Fictional lesson materials"><strong>Practise with fictional inputs</strong><p>Download the sources for this lesson or rehearse task planning, approvals and verification in the browser lab.</p><CoworkPracticeFiles lessonId={lesson.id} /><div className="learner-actions"><a className="text-link" href="#/cowork-lab">Open the Cowork practice lab <ArrowRight size={16} /></a></div></section> : <PracticePack roleId={lesson.roleId} lessonId={lesson.id} />}
        <section className="lesson-section" aria-labelledby="walkthrough-title"><h2 id="walkthrough-title">Walkthrough</h2><p className="section-note">Practise in your Microsoft 365 apps with approved or fictional examples.</p><ol className="steps panel">{lesson.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol></section>
        <VisualWalkthrough app={lesson.app} />
        <section className="lesson-section" aria-labelledby="practice-title"><h2 id="practice-title">Practise the prompts</h2><p className="section-note">Replace bracketed fields, then copy the prompt into the indicated app.</p><div className="lesson-prompt-list">{modulePrompts.map(prompt => <PromptCard key={prompt.id} prompt={prompt} inLesson />)}</div></section>
        <section className="lesson-section coach-grid" aria-label="Tips and common pitfalls">
          <div className="coach panel"><h2><Lightbulb size={20} /> Pro tips</h2><ul>{lesson.tips.map(tip => <li key={tip}>{tip}</li>)}</ul></div>
          <div className="coach panel"><h2><ShieldAlert size={20} /> Common pitfalls</h2><ul>{lesson.pitfalls.map(pitfall => <li key={pitfall}>{pitfall}</li>)}</ul></div>
        </section>
        <KnowledgeCheck lesson={lesson} />
        {isComplete && <div className="lesson-next"><a className="button button-primary" href={next ? `#/lesson/${next.id}` : cowork ? '#/cowork' : '#/progress'}>{next ? 'Next lesson' : cowork ? 'View Cowork progress' : 'View certificate'} <ArrowRight size={17} /></a></div>}
      </div>
      <aside className="lesson-aside panel"><IconTile icon={Target} /><h2>In this lesson</h2><ul><li>Read the scenario and follow the walkthrough.</li><li>Adapt both prompts for your work.</li><li>Pass the quick check to complete the lesson.</li></ul>
        <Sources sources={[...new Map([...(lesson.sources ?? []), promptFramework].map(source => [source.url, source])).values()]} />
      </aside>
    </div>
  </div>
}
