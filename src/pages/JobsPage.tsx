import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

// Placeholder: the tracked job list arrives in plan 06.
export function JobsPage() {
  return (
    <Container className="flex flex-col gap-6">
      <PageHeader title="Jobs" />
    </Container>
  )
}
