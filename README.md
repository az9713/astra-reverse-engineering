# Reverse engineering Arena’s Opus 5.6 showcase with GPT-6.3 Astra

[Explore the interactive gallery](https://az9713.github.io/astra-reverse-engineering/) · [Compare scenes with the video](https://az9713.github.io/astra-reverse-engineering/Studies/Compare.html) · [Open the prompt guide](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html)

**GPT 6.3 Astra, with High effort, started with only the [YouTube URL for Arena’s Claude Opus 5.6 showcase](https://www.youtube.com/watch?v=9dtmORfyRyg) as source material.** The brief asked for a screenshot and reconstructed prompts for each demo. No original prompts, source code, scene files or design specifications came with the link.

The first five interactive builds tested different problems, starting with the X-ray koi. The collection grew to **21 playable studies, 42 time-stamped reference frames and 42 inferred prompts**. The builds use independently written code, new sound effects and the [assets and data credited below](#credits).

[**How one video link became 21 studies**](https://az9713.github.io/astra-reverse-engineering/DEVELOPMENT-JOURNEY.html) walks through the koi frame by frame, explains the reconstruction choices for each showcase and documents the failures that screenshots missed. [Compare the original, earlier build and revision](https://az9713.github.io/astra-reverse-engineering/revisions.html).

[![A moving scan plane reveals the koi's spine and ribs](docs/previews/koi.jpg)](https://az9713.github.io/astra-reverse-engineering/Studies/01-Koi.html)

## Explore the collection

Select a title to play. In **Compare**, choose a reference moment, enlarge the still or resume the scene beside it. The study selector loads one page at a time. Use the numbered **Guide** links to see each observation, opening prompt and implementation follow-up in video order.

| Study | Try it | View | Guide |
| --- | --- | --- | --- |
| [01 · X-ray koi](https://az9713.github.io/astra-reverse-engineering/Studies/01-Koi.html) | Slide the scanner from skin to skeleton. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/01-Koi.html?compare=1) | [#05](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s05) |
| [02 · Venice speedboat](https://az9713.github.io/astra-reverse-engineering/Studies/02-Venice.html) | Race the clock through twelve canal gates. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/02-Venice.html?compare=1) | [#03](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s03) |
| [03 · One loose thread](https://az9713.github.io/astra-reverse-engineering/Studies/03-Thread.html) | Pull the yarn to unravel a tiny village. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/03-Thread.html?compare=1) | [#09](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s09) |
| [04 · Savanna](https://az9713.github.io/astra-reverse-engineering/Studies/04-Savanna.html) | Replay a flock’s takeoff at a waterhole. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/04-Savanna.html?compare=1) | [#01](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s01) |
| [05 · Portrait lighting](https://az9713.github.io/astra-reverse-engineering/Studies/05-Portrait.html) | Position a softbox and export the portrait. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/05-Portrait.html?compare=1) | [#08](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s08) |
| [06 · Istanbul’s Golden Horn](https://az9713.github.io/astra-reverse-engineering/Studies/06-Istanbul.html) | Follow ferries beneath the skyline. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/06-Istanbul.html?compare=1) | [#02](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s02) |
| [07 · Coral reef](https://az9713.github.io/astra-reverse-engineering/Studies/07-Reef.html) | Draw a shoal into the light and dive deeper. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/07-Reef.html?compare=1) | [#04](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s04) |
| [08 · Inside a smartphone](https://az9713.github.io/astra-reverse-engineering/Studies/08-Phone.html) | Scrub between a device and its materials. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/08-Phone.html?compare=1) | [#06](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s06) |
| [09 · Mechanical keyboard](https://az9713.github.io/astra-reverse-engineering/Studies/09-Keyboard.html) | Choose a layout and lift the layers apart. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/09-Keyboard.html?compare=1) | [#07](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s07) |
| [10 · Rooftop run](https://az9713.github.io/astra-reverse-engineering/Studies/10-Rooftop.html) | Clear eight rooftop jumps above the city. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/10-Rooftop.html?compare=1) | [#10](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s10) |
| [11 · Wedding seating](https://az9713.github.io/astra-reverse-engineering/Studies/11-Seating.html) | Seat 45 guests and weigh competing wishes. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/11-Seating.html?compare=1) | [#11](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s11) |
| [12 · A waltz in Vienna](https://az9713.github.io/astra-reverse-engineering/Studies/12-Waltz.html) | Move through a ballroom of turning couples. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/12-Waltz.html?compare=1) | [#12](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s12) |
| [13 · Kyoto in bloom](https://az9713.github.io/astra-reverse-engineering/Studies/13-Kyoto.html) | Trace 81 springs on a flowering calendar. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/13-Kyoto.html?compare=1) | [#13](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s13) |
| [14 · Global offsite](https://az9713.github.io/astra-reverse-engineering/Studies/14-Offsite.html) | Compare six cities for a team of 36. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/14-Offsite.html?compare=1) | [#14](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s14) |
| [15 · Feathers to flight](https://az9713.github.io/astra-reverse-engineering/Studies/15-Feathers.html) | Travel from a feathered dinosaur to a falcon. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/15-Feathers.html?compare=1) | [#15](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s15) |
| [16 · Alpine flight](https://az9713.github.io/astra-reverse-engineering/Studies/16-Alpine.html) | Bank into a valley above a glacial lake. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/16-Alpine.html?compare=1) | [#16](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s16) |
| [17 · Perito Moreno](https://az9713.github.io/astra-reverse-engineering/Studies/17-Glacier.html) | Trigger an icefall and follow the wave. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/17-Glacier.html?compare=1) | [#17](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s17) |
| [18 · Volcanic island](https://az9713.github.io/astra-reverse-engineering/Studies/18-Volcano.html) | Direct lightning through a plume of ash. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/18-Volcano.html?compare=1) | [#18](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s18) |
| [19 · Inside The Starry Night](https://az9713.github.io/astra-reverse-engineering/Studies/19-Starry.html) | Fly through Van Gogh’s painted sky. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/19-Starry.html?compare=1) | [#19](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s19) |
| [20 · Near-Earth asteroids](https://az9713.github.io/astra-reverse-engineering/Studies/20-Asteroids.html) | Explore 72 close approaches to Earth. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/20-Asteroids.html?compare=1) | [#20](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s20) |
| [21 · Rearguard at Saturn](https://az9713.github.io/astra-reverse-engineering/Studies/21-Saturn.html) | Intercept torpedoes during an evacuation. | [Compare](https://az9713.github.io/astra-reverse-engineering/Studies/21-Saturn.html?compare=1) | [#21](https://az9713.github.io/astra-reverse-engineering/opus-5-6-showcases.html#s21) |

## Controls and sound

Use a desktop browser with WebGL 2. Select **Sound off** to enable sound. The collection includes 34 original stereo effects and ambience clips made with [OpenAI Sound](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex). Some respond only to actions. The Viennese ballroom uses dancing feet and swishing fabric. There is no music from the video.

- **Vienna** opens paused in [comparison view](https://az9713.github.io/astra-reverse-engineering/Studies/12-Waltz.html?compare=1). Select **Fly** below the scene or inside the ballroom to resume automatically. Hold W/S to move forward/back, A/D to strafe and Q/E to descend/ascend. Drag to look around and scroll to move along the viewing direction. Choosing a new reference returns to a paused film shot.
- **Venice** uses WASD or the arrow keys. **Rooftop** uses Space to start and jump, left and right to steer and up and down to change speed.
- **Alpine** uses arrows for pitch and bank, A/D for yaw, W/S for throttle and H for help. **Saturn** uses T to track, Space to fire, W/S for throttle, A/D to roll and Shift to boost. R resets these games.
- **Seating** lets you swap or lock guests, edit constraints, choose suggested plans and undo changes. The objective uses explicit penalties and a seeded local search. The sample scores depend on the rules and need not reproduce Arena’s total.
- **Portrait** saves a PNG. **Keyboard** exports a build sheet. **Kyoto** and **Near-Earth asteroids** expose the records behind their graphics.

## Evidence and interpretation

The [video](https://www.youtube.com/watch?v=9dtmORfyRyg) provides two stills per study. Some original frames contain two models. Each study interprets the underlying concept. The prompts are independent reconstructions and the footage gives no evidence of the original prompts, code, compute cost or iteration count. This is an independent visual project with no affiliation with Arena, Anthropic or OpenAI.

- **Kyoto** transcribes the 81 labeled years and month-day values visible at [01:08.75](https://www.youtube.com/watch?v=9dtmORfyRyg&t=68s). The source chart credits Our World in Data and Aono and Saito. Only sampled years are included. Means round the first and last 22 observations on a common calendar.
- **Asteroids** uses [NASA/JPL’s SBDB Close Approach Data API](https://ssd-api.jpl.nasa.gov/doc/cad.html) and an [Earth query for January–June 2025](https://ssd-api.jpl.nasa.gov/cad.api?date-min=2025-01-01&date-max=2025-06-30&dist-max=1LD&body=Earth&neo=true). The snapshot in `src/encounters.json` has 72 records with designation, TDB time, nominal geocentric distance in km and relative speed in km/s. Orbital solutions can change. The calendar’s angle represents date and its animated trails are illustrative.
- **Offsite** uses [Natural Earth](https://www.naturalearthdata.com/about/terms-of-use/) public-domain [1:110m country outlines](https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_admin_0_countries.geojson) simplified to exterior rings. Local route diagrams, airfares, flight times and price ranges are examples for the planning exercise. No live booking data is used.
- Koi anatomy, material particles, wildlife motion, historical animal colors, glacier fracture, eruption dynamics, light metering and flight instruments are visual approximations. The portrait subject and game courses differ from the film. Some instruments use 2D panels over a 3D view. A hardware-accelerated browser is recommended, especially for the ballroom and painting.

## Visual revisions

[Compare both builds with Arena’s frames](https://az9713.github.io/astra-reverse-engineering/revisions.html). The review covers 16 revised studies at two moments each. Select any image to enlarge it, then switch between the source, the previous build and the revised build with the arrow keys. These are browser captures of the same comparison presets. Differences in resolution and motion timing can affect individual pixels. The live study links open the revised code.

The previous build is [a470525](https://github.com/az9713/astra-reverse-engineering/commit/a470525751359e31c20c783d45fe1a30e27b4947). The smartphone, keyboard, seating planner, Kyoto calendar and asteroid chart are unchanged in this visual pass.

## Comparing the sixteen additions

Use **Compare** in the table above. The left pane shows a frame from Arena, sometimes with two competing models. The right pane starts paused at a corresponding point in the interactive study. Choose the second moment or press **Resume** to see how the study behaves between views. For small labels, use **Solo view** or open the data table.

| Study | What to look for | Where the interpretation differs |
| --- | --- | --- |
| Golden Horn | Follow the ferry wakes across the bridge traffic. | Repeated roof forms and a simplified shoreline give the city a more illustrated appearance. |
| Reef | Compare how light reaches the sand and follow the parrotfish through the shoals. | The coral has more angular branches and the schools follow simulated paths. |
| Smartphone | Rotate the cut and watch the material groups separate. | The model offers three objects. The fragments illustrate composition and have no mass scale. |
| Keyboard | Compare the key, switch, plate and board alignment across layouts. | The part names and prices are examples. The exported sheet describes the selected configuration. |
| Rooftop | Watch the runner take off, land and register a checkpoint. | The route and jump timing are original. Distant buildings and pedestrians have less detail. |
| Seating | Check which conflicting wishes disappear when you accept a plan. | The sample score moves from 23 to 94. Different scoring rules prevent a direct ranking against the film. |
| Waltz | Compare the couples’ formation, then move the camera through the hall. | The split staircase and mirrors frame the dancers. Faces, hands and fabric remain simplified in close-up. |
| Kyoto | Follow the shift between the two groups of 22 springs. | The record table makes it possible to inspect each plotted date. Years absent from the frame stay absent. |
| Offsite | Pin two cities, change the budget and open the day plan. | The globe uses real coastlines. City routes are schematic and prices are illustrative. |
| Feathers | Compare wing shape, tucked feet and the cliffs behind the falcon. | The sequence illustrates selected species. Plumage and terrain are stylized. |
| Alpine | Bank the aircraft and check the instrument response against the horizon. | The relief and flight dynamics are procedural. Some gauge faces are drawn over the cockpit. |
| Glacier | Watch the slab detach and the disturbance reach the boat. | The fracture is staged and the ice field repeats some shapes. |
| Volcano | Look for ash, lightning, glowing ejecta and their reflections. | The plumes and support craft follow a scripted scene. |
| Starry Night | Drag sideways at the village, then enter the brightest spiral. | Painted ridges form a continuous tunnel with a more regular spiral than the reference. |
| Asteroids | Pick an encounter and compare its distance on both charts. | Both views use one JPL snapshot. The circular layout encodes time and distance, independent of orbital direction. |
| Saturn | Let one torpedo through, then restart and protect the ship. | The engine damage affects boarding. The carrier proportions and cockpit layout differ. |

## Local use and development

Open `docs/index.html` directly, or run the following from a checkout.

~~~sh
python -m http.server 8000 --directory docs --bind 127.0.0.1
~~~

Visit http://127.0.0.1:8000/ on that computer. Each study embeds its own scripts, models, reference frames and audio. Keep the directory structure intact for site navigation. External links require internet access.

Use Node.js 22 and Python 3.11 or later. Build from the checked-in assets and generate the offline archive with the following commands.

~~~sh
npm ci
python -m pip install playwright Markdown==3.8.2 beautifulsoup4==4.14.3
npm run build
python -m playwright install chromium
python audit.py
npm test
python verify_controls.py
python verify_planners.py
python verify_revisions.py
python verify_journey.py
~~~

The browser tests use the local build by default. To repeat them against the deployment in PowerShell, set `$env:STUDIES_URL = "https://az9713.github.io/astra-reverse-engineering/"` before running `npm test`, `python verify_controls.py` and `python verify_planners.py`. Run `python verify_revisions.py $env:STUDIES_URL` to check the before-and-after page and `python verify_journey.py $env:STUDIES_URL` to test the development journey.

`catalog.json` maps permanent study paths to guide entries. The landing page uses `home.tpl`. The [development journey](DEVELOPMENT-JOURNEY.md) is the source for the HTML edition. Run `python journey.py` to rebuild only that page from `journey.tpl`. Individual modules live in `src/` and share `shell.tpl`. Build a single study with `node build.mjs koi` and capture its two comparison states with `python check.py koi`. The guide uses `guide-source/entries.txt`, `timing.py` and `layout.tpl`. GitHub Pages serves `docs/` from the main branch. Commit the rebuilt pages alongside source changes. Earlier links to the five original studies still work.

## Credits

- Reference stills from Arena’s video belong to their respective rights holders. The rendered scenes use independent artwork and interaction code.
- [Three.js](https://threejs.org/) and [D3 Geo](https://d3js.org/d3-geo) power the WebGL scenes and globe. License notices are embedded in the applicable pages.
- Mint provided CC0 meshes for the [African elephant](https://mint.gg/free-3d-models/african-elephant), [walking elephant](https://mint.gg/free-3d-models/walking-elephant), [giraffe](https://mint.gg/free-3d-models/giraffe) and [portrait head](https://mint.gg/free-3d-models/latin-american-woman-head).
- The painted flight samples the public-domain [The Starry Night, Vincent van Gogh, 1889](https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg) via Google Art Project to construct individual marks.
- The feather study links to the Natural History Museum’s [Anchiornis](https://www.nhm.ac.uk/discover/dino-directory/anchiornis.html) and [Archaeopteryx](https://www.nhm.ac.uk/discover/dino-directory/Archaeopteryx.html) entries and the Cornell Lab’s [peregrine guide](https://www.allaboutbirds.org/guide/Peregrine_Falcon/id/).
