# Sitemap & Information Architecture

**Product:** Ikatan Alumni Sistem Informasi Universitas Widyatama  
**Status:** Proposed page and navigation baseline for HTML mockups  
**Related documents:** [PRD](PRD.md) · [Design System](DESIGN_SYSTEM.md)

## 1. Scope and conventions

The tree below is the complete information architecture for the current PRD scope. Labels are Indonesian where they appear in the product. The four top-level areas are conceptual access boundaries, not necessarily individual navigation items.

- `[P]`: distinct page layout, with a standalone HTML reference. A detail page is a reusable template, not a file per record.
- `[S]`: section, tab, filter, state, dialog or action within a page; prototype in the parent page unless a separate full-page layout is needed.
- `[G]`: grouping only; no independent page implied.
- `[?]`: conditional on an unresolved policy or optional enhancement. Show only a safe illustrative state; do not present it as approved functionality.
- Routes are proposed for the future Next.js app; HTML filenames are English kebab-case. The root of this inventory is `mockups/`, not `apps/web/public/`.

## 2. Complete sitemap tree

```text
Ikatan Alumni Sistem Informasi Universitas Widyatama
├── Public Website [G]
│   ├── Beranda [P]
│   │   ├── Pengenalan, statistik agregat [S]
│   │   ├── Profil singkat IKASI [S]
│   │   ├── Kegiatan mendatang / lowongan / berita publik [S]
│   │   └── Cara menjadi anggota [S]
│   ├── Tentang Kami [P]
│   │   ├── Profil, visi dan misi [S]
│   │   └── Struktur kepengurusan [S]
│   ├── Kegiatan [P]
│   │   ├── Mendatang / sebelumnya [S]
│   │   └── Detail kegiatan publik [P]
│   ├── Lowongan [P]
│   │   ├── Pekerjaan / kontrak / magang / pencarian [S]
│   │   └── Detail lowongan publik [P]
│   ├── Berita [P]
│   │   ├── Berita organisasi / pengumuman / cerita alumni [S]
│   │   └── Detail artikel publik [P]
│   ├── Profil Publik Alumni (opt-in) [P]
│   ├── Kontak dan Bantuan [P]
│   │   ├── FAQ / bantuan verifikasi / kontak pengurus [S]
│   ├── Kebijakan Privasi [P]
│   ├── Ketentuan Penggunaan [P]
│   └── Pedoman Komunitas [P]
├── Authentication & Onboarding [G]
│   ├── Autentikasi [G]
│   │   ├── Masuk [P]
│   │   ├── Daftar [P]
│   │   ├── Verifikasi Email [P]
│   │   ├── Lupa Kata Sandi [P]
│   │   └── Reset Kata Sandi [P]
│   └── Onboarding [G]
│       ├── Identitas Alumni [P]
│       ├── Bukti Identitas [P][?]
│       ├── Konfirmasi Pengajuan [P]
│       ├── Status Verifikasi [P]
│       │   └── Draft / diajukan / ditinjau / perbaikan / disetujui / ditolak [S]
│       ├── Perbaikan Data [S] (reuse identity/evidence forms)
│       └── Lengkapi Profil [P] (optional after approval)
├── Member Platform [G]
│   ├── Beranda [P]
│   │   ├── Ringkasan profil dan pengumuman [S]
│   │   ├── Feed diskusi dan artikel berita [S]
│   │   │   └── Terbaru / aktif / tersemat / pencarian [S]
│   │   ├── Buat dan edit diskusi di tempat [S]
│   │   ├── Komentar / balasan (maks. 2 tingkat) / reaksi / simpan / laporkan [S]
│   │   └── Komunitas, kegiatan, peluang karier [S]
│   ├── Alumni [G]
│   │   ├── Direktori Alumni [P]
│   │   │   └── Cari / program / angkatan / tahun lulus / profesi / industri / skill [S]
│   │   └── Detail Profil Alumni [P]
│   │       └── Umum / akademik / profesional / keahlian / tautan [S]
│   ├── Komunitas [G]
│   │   ├── Jelajahi Komunitas [P]
│   │   │   └── Komunitas saya / pencarian / kategori [S]
│   │   ├── Buat atau Ajukan Komunitas [P][?]
│   │   ├── Pengajuan Komunitas Saya [P][?]
│   │   ├── Detail Komunitas [P]
│   │   │   ├── Ringkasan / diskusi / anggota / tentang / peraturan [S]
│   │   │   ├── Gabung / ajukan keanggotaan / keluar [S]
│   │   │   └── Diskusi dan composer (reuse feed Beranda) [S]
│   │   └── Kelola Komunitas [P]
│   │       └── Informasi / visibilitas / permintaan / anggota / moderator / moderasi [S]
│   ├── Kegiatan [G]
│   │   ├── Jelajahi Kegiatan [P]
│   │   │   └── Mendatang / sebelumnya / pencarian [S]
│   │   ├── Detail Kegiatan [P]
│   │   │   └── Informasi / penyelenggara / daftar / batalkan [S]
│   │   ├── Kegiatan Saya [P]
│   │   │   └── Terdaftar / selesai / pendaftaran dibatalkan [S]
│   │   ├── Ajukan Kegiatan [P]
│   │   ├── Pengajuan Kegiatan Saya [P]
│   │   │   └── Filter berdasarkan status acara [S]
│   │   ├── Detail Pengajuan [P]
│   │   │   └── Edit pengajuan (reuse proposal form) [S]
│   │   └── Kelola Kegiatan [P]
│   │       └── Ringkasan / informasi / peserta / kehadiran [S]
│   ├── Karier [G]
│   │   ├── Jelajahi Lowongan [P]
│   │   │   └── Pekerjaan / magang / filter / tersimpan [S]
│   │   ├── Detail Lowongan [P]
│   │   │   └── Lamar di situs eksternal / simpan / laporkan [S]
│   │   ├── Bagikan Lowongan [P]
│   │   └── Lowongan Saya [S] (reuse list; edit via composer)
│   ├── Mentoring [G]
│   │   ├── Jelajahi Mentor [P]
│   │   ├── Detail Mentor [P]
│   │   │   └── Ajukan mentoring [S]
│   │   ├── Permintaan Mentoring Saya [P]
│   │   ├── Detail Permintaan [P]
│   │   │   └── Menunggu / diterima / ditolak / ditarik / selesai [S]
│   │   ├── Daftar sebagai Mentor [P]
│   │   └── Ruang Mentor [P]
│   │       └── Profil / ketersediaan / permintaan / aktif / riwayat [S]
│   ├── Berita dan Pengumuman [P]
│   │   ├── Berita / pengumuman / cerita alumni / kategori [S]
│   │   └── Detail Artikel [P]
│   ├── Pesan [P]
│   │   ├── Kotak masuk / permintaan / pencarian [S]
│   │   ├── Percakapan / pesan baru [S]
│   │   └── Terima / tolak / blokir / laporkan [S]
│   ├── Tersimpan [P] (optional consolidated shortcut)
│   │   └── Diskusi dan lowongan [S]
│   ├── Notifikasi [P]
│   │   └── Semua / belum dibaca / kategori / tandai dibaca [S]
│   ├── Profil Saya [P]
│   │   ├── Informasi umum / akademik / profesional / keahlian [S]
│   │   ├── Edit Profil [P]
│   │   └── Pratinjau publik (reuse public profile) [S]
│   └── Pengaturan [G]
│       ├── Akun [P]
│       ├── Keamanan [P]
│       │   └── Kata sandi / sesi [S]
│       ├── Privasi [P]
│       │   └── Visibilitas profil / kontak / profesional / permintaan pesan / blokir [S]
│       ├── Preferensi Notifikasi [P]
│       └── Data dan Bantuan [P]
│           └── Permintaan data / penonaktifan / dukungan [S]
└── Administration Panel [G]
    ├── Dashboard [P]
    │   └── Ringkasan keanggotaan / aktivitas / antrean [S]
    ├── Analitik [P]
    │   └── Keanggotaan / verifikasi / komunitas / kegiatan / karier / mentoring / moderasi [S]
    ├── Manajemen Keanggotaan [G]
    │   ├── Alumni [P]
    │   │   └── Detail Alumni [P] (afiliasi, status) 
    │   ├── Verifikasi Alumni [P]
    │   │   ├── Filter status [S]
    │   │   └── Detail Pengajuan [P]
    │   │       └── Identitas / bukti / kecocokan / riwayat / keputusan [S]
    │   └── Data Referensi Alumni [P]
    │       ├── Detail Referensi [P]
    │       ├── Import CSV [P]
    │       ├── Riwayat Import dan Hasil Validasi [P]
    │       └── Duplikat / export CSV (authorized) [S]
    ├── Manajemen Diskusi [G]
    │   ├── Daftar Diskusi [P]
    │   └── Detail Diskusi dan Moderasi [P]
    │       └── Komentar / sematkan / kunci / sembunyikan / pulihkan [S]
    ├── Manajemen Komunitas [G]
    │   ├── Daftar Komunitas [P]
    │   ├── Pengajuan Komunitas [P][?]
    │   └── Detail Komunitas atau Pengajuan [P]
    │       └── Informasi / anggota / moderator / keputusan / moderasi [S]
    ├── Manajemen Kegiatan [G]
    │   ├── Semua Kegiatan [P]
    │   ├── Buat Kegiatan [P] (disetujui otomatis)
    │   ├── Pengajuan Kegiatan [P]
    │   ├── Detail Pengajuan dan Persetujuan [P]
    │   └── Detail Kegiatan [P]
    │       └── Publikasi / peserta / kehadiran / riwayat [S]
    ├── Manajemen Karier [G]
    │   ├── Daftar Lowongan [P]
    │   └── Detail Lowongan dan Moderasi [P]
    ├── Manajemen Mentoring [G]
    │   ├── Daftar Mentor [P]
    │   └── Detail Mentor dan Moderasi [P]
    ├── Manajemen Konten [G]
    │   ├── Artikel [P]
    │   │   └── Jenis artikel / status publikasi [S]
    │   ├── Kategori Artikel [P]
    │   ├── Tulis atau Edit Artikel [P]
    │   └── Pratinjau Artikel [P]
    ├── Moderasi dan Laporan [G]
    │   ├── Semua Laporan [P]
    │   │   └── Filter jenis / status / riwayat [S]
    │   └── Detail Laporan [P]
    │       └── Konten / percakapan yang dilaporkan / pelapor / tindakan [S]
    ├── Manajemen Organisasi [P]
    │   └── Universitas / fakultas / program studi [S]
    ├── Manajemen Hak Akses [P]
    │   └── Pengguna / undangan / pengurus / role / scope [S]
    ├── Audit Log [P]
    │   └── Detail Audit Log [P]
    └── Pengaturan Sistem [P]
        └── Organisasi / verifikasi / komunitas / kegiatan / publikasi / notifikasi / retensi [?]
```

Consolidated bookmarks, public informational page copy, exact route names and presentation groupings are design proposals, not new product policy. Policy pages are placeholders for approved institutional copy; they must not invent legal terms. No group chat or message attachments, public full directory, student registration, recruitment pipeline, payments, or in-platform video.

## 3. Page and mockup inventory

Paths below are relative to `mockups/`. Each row represents one unique HTML template. Routes in parentheses are alternate production routes reusing that template. A mockup can link to a fictional record detail via relative HTML paths; dynamic route syntax is for production only.

### Public

| HTML reference | Proposed route | Purpose |
|---|---|---|
| `public/home.html` | `/` | Beranda |
| `public/about.html` | `/about` | Tentang kami |
| `public/events.html` | `/events` | Kegiatan |
| `public/event-detail.html` | `/events/[slug]` | Detail kegiatan publik |
| `public/careers.html` | `/careers` | Lowongan publik |
| `public/career-detail.html` | `/careers/[id]` | Detail lowongan publik |
| `public/news.html` | `/news` | Berita |
| `public/article-detail.html` | `/news/[slug]` | Detail artikel |
| `public/alumni-profile.html` | `/people/[id]` | Profil publik opt-in |
| `public/help.html` | `/help` | Bantuan |
| `public/privacy.html` | `/privacy` | Kebijakan privasi |
| `public/terms.html` | `/terms` | Ketentuan penggunaan |
| `public/guidelines.html` | `/guidelines` | Pedoman komunitas |

### Authentication and onboarding

| HTML reference | Proposed route | Purpose |
|---|---|---|
| `auth/login.html` | `/login` | Masuk |
| `auth/register.html` | `/register` | Daftar |
| `auth/verify-email.html` | `/verify-email` | Verifikasi email |
| `auth/forgot-password.html` | `/forgot-password` | Lupa kata sandi |
| `auth/reset-password.html` | `/reset-password` | Reset kata sandi |
| `onboarding/identity.html` | `/onboarding/identity` | Identitas |
| `onboarding/evidence.html` | `/onboarding/evidence` | Bukti, provisional |
| `onboarding/review.html` | `/onboarding/review` | Konfirmasi |
| `onboarding/status.html` | `/onboarding/status` | Status dan perbaikan |
| `onboarding/complete-profile.html` | `/onboarding/complete-profile` | Profil setelah approval |

### Member platform

| HTML reference | Proposed route | Purpose |
|---|---|---|
| `member/dashboard.html` | `/app` | Beranda dan feed diskusi; tautan langsung membuka posting di feed |
| `member/alumni/index.html` | `/app/alumni` | Direktori |
| `member/alumni/detail.html` | `/app/alumni/[id]` | Profil alumni |
| `member/communities/index.html` | `/app/communities` | Jelajahi dan komunitas saya |
| `member/communities/create.html` | `/app/communities/create` | Buat atau ajukan |
| `member/communities/proposals.html` | `/app/communities/proposals` | Pengajuan sendiri |
| `member/communities/detail.html` | `/app/communities/[slug]` | Detail dan membership |
| `member/communities/manage.html` | `/app/communities/[slug]/manage` | Kelola |
| `member/events/index.html` | `/app/events` | Jelajahi |
| `member/events/detail.html` | `/app/events/[id]` | Detail dan registrasi |
| `member/events/my-events.html` | `/app/events/my-events` | Kegiatan saya |
| `member/events/propose.html` | `/app/events/propose (/app/events/proposals/[id]/edit)` | Form pengajuan |
| `member/events/proposals.html` | `/app/events/proposals` | Pengajuan saya |
| `member/events/proposal-detail.html` | `/app/events/proposals/[id]` | Detail pengajuan |
| `member/events/manage.html` | `/app/events/[id]/manage` | Peserta dan kehadiran |
| `member/careers/index.html` | `/app/careers` | Lowongan, tersimpan, milik saya |
| `member/careers/detail.html` | `/app/careers/[id]` | Detail lowongan |
| `member/careers/create.html` | `/app/careers/create (/app/careers/[id]/edit)` | Composer |
| `member/mentorship/index.html` | `/app/mentorship` | Jelajahi mentor |
| `member/mentorship/mentor-detail.html` | `/app/mentorship/mentors/[id]` | Detail mentor |
| `member/mentorship/requests.html` | `/app/mentorship/requests` | Permintaan sendiri |
| `member/mentorship/request-detail.html` | `/app/mentorship/requests/[id]` | Detail permintaan |
| `member/mentorship/become-mentor.html` | `/app/mentorship/become-mentor` | Daftar mentor |
| `member/mentorship/manage.html` | `/app/mentorship/manage` | Ruang mentor |
| `member/news/index.html` | `/app/news` | Berita |
| `member/news/detail.html` | `/app/news/[slug]` | Detail artikel |
| `member/messages/index.html` | `/app/messages (/app/messages/[id])` | Pesan dan permintaan pesan |
| `member/saved.html` | `/app/saved` | Tersimpan (optional shortcut) |
| `member/notifications.html` | `/app/notifications` | Notifikasi |
| `member/profile/index.html` | `/app/profile` | Profil saya |
| `member/profile/edit.html` | `/app/profile/edit` | Edit profil |
| `member/settings/account.html` | `/app/settings/account` | Akun |
| `member/settings/security.html` | `/app/settings/security` | Keamanan |
| `member/settings/privacy.html` | `/app/settings/privacy` | Privasi |
| `member/settings/notifications.html` | `/app/settings/notifications` | Preferensi notifikasi |
| `member/settings/support.html` | `/app/settings/support` | Data dan bantuan |

### Administration

| HTML reference | Proposed route | Purpose |
|---|---|---|
| `admin/dashboard.html` | `/admin` | Dashboard |
| `admin/analytics.html` | `/admin/analytics` | Analitik |
| `admin/alumni/index.html` | `/admin/alumni` | Daftar alumni |
| `admin/alumni/detail.html` | `/admin/alumni/[id]` | Detail alumni |
| `admin/verifications/index.html` | `/admin/verifications` | Antrean verifikasi |
| `admin/verifications/detail.html` | `/admin/verifications/[id]` | Review pengajuan |
| `admin/references/index.html` | `/admin/references` | Data referensi |
| `admin/references/detail.html` | `/admin/references/[id]` | Detail referensi |
| `admin/references/import.html` | `/admin/references/import` | Import CSV |
| `admin/references/imports.html` | `/admin/references/imports` | Riwayat dan hasil validasi |
| `admin/forum/index.html` | `/admin/forum` | Daftar diskusi |
| `admin/forum/detail.html` | `/admin/forum/[id]` | Moderasi diskusi |
| `admin/communities/index.html` | `/admin/communities` | Daftar komunitas |
| `admin/communities/proposals.html` | `/admin/communities/proposals` | Antrean pengajuan |
| `admin/communities/detail.html` | `/admin/communities/[id] (/admin/communities/proposals/[id])` | Detail dan review |
| `admin/events/index.html` | `/admin/events` | Daftar kegiatan |
| `admin/events/create.html` | `/admin/events/create` | Buat kegiatan |
| `admin/events/proposals.html` | `/admin/events/proposals` | Antrean pengajuan |
| `admin/events/proposal-detail.html` | `/admin/events/proposals/[id]` | Review dan keputusan |
| `admin/events/detail.html` | `/admin/events/[id]` | Detail kegiatan |
| `admin/careers/index.html` | `/admin/careers` | Daftar lowongan |
| `admin/careers/detail.html` | `/admin/careers/[id]` | Moderasi lowongan |
| `admin/mentorship/index.html` | `/admin/mentorship` | Daftar mentor |
| `admin/mentorship/detail.html` | `/admin/mentorship/[id]` | Moderasi mentor |
| `admin/content/index.html` | `/admin/content` | Daftar artikel |
| `admin/content/categories.html` | `/admin/content/categories` | Kategori artikel |
| `admin/content/editor.html` | `/admin/content/create (/admin/content/[id]/edit)` | Editor |
| `admin/content/preview.html` | `/admin/content/[id]/preview` | Pratinjau |
| `admin/moderation/index.html` | `/admin/moderation` | Antrean laporan |
| `admin/moderation/detail.html` | `/admin/moderation/[id]` | Detail laporan |
| `admin/organization/index.html` | `/admin/organization` | Hierarki organisasi |
| `admin/access/index.html` | `/admin/access` | Hak akses dan undangan |
| `admin/audit-logs/index.html` | `/admin/audit-logs` | Audit log |
| `admin/audit-logs/detail.html` | `/admin/audit-logs/[id]` | Detail audit |
| `admin/settings/index.html` | `/admin/settings` | Pengaturan sistem |

**Inventory:** 94 page reference files plus `mockups/index.html` (gallery, no production route). This is a comprehensive design inventory, not a requirement to finish all layouts before any review. Reuse visual patterns, not HTML imports. Optional/provisional items may be deferred after human review.

## 4. Navigation model

| Area | Primary navigation | Secondary / contextual navigation |
|---|---|---|
| Public | Beranda, Tentang Kami, Kegiatan, Lowongan, Berita | Masuk in the header; Bantuan, Daftar and legal links in the footer |
| Auth/onboarding | Brand, progress steps where applicable | Bantuan, account settings, logout; no member navigation |
| Member | Beranda, Alumni, Karier, Komunitas, Kegiatan | Mentoring, Berita, Tersimpan; message link, notification and profile menus |
| Admin | Ringkasan, Keanggotaan, Aktivitas, Konten, Tata Kelola, Sistem | Scope indicator, breadcrumbs, back to member platform if eligible |

Desktop member navigation uses a two-row top bar: logo, search, messages, notifications and the account menu above; primary links with icons and a Lainnya menu for secondary modules below. Public pages use a single header row instead: logo, text-only links without icons, theme toggle and Masuk; below the desktop breakpoint the links move into a menu. Following another member is an action on directory cards and profiles, not a separate page. Desktop admin navigation uses a grouped sidebar under a top bar. On mobile, use Beranda, Alumni, Karier, Komunitas, Lainnya as the proposed bottom navigation, with Kegiatan and secondary modules reachable from Lainnya; include an event shortcut on the dashboard. Admin mobile navigation uses a drawer and compact header rather than a second bottom bar. All navigation must indicate the current location and support keyboard use.

## 5. Access and visibility

| Area | Visitor | Pending applicant | Verified alumnus | Officer | Program admin |
|---|---|---|---|---|---|
| Approved public pages | Yes | Yes | Yes | Yes | Yes |
| Auth / own verification | Registration/login | Own only | Own account | Own account | Own account |
| Member pages | No | No | Yes | Yes | Only if member-eligible or explicitly authorized for a resource |
| Own profile/settings | No | Restricted settings | Own | Own | Own |
| Community/event management | No | No | Resource-specific permission | Delegated | Scoped permission |
| Administration | No | No | No by default | Delegated modules only | Authorized program scope |
| Reference records/evidence/exports | No | Own submitted data only where permitted | No | Explicit delegation only | Explicit permission, audited |

Use one administration shell, not separate duplicated applications for officers and administrators. Pending applicants may access appropriate account settings and support without entering `/app` social features; a production route guard or dedicated restricted settings route will handle this. Do not assume admin status grants social participation. Private communities, unpublished articles and events, mentor contact information and hidden profile fields remain restricted. Show inaccessible controls only where a clear disabled-state explanation is useful, never show private data behind a cosmetic overlay.

## 6. Core navigation flows

```text
Public home -> Register -> Verify email -> Identity -> Evidence if required
  -> Review -> Status -> Approved -> Optional profile completion -> Member dashboard
  -> Needs correction -> Identity/evidence -> Resubmit -> Status

Member dashboard -> Alumni directory -> Alumni profile -> Professional link
Member dashboard feed -> Reply/react/bookmark/report -> Notification -> Post in feed
Community discovery -> Detail -> Join/request -> Permitted discussions -> Leave
Events -> Proposal -> Review queue -> Approved -> Publish -> Register -> Attendance
Admin events -> Create -> Approved -> Publish (no review)
Careers -> Job detail -> External application (no internal ATS)
Mentorship -> Mentor detail -> Request -> Accept/decline -> External coordination -> Close
Admin dashboard -> Queue -> Detail -> Authorized decision -> Audit event
Alumni profile -> Message request -> Accept/decline -> Conversation -> Block/report
```

## 7. Prototype gallery and link contract

- `mockups/index.html` lists all existing HTML files grouped by area, with human-readable names and links. Mark missing files as planned; do not create broken links or claim approval.
- Within nested pages, use actual relative paths (e.g. from `member/events/detail.html` to `../alumni/detail.html`). Do not use future Next.js routes as browser links during mockup work.
- Link a single representative fictional record to its corresponding detail template. Use query parameters or lightweight in-page state for variants when helpful. No HTML includes, shared CSS/JS imports, or component runtime.
- For unfinished destinations, use a clearly labeled disabled control or a local placeholder explanation, never a misleading dead button. All core journeys should be navigable once their mockups exist.
- Include empty/loading/error, access restrictions and relevant status variants in the applicable page or gallery demo controls. Do not make one file per status or record unless explicitly requested.
- Use only fictional records. No real alumni names tied to institutional data, identifiers, evidence, or personal contact details.
- Do not expose the mockup gallery, private member paths or admin paths through the production sitemap. Only approved public URLs are indexable; robots directives are not a substitute for authorization.

## 8. Handoff notes

Before production implementation, review and freeze the approved HTML references, resolve route conflicts and policy questions, and verify the actual scaffold. Map `[id]` and `[slug]` to dynamic App Router segments. Reuse form and list components for alternate routes. Tabs and filters may map to URL query parameters; dialogs do not require independent routes. The PRD determines capability and access, not the existence of a mockup file.
