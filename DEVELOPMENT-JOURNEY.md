# Development Journey — Astra Studies, from one video link to 21 interactive pages

**24 December 2026** · [Play the gallery](https://az9713.github.io/astra-reverse-engineering/) · [Read the illustrated prompt guide](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html) · [Review the revisions](https://az9713.github.io/astra-reverse-engineering/revisions.html)

**Starting point.** The only source the owner supplied to GPT 6.3 Astra at High effort was a YouTube URL. The original brief reads as follows.

> Watch the video [https://www.youtube.com/watch?v=9dtmORfyRyg](https://www.youtube.com/watch?v=9dtmORfyRyg)<br>
> it showcases Opus 5.6.<br>
> Document each showcase.<br>
> reverse engineer the prompts for each showcase.<br>
> output to a html.<br>
> Match a screenshot for each showcase with the corresponding reverse engineered prompt(s).<br>
> AMIAQ

**How to read this account.** The early work is reconstructed from the retained requests and decisions, the original five scene manifests, QA captures, the guide, source files and three earlier Git commits. The last debugging pass comes from the live reproduction and browser runs. The original prompts, Arena's code and the complete early tool logs are unavailable. The model name and effort setting come from the project owner. The repository records the resulting work, without independent telemetry on those settings.

## 1. The brief changed when the stills became playable

The first deliverable was a searchable HTML guide. The available captions contained little speech. The useful evidence was on the screen. Which object moved? What did the controls say? Which values changed between shots?

The owner approved a chronological guide with zoomable stills, timestamps and copyable text. Each entry would carry a short creative prompt and a second, technical prompt. The distinction matters. A reader can try the short version first, inspect what goes wrong and then decide which constraints to add.

The next question was how confident we could be that these prompts would produce comparable work. Five builds became the test. The owner chose separate interactive HTML files, a comparison page, parallel scene work and original effects made with OpenAI Sound. The X-ray koi came first. A boat race tested input and game state. Knitting tested reversible geometry. A sunset waterhole tested crowds and reflections. A portrait tested lighting and export.

The owner then asked for web pages, public hosting, the remaining 16 builds and another pass on the studies that fell short. The last correction came from trying to fly through the ballroom. That correction exposed a gap in the original tests.

## 2. What one URL could tell us

The 2:02 montage has an opening and closing sequence. [The timing table](guide-source/timing.py) records 22 boundaries around the 21 showcases. At 24 frames per second the first boundary is frame 72, or 3.00 seconds. The last is frame 2830, or about 117.92 seconds. That leaves an average of **5.47 seconds per study**. On average, a user has more time to read one of the prompts than the video spends showing the whole application.

For each shot, two moments anchor the reconstruction. [The guide builder](guide-source/build.py) stores their times independently of the cut boundaries. It uses the boundary to link into the correct section of YouTube and labels the still with the finer timestamp. The checked-in [42 WebP files](guide-source/frames) make subsequent builds reproducible without another video fetch. The repository starts at those captures. It does not preserve a complete recording of the original frame selection process.

The two moments serve different purposes. For the phone the cutaway at 28.00 seconds comes first in the guide. The intact phone at 26.25 seconds comes second. That order puts the revealing state first. Three shots, the reef, Alpine flight and asteroids, show two models side by side. The guide labels those comparisons so a reader can see which half belongs to which model.

A second numbering scheme appeared when the five prototypes shipped. The koi is fifth in the video and first in the gallery. [The catalog](catalog.json) maps stable HTML filenames to the corresponding guide IDs. An early link to `01-Koi.html` still lands on the koi.

## 3. A worked example — extracting the behavior of the koi

<table>
<tr><th>23.75 s · Mid-scan</th><th>25.50 s · Skeleton</th></tr>
<tr><td><img src="guide-source/frames/050.webp" alt="Arena reference of the koi partway through the scanner"></td><td><img src="guide-source/frames/051.webp" alt="Arena reference with the internal skeleton exposed"></td></tr>
</table>

[Try the scanner](https://az9713.github.io/astra-reverse-engineering/Studies/01-Koi.html?compare=1) · [Read both inferred prompts](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s05) · [Inspect the implementation](src/koi.js)

**Observation.** A ring moves along the fish. The skin ahead of it remains opaque. The region on the other side reveals the spine, ribs and then the skull. The strongest clue is that the transition stays with the ring.

**Opening prompt from the guide**

> Show a suspended orange, white and black koi in profile against a dark studio. Pass a circular X-ray scanner along it to reveal a glowing internal skeleton, starting at the tail.

**Implementation follow-up from the guide**

> Model overlapping scales, fine barbels and ribbed fins. Register the bones and exterior to the same pose. Use the ring plane as a moving boundary with a narrow blue glow. Allow dragging in either direction and a smooth automatic pass. Check that every exposed fin ray meets its fin at the boundary. Treat the anatomy as illustrative.

**Engineering choice.** One number drives the scan. The slider divides its value by 1,000 to get a fraction between zero and one. For a fraction *p*, the scan coordinate in scene units is **x = −4.88 + 8.74p**. At slider position 500, the plane therefore sits at x = −0.51. Dragging on the fish applies the inverse mapping, *p* = (x + 4.88) / 8.74, clamped to the interval from zero to one. The carriage takes that coordinate and the shaders use the same boundary. The body and fins bend with the swimming motion. The artist can refine a fin without retiming the carriage.

**Why this choice survived.** A dissolve between two stills would fade the entire fish at once. Even a carefully placed wipe would be tied to one camera. Drag halfway, change the view angle, reverse direction, then finish the sweep. Those four actions make registration errors visible. Forty vertebral forms are an implementation choice for the illustration. Counting them in a render says nothing about the original author's geometry.

**The transferable rule.** Find the relationship that has to stay true when the user changes direction. Encode it once, then make every dependent view read the same state.

## 4. Inferring what happens between the frames

A pair of frames rarely determines a unique program. The same two boat positions could come from a camera path, a physics engine or a player at the wheel. The reconstruction needs a concrete claim the reader can test. In Venice that claim is that missing a gate costs time and clearing it advances the race.

The notes follow the video order. Each study includes a link to its source code. The [full prompt text](guide-source/entries.txt) preserves the observations separately from the two prompts.

### 01–05 · Motion gives away the structure

**01 · [Savanna](src/savanna.js) · 4.75 and 7.50 seconds.** Birds lift away from the same shoreline where the larger animals keep drinking. Separate the flock's takeoff phase from the slower elephant and giraffe movements. A mirrored camera supplies moving silhouettes to the water. Scrub Moment backward while watching the reflections. A static sky reflection alone would leave the birds behind.

**02 · [Istanbul](src/istanbul.js) · 10.00 and 12.00.** The useful evidence is the position of a wake relative to a turning ferry. Evaluate the ferry route again at progressively earlier times and widen the wake with age. The city needed another pass on hillside density, waterfront buildings and traffic. Use Bridge detail to see what a distant skyline hides.

**03 · [Venice](src/venice.js) · 13.50 and 15.25.** The gate and timer change together. Build a course with progress along its length and a separate lateral position. Test the boat against the current gate when it crosses that distance. The reconstruction adds three seconds on success and permits another approach after a miss. Try deliberately missing gate one. It reveals more about the implementation than a perfect run.

**04 · [Reef](src/reef.js) · 18.00 and 20.75.** The split screen makes fish count a poor measure of similarity. Watch how the shoal opens and closes. Convert a click into a temporary feeding location and give individual fish different trajectories. Dive toward the coral to check depth and occlusion. The revised build adds coral fans, starfish and suspended particles.

**05 · [Koi](src/koi.js) · 23.75 and 25.50.** The scan above was the first experiment because checking the edge is easy. If the bones emerge before the carriage arrives, the illusion fails at an identifiable location. The revision concentrated on fin membranes and reflections.

### 06–10 · Give the user a way to reverse the action

**06 · [Materials](src/phone.js) · 28.00 and 26.25.** A readable list names the substances while the object changes shape. Opposed clipping planes separate the intact geometry from a particle representation, and a thin edge shows the boundary. Rotating the object and turning the cut are independent. Try the cup and pencil as well. The particles illustrate material categories, with no quantitative assay behind them.

**07 · [Keyboard](src/keyboard.js) · 31.50 and 34.75.** The exploded view tells us the order of the layers. All seven must still fit after a layout change. Generate key positions once per layout and derive the parts from that map. The build sheet reads the current configuration. Change a part, undo, redo and export. A separately maintained price display could drift from the exported selection.

**08 · [Portrait](src/portrait.js) · 37.00 and 39.50.** An eye close-up and a studio view link a tiny bright rectangle to a large softbox. A textured head, a movable rig and multiple cameras share one scene. Move the light and watch the catchlight shift, then save the portrait. The subject differs from the footage. The exposure model is illustrative.

**09 · [One loose thread](src/thread.js) · 43.00 and 47.25.** The disappearing fence establishes which stitches should release first. Order the removable segments and track how many have come away. Attach the loose yarn to the current end. Reversing the slider reconstructs the fence. This gives deterministic control over the effect and leaves full cloth physics outside the scope.

**10 · [Rooftop run](src/rooftop.js) · 49.25 and 52.25.** An airborne runner and a checkpoint imply a landing test. The game tracks forward distance, lateral position, vertical velocity and the next roof. Give the runner a recovery path after a miss. Test a jump that lands at the right distance but too far to the side.

### 11–15 · What the interface conceals

**11 · [Wedding seating](src/seating.js) · 53.25 and 57.25.** Seeing a score change cannot identify the original objective. The new planner assigns explicit penalties to broken rules, preferences, unseated guests, company, mixing and balance. A seeded search evaluates swaps of unlocked seats. The user can inspect alternatives and undo a choice. A better score under these rules carries no guarantee of global optimality.

**12 · [Vienna](src/waltz.js) · 59.00 and 61.25.** A clear aisle and turning partners are more useful constraints than an estimate of crowd size. The reconstruction places six couples on each side of 15 rows. A pair shares a turning center. Different phases break up the synchronized motion, and the skirt trails the turn. Fly down the aisle and inspect the nearest pair for sliding feet or intersections. The video shows a Music option. Astra uses original footsteps and fabric sounds.

**13 · [Kyoto](src/kyoto.js) · 68.75 and 64.00.** The final chart is a better data source than the partial one. Transcribe the 81 visible year labels into month-day bins, restore year order, then drive both charts from those rows. Compute the early and late means from the first and last 22 sampled springs. The bins avoid a leap-year offset. Missing years stay missing. A later audit caught a stale source comment pointing to the seating scene and corrected the time to 68.75.

**14 · [Offsite](src/offsite.js) · 71.00 and 74.75.** A globe and an Athens itinerary imply a shared destination. Use one selected city and a set of pinned alternatives to connect route view, daily plan and budget table. Natural Earth supplies country outlines. The local routes, prices and journey times are planning examples. Increasing the budget tests the comparison without contacting a booking service.

**15 · [Feathers](src/feathers.js) · 76.00 and 80.25.** Treat the endpoints as key poses. Three distinct models represent Anchiornis, Archaeopteryx and a peregrine. The timeline controls pose, terrain and camera. Scrub through the transition and look at the wing tips and feet. The sequence illustrates selected species and leaves the exact ancestral chain open.

### 16–21 · The moving viewpoint is the test

**16 · [Alpine flight](src/alpine.js) · 83.00 and 87.25.** A cockpit can look convincing while its gauges are disconnected. Update pitch, bank, heading, speed and altitude together. Drive the exterior and instruments from that state. Bank right, level the wings and vary throttle. The terrain and handling serve the interaction. This is an arcade flight model.

**17 · [Perito Moreno](src/glacier.js) · 92.50 and 90.50.** Read these in reverse to see the wall before the fall. The reconstruction stages the crack, rotating slab, impact and outward wave. In its internal units, contact is at 4.35 seconds and the boat is about 26.4 units away. At 11 units per second the disturbance should arrive near 6.75 seconds. The boat should stay level until then. That prediction is specific enough to test.

**18 · [Volcanic island](src/volcano.js) · 99.25 and 96.00.** Separate the brief flash from the slower eruption. One event controls the bolt and changing illumination. Another changes the plume and ejecta. Vary wind while the boats and helicopters keep moving. The different time scales let the user distinguish an event from a loop.

**19 · [The Starry Night](src/starry.js) · 101.50 and 104.50.** A flat painting has no hidden surface to reveal when the camera moves. Sample the public-domain reproduction for color, assign depth using hand-defined silhouettes and build raised marks. Continue the spiral into space using curved ribbons. Drag sideways before entering the vortex. Parallax tests the depth assignment. The unseen space inside the swirl is invented.

**20 · [Near-Earth asteroids](src/asteroids.js) · 108.25 and 111.00.** The original screen cannot establish a complete list of encounters. Use a [saved set of 72 JPL records](src/encounters.json) for the first half of 2025. Each chart and the encounter list read the same rows. Pick the closest pass and inspect the date on both displays. Angle around the calendar encodes time, so it cannot tell you the object's direction of approach.

**21 · [Rearguard at Saturn](src/saturn.js) · 112.50 and 117.00.** An engine hit should have a consequence beyond the orange flash. The reconstruction associates it with damage and a pause in boarding. The earlier review exercised both outcomes, letting a torpedo through and then intercepting all twelve in a separate run. A camera and lighting pass made the exhaust, shadow boundary and cockpit easier to read.

## 5. Tools, people and architecture

The owner chose the layout, prompt depth, five separate prototypes and public Pages hosting. They explicitly approved parallel work. The initial build divided scene work among agents, with the koi and integration handled centrally. The later expansion covered the canal, cockpit, flight and falcon work as well as a separate review. During the visual revision pass, three parallel workstreams handled architecture, figures and terrain. Central work covered the other scenes, packaging, comparison captures and testing. The final Fly fix and browser checks were handled together. Claude's `/dev-journey` skill supplied the format for this retrospective.

| Tool or artifact | Job in this project |
| --- | --- |
| [Timing table](guide-source/timing.py), [entries](guide-source/entries.txt) and [guide template](guide-source/layout.tpl) | Keep observations, inferred prompts and stills in video order. Build a searchable document with export and enlargement. |
| [Three.js 0.180.0](package-lock.json), WebGL 2 and GLSL | Model the 3D scenes, light them and draw specialized surfaces such as the scan boundary, water and ice. |
| [Canvas 2D](src/desk.js) and D3 Geo 3.1.1 | Draw interactive planning and data views. D3 Geo projects the offsite globe. |
| [External assets and datasets](README.md#evidence-and-interpretation) | Add CC0 animal and head meshes, a public-domain painting reproduction, Natural Earth outlines and a saved JPL query. These were acquired during the build. |
| [OpenAI Sound](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex) | Create original effects and ambience. The final [audio directory](sound) contains 34 stereo MP3 files. The video soundtrack stays out of the build. |
| Node.js 22, esbuild 0.25.10 and [build.mjs](build.mjs) | Bundle one scene, the shared player and its dependencies. Embed that scene's assets and two reference frames. |
| Python, [release.py](release.py) and [audit.py](audit.py) | Generate the gallery, guide, comparisons and offline archive. Check archive contents, frame bytes and audio decoding. |
| Playwright and Chromium | Interact with the installed controls, observe camera and game state, catch browser errors, save captures and test downloads. |
| Git, the GitHub CLI and GitHub Pages | Publish static files from `main` under `docs/` and inspect the deployment result. |

### The interface that allowed parallel work

A scene receives a canvas, a controls container, a sound function, its assets and now a resume callback. Its core responsibilities are `resize(w,h)`, `preset(i)`, `update(dt,t)` and `dispose()`. Some scenes expose a readiness promise, a camera or game statistics. The [shared player](src/shell.js) owns the animation clock, pause state, audio, references, restart and fullscreen. Keeping a single clock made it possible to freeze every scene at either reference moment.

An individual page carries a cost in repeated library bytes. The payoff is that each study opens independently and the browser only initializes the chosen scene. Shared changes require rebuilding all 21 pages. Editing one generated HTML file directly would leave the source and the next release out of sync.

The reference stills appear alongside the scene. To see what is being rendered, [check.py](check.py) captures the live pane, paired view and a neutral-material view for 3D inspection. The latter is useful for checking silhouettes and construction. It can hide transparency and lighting effects. The paired color view is essential for evaluating the scanner or a sunset.

## 6. What went wrong and what changed

### 6.1. A working file was a poor way to deliver the experience

The owner's first report was “The links above are raw files. Can you show the web pages”. A local server then produced “Cannot connect to server”. The record does not establish why that connection failed. It does establish that a link dependent on a particular machine was unreliable for this reader. The owner requested a public repository and GitHub Pages. The first repository name reflected the five prototypes. When the retrospective became a web page, the owner chose to emphasize the reverse engineering process. The current repository is [astra-reverse-engineering](https://github.com/az9713/astra-reverse-engineering). The rename also changed the base URL for GitHub Pages.

### 6.2. The first renders hid problems of scale

The first knitting comparison prompted camera and smoke adjustments. The architecture pass added depth to Istanbul's waterfront. In Vienna the distant view made it easy to miss awkward shoulders and hand contacts. The revision added architectural detail, reshaped the gowns and adjusted the figures. In Saturn the hull needed more detail while the exhaust needed more light against the rings.

<table>
<tr><th>Previous Astra build</th><th>Revised Astra build</th></tr>
<tr><td><img src="docs/review/saturn-before0.jpg" alt="Earlier carrier and cockpit at Saturn"></td><td><img src="docs/review/saturn-after0.jpg" alt="Revised carrier, engine glow and cockpit"></td></tr>
</table>

[See the original video frame beside both renders](https://az9713.github.io/astra-reverse-engineering/revisions.html#saturn). The revision pass covered 16 scenes. The five left visually unchanged were the phone, keyboard, seating, Kyoto and asteroids. Their interaction code was still eligible for later fixes.

### 6.3. A graphics reset and a shader failure needed different fixes

Early software-rendered tests occasionally lost the graphics context while loading the portrait or savanna. The player retries once with lighter settings. Where a study supports restoring state, the player can put the controls back. A repeated failure displays “Graphics paused. Choose Restart to reload this study.”

During the glacier revisions, the new foam effect had a shader error. Fixing it restored rendering. A separate run under load timed out and a repeat verified the wave delay and boat response. The retained notes do not include the compiler's exact diagnostic. This is why the checks collect browser errors as well as looking for an image.

### 6.4. A selected button can be telling the truth while the application is stuck

The owner asked whether WASD worked with Fly selected. The screenshot contained two accurate indicators, **Fly** and **Paused · Resume to play**. Each belonged to a different piece of the program.

The original live test held W while paused. The camera displacement was zero on all three axes. After Resume, the same test moved the camera roughly 0.71 scene units forward and 0.12 down. The slight descent matched the initial downward viewing angle. A, S, D, Q and E also moved along their expected axes.

The input listener already tracked held keys. The camera code multiplied each direction by elapsed time. In the paused state the player redrew with `dt = 0`. The multiplication erased every movement. Testing for a keydown event alone would have given a misleading pass.

The [fix](https://github.com/az9713/astra-reverse-engineering/commit/4834930) passes the player's existing resume function to each scene. Both Vienna button strips share a click handler. Selecting Fly calls that function. Loading a reference still deliberately opens a paused Film view. A later manual pause still works. Keeping the call in the user action preserved those distinctions.

The same review exposed related cases. Starting keyboard Spin or Typing test now resumes time. Pressing and holding a game control starts movement on pointer-down so the first hold counts. A volcano click starts the strike while time advances. Scrolling can redraw a paused view.

### 6.5. A button moved out from under the pointer

The phone test reported `Locator.click: Timeout 30000ms exceeded.` followed by `element is not stable`. The failing target was **Ceramic cup**. Twelve successive animation frames showed its width alternating between about 52 and 32 CSS pixels. The cursor would enter the button, the hit area would shrink and the cursor would leave it again.

The object picker used a nested `nav`. A comparison-page rule for navigation buttons competed with the object's own hover padding. Giving the picker a labeled group isolated its styles. The test now clicks Smartphone, Ceramic cup and Pencil and checks the displayed title each time. A forced click would have hidden this failure.

### 6.6. The test itself was wrong once

The guide test reported `Page.select_option: Timeout 30000ms exceeded.` and `element is not visible` for the jump menu. At desktop width the guide uses a sidebar. The menu appears at 1,180 CSS pixels and below. The revised test switches to 390 pixels for the menu, then returns to desktop for enlargement and export. This failure required a change in the test.

The software-only test run was slow under parallel graphics load. A renderer probe distinguished Google's SwiftShader from the available hardware path through ANGLE and Direct3D 11. The rerun enabled GPU use and allowed a software fallback. One launch command lost the public URL and produced the error `NaNpython`. The planner checks that followed ran locally. We discarded that run as evidence of deployment and repeated the browser checks with the Pages URL explicitly set.

## 7. What the checks actually establish

The original comparison test checked that the reference image and rendered scene appeared. It did not attempt to move the camera from the paused state. The new regression starts on [the same comparison page](https://az9713.github.io/astra-reverse-engineering/Studies/12-Waltz.html?compare=1) as the owner's screenshot. It selects Fly, holds each key until the correct coordinate changes, drags the view and scrolls. It repeats the test through the in-scene control in fullscreen, changes modes, returns to solo view and confirms that a manual pause stops motion.

| Check | Evidence from this release |
| --- | --- |
| [Shared player and navigation](verify_studies.py) | All 21 pages passed locally and on Pages. Tests cover media playback, volume and mute, both reference moments, enlargement, pause, resume, fullscreen, restart and 390-pixel layout. The guide exported 21 pairs of prompts. |
| [Scene controls](verify_controls.py) | Seventeen scene-specific flows passed. Checks include actual camera coordinates, boat steering, game status, feeding, automatic scans, the portrait PNG and the keyboard build sheet. |
| [Planning and data tools](verify_planners.py) | The other four flows exercised the seating rules, alternatives, undo and locks, the Kyoto table, JPL record selection, city pinning and cost comparison. |
| [Visual review page](verify_revisions.py) | Sixteen studies, 32 moments and 64 earlier and revised captures loaded. The viewer switched versions with the keyboard. The layout passed checks at 390, 768, 1,152 and 1,420 pixels. |
| [Archive audit](audit.py) | All 42 embedded reference images matched the original saved files. All 34 effects decoded as stereo and contained a signal. All 110 archive entries matched the site files. |
| [Deployment](https://github.com/az9713/astra-reverse-engineering/actions/runs/51684836396) | GitHub built revision `4834930`. Separate HTTP requests verified all 25 HTML and 85 JPEG responses against the release, including media types and normalized HTML line endings. |

An additional browser pass exercised the gallery filters, extra planner controls and the portrait panel. All 63 copy buttons passed the expected text to an isolated clipboard substitute. This checked the text without writing to the machine's clipboard. An operating system can still deny clipboard access.

### Repeat the investigation

Use the [build instructions](README.md#local-use-and-development) to install dependencies. For a focused experiment, try the following in the repository root.

~~~sh
node build.mjs waltz
python check.py waltz
python verify_controls.py waltz
~~~

The first command rebuilds the page. The second captures both stills and a geometry inspection in `qa/`. The third measures motion. If you change the shared player, use `npm run build` and run the full suite. The tests accept a public base URL as described in the README. An internet connection is needed for that second pass.

**Evidence limits.** These were Chromium checks on Windows, with responsive viewports. Physical phone controls, Safari, Firefox, every permutation of settings and sustained frame rates across GPUs remain unverified. Playback and decoding tests establish that sound is present. A listener has to judge its mix. The two selected moments per scene support visual comparison and leave much of the original movement unconstrained.

## 8. Where the project stands

These four checkpoints trace the interactive builds through the Fly fix. Times are Pacific time on 24 December 2026, shown to the minute.

| Time | Change |
| --- | --- |
| 10:36 | [823a744](https://github.com/az9713/astra-reverse-engineering/commit/823a744) published the first five studies and the guide to all 21. |
| 11:41 | [a470525](https://github.com/az9713/astra-reverse-engineering/commit/a470525) added the other 16 interactive pages. |
| 14:04 | [74e8d86](https://github.com/az9713/astra-reverse-engineering/commit/74e8d86) refined 16 scenes and added the visual comparisons. |
| 15:16 | [4834930](https://github.com/az9713/astra-reverse-engineering/commit/4834930) fixed Fly and related controls and added the broader browser tests. |

The clock between commits includes review, conversation and testing. There is no reliable record of total active generation time, tokens, sound credits, spending or quota headroom. No cost comparison between the two models follows from these timestamps.

The [README](README.md) is the entry point for playing, rebuilding and checking the work. This document records why the code took its present shape. The [guide](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html) remains the place to compare evidence with inferred prompts. The [revision viewer](https://az9713.github.io/astra-reverse-engineering/revisions.html) preserves the earlier render beside the new one.

The most useful remaining experiment would be a blind comparison of short motion clips with fixed camera paths. Close dancers, foliage and mountain relief still show the limits of the reconstruction. Matching two stills cannot measure foot sliding, the timing of a wave or the feel of steering. The Fly bug demonstrated why an interaction test belongs beside every visual comparison.
