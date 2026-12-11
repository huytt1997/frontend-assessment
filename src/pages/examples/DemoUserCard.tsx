import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card'
import { formatDate } from '@/lib/format'
import type { DemoUser } from '@/api/demo'
import type { Tone } from '@/types/ui'

export type DemoUserCardProps = { user: DemoUser }

const ROLE_LABELS: Record<DemoUser['role'], string> = {
  admin: 'Admin',
  editor: 'Editor',
  viewer: 'Viewer',
}

// The role is shown as text, so the tone adds emphasis without carrying the meaning alone.
const ROLE_TONES: Record<DemoUser['role'], Tone> = {
  admin: 'primary',
  editor: 'info',
  viewer: 'neutral',
}

export function DemoUserCard({ user }: DemoUserCardProps) {
  return (
    <Card as="article">
      <CardHeader className="flex-row items-center gap-3">
        <Avatar name={user.name} />
        <div className="flex min-w-0 flex-col">
          <CardTitle>{user.name}</CardTitle>
          <CardDescription>{user.email}</CardDescription>
        </div>
      </CardHeader>
      <CardContent className="flex-row items-center justify-between gap-2">
        <Badge tone={ROLE_TONES[user.role]}>{ROLE_LABELS[user.role]}</Badge>
        <time
          dateTime={user.createdAt}
          className="text-sm text-muted-foreground"
        >
          {formatDate(user.createdAt)}
        </time>
      </CardContent>
    </Card>
  )
}
