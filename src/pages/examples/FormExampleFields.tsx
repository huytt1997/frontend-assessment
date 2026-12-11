import { Controller, type UseFormReturn } from 'react-hook-form'
import type { z } from 'zod'
import { Checkbox } from '@/components/ui/Checkbox'
import { Input } from '@/components/ui/Input'
import { RadioGroup, type RadioOption } from '@/components/ui/RadioGroup'
import { Select, type SelectOption } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import type { ContactRequest, contactRequestSchema } from './formExampleSchema'

export type ContactFormApi = UseFormReturn<
  z.input<typeof contactRequestSchema>,
  unknown,
  ContactRequest
>

export type FormExampleFieldsProps = { form: ContactFormApi }

const TOPIC_OPTIONS: readonly SelectOption[] = [
  { value: 'general', label: 'General question' },
  { value: 'support', label: 'Support' },
  { value: 'feedback', label: 'Feedback' },
]

const PRIORITY_OPTIONS: readonly RadioOption[] = [
  { value: 'low', label: 'Low', description: 'Within a week' },
  { value: 'normal', label: 'Normal', description: 'Within two business days' },
  { value: 'high', label: 'High', description: 'Within one business day' },
]

// RHF focuses a Controller field through the object handed to its ref. A radio group has
// no single element, so the handle focuses the first radio, which is where focus belongs.
function priorityFocusHandle(node: HTMLElement | null) {
  return node
    ? { focus: () => node.querySelector<HTMLInputElement>('input')?.focus() }
    : null
}

// Each control is registered with register() (native inputs) or Controller (the radio group,
// which has no ref of its own). Error text comes from the Zod schema through formState.
export function FormExampleFields({ form }: FormExampleFieldsProps) {
  const { register, control, formState } = form
  const { errors } = formState

  return (
    <>
      <Input
        id="contact-name"
        label="Name"
        required
        autoComplete="name"
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        id="contact-email"
        type="email"
        label="Email"
        required
        autoComplete="email"
        error={errors.email?.message}
        {...register('email')}
      />
      <Select
        id="contact-topic"
        label="Topic"
        required
        placeholder="Select a topic"
        options={TOPIC_OPTIONS}
        error={errors.topic?.message}
        {...register('topic')}
      />
      <Controller
        control={control}
        name="priority"
        render={({ field }) => (
          <div ref={(node) => field.ref(priorityFocusHandle(node))}>
            <RadioGroup
              name={field.name}
              legend="Priority"
              required
              options={PRIORITY_OPTIONS}
              value={field.value ?? ''}
              onValueChange={field.onChange}
              error={errors.priority?.message}
            />
          </div>
        )}
      />
      <Textarea
        id="contact-message"
        label="Message"
        required
        error={errors.message?.message}
        {...register('message')}
      />
      <Checkbox
        id="contact-terms"
        label="I agree to the terms of this demo"
        error={errors.acceptTerms?.message}
        {...register('acceptTerms')}
      />
    </>
  )
}
