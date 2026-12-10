interface QuickStart {
  id: string
  title: string
  outcome: string
  lessonId: string
  featureId: string
  steps: [string, string, string]
}

export const quickStarts: QuickStart[] = [
  {
    id: 'decision-brief', title: 'Prepare a decision brief', outcome: 'Turn a few updates into a brief someone can act on.',
    lessonId: 'leadership-decision-brief', featureId: 'copilot-chat',
    steps: ['Choose one decision and two short approved updates. Use the leadership practice pack for a sample.', 'Open Copilot Chat and ask for a recommendation, evidence and unresolved questions using the prompt below.', 'Check every option and number against the updates. Label the decision owner and the approval still needed.'],
  },
  {
    id: 'sales-follow-up', title: 'Draft a customer follow-up', outcome: 'Recap an agreed next step in a short, accurate email.',
    lessonId: 'sales-outlook', featureId: 'outlook-copilot',
    steps: ['Open a suitable practice conversation in Outlook. Identify the actual commitment and any date the customer confirmed.', 'Use the available Copilot reply control or practise with the approved excerpt in Copilot Chat. Keep the draft as a draft.', 'Check the recipient, promises, and dates against the thread. Leave open questions explicit for the reviewer.'],
  },
  {
    id: 'campaign-brief', title: 'Outline a campaign', outcome: 'Turn approved claims and audience needs into a focused brief.',
    lessonId: 'marketing-campaign-brief', featureId: 'copilot-chat',
    steps: ['Choose a single audience, an approved message and the action you want readers to take.', 'In Copilot Chat adapt the campaign prompt. Ask for one proposition, supported claims and a call to action.', 'Check each claim against approved wording. Mark any proposed proof point or quote that needs clearance.'],
  },
  {
    id: 'budget-variance', title: 'Explain a budget variance', outcome: 'Calculate the movement and prepare a short commentary.',
    lessonId: 'finance-variance', featureId: 'excel-formulas',
    steps: ['Download the Finance workbook and open a working copy of PracticeRecords in the Practice Data sheet. The columns are Budget GBP and Actual GBP.', 'Ask Copilot in Excel for Actual GBP minus Budget GBP only when the actual is present. Review its proposed formula before editing.', 'Check Support against £9,200 actual and £8,000 budget. Operations is missing an actual. Office supplies has a recorded zero. Keep causes separate from calculations.'],
  },
  {
    id: 'policy-answer', title: 'Answer a policy question', outcome: 'Draft a traceable answer with the exact policy source.',
    lessonId: 'hr-policy-qa', featureId: 'chat-file-references',
    steps: ['Pick the current approved policy or use the fictional HR practice brief. Confirm the version and audience.', 'Attach the exact file in Copilot Chat when available. Ask for an answer, the policy section and any exceptions.', 'Open the cited section. Compare the answer with the policy and route an ambiguous case to the policy owner.'],
  },
  {
    id: 'meeting-actions', title: 'Extract meeting decisions and actions', outcome: 'Get decisions, owners and follow-ups into one checked list.',
    lessonId: 'it-project-recap', featureId: 'teams-meeting-copilot',
    steps: ['Open a meeting you are allowed to review in Teams Recap, or use the fictional transcript in the IT practice pack.', 'In Teams Copilot where available, ask for decisions separately from actions. Include owner, date and source timing.', 'Check the owner and due date against the transcript. Keep proposals separate and leave unassigned actions marked for follow-up.'],
  },
  {
    id: 'customer-update', title: 'Write a support status update', outcome: 'Tell a customer what is known and when to expect another update.',
    lessonId: 'support-outlook-update', featureId: 'outlook-copilot',
    steps: ['Identify the verified issue, agreed workaround and next communication time in a practice case.', 'Draft a short reply with Copilot in Outlook. Keep internal notes and speculation out of the customer version.', 'Check that the draft promises only what the team approved. Verify who will send the update and by when.'],
  },
  {
    id: 'evidence-check', title: 'Triage an evidence request', outcome: 'Identify what the request asks for and what needs approval.',
    lessonId: 'compliance-evidence-triage', featureId: 'chat-file-references',
    steps: ['Use the fictional request and evidence index. Note the requested period, audience and records.', 'Attach the relevant files in Copilot Chat and ask for a request-to-evidence list with gaps.', 'Check each item against the index and record the approval owner before anything is disclosed.'],
  },
  {
    id: 'feedback-themes', title: 'Find themes in customer feedback', outcome: 'Summarise themes while keeping evidence and assumptions separate.',
    lessonId: 'product-feedback', featureId: 'copilot-chat',
    steps: ['Select a small, de-identified set of feedback notes. Give each note a short reference.', 'In Copilot Chat request themes, example references and conflicting evidence using the prompt below.', 'Check that each example belongs to its theme. Treat inferred causes and relative frequency as questions to investigate.'],
  },
  {
    id: 'compare-quotes', title: 'Compare supplier quotes', outcome: 'Show comparable totals and flag a quote with missing costs.',
    lessonId: 'procurement-quote-comparison', featureId: 'excel-formulas',
    steps: ['Download the Procurement workbook and open a working copy of PracticeRecords. Compare 25 units in GBP excluding VAT.', 'Ask Copilot in Excel to calculate units times unit cost, plus shipping and installation, and flag missing costs or incomparable quotes.', 'Check Alder Kite at £6,500 and Birch Relay at £6,580. Moss Circuit has a missing installation amount, Flint Audio quotes 20 units and Pine Vector has unconfirmed tax.'],
  },
  {
    id: 'write-job-aid', title: 'Turn a procedure into a job aid', outcome: 'Give someone a short guide they can follow while doing the task.',
    lessonId: 'learning-word-guide', featureId: 'word-copilot',
    steps: ['Choose one approved procedure and one audience. Identify a decision or approval step learners often miss.', 'Open the procedure in Word and use Copilot to draft a short checklist with a sample decision.', 'Check the order, any mandatory approvals and the example against the source. Ask whether a new starter could follow it.'],
  },
  {
    id: 'explain-kpi', title: 'Explain a KPI change', outcome: 'Summarise what moved, by how much and what the data can establish.',
    lessonId: 'data-intelligence-kpi-summary', featureId: 'copilot-chat',
    steps: ['Pick two periods from the sample KPI table and note the metric definition, unit and denominator.', 'Ask Copilot Chat for a concise comparison and the limits of the available evidence.', 'Verify the arithmetic and coverage dates. Present possible causes as hypotheses with a next check.'],
  },
]
