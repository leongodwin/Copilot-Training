import { Bookmark, Check, ChevronDown, Copy, FolderPlus } from 'lucide-react'
import { useId, useState, type ChangeEvent, type ClipboardEvent } from 'react'
import { promptFields, promptParts, promptRole, promptText, type PracticePrompt } from '../data/prompts'
import { useAcademy } from '../state/AcademyContext'
import { copiedPromptLimits } from '../state/progress'
import { LevelBadge } from './ui'

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const previous = document.activeElement
    const field = document.createElement('textarea')
    field.value = text
    field.readOnly = true
    field.className = 'clipboard-target'
    document.body.append(field)
    field.select()
    try {
      return document.execCommand('copy')
    } catch {
      return false
    } finally {
      field.remove()
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }
}

export function PromptCard({ prompt, inLesson = false, onAddToCollection }: { prompt: PracticePrompt; inLesson?: boolean; onAddToCollection?: (prompt: PracticePrompt, text: string) => void }) {
  const { progress, toggleBookmark, logCopy, clearCopiedContent, notify } = useAcademy()
  const [expanded, setExpanded] = useState(inLesson)
  const [edits, setEdits] = useState<Record<string, string>>({})
  const [manualCopy, setManualCopy] = useState(false)
  const [remember, setRemember] = useState(false)
  const [fieldWarning, setFieldWarning] = useState('')
  const fieldId = useId()
  const placeholders = promptFields(prompt)
  const sourceFields = new Set([...prompt.source.matchAll(/\[([^\[\]]+)\]/g)].map(match => match[1]))
  const saved = progress.bookmarkedPrompts.includes(prompt.id)
  const copied = progress.copiedPrompts[prompt.id]
  const values = { ...copied?.values, ...edits }
  const text = promptText(prompt, values)
  const remembered = typeof copied?.text === 'string'
  const hasUnfilledFields = placeholders.some(field => {
    const value = values[field]?.trim()
    return !value || value === `[${field}]`
  })
  const copyReminder = hasUnfilledFields ? ' Replace bracketed fields before sending.' : ''

  function checkPaste(event: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>, field: string, limit: number) {
    const target = event.currentTarget
    const selectedLength = (target.selectionEnd ?? 0) - (target.selectionStart ?? 0)
    if (target.value.length - selectedLength + event.clipboardData.getData('text').length <= limit) return
    event.preventDefault()
    setFieldWarning(`The paste would exceed the ${limit.toLocaleString('en-GB')}-character limit for ${field}. Use a shorter excerpt or attach an approved file in Copilot.`)
  }

  async function copy() {
    if (await copyText(text)) {
      const retained = remember ? logCopy(prompt.id, text, values) : logCopy(prompt.id)
      setManualCopy(false)
      const confirmation = remember && !retained ? 'Prompt copied. The browser’s saved draft limit has been reached.' : 'Prompt copied to clipboard.'
      notify(confirmation + copyReminder)
    } else {
      setExpanded(true)
      setManualCopy(true)
    }
  }

  return <article className="prompt-card panel" aria-label={prompt.title}>
    <div className="prompt-top">
      <div className="prompt-tags"><span className="chip">{prompt.app}</span>{!inLesson && <LevelBadge level={prompt.level} />}</div>
      <button className={`icon-button favourite ${saved ? 'saved' : ''}`} type="button" aria-label={saved ? 'Remove saved prompt' : 'Save prompt'} title={saved ? 'Remove saved prompt' : 'Save prompt'} onClick={() => { toggleBookmark(prompt.id); notify(saved ? 'Prompt removed from saved prompts' : 'Prompt saved') }}><Bookmark size={19} fill={saved ? 'currentColor' : 'none'} /></button>
    </div>
    <h3>{prompt.title}</h3>
    {!inLesson && <p className="prompt-role">{promptRole(prompt)?.name}</p>}
    {!expanded && <p className="prompt-summary">{prompt.goal}</p>}
    {!expanded && remembered && <p className="prompt-summary">Copy uses your saved draft. Open Customise to review or forget it.</p>}
    {expanded && <div className="prompt-editor" id={`${fieldId}-editor`}>
      <dl className="prompt-preview">{promptParts.map(part => <div key={part}>
        <dt>{part}</dt>
        <dd>{prompt[part].split(/(\[[^\[\]]+\])/g).map((piece, index) => piece.startsWith('[') && piece.endsWith(']')
          ? <mark key={index}>{values[piece.slice(1, -1)]?.trim() || piece}</mark>
          : piece)}</dd>
      </div>)}</dl>
      <div className="placeholder-fields">{placeholders.map((placeholder, index) => {
        const multiline = sourceFields.has(placeholder) || /\b(draft|notes|excerpt|transcript|text|reply|evidence|findings|response)\b/i.test(placeholder)
        const limit = multiline ? copiedPromptLimits.field : 160
        const id = `${fieldId}-${index}`
        const input = {
          id, value: values[placeholder] ?? '', placeholder: `[${placeholder}]`, maxLength: limit,
          'aria-describedby': `${id}-limit`,
          onPaste: (event: ClipboardEvent<HTMLInputElement | HTMLTextAreaElement>) => checkPaste(event, placeholder, limit),
          onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
            const value = event.target.value
            setEdits(current => ({ ...current, [placeholder]: value }))
            setFieldWarning('')
          },
        }
        return <div className={`field${multiline ? ' placeholder-long' : ''}`} key={placeholder}>
          <label htmlFor={id}>{placeholder}</label>
          {multiline ? <textarea rows={3} {...input} /> : <input type="text" {...input} />}
          <small className="prompt-field-limit" id={`${id}-limit`}>{input.value.length.toLocaleString('en-GB')} of {limit.toLocaleString('en-GB')} characters</small>
        </div>
      })}</div>
      {fieldWarning && <p className="prompt-field-warning" role="alert">{fieldWarning}</p>}
      <div className="prompt-storage-note">
        <p>Use fictional or approved details. Copying records that you used this prompt. Choose below to keep its text and your edits on this browser and in progress backups.</p>
        <label className="prompt-remember"><input type="checkbox" checked={remember} onChange={event => setRemember(event.target.checked)} /> Remember this draft when I copy</label>
        {remembered && <button className="text-link" type="button" onClick={() => { setRemember(false); clearCopiedContent(prompt.id); notify('Saved draft removed') }}>Forget saved draft</button>}
      </div>
      {manualCopy && <label className="field" role="status"><span>Clipboard unavailable. Select and copy the prompt below.{copyReminder}</span><textarea readOnly value={text} onFocus={event => event.target.select()} rows={6} /></label>}
    </div>}
    <div className="prompt-actions">
      <button type="button" className="button button-primary button-small" onClick={() => void copy()}><Copy size={16} /> Copy prompt</button>
      {!inLesson && <button type="button" className="button button-secondary button-small" aria-expanded={expanded} aria-controls={expanded ? `${fieldId}-editor` : undefined} onClick={() => setExpanded(!expanded)}>{expanded ? 'Hide editor' : 'Customise'}<ChevronDown className={expanded ? 'rotated' : ''} size={16} /></button>}
      {onAddToCollection && <button type="button" className="button button-secondary button-small" onClick={() => onAddToCollection(prompt, text)}><FolderPlus size={16} /> Add to collection</button>}
      {copied && <span className="meta copy-count" title={`Copied ${copied.count} times`}><Check size={14} aria-hidden="true" /> Copied</span>}
    </div>
  </article>
}
