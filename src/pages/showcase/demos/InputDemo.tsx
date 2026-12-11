import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'

// Showcase only: a deletable usage example for Input and Textarea. See docs/components/forms.md.
export default function InputDemo() {
  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Text input states</h2>
        <Input label="Default" placeholder="Type something" />
        <Input
          label="With description"
          description="Used to sign in to your account."
        />
        <Input
          label="Invalid"
          description="Used to sign in to your account."
          error="Enter an email address like name@example.com."
          defaultValue="not-an-email"
        />
        <Input label="Disabled" disabled defaultValue="Read only" />
        <Input label="Required" required description="Required field." />
        <div className="flex flex-wrap items-end gap-4">
          <Input label="Small" size="sm" />
          <Input label="Medium" size="md" />
          <Input label="Large" size="lg" />
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold">Textarea states</h2>
        <Textarea label="Notes" description="Four rows by default." />
        <Textarea
          label="Message"
          error="Message is required."
          defaultValue=""
        />
      </section>
    </div>
  )
}
