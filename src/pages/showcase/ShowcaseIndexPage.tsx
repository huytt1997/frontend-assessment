import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { EmptyState } from '@/components/ui/EmptyState'
import { Grid } from '@/components/ui/Grid'
import { PageHeader } from '@/components/ui/PageHeader'
import { demoPath } from '@/routes/paths'
import { demos } from './demoRegistry'

// Demo content: each entry links to one usage example of a reusable component.
export function ShowcaseIndexPage() {
  return (
    <Container className="flex flex-col gap-6">
      <PageHeader
        title="Components"
        description="Each page shows basic usage of one reusable component."
      />
      {demos.length === 0 ? (
        <EmptyState
          title="No demos yet"
          description="Add a *Demo.tsx file to src/pages/showcase/demos."
        />
      ) : (
        <Grid as="ul" cols={{ base: 1, sm: 2, lg: 3 }} gap={3}>
          {demos.map((demo) => (
            <li key={demo.id}>
              <Link
                to={demoPath(demo.id)}
                className="block rounded-lg border border-border p-4 text-primary underline"
              >
                {demo.title}
              </Link>
            </li>
          ))}
        </Grid>
      )}
    </Container>
  )
}
