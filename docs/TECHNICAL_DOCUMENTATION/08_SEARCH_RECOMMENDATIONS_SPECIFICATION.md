# TDOC-08 — Search & Recommendations Specification

**Project:** WHAT IF LAB  
**Document ID:** TDOC-08  
**Version:** Working Draft 0.1  
**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Canonical subject:** Global search, discovery recommendations, personalization, exploration history and personal interest graph  
**Authority:** CR-037 approved PRD baseline; PRD Section 08 (08.001–08.015); PRD Sections 04, 05, 07, 10, 11 and 12; TDOC-02 through TDOC-07; OD-02, OD-06, OD-07 and OD-08.

---

## 1. Purpose and scope

This specification defines how WHAT IF LAB users search for, filter, rank and discover Topics, Connections, What If scenarios and other public platform resources. It defines the initial non-AI search and recommendation architecture, user-controlled personalization, exploration history and personal interest graph.

It owns:
- global search scope, indexing and query behavior;
- advanced filters, sorting, suggestions and typo tolerance;
- search result relevance and fairness requirements;
- personalized Discover recommendations and diversity controls;
- recommendation feedback and user personalization controls;
- Continue Exploring and Discovery History behavior;
- Personal Interest Nodes and the private Personal Interest Graph;
- public discovery/search projection eligibility and consistency requirements;
- acceptance criteria, dependencies and unresolved ranking/privacy/performance decisions.

Notification Center, email notifications, notification preferences, templates, weekly-digest delivery and queue/worker mechanics are part of PRD Section 08 but their canonical technical owner is **TDOC-09 — Notifications & Background Jobs**. This document defines only the search/recommendation-to-notification event and content-selection boundaries necessary for integration. It does not create a second notification architecture.

TDOC-08 is a later product-domain specification. It does not authorize migrations, application code, external search infrastructure, AI/ML deployment or production changes.

## 2. Governing requirements and architecture principles

### 2.1 Product authority

PRD Section 08 defines:
- 08.001 Global Search;
- 08.002 Advanced Search and Filtering;
- 08.003 Suggestions and Discovery Assistance;
- 08.004 Search Ranking and Result Quality;
- 08.005 Personalized Recommendation Engine;
- 08.006 Recommendation Feedback and Personal Controls;
- 08.007 Continue Exploring and Discovery History;
- 08.008 Notification Center;
- 08.009 Email Notifications and Delivery Preferences;
- 08.010 Notification Preferences and Smart Management;
- 08.011 Weekly Discovery and Editorial Digest;
- 08.012 Notification Templates;
- 08.013 Notification Delivery Infrastructure;
- 08.014 Personal Interest Nodes and Discovery Graph;
- 08.015 Final Integration and Acceptance.

### 2.2 Cross-document authority

- CR-037 establishes the approved PRD baseline and 14 canonical TDOC inventory.
- TDOC-02 owns physical schema and indexes.
- TDOC-03 owns authentication, account status, permissions and RLS.
- TDOC-04 owns editorial approval, publication and visibility transitions.
- TDOC-05 owns content identity, type/origin, versions and typed relationships.
- TDOC-06 owns billing/entitlements (canonical TDOC-06 subject).
- TDOC-07 owns community interactions, reports, moderation and visibility restrictions.
- TDOC-09 owns notification events, delivery, preferences, templates, jobs and retries.
- TDOC-10 owns storage/media security and privacy retention.
- TDOC-11 owns Owner dashboard UI and operational analytics.
- TDOC-12 owns API endpoint contracts.
- TDOC-13 owns test strategy and acceptance evidence.
- OD-02 fixes exactly three persisted content types: TOPIC, CONNECTION and WHAT_IF; origin is independent.
- OD-06 requires performance baseline measurement before Owner approval of navigation budgets; no numeric budget is approved here.
- OD-07 requires phase-specific specification approval before its dependent implementation phase.
- OD-08 keeps M1 to Foundation only.

### 2.3 Principles

- Quality and relevance over raw popularity.
- Discovery diversity and exposure to unfamiliar disciplines.
- User control and transparency over opaque personalization.
- Privacy by default for personal interests and history.
- Fair visibility regardless of subscription tier.
- No undisclosed paid placement or Pro ranking advantage.
- Non-AI, explainable MVP algorithms.
- Public search/recommendations only use content currently eligible for public visibility.
- Search indexes and recommendation projections are derived data; canonical records remain authoritative.

## 3. Searchable resource model

### 3.1 Search scope

Global search may return:
- Topics;
- Connections;
- What If scenarios;
- Community Creations (as origin/labelled content, not a separate persisted type);
- public Collections;
- public user profiles/creator records;
- categories and subcategories.

Canonical content identity and type/origin are defined by TDOC-05. Search must not introduce a fourth content type or duplicate content records.

### 3.2 Visibility eligibility

Before an item can appear in search suggestions, results, related searches, recommendations, public creator pages or Discover:
- content must have a valid public published version where required;
- editorial and visibility state must permit public access (TDOC-04);
- no active moderation hide/remove or account/privacy restriction may block access (TDOC-07/03);
- public Collection/profile visibility must permit discovery;
- private Collections and private interest data must never be indexed as public content.

Visibility is checked at query/projection time as required by the consistency design. A stale search document must not override canonical access policy. If visibility cannot be reliably evaluated, the result is excluded (fail closed).

### 3.3 Search result fields

A result may expose:
- title;
- short description/snippet;
- content/resource type;
- creator display name and safe public profile reference;
- category/subcategory;
- quality label;
- publication date;
- highlighted matching terms;
- public canonical URL;
- safe reason/relevance explanation where supported.

Never expose private profile fields, internal editorial notes, moderation records, reporter identities, private Collection names, private interest nodes or hidden content metadata.

## 4. Global search behavior

### 4.1 MVP technology

The MVP uses PostgreSQL Full-Text Search (FTS) over canonical searchable fields and a controlled search-document/projection model where needed. No dedicated search service, Elasticsearch/OpenSearch cluster, vector database or semantic-search infrastructure is required for MVP.

Search data is derived from canonical records. Search projections must be rebuildable and versioned. The exact choice between native FTS over canonical tables and a denormalized search projection is a TDOC-02/implementation decision.

### 4.2 Query behavior

The search experience supports:
- query input with instant suggestions;
- global search across approved resource types;
- matching-term highlighting;
- typo tolerance and controlled correction;
- empty-state guidance and related discovery;
- recent/popular search suggestions where privacy-safe;
- clearing the user's search history.

Search must use normalized text/tokenization appropriate to the English-only MVP. Future localization must not be blocked by the initial schema. Exact stemming, stop-word, prefix and typo-correction algorithms remain implementation choices.

### 4.3 Search history and popular queries

Search history is user-private by default. Users may clear individual entries and clear all history. Search history is not published to profiles or other users.

Popular/recent searches may be displayed only using aggregated, privacy-reviewed signals. Do not reveal a user's individual query or expose low-volume queries that could identify a person. Exact aggregation thresholds and retention remain open.

## 5. Advanced filtering and sorting

### 5.1 General filters

Support simultaneous filters for:
- content type;
- main category;
- subcategory;
- creator;
- publication date;
- last updated;
- quality label;
- public availability.

### 5.2 Content-specific filters

- Topics: subject, difficulty and category.
- Connections: connected disciplines and evidence level.
- What If: scenario type and related fields.
- Collections: category and item count (public Collections only).
- Users: public areas of curiosity and creator activity, where profile settings permit.

### 5.3 Filter interaction

The UI supports active filter chips, removing individual filters, clear-all, active filter count and preserving filters when returning to results. The server validates all filter identifiers and combinations; client-side filter state is not an authorization boundary.

### 5.4 Sorting

Core sorting:
- MOST_RELEVANT;
- NEWEST;
- MOST_POPULAR;
- HIGHEST_QUALITY.

Basic users receive core search, content/category filters and basic sorting. Pro may receive advanced filter combinations, additional sorting options and saved search presets when implemented. Important platform content must not be artificially hidden behind a subscription. Exact Pro-gated feature details must remain aligned with TDOC-06 billing/entitlement policy.

Pro status never increases search ranking, recommendation score, quality score or public visibility.

## 6. Search suggestions and discovery assistance

Suggestions may cover Topics, Connections, What If, public Collections, creators and categories. Supported assistance:
- related searches;
- typo correction;
- related terms/categories;
- empty-state recommendations;
- related Discoveries;
- recent search management.

MVP suggestions use non-AI database-driven logic. Semantic/context-aware suggestions may be introduced later under a separately reviewed AI/privacy design.

Suggestion results must apply the same visibility, privacy and authorization checks as full search. Do not reveal the existence of private or hidden resources through autocomplete, counts or error differences.

## 7. Search ranking and result quality

### 7.1 Ranking signals

Search ranking may consider:
- textual relevance;
- editorial/content quality;
- source credibility and evidence classification where relevant;
- freshness;
- user interests when personalization is enabled;
- meaningful engagement signals;
- category and creator diversity;
- explicit user feedback.

The exact feature weights, normalization and tie-breaking algorithm remain open until offline evaluation and Owner review.

### 7.2 Quality labels and classifications

The labels remain distinct:
- `VERIFIED_ORIGINAL`;
- `COMMUNITY_CREATION`;
- `COMMUNITY_FEATURED`.

Community Featured never implies scientific verification. Connection classification/evidence and What If knowledge classification remain domain fields owned by TDOC-05. Editorial status and moderation status are not quality labels.

### 7.3 Fairness and integrity

- Pro subscriptions provide no ranking advantage.
- No undisclosed paid search placement.
- Popularity is not the sole ranking factor.
- New creators receive fair exposure opportunities.
- Repetitive recommendations/results are reduced where possible.
- Moderated/restricted content follows current visibility policy.
- Manipulated engagement is filtered or discounted under reviewed anti-abuse rules.
- A recommendation/search rank is not a claim that content is scientifically correct.

Search results display title, description, type, creator, category, quality label and relevant highlighted text, subject to resource privacy and safe public fields.

## 8. Personalized recommendation engine

### 8.1 MVP approach

MVP recommendations use explainable, non-AI database-driven rules. Machine-learning personalization, embeddings and semantic recommendations are future enhancements and require separate quality/privacy review.

Recommendation inputs may include:
- declared Areas of Curiosity / Personal Interest Nodes;
- viewed Topics;
- saved Collections/items;
- explored Connections;
- created What If scenarios;
- followed categories if introduced;
- explicit recommendation feedback;
- content quality and freshness;
- category diversity and exploration history.

Only data permitted by user settings may be used. A user can disable personalization or individual data sources.

### 8.2 Discover sections

Discover includes:
- For You;
- Explore Beyond;
- Unexpected Connections;
- Continue Exploring.

Other curated editorial areas (Featured Discovery, What If, Community Picks, weekly editions) consume canonical content and editorial selections; they do not create a second search index.

### 8.3 Diversity allocation

Initial configurable starting allocation:

| Recommendation pool | Starting share |
|---|---:|
| Primary interests | 60% |
| Related new interests | 25% |
| Unexpected discoveries | 15% |

These are starting configuration values, not permanent guarantees or hard contractual quotas. They must be adjustable and evaluated with real usage data. A user should not be trapped in one discipline/category. The feed must avoid excessive repetition and give new creators fair opportunity.

### 8.4 Recommendation explanation

Where feasible, show a concise reason such as:
- matches a declared interest;
- related to a previously explored Topic;
- connects two different disciplines;
- continues a recent exploration;
- selected by editorial curation.

Reasons must be truthful and based on actual signals. Do not expose another user's private interests or imply a recommendation is endorsed/verified solely because it was recommended.

## 9. Recommendation feedback and personal controls

Each recommendation may offer:
- Interesting;
- Not Interested;
- Show More Like This;
- Hide This Content;
- Why Am I Seeing This?

Personalization settings support:
- Personalized Recommendations on/off;
- Explore Beyond My Interests on/off;
- Use Saved Content for Recommendations on/off;
- Use Viewing History on/off.

Users may reset recommendations. Reset affects recommendation state/derived preference signals only; it must not delete created content, Collections, profile data, account history or independent source records.

Feedback is user-specific, private and reversible where practical. Feedback must not alter editorial quality labels, moderation decisions or public content state. Exact feedback retention and undo semantics remain open.

## 10. Continue Exploring and Discovery History

### 10.1 Continue Exploring

May display previously viewed Topics, explored Connections, opened What If scenarios and related unfinished discovery journeys. It must respect current visibility and user privacy settings.

### 10.2 Discovery History

Support:
- Recently Viewed;
- Recently Explored;
- individual history deletion;
- clear all history;
- pause history tracking;
- history preferences.

Discovery History is private by default and never shown publicly unless a separate explicit feature is approved.

Basic users have access to the latest 30 days of history. Pro users receive full history access, subject to retention/privacy policy and verified entitlement. This tier distinction does not change ranking or public content visibility.

Deleting history must not delete Collections, authored content, reports, billing records or other independent user data. Pausing history prevents new history capture according to the approved policy; it does not automatically erase existing entries.

## 11. Personal Interest Nodes and Personal Interest Graph

### 11.1 Interest Node model

Each user may manage independent Interest Nodes with:
- interest name;
- main category;
- subcategory;
- interest level;
- related interests;
- related Topics;
- related Connections;
- last explored timestamp.

Interest priorities:
- PRIMARY;
- SECONDARY;
- EXPLORING.

The exact interest-level scale and whether it is separate from priority remain open; do not collapse them without Owner-approved model.

### 11.2 User operations

Users may:
- add Interest Nodes;
- edit names/categories;
- remove nodes;
- connect related interests;
- change priority;
- explore related fields;
- view related discoveries.

Interest changes remain under user control. The system must not automatically change declared priority or interest level without an explicit user action.

### 11.3 Privacy

Personal Interest Graph is private by default. Profile visibility is user-controlled. Private interests must not appear in public profile/search results or be disclosed to other users. Recommendation use follows the user's personalization settings. A public profile may show only fields the user explicitly makes public.

### 11.4 Basic visual graph

MVP supports a basic visual Interest Graph. It should remain accessible and usable on supported screen sizes, with a non-graph/list alternative where needed. Node/edge rendering and interaction must not expose private interest data. Advanced interactive graphs and automatic relationship suggestions are future scope.

## 12. Weekly Discovery editorial integration

PRD-08 requires a curated weekly discovery edition containing possible sections:
- Discovery of the Week;
- Unexpected Connection;
- What If of the Week;
- Community Spotlight;
- Explore Beyond.

LAB Originals must pass TDOC-04 editorial review. Community selections must meet quality standards and display origin/quality labels accurately. Sources must be checked and hypotheses clearly identified.

Owner controls include create, edit, order, preview, schedule, publish and archive. These editorial content-management operations belong to TDOC-04/11; TDOC-08 supplies eligible search/discovery content and selection metadata.

Delivery channels include in-app weekly edition and optional email edition. TDOC-09 owns notification creation, delivery preferences, email templates, scheduling jobs, retry and previous-edition notification behavior. The archive must expose only published public editions.

## 13. Notification and background-job boundary

PRD-08 requirements 08.008–08.013 specify Notification Center, email notifications, preferences, templates, weekly digest delivery and reliable processing. These are canonically owned by TDOC-09, not duplicated here.

TDOC-08 integration contracts:
- search/recommendation feedback may create user-private events only where product policy requires;
- new public content and curated weekly editions may emit discovery-availability events;
- Continue Exploring/history changes do not create public notifications by default;
- weekly discovery selection is an editorial event; notification delivery is a separate TDOC-09 concern;
- search/recommendation modules must consume notification events only through approved internal contracts.

TDOC-09 must define Notification Center categories, read/unread/delete operations, email channel/frequency (immediate/daily/weekly/disabled), in-app/email/both preferences, quiet hours/timezone/day settings, essential security/billing protections, template lifecycle/versioning, notification delivery states, idempotency, provider delivery confirmation, bounce handling, retries, DLQ and analytics.

Do not store notification delivery status inside search ranking records or couple a recommendation query to synchronous email delivery.

## 14. Logical data requirements

TDOC-02 owns physical schema. The logical model may require:
- search documents/projections or FTS vectors;
- searchable public-resource metadata and visibility projection;
- search query history;
- saved search presets (Pro feature when approved);
- recommendation feedback;
- user recommendation settings;
- recommendation exposure/history signals with data minimization;
- discovery history;
- personal interest nodes;
- interest relationships;
- weekly discovery edition references/selection metadata (editorial content owned by TDOC-04);
- derived ranking/index metadata where justified.

These are logical concepts, not approved table names or migrations. Prefer reuse of canonical content/profile/collection identities over duplicate copies. Define retention and delete propagation for every user-linked record.

## 15. Security, privacy and access control

- Derive user identity from trusted Auth context.
- Enforce TDOC-03 authorization and applicable RLS for private history, feedback, settings, saved searches and interest nodes.
- Public search never returns private Collections, private profiles, private interest nodes, hidden content or confidential moderation records.
- Search query/history records are private by default.
- Recommendation inputs obey user controls and data-minimization policy.
- Do not reveal whether a private/hidden resource exists through suggestions or count metadata.
- Search result snippets must not expose hidden portions of content or private editorial fields.
- Profile/creator search uses only public fields.
- Pro entitlements are validated server-side and never used as a relevance boost.
- Prevent query abuse, scraping, enumeration and excessive expensive filters with rate limits and bounded query complexity.
- Logs/analytics must not retain raw sensitive query text unnecessarily.
- Deletion/export/retention behavior for history, interests, feedback and saved searches is owned by TDOC-10 and TDOC-03 account lifecycle.

## 16. Performance, consistency and reliability

- Use pagination for search results, suggestions and discovery feeds.
- Avoid unbounded queries and N+1 content hydration.
- Search projection updates are idempotent and rebuildable.
- Publish/unpublish/archive/correction/moderation hide/restore and visibility changes must propagate to search and Discover projections.
- Canonical visibility is rechecked before serving a result where required.
- Failed projection updates must not change canonical content state.
- Cache invalidation must not leave hidden/private content publicly accessible.
- Use measured query plans and indexes; do not invent numeric performance budgets.
- OD-06 requires baseline measurement first; Owner approves evidence-based navigation budgets before G3 acceptance.
- Initial architecture remains PostgreSQL-first and modular monolith; no dedicated search cluster or microservices for MVP.
- Any later external search provider requires explicit architecture/security review, cost and data-processing assessment, and migration/rollback plan.

## 17. Acceptance criteria

### Search
- [ ] Global search covers all authorized resource types.
- [ ] Private Collections, hidden/removed content and private profile fields never appear.
- [ ] PostgreSQL FTS supports the MVP query path.
- [ ] Suggestions cover content, public Collections, creators and categories.
- [ ] Typo correction, matching highlights and empty-state guidance are supported.
- [ ] Advanced filters can be combined and cleared individually/all.
- [ ] Sorting supports Most Relevant, Newest, Most Popular and Highest Quality as entitled.
- [ ] Search history is private and clearable.
- [ ] Query/rate limits prevent abuse and resource exhaustion.

### Ranking and recommendations
- [ ] Ranking considers relevance, quality, freshness, credibility, permitted interests and meaningful engagement.
- [ ] Pro does not improve search/recommendation ranking.
- [ ] No undisclosed paid placement exists.
- [ ] New creators receive fair opportunity.
- [ ] MVP recommendations are explainable and non-AI.
- [ ] Configurable 60/25/15 starting diversity allocation is supported.
- [ ] Repetitive results are reduced.
- [ ] Recommendation feedback affects only the user's own personalization.
- [ ] Why Am I Seeing This uses truthful signal explanations.
- [ ] Reset does not delete unrelated user data.

### History and Interest Graph
- [ ] Continue Exploring respects current visibility and user settings.
- [ ] Discovery History is private by default and supports delete/pause controls.
- [ ] Basic 30-day and Pro full-history access is entitlement-checked, subject to retention.
- [ ] Interest Nodes can be created, edited, removed and prioritized.
- [ ] Personal Interest Graph is private by default.
- [ ] Private interests are never exposed in public search/profile results.
- [ ] Recommendation use follows user settings.

### Integration and security
- [ ] Notification Center and delivery behavior are implemented under TDOC-09, not duplicated here.
- [ ] Weekly Discovery selection uses editorially approved public content.
- [ ] Search and recommendation visibility respects TDOC-03/04/07.
- [ ] RLS and server-side authorization are tested.
- [ ] Search/history/interest data obey retention and deletion policy.
- [ ] Search and feed queries are paginated, indexed and measured.
- [ ] Projection failure does not corrupt canonical content.

## 18. Open issues before implementation

**Dispositions (2026-12-27, register §18).** This table replaces the earlier open wording. Where body text above still calls a listed item open or undecided, this table governs. *Default adopted* and the interim rules were set by Claude under the Owner’s delegation, not individually approved; the Owner can change them. *Verify at build* and *External* rows are not complete: the stated rule applies until the closing condition is met.

| ID | Item | Status | Rule | Closure owner | Closes when |
|---|---|---|---|---|---|
| S08-01 | Exact PostgreSQL FTS configuration, language dictionary, stemming and prefix behavior. | Default adopted | English configuration with standard stemming; prefix match for the last term. | — | Closed |
| S08-02 | Native FTS vs denormalized search projection and update strategy. | Default adopted | Native PostgreSQL full-text search with a generated search column. | — | Closed |
| S08-03 | Typo tolerance and related-term algorithm. | Corrected (RECON-03) | Typo tolerance and controlled correction are required (PRD-08 08.001, 08.003; §§4, 6). Method default: PostgreSQL trigram similarity. | Development agent | Query evaluation passes |
| S08-04 | Exact ranking weights, normalization and tie-break rules. | Verify at build | Text relevance first, then newer publication, then ID. | Development agent | Query evaluation set reviewed by Owner |
| S08-05 | Definition of content quality/credibility signals consumed by ranking. | Corrected (RECON-03) | Ranking considers relevance, content quality, freshness, credibility, user interests and meaningful engagement (PRD-08 08.004). No score is invented; weights stay with S08-04. | Product Owner; TDOC-04 and 05 | Quality and credibility signals defined |
| S08-06 | Final 60/25/15 diversity allocation tuning and minimum exposure policy. | Default adopted | 60/25/15 as a configurable starting mix. | — | Closed |
| S08-07 | Recommendation feedback retention and undo semantics. | Default adopted | Feedback is kept until the user resets it; reset deletes it. | — | Closed |
| S08-08 | Search history retention, aggregation threshold and query privacy. | Open | Search history with clear-history is required (PRD-08 08.001). It stays switched off until retention is reviewed. | Qualified legal reviewer (engaged by Owner) | Retention period approved |
| S08-09 | Exact Pro advanced-filter/saved-search entitlement matrix. | Default adopted | Basic search is free; no Pro-only filters until billing exists. | — | Closed |
| S08-10 | Interest-level scale vs PRIMARY/SECONDARY/EXPLORING priority. | Default adopted | PRIMARY, SECONDARY, EXPLORING. | — | Closed |
| S08-11 | Public profile interest visibility controls and default. | Default adopted | Interests are private by default. | — | Closed |
| S08-12 | Continue Exploring treatment of deleted/hidden/archived content. | Default adopted | Deleted, hidden and archived items never appear. | — | Closed |
| S08-13 | Weekly Discovery edition data model and editorial schedule semantics. | Default adopted | An edition is a manually ordered list published by the Owner each week. | — | Closed |
| S08-14 | Search-index/cache invalidation objective after hide/remove/delete. | Verify at build | Hidden or removed content leaves results within 60 seconds. | Development agent | Timed test passes |
| S08-15 | Popular/recent search aggregation privacy thresholds. | Open | Popular and recent searches are required (PRD-08 08.001). Popular searches stay off until an aggregation threshold is reviewed. | Qualified legal reviewer (engaged by Owner) | Privacy threshold approved |
| S08-16 | Search/Discover performance budgets. | Verify at build | No numeric budget yet (OD-06). | Development agent then Owner | Baseline measured and budget approved |

## 19. Dependencies and phase boundary

TDOC-08 is a later-phase specification and does not expand M1 Foundation scope.

Before G2 for Search/Recommendations implementation:
- TDOC-02 defines search/history/interest/projection schema and indexes;
- TDOC-03 defines private-data access, account status and RLS;
- TDOC-04 defines editorial publication/visibility and weekly-edition selection;
- TDOC-05 defines content types, origin, identity, versions and relationships;
- TDOC-06 defines Basic/Pro entitlements for advanced search/history;
- TDOC-07 defines interaction, moderation and hide/remove visibility;
- TDOC-09 defines notifications, weekly delivery and background jobs;
- TDOC-10 defines retention, deletion and privacy;
- TDOC-12 defines search/recommendation APIs;
- TDOC-13 defines ranking, privacy, security and performance test evidence;
- OD-06 baseline measurement and Owner-approved navigation budgets are required before G3.

Under OD-07, this specification must be approved before its dependent implementation phase. It is not implementation authorization.

## 20. Source references and requirement traceability

- PRD Section 08 — 08.001–08.015.
- PRD Section 04 — Discover, content types, labels and editorial eligibility.
- PRD Section 05 — Connections, What If, cross-content relationships and exploration.
- PRD Section 07 — profiles, Collections and public creator fields.
- PRD Section 10 — Owner editorial controls and weekly discovery curation.
- PRD Section 11 — privacy, security, retention and legal requirements.
- PRD Section 12 — architecture, performance and acceptance.
- CR-037 — approved PRD baseline and canonical TDOC inventory.
- OD-02, OD-06, OD-07 and OD-08.
- TDOC-02/03/04/05/06/07/09/10/11/12/13.

Requirement routing:
- 08.001–08.004 → §§3–7.
- 08.005–08.006 → §§8–9.
- 08.007 → §10.
- 08.008–08.010 → TDOC-09; integration boundary §13.
- 08.011 → §12 and TDOC-04/09/11.
- 08.012–08.013 → TDOC-09; integration boundary §13.
- 08.014 → §11.
- 08.015 → §17 and TDOC-13.

Notification requirements are explicitly routed to canonical TDOC-09, not omitted. The current interaction source draft formerly numbered TDOC-08 has been consolidated into canonical TDOC-07 and is not a source for this document.

**Status:** DOCUMENTATION BASELINE — open items dispositioned (register §18); not yet approved by the Owner; no implementation authority.  
**Implementation authorization:** None. No migrations, search indexes, application code, external search service or production configuration are included.

---

**END — TDOC-08 WORKING DRAFT 0.1**

## Semantic reconciliation — RECON-03 (2026-12-29)

**Authorization (register §19, §20; normative text in TDOC-03 A.8).** If a permission or resource scope cannot be determined or validated, the request is denied; no scope is inferred, widened or substituted. An ordinary DENY override does not lock out an Owner who is authenticated on a valid session with an independently approved MFA factor; that exception grants nothing else.

Also required by PRD-08: “Why am I seeing this?” and reset of recommendations (08.006); 30 days of history for Basic and full history for Pro (08.007, §10); the basic visual Interest Graph (08.014, §11.4); an archive of previous Weekly Discovery editions (08.011, TDOC-09 §9.3).

---

## 21. Sharing, embeds, SEO and Discover actions

Canonical home for PRD-05 CONNECTION-018 and PRD-12 §12.17 SEO (register §21). All of this section is MVP scope (register §21) and outside M1 (OD-08). Data shapes are logical; table names, columns and endpoints are designed before the owning phase. An operation without a permission code in TDOC-03 is denied.

- Stable public URL for Topics, Connections, What If, public Collections and creator profiles.
- Copy link, app and native sharing, copy citation. Shared content keeps author, WHAT IF LAB source, original URL and publication or update date.
- Social previews: title, short description, cover, branding, author, Open Graph metadata.
- Embeds for Topics, Connections, What If and Knowledge Maps: public content only, attribution and link back, never private Collections; the Owner may disable; deleted or archived content shows its state. The frame policy must allow only the embed routes; all other pages keep `frame-ancestors 'none'`.
- SEO: metadata, canonical URLs, XML sitemap, structured data, social images, de-indexing of deleted content. Private or restricted data never appears in any of them.
- Creators see aggregated share and referral figures only (TDOC-11 §24); individual visitors are never exposed.
- Discover sections (CONTENT-004): Featured Discovery, For You, Unexpected Connections, What If, Community Picks, Explore All. Item actions: open, save, share, hide, report, explore related.

### 21.1 Acceptance criteria

- [ ] No private or unpublished item is reachable through a preview, embed, sitemap or search engine metadata.
- [ ] Removed content drops from the sitemap and shows a non-indexable state.
