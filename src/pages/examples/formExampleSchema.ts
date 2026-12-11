import { z } from 'zod'

// Schema for the "Contact request" example form. It is the single source of
// user-facing validation messages: the form sets `noValidate`, so these strings
// are what the user sees. Form input is a trust boundary, so Zod validates it
// before the values reach the submit handler.

export const TOPIC_VALUES = ['general', 'support', 'feedback'] as const
export const PRIORITY_VALUES = ['low', 'normal', 'high'] as const

export const NAME_MIN_LENGTH = 2
export const NAME_MAX_LENGTH = 80
export const MESSAGE_MIN_LENGTH = 10
export const MESSAGE_MAX_LENGTH = 1000

export const CONTACT_MESSAGES = {
  nameMin: `Name must be at least ${NAME_MIN_LENGTH} characters`,
  nameMax: `Name must be ${NAME_MAX_LENGTH} characters or fewer`,
  email: 'Enter a valid email address',
  topic: 'Choose a topic',
  priority: 'Choose a priority',
  messageMin: `Message must be at least ${MESSAGE_MIN_LENGTH} characters`,
  messageMax: `Message must be ${MESSAGE_MAX_LENGTH} characters or fewer`,
  terms: 'You must accept the terms',
} as const

// Whitespace is trimmed first, so a name made only of spaces fails the minimum length.
export const contactRequestSchema = z.object({
  name: z
    .string({ error: CONTACT_MESSAGES.nameMin })
    .trim()
    .min(NAME_MIN_LENGTH, { error: CONTACT_MESSAGES.nameMin })
    .max(NAME_MAX_LENGTH, { error: CONTACT_MESSAGES.nameMax }),
  email: z.email({ error: CONTACT_MESSAGES.email }),
  topic: z.enum(TOPIC_VALUES, { error: CONTACT_MESSAGES.topic }),
  priority: z.enum(PRIORITY_VALUES, { error: CONTACT_MESSAGES.priority }),
  message: z
    .string({ error: CONTACT_MESSAGES.messageMin })
    .trim()
    .min(MESSAGE_MIN_LENGTH, { error: CONTACT_MESSAGES.messageMin })
    .max(MESSAGE_MAX_LENGTH, { error: CONTACT_MESSAGES.messageMax }),
  acceptTerms: z
    .boolean({ error: CONTACT_MESSAGES.terms })
    .refine((accepted) => accepted, { error: CONTACT_MESSAGES.terms }),
})

export type ContactRequest = z.infer<typeof contactRequestSchema>
