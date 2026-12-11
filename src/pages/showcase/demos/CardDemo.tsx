import { Button } from '@/components/ui/Button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'

// Showcase only: a deletable usage example for the Card family. See docs/components/primitives.md.
export default function CardDemo() {
  return (
    <div className="grid max-w-3xl gap-4 sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Starter plan</CardTitle>
          <CardDescription>Everything needed to begin.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">Components, hooks and an API client.</p>
        </CardContent>
        <CardFooter>
          <Button size="sm">Choose</Button>
        </CardFooter>
      </Card>

      <Card as="section" aria-labelledby="card-demo-billing">
        <CardHeader>
          <CardTitle as="h2" id="card-demo-billing">
            Billing
          </CardTitle>
          <CardDescription>Rendered as a section landmark.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm">The title is an h2 to fit the outline.</p>
        </CardContent>
      </Card>
    </div>
  )
}
