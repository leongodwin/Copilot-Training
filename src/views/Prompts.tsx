import { Bookmark, FolderOpen, Search } from 'lucide-react'
import { useState } from 'react'
import { PromptCard } from '../components/PromptCard'
import { PromptCollections, type CollectionSource } from '../components/PromptCollections'
import { Empty, PageHeading } from '../components/ui'
import { coworkPromptRole, promptRole, prompts, promptText } from '../data/prompts'
import { roles } from '../data/roles'
import { apps, levels } from '../data/types'
import { useAcademy } from '../state/AcademyContext'

export function Prompts() {
  const { progress } = useAcademy()
  const [mode, setMode] = useState<'all' | 'saved' | 'collections'>('all')
  const [pending, setPending] = useState<CollectionSource | null>(null)
  const [query, setQuery] = useState('')
  const [role, setRole] = useState('')
  const [app, setApp] = useState('')
  const [level, setLevel] = useState('')
  const savedOnly = mode === 'saved'
  const search = query.trim().toLowerCase()
  const results = prompts.filter(prompt => {
    const audience = promptRole(prompt)
    return (!savedOnly || progress.bookmarkedPrompts.includes(prompt.id))
      && (!role || audience?.id === role)
      && (!app || prompt.app === app)
      && (!level || prompt.level === level)
      && (!search || `${prompt.title} ${audience?.name ?? ''} ${prompt.app} ${promptText(prompt)}`.toLowerCase().includes(search))
  })

  function reset() { setQuery(''); setRole(''); setApp(''); setLevel('') }

  return <div className="container page">
    <PageHeading title="Prompt library" description="Find a prompt for the work in front of you, customise its fields and save the ones you want to use again." />
    <div className="segmented" aria-label="Prompt library views" role="group">
      <button type="button" aria-pressed={mode === 'all'} onClick={() => setMode('all')}>All prompts</button>
      <button type="button" aria-pressed={savedOnly} onClick={() => setMode('saved')}><Bookmark size={16} aria-hidden="true" /> My saved prompts {progress.bookmarkedPrompts.length > 0 && <span className="tab-count" aria-hidden="true">{progress.bookmarkedPrompts.length}</span>}</button>
      <button type="button" aria-pressed={mode === 'collections'} onClick={() => setMode('collections')}><FolderOpen size={16} aria-hidden="true" /> My collections</button>
    </div>
    {mode !== 'collections' && <>
    <div className="filter-bar panel">
      <label className="field search-field"><span>Search prompts</span><span className="search-input"><Search size={18} aria-hidden="true" /><input value={query} type="search" onChange={event => setQuery(event.target.value)} placeholder="Search prompts…" /></span></label>
      <label className="field">Role<select value={role} onChange={event => setRole(event.target.value)}><option value="">All roles</option><option value={coworkPromptRole.id}>{coworkPromptRole.name}</option>{roles.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}</select></label>
      <label className="field">App<select value={app} onChange={event => setApp(event.target.value)}><option value="">All apps</option>{apps.filter(option => prompts.some(prompt => prompt.app === option)).map(option => <option key={option}>{option}</option>)}</select></label>
      <label className="field">Skill level<select value={level} onChange={event => setLevel(event.target.value)}><option value="">All levels</option>{levels.map(option => <option key={option}>{option}</option>)}</select></label>
    </div>
    <div className="results-bar"><p role="status">{results.length} {results.length === 1 ? 'prompt' : 'prompts'}</p>{(query || role || app || level) && <button className="text-link" type="button" onClick={reset}>Clear filters</button>}</div>
    {results.length ? <div className="prompt-grid">{results.map(prompt => <PromptCard key={prompt.id} prompt={prompt} onAddToCollection={(sourcePrompt, text) => setPending({ prompt: sourcePrompt, text })} />)}</div> : savedOnly && progress.bookmarkedPrompts.length === 0
      ? <Empty title="No saved prompts yet" description="Save a prompt to find it here next time."><button className="button button-secondary" type="button" onClick={() => { reset(); setMode('all') }}>Browse all prompts</button></Empty>
      : <Empty title="No matching prompts" description="Try another search or clear the filters."><button className="button button-secondary" type="button" onClick={reset}>Clear filters</button></Empty>}
    </>}
    <PromptCollections visible={mode === 'collections'} pending={pending} onClosePending={() => setPending(null)} onBrowse={() => setMode('all')} />
  </div>
}
