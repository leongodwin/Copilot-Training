import { leadershipModules } from './leadership'
import { salesModules } from './sales'
import { marketingModules } from './marketing'
import { financeModules } from './finance'
import { hrModules } from './hr'
import { itModules } from './it'
import { supportModules } from './support'
import { complianceModules } from './compliance'
import { productModules } from './product'
import { procurementModules } from './procurement'
import { learningModules } from './learning'
import { dataIntelligenceModules } from './data-intelligence'
import { coworkModules } from './cowork'
import type { Level, Module, RoleId } from './types'

export const modules: Module[] = [
  ...leadershipModules, ...salesModules, ...marketingModules,
  ...financeModules, ...hrModules, ...itModules,
  ...supportModules, ...complianceModules, ...productModules,
  ...procurementModules, ...learningModules, ...dataIntelligenceModules,
]

export const allModules = [...modules, ...coworkModules]
export const modulesById = new Map(allModules.map(lesson => [lesson.id, lesson]))

export const levelDetails: Record<Level, { title: string; description: string }> = {
  Beginner: { title: 'Foundations & quick wins', description: 'Build better prompts and save time on everyday work.' },
  Intermediate: { title: 'Connected workflows', description: 'Bring the right sources together and move between Microsoft 365 apps.' },
  Advanced: { title: 'Reasoning & agents', description: 'Chain tasks, investigate complex questions and design focused assistants.' },
}

export function roleModules(roleId: RoleId) {
  return modules.filter(lesson => lesson.roleId === roleId)
}
