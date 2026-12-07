# Agamemnon · Aga

A local Windows assistant you can talk to from your desktop or phone. No paid APIs, hosting, subscription, or cloud inference. This is a first working release, not unrestricted autonomous desktop control.

## Start

On this PC, dependencies are installed in `.venv`. Double-click **Start Aga.cmd** or run `./start.ps1` in PowerShell. Keep the terminal and Ollama running. The launcher opens the browser and pairs it automatically. Other browsers need the token printed in the terminal.

If Aga is already running, the launcher opens that instance. To stop a background instance, run `./stop.ps1`. Stop the desktop instance before starting `./start.ps1 -Lan` on the same port.

For a fresh install (Python 3.11+ and Ollama required):

```powershell
./setup.ps1
ollama pull qwen3:4b
./start.ps1
```

The speech model downloads once (roughly 150 MB). The existing qwen3:4b model is about 2.5 GB. After setup, inference runs offline on the PC. Electricity, hardware and internet access are your existing costs. The libraries and selected models are open source; their licenses remain with their respective authors.

## Use Aga

- Type a request, or tap the microphone, speak, and tap it again. Review the transcript, then send.
- For hands-free use, click **Enable hands-free** and allow microphone access. Say **“Hey Aga, open Notepad.”** Aga sends recognized requests automatically in this mode. Ordinary speech without the wake phrase is ignored unless you just said “Hey Aga” and are within its eight-second follow-up window.
- Aga speaks the pending action. Review its details, then say **“Hey Aga, allow once”** or **“Hey Aga, decline action.”** An approval is accepted only for the action that was pending when you began speaking. **“Hey Aga, cancel”** stops the current task; **“Hey Aga, stop listening”** switches off the microphone. The on-screen **Stop** button does both.
- Hands-free turns off when you leave the browser tab, disconnect, or reload. It is off by default. Keep this tab visible. Background operation and phone lock-screen listening are not supported.
- Try “What windows are open?”, “Find my recent PDF files”, “Summarize [a path Aga found]”, or “Open Notepad”.
- Aga can take several tool steps per request. Tool results are visible in the conversation.
- Desktop changes show an **Allow once / Decline** card. Read its exact arguments, including the target window. Aga focuses and verifies that target immediately before typing, scrolling or navigation keys. It stops if the window is missing, ambiguous or cannot be focused. You still need to place the text cursor in the intended field within that app.
- **Stop** invalidates pending actions and stops the next step. It cannot undo a completed action or interrupt an input already delivered to Windows. An in-progress model request may finish in the background; its result is discarded.
- **Speak replies** uses only a speech voice your browser identifies as local. Availability depends on installed OS voices. No browser/cloud speech-recognition service is used.

## Phone access on the same Wi-Fi

```powershell
./start.ps1 -Lan
```

This generates a private certificate authority and an HTTPS server certificate under `.aga/certificates`, prints your PC's network addresses, and binds the server to the local network. It does not open firewall ports or configure router forwarding. If Windows prompts, allow access only on your private network.

1. Transfer **only** `.aga/certificates/aga-root-ca.crt` to your phone using your own local file-transfer method. Never transfer `ca-key.pem` or `server-key.pem`.
2. Install that certificate as a trusted CA on your own device. On Android, search Settings for “Install a certificate” → CA certificate. On iPhone, open the certificate, install the downloaded profile, then enable trust under Settings → General → About → Certificate Trust Settings. Exact labels vary by OS version.
3. Open the `https://<PC-IP>:8765` address printed by the launcher. Pair with the token from the terminal. Your phone's browser microphone requires a **trusted** HTTPS connection; merely bypassing a warning may not enable it.
4. Keep the PC awake and Ollama running. If the PC IP changes, restart `-Lan` to issue a new server certificate. The CA stays the same.

You can upload an audio recording from Connection & devices if live recording is unavailable. Access away from home is not configured in this release. Do not expose this port to the internet; use a separately configured private VPN if you extend it. Remove the Aga CA from your phone when no longer needed. CA and token files grant access: keep `.aga` private.

## Capabilities and limits

Implemented: local-model conversation; up to ten reasoning/tool rounds; list/focus windows; launch Notepad, Calculator, Explorer or the default browser; type text; scroll; allowed media/navigation keys; search approved folders; read UTF-8 text, Markdown, CSV and text-based PDFs; local transcription; opt-in hands-free browser voice; responsive phone UI; pairing; approvals; cancellation.

Not implemented: system-wide/background “Hey Aga” listening, arbitrary GUI clicking or screen understanding, general browser automation, sending email, file deletion, background phone listening, persistent conversation memory, internet remote access. Scanned PDFs need OCR, which is not included. Tool execution verifies window focus and reports API results; it cannot prove arbitrary applications accepted pasted text. Typing puts the requested text on your clipboard. Protected/admin windows may reject automation.

Hands-free uses browser audio capture, an energy/silence detector and local Whisper transcription. It is **not** a trained low-power wake-word model: speech segments are sent to your own PC for transcription before checking the wake phrase. Audio is not saved. Noise, music, accents and speaker playback can cause missed or mistaken recognition. There is no speaker verification, so another nearby person can issue requests or speak approval phrases while it is enabled. Capture pauses while Aga speaks. Utterances are limited to 15 seconds, with 900 ms of silence ending a phrase. Real microphone accuracy and physical-phone behavior still need user testing.

This is a single-owner service. Every paired device shares the same authority; session IDs separate conversation context, not user accounts. No conversation or recording is persisted; audio is decoded in memory and discarded after transcription. Sessions vanish when the server stops. File reads are limited to configured folders and approved extensions; hidden files are blocked. Model output is validated and cannot become arbitrary shell commands.

## Configure

Set before launching:

```powershell
$env:AGA_MODEL = 'qwen3:4b'
$env:AGA_FOLDERS = 'C:\Users\owais\Downloads;C:\Users\owais\Documents'
./start.ps1
```

Default folders are your Windows user's Downloads and Documents. Restrict these to specific folders if desired. `AGA_TOKEN` can override the generated token when running the server factory directly; the launcher uses `.aga/token`. Delete `.aga/token` while Aga is stopped to generate a new pairing token and revoke existing browsers.

## Development

```powershell
./.venv/Scripts/python.exe -m pytest -q
node --test tests/handsfree.test.js tests/listener.test.js
./.venv/Scripts/python.exe -m uvicorn aga.server:create_app --factory --host 127.0.0.1 --port 8765
```

`aga/engine.py` owns the tool loop and approval lifecycle; `tools.py` owns validated Windows/file tools; `server.py` handles authenticated APIs; `voice.py` handles local transcription. `web/` is a dependency-free responsive client. Model requests use Ollama's local [chat/tool API](https://docs.ollama.com/capabilities/tool-calling). Speech uses [faster-whisper](https://github.com/SYSTRAN/faster-whisper); desktop input uses [PyAutoGUI](https://pyautogui.readthedocs.io/).

`web/handsfree.js` contains the tested wake-phrase policy, PCM segmenter and WAV encoder. `listener.js` owns the opt-in microphone lifecycle; `pcm-worklet.js` supplies PCM without a cloud speech service.

`./scripts/verify_voice.ps1` generates a synthetic Windows speech recording and checks that the installed Whisper model preserves the wake phrase. This integration test skips on machines without the local fixture and model; it does not test a physical microphone.
