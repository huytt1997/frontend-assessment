import { apiClient } from '../client'
import { demoUsersSchema, type DemoUser } from './types'

// Resolves against the base URL, so it reads public/mock-api/users.json with no network.
export const DEMO_USERS_PATH = '/users.json'

export function fetchDemoUsers(signal?: AbortSignal): Promise<DemoUser[]> {
  return apiClient.get(DEMO_USERS_PATH, demoUsersSchema, { signal })
}
