# Design System & HTML Mockup Standards

**Product:** Ikatan Alumni Sistem Informasi Universitas Widyatama  
**Status:** Proposed visual baseline for review; sans-serif typography is confirmed  
**References:** [PRD](PRD.md) · [Sitemap](SITEMAP.md)

## 1. Design direction

Build a credible, modern editorial community rather than a generic SaaS dashboard. Take inspiration from Medium and Substack for content hierarchy, spacing, reading rhythm, restrained navigation and editorial composition; take inspiration from LinkedIn for professional identity and discussion patterns. Do not reproduce their branding, layouts or assets.

The visual language is calm, mature, warm and academically credible. Typography and meaningful content should lead the page. The university identity is expressed through restrained violet accents, occasional orange highlights, and a consistent institutional signature.

Avoid serif headings, gradient backgrounds, glassmorphism, excessive cards, large rounded containers, gratuitous badges, decorative charts, emoji icons, excessive borders, huge hero copy, generic marketing slogans, and AI-generated placeholder content. Do not turn every section into a card. Prefer whitespace, flat lists and dividers.

## 2. Color system

Brand values are inherited from the PRD. Other values below are proposed semantic defaults; review with real pages before freezing. Use light mode only during the prototype phase. Use semantic classes instead of repeating hex values throughout markup.

| Token | Value | Role |
|---|---|---|
| `brand-primary` | `#26166C` | University identity |
| `brand-secondary` | `#DF731A` | Orange brand highlight, decorative or verified contrast use |
| `brand-gold` | `#CBA661` | Optional rare accent |
| `background` | `#FFFFFF` | Default reading canvas |
| `foreground` | `#242424` | Primary text |
| `card` / `popover` | `#FFFFFF` | Surface |
| `card-foreground` / `popover-foreground` | `#242424` | Surface text |
| `primary` | `#26166C` | Primary action and active emphasis |
| `primary-foreground` | `#FFFFFF` | Primary action text |
| `secondary` | `#F4F2FA` | Quiet secondary surface |
| `secondary-foreground` | `#26166C` | Secondary action text |
| `muted` | `#F7F6F3` | Warm neutral surface |
| `muted-foreground` | `#626262` | Secondary text, metadata |
| `accent` | `#F8F1E9` | Restrained warm highlight |
| `accent-foreground` | `#85420F` | Accessible orange-toned foreground |
| `border` | `#E6E5E2` | Separators and nonessential boundaries |
| `input` | `#858585` | Visible form control boundary |
| `ring` | `#6148B5` | Keyboard focus |
| `destructive` | `#B42318` | Destructive text or action |
| `destructive-foreground` | `#FFFFFF` | Destructive button text |
| `success` / `success-surface` | `#166534` / `#F0FDF4` | Approved / successful |
| `warning` / `warning-surface` | `#92400E` / `#FFFBEB` | Attention / correction |
| `info` / `info-surface` | `#1D4ED8` / `#EFF6FF` | Informational status |
| `danger-surface` | `#FEF2F2` | Error background |

Use violet for actions, not all headings. Orange and gold are accents, not default text colors or white-text button backgrounds. Neutral gray is for metadata, not low-opacity text. State meaning must be conveyed by labels/icons as well as color. Verify 4.5:1 text contrast (3:1 large text) and 3:1 meaningful non-text control boundaries against adjacent backgrounds where required. A faint divider does not serve as the sole input boundary.

## 3. Typography

**Use Inter throughout.** This is a proposed open-source sans-serif baseline, selected for strong headings, clean interface labels and readable editorial text. The editorial impression comes from type hierarchy, tight heading tracking, clear weights and line length, not serif fonts. Use Inter variable weights 400–700; fallback to `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`. No serif font imports or `font-serif` classes. Do not mimic Medium's proprietary font. A future official institutional font may replace Inter after review, provided heading typography remains sans-serif.

| Role | Desktop size / line height | Mobile size / line height | Weight | Tracking |
|---|---|---|---|---|
| Public hero heading | 48 / 54 px | 36 / 42 px | 700 | -0.04em |
| Article headline | 40 / 48 px | 30 / 37 px | 700 | -0.035em |
| Page title | 32 / 40 px | 26 / 34 px | 700 | -0.03em |
| Section heading | 24 / 32 px | 21 / 28 px | 650 | -0.025em |
| Item / card heading | 18 / 26 px | 18 / 26 px | 600 | -0.015em |
| Editorial article body | 18 / 30 px | 17 / 28 px | 400 | normal |
| Standard body | 15 / 24 px | 15 / 24 px | 400 | normal |
| UI labels / buttons | 14 / 20 px | 14 / 20 px | 500–600 | normal |
| Metadata | 13 / 20 px | 13 / 20 px | 400–500 | normal |
| Caption | 12 / 18 px | 12 / 18 px | 400–500 | normal |

Use one meaningful H1 per page. Use semantic H2/H3 hierarchy; visual size does not change semantic level. Avoid excessive uppercase, all-bold paragraphs, and tiny text for important content. Use tabular numerals for operational tables. Allow wrapping for long Indonesian names, titles and program labels. Use 65–75 characters per line as a reading target, never truncate meaningful article titles just to align cards.

## 4. Layout, spacing and shape

Use a 4px spacing foundation: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Favor 16px mobile gutters, 24px tablet, 32px desktop. Use 16–24px within forms/cards, 24–32px between related sections, 48–80px between editorial sections. Avoid arbitrary one-off spacing.

| Layout | Proposed dimensions and behavior |
|---|---|
| Public shell | Header 64px; content max 1200px; hero and article listings use asymmetry and clear editorial rhythm |
| Auth shell | Centered 400–480px form; optional restrained institutional context on desktop; no gratuitous decorative split panel |
| Member shell | Desktop left rail 224–240px, header 64px, central content flexible; contextual right rail 280–320px only where useful |
| Discussion reading | Main thread 680–760px; use author row, body, actions and replies rather than nested cards |
| Article reading | Content max 680–720px; images may extend when intentional; clear byline and date |
| Directory and events | Adaptive list/grid; 1 column mobile, 2–3 desktop depending on content |
| Admin shell | Left navigation 248px, header 64px; full-width content up to available viewport; data tables with sensible minimum widths |
| Settings | Section navigation and form max 720px; stack on mobile |

Breakpoints: default mobile first; `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px. Collapse admin/member sidebars to accessible drawers or member bottom navigation below the chosen desktop breakpoint. Show contextual right rail only if reading space remains sufficient (usually xl or larger). No global horizontal scrolling; tables may scroll within a labeled container. Bottom navigation must respect safe-area insets and not cover content.

Corner radius: 4px for compact controls, 6px default buttons/inputs, 8px for panels, 12px maximum for ordinary feature surfaces. Full radius only for avatars, switches and small status pills when justified. Prefer borders and whitespace over shadow. Subtle elevation only for menus, popovers and dialogs. Animation 120–200ms, reduced motion honored.

## 5. Components and interaction patterns

| Component | Design contract |
|---|---|
| Button | Primary violet fill, secondary light neutral or outline, ghost text for low emphasis, destructive only for irreversible actions. Height 40–44px normally. One dominant action per section. |
| Input / select | Persistent label, visible border, placeholder only as example, helper/error adjacent, explicit required indication. Do not use placeholder as label. |
| Navigation | Clear label and active state; icons support text; `aria-current` for current page. Keep member primary vs secondary sections consistent. |
| Search / filters | Search input with label, compact filter controls, active filter count and reset, result count, URL-compatible state concept. |
| Avatar | 32px metadata, 40px discussion, 48px directory, 80–96px profile; initials fallback, decorative alt if adjacent name. |
| List / article row | Strong title, readable excerpt, useful metadata, optional thumbnail; horizontal dividers; no entire-card button when nested links are present. |
| Status indicator | Compact localized label; color is supplementary. Map states consistently; distinguish event approval from registration. |
| Tabs | Underline or compact segmented control only when appropriate; keyboard interaction, visible selected state; do not imitate tabs with unrelated navigation. |
| Dropdown / popover | Clear trigger, escape and outside dismissal, keyboard support, restrained shadow. |
| Dialog | Clear title and consequence, cancel and confirm, focus trap/return if modal; native `dialog` preferred for prototype. |
| Pagination | Previous/next and page numbers if useful; preserve filters; no mandatory infinite scrolling. |
| Table | Header labels, sortable column affordances where relevant, aligned values, row actions, readable responsive overflow. Do not show unbounded data. |
| Toast / alert | Brief actionable feedback, accessible announcement, persistent inline errors for failed forms. |
| Empty state | Plain-language explanation plus relevant action; avoid large generic illustrations. |
| Loading | Stable layout skeleton or clear progress indicator, no permanent fake loading. |
| Error / restricted | Clear next step, retry where useful, no sensitive error details. |

Icons: use a consistent Lucide-style outline set (20px standard, 16px inline, 24px navigation). Inline SVG is preferred for independent files; use `aria-hidden="true"` on decorative icons and accessible names for icon-only controls. Avoid emoji as UI icons. Maintain consistent stroke and alignment.

## 6. Page archetypes

| Area | Visual direction | Reference patterns |
|---|---|---|
| Public home | Institutional editorial landing page, clear introduction and joining CTA, editorial sections, authentic image or neutral fallback | Hero, approved aggregate metrics, event/news lists, footer |
| Public news | Editorial lists and large readable headlines without serif | Lead article, category filters, byline, article reading view |
| Authentication | Quiet, focused forms | Brand, heading, short guidance, labeled fields, recovery link |
| Verification | Trust and clarity over decoration | Step indicator, identity form, privacy explanation, review summary, status timeline |
| Member dashboard | Useful orientation, not vanity analytics | Profile completion, recent discussions, upcoming events, relevant announcements |
| Alumni directory | Professional, searchable identity | Compact filters, avatars, names, academic/professional summary, paginated results |
| Forum | Content-first professional discussion | Author row, title, excerpt, tags, replies/reactions, readable detail, composer |
| Community | Distinct group identity with restrained cover | Membership status, tabs, shared forum thread design, rules and moderator actions |
| Events | Clear dates, eligibility and next action | Event row/card, registration status, proposal form, participant table |
| Career | Structured job board | Job title, organization, location, employment type, expiry, external application label |
| Mentoring | Expertise and consent | Mentor profile, availability, request dialog, request management, external coordination |
| Profile/settings | Human identity and controlled disclosure | Profile header, sections, edit form, visibility controls and previews |
| Admin | Efficient operational workspace | Queue counts, scoped tables, status filters, detail/review panels, decision dialog and audit history |

Do not add direct messaging, follows, student accounts, internal job applications, video conferencing or unsupported event features to fill empty space. Avoid showing private or invented institutional data. Use mock labels for provisional policy flows.

## 7. Content and accessibility

- All UI strings in natural Bahasa Indonesia, including labels, errors, aria-labels, tooltips, dates and notifications. Code, filenames and documentation in English.
- Use fictional records, plausible alumni roles and meaningful article/discussion titles. Avoid real NIM, personal email, phone, evidence documents or real alumni identities. Use `example.com` where a fictional external destination is needed; label nonfunctional demonstrations.
- Example language: `Ajukan kegiatan`, `Menunggu peninjauan`, `Perbaikan diperlukan`, `Belum ada diskusi`, `Coba lagi`, `Lamar di situs eksternal`. Avoid vague CTAs such as `Explore now`.
- Use `lang="id"`, semantic landmarks, skip link, logical keyboard order, visible focus, persistent labels, proper autocomplete, meaningful alternative text, and live regions for simulated feedback where needed.
- WCAG 2.2 AA is the target. Prefer 44×44px touch targets, never rely on color alone, support text zoom/reflow and reduced motion. Check at 360, 390, 768, 1024 and 1440px. Test keyboard-only and mobile layouts. This is a design target, not a claim of audited conformance.
- Format dates in Indonesian, e.g. `3 Desember 2026`, and local event times with WIB or the explicitly stated event timezone. Use clear labels for public, member-only, private, official and user-generated content.

## 8. Standalone HTML implementation contract

Every mockup is one full HTML5 file with its own document head, Tailwind browser CDN, theme tokens, complete markup and optional inline vanilla JavaScript. It must be understandable independently, with no imported shared layout, CSS, JS or component files. Repetition is intentional during design exploration. Static images and font resources may be referenced; keep them optional or provide reliable fallbacks. Do not use a bundler, npm, React, Next.js, templating, database, authentication, API requests, local credentials or production secrets.

Use the same baseline head/theme in every file. The CDN below is a proposed Tailwind v4 prototype dependency, not a production dependency. Internet access is required for CDN styling and hosted fonts; the fallback font remains usable if the font fails, but styling requires Tailwind to load. For a later offline review, use an approved local or embedded compiled CSS alternative without shared imports. Use consistent CDN version across files and freeze it after validation. Inter is available under the SIL Open Font License; verify license and self-host or use `next/font` in production. The Google Fonts link below is optional for prototypes.

```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Nama Halaman | IKASI Universitas Widyatama</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;650;700&display=swap" rel="stylesheet">
  <script src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4"></script>
  <style type="text/tailwindcss">
    @theme {
      --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --color-brand-primary: #26166c;
      --color-brand-secondary: #df731a;
      --color-brand-gold: #cba661;
      --color-background: #ffffff;
      --color-foreground: #242424;
      --color-card: #ffffff;
      --color-card-foreground: #242424;
      --color-popover: #ffffff;
      --color-popover-foreground: #242424;
      --color-primary: #26166c;
      --color-primary-foreground: #ffffff;
      --color-secondary: #f4f2fa;
      --color-secondary-foreground: #26166c;
      --color-muted: #f7f6f3;
      --color-muted-foreground: #626262;
      --color-accent: #f8f1e9;
      --color-accent-foreground: #85420f;
      --color-border: #e6e5e2;
      --color-input: #858585;
      --color-ring: #6148b5;
      --color-destructive: #b42318;
      --color-destructive-foreground: #ffffff;
      --color-success: #166534;
      --color-success-surface: #f0fdf4;
      --color-warning: #92400e;
      --color-warning-surface: #fffbeb;
      --color-info: #1d4ed8;
      --color-info-surface: #eff6ff;
      --color-danger-surface: #fef2f2;
      --radius-sm: 4px;
      --radius-md: 6px;
      --radius-lg: 8px;
      --radius-xl: 12px;
    }
    @layer base {
      body { @apply bg-background font-sans text-foreground text-[15px] leading-6; }
      :focus-visible { outline: 2px solid var(--color-ring); outline-offset: 3px; }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
      }
    }
  </style>
</head>
<body>
  <a href="#main" class="sr-only focus:not-sr-only">Lewati ke konten utama</a>
  <main id="main" class="mx-auto max-w-[1200px] px-4 py-8 md:px-6 lg:px-8">
    <h1 class="text-[26px] leading-[34px] font-bold tracking-[-0.03em] md:text-[32px] md:leading-10">Judul Halaman</h1>
    <!-- Replace with the actual page markup. -->
  </main>
</body>
</html>
```

This is a starting convention, not a page template to import. Inline CSS may be added only where Tailwind utilities are insufficient. Use relative links to existing mockups. Mock buttons may simulate form validation, dialog, tab, filter, menu or simple local state; do not pretend to perform real registration, upload or approval. Avoid transmitting any form data; prevent default submit and use fictional inputs. Do not rely on cross-page localStorage or hidden dependencies. Provide a useful default state with JavaScript disabled where feasible.

## 9. Visual consistency and review

Create and review a small set of reference pages first: public home, article detail, login, member dashboard, forum list and detail, alumni directory/profile, admin dashboard and verification list/detail. These establish the four shells and core component grammar. Then use the approved files as references when creating additional pages, without importing them. Do not generate the entire inventory in one change unless explicitly requested.

For each new HTML file, inspect the PRD requirements, sitemap inventory, design system and closest existing reference. Reproduce shell dimensions, type hierarchy, navigation, button hierarchy and semantic tokens. Update `mockups/index.html` with a working relative link. Any token change should be consciously propagated to existing affected mockups or documented for review, not silently drift.

A mockup is ready for human review when:

- [ ] The corresponding page is listed in `SITEMAP.md` and gallery navigation works.
- [ ] The file opens independently with its declared external resources; no shared code imports or backend.
- [ ] Visual hierarchy, Inter typography, semantic colors and shell match established reference pages.
- [ ] Mobile and desktop layouts are usable without page-level overflow; key content is not clipped.
- [ ] Core interactions and relevant empty, error, loading, restricted or status states are represented.
- [ ] Text is Indonesian, realistic and fictional; sensitive information is not present.
- [ ] Keyboard focus, headings, form labels, icons and basic contrast are reviewed.
- [ ] Product rules are not invented or contradicted; unresolved policies are visibly provisional.

Do not mark a page approved without explicit human review. The mockups are design references, not security or functional acceptance tests.

## 10. Production handoff

After mockup approval and explicit instruction to initialize Better-T-Stack, translate approved visual patterns into React and shadcn/ui primitives with semantic Tailwind tokens. Consolidate repeated shell markup, components and typography; replace dummy content with typed data, and prototype interaction handlers with authorized real workflows. Use accessible component behavior, server-side checks and loading/error/empty states. Preserve design intent while allowing justified accessibility/responsiveness improvements.

Keep `mockups/` in the repository root outside Next.js `public/`, and do not bundle the Tailwind browser CDN or prototype scripts in the production app. Do not force pixel-perfect imitation of incidental HTML implementation details. The PRD controls business logic; the design system controls shared appearance; approved mockups control concrete layouts. Record meaningful divergences for human review.
