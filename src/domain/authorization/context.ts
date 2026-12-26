import { z } from "zod";

export const ACCOUNT_STATUSES = [
  "ACTIVE",
  "PENDING_VERIFICATION",
  "RESTRICTED",
  "SUSPENDED",
  "BANNED",
  "DELETION_REQUESTED",
  "DELETION_SCHEDULED",
  "DELETED_ANONYMIZED",
] as const;
const ROLE = z.enum(["OWNER", "ADMIN", "MODERATOR", "CONTENT_EDITOR", "REGISTERED_USER", "GUEST"]);

/** Shape returned by public.my_authorization_context(). Anything unexpected fails to parse and so denies. */
export const authorizationContext = z.object({
  userId: z.uuid(),
  displayName: z.string(),
  status: z.enum(ACCOUNT_STATUSES),
  /** This session was opened with an independently approved authenticator. */
  trustedMfa: z.boolean(),
  roles: z.array(ROLE),
  roleGrants: z.array(z.object({ role: ROLE, permission: z.string() })),
  overrides: z.array(z.object({ permission: z.string(), effect: z.enum(["ALLOW", "DENY"]) })),
});
export type AuthorizationContext = z.infer<typeof authorizationContext>;
