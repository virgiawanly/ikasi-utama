# Product Requirements Document (PRD)

**Product:** Ikatan Alumni Sistem Informasi Universitas Widyatama  
**Working repository:** `ikasi-utama-mvp`  
**Document status:** Product baseline revised for standalone mockups and subsequent implementation  
**Language:** English documentation; Indonesian user-facing interface  
**Product scope:** Single university, initially Sistem Informasi study program  
**Document purpose:** Product source of truth for design, engineering, QA, and AI-assisted implementation. This document intentionally excludes sprint plans and task breakdowns. Companion documents: `SITEMAP.md` (information architecture and mockup inventory) and `DESIGN_SYSTEM.md` (visual and prototype implementation standards).

## 1. Executive Summary

Ikatan Alumni Sistem Informasi Universitas Widyatama is a verified alumni community and professional networking web platform. It brings together graduates of the Information Systems study program, alumni association officers, and authorized study-program administrators to maintain professional profiles, discover fellow alumni, participate in discussions and interest-based communities, propose and attend events, share career opportunities, request mentoring, and consume official news and announcements.

The product combines the reading-first clarity of editorial publishing platforms with the professional conversation patterns of LinkedIn, without replicating their branding or visual identity. It should feel credible, restrained, accessible, and purpose-built for an academic alumni association.

The initial operational deployment serves the Information Systems study program. The domain and data model must nevertheless support **one university with multiple faculties and study programs** without requiring a multi-tenant SaaS architecture. Access and administrative scope must be explicit and enforced server-side.

## 2. Product Vision and Principles

**Vision:** Create a trusted digital home that keeps graduates connected to each other and to their academic community, turning alumni relationships into enduring professional and social value.

**Primary goals:**

1. Establish a trustworthy, verified alumni directory with user-controlled visibility.
2. Enable meaningful peer discussion through a shared discussion feed and opt-in communities.
3. Support alumni activities from proposal and approval to registration and attendance.
4. Improve access to career opportunities, mentorship, and useful institutional information.
5. Give authorized officers and administrators effective, auditable moderation and management tools.
6. Remain maintainable and extensible to other programs and faculties at Universitas Widyatama.

**Product principles:** Trust before reach; privacy by default; useful interactions over engagement tricks; editorial clarity over decoration; simple workflows over unnecessary features; accessibility and mobile usability as baseline; explicit permissions; understandable, maintainable code.

**Non-goals:** Public social network for anyone on the internet; student accounts; inter-university tenancy; built-in recruitment ATS; video conferencing; payment processing; social-media-style algorithmic virality; a full university student information system; guaranteed integration with institutional databases.

## 3. Stakeholders, Users, and Eligibility

### 3.1 User types

| User type | Description | Core needs |
|---|---|---|
| Alumni | Verified graduates who participate in the network | Profile, discovery, discussion, groups, events, careers, mentoring |
| Association officer | Verified alumni entrusted with association management | Approve event proposals, manage communities/content within delegated scope, moderate |
| Study-program administrator | Authorized institutional operator | Manage program records, review verification, administer access, audit activity |
| Applicant (pre-verification) | Person registering as an alumnus but not yet verified | Submit evidence, see review status, correct information |
| Public visitor | Unauthenticated visitor; not an account type | Read approved public information and discover the association |

**Account eligibility:** Only alumni, association officers, and authorized study-program administrators may hold operational accounts. Officers may also be alumni; officer privileges are additive assignments, not a separate graduation identity. Public visitors are not members. Active students are not eligible for accounts in the current scope.

### 3.2 Roles and scoped permissions

Implement role-based access with server-side checks and resource ownership rules. Recommended conceptual roles: `alumni`, `officer`, `program_admin`. A user may have multiple role assignments; each elevated assignment is scoped to a university/faculty/program or designated community as appropriate. A future university-level administrative role may be introduced, but is not enabled in the initial product.

| Capability | Alumni | Officer | Program admin |
|---|---|---|---|
| Maintain own profile and privacy | Yes | Yes | Yes, if an alumni profile exists |
| Browse permitted alumni profiles | Yes | Yes | Yes, within authorized scope |
| Create discussion posts/comments | Yes | Yes | Subject to member eligibility |
| Create/join communities | Propose/create subject to policy; join permitted groups | Yes, with management permissions | Configure/moderate within scope |
| Propose events | Yes | Yes | Yes, if enabled by policy |
| Approve/publish event proposals | No | Yes, delegated scope | Yes, authorized scope |
| Create events without review | No | Yes, delegated scope | Yes, authorized scope |
| Register for events | Yes | Yes | If eligible and event permits |
| Submit job opportunities | Yes | Yes | Moderate/manage |
| Offer/request mentoring | Yes | Yes | Manage reports/settings |
| Publish official announcements | No | Delegated | Yes |
| Verify alumni applications | No | Only if explicitly delegated | Yes |
| Moderate reported content | No | Delegated scope | Authorized scope |
| Manage role assignments | No | No, unless explicitly delegated | Authorized scope only |
| Export restricted alumni data | No | No by default | Explicit permission, audited |

**Authorization invariants:** A role alone never overrides program scope, privacy settings, resource ownership, or moderation state. Admin pages and API procedures must independently enforce permissions. Hiding a UI control is not authorization.

## 4. Organizational and Identity Model

### 4.1 Academic hierarchy

- `University` → many `Faculty` → many `StudyProgram`.
- Initial university: Universitas Widyatama.
- Initial enabled program: Sistem Informasi.
- Every alumnus has at least one verified alumni affiliation tied to a study program and graduation cohort/year; support multiple academic affiliations without duplicating the user account.
- Academic affiliation is not equivalent to platform role.
- Scope data queries and administrative actions by authorized organizational units.
- No tenant-per-university configuration, tenant billing, or cross-university access is required.

### 4.2 Identity and registration

1. Applicant creates an account with verified email and secure credentials.
2. Applicant submits required identity and academic information (e.g., full name, student number/NIM, study program, cohort, graduation year) and any permitted evidence.
3. System attempts a normalized match against institution-provided/imported alumni reference records.
4. Match result informs the review workflow; it does **not** automatically prove identity based only on knowing an NIM.
5. Authorized administrator reviews matched/ambiguous/unmatched applications and approves, requests correction, or rejects with an internal reason.
6. Approved applicant becomes a verified alumnus with the relevant affiliation. Unverified accounts can only access onboarding, verification status, support, and account settings.

**Verification states:** `draft`, `submitted`, `under_review`, `needs_correction`, `approved`, `rejected`, with timestamps, reviewer ID, and reason/audit metadata. Allow resubmission under policy. Detect duplicate NIM/program affiliations, conflicting identities, and suspicious repeated submissions; route ambiguity to manual review. Imported reference records are sensitive and must not be publicly searchable.

**Administrator onboarding:** Authorized administrators must be provisioned/invited by a trusted operator, not self-assign admin privileges at registration. Officer privileges must be assigned by authorized administrators or existing designated governance authorities.

## 5. Functional Requirements

Requirement IDs are stable references for implementation and acceptance testing. Unless stated otherwise, authenticated features require approved alumni membership or a specifically authorized operator.

### 5.1 Authentication and account management

- **AUTH-01:** Register, verify email, log in, log out, and reset password securely using Better Auth.
- **AUTH-02:** Display verification status and actionable correction instructions to pending applicants.
- **AUTH-03:** Support account settings, password change, session management where supported, and account deactivation requests.
- **AUTH-04:** Enforce authentication, membership status, and role/scope checks at server boundaries.
- **AUTH-05:** Rate-limit sensitive endpoints and protect against account enumeration.

### 5.2 Alumni profiles and directory

- **ALUM-01:** Profile fields include display name, photo/avatar, short biography, study-program affiliation, cohort, graduation year, current location (coarse), occupation, employer, industry, skills, and optional professional links (LinkedIn, GitHub, portfolio).
- **ALUM-02:** Members edit their own profile and choose visibility for sensitive fields; email, phone, NIM, and imported verification evidence are private by default.
- **ALUM-03:** Provide a searchable, paginated directory with filters for program, cohort, graduation year, profession/industry, and skills, subject to visibility and membership restrictions.
- **ALUM-04:** Show public-safe profile summaries only where the user explicitly opts in; full directory is member-only.
- **ALUM-05:** Support incomplete-profile prompts without blocking core membership features.
- **ALUM-06:** Protect directory access against bulk scraping, unbounded exports, and exposure of hidden fields.
- **ALUM-07:** Verified members can follow and unfollow other verified members from the directory and profile. Following is one-way, takes effect without approval, shows no public follower or following counts, and grants no access to hidden fields. What a follow changes in feeds or notifications is not yet decided.
- **ALUM-08 (proposed):** Profile photos accept PNG, JPEG, or WebP up to 2 MB, validated on the server; a profile lists at most 15 skills. Email and phone start as visible to the owner only, and the public profile summary starts off.

### 5.3 Discussions

Discussions live on the member dashboard feed and inside communities. There is no separate forum area.

- **FORUM-01:** Members can create, edit, and delete their own discussion posts.
- **FORUM-02:** A post is a rich-text body only, in the manner of LinkedIn or Threads: no title and no category. It carries author attribution, creation/update timestamps, and status. The editor offers bold, italic, bulleted and numbered lists, quotes, and links.
- **FORUM-03:** Members can comment and reply, edit or delete their own comments, and like comments. Comments nest at most two levels: replying to a second-level reply adds another second-level reply that tags that author.
- **FORUM-04:** Support reactions/likes, bookmarks, sorting (recent, active), search, pagination, and pinned threads.
- **FORUM-05:** Members can report inappropriate content; moderators can review, hide, restore, lock, or remove content with reasons.
- **FORUM-06:** Sanitize rich text, validate uploads/links, and prevent unauthorized editing of other members' content.
- **FORUM-07:** Prefer a professional discussion model over infinite viral feeds, public follower counts, or engagement bait.
- **FORUM-08:** The member dashboard presents discussions as a feed: members read the full post, react, save, reply and start a discussion in place. The feed stays paginated and sorted by member choice, with no algorithmic ranking. There is no discussion page; a direct link (notification, profile activity) opens the dashboard at that post, including posts older than the first page.
- **FORUM-09 (proposed):** Moderators cannot edit other members' content. Hiding, restoring, locking, removing, and every decision on a report need a stated reason; actions against content send that reason to the author. Hiding can be undone, removal cannot. Reporter identities are visible to moderators only. The moderation list shows dashboard posts and open communities; private community content reaches a moderator through a report.

### 5.4 Communities and groups

- **COMM-01:** Members can discover and join eligible interest- or cohort-based communities.
- **COMM-02:** Members may create or propose communities subject to configurable approval/moderation policy.
- **COMM-03:** Each community has a name, description, category, cover/avatar, rules, visibility, and designated moderators.
- **COMM-04:** Support `public_to_members` and `private` communities. Private communities require membership approval/invitation as configured; private content is inaccessible to nonmembers.
- **COMM-05:** Community members can post discussions, leave communities, and report content. Moderators can manage membership and content within scope.
- **COMM-06:** Community-specific threads reuse the dashboard discussion model rather than creating a parallel posting system.
- **COMM-07 (proposed):** In the administration panel, operators decide community proposals (approve, request changes, or reject; the last two need a reason sent to the proposer, and nobody decides their own proposal). Approval activates the community with the proposer as first moderator. Operators appoint and revoke moderators and deactivate or reactivate communities; information, visibility, and membership stay with community moderators. An active community keeps at least one active moderator. A private member list stays closed to operators unless no active moderator remains, and then only with a stated, audited reason. A deactivated community leaves the directory and accepts no new posts or members, while existing members can still read it.

### 5.5 Events and attendance

- **EVENT-01:** All verified alumni can submit event proposals; publishing a proposal requires approval by authorized officers or administrators. Events those operators create themselves are covered by EVENT-11.
- **EVENT-02:** Event data includes title, description, organizer, start/end timestamps with timezone, location or online link, capacity, registration window, eligibility, image, and status.
- **EVENT-03:** Support states `draft`, `pending_approval`, `changes_requested`, `approved`, `published`, `cancelled`, `completed`, and `rejected` with defined permitted transitions.
- **EVENT-04:** Display published events with list/detail views, upcoming/past filters, and registration state.
- **EVENT-05:** Eligible members can register, cancel registration within policy, and see their events. Prevent duplicate registration and overbooking using transactional enforcement.
- **EVENT-06:** Organizers and authorized officers can see participant lists within privacy and role restrictions.
- **EVENT-07:** Optional event check-in using QR/token must use short-lived, verifiable tokens and prevent replay; a basic attendance check-in is sufficient without requiring QR.
- **EVENT-08:** Event approval, changes, cancellation, and registration outcomes create notifications.
- **EVENT-09:** The event description uses the same rich text editor as discussion posts and is sanitized. Proposed pending confirmation: cover image uploads accept PNG, JPEG, or WebP up to 2 MB and are validated on the server; an online meeting link is visible only to registered participants; participant lists shown to organizers omit email and phone.
- **EVENT-11:** Officers with delegated event scope and program administrators can create events from the administration panel. These events are approved automatically, without a review step, and the creation is audited. Proposed pending confirmation: the creator chooses between publishing immediately and keeping the approved event unpublished.
- **EVENT-10 (proposed):** The review queue shows submitted proposals only, never drafts. Requesting changes or rejecting needs a note for the proposer, and a reviewer cannot decide or publish their own proposal. Approval and publication are separate steps. Cancelling a published event needs a reason shown to registrants, capacity cannot drop below the number already registered, and later attendance corrections are audited.

### 5.6 Career center

- **CAREER-01:** Verified members can submit job and internship opportunities with title, organization, employment type, location/remote status, description, application URL, expiration date, and an optional organization logo. The description uses the same rich text editor as discussion posts.
- **CAREER-02:** Job posts are subject to moderation and may be flagged as expired or removed.
- **CAREER-03:** Members can search, filter, and bookmark opportunities.
- **CAREER-04:** Applications occur on the external employer/application site; the platform does not store résumés or manage hiring pipelines.
- **CAREER-05:** External URLs must be validated and clearly identified as external destinations.
- **CAREER-06:** Logo uploads accept PNG, JPEG, or WebP up to 1 MB (proposed limit); validate file content on the server and reject SVG. Sanitize the rich-text description. Without a logo, show organization initials.
- **CAREER-07 (proposed):** Every submitted posting is reviewed before other alumni see it. Operators approve, request changes, or reject; the last two need a reason sent to the sharer, and nobody reviews their own posting. A published posting can be marked closed, or taken down with a reason; taking down cannot be undone. Operators do not edit a posting. Whether an edit to a published posting is reviewed again is still undecided.

### 5.7 Mentorship

- **MENTOR-01:** Verified alumni can opt in as mentors with expertise areas, short introduction, availability indication, and contact/meeting preferences.
- **MENTOR-02:** Eligible alumni can discover mentors and submit a mentoring request describing the topic and desired outcome.
- **MENTOR-03:** Mentors can accept, decline, or close requests; requesters can withdraw requests.
- **MENTOR-04:** Mentoring coordination may use external email/calendar/meeting links; no in-platform video calls or complex scheduling engine is required.
- **MENTOR-05:** Contact information must remain private until sharing is explicitly authorized.
- **MENTOR-06:** Because active students cannot register, mentorship is **alumni-to-alumni only** in the current scope.
- **MENTOR-07 (proposed):** Accepting a request requires the mentor to consent to sharing their contact with that requester; the contact is not shown in other states, including after the request is closed. Requesters may withdraw only while a request is pending. Mentors can pause new requests or deactivate their mentor profile.
- **MENTOR-08 (proposed):** Operators see mentor profiles and request counts only, never contact details or request content. They can hide a profile with a reason sent to the mentor, and show it again; they cannot edit it. A hidden profile receives no new requests while existing requests continue. Suspending an account hides its mentor profile, which cannot be shown again until the account is restored.

### 5.8 News, announcements, and alumni stories

- **CONTENT-01:** Authorized editors can create drafts, preview, publish, unpublish, and archive news and announcements.
- **CONTENT-02:** Support title, slug, excerpt, cover image, author, rich-text content, category, and publication timestamp.
- **CONTENT-03:** Support editorial alumni stories/spotlights with consent from featured individuals.
- **CONTENT-04:** Clearly distinguish official institutional announcements from community-authored content.
- **CONTENT-05:** Approved public content is indexable; private/member-only content must not leak through SEO metadata, caches, or public endpoints.
- **CONTENT-06:** Each article has a visibility setting chosen by the editor: **public**, or **members only** (verified alumni and authorized accounts). Members-only articles never appear on public pages, feeds, sitemaps, or search-engine metadata. New drafts default to members only (proposed).
- **CONTENT-07:** Published articles appear in the member dashboard feed alongside discussions, in the same chronological order, as an article card with a short introduction, marked as an official publication.
- **CONTENT-08 (proposed):** Members can appreciate, comment on, and save articles under the FORUM-03 comment rules. Comments stay visible to members only, including on public articles.
- **CONTENT-09 (proposed):** Article type is one of three fixed values (organization news, announcement, alumni story); categories are a separate editor-managed list, and a category in use cannot be deleted. Covers accept PNG, JPEG, or WebP up to 2 MB and need alternative text. An alumni story cannot be published without a recorded consent confirmation. Scheduled publishing is out of scope.

#### Public website

- **PUB-01:** The public home page is a landing page for the association: a tall introduction, a short profile, and sections with public events, job openings, and news.
- **PUB-02 (proposed):** Events and job postings are visible to members only unless an authorized officer or administrator marks them public, as articles already are (CONTENT-06). New records default to members only. The administration mockups offer the choice when an event is created or published (including from an approved proposal) and when a posting is approved, and let it be changed from the event or job detail page afterwards. Also part of this proposal (kept on review, December 2026): nobody sets it on their own proposal or posting, and a public event page omits the name of an alumni organizer.
- **PUB-03 (proposed):** Public pages never show who shared a job, who registered for an event, or any member contact. A public job may show its external application link.
- **PUB-04 (proposed):** An opt-in public alumni profile shows name, study program, cohort, and the verified label only. A switched-off profile and a missing one show the same message.
- **PUB-05 (proposed):** Public statistics are aggregate counts only.
- **PUB-06:** Association profile, vision, mission, officer names, privacy policy, terms, and community guidelines need approved institutional text before publication; the mockups mark them as examples or outlines.

### 5.9 Notifications

- **NOTIF-01:** Provide in-app notifications for relevant discussion replies, community activity (where subscribed), event proposal decisions, registration updates, announcements, mentoring requests, and moderation actions.
- **NOTIF-02:** Support unread count, read/unread state, and a notification center.
- **NOTIF-03:** Allow users to control nonessential notification categories; essential account/security notices remain available.
- **NOTIF-04:** Notifications must not disclose private content to unauthorized recipients.
- **NOTIF-05:** Email delivery is optional and must honor preferences and transactional/essential notice distinctions.
- **NOTIF-06 (proposed):** Optional email notifications start off. Account/security and moderation notices are always delivered.

### 5.10 Administration, moderation, and analytics

- **ADMIN-01:** Admin dashboard shows verified/pending alumni, alumni by program/cohort, event activity, discussion/community activity, and moderation queues.
- **ADMIN-02:** Manage imported alumni reference data, verification reviews, program affiliation, and scoped roles.
- **ADMIN-03:** Approve/reject/request changes for events and communities according to delegated authority.
- **ADMIN-04:** Moderate reports, discussions, comments, jobs, mentorship listings, published content, and reported conversations (MSG-06).
- **ADMIN-05:** Record immutable-at-application-level audit events for privileged actions, including actor, action, resource, timestamp, and relevant change metadata, excluding secrets.
- **ADMIN-06:** Provide controlled CSV import/export with schema validation, duplicate handling, permission checks, and audit logs.
- **ADMIN-07:** Analytics are aggregated and must not expose sensitive individual information unnecessarily.
- **ADMIN-10 (proposed):** Analytics show no names and cannot be drilled down to a person. Alumni breakdown groups smaller than five are merged with a neighbouring group.
- **ADMIN-11 (proposed):** Only program administrators manage roles, invitations, organization data and settings, and read the audit log. Every such change needs a stated reason and is audited. Nobody changes their own assignment, so at least one administrator remains. A new officer starts with no permissions selected; export and role management are never preselected. Invitations expire after seven days. Adding faculties or enabling study programs needs the university-level role, which is not enabled.
- **ADMIN-12 (proposed):** Audit entries are read-only in the panel, include denied attempts, and never contain passwords, tokens, full NIM or evidence content. Open policies (evidence and retention, appeals) are shown in settings as undecided and cannot be filled in there.
- **ADMIN-08 (proposed):** Alumni and reference lists show no contact details. Operators authorized for that data see the NIM in full, within their scope; there is no reveal action and viewing it is not audited. The audit log itself still never holds a full NIM (ADMIN-12). Revealing an email, editing academic or reference data, suspending or restoring an account, deciding a correction request, merging records, and exporting are audited; edits, suspensions, rejections, and exports require a stated reason.
- **ADMIN-09 (proposed):** Reference imports are UTF-8 CSV with the columns `nim`, `nama`, `program_studi`, `angkatan`, `tahun_lulus` (comma or semicolon), at most 1 MB and 1,000 rows. Every file is validated and previewed before anything is written; rows with errors are not imported, an existing NIM is skipped unless the operator chooses to update it, and cells beginning with a spreadsheet formula character are rejected. Export needs a separate explicit permission.
- **ADMIN-13 (proposed):** The verification queue shows submitted applications within the reviewer's scope, never drafts and never contact details. An application is compared with reference records of the same program that share its NIM or name, ignoring letter case, punctuation and spacing in names; the result informs the reviewer and never decides. An NIM also used by another account is flagged to reviewers only. Requesting a correction needs a note the applicant reads, and rejecting needs an internal reason the applicant never sees; a reviewer can add an internal note when approving. Nobody reviews their own application, and an NIM held by a verified alumnus cannot be approved again in the same program. Approval and rejection are final until an appeal policy exists (section 16.2). The applicant is emailed the result without the note, the reason or the NIM, and every review step and refused attempt is audited.

### 5.11 Direct messaging

Added by human decision, December 2026.

- **MSG-01:** Verified alumni can exchange one-to-one text messages on a dedicated messages page. Messages hold text and links only: no attachments, group chat, voice, or video. External links are identified as external.
- **MSG-02:** First contact is a message request. The sender writes one introductory message, and the conversation opens only if the recipient accepts. The recipient can accept or decline.
- **MSG-03 (proposed):** The sender can cancel a pending request. A declined sender is not told and cannot send that recipient another request. Members can turn off new requests in privacy settings (on by default); existing conversations continue.
- **MSG-04 (proposed):** Members can block and unblock another member. Blocking stops messages in both directions without notifying the blocked person.
- **MSG-05 (proposed):** Messaging reveals no email, phone, NIM or other hidden profile field. There is no online presence, last-seen, typing indicator, or read receipt.
- **MSG-06 (proposed):** Only the two participants can read a conversation. Operators cannot browse conversations. A report gives authorized moderators the recent messages of that conversation only, the access is audited, and the reporter is not disclosed to the sender. The report queue shows no message content; a moderator opens it explicitly from the report before deciding. The moderator can hide or remove the reported sender's messages shown there, or dismiss the report, each with a stated reason.
- **MSG-07 (proposed):** An introductory message is at most 500 characters and a message at most 2,000. Requests and messages are rate-limited, and suspended accounts cannot send. Unread messages and requests are counted on the message icon and are not repeated in the notification center.

## 6. Key User Journeys

### 6.1 Alumni onboarding

Landing page → registration → email verification → academic identity submission → reference-data matching → administrative review → approved membership → profile completion → alumni dashboard.

### 6.2 Discover and connect

Dashboard/directory → search/filter alumni → view permitted profile → follow, send a message request, visit professional link or engage through a shared discussion/community.

### 6.3 Join a discussion

Dashboard → browse the feed → read comments → comment, reply, or react → receive reply notification → return to the post.

### 6.4 Join a community

Community directory → inspect community/rules → join or request membership → approval if required → access permitted community discussions → leave at any time.

### 6.5 Propose and attend an event

Event proposal → validation → pending approval → officer review → published event → member registration → attendance/check-in → completed event.

Event created by an authorized officer or administrator → validation → approved → published, with no review step (EVENT-11).

### 6.6 Mentoring

Mentor opt-in → discover mentor → submit request → mentor accepts/declines → coordinate externally → close request.

### 6.7 Send a message

Alumni profile or messages page → write an introductory message → recipient accepts or declines → exchange messages → block or report if needed.

## 7. Information Architecture and Navigation

```text
Ikatan Alumni Sistem Informasi Universitas Widyatama
├── Public
│   ├── Home
│   ├── About the Association
│   ├── Public Events
│   ├── Public Job Openings
│   ├── News & Alumni Stories
│   └── Login / Register
├── Authentication & Onboarding
│   ├── Login / Register / Password Recovery
│   ├── Email Verification
│   └── Alumni Verification Status
├── Member Platform
│   ├── Dashboard
│   │   └── Discussion Feed
│   ├── Alumni Directory
│   │   └── Alumni Profile
│   ├── Communities
│   │   ├── Discover
│   │   └── Community Detail / Discussions / Members
│   ├── Events
│   │   ├── Event Detail
│   │   ├── Propose Event
│   │   └── My Registrations
│   ├── Career Center
│   ├── Mentorship
│   ├── News & Announcements
│   ├── Messages
│   ├── Notifications
│   ├── My Profile
│   └── Settings & Privacy
└── Administration
    ├── Overview & Analytics
    ├── Alumni Reference Data & Verification
    ├── Roles & Organizational Scope
    ├── Event Approval & Management
    ├── Community & Discussion Moderation
    ├── Career & Mentorship Moderation
    ├── Editorial Content
    ├── Reports & Audit Logs
    └── System Settings
```

Navigation should prioritize **Dashboard, Alumni, Careers, Communities, Events**. Mentorship, News, and settings can occupy secondary navigation. Mobile navigation must remain concise and accessible. Public and member layouts may differ while sharing the same design language.

## 8. Domain Model (Conceptual)

| Domain | Core entities | Notes |
|---|---|---|
| Organization | University, Faculty, StudyProgram | One university; extensible academic hierarchy |
| Identity | User, Session, Account, VerificationToken | Better Auth-managed structures where applicable |
| Membership | AlumniAffiliation, AlumniReferenceRecord, VerificationApplication, RoleAssignment | Separate academic identity from platform permissions |
| Profile | AlumniProfile, Skill, ProfileSkill, PrivacyPreference | User-controlled visibility |
| Discussions | Thread, Comment, Reaction, Bookmark, ContentReport | Shared thread model for communities |
| Communities | Community, CommunityMembership, CommunityModerator | Membership and visibility enforcement |
| Events | Event, EventApproval, EventRegistration, EventAttendance | State transitions and capacity constraints |
| Careers | JobPost, JobBookmark | External applications |
| Mentorship | MentorProfile, MentorshipRequest | Alumni-to-alumni |
| Messaging | Conversation, Message, MessageRequest, UserBlock | One-to-one; readable by participants only |
| Publishing | Article, ArticleCategory | Editorial workflow |
| Operations | Notification, AuditLog, ImportJob | Auditable administrative operations |

**Data modeling rules:** Use stable UUIDs or equivalent opaque IDs; enforce foreign keys and unique constraints; store timestamps in UTC and render in appropriate timezone; use indexes for common filters; use transactions for membership, event capacity, and approval transitions; prefer explicit state transitions over ambiguous boolean flags. Avoid premature generic polymorphic abstractions where clear relationships are simpler. Apply organizational scoping to every relevant entity.

## 9. Business Rules and Edge Cases

1. Only approved, verified alumni may access member-only social functionality; pending applicants remain in restricted onboarding.
2. Knowledge of an NIM, email address, or graduation year alone does not constitute proof of alumni identity.
3. Alumni reference records may be incomplete or stale; ambiguous matches always require manual review.
4. A person may have multiple alumni affiliations but one platform identity; duplicates must be resolved safely.
5. Officers cannot approve their own event proposals; submitted proposals get independent review. Events created directly in the administration panel by an authorized operator are approved automatically (EVENT-11).
6. Unpublished, rejected, cancelled, or private events must not appear as generally available registrations.
7. Event capacity must be enforced under concurrent registration requests; cancellation should release capacity.
8. Private community threads and member lists are visible only to authorized members/moderators.
9. Suspended users cannot publish new content; existing content handling follows moderation policy.
10. Deleted or deactivated accounts must not leave dangling personally identifying content; apply a documented retention/anonymization policy.
11. Member directory results must never include hidden contact details or verification evidence.
12. Official content and user-generated discussions must be visibly distinguished.
13. Mentoring is restricted to verified alumni because active-student accounts are out of scope.
14. Changes to roles, approvals, imports, and moderation decisions require audit trails.
15. Cross-program access, when enabled later, must follow explicit visibility and administrative scope policies rather than hardcoded Sistem Informasi assumptions.

## 10. Design System and UX Requirements

### 10.1 Visual direction

**Style:** Campus portal: institutional, clean, professional and credible, with a violet-to-blue branded header (flat card color in dark mode), content in white panels on a soft grey canvas, and readable article pages. Inspiration: LinkedIn for professional identity, forum interaction, and network-oriented content. Do not clone any source site's proprietary branding or layout.

**Avoid:** Generic AI-generated SaaS aesthetics, excessive gradients, glowing backgrounds, oversized pill-shaped everything, glassmorphism, gratuitous floating cards, arbitrary blobs, emoji-heavy navigation, decorative dashboards without information value, and overly saturated accent usage.

**Design vocabulary:** Clear typographic hierarchy; titled panels; divided lists and tables; boxed form fields; small corners; readable article columns; useful metadata; subtle interaction states; minimal but distinctive university branding.

### 10.2 Brand palette

| Token role | Color | Usage |
|---|---|---|
| Brand primary | `#26166C` | Main identity, navigation emphasis, primary actions |
| Brand secondary | `#DF731A` | Select highlights, active accents, event/community details |
| Premium accent (optional) | `#CBA661` | Rare decorative/editorial accent; never a default text color on light surfaces |
| Background | Soft grey in light mode, charcoal in dark mode | Page canvas behind content panels |
| Surface | Theme-aware surfaces and state colors | Content surfaces and forms |
| Text | Near-black neutral | Primary reading text |
| Muted text | Accessible neutral gray | Metadata and supporting copy |
| Border | Low-contrast neutral | Dividers and structure |

Define semantic tokens using CSS variables and Tailwind/shadcn conventions (`background`, `foreground`, `primary`, `secondary`, `accent`, `muted`, `border`, `ring`, `destructive`, etc.). Do not use raw brand hex values indiscriminately across components. Check contrast for text, focus states, and controls; orange and gold are not automatically suitable as small text on white.

### 10.3 Typography

Use Instrument Sans for headings and Inter for body text, navigation, and UI labels, with system sans-serif fallbacks. Use strong hierarchy, restrained negative tracking, generous whitespace, and a comfortable reading rhythm. Follow `DESIGN_SYSTEM.md` for the exact scale, font sourcing, line height, and layout rules.

### 10.4 Layout and components

- Build on **shadcn/ui primitives** and **Tailwind CSS**; customize via semantic tokens rather than one-off styles.
- Use responsive grid and generous but disciplined spacing; reading-focused content should have a comfortable maximum line length.
- The discussion layout is a readable feed that emphasizes author identity, discussion content, reply context, and clear interaction affordances; avoid infinite scrolling and engagement-driven ranking.
- Prefer clear lists and tables for administration; cards only when they improve scanning.
- Use consistent page headers, breadcrumbs where useful, empty states, loading/skeleton states, error states, confirmations, and pagination.
- Forms require persistent labels, validation messages, keyboard accessibility, and clear success/failure feedback.
- Use minimal animation, respect reduced-motion preferences, and avoid layout shifts.
- Support light and dark mode with coherent brand treatment and accessible contrast in both. The public website is the exception and is light only.

### 10.5 Content and language

All user-facing UI copy is **Bahasa Indonesia**, including validation messages, buttons, navigation, notifications, empty states, and accessibility labels. Documentation, code comments where needed, and this PRD are in English. Use clear, professional, natural Indonesian rather than stiff bureaucratic language or artificial marketing copy. Date, time, number, and locale formatting should default to Indonesian conventions; use `Asia/Jakarta` for institution-local event presentation unless the event specifies another timezone.

### 10.6 Accessibility

Target WCAG 2.2 AA for key journeys: keyboard navigation, visible focus, meaningful heading hierarchy, form labels, contrast, alt text, screen-reader semantics, status announcements, adequate touch targets, and reduced-motion support. Test responsive behavior at common phone, tablet, and desktop widths.

## 11. Technical Architecture and Engineering Standards

### 11.1 Approved foundation

The production application has not yet been scaffolded in the new repository. After the HTML mockup baseline is approved, initialize Better-T-Stack using the approved choices below. This command is retained as a configuration reference from the previous PRD; verify flags against the installed CLI before running. Scaffold outside the existing repository if the CLI requires an empty directory, then merge generated files into the repository root without overwriting `docs/`, `mockups/`, or `.git`. Avoid creating a nested project repository.

```bash
pnpm create better-t-stack@latest ikasi-utama-mvp \
  --frontend next --backend self --runtime none \
  --api orpc --auth better-auth --payments none \
  --database postgres --orm drizzle --db-setup none \
  --package-manager pnpm --git --web-deploy none \
  --server-deploy none --install \
  --addons biome turborepo --examples none
```

**Approved stack:** Next.js App Router, TypeScript, oRPC, Better Auth, PostgreSQL, Drizzle ORM, Tailwind CSS, shadcn/ui, Tiptap (rich-text editor for posts, job descriptions, and event descriptions), pnpm, Biome, and Turborepo.

### 11.2 Monorepo strategy

Turborepo is used for workspace management and task orchestration, **not** as a mandate to split application-specific code into separate packages. Keep the product as a single deployable Next.js application. Do not introduce separate `api`, `auth`, `db`, or feature packages without a demonstrable shared-code or deployment need. Preserve working Better-T-Stack scaffold conventions where possible.

**Recommended conceptual layout (adapt to generated scaffold rather than blindly moving files):**

```text
ikasi-utama-mvp/
├── apps/
│   └── web/
│       ├── src/
│       │   ├── app/
│       │   │   ├── (public)/
│       │   │   ├── (auth)/
│       │   │   ├── (platform)/
│       │   │   ├── admin/
│       │   │   └── api/
│       │   ├── features/
│       │   │   ├── alumni/
│       │   │   ├── discussions/
│       │   │   ├── communities/
│       │   │   ├── events/
│       │   │   ├── careers/
│       │   │   ├── mentorship/
│       │   │   └── content/
│       │   ├── server/
│       │   │   ├── api/
│       │   │   ├── auth/
│       │   │   ├── db/
│       │   │   └── modules/
│       │   ├── components/
│       │   │   ├── ui/
│       │   │   └── layout/
│       │   ├── hooks/
│       │   ├── lib/
│       │   └── types/
│       └── package.json
├── docs/                     # Product and design references
├── mockups/                  # Standalone HTML references, outside web/public
├── packages/                 # Optional tooling/shared code only when justified
├── turbo.json
├── pnpm-workspace.yaml
└── package.json
```

**Folder responsibilities:** `app/` defines routes/layouts and thin entry points; `features/` contains feature-specific UI, client hooks, and presentation schemas; `server/api/` holds oRPC routers/procedures and request context; `server/modules/` holds cohesive domain services and optional repositories; `server/auth/` contains auth setup and policy helpers; `server/db/` contains Drizzle client/schema/migrations; `components/ui/` contains shadcn-based reusable primitives.

### 11.3 Engineering conventions

- Favor feature cohesion, clear names, small modules, and explicit dependencies over generic frameworks.
- Keep server-only modules protected (`server-only` or equivalent) and never expose secrets to client bundles.
- Keep oRPC procedures thin: parse/validate, authenticate/authorize, call domain services, return typed results.
- Business rules must be reusable from server entry points; Server Components may call server services directly where appropriate.
- Use Zod at trust boundaries and type inference where practical; do not duplicate schemas without reason.
- Apply authorization in procedures/services, including ownership, status, organization scope, and community visibility.
- Use Drizzle for database operations and migrations; keep schema naming and relations consistent.
- Add repository abstractions only when query complexity or testability justifies them; avoid generic base repositories and needless layers.
- Use React Server Components for server-rendered content and client components only where interaction requires them.
- Use oRPC for typed interactive API workflows; do not force every server read through HTTP.
- Use URL state for shareable filters/pagination; avoid unnecessary global client state.
- Ensure error handling uses safe, consistent user-facing messages without leaking internal details.
- Use Biome for formatting/linting, TypeScript strictness, and focused tests for critical business rules.
- Prefer semantic HTML, accessible shadcn primitives, and consistent design tokens.
- Avoid hardcoded single-program assumptions in domain models, authorization, and queries.
- Do not add a separate backend runtime, microservices, or monorepo packages for aesthetic reasons.

### 11.4 Data and infrastructure boundaries

PostgreSQL is the system of record. Store media in an appropriate object storage service or equivalent, not as unbounded blobs in the database. A background worker/queue may be introduced for imports and bulk email when required, but is not a separate product backend. Infrastructure and deployment provider are not fixed by this PRD. Environment secrets must be configured outside source control.

## 12. Security, Privacy, and Governance

- Apply privacy-by-default and data minimization consistent with applicable Indonesian personal data protection requirements, including UU PDP considerations; legal compliance must be reviewed against actual institutional practices.
- Provide a clear privacy notice and applicable consent/processing disclosures before collecting optional public profile data.
- Restrict access to NIM, contact details, verification documents, imported reference data, and audit records.
- Validate input server-side, sanitize rich text, validate upload types/sizes, and guard against XSS, CSRF where applicable, injection, SSRF through external URL handling, and insecure direct object references.
- Rate-limit authentication, registration, verification, search, and content-posting endpoints as appropriate.
- Secure sessions/cookies; apply least privilege and appropriate HTTP security headers.
- Treat file uploads as untrusted; use controlled storage paths and access policies.
- Log security-relevant administrative actions without storing credentials, raw tokens, or unnecessary personal data.
- Provide processes for profile correction, account deactivation, data-access requests, and deletion/retention decisions consistent with institutional obligations.
- Define moderation policy, community rules, appeals/contact channel, and abuse reporting.
- Do not expose restricted data through public API responses, search indexes, caching, logs, or analytics.

## 13. Non-Functional Requirements

| Area | Requirement |
|---|---|
| Performance | Fast navigation and readable content on typical mobile connections; paginate directory/discussion data and avoid unbounded queries |
| Reliability | Transactional correctness for verification approvals, role changes, and event registration; graceful failure states |
| Scalability | Efficient indexing, bounded queries, modular domains, and university-wide organizational hierarchy |
| Maintainability | Clear naming, low coupling, feature cohesion, documented business rules, strict typing, consistent formatting |
| Security | Server-side authorization, secure auth flows, protected sensitive data, validated inputs, auditable privileged actions |
| Accessibility | WCAG 2.2 AA target for core workflows |
| SEO | Public landing pages, news, and approved events optimized; private member pages not indexed |
| Observability | Structured application errors and operational logs without sensitive payloads |
| Compatibility | Responsive modern browsers, including mobile Safari and Chromium-based browsers |
| Internationalization | Indonesian UI baseline; structure should not prevent future locale support |
| Data integrity | Unique constraints, foreign keys, explicit states, migrations, transaction safety |
| Testability | Automated tests for critical auth, permissions, verification, event capacity, and private content access |

## 14. Product Success Metrics

Metrics should support product improvement, not incentivize low-quality engagement.

- Verified alumni count and verification completion rate.
- Percentage of verified members with useful, voluntarily completed profiles.
- Monthly active verified members and returning member rate.
- Directory searches and meaningful profile views (aggregated, privacy-aware).
- Discussion participation: unique contributors, answered threads, and moderation incident rate.
- Community memberships and sustained activity across communities.
- Event proposals approved, registrations, attendance, and cancellation rates.
- Career opportunities published and non-sensitive outbound application clicks.
- Mentorship requests accepted/completed (aggregated).
- Time to resolve verification and moderation queues.

Do not use public follower rankings, vanity leaderboards, or engagement manipulation as primary success measures.

## 15. Acceptance Criteria by Product Capability

A capability is acceptable when its key flow works end-to-end, unauthorized access is blocked, data is persisted correctly, Indonesian copy is coherent, and loading/error/empty states are handled.

| Capability | Minimum product acceptance |
|---|---|
| Registration & verification | Applicant can submit identity, see status, and obtain access only after authorized approval; duplicates/ambiguous matches are handled |
| Profiles & directory | Verified members can edit own profile and search allowed profiles without seeing hidden fields |
| Discussions | Members can create/read/reply/edit own content; moderators can act on reports; unauthorized edits fail |
| Communities | Join/approval rules and private-content visibility are enforced |
| Events | Alumni can propose; officers approve; members register without duplicate or over-capacity bookings |
| Careers | Moderated jobs can be discovered and bookmarked; external applications are clearly separated |
| Mentorship | Alumni can opt in, request, accept/decline, and protect private contact details |
| News | Authorized editors can publish; public/member-only boundaries are respected |
| Messaging | A conversation opens only after the request is accepted; blocked and non-participant access fails |
| Notifications | Relevant actions create correct recipient notifications without leaking private data |
| Administration | Authorized operators can review and moderate within scope, with auditable actions |
| Design system | Editorial hierarchy, responsive layouts, accessible controls, brand token consistency, no excessive decoration |
| Engineering | Clean feature/server boundaries, secure configuration, strict typing, migrations, and tests for critical rules |

## 16. Decisions, Assumptions, and Open Product Policies

### 16.1 Confirmed decisions

- Official product title: **Ikatan Alumni Sistem Informasi Universitas Widyatama**.
- Initial operational scope: Sistem Informasi; organizational architecture supports other programs/faculties within the same university.
- Account holders: alumni, officers, and authorized study-program admins only.
- Alumni verification: hybrid imported/reference-data matching plus manual review.
- Community model: a discussion feed on the dashboard plus joinable/createable groups.
- Events: all verified alumni may propose, and officers approve proposals before publication. Events created by authorized officers or administrators are approved automatically.
- PRD covers careers, mentorship, news, and notifications as well as core networking features.
- Direct messaging: one-to-one, text only, on a dedicated page, opened by a message request (December 2026).
- UI language: Indonesian; PRD language: English.
- Design: campus portal direction (violet-to-blue header, content panels, boxed fields, small corners); professional discussion cues from LinkedIn; all headings and body text use sans-serif typography.
- Brand: primary `#26166C`, secondary `#DF731A`, optional gold `#CBA661`.
- Tech: Better-T-Stack scaffold with Next.js self backend, oRPC, Better Auth, PostgreSQL, Drizzle, pnpm, Biome, Turborepo, Tailwind, shadcn/ui.
- Architecture: one Next.js application, feature-oriented modular monolith; avoid splitting app-specific logic into many packages.

### 16.2 Policies requiring stakeholder confirmation before their implementation

These are not blockers to using this PRD, but should not be silently invented by coding agents:

- Which official source provides alumni reference records, and who is authorized to import them?
- What exact identity evidence is sufficient for manual verification, and how long is it retained?
- Are community creation and membership always approval-based, or configurable per community?
- Which content categories may be publicly visible versus member-only?
- Which officer positions may approve events, verify alumni, or moderate content?
- Are event waitlists, RSVP deadlines, and attendance certificates required?
- What data retention, deletion, and appeals policies are approved by the institution?
- How long are direct messages kept, and how many messages of a reported conversation may a moderator read?
- Is there an official university brand/font usage guide that overrides the proposed styling?

When an open policy affects security or privacy, implement the safer restricted default and document the assumption for human review.

## 17. Prototype-First Delivery Boundary

The initial repository contains `docs/` and `mockups/` (plus ordinary repository metadata). The current task is to produce high-fidelity visual references before initializing the application. This is a delivery constraint, not a change to product scope.

- Create one independently viewable HTML5 document per unique page layout listed in `SITEMAP.md`, with Tailwind CSS browser CDN, inline theme configuration, and minimal inline vanilla JavaScript for simulated interactions.
- Repeat layout and component markup in each file deliberately. Do not import other HTML files, shared stylesheets, JavaScript modules, or use React, templates, bundlers, or a backend. External font/icon resources and relative static image references may be used as described in `DESIGN_SYSTEM.md`.
- Use fictional Indonesian UI data, relative navigation, responsive layouts, and relevant UI states. No real credentials, NIMs, evidence, private records, API calls, or actual submission of data. Simulated permissions are not security controls.
- Maintain `mockups/index.html` as a gallery. Tabs, filters, dialogs and state variants do not require separate documents unless their layout materially differs.
- Do not scaffold Next.js, install project dependencies, implement authentication, create migrations, or connect databases during the mockup task. Approval of mockups is a human decision, not something a coding agent may infer.
- Once explicitly authorized to scaffold, put the Better-T-Stack workspace at the repository root. Keep `mockups/` and `docs/` outside the production app's public assets. Translate approved HTML into reusable production components; do not ship the browser CDN, hardcoded sample data, inline prototype scripts, or duplicated page shells.

**Reference precedence:** This PRD governs product behavior, privacy and permissions; `SITEMAP.md` governs navigation and proposed route mapping; `DESIGN_SYSTEM.md` governs shared visual rules; approved HTML mockups supply concrete page-level visual and interaction references. If references conflict, preserve product/security requirements and surface the discrepancy. Unresolved policies in section 16.2 must remain explicitly provisional in mockups.

## 18. Guidance for AI Coding Agents

This PRD is a **product and architecture reference**, not an instruction to implement all capabilities in one change. Separate implementation plans and task documents will define execution order and scope.

During mockup work, inspect the existing HTML and companion documents before making changes. During production implementation, inspect the actual Better-T-Stack scaffold and preserve its functioning conventions. Do not assume paths shown in this document already exist. Prefer incremental, coherent changes. Keep code readable to human maintainers; do not overabstract or introduce dependencies without a clear use case. Follow established formatting, naming, and test conventions. Maintain a single Next.js deployment unless a new requirement explicitly justifies otherwise. Never weaken authorization or privacy to simplify a UI flow. Use Indonesian for user-facing strings and English for code identifiers/documentation. When a requirement is ambiguous, surface the decision instead of inventing a product policy.

---

**Document boundary:** This PRD defines scope and the prototype/production boundary, not milestones, sprint planning, implementation tickets, or task breakdowns. Those belong in separate planning documents.
