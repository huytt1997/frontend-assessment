import { useState } from 'react'
import { Button } from '@/components/ui/Button'
import { Container } from '@/components/ui/Container'
import { PageHeader } from '@/components/ui/PageHeader'
import { useToast } from '@/components/ui/Toast'
import { useZodForm } from '@/hooks/useZodForm'
import { FormExampleFields } from './FormExampleFields'
import { contactRequestSchema, type ContactRequest } from './formExampleSchema'

export type SubmitContactRequest = (values: ContactRequest) => Promise<void>

export const DEMO_SUBMIT_DELAY_MS = 800
export const SERVER_ERROR_MESSAGE =
  'The request could not be sent. Your values are still here, so you can try again.'

// DEMO ONLY: sends nothing. It waits a moment so the loading state is visible.
// Replace it with a real call through src/api, and see docs/forms.md.
function simulateContactRequest(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, DEMO_SUBMIT_DELAY_MS))
}

export type FormExamplePageProps = { submit?: SubmitContactRequest }

// Contact form example. `submit` is injectable so tests can control resolve and reject.
export function FormExamplePage({
  submit = simulateContactRequest,
}: FormExamplePageProps) {
  const form = useZodForm(contactRequestSchema, {
    defaultValues: { name: '', email: '', message: '', acceptTerms: false },
  })
  const toast = useToast()
  const [serverError, setServerError] = useState(false)

  const onValid = async (values: ContactRequest) => {
    setServerError(false)
    try {
      await submit(values)
    } catch {
      // The error is not shown or logged, because it may carry request details. The values
      // stay in the form so the user can retry.
      setServerError(true)
      return
    }
    toast.show({
      title: 'Request sent',
      description: 'Thanks. We will follow up soon.',
      tone: 'success',
    })
    form.reset()
  }

  return (
    <Container className="flex flex-col gap-6">
      <PageHeader
        title="Form example"
        description="A contact form built with React Hook Form and Zod. Copy this pattern; docs/forms.md explains each step."
      />
      <form
        noValidate
        onSubmit={form.handleSubmit(onValid)}
        className="flex max-w-xl flex-col gap-5"
      >
        <FormExampleFields form={form} />
        {serverError ? (
          <p role="alert" className="text-sm font-medium text-danger">
            {SERVER_ERROR_MESSAGE}
          </p>
        ) : null}
        <div>
          <Button type="submit" loading={form.formState.isSubmitting}>
            Send request
          </Button>
        </div>
      </form>
    </Container>
  )
}
