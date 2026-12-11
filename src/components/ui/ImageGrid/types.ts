// One tile in an ImageGrid. alt is required: clickable tiles are named by it.
export type ImageGridItem = {
  id: string
  src: string
  alt: string
  caption?: string
}
