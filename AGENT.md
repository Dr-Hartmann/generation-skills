# AGENT.md — Repository Architecture and Agent Instructions

## 1. Project Purpose

**generation-skills** is a collection of subject-matter briefs, specifications, and tools for creating interactive HTML mini-apps that accompany short educational and explanatory videos.

The core idea is to turn a topic into a compact sequence of visual states. A learner sees a scene rendered through Canvas, isolated DOM, or a hybrid, synchronized with a short subtitle, and can explore the sequence automatically or step by step.

Subject briefs live in **Tasks/**. Current topics include software development, web development, databases, artificial intelligence and machine learning, data science, computer networks, cybersecurity, mobile development, game development, robotics, and safety-related topics.

The deliverable is an **interactive HTML application, not a video file**. This repository does not edit footage, encode MP4 files, or publish videos. The generated application runs directly in a browser and can complement a vertical short-form video.

The primary engineering goal is to separate topic-specific content from shared application infrastructure. The author or AI agent decides **what to explain**; the generator determines **how the application is structured and operated**.

## 2. Architectural Principles

1. **One canonical parameter source.** Document, layout, color, typography, timing, and validation parameters are defined in **app-generator/config/app-spec.json**.
2. **One shared application shell.** The HTML document, CSS, controls, and standard JavaScript runtime are produced from **app-generator/templates/**. A topic scene must not reimplement them.
3. **Separate content from behavior.** Topic data (title, description, ordered slides, additional_text, and synchronized subtitles) and the topic-specific scene renderer are passed to the generator **in memory**. The agent must not create per-task **scene.json** or **scene.js** files. The generator runtime owns the shared document, playback, and application behavior.
4. **One final artifact.** Generation produces one standalone HTML file with embedded CSS and JavaScript.
5. **Validated output.** Input data is checked before generation; generated HTML is validated afterward; generator tests are maintained in the repository.
6. **No competing legacy implementation.** Archived examples are references only. Deprecated fragment-based components must not be used for new applications.

The shared document structure, styles, and runtime are deterministic for a given configuration and input. Topic content and scene rendering naturally vary by task.

## 3. Repository Map and Component Responsibilities

### Root-level agent documentation

| File                                      | Responsibility                                                                          |
| ----------------------------------------- | --------------------------------------------------------------------------------------- |
| **AGENT.md**                              | Project architecture, boundaries, contracts, source-of-truth rules, and agent workflow. |
| **README.md**                             | Entry point and required order of work.                                                 |
| **00_parameter-registry.md**              | Index of parameter IDs and their canonical JSON keys; it stores no duplicate values.    |
| **01_app-format-spec.md**                 | Output format, metadata, and self-containment requirements.                             |
| **02_layout-and-safe-areas.md**           | Layout responsibilities and constraints for the topic scene.                            |
| **03_visual-system.md**                   | Use of the shared visual system in Canvas rendering.                                    |
| **04_animation-and-playback.md**          | Runtime playback behavior and the scene animation contract.                             |
| **05_subtitles.md**                       | Slide content model, subtitle data, language, length, and synchronization.              |
| **06_interface-controls-and-settings.md** | Shared controls, settings dialog, accessibility, and keyboard behavior.                 |
| **07_scene-code-architecture.md**         | Technical contract and boundaries for the topic-specific scene renderer.                |
| **08_validation-and-acceptance.md**       | Generation, validation, browser checks, and acceptance criteria.                        |

### Subject briefs — Tasks/

Files in **Tasks/** define the subject matter to be explained. They are content requirements, not a place to define HTML, CSS, controls, keyboard handlers, or shared application logic.

When creating an application:

- Use the relevant task brief as the scope boundary when one exists.
- Select material that can be explained accurately in a short sequence of visual steps.
- Preserve important definitions, causal relationships, and safety conditions.
- Do not compress an entire subject brief into one screen or subtitle.
- Do not invent facts merely to make a scene more dramatic.
- Follow the output language configured in app-spec.json. The current configuration sets the application language to Russian; the English language of these agent instructions does not change the generated application's language.

### Generator — app-generator/

| Path                        | Responsibility                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| **config/app-spec.json**    | Canonical configuration for document metadata, layout, palette, typography, animation, subtitles, and test viewports. |
| **templates/document.html** | Shared HTML document, metadata, DOM structure, and integration points.                                                |
| **templates/app.css**       | Shared visual system, responsive layout, safe areas, controls, and settings styles.                                   |
| **templates/runtime.js**    | Application state, Canvas lifecycle, AUTO/STEP, transitions, subtitles, settings, keyboard handling, and resizing.    |
| **scripts/generate_app.py** | Builds the standalone HTML from the specification, scene inputs, and templates.                                       |
| **scripts/validate_app.py** | Validates a generated HTML file.                                                                                      |
| **examples/**               | Minimal reference input for the current scene contract.                                                               |
| **tests/**                  | Regression tests for the generator and shared templates.                                                              |
| **README.md and SKILL.md**  | Generator usage, scene API, and agent-facing instructions.                                                            |

### Archived and deprecated material

- **Done (don't touch)/** contains historical HTML examples. Treat it as read-only unless the user explicitly requests an archive update. When an update is explicitly requested, regenerate each requested file through app-generator, preserve its filename and topic content, and validate the result. Never hand-edit generated HTML or copy shared implementation from the archive.
- Clearly label any future archive or legacy component so it cannot be mistaken for a canonical implementation.

## 4. Application Creation Flow

```text
Tasks/<topic>.md
       |
       v
Subject analysis and content outline
       |
       v
In-memory topic data              In-memory scene renderer
(title, headings, text, subtitles) (window.AppScene)
       |                               |
       +---------------+---------------+
                       |
                       v
             generate_app.py --inline
                       |
         app-spec.json + templates/
                       |
                       v
       dist/<original-topic-title>.html
                       |
                       v
             validate_app.py
                       |
                       v
           Browser verification
                       |
                       v
                 Delivery
```

Do not manually assemble the shared interface during generation. The agent must pass topic data and renderer source in memory through **--inline**; it must not create per-task `scene.json` or `scene.js` files. If two generated applications differ in metadata, DOM structure, standard controls, or standard runtime behavior, fix the generator or its canonical configuration—not the individual output files.

## 5. Topic Scene Contract

### Scene data (in-memory JSON object)

Pass the topic data directly to the generator; do not write a per-task `scene.json` file.

The input object must contain:

- **title** — the single topic name for the mini-video; it is a non-empty string of at most 120 characters.
- **description** — a string of at most 300 characters; it may be empty or omitted.
- **theme** — optional partial overrides for the canonical palette. Values must be simple CSS colors; unspecified tokens retain defaults.
- **layout_profile** — optional "shorts" or "immersive" profile. "shorts" reserves mobile social-platform overlay areas; "immersive" uses the full available viewport. The default is configured in app-spec.json.
- **steps** — an ordered array of slide objects. The configured number of slides is controlled by app-spec.json.
- **steps[].heading** — a short, non-empty heading for the slide. Headings must be unique within the mini-video.
- **steps[].additional_text** — a string containing optional supplementary slide text. Use an empty string when no additional text is needed.
- **steps[].subtitle** — one non-empty subtitle string synchronized with the current slide.

The generator validates the slide count, non-empty headings, heading uniqueness, additional_text type, and maximum subtitle word count using app-spec.json. Read the current slide-count and subtitle-length limits from app-spec.json; do not duplicate numeric configuration values in topic instructions.

A slide may contain topic-specific data needed by the in-memory scene renderer. The runtime passes the complete slide object through frame.step, including heading, additional_text, subtitle, and any topic-specific fields. The shared interface displays additional_text in the desktop details panel and the mobile details dialog; do not create a duplicate explanation panel or subtitle mechanism.

### Scene renderer (in-memory JavaScript source)

Pass the renderer source directly to the generator; do not write a per-task `scene.js` file.

The public scene API supports Canvas, isolated DOM, or a hybrid:

```js
// Canvas-only
window.AppScene = {
  draw(ctx, frame) {
    // Draw the supplied frame synchronously.
  },
};

// DOM-only or hybrid
window.AppScene = {
  mount(root, api) {
    // Build scene-specific markup and styles inside this ShadowRoot.
  },
  render(frame) {
    // Update the scene from the supplied runtime frame.
  },
};
```

At least one path is required: draw(ctx, frame), or both mount(root, api) and render(frame). The runtime creates an isolated ShadowRoot for the scene.

The runtime supplies frame with:

- **stepIndex** — zero-based index of the destination step while transitioning, otherwise the current step.
- **step**, **toStep** — destination slide data during a transition.
- **fromStep** — origin slide data during a transition.
- **fromStepIndex**, **toStepIndex** — transition endpoints.
- **width**, **height** — visualization dimensions in CSS pixels.
- **elapsedMs** — elapsed animation time, scaled by the selected playback speed.
- **deltaMs** — time elapsed between runtime frames, before playback-speed scaling.
- **transitionProgress** — transition progress from 0 to 1.
- **speed** — selected playback-speed multiplier.
- **videoMode** — whether the 9:16 portrait-frame mode is enabled.
- **palette** — resolved color tokens from app-spec.json, including any topic theme overrides.
- **fit** — configured visualization fitting rule.

Optional scene methods:

- **init(api)** — initialize topic-specific scene state after the visualization has been measured. The API exposes live width and height getters, the steps array, read-only getState(), and shared control actions.
- **resize(viewport)** — respond to a visualization size change. The viewport object contains width, height, and pixelRatio.
- **reset()** — clear or reset topic-specific scene state when the application is reset.
- **destroy()** — release scene-owned resources when the document is unloaded.

The runtime calls init before the first draw. It then calls resize with the initial measured viewport before rendering. Subsequent size changes also invoke resize before the next draw.

The scene API exposes live width and height getters, the steps array, read-only getState(), and the shared methods setMode, setPlaying, setSpeed, setVideoMode, nextStep, and reset. Use these methods only when topic-specific initialization genuinely needs to invoke shared application controls.

### Scene responsibilities and restrictions

The topic scene owns its visual presentation and local interaction inside the isolated scene root. Canvas, SVG, HTML, CSS, charts, timelines, maps, visual metaphors, simulations, and interactive experiments are valid. A mini-video may use a different composition on every slide; choose the representation that best explains the subject rather than forcing a single diagram grammar.

The scene root is a ShadowRoot created by the shared runtime. Its HTML, styles, and event handlers are isolated from the outer document. The agent may build any scene-specific DOM inside this root, but must not reach into or restyle the shared application shell. The generator retains ownership of document metadata, responsive outer layout, controls, subtitles, settings, safe areas, playback timing, and step state.

The topic scene must not:

- Modify document-level html, head, body, metadata, shared shell, or template-owned controls.
- Create replacement Play/Pause, settings, AUTO/STEP, Reset, subtitle, or step-indicator controls.
- Register global keyboard handlers for application controls.
- Create a competing requestAnimationFrame loop, playback timer, step counter, or playback state machine.
- Change Canvas dimensions or shared application geometry.
- Load required local resources through fetch, XHR, or dynamic import.

draw(ctx, frame) must be synchronous and deterministic for the supplied frame. mount(root, api) may create and manage scene-specific elements inside its supplied ShadowRoot; render(frame) must derive visual state from the supplied runtime frame. Use the shared API only to invoke documented application actions that are semantically necessary. Canvas context state should be scoped with save/restore where appropriate.

## 6. Source of Truth and Conflict Resolution

Use this authority order:

1. **app-generator/config/app-spec.json** — canonical parameter values and configuration.
2. **app-generator/templates/** — canonical shared document, CSS, and runtime implementation.
3. **app-generator/scripts/** — canonical generation and validation behavior.
4. **Root specifications 01–08** — documented requirements and scene contracts; keep them synchronized with the implementation.
5. **Tasks/** — topic-specific content requirements.
6. **Examples and Done (don't touch)/** — non-normative references only.

**00_parameter-registry.md** is an index of parameter identifiers and JSON keys, not a second configuration file.

When a shared parameter or behavior must change:

1. Identify whether the requirement belongs to configuration, shared implementation, generation/validation, or topic content.
2. Update app-spec.json when a canonical parameter changes.
3. Update the relevant template or script when shared implementation changes.
4. Update affected root specifications and this file when a documented contract changes.
5. Add or update regression tests for code behavior.
6. Run the available tests, generate the example, and validate the output.

Never resolve a shared implementation conflict by hand-editing a generated HTML file.

## 7. Build and Verification

Run commands from the repository root.

The following file-based command is only for maintainer verification of the repository's reference inputs. For a new mini-video, agents must use `--inline` as specified in the agent workflow.

Generate the example application:

```bash
python app-generator/scripts/generate_app.py \
  --config app-generator/examples/scene.json \
  --scene app-generator/examples/scene.js \
  --output dist/example.html
```

The generator refuses to overwrite an existing output by default. Use **--force** only when replacement is intentional and authorized.

Validate the generated file and run the unit tests:

```bash
python app-generator/scripts/validate_app.py dist/example.html
python -m unittest discover -s app-generator/tests -v
```

The GitHub Actions workflow is **.github/workflows/app-generator-tests.yml**. It runs generator tests, builds the example, and validates the generated HTML when its configured path filters match. A documentation-only change does not necessarily trigger that workflow.

After automated checks, verify the generated file in a browser when browser testing is available:

- Mobile layout, including the empty right and bottom reserved areas.
- Desktop two-column layout.
- Portrait-frame mode.
- Scene lifecycle order: init, resize, then draw.
- AUTO, STEP, transitions, Play/Pause, and Reset.
- Preservation of the selected speed and portrait mode after Reset.
- Settings dialog, focus handling, Escape, and keyboard shortcuts.
- No browser-console errors that interfere with operation.

Take test dimensions and parameter values from app-spec.json. Do not report a test as passed unless it was actually run.

## 8. Rules for AI-Agent Changes

Before changing the repository:

1. Read this file and the root README.md.
2. Read app-generator/SKILL.md before creating or modifying an HTML mini-app.
3. Classify the task as topic content, generator implementation, shared specification, or archive maintenance.
4. Locate the canonical source before editing; do not infer current behavior from a random archived HTML file.
5. Inspect related templates, runtime code, tests, and documentation.

For every mini-video creation task, prepare the topic data and scene renderer in memory and use **generate_app.py --inline**. The generator derives the output filename from the original topic title and writes `dist/<title>.html`. Do not create per-task `scene.json` or `scene.js` files. Add topic-specific visuals and animations inside the scene renderer; do not modify template-owned elements.

When making changes:

1. Prefer fixing a shared cause over adding a local workaround.
2. Update implementation, tests, and documentation together when a contract changes.
3. Run the checks available in the current environment and report exactly which checks ran.
4. Keep Done (don't touch)/ unchanged unless the user explicitly requests an archive update. If requested, regenerate and validate the affected files through app-generator.
5. Do not remove legacy files until their role as compatibility pointers has been checked.
6. Work on a dedicated branch. Do not make unrequested changes directly on main.
7. In the final report, list the changed components, checks performed, and any known limitations.

## 9. Project Non-Goals

Do not turn this repository into:

- A general-purpose multi-page website builder.
- A full game engine or game-development environment.
- A video editor or MP4 rendering service.
- A backend platform that requires a server, database, or user accounts.
- A collection of interchangeable HTML/CSS fragments that agents manually assemble.

New capabilities are appropriate when they support the central goal: producing consistent, self-contained interactive explanations for subject topics without duplicating shared infrastructure.
