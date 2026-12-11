import { Link } from 'react-router'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { paths } from '@/routes/paths'

// Demo content: the showcase and data example pages are deletable usage examples.
export function HomePage() {
  return (
    <Container className="flex flex-col gap-6">
      <PageHeader
        title="React Starter Kit"
        description="A business-agnostic foundation for React, TypeScript and Vite. Browse the component showcase or the data example to see the building blocks in use."
      />
      <ul className="flex flex-col gap-2 text-primary underline">
        <li>
          <Link to={paths.components}>Browse the components</Link>
        </li>
        <li>
          <Link to={paths.dataExample}>See the data example</Link>
        </li>
      </ul>
    </Container>
  )
}
