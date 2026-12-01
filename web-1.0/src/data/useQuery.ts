import { useEffect, useState } from 'react'
import type { Query } from '../domain/types'
import { useService } from './context'
import type { LiftService } from './service'

export type { Query }

/** Loads from the service and reloads after any change, keeping the old data meanwhile. */
export function useQuery<T>(load: (service: LiftService) => Promise<T>, deps: unknown[] = []): Query<T> {
  const service = useService()
  const key = JSON.stringify(deps)
  const [result, setResult] = useState<{ key: string; query: Query<T> }>({ key, query: { status: 'loading' } })

  useEffect(() => {
    let latest = 0
    let active = true
    const run = () => {
      const turn = ++latest
      const settle = (query: Query<T>) => {
        if (active && turn === latest) setResult({ key, query })
      }
      load(service).then(
        (data) => settle({ status: 'ready', data }),
        (error: unknown) => settle({ status: 'error', error: error instanceof Error ? error : new Error(String(error)) }),
      )
    }
    const leave = service.subscribe(run)
    run()
    return () => {
      active = false
      leave()
    }
    // `load` is recreated on every render; `key` says when its inputs change.
  }, [service, key])

  return result.key === key ? result.query : { status: 'loading' }
}
