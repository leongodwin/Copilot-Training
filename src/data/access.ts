import type { App, Module } from './types'

export const accessTools = [
  { id: 'chat', name: 'Copilot Chat', description: 'Open a new work chat and attach a practice file when needed.', group: 'apps' },
  { id: 'word', name: 'Copilot in Word', description: 'Draft or revise content from the Copilot control in Word.', group: 'apps' },
  { id: 'excel', name: 'Copilot in Excel', description: 'Ask about a workbook or generate a formula from the Copilot control in Excel.', group: 'apps' },
  { id: 'powerpoint', name: 'Copilot in PowerPoint', description: 'Generate slides from an approved file in PowerPoint.', group: 'apps' },
  { id: 'teams', name: 'Copilot in Teams', description: 'Use Copilot in meeting chat or Recap when the meeting and policy allow it.', group: 'apps' },
  { id: 'outlook', name: 'Copilot in Outlook', description: 'Summarise an email thread or draft a reply in Outlook.', group: 'apps' },
  { id: 'pages', name: 'Copilot Pages', description: 'Create and edit a Page from an available Copilot response.', group: 'apps' },
  { id: 'onenote', name: 'Copilot in OneNote', description: 'Use the Copilot pane to work with approved notes.', group: 'apps' },
  { id: 'cowork', name: 'Copilot Cowork', description: 'Open Cowork with your work account and use it under your organisation’s approved Copilot Credit spending policy.', group: 'advanced' },
  { id: 'researcher', name: 'Researcher', description: 'Open the Researcher agent and run an approved research task.', group: 'advanced' },
  { id: 'analyst', name: 'Analyst', description: 'Open the Analyst agent and attach a practice workbook.', group: 'advanced' },
  { id: 'agent-builder', name: 'Agent Builder', description: 'Create and preview an agent from the Copilot app.', group: 'advanced' },
  { id: 'studio', name: 'Copilot Studio', description: 'Create and test an agent in an authorised practice environment.', group: 'advanced' },
  { id: 'instructions', name: 'Custom instructions', description: 'Open the custom instructions control in Copilot settings.', group: 'advanced' },
] as const

export type AccessToolId = typeof accessTools[number]['id']

const mainTools: Partial<Record<App, AccessToolId>> = {
  'Copilot Chat': 'chat', Teams: 'teams', Outlook: 'outlook', Word: 'word', Excel: 'excel', PowerPoint: 'powerpoint',
  'Copilot Pages': 'pages', OneNote: 'onenote', 'Microsoft 365 Copilot': 'chat', 'Copilot Studio': 'studio', Cowork: 'cowork',
}

const additionalTools: Partial<Record<string, AccessToolId[]>> = {
  'compliance-teams-actions': ['word'],
  'compliance-policy-agent': ['agent-builder'],
  'data-intelligence-analyst': ['analyst'],
  'data-intelligence-lineage-agent': ['agent-builder'],
  'finance-analyst': ['analyst'],
  'finance-instructions': ['instructions'],
  'hr-researcher': ['researcher'],
  'hr-policy-agent': ['agent-builder'],
  'it-project-charter': ['chat'],
  'leadership-teams-deck': ['powerpoint'],
  'leadership-researcher': ['researcher', 'analyst'],
  'leadership-agent': ['agent-builder'],
  'learning-teams-feedback': ['chat'],
  'learning-researcher': ['researcher'],
  'learning-agent': ['agent-builder'],
  'marketing-teams-deck': ['powerpoint'],
  'marketing-researcher': ['researcher', 'analyst'],
  'marketing-agent': ['agent-builder'],
  'product-researcher': ['researcher'],
  'product-insights-agent': ['agent-builder'],
  'sales-teams-proposal': ['word'],
  'sales-researcher': ['researcher', 'analyst', 'chat'],
  'sales-agent': ['agent-builder'],
  'support-teams-handoff': ['word'],
  'support-analyst': ['analyst'],
  'support-playbook-agent': ['agent-builder'],
}

export function toolsForLesson(lesson: Module) {
  const mainTool = lesson.id === 'data-intelligence-teams-readout' ? 'chat' : mainTools[lesson.app]
  const appIds = [mainTool, ...lesson.prompts.map(prompt => prompt.app && mainTools[prompt.app])]
  return accessTools.filter(tool => appIds.includes(tool.id) || additionalTools[lesson.id]?.includes(tool.id))
}

export function missingTools(lesson: Module, available: AccessToolId[]) {
  return toolsForLesson(lesson).filter(tool => !available.includes(tool.id))
}
