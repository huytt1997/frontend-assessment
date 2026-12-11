import type { ReactNode } from 'react'
import { Container } from '@/components/ui/Container'
import { Flex } from '@/components/ui/Flex'
import { Grid } from '@/components/ui/Grid'
import { Stack } from '@/components/ui/Stack'

// Showcase only: a deletable usage example for the layout primitives. See docs/components/layout.md.
const TILES = ['Alpha', 'Beta', 'Gamma', 'Delta'] as const

export default function LayoutDemo() {
  return (
    <Container size="lg">
      <Stack gap={6}>
        <DemoSection title="Stack: vertical, gap 2">
          <Stack gap={2}>
            {TILES.map((name) => (
              <Tile key={name}>{name}</Tile>
            ))}
          </Stack>
        </DemoSection>

        <DemoSection title="Flex: row, justify between, wrap">
          <Flex justify="between" wrap gap={2}>
            {TILES.map((name) => (
              <Tile key={name}>{name}</Tile>
            ))}
          </Flex>
        </DemoSection>

        <DemoSection title="Grid: 1, then 2 from sm, then 4 from lg">
          <Grid cols={{ base: 1, sm: 2, lg: 4 }} gap={3}>
            {TILES.map((name) => (
              <Tile key={name}>{name}</Tile>
            ))}
          </Grid>
        </DemoSection>
      </Stack>
    </Container>
  )
}

type DemoSectionProps = {
  title: string
  children: ReactNode
}

function DemoSection({ title, children }: DemoSectionProps) {
  return (
    <Stack gap={3}>
      <h2 className="text-lg font-semibold text-foreground">{title}</h2>
      {children}
    </Stack>
  )
}

type TileProps = {
  children: ReactNode
}

function Tile({ children }: TileProps) {
  return (
    <div className="rounded-md border border-border bg-surface p-4 text-sm text-foreground">
      {children}
    </div>
  )
}
