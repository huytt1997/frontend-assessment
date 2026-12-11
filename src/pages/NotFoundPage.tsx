import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { paths } from '@/routes/paths'

export function NotFoundPage() {
  return (
    <Container className="flex flex-col gap-4">
      <PageHeader
        title="Page not found"
        description="The address you opened does not match a page in this app."
      />
      <Link to={paths.catalog} className="text-primary underline">
        Back to home
      </Link>
    </Container>
  )
}
