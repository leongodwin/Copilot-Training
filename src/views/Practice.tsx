import { ArrowRight, Award, CalendarClock, ClipboardCheck, Download, KeyRound, ListChecks, Zap } from 'lucide-react'
import { useState } from 'react'
import { PracticePack } from '../components/PracticePack'
import { IconTile, PageHeading } from '../components/ui'
import { roles, rolesById } from '../data/roles'
import type { RoleId } from '../data/types'
import { useAcademy } from '../state/AcademyContext'

export function PracticeView() {
  const { progress } = useAcademy()
  const due = Object.values(progress.reviewQueue).filter(item => Date.parse(item.dueAt) <= Date.now()).length
  const resources = [
    { href: '#/quick-starts', icon: Zap, name: 'Quick starts', description: 'Follow a five-minute workflow for a task you need to do today.' },
    { href: '#/cowork', icon: ListChecks, name: 'Cowork training', description: 'Delegate a task, review its plan and practise handling approvals and metered usage.' },
    { href: '#/practice-packs', icon: Download, name: 'Practice packs', description: 'Download fictional workbooks, briefs and transcripts with worked examples.' },
    { href: '#/access', icon: KeyRound, name: 'Your Copilot access', description: 'Find lessons that match the Copilot tools you can open at work.' },
    { href: '#/capstones', icon: Award, name: 'Role capstones', description: 'Combine skills across apps and check a finished work sample against a rubric.' },
    { href: '#/drills', icon: ClipboardCheck, name: 'Verification drills', description: 'Review sample Copilot outputs and practise spotting issues before you act.' },
    { href: '#/review', icon: CalendarClock, name: 'Review queue', description: 'Revisit missed topics with a different scenario.', note: due ? `${due} due now` : undefined },
  ]

  return <div className="container page learner-page">
    <PageHeading title="Practice" description="Try a workflow, work with sample files or check how well you can apply what you’ve learned." />
    <div className="feature-grid">{resources.map(resource => <a className="feature-card panel learner-resource" href={resource.href} key={resource.href}>
      <div className="feature-top"><IconTile icon={resource.icon} />{resource.note && <span className="chip">{resource.note}</span>}</div>
      <strong>{resource.name}</strong><span className="feature-description">{resource.description}</span>
      <div className="feature-foot"><ArrowRight size={18} aria-hidden="true" /></div>
    </a>)}</div>
  </div>
}

export function PracticePacksView({ roleId }: { roleId?: RoleId }) {
  const { progress } = useAcademy()
  const [selected, setSelected] = useState<RoleId>(roleId ?? progress.activeRoleId ?? 'leadership')

  return <div className="container page learner-page">
    <PageHeading title="Practice packs" description="Pick a role and use the fictional files to practise the same workflows taught in the academy." back={{ href: '#/practice', label: 'Practice' }} />
    <div className="panel learner-panel access-next">
      <label className="field">Practice pack role<select value={selected} onChange={event => {
        const role = rolesById.get(event.target.value as RoleId)
        if (role) setSelected(role.id)
      }}>{roles.map(role => <option value={role.id} key={role.id}>{role.name}</option>)}</select></label>
      <a className="text-link" href={`#/path/${selected}`}>View learning path <ArrowRight size={16} /></a>
    </div>
    <div className="learner-subsection"><PracticePack roleId={selected} /></div>
  </div>
}
