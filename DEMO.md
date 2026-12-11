# PockEaT — Video Walkthrough & Recording Script (`DEMO.md`)

**Target length:** 95–115 seconds  
**Recommended setup:** Desktop browser at `1440 × 900` (or `1280 × 800`), light theme (default).  
Press **`R`** before recording to load a clean Bihar Month-End scenario. Press **`D`** if you want the Demo Director visible on a second screen (keep it hidden during recording for a clean studio look).

---

## Pre-Flight Checklist

- [ ] Run `npm run dev` and open `http://localhost:5173`.
- [ ] Verify Priya's Pocket Strip reads **Safe today: ₹30** (`₹180 left · 6 days to go`).
- [ ] Optional: Keep **Split View** ready via keyboard shortcut **`S`** (Priya on left, Rohan on right).

---

## Second-by-Second Click Path

| Time | Action | What Judges See | Suggested Voiceover |
|------|--------|-----------------|---------------------|
| **0:00 – 0:12** | Start on Priya's **Home** screen. Point to the sticky **Pocket Strip**. | Warm PockEaT UI, month-end banner, **Safe today: ₹30** (`₹180 left · 6 days left`). | *"Meet Priya, a second-year student from Bihar. It's exam week and month-end — she has ₹180 left for 6 days, so her Pocket Meter shows ₹30 safe to spend today."* |
| **0:12 – 0:22** | Tap the **Homesick** mood chip. | Smooth layout re-rank animation: **Litti Chokha (Bihar)** jumps straight to **#1** with red *"Over today's limit"* pill, *"Why this?"*, and glowing **Split it → ₹95 each** button. | *"She taps Homesick. Mood Picks re-ranks by mood, home state, and pocket — Litti Chokha from Bihar rises to #1, clearly marked over today's limit, with a Half-Plate option."* |
| **0:22 – 0:34** | Tap the **Litti Chokha** card to open the draggable bottom sheet. | Plate hero, animated **Pocket impact** bar comparing solo ₹190 vs Half-Plate ₹95 (`₹75 dish + ₹20 delivery`), saving **₹95**. | *"In the dish sheet, the Pocket impact bar shows solo ordering would wipe out her ₹180. Splitting Half-Plate cuts both dish and delivery in half — ₹95 each, saving ₹95."* |
| **0:34 – 0:46** | Tap **Half-Plate · ₹95 each** → verify **Whole college** & **Hostel Gate** → tap **I'll take half · ₹95**. | Safety copy (*"Only verified students from your own college"*), public drop points, then **pulsing radar animation** + 10:00 countdown. | *"Matching is opt-in and college-only. Priya picks Whole College and Hostel Gate — never private rooms — and taps I'll take half."* |
| **0:46 – 1:00** | Press **`S`** to open **Split View** (Priya left, Rohan right). On Rohan's phone, tap **I'll take half · ₹95** on the live campus alert banner (or wait for 6s auto-match). | Instant sync across both phones! Confetti burst, avatars connect, **Match found!** with *"Also from Bihar"* chip, animated split breakdown counting up **You save ₹95**. | *"Watch both phones live: Rohan from Block C — also from Bihar — sees the live campus split and accepts. Instant match, ₹95 saved each, and a quick chat to say hi."* |
| **1:00 – 1:16** | Tap **Pay ₹95 · Confirm Split** on Priya's phone. Watch stepper auto-advance (`Preparing → On the way → Reached the gate`). | Large **4-digit Gate OTP**, live stepper, **"You ate together 🍛"** celebration card with `+1 Half-Plate` streak, and Pocket Meter live update (`−₹95`). | *"One combined order goes to the Hostel Gate with a shared OTP. Both students eat together, earn a Half-Plate streak, and their Pocket Meters update live."* |
| **1:16 – 1:28** | Press **`S`** (back to single phone), tap **Roots** tab → tap **Request on campus** on the Bihar cuisine-gap card. | Bihar dishes + **Campus cuisine gap** (*"23 searches this week, 1 nearby vendor"* · Simulated) increments live demand vote. | *"In Roots, students explore home-state dishes and pool campus demand for underrepresented cuisines like Bihari food."* |
| **1:28 – 1:50** | Press **`I`** to switch to **Insights (Swiggy View)**. Scroll past KPIs, match-rate chart, cuisine-gap chart, drag a **Unit-Economics** slider, and show the 6-week pilot plan. | Recharts graphs, live-updating projected incremental orders & break-even weeks, honest `Simulated / Projected` tags, and primary survey slot. | *"For Swiggy, this unlocks campus growth: lunch/dinner match peaks, ranked regional vendors to onboard, interactive campus unit economics, and a 6-week single-campus pilot."* |

---

## Recovery Tips During Recording

- Missed a click or want a fresh take? Press **`R`** anytime for an instant clean reset.
- Want faster/slower auto-matching without clicking Rohan's phone? Press **`D`** and drag the **Auto-match delay** slider (2–15s).
- Want to demonstrate dark mode? Tap the moon icon in Home header or the toggle in **Me**.
