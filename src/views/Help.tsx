import { ArrowRight, Copy, ExternalLink, KeyRound, LifeBuoy, LockKeyhole } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { copyText } from '../components/PromptCard'
import { IconTile, PageHeading } from '../components/ui'
import './help.css'

type IssueType = 'academy' | 'copilot'

export function HelpView() {
  const [issue, setIssue] = useState<IssueType>('academy')
  const [page, setPage] = useState('')
  const [client, setClient] = useState('')
  const [details, setDetails] = useState('')
  const [status, setStatus] = useState('')
  const issueId = useId()
  const report = useRef<HTMLTextAreaElement>(null)
  const note = [
    issue === 'academy' ? 'Copilot Academy website issue' : 'Microsoft Copilot access or licence issue',
    '',
    'Page or lesson',
    page.trim() || '[Add the page or lesson title]',
    '',
    'Browser or Microsoft app',
    client.trim() || '[Add the browser or app and version, if known]',
    '',
    'What happened',
    details.trim() || '[Add the action, the expected result and what happened instead]',
  ].join('\n')

  async function copyNote() {
    if (await copyText(note)) {
      setStatus('Support note copied. Review it before you share it.')
    } else {
      setStatus('Clipboard unavailable. The support note is selected for manual copying.')
      report.current?.focus()
      report.current?.select()
    }
  }

  return <div className="container page help-page">
    <PageHeading title="Help and support" description="Find help with the academy or Microsoft Copilot at work. This edition uses UK English. Financial examples may use pounds sterling (GBP) and UK VAT." />

    <div className="help-grid">
      <section className="panel help-card" aria-labelledby="help-academy-title">
        <IconTile icon={LifeBuoy} />
        <div>
          <h2 id="help-academy-title">The academy website</h2>
          <p>For problems with a lesson, download or quiz, use the support contact in your invitation. If you received a forwarded link, ask your IT team who provides your training support.</p>
          <p>Open the academy directly in your usual browser. For missing progress, check that you’re using the same web address and browser profile.</p>
          <a className="text-link" href="https://www.sherweb.com/about/contact-us" rel="noreferrer">Sherweb general enquiries <ExternalLink size={15} aria-hidden="true" /></a>
        </div>
      </section>
      <section className="panel help-card" aria-labelledby="help-copilot-title">
        <IconTile icon={KeyRound} />
        <div>
          <h2 id="help-copilot-title">Copilot access at work</h2>
          <p>If Copilot is missing in a Microsoft app, a file is unavailable or a licence message appears, ask your organisation’s IT team or the IT support provider it uses to check your access.</p>
          <p>You can open the academy without signing in. To use Microsoft Copilot for work, sign in to Microsoft with your work account. Features depend on your licence, app and organisation’s settings.</p>
          <a className="text-link" href="#/access">Find lessons for the tools you can use <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
      </section>
    </div>

    <section className="panel help-report" aria-labelledby="help-report-title">
      <h2 id="help-report-title">Prepare a support note</h2>
      <p>Add only details your support contact needs. Leave out names, work email addresses, passwords, private links, prompt text and customer information.</p>
      <div className="help-grid help-fields">
        <div className="field">
          <label htmlFor={issueId}>Issue type</label>
          <select id={issueId} value={issue} onChange={event => { setIssue(event.target.value as IssueType); setStatus('') }}>
            <option value="academy">Academy website</option>
            <option value="copilot">Microsoft Copilot access or licence</option>
          </select>
        </div>
        <label className="field">Page or lesson
          <input type="text" value={page} maxLength={120} onChange={event => { setPage(event.target.value); setStatus('') }} />
        </label>
        <label className="field">Browser or Microsoft app
          <input type="text" value={client} maxLength={120} onChange={event => { setClient(event.target.value); setStatus('') }} />
        </label>
        <label className="field">What happened
          <textarea value={details} maxLength={500} rows={3} onChange={event => { setDetails(event.target.value); setStatus('') }} placeholder="What you tried, what you expected and what happened instead" />
        </label>
      </div>
      <label className="field">Support note
        <textarea ref={report} value={note} rows={8} readOnly />
      </label>
      <div className="help-actions">
        <button className="button button-primary" type="button" onClick={() => void copyNote()}>
          <Copy size={17} aria-hidden="true" /> Copy support note
        </button>
        <p role="status">{status}</p>
      </div>
      <p className="help-note">The academy keeps this note on this page until you leave it. Copy it into your usual support channel when you’re ready.</p>
    </section>

    <section className="panel help-card" aria-labelledby="help-data-title">
      <IconTile icon={LockKeyhole} />
      <div>
        <h2 id="help-data-title">Your data and progress</h2>
        <p>The academy saves your learning activity, access choices and preferences in this browser. That can include a certificate name, copied prompts, prompt collections and any capstone notes you enter.</p>
        <p>A progress backup may contain those details. Keep your backup private and use it to restore your progress on another browser. Clearing site data or resetting progress removes the saved copy from this browser.</p>
        <p>Your activity when you open Microsoft Copilot or another Microsoft app follows your organisation’s Microsoft 365 policies.</p>
        <div className="help-actions">
          <a className="text-link" href="#/progress">Manage local progress and backups <ArrowRight size={15} aria-hidden="true" /></a>
          <a className="text-link" href={`${import.meta.env.BASE_URL}THIRD-PARTY-NOTICES.txt`} target="_blank" rel="noreferrer">
            Third-party licence notices <ExternalLink size={15} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
      </div>
    </section>
  </div>
}
