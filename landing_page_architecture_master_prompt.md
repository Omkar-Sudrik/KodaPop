# Project Nova: Landing Page Technical Architecture & Master Build Spec

---

## 1. System Overview & Aesthetic Manifesto

Project Nova is a tactile, mobile-first gamified coding education platform targeting the 16–25 demographic. The landing page is engineered as a live 3D procedural performance—zero video playback, zero audio clutter, and zero generic template artifacts.

### Visual Architecture: Tactile Neo-Clay
* **Canvas Foundation:** Warm Butter-Cream (`#FFF5B8`) with a subtle mineral noise texture overlay (opacity 0.035, SVG turbulence filter) to eliminate sterile digital flatness.
* **Clay Surfaces:** Soft apricot-clay (`#F8B884`) and elevated terracotta surfaces (`#F5A66B`).
* **Concentric Corner Calculus:** Strictly enforced 32px squircle outer radius (`border-radius: 32px`). Nested children follow concentric geometry:
  $$\text{Radius}_{\text{inner}} = \max(8\text{px}, \text{Radius}_{\text{outer}} - \text{Padding})$$
* **Lighting Model:** Dual-inset highlights paired with multi-tier diffused ambient shadows:
  * Top-Left Inset: `inset 3px 3px 6px rgba(255, 255, 255, 0.70)`
  * Bottom-Right Inset: `inset -3px -3px 6px rgba(160, 85, 30, 0.18)`
  * Ambient Diffused Lift: `0 16px 32px -8px rgba(180, 105, 50, 0.28), 0 6px 12px -3px rgba(180, 105, 50, 0.15)`
* **Typography & Ink:** Roasted Amber (`#4A3B18`) providing AAA contrast ratio (> 7:1) across cream and apricot surfaces. JetBrains Mono for syntax; Plus Jakarta Sans for display and body.

---

## 2. Dynamic Island Navigation Architecture

A concentric floating element pinned to the top-center of the viewport (`fixed top-4 inset-x-0 mx-auto z-50 flex justify-center pointer-events-none`).

### State Transitions & Physics
* **Rest State (The Puck):**
  * Geometry: $48\text{px} \times 48\text{px}$ circle (`rounded-full`).
  * Surface: `#F8B884` clay finish with centered tactile Nova insignia (stylized squircle visor mark).
  * Shadow: `0 10px 20px -4px rgba(180, 105, 50, 0.3), inset 2px 2px 4px rgba(255, 255, 255, 0.7)`.
* **Interaction Trigger (Mobile Tap / Desktop Hover):**
  * Morphs from $48\text{px}$ orb to a $270\text{px} \times 48\text{px}$ pill using custom spring timing: `cubic-bezier(0.32, 0.72, 0, 1)` over 380ms.
  * Pointer events switch to `auto`.
  * Left content: Roasted Amber bold logotype `NOVA`.
  * Right content: Minimalist link `Sign up / Log in` (`text-xs font-bold uppercase tracking-wider text-ink-primary hover:text-clay-cta transition-colors`).
* **Scroll-Bound Auto-Trigger:**
  * When scroll progress exceeds $0.88$ (Beat 4), the puck automatically expands to full pill form to provide an immediate authentication gateway alongside the bottom CTA button.
  * Tapping outside or idling for $> 4500\text{ms}$ contracts it back to the $48\text{px}$ orb.

---

## 3. Hero Object Specification: The Procedural Red Panda Mascot

The mascot is an original, trademark-cleared, lowkey terracotta red panda featuring physical laboratory/developer goggles.

### Mesh Hierarchy & Named Scene Graph
```
Mascot_Root
├── Pelvis_Spine (Bone container)
├── Body_Torso (SDF capsule, clay glaze)
│   └── Belly_Patch (Butter cream inset layer)
├── Head_Group (Articulated on Y/X axes)
│   ├── Head_Dome (Squircle sphere volume)
│   ├── Cheeks_Left / Cheeks_Right (Puffy clay mounds)
│   ├── Ears_Left / Ears_Right (Concentric dual-tone cups)
│   └── Snout_Nose (Sculpted rounded pyramid + dark amber nose)
├── Visor_Assembly (Detachable Z-axis group)
│   ├── Visor_Strap (Matte dark leather brown clay)
│   ├── Goggle_Frame (Apricot clay rim with 0.05mm bevels)
│   └── Goggle_Lens (Physical transmission glass: transmission 0.95, roughness 0.08, ior 1.48)
├── Logic_Core (Hidden inside head cavity, revealed during Beat 3)
│   ├── Micro_Board (Monospace circuit traces)
│   └── Emissive_Node (Warm golden pulsing point light)
├── Arms_Left / Arms_Right (Articulated shoulders, paws with rounded pad geometry)
└── Segmented_Tail (5 articulated concentric clay rings with alternating hues)
```

### Material Definitions (MeshPhysicalMaterial)
* **Clay Skin:** `color: #F8B884`, `roughness: 0.62`, `metalness: 0.05`, `clearcoat: 0.12`, `clearcoatRoughness: 0.3`.
* **Visor Glass:** `color: #FFFFFF`, `transmission: 0.94`, `opacity: 1`, `transparent: true`, `roughness: 0.06`, `ior: 1.52`, `thickness: 1.2`.
* **Bevel Contrast:** Edge loops utilize an anisotropy map generating high-sheen specular glints along curves (`anisotropy: 0.75`).

---

## 4. The 4-Beat Scroll Narrative & Camera Choreography

The site uses a single fixed Three.js canvas behind an HTML layer scrolling via `overflow-x: clip`.

```
Beat 1 (0.00 - 0.25) ──► Beat 2 (0.25 - 0.50) ──► Beat 3 (0.50 - 0.75) ──► Beat 4 (0.75 - 1.00)
Hero / Dev Pain           Twist & Bubble            Pillars / Explode         Sky Drop & CTA
Camera: [0, 0, 52mm]      Camera: [-12, 2, 44mm]    Camera: [0, -4, 38mm]     Camera: [0, -18, 58mm]
Pose: Idle wave           Pose: 45° twist + present Pose: Visor forward       Pose: Land on button
```

### Beat 1: The Dev Pain & Relatable Fatigue (Scroll $0.00 \to 0.25$)
* **Mascot Action:** Floats upright at center-right. Gentle floating idle loop (`sin(time * 1.5) * 0.08`). Hand waves softly.
* **Camera Shot:** Framed to fit $52\text{mm}$ of physical object scale. Polar angle $12^\circ$.
* **HTML Content (Left-aligned or centered mobile stack):**
  * Pre-title: `[ THE SYNTAX TRAP ]` in roasted amber micro-tag.
  * Headline: *"Ready to code, or did another 40-hour tutorial just put you to sleep?"*
  * Subtext: *"Be honest: how many unfinished video courses, broken dependencies, and open documentation tabs are sitting in your graveyard right now? You don't hate programming. You hate passive watching."*
* **Tap Event on Mascot:** Triggers the **"Surprised Inspect"** state. Mascot perks up $+15^\circ$, eyes widen behind the visor, scans head horizontally left-right with an elastic spring, then returns to resting pose.

### Beat 2: The Twist & Solution Bubble (Scroll $0.25 \to 0.50$)
* **Mascot Action:** Mascot twists $45^\circ$ toward the left. Left paw extends outward to physically anchor a floating Neo-Clay speech card.
* **Camera Shot:** Camera drifts left to offset $X: -12\text{mm}$, focusing on the presenter stance.
* **HTML Content (The Solution Bubble):**
  * Container: `#F8B884` 32px squircle card with heavy drop shadow and top-left specular highlight.
  * Headline: *"Stop memorizing syntax. Build muscle memory."*
  * Body: *"Bite-sized logic puzzles designed exclusively for your phone. No terminal configuration, no boilerplate setup. Just pure tactile problem solving in 3-minute loops."*

### Beat 3: The 3 Tactile Pillars & Visor Explode (Scroll $0.50 \to 0.75$)
* **Mascot Action:** Mascot rotates front-and-center. The translucent visor assembly translates $+4.5\text{mm}$ forward along the Z-axis. An interior golden logic core illuminates with an intensity ramp ($0 \to 2.4\text{ lumens}$).
* **Camera Shot:** Close-up macro framing ($38\text{mm}$ equivalent).
* **HTML Content (3 Staggered Neo-Clay Cards):**
  1. **Touch Real Syntax:** Tap, drag, and snap actual AST code tokens with your thumb instead of typing through mobile keyboard typos.
  2. **Zero Terminal Friction:** Isolated client-side web sandbox. Hit verify, execute in $<100\text{ms}$.
  3. **3-Minute Nodes:** Atomic mental models engineered for bus rides, queues, and short breaks.

### Beat 4: The Sky Drop & Final Impact CTA (Scroll $0.75 \to 1.00$)
* **Mascot Action:** Mascot arches upward along $+Y$, enters a drop trajectory, and executes a squash-and-stretch impact landing directly on top of the primary action card (`scale: [1.25, 0.75, 1.25] -> [1.0, 1.0, 1.0]`). Sits atop the CTA button, pointing downward with an idle bounce.
* **Camera Shot:** Pulls out wide to $58\text{mm}$ framing, looking slightly down ($22^\circ$ pitch).
* **Dynamic Island Status:** Puck automatically springs open into the expanded capsule.
* **HTML Content:**
  * Headline: *"Your first streak starts now."*
  * Interactive Component: Full-width tactile Neo-Clay button (`bg-clay-cta text-white font-black py-5 rounded-[24px] shadow-clay-btn active:translate-y-1 active:shadow-none`).
  * Button Text: `Let's Go →` (Triggers route straight to JavaScript Node 1).

---

## 5. Lighting & Studio Environment (Parallel Studios Formula)

* **PMREM Environment:** Built purely inside code without external `.hdr` image dependencies.
* **Key Softbox:** Off-axis rectangular area light (`width: 22, height: 14`, intensity: $3.2$) placed at `[-22, 20, 20]`. Color: Warm light gold (`#FFF8E7`).
* **Two Edge Strip Lights:**
  * Left rim: `[30, 4, 12]`, intensity: $7.0$, color: `#FFE5B4`.
  * Right rim: `[-30, -8, -10]`, intensity: $4.5$, color: `#FFA066`.
* **Cursor / Gyro Tilt:** Cursor position offsets studio environment rotation by $\pm 18^\circ$ on X/Y axes, causing specular highlights to run along the clay bevels dynamically.
* **Glass Rule:** Goggle lens reflects the studio environment additively; direct point lights are masked out from transmission calculation to prevent artificial burn spots.

---

## 6. UX Rulebook Matrix for Landing Page Execution

| UX Law | Landing Page Implementation |
| :--- | :--- |
| **Fitts's Law** | The final `Let's Go →` CTA occupies the full width of the mobile thumb zone with a $64\text{px}$ touch target height. |
| **Hick's Law** | Zero extraneous links. Dynamic Island contains only brand identity and authentication gateway. |
| **Doherty Threshold** | All touch gestures, card presses, and mascot clicks yield tactile feedback in $< 16\text{ms}$ (60–120 FPS). |
| **Von Restorff Effect** | Primary action elements use `#FF9B54` (Terracotta) against the `#FFF5B8` (Butter-Cream) canvas. |
| **Zeigarnik Effect** | Beat 2 and 3 show active uncompleted challenge indicators ("Node 1 of 10 ready to solve"). |
| **Tesler's Law** | No terminal configuration, environment setup, or credential forms presented before Level 1 is attempted. |

---

# MASTER PROMPT FOR ANTIGRAVITY (COPY & PASTE READY)

```text
You are the Lead Creative Technologist and Senior Frontend Architect at Project Nova. Your task is to build the complete, production-ready, mobile-first Landing Page using Vite, React 19, TypeScript, Tailwind CSS, and Three.js / React Three Fiber.

STRICT DESIGN MANDATE: TACTILE NEO-CLAY
1. Canvas Base: Use #FFF5B8 (Warm Butter-Cream) with an SVG noise texture overlay (opacity 0.035) to eliminate digital sterility.
2. Clay Elements: Surfaces use #F8B884 and #F5A66B. All cards must have concentric 32px squircle borders (rounded-[32px]) and custom clay shadows consisting of:
   - Top-left inset highlight: inset 3px 3px 6px rgba(255, 255, 255, 0.7)
   - Bottom-right inset shadow: inset -3px -3px 6px rgba(160, 85, 30, 0.18)
   - Diffused outer drop shadow: 0 16px 32px -8px rgba(180, 105, 50, 0.28), 0 6px 12px -3px rgba(180, 105, 50, 0.15)
3. Ink & Type: Deep Roasted Amber #4A3B18 for all primary text, headers, and code snippets. Font pairing: Plus Jakarta Sans for UI/headings, JetBrains Mono for syntax.

DYNAMIC ISLAND TOP BAR:
Build a top-centered floating element (fixed top-4 inset-x-0 mx-auto z-50).
- Rest state: A tactile 48x48px circle puck (#F8B884) with the Nova icon.
- Interaction: On tap (mobile) or hover (desktop), it expands using spring physics (cubic-bezier(0.32, 0.72, 0, 1)) to a 270x48px capsule revealing 'NOVA' and 'Sign up / Log in'.
- Scroll trigger: When scroll progress passes 88% (Beat 4), it automatically expands to provide an immediate login gateway.

3D HERO MASCOT (PARALLEL STUDIOS METHODOLOGY):
Implement a fixed Three.js canvas (fixed inset-0 z-0 pointer-events-none) behind an HTML wrapper with overflow-x: clip.
- Hero Object: The trademark-cleared Red Panda with Tech Visor.
- Mesh Construction: Build the character using smooth procedural rounded primitives (capsules, spheres, and squircle extrusions) with 0.05mm beveled edges.
- Materials: MeshPhysicalMaterial with roughness 0.62, metalness 0.05 on clay skin (#F8B884), and a transmission glass material (transmission: 0.94, roughness: 0.08) for the goggle lens.
- Lighting: A studio PMREM setup with one off-axis key softbox and two edge strip lights that dynamically rotate with mouse/gyro position. No audio files.

THE 4-BEAT SCROLL CHOREOGRAPHY:
Drive the camera and mascot poses strictly from window scroll progress (0.0 to 1.0):
1. Beat 1 (0.00 - 0.25): Mascot at rest waving softly. Copy: Relatable developer pain ('Ready to code, or did another 40-hour tutorial just put you to sleep?').
   - Mascot Tap Action: Raycaster detects taps; triggers a surprised inspect animation (perks up +15 deg, scans left-right, springs back).
2. Beat 2 (0.25 - 0.50): Mascot smoothly twists 45 degrees along the Y-axis and extends a paw presenting a floating Neo-Clay solution bubble ('Stop memorizing syntax. Build muscle memory.').
3. Beat 3 (0.50 - 0.75): Mascot faces front; the goggle visor translates forward along the Z-axis (+4.5mm), revealing an illuminated inner golden logic core. Three staggered clay cards display the 3 pillars (Touch Real Syntax, Zero Setup Friction, 3-Minute Nodes).
4. Beat 4 (0.75 - 1.00): Mascot launches upward and drops down with squash-and-stretch physics directly onto the primary CTA card, sitting on it and pointing downward. Primary CTA: full-width Neo-Clay button 'Let\'s Go ->'. Dynamic island auto-expands.

PERFORMANCE & COMPLIANCE:
- Cap pixel ratio at 1.75 on mobile devices.
- Adhere strictly to the 20 UX Laws (Fitts's >= 48px touch targets, Doherty < 400ms feedback, Hick's single-path flow).
- Structure clean, modular React components: DynamicIsland.tsx, MascotCanvas.tsx, ScrollOverlay.tsx, and ClayCard.tsx.
- Zero external video files, zero audio files. Deliver production-ready code with complete types and zero placeholders.
```