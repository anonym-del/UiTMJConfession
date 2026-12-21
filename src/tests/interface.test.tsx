import { render, screen, waitFor, fireEvent, act } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { AppProvider } from '../contexts/AppProvider'
import { useApp } from '../contexts/useApp'
import { mockRepository, type Mode } from '../repositories/mock'
import { readIds, readDraft } from '../services/local'
import { CharacterCount } from '../pages/Create'
import { useDebounce } from '../hooks/useDebounce'
function Scenario() {
  const { prefs, t, update, posts, status, toggleSave, saved, react, draft, editDraft, choices } =
    useApp()
  const post = posts[0]
  return (
    <div>
      <b>{t('home')}</b>
      <button onClick={() => update({ language: 'en' })}>English</button>
      <button onClick={() => update({ theme: 'light' })}>Light</button>
      <button onClick={() => update({ keepDraft: true })}>Persist</button>
      <input
        aria-label="Draft"
        value={draft.body}
        onChange={(e) => editDraft({ ...draft, body: e.target.value })}
      />
      <CharacterCount value={draft.body} />
      <span>{prefs.theme}</span>
      {post && (
        <>
          <button aria-pressed={saved.includes(post.id)} onClick={() => toggleSave(post.id)}>
            Save
          </button>
          <button
            aria-pressed={choices[post.id] === 'loveIt'}
            onClick={() => react(post, 'loveIt')}
          >
            Love {post.counts.loveIt}
          </button>
        </>
      )}
      <span>{status}</span>
    </div>
  )
}
function mount(mode: Mode = 'normal') {
  return render(
    <AppProvider repo={mockRepository({ mode, latency: 8 })}>
      <Scenario />
    </AppProvider>,
  )
}
describe('live interface state', () => {
  it('switches languages immediately and retains the choice after remount', () => {
    const app = mount()
    expect(screen.getByText('Utama')).toBeInTheDocument()
    fireEvent.click(screen.getByText('English'))
    expect(document.documentElement.lang).toBe('en')
    app.unmount()
    mount()
    expect(screen.getByText('Home')).toBeInTheDocument()
  })
  it('starts dark and switches to light without a reload', () => {
    mount()
    expect(document.documentElement.dataset.theme).toBe('dark')
    fireEvent.click(screen.getByText('Light'))
    expect(document.documentElement.dataset.theme).toBe('light')
  })
  it('updates the visible character counter and recovers only an opted-in draft', () => {
    const app = mount()
    fireEvent.change(screen.getByLabelText('Draft'), { target: { value: 'abc🇲🇾' } })
    expect(screen.getByText('4 / 1,000')).toBeInTheDocument()
    expect(readDraft(true).body).toBe('')
    fireEvent.click(screen.getByText('Persist'))
    app.unmount()
    mount()
    expect(screen.getByLabelText('Draft')).toHaveValue('abc🇲🇾')
  })
  it('stores and restores bookmarks', async () => {
    const app = mount()
    fireEvent.click(await screen.findByText('Save'))
    expect(readIds('bookmarks')).toEqual(['demo-1'])
    app.unmount()
    mount()
    expect(await screen.findByText('Save')).toHaveAttribute('aria-pressed', 'true')
  })
  it('paints a reaction before the async write completes and rolls back rejected writes', async () => {
    mount('write-error')
    fireEvent.click(await screen.findByText('Love 48'))
    expect(screen.getByText('Love 49')).toHaveAttribute('aria-pressed', 'true')
    await waitFor(() =>
      expect(screen.getByText('Love 48')).toHaveAttribute('aria-pressed', 'false'),
    )
  })
  it('keeps rapid double-taps reversible while writes are pending', async () => {
    mount()
    const button = await screen.findByText('Love 48')
    fireEvent.click(button)
    fireEvent.click(button)
    expect(button).toHaveAttribute('aria-pressed', 'false')
    const bookmark = screen.getByText('Save')
    fireEvent.click(bookmark)
    fireEvent.click(bookmark)
    expect(readIds('bookmarks')).toEqual([])
  })
  it('debounces a changing search query', () => {
    vi.useFakeTimers()
    function Input({ term }: { term: string }) {
      return <span>{useDebounce(term)}</span>
    }
    try {
      const { rerender } = render(<Input term="early" />)
      rerender(<Input term="mid" />)
      rerender(<Input term="final" />)
      act(() => vi.advanceTimersByTime(239))
      expect(screen.getByText('early')).toBeInTheDocument()
      act(() => vi.advanceTimersByTime(1))
      expect(screen.getByText('final')).toBeInTheDocument()
    } finally {
      vi.useRealTimers()
    }
  })
})
