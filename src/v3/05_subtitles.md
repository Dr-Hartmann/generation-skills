# Slide Content and Synchronized Subtitle Window

## Canonical slide data

The input JSON is stored outside the repository and passed through `--config`. The title identifies the mini-app as a whole; the ordered `steps` array represents its slides.

Each slide must contain a unique non-empty `heading`, an `additional_text` string, and exactly one non-empty `subtitle`. The generator validates the configured slide count, heading uniqueness, string types, and maximum subtitle length.

The `additional_text` field provides optional detail for the current slide. An empty string is valid and hides supplementary text.

## Subtitle writing

Every subtitle must express one complete thought, correspond to the current visualization state, and make sense without relying on the previous slide. Avoid repeating the overall title or including HTML markup and presentation instructions.

The subtitle language follows `app-spec.json`. The repository default is Russian.

## Component and placement

The generator renders one dedicated subtitle window. It is not part of the topic scene and must not be recreated by Canvas or DOM scene code.

In vertical mode, the subtitle window is centered over the slide. In horizontal mode, it is displayed in the side column next to the visualization. Supplementary `additional_text` is rendered in the same synchronized step state.

The subtitle uses a thin liquid-glass surface hugging the text lines. Use the shared component styles; do not create topic-specific subtitles or duplicate subtitle arrays.

## Transparency

The canonical glass opacity is `subtitles.glass_opacity` in `app-spec.json`. A topic may set `subtitle_glass_opacity` in JSON input to override that default. The generator validates the value between zero and one and applies it to the inline glass surface. Blur is controlled by `subtitles.glass_blur_px`.

Do not modify generated HTML to adjust subtitle transparency. Change the topic input or canonical configuration and regenerate.
