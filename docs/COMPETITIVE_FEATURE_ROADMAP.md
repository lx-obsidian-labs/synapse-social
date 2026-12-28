# Synapse Social — Competitive Feature Roadmap

**Product direction:** an AI-assisted social media operating system for creators, small businesses and agencies.  
**Design principle:** adopt proven workflow patterns from established products; do not copy their proprietary branding, assets, source code or exact interface designs.

## 1. Competitive benchmark

Research checked 28 December 2026. Feature availability varies by competitor plan, network, account type and API permissions; validate each integration against current official platform documentation before implementation.

| Capability | Later | Metricool | Hootsuite | Synapse direction |
|---|---|---|---|---|
| Visual planner and calendar | Core | Core | Core | Multi-channel calendar with week/month/list views, filters, drag-and-drop and clear delivery states |
| Media library | Core | Core | Content library | Uploads, folders, tags, search, reusable assets and usage rights metadata |
| Post preview and channel adaptation | Core | Core | Core | Per-network composer, preview, character/format validation and AI adaptation |
| Auto-publishing and scheduling | Supported networks | Supported networks | Supported networks | Official API adapters, queue, retries, idempotency and delivery audit |
| Best time to publish | Plan/network dependent | Audience-based recommendations | Audience-based recommendations | Evidence-based recommendations only after sufficient first-party account data |
| Unified inbox | Instagram/TikTok comments | Multi-network, network-dependent | Broad multi-network inbox | Conversation timeline, assignment, saved replies, labels, sentiment suggestions and human approval |
| Analytics | Profile/post analytics | Cross-network analytics | Advanced organic/paid analytics | Real API-sourced metrics, time comparisons, campaign attribution and export |
| Reports | Available | Custom/Studio reports | Custom/scheduled reports | Branded client reports, saved views, PDF/CSV export and scheduled delivery |
| Link in bio | Link in Bio | SmartLinks | Link-in-bio tools | Hosted microsite, blocks, tracking parameters and click analytics |
| Competitor intelligence | Limited/native mix | Competitor analysis | Competitive benchmarking and listening | Public-profile monitoring where permitted, benchmark trends and source timestamps |
| Social listening | Product/plan dependent | Hashtag and competitor tools | Broad listening and sentiment | Topic/mention monitoring through permitted APIs/providers; transparent coverage limits |
| Team collaboration | Approvals/team tools | Collaboration and approvals | Advanced roles/approvals | Workspaces, roles, comments, approval chains and audit history |
| AI assistance | Ideas/content | AI planner and reports | AI across suite | Brand-aware generation, repurposing, QA, analytics Q&A and workflow agents |
| Paid ads | Integrations/adjacent tools | Ads management | Organic and paid reporting/publishing | Later phase; only after platform permissions, billing and reporting scope are verified |

Official benchmark references:
- Later feature overview: https://help.later.com/en/articles/14682433
- Later social manager tools: https://later.com/social-media-managers/
- Metricool product overview: https://metricool.com/what-is-metricool/
- Metricool Planner: https://metricool.com/planner/
- Metricool Studio: https://help.metricool.com/what-is-metricool-studio-o4pac
- Hootsuite platform: https://www.hootsuite.com/platform
- Hootsuite plans and feature detail: https://www.hootsuite.com/plans/standard

## 2. Product modules

### A. Plan — publishing calendar
- Month, week, day and list views.
- Draft, needs-review, approved, scheduled, publishing, published, failed and cancelled states.
- Filter by workspace/brand, social channel, campaign, format, owner and status.
- Drag-and-drop rescheduling with timezone-aware date/time handling.
- Calendar cards show channel, media thumbnail, campaign and delivery state.
- Queue slots and recurring content series.
- Bulk import/export with CSV validation and duplicate detection.
- Calendar must never mark a post published merely because a date/time has passed.

### B. Create — content studio
- Channel-aware editor and accurate preview constraints.
- Media attachments, alt text, mentions, hashtags and link tracking.
- Brand voice profiles and saved content templates.
- AI generate, shorten, expand, rewrite, translate, repurpose and quality-check actions.
- Version history and side-by-side variants.
- Clear separation between a generated draft, an approved post and a delivered post.

### C. Library — media and assets
- Authenticated cloud upload and storage with per-user/workspace ownership.
- Image/video preview, metadata, dimensions, duration, file size and format validation.
- Folders, tags, search, favorites and reusable templates.
- Alt text, source, license/usage notes and expiration fields.
- Safe file limits, MIME and magic-byte checks, generated storage keys and malware scanning where available.
- No permanent public URLs for private assets unless the user explicitly chooses public sharing.

### D. Publish — delivery engine
- Official platform API adapters only; no credential scraping or simulated publishing.
- OAuth with least-privilege scopes, token encryption/rotation and disconnect/revoke support.
- Per-network format validation, publishing windows and media requirements.
- Queue worker, timezone handling, retries with backoff, idempotency keys and dead-letter handling.
- Delivery receipts, platform post IDs, permalink and precise failure reason.
- Manual notification/publishing fallback only where an API does not permit direct publishing.
- Explicit platform capability matrix before a network is advertised as supported.

### E. Engage — unified inbox
- Real comments, DMs and supported review sources only.
- Conversation list, network filter, unread/assigned/resolved states and search.
- Contact profile, history, labels, internal notes and team assignment.
- Saved replies and AI reply suggestions.
- Human approval by default; no autonomous sending until permission and safety controls are verified.
- Response-time and resolution reporting.

### F. Measure — analytics and reporting
- First-party metrics with source, collection timestamp and attribution window.
- Reach, impressions, engagement, clicks, follower change, video views and post performance where each API provides them.
- Compare date ranges, channels, campaigns, post formats and paid/organic data where available.
- Top content and underperforming content views.
- Campaign dashboards and branded client reports.
- PDF/CSV export and scheduled email reports.
- Never display sample/mock numbers as customer analytics.

### G. Grow — links, listening and intelligence
- Link-in-bio page builder with custom blocks, themes, UTM links and click tracking.
- Hashtag/topic research with data provenance and freshness.
- Competitor watchlists using permitted public information and platform rules.
- Sentiment and trend analysis with confidence/coverage labels.
- AI assistant that can answer questions over the user's own verified analytics and content library.

### H. Teams — agency and collaboration
- Multiple brands/workspaces and client separation.
- Owner, admin, editor, analyst and approver roles.
- Draft comments, approval steps, scheduled review reminders and audit log.
- Client-facing read-only reporting links with expiry/revocation.
- Workspace-level settings, billing and usage.

## 3. Delivery order

### Foundation — required before paid launch
1. Verify and stabilize authentication, account isolation, Neon persistence and production deployment.
2. Add workspace/brand model and subscription/entitlement foundation.
3. Add persistent post records, media metadata and calendar CRUD.
4. Build the planner UI and accurate state transitions.
5. Build secure asset storage and media library.
6. Add one complete official publishing integration end-to-end, then expand channel by channel.
7. Add real delivery receipts, failure recovery and audit trail.
8. Add billing, plan limits, usage metering, cancellation and customer self-service.
9. Complete privacy, terms, data export/deletion, security review and operational monitoring.

### Growth — after the first reliable publish integration
10. Multi-channel adaptation and bulk scheduling.
11. Inbox read/reply for supported networks.
12. Analytics ingestion and post/campaign reporting.
13. Link-in-bio builder and click analytics.
14. Team roles, approvals and client workspaces.

### Differentiation — advanced paid tiers
15. AI repurposing across networks and campaign content packs.
16. Verified best-time-to-post recommendations.
17. Competitor benchmarking and topic/hashtag intelligence.
18. AI analytics assistant grounded in the user's connected data.
19. Scheduled white-label reports and agency client portal.
20. Paid ads management/reporting only after the API, compliance and economics are proven.

## 4. Technical requirements and product safeguards

- Keep user-owned content, assets, channel tokens, conversations, reports and billing records tenant-scoped with database row-level security.
- OAuth tokens and provider secrets must remain server-side and encrypted at rest.
- Use official APIs and document unsupported post types, limitations and review requirements per platform.
- Separate content status from publishing job status. Persist every attempt and provider response.
- Use idempotency for queue jobs; avoid duplicate posts on retries.
- Store all timestamps in UTC and display in the workspace timezone.
- Enforce file size/type limits, quotas, retention policies and storage lifecycle rules.
- AI requests need per-plan quotas, rate limits, cost visibility and abuse controls.
- Billing webhooks must be signature-verified and idempotent. Never grant paid entitlements based only on a browser redirect.
- Build accessibility into keyboard navigation, contrast, focus states, screen-reader labels and reduced motion.
- Test mobile, tablet and desktop breakpoints.
- No fake activity, invented analytics, simulated integrations or disabled controls presented as working features.

## 5. Current repository baseline

Verified from the repository on 28 December 2026:
- Neon Managed Better Auth and a Neon Data API are configured in application code.
- Existing database schema covers AI agent profiles, workflow definitions/executions and AI usage windows.
- Workspace API currently persists agent profiles and AI workflows/executions.
- AI generation and chat routes require an authenticated session and consume per-user AI quotas.
- The social publishing domain is not yet backed by persistent post/channel/media/inbox/analytics tables in the inspected core migration.
- The Content Studio saves generated drafts in browser local storage. This is not cloud sync.
- The Inbox and Analytics views are currently honest disconnected states; they are not live integrations.
- The workflow studio executes sequential AI text steps, not social publishing actions.
- Social OAuth, publishing queue, media object storage, analytics ingestion, unified inbox and subscription billing remain implementation/release gates.

This baseline must be rechecked as features are delivered. A UI control is not considered a feature until its end-to-end path is implemented and tested.

## 6. Definition of done for every feature

A feature is complete only when:
1. A user can perform the full workflow from the UI.
2. Data is persisted in the authenticated workspace where persistence is expected.
3. Ownership and authorization are enforced server-side and in the database.
4. Loading, empty, error, success and retry states are implemented.
5. Automated tests cover validation, permissions, failure paths and core behavior.
6. The feature is verified in a production build and, where external services are involved, against a real test account.
7. Documentation states the supported platforms, required permissions, plan limits and known limitations.
