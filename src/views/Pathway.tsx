import { ArrowRight, Award, BookOpen, CheckCircle2, ChevronRight, Download, GraduationCap, KeyRound, Layers3, ListChecks, Trophy } from 'lucide-react'
import { levelDetails, roleModules } from '../data/curriculum'
import { coworkModules } from '../data/cowork'
import { missingTools } from '../data/access'
import type { Role } from '../data/roles'
import { levels } from '../data/types'
import { roleIcons } from '../components/icons'
import { Completed, Duration, IconTile, ProgressBar } from '../components/ui'
import { useAcademy } from '../state/AcademyContext'
import { percentage } from '../state/progress'

const tierIcons = [BookOpen, Layers3, GraduationCap]

export function Pathway({ role }: { role: Role }) {
  const { progress } = useAcademy()
  const lessons = roleModules(role.id)
  const coworkLesson = coworkModules.find(lesson => lesson.roleId === role.id)
  const completed = lessons.filter(lesson => progress.completedModuleIds.includes(lesson.id)).length
  const remaining = lessons.filter(lesson => !progress.completedModuleIds.includes(lesson.id))
  const available = progress.access
  const next = (available && remaining.find(lesson => !missingTools(lesson, available).length)) || remaining[0]
  const value = percentage(completed, lessons.length)

  return <div className="container page pathway-page">
    <div className="breadcrumbs"><a className="text-link" href="#/roles">Learning paths</a><ChevronRight size={14} aria-hidden="true" /><span>{role.name}</span></div>
    <section className="path-intro panel" aria-labelledby="path-title">
      <div><IconTile icon={roleIcons[role.id]} /><h1 id="path-title">{role.name}</h1><p>{role.description}</p><span className="meta"><BookOpen size={17} aria-hidden="true" /> {lessons.length} lessons</span><span className="meta path-time"><Duration minutes={lessons.reduce((total, lesson) => total + lesson.minutes, 0)} /></span></div>
      <div className="path-progress">
        <strong><span>Your path progress</span><span>{value}%</span></strong>
        <ProgressBar value={value} label={`${role.name} progress`} />
        <p>{completed} of {lessons.length} lessons complete</p>
        <a className="button button-primary" href={next ? `#/lesson/${next.id}` : '#/progress'}>{next ? completed ? 'Continue learning' : 'Start learning' : 'View certificate'} <ArrowRight size={17} /></a>
      </div>
    </section>
    <div className="path-tools" aria-label="Practice and access">
      <a className="resource panel" href={`#/practice-packs/${role.id}`}><IconTile icon={Download} /><span><strong>Practice pack</strong><small>Download fictional files for this role.</small></span><ArrowRight size={18} aria-hidden="true" /></a>
      <a className="resource panel" href={`#/capstones/${role.id}`}><IconTile icon={Award} /><span><strong>Role capstone</strong><small>{progress.capstones[role.id]?.completedAt ? 'Completed' : 'Apply your skills to one assignment.'}</small></span><ArrowRight size={18} aria-hidden="true" /></a>
      <a className="resource panel" href="#/access"><IconTile icon={KeyRound} /><span><strong>Copilot access</strong><small>See which lessons match your tools.</small></span><ArrowRight size={18} aria-hidden="true" /></a>
    </div>
    <div className="tier-list">{levels.map((level, index) => <section className="tier" key={level} aria-labelledby={`tier-${level}`}>
      <div className="tier-heading">
        <IconTile icon={tierIcons[index]} />
        <div><span>{level}</span><h2 id={`tier-${level}`}>{levelDetails[level].title}</h2><p>{levelDetails[level].description}</p></div>
        {progress.earnedBadges[role.id]?.includes(level) && <span className="complete-marker"><Trophy size={16} /> Badge earned</span>}
      </div>
      <div className="lesson-list panel">{lessons.filter(lesson => lesson.level === level).map(lesson => {
        const isComplete = progress.completedModuleIds.includes(lesson.id)
        const access = progress.access === null ? null : missingTools(lesson, progress.access)
        return <a href={`#/lesson/${lesson.id}`} className="lesson-row" key={lesson.id}>
          {isComplete ? <CheckCircle2 size={21} className="row-check" aria-hidden="true" /> : <span className="row-circle" aria-hidden="true" />}
          <div><strong>{lesson.title}</strong><span>{lesson.app} · {lesson.minutes} min</span></div>
          {isComplete && <Completed />}
          {!isComplete && access !== null && <span className="chip path-access-chip">{access.length ? 'Practice option' : 'Tool match'}</span>}
          <ArrowRight className="row-arrow" size={19} aria-hidden="true" />
        </a>
      })}</div>
    </section>)}</div>
    {coworkLesson && <a className="resource panel cowork-entry" href={`#/lesson/${coworkLesson.id}`}>
      <IconTile icon={ListChecks} /><span><strong>{coworkLesson.title}</strong><small>Optional Cowork training · {coworkLesson.minutes} min</small></span><ArrowRight size={19} aria-hidden="true" />
    </a>}
  </div>
}
