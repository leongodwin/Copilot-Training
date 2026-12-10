export const levels = ['Beginner', 'Intermediate', 'Advanced'] as const
export type Level = typeof levels[number]

export const roleIds = [
  'leadership', 'sales', 'marketing', 'finance', 'hr', 'it',
  'support', 'compliance', 'product', 'procurement', 'learning', 'data-intelligence',
] as const
export type RoleId = typeof roleIds[number]

export const apps = ['Copilot Chat', 'Teams', 'Outlook', 'Word', 'Excel', 'PowerPoint', 'Copilot Pages', 'Copilot Agents', 'OneNote', 'Microsoft 365 Copilot', 'Copilot Studio', 'Cowork'] as const
export type App = typeof apps[number]

export const useCases = ['Summarise', 'Create', 'Analyse', 'Automate', 'Find', 'Collaborate'] as const

export interface Source {
  label: string
  url: string
}

export interface PromptTemplate {
  title: string
  goal: string
  context: string
  source: string
  expectations: string
  app?: App
}

export interface QuizQuestion {
  question: string
  choices: string[]
  answer: number
  explanation: string
}

export interface Module {
  id: string
  roleId: RoleId
  level: Level
  app: App
  title: string
  objective: string
  minutes: number
  before: string
  after: string
  steps: string[]
  tips: string[]
  pitfalls: string[]
  prompts: PromptTemplate[]
  quiz: QuizQuestion[]
  sources?: Source[]
}

export interface Feature {
  id: string
  app: App
  title: string
  level: Level
  useCase: typeof useCases[number]
  description: string
  workflow: string[]
  prerequisites: string
  moduleIds: string[]
  sources: Source[]
}
