# WHAT IF LAB — Design System

**Document type:** Supplementary design specification  
**Version:** Working Draft 0.2  
**Status:** M1 FOUNDATION BASELINE — approved 2026-12-27 (register §16) and amended afterwards. The Owner approved the document at commit `ad6352c` and authorized G2 for M1 Foundation on 2026-12-29 (register §22); later edits are record updates. Later-phase content is draft.  
**Scope:** Brand direction, visual tokens, typography, layout, component behavior, accessibility and responsive design  
**Authority:** OD-04/OD-05; PRD Sections 10 and 12; CR-037; canonical TDOC-01/11/13.

---

## 1. Purpose

This document defines the shared visual and interaction language for WHAT IF LAB. It is supplementary to the 14 canonical TDOCs and does not consume a TDOC identifier.

The design system must make the product feel like a thoughtful intellectual exploration environment: clear, editorial, warm and distinctive rather than a generic technology dashboard. It must support public discovery, long-form scientific/creative content, community interaction and privileged administrative workspaces.

## 2. Brand principles

### 2.1 Visual direction

The approved direction is built around:
- Warm ochre/mustard-gold as the primary brand accent.
- White and warm cream surfaces.
- Restrained complementary neutrals.
- Editorial typography and clear information hierarchy.
- A calm, legible interface with intentional whitespace.
- Consistent visual treatment for Lab-original and Community-origin content.
- Simple, clean, hand-drawn 2D science illustrations for the curated avatar library.

Avoid a generic blue/purple technology palette. Avoid using saturated accent colors as large background fields. Color should communicate hierarchy, state and action rather than decorate every component.

### 2.2 Product character

The interface should feel:
- intellectually curious;
- credible and source-aware;
- approachable without looking childish;
- editorial rather than overly corporate;
- modern but not visually disposable;
- consistent across Discover, content details, community and Owner Control Center.

### 2.3 Brand assets

The logo, wordmark, icon family, avatar library, illustration style and any motion identity must be centrally controlled. Do not allow arbitrary user-uploaded profile images or media in the MVP. Users select from the admin-defined avatar library governed by TDOC-10.

## 3. Color system

### 3.1 Semantic color roles

Define colors by semantic token, not by repeatedly hardcoding hex values.

| Token role | Intended use |
|---|---|
| Brand Primary | Primary ochre/mustard-gold identity and high-priority brand accents |
| Brand Primary Hover | Hover/active variation for primary controls |
| Brand Primary Subtle | Soft tinted surface for selected states and highlights |
| Surface | Main white or warm-cream page surface |
| Surface Elevated | Cards, popovers and layered content |
| Surface Muted | Quiet panels, disabled regions and secondary grouping |
| Text Primary | Main high-contrast text |
| Text Secondary | Supporting descriptions and metadata |
| Text Muted | Low-emphasis labels; must remain readable |
| Border | Default separators and component outlines |
| Border Strong | High-emphasis boundaries and focus context |
| Success | Positive confirmation and completed state |
| Warning | Caution and pending attention |
| Danger | Destructive actions and error states |
| Info | Neutral informational status |
| Focus | Visible keyboard focus indicator |

### 3.2 Palette governance

The exact brand HEX/RGB values, neutral scale and semantic status colors must be selected and contrast-tested before implementation approval. Do not invent final color values in this Draft.

Primary brand color must not be the only indicator of state. Pair color with text, iconography or shape. Success/warning/danger colors are semantic and must not replace the brand palette.

### 3.3 Candidate palette and measured contrast (proposed; not yet final)

The following restrained warm palette is a concrete starting proposal aligned with the approved ochre/mustard + white/cream direction. It is deliberately labelled as a proposal until the Owner reviews the rendered interface and the full component-state contrast matrix.

| Semantic token | Candidate value | Intended use |
|---|---|---|
| `brand.primary` | `#8A5A00` | Primary ochre/gold action and brand accent |
| `brand.primary-hover` | `#6B4600` | Hover, active and high-emphasis focus treatment |
| `surface.default` | `#FFF9EE` | Warm-cream page surface |
| `surface.elevated` | `#FFFFFF` | Elevated cards, menus and dialogs |
| `text.primary` | `#252018` | Main text |
| `text.secondary` | `#5E554A` | Secondary text and metadata |
| `border.strong` | `#756A5A` | Strong component boundaries and separators |

**Calculated WCAG contrast ratios (sRGB relative luminance):**

| Foreground | Background | Ratio | WCAG 2.2 AA result |
|---|---|---:|---|
| `#252018` | `#FFF9EE` | 15.43:1 | Pass — normal text |
| `#5E554A` | `#FFF9EE` | 6.97:1 | Pass — normal text |
| `#8A5A00` | `#FFFFFF` | 5.93:1 | Pass — normal text / white label on primary control |
| `#8A5A00` | `#FFF9EE` | 5.66:1 | Pass — normal text |
| `#6B4600` | `#FFF9EE` | 8.01:1 | Pass — normal text / focus treatment |
| `#756A5A` | `#FFF9EE` | 5.05:1 | Pass — exceeds 3:1 non-text contrast threshold |

Ratios are calculated for the listed solid-color pairs only. This is not a complete WCAG conformance claim: component states, opacity, gradients, images, focus geometry, disabled controls, charts, error/success/warning colors and actual rendered combinations still require automated and manual checks in the implemented interface. Do not lower text opacity over these surfaces without recalculating contrast.

### 3.4 Contrast acceptance checks

All text and interactive controls must meet WCAG 2.2 AA contrast requirements. Test normal text, large text, icons, focus rings, borders and disabled states. Disabled text must remain understandable and must not be used to hide important information.

## 4. Typography

### 4.1 Approved type roles

The accepted typography decision OD-05 is:

| Role | Typeface | Use |
|---|---|---|
| Editorial / Display headings | Playfair Display | Major page titles and selected editorial headings |
| UI / Body | Roboto | Navigation, controls, body text, forms and general UI text |
| Monospace / technical metadata | IBM Plex Mono | Formulae, technical identifiers and metadata where a monospace typeface is required |
| Accent / Secondary editorial | Roboto Slab | Selected callouts, labels and accent headings |

The type roles must remain consistent across public and administrative interfaces.

### 4.2 Typography rules

- Use a restrained type scale with clear hierarchy.
- Body text prioritizes readability over stylistic expression.
- Long-form content uses comfortable line length and line spacing.
- Avoid using display typography for dense tables, forms or technical metadata.
- Use consistent font weights; avoid synthetic bold when a real weight is available.
- Define robust system fallbacks for font-loading failure.
- Do not block meaningful content rendering while web fonts load.
- Ensure text remains readable at browser zoom and user font scaling.

### 4.3 Type scale

Exact font sizes, line heights, letter spacing and responsive scaling are open until the first design baseline is measured and reviewed. The implementation must define tokens for:
- display;
- page heading;
- section heading;
- card heading;
- body large;
- body default;
- body small;
- caption/metadata;
- button and input labels.

Do not create one-off arbitrary font sizes where a semantic token is appropriate.

## 5. Spacing, layout and sizing

### 5.1 Spacing scale

Use a consistent spacing scale based on a 4-point rhythm. Define tokens for compact, small, medium, large and section-level spacing. The exact token values and names are to be finalized in the design token implementation.

### 5.2 Layout principles

- Establish clear content hierarchy and alignment.
- Use readable maximum widths for long-form content.
- Use consistent page gutters and responsive breakpoints.
- Prefer content-first layouts over decorative panels.
- Avoid excessive nested cards and borders.
- Keep primary actions visually distinct.
- Use consistent vertical rhythm across page sections.
- Do not use color-filled containers merely to emphasize summaries or recommendations.

### 5.3 Responsive breakpoints

The product must support desktop, laptop, tablet and mobile. Exact breakpoint values are an implementation decision to be validated against content and navigation behavior.

Layouts must adapt rather than simply shrink:
- desktop navigation may use persistent side navigation where appropriate;
- mobile navigation must preserve access to primary product areas;
- tables should use responsive column prioritization or alternate detail views;
- charts must remain legible and provide text alternatives;
- forms and dialogs must fit supported viewport sizes.

### 5.4 Reading modes and typography controls

Source: PRD Section 05 (reading experience) and PRD Section 10 (Design & Appearance).

- Provide Light, Dark and Sepia Reading modes and save the user's preference.
- Provide adjustable text size, comfortable line height and readable content width.
- Every mode must meet the contrast requirements in Section 3.3.

Sepia values remain open with DS-06.

## 6. Elevation, borders, radii and motion

### 6.1 Surfaces

Use a restrained elevation system:
- base page surface;
- subtle card/surface separation;
- popover/dialog elevation;
- overlay/modal layer.

Shadows must be subtle and consistent. Do not use strong glow effects or excessive glassmorphism.

### 6.2 Borders and radii

Use consistent semantic border tokens and a limited radius scale. Exact values remain to be defined with the component baseline. Avoid inconsistent per-component corner radii.

### 6.3 Motion

Motion should clarify state changes, navigation and feedback. Respect reduced-motion preferences. Avoid continuous decorative animation, excessive parallax and motion that interferes with reading or graph exploration.

## 7. Core component standards

The design system must define reusable, accessible components for:

### 7.1 Navigation

- Public primary navigation.
- Responsive mobile navigation.
- Breadcrumbs where useful.
- Tabs and segmented navigation.
- Administrative sidebar/navigation.
- Account menu and notification entry points.

Navigation must reflect the user's permitted destinations, but authorization is enforced by the backend (TDOC-03).

### 7.2 Buttons and actions

Variants should include primary, secondary, tertiary/ghost and destructive. Define default, hover, active, focus, disabled and loading states.

- One clear primary action per relevant context.
- Destructive actions require clear wording and confirmation appropriate to impact.
- Loading state must prevent accidental duplicate submission where appropriate.
- A button must not imply success before the server confirms the operation.

### 7.3 Forms

- Persistent visible labels.
- Helpful descriptions for complex fields.
- Inline validation linked accessibly to the field.
- Clear required/optional indication.
- Keyboard-operable controls.
- Error summary for long/complex forms.
- Preserve user input after recoverable errors where safe.
- Do not rely on placeholder text as the only label.

### 7.4 Cards and content previews

Cards must distinguish content type and origin without conflating them. Lab Original and Community origin labels must be explicit and accessible. Unexpected Connections is a Discover grouping/qualifier, not a fourth stored content type.

Cards must support loading, empty, unavailable, private and moderated/hidden states without leaking restricted information.

### 7.5 Content reading

Long-form content should support:
- readable text measure;
- heading hierarchy;
- source/citation presentation;
- diagrams and illustrations with alternatives;
- formulas and accessible descriptions;
- related content navigation;
- version/correction information where required.

### 7.6 Tables and data views

Tables must support clear headers, alignment, sorting indicators, pagination and responsive behavior. Numeric/financial values should align consistently and identify currency/units. Sensitive values are hidden or redacted according to permission, not merely styled.

### 7.7 Feedback and status

Use consistent success, warning, error, info, empty and loading patterns. Status must be conveyed through text and not color alone. Error messages should explain the safe next step without exposing internal technical details.

### 7.8 Dialogs and popovers

Dialogs must have accessible names, focus management, keyboard dismissal where appropriate and safe focus restoration. Critical confirmations must clearly state the action and consequence.

## 8. Content and illustration system

### 8.1 Avatar library

- Admin-defined clean hand-drawn 2D science illustrations.
- Consistent visual style, line weight and rendering quality.
- No user-uploaded avatar images in MVP.
- Users select a catalog entry; they do not supply an arbitrary object path.
- Asset storage/access is governed by TDOC-10.

### 8.2 Editorial illustrations

Illustrations should explain concepts rather than serve as decoration. Maintain source/licensing/attribution metadata where required. Do not use copyrighted or unlicensed assets without appropriate rights.

### 8.3 Icons

Use a consistent icon family and consistent stroke/filled treatment. Icons with no universally clear meaning require visible text labels or accessible names. Do not use emoji as a substitute for core interface icons.

### 8.4 Data visualization

Charts must:
- use semantic labels and units;
- distinguish series with more than color alone;
- provide readable axes and legends;
- show loading/empty/error states;
- provide accessible text/table alternatives;
- avoid misleading scales and unsupported precision;
- identify stale or estimated data.

## 9. Accessibility requirements

WCAG 2.2 AA is the PRD target.

Requirements:
- Semantic HTML and meaningful landmarks.
- Keyboard navigation for all interactive controls.
- Visible focus indicator.
- Logical focus order and focus management.
- Screen-reader labels and status announcements.
- Form labels and accessible validation.
- Sufficient text and non-text contrast.
- No color-only communication.
- Reduced-motion support.
- Accessible dialogs, menus, tabs and tables.
- Text alternatives for meaningful images and diagrams.
- Alternative text-based navigation for Knowledge Graph interactions.
- Zoom/reflow without loss of essential content.
- Touch targets appropriate to the supported device context.

Accessibility must be evaluated with automated checks and manual keyboard/screen-reader review. A passing automated score alone is not proof of conformance.

## 10. Interaction and state standards

Every interactive component must define:
- default state;
- hover state where relevant;
- focus state;
- active/selected state;
- disabled state;
- loading state;
- success state;
- error state;
- empty/unavailable state where applicable.

Asynchronous actions must show progress and handle retry safely. Optimistic UI must be used cautiously for financial, account, moderation, permission and publication actions. Server-confirmed state is authoritative.

## 11. Design tokens and implementation governance

### 11.1 Token categories

The implementation should define centralized tokens for:
- color;
- typography;
- spacing;
- layout/container widths;
- breakpoints;
- border/radius;
- elevation;
- motion;
- focus;
- z-index/layering;
- component variants.

Components must consume tokens rather than duplicating literal values throughout the application.

### 11.2 Theme support

The PRD requires Light, Dark and Sepia reading modes. All modes must preserve the warm brand identity, contrast and status semantics. Exact Dark and Sepia palette values remain open; dark mode must not be created by mechanically inverting every light token.

### 11.3 Change governance

Changes to brand colors, typography, global spacing, component behavior or accessibility rules require:
- documented rationale;
- affected component/page list;
- contrast/accessibility review;
- responsive review;
- Owner approval where they change the approved visual identity.

Feature-level components may extend the system but must not create conflicting global conventions.

## 12. Performance and resilience

- Avoid unnecessary client-side JavaScript.
- Load fonts efficiently and provide fallbacks.
- Optimize images and use responsive derivatives.
- Lazy-load non-critical media where appropriate.
- Avoid layout shifts from late-loading fonts/images.
- Respect reduced-motion and low-power device constraints.
- Ensure component error states do not crash unrelated page regions.
- Keep critical navigation and content usable when optional widgets fail.

Performance budgets are measured and approved under OD-06; this document does not invent navigation budgets.

## 13. Open design decisions

| ID | Open item | Required resolution |
|---|---|---|
| DS-01 | Exact HEX/RGB brand primary and neutral palette. | Owner review and WCAG contrast testing. |
| DS-02 | Semantic success/warning/danger/info color values. | Contrast and light/dark theme validation. |
| DS-03 | Exact type scale, weights, line heights and responsive behavior. | Typography specimen and content readability review. |
| DS-04 | Exact spacing, radius, elevation and breakpoint tokens. | Responsive component prototypes and Owner review. |
| DS-05 | Logo/wordmark/icon asset specifications. | Approved brand asset source and licensing check. |
| DS-06 | Light/dark theme token mappings. | Contrast and component-state validation. |
| DS-07 | Final component inventory and shadcn/Radix extension rules. | Application UX scope and accessibility audit. |
| DS-08 | Motion durations/easing and reduced-motion behavior. | Interaction prototype and accessibility review. |
| DS-09 | Avatar illustration catalog and asset acceptance rules. | Owner/editorial asset governance and TDOC-10. |
| DS-10 | Chart palette and data visualization tokens. | Analytics requirements and accessible series design. |
| DS-11 | Exact mobile navigation and table adaptation patterns. | Device testing and performance baseline. |
| DS-12 | Font hosting/licensing and fallback delivery configuration. | Font license/provider and performance review. |

## 14. Acceptance checklist

- [ ] Warm ochre/mustard-gold and white/cream visual direction is preserved.
- [ ] Playfair Display, Roboto, Roboto Slab and IBM Plex Mono (metadata and formulas) are assigned to the approved roles.
- [ ] Color, typography, spacing and component tokens are centrally defined before implementation.
- [ ] Brand colors meet WCAG 2.2 AA contrast requirements.
- [ ] UI states are consistent across buttons, forms, cards, tables and dialogs.
- [ ] Lab Original/Community origin and content type are clearly distinguished.
- [ ] No user-uploaded avatar/media capability is introduced in MVP.
- [ ] Responsive desktop/tablet/mobile layouts are validated.
- [ ] Keyboard and screen-reader behavior is tested.
- [ ] Reduced-motion preferences are respected.
- [ ] Graphs/charts have accessible alternatives.
- [ ] Light/dark themes preserve contrast and brand semantics.
- [ ] Components use design tokens rather than duplicated hardcoded styles.
- [ ] Design changes follow documented governance.

## 15. Source references

- PRD Section 10 — Owner Control Center visual identity and avatar direction.
- PRD Section 12 TECH-003/017 — frontend, responsive, accessibility and SEO requirements.
- PRD Section 11 — security/privacy-safe presentation and data minimization.
- OD-05 — Playfair Display headings, Roboto UI, Roboto Slab accent.
- OD-06 — measure performance baseline before Owner approves evidence-based navigation budgets.
- TDOC-01 — architecture/frontend standards.
- TDOC-10 — media and avatar asset security.
- TDOC-11 — administrative dashboard UX and role boundaries.
- TDOC-13 — accessibility and performance verification.

---

**Document status:** Working Draft 0.2 — NOT APPROVED FOR IMPLEMENTATION.  
**Implementation authorization:** None. No final HEX palette, CSS token set, font hosting, component library customization or production UI implementation has been approved by this document.

> Note (2026-12-27): the status and authorization lines above record the original draft. The header status and decision register §§16-17 govern. Development still waits for a new G2.

## 16. WIF-M1-READINESS-02 — proposed token baseline and semantic contrast

**Status:** Proposed token values for Owner review. OD-05 and D5 typography decisions remain unchanged. This section does not claim complete WCAG 2.2 AA conformance; final component-state verification requires a rendered implementation and manual accessibility review.

### 16.1 Semantic status color candidates

| Token | Candidate value | Foreground/background use |
|---|---|---|
| success.foreground | #246B45 | Text/icon on surface |
| success.surface | #EAF4EC | Subtle success background |
| warning.foreground | #7A4B00 | Text/icon on surface |
| warning.surface | #FFF1D6 | Subtle warning background |
| danger.foreground | #A12A24 | Text/icon on surface |
| danger.surface | #FBEAE8 | Subtle danger background |
| info.foreground | #245B73 | Text/icon on surface |
| info.surface | #E8F1F5 | Subtle information background |
| focus.ring | #6B4600 | Keyboard focus ring on warm cream |
| border.strong | #756A5A | Component boundary on warm cream |

Calculated sRGB relative-luminance contrast ratios:

| Foreground | Background | Ratio | WCAG 2.2 AA interpretation |
|---|---|---:|---|
| #246B45 | #FFF9EE | 6.14:1 | Pass normal text |
| #7A4B00 | #FFF9EE | 7.07:1 | Pass normal text |
| #A12A24 | #FFF9EE | 6.98:1 | Pass normal text |
| #245B73 | #FFF9EE | 7.11:1 | Pass normal text |
| #FFFFFF | #246B45 | 6.43:1 | Pass normal text on success control |
| #FFFFFF | #7A4B00 | 7.41:1 | Pass normal text on warning control |
| #FFFFFF | #A12A24 | 7.31:1 | Pass normal text on danger control |
| #FFFFFF | #245B73 | 7.45:1 | Pass normal text on info control |
| #246B45 | #EAF4EC | 5.71:1 | Pass normal text |
| #7A4B00 | #FFF1D6 | 6.64:1 | Pass normal text |
| #A12A24 | #FBEAE8 | 6.28:1 | Pass normal text |
| #245B73 | #E8F1F5 | 6.50:1 | Pass normal text |
| #6B4600 | #FFF9EE | 8.01:1 | Pass text; exceeds 3:1 non-text threshold |
| #756A5A | #FFF9EE | 5.05:1 | Pass; exceeds 3:1 non-text threshold |

These calculations cover only the listed solid-color pairs. Do not assume that text on gradients, overlays, images, opacity-adjusted colors, disabled states, charts or every hover/focus/selected state passes.

### 16.2 Proposed non-color token scale

The following is a starting proposal, not an approved final CSS contract:

| Token family | Proposed values |
|---|---|
| Spacing | 4, 8, 12, 16, 24, 32, 48, 64 px |
| Radius | 6, 10, 16, 24 px; pill only for intentionally pill-shaped controls |
| Typography sizes | 12/16, 14/20, 16/24, 18/28, 20/28, 24/32, 32/40, 40/48 px (font-size/line-height) |
| Font roles | Playfair Display for headings; Roboto for UI/body; Roboto Slab for accent; IBM Plex Mono for monospace metadata/formulas |
| Weights | 400 body, 500 medium UI, 600 emphasis, 700 strong heading/action where the font supports it |

Responsive type scaling, exact font weights/files, licensing/hosting, container widths, breakpoints, elevation and motion durations remain open design decisions.

### 16.3 WCAG verification boundary

Before design acceptance, verify every semantic token pair and actual component state for:
- normal text at least 4.5:1;
- large text at least 3:1;
- meaningful non-text controls, boundaries and focus indicators at least 3:1 against adjacent colors;
- keyboard focus visibility and non-color state cues;
- hover, active, selected, disabled, error, success, warning and loading states;
- light, dark and sepia themes;
- charts, data labels and graph alternatives.

The calculated values above are reproducible palette evidence only. Automated contrast checks and manual keyboard/screen-reader review have not been run.

**END — DESIGN_SYSTEM WORKING DRAFT 0.2 (BASE SPECIFICATION + M1 READINESS ADDENDUM)**

## 17. M1 implemented token baseline (2026-12-27)

The light-theme values approved for M1 at G2 (§3.3 candidates), as used in `src/app/globals.css`. Ratios are computed with the WCAG 2.x relative-luminance formula. Dark and Sepia are not defined.

| Token | Value | On `surface` | On `elevated` |
|---|---|---|---|
| `white` | `#ffffff` | 1.05:1 | 1.00:1 |
| `surface` | `#fff9ee` | 1.00:1 | 1.05:1 |
| `elevated` | `#ffffff` | 1.05:1 | 1.00:1 |
| `ink` | `#252018` | 15.43:1 | 16.17:1 |
| `secondary` | `#5e554a` | 6.97:1 | 7.31:1 |
| `strong` | `#756a5a` | 5.05:1 | 5.30:1 |
| `brand` | `#8a5a00` | 5.66:1 | 5.93:1 |
| `brand-hover` | `#6b4600` | 8.01:1 | 8.40:1 |
| `danger` | `#a12a24` | 6.98:1 | 7.31:1 |

| Font token | Stack |
|---|---|
| `display` | "Playfair Display", Georgia, serif |
| `sans` | "Roboto", system-ui, sans-serif |
| `accent` | "Roboto Slab", Georgia, serif |
| `mono` | "IBM Plex Mono", ui-monospace, monospace |

Rules: body text uses `sans` on `surface`; `h1` and `h2` use `display` with line height 1.15; links use `brand` and are underlined; focus is a 3 px `brand-hover` outline offset 2 px. Fonts are self-hosted. M1 components are Button, Field (label, control, error) and the auth form; other components in §7 are later-phase.
