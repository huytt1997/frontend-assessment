import { useParams } from 'react-router'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'

// Placeholder: the product name, the 360 viewer and the job link arrive in plan 03 onward.
export function ProductDetailPage() {
  const { productId = '' } = useParams()
  return (
    <Container className="flex flex-col gap-6">
      <PageHeader title={`Product ${productId}`} />
    </Container>
  )
}
