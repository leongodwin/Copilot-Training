import { ArrowRight, BookOpen, Braces, ClipboardCheck, Compass, Layers3, LockKeyhole, MessageSquare, PanelsTopLeft, Sparkles, Trophy, Users } from 'lucide-react'
import { modules, roleModules } from '../data/curriculum'
import { missingTools } from '../data/access'
import { roles, rolesById } from '../data/roles'
import { useAcademy } from '../state/AcademyContext'
import { percentage } from '../state/progress'
import { RoleCatalogue, type RoleCatalogueProps } from '../components/RoleCatalogue'
import { IconTile, ProgressBar } from '../components/ui'
import { PilotTaskCards } from './PilotStart'

function HeroGraphic() {
  return <div className="hero-art" aria-hidden="true">
    <i className="hero-orbit orbit-outer" /><i className="hero-orbit orbit-inner" />
    <i className="orbit-point point-top" /><i className="orbit-point point-right" /><i className="orbit-point point-bottom" />
    <span className="hero-art-tile art-document"><PanelsTopLeft strokeWidth={1.65} /></span>
    <span className="hero-art-tile art-chat"><MessageSquare strokeWidth={1.65} /></span>
    <span className="hero-art-tile art-layers"><Layers3 strokeWidth={1.65} /></span>
    <span className="hero-art-core"><Sparkles strokeWidth={1.45} /></span>
  </div>
}

export function Home(catalogueProps: RoleCatalogueProps) {
  const { progress } = useAcademy()
  const active = progress.activeRoleId ? rolesById.get(progress.activeRoleId) : undefined
  const activeLessons = active ? roleModules(active.id) : []
  const unfinished = activeLessons.filter(lesson => !progress.completedModuleIds.includes(lesson.id))
  const available = progress.access
  const remaining = (available && unfinished.find(lesson => !missingTools(lesson, available).length)) || unfinished[0]
  const completed = activeLessons.filter(lesson => progress.completedModuleIds.includes(lesson.id)).length
  const activePercentage = percentage(completed, activeLessons.length)

  return <div className="container home">
    <section className="hero" aria-labelledby="home-title">
      <div className="hero-copy">
        <span className="hero-label"><Sparkles size={15} aria-hidden="true" /> Microsoft 365 Copilot training</span>
        <h1 id="home-title">Put Copilot to work <em>in your role.</em></h1>
        <p>Practise everyday Microsoft 365 Copilot tasks at your own pace. The academy opens without sign-in. Copilot practice in Microsoft apps may require your work account and access from your organisation.</p>
        <div className="hero-actions">
          <a className="button button-white" href="#/start">Try a five-minute task <ArrowRight size={17} /></a>
          <a className="button button-hero-secondary" href="#/roles">Choose your learning path <ArrowRight size={17} /></a>
        </div>
      </div>
      <HeroGraphic />
    </section>

    <div className="home-meta" role="group" aria-label="Academy at a glance">
      <span><Users size={18} aria-hidden="true" /> <strong>{roles.length}</strong> role-based paths</span>
      <span><BookOpen size={18} aria-hidden="true" /> <strong>{modules.length}</strong> role lessons</span>
      <span><Trophy size={18} aria-hidden="true" /> <strong>3</strong> skill levels</span>
      <span><LockKeyhole size={17} aria-hidden="true" /> No academy sign-in</span>
    </div>

    {active && <section className="resume-panel panel" aria-labelledby="resume-title">
      <IconTile icon={BookOpen} />
      <div className="resume-copy">
        <h2 id="resume-title">Continue your learning path</h2>
        <p>{active.name} · {remaining ? `Next: ${remaining.title}` : 'Pathway complete'}</p>
        <div className="inline-progress"><ProgressBar value={activePercentage} label="Current role progress" /><strong>{activePercentage}%</strong></div>
      </div>
      <a className="button button-primary" href={remaining ? `#/lesson/${remaining.id}` : '#/progress'}>{remaining ? 'Resume learning' : 'View certificate'} <ArrowRight size={17} /></a>
    </section>}

    <section className="pilot-home" aria-labelledby="pilot-home-title">
      <div className="section-head"><div><h2 id="pilot-home-title">Start with a task</h2><p>Choose a fictional exercise to try in the academy, in Copilot Chat or in a Microsoft 365 app you can access.</p></div></div>
      <PilotTaskCards />
    </section>

    <section className="roles-section" aria-labelledby="roles-title">
      <div className="section-head"><div><h2 id="roles-title">Choose your learning path</h2><p>Pick the role closest to your day-to-day work. You can switch paths at any time.</p></div></div>
      <RoleCatalogue {...catalogueProps} embedded />
    </section>

    <div className="home-resources">
      <a className="resource panel" href="#/practice"><IconTile icon={ClipboardCheck} /><span><strong>Practice activities</strong><small>Work through quick starts, sample files and drills.</small></span><ArrowRight size={19} aria-hidden="true" /></a>
      <a className="resource panel" href="#/features"><IconTile icon={Compass} /><span><strong>Feature explorer</strong><small>Find the right Copilot tool for the task.</small></span><ArrowRight size={19} aria-hidden="true" /></a>
      <a className="resource panel" href="#/prompts"><IconTile icon={Braces} /><span><strong>Prompt library</strong><small>Adapt and save prompts for everyday work.</small></span><ArrowRight size={19} aria-hidden="true" /></a>
    </div>
  </div>
}
