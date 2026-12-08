# Sorry Qin Personal Website

## Project Overview
Personal website and digital notebook for Sorry Qin (覃佐睿), showcasing AI agent systems, enterprise RAG, computational imaging research, engineering notes, and life beyond code.

## Tech Stack
- Zero-build static HTML / CSS / Vanilla JS (GitHub Pages ready)
- CSS custom properties supporting OS-synced Dark & Light modes
- Inter + JetBrains Mono typography with balanced "大小结合" editorial scale

## Design Context

### Aesthetic Direction
- **Theme**: 科技中的灵动 × 影像电影感 × 手作编辑质感
- **Dark Mode**: Deep midnight indigo-slate (`#0B0F19` / `#131B2E`) + warm cinematic slow-shutter amber (`#FF7A45`) + lively sky cyan (`#38BDF8`)
- **Light Mode**: Crisp modern cloud (`#F8FAFC` / `#FFFFFF`) + burnt amber (`#EA580C`) + clear tech blue (`#0284C7`)
- **Theme Default**: Follows `prefers-color-scheme` automatically, with manual toggle override
- **Language**: Chinese default with full bilingual (`EN` / `中文`) toggle

### Information Architecture (4 Core Sections)
- `index.html`: Cinematic slow-shutter Hero + asymmetric dual-column workbench (Selected Work with bespoke SVG thumbnails + Recent Notes on the left; Topics, Compact Journey, Beyond Code photo mosaic, and Say Hi on the right)
- `projects.html`: Deep engineering breakdowns with interactive SVG labs (BK AIDEV RAG & Agent pipeline inspector, vivo Optical Bokeh aperture/comparison lab, SRE/backend architecture strips, research thesis, toolbox)
- `blogs.html`: Digital garden with topic filters and in-page Reader Modal
- `about.html`: Consolidated profile, full experience & education timeline, refined honors archive (`#honors`), and filterable magazine-style life photo journal (`#life`) with lightbox
- `awards.html` & `activities.html`: Smooth compatibility redirects to `/about.html#honors` and `/about.html#life`

## Local Preview
```bash
python3 -m http.server 8765
```
