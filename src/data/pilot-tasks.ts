import type { RoleId, Source } from './types'

export const pilotModes = [
  { id: 'practice', label: 'Practise in the academy', description: 'Use fictional examples and check your result here. No Microsoft account needed.' },
  { id: 'chat', label: 'Copilot Chat at work', description: 'Paste the fictional example into Copilot Chat with your authorised work account.' },
  { id: 'office', label: 'Copilot in Microsoft 365 apps', description: 'Try the workflow in Outlook, Teams or Excel if your work account can use its Copilot controls.' },
] as const

export type PilotMode = typeof pilotModes[number]['id']

export interface PilotTask {
  id: string
  title: string
  outcome: string
  roleId: RoleId
  lessonId: string
  app: 'Outlook' | 'Teams' | 'Excel'
  file: 'meeting-transcript.txt' | 'practice-data.xlsx'
  fileLabel: string
  prompt: string
  officePrompt?: string
  office: readonly string[]
  checks: readonly string[]
  example: string
  source: Source
}

export const pilotTasks: PilotTask[] = [
  {
    id: 'customer-follow-up', title: 'Draft a customer follow-up', outcome: 'Write a short reply that turns a discovery call into a clear next step.',
    roleId: 'sales', lessonId: 'sales-outlook', app: 'Outlook', file: 'meeting-transcript.txt', fileLabel: 'Download the discovery transcript',
    prompt: 'Draft a short follow-up to Drew at fictional prospect Willow Arc after our discovery call. Use only the transcript below. Include their goal, the short workshop agenda we owe them and a request to confirm timing. Keep Tuesday tentative. Avoid pricing or approval claims. Return a subject and a draft under 100 words.',
    office: ['Open a new Outlook draft. Leave the To field empty and keep the message in your drafts.', 'Open the available Help me write or Draft with Copilot control. Paste the starter prompt and its fictional source.', 'Review the recipient, promises and timing against the transcript before saving the draft.'],
    checks: ['The reply says Willow Arc wants new staff to reach their first successful workflow sooner.', 'It offers a short agenda and asks Drew to confirm timing. Tuesday remains tentative.', 'It leaves pricing and proposal approval out of the draft.'],
    example: 'Subject: Willow Arc discovery workshop\n\nHi Drew, thanks for explaining that you want new starters to reach their first successful workflow sooner. I can send a short agenda covering the current onboarding steps, where staff get stuck and what a successful first workflow looks like. Would Tuesday suit your team, or is another date easier?\n\nThanks,\nAsha',
    source: { label: 'Draft an email with Copilot in Outlook', url: 'https://support.microsoft.com/en-us/outlook/copilot-pages/draft-an-email-message-with-copilot-in-outlook' },
  },
  {
    id: 'meeting-actions', title: 'Extract meeting actions', outcome: 'Record what was decided, who owns the action and what is still open.',
    roleId: 'it', lessonId: 'it-project-recap', app: 'Teams', file: 'meeting-transcript.txt', fileLabel: 'Download the Harbour Finch transcript',
    prompt: 'Create an action log for fictional project Harbour Finch. Use only the transcript below. Separate confirmed decisions from actions and pending approvals. Include owner, due date and timestamp for each action when stated. Mark unknown fields clearly and flag the difference between the sandbox pilot and a wider rollout.',
    officePrompt: 'Use the authorised transcript for the rehearsal you are reviewing. Create sections for confirmed decisions, actions and pending approvals. For each action show the stated owner, stated due date and timestamp. Keep a proposal separate from a decision and mark unspecified details clearly.',
    office: ['Open an authorised practice meeting in Teams and select Recap. Use a rehearsal based on the sample script if your organisation has arranged one.', 'If a saved transcript and the meeting’s Copilot control are available, ask for the decision and action log. Use the Chat or academy route to work with the downloadable transcript file instead.', 'Open the relevant transcript lines. Check that the sandbox pilot can proceed and the wider rollout still needs its own approval.'],
    checks: ['The decision approves the sandbox pilot. Wider rollout still needs a separate decision.', 'Taylor owns the identity-test evidence and it is due Wednesday.', 'The runbook is awaiting support review, with no acceptance claimed.'],
    example: 'Decision, 00:08. The Harbour Finch sandbox pilot can proceed. A wider rollout still needs a separate approval.\n\nAction, 00:28. Taylor to capture identity-test acceptance evidence by Wednesday.\n\nPending, 00:57. The runbook is ready for support review. Acceptance is still open.',
    source: { label: 'Catch up on meetings with Copilot in Teams', url: 'https://support.microsoft.com/en-us/teams/copilot/catch-up-on-meetings-with-microsoft-365-copilot-in-teams' },
  },
  {
    id: 'excel-variance', title: 'Explain an Excel variance', outcome: 'Calculate the difference and write a short note that distinguishes missing data from zero.',
    roleId: 'finance', lessonId: 'finance-variance', app: 'Excel', file: 'practice-data.xlsx', fileLabel: 'Download the June budget workbook',
    prompt: 'Prepare a short June cost note for the fictional Juniper Basin team. From the sample rows below, calculate Actual GBP minus Budget GBP where the actual exists. Mark missing actuals separately and treat an explicitly recorded zero as valid. Report the Support variance in pounds and as a percentage, and flag the Operations gap. Keep causes separate from calculations. Show the workings.',
    officePrompt: 'In the PracticeRecords table on the Practice Data sheet, use Cost line, Budget GBP and Actual GBP. Calculate Actual GBP minus Budget GBP only where Actual GBP is present. Treat recorded zero as a real value. Show the Support variance in pounds and as a percentage, and identify the Operations gap. Keep observations separate from unverified causes. Explain the calculation before editing cells.',
    office: ['Download the fictional workbook and save a working copy to a location your organisation approves in work OneDrive or SharePoint. Open the Practice Data sheet and locate PracticeRecords.', 'Open eligible Copilot in Excel and use the workbook prompt. Review the proposed formula before making changes. Check that calculation mode is Automatic if edits are unavailable.', 'Recalculate Support by hand and check the blank Operations amount. Leave the original table intact when you record the results.'],
    checks: ['Support is £1,200 over budget on £9,200 actual versus £8,000 budget, or 15%.', 'Operations is missing an actual. Office supplies has a recorded actual of £0 and is £300 under budget.', 'The note describes the variance and leaves its cause open for the cost owner to verify.'],
    example: 'June Support spend was £9,200 against an £8,000 budget. Actual minus budget is £1,200 adverse, or 15%. Operations is awaiting the source export. Office supplies had a recorded £0 actual and is £300 under budget. Confirm the reason for Support’s overspend with the cost owner.',
    source: { label: 'Set up and use Copilot in Excel', url: 'https://support.microsoft.com/en-us/accessibility/copilot/copilot-with-excel-tutorial-for-screen-reader-users' },
  },
]
