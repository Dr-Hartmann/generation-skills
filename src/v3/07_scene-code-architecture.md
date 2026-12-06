# Scene Code Architecture

The generator owns the outer document, frame shell, orientation layout, shared subtitle, control modal, slide state, playback behavior, keyboard shortcuts, visualization sizing, and resize observation.

The scene renderer owns only the topic visualization and local interactions. It must not modify document-level elements, metadata, the shared interface, or global layout.

Keep scene-specific markup, styles, SVG, and event handlers inside the isolated scene scope. Do not create competing application controls, subtitle state, slide state, or playback behavior.

The scene must adapt to both presentation orientations and render across the entire visualization stage. Do not load required local resources through remote requests or dynamic imports.

For the exact renderer methods, lifecycle, frame data, and ownership contract, use [the v3 skill](app-generator/SKILL.md).
