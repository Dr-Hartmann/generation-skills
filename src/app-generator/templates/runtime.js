(() => {
  "use strict";

  const scene = window.AppScene;
  const steps = APP_CONFIG.steps;
  const timing = APP_CONFIG.timing;
  const behavior = APP_CONFIG.behavior;
  const get = (id) => document.getElementById(id);

  const elements = {
    appRoot: get("appRoot"),
    frameShell: get("frameShell"),
    visualFrame: get("visualFrame"),
    canvas: get("sceneCanvas"),
    sceneHost: get("sceneHost"),
    subtitleWindow: get("subtitleWindow"),
    subtitleText: get("subtitleText"),
    additionalText: get("additionalText"),
    stepIndicator: get("stepIndicator"),
    controlsButton: get("controlsButton"),
    controlBackdrop: get("controlBackdrop"),
  };

  function showFatalError(message) {
    const panel = document.createElement("div");
    panel.setAttribute("role", "alert");
    panel.style.cssText =
      "position:fixed;inset:16px;z-index:50;display:grid;place-items:center;padding:20px;border:1px solid var(--app-danger);border-radius:16px;background:var(--app-panel);color:var(--app-text);text-align:center;font:700 16px/1.5 system-ui";
    panel.textContent = message;
    document.body.appendChild(panel);
    console.error("[app-generator-v3]", message);
  }

  const hasCanvasScene = Boolean(scene && typeof scene.draw === "function");
  const hasDomScene = Boolean(
    scene &&
    typeof scene.mount === "function" &&
    typeof scene.render === "function",
  );

  if (!hasCanvasScene && !hasDomScene) {
    showFatalError(
      "Сцена не подключена. Нужен AppScene.draw() или пара mount()/render().",
    );
    return;
  }

  if (
    !Array.isArray(steps) ||
    steps.length < timing.minSteps ||
    steps.length > timing.maxSteps
  ) {
    showFatalError(
      "Некорректное количество слайдов. Проверьте входные данные.",
    );
    return;
  }

  const context = hasCanvasScene ? elements.canvas.getContext("2d") : null;
  const previousCanvas = hasCanvasScene
    ? document.createElement("canvas")
    : null;
  const currentCanvas = hasCanvasScene
    ? document.createElement("canvas")
    : null;
  const previousContext = hasCanvasScene
    ? previousCanvas.getContext("2d")
    : null;
  const currentContext = hasCanvasScene ? currentCanvas.getContext("2d") : null;

  if (hasCanvasScene && (!context || !previousContext || !currentContext)) {
    showFatalError("Браузер не смог создать Canvas 2D-контекст.");
    return;
  }

  const sceneRoot = hasDomScene
    ? elements.sceneHost.attachShadow({ mode: "open" })
    : null;

  const state = {
    mode: behavior.defaultMode,
    isPlaying: false,
    currentStep: 0,
    speed: timing.defaultSpeed,
    orientation: behavior.defaultOrientation,
    elapsedMs: 0,
    waitElapsedMs: 0,
    deltaMs: 0,
    transition: null,
    controlsHidden: false,
  };

  let cssWidth = 0;
  let cssHeight = 0;
  let pixelRatio = 1;
  let lastTimestamp = 0;
  let animationFrameId = 0;
  let subtitleRevision = 0;
  let sceneInitialized = false;
  let controlModal = null;

  function resolvedOrientation() {
    if (state.orientation !== "auto") return state.orientation;
    return window.innerWidth > window.innerHeight ? "horizontal" : "vertical";
  }

  function applyOrientation() {
    const orientation = resolvedOrientation();
    elements.appRoot.classList.toggle(
      "is-vertical",
      orientation === "vertical",
    );
    elements.appRoot.classList.toggle(
      "is-horizontal",
      orientation === "horizontal",
    );
    return orientation;
  }

  function setCanvasSize(canvas) {
    if (!canvas) return;
    canvas.width = Math.max(1, Math.round(cssWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(cssHeight * pixelRatio));
  }

  function resizeCanvas() {
    const orientation = applyOrientation();
    const rect = elements.visualFrame.getBoundingClientRect();
    cssWidth = rect.width;
    cssHeight = rect.height;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

    if (cssWidth <= 0 || cssHeight <= 0) return;

    if (hasCanvasScene) {
      setCanvasSize(elements.canvas);
      setCanvasSize(previousCanvas);
      setCanvasSize(currentCanvas);
    }

    if (!sceneInitialized) return;

    if (typeof scene.resize === "function") {
      scene.resize({
        width: cssWidth,
        height: cssHeight,
        pixelRatio,
        orientation,
      });
    }

    drawFrame();
  }

  function createFrame(
    stepIndex,
    transitionProgress,
    fromStepIndex = stepIndex,
  ) {
    const orientation = resolvedOrientation();
    return {
      stepIndex,
      step: steps[stepIndex],
      fromStepIndex,
      fromStep: steps[fromStepIndex],
      toStepIndex: stepIndex,
      toStep: steps[stepIndex],
      width: cssWidth,
      height: cssHeight,
      elapsedMs: state.elapsedMs,
      deltaMs: state.deltaMs,
      transitionProgress,
      speed: state.speed,
      orientation,
      isVertical: orientation === "vertical",
      videoMode: orientation === "vertical",
      palette: APP_CONFIG.palette,
      fit: APP_CONFIG.visualizationFit,
    };
  }

  function drawTo(
    targetContext,
    stepIndex,
    transitionProgress,
    fromStepIndex = stepIndex,
  ) {
    if (!targetContext) return;
    targetContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    targetContext.clearRect(0, 0, cssWidth, cssHeight);
    targetContext.save();
    try {
      scene.draw(
        targetContext,
        createFrame(stepIndex, transitionProgress, fromStepIndex),
      );
    } finally {
      targetContext.restore();
    }
  }

  function drawFrame() {
    if (!sceneInitialized || cssWidth <= 0 || cssHeight <= 0) return;

    const progress = state.transition
      ? Math.min(1, state.transition.elapsedMs / timing.transitionMs)
      : 1;
    const fromStepIndex = state.transition
      ? state.transition.from
      : state.currentStep;
    const toStepIndex = state.transition
      ? state.transition.to
      : state.currentStep;

    if (hasDomScene) {
      scene.render(createFrame(toStepIndex, progress, fromStepIndex));
    }

    if (!hasCanvasScene) return;

    if (state.transition) {
      drawTo(
        previousContext,
        state.transition.from,
        progress,
        state.transition.from,
      );
      drawTo(
        currentContext,
        state.transition.to,
        progress,
        state.transition.from,
      );

      context.setTransform(1, 0, 0, 1, 0, 0);
      context.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
      context.globalAlpha = 1 - progress;
      context.drawImage(previousCanvas, 0, 0);
      context.globalAlpha = progress;
      context.drawImage(currentCanvas, 0, 0);
      context.globalAlpha = 1;
      return;
    }

    drawTo(context, state.currentStep, 1);
  }

  function updateIndicators(animateSubtitle) {
    const current = steps[state.currentStep];
    elements.stepIndicator.textContent =
      "Слайд " + (state.currentStep + 1) + " / " + steps.length;
    elements.additionalText.textContent = current.additional_text || "";
    elements.additionalText.hidden = !(current.additional_text || "").trim();

    const revision = ++subtitleRevision;
    if (animateSubtitle) elements.subtitleWindow.classList.add("updating");
    elements.subtitleText.textContent = current.subtitle;

    if (animateSubtitle) {
      requestAnimationFrame(() => {
        if (revision !== subtitleRevision) return;
        requestAnimationFrame(() => {
          if (revision === subtitleRevision) {
            elements.subtitleWindow.classList.remove("updating");
          }
        });
      });
    } else {
      elements.subtitleWindow.classList.remove("updating");
    }

    updateControls();
  }

  function updateControls() {
    const orientation = applyOrientation();
    elements.controlsButton.setAttribute(
      "aria-expanded",
      String(Boolean(controlModal?.isOpen())),
    );
    elements.appRoot.classList.toggle("controls-hidden", state.controlsHidden);

    if (controlModal) {
      controlModal.sync({
        stepIndex: state.currentStep,
        totalSteps: steps.length,
        isPlaying: state.isPlaying,
        mode: state.mode,
        speed: state.speed,
        orientation,
      });
    }
  }

  function startTransition(nextIndex) {
    if (state.transition || nextIndex === state.currentStep) return;
    state.transition = {
      from: state.currentStep,
      to: nextIndex,
      elapsedMs: 0,
    };
    state.waitElapsedMs = 0;
    updateControls();
  }

  function setMode(mode) {
    if (mode !== "auto" && mode !== "step") return;
    if (state.mode === mode) return;
    state.mode = mode;
    state.waitElapsedMs = 0;
    updateControls();
  }

  function setPlaying(playing) {
    state.isPlaying = Boolean(playing);
    updateControls();
  }

  function navigate(direction) {
    if (state.transition) return;
    const target =
      (state.currentStep + direction + steps.length) % steps.length;
    state.isPlaying = true;
    startTransition(target);
    updateControls();
  }

  function setSpeed(value) {
    const parsed = Number(value);
    if (!timing.speeds.includes(parsed)) return;
    state.speed = parsed;
    updateControls();
  }

  function setOrientation(orientation) {
    if (!["vertical", "horizontal", "auto"].includes(orientation)) return;
    state.orientation = orientation;
    updateControls();
    requestAnimationFrame(resizeCanvas);
  }

  function toggleOrientation() {
    setOrientation(
      resolvedOrientation() === "vertical" ? "horizontal" : "vertical",
    );
  }

  function reset() {
    state.mode = behavior.defaultMode;
    state.isPlaying = true;
    state.currentStep = 0;
    state.elapsedMs = 0;
    state.waitElapsedMs = 0;
    state.transition = null;

    if (typeof scene.reset === "function") scene.reset();
    updateIndicators(true);
    drawFrame();
  }

  function update(delta) {
    if (!state.isPlaying) return;

    const scaledDelta = delta * state.speed;
    state.elapsedMs += scaledDelta;

    if (state.transition) {
      state.transition.elapsedMs += scaledDelta;
      if (state.transition.elapsedMs >= timing.transitionMs) {
        state.currentStep = state.transition.to;
        state.transition = null;
        state.waitElapsedMs = 0;
        updateIndicators(true);
      }
      return;
    }

    if (state.mode === "auto") {
      state.waitElapsedMs += scaledDelta;
      if (state.waitElapsedMs >= timing.autoStepIntervalMs) {
        const next = (state.currentStep + 1) % steps.length;
        startTransition(next);
      }
    }
  }

  function animationLoop(timestamp) {
    const delta = lastTimestamp
      ? Math.min(Math.max(timestamp - lastTimestamp, 0), 100)
      : 0;
    lastTimestamp = timestamp;
    state.deltaMs = delta;

    update(delta);
    drawFrame();
    animationFrameId = requestAnimationFrame(animationLoop);
  }

  function isInteractiveTarget(event) {
    const path =
      typeof event.composedPath === "function"
        ? event.composedPath()
        : [event.target];

    return path.some(
      (target) =>
        target instanceof Element &&
        ((target instanceof HTMLElement && target.isContentEditable) ||
          ["INPUT", "TEXTAREA", "SELECT", "BUTTON", "A"].includes(
            target.tagName,

          ) ||
          target.getAttribute("role") === "button"),
    );
  }

  function handleKeyboard(event) {
    if (event.isComposing || controlModal?.isOpen()) return;
    if (isInteractiveTarget(event)) return;

    if (event.code === "Space") {
      event.preventDefault();
      state.controlsHidden = !state.controlsHidden;
      updateControls();
      return;
    }

    if (event.key === "ArrowRight") {
      event.preventDefault();
      navigate(1);
      return;
    }

    if (event.key === "ArrowLeft") {
      event.preventDefault();
      navigate(-1);
      return;
    }

    const key = event.key.toLowerCase();
    if (key === "r" || event.code === "KeyR") reset();
    else if (key === "s" || event.code === "KeyS") {
      setMode(state.mode === "auto" ? "step" : "auto");
    } else if (key === "v" || event.code === "KeyV") toggleOrientation();
  }

  function onModalAction(action, value) {
    if (action === "play") setPlaying(!state.isPlaying);
    else if (action === "previous") navigate(-1);
    else if (action === "next") navigate(1);
    else if (action === "mode") setMode(value);
    else if (action === "speed") setSpeed(value);
    else if (action === "orientation") setOrientation(value);
    else if (action === "reset") reset();
  }

  const sceneApi = Object.freeze({
    get width() {
      return cssWidth;
    },
    get height() {
      return cssHeight;
    },
    steps,
    getState() {
      return Object.freeze({
        mode: state.mode,
        isPlaying: state.isPlaying,
        stepIndex: state.currentStep,
        speed: state.speed,
        orientation: resolvedOrientation(),
        requestedOrientation: state.orientation,
      });
    },
    setMode,
    setPlaying,
    setSpeed,
    setOrientation,
    nextStep: () => navigate(1),
    previousStep: () => navigate(-1),
    reset,
  });

  try {
    controlModal = window.AppControlModal.init({
      root: elements.controlBackdrop,
      appRoot: elements.appRoot,
      onAction: onModalAction,
    });
    elements.controlsButton.addEventListener("click", () =>
      controlModal.open(),);

    if (typeof scene.init === "function") scene.init(sceneApi);
    if (hasDomScene) scene.mount(sceneRoot, sceneApi);

    sceneInitialized = true;
    updateIndicators(false);
    resizeCanvas();
  } catch (error) {
    console.error("[app-generator-v3] Initialization failed:", error);
    showFatalError(
      "Не удалось инициализировать визуализацию. Проверьте консоль браузера.",
    );
    return;
  }

  document.documentElement.style.setProperty(
    "--subtitle-glass-opacity",
    String(APP_CONFIG.subtitleGlassOpacity),
  );

  window.addEventListener("keydown", handleKeyboard);
  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    lastTimestamp = 0;
  });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(elements.visualFrame);
  }

  animationFrameId = requestAnimationFrame(animationLoop);
  window.setTimeout(() => {
    if (!state.isPlaying && state.mode === behavior.defaultMode) {
      setPlaying(true);
    }
  }, timing.autoStartDelayMs);

  window.addEventListener(
    "pagehide",
    () => {
      if (animationFrameId) cancelAnimationFrame(animationFrameId);
      if (typeof scene.destroy === "function") scene.destroy();
    },
    { once: true },
  );
})();
