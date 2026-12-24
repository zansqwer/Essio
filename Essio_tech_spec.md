# Essio — Concept Demo Tech Spec (v1)

v1 describes the demo as built: an iPhone-style web app opened by holding a post. It replaces v0, which was desktop-first, used react-three-fiber, and opened Essio from a button on each post.

## 0. Scope: this is a concept demo only

The goal of this build is a single interactive demo that:

1. Simulates browsing an X-like feed on an iPhone.
2. Lets the user hold a post to open Essio underneath it.
3. Plays the two core features end to end: **Enemy Camp (break the wall, explore four camps)** and **Vibe forecast**.

Everything runs on **mock data**. The purpose is to prove the feel and the interaction, not to integrate with real X.

### Explicitly OUT of scope for this demo
- No real X integration, no DOM scraping, no X API.
- No backend, no LLM calls, no live emotion classification (all classification results are pre-authored mock data).
- No native iOS build. This is a web app shaped like an iOS app; see Section 9 for the native path.
- No user accounts, no persistence. Reloading resets everything.

---

## 1. What the demo must prove
- The "cross the wall" moment feels physical and satisfying (the single most important thing to nail).
- The camps read as places standing in one space to look around and walk into, not items in a list.
- Vibe forecast feels like a quick glance before entering a comment section.
- Essio stays passive: nothing opens until the user holds a post.

If a viewer of the demo comes away wanting to visit more camps, the demo succeeded.

---

## 2. Architecture
A single-page web app. No server. All data is local mock JSON bundled with the app.

```
app/src
├─ App.tsx            device frame, feed on top, Essio space underneath
├─ Wordmark.tsx       the name, drawn as one vector
├─ Intro.tsx          the first page, one big button into the feed
├─ store.ts           Zustand store: which post, which view, which camps were visited
├─ data/posts.json    mock posts, replies and opposing-camp posts
├─ feed/              X-like feed, long press, post and reply rows
├─ essio/             the space: hub, scan, camps, rooms, vibe, "all clear"
│  ├─ EssioSpace.tsx  view switching and timed transitions
│  ├─ CampWorld.tsx   swipe, tap and keyboard control of the camp ring
│  ├─ Vibe.tsx        icons, percentages and filtered replies
│  ├─ Room.tsx        inside a camp, with swiping to the next one
│  ├─ Scan.tsx        the short wait, with rotating search lines
│  └─ config.ts       names, colours and model for each room and vibe category
└─ three/
   ├─ stage.ts        shared renderer and frame loop
   ├─ models.ts       the clay-style props
   ├─ scenes.ts       single-prop scene and vibe icons
   ├─ introScene.ts   the echo chamber on the first page
   └─ campWorld.ts    wall, camp ring, campfire, camera
```

### View flow
```
intro ──tap──▶ closed (the feed)

closed ──hold──▶ hub ──▶ scan ─┬─ camp ─▶ crossing ─▶ rooms ⇄ room
                               ├─ vibe ─▶ vibe
                               └─ no data for this post ─▶ nothing
```
**Each search runs once.** Once a scan has finished, opening the same feature on the same post again goes straight to the result, with no scan and no wall, even after closing Essio. Every post and each of the two features count separately. A scan left halfway does not count and starts over. Reloading resets this.

Back steps up one level (room → rooms → hub → closed); Escape does the same. The close button and tapping the feed both return straight to the feed.

---

## 3. Stack
| Layer | Choice | Notes |
|-------|--------|-------|
| Build tool | Vite | `npm run dev`, or `npm run build`, which type-checks first. |
| UI | React 19 + TypeScript | |
| 3D | three.js, used directly | No react-three-fiber or drei. See Section 7 for why. |
| State | Zustand | One small store. |
| Data | Static mock JSON | See Section 8. |
| Styling | Plain CSS | One stylesheet. |
| Fonts | Bricolage Grotesque (display and wordmark), system UI (feed) | Bricolage Grotesque loads from Google Fonts. |

Avatars are illustrations from DiceBear (Notionists, CC0), so no real person's face is attached to a political opinion. Offline, avatars fall back to initials and fonts to system faces.

---

## 4. The iPhone shell and the feed

**Shell.** On a phone the app fills the screen and respects the safe areas. At 500px and wider it sits inside an iPhone frame, so it can be demoed on a desktop. A manifest, icon and Apple meta tags let it be added to the Home Screen and run without browser chrome.

**Intro.** Every load starts on an introduction page, before the feed. The whole screen is one button.
- The name is a drawn wordmark (`Wordmark.tsx`), also used in the Essio header, where it is small and all white: heavy, tightly set letters with a blue first S (`#1d9bf0`), whose O is a broken ring with a round orange speech bubble, three dots inside, in the gap.
- Copy, top to bottom: the wordmark, "Your echo chamber debunker", "Tap anywhere to enter Essio".
- One 3D object tells the story: a round brick echo chamber with a blue voice and its copies inside. At 0.9s its front bursts open, and from 1.5s an orange voice floats up to the gap. The copies move in unison; the other voice keeps its own time. From then on the front blue voice and the orange one talk in turns, on a loop: three dots add up one by one, stay, and go one by one as the reply begins (2.2s each). The one listening keeps a single dot at 75% size. The bubbles are frosted glass (transmission in `MeshPhysicalMaterial`): the bricks show through, blurred and tinted. The dots stay solid. The copies are duller and barely lit, so the front voices stand out. Otherwise only slow drifting is left.
- It borrows what comes later: the bricks of the Enemy Camp wall, the blue light, and orange for the other side.
- The words show first. Starting WebGL blocks the page for a moment, so the 3D scene waits until they are painted, then fades in.
- A tap works at any moment, even mid-animation. The camera walks in through the gap (0.65s) while the page fades into the feed.

**Feed.** A scrollable timeline that follows the current X iPhone app (checked December 2026): black background, logo row, topic tabs, Grok, bookmark and share icons, a floating glass tab bar and a compose button. The bars around the timeline are scenery (`feed/XChrome.tsx`) and do nothing when tapped. The mock set covers two behaviours:
- Seven partisan posts on US political and social issues, each with full Enemy Camp and Vibe: AI and NVIDIA, voter ID, ICE, trans athletes, guns, abortion, taxing billionaires. Three authors lean left and four lean right. The feed alternates between them, starting with an invented investor who quotes an invented senator's call to rein in AI and disagrees with it. In that post, agreement and serious talk far outweigh sarcasm. Bot accounts are balanced too: one left-styled, one right-styled, the rest without politics.
- One mundane post, whose Enemy Camp gives the honest "nothing here" response. Its Vibe forecast still shows its replies.

All political accounts and quotes are invented. Their handles are 16 characters or longer, over X's limit of 15, so they cannot match a real account. No real politician is named.

**Opening Essio.** Hold a post for 480ms. The post shrinks slightly and glows while charging. Scrolling, drifting more than 10px or lifting early cancels it. The "···" button does the same thing for keyboard and VoiceOver users.

Until the user opens Essio for the first time, a small label floats over the feed: "Hold any post to look underneath", beside a tiny post being held down. It then stays away until reload.

After a hold, the click produced by lifting the finger must be ignored. Otherwise it lands on whatever has just appeared and closes Essio immediately.

**The drawer.** The feed becomes a drawer with rounded bottom corners, and the Essio space shows underneath.
- Its height is **fixed in every view**: tabs, author line and five lines of the post (`--peek`).
- The logo row folds away, and the held post scrolls to the top of the drawer. On closing, the feed returns to where it was.
- Pulling the drawer down closes Essio from any view. It follows the finger, closes after 90px or a quick flick, and otherwise springs back. A tap on the drawer also closes it.
- The light under the drawer is X blue (`#1d9bf0`), and turns red inside Enemy Camp. Both are kept soft at 55% strength (`--glow-level`). The hold glow and the hold label use the same blue family.
- The hub lists Vibe forecast first, then Enemy Camp. Both cards are neutral, raised buttons with an arrow; colour comes only from the prop and a soft glow of its accent behind it. Pressing one pushes it down. The camp rooms keep their full gradients.
- Scrolled content fades out behind the Essio header instead of being cut at its edge.
- The space starts 60px behind the drawer, so its top edge never shows beside the rounded corners.

---

## 5. Feature: Vibe forecast
A quick read of the post's comment section.

- Opens with one sentence on the current mood (`summary`), written per post. It describes tone and topic, never who is right.
- Reads the precomputed breakdown from mock data: sarcasm (`shade`), serious talk (`serious`) and agreement with the post (`agree`).
- Suspected bots are not a category. A small label gives their share of all replies; they are left out of the percentages and the list. The same label says how many replies the forecast is based on, and the list says how many were picked to show.
- Three 3D icons stand in a row, each above its percentage: sunglasses, speech bubbles, thumbs up. All are the same size; only the number carries the data. The row is short, so the first reply shows without scrolling.
- Tapping an icon or its number filters the replies listed below; tapping it again shows them all.

A feature without data for the post returns the honest response: a sleeping cat, a white flag, "All clear", and the post's own `nothingHere` line.

---

## 6. Feature: Enemy Camp (the centerpiece)
This is where the 3D budget goes.

1. The user taps **Enemy Camp** in the hub, and a scan plays (2.1s). Three search lines take turns, then the wall breaks. Later visits to the same post skip steps 1 and 2.
2. **Break the wall (2.3s).** A brick wall rumbles, then bursts outward past the camera, which pushes through. Only the campfire and the empty ground show behind it.
3. **The camps.** The wall and the camps are **one continuous scene**, with no cut. Once the bricks have flown past, the four camps and their names fade in together (from 1.45s to 2.3s). They stand in a ring around a campfire, two large in front and two smaller behind. Names always show, even when another camp stands in front.

| Camp | Data key | Prop |
|------|----------|------|
| Meltdown | `meltingDown` | Angry bomb |
| Arguments | `arguing` | Scales and an open book |
| Clowning | `funny` | Clown |
| Attacks | `attacking` | Skull and crossed swords |

4. **Look around.** Swiping turns the ring, which settles on the nearest 45° step. The left and right arrow keys do the same.
5. **Walk in.** Any camp can be tapped, including the ones behind. It turns to the front as the camera moves in, then its room opens. A swipe must never count as a tap.
6. **Inside** is a list of mock opposing-camp posts in plain text, verbatim, with no summary and no editorializing. Swiping sideways, or the "Next camp" button at the end, goes straight to the next camp; dots show which of the four this is.
7. **Coming back** places the user in front of the camp they just left.

Presentation rules:
- Camps are grey stone until visited or facing front, then they light up in colour. Visited camps stay lit until Essio is reopened.
- **Names are objects in the scene**, fixed in front of each camp. They do not float, slide or bob, and anything in front of them covers them.
- The subtitle appears only for the camp facing front, in the same small style as the swipe hint.
- The swipe hint disappears for good once the user has turned the ring (until reload).

The rooms are pre-sorted in the mock data by emotion and form, never by stance. Keep the names about *how* people are talking, not *what side* they are on.

---

## 7. 3D guidance

**Look.** Rounded, matte, clay-like game props on cobbled plinths. The Enemy Camp and "All clear" props have a word embossed on the front edge; the four camps do not. Each prop uses four materials: light, mid, dark and one accent colour. Everything is modelled in code; there are no model files or textures to load.

**One renderer.** iOS Safari limits how many WebGL contexts can be live at once. A single hidden renderer therefore draws every scene and copies each result into an ordinary 2D canvas. Those canvases can be clipped, skewed and scrolled like any other element. This is why the demo uses three.js directly instead of react-three-fiber.

**Performance.**
- The frame loop is capped at about 40fps and pixel density at 2x.
- Every prop is modelled from many parts, then the parts are merged into one mesh per material. The look is unchanged and a prop takes a handful of draw calls. Parts that a scene moves on their own, such as the dots in the intro bubbles, are named and left out.
- Off-screen canvases are not drawn, and the loop stops when nothing is mounted.
- Scenes release their geometry, materials and textures on exit, so repeated visits do not leak memory.
- Shaders are compiled shortly after load, so the first reveal does not stutter.

**Text.** Posts are always HTML, never 3D, so they stay legible. Only the camp names and subtitles live in the scene, and each camp also has a real button with an accessible label.

**Reduced motion.** When the system asks for less motion, the wall is skipped and props hold still. The intro shows the chamber already open.

---

## 8. Mock data shape
Types are in `app/src/types.ts`.

```json
{
  "posts": [
    {
      "id": "p1",
      "type": "partisan",
      "author": { "handle": "@example", "name": "Example", "avatarColor": "#1d9bf0", "avatar": "https://…", "verified": true },
      "time": "2h",
      "text": "…the post body…",
      "stats": { "replies": 1200, "reposts": 340, "likes": 5600, "views": 2400000 },
      "vibe": { "summary": "Mostly jokes, with a few serious replies.", "shade": 46, "serious": 22, "agree": 32, "bots": 17 },
      "replies": [
        { "handle": "@reply", "name": "Reply", "avatarColor": "#7856ff", "avatar": "https://…", "time": "1h", "likes": 412, "text": "…", "category": "shade" }
      ],
      "enemyCamp": {
        "meltingDown": [{ "handle": "@other", "name": "Other", "avatar": "https://…", "text": "…" }],
        "arguing": [],
        "funny": [],
        "attacking": []
      }
    },
    {
      "id": "p7",
      "type": "mundane",
      "vibe": { "summary": "Everyone is on the cat's side.", "shade": 44, "serious": 18, "agree": 38, "bots": 5 },
      "enemyCamp": null,
      "nothingHere": "This is just a cat being a cat. No battlefield here."
    }
  ]
}
```
The second post is shortened to the fields that differ.

- `type` is `partisan`, `lively` or `mundane`.
- `quote` is optional and makes the post a quote repost: `{ author, time, text }` of the quoted post, shown in a bordered card under the text. Vibe and Enemy Camp answer the outer post.
- `shade`, `serious` and `agree` are percentages and must add up to 100, counted without suspected bots. `bots` is separate: its share of all replies.
- A reply's `category` is `shade`, `serious` or `agree`, and drives the icon filter. `bots` keeps a reply in the feed thread but out of Vibe.
- `vibe: null` or `enemyCamp: null` leads to the "nothing here" response, which shows `nothingHere`.

---

## 9. Deferred to after the demo (do NOT build now)
For context only, so the demo is structured to grow into these later:
- Native iOS app: wrap this same code with Capacitor. Building it needs a Mac with Xcode. Haptic feedback on the hold also waits for this, because iPhone browsers do not support vibration.
- An in-app X browser that reads the real current post and its replies from the X DOM in the user's own session.
- Finding the real opposing camp via quote-tweet harvesting (people quote-tweet to dunk, so quote-tweets are disproportionately the opposing voices; this is the planned low-bias, low-cost source).
- A backend that batches scraped text to an LLM for live emotion classification, with caching by tweet ID.
- The real-world risks that come with all of the above (X ToS, anti-automation rate limits, App Store review, DOM fragility).

None of these are needed to prove the concept.

---

## 10. Status and known limits

Everything in Sections 4 to 8 is built. It has been tested with simulated touch and mouse input in headless Edge, at widths from 320 to 430px and in the desktop frame.

Open items:
- **Not yet tried on a real iPhone.** Gesture feel and 3D frame rate need checking there.
- The test scripts used so far are not in the repository.
- Posts longer than five lines are cut off in the drawer; tapping the drawer returns to the feed to read the rest.
- At 320px wide, the tops of the rear camps slightly overlap the ESSIO wordmark.
- On short screens the camera looks down as a camp comes to the front, so its subtitle stays above the bottom edge. The rear camps then sit partly behind the header.
