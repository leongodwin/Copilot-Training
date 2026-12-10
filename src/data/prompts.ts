import { allModules } from './curriculum'
import { rolesById } from './roles'
import type { App, Level, PromptTemplate, RoleId } from './types'

export interface PracticePrompt extends PromptTemplate {
  id: string
  moduleId: string
  roleId: RoleId
  level: Level
  app: App
}

export const promptParts = ['goal', 'context', 'source', 'expectations'] as const
export const prompts: PracticePrompt[] = allModules.flatMap(lesson => lesson.prompts.map((prompt, index) => ({
  ...prompt,
  id: `${lesson.id}:${index + 1}`,
  moduleId: lesson.id,
  roleId: lesson.roleId,
  level: lesson.level,
  app: prompt.app ?? lesson.app,
})))

export const promptsById = new Map(prompts.map(prompt => [prompt.id, prompt]))

export const coworkPromptRole = { id: 'cowork', name: 'Cowork training' } as const

export function promptRole(prompt: PracticePrompt) {
  return prompt.app === 'Cowork' ? coworkPromptRole : rolesById.get(prompt.roleId)
}

export function promptFields(prompt: PracticePrompt) {
  return [...new Set(promptParts.flatMap(part => [...prompt[part].matchAll(/\[([^\[\]]+)\]/g)].map(match => match[1])))]
}

export function promptText(prompt: PracticePrompt, values: Record<string, string> = {}) {
  return promptParts.map(part => {
    const label = part[0].toUpperCase() + part.slice(1)
    return `${label}: ${prompt[part].replace(/\[([^\[\]]+)\]/g, (match, field: string) => values[field]?.trim() || match)}`
  }).join('\n')
}
