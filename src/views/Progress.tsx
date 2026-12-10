import { ArrowRight, Award, BookOpen, CheckCircle2, ChevronRight, ClipboardCheck, Download, FileUp, Layers3, LockKeyhole, Printer, ShieldCheck, Trash2 } from 'lucide-react'
import { useRef, useState, type ChangeEvent } from 'react'
import certificateLogo from '../assets/sherweb-logo.png?inline'
import { IconTile, LevelBadge, Modal, PageHeading, ProgressBar } from '../components/ui'
import { levelDetails, modules, roleModules } from '../data/curriculum'
import { coworkModules } from '../data/cowork'
import { roles, rolesById } from '../data/roles'
import { levels } from '../data/types'
import { useAcademy } from '../state/AcademyContext'
import { parseProgress, percentage, progressBackupMaxBytes, type Progress } from '../state/progress'
import './progress.css'

interface CertificateDetails {
  name: string
  pathway: string
  date: string
}

const certificateNote = 'This record reflects completion of the academy’s lesson checks in this browser. The learner supplies the name. Identity and practical proficiency have not been verified.'

const certificateStyles = `
  .academy-certificate, .academy-certificate * { box-sizing: border-box; }
  .academy-certificate {
    color: #072a4a;
    background: #fff;
    width: 100%;
    margin: 0 auto;
    padding: clamp(1.1rem, 4vw, 2.6rem);
    border: 3px solid #0061aa;
    border-radius: .25rem;
    text-align: center;
    font-family: "Montserrat Variable", Montserrat, "Segoe UI", Arial, sans-serif;
    overflow-wrap: anywhere;
  }
  .certificate-inner {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    min-height: 20rem;
    padding: clamp(1rem, 4vw, 2.5rem) .8rem;
    border: 1px solid #b9ddf5;
  }
  .certificate-logo { display: block; width: 10rem; max-width: 82%; height: auto; margin: 0 auto 1.5rem; }
  .certificate-title {
    margin: 0 0 .8rem;
    color: #0061aa;
    font-size: clamp(1.2rem, 4vw, 2.25rem);
    font-weight: 720;
    line-height: 1.12;
  }
  .certificate-text { color: #344c62; margin: .3rem 0; font-size: .95rem; line-height: 1.5; }
  .certificate-name { margin: .45rem 0 .8rem; font-size: clamp(1.6rem, 5vw, 3.05rem); font-weight: 740; line-height: 1.1; }
  .certificate-pathway { display: block; color: #072a4a; font-size: 1.05rem; }
  .certificate-date { margin-top: 1.15rem; color: #344c62; font-size: .88rem; }
  .certificate-note { max-width: 60ch; margin-top: .7rem; color: #344c62; font-size: .78rem; line-height: 1.4; }
  @page { size: A4 landscape; margin: 12mm; }
  @media print {
    .academy-certificate { width: 100%; padding: 9mm; break-inside: avoid; print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .certificate-inner { min-height: 148mm; padding: 12mm 10mm; }
    .certificate-title { font-size: 26pt; }
    .certificate-name { font-size: 34pt; }
  }
`

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[character] ?? character)
}

function download(filename: string, data: string, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  document.body.append(anchor)
  anchor.click()
  anchor.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function downloadCertificate({ name, pathway, date }: CertificateDetails) {
  download('sherweb-copilot-certificate-of-completion.html', `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Sherweb Copilot Academy Certificate of completion</title>
  <style>
    body { margin: clamp(12px, 4vw, 48px); background: #f0f8ff; }
    main { max-width: 940px; margin: 0 auto; }
    @media print { body { margin: 0; background: white; } main { max-width: none; } }
    ${certificateStyles}
  </style>
</head>
<body>
  <main>
    <article class="academy-certificate">
      <div class="certificate-inner">
        <img class="certificate-logo" src="${escapeHtml(certificateLogo)}" alt="Sherweb">
        <h1 class="certificate-title">Certificate of completion</h1>
        <p class="certificate-text">Issued for self-paced learning</p>
        <p class="certificate-name">${escapeHtml(name)}</p>
        <p class="certificate-text">for completing the Microsoft 365 Copilot learning path
          <strong class="certificate-pathway">${escapeHtml(pathway)}</strong>
        </p>
        ${date ? `<p class="certificate-date">${escapeHtml(date)}</p>` : ''}
        <p class="certificate-note">${escapeHtml(certificateNote)}</p>
      </div>
    </article>
  </main>
</body>
</html>
`, 'text/html;charset=utf-8')
}

type Confirmation = { kind: 'reset' } | { kind: 'import'; progress: Progress; filename: string }

export function ProgressView() {
  const { progress, unreadableProgress, selectRole, setCertificateName, importProgress, resetProgress, notify } = useAcademy()
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null)
  const [importError, setImportError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)
  const activeRole = progress.activeRoleId ? rolesById.get(progress.activeRoleId) : undefined
  const lessons = activeRole ? roleModules(activeRole.id) : []
  const completed = new Set(modules.filter(lesson => progress.completedModuleIds.includes(lesson.id) && progress.quizScores[lesson.id]?.best === 100).map(lesson => lesson.id))
  const coworkLessonsComplete = coworkModules.filter(lesson => progress.completedModuleIds.includes(lesson.id)).length
  const completedLessons = lessons.filter(lesson => completed.has(lesson.id))
  const remaining = lessons.find(lesson => !completed.has(lesson.id))
  const roleCompletion = percentage(completedLessons.length, lessons.length)
  const unlocked = lessons.length > 0 && completedLessons.length === lessons.length
  const completionDates = completedLessons.map(lesson => Date.parse(progress.completedAt[lesson.id] ?? ''))
  const date = unlocked && completionDates.every(Number.isFinite)
    ? new Intl.DateTimeFormat('en-GB', { dateStyle: 'long' }).format(Math.max(...completionDates))
    : ''
  const name = progress.certificateName.trim()
  const certificate = activeRole && unlocked ? { name, pathway: activeRole.name, date } : null

  async function selectBackup(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0]
    event.currentTarget.value = ''
    if (!file) return
    setImportError('')

    if (file.size > progressBackupMaxBytes) {
      setImportError('This file is too large. Choose a progress backup exported from the academy.')
      return
    }

    try {
      const backup = parseProgress((await file.text()).replace(/^\uFEFF/u, ''))
      setConfirmation({ kind: 'import', progress: backup, filename: file.name })
    } catch (error) {
      setImportError(error instanceof SyntaxError
        ? 'This file contains invalid JSON. Choose a progress backup exported from the academy.'
        : error instanceof Error && (error.message.startsWith('Expected a version') || error.message.startsWith('This backup has'))
          ? error.message
          : 'The progress backup could not be read. Choose the file again.')
    }
  }

  function confirmChange() {
    if (confirmation?.kind === 'reset') resetProgress()
    if (confirmation?.kind === 'import') importProgress(confirmation.progress)
    setConfirmation(null)
    setImportError('')
  }

  return <div className="container page progress-page">
    <PageHeading title="My progress" description="See what you’ve completed, earn badges and get your learning certificate." />

    {unreadableProgress !== null && <section className="panel learner-panel" aria-labelledby="progress-recovery-title">
      <div className="progress-panel-heading"><IconTile icon={ShieldCheck} /><div><h2 id="progress-recovery-title">Recover your saved progress</h2><p>Download the original saved record to keep a copy. You can then import a supported progress backup or start fresh. Export any work in this tab before replacing the saved record.</p></div></div>
      <div className="learner-actions">
        <button type="button" className="button button-primary" onClick={() => download('sherweb-copilot-original-saved-progress.txt', unreadableProgress, 'text/plain;charset=utf-8')}><Download size={16} /> Download original saved record</button>
        <button type="button" className="button button-secondary" onClick={() => fileInput.current?.click()}>Choose a progress backup</button>
        <button type="button" className="button button-secondary" onClick={() => setConfirmation({ kind: 'reset' })}>Start fresh</button>
      </div>
      <p className="progress-next">The original record can include private text. Keep it somewhere safe.</p>
    </section>}

    <section className="progress-summary" aria-label="Progress overview">
      <div className="panel progress-overview-card">
        <div className="progress-card-heading"><IconTile icon={BookOpen} /><h2>My learning path</h2></div>
        <label className="field progress-path-field">
          <span>Learning path</span>
          <select value={activeRole?.id ?? ''} onChange={event => {
            const role = roles.find(candidate => candidate.id === event.target.value)
            if (role) selectRole(role.id)
          }}>
            <option value="" disabled>Choose your role</option>
            {roles.map(role => <option value={role.id} key={role.id}>{role.name}</option>)}
          </select>
        </label>
        {activeRole && <>
          <div className="progress-value"><strong>{roleCompletion}%</strong><span>{completedLessons.length} of {lessons.length} lessons complete</span></div>
          <ProgressBar value={roleCompletion} label="Learning path completion" />
          <div className="progress-card-actions">
            {remaining && <a className="button button-primary" href={`#/lesson/${remaining.id}`}>{completedLessons.length ? 'Continue learning' : 'Start learning'} <ArrowRight size={17} aria-hidden="true" /></a>}
            <a className="text-link" href={`#/path/${activeRole.id}`}>View all lessons <ChevronRight size={16} aria-hidden="true" /></a>
          </div>
          {remaining && <p className="progress-next">Next lesson · {remaining.title}</p>}
        </>}
      </div>
      <div className="panel progress-overview-card progress-mastery-card">
        <div className="progress-card-heading"><IconTile icon={Layers3} /><h2>Academy completion</h2></div>
        <div className="progress-value"><strong>{progress.masteryPercentage}%</strong><span>{completed.size} of {modules.length} role lessons complete</span></div>
        <ProgressBar value={progress.masteryPercentage} label="Academy completion" />
      </div>
    </section>

    <section className="panel learner-panel" aria-labelledby="practice-progress-title">
      <div className="progress-panel-heading"><IconTile icon={ClipboardCheck} /><div>
        <h2 id="practice-progress-title">Practice progress</h2>
        <p>{Object.values(progress.capstones).filter(item => item.completedAt).length} capstones complete · {Object.values(progress.drillScores).filter(score => score.best === 100).length} verification drills passed · {Object.values(progress.reviewQueue).filter(item => Date.parse(item.dueAt) <= Date.now()).length} reviews due</p>
        <p>{coworkLessonsComplete} of {coworkModules.length} Cowork lessons complete · {progress.coworkLabComplete ? 'Cowork lab complete' : 'Cowork lab pending'}</p>
      </div></div>
      <div className="learner-actions"><a className="button button-secondary" href="#/review">Open review queue</a><a className="text-link" href="#/practice">Browse practice</a><a className="text-link" href="#/cowork">View Cowork progress</a></div>
    </section>

    {activeRole && <section className="progress-levels" aria-labelledby="progress-levels-title">
      <h2 id="progress-levels-title">Levels and badges</h2>
      <div className="progress-tier-grid">
        {levels.map(level => {
          const tierLessons = lessons.filter(lesson => lesson.level === level)
          const count = tierLessons.filter(lesson => completed.has(lesson.id)).length
          const earned = progress.earnedBadges[activeRole.id]?.includes(level)
          return <article className="panel progress-tier" key={level}>
            <div className="progress-tier-heading">
              <LevelBadge level={level} />
              {earned && <span className="progress-award" role="img" aria-label={`${level} badge earned`}><Award size={15} aria-hidden="true" /> Badge earned</span>}
            </div>
            <h3>{levelDetails[level].title}</h3>
            <div className="progress-tier-count"><span>{count} of {tierLessons.length} complete</span><strong>{percentage(count, tierLessons.length)}%</strong></div>
            <ProgressBar value={percentage(count, tierLessons.length)} label={`${level} completion`} />
            <ul className="progress-module-list">
              {tierLessons.map(lesson => <li key={lesson.id}>
                <a className="text-link" href={`#/lesson/${lesson.id}`}>
                  {completed.has(lesson.id) ? <CheckCircle2 size={15} aria-hidden="true" /> : <BookOpen size={15} aria-hidden="true" />}
                  <span>{lesson.title}{completed.has(lesson.id) && <span className="sr-only">, complete</span>}</span>
                </a>
              </li>)}
            </ul>
          </article>
        })}
      </div>
    </section>}

    <section className={`panel certificate-panel${certificate ? ' certificate-panel-unlocked' : ''}`} aria-labelledby="certificate-heading">
      <div className="progress-panel-heading">
        <IconTile icon={certificate ? Award : LockKeyhole} />
        <div>
          <h2 id="certificate-heading">Sherweb Copilot Academy certificate of completion</h2>
          <p>{certificate ? `You completed the ${certificate.pathway} learning path.` : 'Complete every lesson in this learning path to unlock your certificate.'}</p>
        </div>
      </div>

      {certificate && <>
        <div className="certificate-actions">
          <label className="field">
            <span>Name on certificate</span>
            <input type="text" value={progress.certificateName} maxLength={90} autoComplete="name" onChange={event => setCertificateName(event.target.value)} />
          </label>
          <button type="button" className="button button-primary" disabled={!name} onClick={() => window.print()}><Printer size={17} aria-hidden="true" /> Print certificate</button>
          <button type="button" className="button button-secondary" disabled={!name} onClick={() => downloadCertificate(certificate)}><Download size={17} aria-hidden="true" /> Download certificate</button>
        </div>
        {name && <>
          <style>{certificateStyles}</style>
          <article className="academy-certificate" id="academy-certificate" aria-label="Certificate preview">
            <div className="certificate-inner">
              <img className="certificate-logo" src={certificateLogo} alt="Sherweb" />
              <h3 className="certificate-title">Certificate of completion</h3>
              <p className="certificate-text">Issued for self-paced learning</p>
              <p className="certificate-name">{name}</p>
              <p className="certificate-text">for completing the Microsoft 365 Copilot learning path
                <strong className="certificate-pathway">{certificate.pathway}</strong>
              </p>
              {date && <p className="certificate-date">{date}</p>}
              <p className="certificate-note">{certificateNote}</p>
            </div>
          </article>
        </>}
      </>}
    </section>

    <section className="panel progress-backup" aria-labelledby="backup-heading">
      <div className="progress-panel-heading">
        <IconTile icon={ShieldCheck} />
        <div><h2 id="backup-heading">Manage local progress</h2><p>Your backup includes saved drafts, prompt collections, capstone notes and your certificate name. Clipboard activity saves a date and count. Prompt text stays out of new records unless you choose to remember it.</p></div>
      </div>
      <div className="progress-backup-actions">
        <button className="button button-secondary" type="button" onClick={() => {
          download('sherweb-copilot-academy-progress.json', JSON.stringify(progress, null, 2), 'application/json;charset=utf-8')
          notify('Progress exported')
        }}><Download size={17} aria-hidden="true" /> Export progress</button>
        <button className="button button-secondary" type="button" onClick={() => {
          setImportError('')
          fileInput.current?.click()
        }}><FileUp size={17} aria-hidden="true" /> Import progress</button>
        <input ref={fileInput} type="file" accept=".json,application/json" aria-label="Progress backup file" onChange={selectBackup} hidden />
        <button className="button button-secondary progress-reset" type="button" onClick={() => setConfirmation({ kind: 'reset' })}><Trash2 size={17} aria-hidden="true" /> Reset progress</button>
      </div>
      {importError && <p className="progress-error" role="alert">{importError}</p>}
    </section>

    {confirmation && <Modal title={confirmation.kind === 'reset' ? 'Reset saved progress?' : 'Replace saved progress?'} onClose={() => setConfirmation(null)}>
      <p className="progress-confirmation-copy">{confirmation.kind === 'reset'
        ? 'This clears your learning progress, practice activity, prompts, capstone notes, certificate name and preferences from this browser.'
        : <>This will replace your current progress and preferences with the contents of <strong>{confirmation.filename}</strong>.</>}
      </p>
      <div className="progress-confirmation-actions">
        <button type="button" className="button button-secondary" onClick={() => setConfirmation(null)}>Cancel</button>
        <button type="button" className="button button-primary" onClick={confirmChange}>{confirmation.kind === 'reset' ? 'Reset progress' : 'Replace progress'}</button>
      </div>
    </Modal>}
  </div>
}
