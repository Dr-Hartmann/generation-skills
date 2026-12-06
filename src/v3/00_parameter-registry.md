# Parameter Registry

This document indexes parameters for human readers. Runtime values live in `app-generator/config/app-spec.json` and are loaded automatically by the v3 generator. Agents must not extract values from Markdown or copy them into topic JSON or tool arguments.

| ID | Parameter | Generator handling |
| --- | --- | --- |
| FRM-01 | Vertical frame aspect ratio | `layout.vertical_aspect_ratio` |
| FRM-02 | Horizontal frame aspect ratio | `layout.horizontal_aspect_ratio` |
| FRM-03 | Frame padding, border, radius | `layout.frame_*` |
| LAY-01 | Subtitle side-panel width | `layout.sidebar_width` |
| LAY-02 | Grid spacing | `layout.grid_size_px` |
| VIS-01 | Page and stage background | `palette.background` |
| VIS-02 | Grid line color | `palette.grid_line` |
| VIS-03 | Frame border color | `palette.frame_border` |
| VIS-04 | Accent and glow | `palette.accent`, `palette.accent_glow` |
| VIS-05 | Panel and control surfaces | `palette.panel`, `palette.control_background` |
| VIS-06 | Typography | `typography.*` |
| UI-01 | Minimum touch target | `controls.min_touch_target_px` |
| UI-02 | Modal maximum height | `controls.modal_max_height_dvh` |
| ANI-01 | Automatic-start delay | `animation.auto_start_delay_ms` |
| ANI-02 | Playback speeds and default | `animation.speeds`, `animation.default_speed` |
| ANI-03 | Automatic slide interval | `animation.auto_step_interval_ms` |
| ANI-04 | Slide transition duration | `animation.step_transition_ms` |
| ANI-05 | Subtitle transition duration | `animation.subtitle_transition_ms` |
| ANI-06 | Modal entry scale | `animation.modal_entry_scale` |
| SUB-01 | Slide-count range | `subtitles.min_steps`, `subtitles.max_steps` |
| SUB-02 | Maximum subtitle length | `subtitles.max_words` |
| SUB-03 | Subtitle font size | `typography.subtitle_size` |
| SUB-04 | Liquid-glass opacity | `subtitles.glass_opacity` |
| SUB-05 | Liquid-glass blur | `subtitles.glass_blur_px` |
| TEST-01 | Vertical phone viewport | `test_viewports.vertical_phone` |
| TEST-02 | Horizontal phone viewport | `test_viewports.horizontal_phone` |
| TEST-03 | Desktop viewport | `test_viewports.desktop` |

## Rules

- Machine-readable values are maintained only in `app-generator/config/app-spec.json` and loaded automatically by the generator.
- A topic may override glass transparency using the optional `subtitle_glass_opacity` input.
- Shared styles and component behavior live in `app-generator/templates/`.
- The control modal is a single component; do not introduce a second application modal.
- Specifications and skill instructions describe behavior; they are not sources of machine-readable runtime values.
