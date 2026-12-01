import { screen, waitFor } from '@testing-library/react'
import type { DemoState } from '../domain/types'
import { renderApp } from '../test/render'

const paths = [
  '/', '/today', '/today/before', '/today/during', '/today/after/s-2026-11-30', '/today/after/s-2026-12-01',
  '/training', '/training/sessions', '/training/sessions/s-2026-11-30', '/training/sessions/s-2026-11-28',
  '/training/sessions/s-2026-12-01', '/training/progress', '/training/exercises', '/training/exercises/back-squat',
  '/training/exercises/running',
  '/food', '/food/targets', '/food/usuals', '/food/usuals/porridge', '/body', '/body/metrics/weight', '/body/metrics/fat-mass',
  '/body/scans', '/body/scans/2026-11-30', '/body/aches/left-knee', '/goals', '/goals/body-fat', '/goals/five-km',
  '/goals/habits/train', '/goals/habits/protein', '/goals/benchmarks/run-5k', '/goals/benchmarks/pull-ups', '/coach', '/plan', '/plan/program', '/plan/setup/focus', '/plan/setup/time', '/plan/setup/program',
  '/plan/setup/aches', '/plan/week/13', '/plan/week/1', '/plan/zones', '/activity', '/settings', '/settings/appearance', '/settings/privacy',
  '/settings/subscription', '/settings/data', '/settings/gym', '/settings/notes', '/settings/manual-edit', '/settings/agents', '/connect', '/nope',
  // Public pages
  '/signin', '/signup', '/privacy', '/terms', '/contact', '/docs', '/docs/api/log-workout', '/docs/changelog', '/connector', '/consent',
]
const states: DemoState[] = ['none', 'before', 'during', 'after']

describe.each(states)('in the %s state', (state) => {
  it.each(paths)('%s renders without console errors', async (path) => {
    const error = vi.spyOn(console, 'error')
    const warn = vi.spyOn(console, 'warn')
    renderApp(path, { state })
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument()
    await waitFor(() => expect(screen.queryByText('Loading…')).toBeNull())
    expect(screen.queryByRole('alert')).toBeNull()
    expect(error).not.toHaveBeenCalled()
    expect(warn).not.toHaveBeenCalled()
    error.mockRestore()
    warn.mockRestore()
  })
})
