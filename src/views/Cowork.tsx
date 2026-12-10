import { ArrowRight, ClipboardCheck, Download, KeyRound, ListChecks } from 'lucide-react'
import { Completed, Duration, IconTile, PageHeading, ProgressBar, Sources } from '../components/ui'
import { coworkModules, coworkPracticeInputs } from '../data/cowork'
import { drills } from '../data/drills'
import { useAcademy } from '../state/AcademyContext'
import { percentage } from '../state/progress'
import './cowork.css'

const coworkSources = [
  { label: 'Get started with Copilot Cowork', url: 'https://learn.microsoft.com/en-us/copilot/cowork/get-started' },
  { label: 'Use Copilot Cowork', url: 'https://learn.microsoft.com/en-us/copilot/cowork/use-cowork' },
  { label: 'Understand Copilot Credits', url: 'https://learn.microsoft.com/en-us/copilot/plan/usage-based-billing-overview-copilot-credits' },
]

export function CoworkPracticeFiles({ lessonId }: { lessonId?: string }) {
  const files = coworkPracticeInputs.filter(file => !lessonId || file.lessonId === lessonId)
  return <div className="learner-actions">{files.map(({ path, label }) =>
    <a key={path} className="button button-secondary" download={path.replace('/', '-')} href={`${import.meta.env.BASE_URL}practice-packs/${path}`}><Download size={16} aria-hidden="true" />{label}</a>
  )}</div>
}

export function CoworkEntry() {
  return <a className="resource panel cowork-entry" href="#/cowork">
    <IconTile icon={ListChecks} /><span><strong>Copilot Cowork training</strong><small>Optional pathway with four advanced lessons and a browser-based lab.</small></span><ArrowRight size={19} aria-hidden="true" />
  </a>
}

export function CoworkView() {
  const { progress } = useAcademy()
  const complete = coworkModules.filter(lesson => progress.completedModuleIds.includes(lesson.id))
  const next = coworkModules.find(lesson => !progress.completedModuleIds.includes(lesson.id))
  const coworkDrills = drills.filter(drill => drill.surface === 'Cowork')
  const accessConfirmed = progress.access?.includes('cowork')

  return <div className="container page learner-page cowork-page">
    <PageHeading title="Copilot Cowork training" description="Delegate a multi-step task, review the plan and proposed actions, and check the deliverable before you use it." back={{ href: '#/roles', label: 'Learning paths' }} />
    <div className="cowork-overview">
      <section className="panel learner-panel" aria-labelledby="cowork-progress-title">
        <div className="learner-section-heading"><IconTile icon={ListChecks} /><div><h2 id="cowork-progress-title">Your Cowork progress</h2><p>{complete.length} of {coworkModules.length} advanced lessons complete</p></div></div>
        <ProgressBar value={percentage(complete.length, coworkModules.length)} label="Cowork lesson completion" />
        <div className="learner-actions">
          {next && <a className="button button-primary" href={`#/lesson/${next.id}`}>{complete.length ? 'Continue Cowork lessons' : 'Start Cowork lessons'}<ArrowRight size={17} /></a>}
          <a className="button button-secondary" href="#/cowork-lab"><ClipboardCheck size={17} />Open the practice lab</a>
        </div>
        {progress.coworkLabComplete && <p className="meta"><ClipboardCheck size={16} aria-hidden="true" /> Practice lab completed</p>}
      </section>
      <section className="panel learner-panel access-note" aria-labelledby="cowork-access-title">
        <div className="learner-section-heading"><IconTile icon={KeyRound} /><div><h2 id="cowork-access-title">Choose where to practise</h2><p>{accessConfirmed ? 'You marked Cowork available. Check your approved spending and action permissions before running a real task.' : 'Try the academy’s fictional simulation first. Work practice needs eligible Copilot access, Cowork enabled and approved usage-based billing with Copilot Credits.'}</p></div></div>
        <a className="text-link" href="#/access">Check my Copilot access <ArrowRight size={16} /></a>
      </section>
    </div>
    <section className="learner-subsection" aria-labelledby="cowork-lessons">
      <h2 id="cowork-lessons">Advanced lessons</h2>
      <div className="lesson-list panel">{coworkModules.map(lesson => <a className="lesson-row" href={`#/lesson/${lesson.id}`} key={lesson.id}>
        <div><strong>{lesson.title}</strong><span>{lesson.objective}</span></div>
        <Duration minutes={lesson.minutes} />
        {progress.completedModuleIds.includes(lesson.id) && <Completed />}
        <ArrowRight size={18} aria-hidden="true" />
      </a>)}</div>
    </section>
    <section className="learner-subsection" aria-labelledby="cowork-drills">
      <h2 id="cowork-drills">Verification drills</h2>
      <div className="lesson-list panel">{coworkDrills.map(drill => <a className="lesson-row" href={`#/drills/${drill.id}`} key={drill.id}>
        <div><strong>{drill.title}</strong><span>{drill.skill}</span></div>
        {progress.drillScores[drill.id]?.best === 100 && <span className="complete-marker">Passed</span>}
        <ArrowRight size={18} aria-hidden="true" />
      </a>)}</div>
    </section>
    <section className="panel learner-panel learner-subsection cowork-files" aria-labelledby="cowork-files">
      <h2 id="cowork-files">Fictional practice inputs</h2>
      <p>Download the fictional sources named in the lessons. The browser lab provides its own records.</p>
      <CoworkPracticeFiles />
    </section>
    <Sources sources={coworkSources} />
  </div>
}
