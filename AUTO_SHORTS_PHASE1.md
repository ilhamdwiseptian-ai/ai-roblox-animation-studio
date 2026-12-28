# Auto Shorts Studio — Phase 1

## Branch
`feature/auto-shorts-studio`

## Added
- `daily-planner.js`: additive mobile-first Daily Planner and Production Queue.
- Daily target: two projects, each storyboard target 60 seconds.
- Gemini Worker endpoint `mode: shorts-ideas` returns two AI-focused ideas.
- Local idea fallback is used when the Worker, network, or Gemini quota is unavailable.
- Project queue and storyboard snapshots are stored in browser localStorage.
- Project data can be exported as JSON.
- Existing `app.js`, Three.js editor, character system, voice tools, and renderer are retained.
- Android packaging workflows now copy `daily-planner.js` into WebView assets.

## How to try the new screen
1. Build/install the Android test APK from the GitHub Actions workflow named **Validate Auto Shorts Android APK (without bundled Gemma)**.
2. Open the app and select **Auto Shorts**.
3. Generate two ideas, add them to the queue, then run the storyboard queue.
4. The queue creates storyboards sequentially using the existing Hybrid AI / Local Story Engine.
5. Open saved storyboards from the queue or export project data as JSON.

## Cloudflare Worker deployment
The source code for `mode: shorts-ideas` is included in this branch, but the currently deployed Cloudflare Worker is not changed automatically by a GitHub branch commit. To enable Gemini-generated daily ideas online, deploy the updated `cloudflare-worker.js` from this branch to the existing Worker and keep `GEMINI_API_KEY` configured as a Worker Secret. Until then, the planner automatically uses its local idea fallback.

## APK build variants
- **Validate Auto Shorts Android APK (without bundled Gemma)** builds an online-Hybrid test APK and does not require `HF_TOKEN`. The packaged app does not include the offline Gemma model.
- **Build Android APK with bundled Gemma** is the full offline-model build. Its latest attempt failed while downloading the gated Gemma model (HTTP 403). Accept the Gemma model license on Hugging Face and use a read token with access as the repository secret `HF_TOKEN`, then rerun that workflow.

## Scope and limitations
Phase 1 implements idea planning, storyboard generation, queueing, and project persistence. It does not yet render final Shorts MP4 files or upload to YouTube. No upload is performed automatically.
