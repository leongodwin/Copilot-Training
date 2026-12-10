import type { RoleId } from './types'

export const businessFunctions = [
  { id: 'strategy', name: 'Leadership & Product', alias: 'strategy' },
  { id: 'commercial', name: 'Sales, Marketing & Customer Service', alias: 'commercial' },
  { id: 'governance', name: 'Finance, Procurement & Compliance', alias: 'governance' },
  { id: 'people', name: 'People & Learning', alias: 'people development' },
  { id: 'technology', name: 'Technology & Data', alias: 'technology' },
] as const

type BusinessFunction = typeof businessFunctions[number]['id']
export type BusinessFunctionFilter = BusinessFunction | 'all'

export interface Role {
  id: RoleId
  name: string
  description: string
  businessFunction: BusinessFunction
  keywords: string
}

export const roles: Role[] = [
  { id: 'leadership', name: 'Executive & Leadership', description: 'Prepare board briefings, synthesise updates and make better-informed decisions.', businessFunction: 'strategy', keywords: 'executives C-suite CEO strategy management board pack decision brief' },
  { id: 'sales', name: 'Sales & Business Development', description: 'Research accounts, write sharper proposals and follow up with confidence.', businessFunction: 'commercial', keywords: 'account manager business development BD sales pipeline CRM prospecting sales-led follow-up' },
  { id: 'marketing', name: 'Marketing & Communications', description: 'Plan campaigns, repurpose content and write in your brand voice.', businessFunction: 'commercial', keywords: 'comms PR copywriting newsletters social media content launch' },
  { id: 'finance', name: 'Finance & Operations', description: 'Analyse variances, document processes and make sense of operational data.', businessFunction: 'governance', keywords: 'accounting FP&A budgeting Excel month-end close invoice exception workflow SOP' },
  { id: 'hr', name: 'HR & People Operations', description: 'Draft role profiles, explain policies and create better onboarding materials.', businessFunction: 'people', keywords: 'human resources people ops recruitment interviews policy questions' },
  { id: 'it', name: 'IT & Project Management', description: 'Triage tickets, capture meeting actions and turn project notes into plans.', businessFunction: 'technology', keywords: 'information technology technical support IT service desk project manager PMO project charter runbook migration' },
  { id: 'support', name: 'Customer Service & Support', description: 'Prioritise customer cases, draft clear updates and improve service handovers.', businessFunction: 'commercial', keywords: 'customer support CX call centre contact center escalations backlog reopen customer success' },
  { id: 'compliance', name: 'Legal, Risk & Compliance', description: 'Summarise approved policies, trace controls to evidence and prepare issues for review.', businessFunction: 'governance', keywords: 'audit internal controls GRC regulatory policy remediation legal operations' },
  { id: 'product', name: 'Product & Innovation', description: 'Turn customer feedback into discovery plans, roadmap decisions and testable hypotheses.', businessFunction: 'strategy', keywords: 'product manager product management R&D UX research experimentation backlog prioritisation' },
  { id: 'procurement', name: 'Procurement & Supplier Management', description: 'Clarify purchasing requests, compare supplier quotes and document sourcing decisions.', businessFunction: 'governance', keywords: 'buyer vendor management purchasing tender RFQ RFP bid spreadsheet quote comparison' },
  { id: 'learning', name: 'Learning & Development', description: 'Identify learning needs, create training materials and act on workshop feedback.', businessFunction: 'people', keywords: 'L&D training enablement instructional design facilitator job aid course' },
  { id: 'data-intelligence', name: 'Data & Business Intelligence', description: 'Document metrics, check data quality and explain what changed in a report.', businessFunction: 'technology', keywords: 'BI analytics data analyst KPI dashboard reporting dataset lineage Excel' },
]

export const rolesById = new Map(roles.map(role => [role.id, role]))

const shortAcronyms = new Set(['bd', 'bi', 'cx', 'hr', 'it', 'ld', 'pr', 'rd'])

function normaliseSearch(text: string) {
  return text.toLowerCase().normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/\b([a-z])\s*&\s*([a-z])\b/g, '$1$2')
    .replace(/\band\b/g, ' ')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
}

function matchesPathTerms(terms: string[], text: string) {
  const words = normaliseSearch(text).split(' ')
  return terms.every(term => words.some(word => shortAcronyms.has(term) ? word === term : word.startsWith(term)))
}

export function matchesCoworkPath(search: string) {
  const terms = normaliseSearch(search).split(' ').filter(Boolean)
  return terms.length > 0 && matchesPathTerms(terms, 'Copilot Cowork training agents delegation delegate delegating tasks plans projects skills approvals permissions usage costs credits billing plugins connectors events triggers automation practice lab verification')
}

export function findRoleGroups(search: string, businessFunction: BusinessFunctionFilter) {
  const query = normaliseSearch(search)
  const terms = query.split(' ').filter(Boolean)

  return businessFunctions.filter(group => businessFunction === 'all' || group.id === businessFunction).map(group => {
    const wholeGroup = query === normaliseSearch(group.name) || query === group.alias
    const matches = roles.filter(role => {
      if (role.businessFunction !== group.id) return false
      if (wholeGroup || terms.length === 0) return true
      return matchesPathTerms(terms, `${role.name} ${role.description} ${role.keywords}`)
    })
    return { id: group.id, name: group.name, roles: matches }
  }).filter(group => group.roles.length > 0)
}
