# Validation and Acceptance Criteria

## Mandatory Generation and Validation

Every application must be built through app-generator. Do not submit manually assembled HTML.

Prepare topic data and scene-renderer files in a temporary directory outside the repository. Run the file-based generator with explicit paths:

```bash
python src/v2/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/result.html
python src/v2/app-generator/scripts/validate_app.py /tmp/mini-app/result.html
```

All three path arguments are required. Keep temporary inputs and generated output outside the repository and deliver the validated HTML file to the human.

If generation or validation fails, fix the temporary topic data or the canonical template first. Do not disable the validator or edit generated HTML manually.

Run the generator unit tests when the environment supports Python:

```bash
python -m unittest discover -s src/v2/app-generator/tests -v
```

## Viewport Checks

Verify the application at the viewports configured under `test_viewports` in **src/v2/app-generator/config/app-spec.json**. The generator and tests use those values directly.

At each viewport, check:

- The main document does not scroll.
- The title, Canvas, subtitles, and controls are not clipped.
- Visualization proportions are preserved.
- Neighboring elements do not overlap.
- Resizing and device-orientation changes update the layout correctly.
- Text remains readable and active states remain visible.

## Mobile Layout

On the mobile layout, verify:

- The vertical order is title, Canvas, subtitles, then controls.
- For the shorts profile, the right reserved area defined by LAY-02 contains no application content.
- For the shorts profile, the bottom reserved area defined by LAY-05 remains empty.
- Device safe-area insets are respected.
- The subtitle-to-controls spacing follows LAY-08.
- No sidebar, decorative element, or modal backdrop intrudes into a reserved area.

In portrait-frame mode, verify that the frame, subtitles, and controls fit within the available area. Reserved areas remain empty for shorts and may be fully used by the immersive profile.

## Desktop Layout

On the desktop layout, verify:

- The two-column layout is present.
- The Canvas is on the left and the sidebar on the right, using LAY-06.
- Subtitles appear in the sidebar in the standard desktop mode.
- Hover and focus-visible states are visible.
- Keyboard shortcuts work only in their supported desktop context.

## Functional Scenarios

### AUTO

1. Open the generated HTML file.
2. Verify that automatic playback starts after the configured ANI-01 delay.
3. Verify automatic progression through all steps and wraparound from the last step to the first.
4. Confirm that the Canvas, step indicator, and subtitle represent the same logical step.
5. Verify that Play/Pause stops and resumes playback, including an in-progress transition.

### STEP

1. Open settings and select STEP.
2. Verify that the current logical step is preserved.
3. Activate the next-step control.
4. Verify that exactly one transition starts.
5. Verify that additional requests are ignored while the transition is active.
6. Verify that playback pauses when the transition completes.
7. Verify that navigation from the final step wraps to the first and navigation from the first wraps to the final.

### Settings, Reset, and Keyboard

Verify all playback speeds listed in ANI-03, Reset, portrait-frame mode, and the supported ways of opening and closing the settings dialog.

Verify Space, Right Arrow, R, S, V, and Escape on desktop. Confirm that Space hides only the control bar, that application shortcuts do not interfere with editable or interactive controls, and that Escape closes the settings dialog.

Verify that Reset returns to the first step and the configured default playback mode while preserving the selected speed and portrait-frame setting.

## Slide Content Checks

Before accepting generated content, verify that:

- The topic title identifies the mini-video as a whole.
- The final HTML filename is human-readable and preserves the original topic title.
- The slide count satisfies the range defined in `app-spec.json`.
- Every slide has a non-empty heading.
- No two slide headings repeat, including differences limited to case or surrounding whitespace.
- Every slide has an `additional_text` string; an empty string is valid.
- Each slide has one non-empty synchronized subtitle within the limit defined in `app-spec.json`.
- Each slide communicates one complete thought, and the heading sequence develops the topic from general to specific.

The `additional_text` field is displayed by the shared interface in the desktop details panel and the mobile **Подробнее** dialog; verify that both presentations show the current slide's text.

## Acceptance Criteria

An application is ready when:

- The generator completes successfully.
- validate_app.py completes without errors.
- The HTML file opens directly in a browser.
- Required functionality works without a server or build step.
- Responsive layout passes the configured viewport checks.
- Mobile right and bottom reserved areas remain empty.
- AUTO and STEP have distinct and correct behavior.
- Slide data is available to the scene renderer through the documented frame contract, whether the scene uses Canvas, isolated DOM, or both.
- Additional slide text is displayed by the standard desktop and mobile details interfaces; an empty string correctly hides the details affordance.
- Play/Pause, Reset, speed selection, portrait-frame mode, and supported shortcuts work.
- The settings dialog supports the documented closing and focus behavior.
- The browser console contains no errors that prevent correct operation.

When the task is to create an interactive application, deliver the generated HTML file. Keep internal implementation comments out of the generated file unless they are necessary for the code itself.
