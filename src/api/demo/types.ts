import { z } from 'zod'

// Shape of one row in public/mock-api/users.json. Responses are validated at the boundary (data-integrity §1).
export const demoUserSchema = z.object({
  id: z.number(),
  name: z.string(),
  email: z.string(),
  role: z.enum(['admin', 'editor', 'viewer']),
  createdAt: z.string(),
})

export const demoUsersSchema = z.array(demoUserSchema)

export type DemoUser = z.infer<typeof demoUserSchema>
