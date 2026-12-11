import { getEnv } from '@/config/env'

// Asset paths from the backend are server-rooted (`/img/...`), so they resolve against the
// origin of the API base. A relative base (e.g. a dev proxy path) resolves against the page origin.
export function resolveAssetUrl(
  path: string,
  baseUrl: string = getEnv().apiBaseUrl,
): string {
  const apiOrigin = new URL(baseUrl, window.location.origin)
  return new URL(path, apiOrigin).toString()
}
