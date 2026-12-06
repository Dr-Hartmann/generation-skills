# Animation, Playback, and Slide Navigation

The shared runtime owns the current slide, transition state, playback speed, AUTO/STEP behavior, Play/Pause, Reset, subtitle synchronization, and animation loop. A topic renderer must not create another timer, slide counter, playback state machine, or competing animation loop.

AUTO advances slides automatically. STEP disables automatic slide advancement only; it does not pause playback or restrict manual navigation. Play/Pause keeps its independent meaning in both modes.

Previous and next navigation wrap around the ordered slides. Manual navigation remains available in AUTO and STEP. Requests made during an active transition may be ignored until the transition completes.

Reset returns to the first slide, restores the default playback mode, starts playback, and clears transition state. It preserves the user's selected speed and orientation.
