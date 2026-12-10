import { ArrowRight, BookOpen, Search } from 'lucide-react'
import { useId, useRef } from 'react'
import { roleModules } from '../data/curriculum'
import { businessFunctions, findRoleGroups, matchesCoworkPath, roles, type BusinessFunctionFilter } from '../data/roles'
import { useAcademy } from '../state/AcademyContext'
import { CoworkEntry } from '../views/Cowork'
import { roleIcons } from './icons'
import { Empty, IconTile } from './ui'

export interface RoleCatalogueProps {
  query: string
  onQueryChange: (query: string) => void
  businessFunction: BusinessFunctionFilter
  onBusinessFunctionChange: (filter: BusinessFunctionFilter) => void
}

const functionOptions = [{ id: 'all', name: 'All roles' }, ...businessFunctions] as const

export function RoleCatalogue({ query, onQueryChange, businessFunction, onBusinessFunctionChange, embedded = false }: RoleCatalogueProps & { embedded?: boolean }) {
  const { progress } = useAcademy()
  const searchInput = useRef<HTMLInputElement>(null)
  const groupId = useId()
  const groups = findRoleGroups(query, businessFunction)
  const resultCount = groups.reduce((total, group) => total + group.roles.length, 0)
  const hasQuery = Boolean(query.trim())
  const hasFilters = hasQuery || businessFunction !== 'all'
  const showCowork = hasQuery ? matchesCoworkPath(query) : businessFunction === 'all'
  const resultText = showCowork && hasQuery
    ? `Showing ${resultCount} of ${roles.length} role paths and 1 optional path`
    : `Showing ${resultCount} of ${roles.length} learning paths`
  const GroupHeading = embedded ? 'h3' : 'h2'
  const CardHeading = embedded ? 'h4' : 'h3'

  return <div className="role-catalogue">
    <div className="role-search-panel panel">
      <div className="role-search-controls" role="search" aria-label="Find a learning path">
        <label className="field search-field role-search-field">
          <span>Search learning paths</span>
          <span className="search-input"><Search size={18} aria-hidden="true" /><input ref={searchInput} type="search" value={query} onChange={event => onQueryChange(event.target.value)} placeholder="Role, function or task" /></span>
        </label>
        {query && <button type="button" className="button button-secondary" onClick={() => { onQueryChange(''); searchInput.current?.focus() }}>Clear search</button>}
      </div>
      <div className="role-function-filters" role="group" aria-label="Filter by business function">
        {functionOptions.map(option => <button
          className="role-function-filter"
          type="button"
          key={option.id}
          aria-pressed={businessFunction === option.id}
          onClick={() => onBusinessFunctionChange(option.id)}
        >{option.name}</button>)}
      </div>
      <p className="role-results" role="status">{hasFilters ? resultText : ''}</p>
    </div>

    {showCowork && <CoworkEntry />}
    {groups.length ? <div className="role-groups">
      {groups.map(group => <section className="role-group" key={group.id} aria-labelledby={`${groupId}-${group.id}`}>
        <GroupHeading className="role-group-heading" id={`${groupId}-${group.id}`}>{group.name}</GroupHeading>
        <div className="role-grid">
          {group.roles.map(role => {
            const lessons = roleModules(role.id)
            const count = lessons.filter(lesson => progress.completedModuleIds.includes(lesson.id)).length
            return <a className="role-card panel" key={role.id} href={`#/path/${role.id}`}>
              <IconTile icon={roleIcons[role.id]} />
              <CardHeading>{role.name}</CardHeading><p>{role.description}</p>
              <div className="role-foot"><span><BookOpen size={15} aria-hidden="true" /> {count ? `${count}/${lessons.length} complete` : `${lessons.length} lessons`}</span><ArrowRight size={19} aria-hidden="true" /></div>
            </a>
          })}
        </div>
      </section>)}
    </div> : !showCowork && <Empty title="No matching learning paths" description="Choose another business function or change your search." />}
  </div>
}
