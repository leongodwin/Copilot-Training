import { ArrowRight, CheckCircle2, KeyRound } from 'lucide-react'
import { useState } from 'react'
import { Empty, IconTile, PageHeading, Sources } from '../components/ui'
import { accessTools, missingTools, type AccessToolId } from '../data/access'
import { allModules } from '../data/curriculum'
import { roles, rolesById } from '../data/roles'
import { useAcademy } from '../state/AcademyContext'

const sourceLinks = [
  { label: 'Microsoft Copilot requirements', url: 'https://learn.microsoft.com/en-us/copilot/microsoft-365/microsoft-365-copilot-requirements' },
  { label: 'Microsoft Copilot data and access', url: 'https://support.microsoft.com/en-us/microsoft-365-copilot/what-information-does-copilot-use-to-answer-my-prompt' },
  { label: 'Use Copilot in Teams meetings', url: 'https://support.microsoft.com/en-us/teams/copilot/catch-up-on-meetings-with-microsoft-365-copilot-in-teams' },
  { label: 'Find Microsoft Copilot help by app', url: 'https://support.microsoft.com/en-us/microsoft-365-copilot/' },
]

export function AccessView() {
  const { progress, setAccess, notify } = useAcademy()
  const [selection, setSelection] = useState<AccessToolId[]>(progress.access ?? [])
  const [role, setRole] = useState<string>(progress.activeRoleId ?? '')
  const [show, setShow] = useState('all')
  const available = progress.access
  const lessons = allModules.filter(lesson => !role || (role === 'cowork' ? lesson.app === 'Cowork' : lesson.roleId === role && lesson.app !== 'Cowork'))
  const recommendations = available === null ? [] : lessons.map(lesson => ({ lesson, missing: missingTools(lesson, available) }))
  const matches = recommendations.filter(item => !item.missing.length)
  const next = matches.find(({ lesson }) => !progress.completedModuleIds.includes(lesson.id))?.lesson
  const results = recommendations.filter(item => show === 'all' || (show === 'matched') === (item.missing.length === 0))
  const unsaved = available === null || selection.length !== available.length || selection.some(tool => !available.includes(tool))

  function toggle(id: AccessToolId) {
    setSelection(current => current.includes(id) ? current.filter(tool => tool !== id) : [...current, id])
  }

  return <div className="container page learner-page">
    <PageHeading title="Your Copilot access" description="Choose the tools you can use at work. See which lessons match and use sample files when a tool is unavailable." back={{ href: '#/practice', label: 'Practice' }} />
    <form className="panel learner-panel access-form" onSubmit={event => { event.preventDefault(); setAccess(selection); notify('Copilot access saved in this browser') }}>
      <header className="learner-section-heading"><IconTile icon={KeyRound} /><div><h2>Select your tools</h2><p>Check the controls you can open in your work account. Availability can vary by licence, app and organisation policy.</p></div></header>
      {(['apps', 'advanced'] as const).map(group => <fieldset className="access-group" key={group}>
        <legend>{group === 'apps' ? 'Copilot and Microsoft 365 apps' : 'Agents and advanced tools'}</legend>
        <div className="access-options">{accessTools.filter(tool => tool.group === group).map(tool => <label className="access-option" key={tool.id}>
          <input type="checkbox" checked={selection.includes(tool.id)} onChange={() => toggle(tool.id)} />
          <span><strong>{tool.name}</strong><small>{tool.description}</small></span>
        </label>)}</div>
      </fieldset>)}
      <div className="learner-actions">
        <button type="submit" className="button button-primary" disabled={!unsaved}>Save my access</button>
        {available !== null && <button type="button" className="button button-secondary" onClick={() => {
          setSelection([])
          setAccess(null)
          notify('Access settings cleared')
        }}>Clear access settings</button>}
        <a className="text-link" href="#/help">Get help with missing Copilot controls <ArrowRight size={16} /></a>
      </div>
    </form>

    {available !== null && <section className="access-recommendations" aria-labelledby="access-recommendations-title">
      <header className="learner-section-heading"><IconTile icon={CheckCircle2} /><div><h2 id="access-recommendations-title">Lesson recommendations</h2><p role="status">{matches.length} of {lessons.length} lessons match your selected tools.</p></div></header>
      {next && <div className="panel learner-panel access-next"><div><strong>Recommended next lesson</strong><p>{next.title}</p></div><a className="button button-primary" href={`#/lesson/${next.id}`}>Start lesson <ArrowRight size={17} /></a></div>}
      <div className="panel filter-bar access-filters">
        <label className="field">Role<select value={role} onChange={event => setRole(event.target.value)}><option value="">All roles</option><option value="cowork">Cowork training</option>{roles.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label>
        <label className="field">Show<select value={show} onChange={event => setShow(event.target.value)}><option value="all">All lessons</option><option value="matched">Matches selected tools</option><option value="practice">Practice with sample files</option></select></label>
      </div>
      {results.length ? <div className="lesson-list panel access-lesson-list">{results.map(({ lesson, missing }) => <div className="lesson-row" key={lesson.id}>
        <div><a className="text-link" href={`#/lesson/${lesson.id}`}>{lesson.title}</a><span>{lesson.app === 'Cowork' ? 'Cowork training' : rolesById.get(lesson.roleId)?.name} · {lesson.level}</span>
          {missing.length > 0 && <span>Tools to check: {missing.map(tool => tool.name).join(', ')}</span>}</div>
        {missing.length ? <a className="text-link access-practice-link" href={lesson.app === 'Cowork' ? '#/cowork-lab' : `#/practice-packs/${lesson.roleId}`}>{lesson.app === 'Cowork' ? 'Cowork practice lab' : 'Practice pack'} <ArrowRight size={15} aria-hidden="true" /></a> : <span className="complete-marker"><CheckCircle2 size={14} aria-hidden="true" /> Tool match</span>}
      </div>)}</div> : <Empty title="No lessons match this view" description="Choose another role or change the lesson filter." />}
    </section>}
    <Sources sources={sourceLinks} />
  </div>
}
