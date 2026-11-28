# POLARIS · India's Sovereign Polar & Cryosphere Mission Intelligence Suite
### Smart India Hackathon 2026 | Problem ID: 26063
**Nodal Ministry:** Ministry of Earth Sciences (MoES), Government of India  
**Nodal Agency:** National Centre for Polar and Ocean Research (NCPOR), Vasco da Gama, Goa  
**Theme:** Smart Education / Polar Science & Knowledge Outreach  
**Live Platform:** [https://polaris-sih2026.vercel.app](https://polaris-sih2026.vercel.app)  
**Repository:** [github.com/gopal-maddheshiya/polarpulse-web](https://github.com/gopal-maddheshiya/polarpulse-web)

[![Build Status](https://img.shields.io/badge/Build-Passing%20(50%20Routes)-emerald?style=for-the-badge&logo=vite)](https://polaris-sih2026.vercel.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0.2%20Strict-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19.2%20Production-cyan?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4%20Fluid%20Animations-sky?style=for-the-badge&logo=tailwindcss)](https://tailwindcss.com/)
[![SIH Problem ID](https://img.shields.io/badge/SIH%202026-ID%2026063-0284c7?style=for-the-badge)](https://www.sih.gov.in/)

---

## 🎯 Executive Overview

- **Problem Statement:** For over 44 years, India's sovereign scientific expeditions across Antarctica, the Arctic, and the Himalayas have generated vast volumes of critical cryospheric, atmospheric, and oceanographic data, yet this national scientific record remained fragmented across raw files, dense academic PDFs, and isolated directories.
- **Core Architecture:** **POLARIS** unifies this ecosystem as an institutional-grade, multi-module SaaS intelligence console and public outreach repository—combining live polar station telemetry downlinks (Maitri, Bharati, Himadri), a custom stereographic 3D polar vector projection map, and grounded Google Gemini AI with dual-mode Supabase persistence and zero-friction 1-click guest workspace access.
- **Measurable Impact:** Evaluators, scientists, educators, and students can inspect live atmospheric stress anomalies, compute Arc7 icebreaker fuel autonomy matrices, audit Madrid Protocol environmental compliance, and export verified policy briefs, IEEE/BibTeX citations, and official printable PDF dossiers with full data provenance.

---

## ⚡ Zero-Friction 1-Click Guest Mode
Visitors can explore the entire analytical console with zero setup:
1. Open the landing page at [https://polaris-sih2026.vercel.app](https://polaris-sih2026.vercel.app) or locally at `http://localhost:5173`.
2. Click **"Live Demo"** in the top bar or hero section.
3. Automatically initializes a guest investigator profile (**Dr. Rajesh Sharma · NCPOR**) pre-loaded with **4 realistic polar mission audits**.
4. Adjust live telemetry sliders, switch investigator personas, run side-by-side comparisons ($\Delta$), and export formatted **JSON, Markdown, CSV, or Printable PDF** reports.

---

## 🏛️ System Architecture & Data Flow

```mermaid
flowchart TD
    subgraph Client_Layer ["Client & Edge Delivery (React 19 + Vite 8)"]
        Hero["Hero Section (1-Click Guest Demo CTA)"]
        Nav["Global Nav (Telemetry Pill + Route Switcher)"]
        Console["Polaris Operations Console (/analytics)"]
        PortalRoutes["49 Pre-rendered Static Pages (/expeditions, /datasets, etc.)"]
    end

    subgraph Auth_Persistence ["Auth & State Management Layer"]
        AuthContext["AuthContext (Dual-Mode: Guest Workspace + Researcher Profile)"]
        HistoryService["HistoryService (Supabase DB + Local Browser DB)"]
        SampleSeeder["Pre-Seeded Mission Audits (4 Realistic Polar Scenarios)"]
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
        CodeSnippets["Ready-to-Execute Code (Python Pandas / Markdown Scripts)"]
        DiffEngine["Side-by-Side Run Comparison Tool (Metric Delta Δ Analysis)"]
        Exporters["Multi-Format Exporters: JSON | Markdown | Printable PDF | CSV"]
    end

    subgraph External_Integrations ["Backend & Sovereign Cloud Services"]
        GeminiAPI["Vercel Serverless Function (api/chat.js -> Google Gemini 3.5 Flash)"]
        SupabasePostgres["Supabase Cloud Database (PostgreSQL + RLS Policies)"]
        PWA["Service Worker Engine (sw.js Stale-While-Revalidate + offline.html)"]
    end

    Hero -->|1-Click Guest Access| AuthContext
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

## 🛠️ The 4 Specialized Analytical Modules

### 1. Cryospheric & Climate Telemetry Auditor (`/analytics`)
- **Purpose:** Audits sensor downlinks from India's polar research bases (*Bharati, Maitri, Himadri*).
- **Core Parameters:** Equivalent Black Carbon (EBC 880nm), Katabatic Wind Velocity (kts), Total Column Ozone (DU), Snow Albedo Degradation Rate.
- **Computed Indicators:** Environmental Health Score (0–100), statistical multi-sigma anomaly alerts ($3\sigma$ thresholds), and climatological variance.
- **Actionable Directives:** P0/P1/P2 mitigation directives and reproducible Python/Pandas audit scripts.

### 2. Polar Expedition & Fleet Logistics Planner (`/analytics`)
- **Purpose:** Multi-variable voyage feasibility simulator for chartered Arc7 icebreakers (*MV Vasiliy Golovnin*) and scientific vessels (*ORV Sagar Nidhi*).
- **Core Parameters:** Open water distance (nm), fast-ice entry passage (nm), ice consolidation thickness (0.5m–2.5m), bunker fuel tonnage, containerized cargo weight.
- **Computed Indicators:** Fuel autonomy reserve margin (%), hull FEA stress rating (% of yield limit), and **Mission Go / No-Go Decision Score**.

### 3. Antarctic Treaty & Environmental Compliance Inspector (`/analytics`)
- **Purpose:** Automated environmental audit under the **Protocol on Environmental Protection to the Antarctic Treaty (Madrid Protocol Annex I–VI)**.
- **Core Parameters:** Membrane Bio-Reactor (MBR) greywater purification rate (%), zero-landfill solid waste retrograde rate (%), wildlife sanctuary approach buffer (meters), biosecurity sterilization (%).
- **Computed Indicators:** Formal Committee for Environmental Protection (CEP) Scorecard and regulatory action plans.

### 4. AI Science Synthesis & Multi-Channel Communicator (`/analytics`)
- **Purpose:** Translates raw polar observations, telemetry summaries, and peer-reviewed abstracts into structured dissemination packs.
- **Output Formats:** Executive Policy Brief, Student Analogical Explainer (Grade 8–10), 60-Second Video Script, Press Wire Release, and custom research synthesis (live Gemini API with deterministic offline fallback).

---

## 💾 Persistence, Run Comparison & Multi-Format Export

1. **Dual Storage Architecture:**
   - **Supabase PostgreSQL:** Stores mission runs in `public.user_analysis_history` with Row Level Security (RLS) policies (`supabase/schema.sql`).
   - **Local Browser Persistence:** Identical schema backed by `localStorage` so guest sessions and offline field stations operate with zero latency.
2. **Side-by-Side Run Comparison:**
   - Select any two archived runs to view parameter differences, Health Score deltas ($\Delta$), and prioritized directive counts.
3. **Export Engine (`exportUtils.ts`):**
   - **Official Printable PDF:** Clean `@media print` styled report with popup-blocker-proof hidden `<iframe>` fallback.
   - **Markdown (.md)**, **Structured JSON**, **CSV Telemetry**, and **1-Click Clipboard Copy**.

---

## 💻 Complete Technology Stack

| Layer | Technologies & Tools |
| :--- | :--- |
| **Frontend Framework** | React 19.2, TypeScript 6.0 (Strict mode), React Router 7 |
| **Build & Tooling** | Vite 8.2, Rolldown bundler, PostCSS, Autoprefixer |
| **Styling & Motion** | Tailwind CSS 3.4, Spring physics, Glassmorphic HUDs |
| **AI Engine & APIs** | Google Gemini 3.5 Flash / Lite via Vercel Serverless (`api/chat.js`) |
| **Database & Auth** | Supabase PostgreSQL (`@supabase/supabase-js 2.115`), Dual Guest/Researcher Auth |
| **Cartography & Charts** | Custom Vector SVG Polar Stereographic Engine (`PolarMap.tsx`), Interactive SVG Charts |
| **PWA & SEO** | Service Worker (`sw.js`), `offline.html`, Static Pre-rendering (`50` routes), `sitemap.xml`, `llms.txt` |

---

## 🛡️ Edge-Case Handling & Robustness Matrix

| Scenario / Edge Case | Architectural Defense |
| :--- | :--- |
| **Missing Gemini API Key** | Graceful deterministic NLP/keyword fallback (`aiService.ts`) produces structured drafts without runtime crashes. |
| **Supabase Unreachable / Offline** | Automatic fallback to persistent browser storage with pre-populated baseline mission scenarios. |
| **Popup Blocker on PDF Print** | Automatic hidden `<iframe>` print injection fallback when `window.open` returns `null`. |
| **Low-Bandwidth Polar Outpost** | PWA Service Worker caches app shell & navigation; `offline.html` surfaces station coordinates. |
| **Mobile & Laptop Viewports** | Responsive capsule navbar eliminates right-edge clipping on 1366px laptops and declutters mobile header into 3 core controls. |

---

## 🚀 Local Setup & Quickstart

### 1. Clone & Install
```bash
git clone https://github.com/gopal-maddheshiya/polarpulse-web.git
cd polarpulse-web
npm install
```

### 2. Environment Setup (Optional)
```bash
cp .env.example .env
```
The platform runs completely out of the box with zero external keys required, or you can add:
```env
GEMINI_API_KEY=your_gemini_api_key_here
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_public_key_here
```

### 3. Run Development Server & Production Build
```bash
npm run dev
npm run build
```
`npm run build` runs TypeScript type-checking, Vite bundling, sitemap/RSS generation, and pre-renders **50 static HTML routes** in `dist/`.
