# Illustration inventory

**Status:** Mockup stage, December 2026, pending human review  
**Rules:** [Design System, Illustrations](DESIGN_SYSTEM.md#illustrations)  
Paths are relative to `mockups/`. Update this list when a state is added or removed.

## Placed

### Search or filter with no result (`empty-search`)

| Page | State |
|---|---|
| `member/alumni/index.html` | Directory search |
| `member/careers/index.html` | Job search (the saved tab shows `empty-saved`) |
| `member/communities/index.html` | Community search |
| `member/events/index.html` | Event search |
| `member/events/manage.html` | Participant search |
| `member/mentorship/index.html` | Mentor search |
| `member/news/index.html` | News search |
| `member/messages/index.html` | Conversation search and people picker |
| `public/careers.html` | Job filter |
| `public/news.html` | Article type filter |
| `admin/alumni/index.html` | Table search |
| `admin/audit-logs/index.html` | Table search |
| `admin/careers/index.html` | Table search |
| `admin/communities/index.html` | Table search |
| `admin/communities/proposals.html` | Table search |
| `admin/content/index.html` | Table search |
| `admin/events/index.html` | Table search |
| `admin/events/proposals.html` | Table search |
| `admin/events/detail.html` | Participant search |
| `admin/forum/index.html` | Table search |
| `admin/mentorship/index.html` | Table search |
| `admin/moderation/index.html` | Table search |
| `admin/references/index.html` | Table search |
| `admin/verifications/index.html` | Queue search |

### Empty lists and steps not started

| Page | State | File |
|---|---|---|
| `member/communities/proposals.html` | No proposal with this status | `empty-list` |
| `member/events/proposals.html` | No proposal with this status | `empty-list` |
| `member/mentorship/requests.html` | No request with this status | `empty-list` |
| `member/mentorship/manage.html` | Request, active and history tabs | `empty-list` |
| `member/mentorship/manage.html` | Not registered as a mentor | `mentoring` |
| `member/communities/manage.html` | Request and report queues | `empty-list` |
| `onboarding/review.html` | Identity not filled in | `empty-list` |
| `onboarding/status.html` | Draft | `empty-list` |
| `member/messages/index.html` | No conversation | `empty-messages` |
| `member/saved.html` | Nothing saved | `empty-saved` |
| `member/notifications.html` | No notification | `empty-notifications` |
| `member/events/my-events.html` | Three empty tabs | `empty-events` |
| `member/communities/detail.html` | Community with no discussion (`?lihat=kosong`) | `empty-messages` |
| `public/events.html` | No upcoming event (`?lihat=kosong`) | `empty-events` |
| `member/dashboard.html` | New member with an empty feed (`?lihat=kosong`) | `alumni-network` |

### Success, milestones and introductions

| Page | State | File |
|---|---|---|
| `auth/register.html` | Check your email | `email-sent` |
| `auth/forgot-password.html` | Check your email | `email-sent` |
| `auth/verify-email.html` | Waiting for confirmation | `email-sent` |
| `auth/verify-email.html` | Email confirmed | `success` |
| `auth/reset-password.html` | Password updated | `success` |
| `onboarding/status.html` | Submitted and in review | `verification-review` |
| `onboarding/status.html` | Approved | `verification-approved` |
| `member/events/propose.html` | Proposal sent or draft saved | `submitted` |
| `member/communities/create.html` | Proposal sent | `submitted` |
| `member/careers/create.html` | Job shared | `submitted` |
| `member/mentorship/become-mentor.html` | Form introduction | `mentoring` |
| `member/mentorship/become-mentor.html` | Profile activated | `success` |
| `public/help.html` | Contact message sent | `email-sent` |
| `public/home.html` | About IKASI section | `alumni-network` |
| `public/about.html` | Beside vision and mission | `alumni-network` |
| `onboarding/complete-profile.html` | Beside the heading, from 640px up | `alumni-network` |

## Left without on purpose

| Case | Examples |
|---|---|
| Rejection, error, expired link | `onboarding/status.html` (revision, rejected, failed), expired links in `auth/` |
| Restricted or unavailable content | Public detail pages and profile, removed job, restricted community, forbidden management pages |
| Secondary rows | Admin detail panels ("no open report"), blocked list and other devices in settings, a thread with no message |
| Brief feedback | Toasts and inline confirmations, for example `member/settings/support.html` |
