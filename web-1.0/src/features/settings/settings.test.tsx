import { act, screen, waitFor, within } from '@testing-library/react'
import { createMemoryService } from '../../data/memory'
import { renderApp } from '../../test/render'

const h1 = (name: string) => screen.findByRole('heading', { level: 1, name })
const region = (name: string) => within(screen.getByRole('region', { name }))
const button = (name: string | RegExp) => screen.getByRole('button', { name })

/** jsdom cannot save files, so keep what would have been saved. */
function captureDownloads() {
  const files: { name: string; blob: Blob }[] = []
  let blob: Blob
  URL.createObjectURL = vi.fn((b: Blob) => {
    blob = b
    return 'blob:demo'
  }) as typeof URL.createObjectURL
  URL.revokeObjectURL = vi.fn()
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
    if (this.download) files.push({ name: this.download, blob })
  })
  return files
}

afterEach(() => vi.restoreAllMocks())

describe('the settings list', () => {
  it('separates what is set here from what the agent sets', async () => {
    renderApp('/settings')
    await h1('Settings')
    const here = region('Set here')
    expect(here.getAllByRole('link').map((a) => a.getAttribute('href'))).toEqual([
      '/settings/appearance', '/settings/agents', '/settings/privacy', '/settings/subscription', '/settings/data', '/settings/manual-edit', '/activity',
    ])
    expect(here.getByRole('link', { name: /Appearance/ })).toHaveTextContent('Dark')
    expect(here.getByRole('link', { name: /Agents and keys/ })).toHaveTextContent('1 agent, no keys')
    expect(here.getByRole('link', { name: /Privacy/ })).toHaveTextContent('Health data on')
    expect(here.getByRole('link', { name: /Fix by hand/ })).toHaveTextContent('Closed')
    const agent = region('Set by your agent')
    expect(agent.getByText('Sam · kg · km')).toBeInTheDocument()
    expect(agent.getByRole('link', { name: /Your gym/ })).toHaveTextContent('20 kg bar')
    expect(agent.getByRole('link', { name: /What your agents know/ })).toHaveTextContent('3 notes')
    expect(agent.getByRole('link', { name: /Coach check-ins/ })).toHaveTextContent('All on')
    expect(agent.getByRole('link', { name: /Food focus/ })).toHaveTextContent('Lose fat, build muscle')
  })
})

describe('appearance', () => {
  it('allows only the dark theme and marks the others for later', async () => {
    renderApp('/settings/appearance')
    await h1('Appearance')
    const theme = within(screen.getByRole('group', { name: 'Theme' }))
    expect(theme.getByRole('radio', { name: /Dark/ })).toBeChecked()
    expect(theme.getByRole('radio', { name: /Dark/ })).toBeEnabled()
    for (const name of [/Light/, /Match your device/]) {
      expect(theme.getByRole('radio', { name })).toBeDisabled()
    }
    expect(theme.getAllByText('Later')).toHaveLength(2)
  })
})

describe('privacy', () => {
  it('shows what is kept and downloads it', async () => {
    const files = captureDownloads()
    const { user } = renderApp('/settings/privacy')
    await h1('Privacy')
    const health = region('Health data')
    expect(health.getByText('On')).toBeInTheDocument()
    expect(health.getByText('13 days')).toBeInTheDocument()
    await user.click(health.getByRole('button', { name: 'Download health data (JSON)' }))
    await waitFor(() => expect(files).toHaveLength(1))
    expect(files[0].name).toBe('ai-lift-coach-health-2026-12-01.json')
    const data = JSON.parse(await files[0].blob.text())
    expect(data.bodyReadings).toHaveLength(13)
    expect(data.sessions).toBeUndefined()
  })

  it('asks before turning health data off, then deletes it', async () => {
    const { service, user } = renderApp('/settings/privacy')
    await h1('Privacy')
    await user.click(button('Turn off and delete'))
    expect(button('Keep it on')).toHaveFocus()
    await user.click(button('Keep it on'))
    expect(await service.listMeals()).not.toHaveLength(0)
    expect(button('Turn off and delete')).toHaveFocus()
    await user.click(button('Turn off and delete'))
    await user.click(button('Delete health data'))
    expect(await region('Health data').findByText('Off')).toBeInTheDocument()
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Health data is off and was deleted.')
    expect(await service.listBodyReadings()).toEqual([])
    expect(button('Turn on again')).toHaveFocus()
    await user.click(button('Turn on again'))
    expect(await region('Health data').findByText('On')).toBeInTheDocument()
    expect(button('Turn off and delete')).toHaveFocus()
  })

  it('says the food log is empty rather than listing days of nothing', async () => {
    const service = createMemoryService()
    await service.setHealthData(false)
    renderApp('/food', { service })
    await h1('Food today')
    expect(region('Last 7 days').getByText('No meals logged yet.')).toBeInTheDocument()
    expect(region('Last 7 days').queryByRole('listitem')).toBeNull()
    expect(region('Usual meals').getByText('No usual meals saved.')).toBeInTheDocument()
  })

  it('leaves the other screens readable once health data is gone', async () => {
    const service = createMemoryService()
    await service.setHealthData(false)
    for (const [path, name] of [['/food', 'Food today'], ['/body', 'Body'], ['/goals', 'Goals'], ['/today', /Sam/], ['/plan', 'Plan'], ['/coach', 'Coach'], ['/plan/setup/aches', 'Aches and limits'], ['/activity', 'What changed']] as const) {
      renderApp(path, { service })
      expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument()
      await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
      document.body.innerHTML = ''
    }
  })
})

describe('subscription', () => {
  it('marks prices as samples and takes no payment', async () => {
    renderApp('/settings/subscription')
    await h1('Subscription')
    expect(region('Free').getByText('Current')).toBeInTheDocument()
    // No price has been decided, so none is shown: the same as the public pricing.
    expect(region('Free').getByText('Price not set')).toBeInTheDocument()
    expect(region('Pro').getByText('Price not set')).toBeInTheDocument()
    expect(screen.getByRole('main')).not.toHaveTextContent('$')
    expect(screen.getByText(/No payment is taken/)).toBeInTheDocument()
    expect(within(screen.getByRole('main')).queryByRole('button')).toBeNull()
  })
})

describe('your data', () => {
  it('downloads everything as JSON and tables as CSV', async () => {
    const files = captureDownloads()
    const { user } = renderApp('/settings/data')
    await h1('Your data')
    for (const name of ['Download everything (JSON)', 'Training sets (CSV)', 'Meals (CSV)', 'Body readings (CSV)']) {
      await user.click(button(name))
    }
    await waitFor(() => expect(files).toHaveLength(4))
    expect(files.map((f) => f.name)).toEqual([
      'ai-lift-coach-2026-12-01.json', 'ai-lift-coach-sets-2026-12-01.csv', 'ai-lift-coach-meals-2026-12-01.csv', 'ai-lift-coach-body-2026-12-01.csv',
    ])
    expect(JSON.parse(await files[0].blob.text()).sessions).toHaveLength(49)
    expect(await files[1].blob.text()).toMatch(/^date,session,exercise/)
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Downloaded ai-lift-coach-body-2026-12-01.csv')
  })

  it('says when a download fails', async () => {
    const memory = createMemoryService()
    const { user } = renderApp('/settings/data', { service: { ...memory, exportData: () => Promise.reject(new Error('Offline')) } })
    await h1('Your data')
    await user.click(button('Download everything (JSON)'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Offline')
  })

  it('signs out to the front page', async () => {
    localStorage.setItem('ai-lift-coach.signed-in', '1')
    const { service, user } = renderApp('/settings/data')
    await h1('Your data')
    await user.click(within(screen.getByRole('main')).getByRole('button', { name: 'Sign out' }))
    expect(await h1('Know what to lift today, and why.')).toBeInTheDocument()
    expect(localStorage.getItem('ai-lift-coach.signed-in')).toBeNull()
    // Signing out keeps the records; only deleting removes them.
    expect(await service.listSessions()).not.toEqual([])
  })

  it('asks before deleting the account, then signs out to the front page and says so', async () => {
    localStorage.setItem('ai-lift-coach.signed-in', '1')
    const { service, user } = renderApp('/settings/data')
    await h1('Your data')
    await user.click(button('Delete account'))
    expect(button('Keep my account')).toHaveFocus()
    await user.click(button('Keep my account'))
    expect((await service.getAccount()).deleted).toBe(false)
    await user.click(button('Delete account'))
    await user.click(button('Delete everything'))
    expect(await h1('Know what to lift today, and why.')).toBeInTheDocument()
    expect(screen.getByText('Your demo account and its records were removed from this page. Nothing was sent anywhere.')).toBeInTheDocument()
    expect(localStorage.getItem('ai-lift-coach.signed-in')).toBeNull()
    expect(await service.listSessions()).toEqual([])
  })

  it.each(['/today', '/food', '/goals', '/settings', '/connect'])('shows only that screen at %s afterwards', async (path) => {
    const service = createMemoryService()
    await service.deleteAccount()
    renderApp(path, { service })
    expect(await h1('Account deleted')).toBeInTheDocument()
  })
})

describe('gym', () => {
  it('lists the equipment and how targets step', async () => {
    renderApp('/settings/gym')
    await h1('Your gym')
    const free = region('Free weights')
    expect(free.getByText('20 kg')).toBeInTheDocument()
    expect(free.getByText('25, 20, 15, 10, 5, 2.5, 1.25 kg')).toBeInTheDocument()
    expect(free.getByText('2 to 50 kg per hand, in 2 kg steps')).toBeInTheDocument()
    expect(free.getByText('Not set')).toBeInTheDocument()
    expect(region('Machines and cables').getByText('2.5 kg steps')).toBeInTheDocument()
  })

  it('says when no equipment is set', async () => {
    const memory = createMemoryService()
    renderApp('/settings/gym', { service: { ...memory, getGym: async () => null } })
    await h1('Your gym')
    expect(screen.getByText('No equipment set yet')).toBeInTheDocument()
  })
})

describe('notes', () => {
  it('groups the notes agents read, with who wrote them', async () => {
    renderApp('/settings/notes')
    await h1('What your agents know')
    expect(region('Training').getByText(/ten easy minutes/)).toBeInTheDocument()
    expect(region('Training').getByText('From Claude · 24 Nov')).toBeInTheDocument()
    expect(region('Diet').getByText('Nothing noted.')).toBeInTheDocument()
    expect(region('Diet').getByText(/kept only while health data is on/)).toBeInTheDocument()
    expect(screen.getByText('Tell Claude:').parentElement).toHaveTextContent(/\?$/)
  })
})

describe('fix by hand', () => {
  function clocked() {
    let now = 5_000_000
    return { service: createMemoryService({ nowMs: () => now }), wait: (minutes: number) => (now += minutes * 60_000) }
  }
  const open = async (user: ReturnType<typeof renderApp>['user']) => {
    await h1('Fix by hand')
    await user.click(button('Open editing for 1 hour'))
    await screen.findByText('60 min left')
  }

  it('shows no sets until it is opened', async () => {
    renderApp('/settings/manual-edit')
    await h1('Fix by hand')
    expect(screen.queryByRole('combobox')).toBeNull()
    expect(screen.getByText(/Closed/)).toBeInTheDocument()
  })

  it('edits a set', async () => {
    const { service, user } = renderApp('/settings/manual-edit')
    await open(user)
    expect(screen.getByRole('combobox', { name: 'Session' })).toHaveValue('s-2026-11-30')
    await user.click(button('Edit Bench press set 2'))
    const reps = screen.getByRole('spinbutton', { name: 'Reps for Bench press set 2' })
    expect(screen.getByRole('spinbutton', { name: 'Weight for Bench press set 2, in kg' })).toHaveFocus()
    await user.clear(reps)
    await user.type(reps, '10')
    await user.click(button('Save'))
    await waitFor(() => expect(screen.queryByRole('spinbutton')).toBeNull())
    expect((await service.getSession('s-2026-11-30'))!.exercises[0].sets[1].reps).toBe(10)
    expect(button('Edit Bench press set 2')).toHaveFocus()
    expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Saved Bench press set 2')
  })

  it('keeps the form and says what is wrong', async () => {
    const { user } = renderApp('/settings/manual-edit')
    await open(user)
    await user.click(button('Edit Bench press set 1'))
    await user.clear(screen.getByRole('spinbutton', { name: /Reps/ }))
    await user.click(button('Save'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Reps must be a whole number from 0 to 100')
    await user.click(button('Cancel'))
    expect(screen.queryByRole('spinbutton')).toBeNull()
  })

  it('asks before deleting a set', async () => {
    const { service, user } = renderApp('/settings/manual-edit')
    await open(user)
    await user.click(button('Delete Bench press set 3'))
    expect(screen.getByText('Delete set 3 of Bench press, 8 reps at 70 kg?')).toBeInTheDocument()
    await user.click(button('Keep it'))
    await user.click(button('Delete Bench press set 3'))
    await user.click(button('Delete'))
    await waitFor(async () => expect((await service.getSession('s-2026-11-30'))!.exercises[0].sets).toHaveLength(2))
    expect(screen.queryByRole('button', { name: 'Edit Bench press set 3' })).toBeNull()
  })

  it('says why a set could not be deleted and returns to it', async () => {
    const memory = createMemoryService()
    const { user } = renderApp('/settings/manual-edit', { service: { ...memory, deleteSet: () => Promise.reject(new Error('Set not found')) } })
    await open(user)
    await user.click(button('Delete Bench press set 1'))
    await user.click(button('Delete'))
    expect(await screen.findByRole('alert')).toHaveTextContent('Set not found')
    expect(button('Delete Bench press set 1')).toHaveFocus()
  })

  it('picks another session', async () => {
    const { user } = renderApp('/settings/manual-edit')
    await open(user)
    await user.selectOptions(screen.getByRole('combobox', { name: 'Session' }), 's-2026-11-26')
    expect(button('Edit Overhead press set 1')).toBeInTheDocument()
  })

  it('can be closed early', async () => {
    const { user } = renderApp('/settings/manual-edit')
    await open(user)
    await user.click(button('Close editing'))
    expect(await screen.findByRole('button', { name: 'Open editing for 1 hour' })).toBeInTheDocument()
  })

  it('closes when the hour is up', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    try {
      const { service, wait } = clocked()
      const { user } = renderApp('/settings/manual-edit', { service })
      await open(user)
      wait(25)
      await act(() => vi.advanceTimersByTimeAsync(10_000))
      expect(await screen.findByText('35 min left')).toBeInTheDocument()
      wait(35)
      await act(() => vi.advanceTimersByTimeAsync(10_000))
      expect(await screen.findByRole('button', { name: 'Open editing for 1 hour' })).toBeInTheDocument()
      expect(screen.queryByRole('combobox')).toBeNull()
      expect(within(screen.getByRole('main')).getByRole('status')).toHaveTextContent('Editing is closed.')
    } finally {
      vi.useRealTimers()
    }
  })

  it('says when there is nothing to edit', async () => {
    const memory = createMemoryService()
    await memory.openManualEdit()
    renderApp('/settings/manual-edit', { service: { ...memory, listSessions: async () => [] } })
    await h1('Fix by hand')
    expect(await screen.findByText('No finished strength sessions to edit')).toBeInTheDocument()
  })
})
