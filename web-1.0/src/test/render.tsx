import { render } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { AppRoutes } from '../app/routes'
import { ServiceProvider } from '../data/context'
import { createMemoryService } from '../data/memory'
import type { LiftService } from '../data/service'
import type { DemoState } from '../domain/types'

export function renderApp(path: string, options: { state?: DemoState; service?: LiftService } = {}) {
  const service = options.service ?? createMemoryService({ state: options.state })
  const user = userEvent.setup()
  render(
    <ServiceProvider service={service}>
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </ServiceProvider>,
  )
  return { service, user }
}
