# Animation, Playback, and Slide Navigation

## Runtime ownership

The shared runtime owns the current slide, transition state, playback speed, AUTO/STEP behavior, Play/Pause, Reset, subtitle synchronization, and requestAnimationFrame loop. A topic renderer must not create another timer, slide counter, playback state machine, or animation loop.

## AUTO and STEP

AUTO enables timed slide advancement after the interval configured in `app-spec.json`. After the final slide, navigation wraps to the first slide.

STEP disables automatic slide advancement only. It does not pause/resume playback and does not restrict manual navigation. Play/Pause keeps its independent meaning in both modes.

Manual navigation is available through the control modal and keyboard shortcuts in both AUTO and STEP. Previous and next wrap around the ordered steps. The target index uses modulo arithmetic.

Additional manual-navigation requests are ignored while a slide transition is active. A manual navigation request starts or resumes playback so the transition can complete. Switching AUTO/STEP does not reset the current slide or orientation.

## Play/Pause and Reset

Play/Pause starts or pauses runtime animation and automatic progression. The selected speed changes the rate at which animation time advances.

Reset returns to the first slide, restores the configured default playback mode, starts playback, clears transition timing, and invokes `scene.reset()` when provided. Reset preserves selected speed and orientation.

## Frame contract

Each Canvas draw or DOM render receives:
- `stepIndex` and `step` — destination/current slide;
- `fromStepIndex` and `fromStep` — transition origin;
- `toStepIndex` and `toStep` — transition destination;
- `width` and `height` — visualization dimensions in CSS pixels;
- `elapsedMs` and `deltaMs` — runtime animation time;
- `transitionProgress` — progress from zero to one;
- `speed` — playback multiplier;
- `orientation` and `isVertical` — resolved presentation orientation;
- `videoMode` — compatibility alias for `isVertical`;
- `palette` and `fit` — resolved visual tokens and fitting rule.

Render only the state supplied by the runtime. Scene rendering must be deterministic for a given frame.
