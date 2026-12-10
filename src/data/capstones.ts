import type { App, RoleId } from './types'

export const capstoneCheckIds = ['evidence', 'accuracy', 'permissions', 'review'] as const
type CheckId = typeof capstoneCheckIds[number]

interface Capstone {
  roleId: RoleId
  title: string
  minutes: number
  apps: App[]
  moduleIds: string[]
  scenario: string
  inputs: { title: string; excerpt: string }[]
  tasks: string[]
  deliverable: string
  checks: { id: CheckId; label: string; detail: string }[]
  workedExample: string
}

export const capstones: Capstone[] = [
  {
    roleId: 'leadership',
    title: 'Brief the board on a pilot decision',
    minutes: 20,
    apps: ['Copilot Chat', 'Word', 'PowerPoint'],
    moduleIds: ['leadership-decision-brief', 'leadership-teams-deck', 'leadership-excel'],
    scenario: 'The board must decide whether to keep a service pilot at its existing size. Draft a decision pack from the approved figures, steering note and unresolved dependencies.',
    inputs: [
      { title: 'L1 · Pilot scorecard · 4 March', excerpt: '18 of 20 participants activated. Median setup time was 38 minutes. The target was 30 minutes. The pilot covers two teams.' },
      { title: 'L2 · Steering notes · 5 March', excerpt: 'Hold at 20 places until support escalation is tested. The operations lead will bring results on 12 March. Extension to 50 places was discussed.' },
      { title: 'L3 · Distribution note', excerpt: 'Board pack can include aggregate figures and pilot risks. Individual participant feedback stays with the research group.' },
    ],
    tasks: [
      'Ask Copilot Chat for a table of confirmed findings, proposals and unresolved dependencies. Identify the source of each entry.',
      'Write a short board note in Word, then use its approved outline to draft three PowerPoint slides covering decision, evidence and the next checkpoint.',
      'Verify counts, dates and approval status in the slides and notes before preparing the pack for board review.',
    ],
    deliverable: 'Three slides and a short Word decision note naming the decision, evidence and next review owner.',
    checks: [
      { id: 'evidence', label: 'Trace the recommendation', detail: 'The scorecard and steering discussion appear by reference L1 and L2.' },
      { id: 'accuracy', label: 'Separate metrics and decisions', detail: 'Activation is 90% and 38 minutes misses the target by eight. The 50-place option remains a proposal.' },
      { id: 'permissions', label: 'Use board-approved evidence', detail: 'The pack uses aggregate figures and omits individual participant feedback.' },
      { id: 'review', label: 'Name the gate and owner', detail: 'The operations lead reports on escalation testing at the 12 March checkpoint.' },
    ],
    workedExample: 'Decision requested: retain the 20-place pilot until the 12 March review. Scorecard L1 records 90% activation and median setup eight minutes over target. Steering note L2 contains a 50-place proposal and leaves expansion pending the operations lead’s escalation test.',
  },
  {
    roleId: 'sales',
    title: 'Prepare a renewal follow-up',
    minutes: 19,
    apps: ['Teams', 'Word', 'Outlook'],
    moduleIds: ['sales-account-brief', 'sales-outlook', 'sales-teams-proposal'],
    scenario: 'A customer expects a summary of its renewal discussion. Sales needs a separate internal account brief that includes decisions still awaiting approval.',
    inputs: [
      { title: 'S1 · Teams meeting notes', excerpt: 'Customer requested a comparison of 40 and 55 seats and a support handover. Account lead agreed to share both options by 20 May.' },
      { title: 'S2 · Pricing review note', excerpt: 'Current published seat price still applies. A 10% concession is awaiting commercial approval.' },
      { title: 'S3 · Audience record', excerpt: 'The customer contact may receive confirmed scope and approved prices. Internal concessions and negotiation notes are restricted to the account team.' },
    ],
    tasks: [
      'Use the practice notes as a Teams recap substitute. Extract commitments, proposed terms and open actions with citations.',
      'Prepare the internal comparison in Word. Mark the concession as pending and give the commercial reviewer the exact decision to confirm.',
      'Draft a separate customer email in Outlook. Check the agreed quantities, due date and permitted information before retaining it as a draft.',
    ],
    deliverable: 'A brief internal comparison and an external-ready Outlook draft for human review.',
    checks: [
      { id: 'evidence', label: 'Support each commitment', detail: 'Reference S1 for the seat options, handover request and reply date.' },
      { id: 'accuracy', label: 'Keep pricing status explicit', detail: 'The published rate and proposed concession are clearly distinguished.' },
      { id: 'permissions', label: 'Use separate audience versions', detail: 'The customer draft excludes internal discount and negotiation details.' },
      { id: 'review', label: 'Use the approval route', detail: 'The commercial owner reviews concessions before separate customer communication.' },
    ],
    workedExample: 'Customer draft: “Thanks for discussing your renewal. I’ll send the 40-seat and 55-seat options and outline the support handover by 20 May.” Internal note: S2 shows the 10% concession awaits approval. Commercial review is required before that term appears in a customer draft.',
  },
  {
    roleId: 'marketing',
    title: 'Turn a campaign brief into launch assets',
    minutes: 20,
    apps: ['Copilot Chat', 'Word', 'PowerPoint'],
    moduleIds: ['marketing-campaign-brief', 'marketing-word', 'marketing-teams-deck'],
    scenario: 'A product webinar needs an invitation and a short internal launch deck. The results claim in working notes is stronger than the evidence supports.',
    inputs: [
      { title: 'M1 · Approved webinar brief', excerpt: 'Audience: operations managers. Webinar: 18 September at 11:00 UK time. It includes a 20-minute demonstration and a short Q&A.' },
      { title: 'M2 · Claims register', excerpt: 'Approved claim: the workflow consolidates intake and status tracking. The phrase “cuts handling time by 40%” appears in a brainstorming note without trial data.' },
      { title: 'M3 · Content rights note', excerpt: 'Use approved product screenshots. The illustrated customer quote requires written consent, which has yet to arrive.' },
    ],
    tasks: [
      'Use Copilot Chat to isolate approved claims and event details with references.',
      'Create a Word invitation and outline a three-slide PowerPoint launch update for the internal team.',
      'Check both formats against the brief and consent note, including slide notes and any reused images.',
    ],
    deliverable: 'One webinar invitation plus three internal slides on audience, approved message and launch readiness.',
    checks: [
      { id: 'evidence', label: 'Trace public copy', detail: 'Use M1 for timing and format and M2 for the product claim.' },
      { id: 'accuracy', label: 'Keep claims within evidence', detail: 'The invitation leaves out the unsupported 40% result.' },
      { id: 'permissions', label: 'Respect visual and quote rights', detail: 'Use approved screenshots and hold the customer quote pending consent.' },
      { id: 'review', label: 'State the final review', detail: 'Name the communications owner to check copy, imagery and links before publication.' },
    ],
    workedExample: 'Invitation: “Join us at 11:00 UK time on 18 September for a demonstration of how the workflow consolidates intake and status tracking, followed by Q&A.” Internal note: the 40% result requires evidence and the customer quote needs written approval.',
  },
  {
    roleId: 'finance',
    title: 'Explain a cost variance before close',
    minutes: 22,
    apps: ['Excel', 'Teams', 'Word'],
    moduleIds: ['finance-variance', 'finance-close-recap', 'finance-analyst'],
    scenario: 'The controller needs a month-end update that shows the largest cost variance while retaining the uncertainties discussed on the close call.',
    inputs: [
      { title: 'F1 · Cost register · GBP', excerpt: 'Facilities: budget £0, actual £500. IT: budget £5,000, actual £4,650. Fulfilment: budget £10,000, actual £12,600.' },
      { title: 'F2 · Close meeting excerpt', excerpt: 'Fulfilment manager said the additional courier invoice might explain part of the overspend. Warehouse evidence is due Tuesday. Controller has not signed off.' },
      { title: 'F3 · Sharing rules', excerpt: 'Send summary figures to budget owners. Vendor bank information is handled separately by Accounts Payable.' },
    ],
    tasks: [
      'In an Excel copy, calculate actual minus budget and percentage where a nonzero budget exists. Check the calculations independently.',
      'Use the fictional Teams excerpt to prepare an action table with confirmed statements and hypotheses.',
      'Draft a Word variance note combining checked numbers and open items. Label the proposed cause and pending sign-off.',
    ],
    deliverable: 'An auditable Excel comparison and a concise month-end Word note for controller review.',
    checks: [
      { id: 'evidence', label: 'Cite numbers and remarks', detail: 'Reference F1 for cost data and F2 for the owner’s hypothesis and timeline.' },
      { id: 'accuracy', label: 'Handle zero budget correctly', detail: 'Fulfilment is £2,600 over (26%). Facilities is £500 over, with percentage inapplicable.' },
      { id: 'permissions', label: 'Share only summary data', detail: 'The draft includes allowed figures and excludes vendor banking data.' },
      { id: 'review', label: 'Preserve open sign-off', detail: 'Treat the courier explanation as a hypothesis and retain the controller review.' },
    ],
    workedExample: 'Fulfilment is £2,600 (26%) over budget, the largest cost variance in F1. The additional courier invoice is one hypothesis from F2. Check the warehouse evidence on Tuesday. Facilities is £500 over a zero budget, so a percentage is inapplicable.',
  },
  {
    roleId: 'hr',
    title: 'Prepare an accurate new starter pack',
    minutes: 20,
    apps: ['Word', 'PowerPoint', 'Outlook'],
    moduleIds: ['hr-onboarding-mail', 'hr-policy-qa', 'hr-onboarding-deck'],
    scenario: 'New starters need a first-week orientation deck and welcome email. An older training checklist and a newer policy give conflicting due dates.',
    inputs: [
      { title: 'H1 · Confirmed schedule', excerpt: 'Monday 09:30 arrival at Harbour Office reception. IT setup at 10:30. People Operations owns first-day questions.' },
      { title: 'H2 · Published training policy v3', excerpt: 'Mandatory training is due within five working days. Effective 1 May. Replaces v2, which stated ten working days.' },
      { title: 'H3 · Distribution note', excerpt: 'Share onboarding timings and general responsibilities with the cohort. Contact details for individual adjustments stay with the designated HR contact.' },
    ],
    tasks: [
      'Update the Word guide from the approved schedule and latest policy. Cite the policy version and effective date.',
      'Create a short orientation deck from the verified guide. Check each slide and speaker note for an inherited old deadline.',
      'Draft the first-day Outlook message. Include the time, location and help contact without referencing other starters’ arrangements.',
    ],
    deliverable: 'A three-slide orientation deck and an Outlook welcome draft, both traceable to the approved guide and policy.',
    checks: [
      { id: 'evidence', label: 'Use the current policy', detail: 'Reference H2 v3 effective 1 May and H1 for arrival and setup.' },
      { id: 'accuracy', label: 'Use the same deadline throughout', detail: 'Five working days applies wherever the deadline is stated.' },
      { id: 'permissions', label: 'Protect private arrangements', detail: 'Share only cohort information and the approved help route.' },
      { id: 'review', label: 'Assign the policy check', detail: 'People Operations reviews any exception before the pack is sent.' },
    ],
    workedExample: 'Welcome draft: “Please arrive at Harbour Office reception at 09:30 on Monday for your 10:30 IT setup. Complete mandatory training within five working days. Contact People Operations with first-day questions.” The presentation notes cite policy v3 and omit individual arrangements.',
  },
  {
    roleId: 'it',
    title: 'Prepare a rollout readiness handoff',
    minutes: 20,
    apps: ['Teams', 'Copilot Chat', 'Copilot Pages'],
    moduleIds: ['it-project-recap', 'it-project-charter', 'it-risk-chain'],
    scenario: 'A laptop rollout is ready in one group and still depends on training in another. Prepare a handoff the release lead can use to make a decision.',
    inputs: [
      { title: 'I1 · Workstream plan', excerpt: 'Group A device checks complete, 24 of 24. Group B training confirmations are 12 of 18. Readiness target is 18 of 18.' },
      { title: 'I2 · Project meeting excerpt', excerpt: 'Release lead approved collecting Group B evidence. Jo owns evidence collection by Thursday. The proposed Friday rollout remains subject to the final readiness review.' },
      { title: 'I3 · Sharing and approvals', excerpt: 'Working group may see aggregate progress. The release lead approves rollout after training evidence is checked. No wider notices before approval.' },
    ],
    tasks: [
      'Extract confirmed actions and proposals from the practice Teams excerpt.',
      'Use Copilot Chat to compare the action list with the workstream plan. Attach or paste the excerpt and ask for source pointers.',
      'Create a handoff in Copilot Pages or Word with separate status, open risk and decision sections. Verify access before selecting a sharing audience.',
    ],
    deliverable: 'A one-page readiness handoff with status, owner, evidence deadline and approval gate.',
    checks: [
      { id: 'evidence', label: 'Reconcile plan and recap', detail: 'Use I1 for progress and I2 for the exact action and conditional date.' },
      { id: 'accuracy', label: 'Verify the remaining gap', detail: 'Six Group B confirmations are still needed, despite Group A being ready.' },
      { id: 'permissions', label: 'Use the working group audience', detail: 'The handoff uses aggregate status and gives no wider release notice.' },
      { id: 'review', label: 'Keep the release gate', detail: 'Jo collects evidence, and the release lead decides after reviewing it.' },
    ],
    workedExample: 'Group A checks are complete. Group B is six confirmations short of its readiness target (I1). Jo returns with evidence on Thursday (I2). Friday is a proposed window. The release lead must decide after reviewing confirmed evidence (I3).',
  },
  {
    roleId: 'support',
    title: 'Hand over a customer case cleanly',
    minutes: 18,
    apps: ['Copilot Chat', 'Teams', 'Outlook'],
    moduleIds: ['support-triage', 'support-teams-handoff', 'support-outlook-update'],
    scenario: 'An open case will move to the next support shift. The customer also needs a short update while the investigation continues.',
    inputs: [
      { title: 'C1 · Customer case notes', excerpt: 'Two users report that invoice CSV download fails. PDF export works. Support observed the issue in one region at 10:15.' },
      { title: 'C2 · Internal conversation excerpt', excerpt: 'Lina will verify impact by 14:00. The team is checking an export configuration change as a hypothesis. An internal debugging link and an account reference appear in the thread.' },
      { title: 'C3 · Customer communication rule', excerpt: 'Give confirmed impact, any approved workaround and next update time. Internal links and account references stay in the service team.' },
    ],
    tasks: [
      'Use Copilot Chat to turn the practice notes into verified impact, known workaround and open questions.',
      'Prepare a Teams shift handoff with names and checkpoint times as stated in the evidence.',
      'Draft a separate Outlook update for the customer with an agreed checkpoint, keeping it as a draft for the case owner.',
    ],
    deliverable: 'One internal handoff and one customer update with clear audience boundaries.',
    checks: [
      { id: 'evidence', label: 'Keep case statements traceable', detail: 'Use C1 for confirmed symptoms and C2 for the investigation checkpoint.' },
      { id: 'accuracy', label: 'Keep impact and causes bounded', detail: 'Two users are reported affected. The configuration change is under investigation.' },
      { id: 'permissions', label: 'Review the external draft', detail: 'Remove internal debugging links and account references.' },
      { id: 'review', label: 'Have the case owner check it', detail: 'The case owner validates the workaround and next customer update before sending.' },
    ],
    workedExample: 'Customer draft: “We’re investigating a CSV export issue reported by two users. PDF export is available as a workaround. We’ll update you after the 14:00 checkpoint.” Internal handoff: Lina validates scope at 14:00. Configuration change remains a hypothesis.',
  },
  {
    roleId: 'compliance',
    title: 'Prepare an evidence review pack',
    minutes: 22,
    apps: ['Excel', 'Copilot Chat', 'Word'],
    moduleIds: ['compliance-policy-summary', 'compliance-excel-controls', 'compliance-evidence-chain'],
    scenario: 'A reviewer needs to know which sample access reviews have a traceable approval under the current control wording.',
    inputs: [
      { title: 'R1 · Published control v4', excerpt: 'Each sampled review needs an approval artefact with a reviewer, date and scope. A draft v5 proposes allowing an approval email alone.' },
      { title: 'R2 · Fictional test records', excerpt: 'A101: dated and signed approval specifies access scope. A102: unsigned ticket with scope only. A103: approval email without access scope.' },
      { title: 'R3 · Reviewer instructions', excerpt: 'Share anonymised IDs and evidence gaps in the review pack. Keep the underlying artefacts in the designated library.' },
    ],
    tasks: [
      'Log each record in Excel and create columns for reviewer, date, scope and remaining evidence.',
      'Ask Copilot Chat to compare the Excel extract with the named published control. Check each result before drafting.',
      'Write a short Word review summary of gaps, responsible reviewer and next evidence request. Treat the conclusion as a review draft.',
    ],
    deliverable: 'A three-row evidence matrix and a concise draft review summary identifying evidence needed.',
    checks: [
      { id: 'evidence', label: 'Show the applicable control', detail: 'The matrix names published v4 and records why draft v5 cannot be applied.' },
      { id: 'accuracy', label: 'Classify the three samples', detail: 'A101 has the listed evidence. A102 and A103 have different stated gaps.' },
      { id: 'permissions', label: 'Limit the review copy', detail: 'Use only anonymised IDs and approved links to the source library.' },
      { id: 'review', label: 'Keep the determination with the reviewer', detail: 'A human reviewer verifies the artefacts and records any formal finding.' },
    ],
    workedExample: 'Under published v4 (R1), A101 has the stated components. A102 still requires a dated, attributable approval. A103 requires scope linked to the approval (R2). Refer those gaps to the review owner and retain artefacts in the designated library.',
  },
  {
    roleId: 'product',
    title: 'Turn feedback into a discovery test',
    minutes: 20,
    apps: ['Copilot Chat', 'Excel', 'Word'],
    moduleIds: ['product-feedback', 'product-backlog-analysis', 'product-discovery-brief'],
    scenario: 'The team is considering redesigning invoice export. It needs a discovery plan based on observed workflow friction and a realistic test.',
    inputs: [
      { title: 'P1 · Research notes', excerpt: 'N01 and N02 are from participant A, who requested CSV twice. N03 is from B, who could not find export. N04 is from C, who completed export after asking for help.' },
      { title: 'P2 · Planning constraints', excerpt: 'Four billing users are available for 15-minute sessions. The team can test findability in a prototype this week.' },
      { title: 'P3 · Research handling', excerpt: 'Use aggregate patterns and anonymous note IDs. Interview recordings remain with the research team.' },
    ],
    tasks: [
      'Use Copilot Chat to group observations by theme and note ID. Check whether repeated comments came from one participant or several.',
      'Use Excel to count distinct participants for each theme, retaining the difference between comments and unique people.',
      'In Word, draft a one-page discovery test that states a hypothesis, task and decision rule supported by the checked notes.',
    ],
    deliverable: 'An evidence table and one-page discovery brief with an observable success measure.',
    checks: [
      { id: 'evidence', label: 'Trace each finding', detail: 'Include anonymous note IDs and distinguish requested formats from navigation friction.' },
      { id: 'accuracy', label: 'Check independent observations', detail: 'One person requested CSV twice. B and C experienced difficulty or needed help.' },
      { id: 'permissions', label: 'Preserve research access', detail: 'The brief uses anonymous findings and leaves recordings in the research team.' },
      { id: 'review', label: 'Plan the review decision', detail: 'Agree the measure and threshold with the research owner before testing.' },
    ],
    workedExample: 'Hypothesis: more prominent export navigation helps billing users find it unaided. N03 and N04 suggest a findability issue. Ask four users to find export in the prototype within two minutes without hints. Use results to decide whether to run a larger validation study.',
  },
  {
    roleId: 'procurement',
    title: 'Prepare a sourcing review without ranking incomplete quotes',
    minutes: 22,
    apps: ['Excel', 'Word', 'PowerPoint'],
    moduleIds: ['procurement-quote-comparison', 'procurement-sourcing-brief', 'procurement-evaluation-chain'],
    scenario: 'A committee needs comparable costs and an explicit next decision. One supplier has yet to confirm delivery fees.',
    inputs: [
      { title: 'B1 · Fictional quotes', excerpt: '100 units. North: £36 each plus £120 delivery. West: £34 each plus £450 delivery. East: £32 each, delivery unspecified. All quotes before tax.' },
      { title: 'B2 · Evaluation stage', excerpt: 'The committee may ask for final clarifications. Contract award requires a later decision after both price and delivery evidence are complete.' },
      { title: 'B3 · Communication rule', excerpt: 'Quotes are available to the review committee. Supplier correspondence may mention only that supplier’s terms and the approved clarification questions.' },
    ],
    tasks: [
      'Use editable Excel formulas to compare delivered costs and flag missing quote data. Verify fully priced rows manually.',
      'Draft the sourcing decision in Word using the top verified values and the permitted decision at this stage.',
      'Turn the approved draft into a three-slide PowerPoint preview. Check speaker notes for prices, assumptions and the approval boundary.',
    ],
    deliverable: 'An Excel comparison and three PowerPoint slides focused on whether to request clarification.',
    checks: [
      { id: 'evidence', label: 'Cite quote and approval basis', detail: 'Link the figures to B1 and the current decision to B2.' },
      { id: 'accuracy', label: 'Compare complete costs only', detail: 'North is £3,720 and West £3,850. East remains unranked pending delivery cost.' },
      { id: 'permissions', label: 'Check the audience', detail: 'Keep supplier comparisons in the committee materials.' },
      { id: 'review', label: 'Keep the award gate', detail: 'Ask only for clearance to clarify East’s delivery charge at this stage.' },
    ],
    workedExample: 'North (£3,720) is lower than West (£3,850) on known delivered cost. East has an unpriced delivery term (B1). Ask the committee to clear a clarification, with award deferred until evidence is complete (B2).',
  },
  {
    roleId: 'learning',
    title: 'Design a workshop improvement',
    minutes: 20,
    apps: ['Teams', 'Word', 'PowerPoint'],
    moduleIds: ['learning-needs-brief', 'learning-teams-feedback', 'learning-powerpoint-workshop'],
    scenario: 'A workshop feedback review points to a skills gap in recognising unsupported claims. Build a short activity addressing the problem.',
    inputs: [
      { title: 'T1 · Workshop results', excerpt: '18 of 24 attendees completed the practice. Of 12 optional feedback responses, seven asked for clearer examples of checking claims against source notes.' },
      { title: 'T2 · Facilitator recap excerpt', excerpt: 'Next session has ten minutes available for practice. Use a realistic example and ask learners to identify one missing source and one exaggerated claim.' },
      { title: 'T3 · Distribution note', excerpt: 'Share the aggregate practice results. Keep individual feedback and scores within the training team.' },
    ],
    tasks: [
      'Use the fictional Teams recap to identify confirmed needs and timing limits.',
      'Write a Word activity guide with an observable learning outcome, two learner actions and a marking key.',
      'Draft three PowerPoint workshop slides from the guide. Check instructions against the timing and the privacy constraints.',
    ],
    deliverable: 'A ten-minute activity with facilitator guide, three slides and a marking key for both checks.',
    checks: [
      { id: 'evidence', label: 'Document the need', detail: 'Trace activity design to workshop evidence and the facilitator recap.' },
      { id: 'accuracy', label: 'Use the correct denominators', detail: 'Practice completion is 18 of 24, and example requests are seven of 12 responses.' },
      { id: 'permissions', label: 'Keep feedback anonymous', detail: 'Slides use aggregate proportions and no individual participant scores.' },
      { id: 'review', label: 'Rehearse and validate', detail: 'The facilitator rehearses the timing and checks the marking key before delivery.' },
    ],
    workedExample: 'Learning outcome: given a fictional output and two short source snippets, learners correctly flag the unsupported claim and identify the absent source in ten minutes. Seven of 12 feedback responses asked for examples (T1). Record class-level outcomes after the exercise.',
  },
  {
    roleId: 'data-intelligence',
    title: 'Investigate a reported KPI jump',
    minutes: 23,
    apps: ['Excel', 'Copilot Chat', 'Teams'],
    moduleIds: ['data-intelligence-glossary', 'data-intelligence-excel-audit', 'data-intelligence-teams-readout'],
    scenario: 'Leadership sees an increase in the activation KPI after an extraction update. The report owner needs to know whether the metric definition changed.',
    inputs: [
      { title: 'D1 · Metric glossary', excerpt: 'Activation rate is activated eligible accounts divided by all eligible accounts for the same reporting window. Exclude test accounts.' },
      { title: 'D2 · Source checks', excerpt: 'Week 1: 36 activated eligible accounts out of 60. Week 2: 42 out of 70. Draft dashboard denominator for Week 2 was 60, from the previous week’s export.' },
      { title: 'D3 · Review route', excerpt: 'Analytics uses aggregate weekly counts for readouts. The metric owner must approve any dashboard update.' },
    ],
    tasks: [
      'Recalculate both weeks in Excel and inspect the extract date used for each denominator.',
      'Ask Copilot Chat to draft an explanation from the approved glossary and checked values. Check the arithmetic and any claim about cause.',
      'Use a Teams readout outline to brief the metric owner on the discrepancy and request approval for a dashboard correction.',
    ],
    deliverable: 'A checked two-week Excel calculation and a brief Teams readout with corrective action.',
    checks: [
      { id: 'evidence', label: 'Cite the definition and extracts', detail: 'Reference D1 for the denominator rule and D2 for both reporting windows.' },
      { id: 'accuracy', label: 'Verify rate and change', detail: 'Activation is 60% in both weeks. The 70% draft used the earlier denominator.' },
      { id: 'permissions', label: 'Share aggregate results', detail: 'Keep individual accounts out of the briefing.' },
      { id: 'review', label: 'Use the metric owner approval', detail: 'Log the correction and get approval before publishing the dashboard update.' },
    ],
    workedExample: 'Activation was 60% in both weeks: 36/60 and 42/70 (D2). The apparent rise to 70% came from pairing 42 with the prior-week denominator. Request metric-owner approval to correct the denominator and check the reporting window on refresh.',
  },
]

export const capstonesByRole = new Map(capstones.map(capstone => [capstone.roleId, capstone]))
