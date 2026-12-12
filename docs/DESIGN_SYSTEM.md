# Design System & HTML Mockup Standards

**Product:** Ikatan Alumni Sistem Informasi Universitas Widyatama  
**Status:** Proposed visual baseline for review; sans-serif typography is confirmed  
**References:** [PRD](PRD.md) · [Sitemap](SITEMAP.md)

## 1. Design direction

**Campus portal.** A working portal for graduates and program staff of one university program, not a generic SaaS dashboard. The public website is the exception: its home page is a landing page and association profile (human decision, December 2026). Confirmed by human review in December 2026, replacing the earlier editorial baseline.

- Dials: ENERGY 1 (quiet), RHYTHM 2 (public pages vary, workspaces stay consistent), MOTION 1 (control feedback only).
- A branded header identifies the institution on every page: in light mode a left-to-right gradient from violet `#25156B` to blue `#263770` carrying a faint drawing of the campus main hall; in dark mode the flat card color. Content sits in white panels on a soft grey canvas.
- Violet carries primary actions. Orange appears only as an active marker (current navigation, auth and decision panel top edge) and on date tiles.
- Lines are soft: panel edges, dividers, fields and outline buttons stay quiet so content leads.
- Headings, names and labels use `foreground`; reading text uses the lighter `body`; metadata uses `muted-foreground`.
- Member discussion pages read as feeds and the alumni directory as a card grid. Admin work stays dense: titled panels, divided lists and tables.
- Photographs are real campus and alumni photos supplied by the team. Until they arrive, community and event banners use licensed Unsplash photos as temporary examples (listed in `mockups/assets/CREDITS.md`), each marked with a `TODO` comment; elsewhere show a labeled placeholder with its expected size. Do not generate photographs.
- Flat spot illustrations support a small set of moments (see Illustrations in section 5). They never stand in for a photograph.
- Prototype explanations live in the footer strip or a dashed "Catatan prototipe" block, never inside product content.

Avoid serif headings, gradients and background patterns outside the header and public hero, glassmorphism, glow, pill buttons, large rounded containers, eyebrow labels above headings, decorative stripes and dots, decorative charts, emoji, generic marketing slogans and AI-generated placeholder content. A panel must group real content; do not wrap every line in its own card.

## 2. Color system

The public website is light only: no theme toggle, `color-scheme: light`, and the `tema` parameter is ignored (human decision, December 2026). Everywhere else, use semantic classes in both themes. Follow the system preference on first open and include a keyboard-accessible theme toggle in each header. An explicit selection travels in the `tema=terang` or `tema=gelap` parameter on relative HTML links so it also works when browsing local files directly.

| Token | Light | Dark | Role |
|---|---|---|---|
| `brand-primary` | `#26166C` | `#26166C` | University identity |
| `brand-secondary` | `#DF731A` | `#DF731A` | Active marker and date tiles |
| `brand-gold` | `#CBA661` | `#CBA661` | Small accent inside illustrations only |
| `header` / `header-muted` | `#26166C` / `#D3CDEF` | `#222327` / `#D3CDEF` | Header and hero base / inactive header links. The dark value is applied by the brand surface rule in section 8 |
| `background` | `#F4F4F7` | `#18191C` | Page canvas |
| `foreground` | `#1B1A22` | `#EDEDF0` | Headings, names, labels, field values |
| `body` | `#4A4855` | `#C2C3CA` | Reading text |
| `card` / `popover` | `#FFFFFF` / `#FFFFFF` | `#222327` / `#2A2B30` | Panel / overlay surface |
| `card-foreground` / `popover-foreground` | `#4A4855` | `#C2C3CA` | Surface text |
| `primary` / `primary-foreground` | `#26166C` / `#FFFFFF` | `#4B38AD` / `#FFFFFF` | Filled action / action text |
| `brand-text` / `brand-text-hover` | `#26166C` / `#5A43C4` | `#AEA4E6` / `#D0CAF5` | Links, selected actions, follow button |
| `secondary` / `secondary-foreground` | `#EDEBF7` / `#26166C` | `#2E2C42` / `#D3CDF3` | Selected side link, avatar, card cover |
| `muted` / `muted-foreground` | `#F1F1F5` / `#696775` | `#2C2D32` / `#A0A1AA` | Hover, table head, reply bubble / metadata and placeholder |
| `accent` / `accent-foreground` | `#FBEFE3` / `#8A4310` | `#392919` / `#F5BD88` | Warm highlight and text |
| `border` | `#E9E8EE` | `#313238` | Panel edges and dividers |
| `input` | `#D6D4DE` | `#45464E` | Field and outline button border |
| `ring` | `#5B43B5` | `#8F82D9` | Keyboard focus (white inside the header) |
| `destructive` / `destructive-foreground` | `#B42318` / `#FFFFFF` | `#FFB4A9` / `#42120D` | Destructive action or text / action text |
| `success` / `success-surface` | `#166534` / `#E9F7ED` | `#9FDDB0` / `#203229` | Approved / successful |
| `warning` / `warning-surface` | `#92400E` / `#FDF3DF` | `#FFD093` / `#392B1D` | Attention / correction |
| `info` / `info-surface` | `#1D4ED8` / `#E8F0FE` | `#B7CBFF` / `#212B47` | Informational status |
| `danger-surface` | `#FDECEC` | `#412723` | Error background |
| `scrim` | `#242424` | `#000000` | Dialog backdrop base |

**Brand surface.** Light mode gradient, left to right: `#25156B` to `#263770` (colors chosen by the human reviewer), with the main hall drawing on top. In dark mode the header and navigation are flat `#222327` with a hairline below, with the same drawing.

**Main hall background.** `mockups/assets/patterns/mainhall.svg` is a flat silhouette of the campus main hall: the wall with its curved top, and a solid side wing on each side, with a beam that sweeps up and outward and faint louvres under it, white at low opacity, three doorways cut out of it, very faint groove lines that blend into the wall, and a small university emblem drawn slightly stronger than the lines. No lettering. Proposed in December 2026, pending human review. It is decoration that keeps the brand surface from being flat, not a spot illustration.

- **App header and navigation:** on the right, centered 232px from the edge. It shows at half strength so it does not compete with the controls. From 1024px one building, 132px tall, runs across the header and the navigation bar; a header on its own holds it at 80px. On phones it is 60px, with half of the right wing past the edge. It may sit behind controls.
- **Public subpages, from 768px:** at the bottom of the violet band, right-aligned.
- **Public subpages on phones:** the building and part of both wings fill the width of the band, behind the text.
- The public header and the home hero, which has its own photograph, stay without it.

The header is dark enough in both themes for the [white logo](../mockups/assets/widyatama-logo-white.png). The [full-color logo](../mockups/assets/widyatama-logo.png) is for light surfaces outside the header. Keep the original aspect ratio and give the linked brand an accessible name.

Use violet for actions, not all headings. Orange and gold are accents, not default text colors or white-text button backgrounds. Neutral gray is for metadata, not low-opacity text. State meaning must be conveyed by labels/icons as well as color. Verify 4.5:1 text contrast (3:1 large text). Dark mode uses neutral charcoal surfaces; do not tint them violet or use a bright lavender for filled actions.

**Known accessibility deviation (human decision, December 2026).** The soft `input` border measures about 1.5:1 in light and 1.7:1 in dark against its panel, below the 3:1 that WCAG 2.2 SC 1.4.11 asks of a boundary needed to identify a control. It was chosen for a quieter, more professional look. Every field keeps a persistent visible label, text buttons keep readable labels, and focus keeps a 2px ring of at least 3:1. Revisit before claiming AA conformance.

## 3. Typography

Use **Instrument Sans for headings** and **Inter for body text, metadata, and UI labels**. Instrument Sans gives titles an institutional voice distinct from interface text, and Inter keeps dense lists and tables readable. Load both in variable weights 400–700.

| Role | Desktop size / line height | Mobile size / line height | Weight | Tracking |
|---|---|---|---|---|
| Public hero heading | 56 / 62 px | 36 / 44 px | 700 | -0.03em |
| Article headline | 36 / 44 px | 28 / 36 px | 700 | -0.03em |
| Page title | 26 / 34 px | 22 / 30 px | 700 | -0.02em |
| Article section heading | 24 / 32 px | 21 / 28 px | 600 | normal |
| Panel and item title | 16 / 24 px | 16 / 24 px | 600 | normal |
| Article body | 18 / 30 px | 17 / 28 px | 400 | normal |
| Standard body | 15 / 23 px | 15 / 23 px | 400 | normal |
| UI labels / buttons | 14 / 20 px | 14 / 20 px | 500–600 | normal |
| Metadata and field label | 13 / 20 px | 13 / 20 px | 400–600 | normal |
| Table head and status | 12 / 20 px | 12 / 20 px | 600 | normal |

Use one meaningful H1 per page and a semantic H2/H3 hierarchy. Do not use uppercase tracked labels. Use tabular numerals for counts and operational tables. Allow wrapping for long Indonesian names, titles and program labels, and never truncate meaningful titles to align panels.

## 4. Layout, spacing and shape

Use a 4px spacing foundation: 16px page gutters on mobile and 24px from `md`, 20px between panels, 16px inside panel rows (20px from `md`). Only the public website uses large vertical space: its hero and the spacing between landing sections.

| Layout | Dimensions and behavior |
|---|---|
| Public shell | One fixed header row, 80px, 88px from `lg`, with no background drawing: logo without a program label on the left, text-only links (Beranda, Tentang Kami, Kegiatan, Lowongan, Berita) centered, Masuk on the right. The current link is marked by color (`#FFB066`) and weight, without an underline. No navigation icons or theme toggle. Transparent over the first section while the page is at the top, solid brand gradient once scrolled (solid without JavaScript). Below `lg` the links move into a menu. Wrapper max 1200px; brand-colored footer with link columns |
| Public landing | Home title on three lines (Ikatan Alumni / Sistem Informasi / Universitas Widyatama), scaling down to fit narrow screens. Hero 640–900px tall (one viewport) running under the header, with a photo under a violet shade and aggregate counts at its foot; other public pages open with a brand band under the header; sections spaced 48px, 80px from `md`, alternating canvas and white; section titles 24px, 32px from `md` |
| Auth shell | Centered form panel, max 452px including gutters, orange top edge, prototype note below |
| Member shell | Two branded rows from `lg`: 88px masthead with the logo, header search, theme, messages, notifications and account menu (below `sm` the search icon is hidden to make room), then a 56px sticky row with an icon beside each of Beranda, Alumni, Karier, Komunitas, Kegiatan and Lainnya. Below `lg`: sticky 64px masthead, fixed bottom navigation (Beranda, Alumni, Karier, Komunitas, Lainnya) and a bottom sheet. The directory page has its own search, so it omits the header search |
| Auth and gallery header | One branded row, 64px, 88px from `lg` |
| Admin shell | Full-width top bar 72px with scope indicator; 248px grouped sidebar from `lg`, drawer below it; content max 1120px, centered in the space beside the sidebar. On every admin page, a block narrower than its container (a form, a single panel) is centered too, never left aligned; text inside it stays left aligned. The admin mockups predate this and still align left; follow this rule |
| Member content | One column, or main column plus 280–320px aside from `lg` |
| Member feed | Dashboard: profile 240px (from `xl`), feed, aside 300px. |
| Banner | 1200×480 WebP source cropped with `object-cover`: community card 96px high, community header 5:2 (4:1 from `md`), event row 5:2 thumbnail (160px wide from `md`), event page 5:2 |
| Messages | One panel filling the viewport height from `md`: conversation list (300px, 340px from `lg`) beside the thread, each scrolling on its own. Below `md` the list and the thread are separate screens; the thread hides the bottom navigation and footer and has a back button |
| Alumni grid | Filter panel above a card grid: 2 columns, 3 from `md`, 4 from `lg` |
| Article reading | Max 800px wrapper with a single reading panel |
| Queues | Toolbar and rows inside one panel. Columns collapse into the first cell on mobile instead of scrolling sideways |

Radius: 4px for tags, tiles and menu items; 6px for buttons and fields; 8px for panels and dialogs. Full radius only for avatars. Panels are flat with a 1px border; shadows are reserved for menus, dialogs and toasts. Every link, button, summary, field and table row shares one hover transition: color, background, border, shadow and opacity over 160ms with `cubic-bezier(0.2, 0, 0, 1)`. Do not animate size or position on hover. Honor reduced motion. No page-level horizontal scrolling. Bottom navigation must respect safe-area insets and not cover content.

## 5. Components and interaction patterns

| Component | Design contract |
|---|---|
| Button | Primary violet fill, bordered outline for secondary, quiet for low emphasis. 6px radius, minimum height 44px. No pill buttons. |
| Input / select | Persistent label above a boxed field with a 1px `input` border and 6px radius; helper or error text below. Focus adds a ring. Prefer native select for short lists, a searchable combobox for long ones. |
| Navigation | Header links pair a 20px icon with a label and show the current page with a 3px orange underline and a filled icon; sidebar links with a tinted background and orange inset edge; bottom navigation with an orange top edge. Use `aria-current` and a filled icon where there is an icon. Unbuilt destinations stay visible, labeled `Segera`, and explain themselves in a toast. |
| Panel | White surface with an optional titled header row (`panel-head`) holding at most one link, note, or button. A header with a button gets vertical padding equal to its horizontal padding (16px, 20px from `md`), so the button sits evenly from the card edges; headers with only a link or note stay compact. Rows are separated by dividers. |
| Date tile | 48px tile with an orange top edge, day number and short month. For events only. |
| Photo placeholder | Dashed muted box stating the intended subject and pixel size, with a `TODO` comment in the markup. |
| Links | No underlines. Standalone links are semibold `brand-text`; titles and names change to `brand-text-hover` on hover; all show a pointer. A linked name inside a table adds a small caret so it reads as openable. Keep visible focus. |
| Feed post | One panel per post: author row, date, rich-text body without title or category, reaction and comment counts, then `Apresiasi`, `Komentar`, `Simpan`. Comments expand in place; report sits in the post menu. A screen-reader heading names the author and date. |
| Comment | `Apresiasi` and `Balas` under each comment. Two levels at most: replying to a reply adds a second-level reply with an `@Nama` tag, which can be removed before sending. Comments are plain text. |
| Composer | A prompt button above the feed opens one rich-text editor (bold, italic, lists, quote, link) with `Batal` and `Posting`. No title or category field. A plain textarea remains if the editor library cannot load. A prototype post lasts while the page is open. |
| Alumni card | Tinted cover, centered avatar, name, role and industry, cohort, city, skills, and a full-width `Ikuti` / `Mengikuti` button. |
| Follow | One-way, immediate, no approval step and no public follower or following counts. It does not unlock hidden fields or messaging. |
| Conversation list | Avatar, name, last message and date; the open row is tinted with an orange inset edge; unread rows are bold with a count. `Kotak masuk` and `Permintaan` are two toggle buttons. |
| Message thread | Received messages are outlined bubbles on the left, own messages tinted bubbles on the right, with the time below and dated dividers. The footer shows exactly one of: composer, request form, accept / decline, waiting, blocked, or closed. A failed message keeps its text and offers `Coba lagi`. No read receipts or online dots. |
| Search / filters | Labeled boxed search and selects in a toolbar at the top of the result panel, with result count, active filter count, reset and URL-compatible state. |
| Avatar | 36px header and replies, 40px composer and default, 48px post author, 72px directory card, 80px profile; initials fallback, decorative alt if adjacent name. |
| List / article row | Strong title, readable excerpt, useful metadata, optional thumbnail; horizontal dividers; no entire-card button when nested links are present. |
| Status indicator | Compact 4px-radius label with text; color is supplementary. Map states consistently; distinguish event approval from registration. |
| Tabs | Underline or compact segmented control only when appropriate; keyboard interaction, visible selected state; do not imitate tabs with unrelated navigation. |
| Dropdown / popover | Clear trigger, escape and outside dismissal, keyboard support, restrained shadow. |
| Dialog | Clear title and consequence, cancel and confirm, focus trap/return if modal; native `dialog` preferred for prototype. |
| Pagination | Previous/next and page numbers if useful; preserve filters; no mandatory infinite scrolling. |
| Table | Header labels, sortable column affordances where relevant, aligned values, row actions, readable responsive overflow. Do not show unbounded data. |
| Toast / alert | Brief actionable feedback, accessible announcement, persistent inline errors for failed forms. |
| Empty state | Plain-language explanation plus relevant action. Search results and main lists add the spot illustration for their kind (see [Illustrations](#illustrations)); secondary rows inside a panel stay text only. |
| Loading | Stable layout skeleton or clear progress indicator, no permanent fake loading. |
| Error / restricted | Clear next step, retry where useful, no sensitive error details. |

Use the [Phosphor web icon font](https://github.com/phosphor-icons/web) with regular and fill weights, 20px for navigation and 16px inline. Fill distinguishes selected destinations and toggled actions alongside accessible state. Hide decorative glyphs from assistive technology with `aria-hidden="true"` and provide accessible names for icon-only controls.

### Illustrations

Proposed in December 2026, pending human review.

- **Where:** decided by the kind of state, so the same situation looks the same on every page. The page-by-page list is in [ILLUSTRATIONS.md](ILLUSTRATIONS.md).

  | State | File | Max width |
  |---|---|---|
  | Search or filter with no result, on every page including admin and dialogs | `empty-search` | 224px; 160px in a side column, dialog or secondary panel |
  | Queue or status list with nothing in it, or a step not started | `empty-list` | 224px |
  | Community with no discussion yet | `empty-messages` | 224px |
  | Public listing with nothing scheduled | `empty-events` | 224px |
  | Home feed of a new member, with no post yet | `alumni-network` | 224px |
  | Personal collection with nothing in it | `empty-messages`, `empty-saved`, `empty-notifications`, `empty-events` | 224px |
  | Proposal or submission received | `submitted` | 224px |
  | Email sent | `email-sent` | 256px |
  | Step finished | `success` | 256px |
  | Verification milestone | `verification-review`, `verification-approved` | 288px |
  | Introduction to a feature, one spot per page | `alumni-network`, `mentoring` | as the layout needs |

  At most one per view. Apart from the search state and the not-found page of an admin record (`empty-search`, by owner decision), none in the admin panel. None between the posts of a feed (a feed with no post at all is an empty state), between form fields, in toasts or inline form confirmations, on secondary rows of a detail page, or beside bad news (rejection, error, expired link, restricted or unavailable content).
- **Subject:** objects the page is about (envelope, alumni record, graduation cap, messages, folder). Objects carry the scene; no full human figures, only simple avatar silhouettes.
- **Style:** mostly the neutral greys of the page canvas, with brand color on one or two focal objects. No backdrop shape or scenery. Flat fills only: no drop shadow, ground shadow or ground line. A few small dots, rings or dashed trails are fine. An object that sits directly on the panel is grey, never white, so it keeps its edge without a shadow; white is for details on top of grey. No gradients, 3D, text or university logo inside the artwork.
- **Format:** one hand-editable SVG per scene in `mockups/assets/illustrations/`, `viewBox="0 0 400 260"`, English kebab-case names. Load with `<img alt="">` and set `width` and `height`; the text beside it carries the meaning.
- **One file for both themes:** the light objects stay as they are on dark panels. Do not add a second dark variant. Do not place these on the brand surface (violet header, hero or band).

| Role | Colors |
|---|---|
| Neutral (dominant) | `#FFFFFF`, `#F4F4F7`, `#E9E8EE`, `#DEDDE6`, `#D6D4DE`, `#CBC9D6`, `#B9B7C6`, `#56536C` |
| Violet (focal objects) | `#26166C`, `#3B2A91`, `#4B38AD`, `#8F82D9` |
| Orange (one small accent) | `#DF731A`, tint `#F5BD88` |
| Gold (graduation tassel) | `#CBA661` |

## 6. Page archetypes

| Area | Visual direction | Reference patterns |
|---|---|---|
| Public home | Association landing page: tall hero, short profile, upcoming public events, job openings, news, joining steps | Photo hero, image cards, logo job cards, featured article, numbered steps, footer columns |
| Public news | Readable lists and headlines without serif | Lead article, category filters, byline, article reading view |
| Authentication | Quiet, focused forms | Brand, heading, short guidance, labeled fields, recovery link |
| Verification | Trust and clarity over decoration | Step indicator, identity form, privacy explanation, review summary, status timeline |
| Member dashboard | Useful orientation, not vanity analytics | Composer, feed of discussions and article cards (cover on top, text below, visibility tag), profile card, upcoming events, relevant announcements |
| Alumni directory | Professional, searchable identity | Compact filters, card grid with academic/professional summary and `Ikuti`, paginated results |
| Discussion feed | Content-first professional discussion, on the dashboard and in communities | Composer, feed of full posts, pinned post, in-place replies and reactions |
| Community | Distinct group identity with restrained cover | Membership status, tabs, shared discussion post design, rules and moderator actions |
| Events | Clear dates, eligibility and next action | Event row/card, registration status, proposal form, participant table |
| Career | Structured job board | Job title, organization with its uploaded logo (`object-contain` on a white tile; initials when none), location, work arrangement, employment type, expiry, external application label with destination host |
| Mentoring | Expertise and consent | Mentor profile, availability, request dialog, request management, external coordination |
| Profile/settings | Human identity and controlled disclosure | Profile header, sections, edit form, visibility controls and previews |
| Admin | Efficient operational workspace that opens on pending decisions | Queue counts, scoped tables, status filters, detail/review panels, decision dialog and audit history. A reported private conversation stays closed until the moderator opens it, then reads as a divided list rather than chat bubbles |

Feeds stay bounded and chronological or member-sorted: no algorithmic ranking, no forced infinite scroll, no engagement prompts. Do not add group chat, message attachments, student accounts, internal job applications, video conferencing or unsupported event features to fill empty space. Avoid showing private or invented institutional data. Use mock labels for provisional policy flows.

## 7. Content and accessibility

- All UI strings in natural Bahasa Indonesia, including labels, errors, aria-labels, tooltips, dates and notifications. Code, filenames and documentation in English.
- Use fictional records, plausible alumni roles and meaningful article/discussion titles. Avoid real NIM, personal email, phone, evidence documents or real alumni identities. Use `example.com` where a fictional external destination is needed; label nonfunctional demonstrations.
- Example language: `Ajukan kegiatan`, `Menunggu peninjauan`, `Perbaikan diperlukan`, `Belum ada diskusi`, `Coba lagi`, `Lamar di situs eksternal`. Avoid vague CTAs such as `Explore now`.
- Use `lang="id"`, semantic landmarks, skip link, logical keyboard order, visible focus, persistent labels, proper autocomplete, meaningful alternative text, and live regions for simulated feedback where needed.
- WCAG 2.2 AA is the target. Prefer 44×44px touch targets, never rely on color alone, support text zoom/reflow and reduced motion. Check at 360, 390, 768, 1024 and 1440px. Test keyboard-only and mobile layouts. This is a design target, not a claim of audited conformance.
- Format dates in Indonesian, e.g. `3 Desember 2026`, and local event times with WIB or the explicitly stated event timezone. Use clear labels for public, member-only, private, official and user-generated content.

## 8. Standalone HTML implementation contract

Every mockup is one full HTML5 file with its own document head, Tailwind browser CDN, theme tokens, complete markup and optional inline vanilla JavaScript. Pages with a rich text editor (post composer, job form, event proposal form) also load Tiptap 3.35.1 (`@tiptap/core`, `@tiptap/starter-kit`) from `esm.sh` in an inline module script; production uses the same library with its React binding and sanitizes HTML on the server. It must be understandable independently, with no imported shared layout, CSS, JS or component files. Repetition is intentional during design exploration. Static images and font resources may be referenced; keep them optional or provide reliable fallbacks. Do not use a bundler, npm, React, Next.js, templating, database, authentication, API requests, local credentials or production secrets.

Use the same baseline head and theme in every file. The prototype loads Tailwind CSS and Phosphor from pinned CDNs and Instrument Sans and Inter from Google Fonts. Internet access is required to reproduce the intended appearance. For offline review, use an approved local or embedded compiled CSS alternative without shared imports.

```html
<!doctype html>
<html lang="id">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <title>Nama Halaman | IKASI Universitas Widyatama</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400..700&amp;family=Inter:wght@400..700&amp;display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.2/src/regular/style.css">
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@phosphor-icons/web@2.1.2/src/fill/style.css">
  <style>
    /* One hover transition, and the brand surface of the header and navigation.
       Plain CSS on purpose, so it takes precedence over the layered Tailwind styles.
       Adjust the relative path of the SVG to the depth of the file. */
    a, button, summary, input, select, textarea, tr {
      transition-property: color, background-color, border-color, box-shadow, opacity;
      transition-duration: 160ms; transition-timing-function: cubic-bezier(0.2, 0, 0, 1);
    }
    /* The main hall of the campus decorates the right side of the brand surface. Where a
       navigation bar follows the header, one building runs across both. The drawing is
       2720x860, so half its width is 1.58 times its height and each wing 0.72 times. */
    .app-header, .app-nav {
      --hall-height: 80px; --hall-x: calc(100% - 232px + var(--hall-height) * 1.58); --hall-y: 100%;
      background-color: light-dark(#26166c, #222327);
      /* The first layer repeats the surface color at half strength, so the building
         stays faint behind the controls. */
      background-image: linear-gradient(90deg, light-dark(rgb(37 21 107 / 0.5), rgb(34 35 39 / 0.5)), light-dark(rgb(38 55 112 / 0.5), rgb(34 35 39 / 0.5))), url("../assets/patterns/mainhall.svg"), linear-gradient(90deg, light-dark(#25156b, #222327), light-dark(#263770, #222327));
      background-repeat: no-repeat;
      /* Paint under the divider too, so the translucent line tints what is behind it
         instead of showing the flat violet base. */
      background-origin: border-box;
      background-size: 100% 100%, auto var(--hall-height), 100% 100%;
      background-position: 0 0, var(--hall-x) var(--hall-y), 0 0;
      box-shadow: 0 1px 0 light-dark(transparent, #3a3b42);
    }
    @media (max-width: 767px) {
      .app-header { --hall-height: 60px; --hall-x: calc(100% + var(--hall-height) * 0.36); }
    }
    @media (min-width: 1024px) {
      .app-header:has(+ .app-nav), .app-nav { --hall-height: 132px; }
      .app-header:has(+ .app-nav) { --hall-y: calc(100% + 57px); }
    }
  </style>
  <script defer src="https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4.3.5"></script>
  <script>
    const requestedTheme = new URLSearchParams(location.search).get('tema');
    if (requestedTheme === 'terang' || requestedTheme === 'gelap') document.documentElement.dataset.theme = requestedTheme;
  </script>
  <style>
    :root { color-scheme: light dark; }
    :root[data-theme="terang"] { color-scheme: light; }
    :root[data-theme="gelap"] { color-scheme: dark; }
  </style>
  <style type="text/tailwindcss">
    @theme {
      --font-sans: "Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      --font-heading: "Instrument Sans", var(--font-sans);
      --color-brand-primary: #26166c;
      --color-brand-secondary: #df731a;
      --color-brand-gold: #cba661;
      --color-header: #26166c;
      --color-header-muted: #d3cdef;
      --color-background: light-dark(#f4f4f7, #18191c);
      --color-foreground: light-dark(#1b1a22, #ededf0);
      --color-body: light-dark(#4a4855, #c2c3ca);
      --color-card: light-dark(#ffffff, #222327);
      --color-card-foreground: light-dark(#4a4855, #c2c3ca);
      --color-popover: light-dark(#ffffff, #2a2b30);
      --color-popover-foreground: light-dark(#4a4855, #c2c3ca);
      --color-primary: light-dark(#26166c, #4b38ad);
      --color-primary-foreground: #ffffff;
      --color-brand-text: light-dark(#26166c, #aea4e6);
      --color-brand-text-hover: light-dark(#5a43c4, #d0caf5);
      --color-secondary: light-dark(#edebf7, #2e2c42);
      --color-secondary-foreground: light-dark(#26166c, #d3cdf3);
      --color-muted: light-dark(#f1f1f5, #2c2d32);
      --color-muted-foreground: light-dark(#696775, #a0a1aa);
      --color-accent: light-dark(#fbefe3, #392919);
      --color-accent-foreground: light-dark(#8a4310, #f5bd88);
      --color-border: light-dark(#e9e8ee, #313238);
      --color-input: light-dark(#d6d4de, #45464e);
      --color-ring: light-dark(#5b43b5, #8f82d9);
      --color-destructive: light-dark(#b42318, #ffb4a9);
      --color-destructive-foreground: light-dark(#ffffff, #42120d);
      --color-success: light-dark(#166534, #9fddb0);
      --color-success-surface: light-dark(#e9f7ed, #203229);
      --color-warning: light-dark(#92400e, #ffd093);
      --color-warning-surface: light-dark(#fdf3df, #392b1d);
      --color-info: light-dark(#1d4ed8, #b7cbff);
      --color-info-surface: light-dark(#e8f0fe, #212b47);
      --color-danger-surface: light-dark(#fdecec, #412723);
      --color-scrim: light-dark(#242424, #000000);
      --radius-sm: 4px;
      --radius-md: 6px;
      --radius-lg: 8px;
    }
    @layer base {
      body { @apply bg-background font-sans text-[15px] leading-[23px] text-body; }
      h1, h2, h3, h4 { @apply font-heading text-foreground; }
      strong { color: var(--color-foreground); }
      a[href], button:enabled, select:enabled, summary, label[for] { cursor: pointer; }
      a[href]:active, button:enabled:active, summary:active { opacity: 0.7; }
      a[href]:has(> img):hover { opacity: 0.85; }
      button:disabled { cursor: not-allowed; }
      :focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
      [hidden] { display: none !important; }
      [id] { scroll-margin-top: 5rem; }
      summary { list-style: none; }
      summary::-webkit-details-marker { display: none; }
      @media (prefers-reduced-motion: reduce) {
        *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; }
      }
    }
    @layer components {
      .wrap { @apply mx-auto w-full max-w-[1200px] px-4 md:px-6; }
      .skip-link { @apply sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-3 focus:text-brand-text; }
      .app-header { @apply relative z-40 bg-header text-white; }
      .app-nav { @apply sticky top-0 z-30 border-t border-white/12 bg-header text-white; }
      .app-header :focus-visible, .app-nav :focus-visible { outline-color: #fff; }
      .app-header .menu-panel :focus-visible, .app-nav .menu-panel :focus-visible { outline-color: var(--color-ring); }
      .masthead { @apply flex h-16 items-center gap-2 lg:h-22; }
      .topbar { @apply flex h-18 items-center gap-2 px-4 md:px-6; }
      .brand { @apply inline-flex min-h-11 shrink-0 items-center gap-3; }
      .brand img { @apply h-auto w-28 lg:w-40; }
      .brand-context { @apply hidden border-l border-white/25 pl-3 text-[13px] leading-4 font-semibold sm:block lg:text-[15px] lg:leading-5; }
      .header-search { @apply h-11 w-64 rounded-md border border-white/20 bg-white/10 pr-3 pl-9 text-sm placeholder:text-header-muted hover:border-white/40 lg:w-80; }
      .top-link { @apply flex h-14 items-center gap-2 px-3.5 text-sm font-medium whitespace-nowrap text-header-muted hover:bg-white/10 hover:text-white active:bg-white/20; }
      .top-link[aria-current], details[open] > .top-link { @apply font-semibold text-white; }
      .top-link[aria-current] { box-shadow: inset 0 -3px 0 var(--color-brand-secondary); }
      .top-link:focus-visible { outline-offset: -4px; }
      .soon { @apply rounded-sm bg-white/15 px-1 text-[11px] leading-4 font-medium text-white; }
      .tag-soon { @apply ml-auto rounded-sm bg-muted px-1.5 text-[11px] leading-4 font-medium text-muted-foreground; }
      .icon-button { @apply grid size-11 shrink-0 place-items-center rounded-md hover:bg-white/10 active:bg-white/20; }
      .header-button { @apply inline-flex min-h-11 items-center rounded-md border border-white/35 px-4 text-sm font-semibold hover:border-white/60 hover:bg-white/10 active:bg-white/20; }
      .theme-toggle[aria-pressed="true"] .ph-moon, .theme-toggle[aria-pressed="false"] .ph-sun { display: none; }
      .menu { @apply relative; }
      .menu-panel { @apply absolute top-full right-0 z-40 mt-1 w-64 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-lg; }
      .menu-item { @apply flex min-h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-sm font-medium hover:bg-muted active:bg-border; }
      .side-link { @apply flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-left text-sm font-medium text-foreground hover:bg-muted active:bg-border; }
      .side-link[data-planned] { @apply text-muted-foreground; }
      .side-link[aria-current] { @apply bg-secondary font-semibold text-secondary-foreground; box-shadow: inset 3px 0 0 var(--color-brand-secondary); }
      .side-group { @apply flex items-center px-3 pt-4 pb-1 text-xs font-semibold text-muted-foreground; }
      .bottom-link { @apply relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] leading-4 font-medium text-muted-foreground hover:bg-muted active:bg-border; }
      .bottom-link[aria-current] { @apply font-semibold text-brand-text; box-shadow: inset 0 3px 0 var(--color-brand-secondary); }
      .icon { @apply inline-grid size-5 shrink-0 place-items-center text-[20px] leading-none; }
      .icon-inline { @apply size-4 text-base; }
      .icon-state > .ph-fill { display: none; }
      :is([aria-current], [aria-pressed="true"]) > .icon-state > .ph { display: none; }
      :is([aria-current], [aria-pressed="true"]) > .icon-state > .ph-fill { display: inline; }
      .panel { @apply rounded-lg border border-border bg-card text-card-foreground; }
      .panel-head { @apply flex min-h-13 flex-wrap items-center justify-between gap-x-3 border-b border-border px-4 py-1 md:px-5; }
      .panel-head:has(> .button) { @apply gap-y-2 py-4 md:py-5; }
      .panel-title { @apply text-base leading-6 font-semibold; }
      .row { @apply px-4 py-4 md:px-5; }
      .page-title { @apply text-[22px] leading-[30px] font-bold tracking-[-0.02em] md:text-[26px] md:leading-[34px]; }
      .item-title { @apply text-base leading-6 font-semibold; }
      .meta { @apply text-[13px] leading-5 text-muted-foreground; }
      .text-link { @apply font-semibold text-brand-text hover:text-brand-text-hover; }
      .title-link { @apply hover:text-brand-text-hover; }
      .follow-button { @apply inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-md border border-brand-text/45 px-3 text-sm font-semibold text-brand-text hover:border-brand-text hover:bg-secondary active:bg-secondary data-following:border-input data-following:bg-muted data-following:text-foreground; }
      .post-icon { @apply grid size-11 shrink-0 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground active:bg-border; }
      .post-action { @apply inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-md text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground active:bg-border aria-pressed:text-brand-text aria-expanded:text-brand-text; }
      .reply-bubble { @apply min-w-0 flex-1 rounded-md bg-muted px-3 py-2 text-sm leading-[21px]; }
      .button { @apply inline-flex min-h-11 items-center justify-center gap-2 rounded-md px-4 py-2 text-center text-sm leading-5 font-semibold; }
      .button-primary { @apply bg-primary text-primary-foreground hover:bg-primary/90 active:bg-primary/80; }
      .button-outline { @apply border border-input bg-card text-foreground hover:bg-muted active:bg-border; }
      .button-quiet { @apply text-foreground hover:bg-muted active:bg-border; }
      .button:disabled { @apply bg-muted text-muted-foreground; }
      .label { @apply mb-1.5 block text-[13px] leading-5 font-semibold text-foreground; }
      .field { @apply min-h-11 w-full rounded-md border border-input bg-card px-3 py-2 text-sm leading-5 text-foreground; }
      .field::placeholder { color: var(--color-muted-foreground); opacity: 1; }
      .field:enabled:hover { border-color: var(--color-muted-foreground); }
      .field:focus { border-color: var(--color-brand-text); outline: 2px solid var(--color-ring); outline-offset: 0; }
      .field[aria-invalid="true"] { border-color: var(--color-destructive); }
      .field:disabled { color: var(--color-muted-foreground); }
      .search-field, .select-field { @apply relative; }
      .search-field > .icon, .select-field > .icon { @apply pointer-events-none absolute top-1/2 -translate-y-1/2 text-muted-foreground; }
      .search-field > .field { @apply pl-9; }
      .search-field > .icon { @apply left-3; }
      .select-field > .field { @apply appearance-none pr-9; }
      .select-field > .icon { @apply right-3; }
      .avatar { @apply inline-grid size-10 shrink-0 place-items-center rounded-full bg-secondary text-sm font-semibold text-secondary-foreground; }
      .status { @apply inline-flex items-center gap-1 rounded-sm px-2 py-0.5 text-xs leading-5 font-semibold; }
      .date-tile { @apply block w-12 shrink-0 rounded-sm border border-t-3 border-border border-t-brand-secondary py-1 text-center; }
      .photo-slot { @apply flex flex-col items-center justify-center gap-1 rounded-sm border border-dashed border-input bg-muted p-3 text-center text-[13px] leading-5 text-muted-foreground; }
      .proto-note { @apply rounded-md border border-dashed border-input px-4 py-3 text-[13px] leading-5 text-muted-foreground; }
      .toast { @apply fixed inset-x-4 bottom-20 z-50 mx-auto w-fit max-w-md lg:bottom-6; }
      .toast:not(:empty) { @apply rounded-md bg-foreground px-4 py-3 text-sm text-background shadow-lg; }
    }
  </style>
</head>
<body>
  <a class="skip-link" href="#main">Lewati ke konten utama</a>
  <header class="app-header max-lg:sticky max-lg:top-0">
    <div class="wrap masthead"><!-- brand, search and account controls --></div>
  </header>
  <nav aria-label="Navigasi anggota" class="app-nav hidden lg:block">
    <div class="wrap"><div class="-ml-3.5 flex"><!-- icon and label links --></div></div>
  </nav>
  <main id="main" class="wrap py-6" tabindex="-1">
    <h1 class="page-title">Judul Halaman</h1>
    <section class="panel mt-5" aria-labelledby="judul-panel">
      <div class="panel-head"><h2 id="judul-panel" class="panel-title">Judul panel</h2></div>
      <!-- Replace with the actual page markup. -->
    </section>
  </main>
</body>
</html>
```

This is a starting convention, not a page template to import. Copy the shell markup and the shared end-of-body script from the closest reference page. Inline CSS may be added only where Tailwind utilities are insufficient. Use relative links to existing mockups. Mock buttons may simulate form validation, dialog, tab, filter, menu or simple local state; do not pretend to perform real registration, upload or approval. Avoid transmitting any form data; prevent default submit and use fictional inputs. Do not rely on cross-page localStorage or hidden dependencies. Provide a useful default state with JavaScript disabled where feasible.

## 9. Visual consistency and review

Create and review a small set of reference pages first: public home, article detail, login, member dashboard, alumni directory/profile, admin dashboard and verification list/detail. These establish the four shells and core component grammar. Then use the approved files as references when creating additional pages, without importing them. Do not generate the entire inventory in one change unless explicitly requested.

For each new HTML file, inspect the PRD requirements, sitemap inventory, design system and closest existing reference. Reproduce shell dimensions, type hierarchy, navigation, button hierarchy and semantic tokens. Update `mockups/index.html` with a working relative link. Any token change should be consciously propagated to existing affected mockups or documented for review, not silently drift.

A mockup is ready for human review when:

- [ ] The corresponding page is listed in `SITEMAP.md` and gallery navigation works.
- [ ] The file opens independently with its declared external resources; no shared code imports or backend.
- [ ] Visual hierarchy, Instrument Sans headings, Inter body text, semantic colors, and shell match the established reference pages.
- [ ] Both themes have legible text, controls, status colors, and the correct logo. Mobile and desktop layouts keep key content visible without page-level overflow.
- [ ] Core interactions and relevant empty, error, loading, restricted or status states are represented.
- [ ] Text is Indonesian, realistic and fictional; sensitive information is not present.
- [ ] Keyboard focus, headings, form labels, icons and basic contrast are reviewed.
- [ ] Product rules are not invented or contradicted; unresolved policies are visibly provisional.

Do not mark a page approved without explicit human review. The mockups are design references, not security or functional acceptance tests.

## 10. Production handoff

After mockup approval and explicit instruction to initialize Better-T-Stack, translate approved visual patterns into React and shadcn/ui primitives with semantic Tailwind tokens. Consolidate repeated shell markup, components and typography; replace dummy content with typed data, and prototype interaction handlers with authorized real workflows. Use accessible component behavior, server-side checks and loading/error/empty states. Preserve design intent while allowing justified accessibility/responsiveness improvements.

Keep `mockups/` in the repository root outside Next.js `public/`, and do not bundle the Tailwind browser CDN or prototype scripts in the production app. Do not force pixel-perfect imitation of incidental HTML implementation details. The PRD controls business logic; the design system controls shared appearance; approved mockups control concrete layouts. Record meaningful divergences for human review.
