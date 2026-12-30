-- M1-SEQ-04. Roles, the 57 permission codes (TDOC-03 §11) and default grants (§12.2).
-- Safe to run again: existing rows are left unchanged.

insert into public.roles (code, name, description) values
  ('OWNER', 'Owner', 'All catalog permissions, subject to the Owner invariants.'),
  ('ADMIN', 'Admin', 'No implicit permissions; each grant is explicit.'),
  ('MODERATOR', 'Moderator', 'Report and moderation work.'),
  ('CONTENT_EDITOR', 'Content Editor', 'Editorial drafting and sources.'),
  ('REGISTERED_USER', 'Registered User', 'Verified member.'),
  ('GUEST', 'Guest', 'Public read access.')
on conflict (code) do nothing;

insert into public.permissions (code, description) values
  ('users.view', 'View user records within assigned scope.'),
  ('users.view_sensitive', 'View specifically classified sensitive account fields.'),
  ('users.restrict', 'Apply an authorized temporary restriction.'),
  ('users.suspend', 'Suspend an account within assigned authority.'),
  ('users.ban', 'Permanently ban an account; sensitive-action verification required.'),
  ('users.restore', 'Restore an eligible account through an audited transition.'),
  ('users.export', 'Export user data within approved scope; bulk export requires extra verification.'),
  ('users.delete', 'Initiate or execute authorized deletion; bulk operations require extra verification.'),
  ('profile.read_public', 'Read explicitly public profile fields.'),
  ('profile.update_self', 'Update the actor''s own permitted profile fields.'),
  ('profile.export_self', 'Request/export the actor''s own available account data.'),
  ('profile.delete_self', 'Request deletion of the actor''s own account.'),
  ('roles.view', 'View role definitions and assignments within permitted scope.'),
  ('roles.assign', 'Assign a team role to another user; Owner-only protected operation.'),
  ('roles.modify', 'Modify role assignment or delegated role configuration; Owner-only protected operation.'),
  ('roles.revoke', 'Revoke a role assignment; Owner-only protected operation.'),
  ('permissions.view', 'View permission catalog and effective permission summary.'),
  ('permissions.grant', 'Create a scoped or temporary permission grant; Owner-only protected operation.'),
  ('permissions.revoke', 'Revoke a permission grant or override; Owner-only protected operation.'),
  ('content.read_public', 'Read public content.'),
  ('content.read_restricted', 'Read non-public content within assigned editorial/moderation scope.'),
  ('content.create_community', 'Create own Community content.'),
  ('content.create_lab', 'Create Lab Original drafts.'),
  ('content.edit_own', 'Edit own content within lifecycle rules.'),
  ('content.edit_any', 'Edit content within explicitly assigned administrative/editorial scope.'),
  ('content.review', 'Review content submitted for editorial approval.'),
  ('content.publish', 'Publish approved content; not granted to Content Editor by default.'),
  ('content.unpublish', 'Unpublish content within assigned authority.'),
  ('content.delete', 'Delete/archive content within assigned authority and retention rules.'),
  ('sources.manage', 'Add, edit and review content source/provenance records.'),
  ('topic_library.manage', 'Manage Topic Library entries.'),
  ('community.comment', 'Create comments/replies where community rules allow.'),
  ('community.react', 'React to eligible content.'),
  ('community.report', 'Submit a report.'),
  ('reports.view', 'View reports within assigned moderation scope.'),
  ('reports.manage', 'Triage and manage reports.'),
  ('moderation.hide_content', 'Hide content within assigned authority.'),
  ('moderation.remove_content', 'Remove content within assigned authority.'),
  ('moderation.restrict_user', 'Apply an authorized user restriction.'),
  ('moderation.review_appeals', 'Review and process appeals within assigned authority.'),
  ('collections.create_self', 'Create own Collections.'),
  ('collections.manage_self', 'Manage own Collections and their items.'),
  ('collections.read_public', 'Read public Collections.'),
  ('collections.read_private_self', 'Read own private Collections.'),
  ('finance.view', 'View authorized finance information.'),
  ('billing.view', 'View billing records within approved scope.'),
  ('billing.manage', 'Manage subscriptions and billing configuration.'),
  ('refunds.manage', 'Initiate/manage refunds under the approved billing workflow.'),
  ('discounts.manage', 'Manage discount campaigns and redemptions.'),
  ('analytics.view', 'View platform analytics within assigned scope.'),
  ('analytics.export', 'Export analytics; bulk export requires additional verification.'),
  ('settings.view', 'View non-secret platform settings.'),
  ('settings.manage', 'Change platform settings; critical changes require additional verification.'),
  ('audit_logs.view', 'Read audit records within approved scope.'),
  ('security.manage', 'Manage security controls and incident response within assigned scope.'),
  ('integrations.manage', 'Manage approved third-party integrations and provider configuration.'),
  ('system.jobs.manage', 'Inspect and operate background jobs, including audited dead-letter replay.')
on conflict (code) do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r cross join public.permissions p where r.code = 'OWNER'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r join public.permissions p on p.code in (
  'content.read_public',
  'content.read_restricted',
  'reports.view',
  'reports.manage',
  'moderation.hide_content',
  'moderation.remove_content',
  'moderation.restrict_user',
  'moderation.review_appeals'
) where r.code = 'MODERATOR'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r join public.permissions p on p.code in (
  'content.read_public',
  'content.read_restricted',
  'content.create_lab',
  'content.edit_own',
  'sources.manage',
  'topic_library.manage'
) where r.code = 'CONTENT_EDITOR'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r join public.permissions p on p.code in (
  'content.read_public',
  'content.create_community',
  'content.edit_own',
  'community.comment',
  'community.react',
  'community.report',
  'profile.update_self',
  'profile.export_self',
  'profile.delete_self',
  'collections.create_self',
  'collections.manage_self',
  'collections.read_public',
  'collections.read_private_self'
) where r.code = 'REGISTERED_USER'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r join public.permissions p on p.code in (
  'content.read_public',
  'profile.read_public',
  'collections.read_public'
) where r.code = 'GUEST'
on conflict do nothing;
