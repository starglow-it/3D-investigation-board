# Nocturne — 3D Investigation Board

A cinematic, browser-based investigation workspace built with React, Three.js, React Three Fiber, Zustand, and a custom Verlet rope solver. Every evidence card is a dimensional object with a physical pin, and every connection is a procedural 3D tube driven by real-time particle constraints.

## Features

- True 3D cork board, wooden frame, paper evidence, PBR pins, shadows, and post-processing
- Custom 38-particle Verlet thread simulation with gravity, damping, slack, oscillation, and pinned endpoints
- Seven evidence formats: photos, documents, notes, people, locations, clippings, and fingerprints
- Direct manipulation: pan, zoom, drag, multi-select, duplicate, and delete
- Pin-to-pin connection workflow with graph metadata and evidence confidence
- Image and document upload with generated evidence cards
- Editable inspector for titles, summaries, source context, status, confidence, and investigator notes
- Complete undo/redo history, keyboard shortcuts, JSON export, and automatic local persistence
- Responsive interface with an included Blackwood demo investigation
- Casebook-style navigation with a compact item inspector, minimap, zoom, fullscreen, and collaborator presence
- Real lasso selection, evidence search and filters, plus interactive timeline and graph-summary views
- A dense 20-item Blackwood dossier with 24 labeled physical connections and scene-specific procedural artwork

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. For a production build:

```bash
npm test
npm run build
npm run preview
```

## Controls

| Action | Control |
| --- | --- |
| Pan | Drag empty board / right-drag |
| Zoom | Mouse wheel / trackpad |
| Move evidence | Drag evidence card |
| Multi-select | Shift + click |
| Lasso select | `L`, then drag a rectangle |
| Connect | `C`, then click two pins |
| Timeline / graph | `T` / `G` |
| Duplicate | `Ctrl/Cmd + D` |
| Undo / redo | `Ctrl/Cmd + Z` / `Ctrl/Cmd + Shift + Z` |
| Delete | `Delete` or `Backspace` |
| Cancel mode | `Escape` |

## Architecture

The code is split by responsibility:

- `src/components/scene` — WebGL scene, board, evidence meshes, pins, and tube renderer
- `src/physics` — rendering-independent Verlet constraint solver
- `src/rendering` — procedural high-resolution evidence textures
- `src/store` — normalized evidence graph, selection, history, serialization, and persistence
- `src/components/ui` — toolbar, inspector, case chrome, and keyboard help

Connections already carry type, confidence, label, timestamp, and color metadata, leaving a clean path for future hypothesis generation, clustering, timeline inference, and conflict detection.

## Performance notes

The renderer caps device pixel ratio, throttles procedural tube rebuilds, reuses solver vectors, disposes replaced GPU geometry, and isolates heavy Three.js dependencies into cacheable production chunks. The next scaling tier for hundreds of simultaneously active ropes would move solver steps into a worker or WebGPU compute pass and add view-frustum sleeping.
