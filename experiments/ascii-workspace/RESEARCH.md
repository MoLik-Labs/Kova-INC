# ASCII design research / Nghiên cứu thiết kế ASCII

This is a shortlist for future evaluation, not a ranking or an endorsement. The standalone concept is original, with no code copied from these projects. Recheck licenses, dependencies and repository revisions before adoption; license compatibility and bundled assets need separate review. Revisions below were checked 2026-11-16.

| Project | Pinned revision | License reported by GitHub | Possible use and limitations |
| --- | --- | --- | --- |
| [ascii-skills](https://github.com/full-stack-skills/ascii-skills) | `360553d8c3dac3c67dd6aceed6ad118fcfd9531f` | Apache-2.0 | Agent-oriented ASCII conversion, banners and diagrams. A skill reference, not an automatically activated dependency; evaluate tool and runtime requirements. |
| [ascii-art](https://github.com/neethanwu/ascii-art) | `cf596737315ebac3f16b22192d536c4653dd4dbb` | MIT | Agent skill for text, image and video conversion; evaluate output quality and local runtime before use. |
| [ascii-shader-tsx](https://github.com/Codeptor/ascii-shader-tsx) | `c2bec997364de3da64218e19432b9f53ec289468` | Not established (GitHub reports NOASSERTION; no root license file found) | Interesting shader and dithering reference. Do not copy or redistribute code without verifying rights; runtime and motion costs need measurement. |
| [asciicn](https://github.com/opencoredev/asciicn) | `d5592fc980cad39578f13b16f6e015404160669b` | MIT | A candidate for richer shader/canvas imagery and media sampling. Check dependencies, accessibility, exports and GPU cost before integration. |
| [ASCII-art-generator](https://github.com/AlesSystems/ASCII-art-generator) | `9c5c4afedd23f154729dabe79e34c1abf56a7e44` | MIT | Candidate for image and portrait/PFP conversion, including contrast and dithering. Compare on representative portraits and verify all assets locally before adoption. |

## Future experiments

- Compare portrait legibility at small avatar sizes, dithering, aspect-ratio correction and transparent backgrounds using consented images; no tool is inherently best for every image.
- Explore text banners, empty states, directory diagrams and low-motion artwork. Keep navigation readable and decorative art hidden from assistive technology.
- Benchmark canvas processing and memory on mobile, check keyboard and screen-reader support, and avoid transmitting private images to remote services without explicit consent.
- This prototype uses a static procedural orb and a luminance converter with ordered halftone, luminous and classic character modes, not the listed engines. Glow is a visual preview effect; copied output is plain text. It processes selected images in the browser without application network uploads; browser/OS security and image decoder limitations still apply.

## Visual direction / Hướng thị giác

The user-provided references informed two distinct directions: high-contrast monochrome halftone landscapes and deep blue, luminous character-based forms. The concept interprets these as an original AI-generated underwater hero image, an ASCII rendering derived from that image, and two original, procedurally generated character studies; it does not embed the supplied images or reproduce their subjects. The illustration in the root README is an approximation, not a screenshot.

The hero image `assets/deep-current.jpg` was generated for this concept using an image generation tool, not by the listed projects and not from the supplied images. The image itself is raster artwork; the separately generated static `hero-art.js` is text sampled from it. The gallery studies and the image-to-character converter are generated in JavaScript. No reference photos are distributed in this repository.
