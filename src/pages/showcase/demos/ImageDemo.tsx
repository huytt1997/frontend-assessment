import { Image } from '@/components/ui/Image'
import { Grid } from '@/components/ui/Grid'

// Showcase only: usage examples for Image. See docs/components/media.md.
// The missing path shows the error fallback; alt="" marks an image as decorative.
export default function ImageDemo() {
  return (
    <Grid cols={{ base: 1, sm: 3 }} gap={4}>
      <figure className="flex flex-col gap-2">
        <Image
          src="/demo-images/sunset.svg"
          alt="Sunset over hills"
          aspectRatio="video"
        />
        <figcaption className="text-sm text-muted-foreground">
          Video ratio, loads with a skeleton
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Image
          src="/demo-images/missing-example.svg"
          alt="Missing example"
          aspectRatio="square"
        />
        <figcaption className="text-sm text-muted-foreground">
          Missing file, shows the fallback
        </figcaption>
      </figure>
      <figure className="flex flex-col gap-2">
        <Image src="/demo-images/ocean.svg" alt="" aspectRatio="portrait" />
        <figcaption className="text-sm text-muted-foreground">
          Decorative, hidden from assistive tech
        </figcaption>
      </figure>
    </Grid>
  )
}
