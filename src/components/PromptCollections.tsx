import { Copy, Download, Plus } from 'lucide-react'
import { useId, useRef, useState, type FormEvent } from 'react'
import { prompts, promptsById, promptText, type PracticePrompt } from '../data/prompts'
import { useAcademy } from '../state/AcademyContext'
import { collectionLimits, type PromptCollection, type PromptVariant } from '../state/progress'
import { copyText } from './PromptCard'
import { Empty, Modal } from './ui'
import './prompt-collections.css'

export interface CollectionSource { prompt: PracticePrompt; text: string }
type Dialog =
  | { kind: 'create' }
  | { kind: 'rename' | 'delete' | 'export' | 'add'; collectionId: string }
  | { kind: 'edit' | 'remove'; collectionId: string; variantId: string }
type VariantDraft = { collectionId: string; collectionName: string; promptId: string; name: string; text: string }

const newCollection = ''

function newId() {
  return crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-')
}

function hasCollectionName(collections: PromptCollection[], name: string, excludedId?: string) {
  return collections.some(collection => collection.id !== excludedId
    && collection.name.trim().toLocaleLowerCase('en-GB') === name.trim().toLocaleLowerCase('en-GB'))
}

function exportText(collection: PromptCollection, includeCustom: boolean) {
  const heading = includeCustom ? 'Sherweb Copilot prompt collection' : 'Sherweb Copilot prompt templates'
  const lines = [heading, '='.repeat(heading.length)]
  if (includeCustom) lines.push('', 'Collection', collection.name)
  const included = new Set<string>()
  for (const variant of collection.variants) {
    const prompt = promptsById.get(variant.promptId)
    if (!prompt || (!includeCustom && included.has(prompt.id))) continue
    included.add(prompt.id)
    lines.push('', '────────────────────────────────────────', '', prompt.title, prompt.app)
    if (includeCustom) lines.push(variant.name)
    lines.push('', includeCustom ? variant.text : promptText(prompt))
  }
  return lines.join('\n')
}

function downloadText(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = 'sherweb-copilot-prompts.txt'
  document.body.append(link)
  link.click()
  link.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function NameForm({ initial = '', onCancel, onSave }: { initial?: string; onCancel: () => void; onSave: (name: string) => string }) {
  const [name, setName] = useState(initial)
  const [error, setError] = useState('')
  return <form className="collection-form" onSubmit={event => { event.preventDefault(); setError(onSave(name.trim())) }}>
    <label className="field">Collection name
      <input value={name} required maxLength={collectionLimits.name} onChange={event => { setName(event.target.value); setError('') }} />
    </label>
    {error && <p className="collection-error" role="alert">{error}</p>}
    <div className="modal-actions">
      <button className="button button-secondary" type="button" onClick={onCancel}>Cancel</button>
      <button className="button button-primary" type="submit">{initial ? 'Save name' : 'Create collection'}</button>
    </div>
  </form>
}

function VariantForm({ collections, initialCollection, source, variant, onSave, onCancel }: {
  collections: PromptCollection[]
  initialCollection?: string
  source?: CollectionSource
  variant?: PromptVariant
  onSave: (input: VariantDraft) => boolean
  onCancel: () => void
}) {
  const { progress } = useAcademy()
  const fieldId = useId()
  const [collectionId, setCollectionId] = useState(initialCollection ?? newCollection)
  const [collectionName, setCollectionName] = useState('')
  const [query, setQuery] = useState('')
  const [promptId, setPromptId] = useState(variant?.promptId ?? source?.prompt.id ?? '')
  const [name, setName] = useState(variant?.name ?? source?.prompt.title.slice(0, collectionLimits.name) ?? '')
  const [text, setText] = useState(variant?.text ?? source?.text ?? '')
  const [error, setError] = useState('')
  const prompt = promptsById.get(promptId)
  const destination = collections.find(collection => collection.id === collectionId)
  const canCreate = collections.length < collectionLimits.collections
  const full = Boolean(!variant && destination && destination.variants.length >= collectionLimits.variants)
  const latestCopy = prompt ? progress.copiedPrompts[prompt.id]?.text : undefined
  const search = query.trim().toLowerCase()
  const matches = prompts.filter(item => item.id === promptId || (item.title + ' ' + item.app).toLowerCase().includes(search))

  function selectPrompt(id: string) {
    const selected = promptsById.get(id)
    setPromptId(id)
    setName(selected?.title.slice(0, collectionLimits.name) ?? '')
    setText(selected ? promptText(selected) : '')
    setError('')
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanCollectionName = collectionName.trim()
    if (!prompt || !cleanName || !text.trim()) {
      setError('Choose a template and supply a variant name and prompt text.')
      return
    }
    if (text.length > collectionLimits.text) { setError('Shorten the prompt to fit the character limit.'); return }
    if (collectionId === newCollection) {
      if (!cleanCollectionName) { setError('Enter a name for the new collection.'); return }
      if (hasCollectionName(collections, cleanCollectionName)) { setError('A collection already uses that name.'); return }
    }
    if (!onSave({ collectionId, collectionName: cleanCollectionName, promptId, name: cleanName, text })) {
      setError('Choose an available collection and try again.')
    }
  }

  return <form className="collection-form" onSubmit={submit}>
    {!variant && <div className="field">
      <label htmlFor={fieldId + '-destination'}>Collection</label>
      <select id={fieldId + '-destination'} value={collectionId} onChange={event => { setCollectionId(event.target.value); setError('') }}>
        {!destination && collectionId !== newCollection && <option value={collectionId} disabled>Previous collection is unavailable</option>}
        {collections.map(item => <option key={item.id} value={item.id}>{item.name}{item.variants.length >= collectionLimits.variants ? ' (full)' : ''}</option>)}
        {canCreate && <option value={newCollection}>New collection</option>}
      </select>
    </div>}
    {!variant && collectionId === newCollection && canCreate && <label className="field">New collection name
      <input value={collectionName} maxLength={collectionLimits.name} required onChange={event => { setCollectionName(event.target.value); setError('') }} />
    </label>}
    {!source && !variant ? <>
      <label className="field">Find a prompt template
        <input value={query} type="search" onChange={event => setQuery(event.target.value)} placeholder="Search by title or app" />
      </label>
      <div className="field">
        <label htmlFor={fieldId + '-template'}>Prompt template</label>
        <select id={fieldId + '-template'} value={promptId} required onChange={event => selectPrompt(event.target.value)}>
          <option value="" disabled>{matches.length ? 'Choose a prompt' : 'No matching prompts'}</option>
          {matches.map(item => <option key={item.id} value={item.id}>{item.title} ({item.app})</option>)}
        </select>
      </div>
    </> : prompt && <p className="collection-note">Template · {prompt.title}</p>}
    {prompt && <>
      <label className="field">Variant name
        <input value={name} required maxLength={collectionLimits.name} onChange={event => { setName(event.target.value); setError('') }} />
      </label>
      <label className="field">Prompt text
        <textarea value={text} required maxLength={collectionLimits.text} rows={8} onChange={event => { setText(event.target.value); setError('') }} />
      </label>
      <div className="collection-row collection-note">
        {latestCopy && latestCopy !== text && latestCopy.length <= collectionLimits.text && <button className="text-link" type="button" onClick={() => { setText(latestCopy); setError('') }}>Use last copied version</button>}
        <small>{text.length} / {collectionLimits.text} characters</small>
      </div>
      <p className="collection-note">Variants stay in this browser and are included in progress backups. Use fictional or approved details.</p>
    </>}
    {full && <p className="collection-note">This collection is full. Choose another one or create a new collection.</p>}
    {error && <p className="collection-error" role="alert">{error}</p>}
    <div className="modal-actions">
      <button className="button button-secondary" type="button" onClick={onCancel}>Cancel</button>
      <button className="button button-primary" type="submit" disabled={!prompt || full || (!variant && !destination && (collectionId !== newCollection || !canCreate))}>{variant ? 'Save changes' : 'Save variant'}</button>
    </div>
  </form>
}

function ExportForm({ collection, onClose }: { collection: PromptCollection; onClose: () => void }) {
  const [includeCustom, setIncludeCustom] = useState(false)
  const { notify } = useAcademy()
  const text = exportText(collection, includeCustom)
  return <div className="collection-form">
    <p>The standard export includes the original templates with their placeholders. Review the preview before sharing.</p>
    <label className="collection-checkbox"><input type="checkbox" checked={includeCustom} onChange={event => setIncludeCustom(event.target.checked)} /> Include the collection name, variant names and personalised text</label>
    {includeCustom && <p className="collection-note">Check for work details, names and private information in the preview before saving or sharing.</p>}
    <label className="field">Export preview<textarea value={text} rows={9} readOnly /></label>
    <div className="modal-actions">
      <button className="button button-secondary" type="button" onClick={onClose}>Cancel</button>
      <button className="button button-primary" type="button" onClick={() => { downloadText(text); notify('Collection exported'); onClose() }}><Download size={16} aria-hidden="true" /> Download text file</button>
    </div>
  </div>
}

function VariantCard({ variant, onEdit, onRemove }: { variant: PromptVariant; onEdit: () => void; onRemove: () => void }) {
  const { notify } = useAcademy()
  const [showCopy, setShowCopy] = useState(false)
  const prompt = promptsById.get(variant.promptId)
  async function copyVariant() {
    if (await copyText(variant.text)) {
      setShowCopy(false)
      notify('Variant copied to clipboard')
    } else setShowCopy(true)
  }
  return <article className="collection-variant panel" aria-label={variant.name}>
    {prompt && <p className="collection-note">{prompt.app} · {prompt.title}</p>}
    <h3>{variant.name}</h3>
    <details className="collection-preview"><summary className="text-link">Preview prompt text</summary><pre>{variant.text}</pre></details>
    {showCopy && <label className="field" role="status">Clipboard unavailable. Select and copy the prompt below.
      <textarea readOnly rows={6} value={variant.text} onFocus={event => event.target.select()} />
    </label>}
    <div className="collection-row">
      <button className="button button-primary button-small" type="button" onClick={() => void copyVariant()}><Copy size={16} aria-hidden="true" /> Copy variant</button>
      <button className="button button-secondary button-small" type="button" onClick={onEdit}>Edit variant</button>
      <button className="button button-secondary button-small" type="button" onClick={onRemove}>Remove variant</button>
    </div>
  </article>
}

export function PromptCollections({ visible, pending, onClosePending, onBrowse }: {
  visible: boolean
  pending: CollectionSource | null
  onClosePending: () => void
  onBrowse: () => void
}) {
  const { progress, updatePromptCollections, notify } = useAcademy()
  const selectorId = useId()
  const collections = progress.promptCollections
  const [selectedId, setSelectedId] = useState('')
  const [dialog, setDialog] = useState<Dialog | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const active = collections.find(collection => collection.id === selectedId) ?? collections[0]
  const inDialog = dialog && 'collectionId' in dialog ? collections.find(collection => collection.id === dialog.collectionId) : undefined
  const editing = dialog && 'variantId' in dialog ? inDialog?.variants.find(variant => variant.id === dialog.variantId) : undefined

  function close() {
    setDialog(null)
    if (pending) onClosePending()
  }

  function saveName(name: string) {
    if (!name) return 'Enter a name for the collection.'
    if (hasCollectionName(collections, name, inDialog?.id)) return 'A collection already uses that name.'
    let savedId = ''
    updatePromptCollections(current => {
      if (hasCollectionName(current, name, inDialog?.id)) return current
      if (dialog?.kind === 'create' && current.length < collectionLimits.collections) {
        savedId = newId()
        return [...current, { id: savedId, name, variants: [] }]
      }
      if (dialog?.kind !== 'rename' || !inDialog || !current.some(collection => collection.id === inDialog.id)) return current
      savedId = inDialog.id
      return current.map(collection => collection.id === savedId ? { ...collection, name } : collection)
    })
    if (!savedId) return 'The collection could not be saved. Check the list and try again.'
    setSelectedId(savedId)
    notify(dialog?.kind === 'create' ? 'Collection created' : 'Collection renamed')
    close()
    return ''
  }

  function saveVariant(input: VariantDraft) {
    const variant = { id: editing?.id ?? newId(), promptId: input.promptId, name: input.name, text: input.text }
    let savedId = ''
    updatePromptCollections(current => {
      if (input.collectionId === newCollection) {
        if (current.length >= collectionLimits.collections || hasCollectionName(current, input.collectionName)) return current
        savedId = newId()
        return [...current, { id: savedId, name: input.collectionName, variants: [variant] }]
      }
      return current.map(collection => {
        if (collection.id !== input.collectionId) return collection
        if (editing ? !collection.variants.some(item => item.id === editing.id) : collection.variants.length >= collectionLimits.variants) return collection
        savedId = collection.id
        return { ...collection, variants: editing ? collection.variants.map(item => item.id === editing.id ? variant : item) : [...collection.variants, variant] }
      })
    })
    if (!savedId) return false
    setSelectedId(savedId)
    notify(editing ? 'Variant updated' : 'Variant added to collection')
    close()
    return true
  }

  function confirmRemove() {
    if (!dialog || !inDialog) return
    if (dialog.kind === 'delete') {
      updatePromptCollections(current => current.filter(collection => collection.id !== inDialog.id))
      notify('Collection deleted')
    }
    if (dialog.kind === 'remove') {
      updatePromptCollections(current => current.map(collection => collection.id === inDialog.id ? {
        ...collection, variants: collection.variants.filter(variant => variant.id !== dialog.variantId),
      } : collection))
      notify('Variant removed')
    }
    close()
    requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }))
  }

  return <>
    {visible && <section className="collection-panel" aria-labelledby="collection-heading">
      <div className="collection-header">
        <div><h2 id="collection-heading" ref={heading} tabIndex={-1}>My prompt collections</h2><p>Keep multiple versions of a prompt together for the work you repeat.</p></div>
        <button className="button button-primary" type="button" disabled={collections.length >= collectionLimits.collections} onClick={() => setDialog({ kind: 'create' })}><Plus size={17} aria-hidden="true" /> Create collection</button>
      </div>
      {collections.length >= collectionLimits.collections && <p className="collection-note">You have reached the {collectionLimits.collections} collection limit.</p>}
      {active ? <>
        <div className="panel collection-toolbar">
          <div className="field">
            <label htmlFor={selectorId}>Choose a collection</label>
            <select id={selectorId} value={active.id} onChange={event => setSelectedId(event.target.value)}>
              {collections.map(collection => <option key={collection.id} value={collection.id}>{collection.name}</option>)}
            </select>
          </div>
          <div className="collection-row">
            <button className="button button-secondary button-small" type="button" onClick={() => setDialog({ kind: 'rename', collectionId: active.id })}>Rename collection</button>
            <button className="button button-secondary button-small" type="button" onClick={() => setDialog({ kind: 'delete', collectionId: active.id })}>Delete collection</button>
            <button className="button button-secondary button-small" type="button" disabled={!active.variants.length} onClick={() => setDialog({ kind: 'export', collectionId: active.id })}><Download size={16} aria-hidden="true" /> Export collection</button>
          </div>
        </div>
        <div className="collection-header collection-count">
          <p role="status">{active.variants.length} / {collectionLimits.variants} variants{active.variants.length >= collectionLimits.variants ? ' · Collection full' : ''}</p>
          <button className="button button-primary button-small" type="button" disabled={active.variants.length >= collectionLimits.variants} onClick={() => setDialog({ kind: 'add', collectionId: active.id })}><Plus size={16} aria-hidden="true" /> Add prompt variant</button>
        </div>
        {active.variants.length ? <div className="collection-grid">{active.variants.map(variant => <VariantCard key={variant.id} variant={variant}
          onEdit={() => setDialog({ kind: 'edit', collectionId: active.id, variantId: variant.id })}
          onRemove={() => setDialog({ kind: 'remove', collectionId: active.id, variantId: variant.id })} />)}</div>
          : <Empty title="This collection is empty" description="Add a template here or start from an edited prompt in the library."><button className="button button-secondary" type="button" onClick={onBrowse}>Browse prompts</button></Empty>}
      </> : <Empty title="No collections yet" description="Create a collection, then add a template and name the version you want to reuse." />}
    </section>}
    {pending && <Modal title="Add to collection" onClose={close}>
      <VariantForm key={pending.prompt.id} collections={collections} initialCollection={active?.id} source={pending} onCancel={close} onSave={saveVariant} />
    </Modal>}
    {!pending && (dialog?.kind === 'create' || (dialog?.kind === 'rename' && inDialog)) && <Modal title={dialog.kind === 'create' ? 'Create a collection' : 'Rename collection'} onClose={close}>
      <NameForm initial={inDialog?.name} onCancel={close} onSave={saveName} />
    </Modal>}
    {!pending && inDialog && (dialog?.kind === 'add' || (dialog?.kind === 'edit' && editing)) && <Modal title={editing ? 'Edit prompt variant' : 'Add prompt variant'} onClose={close}>
      <VariantForm key={editing?.id ?? inDialog.id} collections={collections} initialCollection={inDialog.id} variant={editing} onCancel={close} onSave={saveVariant} />
    </Modal>}
    {!pending && dialog?.kind === 'export' && inDialog && <Modal title="Export collection" onClose={close}>
      <ExportForm collection={inDialog} onClose={close} />
    </Modal>}
    {!pending && inDialog && (dialog?.kind === 'delete' || (dialog?.kind === 'remove' && editing)) && <Modal title={editing ? 'Remove this variant?' : 'Delete this collection?'} onClose={close}>
      <p className="collection-note">{editing ? <>Remove <strong>{editing.name}</strong> from <strong>{inDialog.name}</strong>.</> : <>Delete <strong>{inDialog.name}</strong> and its {inDialog.variants.length} saved {inDialog.variants.length === 1 ? 'variant' : 'variants'} from this browser.</>}</p>
      <div className="modal-actions">
        <button className="button button-secondary" type="button" onClick={close}>Cancel</button>
        <button className="button button-primary" type="button" onClick={confirmRemove}>{editing ? 'Remove variant' : 'Delete collection'}</button>
      </div>
    </Modal>}
  </>
}
