# Validation and Acceptance Criteria

Use the validation workflow documented in [the v3 skill](app-generator/SKILL.md). Do not hand-assemble or patch generated HTML. When validation fails, correct the source inputs, shared implementation, or generator and regenerate the application.

Before delivery, review the result in a browser when available:

- Open the standalone file directly without a local server.
- Check vertical and horizontal presentation, resizing, safe areas, and clipping.
- Confirm that the subtitle remains synchronized and legible in both orientations.
- Check the shared modal, accessible labels, visible focus, Escape behavior, focus containment, and focus restoration.
- Verify AUTO/STEP, Play/Pause, forward/back navigation, wraparound, Reset, speed, and orientation.
- Review browser-console errors and confirm that the scene does not create duplicate shared behavior.

Report only checks that were actually performed. A deliverable is ready when generation, structural validation, regression tests, and required functional checks pass.
