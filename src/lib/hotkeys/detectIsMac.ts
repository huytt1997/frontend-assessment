export type NavigatorLike = { platform?: string; userAgent?: string }

const MAC_PATTERN = /mac/i

// Defaults to the browser navigator. Tests pass an explicit object instead.
export function detectIsMac(
  navigatorLike: NavigatorLike = typeof navigator === 'undefined'
    ? {}
    : navigator,
): boolean {
  const platform = navigatorLike.platform ?? ''
  const userAgent = navigatorLike.userAgent ?? ''
  return MAC_PATTERN.test(platform) || MAC_PATTERN.test(userAgent)
}
