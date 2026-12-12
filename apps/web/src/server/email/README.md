# Email

Transactional email: account verification, password reset and notices.
Delivery settings and providers per environment are in the
[root README](../../../../../README.md#email).

Better Auth sends the verification and password reset emails through the
hooks in [`server/auth/index.ts`](../auth/index.ts), after the response is
sent. A registration with an address that already has a verified account
sends `accountExists` instead, so the form itself never says the address is
taken. Notices about something that happened to a member go through
[`notify`](../notifications/notify.ts), which stores the in-app notification
and decides from the member's preferences whether to send the email; it hands
back `sendEmail` to call after the transaction commits. Features call
`sendEmailInBackground` directly only for mail that is not a notification.

```text
email/
├── mailer.ts          sendEmail(to, message) over SMTP
├── background.ts      sendEmailInBackground: after the response, errors logged
├── preview.ts         `pnpm email:preview`: one sample of each template
└── templates/
    ├── index.ts       Public exports: one function per email
    ├── layout.ts      Shared frame (header, card, footer) and text version
    ├── components.ts  Content blocks: heading, paragraph, note, button, ...
    ├── html.ts        Escaping `html` tag, `raw`, link check
    ├── theme.ts       Colors, font stack and width from the design system
    └── <name>.ts      One template per file
```

## Adding a template

1. Create `templates/<name>.ts` exporting `<name>Template(input)`, which
   returns `renderEmail({ subject, preview, blocks, reason })`.
2. Build the body from the blocks in `components.ts`. If a template needs
   something new, add a block there instead of writing markup in the template.
3. Export it from `templates/index.ts` and add a sample to `preview.ts`.
4. Run `pnpm email:preview` and check it in MailHog (<http://localhost:8025>)
   at desktop and phone width, and in the Plain text tab.

## Code rules

- Templates are plain functions from typed input to `EmailMessage`. They read
  no database or request; the caller passes everything in. The only
  environment value is the app URL that `theme.ts` uses for image links.
- Write markup only with the `html` tag, which escapes every interpolated
  value. Use `raw()` only for fixed strings inside `templates/`, never for
  user data.
- Every link goes through `assertEmailUrl` (the `button` and `linkFallback`
  blocks already do), so only absolute `http(s)` URLs are sent.
- Every block returns its HTML and its text together. The plain-text version
  is generated from the same blocks, so the two cannot drift apart.
- Take colors, font and width from `theme.ts`. Do not add new hex values in a
  template.

## Markup rules (email client support)

Email clients are not browsers. Gmail strips much of `<style>`, Outlook on
Windows renders with Word, and many clients block images by default.

- **Layout:** nested tables with `role="presentation"`, `border="0"`,
  `cellpadding="0"` and `cellspacing="0"`. No `flex`, `grid`, `float`,
  `position` or CSS variables.
- **Width:** content stays within 600px. Outlook gets a fixed-width table in
  an `<!--[if mso]>` comment; other clients use `max-width`.
- **Styles:** inline `style` attributes. The `<style>` block in `layout.ts`
  holds only resets and the phone media query, which are enhancements; the
  email must read correctly without them.
- **Colors:** six-digit hex. Set backgrounds with both `bgcolor` and
  `background-color`. No background images or gradients.
- **Type:** the system font stack in `theme.ts`; no web fonts. Body 15px,
  notes and footer at least 12px. Set `line-height` in pixels.
- **Buttons:** the `button` block, a padded table cell with a link. Never an
  image, a `<button>` or a styled `div`. One primary action per email,
  followed by `linkFallback` with the same URL.
- **Images:** only the header logo for now. Email images live in
  `public/email/`, exported at twice their display size and kept small, and
  are linked by absolute URL from `theme.ts`, never attached or inlined as
  `data:` URIs (Gmail blocks those). Give each `width`, `height`, `alt` and
  `display:block`, and style the alt text so the email still reads correctly
  with images off. The white logo sits on the brand header only; anything on
  a white surface uses the full-color logo.
- **Not allowed:** JavaScript, forms, `<video>`, inline SVG, iframes,
  attachments for content that belongs in the body.
- **Color scheme:** light only, declared with `color-scheme` meta tags. Some
  clients still invert colors, so keep text on solid backgrounds with at least
  4.5:1 contrast.

## Content rules

- Bahasa Indonesia, addressing the reader as "Anda". Short sentences, no
  emoji, no exclamation marks, no marketing language.
- Subject up to about 50 characters, saying what happened or what to do.
  Preview text adds to the subject instead of repeating it.
- One topic and one primary action per email. Say how long a link stays
  valid, and what to do if the reader did not expect the email.
- The footer always says why the reader received the email (`reason`).
- Never include passwords, full NIM, verification evidence or content the
  recipient is not allowed to see (NOTIF-04). Link to the app instead.
- Account and security and moderation emails are always sent. Optional
  notices follow the recipient's preferences, off until the member turns them
  on (NOTIF-05, NOTIF-06): send them through `notify`, never directly.
