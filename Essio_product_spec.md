# Essio — Product Spec

> One-line positioning: "X-ray vision" for scrolling social media. See what kind of battlefield a comment section is before you walk in, and see what a post looks like through the eyes of the opposing tribe.

This document defines what Essio is and the design rules behind it. It is platform/topic-agnostic on purpose; the technical implementation lives in a separate tech spec.

---

## 1. Product spine: X-ray vision for social media

Both core features answer the same emotion: **seeing what you normally cannot see.**

- Go to the Enemy Camp: see what the hidden other tribe is actually thinking
- Vibe Detection: see the hidden real composition of a comment section

What Essio sells is not "enlightenment." It is the thrill and sense of control from voyeurism plus an information edge.

**Hard rule: the narrative spine is emotion, not a civic mission.** Essio does have a long-term effect (reducing polarization, building critical-thinking habits), but that effect is a byproduct, never the pitch. The moment the product starts presenting itself as "a tool to make you think better," it becomes a chore and dies. Users come to feel good; the thinking happens on its own.

---

## 2. The two core features (not equal in role)

### 2.1 Go to the Enemy Camp (the hook: acquisition and wow)
**Function:** the user taps once on a post to see what the opposing camp is saying about this post or this topic.

**The entertainment core is "unboxing," not "balance."** When you cross over you do not know which you will get:

- Sometimes the other side is melting down and being dumb, which feeds superiority and satisfaction
- Sometimes the other side lands a real point, which feeds novelty and the "huh, that actually makes sense" reaction

The uncertainty itself is the dopamine. The user just wants to open the box to see whether it holds a joke or a genuine insight.

**Why this is the hook:** it is the most distinctive and hardest-to-copy feature, because it depends on cross-ideological sourcing as a moat. It is the thing that gets screenshotted, shared, and argued about.

**Tone: war and spectacle.** Explicitly admit "us vs them"; do not fake neutrality. A neutral, gentle framing kills the entertainment energy.

### 2.2 Vibe Detection (retention and habit)
**Function:** before entering a comment section, give a "battle forecast."

Example rendering: "This comment section: 68% throwing shade, 20% serious discussion, 12% suspected bots."

**Why this is retention:** very high trigger frequency (usable every time the user is deciding whether to open a comment section), so it becomes a daily habit. It is not highly distinctive on its own, but the hook brings people in and the habit keeps them.

### 2.3 Relationship between the two
One drives the wow (Go to the Enemy Camp), the other drives the daily routine (Vibe Detection). **They must not be packaged as two co-equal protagonists.** If they are, the narrative is forced to find their common ground, and the most convenient common ground is the civic mission, which drags the product back into chore territory.

---

## 3. The core editorial principle: show the real spectrum, by honesty not additives

The other side already contains both dumb responses and good arguments at the same time. Essio does not add, filter, or beautify. It honestly presents the real composition of the other side.

- Show only the dumbest of the other side: Essio becomes a polarization machine
- Show only the best of the other side: Essio is preaching, and users can smell it
- Show the real composition: honest, fun, and the long-term effect takes care of itself

The critical consequence: **the long-term effect is delivered as an optional entrance the user chooses to walk through, never as content pushed at them.** Essio never nags, never evaluates, never hints at what the user "should" look at.

---

## 4. The Rooms model (how the opposing camp is presented)

When the user crosses over, Essio does **not** compute a ratio like "10% has substance." A ratio is itself a judgment that pre-decides the conclusion for the user ("most of the other side is garbage"), so they stop looking. That quietly betrays the whole principle of letting users discover the spectrum themselves.

Instead, Essio gives the user a few **rooms** and lets them push the doors open themselves. Judgment is fully handed back to the user. A percentage is a cold dashboard; a room is exploration and curiosity ("which door do I want to push?"). It turns crossing over from "reading a report" into "walking through a haunted house," matching the unboxing core.

### 4.1 What the rooms are sorted by (the critical constraint)
**Sort rooms by emotion and form of speech (safe). Never sort by stance or content of viewpoint (this leaks bias back in).**

Safe room examples:
- 🔥 The ones melting down (emotional mockery, venting)
- 🧠 The ones making arguments (presenting reasoning)
- 🤡 The ones being funny (memes, trolling)
- 👹 The ones doing personal attacks

These rooms are sorted by the form and emotion of the speech, not the rightness or wrongness of the stance. Judging "is this venting or arguing" carries far less bias than judging "is this correct." This is the same low-bias emotion classification used by Vibe Detection, reused as the sorting logic for crossing over. One mechanism, two uses.

**Counterexample that reopens the bias hole:** sorting rooms by sub-stance, e.g. "Moderate Opposition room / Radical room." That is the system making a political judgment again. Do not do this.

### 4.2 What is inside the rooms
When the user pushes open any door, inside is the other side's **verbatim, untouched original speech**. They read and judge for themselves. Essio did exactly one thing: sort the doors by emotion. It never says who behind which door is right.

### 4.3 Where the long-term effect lives
The "🧠 making arguments" door is the one place a good counter-argument can reach the user. But it is just one of many rooms, and the user chose to open it, so it never preaches. People who want jokes open the "🔥 meltdown room" and are never disturbed. Over time the user builds an intuition on their own: **the other side is not a monolithic bloc of idiots; it is a group with a spectrum.** That is the entire civic payoff, delivered without a single moment of preaching.

---

## 5. Two scenarios for sentiment analysis (different bias profiles)

Sentiment analysis appears in two places and must be handled differently:

- **Scenario 1, crossing over to the other side:** use the Rooms model, no ratios. Avoid any meta-judgment that draws the conclusion for the user.
- **Scenario 2, Vibe Detection on the original post's own comment section:** percentages are fine. It analyzes **emotion**, not **stance**, so bias is naturally low (the linguistic features of mockery, seriousness, and bot-like text are relatively objective).

Both scenarios share the same low-bias emotion-classification engine; only the presentation differs (Scenario 1 gives doors, Scenario 2 gives ratios).

---

## 6. Passive mode and the "nothing here" state

### 6.1 Essio is passive
Essio is always quiet and reacts only when the user taps. It never pops up on its own. This is a deliberate choice: a system that decides on its own which posts are "worth" intervening on would need a content classifier, and that classifier would itself make a value judgment (what counts as "controversial" or "worth examining"), reintroducing bias through the back door. Passive mode avoids that entirely. The cost is a retention risk (users may forget Essio exists), which the product must address through habit-forming features like Vibe Detection rather than through unsolicited pop-ups.

### 6.2 The edge case: user taps a boring post
In passive mode, the user will sometimes tap a mundane post with no controversy and no drama. Essio cannot show a blank, but must not force out an analysis. Because the user tapped on purpose, Essio honestly saying "there's nothing worth digging into here" does not disappoint; it builds trust. A tool that dares to say "nothing here" is more credible than one that manufactures an analysis every time.

Handle it in three layers, most to least common:

**Layer 1, honesty with a touch of humor (most common).** Respond with personality, not a cold "no relevant content." Examples: "This is just a cat photo. Even the enemy camp thinks it's cute. No battlefield here." / "Scanned it. No hidden agenda, just sharing. Scroll on." The "nothing here" conclusion is itself useful information: the reassurance of "I checked, this one is clean."

**Layer 2, make something boring slightly fun (occasionally).** If the post has no controversy but contains a small unboxable detail, give a lightweight easter egg, but never pretend it matters. Example: "By the way, that figure is from 2019, not this year." Deliver and stop. Otherwise fall back to Layer 1.

**Layer 3, hand the choice back (fallback).** If there is not even an easter egg, give a low-key exit: "No obvious controversy here. Still want me to check whether the other side is discussing this topic?" If the user taps, scrape; if not, end.

### 6.3 The one red line
Never fabricate drama to fill the screen. The worst failure is forcing "this cat photo actually implies the controversy of pet commercialization" under a cat photo. It instantly kills trust because the user knows it is bullshit. Better to say "nothing here."

---

## 7. Stance determination and the bias architecture (the most critical design)

### 7.1 User profile: read the algorithm's conclusion
Infer the user's leaning from the content their feed already serves them. Zero friction, because the algorithm has already done the profiling; Essio just reads the result. This judgment is relatively safe because it is descriptive, not normative ("80% of your feed is pro-X content" is an observable fact).

Safety mechanism: make the judgment visible and editable. "Based on your feed, I'd guess you lean [X]. Right?" The user fixes it with one tap, and the bias is absorbed by self-correction.

### 7.2 Determining the opposing side: the fatal bias point and the fix
Judging "what the opposing side is" is the dangerous part, because "the opposing side" is not a fact; it is a construct, and a model will define it using whatever political frame is baked into its training data.

**Core fix: compress the system's role from "judging and representing" down to "locating and transporting."**

- Wrong (imports bias): the system generates "the other side would counter like this." It speaks on behalf of the other side.
- Right (isolates bias): the system only locates where the opposing community is (specific accounts, threads, quote-tweets), then transports their actual speech verbatim.

The system never summarizes "the other side's view." It only transports the other side's original words. The content is what the other side actually said, not what a model imagines they would say. Bringing in original words with no embellishment is the core mechanism for bias isolation, and it is non-negotiable.

### 7.3 Bias in the locating step itself: two pragmatic fixes
1. **Make the locating result visible and editable.** "I found these opposing-voice sources, want to swap any?" The user can remove inaccurate ones and add missed ones.
2. **Locate down to accounts and threads, not abstract stance labels.** "Opposing side = the left" carries the most bias. "The 20 quote-tweets reacting most strongly to this post" carries the least, because it is observable behavioral data (who is actually criticizing this post), not a political classification.

### 7.4 The bias architecture in one sentence
Compress the system's role from "judging and representing" down to "locating and transporting," then make every locating judgment visible and editable, with no black box. The system still has bias, but it cannot affect what the other side actually said.

---

## 8. Target user

Pick one type of person as the wedge, rather than building something four different types each find merely "okay."

**Wedge user:** someone who is aware of their own echo chamber, already has some desire to step out, and only lacks a low-friction, fun entrance. They do not need to be convinced to think; they just need a fun "cross the wall" button.

Explicitly out of scope: the person who loves staying in their echo chamber and is hostile to the product's premise. You cannot serve them and the long-term effect at the same time.

---

## 9. One-page summary

- **Spine:** X-ray vision, selling the thrill of voyeurism and an information edge
- **Hook:** Go to the Enemy Camp (unboxing-style entertainment, war/spectacle tone)
- **Retention:** Vibe Detection (a battle forecast before you enter a comment section)
- **Editorial principle:** show the real spectrum by honesty, not additives
- **Cross-over rendering:** Rooms model, sorted by emotion/form of speech, never by stance; only Vibe Detection uses percentages
- **Long-term effect:** delivered as a room the user can choose to open (the 🧠 arguing door), never pushed as content, never preachy
- **Trigger mode:** passive, reacts only when tapped, never pops up on its own
- **Nothing-here state:** honestly reporting "nothing here" is itself the value; never fabricate drama
- **Bias architecture:** the system only locates and transports, never judges or represents; every judgment is visible and editable
- **User profile:** inferred by reading the feed algorithm's result, editable
- **Wedge user:** someone who already wants to step out of their echo chamber and just lacks a low-friction entrance
