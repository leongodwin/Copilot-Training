import { ArrowRight, BookOpen, Calculator, CheckCircle2, Download, ExternalLink, ListChecks, Mail, Sparkles } from 'lucide-react'
import { useState } from 'react'
import { copyText } from '../components/PromptCard'
import { IconTile, PageHeading, Sources } from '../components/ui'
import { pilotModes, pilotTasks, type PilotTask } from '../data/pilot-tasks'
import { practicePacks } from '../data/practice-packs'
import { useAcademy } from '../state/AcademyContext'
import './pilot-start.css'

const icons = { Outlook: Mail, Teams: ListChecks, Excel: Calculator }

export function PilotTaskCards() {
  return <div className="feature-grid">{pilotTasks.map(task => <a className="feature-card panel" href={`#/start/${task.id}/practice`} key={task.id}>
    <div className="feature-top"><IconTile icon={icons[task.app]} /><span className="chip">5 min</span></div>
    <strong>{task.title}</strong><span className="feature-description">{task.outcome}</span>
    <div className="feature-foot"><span className="meta">{task.app}</span><ArrowRight size={18} aria-hidden="true" /></div>
  </a>)}</div>
}

function taskSource(task: PilotTask) {
  const pack = practicePacks[task.roleId]
  if (task.app !== 'Excel') return pack.transcript.map(([time, speaker, words]) => `[${time}] ${speaker}: ${words}`).join('\n')
  const lines = pack.rows.filter(([name]) => ['Support', 'Operations', 'Office supplies'].some(item => name === item))
  return lines.map(([name, period, budget, actual]) => `${name}, ${period}. Budget GBP ${budget}. Actual GBP ${actual === null ? 'missing' : actual}.`).join('\n')
}

function CopyBlock({ text, label }: { text: string; label: string }) {
  const { notify } = useAcademy()
  const [fallback, setFallback] = useState(false)
  return <>
    <button className="button button-primary" type="button" onClick={async () => {
      const copied = await copyText(text)
      setFallback(!copied)
      if (copied) notify('Copied to clipboard')
    }}>{label}</button>
    {fallback && <label className="field pilot-manual-copy"><span>Select and copy this text</span><textarea rows={5} value={text} readOnly onFocus={event => event.currentTarget.select()} /></label>}
  </>
}

function BrowserExercise({ task }: { task: PilotTask }) {
  const [draft, setDraft] = useState('')
  const [checked, setChecked] = useState<number[]>([])
  return <section className="learner-panel panel pilot-exercise" aria-labelledby="browser-exercise">
    <h2 id="browser-exercise">Make a draft and check it</h2>
    <p>Use the fictional source above to create your result. This draft is temporary. Copy it before leaving the page.</p>
    <label className="field"><span>Your practice draft</span><textarea rows={5} value={draft} maxLength={4000} onChange={event => setDraft(event.target.value)} /></label>
    <fieldset className="pilot-checklist" disabled={!draft.trim()}><legend>Check your result</legend>{task.checks.map((check, index) => <label key={check}>
      <input type="checkbox" checked={checked.includes(index)} onChange={event => setChecked(previous => event.target.checked ? [...previous, index] : previous.filter(item => item !== index))} /><span>{check}</span>
    </label>)}</fieldset>
    {draft.trim() && checked.length === task.checks.length && <p className="pilot-done" role="status"><CheckCircle2 size={18} aria-hidden="true" /> All three checks reviewed</p>}
    {draft.trim() && <CopyBlock label="Copy my draft" text={draft} />}
  </section>
}

export function PilotStart({ taskId, modeId }: { taskId?: string; modeId?: string }) {
  const task = pilotTasks.find(item => item.id === taskId)
  const mode = pilotModes.find(option => option.id === modeId) ?? pilotModes[0]
  if (!task) return <div className="container page learner-page">
    <PageHeading title="Start with a task" description="Try one short workflow before choosing a learning path. Each task has a fictional example you can complete here." />
    <PilotTaskCards />
    <div className="learner-actions"><a className="text-link" href="#/access">Check which Copilot tools you can use <ArrowRight size={16} /></a><a className="text-link" href="#/roles">Browse learning paths <ArrowRight size={16} /></a></div>
  </div>

  const sample = taskSource(task)
  const prompt = mode.id === 'office' && task.officePrompt ? task.officePrompt : `${task.prompt}\n\n${sample}`

  return <div className="container page learner-page pilot-page">
    <PageHeading title={task.title} description={task.outcome} back={{ href: '#/start', label: 'Start with a task' }} />
    <section className="learner-panel panel pilot-options" aria-labelledby="pilot-route-title">
      <h2 id="pilot-route-title">Choose how you’ll practise</h2>
      <nav aria-label="Ways to practise">{pilotModes.map(option => <a className="pilot-mode" key={option.id}
        href={`#/start/${task.id}/${option.id}`} aria-current={mode.id === option.id ? 'page' : undefined}>
        <strong>{option.label}</strong><span>{option.description}</span>
      </a>)}</nav>
    </section>
    <section className="learner-panel panel learner-subsection pilot-source" aria-labelledby="sample-source-title">
      <h2 id="sample-source-title">Fictional source</h2>
      <pre>{sample}</pre>
      <a className="text-link" download href={`${import.meta.env.BASE_URL}practice-packs/${task.roleId}/${task.file}`}><Download size={16} aria-hidden="true" />{task.fileLabel}</a>
    </section>
    {mode.id === 'practice' ? <BrowserExercise key={task.id} task={task} /> : <section className="learner-panel panel learner-subsection pilot-exercise" aria-labelledby="pilot-work-title">
      <div className="learner-section-heading"><IconTile icon={Sparkles} /><div><h2 id="pilot-work-title">Use {mode.id === 'chat' ? 'Copilot Chat' : `Copilot in ${task.app}`}</h2><p>Use your authorised work account. Keep this exercise on the fictional inputs.</p></div></div>
      <ol className="steps">{(mode.id === 'office' ? task.office : ['Open Copilot and check the profile shows your authorised work account. Open Chat.', 'Copy the prompt and its sample source below into a new chat and run it.', 'Compare the reply with the source and the three checks in the worked example.']).map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol>
      <details className="pilot-example"><summary>View starter prompt</summary><pre>{prompt}</pre></details>
      <div className="learner-actions">
        <CopyBlock label="Copy starter prompt" text={prompt} />
        {mode.id === 'chat' && <a className="button button-secondary" href="https://copilot.cloud.microsoft/" target="_blank" rel="noreferrer">Open Copilot Chat <ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span></a>}
        <a className="text-link" href={`#/start/${task.id}/practice`}>Practise in the academy <ArrowRight size={16} /></a>
      </div>
    </section>}
    <details className="panel learner-panel learner-subsection pilot-example">
      <summary>Worked example and checks</summary><pre>{task.example}</pre><ul>{task.checks.map(check => <li key={check}>{check}</li>)}</ul>
    </details>
    <div className="learner-actions"><a className="text-link" href={`#/lesson/${task.lessonId}`}><BookOpen size={16} /> Open the full lesson</a><a className="text-link" href="#/help">Get help</a></div>
    <Sources sources={mode.id === 'chat' ? [task.source, { label: 'Open Copilot with a work account', url: 'https://learn.microsoft.com/en-us/copilot/overview' }] : [task.source]} />
    <p className="section-note">Microsoft guidance reviewed <time dateTime="2026-12-10">10 December 2026</time>. App controls depend on your organisation’s setup.</p>
  </div>
}
