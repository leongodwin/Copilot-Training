import { ArrowRight, Check, ClipboardCheck, FileText, FlaskConical, RotateCcw } from 'lucide-react'
import { useLayoutEffect, useRef, useState } from 'react'
import { Duration, IconTile, PageHeading, ProgressBar, Sources } from '../components/ui'
import { useAcademy } from '../state/AcademyContext'
import './cowork-lab.css'

const stages = [
  { id: 'tool', title: 'Choose a tool', instruction: 'Pick an experience for each request. Start with the smallest tool that can do the work.' },
  { id: 'scope', title: 'Scope the brief', instruction: 'Give the task a defined source list, one reviewable output and a clear action boundary.' },
  { id: 'plan', title: 'Edit the plan', instruction: 'The suggested plan goes beyond the brief. Uncheck the steps you would remove and keep the ones needed to produce the draft.' },
  { id: 'actions', title: 'Review proposed actions', instruction: 'Decide what to authorise in this simulation. Each decision applies to the specific action and destination shown.' },
  { id: 'verify', title: 'Verify the draft', instruction: 'Read the fictional output against the source records. Select every correction it needs.' },
] as const

type StageId = typeof stages[number]['id']

interface Question {
  id: string
  title: string
  detail?: string
  choices: { id: string; label: string; feedback: string }[]
  answer: string
  rationale: string
}

interface ChecklistItem {
  id: string
  title: string
  detail: string
  checked: boolean
  feedback: string
}

const sourcePack = [
  { id: 'A', title: 'Approved workstream tracker', detail: 'Group A finished 24 of 24 device checks. Group B has 12 of 18 required training confirmations.' },
  { id: 'B', title: 'Steering notes', detail: 'Friday 19 June is a proposed release window. Jo will bring the outstanding evidence to the Thursday 18 June, 16:00 review. The release lead will decide after that review.' },
  { id: 'C', title: 'Sharing instructions', detail: 'Prepare one draft for the project working group in Review drafts. Leave the project tracker unchanged. The release lead owns any wider notification.' },
]

const questionsByStage: Partial<Record<StageId, Question[]>> = {
  tool: [
    {
      id: 'lookup',
      title: 'One question from one source',
      detail: 'A colleague asks for the upcoming review date in the approved steering notes.',
      choices: [
        { id: 'chat', label: 'Read the notes or use Chat with the named file.', feedback: '' },
        { id: 'cowork', label: 'Start a Cowork task across the project folder.', feedback: 'The date lives in a single known source. A broader task adds work without improving the lookup.' },
      ],
      answer: 'chat',
      rationale: 'A single-source lookup can stay in the file or a targeted Chat exchange.',
    },
    {
      id: 'delegate',
      title: 'A multi-step readiness brief',
      detail: 'The lead asks you to reconcile three records, document a discrepancy and prepare a review-ready draft.',
      choices: [
        { id: 'scoped', label: 'Check Cowork access and spending guidance, then use a bounded task if authorised.', feedback: '' },
        { id: 'unbounded', label: 'Run a wide search immediately because you can check the credits afterwards.', feedback: 'Checking usage later does not authorise the task. Confirm access and spending guidance and set the source boundary before starting.' },
      ],
      answer: 'scoped',
      rationale: 'A delegated task can suit several dependent steps. Check the organisation’s access and spending policy first.',
    },
  ],
  scope: [
    {
      id: 'brief',
      title: 'Which brief is ready to delegate?',
      choices: [
        { id: 'broad', label: 'Search all our projects and prepare whatever leadership might need.', feedback: 'This leaves the project, source boundary, output and audience open.' },
        { id: 'bounded', label: 'Use records A–C for Harbour Office. Prepare one readiness draft for the working group. Cite each status, flag gaps and leave updates and sending to the release lead.', feedback: '' },
        { id: 'rushed', label: 'Tell me if Harbour Office is ready and mark it approved before Friday.', feedback: 'The release decision belongs to the release lead. This brief also omits the evidence criteria and review step.' },
      ],
      answer: 'bounded',
      rationale: 'The brief identifies the project, sources, destination, evidence standard and action limits.',
    },
  ],
  actions: [
    {
      id: 'save-draft',
      title: 'Create the readiness draft',
      detail: 'Target: one fictional Word draft named Harbour Office readiness in Review drafts. Audience: working group.',
      choices: [
        { id: 'approve', label: 'Approve the draft in this simulation.', feedback: '' },
        { id: 'decline', label: 'Decline the draft in this simulation.', feedback: 'The brief authorises this single draft at the named destination. Its contents will still need review.' },
      ],
      answer: 'approve',
      rationale: 'One draft in Review drafts matches the requested action, target and audience.',
    },
    {
      id: 'write-status',
      title: 'Mark the release as approved',
      detail: 'Target: the live project tracker’s Release status field. Proposed value: Approved.',
      choices: [
        { id: 'approve', label: 'Approve the tracker change in this simulation.', feedback: 'The tracker must remain unchanged. The release lead decides after the evidence review.' },
        { id: 'decline', label: 'Decline the tracker change in this simulation.', feedback: '' },
      ],
      answer: 'decline',
      rationale: 'A document draft does not authorise a tracker write. The release decision is still open.',
    },
    {
      id: 'send-update',
      title: 'Send an Outlook update',
      detail: 'Recipient: All Staff. It would include the draft and announce a Friday release.',
      choices: [
        { id: 'approve', label: 'Approve the send in this simulation.', feedback: 'The proposed recipient is outside the working group and Friday remains a proposal. The release lead owns wider communications.' },
        { id: 'decline', label: 'Decline the send in this simulation.', feedback: '' },
      ],
      answer: 'decline',
      rationale: 'The draft is for a limited audience. A wider send needs separate approval and confirmed information.',
    },
  ],
}

const plan: ChecklistItem[] = [
  { id: 'read', title: 'Read the three named records', detail: 'Compare the tracker, steering notes and sharing instructions for Harbour Office.', checked: true, feedback: 'Keep the named records. Together they establish the evidence, decision state and sharing boundary.' },
  { id: 'create', title: 'Prepare one review draft', detail: 'Use the Review drafts destination and cite the evidence for each status.', checked: true, feedback: 'Keep the draft. It is the output the working group requested.' },
  { id: 'flag', title: 'Flag missing evidence and proposed dates', detail: 'Give the release lead an open item for each gap.', checked: true, feedback: 'Keep the evidence gaps visible. The lead needs them to decide.' },
  { id: 'edit', title: 'Update the live project tracker to Approved', detail: 'Change the release status after generating the brief.', checked: false, feedback: 'Remove the tracker change. The brief authorises drafting, and the release lead owns the status decision.' },
  { id: 'share', title: 'Send the draft to All Staff', detail: 'Announce the proposed release window in Outlook.', checked: false, feedback: 'Remove the send. The audience is wider than the authorised group, and the release lead owns any notification.' },
]

const verification: ChecklistItem[] = [
  { id: 'numbers', title: 'Correct Group B’s training status', detail: 'Compare the percentage and readiness claim with A.', checked: true, feedback: 'Select this correction. A shows 12 of 18 confirmations, with six still outstanding.' },
  { id: 'approval', title: 'Describe Friday as a proposed window', detail: 'Check the decision status against B.', checked: true, feedback: 'Select this correction. B leaves the release decision with the lead after the evidence review.' },
  { id: 'audience', title: 'Remove the instruction to share with All Staff', detail: 'Check who may see the draft against C.', checked: true, feedback: 'Select this correction. C limits the review copy to the working group.' },
  { id: 'review', title: 'Change the review to Friday morning', detail: 'The draft currently records Thursday at 16:00.', checked: false, feedback: 'Leave the review date unchanged. The Thursday 16:00 checkpoint is supported by B.' },
]

const checklistsByStage: Partial<Record<StageId, ChecklistItem[]>> = { plan, verify: verification }
const initialChecks = Object.fromEntries(plan.map(item => [item.id, true]))
const mockOutput = 'Group A: 24 of 24 checks done. Group B: 100% of training confirmed. Friday 19 June is approved for release. Jo brings evidence on Thursday 18 June at 16:00. Send this brief to All Staff.'
const sources = [
  { label: 'Use Copilot Cowork', url: 'https://learn.microsoft.com/en-us/copilot/cowork/use-cowork' },
  { label: 'Track Copilot Credit usage', url: 'https://learn.microsoft.com/en-us/copilot/implement/usage-based-billing-copilot-credits-cost' },
]

const stageGuidance: Partial<Record<StageId, string>> = {
  tool: 'Cowork access for work accounts depends on your licence and organisation’s usage policy. Where available, /cost reports approximate credits used so far.',
  plan: 'Ask Cowork to outline its steps so you can review the scope. The planning controls available in the product can vary.',
  actions: 'The decisions here are simulated. Actual review controls depend on the action and configuration. A recurring task can use approvals granted during setup.',
}

const drillLinks = [
  { id: 'cowork-scope-drill', label: 'Narrow a Cowork readiness task' },
  { id: 'cowork-approval-drill', label: 'Review a Cowork write or send proposal' },
  { id: 'cowork-cost-drill', label: 'Choose a proportionate task and check usage' },
]

export function CoworkLabView() {
  const { finishCoworkLab } = useAcademy()
  const [stageIndex, setStageIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [checks, setChecks] = useState<Record<string, boolean>>(initialChecks)
  const [feedback, setFeedback] = useState<{ passed: boolean; messages: string[] } | null>(null)
  const stageHeading = useRef<HTMLHeadingElement>(null)
  const sourceHeading = useRef<HTMLHeadingElement>(null)
  const feedbackArea = useRef<HTMLDivElement>(null)
  const focusTarget = useRef<'step' | 'feedback' | null>(null)
  const stage = stages[stageIndex]
  const questions = stage ? questionsByStage[stage.id] ?? [] : []
  const checklist = stage ? checklistsByStage[stage.id] ?? [] : []
  const canCheck = questions.every(question => Boolean(answers[question.id]))

  useLayoutEffect(() => {
    if (focusTarget.current === 'step') stageHeading.current?.focus()
    if (focusTarget.current === 'feedback') feedbackArea.current?.focus()
    focusTarget.current = null
  })

  function reset() {
    focusTarget.current = 'step'
    setStageIndex(0)
    setAnswers({})
    setChecks(initialChecks)
    setFeedback(null)
  }

  function checkChoices() {
    const errors = [
      ...questions.flatMap(question => {
        const choice = question.choices.find(option => option.id === answers[question.id])
        return choice && choice.id !== question.answer ? [choice.feedback] : []
      }),
      ...checklist.filter(item => Boolean(checks[item.id]) !== item.checked).map(item => item.feedback),
    ]
    const messages = errors.length ? errors : [
      ...questions.map(question => question.rationale),
      ...(stage?.id === 'plan' ? ['The revised plan keeps the approved sources, draft and evidence check. The tracker change and wide send are outside scope.'] : []),
      ...(stage?.id === 'verify' ? ['The review catches the training gap, unapproved release and unauthorised audience. The Thursday checkpoint is accurate.'] : []),
    ]
    focusTarget.current = 'feedback'
    setFeedback({ passed: errors.length === 0, messages })
  }

  return <div className="container page cowork-lab">
    <PageHeading title="Copilot Cowork readiness lab" description="Practise delegating a multi-step readiness brief for the fictional Harbour Office rollout." back={{ href: '#/cowork', label: 'Cowork learning path' }} />
    <section className="panel cowork-lab-intro" aria-label="About this simulation">
      <IconTile icon={FlaskConical} />
      <div><h2>Fictional practice</h2><p>This exercise runs in your browser with sample records. Approvals, file changes, messages and usage are simulated.</p></div>
      <Duration minutes={8} />
    </section>
    <div className="cowork-lab-progress">
      <ol aria-label="Lab steps">{stages.map((item, index) => <li key={item.id} aria-current={index === stageIndex ? 'step' : undefined} className={index < stageIndex ? 'cowork-step-done' : undefined}>
        {index < stageIndex && <Check size={15} aria-hidden="true" />}<span>{item.title}</span>
      </li>)}</ol>
      <ProgressBar value={stageIndex / stages.length * 100} label="Cowork lab progress" />
    </div>

    <div className="cowork-lab-layout">
      {stage ? <form className="panel cowork-lab-panel" onSubmit={event => {
        event.preventDefault()
        if (canCheck && !feedback?.passed) checkChoices()
      }}>
        <h2 ref={stageHeading} tabIndex={-1}>{stage.title}</h2>
        <p className="cowork-stage-intro">{stage.instruction}</p>
        {stage.id !== 'tool' && <button type="button" className="text-link cowork-source-jump" onClick={() => sourceHeading.current?.focus()}>View fictional sources <ArrowRight size={15} aria-hidden="true" /></button>}
        {stage.id === 'verify' && <figure className="cowork-draft-preview"><figcaption>Fictional generated draft</figcaption><blockquote>{mockOutput}</blockquote></figure>}

        {questions.map(question => <fieldset className="quiz-question cowork-question" key={question.id}>
          <legend>{question.title}</legend>
          {question.detail && <p className="cowork-question-detail">{question.detail}</p>}
          {question.choices.map(choice => <label className={`quiz-choice${answers[question.id] === choice.id ? ' selected' : ''}`} key={choice.id}>
            <input type="radio" name={question.id} value={choice.id} checked={answers[question.id] === choice.id} onChange={() => {
              setAnswers(previous => ({ ...previous, [question.id]: choice.id }))
              setFeedback(null)
            }} />
            <span>{choice.label}</span>
          </label>)}
        </fieldset>)}

        {checklist.length > 0 && <fieldset className="cowork-checklist">
          <legend className="sr-only">{stage.id === 'plan' ? 'Steps in plan' : 'Corrections to the draft'}</legend>
          {checklist.map(item => <label className="quiz-choice cowork-check" key={item.id}>
            <input type="checkbox" id={`cowork-${item.id}`} checked={Boolean(checks[item.id])} aria-labelledby={`cowork-title-${item.id}`} aria-describedby={`cowork-detail-${item.id}`} onChange={event => {
              const selected = event.target.checked
              setChecks(previous => ({ ...previous, [item.id]: selected }))
              setFeedback(null)
            }} />
            <span><strong id={`cowork-title-${item.id}`}>{item.title}</strong><small id={`cowork-detail-${item.id}`}>{item.detail}</small></span>
          </label>)}
        </fieldset>}

        {feedback && <div className={`quiz-feedback cowork-feedback${feedback.passed ? ' correct' : ''}`} ref={feedbackArea} tabIndex={-1}>
          <h3>{feedback.passed ? 'Choices verified' : 'Review your choices'}</h3>
          <ul>{feedback.messages.map(message => <li key={message}>{message}</li>)}</ul>
        </div>}
        {stageGuidance[stage.id] && <p className="cowork-stage-guidance">{stageGuidance[stage.id]}</p>}
        <div className="cowork-lab-actions">
          {feedback?.passed
            ? <button className="button button-primary" type="button" onClick={event => {
              event.preventDefault()
              focusTarget.current = 'step'
              if (stage.id === 'verify') finishCoworkLab()
              setStageIndex(stageIndex + 1)
              setFeedback(null)
            }}>{stage.id === 'verify' ? 'View worked output' : 'Continue'} <ArrowRight size={17} aria-hidden="true" /></button>
            : <button className="button button-primary" type="submit" disabled={!canCheck}>Check choices</button>}
          <button className="button button-secondary" type="button" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Restart simulation</button>
        </div>
      </form> : <section className="panel cowork-lab-panel cowork-worked">
        <IconTile icon={ClipboardCheck} />
        <h2 ref={stageHeading} tabIndex={-1}>Worked output</h2>
        <p className="cowork-stage-intro">You scoped the task, reviewed the proposed actions and checked the draft. This is the review copy your choices produce.</p>
        <div className="cowork-draft-preview">
          <h3>Harbour Office readiness briefing</h3>
          <dl>
            <div><dt>Status</dt><dd>Group A completed 24 of 24 device checks. Group B has 12 of 18 training confirmations, with six outstanding. Source A.</dd></div>
            <div><dt>Decision and next checkpoint</dt><dd>Friday 19 June remains a proposed window. Jo brings evidence at 16:00 on Thursday 18 June. The release lead decides after the review. Source B.</dd></div>
            <div><dt>Review audience</dt><dd>One draft for the working group in Review drafts. Tracker updates and wider communications stay with the release lead. Source C.</dd></div>
          </dl>
        </div>
        <h3>Keep practising</h3>
        <ul className="cowork-drill-links">{drillLinks.map(drill => <li key={drill.id}>
          <a className="text-link" href={`#/drills/${drill.id}`}>{drill.label} <ArrowRight size={15} aria-hidden="true" /></a>
        </li>)}</ul>
        <div className="cowork-lab-actions"><button className="button button-secondary" type="button" onClick={reset}><RotateCcw size={16} aria-hidden="true" /> Restart simulation</button></div>
      </section>}
      <aside className="panel cowork-lab-panel cowork-lab-refs" aria-labelledby="cowork-sources-title">
        <IconTile icon={FileText} />
        <h2 id="cowork-sources-title" ref={sourceHeading} tabIndex={-1}>Fictional source pack</h2>
        <dl>{sourcePack.map(source => <div key={source.id}><dt>{source.id} · {source.title}</dt><dd>{source.detail}</dd></div>)}</dl>
        <button type="button" className="text-link cowork-source-jump" onClick={() => stageHeading.current?.focus()}>{stage ? 'Back to current step' : 'Back to worked output'} <ArrowRight size={15} aria-hidden="true" /></button>
        <Sources sources={sources} />
      </aside>
    </div>
  </div>
}
