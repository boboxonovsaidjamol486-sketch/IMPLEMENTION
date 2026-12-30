// The frozen M1 permission catalogue and role baselines (TDOC-03 §§11, 12.2; A.9 item 08).
// tests/unit/authorization.test.ts compares them with the specification.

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

export const ROLES = [
  "OWNER",
  "ADMIN",
  "MODERATOR",
  "CONTENT_EDITOR",
  "REGISTERED_USER",
  "GUEST",
] as const;
export type Role = (typeof ROLES)[number];

const GUEST: readonly Permission[] = [
  "content.read_public",
  "profile.read_public",
  "collections.read_public",
];

export const ROLE_BASELINES: Readonly<Record<Role, readonly Permission[]>> = {
  OWNER: PERMISSIONS,
  ADMIN: [],
  MODERATOR: [
    "content.read_public",
    "content.read_restricted",
    "reports.view",
    "reports.manage",
    "moderation.hide_content",
    "moderation.remove_content",
    "moderation.restrict_user",
    "moderation.review_appeals",
  ],
  CONTENT_EDITOR: [
    "content.read_public",
    "content.read_restricted",
    "content.create_lab",
    "content.edit_own",
    "sources.manage",
    "topic_library.manage",
  ],
  REGISTERED_USER: [
    "content.read_public",
    "content.create_community",
    "content.edit_own",
    "community.comment",
    "community.react",
    "community.report",
    "profile.update_self",
    "profile.export_self",
    "profile.delete_self",
    "collections.create_self",
    "collections.manage_self",
    "collections.read_public",
    "collections.read_private_self",
  ],
  GUEST,
};

/** What a visitor without an identity may do. */
export const PUBLIC_PERMISSIONS: ReadonlySet<Permission> = new Set(GUEST);

/** Codes an ALLOW override may give to anyone. All others need Owner or Admin (TDOC-02 §18.6). */
export const ORDINARY_PERMISSIONS: ReadonlySet<Permission> = new Set([
  ...ROLE_BASELINES.MODERATOR,
  ...ROLE_BASELINES.CONTENT_EDITOR,
  ...ROLE_BASELINES.REGISTERED_USER,
]);

/** Role and permission governance (§11.2): never given by override. */
export const OWNER_ONLY: ReadonlySet<Permission> = new Set(
  PERMISSIONS.filter((p) => p.startsWith("roles.") || p.startsWith("permissions.")),
);

/** Need a TOTP code at most two minutes old (§14, A.9 item 04). */
export const SENSITIVE: ReadonlySet<Permission> = new Set([
  "roles.assign",
  "roles.modify",
  "roles.revoke",
  "permissions.grant",
  "permissions.revoke",
  "users.ban",
  "settings.manage",
  "billing.manage",
  "refunds.manage",
]);

/** Sensitive only when done in bulk (§14). */
export const SENSITIVE_IN_BULK: ReadonlySet<Permission> = new Set([
  "users.export",
  "users.delete",
  "analytics.export",
]);

/** Apply only to the actor's own records (§§12.1, 13.5, 25.1). */
export const OWN_RESOURCE_ONLY: ReadonlySet<Permission> = new Set([
  "profile.update_self",
  "profile.export_self",
  "profile.delete_self",
  "content.edit_own",
  "collections.create_self",
  "collections.manage_self",
  "collections.read_private_self",
]);
