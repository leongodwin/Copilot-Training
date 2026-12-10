import { ArrowRight, Search } from 'lucide-react'
import { useState } from 'react'
import { appIcons } from '../components/icons'
import { Empty, IconTile, LevelBadge, Modal, PageHeading, Sources } from '../components/ui'
import { modulesById } from '../data/curriculum'
import { features } from '../data/features'
import { rolesById } from '../data/roles'
import { apps, levels, useCases, type Feature } from '../data/types'

export function Features({ featureId }: { featureId?: string }) {
  const [query, setQuery] = useState('')
  const [app, setApp] = useState('')
  const [level, setLevel] = useState('')
  const [useCase, setUseCase] = useState('')
  const [selected, setSelected] = useState<Feature | null>(null)
  const open = selected ?? features.find(feature => feature.id === featureId)
  const search = query.trim().toLowerCase()
  const results = features.filter(feature => (!app || feature.app === app)
    && (!level || feature.level === level)
    && (!useCase || feature.useCase === useCase)
    && `${feature.title} ${feature.description} ${feature.app} ${feature.useCase}`.toLowerCase().includes(search))

  function reset() { setQuery(''); setApp(''); setLevel(''); setUseCase('') }
  function close() {
    setSelected(null)
    if (featureId && window.location.hash === `#/features/${featureId}`) window.location.hash = '/features'
  }

  return <div className="container page">
    <PageHeading title="Feature explorer" description="Find the right Copilot capability for your task, see what access you need and try it in a role-based lesson." />
    <div className="filter-bar panel">
      <label className="field search-field"><span>Search features</span><span className="search-input"><Search size={18} aria-hidden="true" /><input value={query} type="search" onChange={event => setQuery(event.target.value)} placeholder="Search features…" /></span></label>
      <label className="field">App<select value={app} onChange={event => setApp(event.target.value)}><option value="">All apps</option>{apps.map(option => <option key={option}>{option}</option>)}</select></label>
      <label className="field">Skill level<select value={level} onChange={event => setLevel(event.target.value)}><option value="">All levels</option>{levels.map(option => <option key={option}>{option}</option>)}</select></label>
      <label className="field">Use case<select value={useCase} onChange={event => setUseCase(event.target.value)}><option value="">All use cases</option>{useCases.map(option => <option key={option}>{option}</option>)}</select></label>
    </div>
    <div className="results-bar"><p role="status">{results.length} {results.length === 1 ? 'feature' : 'features'}</p>{(query || app || level || useCase) && <button className="text-link" type="button" onClick={reset}>Clear filters</button>}</div>
    {results.length ? <div className="feature-grid">{results.map(feature => <button key={feature.id} type="button" className="feature-card panel" aria-label={feature.title} onClick={() => setSelected(feature)}>
      <span className="feature-top"><IconTile icon={appIcons[feature.app]} /><LevelBadge level={feature.level} /></span>
      <span className="feature-app">{feature.app}</span><strong>{feature.title}</strong><span className="feature-description">{feature.description}</span>
      <span className="feature-foot"><span className="chip">{feature.useCase}</span><ArrowRight size={19} aria-hidden="true" /></span>
    </button>)}</div> : <Empty title="No matching features" description="Try another search or clear the filters."><button className="button button-secondary" type="button" onClick={reset}>Clear filters</button></Empty>}
    {open && <Modal title={open.title} onClose={close} drawer>
      <div className="drawer-tags"><span className="chip">{open.app}</span><LevelBadge level={open.level} /><span className="chip">{open.useCase}</span></div>
      <p className="drawer-description">{open.description}</p>
      <section className="drawer-section"><h3>How to use it</h3><ol className="steps">{open.workflow.map((step, index) => <li key={step}><span aria-hidden="true">{index + 1}</span><p>{step}</p></li>)}</ol></section>
      <section className="drawer-section prerequisite"><h3>Licensing and availability</h3><p>{open.prerequisites}</p></section>
      <section className="drawer-section"><h3>Try it in a lesson</h3><div className="lesson-list panel">{open.moduleIds.map(id => {
        const lesson = modulesById.get(id)
        return lesson && <a className="lesson-row" key={id} href={`#/lesson/${id}`} onClick={() => setSelected(null)}><div><strong>{lesson.title}</strong><span>{lesson.app === 'Cowork' ? 'Cowork training' : rolesById.get(lesson.roleId)?.name}</span></div><ArrowRight size={18} aria-hidden="true" /></a>
      })}</div></section>
      {open.app === 'Cowork' && <a className="button button-primary" href="#/cowork">View Cowork training <ArrowRight size={16} aria-hidden="true" /></a>}
      <Sources sources={open.sources} />
    </Modal>}
  </div>
}
