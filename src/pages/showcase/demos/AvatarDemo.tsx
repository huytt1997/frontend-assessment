import { Avatar } from '@/components/ui/Avatar'

// Showcase only: a deletable usage example for Avatar. See docs/components/primitives.md.
export default function AvatarDemo() {
  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Initials fallback</h2>
        <div className="flex flex-wrap items-center gap-4">
          <Avatar name="Ada Lovelace" size="sm" />
          <Avatar name="Grace Hopper" size="md" />
          <Avatar name="Mary Ann Smith" size="lg" />
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">Icon fallback</h2>
        <p className="text-sm text-muted-foreground">
          With no name, or no image, the avatar shows a user icon labelled
          &quot;User&quot;.
        </p>
        <div className="flex items-center gap-4">
          <Avatar />
        </div>
      </section>
    </div>
  )
}
