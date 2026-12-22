# Essio — Concept Demo Tech Spec (v0)

## 0. Scope: this is a concept demo only

The goal of this build is a single interactive demo that:

1. Simulates browsing an X-like feed of posts.
2. Lets the user trigger Essio on a post.
3. Plays the two core feature interactions end to end: **Go to the Enemy Camp (cross-the-wall + rooms)** and **Vibe Detection**.

Everything runs on **mock data** in a normal desktop browser. The purpose is to prove the feel and the interaction, not to integrate with real X.

### Explicitly OUT of scope for this demo
- No real X integration, no DOM scraping, no X API.
- No backend, no LLM calls, no live emotion classification (all classification results are pre-authored mock data).
- No native iOS build, no Capacitor/WebView wrapper, no App Store concerns.
- No user accounts, no persistence.

These are all deferred to a later phase (see Section 9). Keeping them out now is what makes the demo buildable fast.

---

## 1. What the demo must prove
- The "cross the wall" moment feels physical and satisfying (the single most important thing to nail).
- The Rooms model reads as "push a door open and explore," not "tap a list item."
- Vibe Detection feels like a "battle forecast" glance before entering a comment section.
- Essio stays passive: nothing happens until the user taps.

If a viewer of the demo comes away wanting to push more doors, the demo succeeded.

---

## 2. Architecture
A single-page web app. No server. All data is local mock JSON bundled with the app.

```
Essio demo (web app)
├─ Mock X feed (looks like an X timeline, fully fake)
├─ Essio trigger (a button/affordance on each post)
└─ Essio overlay (3D)
   ├─ Vibe Detection view (precomputed percentages for the post's comment section)
   └─ Go to the Enemy Camp
      ├─ cross-the-wall transition (3D)
      └─ Rooms (mock opposing-camp posts, pre-sorted into emotion buckets)
```

---

## 3. Stack
| Layer | Choice | Notes |
|-------|--------|-------|
| Build tool | Vite | Fast dev server, instant preview in desktop browser. |
| UI | React | Pairs with the 3D renderer. |
| 3D | Three.js via react-three-fiber + drei | Declarative 3D components for the wall traversal and the room doors. |
| State | Zustand or React context | Light. Tracks which post is active, which view/room is open. |
| Data | Static mock JSON | See Section 8. |
| Styling | Plain CSS / Tailwind | For the readable text (feed, tweet content inside rooms). |

Run target: `npm run dev`, open in a desktop browser. That is the whole "simulate on a computer" story for this phase.

---

## 4. The mock X feed
Build a scrollable timeline that visually resembles X (avatar, handle, post text, reply/like/repost counts). It is entirely fake and self-contained. Include a small set of posts of different types so the demo can show different Essio behaviors:

- A clearly partisan/controversial post (drives the full Enemy Camp + rooms flow).
- A post with a lively comment section (drives an interesting Vibe Detection breakdown).
- A mundane post (a cat photo) to demo the passive "nothing here" honesty response.

Each post has an Essio trigger affordance. Nothing about Essio appears until that trigger is tapped (passive mode).

---

## 5. Feature: Vibe Detection
When triggered on a post, show a quick "battle forecast" of that post's comment section.

- Pull the precomputed breakdown from the post's mock data, e.g. `{ shade: 68, serious: 20, bots: 12 }`.
- Render it as a glanceable, slightly playful forecast, not a sterile chart. This is the lower-3D-budget feature; a clean animated bar/segment display is enough.
- Tone: "This comment section: 68% throwing shade, 20% serious, 12% suspected bots."

For the mundane post, Vibe Detection (and Enemy Camp) instead returns the honest "nothing here" response with personality (e.g. "Just a cat photo. No battlefield here.").

---

## 6. Feature: Go to the Enemy Camp (the centerpiece)
This is where the 3D budget goes.

1. User taps "Go to the Enemy Camp" on a partisan post.
2. **Cross-the-wall transition (3D):** a camera traversal through or over a wall into the opposing space. This should feel physical and a little theatrical. Make it the standout moment.
3. **Rooms:** present a few doors/spatial volumes, each a mock emotion bucket:
   - 🔥 melting down
   - 🧠 making arguments
   - 🤡 being funny
   - 👹 personal attacks
4. User pushes a door open. Inside is a list of **mock opposing-camp posts** authored to fit that bucket, shown as plain readable text (verbatim style, no summarization, no editorializing).
5. User can back out and open a different door.

The rooms are pre-sorted in the mock data by emotion/form, never by stance. Keep the door labels about *how* people are talking, not *what side* they are on.

---

## 7. 3D guidance
- Spend effort on (a) the wall traversal and (b) the room doors. Everything else can be simple.
- Tweet text inside rooms = plain HTML/CSS, not 3D (must stay legible).
- Keep it performant even though this is desktop-first: clean up scenes on exit so repeated cross-overs do not leak memory. This habit matters when the demo later moves to a phone.
- Include a basic reduced-motion fallback for the traversal.

---

## 8. Mock data shape (suggested)
```json
{
  "posts": [
    {
      "id": "p1",
      "type": "partisan",
      "author": { "handle": "@example", "name": "Example", "avatar": "..." },
      "text": "…the post body…",
      "stats": { "replies": 1200, "reposts": 340, "likes": 5600 },
      "vibe": { "shade": 68, "serious": 20, "bots": 12 },
      "enemyCamp": {
        "meltingDown": ["mock post", "mock post"],
        "arguing":     ["mock post", "mock post"],
        "funny":       ["mock post"],
        "attacking":   ["mock post"]
      }
    },
    {
      "id": "p2",
      "type": "mundane",
      "author": { "...": "..." },
      "text": "my cat just knocked over a plant lol",
      "vibe": null,
      "enemyCamp": null,
      "nothingHere": "Just a cat photo. Even the enemy camp thinks it's cute. No battlefield here."
    }
  ]
}
```

---

## 9. Deferred to after the demo (do NOT build now)
For context only, so the demo is structured to grow into these later:
- Native iOS app via Capacitor/WebView with an in-app X browser.
- Reading the real current post and its replies from the X DOM in the user's own session.
- Finding the real opposing camp via quote-tweet harvesting (people quote-tweet to dunk, so quote-tweets are disproportionately the opposing voices; this is the planned low-bias, low-cost source).
- A backend that batches scraped text to an LLM for live emotion classification, with caching by tweet ID.
- The real-world risks that come with all of the above (X ToS, anti-automation rate limits, App Store review, DOM fragility).

None of these are needed to prove the concept. Build Section 2 first.

---

## 10. Build order
1. Mock X feed that scrolls and looks plausible.
2. Essio trigger + the overlay shell (passive: appears only on tap).
3. Vibe Detection view from mock data (the simpler feature first, to wire the data flow).
4. Cross-the-wall 3D transition.
5. Rooms with mock opposing-camp content.
6. The mundane-post "nothing here" honesty response.
