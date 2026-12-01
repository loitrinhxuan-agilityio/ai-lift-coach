import { createContext, useContext, type ReactNode } from 'react'
import type { LiftService } from './service'

const ServiceContext = createContext<LiftService | null>(null)

export function ServiceProvider({ service, children }: { service: LiftService; children: ReactNode }) {
  return <ServiceContext value={service}>{children}</ServiceContext>
}

export function useService(): LiftService {
  const service = useContext(ServiceContext)
  if (!service) throw new Error('ServiceProvider is missing')
  return service
}
