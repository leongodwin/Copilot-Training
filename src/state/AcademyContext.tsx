import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { modulesById } from '../data/curriculum'
import { drillsById } from '../data/drills'
import type { AccessToolId } from '../data/access'
import { promptsById } from '../data/prompts'
import { roleIds, type RoleId } from '../data/types'
import { cleanAccess, cleanCapstone, cleanCopiedContent, cleanPromptCollections, copiedPromptContentFits, copiedPromptLimits, emptyProgress, parseProgress, recalculate, reviewKey, scheduledReview, storageKey, type CapstoneRecord, type Progress, type PromptCollection, type ReviewKind } from './progress'

interface AcademyValue {
  progress: Progress
  storageIssue: boolean
  unreadableProgress: string | null
  toast: { message: string; key: number } | null
  notify: (message: string) => void
  selectRole: (role: RoleId) => void
  toggleTheme: () => void
  toggleBookmark: (promptId: string) => void
  logCopy: (promptId: string, text?: string, values?: Record<string, string>) => boolean
  clearCopiedContent: (promptId: string) => void
  recordQuiz: (lessonId: string, score: number) => void
  recordDrill: (drillId: string, score: number) => void
  recordReview: (key: string, stage: 0 | 1, passed: boolean) => void
  saveCapstone: (roleId: RoleId, record: CapstoneRecord) => void
  finishCoworkLab: () => void
  setAccess: (tools: AccessToolId[] | null) => void
  updatePromptCollections: (transform: (collections: PromptCollection[]) => PromptCollection[]) => void
  finishLesson: (lessonId: string) => void
  setCertificateName: (name: string) => void
  importProgress: (progress: Progress) => boolean
  resetProgress: () => boolean
}

const AcademyContext = createContext<AcademyValue | null>(null)

type StoredProgress =
  | { kind: 'readable'; raw: string | null; progress: Progress }
  | { kind: 'unreadable'; raw: string }
  | { kind: 'unavailable' }

const noTemporaryProgress = Symbol()

function readProgress(previous?: StoredProgress): StoredProgress {
  let raw
  try {
    raw = localStorage.getItem(storageKey)
  } catch {
    return { kind: 'unavailable' }
  }
  if (previous && previous.kind !== 'unavailable' && previous.raw === raw) return previous
  if (raw === null) return { kind: 'readable', raw, progress: emptyProgress() }
  try {
    return { kind: 'readable', raw, progress: parseProgress(raw) }
  } catch {
    return { kind: 'unreadable', raw }
  }
}

export function AcademyProvider({ children }: { children: ReactNode }) {
  const [initial] = useState(() => readProgress())
  const [progress, setProgress] = useState(() => initial.kind === 'readable' ? initial.progress : emptyProgress())
  const [storageIssue, setStorageIssue] = useState(initial.kind !== 'readable')
  const [unreadableProgress, setUnreadableProgress] = useState(initial.kind === 'unreadable' ? initial.raw : null)
  const [toast, setToast] = useState<AcademyValue['toast']>(null)
  const current = useRef(progress)
  const lastRead = useRef(initial)
  const temporaryBaseline = useRef<string | null | undefined | typeof noTemporaryProgress>(noTemporaryProgress)
  const toastCount = useRef(0)

  const notify = useCallback((message: string) => {
    toastCount.current += 1
    setToast({ message, key: toastCount.current })
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 3200)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    document.documentElement.dataset.theme = progress.theme
  }, [progress.theme])

  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== storageKey && event.key !== null) return
      const latest = readProgress(lastRead.current)
      lastRead.current = latest
      if (latest.kind === 'unreadable') setUnreadableProgress(latest.raw)
      if (latest.kind !== 'readable' || temporaryBaseline.current !== noTemporaryProgress) {
        setStorageIssue(true)
        return
      }
      current.current = latest.progress
      setProgress(latest.progress)
      setStorageIssue(false)
      setUnreadableProgress(null)
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])

  function commit(change: (previous: Progress) => Progress, replace = false) {
    const latest = readProgress(lastRead.current)
    lastRead.current = latest
    const pending = temporaryBaseline.current
    const next = recalculate(change(pending === noTemporaryProgress && latest.kind === 'readable' ? latest.progress : current.current))
    let persisted = false

    if (latest.kind === 'unreadable') setUnreadableProgress(latest.raw)
    // Temporary work and changes from another tab must remain separate until an explicit replace.
    if (replace || (latest.kind === 'readable' && (pending === noTemporaryProgress || pending === latest.raw))) {
      try {
        const raw = JSON.stringify(next)
        const beforeWrite = replace ? latest : readProgress(latest)
        lastRead.current = beforeWrite
        if (beforeWrite.kind === 'unreadable') setUnreadableProgress(beforeWrite.raw)
        if (replace || beforeWrite === latest) {
          localStorage.setItem(storageKey, raw)
          lastRead.current = { kind: 'readable', raw, progress: next }
          persisted = true
        }
      } catch {
        // Keep the current session available for export if storage is blocked or full.
      }
    }
    if (persisted) {
      temporaryBaseline.current = noTemporaryProgress
      setUnreadableProgress(null)
    } else if (pending === noTemporaryProgress || replace) {
      temporaryBaseline.current = latest.kind === 'unavailable' ? undefined : latest.raw
    }
    setStorageIssue(!persisted)
    current.current = next
    setProgress(next)
    return persisted
  }

  function recordAssessment(kind: ReviewKind, id: string, score: number) {
    const scoreStore = kind === 'lesson' ? 'quizScores' : 'drillScores'
    const key = reviewKey(kind, id)
    commit(previous => {
      const existing = previous[scoreStore][id]
      const reviewQueue = score < 100 && !previous.reviewQueue[key]
        ? { ...previous.reviewQueue, [key]: scheduledReview(kind, id, 0) }
        : previous.reviewQueue
      return { ...previous, reviewQueue, [scoreStore]: {
        ...previous[scoreStore], [id]: { latest: score, best: Math.max(existing?.best ?? 0, score), attempts: (existing?.attempts ?? 0) + 1 },
      } }
    })
  }

  const value: AcademyValue = {
    progress, storageIssue, unreadableProgress, notify, toast,
    selectRole: activeRoleId => commit(previous => ({ ...previous, activeRoleId })),
    toggleTheme: () => commit(previous => ({ ...previous, theme: previous.theme === 'dark' ? 'light' : 'dark' })),
    toggleBookmark: id => {
      if (!promptsById.has(id)) return
      commit(previous => {
        const saved = previous.bookmarkedPrompts
        return { ...previous, bookmarkedPrompts: saved.includes(id) ? saved.filter(promptId => promptId !== id) : [...saved, id] }
      })
    },
    logCopy: (id, text, values) => {
      const prompt = promptsById.get(id)
      if (!prompt) return false
      let retained = text === undefined
      commit(previous => {
        const existing = previous.copiedPrompts[id]
        const entry = { ...existing, lastCopiedAt: new Date().toISOString(), count: Math.min((existing?.count ?? 0) + 1, 1_000_000_000) }
        let copiedPrompts = { ...previous.copiedPrompts, [id]: entry }
        if (text !== undefined && text.length <= copiedPromptLimits.text
          && !Object.values(values ?? {}).some(value => value.length > copiedPromptLimits.field)) {
          const content = cleanCopiedContent(prompt, text, values)
          const saved = { ...copiedPrompts, [id]: { lastCopiedAt: entry.lastCopiedAt, count: entry.count, ...content } }
          if (copiedPromptContentFits(saved)) {
            copiedPrompts = saved
            retained = true
          }
        }
        return { ...previous, copiedPrompts }
      })
      return retained
    },
    clearCopiedContent: id => {
      commit(previous => {
        const entry = previous.copiedPrompts[id]
        if (!entry || (entry.text === undefined && entry.values === undefined)) return previous
        const { count, lastCopiedAt } = entry
        return { ...previous, copiedPrompts: { ...previous.copiedPrompts, [id]: { count, lastCopiedAt } } }
      })
    },
    recordQuiz: (id, score) => {
      if (modulesById.has(id) && [0, 50, 100].includes(score)) recordAssessment('lesson', id, score)
    },
    recordDrill: (id, score) => {
      if (drillsById.has(id) && [0, 100].includes(score)) recordAssessment('drill', id, score)
    },
    recordReview: (key, stage, passed) => {
      commit(previous => {
        const item = previous.reviewQueue[key]
        if (!item || item.stage !== stage) return previous
        const reviewQueue = { ...previous.reviewQueue }
        if (passed && stage === 1) delete reviewQueue[key]
        else reviewQueue[key] = scheduledReview(item.kind, item.targetId, passed ? 1 : stage, passed ? 7 : 3)
        return { ...previous, reviewQueue }
      })
    },
    saveCapstone: (id, entry) => {
      const capstone = cleanCapstone(entry)
      if (roleIds.includes(id) && capstone) commit(previous => ({ ...previous, capstones: { ...previous.capstones, [id]: capstone } }))
    },
    finishCoworkLab: () => commit(previous => previous.coworkLabComplete ? previous : { ...previous, coworkLabComplete: true }),
    setAccess: tools => commit(previous => ({ ...previous, access: cleanAccess(tools) })),
    updatePromptCollections: transform => commit(previous => ({ ...previous, promptCollections: cleanPromptCollections(transform(previous.promptCollections)) })),
    finishLesson: id => {
      const lesson = modulesById.get(id)
      if (!lesson) return
      commit(previous => {
        if (previous.quizScores[id]?.best !== 100 || previous.completedModuleIds.includes(id)) return previous
        return { ...previous, completedModuleIds: [...previous.completedModuleIds, id], completedAt: { ...previous.completedAt, [id]: new Date().toISOString() } }
      })
      notify('Lesson complete')
    },
    setCertificateName: certificateName => commit(previous => ({ ...previous, certificateName: certificateName.slice(0, 90) })),
    importProgress: imported => {
      const saved = commit(() => imported, true)
      notify(saved ? 'Progress imported' : 'Progress imported for this session')
      return saved
    },
    resetProgress: () => {
      const saved = commit(emptyProgress, true)
      notify(saved ? 'Progress reset' : 'Progress reset for this session')
      return saved
    },
  }
  return <AcademyContext.Provider value={value}>{children}</AcademyContext.Provider>
}

export function useAcademy() {
  const state = useContext(AcademyContext)
  if (!state) throw new Error('AcademyProvider is required')
  return state
}
