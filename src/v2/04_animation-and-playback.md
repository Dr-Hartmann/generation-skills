# Animation, Playback, and Modes

## Runtime Responsibilities

The shared application runtime is implemented in **src/v2/app-generator/templates/runtime.js**. It owns playback state, the current step, transitions, playback speed, AUTO/STEP behavior, Play/Pause, Reset, subtitle synchronization, and the requestAnimationFrame loop. Frame scheduling follows the browser’s requestAnimationFrame cadence; there is no separate target-FPS throttle.

Do not implement these mechanisms in the scene renderer. Do not create independent transition timers, step counters, playback state machines, or requestAnimationFrame loops.

Canonical timing parameters are stored in **src/v2/app-generator/config/app-spec.json** and loaded automatically. The identifiers below are a human-readable index, not values to copy into generation inputs:

- **ANI-01** — automatic-start delay.
- **ANI-03** — available playback speeds.
- **ANI-04** — settings-dialog entry scale.
- **ANI-05** — automatic step interval.
- **ANI-06** — transition duration.
- **ANI-07** — subtitle transition duration.

## Frame Contract

The runtime renders the scene on each animation frame through Canvas `draw(ctx, frame)`, DOM `render(frame)`, or both. Both paths receive the same frame object:

- **stepIndex** — zero-based destination step during a transition; otherwise the current step.
- **step** — complete data object for the destination/current slide.
- **fromStepIndex**, **fromStep** — index and data for the transition's origin slide.
- **toStepIndex**, **toStep** — index and data for the transition's destination slide.
- **width**, **height** — available visualization dimensions in CSS pixels.
- **elapsedMs** — playback time accumulated using the selected speed.
- **deltaMs** — elapsed time between runtime frames, before playback-speed scaling.
- **transitionProgress** — transition progress from 0 to 1.
- **speed** — current playback-speed multiplier.
- **videoMode** — whether portrait-frame mode is enabled.
- **palette** — resolved canonical color tokens, including any topic theme overrides.
- **fit** — configured visualization fitting rule.

Render only the state supplied by the runtime. Canvas `draw` must be synchronous; DOM `render` must derive its visual state from the supplied frame. Neither path may change the logical step, switch playback modes, or control shared playback.

## AUTO Mode

In AUTO mode, the runtime advances through the steps in order after each configured interval. It transitions from the last step back to the first, creating a continuous loop. The configured playback speed affects the passage of animation time and transition timing.

## STEP Mode

In STEP mode, the runtime waits for an explicit navigation request. The next-step control and Right Arrow advance to the next step; Left Arrow moves to the previous step. Navigation wraps at both ends of the sequence, so the first and final steps are always reachable. Additional requests are ignored while a transition is in progress. Once the transition completes, playback pauses again.

When switching from AUTO to STEP during an active transition, the runtime completes that transition immediately by selecting its destination step, then enters STEP mode in the paused state. Switching from STEP to AUTO starts automatic playback without resetting the current step.

## Play/Pause, Speed, and Reset

The Play/Pause control starts or pauses runtime playback. Pausing also freezes progress through an active transition.

Changing speed changes the rate at which animation time advances. It does not change the number or content of steps.

Reset returns the sequence to the first step, restores the configured default playback mode, starts playback, clears transition timing, and invokes scene.reset() when that optional method exists. Reset preserves the selected playback speed and portrait-frame setting.

The runtime synchronizes the step indicator and HTML subtitle with the current logical step. Do not update either one from the scene renderer.

## Scene Animation Requirements

A Canvas or DOM scene may use `frame.elapsedMs` and `frame.transitionProgress` to animate objects in sync with the runtime. Do not start an independent animation loop.

The same frame values should produce the same rendered state. Any time-dependent visual movement must derive from values supplied in frame.
