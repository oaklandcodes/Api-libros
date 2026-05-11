import { z } from "zod";

export const acceptInviteSchema = z.object({
  token: z.string().uuid(),
});

export type AcceptInviteDTO = z.infer<typeof acceptInviteSchema>;
