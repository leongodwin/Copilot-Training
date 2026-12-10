import type { App, Source } from './types'

type Area = 'toolbar' | 'workspace' | 'side' | 'footer'

interface WalkthroughStep {
  area: Area
  label: string
  instruction: string
}

interface Walkthrough {
  surface: string
  steps: readonly WalkthroughStep[]
  keyboard: string
  source: Source
}

export const walkthroughs: Record<App, Walkthrough> = {
  'Copilot Chat': {
    surface: 'Microsoft 365 Copilot Chat',
    steps: [
      { area: 'toolbar', label: 'Chat or Home', instruction: 'Open the Copilot web app with your work account. Choose Chat or start a conversation from Home where that layout is available.' },
      { area: 'footer', label: 'Prompt and sources', instruction: 'Enter your task in the message box. Use Add content or type / if offered to select the specific source you want Copilot to use.' },
      { area: 'workspace', label: 'Response and citations', instruction: 'Read the answer and open cited sources for the claims that matter before copying any result.' },
    ],
    keyboard: 'Use Tab and Shift+Tab to move between the message box, source picker and Send. After the answer appears, tab to its source links.',
    source: { label: 'Microsoft guide to Copilot Chat', url: 'https://support.microsoft.com/en-gb/microsoft-365-copilot/get-started-with-microsoft-365-copilot-chat' },
  },
  Cowork: {
    surface: 'Cowork task, progress and outputs',
    steps: [
      { area: 'toolbar', label: 'Cowork entry point', instruction: 'Sign in to the Microsoft Copilot app with your approved work account. Look for Cowork, or choose Cowork in Home where that layout is available.' },
      { area: 'footer', label: 'Task and source picker', instruction: 'Describe the deliverable, approved sources and what actions must stay in draft. Use Add attachments when available. Ask for proposed steps first if you need to agree the plan.' },
      { area: 'workspace', label: 'Progress and action requests', instruction: 'Follow the task conversation. Review the plan when shown, and read the recipient, content and destination of an action request. Cancel an unapproved action or revise your request. Pause or cancel the task if scope changes.' },
      { area: 'side', label: 'Outputs and permissions', instruction: 'Open the available output or preview, compare it with the approved sources and check for missing work. Review any session permissions shown and open the file from its approved location before using it.' },
    ],
    keyboard: 'Use Tab and Shift+Tab to reach the Cowork choice, the task field, attach and send controls by their names. In the task, tab through the available action, pause and output controls. When you reach an approval prompt, read all the details before pressing Enter on the specific action or Cancel.',
    source: { label: 'Microsoft guide to using Cowork', url: 'https://learn.microsoft.com/en-us/copilot/cowork/use-cowork' },
  },
  Word: {
    surface: 'Document and Copilot tools',
    steps: [
      { area: 'workspace', label: 'Document or selected text', instruction: 'Open a practice document and place the cursor where the new draft belongs, or select the passage you want to revise.' },
      { area: 'toolbar', label: 'Copilot control', instruction: 'Look for Copilot in the ribbon, near the document or at the bottom right, depending on your client. Open its drafting tools.' },
      { area: 'side', label: 'Draft and review', instruction: 'Describe the change and select an approved file if available. Review the generated text before keeping, editing or discarding it.' },
    ],
    keyboard: 'In desktop Word, use F6 to move between the document, ribbon and an open task pane. Within the pane, use Tab to find the prompt and review controls.',
    source: { label: 'Microsoft guide to drafting in Word', url: 'https://support.microsoft.com/en-us/word/copilot/draft-and-add-content-with-copilot-in-word' },
  },
  Excel: {
    surface: 'Workbook and Copilot tools',
    steps: [
      { area: 'workspace', label: 'Worksheet data', instruction: 'Open a copy of your workbook and locate the table and column headings you want to analyse.' },
      { area: 'toolbar', label: 'Copilot control', instruction: 'Open Copilot from the ribbon or the visible Copilot button. Choose chat or plan mode when available if you want to review the approach before edits.' },
      { area: 'side', label: 'Result and verification', instruction: 'Ask about the named table and inspect the ranges, formulas and totals. Recalculate a small example manually.' },
    ],
    keyboard: 'Use the arrow keys to inspect the worksheet values. In desktop Excel, use F6 to reach an open task pane, then Tab to move among its controls.',
    source: { label: 'Microsoft screen reader guide to Copilot in Excel', url: 'https://support.microsoft.com/en-us/accessibility/copilot/use-microsoft-copilot-with-excel-with-screen-reader' },
  },
  Teams: {
    surface: 'Meeting chat and recap',
    steps: [
      { area: 'workspace', label: 'Meeting event or chat', instruction: 'Open the original Teams meeting from the calendar or its associated chat.' },
      { area: 'toolbar', label: 'Recap', instruction: 'Open Recap when the meeting has one. Select Copilot when the meeting has a saved transcript and post-meeting access is available under your licence and policy.' },
      { area: 'side', label: 'Answer and meeting evidence', instruction: 'Ask for decisions, owners and dates. Check the transcript, notes or approvals for the relevant lines before using the answer.' },
    ],
    keyboard: 'Use Tab to move toward the meeting’s tabs. Use the arrow keys within a tab strip when it supports them, then Enter to open Recap.',
    source: { label: 'Microsoft guide to Copilot meeting recap', url: 'https://support.microsoft.com/en-gb/teams/copilot/catch-up-on-meetings-with-microsoft-365-copilot-in-teams' },
  },
  PowerPoint: {
    surface: 'Presentation and Copilot tools',
    steps: [
      { area: 'workspace', label: 'Presentation or template', instruction: 'Open a new presentation or an approved template in PowerPoint.' },
      { area: 'toolbar', label: 'Create with Copilot', instruction: 'Open Copilot. Describe the audience and presentation and select the approved source file where the file picker is offered.' },
      { area: 'side', label: 'Outline, slides and notes', instruction: 'Review the proposed content or generated slides. Check numbers, speaker notes, image rights and slide reading order.' },
    ],
    keyboard: 'In desktop PowerPoint, use F6 to move between thumbnails, the slide and task panes. Tab through the Copilot pane, and use Enter on the applicable command.',
    source: { label: 'Microsoft screen reader guide to Copilot in PowerPoint', url: 'https://support.microsoft.com/en-us/accessibility/copilot/basic-tasks-using-a-screen-reader-with-copilot-in-powerpoint' },
  },
  Outlook: {
    surface: 'Email reading and composing',
    steps: [
      { area: 'workspace', label: 'Conversation', instruction: 'Open the email conversation you want to summarise so the thread is within the current context.' },
      { area: 'toolbar', label: 'Summarize', instruction: 'Look above the conversation for Summarize or Summary by Copilot where available. Check the current message and cited earlier replies.' },
      { area: 'footer', label: 'Draft or reply', instruction: 'Start a reply and use Draft with Copilot, Help me reply or the Copilot menu offered by your client. Verify the recipients and draft before sending yourself.' },
    ],
    keyboard: 'Use Tab to move to the available summary or composing controls and Enter to open one. Use the screen reader’s navigation for messages, controls and draft text.',
    source: { label: 'Microsoft screen reader guide to Copilot in Outlook', url: 'https://support.microsoft.com/en-us/accessibility/copilot/use-copilot-in-outlook-with-a-screen-reader' },
  },
  'Copilot Agents': {
    surface: 'Microsoft 365 Copilot agents',
    steps: [
      { area: 'toolbar', label: 'Agents or New agent', instruction: 'Choose an available agent such as Researcher or Analyst. For an authorised declarative agent exercise, look for New agent instead.' },
      { area: 'workspace', label: 'Task or configuration', instruction: 'Give the approved task and sources. If you are building, review the proposed instructions and select only intended knowledge sources in Configure.' },
      { area: 'side', label: 'Results or Try it', instruction: 'Verify sources and calculations from a run. For an agent you are building, test a normal request, an ambiguous request and one outside its scope.' },
    ],
    keyboard: 'Use Tab to reach agent navigation and Enter to open an item. In Agent Builder, move between the available Configure or Try it controls by their names.',
    source: { label: 'Microsoft guide to building and testing agents', url: 'https://learn.microsoft.com/en-us/plugins/agent-builder-build-agents' },
  },
  'Copilot Pages': {
    surface: 'Copilot response and editable Page',
    steps: [
      { area: 'workspace', label: 'Copilot response', instruction: 'Start with a response whose evidence and permissions you have checked.' },
      { area: 'toolbar', label: 'Edit in Pages', instruction: 'In the available response controls, choose Edit in Pages to turn your checked response into an editable Page.' },
      { area: 'side', label: 'Page editor and sharing', instruction: 'Review the draft and source references in the Page. Confirm permissions before using its sharing controls.' },
    ],
    keyboard: 'Tab through the response controls and press Enter on Edit in Pages. In the Page, use Tab to reach editor and sharing controls by their accessible names.',
    source: { label: 'Microsoft guide to Copilot Pages', url: 'https://support.microsoft.com/en-us/microsoft-365-copilot/get-started-with-microsoft-365-copilot-pages' },
  },
  OneNote: {
    surface: 'Notebook and Copilot pane',
    steps: [
      { area: 'workspace', label: 'Notebook page', instruction: 'Open the section and page containing the notes you want to work with.' },
      { area: 'toolbar', label: 'Copilot', instruction: 'Open Copilot where shown. Specify the notes and the intended output, for example decisions or a task list.' },
      { area: 'side', label: 'Result and source notes', instruction: 'Compare the draft with the original notes. Check dates and owners before keeping a separate working entry.' },
    ],
    keyboard: 'Move to the active page and switch to the Copilot pane with the client’s pane navigation. Use Tab to locate the prompt and action controls.',
    source: { label: 'Microsoft guide to Copilot in OneNote', url: 'https://support.microsoft.com/en-us/onenote/welcome-to-copilot-in-onenote' },
  },
  'Microsoft 365 Copilot': {
    surface: 'Microsoft 365 Copilot app',
    steps: [
      { area: 'toolbar', label: 'Copilot navigation', instruction: 'Open the app with your work account. Look for the feature used in this lesson, such as Chat, Search or Agents.' },
      { area: 'workspace', label: 'Feature workspace', instruction: 'Open the relevant item and confirm your access. Supply only the sources needed for the current task.' },
      { area: 'side', label: 'Sources and review', instruction: 'Read the response or resulting file and confirm any facts, permissions and intended next actions.' },
    ],
    keyboard: 'Use Tab to reach the navigation, Enter to open a destination, and Tab or Shift+Tab to move through the controls on that screen.',
    source: { label: 'Microsoft accessibility guide for Copilot', url: 'https://support.microsoft.com/en-us/accessibility/copilot/accessibility-tools-for-microsoft-copilot' },
  },
  'Copilot Studio': {
    surface: 'Agent workspace and test pane',
    steps: [
      { area: 'toolbar', label: 'Agent and environment', instruction: 'Open the approved environment and select the practice agent or create one only when authorised.' },
      { area: 'workspace', label: 'Instructions and knowledge', instruction: 'Review the configured instructions and approved knowledge. Leave publishing and system actions outside a private practice exercise.' },
      { area: 'side', label: 'Test your agent', instruction: 'Open the available test pane. Run a normal request, a missing-source case and a request for an unauthorised action. Check what the agent cites and what it does.' },
    ],
    keyboard: 'Use Tab to reach the test control and Enter to open the pane. Tab to the message field and Send, then navigate the response and any activity details.',
    source: { label: 'Microsoft guide to testing a Copilot Studio agent', url: 'https://learn.microsoft.com/en-us/microsoft-copilot-studio/authoring-test-bot' },
  },
}
