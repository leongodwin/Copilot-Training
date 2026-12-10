import { ArrowUpRight, Map, Keyboard } from 'lucide-react'
import { walkthroughs } from '../data/walkthroughs'
import type { App } from '../data/types'
import './practice.css'

export function VisualWalkthrough({ app }: { app: App }) {
  const walkthrough = walkthroughs[app]

  return <section className="visual-walkthrough panel" aria-label={`${app} visual walkthrough`}>
    <details>
      <summary>
        <Map size={19} aria-hidden="true" />
        <span>Visual walkthrough</span>
      </summary>
      <div className="walkthrough-body">
        <figure className="walkthrough-figure">
          <div className="walkthrough-map" aria-hidden="true">
            {walkthrough.steps.map(({ area, label }, index) => <div key={label} className={`walkthrough-zone walkthrough-${area}`}>
              <span className="walkthrough-number">{index + 1}</span>
              <span>{label}</span>
            </div>)}
          </div>
          <figcaption>{walkthrough.surface}. This schematic shows approximate control locations.</figcaption>
        </figure>
        <ol className="walkthrough-annotations">
          {walkthrough.steps.map(({ label, instruction }, index) => <li key={label}>
            <span className="walkthrough-number" aria-hidden="true">{index + 1}</span>
            <div><strong>{label}</strong><p>{instruction}</p></div>
          </li>)}
        </ol>
        <div className="walkthrough-keyboard">
          <Keyboard size={20} aria-hidden="true" />
          <div><h3>Using a keyboard</h3><p>{walkthrough.keyboard}</p></div>
        </div>
        <p className="walkthrough-availability">Control names and locations vary by Microsoft 365 client, licence and organisation settings.</p>
        <a className="text-link" href={walkthrough.source.url} target="_blank" rel="noreferrer">
          {walkthrough.source.label}<ArrowUpRight size={14} aria-hidden="true" /><span className="sr-only"> (opens in a new tab)</span>
        </a>
      </div>
    </details>
  </section>
}
