import { act, renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { ServiceProvider } from './context'
import { createMemoryService } from './memory'
import type { LiftService } from './service'
import { useQuery } from './useQuery'

const wrap = (service: LiftService) => ({ children }: { children: ReactNode }) => (
  <ServiceProvider service={service}>{children}</ServiceProvider>
)

it('loads and then follows changes', async () => {
  const service = createMemoryService()
  const { result } = renderHook(() => useQuery((s) => s.getDay()), { wrapper: wrap(service) })
  expect(result.current.status).toBe('loading')
  await waitFor(() => expect(result.current.status).toBe('ready'))
  await act(() => service.setDemoState('none'))
  await waitFor(() => expect(result.current).toMatchObject({ status: 'ready', data: { state: 'none' } }))
})

it('reports a failed load', async () => {
  const service = createMemoryService()
  const { result } = renderHook(() => useQuery(async () => { throw new Error('boom') }), { wrapper: wrap(service) })
  await waitFor(() => expect(result.current).toMatchObject({ status: 'error', error: { message: 'boom' } }))
})

it('shows loading, not old data, when its inputs change', async () => {
  const service = createMemoryService()
  const { result, rerender } = renderHook(
    ({ id }) => useQuery((s) => s.getSession(id), [id]),
    { wrapper: wrap(service), initialProps: { id: 's-2026-11-30' } },
  )
  await waitFor(() => expect(result.current.status).toBe('ready'))
  rerender({ id: 's-2026-11-28' })
  expect(result.current.status).toBe('loading')
  await waitFor(() => expect(result.current).toMatchObject({ status: 'ready', data: { id: 's-2026-11-28' } }))
})
