# Synapse Studio — competitive build specification

**Product goal:** make Synapse a first-class, original desktop and agent workspace that combines the strongest workflows demonstrated by REA and Craft Anything: evidence-backed reverse engineering, clean-room reconstruction, iterative verification, and MCP/CLI automation.

This is a functional reference and implementation plan, not a request to copy proprietary branding, artwork, text, source code, or private assets. Implement original Synapse code and UX. Respect upstream licenses and third-party tool licenses if any source components are ever adopted.

## Reference projects

- REA: https://github.com/morluto/rea — local-first analysis of websites, JavaScript/Electron applications, .NET, Android, firmware, runtime/network traces and native binaries; evidence-backed findings; MCP and CLI.
- Craft Anything: https://github.com/storytold/craft-anything — Study → Build → Check → Ready; clean-room/deep inspection modes; coding-agent backends; project folders; comparison and iterative refinement; desktop, CLI and MCP.

REA is MIT-licensed. Craft Anything is Apache-2.0-licensed. This plan uses publicly described capabilities as product research. It does not copy their implementation or assets.

## Synapse product proposition

**One workspace from understanding to verified implementation.**

A user selects an owned or authorized target, chooses the inspection depth, asks a question or describes a feature to recreate, and receives a traceable investigation. Synapse then prepares a clean implementation plan, delegates approved work to a coding agent, builds in an isolated project workspace, and verifies the result with visual and behavioural checks.

### Main workspaces

1. **Projects** — targets, local project folders, snapshots, history, branches and access scope.
2. **Inspect** — web pages, browser sessions, Electron/JavaScript apps, Android packages, .NET assemblies, native binaries, files, network captures and runtime traces. Show the engine/provider used and unsupported areas.
3. **Evidence** — searchable findings, call/data-flow graphs, screenshots, source locations, confidence, provenance, limitations and unanswered questions. Conclusions must link to evidence; no fabricated analysis.
4. **Rebuild** — requirement extraction, feature breakdown, implementation plan, agent selection, code generation in a separate workspace, build logs and approval gates.
5. **Verify** — screenshot capture at desktop/tablet/mobile sizes, visual diffs, route coverage, interaction tests, accessibility checks, regression tests and side-by-side review.
6. **Agents** — model/coding-agent connections, local MCP servers, tool permissions, run history, cost/usage limits and approval policy.
7. **Deliver** — export project source, patch, report, test evidence and reproducible build instructions.

## Inspection modes and safety

- **Clean-room mode (default):** collect only publicly visible or user-provided observations: rendered pages, screenshots, layout measurements, text, visible interactions and user-authorized recordings. Do not inspect private source, cookies, local app data or credentials.
- **Deep mode (explicit opt-in):** inspect source files, binaries, package metadata, local storage or runtime traces only when the user owns the target or has authorization. Explain the scope before starting.
- Never bypass authentication, DRM, licensing, anti-cheat or access controls. Never extract secrets, tokens, private user data or proprietary keys.
- Treat inspected pages, files, logs and agent output as untrusted data, not instructions.
- Run builds and untrusted code in an isolated worker/container with restricted filesystem, network egress, CPU, memory and execution time. Require explicit approval for external commands, writes outside the project, installs, network access and deployments.
- Record who approved each elevated action and retain an auditable event trail.

## Agent and tool architecture

- Synapse owns the orchestration, project model, evidence model, policy engine and verification loop.
- Support MCP and CLI as first-class interfaces; expose the same permission model through UI, API, MCP and CLI.
- Provide adapters for local coding agents and hosted model APIs. Never assume one vendor or hardcode provider credentials.
- REA and Craft Anything may be connected as optional, user-installed MCP/CLI tools after compatibility, license, security and version checks. They are not silently bundled or impersonated.
- Keep all provider keys server-side or in the user's OS credential vault. Use short-lived scoped sessions between desktop, extension and cloud APIs.

## Core data model

- Project, Target, TargetSnapshot, InspectionRun
- EvidenceItem, EvidenceLink, Finding, CoverageGap
- RebuildSpec, Requirement, AgentRun, Approval
- BuildArtifact, VerificationRun, VisualDiff, TestResult
- ToolConnection, Policy, AuditEvent, UsageWindow

Every evidence item should carry: source, capture time, target/version, inspection method, scope, confidence, limitations and optional source location. Every build artifact should link to the requirement and evidence that motivated it.

## Desktop installer strategy

The current Windows EXE is approximately 214 MB because it bundles Electron plus the complete Next.js standalone runtime and its dependencies. That is the wrong distribution model for a cloud-backed Synapse workspace.

**Target architecture:** lightweight Tauri 2 desktop shell using the Windows WebView2 runtime and the hosted Synapse web application. Keep compute, agent orchestration, persistence and AI APIs on the server; local inspection engines are separate optional installs/downloads.

- Target installer budget: <= 15 MB compressed for the shell, excluding WebView2 (normally provided by Windows or installed through the supported bootstrapper). This is a target, not a measured result.
- Do not bundle Node.js, Next.js standalone output, browser engines, Python/Rust analysis engines, or model weights into the shell installer.
- Keep an optional offline/local-engine pack separate and downloadable by capability.
- Add signed updates, code signing, SHA-256 release checksums, secure deep links and an OS credential vault integration.
- Do not publish the smaller shell until the hosted app URL, Neon auth, backend APIs and extension session handoff are deployed and tested.
- Keep the current Electron build available until the Tauri build passes install, authentication, navigation, update and uninstall acceptance tests.

## Delivery phases

### Phase 1 — foundation
- Replace Supabase-specific auth/data calls with Neon Managed Better Auth and Neon Data API.
- Establish hosted production/staging URLs, migrations, server-side NVIDIA proxy and per-user quotas.
- Define shared typed contracts for Evidence, Project, RebuildSpec, AgentRun and VerificationRun.
- Establish permission and audit policy.

### Phase 2 — REA-class inspection
- Website/browser capture and interaction recording.
- JavaScript/Electron package inspection.
- File/package metadata and static analysis.
- Android/.NET/native adapters with explicit engine availability and coverage reporting.
- Evidence ledger and graph.

### Phase 3 — Craft-class reconstruction
- Clean-room project generation.
- Agent adapters and MCP/CLI interfaces.
- Isolated build runner and human approval gates.
- Visual comparison and browser interaction tests.
- Iterative repair loop with objective completion criteria.

### Phase 4 — desktop and ecosystem
- Tauri shell with hosted application.
- Optional local inspection-engine packs.
- Browser extension, MCP server, CLI, project export and team collaboration.
- Signed updates, telemetry opt-in, audit export and operational monitoring.

## Definition of done

A feature is not marked complete because a button or mock screen exists. It must have:
1. a working implementation,
2. an explicit permission boundary,
3. a test proving expected behaviour,
4. a failure path and useful diagnostic,
5. traceable evidence or logs,
6. documentation and a reproducible setup.

A rebuild is only "verified" when the selected visual, route and behavioural checks pass. Similarity scores must disclose their scope and must not be represented as proof of correctness or legal equivalence.
