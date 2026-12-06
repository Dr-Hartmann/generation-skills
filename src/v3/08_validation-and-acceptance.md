# Validation and Acceptance Criteria

## Mandatory generation

Every application must be built through app-generator. Do not hand-assemble the shared HTML.

```bash
python src/v3/app-generator/scripts/generate_app.py \
  --config /tmp/mini-app/scene.json \
  --scene /tmp/mini-app/scene.js \
  --output /tmp/mini-app/result.html
python src/v3/app-generator/scripts/validate_app.py /tmp/mini-app/result.html
python src/v3/app-generator/scripts/check_html_a11y.py /tmp/mini-app/result.html
npx html-validate /tmp/mini-app/result.html
python -m unittest discover -s src/v3/app-generator/tests -v
```

If generation or validation fails, fix the inputs, canonical configuration, component, or template. Do not disable checks or patch generated output.

## Layout checks

Check the viewports listed under `test_viewports` in `app-generator/config/app-spec.json`. Confirm that the complete framed window remains within the viewport, document scrolling is disabled, aspect ratios are preserved, and no content is clipped.

Verify that the subtitle is centered over the stage in vertical mode and placed beside it in horizontal mode. Check grid contrast, subtle green glow, and safe-area spacing.

Orientation changes must update Canvas dimensions and call `scene.resize`.

## Subtitle checks

Confirm that one shared subtitle is synchronized with the current slide. Check line wrapping, text contrast, liquid-glass appearance, and `additional_text`. Verify both default transparency and an explicit `subtitle_glass_opacity` override. Values outside zero through one must be rejected.

## Modal and playback checks

Confirm there is exactly one application-level dialog and that it contains Play/Pause, previous/next, AUTO/STEP, speed, orientation, and Reset.

Check backdrop click, Escape, Tab focus containment, inert background, focus restoration, and visible focus indicators.

Verify that AUTO advances automatically and wraps from the final slide to the first; STEP disables only automatic advancement; manual previous/next and Arrow keys work in both modes; navigation wraps in both directions; Play/Pause is independent of AUTO/STEP; Reset returns to slide one and default mode; speed and orientation persist across Reset.

## Scene and browser checks

Verify Canvas-only and isolated-DOM examples, scene initialization order, lifecycle callbacks, browser-console errors, and direct file opening without a server or external assets.

Report only checks actually performed. A deliverable is ready when generation, structural validation, accessibility checks, semantic HTML validation, and required functional checks pass.
