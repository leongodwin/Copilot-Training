import { ArrowRight, BookOpen, CheckCircle2, Compass, Search, Timer } from 'lucide-react'
import { useState } from 'react'
import { appIcons } from '../components/icons'
import { PromptCard } from '../components/PromptCard'
import { Empty, IconTile, PageHeading } from '../components/ui'
import { modulesById } from '../data/curriculum'
import { features } from '../data/features'
import { promptsById } from '../data/prompts'
import { quickStarts } from '../data/quick-starts'
import { pilotTasks } from '../data/pilot-tasks'

export function QuickStarts({ taskId }: { taskId?: string }) {
  const [query, setQuery] = useState('')
  const task = quickStarts.find(item => item.id === taskId)
  const target = task && modulesById.get(task.lessonId)
  const prompt = task && promptsById.get(`${task.lessonId}:1`)
  const feature = task && features.find(item => item.id === task.featureId)
  const firstTask = target && pilotTasks.find(item => item.lessonId === target.id)

  if (task && target && prompt && feature) return <div className="container page learner-page">
    <PageHeading title={task.title} description={task.outcome} back={{ href: '#/quick-starts', label: 'Quick starts' }} />
    <div className="quick-route panel learner-panel">
      <div className="learner-section-heading"><IconTile icon={Timer} /><div><h2>Try it in five minutes</h2><p>Use approved content or download a fictional example.</p></div></div>
      <ol className="steps">{task.steps.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol>
      <div className="learner-actions">
        {firstTask && <a className="button button-primary" href={`#/start/${firstTask.id}/practice`}>Try the fictional example <ArrowRight size={16} /></a>}
        <a className="button button-secondary" href={`#/practice-packs/${target.roleId}`}>Get sample files</a>
        <a className="text-link" href={`#/features/${feature.id}`}><Compass size={16} /> {feature.title}</a>
        <a className="text-link" href={`#/lesson/${target.id}`}><BookOpen size={16} /> Open full lesson</a>
      </div>
    </div>
    <section className="learner-subsection" aria-label="Editable quick start prompt"><PromptCard prompt={prompt} inLesson /></section>
  </div>

  const search = query.trim().toLowerCase()
  const matches = quickStarts.filter(item => `${item.title} ${item.outcome} ${modulesById.get(item.lessonId)?.app ?? ''}`.toLowerCase().includes(search))

  return <div className="container page learner-page">
    <PageHeading title="Quick starts" description="Start with the task in front of you. Each route includes a short workflow, an editable prompt and a full lesson." back={{ href: '#/practice', label: 'Practice' }} />
    <div className="panel learner-panel quick-search">
      <label className="field search-field"><span>Search quick starts</span><span className="search-input"><Search size={18} aria-hidden="true" /><input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Meeting decisions, KPI, customer update…" /></span></label>
      <p className="meta" role="status">{matches.length} {matches.length === 1 ? 'quick start' : 'quick starts'}</p>
    </div>
    {matches.length ? <div className="feature-grid learner-subsection">{matches.map(item => {
      const lesson = modulesById.get(item.lessonId)
      return <a className="feature-card panel" href={`#/quick-starts/${item.id}`} key={item.id}>
        <div className="feature-top"><IconTile icon={lesson ? appIcons[lesson.app] : CheckCircle2} /><span className="chip">5 min</span></div>
        <strong>{item.title}</strong><span className="feature-description">{item.outcome}</span>
        <div className="feature-foot"><span className="meta">{lesson?.app}</span><ArrowRight size={18} aria-hidden="true" /></div>
      </a>
    })}</div> : <Empty title="No matching quick starts" description="Try another task or app name."><button type="button" className="button button-secondary" onClick={() => setQuery('')}>Clear search</button></Empty>}
  </div>
}
