<div align="center">

# A G A M E M N O N

`A G A  /  P E R S O N A L  I N T E L L I G E N C E`

### Intelligence without rent.

**Your machine. Your models. Your intelligence.**

An open-source, local-first AI agent that lives on your desktop.
Built for speed, privacy, model freedom and personal autonomy.

<br/>

![Cost](https://img.shields.io/badge/MANDATORY_COST-$0-000000?style=for-the-badge)
![Platform](https://img.shields.io/badge/PLATFORM-WINDOWS-000000?style=for-the-badge)
![Inference](https://img.shields.io/badge/INFERENCE-LOCAL-000000?style=for-the-badge)
![Status](https://img.shields.io/badge/STATUS-EARLY_RELEASE-000000?style=for-the-badge)

<br/>

[Getting Started](#-getting-started) ·
[Capabilities](#-capabilities) ·
[Architecture](#-architecture) ·
[Roadmap](#-roadmap) ·
[Contribute](#-contributing)

<br/>

```text
  > AGAMEMNON
  > LOCAL RUNTIME ONLINE
  > AWAITING YOUR COMMAND_
```

</div>

---

> [!NOTE]
> Agamemnon is under active development. The first working
> release is available. BYOK inference, persistent memory
> and advanced autonomy are currently roadmap features.

## 01 / The Idea

**What if your AI assistant actually belonged to you?**

Not a subscription. Not another cloud-dependent chatbot.
Not another interface sitting on top of someone else's API.

Agamemnon is being built as a personal intelligence layer
for your computer, capable of understanding your environment,
interacting with applications, executing tasks and eventually
working autonomously.

All without mandatory recurring costs.

<table>
<tr>
<td width="50%">

### $0 Mandatory Cost

No required subscriptions, API bills or external hosting.
Run everything on your own hardware.

</td>
<td width="50%">

### Local First

Your computer is the infrastructure.
Your conversations stay on your machine in local mode.

</td>
</tr>
<tr>
<td width="50%">

### Model Freedom

Use local models today. Bring your own API keys
through the planned inference gateway.

</td>
<td width="50%">

### Performance First

Designed to become fast, lightweight and responsive
on everyday consumer hardware.

</td>
</tr>
<tr>
<td width="50%">

### Open Infrastructure

Built on established open-source technologies
instead of proprietary infrastructure.

</td>
<td width="50%">

### Controlled Autonomy

Your assistant can take action.
You decide what it is allowed to do.

</td>
</tr>
</table>

---

## 02 / Capabilities

### What Aga can do today

| Capability | Availability |
|:---|:---:|
| Local AI conversations | 🟢 |
| Multi-step reasoning and tool execution | 🟢 |
| Offline speech recognition | 🟢 |
| Local voice responses | 🟢 |
| Windows application launching | 🟢 |
| Window detection and focus verification | 🟢 |
| Keyboard, scrolling and media controls | 🟢 |
| Local file discovery | 🟢 |
| PDF, CSV, Markdown and text understanding | 🟢 |
| Desktop and mobile browser interface | 🟢 |
| Secure local network connectivity | 🟢 |
| Device authentication | 🟢 |
| Human approval and cancellation | 🟢 |
| Bring your own API key | ⚪ |
| Persistent personal memory | ⚪ |
| Visual computer understanding | ⚪ |
| Always-on autonomous execution | ⚪ |
| MCP and community plugins | ⚪ |

`🟢 Implemented` &nbsp; `⚪ Planned`

### Talk to your computer.

```text
YOU  > What windows are currently open?

AGA  > Inspecting your desktop...
       [Lists available windows]
```

```text
YOU  > Find my recent PDF files.

AGA  > Searching approved directories...
       [Returns matching documents]
```

```text
YOU  > Open Notepad.

AGA  > Desktop action requested.
       [ Allow once ]  [ Decline ]
```

*Illustrative interaction examples.*

Aga supports up to ten reasoning and tool-execution
rounds per request.

---

## 03 / Architecture

### Current runtime

```mermaid
flowchart TD
    U["YOU"] --> UI["Desktop / Mobile Interface"]
    UI --> API["Authenticated FastAPI Server"]
    API --> AGA["AGAMEMNON CORE"]

    AGA --> LLM["Ollama · Qwen3"]
    AGA --> V["Local Speech Recognition"]
    AGA --> P["Permission Engine"]

    P --> W["Windows Tools"]
    P --> F["File System"]

    classDef core fill:#111111,color:#ffffff,stroke:#777777
    class AGA core
```

### Two inference modes. One assistant.

<table>
<tr>
<td width="50%" align="center">

### LOCAL

`AVAILABLE`

**Your hardware. Your inference.**

Ollama · Qwen3

- Offline operation
- No inference fees
- Local processing
- Configurable models

</td>
<td width="50%" align="center">

### BYOK

`PLANNED`

**Your provider. Your API key.**

Groq · Gemini · OpenRouter

- Optional cloud inference
- Provider independence
- Faster remote models
- Configurable cost limits

</td>
</tr>
</table>

<details>
<summary><b>Explore the future architecture</b></summary>

<br/>

```mermaid
flowchart TD
    U["Desktop · Mobile · Voice · CLI"]
    U --> A["AGAMEMNON RUNTIME"]

    A --> R["Intent Router"]
    A --> M["Persistent Memory"]
    A --> S["Task Scheduler"]

    R --> I["Inference Gateway"]
    R --> D["Direct Command Execution"]

    I --> L["Local Inference"]
    I --> C["BYOK Inference"]

    L --> O["Ollama"]
    L --> LL["llama.cpp"]

    C --> G["Groq"]
    C --> GE["Gemini"]
    C --> OR["OpenRouter"]
    C --> OA["OpenAI Compatible"]

    A --> P["Permission Engine"]

    P --> W["Computer Use"]
    P --> B["Browser Automation"]
    P --> F["File System"]
    P --> MCP["MCP / Plugins"]

    classDef core fill:#111111,color:#ffffff,stroke:#777777
    class A core
```

This diagram represents the intended architecture.
Not all components are currently implemented.

</details>

---

## 04 / Getting Started

> [!TIP]
> Already have Python and Ollama installed?
> You can get started with three commands.

### Quick Start

```powershell
./setup.ps1
ollama pull qwen3:4b
./start.ps1
```

That's it. Aga opens in your browser.

Keep Ollama and the Aga server running.

<details>
<summary><b>System requirements</b></summary>

<br/>

| Requirement | Details |
|:---|:---|
| Operating system | Windows |
| Python | 3.11 or newer |
| Inference runtime | Ollama |
| GPU | Recommended, not mandatory |
| Microphone | Optional |
| Default LLM storage | Approximately 2.5 GB |
| Speech model storage | Approximately 150 MB |

Download Ollama from [ollama.com](https://ollama.com).

An internet connection is required for initial dependency
and model downloads. Local inference can operate offline
after setup.

</details>

<details>
<summary><b>Launch and stop Aga</b></summary>

<br/>

Double-click:

```text
Start Aga.cmd
```

Or launch manually:

```powershell
./start.ps1
```

The launcher opens the browser and pairs it automatically.
Other browsers require the token printed in the terminal.

Stop the running instance:

```powershell
./stop.ps1
```

</details>

<details>
<summary><b>Configuration</b></summary>

<br/>

```powershell
$env:AGA_MODEL = 'qwen3:4b'

$env:AGA_FOLDERS = "$env:USERPROFILE\Downloads;$env:USERPROFILE\Documents"

./start.ps1
```

| Variable | Description |
|:---|:---|
| `AGA_MODEL` | Select the local Ollama model |
| `AGA_FOLDERS` | Restrict accessible directories |
| `AGA_TOKEN` | Token override for direct server factory use |

The default accessible folders are Downloads and Documents.

The launcher stores its token in `.aga/token`.

Stop Aga and delete this file to generate a new token
and revoke existing browser access.

</details>

---

## 05 / Your AI. Across Your Devices.

<div align="center">

```text
        ┌─────────────────────┐
        │    YOUR COMPUTER    │
        │                     │
        │    AGAMEMNON CORE   │
        │   LOCAL INFERENCE   │
        └──────────┬──────────┘
                   │
              SECURE LAN
                   │
        ┌──────────┴──────────┐
        │                     │
   ┌────┴────┐          ┌─────┴────┐
   │ DESKTOP │          │  MOBILE  │
   │ BROWSER │          │  BROWSER │
   └─────────┘          └──────────┘
```

**One runtime. Multiple devices. No external hosting.**

</div>

Your computer acts as your personal AI server.

Access Aga from your phone while connected to the
same local network.

```powershell
./stop.ps1
./start.ps1 -Lan
```

<details>
<summary><b>Connect your phone</b></summary>

<br/>

1. Start Aga in LAN mode.
2. Transfer only `.aga/certificates/aga-root-ca.crt`
   to your phone.
3. Install it as a trusted CA.
4. Open the HTTPS address printed by the launcher.
5. Enter the pairing token.
6. Keep your computer awake and Ollama running.

**Android:** Search Settings for Install a certificate,
then select CA certificate.

**iOS:** Install the downloaded profile and enable trust
under General > About > Certificate Trust Settings.

Trusted HTTPS is required for browser microphone access.

If recording is unavailable, upload an audio recording
through Connection & devices.

Restart LAN mode if your computer's IP address changes.

</details>

> [!WARNING]
> Never expose Aga's port directly to the internet.
> Never share private certificate keys or pairing tokens.
> Allow firewall access only on trusted private networks.
> Remove the Aga CA from your phone when no longer needed.
> Remote internet access is not currently implemented.

---

## 06 / Built for Speed

**The best AI assistant is the one you don't have to wait for.**

Aga's performance strategy is to use the smallest amount
of computation necessary to complete a task.

```mermaid
flowchart LR
    A["User Request"] --> B{"Simple Intent?"}
    B -->|Yes| C["Direct Tool Path"]
    B -->|No| D["LLM Reasoning"]
    C --> E["Permission Check"]
    D --> E
    E --> F["Execute"]
```

*Planned optimized execution pipeline.*

Opening Calculator should not require thousands of
tokens of reasoning.

Complex workflows should receive the intelligence
they actually need.

### Performance targets

| Metric | Engineering Target |
|:---|---:|
| Idle runtime memory, excluding models | < 300 MB |
| Simple intent classification | < 100 ms |
| Local tool dispatch | < 200 ms |
| Warm inference first token | < 1 s |
| Short voice transcription | < 1 s |
| Simple command completion | < 2 s |
| Mandatory recurring software cost | $0 |

> [!IMPORTANT]
> These are proposed engineering targets, not measured
> benchmark results. Actual performance depends on
> hardware, models and runtime configuration.

<details>
<summary><b>Performance engineering strategy</b></summary>

<br/>

- Lightweight intent routing
- Direct execution for deterministic commands
- GPU-accelerated inference
- GPU-accelerated speech recognition
- Quantized model execution
- Model warmup and preloading
- Streaming responses
- Context compression
- Intelligent caching
- Parallel independent tool execution
- Adaptive model routing
- Hardware-aware resource scheduling

</details>

---

## 07 / Technology

<div align="center">

![Python](https://img.shields.io/badge/Python-111111?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-111111?style=for-the-badge&logo=fastapi&logoColor=white)
![Ollama](https://img.shields.io/badge/Ollama-111111?style=for-the-badge&logo=ollama&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-111111?style=for-the-badge&logo=javascript&logoColor=white)
![HTML](https://img.shields.io/badge/HTML-111111?style=for-the-badge&logo=html5&logoColor=white)

</div>

### Current stack

| Layer | Technology |
|:---|:---|
| Agent runtime | Python |
| Backend | FastAPI |
| Inference | Ollama |
| Default model | Qwen3 4B |
| Speech recognition | faster-whisper |
| Desktop interaction | PyAutoGUI / Windows APIs |
| Frontend | HTML, CSS, JavaScript |
| Networking | Authenticated HTTP / HTTPS |
| Testing | pytest |

<details>
<summary><b>Proposed open-source integrations</b></summary>

<br/>

| Technology | Purpose |
|:---|:---|
| llama.cpp | Optimized local inference |
| openWakeWord | Offline wake-word detection |
| Piper | Local speech synthesis |
| SQLite | Persistent memory |
| SQLite FTS5 | Full-text retrieval |
| sqlite-vec | Semantic retrieval |
| ONNX Runtime | Lightweight inference |
| pywinauto | Native Windows automation |
| Playwright | Browser automation |
| MCP SDK | Extensible tool ecosystem |

All proposed integrations are subject to compatibility,
security, licensing and performance evaluation.

</details>

---

## 08 / Roadmap

```mermaid
flowchart LR
    A["01 Foundation"] --> B["02 Speed"]
    B --> C["03 Model Freedom"]
    C --> D["04 Memory"]
    D --> E["05 Computer Use"]
    E --> F["06 Autonomy"]
    F --> G["07 Ecosystem"]

    style A fill:#238636,color:#ffffff,stroke:#238636
```

| Phase | Focus | Status |
|:---:|:---|:---:|
| 01 | Core foundation | 🟢 Implemented |
| 02 | Performance engineering | ⚪ Planned |
| 03 | Multi-provider inference | ⚪ Planned |
| 04 | Personal intelligence | ⚪ Planned |
| 05 | Advanced computer use | ⚪ Planned |
| 06 | Always-on autonomy | ⚪ Planned |
| 07 | Open ecosystem | ⚪ Planned |

<details>
<summary><b>01 — Foundation</b></summary>

- [x] Local inference
- [x] Conversational interface
- [x] Multi-step tool execution
- [x] Windows application controls
- [x] Offline transcription
- [x] Local voice output
- [x] Document understanding
- [x] Mobile-responsive interface
- [x] Secure LAN connectivity
- [x] Device pairing
- [x] Approval and cancellation

</details>

<details>
<summary><b>02 — Performance Engineering</b></summary>

- [ ] Reproducible performance benchmarks
- [ ] Lightweight intent router
- [ ] Direct command execution
- [ ] Streaming inference
- [ ] GPU acceleration
- [ ] Model preloading
- [ ] Intelligent caching
- [ ] Context compression
- [ ] Parallel tool execution
- [ ] Resource-aware scheduling
- [ ] End-to-end voice optimization

</details>

<details>
<summary><b>03 — Model Freedom</b></summary>

- [ ] Unified inference gateway
- [ ] Bring your own API key
- [ ] Secure credential storage
- [ ] Groq integration
- [ ] Gemini integration
- [ ] OpenRouter integration
- [ ] OpenAI-compatible endpoints
- [ ] llama.cpp integration
- [ ] Automatic model routing
- [ ] Local inference fallback
- [ ] Cost monitoring and limits

</details>

<details>
<summary><b>04 — Personal Intelligence</b></summary>

- [ ] Persistent local memory
- [ ] Semantic retrieval
- [ ] User preferences
- [ ] Context-aware conversations
- [ ] Local knowledge bases
- [ ] Project awareness
- [ ] Memory inspection and deletion
- [ ] Personalized workflows

</details>

<details>
<summary><b>05 — Computer-Use Intelligence</b></summary>

- [ ] Screen understanding
- [ ] Visual element recognition
- [ ] Windows accessibility integration
- [ ] Browser automation
- [ ] Intelligent file management
- [ ] Application integrations
- [ ] Multi-step desktop workflows
- [ ] Execution verification
- [ ] Granular permissions

</details>

<details>
<summary><b>06 — Always-On Autonomy</b></summary>

- [ ] Offline wake-word detection
- [ ] Background agent runtime
- [ ] Persistent task queues
- [ ] Scheduled workflows
- [ ] Proactive assistance
- [ ] Autonomous task execution
- [ ] Task checkpoints
- [ ] Crash recovery
- [ ] Execution logs
- [ ] Resource limits
- [ ] Configurable autonomy levels

</details>

<details>
<summary><b>07 — Open Ecosystem</b></summary>

- [ ] MCP integration
- [ ] Community tools
- [ ] Custom agent skills
- [ ] Plugin architecture
- [ ] Developer SDK
- [ ] Native desktop application
- [ ] Native Android companion
- [ ] Secure remote connectivity
- [ ] Linux support
- [ ] macOS support

</details>

---

## 09 / Security & Privacy

**Autonomy without accountability is not autonomy worth having.**

Aga currently uses:

- Token-based authentication.
- HTTPS for LAN connections.
- Explicit approval for desktop changes.
- Validated tool arguments.
- Restricted filesystem access.
- Window focus verification.
- Action cancellation.
- No arbitrary shell execution from model output.
- No persistent conversation or recording storage.

<details>
<summary><b>Security model and limitations</b></summary>

<br/>

Aga is a single-owner service. All paired devices share
the same authority.

Conversation sessions separate context, not user accounts.

Desktop actions display their exact arguments before
execution. Aga verifies the target window, but users
must position the cursor in the intended field.

The Stop control invalidates pending actions but cannot
undo completed actions or interrupt input already
delivered to Windows.

An in-progress model request may finish in the background.
Its result is discarded.

Audio is decoded in memory and discarded after
transcription.

Keep the `.aga` directory private. Never distribute
`ca-key.pem`, `server-key.pem` or pairing tokens.

</details>

<details>
<summary><b>Current limitations</b></summary>

<br/>

The current release does not support:

- Always-on wake-word detection
- Arbitrary GUI clicking
- Visual screen understanding
- General browser automation
- Email sending
- File deletion
- Persistent conversation memory
- Background phone listening
- Internet-based remote access
- BYOK inference
- OCR for scanned PDFs

Typing uses the system clipboard.

Protected or administrator-level windows may reject
automation.

Aga verifies window focus and reports tool API results,
but cannot guarantee that every application accepted
the delivered input.

Local voice output requires a browser voice identified
as local. Availability depends on installed OS voices.

</details>

---

## 10 / Development

<details>
<summary><b>Project structure</b></summary>

<br/>

```text
Agamemnon/
│
├── aga/
│   ├── engine.py
│   ├── tools.py
│   ├── server.py
│   └── voice.py
│
├── web/
│
├── .aga/          # Private runtime data
├── .venv/         # Local environment
│
├── setup.ps1
├── start.ps1
├── stop.ps1
├── Start Aga.cmd
│
└── README.md
```

</details>

<details>
<summary><b>Run tests</b></summary>

<br/>

```powershell
./.venv/Scripts/python.exe -m pytest -q
```

</details>

<details>
<summary><b>Start development server</b></summary>

<br/>

```powershell
./.venv/Scripts/python.exe -m uvicorn aga.server:create_app --factory --host 127.0.0.1 --port 8765
```

</details>

---

## 11 / Contributing

Agamemnon is intended to become a community-built
personal AI infrastructure project.

Whether you're interested in AI inference, systems
engineering, automation, security or interface design,
there is something to build.

| Area | Contribution Opportunities |
|:---|:---|
| AI / ML | Model routing, quantization, inference |
| Systems | Performance, concurrency, resource management |
| Automation | Windows APIs, computer-use tools |
| Security | Permissions, authentication, isolation |
| Frontend | Interface, accessibility, responsiveness |
| Developer tools | Plugins, SDKs, MCP |
| Documentation | Tutorials, guides, benchmarks |

Fork the repository, create a feature branch,
add relevant tests and submit a pull request.

Never commit private certificates, tokens, API keys,
recordings or personal runtime data.

---

## 12 / Acknowledgements

Built on the shoulders of open-source projects:

[Ollama](https://github.com/ollama/ollama) ·
[Qwen](https://github.com/QwenLM/Qwen3) ·
[faster-whisper](https://github.com/SYSTRAN/faster-whisper) ·
[FastAPI](https://github.com/fastapi/fastapi) ·
[PyAutoGUI](https://github.com/asweigart/pyautogui) ·
[pytest](https://github.com/pytest-dev/pytest)

Third-party libraries and models retain their
respective licenses.

## License

Project license pending selection and publication.

Local operation has no mandatory inference or hosting
fees, but requires hardware and electricity.
Optional external API providers may charge usage fees.

---

<div align="center">

<br/>

# A G A

### THE FUTURE OF PERSONAL AI IS PERSONAL.

Fast enough to feel native.

Private enough to trust.

Open enough to make your own.

<br/>

**If you believe intelligence should be accessible,
consider starring this repository.**

<br/>

`BUILT FOR HUMANS. POWERED BY OPEN SOURCE.`

<br/>

[Back to top ↑](#a-g-a-m-e-m-n-o-n)

</div>
