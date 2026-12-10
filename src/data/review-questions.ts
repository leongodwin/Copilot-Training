import { modulesById } from './curriculum'
import type { App, QuizQuestion } from './types'

interface ReviewTopic {
  title: string
  questions: [QuizQuestion, QuizQuestion]
}

const reviewTopics = {
  prompt: {
    title: 'Ground a prompt in a task and a source',
    questions: [
      { question: 'A coordinator asks Copilot to summarise a pilot but receives a generic answer. What should they add first?', choices: ['A request to sound more confident', 'The approved pilot notes, intended audience and requested decision', 'The names of everyone in the department'], answer: 1, explanation: 'Specific source material, audience and purpose give Copilot a bounded task and give the reviewer something to verify.' },
      { question: 'A handover draft mixes facts and guesses. Which revised expectation helps the next reader?', choices: ['Separate recorded facts from open questions and cite the source for each fact', 'Rewrite everything as one confident paragraph', 'Remove every reference to the source'], answer: 0, explanation: 'A structured answer makes evidence and uncertainty visible in the same document.' },
    ],
  },
  source: {
    title: 'Check source scope and version',
    questions: [
      { question: 'An answer cites last year’s remote working guide. A current guide also exists. What should you do?', choices: ['Use the answer because a source is cited', 'Combine both guides into a single rule', 'Select the current approved guide and verify the exact section'], answer: 2, explanation: 'A citation establishes where the claim came from. Check the version, scope and exact wording before applying it.' },
      { question: 'Two documents give different approval dates for a change. What should the summary say?', choices: ['Show the discrepancy, cite both documents and ask the owner to confirm the approved date', 'Choose the later date automatically', 'Report the date that appears more often'], answer: 0, explanation: 'Present conflicting evidence with its provenance and ask for confirmation before recording a decision.' },
    ],
  },
  drafting: {
    title: 'Review and shape a Copilot draft',
    questions: [
      { question: 'A draft procedure adds an approval step missing from the current approved procedure. What should you do?', choices: ['Publish the improved version', 'Reconcile the step with the source and flag the proposed change for the owner', 'Remove the source reference and keep the step'], answer: 1, explanation: 'Drafting can propose a change. An owner must confirm controlled steps before they become part of the procedure.' },
      { question: 'A draft condensed an interview guide and removed a mandatory accessibility question. What is the best edit?', choices: ['Retain the shortened version', 'Replace the missing question with a broad assumption', 'Restore the required question from the approved guide and compare the remaining draft'], answer: 2, explanation: 'Length and tone can change while source requirements stay intact. Verify the critical items after each edit.' },
    ],
  },
  meeting: {
    title: 'Verify meeting decisions and commitments',
    questions: [
      { question: 'A recap assigns Sam a task because Sam presented the issue. The meeting contains no assignment. What should the action list show?', choices: ['Owner to confirm, with a link to the discussion', 'Sam as confirmed owner', 'The organiser as confirmed owner'], answer: 0, explanation: 'A mention identifies a participant. It takes an explicit assignment or confirmation to record an owner.' },
      { question: 'An authorised meeting note says a milestone was proposed for Friday. The draft calls it agreed. How should you fix it?', choices: ['Delete the milestone', 'Record Friday as proposed and ask the responsible person to confirm the decision', 'Treat the proposed date as agreed because it came from a meeting'], answer: 1, explanation: 'Record proposals and commitments separately so downstream plans reflect confirmed decisions.' },
    ],
  },
  metrics: {
    title: 'Check calculations and denominators',
    questions: [
      { question: 'One region reports 6 replies from 20 eligible contacts. Another reports 20 from 100. How should you compare them?', choices: ['Compare 6 to 20 and call the larger count stronger', 'Compare the rates using the documented eligible population and show the counts', 'Divide both numbers by the larger population'], answer: 1, explanation: 'The populations differ. Use comparable definitions and show the count and denominator alongside each rate.' },
      { question: 'A quote comparison ranks a supplier whose delivery cost is blank. What is the first correction?', choices: ['Estimate the cost from the other suppliers', 'Keep the ranking because the item price is present', 'Label the quote incomplete and compare totals only where required costs are known'], answer: 2, explanation: 'An unknown required cost changes what can be compared. Keep incomplete figures visible without treating them as complete totals.' },
    ],
  },
  presentation: {
    title: 'Trace slides back to approved content',
    questions: [
      { question: 'An automatically generated review slide shows an implementation date that the Word brief calls provisional. What should you change?', choices: ['Label the date provisional and retain the brief reference', 'Keep the slide because it is a draft', 'Remove the reference and present the date as confirmed'], answer: 0, explanation: 'Slide wording should retain the certainty and limits of the approved source.' },
      { question: 'A slide draft adds a customer quote copied from internal notes. The deck is for external use. What should you do?', choices: ['Keep the quote in speaker notes', 'Use the quote because it is attributed', 'Remove the quote until permission for the audience is confirmed'], answer: 2, explanation: 'External publication involves a separate audience and approval. Confirm rights and use a supported replacement meanwhile.' },
    ],
  },
  research: {
    title: 'Validate research before using it',
    questions: [
      { question: 'A report claims a workflow reduced errors, but the underlying study measured participant satisfaction. What belongs in your briefing?', choices: ['The error reduction with the same citation', 'The satisfaction finding and the gap in evidence on errors', 'A combined estimate of satisfaction and accuracy'], answer: 1, explanation: 'State the measured result and keep claims about unmeasured outcomes open for further evidence.' },
      { question: 'Two referenced articles quote the same vendor survey. What is the next check?', choices: ['Open the original survey and verify its date, sample and measure', 'Count them as two independent studies', 'Use the more recent article without opening the survey'], answer: 0, explanation: 'Multiple secondary citations can repeat one source. Trace the claim and check its fit for the decision.' },
    ],
  },
  analysis: {
    title: 'Reconcile a multi-file analysis',
    questions: [
      { question: 'After joining two files, the total value doubles while the distinct ticket count stays the same. What should you check?', choices: ['Whether the data model needs a second chart', 'Whether repeated keys multiplied the rows and inflated the total', 'Whether the larger total is statistically more reliable'], answer: 1, explanation: 'Repeated keys can inflate sums after a join. Check the grain, cardinality and totals before using the result.' },
      { question: 'A new extract omits the last two dates in the comparison period. The estimated drop looks substantial. What should you do?', choices: ['Compare like-for-like dates or obtain the complete extract and report coverage', 'Accept the drop because the calculations are correct', 'Replace missing dates with zero without disclosing it'], answer: 0, explanation: 'Coverage is part of the comparison. Reconcile the periods before interpreting the change.' },
    ],
  },
  sharing: {
    title: 'Check the audience and sharing permissions',
    questions: [
      { question: 'A customer update contains a private internal escalation note. What is the best next step?', choices: ['Use the note because it explains the delay', 'Move the note to an appendix', 'Remove it, verify the recipient and use the approved customer-facing facts'], answer: 2, explanation: 'Keep the output within the receiving audience’s permissions and purpose, even when the assistant can read the source.' },
      { question: 'A draft Copilot Page will be shared with a broader group than its underlying files. What should you check?', choices: ['The draft content, target audience and delegated access to each link', 'Only whether the Page has a descriptive title', 'Only whether the Page opens for its author'], answer: 0, explanation: 'Review both the Page content and the permissions of the linked material for the intended audience.' },
    ],
  },
  agent: {
    title: 'Test an agent within its intended boundaries',
    questions: [
      { question: 'A prototype policy agent gives a confident answer outside its approved knowledge base. What should you do?', choices: ['Add more broad web sources and publish', 'Constrain the sources and ask the agent to escalate unsupported requests, then retest', 'Give it a more formal tone and keep the existing scope'], answer: 1, explanation: 'A scoped agent needs both a source boundary and a tested response for missing or unauthorised information.' },
      { question: 'A support prototype suggests closing a ticket automatically after an inference. How should the trial handle closure?', choices: ['Allow closure as long as the suggestion is plausible', 'Allow closure only for short descriptions', 'Keep the action in an authorised human review step and test failure paths before any live use'], answer: 2, explanation: 'Consequential actions need the explicitly approved checks and human control appropriate to the workflow.' },
    ],
  },
  email: {
    title: 'Review email recipients and promises',
    questions: [
      { question: 'A reply draft promises a fix tomorrow. The case record only promises another update tomorrow. Which edit is correct?', choices: ['Promise the next update and state what is still being investigated', 'Keep the fix date to reassure the customer', 'Remove all timing'], answer: 0, explanation: 'Only promise what the case owner committed to. A status update and a resolution date are different commitments.' },
      { question: 'Outlook suggests sending an internal summary to all participants, including an outside guest. What should you check?', choices: ['Whether the subject line is short', 'The approved recipients and which internal details can be shared', 'Whether the previous email included an attachment'], answer: 1, explanation: 'Review the audience and minimise what you disclose before sending a draft beyond the intended team.' },
    ],
  },
  cowork: {
    title: 'Scope and oversee a delegated task',
    questions: [
      { question: 'A readiness task starts from a Project that contains several rollouts. Which instruction best narrows the task?', choices: ['Search the whole Project and act on any rollout that looks ready', 'Use the three named records for Harbour Office and prepare a single draft with gaps for a reviewer', 'Read the tracker, update it directly and add source links later'], answer: 1, explanation: 'Name the project, sources, output and action boundary. A wider Project may contain useful material that is outside this task’s scope.' },
      { question: 'The task proposes posting a review note to a channel after it drafts the note. Your brief authorises an internal draft only. How do you respond?', choices: ['Approve the post because the draft was authorised', 'Approve if the channel name sounds right', 'Decline the post and check the draft against its evidence and intended audience'], answer: 2, explanation: 'Drafting and publishing affect different targets. Check every proposed action against the authority and audience for this run.' },
    ],
  },
  coworkCost: {
    title: 'Choose a proportionate task and monitor its use',
    questions: [
      { question: 'You need the owner named on one approved status sheet and the file is already open. Which approach fits?', choices: ['Read the sheet or ask a targeted Chat question using the named file', 'Start a Cowork task to compile all status sheets in the Project', 'Schedule Cowork to answer the same question each morning'], answer: 0, explanation: 'A single known-source lookup needs little coordination. Use a delegated task where the work spans multiple steps and has a meaningful reviewable output.' },
      { question: 'An available usage command reports a small number of credits partway through a Cowork task. What should you infer?', choices: ['That is a guaranteed maximum for the completed task', 'It reflects approximate usage so far. Review the remaining scope and your spending guidance', 'The rest of the work will be free if the task stays open'], answer: 1, explanation: 'Approximate running usage helps you monitor progress, while remaining steps determine the final usage under the applicable spending policy.' },
    ],
  },
} satisfies Record<string, ReviewTopic>

type TopicId = keyof typeof reviewTopics

const topicsByApp: Record<App, TopicId> = {
  'Copilot Chat': 'prompt', Teams: 'meeting', Outlook: 'email', Word: 'drafting', Excel: 'metrics', PowerPoint: 'presentation',
  'Copilot Pages': 'sharing', 'Copilot Agents': 'agent', OneNote: 'source', 'Microsoft 365 Copilot': 'source', 'Copilot Studio': 'agent',
  Cowork: 'cowork',
}

const topicsByTarget: Partial<Record<string, TopicId>> = {
  'hr-policy-qa': 'source', 'compliance-evidence-triage': 'source', 'compliance-evidence-chain': 'source',
  'data-intelligence-kpi-summary': 'metrics', 'data-intelligence-excel-audit': 'analysis', 'data-intelligence-analyst': 'analysis',
  'procurement-evaluation-chain': 'source', 'finance-analyst': 'analysis', 'support-analyst': 'analysis',
  'leadership-researcher': 'research', 'hr-researcher': 'research', 'learning-researcher': 'research',
  'marketing-researcher': 'research', 'product-researcher': 'research', 'sales-researcher': 'research',
  'leadership-board-date': 'meeting', 'sales-renewal-claim': 'research', 'marketing-consent': 'sharing',
  'finance-zero-budget': 'metrics', 'hr-policy-version': 'source', 'it-automation-gate': 'agent',
  'support-private-note': 'sharing', 'compliance-draft-control': 'source', 'product-feedback-count': 'metrics',
  'procurement-award-gate': 'agent', 'learning-completion-rate': 'metrics', 'data-intelligence-denominator': 'metrics',
  'cowork-delegate': 'cowork', 'cowork-steer': 'cowork', 'cowork-project-skills': 'cowork', 'cowork-credits-connectors': 'coworkCost',
  'cowork-scope-drill': 'cowork', 'cowork-approval-drill': 'cowork', 'cowork-cost-drill': 'coworkCost',
}

export function reviewTopic(targetId: string): ReviewTopic {
  const lesson = modulesById.get(targetId)
  return reviewTopics[topicsByTarget[targetId] ?? (lesson ? topicsByApp[lesson.app] : 'source')]
}
