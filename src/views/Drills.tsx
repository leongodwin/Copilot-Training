import { ArrowRight, CheckCircle2, FileSearch, RotateCcw, ShieldCheck } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { Duration, Empty, IconTile, PageHeading, Sources } from '../components/ui'
import { drills, drillsById, drillSkills, type DrillSkill, type VerificationDrill } from '../data/drills'
import { roles, rolesById } from '../data/roles'
import type { RoleId } from '../data/types'
import { useAcademy } from '../state/AcademyContext'
import './practice.css'

const verificationSources = [
  { label: 'Validate Copilot output before you act on it', url: 'https://support.microsoft.com/en-gb/microsoft-365-copilot/validate-copilot-output' },
  { label: 'Control and review sources of Copilot Chat’s responses', url: 'https://support.microsoft.com/en-us/microsoft-365-copilot/control-review-sources-copilot-chat' },
]

function DrillExercise({ drill }: { drill: VerificationDrill }) {
  const { progress, recordDrill } = useAcademy()
  const [choice, setChoice] = useState<number | null>(null)
  const [submitted, setSubmitted] = useState(false)
  const group = useId()
  const feedback = useRef<HTMLDivElement>(null)
  const firstChoice = useRef<HTMLInputElement>(null)
  const score = progress.drillScores[drill.id]
  const correct = choice === drill.answer
  const track = drills.filter(item => item.surface === drill.surface)
  const next = track[(track.indexOf(drill) + 1) % track.length]
  const cowork = drill.surface === 'Cowork'

  useEffect(() => {
    if (submitted) feedback.current?.focus()
  }, [submitted])

  return <div className="container page practice-page">
    <PageHeading title={drill.title} description={drill.scenario} back={{ href: '#/drills', label: 'Verification drills' }} />
    <div className="practice-meta drill-detail-meta">
      <span className="chip">{cowork ? 'Cowork' : rolesById.get(drill.roleId)?.name}</span><span className="chip">{drill.skill}</span><Duration minutes={1} />
      {score && <span className="meta">Best score {score.best}% · Latest {score.latest}% · {score.attempts} {score.attempts === 1 ? 'attempt' : 'attempts'}</span>}
    </div>

    <div className="practice-layout">
      <div className="practice-main">
        <section className="panel practice-block drill-output" aria-labelledby="drill-output-title">
          <h2 id="drill-output-title">Fictional Copilot output</h2>
          <blockquote>{drill.output}</blockquote>
        </section>
        <section className="panel practice-block" aria-labelledby="drill-evidence-title">
          <h2 id="drill-evidence-title">Evidence to check</h2>
          <dl className="practice-evidence">
            {drill.evidence.map(item => <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>)}
          </dl>
        </section>
        <form className="panel practice-block drill-answer-form" onSubmit={event => {
          event.preventDefault()
          if (choice === null || submitted) return
          recordDrill(drill.id, correct ? 100 : 0)
          setSubmitted(true)
        }}>
          <fieldset className="quiz-question" disabled={submitted}>
            <legend>{drill.question}</legend>
            {drill.choices.map(({ label }, index) => <label className={`quiz-choice${choice === index ? ' selected' : ''}`} key={label}>
              <input ref={index === 0 ? firstChoice : undefined} name={group} type="radio" value={index} checked={choice === index} onChange={() => setChoice(index)} />
              <span>{label}</span>
            </label>)}
          </fieldset>
          {submitted && choice !== null && <div className={`quiz-feedback drill-feedback${correct ? ' correct' : ''}`} ref={feedback} tabIndex={-1} aria-label="Answer feedback">
            <h2>{correct ? 'Correct · 100%' : 'Review your answer · 0%'}</h2>
            <p>{drill.choices[choice].feedback}</p>
            {!correct && <p><strong>Correct answer. </strong>{drill.choices[drill.answer].label} {drill.choices[drill.answer].feedback}</p>}
            <p><strong>Apply this check at work. </strong>{drill.correction}</p>
          </div>}
          <div className="practice-actions">
            {!submitted && <button type="submit" className="button button-primary" disabled={choice === null}>Check answer</button>}
            {submitted && <>
              <button type="button" className="button button-secondary" onClick={() => {
                setChoice(null)
                setSubmitted(false)
                requestAnimationFrame(() => firstChoice.current?.focus())
              }}><RotateCcw size={16} aria-hidden="true" /> Try again</button>
              <a className="button button-primary" href={`#/drills/${next.id}`}>Next drill <ArrowRight size={16} aria-hidden="true" /></a>
            </>}
          </div>
        </form>
      </div>
      <aside className="panel practice-block practice-aside">
        <IconTile icon={ShieldCheck} />
        <h2>Keep practising</h2>
        <ul>
          {cowork && <li><a className="text-link" href="#/cowork">View Cowork training <ArrowRight size={16} aria-hidden="true" /></a></li>}
          <li><a className="text-link" href={cowork ? '#/cowork-lab' : `#/capstones/${drill.roleId}`}>{cowork ? 'Open the Cowork practice lab' : 'Open this role’s capstone'} <ArrowRight size={16} aria-hidden="true" /></a></li>
        </ul>
        <Sources sources={verificationSources} />
      </aside>
    </div>
  </div>
}

export function DrillsView({ drillId }: { drillId?: string } = {}) {
  const { progress } = useAcademy()
  const [roleFilter, setRoleFilter] = useState<RoleId | 'cowork' | 'all'>('all')
  const [skillFilter, setSkillFilter] = useState<DrillSkill | 'all'>('all')
  const drill = drillId ? drillsById.get(drillId) : undefined
  const matches = drills.filter(item =>
    (roleFilter === 'all' || (roleFilter === 'cowork' ? item.surface === 'Cowork' : item.roleId === roleFilter && item.surface !== 'Cowork'))
    && (skillFilter === 'all' || item.skill === skillFilter),
  )
  const passed = drills.filter(item => progress.drillScores[item.id]?.best === 100).length

  if (drill) return <DrillExercise drill={drill} key={drill.id} />

  return <div className="container page practice-page">
    <PageHeading title="Verification drills" description="Inspect a fictional Copilot output, compare it with its sources and decide what you would change before using it." />
    {drillId && <p className="practice-section-note" role="status">This drill is unavailable. Choose a scenario below.</p>}
    <div className="panel practice-filters">
      <div className="field">
        <label htmlFor="drill-role-filter">Role</label>
        <select id="drill-role-filter" value={roleFilter} onChange={event => setRoleFilter(event.target.value as typeof roleFilter)}>
          <option value="all">All roles</option>
          <option value="cowork">Cowork training</option>
          {roles.map(role => <option value={role.id} key={role.id}>{role.name}</option>)}
        </select>
      </div>
      <div className="field">
        <label htmlFor="drill-skill-filter">Verification skill</label>
        <select id="drill-skill-filter" value={skillFilter} onChange={event => setSkillFilter(event.target.value as DrillSkill | 'all')}>
          <option value="all">All skills</option>
          {drillSkills.map(skill => <option key={skill}>{skill}</option>)}
        </select>
      </div>
      <span className="practice-results" role="status">{matches.length} {matches.length === 1 ? 'drill' : 'drills'} · {passed} of {drills.length} passed</span>
    </div>
    {matches.length
      ? <div className="feature-grid drill-grid">{matches.map(item => {
        const score = progress.drillScores[item.id]
        return <a className="feature-card panel drill-card" href={`#/drills/${item.id}`} key={item.id}>
          <div className="feature-top"><IconTile icon={FileSearch} /><span className="chip">{item.skill}</span></div>
          <span className="feature-app">{item.surface === 'Cowork' ? 'Cowork training' : rolesById.get(item.roleId)?.name}</span>
          <strong>{item.title}</strong>
          <p className="feature-description">{item.scenario}</p>
          <div className="feature-foot">
            {score?.best === 100
              ? <span className="complete-marker"><CheckCircle2 size={15} aria-hidden="true" /> Passed</span>
              : <span className="meta">{score ? `Best score ${score.best}%` : '1 min'}</span>}
            <ArrowRight size={18} aria-hidden="true" />
          </div>
        </a>
      })}</div>
      : <Empty title="No matching drills" description="Choose another role or verification skill."><button type="button" className="button button-secondary" onClick={() => {
        setRoleFilter('all')
        setSkillFilter('all')
      }}>Clear filters</button></Empty>}
  </div>
}
