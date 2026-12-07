# Hands-free Aga and build audit

User delegated the next feature choice. Implement locally in this workspace; keep microphone off until explicitly enabled. Do not enable microphone or change OS permissions during automated checks.

## Design
Browser AudioWorklet captures PCM only while hands-free is enabled. A local energy/silence segmenter produces bounded utterances; existing Whisper transcribes on the PC. An anchored wake-phrase parser accepts “Hey Aga” or “Hey Agamemnon”, either with a command or followed by a command within eight seconds. This is speech-based wake detection, not a trained wake-word neural model. It requires an open, active browser and consumes local CPU for speech segments. Never use browser cloud speech recognition.

Require exact wake-prefixed “allow once” or “decline action” for voice decisions, bound to the approval ID present when recording began. “Hey Aga cancel” clears pending actions. Ordinary background speech does nothing. Pause capture during Aga's spoken responses and discard audio on stop/unpair/navigation. Voice mode does not persist enabled across reloads.

## Implementation
- [x] Fix and regression-test stale tool queues after step-limit/error termination.
- [x] Add pure wake-intent parser, bounded audio segmenter and WAV encoder; test in Node without browser mocks.
- [x] Add AudioWorklet and microphone lifecycle, opt-in controls and action speech. Keep tap-to-talk available when hands-free is off.
- [x] Test Python and JavaScript suites, local speech with synthetic utterances, browser layout and opt-in state.
- [x] Write final audit distinguishing automated evidence, previous live checks, and untested hardware/phone behavior.

## Review outcome
Fixed stale session speech, follow-up expiry during transcription, and microphone startup generation races. Added a controlled browser-API test double for the permission race without capturing microphone audio. Final suites: 19 Python tests and 11 JavaScript tests passed. Synthetic wake transcript preserved through the live endpoint. See docs/audit-2026-12-07.md for the full audit.

## Validation limits
No physical phone is connected. Do not claim a live microphone/wake-word accuracy benchmark from synthetic audio. Existing local service is not responding at the start of this turn; re-check and restart only Aga after changes.
