import { act, screen, waitFor, within } from '@testing-library/react'
import { renderApp } from '../test/render'

const nav = () => within(screen.getByRole('navigation', { name: 'Sections' }))
/** The heading shows before the records do, so wait for both. */
const h1 = async (name: string | RegExp) => {
  const heading = await screen.findByRole('heading', { level: 1, name })
  await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
  return heading
}

describe('Today and the Training screens agree', () => {
  it.each(['before', 'during', 'after'] as const)('on the sessions this week (%s)', async (state) => {
    const { user } = renderApp('/today', { state })
    await h1(/Sam/)
    const count = screen.getByRole('link', { name: /Sessions this week/ }).textContent!.match(/(\d+) of 4/)![1]
    await user.click(nav().getByRole('link', { name: 'Training' }))
    await h1('Sessions')
    expect(await screen.findByRole('group', { name: 'This week' })).toHaveTextContent(`${count} of 4`)
  })

  it('on whether the back squat needs a step back', async () => {
    const stepBack = () => screen.queryByText(/Back squat: lower the weight/)
    const { service } = renderApp('/today', { state: 'during' })
    await h1(/Sam/)
    expect(stepBack()).toBeInTheDocument() // two of three squat sets done
    await act(() => service.logSet({ reps: 10 }))
    await waitFor(() => expect(stepBack()).toBeNull())
    await act(() => service.finishSession())
    await screen.findByRole('link', { name: /Review today’s workout/ })
    expect(stepBack()).toBeNull() // the exercise page now says go up to 77.5 kg
  })

  it('judges an attempted lift by the sets just logged', async () => {
    const { service } = renderApp('/today')
    await h1(/Sam/)
    await act(() => service.startSession())
    await act(() => service.logSet({ reps: 10 }))
    // One squat set is a new miss after the step back, so the advice is now to hold.
    await act(() => service.finishSession())
    await screen.findByRole('link', { name: /Review today’s workout/ })
    expect(screen.queryByText(/Back squat: lower the weight/)).toBeNull()
    await act(() => service.setDemoState('before'))
    expect(await screen.findByText(/Back squat: lower the weight/)).toBeInTheDocument()
  })
})
