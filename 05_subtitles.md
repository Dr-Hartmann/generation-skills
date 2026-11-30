# Slide Content and Subtitle Synchronization

## Canonical Content Structure

The topic content is stored in `scene.json`. The top-level `title` is the single topic name for the mini-video. The ordered `steps` array represents its slides.

Every slide object must contain:

- `heading` — a short, non-empty heading that identifies the slide's subject.
- `additional_text` — a string for supplementary text on the slide. It may be empty; use `""` when no additional text is needed.
- `subtitle` — one non-empty subtitle string synchronized with the slide.

Abbreviated schema example (a complete mini-video must contain the configured 6–10 slides):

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

The current configuration requires 6–10 slides. The generator validates the configured slide count, non-empty headings, heading uniqueness, the string type of `additional_text`, and subtitle length.

## Rules for Forming Slide Content

1. **Topic** — use one title that accurately describes the content of the entire mini-video.
2. **Slide headings** — create a sequence of short thematic headings that develops the topic from general to specific.
3. **Additional text** — provide independent supplementary content that explains or expands the slide heading. It may be an empty string when no additional information is required.
4. **Slide count** — use the range configured in `app-spec.json`; the current recommended and configured range is 6–10 slides.
5. **One idea per slide** — every slide must communicate one complete thought. Do not repeat headings or use headings that express the same point.

Keep headings concise. Do not use one heading to carry several unrelated ideas. Arrange the slides in a logical order and preserve definitions, dependencies, cause-and-effect relationships, and relevant limitations.

## Availability of Additional Text

The `additional_text` field is included in the input contract now so that slide content has a stable place for supplementary text. The shared runtime passes it through as `frame.step.additional_text`, but does not render it in the standard interface yet. Do not create a second text panel, DOM element, or independent subtitle mechanism to imitate this future feature.

The Canvas scene should use `frame.step.heading` as the current slide heading. Do not copy slide headings or additional text into a second JavaScript array.

## Subtitle Content

Subtitles are stored in the same slide object. Each slide must contain exactly one non-empty subtitle string.

Write subtitles in the language configured by `app-spec.json`. The current configuration sets that language to Russian.

Each subtitle must:

- Express one complete idea.
- Match the logical visualization state for that slide.
- Avoid repeating the topic title verbatim.
- Avoid HTML markup or presentation instructions.
- Remain concise and understandable without relying on a previous subtitle.

The configured maximum subtitle length is controlled by `app-spec.json`. Do not duplicate that numeric value in another configuration file.

## Synchronization

The generator displays the subtitle for the current logical slide, updates the step indicator, and synchronizes the displayed text with transition completion.

Do not update subtitles manually or keep a duplicate copy in the scene's JavaScript state.

Use `frame.step` and `frame.stepIndex` in `AppScene.draw(ctx, frame)` so that the visualization corresponds to the current slide and subtitle.

## Styling

Subtitle font size, background, blur, entry animation, and placement are controlled by `app-spec.json` and the generator CSS template.

Do not create CSS classes, DOM elements, or Canvas text to replace the system subtitle. Text that is genuinely part of an illustration is allowed, but it must not duplicate the HTML subtitle.
