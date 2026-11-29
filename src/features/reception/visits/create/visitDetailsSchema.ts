import { z } from 'zod'

/** Create ER visit › Visit details (Figma 2548:48116, validation 2550:50163). */
export const visitDetailsSchema = z.object({
  complaint: z.string().trim().min(1, 'Reason for visit is required.'),
})

export type VisitDetailsValues = z.infer<typeof visitDetailsSchema>
