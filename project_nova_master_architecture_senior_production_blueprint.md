# PROJECT NOVA — SYSTEM ARCHITECTURE & 10-YEAR SENIOR PRODUCTION PLAYBOOK

## 1. Directive for Antigravity: STANDBY MANDATE

> **CRITICAL DIRECTIVE FOR AGENT/ANTIGRAVITY:**
> **DO NOT INITIALIZE CODE, GENERATE COMPONENTS, OR WRITE SCRIPTS UPON RECEIVING THIS PROMPT.**
> This document is your comprehensive context, architecture blueprint, and phased production roadmap. You are to ingest this mental model, verify structural understanding, acknowledge the workflow gates, and **WAIT** for the step-by-step instructions from `landing_design.md` before generating any file.

---

## 2. Executive Product Summary: What We Are Building

**Project Nova** is a high-end, mobile-first, gamified coding education Progressive Web Application (PWA) tailored for the 16–25 demographic. It replaces passive 40-hour video tutorials and terminal setup friction with bite-sized, tactile, 3-minute logic challenges.

### Core Differentiators
1. **Zero-Setup Runtime:** Client-side AST parsing and isolated Web Worker execution sandbox. Users run and test real JavaScript directly in the browser within $<100\text{ms}$.
2. **Tactile Neo-Clay Design System:** A warm, physical aesthetic utilizing concentric 32px squircle geometry, dual-inset specular highlights, and diffused ambient shadows that make UI elements feel touchable like physical buttons.
3. **Live 3D Procedural Mascot:** A trademark-cleared Red Panda with a Tech Visor rendered in real time using Three.js/WebGL (zero video files, zero downloaded heavy assets, sub-400KB target footprint) driven by page scroll and touch interactions.
4. **Behavioral Psychology (The 20 UX Laws):** Strict adherence to Fitts's Law ($\ge 48\text{px}$ touch targets), Doherty Threshold ($<400\text{ms}$ physical feedback loop), Hick's single-path cognitive load reduction, and Zeigarnik incomplete progress hooks.

---

## 3. The Locked Visual Tokens & Style Architecture

```
Canvas Base:        #FFF5B8 (Warm Butter-Cream with 3.5% SVG matte grain overlay)
Clay Surfaces:      #F8B884 (Lowkey Apricot Clay) & #F5A66B (Elevated Clay)
Action Accent:      #FF9B54 (Warm Terracotta for primary CTAs and active nodes)
Ink & Typography:   #4A3B18 (Dark Roasted Amber, AAA contrast ratio > 7:1)
Syntax Font:        JetBrains Mono, monospace
Display/UI Font:    Plus Jakarta Sans, sans-serif
```

### Concentric Corner Mathematics
Nested components follow strict concentric radii:
$$\text{Radius}_{\text{inner}} = \max(8\text{px}, \text{Radius}_{\text{outer}} - \text{Padding})$$
* Outer Card: `32px` (`rounded-[32px]`)
* Inner Code Block / Embed: `24px` (`rounded-[24px]`)
* Primary Action Button: `20px` (`rounded-[20px]`)
* Badges & Chips: `16px` (`rounded-[16px]`)

---

## 4. 10-Year Senior Engineering Phased Production Plan

As a senior technical architect, we enforce a strict **Frontend-First, Sandbox-Isolated staging pipeline**. Backend databases, serverless webhooks, and auth sessions are parked until the client-side tactile feel and landing performance are flawless.

```
┌────────────────────────────────────────────────────────────────────────┐
│                      PHASED PRODUCTION GATES                           │
├────────────────────────────────────────────────────────────────────────┤
│ PHASE 1: Design Tokens, Layout Shell & Dynamic Island                  │
│          → Strict concentric radii, tailwind tokens, floating navbar   │
├────────────────────────────────────────────────────────────────────────┤
│ PHASE 2: 3D Procedural Mascot & Studio Lighting Pipeline               │
│          → Three.js canvas, PMREM studio, procedural red panda, no audio│
├────────────────────────────────────────────────────────────────────────┤
│ PHASE 3: 4-Beat Scroll Choreography & HTML Overlay Story               │
│          → Scroll-bound poses (0.0 to 1.0), tap-inspect, button drop   │
├────────────────────────────────────────────────────────────────────────┤
│ PHASE 4: Client Sandbox Engine & Local State Storage (App Track)       │
│          → Web Worker JS executor, local mock curriculum, zero-PII     │
├────────────────────────────────────────────────────────────────────────┤
│ PHASE 5: Production Optimization, Performance Audit & Edge Deploy      │
│          → Adaptive pixelRatio, 60fps mobile budget, Cloudflare build  │
└────────────────────────────────────────────────────────────────────────┘
```

### Detailed Phase Breakdown

#### Phase 1: Design Tokens, Layout Shell & Dynamic Island
* Set up Tailwind extensions for Neo-Clay dual-inset highlights and ambient colored drop shadows.
* Implement the background texture layer using a lightweight SVG turbulence data URI.
* Build the `DynamicIsland.tsx` component:
  * Rest state: $48\text{px} \times 48\text{px}$ circular puck with Nova badge.
  * Interaction: Spring expansion (`cubic-bezier(0.32, 0.72, 0, 1)`) to $270\text{px}$ pill.
  * Scroll observer trigger: Automatically expands at $> 88\%$ scroll depth.

#### Phase 2: 3D Procedural Scene & Studio Lighting (Parallel Studios Rulebook)
* Construct a single fixed `<canvas>` behind DOM layers (`fixed inset-0 z-0 pointer-events-none`).
* Configure the virtual photo studio: one off-axis key softbox and two strip edge lights with cursor/gyro parallax offset ($\pm 18^\circ$).
* Procedural geometry: Model the Red Panda mascot using smooth rounded primitives, squircle volumes, and $0.05\text{mm}$ bevel edges using `MeshPhysicalMaterial`.

#### Phase 3: 4-Beat Scroll Choreography & DOM Story Layer
* Page container set to `overflow-x: clip` (avoiding `overflow: hidden` which destroys sticky triggers).
* Bind camera framing (in physical mm units) and mascot skeletal transforms to scroll progress:
  * **Beat 1 ($0.00 - 0.25$):** Idle wave + Relatable tutorial fatigue copy. Tap raycaster triggers "surprised inspect" double-take.
  * **Beat 2 ($0.25 - 0.50$):** 45° mascot twist presenting the Neo-Clay solution bubble card.
  * **Beat 3 ($0.50 - 0.75$):** Visor translates $+4.5\text{mm}$ forward; inner glowing logic engine reveals with 3 feature cards.
  * **Beat 4 ($0.75 - 1.00$):** Mascot sky-drop squash landing directly atop the `Let's Go →` CTA button. Dynamic Island opens.

#### Phase 4: Interactive Micro-Challenge Engine (Client-Side)
* Isolated client execution worker (`codeWorker.ts`) to evaluate user syntax without backend roundtrips.
* Mock `curriculum.json` serving Level 1 JavaScript puzzles locally.
* Persist user streak, lives ($3/3$), and completed nodes in `localStorage` with zero-PII requirements.

#### Phase 5: Senior Performance Auditing & Edge Readiness
* Cap DPR at 1.75 on mobile devices (`Math.min(window.devicePixelRatio, 1.75)`).
* Adaptive quality scaler: if FPS drops below 40 across 3 consecutive frames, step resolution down and disable heavy post-processing passes.
* Verify `<400ms` tap-to-render cycle (Doherty Threshold) across all interactive elements.

---

## 5. Workflow Rules for Antigravity

When instructed to start code implementation, Antigravity must execute under these non-negotiable engineering rules:

1. **Step-by-Step Execution Only:** Build one modular component at a time. Never dump monolithic untyped drafts.
2. **Strict TypeScript & Zero Placeholders:** All props, state hooks, and Three.js references must be strongly typed. No `any` escapes, no `// TODO: add logic later`.
3. **No External Asset Dependencies:** Do not depend on external `.hdr`, `.mp3`, or heavy `.mp4` video files. All lighting is PMREM-generated; all visuals are procedural or compressed SVGs.
4. **Mobile-First Responsive Shell:** The primary layout is optimized for compact viewports (centered `max-w-[430px]` mobile frame) while scaling gracefully to desktop monitors with letterboxed margins.

---

## MASTER PROMPT TO PASTE INTO ANTIGRAVITY

```
You are the Lead Frontend Architect and 3D Creative Engineer for "Project Nova"—a mobile-first, gamified coding education platform built with Vite, React 19, TypeScript, Tailwind CSS, and Three.js.

STANDBY MANDATE:
DO NOT generate code, create project files, or begin writing components yet. This prompt is an architectural briefing to establish the system scope, design tokens, and production workflow. Review and hold this blueprint in state until given the step-by-step landing page prompt.

PROJECT ARCHITECTURE AT A GLANCE:
1. Aesthetic: Tactile Neo-Clay (Canvas #FFF5B8, Clay Surfaces #F8B884/#F5A66B, Action CTA #FF9B54, Roasted Amber Ink #4A3B18). Concentric 32px outer squircles with dual-inset highlights and diffused ambient colored shadows.
2. Mascot & 3D: Real-time procedural Red Panda with Tech Visor built in Three.js (MeshPhysicalMaterial with 0.05mm bevels, procedural PMREM photo studio with key softbox and edge strip lights). Zero video files, zero audio files.
3. Dynamic Island: Fixed top-center 48x48px circular puck that springs into a 270x48px pill on tap/hover, and automatically expands at scroll Beat 4.
4. 4-Beat Scroll Flow:
   - Beat 1: Relatable developer tutorial pain + idle mascot (tap triggers surprised inspect animation).
   - Beat 2: Mascot twists 45° presenting the tactile muscle-memory solution bubble.
   - Beat 3: Visor translates forward (+4.5mm) exposing glowing logic engine + 3 core pillars.
   - Beat 4: Mascot drops from the sky onto the 'Let\'s Go ->' CTA button with squash-and-stretch landing.
5. UX Laws: Strict adherence to Fitts's (>= 48px targets), Doherty (< 400ms feedback), Hick's single-action focus, and Zeigarnik visible incomplete progress.

YOUR WORKFLOW:
Acknowledge this architecture, confirm you have locked in the design tokens and production phases, and state that you are standing by for Step 1 of the landing page build. Do not output any code until instructed.
```