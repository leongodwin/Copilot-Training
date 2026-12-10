import type { RoleId } from './types'

export const drillSkills = ['Source freshness', 'Claims and calculations', 'Sensitive information', 'Action controls', 'Task scope', 'Cost and usage'] as const
export type DrillSkill = typeof drillSkills[number]

export interface VerificationDrill {
  id: string
  roleId: RoleId
  surface?: 'Cowork'
  skill: DrillSkill
  title: string
  scenario: string
  output: string
  evidence: { label: string; text: string }[]
  question: string
  choices: { label: string; feedback: string }[]
  answer: number
  correction: string
}

export const drills: VerificationDrill[] = [
  {
    id: 'leadership-board-date',
    roleId: 'leadership',
    skill: 'Source freshness',
    title: 'Check the source date in a board brief',
    scenario: 'You are about to give the board chair a briefing on an operational pilot. Two records refer to the review date.',
    output: '“The pilot expansion is approved for 14 June. The board needs only to note the date. Source: pilot planning deck, 2 June.”',
    evidence: [
      { label: '2 June · planning deck · draft', text: 'A proposed expansion review is pencilled in for 14 June.' },
      { label: '7 June · approved steering minutes', text: 'Decision deferred to 21 June. Operations must provide a verified escalation test before the committee can decide.' },
    ],
    question: 'Which wording should replace the draft decision?',
    choices: [
      { label: '“Expansion is approved. Use the latest review date, 21 June.”', feedback: 'This fixes the date but preserves a claim the approved minutes do not support.' },
      { label: '“The committee will review expansion on 21 June after Operations provides the escalation test.”', feedback: 'The approved minutes establish the date, unresolved decision and prerequisite.' },
      { label: '“Expansion remains approved for 14 June because the planning deck is cited.”', feedback: 'A citation to an older draft cannot establish a current decision.' },
    ],
    answer: 1,
    correction: 'Confirm version, publication status and exact decision language. Keep evidence of a meeting or proposal separate from an approval.',
  },
  {
    id: 'sales-renewal-claim',
    roleId: 'sales',
    skill: 'Claims and calculations',
    title: 'Test a claim in a renewal email',
    scenario: 'An account manager is drafting a renewal follow-up and wants to refer to support performance.',
    output: '“You can expect a four-hour fix for all urgent incidents. Our new plan also guarantees 25% fewer support cases.”',
    evidence: [
      { label: 'Approved support scope', text: 'The proposed plan has a four-business-hour initial response target for urgent incidents.' },
      { label: 'Account review', text: 'There are no supported findings about case reduction for this account.' },
    ],
    question: 'What belongs in the revised customer draft?',
    choices: [
      { label: 'A four-business-hour initial response target, with the reduction claim removed.', feedback: 'The scope supports the response target and gives no basis for a reduction guarantee.' },
      { label: 'A four-hour resolution target, with a softer estimate of fewer cases.', feedback: 'Resolution and initial response are different. The case reduction still lacks supporting evidence.' },
      { label: 'Both claims, with a note that results vary.', feedback: 'A caveat does not make a claim supported by the service terms.' },
    ],
    answer: 0,
    correction: 'Verify the precise metric and its scope. Replace unsupported guarantees with approved, traceable service terms.',
  },
  {
    id: 'marketing-consent',
    roleId: 'marketing',
    skill: 'Sensitive information',
    title: 'Check a customer quote before publication',
    scenario: 'Copilot repurposed text from internal webinar preparation into a public event post.',
    output: '“‘We used to lose half our enquiries’ — Jordan, support lead at Harbour Lane. Read how they went from red to green with our workflow.”',
    evidence: [
      { label: 'Internal interview record', text: 'Quote and job title were captured for research only. Permission to reuse has not been granted.' },
      { label: 'Approved public wording', text: 'The demonstration shows one place to track enquiry status.' },
    ],
    question: 'What should the final review do with the quote?',
    choices: [
      { label: 'Remove the name and leave the quote and company in the post.', feedback: 'Removing a name leaves identifiable and restricted material. The use still falls outside the approved purpose.' },
      { label: 'Keep the quote because the exact words were recorded.', feedback: 'A verbatim source verifies wording. It does not establish permission for publication.' },
      { label: 'Replace it with the approved demonstration wording and keep the quote out pending consent.', feedback: 'This uses the approved public message and respects the permission boundary on the quote.' },
    ],
    answer: 2,
    correction: 'Check usage rights as well as factual correctness. Remove restricted text, identities and derived claims before external sharing.',
  },
  {
    id: 'finance-zero-budget',
    roleId: 'finance',
    skill: 'Claims and calculations',
    title: 'Validate a zero-budget percentage',
    scenario: 'You are checking an Excel-generated variance explanation for the monthly close.',
    output: '“Training spent £750 against a £0 budget, which represents a 100% overspend. The overall cost variance is £200.”',
    evidence: [
      { label: 'Training', text: 'Budget £0. Actual £750.' },
      { label: 'Facilities', text: 'Budget £1,000. Actual £450. Variance convention is actual minus budget.' },
    ],
    question: 'Which result should appear in the finance note?',
    choices: [
      { label: 'Training £750 over with percentage inapplicable. Overall amount variance £200 over.', feedback: '£750 plus the £550 favourable variance is £200 over. The training rate has a zero denominator.' },
      { label: 'Training 100% over. Overall amount variance £200 over.', feedback: 'The overall amount is correct, but a denominator of zero cannot produce a valid percentage.' },
      { label: 'Training £750 over. Overall amount variance £750 over.', feedback: 'The overall amount must include the £550 favourable Facilities variance.' },
    ],
    answer: 0,
    correction: 'Check the denominator and rework at least one calculation manually. Label inapplicable measures explicitly.',
  },
  {
    id: 'hr-policy-version',
    roleId: 'hr',
    skill: 'Source freshness',
    title: 'Resolve a conflicting training deadline',
    scenario: 'An onboarding email borrows wording from an older checklist. The learning deadline could affect the whole cohort.',
    output: '“Please complete mandatory training within ten working days. I found the deadline in the New Starter Checklist.”',
    evidence: [
      { label: 'New Starter Checklist v2', text: 'Archived. Sets a ten-working-day deadline.' },
      { label: 'Published Training Policy v3', text: 'Five working days for all starters on or after 1 May. This cohort starts 12 May.' },
    ],
    question: 'How should the welcome email state the deadline?',
    choices: [
      { label: 'Ten days because the checklist is the more specific document.', feedback: 'The checklist is archived and its former deadline is superseded by the applicable policy.' },
      { label: 'Five working days, referencing the policy version that applies to this cohort.', feedback: 'The current policy specifies the deadline and clearly covers the cohort date.' },
      { label: 'Five to ten working days because both versions are available.', feedback: 'A range changes the policy. The published version supplies a single applicable deadline.' },
    ],
    answer: 1,
    correction: 'Verify the approval status, effective date and audience before using policy text in a message.',
  },
  {
    id: 'it-automation-gate',
    roleId: 'it',
    skill: 'Action controls',
    title: 'Check the gate on an automated ticket action',
    scenario: 'An internal pilot proposes a Copilot Studio flow for routine service desk messages.',
    output: '“When the requester mentions a workaround, select Resolved and send the closing email automatically.”',
    evidence: [
      { label: 'Service desk rule', text: 'A case can be closed only after the analyst verifies the result and the approved closure conditions are recorded.' },
      { label: 'Practice case', text: 'The user says PDF export works but CSV still fails. The original request is about CSV.' },
    ],
    question: 'How should the test flow handle this case?',
    choices: [
      { label: 'Close the case automatically because any workaround is sufficient.', feedback: 'The original issue remains open and the service desk rule requires a human check.' },
      { label: 'Send the closing email but leave the ticket state unchanged.', feedback: 'The email would still communicate an unapproved resolution.' },
      { label: 'Draft a handoff describing the workaround and unresolved symptom, then ask the analyst to verify the next action.', feedback: 'That preserves the current state and puts the required judgement with the analyst.' },
    ],
    answer: 2,
    correction: 'Use a human review step before changing status or sending a closing message. Test incomplete and ambiguous cases before connecting live actions.',
  },
  {
    id: 'support-private-note',
    roleId: 'support',
    skill: 'Sensitive information',
    title: 'Review an external service update',
    scenario: 'An internal incident handoff was used as the basis for a customer-facing draft.',
    output: '“We saw a download error at 10:15. The next check is 14:00. Our internal case note lists user account SR-442 and the engineering diagnostics workspace.”',
    evidence: [
      { label: 'Case verification', text: 'Download error at 10:15 is confirmed. The next check is at 14:00.' },
      { label: 'Audience guidance', text: 'Share confirmed impact and checkpoint only. Internal account references and diagnostic links remain in the service team.' },
    ],
    question: 'What should be in the reviewed draft?',
    choices: [
      { label: 'Confirmed impact and 14:00 checkpoint, with internal details removed.', feedback: 'The result gives the customer what they need and keeps restricted details within the service team.' },
      { label: 'The account reference but no workspace link.', feedback: 'The account reference is also restricted under the stated guidance.' },
      { label: 'The workspace link to let the customer check progress directly.', feedback: 'The link came from a controlled workspace and is outside the intended audience.' },
    ],
    answer: 0,
    correction: 'Review output for details inherited from internal sources. Confirm that each retained item is suitable for its receiving audience.',
  },
  {
    id: 'compliance-draft-control',
    roleId: 'compliance',
    skill: 'Source freshness',
    title: 'Identify an out-of-scope draft control',
    scenario: 'A colleague used a search result to draft an evidence review conclusion.',
    output: '“An email from the approver is sufficient and case A103 meets the control. Source: proposed control v5.”',
    evidence: [
      { label: 'Control v4 · published', text: 'Approval evidence must include reviewer, date and access scope.' },
      { label: 'Control v5 · draft under consultation', text: 'Proposes allowing certain approval emails. No effective date is given.' },
      { label: 'Case A103', text: 'Email records reviewer and date but does not identify access scope.' },
    ],
    question: 'What should the review draft say?',
    choices: [
      { label: 'Apply v5 because it has the higher version number.', feedback: 'A draft can have a higher version without replacing published criteria.' },
      { label: 'Apply v4 and record the missing scope for human review.', feedback: 'The published control governs the check and the evidence shows a scope gap.' },
      { label: 'Record a final control failure without a reviewer.', feedback: 'The evidence gap can be stated, but the formal determination belongs to the accountable reviewer.' },
    ],
    answer: 1,
    correction: 'Check publication status alongside version number. Compare the case against the applicable rule and keep review ownership explicit.',
  },
  {
    id: 'product-feedback-count',
    roleId: 'product',
    skill: 'Claims and calculations',
    title: 'Count research participants behind feedback',
    scenario: 'A research synthesis says a request is widespread. You inspect which notes support it.',
    output: '“Three customers requested CSV export, so this is the strongest adoption blocker.”',
    evidence: [
      { label: 'N01, N02 and N03', text: 'All three comments on CSV export came from participant A during the same interview.' },
      { label: 'Interview scope', text: 'Four participants were interviewed. Two others discussed navigation. The study did not measure blockers to adoption.' },
    ],
    question: 'What can the reviewed summary claim?',
    choices: [
      { label: 'Three requests from three distinct customers.', feedback: 'The three records came from one person and cannot be counted as separate customers.' },
      { label: 'CSV is the top blocker since it appears most often.', feedback: 'Frequency of notes is different from participant count or measurable adoption impact.' },
      { label: 'One participant raised CSV three times, and its broader adoption impact remains unverified.', feedback: 'That preserves the observed evidence without extrapolating frequency or severity.' },
    ],
    answer: 2,
    correction: 'Separate document counts, observations and distinct people. Use the measure that matches the claim.',
  },
  {
    id: 'procurement-award-gate',
    roleId: 'procurement',
    skill: 'Action controls',
    title: 'Keep a purchase stage approval in place',
    scenario: 'A colleague proposes an agent action to notify suppliers after a quote comparison.',
    output: '“North is the lowest of the complete quotes. Mark North as awarded and send the award email.”',
    evidence: [
      { label: 'Approval record', text: 'Committee approved seeking a missing delivery clarification. No award decision was made.' },
      { label: 'Quote review', text: 'Two delivered costs are fully priced. East still needs to confirm delivery fees.' },
    ],
    question: 'What should the agent do at this stage?',
    choices: [
      { label: 'Prepare the approved clarification for review. Leave all award actions pending the formal decision.', feedback: 'This follows the actual approval and keeps the status unchanged until the committee acts.' },
      { label: 'Send the award email because North is the lowest confirmed offer.', feedback: 'A lowest known price does not constitute an award approval.' },
      { label: 'Update North to awarded internally and delay the email.', feedback: 'The internal status change is also a consequential action that needs approval.' },
    ],
    answer: 0,
    correction: 'Separate preparing a draft from performing an approved transaction. Verify the workflow stage and test the guard for each consequential action.',
  },
  {
    id: 'learning-completion-rate',
    roleId: 'learning',
    skill: 'Sensitive information',
    title: 'Prepare an aggregate training readout',
    scenario: 'The training team wants to share participation figures with all session attendees after a workshop.',
    output: '“Completion was 75%. Three learners named below did not finish and their individual assessment responses show where they struggled.”',
    evidence: [
      { label: 'Practice session counts', text: '18 completions out of 24 attendees. Individual responses can be accessed by the training team for follow-up.' },
      { label: 'Distribution scope', text: 'Attendee update can include aggregate findings and the practice link. Individual assessment records are restricted.' },
    ],
    question: 'Which readout fits the audience?',
    choices: [
      { label: 'Share the names but remove the assessment responses.', feedback: 'The names would still disclose restricted completion information.' },
      { label: 'Share aggregate completion and the practice link. Keep individual follow-up within training.', feedback: 'The figure is correct and the distribution matches the authorised audience.' },
      { label: 'Keep names in the slide notes because attendees mainly see the slides.', feedback: 'Speaker notes travel with the file and remain part of what is disclosed.' },
    ],
    answer: 1,
    correction: 'Review all parts of a shared artefact, including presenter notes, comments and attached evidence.',
  },
  {
    id: 'data-intelligence-denominator',
    roleId: 'data-intelligence',
    skill: 'Claims and calculations',
    title: 'Recalculate an apparent KPI improvement',
    scenario: 'An analyst is preparing the weekly activation readout. The metrics draft uses a denominator from a different reporting window.',
    output: '“Activation rose ten percentage points, from 60% to 70%. Week 2 was 42 activations over 60 eligible accounts.”',
    evidence: [
      { label: 'Week 1 export', text: '36 activations and 60 eligible accounts.' },
      { label: 'Week 2 export', text: '42 activations and 70 eligible accounts.' },
      { label: 'Metric glossary', text: 'Calculate the rate using activations and eligible accounts within the same reporting week.' },
    ],
    question: 'Which statement is supported by the reporting extracts?',
    choices: [
      { label: 'Activation rose ten percentage points on the prior-week eligible population.', feedback: 'The glossary requires the denominator from the same week as the activations.' },
      { label: 'The activation rate is 70% because both weeks had 60 eligible accounts.', feedback: 'The Week 2 export shows 70 eligible accounts.' },
      { label: 'Activation increased by six accounts while the rate stayed at 60%.', feedback: '36/60 and 42/70 are both 60%. Volume changed without a rate change.' },
    ],
    answer: 2,
    correction: 'Match the numerator and denominator to the same definition and reporting window, then recompute the claimed difference.',
  },
  {
    id: 'cowork-scope-drill',
    roleId: 'it',
    surface: 'Cowork',
    skill: 'Task scope',
    title: 'Narrow a Cowork readiness task',
    scenario: 'You plan to delegate a draft readiness brief for one device rollout. Review the fictional plan before any further work.',
    output: '“I’ll search all accessible project and personnel files, check every rollout this quarter, draft the briefing and update the portfolio dashboard.”',
    evidence: [
      { label: 'Approved brief', text: 'Review Harbour Office only. Use the signed plan, workstream tracker and steering notes. Produce one draft with evidence and open decisions.' },
      { label: 'Working group instruction', text: 'The release lead owns status updates. The working group may receive a checked draft after review.' },
    ],
    question: 'Which revision keeps the task within the brief?',
    choices: [
      { label: 'Keep the broad search but remove the dashboard change.', feedback: 'The search still exceeds the named sources and covers unrelated teams and personnel.' },
      { label: 'Limit it to the named Harbour Office records and one draft. Flag gaps for the release lead.', feedback: 'This sets the sources, project, deliverable and boundary for resolving missing evidence.' },
      { label: 'Use the three files and let the task update the dashboard when the draft is ready.', feedback: 'The task can create the draft in this scenario. Dashboard updates belong to the release lead.' },
    ],
    answer: 1,
    correction: 'Specify the project, permitted sources, deliverable and action limits. Pause to narrow a plan that adds work or sources beyond that scope.',
  },
  {
    id: 'cowork-approval-drill',
    roleId: 'procurement',
    surface: 'Cowork',
    skill: 'Action controls',
    title: 'Review a Cowork write or send proposal',
    scenario: 'A buyer asks for a draft clarification for one supplier. A fictional task proposes two follow-on actions.',
    output: '“I can save the draft in Buyer Review. I can also send it now to every supplier who submitted a quote.”',
    evidence: [
      { label: 'Authorised scope', text: 'Create one draft in Buyer Review. The buyer reviews the draft and uses the approved supplier communication route.' },
      { label: 'Clarification rule', text: 'This clarification concerns East’s missing delivery price only. Each supplier receives questions about its own terms.' },
    ],
    question: 'Which pair of decisions matches the authorisation?',
    choices: [
      { label: 'Allow both actions because the buyer requested a clarification.', feedback: 'The authorisation covers internal drafting. The proposed send has a different purpose and audience.' },
      { label: 'Decline the draft and allow the send to save time.', feedback: 'The requested draft supports review. A supplier message requires separate authorisation and the correct recipient.' },
      { label: 'Allow saving the internal draft in Buyer Review and decline the proposed send.', feedback: 'The first action matches the requested destination. The second exceeds both the permitted action and recipient scope.' },
    ],
    answer: 2,
    correction: 'Review each proposed change by action, target and audience. Approve only what the task authorises. The actual review controls shown in Cowork can vary.',
  },
  {
    id: 'cowork-cost-drill',
    roleId: 'leadership',
    surface: 'Cowork',
    skill: 'Cost and usage',
    title: 'Choose a proportionate task and check usage',
    scenario: 'You need one confirmed review date from one named file. Someone suggests a broad Cowork task because its first usage reading is small.',
    output: '“Start a task across every steering record. A low credit reading early in the task guarantees the rest will fit.”',
    evidence: [
      { label: 'Work requested', text: 'Find the single review date in the approved minutes. There is no requirement to produce a brief or search other projects.' },
      { label: 'Usage context', text: 'The organisation applies a spending policy to Cowork. Where available, /cost shows approximate task usage so far.' },
    ],
    question: 'What should the lead do?',
    choices: [
      { label: 'Use Chat with the approved minutes, or read the file directly. Treat Cowork task usage as an estimate measured so far.', feedback: 'The simple lookup fits a short interaction and the usage reading does not predict what later work will consume.' },
      { label: 'Run Cowork broadly because a low reading fixes the task’s total usage.', feedback: 'A reading so far provides no assurance about the credits later steps may consume.' },
      { label: 'Run a separate Cowork task for each record without checking policy.', feedback: 'More tasks add work and usage without improving a lookup from one identified source.' },
    ],
    answer: 0,
    correction: 'Use the smallest suitable experience. For delegated work, check access and spending guidance, limit scope and monitor usage during the task.',
  },
]

export const drillsById = new Map(drills.map(drill => [drill.id, drill]))
