import { MARK_WORD, type Credential, type Mark } from '../lib/view.ts'

/** The door's marks, drawn as a marker would: a tick, a strike, a pencil ring. Each carries its word. */
export function DoorMark({ mark, showWord = true }: { mark: Mark; showWord?: boolean }) {
  return (
    <span className={`mark mark-${mark}`}>
      <svg width="26" height="20" viewBox="0 0 26 20" aria-hidden="true" focusable="false">
        {mark === 'in' || mark === 'crashed' ? (
          <path d="M3 11.5c2.2 1.6 3.7 3.3 5 5.2C11.4 10.6 16.6 5.4 23 2.6" />
        ) : mark === 'away' ? (
          <path d="M2.5 13.2C9 9.8 16 7.6 23.5 6.4" />
        ) : (
          <path d="M13 3.2c5.6-.3 10 2.6 10 6.6s-4.6 7-10.2 7S3 14 3 10.1C3 6.6 6.6 3.9 12 3.4" />
        )}
      </svg>
      {showWord ? <span className="mark-word">{MARK_WORD[mark]}</span> : <span className="visually-hidden">{MARK_WORD[mark]}</span>}
    </span>
  )
}

const BAND_WORD: Record<Credential, string> = { nonce: 'nonce', hash: 'hash', 'plus-one': 'plus-one' }

/** Tonight's wristband: a credential that got the guest in. Outlined when the guest wears one that is not tonight's. */
export function Band({ kind, wrong = false }: { kind: Credential; wrong?: boolean }) {
  return (
    <span className={`band${wrong ? ' is-wrong' : ''}`} title={wrong ? 'Carries a nonce the policy does not list' : undefined}>
      {wrong ? `old ${BAND_WORD[kind]}` : BAND_WORD[kind]}
    </span>
  )
}
