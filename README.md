# THE LAST ALIBI

<p align="center">
  <img src="./src/assets/images/school_night_rain_1795944704194.jpg" alt="The Last Alibi - School at Night in Rain" width="100%" style="border-radius: 12px; max-height: 400px; object-fit: cover;" />
</p>

<p align="center">
  <strong>"Every Story Has a Glitch."</strong><br>
  <em>FALLEN HORIZON 2026 · Game Development Track · Theme: Something Feels Off</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-19.0.1-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/Phaser-3.88%2B-e96721?logo=phaser&logoColor=white" alt="Phaser 3" />
  <img src="https://img.shields.io/badge/TypeScript-5.x%20%2F%207.x-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-v4.0-38B2AC?logo=tailwindcss&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Google_Gemini-gemini--4--hydrogen-4285F4?logo=googlegemini&logoColor=white" alt="Google Gemini" />
  <img src="https://img.shields.io/badge/Backend-Express%20%2B%20Node.js-339933?logo=node.js&logoColor=white" alt="Express" />
  <img src="https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite&logoColor=white" alt="Vite" />
  <img src="https://img.shields.io/badge/State-Zustand%205-443e38" alt="Zustand" />
  <img src="https://img.shields.io/badge/License-MIT-green.svg" alt="License" />
</p>

---

## 🔍 Overview

**THE LAST ALIBI** is a noir 2D pixel-art detective mystery adventure set in an elite technology academy. It seamlessly blends classic top-down RPG exploration (built with **Phaser 3**) and modern web UI (built with **React 19**, **Tailwind CSS v4**, and **Framer Motion**), powered by live conversational AI via **Google Gemini** (`gemini-4-hydrogen`).

Investigate a crime where digital logs lie, memories glitch, and everyone holds a secret. Question suspects using natural language or structured evidence presentation, piece together forensic clues, unmask deterministic contradictions, reconstruct corrupted memory fragments, and file your Final Accusation.

> [!NOTE]
> **Deterministic Offline Fallback:** If no `GEMINI_API_KEY` is provided, or during network failure, the game automatically switches to an internal scripted deterministic deduction engine (`src/data/scriptedAI.ts`). The game remains 100% playable and completable offline!

---

## 📜 The Mystery Premise

On Friday at **5:47 PM**, the experimental neural AI prototype **NEXUS** vanished from the academy's sealed Science Laboratory.

- Four students and staff members were on campus during the critical **5:00 PM – 5:47 PM** window.
- The heavy magnetic lab door was found forced inward, yet digital badge readers logged an unlock at 5:32 PM using an enrolled card.
- At 5:15 PM, an emergency breaker tripped; yet battery backups preserved camera power until Camera #3 was abruptly disconnected at 5:40 PM.
- None of the suspects admit entering the laboratory during the crime window—yet their physical trails, deleted files, and badge timestamps tell a conflicting story.

---

## 👥 The Suspects Dossier

| Suspect | Role | Location | Claimed Alibi (5:00–5:47 PM) | Motive & Hidden Truth |
| :--- | :--- | :--- | :--- | :--- |
| **Alex Morgan** | Senior Systems Programmer | **Computer Lab** (Terminal #04) | Claims continuous coding at Terminal #04 from 4:45 PM to 5:38 PM. | Resented NEXUS stealing his project's spotlight; lost his backup RFID card (#4092) earlier in the hallway. |
| **Sarah Williams** | Ethics & Data Research Lead | **School Library** (Archive Desk) | Claims unbroken study at the library table from 4:55 PM to 5:50 PM. | Discovered NEXUS was scraping confidential student medical/counseling data; deleted audit file to protect Emma. |
| **Ryan Cooper** | Laboratory Technician | **Security Control Room** | Claims he was trapped repairing Junction B after the 5:15 PM power spike killed CCTV. | Burdened by debt; took corporate bribe (alias *RC-09*) to extract the hardware core and staged the break-in. |
| **Emma Carter** | Assistant Prototype Developer | **School Rooftop** (HVAC Area) | Claims she fled to the rooftop for air and never entered the lab after 5:00 PM. | Executed the 5:00 PM calibration, discovered NEXUS's rogue ingestion, and hid the software decryption key on the roof. |

---

## 🎮 Key Features & Gameplay Mechanics

### 1. 2D Top-Down Exploration (Phaser 3)
- Real-time top-down detective movement across 6 interconnected academy zones.
- Interactive glowing hotspot markers (`E` / Space / Click) for inspecting physical, digital, and document clues.
- Dynamic visual effects: noir darkness overlay, warm amber light cones, animated rain droplets on the rooftop, and camera screen shakes.
- Mini-map with quick-travel navigation to previously discovered rooms.
- Touch D-Pad & on-screen inspect button toggleable for touch/mobile devices.

### 2. Live AI Interrogation (Google Gemini)
- Question suspects with free-form natural language queries or targeted evidence presentations.
- Powered by Google Gemini (`gemini-4-hydrogen`) with strict canonical knowledge boundary protection (suspects only know what canonical lore dictates and respond in character).
- Dynamic emotional states: **Composed**, **Guarded**, **Nervous**, and **Cornered**.
- Suspect suspicion meter updates dynamically with every interaction.
- Expose lies by presenting contradictory physical evidence to trigger cinematic **Contradiction Detected** alerts.

### 3. ECHO — AI Forensic Assistant
- Retro CRT-terminal companion embedded into your detective PDA.
- Ask ECHO for case guidance, timeline analysis, and forensic summaries.
- **Zero-Spoiler Guarantee:** ECHO only analyzes clues you have already collected. If you are stuck, ECHO suggests unexplored rooms without spoiling the culprit.

### 4. Interactive Clue & Evidence Notebook
- 14 unique forensic clues across 4 categories:
  - 🔬 **Physical** (Snapped lock, empty casing, copper tape, pager slip)
  - 💻 **Digital** (Terminal build logs, deleted audit PDF, diagnostic test run)
  - 🛡️ **Security** (RFID badge reader logs, CCTV console override, UPS power telemetry)
  - 📄 **Document** (Library sign-in ledger, maintenance work orders, handwritten warning note)
- **Forensic Deductions:** Link pairs of related clues to unlock breakthroughs and advance the investigation.

### 5. Timeline Reconstruction & Contradictions
- Interactive chronological timeline tracking events from 4:40 PM to 5:47 PM.
- Anchor events highlight critical crime-scene milestones.
- Reveal 4 deterministic contradictions by presenting matching evidence directly to the lying suspect.

### 6. Corrupted Memory Fragments
- Reconstruct 3 corrupted visual memory flashbacks (`Fragment I: Calibration Glitch`, `Fragment II: Switched Badge`, `Fragment III: Rooftop Rendezvous`).
- Connect trigger and reconstruction clues to clean noise, repair CRT static, and expose the underlying truth.

### 7. Three Distinct Endings
- 🏆 **Ending I: Case Solved (`TRUE_DETECTIVE`)** — Accuse the true thief with corroborating evidence.
- ❌ **Ending II: Case Unresolved (`FALSE_ACCUSATION`)** — Wrongly convict an innocent student based on circumstantial evidence.
- 🌟 **Ending III: The Hidden Truth (`THE_HIDDEN_TRUTH`)** — 100% completion: uncover all 14 clues, all 4 contradictions, and all 3 memory fragments to expose both the physical hardware theft and the corporate espionage syndicate.

---

## 🗺️ Academy Map: Six Connected Locations

```
                     [ 3F Rooftop ]
                     (Emma Carter)
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
[ Science Lab ] ─── [ Main Corridor ] ─── [ Computer Lab ]
(Ground Zero)        (Central Hub)         (Alex Morgan)
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
[ Security Room ] ─────────┘             [ School Library ]
 (Ryan Cooper)                            (Sarah Williams)
```

1. **Science Laboratory (2F West Wing):** Sealed room where NEXUS vanished. Snapped door lock, empty casing, diagnostic logs.
2. **Main Corridor (2F Central Hub):** Connecting hallway with tall gothic windows, lockers, ventilation grates, and dropped notes.
3. **Computer Lab (2F North Wing):** Terminal #04, active compiler logs, Alex Morgan's coding station.
4. **School Library (2F East Wing):** Mahogany book stacks, sign-in ledger, archive terminal with deleted ethics audit.
5. **Security Control Room (1F Basement):** CCTV consoles, breaker switch B, manual command audit logs.
6. **School Rooftop (3F Access):** Pouring rain, HVAC ductwork, service water tank, black-market courier drop point.

---

## 🕹️ Controls Guide

| Control | Keyboard / Mouse | Mobile / Touch Screen |
| :--- | :--- | :--- |
| **Movement** | `W / A / S / D` or `Arrow Keys` | On-screen Virtual D-Pad (enable in Settings) |
| **Interact / Inspect** | `E` or `Space` | Tap on-screen `INSPECT` button or tap hotspot |
| **Examine Hotspots** | `Left Click` on glowing object | Direct screen tap |
| **Fast Travel** | Click room on Mini-map HUD | Tap room on Mini-map |
| **Open Notebook** | `Click Notebook (N)` icon on HUD | Tap `Notebook` button |
| **Consult ECHO** | `Click ECHO (H)` terminal icon | Tap `ECHO` button |
| **View Timeline** | `Click Timeline (T)` icon | Tap `Timeline` button |
| **Memory Fragments** | `Click Memories (M)` icon | Tap `Memories` button |
| **Settings / Audio** | `Click Gear` icon | Tap `Settings` button |

---

## 🛠️ Architecture & Tech Stack

```mermaid
flowchart TD
    subgraph Client ["Client (Browser)"]
        UI["React 19 UI & Modals\n(Notebook, Suspects, ECHO, Timeline)"]
        Canvas["Phaser 3 Engine\n(Player Movement, Collisions, Lighting, Hotspots)"]
        Store["Zustand Game Store\n(Clues, Deductions, Suspicion, Auto-save)"]
        Audio["Howler.js Sound Engine\n(Noir Synth, Rain, SFX)"]
        
        Canvas <--> Store
        UI <--> Store
        Store --> Audio
    end

    subgraph Server ["Full-Stack Express Server (Node.js / tsx)"]
        API["Express REST API\n(/api/interrogate, /api/echo)"]
        Static["Vite Middleware (Dev) / dist/ (Prod)"]
        Canonical["Mystery Canonical Engine\n(Clues, Deductions, Contradiction Validator)"]
        ScriptedAI["Deterministic Scripted AI Engine\n(Offline Fallback)"]
        GeminiClient["@google/genai SDK\n(gemini-4-hydrogen)"]

        API --> Canonical
        API -->|No Key / Error| ScriptedAI
        API -->|With Key| GeminiClient
    end

    UI -->|HTTP POST| API
```

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion (`motion`), Lucide React icons, Zustand 5.
- **Game Engine:** Phaser 3 (Canvas/WebGL, Arcade Physics, Custom dynamic lighting pipeline, animated rain emitter).
- **Audio:** Howler.js (multi-channel audio manager, procedural ambient loop, interactive chimes, door transitions).
- **Backend:** Node.js, Express 4, TypeScript via `tsx`.
- **AI Integration:** `@google/genai` utilizing the `gemini-4-hydrogen` model with structured JSON Schema output (`responseMimeType: "application/json"`).

---

## 📡 API Reference

### `POST /api/interrogate`
Questions a suspect or presents evidence against their statements.

**Request Body:**
```json
{
  "suspectId": "ryan",
  "message": "Why did the CCTV feed stop at 5:40 PM?",
  "presentedEvidenceId": "ev_07",
  "discoveredEvidenceIds": ["ev_01", "ev_07", "ev_08"],
  "history": [
    { "role": "player", "text": "Were you in the security room?" },
    { "role": "suspect", "text": "Yes, fixing the breakers." }
  ]
}
```

**Response Body:**
```json
{
  "reply": "Wait... that log is an internal maintenance diagnostic, not proof of anything intentional!",
  "mood": "cornered",
  "suspicionDelta": 18,
  "triggeredContradictionId": "con_ryan_cctv",
  "source": "gemini"
}
```

---

### `POST /api/echo`
Analyzes currently collected evidence without revealing unauthorized spoilers.

**Request Body:**
```json
{
  "question": "What is the biggest discrepancy in the security logs?",
  "discoveredEvidenceIds": ["ev_01", "ev_07", "ev_08", "ev_11"],
  "detectedContradictionIds": [],
  "visitedRooms": ["science_lab", "security_room"]
}
```

**Response Body:**
```json
{
  "analysis": "The breaker tripped at 5:15 PM, yet Camera #3 logged a manual shutdown command 25 minutes later. Someone deliberately silenced that feed.",
  "suggestedRoomId": "computer_lab",
  "referencedEvidenceIds": ["ev_07", "ev_08"],
  "potentialContradictions": ["False CCTV Power-Outage Alibi"],
  "source": "gemini"
}
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js:** v20.0.0 or later (or [Bun](https://bun.sh/) / pnpm)
- **npm:** v10+

### 1. Installation
Clone the repository and install dependencies:

```bash
git clone https://github.com/your-username/the-last-alibi.git
cd the-last-alibi
npm install
```

*(Alternatively, use `bun install` or `pnpm install`)*

### 2. Environment Configuration
Create a `.env` file in the root directory (refer to `.env.example`):

```bash
cp .env.example .env
```

Edit `.env`:
```env
# Required for live Gemini AI responses (optional - offline fallback triggers if omitted)
GEMINI_API_KEY="your_actual_gemini_api_key_here"

# Server Port (default: 3000)
PORT=3000
```

> [!TIP]
> You can acquire a free Gemini API key from [Google AI Studio](https://aistudio.google.com/).

### 3. Running in Development
Start the full-stack development environment (Express API + Vite HMR):

```bash
npm run dev
```

Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📦 Building & Production Deployment

### Option A: Unified Full-Stack Node Host (Render, Railway, Fly.io, Cloud Run)

1. Build the production client bundle:
   ```bash
   npm run build
   ```
2. Start the unified production server:
   ```bash
   NODE_ENV=production npm start
   ```
   *Note: In production, Express automatically serves static assets from `dist/` while hosting `/api/*` routes on the same port.*

### Option B: Split Frontend / Backend (Vercel + Render)

- **Backend (Render / Railway):** Deploy the Express server (`server.ts`) with `GEMINI_API_KEY` configured in the hosting environment variables.
- **Frontend (Vercel):** Build using `npm run build` with output directory set to `dist`. Add a `vercel.json` rewrite:
  ```json
  {
    "rewrites": [
      {
        "source": "/api/:path*",
        "destination": "https://your-backend.onrender.com/api/:path*"
      }
    ]
  }
  ```

---

## 📂 Project Directory Structure

```
LAST ALIBI/
├── index.html                   # HTML entry point with retro Google Fonts & metadata
├── package.json                 # Dependencies and execution scripts
├── server.ts                    # Express server, Vite middleware & Gemini API routes
├── tsconfig.json                # TypeScript compiler configuration
├── vite.config.ts               # Vite bundler configuration (Tailwind & asset copy)
├── metadata.json                # Applet configuration for AI Studio
├── .env.example                 # Example environment variables template
│
└── src/
    ├── App.tsx                  # Main React container orchestrating screens & modals
    ├── main.tsx                 # React DOM mount point
    ├── index.css                # Global styles, pixel-art utilities & font families
    │
    ├── assets/
    │   └── images/              # High-resolution concept art & suspect portraits
    │
    ├── audio/
    │   └── soundEngine.ts       # Howler.js audio manager (rain, synth, footsteps, SFX)
    │
    ├── components/              # Interactive Game UI Modals & Screens
    │   ├── AccusationModal.tsx       # Final accusation submission & verdict evaluator
    │   ├── EchoModal.tsx             # ECHO AI forensic terminal dialog
    │   ├── EndingScreen.tsx          # End screens for True Detective, False Accusation & Hidden Truth
    │   ├── EvidenceNotebookModal.tsx # Clue browser & deduction linker
    │   ├── GameHUD.tsx               # In-game HUD, minimap, inventory counters, controls
    │   ├── HowToPlayModal.tsx        # Gameplay tutorial & instructions
    │   ├── InterrogationModal.tsx    # Live suspect dialogue & evidence confront UI
    │   ├── MainMenu.tsx              # Noir animated title screen & save resume
    │   ├── MemoryFragmentsModal.tsx  # CRT memory flashback player & reconstruction
    │   ├── SettingsModal.tsx         # Volume controls, audio toggle & mobile D-pad switch
    │   ├── StoryIntro.tsx            # Case dossier typewriter introduction
    │   ├── SuspectDossierIntro.tsx   # Individual suspect profile view
    │   ├── SuspectsModal.tsx         # Suspect overview & interrogation quick launcher
    │   └── TimelineModal.tsx         # Interactive timeline & contradiction tracker
    │
    ├── data/
    │   ├── assets.ts                 # Image and asset path constants
    │   ├── mysteryCanonical.ts       # Canonical game data: suspects, 14 clues, deductions, timeline
    │   └── scriptedAI.ts             # Deterministic fallback engine for unkeyed/offline play
    │
    ├── game/
    │   ├── PhaserWorld.tsx           # Phaser 3 Game component embedded in React
    │   └── worldData.ts              # Tile layouts, doorway triggers, and clue coordinates
    │
    └── store/
        └── gameStore.ts              # Zustand state store with localStorage auto-save
```

---

## 🧪 Available Scripts

| Script | Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `tsx server.ts` | Starts the full-stack server with Vite HMR on port 3000 |
| `npm run build` | `vite build` | Compiles TypeScript and packages production frontend to `dist/` |
| `npm run start` | `node server.ts` | Starts the production Express server |
| `npm run preview` | `vite preview` | Previews the compiled production build locally |
| `npm run lint` | `tsc --noEmit` | Runs TypeScript type checking across the codebase |
| `npm run clean` | `rm -rf dist server.js` | Cleans previous build artifacts |

---

## ❓ Frequently Asked Questions (FAQ)

<details>
<summary><strong>Do I need a Gemini API Key to play?</strong></summary>

No! If no key is configured in `.env`, the game automatically falls back to an offline deterministic deduction engine (`src/data/scriptedAI.ts`). You can still question all suspects, receive accurate in-character responses, expose all contradictions, consult ECHO, and unlock all three endings.
</details>

<details>
<summary><strong>Why isn't sound playing when the game starts?</strong></summary>

Modern web browsers enforce strict audio autoplay policies. Sound will begin automatically as soon as you click **"Start Investigation"** on the main menu. You can also adjust volume levels or mute audio at any time in the **Settings (Gear icon)** menu.
</details>

<details>
<summary><strong>Can I play on a smartphone or tablet?</strong></summary>

Yes! Open **Settings** on the HUD and enable the **"Virtual Touch D-Pad"**. You can navigate with the on-screen joystick and inspect objects using the dedicated touch button.
</details>

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

<p align="center">
  <sub>Built with ❤️ for <strong>FALLEN HORIZON 2026</strong> · Theme: <em>Something Feels Off</em></sub>
</p>
