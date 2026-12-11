# PockEaT

> *Eat what you crave, from home, with a buddy, within your pocket.*

**Concept prototype for Swiggy Food for Thought 2.0 — not an official Swiggy product.**

PockEaT is an interactive, mobile-first campus layer concept built with Vite, React 18, TypeScript, Tailwind CSS, Framer Motion, Zustand, and Recharts. It runs 100% offline with zero remote image dependencies and includes a dual-phone **Split View** (Priya + Rohan) and a **Swiggy-side Insights Dashboard**.

---

## Features

1. **Half-Plate (Hero):** Opt-in campus dish sharing for "Serves 2" dishes. Verified students from the same college split both the dish price and the delivery fee into one combined order at a public drop point (Hostel Gate, Common Room, or Library Lobby).
2. **Pocket Meter:** Monthly food budget tracker with live remaining balance, "Safe today" figure (`floor(remaining / daysLeft)`), affordability pills on every dish, and Month-End mode.
3. **Roots:** Regional home-state dish discovery, campus cuisine-gap telemetry (`Simulated`), and demand pooling ("Request on campus").
4. **Mood Picks:** Opt-in mood chips + Hinglish-aware free-text mood & price parser (`Kuch spicy aur sasta chahiye under 100`) with transparent "Why this?" explanations.
5. **Insights (Swiggy View):** Business-case dashboard with 10-minute match-rate curve, cuisine-gap vendor onboarding priority list, hostel-zone demand tiles, interactive **Unit-Economics Playground**, 6-week pilot timeline, and primary survey evidence panel.
6. **Swiggy MCP Adapter (`src/services/swiggyMcpAdapter.ts`):** Clean `FoodDataSource` interface backed by `MockDataSource` by default, with a configurable `SwiggyMcpDataSource` stub ready for verified Swiggy MCP tool wiring.

---

## Setup & Commands

```bash
npm install
npm run dev      # Start local dev server (http://localhost:5173)
npm test         # Run Vitest unit tests for budget, ranking, matching, mood parser, insights
npm run build    # Type-check + production build
npm run preview  # Preview production build locally
```

---

## Keyboard Shortcuts (Demo Mode)

| Key | Action |
|-----|--------|
| `D` | Toggle **Demo Director** floating panel |
| `S` | Toggle **Split View** (Priya on left, Rohan on right; degrades to tab switcher below 1100px) |
| `I` | Toggle **Insights (Swiggy View)** dashboard |
| `R` | Reset to the initial **Bihar Month-End Scenario** |

---

## Swapping in Real Primary Survey Data

Do **not** fabricate survey findings. To populate the **Primary Campus Survey Evidence** panel in Insights with real responses, edit [`src/data/survey.json`](src/data/survey.json):

```json
{
  "respondents": 142,
  "skippedForPricePct": 78,
  "wouldShareWithCollegeMatePct": 71,
  "missHomeFoodPct": 84,
  "trackFoodSpendPct": 63,
  "topSafetyConcern": "Matching only with verified students from my own college",
  "source": "Primary campus survey (n=142, Sunrise Campus)"
}
```

Any field left as `null` automatically renders `—` with an instructional hint in the UI.

---

## Scripted 90–120 Second Demo Path

See [`DEMO.md`](DEMO.md) for the exact second-by-second click path and voiceover guide.

---

## Deployment & Privacy Notice

Keep the repository and any preview deployment **private** (e.g., Vercel Password Protection or unlisted preview) in compliance with competition rules against public sharing prior to official approval.
