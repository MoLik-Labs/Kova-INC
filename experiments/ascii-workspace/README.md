# Kova ASCII workspace — design experiment

A self-hosted, static design study inspired by the user's halftone landscape and blue luminous character references. This is **not** Kova's actual file manager: the library contains fictional examples, stars reset on reload, and no account or storage is connected. The hero can switch between an original AI-generated raster illustration and a precomputed character rendering derived from that artwork. The gallery includes both procedural studies and four character renderings derived directly from user-supplied reference images; the originals are not included. Authorship and redistribution rights of those references are unverified, so confirm permission before reuse or production distribution. The converter renders characters in the browser. See [research and attribution](RESEARCH.md) for the tools consulted and license caveats.

## Run locally

From the repository root:

```sh
python3 -m http.server 8000 --bind 127.0.0.1 --directory experiments/ascii-workspace
```

Visit <http://127.0.0.1:8000/>. No build step, CDN or external runtime is required. The separate `theme-ascii.css` contains the standalone sea-ink theme tokens; it is specific to the standalone study. A separately implemented, opt-in sea-ink experiment with static ASCII masthead and state illustrations for the native UI can be selected from its navigation sidebar or temporarily using `?design=ascii`; it is not the full standalone design and has not been validated for production. EN/VI and dark/light controls are available. Search and category filters only operate on the example data.

Choose a local PNG, JPEG, WebP or GIF to explore ordered halftone, luminous and classic ASCII modes, contrast adjustment, inversion, output detail, character aspect ratio and transparent-background controls. The aspect ratio adjusts character rows from a cached, downsampled image; output stays bounded to 100 columns and 120 rows, so extreme ratios may be approximated. Download generates plain text locally. The converter processes the first frame in the browser and never sends the image to a server. The limit is 10 MiB, 40 million pixels and 32,768 pixels per side. A bounded header preflight checks signatures and declared dimensions before decoding, and the decoded size is checked again. This is not a full image validator: malformed or animated files can still stress browser decoders, and headers may not reflect every embedded frame. Use only trusted files. Copy uses the Clipboard API and may require HTTPS or localhost and permission; if unavailable, select the output and copy manually. Glow is a screen effect, not included in copied plain text.

## Validation and next steps

`node tests/ascii_image_guard_test.mjs` checks image headers and limits; `node tests/ascii_webgpu_test.mjs` tests the GPU lifecycle using mocks. `node tests/ascii_workspace_test.mjs` exercises the example UI and conversion algorithm using Happy DOM. `node tests/ascii_workspace_browser_test.mjs` runs a real-Chromium smoke test when Google Chrome is installed at `/usr/bin/google-chrome` (override with `CHROME_PATH`) and writes desktop/mobile screenshots to `test-results/ascii-workspace/`. CI runs this test separately and uploads screenshots as artifacts. These checks do not replace manual visual, mobile-device or assistive-technology review. The optional WebGPU character-grid overlay is off by default and requires a secure context and a compatible device. It honors reduced-motion settings, caps rendering to roughly 30 frames per second and pauses when offscreen or in a background tab. On failure, the static hero remains. The effect does not process uploaded images, uses no external assets and makes no network requests. Real-device GPU performance and compatibility have not been benchmarked. Before integrating into any real Kova frontend, evaluate accessibility, responsive layouts, frontend/backend integration, security, image decoder behavior and performance on low-end devices. No production readiness or provider support is implied.

The checked-in `hero-art.js` is generated from the original hero asset with `python3 tools/build-hero.py` (optional Pillow dependency). It is static and needs no image decoding at runtime. See the [long-term roadmap](ROADMAP.md) for quality gates and staged integration.

A real Chromium run at commit `18d119e` passed the automated desktop/mobile, image decoding, conversion, TXT-download and selected axe WCAG automated checks (desktop dark and mobile light): [CI run and screenshot artifacts](https://github.com/MoLik-Labs/Kova-INC/actions/runs/47526285124). GitHub artifacts expire; these screenshots are not embedded in this repository. The run is not a manual visual, screen-reader, or physical-device audit.

To regenerate the reference-derived character studies, run `python3 tools/build-reference-studies.py CLOUDS BRIDGE UNDERWATER FIGURE` with Pillow installed and paths to the four authorized reference images. The supplied originals are not included in the repository.

WebGPU CI note: the headless Chromium software adapter initialized but its device was subsequently lost; the static fallback was verified. This does **not** validate sustained GPU rendering or physical-device performance. Mock tests cover scheduling, pausing, device loss and resource cleanup. Test actual devices before treating the optional effect as production-ready.

The native theme does not use the studio, example data, WebGPU or reference-derived images. Its browser smoke test uses a local mock API, not real storage. The sidebar control stores the choice in browser local storage; `?design=ascii` and `?design=default` temporarily override the stored choice. Using the control removes only the design query parameter and preserves other parameters.

At `18d119e`, the Chromium job also exercised the native UI opt-in using a local mock API, checked keyboard activation, browser-local persistence, temporary query overrides, light/dark and EN/VI behavior, and captured desktop/mobile screenshots. It did not connect to a real server or storage, and is not a production-readiness or physical-device assessment.
