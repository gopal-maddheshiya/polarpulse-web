# POLARIS · India's Sovereign Polar & Cryosphere Mission Intelligence Suite
### Smart India Hackathon 2026 | Problem ID: 26063 | Sunstone Builders Hall of Fame
**Nodal Ministry:** Ministry of Earth Sciences (MoES), Government of India  
**Nodal Agency:** National Centre for Polar and Ocean Research (NCPOR), Vasco da Gama, Goa  
**Theme:** Smart Education / Polar Science & Knowledge Outreach  
**Live Platform:** [https://polaris-sih2026.vercel.app](https://polaris-sih2026.vercel.app)  
**Repository:** [github.com/gopal-maddheshiya/polarpulse-web](https://github.com/gopal-maddheshiya/polarpulse-web)

[![Build Status](https://img.shields.io/badge/Build-Passing%20(50%20Routes)-emerald?style=for-the-badge&logo=vite)](https://polaris-sih2026.vercel.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.2%20Strict-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2%20Production-cyan?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4%20Fluid%20Animations-sky?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![SIH Problem ID](https://img.shields.io/badge/SIH%202026-ID%2026063-orange?style=for-the-badge)](https://www.sih.gov.in/)

---

## 🎯 3-Line Jury Pitch
*(Submission Formula: Problem → Core Tech / AI Architecture → Measurable Output)*

> **[Problem]:** For over 44 years, India's sovereign scientific expeditions across Antarctica, the Arctic, and the Himalayas have generated vast volumes of critical cryospheric, atmospheric, and oceanographic data, yet this national heritage remained locked in siloed raw files, complex academic publications, and inaccessible servers.
>
> **[Core Tech / AI Architecture]:** **POLARIS** bridges this divide as an institutional-grade, multi-module SaaS intelligence console and public outreach platform—unifying real-time polar station telemetry downlinks (Maitri, Bharati, Himadri), a stereographic 3D polar vector radar engine, and grounded Google Gemini AI with dual-mode Supabase persistence and zero-friction 1-click guest onboarding.
>
> **[Measurable Output]:** In under 5 seconds, judges and researchers can evaluate live atmospheric stress anomalies, compute Arc7 icebreaker logistics with Go/No-Go voyage matrices, audit Madrid Protocol treaty compliance, and export verified policy briefs, IEEE/BibTeX citations, and official printable PDF dossiers with 100% data provenance.

---

## ⚡ Zero-Friction 1-Click Jury Onboarding
Hackathon judges and evaluators do **NOT** need to create an account or provide API keys:
1. Open the landing page at [https://polaris-sih2026.vercel.app](https://polaris-sih2026.vercel.app) or locally at `http://localhost:5173`.
2. Click the prominent **"⚡ Try Live Demo (No Login Required)"** button on the hero section or top navigation bar.
3. You are immediately logged in as **Dr. Rajesh Sharma (Lead Cryosphere Investigator · SIH Jury Guest)** with **4 pre-populated, realistic polar mission runs** loaded into your session.
4. Test all 4 analytical engines, save new runs, compare past runs with side-by-side metric deltas ($\Delta$), and download reports as **JSON, Markdown, or Printable PDF**.

---

## 🏛️ System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Client_Layer ["Client & Edge Delivery (React 19 + Vite 8)"]
        Hero["Hero Section (1-Click Jury Demo CTA)"]
        Nav["Global Nav (Telemetry Pill + Route Switcher)"]
        Console["Polaris SaaS Operations Console (/analytics)"]
        PortalRoutes["49 Pre-rendered Static Pages (/expeditions, /datasets, etc.)"]
    end

    subgraph Auth_Persistence ["Auth & State Management Layer"]
        AuthContext["AuthContext (Dual-Mode: Supabase Auth + Instant Guest Session)"]
        HistoryService["HistoryService (Supabase DB + Local Browser DB)"]
        SampleSeeder["Pre-Seeded High-Fidelity Jury Runs (4 Polar Scenarios)"]
    end

    subgraph Analytics_Modules ["4 Specialized SaaS Analytical Modules"]
        M1["Module 1: Cryospheric & Climate Telemetry Auditor"]
        M2["Module 2: Polar Fleet & Logistics Planner"]
        M3["Module 3: Antarctic Treaty & Compliance Inspector"]
        M4["Module 4: AI Science Synthesis & Communicator"]
    end

    subgraph Actionable_Output ["Actionable Output & Export Engine"]
        HUD["Health & Risk Gauge (0–100 Score)"]
        Findings["Anomaly Findings Matrix with Climatological Baselines"]
        Recs["Prioritized Directives (P0 Immediate, P1 Operational, P2 Policy)"]
        CodeSnippets["Ready-to-Execute Code (Python Pandas / R / Scripts)"]
        DiffEngine["Side-by-Side Run Comparison Tool (Metric Delta Δ Analysis)"]
        Exporters["Multi-Format Exporters: JSON | Markdown | Printable PDF | CSV"]
    end

    subgraph External_Integrations ["Backend & Sovereign Cloud Services"]
        GeminiAPI["Vercel Serverless Function (api/chat.js -> Google Gemini 3.5 Flash)"]
        SupabasePostgres["Supabase Cloud Database (PostgreSQL + RLS Policies)"]
        PWA["Service Worker Engine (sw.js Stale-While-Revalidate + offline.html)"]
    end

    Hero -->|1-Click Guest Login| AuthContext
    AuthContext --> SampleSeeder
    SampleSeeder --> HistoryService
    Console --> Analytics_Modules
    Analytics_Modules --> Actionable_Output
    Actionable_Output --> Exporters
    Actionable_Output --> DiffEngine
    Actionable_Output --> HistoryService
    HistoryService <-->|Sync| SupabasePostgres
    Client_Layer <--> GeminiAPI
    Client_Layer <--> PWA
```

---

## 🛠️ The 4 Specialized SaaS Analytical Modules

### 1. Cryospheric & Climate Telemetry Auditor (`/analytics`)
- **Purpose**: Audits downlinks from India's polar research bases (*Bharati, Maitri, Himadri*).
- **Core Parameters**: Equivalent Black Carbon (EBC 880nm), Katabatic Wind Velocity (kts), Total Column Ozone (DU), Snow Albedo Degradation Rate.
- **Computed Indicators**: Environmental Health Score (0–100), Statistical Multi-Sigma Anomaly Score ($3\sigma$ threshold alerts), Climatological Variance.
- **Actionable Directives**: Auto-generates P0/P1/P2 mitigation steps (e.g. Aethalometer optical tape compensation, cryogenic sample preservation, HYSPLIT trajectory modelling).

### 2. Polar Expedition & Fleet Logistics Planner (`/analytics`)
- **Purpose**: Multi-variable voyage feasibility simulator for chartered Arc7 icebreakers (*MV Vasiliy Golovnin*) and scientific vessels (*ORV Sagar Nidhi*).
- **Core Parameters**: Open water distance (nm), fast-ice entry passage (nm), ice consolidation thickness (0.5m–2.5m), bunker fuel tonnage, containerized cargo weight.
- **Computed Indicators**: Fuel autonomy reserve margin (%), hull FEA stress rating (% of yield limit), and **Mission Go / No-Go Decision Score**.
- **Actionable Directives**: Heavy fuel flexible discharge hose deployment, crevasse radar convoy pre-staging, and helicopter sling logistics.

### 3. Antarctic Treaty & Environmental Compliance Inspector (`/analytics`)
- **Purpose**: Automated compliance audit under the **Protocol on Environmental Protection to the Antarctic Treaty (Madrid Protocol Annex I–VI)**.
- **Core Parameters**: Membrane Bio-Reactor (MBR) greywater purification rate (%), zero-landfill solid waste retrograde rate (%), wildlife buffer separation distance (meters), biosecurity non-native propagule sterilization (%).
- **Computed Indicators**: Formal Committee for Environmental Protection (CEP) Scorecard, regulatory violation risk index.
- **Actionable Directives**: UV disinfection loop maintenance, faunal buffer geo-fence enforcement, and ATCM Information Paper generation.

### 4. AI Science Synthesis & Multi-Channel Communicator (`/analytics`)
- **Purpose**: Translates complex raw telemetry and peer-reviewed abstracts into tailored public dissemination packages.
- **Output Formats**:
  - *Executive Policy Brief* (For MoES / PMO climate advisory committees).
  - *Student Analogical Explainer* (Grade 8–10 reading level with conceptual metaphors).
  - *60-Second Video Script* (Timecoded visual and voiceover cues for reels/shorts).
  - *Press Information Bureau (PIB) Wire* (Fact-checked release with accredited DOIs).
  - *Python / Pandas Telemetry Audit Script* (Ready-to-copy code to reproduce findings).

---

## 💾 User History, Persistence & Side-by-Side Run Diffing

POLARIS implements an enterprise-grade persistence architecture:
1. **Dual Storage Mechanism**:
   - **Supabase Cloud Database**: Stores audit runs in `public.user_analysis_history` with Row Level Security (RLS) policies.
   - **Local Browser Database**: Full `localStorage` persistence with identical schema so guest users and offline testers experience zero latency and 100% persistence across browser restarts.
2. **Side-by-Side Run Comparison Tool**:
   - Select any two historical runs (e.g. *Baseline Maitri Run* vs *Storm Influx Run*).
   - Instant diff table displaying parameter values, health score changes ($\Delta$), and action directive deltas.
3. **Multi-Format Export Engine**:
   - **JSON**: Machine-readable payload containing metadata, parameters, findings, and recommendations.
   - **Markdown (.md)**: GitHub Flavored Markdown document with tables and code blocks.
   - **Official Printable PDF**: Opens a high-contrast, Government of India / MoES styled printable document with digital signature stamps.
   - **CSV**: One-click download of numerical telemetry rows for spreadsheet analysis.

---

## 💻 Complete Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend Framework** | **React 19.2** (Latest stable), TypeScript 6.0 (Strict mode) |
| **Build & Tooling** | **Vite 8.2**, Rolldown bundler, PostCSS, Autoprefixer |
| **Styling & Motion** | **Tailwind CSS 3.4**, Spring physics (`cubic-bezier(0.16, 1, 0.3, 1)`), Glassmorphism |
| **Icons & Typography** | **Lucide React 1.41**, Inter & JetBrains Mono font typography |
| **AI Engine & Routing** | **Google Gemini 3.5 Flash / Lite** via Vercel Serverless Function (`api/chat.js`) |
| **Database & Auth** | **Supabase PostgreSQL** (`@supabase/supabase-js 2.115`), LocalStorage fallback |
| **Cartography & Maps** | Custom Vector SVG Polar Stereographic Engine (`PolarMap.tsx`) |
| **Data Visualizations** | Recharts-style SVG charting, dynamic metric gauges, variance sparklines |
| **PWA & Offline** | Service Worker (`public/sw.js`), Web Manifest, Stale-While-Revalidate caching |
| **SEO & Discoverability** | Pre-rendering script (`prerender.cjs` for 50 static routes), `sitemap.xml`, `robots.txt`, `llms.txt` |

---

## 🛡️ Edge-Case Handling & Robustness Matrix

| Potential Edge Case / Hazard | POLARIS Architectural Defense |
| :--- | :--- |
| **Zero Gemini API Key Configured** | Deterministic high-fidelity science communicator fallback produces input-aware structured drafts without failing. |
| **Supabase Database Unreachable / Offline** | Seamless fallback to local browser database; 4 sample jury runs are pre-seeded automatically with zero network delay. |
| **No Internet Connection in Polar Outpost** | PWA Service Worker caches the complete application shell; `offline.html` displays local station coordinates and cached data. |
| **Rapid Route Switching / Slow Network** | Suspense code-splitting with glowing polar compass ripple loader (`PolarRouteLoader`) prevents UI freezes. |
| **Reduced Motion Accessibility** | Full `@media (prefers-reduced-motion: reduce)` support disables decorative springs and smooth scrolls instantly. |

---

## 🚀 Local Setup & Quickstart

### Prerequisites
- **Node.js**: v18.0 or higher
- **npm** (or `yarn` / `pnpm`)

### 1. Clone & Install
```bash
git clone https://github.com/gopal-maddheshiya/polarpulse-web.git
cd polarpulse-web
npm install
```

### 2. Environment Setup (Optional)
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Add your optional keys (the platform works 100% out of the box even without keys):
```env
# Optional Google Gemini Key for live AI responses
GEMINI_API_KEY=your_gemini_api_key_here

# Optional Supabase Database Keys
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_public_key_here
```

### 3. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### 4. Build for Production & Pre-render Static Routes
```bash
npm run build
```
This automatically compiles TypeScript, bundles client assets, generates `sitemap.xml` and `rss.xml`, and pre-renders **50 static HTML routes** into `dist/`.

---

## 📜 Official SIH 2026 Credits & Attribution
- **Ministry / Department**: Ministry of Earth Sciences (MoES), Government of India
- **Nodal Research Institute**: National Centre for Polar and Ocean Research (NCPOR), Vasco da Gama, Goa
- **Problem Statement ID**: **26063** (Smart Education & Sovereign Polar Science Outreach)
- **Developed For**: Smart India Hackathon (SIH) 2026 & Sunstone Builders Hall of Fame
