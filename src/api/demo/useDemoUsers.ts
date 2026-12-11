import { useQuery, type UseQueryResult } from '@tanstack/react-query'
import type { ApiError } from '../errors'
import { fetchDemoUsers } from './fetchDemoUsers'
import type { DemoUser } from './types'

export const demoUserKeys = { all: ['demo-users'] as const }

// Copy this hook and fetchDemoUsers to add a new service (see docs/api.md).
export function useDemoUsers(): UseQueryResult<DemoUser[], ApiError> {
  return useQuery<DemoUser[], ApiError>({
    queryKey: demoUserKeys.all,
    queryFn: ({ signal }) => fetchDemoUsers(signal),
  })
}
