import { modules, modulesById, roleModules } from '../data/curriculum'
import { capstoneCheckIds } from '../data/capstones'
import { drillsById } from '../data/drills'
import { accessTools, type AccessToolId } from '../data/access'
import { promptFields, promptsById, type PracticePrompt } from '../data/prompts'
import { levels, roleIds, type Level, type RoleId } from '../data/types'

export const storageKey = 'sherweb_copilot_academy_v1'
export const progressBackupMaxBytes = 12_000_000
export const copiedPromptLimits = { field: 4000, text: 60_000 } as const
const copyStorageMaxBytes = 3_000_000

interface QuizScore {
  latest: number
  best: number
  attempts: number
}

export interface CapstoneRecord {
  checkedIds: string[]
  notes: string
  completedAt: string | null
}

export interface PromptVariant {
  id: string
  promptId: string
  name: string
  text: string
}

export interface PromptCollection {
  id: string
  name: string
  variants: PromptVariant[]
}

export interface CopiedPrompt {
  lastCopiedAt: string
  count: number
  text?: string
  values?: Record<string, string>
}

export const collectionLimits = { collections: 16, variants: 24, name: 80, text: 2000 } as const

export type ReviewKind = 'lesson' | 'drill'

export interface ReviewRecord {
  kind: ReviewKind
  targetId: string
  stage: 0 | 1
  dueAt: string
}

export const reviewIntervals = [3, 7] as const

export interface Progress {
  version: 1
  activeRoleId: RoleId | null
  completedModuleIds: string[]
  completedAt: Record<string, string>
  bookmarkedPrompts: string[]
  copiedPrompts: Record<string, CopiedPrompt>
  quizScores: Record<string, QuizScore>
  masteryPercentage: number
  earnedBadges: Partial<Record<RoleId, Level[]>>
  certificateName: string
  theme: 'light' | 'dark'
  access: AccessToolId[] | null
  capstones: Partial<Record<RoleId, CapstoneRecord>>
  drillScores: Record<string, QuizScore>
  coworkLabComplete: boolean
  promptCollections: PromptCollection[]
  reviewQueue: Record<string, ReviewRecord>
}

export function emptyProgress(): Progress {
  return {
    version: 1, activeRoleId: null, completedModuleIds: [], completedAt: {}, bookmarkedPrompts: [],
    copiedPrompts: {}, quizScores: {}, masteryPercentage: 0, earnedBadges: {}, certificateName: '', theme: 'light',
    access: null, capstones: {}, drillScores: {}, coworkLabComplete: false, promptCollections: [], reviewQueue: {},
  }
}

export function percentage(completed: number, total: number) {
  return total ? Math.round(completed / total * 100) : 0
}

export function recalculate(progress: Progress): Progress {
  const completed = new Set(progress.completedModuleIds)
  const earnedBadges: Progress['earnedBadges'] = {}
  for (const role of roleIds) {
    const lessons = roleModules(role)
    const earned = levels.filter(level => {
      const tierLessons = lessons.filter(lesson => lesson.level === level)
      return tierLessons.length > 0 && tierLessons.every(lesson => completed.has(lesson.id))
    })
    if (earned.length) earnedBadges[role] = earned
  }
  const roleCompletions = modules.filter(lesson => completed.has(lesson.id)).length
  return { ...progress, earnedBadges, masteryPercentage: percentage(roleCompletions, modules.length) }
}

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

function sensibleCount(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0 && value <= 1_000_000_000
}

function validDate(value: unknown): value is string {
  return typeof value === 'string' && value.length <= 40 && Number.isFinite(Date.parse(value))
}

function validIds(value: unknown, available: ReadonlyMap<string, unknown>) {
  return Array.isArray(value) ? [...new Set(value.filter((id): id is string => typeof id === 'string' && available.has(id)))] : []
}

export function cleanCopiedContent(prompt: PracticePrompt, text: unknown, values: unknown): Pick<CopiedPrompt, 'text' | 'values'> {
  const supplied = record(values) ? values : {}
  const cleanedValues = Object.fromEntries(promptFields(prompt).flatMap(field => {
    const value = supplied[field]
    return typeof value === 'string' && value.length ? [[field, value.slice(0, copiedPromptLimits.field)]] : []
  }))
  return {
    ...(typeof text === 'string' && text.length ? { text: text.slice(0, copiedPromptLimits.text) } : {}),
    ...(Object.keys(cleanedValues).length ? { values: cleanedValues } : {}),
  }
}

export function copiedPromptContentFits(copies: Progress['copiedPrompts']) {
  const saved = Object.values(copies).filter(copy => copy.text !== undefined || copy.values !== undefined)
    .map(({ text, values }) => ({ text, values }))
  return new TextEncoder().encode(JSON.stringify(saved)).byteLength <= copyStorageMaxBytes
}

function readScore(value: unknown, permitted: readonly number[]) {
  if (!record(value) || !sensibleCount(value.attempts) || typeof value.latest !== 'number' || typeof value.best !== 'number') return undefined
  if (!permitted.includes(value.latest) || !permitted.includes(value.best) || value.latest > value.best) return undefined
  return { latest: value.latest, best: value.best, attempts: value.attempts }
}

export function cleanAccess(value: unknown): AccessToolId[] | null {
  return Array.isArray(value) ? accessTools.filter(tool => value.includes(tool.id)).map(tool => tool.id) : null
}

export function cleanCapstone(value: unknown): CapstoneRecord | undefined {
  if (!record(value) || !Array.isArray(value.checkedIds)) return undefined
  const supplied = value.checkedIds
  const checkedIds = capstoneCheckIds.filter(id => supplied.includes(id))
  return {
    checkedIds,
    notes: typeof value.notes === 'string' ? value.notes.slice(0, 4000) : '',
    completedAt: checkedIds.length === capstoneCheckIds.length && validDate(value.completedAt) ? value.completedAt : null,
  }
}

function validPersonalId(id: unknown): id is string {
  return typeof id === 'string' && /^[a-zA-Z0-9_-]{1,80}$/.test(id)
}

export function cleanPromptCollections(value: unknown): PromptCollection[] {
  if (!Array.isArray(value)) return []
  const collections = new Map<string, PromptCollection>()
  for (const item of value.slice(0, collectionLimits.collections)) {
    if (!record(item) || !validPersonalId(item.id) || typeof item.name !== 'string' || !item.name.trim() || !Array.isArray(item.variants)) continue
    const variants = new Map<string, PromptVariant>()
    for (const variant of item.variants.slice(0, collectionLimits.variants)) {
      if (!record(variant) || !validPersonalId(variant.id) || typeof variant.promptId !== 'string' || !promptsById.has(variant.promptId)) continue
      if (typeof variant.name !== 'string' || !variant.name.trim() || typeof variant.text !== 'string' || !variant.text.trim()) continue
      variants.set(variant.id, {
        id: variant.id, promptId: variant.promptId, name: variant.name.trim().slice(0, collectionLimits.name), text: variant.text.slice(0, collectionLimits.text),
      })
    }
    collections.set(item.id, { id: item.id, name: item.name.trim().slice(0, collectionLimits.name), variants: [...variants.values()] })
  }
  return [...collections.values()]
}

export function reviewKey(kind: ReviewKind, targetId: string) {
  return `${kind}:${targetId}`
}

export function validReviewTarget(kind: ReviewKind, targetId: string) {
  return kind === 'lesson' ? modulesById.has(targetId) : drillsById.has(targetId)
}

export function scheduledReview(kind: ReviewKind, targetId: string, stage: 0 | 1, days = reviewIntervals[stage]): ReviewRecord {
  const due = new Date()
  due.setDate(due.getDate() + days)
  return { kind, targetId, stage, dueAt: due.toISOString() }
}

export function parseProgress(json: string): Progress {
  const raw: unknown = JSON.parse(json)
  if (!record(raw) || raw.version !== 1 || !Array.isArray(raw.completedModuleIds) || !Array.isArray(raw.bookmarkedPrompts) || !record(raw.quizScores)) {
    throw new Error('Expected a version 1 Sherweb Copilot Academy progress file.')
  }
  const progress = emptyProgress()
  const activeRole = roleIds.find(id => id === raw.activeRoleId)
  progress.activeRoleId = activeRole ?? null
  progress.bookmarkedPrompts = validIds(raw.bookmarkedPrompts, promptsById)
  progress.certificateName = typeof raw.certificateName === 'string' ? raw.certificateName.slice(0, 90) : ''
  progress.theme = raw.theme === 'dark' ? 'dark' : 'light'
  progress.access = cleanAccess(raw.access)
  progress.coworkLabComplete = raw.coworkLabComplete === true
  progress.promptCollections = cleanPromptCollections(raw.promptCollections)

  for (const [id, score] of Object.entries(raw.quizScores)) {
    const valid = readScore(score, [0, 50, 100])
    if (valid && modulesById.has(id)) progress.quizScores[id] = valid
  }
  if (record(raw.capstones)) {
    for (const id of roleIds) {
      const valid = cleanCapstone(raw.capstones[id])
      if (valid) progress.capstones[id] = valid
    }
  }
  if (record(raw.drillScores)) {
    for (const [id, score] of Object.entries(raw.drillScores)) {
      const valid = readScore(score, [0, 100])
      if (valid && drillsById.has(id)) progress.drillScores[id] = valid
    }
  }
  if (record(raw.reviewQueue)) {
    for (const value of Object.values(raw.reviewQueue)) {
      if (!record(value) || (value.kind !== 'lesson' && value.kind !== 'drill') || typeof value.targetId !== 'string' || (value.stage !== 0 && value.stage !== 1) || !validDate(value.dueAt)) continue
      if (!validReviewTarget(value.kind, value.targetId)) continue
      progress.reviewQueue[reviewKey(value.kind, value.targetId)] = { kind: value.kind, targetId: value.targetId, stage: value.stage, dueAt: value.dueAt }
    }
  }
  progress.completedModuleIds = validIds(raw.completedModuleIds, modulesById).filter(id => progress.quizScores[id]?.best === 100)
  for (const id of progress.completedModuleIds) {
    const date = record(raw.completedAt) ? raw.completedAt[id] : undefined
    if (validDate(date)) progress.completedAt[id] = date
  }
  if (record(raw.copiedPrompts)) {
    for (const [id, copy] of Object.entries(raw.copiedPrompts)) {
      const prompt = promptsById.get(id)
      if (!prompt || !record(copy) || !validDate(copy.lastCopiedAt) || !sensibleCount(copy.count)) continue
      progress.copiedPrompts[id] = {
        lastCopiedAt: copy.lastCopiedAt, count: copy.count, ...cleanCopiedContent(prompt, copy.text, copy.values),
      }
    }
    if (!copiedPromptContentFits(progress.copiedPrompts)) {
      throw new Error('This backup has too much saved prompt text to restore. Reduce its size before importing it.')
    }
  }
  return recalculate(progress)
}
