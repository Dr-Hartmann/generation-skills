# Visual System, Grid Background, and Liquid-Glass Styling

## Shared visual system

The page background uses a low-contrast grid instead of a solid fill. Grid spacing and line color are configured centrally. Subtle green radial glows may remain behind the grid and frame; they must not reduce text contrast or compete with the visualization.

The frame uses the configured border and accent treatment. Keep the visual language consistent across vertical and horizontal modes, modal states, and playback speeds.

## Subtitle glass

The subtitle is rendered by the dedicated shared subtitle window. In vertical mode it is centered over the slide; in horizontal mode it is placed in the side column.

The subtitle text uses a thin liquid-glass treatment that follows the text lines rather than filling the full panel. Use inline decoration with `box-decoration-break` so each wrapped line retains its own translucent background and rounded edge. Do not replace the shared subtitle with Canvas text.

The generator loads the default transparency from `app-generator/config/app-spec.json`. A topic may override it using `subtitle_glass_opacity` in JSON input. The value is numeric and constrained to 0–1. Blur strength is controlled by `subtitles.glass_blur_px`. Do not hard-code opacity in a topic renderer or one-off output.

## Topic graphics

Use `frame.palette` for scene-specific colors. Scene graphics may use Canvas, SVG, or isolated DOM. Green glow, particles, pulses, and trails are allowed when they clarify the topic and remain inside the visualization area.

Typography and the shared subtitle are generator-owned. Text drawn inside the topic visualization must be sized relative to the supplied frame dimensions and must not duplicate the synchronized subtitle.
