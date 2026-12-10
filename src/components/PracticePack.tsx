import { ClipboardCheck, Download, FileSpreadsheet, FileText, MessagesSquare } from 'lucide-react'
import { useId } from 'react'
import { modulesById } from '../data/curriculum'
import { practicePacks } from '../data/practice-packs'
import type { RoleId } from '../data/types'
import './practice.css'

const practiceFiles = [
  { filename: 'exercise-brief.docx', name: 'Word exercise brief', format: 'DOCX', icon: FileText },
  { filename: 'practice-data.xlsx', name: 'Excel practice data', format: 'XLSX', icon: FileSpreadsheet },
  { filename: 'meeting-transcript.txt', name: 'Meeting transcript', format: 'TXT', icon: MessagesSquare },
] as const

const lessonExercises: Partial<Record<string, { material: string; instruction: string; result: string; route?: string }>> = {
  'sales-outlook': {
    material: 'Meeting transcript', instruction: 'Use the Willow Arc transcript to draft a reply in a blank Outlook message. Leave the recipient empty.',
    result: 'Offer a short workshop agenda, keep Tuesday tentative, and leave pricing and proposal approval out.', route: 'customer-follow-up',
  },
  'it-project-recap': {
    material: 'Meeting transcript', instruction: 'Use the Harbour Finch transcript with the academy exercise or Copilot Chat. The Teams route uses an authorised practice meeting with an available transcript.',
    result: 'Record the sandbox pilot decision and Taylor’s Wednesday action. Keep wider rollout and runbook acceptance open.', route: 'meeting-actions',
  },
  'finance-variance': {
    material: 'Excel practice data', instruction: 'Open PracticeRecords on the Practice Data sheet. Compare Budget GBP and Actual GBP. Save a working copy in approved work OneDrive or SharePoint to practise with Copilot in Excel.',
    result: 'Support is £1,200 over budget, or 15%. Operations is missing and Office supplies has a recorded zero actual.', route: 'excel-variance',
  },
  'procurement-quote-comparison': {
    material: 'Excel practice data', instruction: 'Use PracticeRecords on the Practice Data sheet. Compare complete 25-unit quotes in GBP excluding VAT, including shipping and installation.',
    result: 'Alder Kite totals £6,500 and Birch Relay £6,580. Keep Moss Circuit, Flint Audio and Pine Vector out of the comparable ranking until their different conditions are resolved.',
  },
}

export function PracticePack({ roleId, lessonId }: { roleId: RoleId; lessonId?: string }) {
  const headingId = useId()
  const pack = practicePacks[roleId]
  const lesson = lessonId ? modulesById.get(lessonId) : undefined
  const exercise = lesson ? lessonExercises[lesson.id] : undefined
  const relatedCase = lesson && pack.lessonIds.includes(lesson.id)
  const related = pack.lessonIds.flatMap(id => {
    const module = modulesById.get(id)
    return module && id !== lessonId ? [module] : []
  })

  return <section className="practice-pack panel" aria-labelledby={headingId}>
    <div className="practice-heading">
      <span className="icon-tile" aria-hidden="true"><ClipboardCheck size={22} /></span>
      <div>
        <h2 id={headingId}>Practice pack</h2>
        <h3>{pack.title}</h3>
        <p>{pack.scenario}</p>
      </div>
    </div>
    {exercise ? <div className="practice-try">
      <p><strong>Use the {exercise.material.toLowerCase()} for the guided example.</strong> {exercise.instruction}</p>
      <p><strong>Check your result.</strong> {exercise.result}</p>
      {exercise.route && <a className="text-link" href={`#/start/${exercise.route}/practice`}>Open the guided example</a>}
    </div> : lesson && <p className="practice-try"><strong>{relatedCase ? 'A related fictional case.' : 'Additional role practice.'}</strong> Work through the exercise brief and worked example below for this separate case.</p>}
    <ul className="practice-file-list" aria-label="Practice files">
      {practiceFiles.map(({ filename, name, format, icon: Icon }) => <li key={filename}>
        <a className="practice-file" href={`${import.meta.env.BASE_URL}practice-packs/${roleId}/${filename}`} download={`${roleId}-${filename}`}>
          <Icon size={17} aria-hidden="true" />
          <span>{name}</span>
          <small aria-hidden="true">{format}</small>
          <Download size={15} aria-hidden="true" />
        </a>
      </li>)}
    </ul>
    <details className="practice-details">
      <summary>Exercise and worked example</summary>
      <div className="practice-detail-body">
        <ol className="practice-tasks">
          <li>{pack.task}</li>
          <li>{pack.workbookTask}</li>
          <li>{pack.meetingTask}</li>
        </ol>
        <div className="practice-worked">
          <h3>Worked example</h3>
          <p>{pack.example}</p>
        </div>
        <h3>Review checklist</h3>
        <ul className="practice-checks">{pack.checks.map(check => <li key={check}>{check}</li>)}</ul>
        {related.length > 0 && <>
          <h3>Related lessons</h3>
          <ul className="practice-checks">{related.map(module => <li key={module.id}>
            <a className="text-link" href={`#/lesson/${module.id}`}>{module.title}</a>
          </li>)}</ul>
        </>}
      </div>
    </details>
  </section>
}
