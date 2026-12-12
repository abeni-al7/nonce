import { ChevronDown, FileText, Link2, MessageSquareText } from 'lucide-react'
import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { EXAMPLES, analyze, toShared } from '@nonce/core'
import { DoorList, type ListView } from './components/DoorList.tsx'
import { PagePanel, PoliciesSummary, PolicyPanel } from './components/Inputs.tsx'
import { ExplainPanel, SharePanel } from './components/Panels.tsx'
import { StrictPanel } from './components/Strict.tsx'
import { Findings, VerdictBand } from './components/Verdict.tsx'
import { load, sharedIdFromPath } from './lib/share.ts'

const FIRST = EXAMPLES[0]!
type Opened = { list: 'page' | 'attacker'; i: number } | null

function exampleFromUrl(): string | null {
  const id = new URLSearchParams(location.search).get('e')
  return EXAMPLES.some((e) => e.id === id) ? id : null
}

export function App() {
  const startId = exampleFromUrl() ?? (sharedIdFromPath(location.pathname) ? null : FIRST.id)
  const start = EXAMPLES.find((e) => e.id === startId)
  const [policy, setPolicy] = useState(start?.policy ?? '')
  const [resources, setResources] = useState(start?.resources ?? '')
  const [exampleId, setExampleId] = useState<string | null>(startId)
  const [view, setView] = useState<ListView>('written')
  const [open, setOpen] = useState<Opened>(null)
  const [litFinding, setLitFinding] = useState<number | null>(null)
  const [tab, setTab] = useState<'share' | 'explain'>('share')
  const [menu, setMenu] = useState(false)
  const [sharedId] = useState(() => sharedIdFromPath(location.pathname))
  const [loadError, setLoadError] = useState('')
  const tabsRef = useRef<HTMLElement>(null)

  // Typing stays responsive: the decisions follow the text a beat behind.
  const input = useDeferredValue(useMemo(() => ({ policy, resources }), [policy, resources]))
  const report = useMemo(() => analyze(input), [input])

  useEffect(() => {
    if (!sharedId) return
    load(sharedId)
      .then(({ doc }) => {
        setPolicy(doc.policy)
        setResources(doc.resources)
        setExampleId(null)
      })
      .catch((e: Error) => setLoadError(e.message))
  }, [sharedId])

  useEffect(() => {
    if (!menu) return
    const close = (e: MouseEvent) => !(e.target as Element).closest('.menu-wrap') && setMenu(false)
    document.addEventListener('click', close)
    return () => document.removeEventListener('click', close)
  }, [menu])

  const edited = () => {
    setExampleId(null)
    setOpen(null)
    setLitFinding(null)
  }

  const openExample = (id: string) => {
    const e = EXAMPLES.find((x) => x.id === id)!
    setPolicy(e.policy)
    setResources(e.resources)
    setExampleId(id)
    setView('written')
    setOpen(null)
    setLitFinding(null)
    setMenu(false)
    history.replaceState(null, '', `/?e=${id}`)
  }

  const citeFinding = useCallback((n: number) => {
    setLitFinding(n)
    document.getElementById(`finding-${n}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
  }, [])

  const openTab = (t: 'share' | 'explain') => {
    setTab(t)
    tabsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const example = EXAMPLES.find((e) => e.id === exampleId)
  const hasPolicy = report.policies.policies.length > 0

  return (
    <div className="app">
      <header className="topbar">
        <a className="wordmark" href="/" aria-label="Nonce home">
          <svg width="30" height="16" viewBox="0 0 30 16" aria-hidden="true">
            <rect x="1" y="3" width="28" height="10" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            <rect x="19" y="5.5" width="5" height="5" fill="currentColor" />
          </svg>
          Nonce
        </a>
        <p className="tagline">See what your Content-Security-Policy lets in</p>
        <nav className="topbar-actions" aria-label="Page actions">
          <div className="menu-wrap">
            <button type="button" className="btn btn-bar" aria-expanded={menu} aria-haspopup="true" onClick={() => setMenu((m) => !m)}>
              Examples <ChevronDown size={16} aria-hidden="true" />
            </button>
            {menu && (
              <ul className="menu" onKeyDown={(e) => e.key === 'Escape' && setMenu(false)}>
                {EXAMPLES.map((e) => (
                  <li key={e.id}>
                    <button type="button" onClick={() => openExample(e.id)} autoFocus={e.id === FIRST.id}>
                      <strong>{e.title}</strong>
                      <span>{e.story}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button type="button" className="btn btn-bar" onClick={() => openTab('share')} disabled={!hasPolicy}>
            <Link2 size={16} aria-hidden="true" /> Share
          </button>
          <button type="button" className="btn btn-bar" onClick={() => openTab('explain')} disabled={!hasPolicy}>
            <MessageSquareText size={16} aria-hidden="true" /> Explain
          </button>
        </nav>
      </header>

      <main className="work">
        {loadError && (
          <p className="form-error page-error" role="alert">
            {loadError}
          </p>
        )}
        <div className="col-left">
          <PolicyPanel
            text={policy}
            report={report}
            onText={(v) => {
              setPolicy(v)
              edited()
            }}
          />
          {example && (
            <p className="example-story">
              <FileText size={14} aria-hidden="true" /> Example site with made-up names: {example.story}
            </p>
          )}
          <PagePanel
            text={resources}
            report={report}
            onText={(v) => {
              setResources(v)
              edited()
            }}
          />
          {hasPolicy && <PoliciesSummary report={report} />}
          {hasPolicy && (
            <section className="panel tabs" ref={tabsRef} aria-label="Share and explain">
              <div className="tablist" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'share'} className={tab === 'share' ? 'is-on' : ''} onClick={() => setTab('share')}>
                  Share
                </button>
                <button type="button" role="tab" aria-selected={tab === 'explain'} className={tab === 'explain' ? 'is-on' : ''} onClick={() => setTab('explain')}>
                  Explain
                </button>
              </div>
              {tab === 'share' ? <SharePanel sharedId={sharedId} makeDoc={(title) => toShared(report, input, title)} /> : <ExplainPanel report={report} onFinding={citeFinding} />}
            </section>
          )}
        </div>
        <div className="col-right">
          {!hasPolicy ? (
            <section className="panel empty-state">
              <h2>Paste a policy to see what it lets in</h2>
              <p>
                Copy the <code>Content-Security-Policy</code> response header from your browser’s network panel, or run <code>curl -sI https://your.site</code>, and paste it on the left. Or open one of the examples.
              </p>
            </section>
          ) : (
            <>
              <VerdictBand report={report} />
              <DoorList
                report={report}
                view={view}
                onView={(v) => {
                  setView(v)
                  setOpen(null)
                }}
                open={open}
                onOpen={setOpen}
              />
              <Findings findings={report.findings} lit={litFinding} />
              <StrictPanel
                report={report}
                onShow={() => {
                  setView('strict')
                  setOpen(null)
                  document.getElementById('door')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }}
              />
            </>
          )}
        </div>
      </main>
      <footer className="footer">
        <p>Nonce decides each load the way a browser following CSP Level 3 does: the directive for its kind, then its fallbacks, every enforced policy in turn. It does not fetch your site; the policy and the loads stay in this tab unless you share or explain them.</p>
      </footer>
    </div>
  )
}
