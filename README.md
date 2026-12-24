# Five Studies · GPT-6.3 Astra

[Open the gallery](https://az9713.github.io/astra-five-studies/) · [Compare all five studies](https://az9713.github.io/astra-five-studies/Studies/Compare.html) · [Browse the prompt guide](https://az9713.github.io/astra-five-studies/opus-5-6-showcases.html)

Arena’s video [Claude Opus 5.6 is in the Arena](https://www.youtube.com/watch?v=9dtmORfyRyg) inspired this GPT-6.3 Astra project. The montage gives each scene only a few seconds. What happens if you move the scanner backwards, steer past the next bridge or pull one more stitch? These five independent browser experiments let you try.

[![A cutaway of the koi with its spine visible behind a moving scan plane](docs/previews/koi.jpg)](https://az9713.github.io/astra-five-studies/Studies/01-Koi.html)

## Try the studies

| Live page | Interaction | Prompt and reference frames |
| --- | --- | --- |
| [X-ray koi](https://az9713.github.io/astra-five-studies/Studies/01-Koi.html) | Drag the scanner from tail to nose. Rotate the view to see how the ribs curve around the spine. | [Showcase 05](https://az9713.github.io/astra-five-studies/opus-5-6-showcases.html#s05) |
| [Venice speedboat](https://az9713.github.io/astra-five-studies/Studies/02-Venice.html) | Use the arrow keys or WASD to pass twelve gates. Each successful crossing buys time. | [Showcase 03](https://az9713.github.io/astra-five-studies/opus-5-6-showcases.html#s03) |
| [One loose thread](https://az9713.github.io/astra-five-studies/Studies/03-Thread.html) | Drag left to pull yarn from a knitted village, then right to rebuild it. | [Showcase 09](https://az9713.github.io/astra-five-studies/opus-5-6-showcases.html#s09) |
| [Savanna](https://az9713.github.io/astra-five-studies/Studies/04-Savanna.html) | Replay takeoff at the waterhole. Adjust the sun and wind to see how the reflections change. | [Showcase 01](https://az9713.github.io/astra-five-studies/opus-5-6-showcases.html#s01) |
| [Portrait lighting](https://az9713.github.io/astra-five-studies/Studies/05-Portrait.html) | Move the softbox, inspect the catchlights, switch to the studio view and export a PNG. | [Showcase 08](https://az9713.github.io/astra-five-studies/opus-5-6-showcases.html#s08) |

Use a desktop browser with WebGL 2. Sound starts muted. Select **Sound off** to enable the eight stereo effects generated with [OpenAI Sound](https://help.openai.com/en/articles/20001764-generating-sound-in-chatgpt-and-codex).

## How to compare

The comparison page opens paused. Choose one of two moments for each scene. Click the original frame to enlarge it or select **Resume** to run the interactive scene alongside the still. Narrow screens stack the two views.

The searchable guide covers **21 showcases with 42 video frames**. Each entry pairs a short opening prompt with a detailed implementation follow-up. These are inferred from the footage. The original prompts, code, iteration counts and compute budgets are unknown, so the comparisons support visual inspection only.

The koi anatomy and lighting readouts are illustrative. The portrait uses a different subject. The boat follows a new course and the village uses a prescribed stitch sequence. This is an independent project with no affiliation with Arena, Anthropic or OpenAI.

## Run locally

Open **docs/index.html** directly, or serve the site from a local checkout.

~~~sh
python -m http.server 8000 --directory docs --bind 127.0.0.1
~~~

Then visit http://127.0.0.1:8000/ on the same computer. The studies embed their models, scripts, reference frames and audio. The original video links require an internet connection.

## Build and test

Use Node.js 22 and Python 3.11 or later. The build uses the checked-in frames and audio and produces the pages in **docs/** plus an offline archive.

~~~sh
npm ci
npm run build
python -m pip install playwright
python -m playwright install chromium
python audit.py
npm test
~~~

The Three.js scenes live in **src/** and share **shell.tpl**. The field guide uses **guide-source/entries.txt**, **timing.py** and **layout.tpl**. Edit **docs/index.html** directly for the landing page. GitHub Pages serves **docs/** from the main branch. Rebuild and commit the generated pages when changing a scene or the guide.

## Credits

- Arena provided the visual inspiration. The [source video](https://www.youtube.com/watch?v=9dtmORfyRyg) is linked at each comparison timestamp. Reference stills belong to their respective rights holders.
- [Three.js](https://threejs.org/) powers the interactive scenes. The bundled pages include its MIT license.
- Mint provided the CC0 meshes for the [African elephant](https://mint.gg/free-3d-models/african-elephant), [walking elephant](https://mint.gg/free-3d-models/walking-elephant), [giraffe](https://mint.gg/free-3d-models/giraffe) and [portrait head](https://mint.gg/free-3d-models/latin-american-woman-head).
