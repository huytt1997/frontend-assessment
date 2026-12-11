// Declares the VITE_* variables read by src/config/env.ts. Every value is public (D5).
interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string
  readonly VITE_API_TIMEOUT_MS?: string
  readonly VITE_APP_NAME?: string
}
