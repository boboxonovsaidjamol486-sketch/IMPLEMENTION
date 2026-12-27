/** Canonical catalog (TDOC-03 §11). A database test keeps this identical to the seeded rows. */
export const PERMISSIONS = [
  "users.view",
  "users.view_sensitive",
  "users.restrict",
  "users.suspend",
  "users.ban",
  "users.restore",
  "users.export",
  "users.delete",
  "profile.read_public",
  "profile.update_self",
  "profile.export_self",
  "profile.delete_self",
  "roles.view",
  "roles.assign",
  "roles.modify",
  "roles.revoke",
  "permissions.view",
  "permissions.grant",
  "permissions.revoke",
  "content.read_public",
  "content.read_restricted",
  "content.create_community",
  "content.create_lab",
  "content.edit_own",
  "content.edit_any",
  "content.review",
  "content.publish",
  "content.unpublish",
  "content.delete",
  "sources.manage",
  "topic_library.manage",
  "community.comment",
  "community.react",
  "community.report",
  "reports.view",
  "reports.manage",
  "moderation.hide_content",
  "moderation.remove_content",
  "moderation.restrict_user",
  "moderation.review_appeals",
  "collections.create_self",
  "collections.manage_self",
  "collections.read_public",
  "collections.read_private_self",
  "finance.view",
  "billing.view",
  "billing.manage",
  "refunds.manage",
  "discounts.manage",
  "analytics.view",
  "analytics.export",
  "settings.view",
  "settings.manage",
  "audit_logs.view",
  "security.manage",
  "integrations.manage",
  "system.jobs.manage",
] as const;

export type Permission = (typeof PERMISSIONS)[number];
type Set_ = ReadonlySet<Permission>;

export const GUEST_PERMISSIONS: Set_ = new Set([
  "content.read_public",
  "profile.read_public",
  "collections.read_public",
]);
/** Protected operations no grant or override can give to a non-Owner. */
export const OWNER_ONLY: Set_ = new Set([
  "roles.assign",
  "roles.modify",
  "roles.revoke",
  "permissions.grant",
  "permissions.revoke",
]);
/** Allowed only on the actor's own resource. */
export const OWN_RESOURCE: Set_ = new Set([
  "profile.update_self",
  "profile.export_self",
  "profile.delete_self",
  "content.edit_own",
  "collections.manage_self",
  "collections.read_private_self",
]);
/** A permission is not enough: the record must also be in the actor's assigned scope. */
export const SCOPED: Set_ = new Set([
  "users.view",
  "users.view_sensitive",
  "users.restrict",
  "content.read_restricted",
  "content.edit_any",
  "content.review",
  "content.create_lab",
  "sources.manage",
  "topic_library.manage",
  "reports.view",
  "reports.manage",
  "moderation.hide_content",
  "moderation.remove_content",
  "moderation.restrict_user",
  "moderation.review_appeals",
  "audit_logs.view",
]);
/** Needs recent re-authentication and a recorded reason (TDOC-03 §14). */
export const SENSITIVE: Set_ = new Set([
  ...OWNER_ONLY,
  "users.restrict",
  "users.suspend",
  "users.restore",
  "moderation.restrict_user",
  "users.ban",
  "users.export",
  "users.delete",
  "analytics.export",
  "settings.manage",
  "security.manage",
  "billing.manage",
  "refunds.manage",
  "integrations.manage",
]);

/** Needs recent re-authentication; the user is not asked for a reason (TDOC-03 §25.1). */
export const REAUTH_SELF: Set_ = new Set(["profile.export_self", "profile.delete_self"]);

export const isPermission = (value: string): value is Permission => (PERMISSIONS as readonly string[]).includes(value);
