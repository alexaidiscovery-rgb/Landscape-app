# Landscaping Measurement MVP (Expo / React Native)

This repo contains the first-pass mobile experience for the guided capture → measurement → proposal workflow described in:

- `reports/landscaping-app-brief-2026-03-27.md`
- `reports/landscaping-app-scope.md`
- `reports/landscaping-app-prd.md`

The goal is to keep the codebase lightweight but opinionated so we can iterate quickly while validating the MVP with pilot contractors.

## Project layout

```
landscaping-app/
├── app/                # Expo Router entry points (stack + tabs)
├── src/
│   ├── components/     # UI primitives (cards, fields, buttons)
│   ├── constants/      # Palette + capture templates
│   ├── providers/      # Auth + Job state (mocked)
│   ├── screens/        # Feature screens (dashboard, capture, media, results)
│   ├── services/
│   │   ├── fakeApi.ts  # Fake backend w/ latency + async interfaces
│   │   └── fixtures/   # Local JSON used as our in-memory data store
│   ├── types/          # Shared TypeScript contracts (see JobServiceAPI)
│   └── utils/          # Helpers (id generator, etc.)
└── reports/            # Source product docs (outside this repo at ../reports)
```

## Setup & scripts

```bash
# 1. Install dependencies
npm install

# 2. Start the Expo dev server (choose iOS, Android, or web)
npm run start

# 3. Lint / type checks
npm run lint
```

The Expo router is already wired to:

1. Show a mocked authentication screen (replace with real auth when ready).
2. Provide a tabbed workspace for Dashboard, Capture, Media Uploads, Measurement Results, and Proposals.
3. Load seeded jobs that mirror the scope/PRD requirements (guided capture prompts, measurement outputs, proposal summaries).

## Fake backend layer

`src/services/fakeApi.ts` + `src/services/fixtures/jobs.json` give us a local-only backend with simulated latency so providers can exercise the full capture → measurement → proposal path without network access. Every method returns a `Promise` and conforms to the `JobServiceAPI` contract defined in `src/types/jobs.ts`, making the eventual swap to real endpoints a drop-in change.

| Function | Description | Types |
| --- | --- | --- |
| `fetchJobs()` | Loads seeded jobs from `src/services/fixtures/jobs.json` and clones them per request. | `CaptureJob[]` |
| `createJob(payload)` | Persists a new capture request using `NewJobPayload`; seeds media tasks/coverage defaults. | `NewJobPayload` |
| `submitMediaUpload(payload)` | Stubbed media-upload endpoint that updates coverage %, media task state, and job status. | `MediaUploadRequest` |
| `requestMeasurement(payload)` | Synthesizes a `MeasurementSummary` (with ETA/confidence) to test downstream flows. | `MeasurementRequestPayload` |
| `recordProposal(jobId, summary)` | Attaches a proposal stub for later exports/reporting. | `ProposalSummary` |
| `updateJobStatus(jobId, status)` | Lets the UI bump jobs between capture/processing/ready states. | `JobStatus` |

> ℹ️ All request/response contracts (including the new `JobServiceAPI`) live in `src/types/jobs.ts` for quick reference and future API client generation.

## Implementation notes

- Styling comes from `src/constants/design.ts` so brand and theming updates stay centralized.
- `AuthProvider` + `JobProvider` now call the fake API layer so swapping in real endpoints becomes a drop-in change.
- Job fixtures include coverage targets, media tasks, measurement outputs, and proposal summaries to exercise the MVP milestones in the scope doc.
- Measurement runs now mint proposal drafts automatically via `buildAutoProposal`, and the Proposals screen badges auto vs. manual packages for quick triage.
- `app/modal.tsx` surfaces a quick-reference of the MVP pillars using bullets from the brief/scope so PMs/ICs can stay aligned while demoing.

## Next iterations

- Wire real authentication (Magic link or SAML) instead of the mocked provider.
- Replace stubbed job data with API calls; persist capture forms.
- Connect media uploads to native camera / filesystem APIs and stream payloads to the photogrammetry service.
- Flesh out measurement + BOM detail views (editable assemblies, export actions, CRM sync).
- Capture telemetry around proposal `source` (auto vs. manual) so we can monitor adoption/accuracy once we plug into real pilots.

Until then, this scaffold gives us a clean runway to test navigation, form flows, and data presentation with contractors in the pilot cohort.
