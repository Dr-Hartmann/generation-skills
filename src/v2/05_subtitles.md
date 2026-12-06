# Slide Content and Subtitle Synchronization

## Canonical Content Structure

The topic data is stored in a JSON file outside the repository and passed to the generator with `--config`. Files under `src/v2/app-generator/examples/` are maintainer and CI fixtures only; do not place per-task `scene.json` or `scene.js` files in the repository. The top-level `title` is the single topic name for the mini-video. The ordered `steps` array represents its slides.

Every slide object must contain:

- `heading` — a short, non-empty heading that identifies the slide's subject.
- `additional_text` — a string for supplementary text on the slide. It may be empty; use `""` when no additional text is needed.
- `subtitle` — one non-empty subtitle string synchronized with the slide.

Abbreviated schema example (the generator validates the slide count using its canonical JSON configuration):

```json
{
  "title": "Тема миниролика",
  "description": "Краткое описание темы.",
  "steps": [
    {
      "heading": "Первый заголовок",
      "additional_text": "",
      "subtitle": "Краткая мысль, соответствующая первому слайду."
    },
    {
      "heading": "Второй заголовок",
      "additional_text": "Дополнительное пояснение для будущего текстового блока.",
      "subtitle": "Краткая мысль, соответствующая второму слайду."
    }
  ]
}
```

The generator validates slide count, non-empty headings, heading uniqueness, the string type of `additional_text`, and subtitle length using `config/app-spec.json`. Agents must not extract those values from Markdown or repeat them in generation arguments.

## Rules for Forming Slide Content

1. **Topic** — use one title that accurately describes the content of the entire mini-video.
2. **Slide headings** — create a sequence of short thematic headings that develops the topic from general to specific.
3. **Additional text** — provide independent supplementary content that explains or expands the slide heading. It may be an empty string when no additional information is required.
4. **Slide count** — provide a coherent sequence; the generator enforces the configured range.
5. **One idea per slide** — every slide must communicate one complete thought. Do not repeat headings or use headings that express the same point.

Keep headings concise. Do not use one heading to carry several unrelated ideas. Arrange the slides in a logical order and preserve definitions, dependencies, cause-and-effect relationships, and relevant limitations.

## Availability of Additional Text

The shared runtime displays `additional_text` below the synchronized subtitle in the desktop details panel. On mobile, a **Подробнее** control opens a focused details dialog. Text is inserted as text content, not interpreted as HTML.

The scene receives the complete slide object as `frame.step`. Use the supplied heading and additional text rather than maintaining duplicate arrays. Canvas/DOM scene text may be used when it is genuinely part of the illustration, but it should not duplicate the standard subtitle.

## Subtitle Content

Subtitles are stored in the same slide object. Each slide must contain exactly one non-empty subtitle string.

Write subtitles in Russian, the generator's fixed output language.

Each subtitle must:

- Express one complete idea.
- Match the logical visualization state for that slide.
- Avoid repeating the topic title verbatim.
- Avoid HTML markup or presentation instructions.
- Remain concise and understandable without relying on a previous subtitle.

The generator enforces the maximum subtitle length automatically. Do not add a separate limit to topic input.

## Synchronization

The generator displays the subtitle for the current logical slide, updates the step indicator, and synchronizes the displayed text with transition completion.

Do not update subtitles manually or keep a duplicate copy in the scene's JavaScript state.

Use `frame.step` and `frame.stepIndex` in Canvas `draw(ctx, frame)` or DOM `render(frame)` so that the visualization corresponds to the current slide and subtitle.

## Styling

Subtitle font size, background, blur, entry animation, and placement are supplied by the generator and its shared CSS template.

Do not create CSS classes, DOM elements, or Canvas text to replace the system subtitle. Text that is genuinely part of an illustration is allowed, but it must not duplicate the HTML subtitle.

## Subtitle Overlay and Visualization Area

The generator positions the shared subtitle independently from the topic scene. On mobile, the subtitle is displayed as a foreground overlay over the lower part of the visualization; on desktop, it is shown in the details area. In both layouts, the scene receives the complete visualization dimensions through `frame.width` and `frame.height`. Do not reserve a subtitle-only band, shorten the Canvas, or confine animation to the area below the subtitle. The scene may render across the full visualization, including behind the subtitle overlay. Keep essential labels and key details readable when practical, but do not move or recreate the shared subtitle.
