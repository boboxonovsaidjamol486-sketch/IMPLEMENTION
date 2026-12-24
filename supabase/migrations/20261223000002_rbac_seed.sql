-- Canonical roles (TDOC-03 §10), permissions (§11) and default grants (§12.2).
insert into public.roles (code, name, description) values
  ('OWNER', 'Owner', 'Full platform control, subject to protected invariants'),
  ('ADMIN', 'Admin', 'Platform operations within explicitly delegated permissions'),
  ('MODERATOR', 'Moderator', 'Community reports, moderation and authorized appeals'),
  ('CONTENT_EDITOR', 'Content Editor', 'Lab Originals, Topic Library and source management'),
  ('REGISTERED_USER', 'Registered User', 'Verified account holder'),
  ('GUEST', 'Guest', 'Unauthenticated public read access');

insert into public.permissions (code, description) values
  ('users.view', 'View user records within assigned scope'),
  ('users.view_sensitive', 'View classified sensitive account fields'),
  ('users.restrict', 'Apply a temporary restriction'),
  ('users.suspend', 'Suspend an account'),
  ('users.ban', 'Permanently ban an account'),
  ('users.restore', 'Restore an eligible account'),
  ('users.export', 'Export user data within scope'),
  ('users.delete', 'Initiate or execute authorized deletion'),
  ('profile.read_public', 'Read public profile fields'),
  ('profile.update_self', 'Update own permitted profile fields'),
  ('profile.export_self', 'Export own account data'),
  ('profile.delete_self', 'Request deletion of own account'),
  ('roles.view', 'View role definitions and assignments'),
  ('roles.assign', 'Assign a team role'),
  ('roles.modify', 'Modify a role assignment or delegation'),
  ('roles.revoke', 'Revoke a role assignment'),
  ('permissions.view', 'View the permission catalog'),
  ('permissions.grant', 'Create a scoped or temporary grant'),
  ('permissions.revoke', 'Revoke a grant or override'),
  ('content.read_public', 'Read public content'),
  ('content.read_restricted', 'Read non-public content within scope'),
  ('content.create_community', 'Create own community content'),
  ('content.create_lab', 'Create Lab Original drafts'),
  ('content.edit_own', 'Edit own content'),
  ('content.edit_any', 'Edit content within assigned scope'),
  ('content.review', 'Review submitted content'),
  ('content.publish', 'Publish approved content'),
  ('content.unpublish', 'Unpublish content'),
  ('content.delete', 'Delete or archive content'),
  ('sources.manage', 'Manage source and provenance records'),
  ('topic_library.manage', 'Manage Topic Library entries'),
  ('community.comment', 'Create comments and replies'),
  ('community.react', 'React to content'),
  ('community.report', 'Submit a report'),
  ('reports.view', 'View reports within scope'),
  ('reports.manage', 'Triage and manage reports'),
  ('moderation.hide_content', 'Hide content'),
  ('moderation.remove_content', 'Remove content'),
  ('moderation.restrict_user', 'Apply a user restriction'),
  ('moderation.review_appeals', 'Review appeals'),
  ('collections.create_self', 'Create own collections'),
  ('collections.manage_self', 'Manage own collections'),
  ('collections.read_public', 'Read public collections'),
  ('collections.read_private_self', 'Read own private collections'),
  ('finance.view', 'View finance information'),
  ('billing.view', 'View billing records'),
  ('billing.manage', 'Manage billing configuration'),
  ('refunds.manage', 'Manage refunds'),
  ('discounts.manage', 'Manage discount campaigns'),
  ('analytics.view', 'View analytics'),
  ('analytics.export', 'Export analytics'),
  ('settings.view', 'View non-secret settings'),
  ('settings.manage', 'Change platform settings'),
  ('audit_logs.view', 'Read audit records'),
  ('security.manage', 'Manage security controls and incidents'),
  ('integrations.manage', 'Manage third-party integrations'),
  ('system.jobs.manage', 'Operate background jobs');

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from public.roles r cross join public.permissions p where r.code = 'OWNER';

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id from (values
  ('MODERATOR', array['content.read_public','content.read_restricted','reports.view','reports.manage',
    'moderation.hide_content','moderation.remove_content','moderation.restrict_user','moderation.review_appeals']),
  ('CONTENT_EDITOR', array['content.read_public','content.read_restricted','content.create_lab','content.edit_own',
    'sources.manage','topic_library.manage']),
  ('REGISTERED_USER', array['content.read_public','content.create_community','content.edit_own','community.comment',
    'community.react','community.report','profile.update_self','profile.export_self','profile.delete_self',
    'collections.create_self','collections.manage_self','collections.read_public','collections.read_private_self']),
  ('GUEST', array['content.read_public','profile.read_public','collections.read_public'])
) as grants (role_code, codes)
join public.roles r on r.code = grants.role_code
join public.permissions p on p.code = any (grants.codes);
