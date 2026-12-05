# ASCII workspace roadmap / Lộ trình không gian ASCII

This plan is a sequence of verifiable milestones, not a claim of completion or a delivery-date guarantee. The standalone experiment is deliberately separate from the existing Kova UI and never accesses real storage. No phase deploys to Render or Cloudflare without a separately reviewed configuration.

## 0 · Visual foundation / Nền tảng thị giác — in progress

- Reference direction: monochrome halftone landscapes, restrained grain, deep-water blues and luminous character forms. The user requested direct visual reproduction; four text studies derive from the supplied images. Their rights are unverified, so verify permission before production or downstream redistribution. Also maintain original assets and actual text-based art, not only raster images.
- Maintain a cohesive type, spacing, color and focus system in dark and light themes; preserve EN/VI and mobile layout. All art is static by default; an opt-in WebGPU overlay honors reduced motion, pauses offscreen and has a static fallback. Real-device compatibility and performance remain unverified.
- Current deliverables: a locally hosted experiment, derived static ASCII hero, two procedural studies, four reference-derived text studies, image conversion studio and fictional library. Hero illustration is AI-generated and explicitly attributed. No external fonts, trackers or CDN.
- Gate: review CI-generated desktop and mobile screenshots on real devices, audit keyboard focus, color contrast and assistive technology, and review with the user before promoting the design. Current README image is artwork, **not a real screenshot**.

## 1 · ASCII studio / Xưởng ASCII

- Current: first-frame PNG/JPEG/WebP/GIF processing, bounded output dimensions, halftone, luminous and classic modes, contrast/inversion, output detail, transparent background, local TXT export and copy. Source images remain in browser memory; no application upload.
- Next: measurable portrait and landscape quality comparisons; configurable character aspect ratio and higher-resolution export; download PNG/SVG only after safe escaping and export tests; accessible error and progress feedback.
- Gate: real-browser tests of valid/invalid/large files, image decoding, copy/download, racing selections, transparency and responsive behavior. The automated browser smoke covers a subset; it does not establish the full gate. A header preflight rejects obvious oversized or mismatched images before decoding and the decoded dimensions are checked again. This is not a complete validator and cannot prevent all decoder memory exhaustion, especially with malformed or animated files.

## 2 · Product design system / Hệ thiết kế sản phẩm

- Develop ASCII loading/empty/error states, thumbnails, status illustrations, and a restrained set of components. Do not rely on decorative symbols to communicate status. Benchmark the optional animation on real devices before any production use; retain reduced-motion and static fallback.
- Audit all English/Vietnamese labels, focus order, contrast and screen-reader announcements; use semantic tables where real tabular file information is integrated.
- Gate: real-device mobile/desktop and keyboard/screen-reader review, representative contrast checks and baseline performance measurements. Keep local assets and graceful fallbacks.

## 3 · Real Kova integration / Tích hợp Kova thực

- Inventory existing Kova routes, uploads, drivers, security controls and accessibility before any replacement. Map each screen to actual APIs and authorization rules; remove fictional data from real views. Preserve core functions rather than swapping in the demo.
- An experimental sea-ink layer with an original static ASCII masthead and decorative state illustrations is available in the native UI through an opt-in sidebar control and temporary `?design=ascii` query; the control stores a browser-local preference, while the query alone does not. It leaves the default UI, APIs and permissions unchanged. Integrate further incrementally behind explicit opt-in with regression tests, path-scoped permissions, and clear rollback. Never use a demo as a security boundary. Validate large directories, slow networks and multi-user isolation.
- Gate: feature parity matrix, integration and security tests, validated deployment and rollback, user review. Render and Cloudflare are independent targets and require separate evidence; a static site is not a backend.

## 4 · Maintenance / Bảo trì

- Keep the [research inventory](RESEARCH.md) pinned, review licenses before reuse and document copied code if any. Compare tools by task, privacy, dependencies and reproducibility rather than asserting a universal best.
- Run browser, accessibility, security and performance checks in CI; track regressions and tool versions. Review updates and maintain translated docs. Define ownership and a supported-browser matrix before claiming production readiness.
