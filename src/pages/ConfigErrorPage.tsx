import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

export type ConfigErrorPageProps = { issues: readonly string[] }

// Rendered before the app starts, so it avoids the layout (which needs a valid env).
// The issues name variables and rules only, never submitted values.
export function ConfigErrorPage({ issues }: ConfigErrorPageProps) {
  return (
    <Container className="flex flex-col gap-4">
      <PageHeader
        title="Configuration error"
        description="The app cannot start until these environment variables are fixed. Compare your .env.local with .env.example."
      />
      <ul className="list-disc pl-6 text-danger">
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </Container>
  )
}
