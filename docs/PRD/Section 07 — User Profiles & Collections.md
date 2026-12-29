# SECTION 07 — USER PROFILES & COLLECTIONS

**Product:** WHAT IF LAB  
**Document Type:** Product Requirements Document (PRD)  
**Version:** 1.0  
**Status:** Pending Final Approval  
**Section:** 07 of 12

---

## 1. PURPOSE & OBJECTIVES

This section defines the complete User Profiles and Collections system for WHAT IF LAB.

The system must allow users to establish an intellectual identity, express their interests, showcase their creations, organize discovered knowledge, build personal knowledge libraries, and explore collections created by other members.

Collections must function as structured personal knowledge libraries rather than simple bookmarks.

### Core Objectives

- Give every registered user a customizable intellectual profile.
- Allow users to express multiple areas of curiosity.
- Provide an original platform-created avatar library.
- Enable users to organize Topics, Connections, and What If scenarios.
- Support public and private collections.
- Make high-quality public collections discoverable.
- Provide templates for faster collection creation.
- Offer collection management, activity history, and basic analytics.
- Support secure data export and import.
- Integrate profiles and collections with the wider WHAT IF LAB ecosystem.

---

# 2. USER PROFILE SYSTEM

## PROF-001 — User Profile Structure & Identity

Every registered user must have a dedicated profile.

### Required Profile Fields

- Unique Username.
- Display Name.
- Platform Avatar.
- Short Bio.
- Areas of Curiosity.
- Join Date.
- Unique Public Profile URL.

### Intellectual Identity

Users must be able to represent multiple interests across different disciplines.

Profiles should communicate what users are interested in exploring rather than restricting them to one professional identity.

### Profile Activity

Profiles may display:

- Created Topics.
- Created Connections.
- Created What If scenarios.
- Public Collections.
- Community Contributions.
- Public Achievements and Awards.

### Visual Direction

The profile system must follow the official WHAT IF LAB design identity:

- Distinctive warm ochre and mustard-gold accents.
- White and warm cream surfaces.
- Restrained natural complementary colors.
- Scientific illustrations and original visual textures.
- Editorial layouts.
- Responsive desktop and mobile experiences.

Generic blue/purple technology aesthetics must be avoided.

---

## PROF-002 — Profile Layout & Navigation

The profile page must provide a consistent structure.

### Profile Header

Display:

- Avatar.
- Display Name.
- Username.
- Bio.
- Join Date.
- Areas of Curiosity.
- Edit Profile action for the profile owner.

### Profile Navigation Tabs

| Tab | Purpose |
|---|---|
| Overview | Profile summary and featured content |
| Creations | Topics, Connections, and What If creations |
| Collections | Public collections |
| Contributions | Community activity |
| Achievements | Awards and recognitions |

### Overview Content

The Overview page should include:

- Introduction.
- Areas of Curiosity.
- Featured Creation.
- Recent Creations.
- Featured Collections.
- Recent Achievements.

Users must be able to select one featured creation and multiple featured collections.

### Responsive Layout

- Desktop: editorial profile layout.
- Tablet: adaptive content grid.
- Mobile: compact profile header and accessible navigation.

---

## PROF-003 — Public Profile & Visibility

Profiles must support public visibility with user-controlled information.

### Public Profile Information

Subject to user visibility settings:

- Username.
- Display Name.
- Avatar.
- Bio.
- Areas of Curiosity.
- Public Creations.
- Public Collections.
- Community Contributions.
- Public Awards.
- Join Date.

### Private Information

The following must never be exposed publicly:

- Email address.
- Password and authentication credentials.
- Active session information.
- Private Collections.
- Moderation records.
- Billing information.
- Security-related account information.

### Visibility Controls

Users must be able to control eligible profile fields and collection visibility.

The default profile model is public, with individual visibility controls where appropriate.

### Public URLs and Indexing

- Every profile must have a unique public URL.
- Guests may view public profiles without signing in.
- Public profiles may be indexed by search engines.
- Private information must never be included in SEO metadata.
- Private collections must not be publicly accessible or indexed.

### Security

All visibility rules must be enforced server-side.

Database Row Level Security (RLS) and separate public/private data access paths must prevent unauthorized access.

---

## PROF-004 — Profile Editing & Account Identity

Users must be able to edit:

- Display Name.
- Username.
- Bio.
- Avatar.
- Areas of Curiosity.
- Featured Creation.
- Featured Collections.

### Username Rules

The system must support:

- Username availability checking.
- Uniqueness enforcement.
- Character and length restrictions.
- Reserved and prohibited usernames.
- Safe username changes.
- Redirect handling for previous public profile URLs where technically and operationally appropriate.

### Username Change Policy

Recommended minimum interval: one username change every 30 days.

Display Names may be changed more frequently.

### Profile Settings

Provide:

- Edit Profile.
- Change Avatar.
- Manage Interests.
- Manage Featured Content.
- Preview Public Profile.

### Validation and Security

- Validate all profile changes on the server.
- Enforce username uniqueness at database level.
- Apply bio length limits.
- Sanitize user-provided text.
- Prevent XSS.
- Record relevant security-sensitive identity changes in audit logs.

---

## PROF-005 — Avatar Library & Selection System

WHAT IF LAB must provide an original platform-created 2D avatar library.

User-uploaded profile photographs and custom image uploads are not supported in the MVP.

### Avatar Categories

1. Abstract Scientific.
2. Geometric.
3. Nature & Biology.
4. Astronomy.
5. Mathematics.
6. Creative Objects.
7. Experimental Art.

### Design Requirements

Avatars must follow the platform's original visual identity:

- Warm ochre and mustard-gold.
- White and cream.
- Restrained natural colors.
- Scientific illustrations.
- Distinctive artistic compositions.

### Avatar Selection

Users must be able to:

- Browse avatar categories.
- Preview avatars.
- Select an avatar.
- Change avatars at any time.

### Basic and Pro

- Basic users receive the starter avatar library.
- Pro users may receive additional exclusive avatar collections, limited editions, and early access to new designs.
- Avatar selection must not affect reputation, ranking, or community privileges.

### Initial Library

Target: 40–60 original avatars at launch.

### Technical Requirements

Store avatar identifiers and metadata rather than accepting user-uploaded avatar files.

Optimize assets for fast delivery and responsive display.

---

## PROF-006 — Areas of Curiosity & Interest Management

Users must be able to select multiple areas of interest.

### Main Categories

1. Science & Nature.
2. Technology & Engineering.
3. Design & Creativity.
4. History & Society.
5. Human & Mind.
6. Mathematics.
7. Arts & Culture.
8. Everyday World.

### Interest Priorities

Users may organize interests into three levels:

- Primary Interests.
- Secondary Interests.
- Exploring.

### Personalization Integration

Areas of Curiosity may influence:

- Discover recommendations.
- Topic suggestions.
- Unexpected Connections.
- What If scenarios.
- Weekly Discovery.
- Related Discoveries.

### Exploration Diversity

The system must not trap users inside a narrow recommendation bubble.

Recommendations should periodically introduce new disciplines and unexpected cross-disciplinary content.

### Privacy

Interest visibility must be user-controlled.

The platform must not infer sensitive personal attributes from selected interests.

---

# 3. PERSONAL COLLECTIONS SYSTEM

## COLL-001 — Personal Collections System

Collections are personal knowledge libraries.

Users must be able to save and organize:

- Topics.
- Connections.
- What If scenarios.

### Collection Creation Fields

Each Collection must support:

- Name.
- Description.
- Cover Illustration.
- Public or Private visibility.
- Creation Date.
- Saved Item Count.

### Example Collections

- My Physics Discoveries.
- Future Game Design Ideas.
- Interesting Connections.
- Questions About Space.
- Ideas Worth Exploring.

### Management

Users must be able to:

- Create Collections.
- Edit names and descriptions.
- Change cover illustrations.
- Add and remove items.
- Reorder items.
- Change visibility.
- Delete Collections.

### Organization

Support:

- Drag-and-drop item ordering.
- Search within a Collection.
- Category filtering.
- Sorting by date.
- Saving the same item into multiple Collections.

### Subscription Integration

- Basic users have a limited number of Collections.
- Pro users have unlimited personal Collections.
- The exact Basic Collection limit is defined in Section 09.

### Technical Requirements

Every Collection must have:

- Unique ID.
- Owner ID.
- Visibility status.
- Creation and update timestamps.
- Associated content references.

Prevent accidental duplicate entries within the same Collection.

Deleted or unavailable content must be handled gracefully without breaking the Collection page.

---

## COLL-002 — Collection Sharing & Collaboration

### Public Collection Sharing

Users must be able to:

- Share Public Collections through unique URLs.
- Share links externally.
- Display Collections on their public profile.
- Allow guests to view Public Collections without registration.

### Private Collections

Private Collections must:

- Be visible only to their owner.
- Remain inaccessible through public URLs.
- Be excluded from search engine indexing.
- Be protected against unauthorized API access.

### Collaborative Collections

Collaborative Collections are a future feature, not an MVP requirement.

The future permission model should support:

| Role | Permissions |
|---|---|
| Owner | Full Collection management |
| Editor | Add, remove, and organize content |
| Viewer | View-only access |

### Sharing Controls

Owners must be able to:

- Change Public/Private status.
- Create and revoke share links.
- Feature Collections on their profile.
- Manage future collaboration permissions.

### Share Link Security

- Use unpredictable, secure tokens.
- Support link revocation.
- Stop access immediately after revocation.
- Avoid exposing internal database identifiers as security credentials.

### MVP Scope

Public and Private sharing are included.

Collaborative editing is deferred.

---

## COLL-003 — Collection Discovery & Exploration

WHAT IF LAB must provide an Explore Collections experience.

### Discovery Sections

- Featured Collections.
- Popular Collections.
- Recently Created.
- Editor's Picks.
- Unexpected Collections.

### Collection Categories

- Science.
- Technology.
- Design.
- History.
- Mathematics.
- Arts.
- Psychology.
- Multidisciplinary.

A Collection may belong to multiple categories.

### Collection Preview

Collection cards should display:

- Cover Illustration.
- Collection Name.
- Creator.
- Short Description.
- Content Count.
- Categories.
- Featured Status where applicable.

### Ranking Principles

Ranking must consider:

- Collection quality.
- Content relevance.
- Content freshness.
- Creator activity and trust signals.
- User interests.
- Category diversity.
- Opportunities for new creators.

Popularity alone must not determine ranking.

Pro subscription status must not provide ranking advantages.

### User Actions

Users may:

- Open Collections.
- Save or copy Collections into their own library.
- Visit creator profiles.
- Share Collections.
- Report inappropriate Collections.

Saving or copying another user's Collection must never modify the original.

### Owner Editorial Controls

The Owner must be able to:

- Feature Collections.
- Select Editor's Picks.
- Manage Collection categories.
- Review reported Collections.
- Hide or remove inappropriate Collections according to moderation policies.

### MVP Scope

- Public Collection discovery.
- Category browsing.
- Featured Collections.
- Creator profile navigation.
- Sharing and saving.

Advanced semantic recommendations are future functionality.

---

## COLL-004 — Collection Organization & Smart Management

### Organization Tools

Users must be able to:

- Reorder content using drag-and-drop.
- Search inside Collections.
- Filter by category.
- Sort by date.
- Filter by content type.
- Add the same item to multiple Collections.

### Collection Folders

Users must be able to group Collections into folders.

Example folder structure:

- Science.
- Game Development.
- Philosophy.
- Future Ideas.

Folders are organizational containers and must not change the underlying ownership or visibility of their Collections.

### Collection Metadata

Each Collection must support:

- Name.
- Description.
- Cover.
- Categories.
- Item Count.
- Created Date.
- Last Updated.
- Visibility.
- Owner.

### Bulk Actions

Users must be able to select multiple items and:

- Move them to another Collection.
- Copy them.
- Remove them.
- Change their categories where supported.

### Collection Health

The system should identify:

- Deleted content references.
- Duplicate entries.
- Empty Collections.
- Unavailable or broken external links.

Users may be offered appropriate cleanup actions.

### Subscription Integration

Basic users receive core organization features.

Pro users receive unlimited Collections and advanced organization capabilities.

### MVP Scope

Collection Folders and Bulk Actions are included in the Professional MVP.

---

## COLL-005 — Collection Templates & Starter Kits

WHAT IF LAB must provide ready-made Collection templates.

### Template Library

Initial template examples:

- Science Explorer.
- Creative Thinker.
- Future Creator.
- Deep Questions.

Templates must help users create structured Collections without starting from an empty page.

### Template Features

Each template should support:

- Preview.
- Description.
- Recommended categories.
- Suggested Collection structure.
- Create from Template.
- Personalization after creation.

### Custom Templates

Users may save their own Collection structure as a personal template.

Community-published templates are a future feature.

### Owner Controls

The Owner must be able to:

- Create official templates.
- Edit templates.
- Feature templates.
- Archive outdated templates.
- Manage template categories.

### MVP Scope

Launch with approximately 8–12 original official templates.

Template functionality must be available to Basic users.

Pro users may receive additional exclusive template collections.

---

## COLL-006 — Collection Activity & Version History

### Activity History

Each Collection must maintain a basic activity history.

Record events such as:

- Collection creation.
- Name or description changes.
- Items added or removed.
- Cover changes.
- Visibility changes.
- Collection deletion.

### Version History

Full version history is a future feature.

The planned system should support meaningful snapshots of previous Collection states.

### Restore

Future functionality may allow users to:

- Restore accidentally removed items.
- Restore previous item ordering.
- Compare Collection versions.
- Restore a previous Collection state.

Restoration must require user confirmation.

### Privacy

- Collection activity history is visible only to the owner.
- Public visitors must not see internal management history.
- Important changes must be recorded securely on the server.
- Future collaborative Collections must record which participant performed each change.

### MVP Scope

Include basic activity history and last-updated information.

Full version restoration and comparison are deferred.

---

## COLL-007 — Collection Insights & Personal Analytics

Users must receive useful statistics about their personal knowledge libraries.

### Collection Overview

Display:

- Total Collections.
- Saved Topics.
- Saved Connections.
- Saved What If scenarios.
- Public Collections.
- Private Collections.
- Most active Collections.

### Personal Knowledge Insights

Provide optional insights into:

- Most frequently explored categories.
- Recently updated Collections.
- Most frequently saved content types.
- Growth of the user's knowledge library over time.

### Activity Trends

Support basic:

- Weekly activity.
- Monthly activity.
- Recently added content.
- Collection growth.

### Privacy

- Personal Collection analytics are visible only to the owner.
- Public statistics must not expose private information.
- Analytics collection must follow data minimization principles.

### Basic and Pro

**Basic:**
- Core Collection statistics.

**Pro:**
- Extended insights.
- Historical charts.
- Category-level analysis.

### MVP Scope

Implement basic statistics and simple activity indicators.

Advanced analytics are deferred.

---

## COLL-008 — Collection Export, Import & Backup

Users must be able to preserve and transfer their Collection data.

### Collection Export

Supported formats:

| Format | Purpose |
|---|---|
| JSON | Structured data export and re-import |
| PDF | Reading, sharing, and printing |
| CSV | Collection metadata and item lists |

### MVP Export

- JSON Export.
- PDF Export.

CSV Export may be added in a later iteration.

### Collection Import

Users may import a previously exported JSON archive.

### Import Workflow

1. User selects an archive.
2. System validates its format and security.
3. System previews Collection contents.
4. System identifies duplicate items.
5. User reviews and confirms.
6. System creates the imported Collection.

### Import Protection

- Never silently overwrite existing Collections.
- Validate every imported field.
- Enforce ownership and permissions.
- Reject malformed or unsafe archives.
- Handle unavailable content references gracefully.
- Preserve available source attribution and creator information.

### Backup & Recovery

The platform must provide secure infrastructure backups and recovery procedures.

- Regular database backups.
- Secure backup storage.
- Recovery procedures.
- Periodic restore testing.
- Protection against accidental deletion and infrastructure failure.

### Data Ownership

Users may export their own Collection information.

Exports must not disclose other users' private information.

Collection export/import is separate from the full Account Data Export system defined in Sections 02 and 11.

### Basic and Pro

Core JSON export/import must be available to all users.

Pro may receive additional backup and export conveniences.

---

## COLL-009 — User Profiles & Collections Final Integration

This requirement connects the Profile and Collections systems to the wider WHAT IF LAB product.

### Profile Integration

The profile must integrate:

- User Identity.
- Avatar.
- Bio.
- Areas of Curiosity.
- Creations.
- Public Collections.
- Community Contributions.
- Achievements.
- Featured Content.

### Collections Integration

Collections must integrate with:

- Discover.
- Topics.
- Connections.
- What If.
- Community.
- User Profiles.
- Search.
- Notifications.
- Subscription System.

### Navigation

The profile navigation must include:

1. Overview.
2. Creations.
3. Collections.
4. Contributions.
5. Achievements.

### Notifications Integration

Relevant notifications may include:

- Collection-related sharing activity.
- Invitations to future Collaborative Collections.
- Collection-related moderation decisions.

Notification preferences and delivery rules are defined in Section 08.

### Performance

- Pagination or suitable incremental loading.
- Lazy loading.
- Optimized image delivery.
- Database indexing.
- Server-side permission checks.
- RLS.
- Responsive desktop and mobile interfaces.

---

# 4. PROFESSIONAL MVP SCOPE

The following features are included in the Professional MVP.

| Feature | MVP Status |
|---|---|
| User Profiles | Included |
| Profile Editing | Included |
| Avatar Library | Included |
| Areas of Curiosity | Included |
| Public Profile | Included |
| Public and Private Collections | Included |
| Collection Folders | Included |
| Bulk Actions | Included |
| Explore Collections | Included |
| Collection Templates | Included |
| Basic Activity History | Included |
| Basic Collection Analytics | Included |
| JSON Export | Included |
| PDF Export | Included |
| JSON Import | Included |
| Collaborative Collections | Future |
| Full Version History and Restore | Future |
| Advanced Collection Analytics | Future |
| Community Templates | Future |
| Advanced Personal Backup | Future |

---

# 5. SUBSCRIPTION & ACCESS RULES

### Basic Users

Basic users must have access to:

- Core profile functionality.
- Starter avatar library.
- Areas of Curiosity.
- Basic Collection creation and management.
- Public and Private Collections.
- Explore Collections.
- Official Collection templates.
- Core Collection organization.
- Basic Collection analytics.
- JSON Export and Import.
- PDF Export.

Basic Collection quantity limits are defined in Section 09.

### Pro Users

Pro users receive:

- Unlimited personal Collections.
- Exclusive avatar collections.
- Additional template collections.
- Advanced organization conveniences.
- Extended Collection analytics.
- Additional export and backup conveniences.

### Fairness

Subscription status must not directly influence:

- Community reputation.
- Scientific content credibility.
- Discovery ranking.
- Editorial verification.
- Community awards or quality assessments.

Subscription-based benefits must remain transparent and must not compromise the platform's intellectual quality.

---

# 6. SECURITY & PRIVACY REQUIREMENTS

The Profile and Collections systems must follow the platform-wide security architecture.

### Access Control

- Enforce ownership checks server-side.
- Use database RLS policies.
- Separate public and private data access.
- Prevent unauthorized Collection modification.
- Validate every import and export operation.
- Protect private Collection identifiers and content.

### Data Protection

- Minimize personal data collection.
- Do not expose private profile information.
- Do not expose private Collection contents.
- Protect export archives.
- Use secure, expiring download links where applicable.
- Prevent unauthorized sharing or data access.

### Auditability

Record appropriate security-sensitive actions, including visibility changes and administrative interventions.

### Integration

Detailed security requirements, account deletion, full account data export, retention, and legal compliance are governed by Sections 02 and 11.

---

# 7. DESIGN & USER EXPERIENCE REQUIREMENTS

All Profile and Collection interfaces must follow the WHAT IF LAB Design System.

### Visual Identity

- Warm ochre and mustard-gold as distinctive brand colors.
- White and warm cream surfaces.
- Restrained complementary natural colors.
- Scientific and editorial illustrations.
- Original Collection cover artwork.
- Clear typographic hierarchy.

### Typography

- Playfair Display: editorial headings.
- Roboto: primary interface and body text.
- IBM Plex Mono: statistics, formulas, and technical metadata.

Fonts must be integrated according to their applicable licenses.

### Responsive Design

All primary functionality must work on:

- Desktop.
- Tablet.
- Mobile.

### Accessibility

- Keyboard-accessible controls.
- Readable contrast.
- Clear focus indicators.
- Accessible labels.
- Appropriate screen-reader support.
- Usable layouts at different viewport sizes.

---

# 8. PERFORMANCE REQUIREMENTS

The implementation must support efficient use as the number of profiles and Collections grows.

Requirements:

- Paginated Collection content.
- Optimized image assets.
- Lazy loading where appropriate.
- Indexed database queries.
- Efficient ownership and visibility checks.
- No unnecessary full-table queries.
- Appropriate caching for public content.
- No private data in public caches.
- Reliable import/export processing.

Performance must be tested before production release.

---

# 9. ACCEPTANCE CRITERIA

Section 07 is considered implementation-ready only when the following criteria can be verified.

### Profile

1. A registered user can create and access a profile.
2. Users can edit permitted profile fields.
3. Username uniqueness is enforced.
4. Users can select and change platform avatars.
5. Users can manage Areas of Curiosity.
6. Public and private information is correctly separated.
7. Public profile pages work without registration.

### Collections

8. Users can create and manage Collections.
9. Users can save Topics, Connections, and What If scenarios.
10. Public and Private visibility works correctly.
11. Private Collections cannot be accessed by unauthorized users.
12. Users can organize Collections using folders.
13. Bulk Actions work correctly.
14. Explore Collections displays eligible public Collections.
15. Collection templates can be previewed and used.
16. Collection activity history records supported events.
17. Basic Collection statistics display accurate data.
18. JSON export and import work securely.
19. PDF export produces readable documents.
20. Duplicate and invalid import entries are handled safely.

### Integration

21. Profiles and Collections integrate with Discover and content systems.
22. Relevant notifications integrate with Section 08.
23. Subscription entitlements integrate with Section 09.
24. Public/private access respects backend permissions.
25. The system works on desktop and mobile.

### Quality Gates

26. Unit tests pass.
27. Integration tests pass.
28. End-to-end tests pass.
29. Security and RLS tests pass.
30. No critical privacy or authorization vulnerabilities remain.

---

# 10. DEPENDENCIES & CROSS-REFERENCES

This section depends on and integrates with:

- **Section 02:** Authentication & User Accounts.
- **Section 03:** User Roles & Permissions.
- **Section 04:** Discover & Content System.
- **Section 05:** Connections & What If.
- **Section 06:** Community & Moderation.
- **Section 08:** Search, Recommendations & Notifications.
- **Section 09:** Subscription, Billing & Refunds.
- **Section 10:** Owner Control Center & Analytics.
- **Section 11:** Security, Privacy & Legal Requirements.
- **Section 12:** Technical Architecture & Acceptance Criteria.

---

# 11. FINAL SECTION STATUS

**Section:** 07 — User Profiles & Collections  
**Version:** 1.0  
**Requirements:** PROF-001–PROF-006 and COLL-001–COLL-009  
**Node Count:** 15  
**Node Decisions:** All 15 approved individually  
**Document Status:** Pending Final User Approval

**Target Repository Path:**

`docs/PRD/07_USER_PROFILES_AND_COLLECTIONS.md`

**Implementation Rule:**

No implementation should begin solely from this section. It must be integrated with the complete approved WHAT IF LAB PRD and supporting technical documentation.

---

**END OF SECTION 07**

---

## Owner amendment — 2026-12-29 (decision register §21)

**Collection limit.** A Basic user may create at most 2 Collections within any 3 consecutive calendar days (calendar days, not a rolling 72-hour window). CR-001 (maximum 5, Pro unlimited) is unchanged. The time zone of a calendar day is not yet decided.
