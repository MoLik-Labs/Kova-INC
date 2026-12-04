# ASCII design research / Nghiên cứu thiết kế ASCII

This is a shortlist for future evaluation, not a ranking or an endorsement. The standalone concept is original, with no code copied from these projects. Recheck licenses, dependencies and repository revisions before adoption; license compatibility and bundled assets need separate review. Revisions below were checked 2026-11-16.

| Project | Pinned revision | License reported by GitHub | Possible use and limitations |
| --- | --- | --- | --- |
| [ascii-skills](https://github.com/full-stack-skills/ascii-skills) | `360553d8c3dac3c67dd6aceed6ad118fcfd9531f` | Apache-2.0 | Agent-oriented ASCII conversion, banners and diagrams. A skill reference, not an automatically activated dependency; evaluate tool and runtime requirements. |
| [ascii-art](https://github.com/neethanwu/ascii-art) | `cf596737315ebac3f16b22192d536c4653dd4dbb` | MIT | Agent skill for text, image and video conversion; evaluate output quality and local runtime before use. |
| [ascii-shader-tsx](https://github.com/Codeptor/ascii-shader-tsx) | `c2bec997364de3da64218e19432b9f53ec289468` | Not established for the repository (GitHub reports NOASSERTION and no root license; `SKILL.md` front matter says MIT) | Interesting shader and dithering reference. Do not copy or redistribute code without verifying rights; runtime and motion costs need measurement. |
| [asciicn](https://github.com/opencoredev/asciicn) | `d5592fc980cad39578f13b16f6e015404160669b` | MIT | A candidate for richer shader/canvas imagery and media sampling. Check dependencies, accessibility, exports and GPU cost before integration. |
| [ASCII-art-generator](https://github.com/AlesSystems/ASCII-art-generator) | `9c5c4afedd23f154729dabe79e34c1abf56a7e44` | MIT | Candidate for image and portrait/PFP conversion, including contrast and dithering. Compare on representative portraits and verify all assets locally before adoption. |
| [ASCII Portrait Studio](https://github.com/Glairozz/ASCII_PortraitGenerator) | `41fff7ca03ae3d8115c2ee0d76fbca9ebd47a067` | No license established; no root license file found | Portrait/PFP comparison candidate; README describes local processing, gamma and TXT/PNG/SVG. Claims not independently verified; do not copy code without permission. |
| [Animated ASCII Portrait](https://github.com/umarfarook049/ASCII-Image-generator) | `f00027477b809e4c4815f0b19cbbd45c5e085a1d` | No license established; no root license file found | Animated face study; README credits another project. Examine original rights, consent, motion accessibility and CPU cost before any reuse. |
| [ascii-image-converter](https://github.com/TheZoraiz/ascii-image-converter) | `d05a757c5e02ab23e97b6f6fca4e1fbeb10ab559` | Apache-2.0 | Go CLI candidate for still images and Braille output across platforms; compare actual portrait results and dependency/license notices before integration. |
| [jp2a](https://github.com/cslarsen/jp2a) | `61d205f6959d88e0cc8d8879fe7d66eb0932ecca` | GPL-2.0 reported by GitHub | Lightweight CLI image conversion comparison. Check exact license terms and dependencies for intended use; CLI is not an in-browser component. |

## Future experiments

- Compare portrait legibility at small avatar sizes, dithering, aspect-ratio correction and transparent backgrounds using consented images; no tool is inherently best for every image.
- Explore text banners, empty states, directory diagrams and low-motion artwork. Keep navigation readable and decorative art hidden from assistive technology.
- Benchmark canvas processing and memory on mobile, check keyboard and screen-reader support, and avoid transmitting private images to remote services without explicit consent.
- This prototype uses static character studies and a luminance converter with ordered halftone, luminous and classic character modes, not the listed engines. Glow is a visual preview effect; copied output is plain text. It processes selected images in the browser without application network uploads; browser/OS security and image decoder limitations still apply.

## Visual direction / Hướng thị giác

The user-provided references informed two distinct directions: high-contrast monochrome halftone landscapes and deep blue, luminous character-based forms. The concept includes an original AI-generated underwater hero image and text rendering, two original procedural studies, and four text renderings derived directly from the supplied reference images at the user’s request. The illustration in the root README is an approximation, not a screenshot.

The hero image `assets/deep-current.jpg` was generated for this concept using an image generation tool, not by the listed projects and not from the supplied images. The opt-in WebGPU shader is independently written, not copied from the listed skills; it animates a procedural character-like grid, not the uploaded photo. The image itself is raster artwork; the separately generated static `hero-art.js` is text sampled from it. The original procedural gallery studies and converter are generated in JavaScript. The four reference-derived character studies are in `reference-studies.js`; their generator takes local image paths and does not embed original files or metadata. They are recognizable derivatives of user-supplied images. Authorship and distribution rights have not been independently verified; confirm permission before reuse or production distribution.
