# Agamemnon (Aga)

A free, local Windows assistant with a responsive phone client. The user authorized starting the build after choosing the local desktop engine architecture. Python/FastAPI serves the client and a bounded Ollama tool loop. Use the already installed qwen3:4b model. Faster Whisper handles audio locally; model files require a one-time download. A lightweight browser client avoids an unnecessary frontend build dependency.

The engine observes available windows, searches approved folders and reads text/PDF files. It proposes desktop mutations for explicit approval, executes approved operations, feeds results back to the model and continues. There is no arbitrary shell tool. Treat file contents as untrusted data. Conversations are in memory, separated by session, with bounded steps and cancellation. A random pairing token protects every API route. Localhost is default; phone access uses an explicitly configured LAN bind and trusted TLS certificate. Never expose the server publicly.

First release: tap-to-talk, local-model conversation, file search/reading, Windows app launch, window switching, typing, scrolling, volume, action review and cancellation. Always-on wake-word detection and reliable visual GUI navigation are future work; do not label them implemented. Browser audio output uses only voices marked local by the browser.

Second increment: opt-in hands-free browser mode with local speech segmentation and Whisper-based wake-phrase detection. It accepts anchored “Hey Aga” and “Hey Agamemnon”, bounded follow-up commands, and exact voice approval/cancellation phrases. It switches off when the page is hidden and does not implement a system-wide background wake listener. Local speech output pauses capture to reduce feedback. Aborted and step-limited engine runs clear queued tools and reset model context so no stale action carries into another request.

Alternatives: cloud models violate the zero API cost requirement; a native phone app adds unnecessary installation work. All inference stays on the PC. Browser microphone on a phone needs HTTPS, so document certificate setup and provide audio-file upload as a fallback.
