import { ArrowRight, BookOpen, CheckCircle2, ClipboardCheck, FileText, GraduationCap, ShieldCheck } from 'lucide-react'
import { useRef } from 'react'
import { modulesById } from '../data/curriculum'
import { capstonesByRole } from '../data/capstones'
import { drills } from '../data/drills'
import { roles, rolesById } from '../data/roles'
import type { RoleId } from '../data/types'
import { Completed, Duration, IconTile, PageHeading, ProgressBar } from '../components/ui'
import { useAcademy } from '../state/AcademyContext'
import type { CapstoneRecord } from '../state/progress'
import './practice.css'

const emptyRecord: CapstoneRecord = { checkedIds: [], notes: '', completedAt: null }

export function CapstonesView({ roleId }: { roleId?: RoleId } = {}) {
  const { progress, saveCapstone, notify } = useAcademy()
  const completionStatus = useRef<HTMLSpanElement>(null)
  const role = rolesById.get(roleId ?? progress.activeRoleId ?? 'leadership') ?? roles[0]
  const assignment = capstonesByRole.get(role.id)
  const record = progress.capstones[role.id] ?? emptyRecord
  const relatedDrill = drills.find(drill => drill.roleId === role.id)

  if (!assignment) return null

  const allChecked = assignment.checks.every(check => record.checkedIds.includes(check.id))
  const complete = allChecked && Boolean(record.completedAt)
  const checklistPercent = record.checkedIds.length / assignment.checks.length * 100

  return <div className="container page practice-page">
    <PageHeading
      title="Role capstones"
      description="Bring skills from several lessons together in one fictional workplace assignment."
      back={{ href: `#/path/${role.id}`, label: role.name }}
    />
    <div className="panel practice-filters">
      <div className="field">
        <label htmlFor="capstone-role">Capstone role</label>
        <select id="capstone-role" value={role.id} onChange={event => {
          if (roles.some(item => item.id === event.target.value)) window.location.hash = `/capstones/${event.target.value}`
        }}>
          {roles.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </div>
    </div>

    <section className="panel practice-intro" aria-labelledby="capstone-title">
      <IconTile icon={GraduationCap} />
      <div>
        <h2 id="capstone-title">{assignment.title}</h2>
        <p>{assignment.scenario}</p>
        <div className="practice-meta"><Duration minutes={assignment.minutes} />
          {assignment.apps.map(app => <span className="chip" key={app}>{app}</span>)}
          {complete && <Completed />}
        </div>
      </div>
    </section>

    <div className="practice-layout">
      <div className="practice-main">
        <section className="panel practice-block" aria-labelledby="practice-inputs-title">
          <h2 id="practice-inputs-title">Fictional source pack</h2>
          <p className="practice-section-note"><ShieldCheck size={16} aria-hidden="true" /> Use the examples below. Keep real work data out of the exercise.</p>
          <dl className="practice-evidence">
            {assignment.inputs.map(item => <div key={item.title}><dt>{item.title}</dt><dd>{item.excerpt}</dd></div>)}
          </dl>
        </section>

        <section className="panel practice-block" aria-labelledby="practice-assignment-title">
          <h2 id="practice-assignment-title">Your assignment</h2>
          <ol className="practice-steps">{assignment.tasks.map(task => <li key={task}>{task}</li>)}</ol>
          <div className="practice-deliverable"><FileText size={20} aria-hidden="true" /><div><h3>Deliverable</h3><p>{assignment.deliverable}</p></div></div>
          <p className="practice-section-note">If you have Copilot access, practise in the listed apps. You can also complete the assignment here with the source pack and a written draft.</p>
          <details className="practice-worked">
            <summary>View worked example</summary>
            <p>{assignment.workedExample}</p>
          </details>
        </section>

        <section className="panel practice-block practice-checklist" aria-labelledby="practice-checklist-title">
          <div className="practice-heading-row"><IconTile icon={ClipboardCheck} /><div><h2 id="practice-checklist-title">Draft and completion checklist</h2><p>Review your draft against all four criteria before completing the capstone.</p></div></div>
          <div className="field practice-notes">
            <label htmlFor="capstone-notes">Draft notes (optional)</label>
            <textarea id="capstone-notes" rows={5} maxLength={4000} value={record.notes} readOnly={complete} aria-describedby="practice-notes-guidance" onChange={event => {
              saveCapstone(role.id, { ...record, notes: event.target.value })
            }} />
          </div>
          <p className="practice-section-note" id="practice-notes-guidance">Use fictional details only. Draft notes stay in this browser and are included in a progress backup.</p>
          <fieldset className="practice-rubric" disabled={complete}>
            <legend className="sr-only">Review criteria</legend>
            {assignment.checks.map(check => <label className="practice-rubric-item" key={check.id}>
              <input type="checkbox" checked={record.checkedIds.includes(check.id)} onChange={event => {
                const checkedIds = event.target.checked
                  ? [...record.checkedIds, check.id]
                  : record.checkedIds.filter(id => id !== check.id)
                saveCapstone(role.id, { ...record, checkedIds, completedAt: null })
              }} />
              <span><strong>{check.label}</strong><small>{check.detail}</small></span>
            </label>)}
          </fieldset>
          <ProgressBar value={checklistPercent} label="Capstone review checks" />
          <div className="practice-actions">
            {complete
              ? <><span className="complete-marker" ref={completionStatus} tabIndex={-1}><CheckCircle2 size={17} aria-hidden="true" /> Capstone complete</span><button type="button" className="button button-secondary" onClick={() => saveCapstone(role.id, { ...record, completedAt: null })}>Reopen for revision</button></>
              : <><span className="meta" aria-live="polite">{record.checkedIds.length} of {assignment.checks.length} checks confirmed</span><button type="button" className="button button-primary" disabled={!allChecked} onClick={() => {
                saveCapstone(role.id, { ...record, completedAt: new Date().toISOString() })
                notify('Capstone complete')
                requestAnimationFrame(() => completionStatus.current?.focus())
              }}>Mark capstone complete <CheckCircle2 size={17} aria-hidden="true" /></button></>}
          </div>
        </section>
      </div>

      <aside className="panel practice-block practice-aside" aria-labelledby="practice-related-title">
        <IconTile icon={BookOpen} />
        <h2 id="practice-related-title">Lessons to revisit</h2>
        <ul>
          {assignment.moduleIds.map(id => {
            const lesson = modulesById.get(id)
            return lesson && <li key={id}><a className="text-link" href={`#/lesson/${id}`}>{lesson.title} <ArrowRight size={15} aria-hidden="true" /></a></li>
          })}
        </ul>
        <a className="button button-secondary" href={relatedDrill ? `#/drills/${relatedDrill.id}` : '#/drills'}>Practise verifying outputs <ArrowRight size={16} aria-hidden="true" /></a>
      </aside>
    </div>
  </div>
}
