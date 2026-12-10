import { useEffect, useEffectEvent, useState, useSyncExternalStore } from 'react'
import { Shell } from './components/Shell'
import { RoleCatalogue } from './components/RoleCatalogue'
import { Empty, PageHeading } from './components/ui'
import { modulesById } from './data/curriculum'
import { rolesById, type BusinessFunctionFilter } from './data/roles'
import type { RoleId } from './data/types'
import { useAcademy } from './state/AcademyContext'
import { AccessView } from './views/Access'
import { CapstonesView } from './views/Capstones'
import { CoworkView } from './views/Cowork'
import { CoworkLabView } from './views/CoworkLab'
import { DrillsView } from './views/Drills'
import { Features } from './views/Features'
import { Home } from './views/Home'
import { HelpView } from './views/Help'
import { Lesson } from './views/Lesson'
import { Pathway } from './views/Pathway'
import { PilotStart } from './views/PilotStart'
import { PracticePacksView, PracticeView } from './views/Practice'
import { ProgressView } from './views/Progress'
import { Prompts } from './views/Prompts'
import { QuickStarts } from './views/QuickStarts'
import { ReviewView } from './views/Review'

function subscribe(listener: () => void) {
  window.addEventListener('hashchange', listener)
  return () => window.removeEventListener('hashchange', listener)
}

const readHash = () => window.location.hash.slice(1) || '/'

export function App() {
  const hash = useSyncExternalStore(subscribe, readHash)
  const [roleQuery, setRoleQuery] = useState('')
  const [businessFunction, setBusinessFunction] = useState<BusinessFunctionFilter>('all')
  const catalogueProps = { query: roleQuery, onQueryChange: setRoleQuery, businessFunction, onBusinessFunctionChange: setBusinessFunction }
  const { progress, selectRole } = useAcademy()
  const [, page, id, mode] = hash.split('/')
  const lesson = page === 'lesson' ? modulesById.get(id) : undefined
  const role = page === 'path' ? rolesById.get(id as RoleId) : undefined
  const destinationRole = role?.id ?? (lesson?.app !== 'Cowork' ? lesson?.roleId : undefined)
  const section = ['roles', 'path', 'lesson', 'cowork'].includes(page) ? 'learn'
    : ['start', 'practice-packs', 'quick-starts', 'access', 'capstones', 'drills', 'review', 'cowork-lab'].includes(page) ? 'practice' : page

  const activateDestination = useEffectEvent((roleId: RoleId) => {
    if (progress.activeRoleId !== roleId) selectRole(roleId)
  })

  useEffect(() => {
    if (destinationRole) activateDestination(destinationRole)
  }, [hash, destinationRole])

  useEffect(() => {
    const heading = document.querySelector('main h1')?.textContent
    document.title = section && heading ? `${heading} | Sherweb Copilot Academy` : 'Sherweb Copilot Academy'
    window.scrollTo(0, 0)
    if (page) document.getElementById('main')?.focus({ preventScroll: true })
  }, [hash, page, section])

  let content = <div className="container page"><Empty title="Page unavailable" description="Choose a learning path to continue."><a className="button button-primary" href="#/roles">View learning paths</a></Empty></div>
  if (hash === '/') content = <Home {...catalogueProps} />
  if (page === 'roles') content = <div className="container page">
    <PageHeading title="Learning paths" description="Browse by business function or search by task to find Copilot lessons for your daily work." />
    <RoleCatalogue {...catalogueProps} />
  </div>
  if (role) content = <Pathway role={role} />
  if (lesson) content = <Lesson key={lesson.id} lesson={lesson} />
  if (page === 'features') content = <Features key={hash} featureId={id} />
  if (page === 'start') content = <PilotStart key={hash} taskId={id} modeId={mode} />
  if (page === 'help') content = <HelpView />
  if (page === 'prompts') content = <Prompts />
  if (page === 'progress') content = <ProgressView />
  if (page === 'practice') content = <PracticeView />
  if (page === 'cowork') content = <CoworkView />
  if (page === 'cowork-lab') content = <CoworkLabView />
  if (page === 'practice-packs') content = <PracticePacksView key={hash} roleId={rolesById.get(id as RoleId)?.id} />
  if (page === 'access') content = <AccessView />
  if (page === 'quick-starts') content = <QuickStarts taskId={id} />
  if (page === 'capstones') content = <CapstonesView key={hash} roleId={rolesById.get(id as RoleId)?.id} />
  if (page === 'drills') content = <DrillsView drillId={id} />
  if (page === 'review') content = <ReviewView />

  return <Shell section={section}>{content}</Shell>
}
