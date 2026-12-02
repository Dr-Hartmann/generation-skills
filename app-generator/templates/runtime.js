(() => {
  "use strict";

  const scene = window.AppScene;
  const steps = APP_CONFIG.steps;
  const timing = APP_CONFIG.timing;

  const get = (id) => document.getElementById(id);
  const elements = {
    appRoot: get("appRoot"),
    stage: get("stage"),
    visualFrame: get("visualFrame"),
    canvas: get("sceneCanvas"),
    sceneHost: get("sceneHost"),
    mobileDetailsButton: get("mobileDetailsButton"),
    desktopAdditionalText: get("desktopAdditionalText"),
    detailsBackdrop: get("detailsBackdrop"),
    detailsDialog: get("detailsDialog"),
    detailsTitle: get("detailsTitle"),
    detailsText: get("detailsText"),
    closeDetailsButton: get("closeDetailsButton"),
    mobileSubtitle: get("mobileSubtitle"),
    desktopSubtitle: get("desktopSubtitle"),
    modalStep: get("modalStepIndicator"),
    playButton: get("playButton"),
    playIcon: get("playIcon"),
    settingsButton: get("settingsButton"),
    backdrop: get("settingsBackdrop"),
    dialog: get("settingsDialog"),
    closeSettings: get("closeSettingsButton"),
    autoMode: get("autoModeButton"),
    stepMode: get("stepModeButton"),
    nextStep: get("nextStepButton"),
    speed: get("speedSelect"),
    portrait: get("portraitToggle"),
    reset: get("resetButton"),
  };

  function showFatalError(message) {
    const panel = document.createElement("div");
    panel.setAttribute("role", "alert");
    panel.style.cssText =
      "position:absolute;inset:16px;z-index:10;display:grid;place-items:center;padding:20px;border:1px solid var(--app-danger);border-radius:12px;background:var(--app-panel);color:var(--app-text);text-align:center;font:16px/1.5 system-ui";
    panel.textContent = message;
    elements.stage.appendChild(panel);
    console.error("[app-generator]", message);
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

  const paletteCssVariables = {
    background: "--app-bg",
    panel: "--app-panel",
    accent: "--app-accent",
    accent_dark: "--app-accent-dark",
    text: "--app-text",
    muted_text: "--app-muted",
    subtitle_background: "--app-subtitle-bg",
    modal_scrim: "--app-modal-scrim",
    border: "--app-border",
    control_background: "--app-control-bg",
    danger: "--app-danger",
    accent_soft: "--app-accent-soft",
    accent_glow: "--app-accent-glow",
    control_hover: "--app-control-hover",
    dialog_shadow: "--app-dialog-shadow",
    keyboard_background: "--app-keyboard-bg",
  };

  for (const [key, variable] of Object.entries(paletteCssVariables)) {
    const value = APP_CONFIG.palette[key];
    if (typeof value === "string") {
      document.documentElement.style.setProperty(variable, value);
    }
  }

  const layoutProfile =
    APP_CONFIG.layoutProfiles[APP_CONFIG.layoutProfile] ||
    APP_CONFIG.layoutProfiles.shorts;
  document.documentElement.style.setProperty(
    "--right-reserved",
    layoutProfile.right_reserved_px + "px",
  );
  document.documentElement.style.setProperty(
    "--bottom-reserved",
    layoutProfile.bottom_reserved_vh + "vh",
  );

  elements.canvas.hidden = !hasCanvasScene;
  elements.sceneHost.hidden = !hasDomScene;
  const sceneRoot = hasDomScene
    ? elements.sceneHost.attachShadow({ mode: "open" })
    : null;

  if (
    !Array.isArray(steps) ||
    steps.length < timing.minSteps ||
    steps.length > timing.maxSteps
  ) {
    showFatalError(
      "Некорректная конфигурация шагов. Проверьте входные данные.",
    );
    return;
  }

  const ctx = hasCanvasScene ? elements.canvas.getContext("2d") : null;
  const previousCanvas = hasCanvasScene
    ? document.createElement("canvas")
    : null;
  const currentCanvas = hasCanvasScene
    ? document.createElement("canvas")
    : null;
  const previousCtx = hasCanvasScene ? previousCanvas.getContext("2d") : null;
  const currentCtx = hasCanvasScene ? currentCanvas.getContext("2d") : null;

  if (hasCanvasScene && (!ctx || !previousCtx || !currentCtx)) {
    showFatalError("Браузер не смог создать Canvas 2D-контекст.");
    return;
  }

  const state = {
    mode: timing.defaultMode,
    isPlaying: false,
    currentStep: 0,
    speed: timing.defaultSpeed,
    videoMode: timing.defaultVideoMode,
    controlsHidden: false,
    elapsedMs: 0,
    waitElapsedMs: 0,
    deltaMs: 0,
    transition: null,
  };

  let cssWidth = 0;
  let cssHeight = 0;
  let pixelRatio = 1;
  let lastTimestamp = 0;
  let animationFrameId = 0;
  let returnFocusTo = null;
  let detailsReturnFocusTo = null;
  let subtitleRevision = 0;
  let sceneInitialized = false;

  function setCanvasSize(canvas) {
    if (!canvas) return;
    canvas.width = Math.max(1, Math.round(cssWidth * pixelRatio));
    canvas.height = Math.max(1, Math.round(cssHeight * pixelRatio));
  }

  function resizeCanvas() {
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
      scene.resize({ width: cssWidth, height: cssHeight, pixelRatio });
    }

    drawFrame();
  }

  function createFrame(
    stepIndex,
    transitionProgress,
    fromStepIndex = stepIndex,
  ) {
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
      videoMode: state.videoMode,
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
      const progress = Math.min(
        1,
        state.transition.elapsedMs / timing.transitionMs,
      );
      drawTo(
        previousCtx,
        state.transition.from,
        progress,
        state.transition.from,
      );
      drawTo(currentCtx, state.transition.to, progress, state.transition.from);

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, elements.canvas.width, elements.canvas.height);
      ctx.globalAlpha = 1 - progress;
      ctx.drawImage(previousCanvas, 0, 0);
      ctx.globalAlpha = progress;
      ctx.drawImage(currentCanvas, 0, 0);
      ctx.globalAlpha = 1;
      return;
    }

    drawTo(ctx, state.currentStep, 1);
  }

  function updateIndicators(animateSubtitle) {
    const stepNumber = state.currentStep + 1;
    const label = "Шаг " + stepNumber + " / " + steps.length;
    elements.modalStep.textContent = label;

    const currentStep = steps[state.currentStep];
    const subtitle = currentStep.subtitle;
    const additionalText = currentStep.additional_text || "";
    const hasAdditionalText = Boolean(additionalText.trim());
    elements.desktopAdditionalText.textContent = additionalText;
    elements.desktopAdditionalText.hidden = !hasAdditionalText;
    elements.mobileDetailsButton.hidden = !hasAdditionalText;
    elements.detailsTitle.textContent = currentStep.heading;
    elements.detailsText.textContent = additionalText;
    const targets = [elements.mobileSubtitle, elements.desktopSubtitle];
    const revision = ++subtitleRevision;

    for (const target of targets) {
      if (animateSubtitle) target.classList.add("updating");
      target.textContent = subtitle;
    }

    if (animateSubtitle) {
      requestAnimationFrame(() => {
        if (revision !== subtitleRevision) return;
        requestAnimationFrame(() => {
          if (revision !== subtitleRevision) return;
          for (const target of targets) target.classList.remove("updating");
        });
      });
    } else {
      for (const target of targets) target.classList.remove("updating");
    }

    updateControls();
  }

  function updateControls() {
    const isAuto = state.mode === "auto";
    elements.autoMode.setAttribute("aria-pressed", String(isAuto));
    elements.stepMode.setAttribute("aria-pressed", String(!isAuto));
    elements.nextStep.disabled =
      isAuto ||
      Boolean(state.transition) ||
      state.currentStep >= steps.length - 1;

    elements.playButton.setAttribute(
      "aria-label",
      state.isPlaying ? "Пауза" : "Продолжить воспроизведение",
    );
    elements.playIcon.innerHTML = state.isPlaying
      ? '<path d="M7 5h4v14H7zM15 5h4v14h-4z" fill="currentColor"/>'
      : '<path d="m7 4 13 8-13 8z" fill="currentColor"/>';

    elements.appRoot.classList.toggle("is-portrait", state.videoMode);
    elements.appRoot.classList.toggle("controls-hidden", state.controlsHidden);
    elements.settingsButton.setAttribute(
      "aria-expanded",
      String(elements.backdrop.classList.contains("open")),
    );
    elements.portrait.checked = state.videoMode;
    elements.speed.value = String(state.speed);
  }

  function startTransition(nextStep) {
    if (state.transition || nextStep < 0 || nextStep >= steps.length) return;

    state.transition = {
      from: state.currentStep,
      to: nextStep,
      elapsedMs: 0,
    };
    state.waitElapsedMs = 0;
    updateControls();
  }

  function setMode(mode) {
    if (mode !== "auto" && mode !== "step") return;
    if (state.mode === mode) return;

    if (mode === "step") {
      if (state.transition) {
        state.currentStep = state.transition.to;
        state.transition = null;
      }
      state.mode = "step";
      state.isPlaying = false;
      state.waitElapsedMs = 0;
    } else {
      state.mode = "auto";
      state.isPlaying = true;
      state.waitElapsedMs = 0;
    }

    updateIndicators(false);
    drawFrame();
  }

  function setPlaying(playing) {
    state.isPlaying = Boolean(playing);
    updateControls();
  }

  function nextStep() {
    if (
      state.mode !== "step" ||
      state.transition ||
      state.currentStep >= steps.length - 1
    )
      return;

    state.isPlaying = true;
    startTransition(state.currentStep + 1);
    updateControls();
  }

  function setSpeed(value) {
    const parsed = Number(value);
    if (!timing.speeds.includes(parsed)) return;
    state.speed = parsed;
    updateControls();
  }

  function setVideoMode(enabled) {
    state.videoMode = Boolean(enabled);
    updateControls();
    requestAnimationFrame(resizeCanvas);
  }

  function reset() {
    state.mode = timing.defaultMode;
    state.isPlaying = true;
    state.currentStep = 0;
    state.elapsedMs = 0;
    state.waitElapsedMs = 0;
    state.transition = null;

    if (typeof scene.reset === "function") scene.reset();
    updateIndicators(true);
    drawFrame();
  }

  function openSettings() {
    if (!elements.detailsBackdrop.hidden) closeDetails();
    returnFocusTo = document.activeElement;
    elements.backdrop.classList.add("open");
    elements.backdrop.setAttribute("aria-hidden", "false");
    elements.settingsButton.setAttribute("aria-expanded", "true");
    elements.appRoot.inert = true;
    elements.dialog.focus();
  }

  function closeSettings() {
    elements.backdrop.classList.remove("open");
    elements.backdrop.setAttribute("aria-hidden", "true");
    elements.settingsButton.setAttribute("aria-expanded", "false");
    elements.appRoot.inert = false;

    if (returnFocusTo && typeof returnFocusTo.focus === "function") {
      returnFocusTo.focus();
    }
  }

  function toggleSettings() {
    if (elements.backdrop.classList.contains("open")) closeSettings();
    else openSettings();
  }

  function openDetails() {
    if (!elements.backdrop.classList.contains("open")) {
      detailsReturnFocusTo = document.activeElement;
      elements.detailsBackdrop.hidden = false;
      elements.detailsBackdrop.setAttribute("aria-hidden", "false");
      elements.appRoot.inert = true;
      elements.detailsDialog.focus();
    }
  }

  function closeDetails() {
    elements.detailsBackdrop.hidden = true;
    elements.detailsBackdrop.setAttribute("aria-hidden", "true");
    elements.appRoot.inert = false;
    if (
      detailsReturnFocusTo &&
      typeof detailsReturnFocusTo.focus === "function"
    ) {
      detailsReturnFocusTo.focus();
    }
  }

  function update(dt) {
    if (!state.isPlaying) return;

    const scaledDelta = dt * state.speed;
    state.elapsedMs += scaledDelta;

    if (state.transition) {
      state.transition.elapsedMs += scaledDelta;

      if (state.transition.elapsedMs >= timing.transitionMs) {
        state.currentStep = state.transition.to;
        state.transition = null;
        state.waitElapsedMs = 0;

        if (state.mode === "step") state.isPlaying = false;
        updateIndicators(true);
      }
      return;
    }

    if (state.mode === "auto") {
      state.waitElapsedMs += scaledDelta;

      if (state.waitElapsedMs >= timing.autoStepIntervalMs) {
        startTransition((state.currentStep + 1) % steps.length);
      }
    }
  }

  function animationLoop(timestamp) {
    const dt = lastTimestamp
      ? Math.min(Math.max(timestamp - lastTimestamp, 0), 100)
      : 0;
    lastTimestamp = timestamp;
    state.deltaMs = dt;

    update(dt);
    drawFrame();
    animationFrameId = requestAnimationFrame(animationLoop);
  }

  function isInteractiveTarget(event) {
    const path =
      typeof event.composedPath === "function"
        ? event.composedPath()
        : [event.target];

    const editable = path.some(
      (target) =>
        target instanceof Element &&
        ((target instanceof HTMLElement && target.isContentEditable) ||
          ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)),
    );
    if (editable) return true;

    const control = path.find(
      (target) =>
        target instanceof Element &&
        target.matches(
          "button, a, [role='button'], [role='slider'], [role='switch']",
        ),
    );
    if (!control) return false;

    const activationKey =
      event.key === " " ||
      event.key === "Spacebar" ||
      event.code === "Space" ||
      event.key === "Enter";
    if (activationKey) return true;

    return (
      control.matches("[role='slider']") &&
      ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(
        event.key,
      )
    );
  }

  function handleKeyboard(event) {
    if (event.isComposing) return;

    const modalIsOpen = elements.backdrop.classList.contains("open");
    const detailsIsOpen = !elements.detailsBackdrop.hidden;

    if (event.key === "Escape") {
      if (modalIsOpen || detailsIsOpen) {
        event.preventDefault();
        if (modalIsOpen) closeSettings();
        else closeDetails();
      }
      return;
    }

    if (detailsIsOpen) {
      if (event.key === "Tab") {
        event.preventDefault();
        elements.closeDetailsButton.focus();
      }
      return;
    }

    if (modalIsOpen) {
      if (event.key === "Tab") {
        const focusable = Array.from(
          elements.dialog.querySelectorAll(
            'button:not(:disabled), input:not(:disabled), select:not(:disabled), [href], [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((element) => !element.hasAttribute("hidden"));
        const first = focusable[0];
        const last = focusable.at(-1);

        if (
          first &&
          last &&
          event.shiftKey &&
          (document.activeElement === first ||
            document.activeElement === elements.dialog)
        ) {
          event.preventDefault();
          last.focus();
        } else if (
          first &&
          last &&
          !event.shiftKey &&
          document.activeElement === last
        ) {
          event.preventDefault();
          first.focus();
        }
      }
      return;
    }

    if (isInteractiveTarget(event)) return;

    if (
      !window.matchMedia("(min-width: " + APP_CONFIG.breakpointPx + "px)")
        .matches
    ) {
      return;
    }

    if (event.code === "Space") {
      event.preventDefault();
      state.controlsHidden = !state.controlsHidden;
      updateControls();
      return;
    }

    if (event.key === "ArrowRight") {
      if (
        state.mode === "step" &&
        !state.transition &&
        state.currentStep < steps.length - 1
      ) {
        event.preventDefault();
        nextStep();
      }
      return;
    }

    const key = event.key.toLowerCase();
    if (key === "r" || event.code === "KeyR") reset();
    else if (key === "s" || event.code === "KeyS") setMode(state.mode === "auto" ? "step" : "auto");
    else if (key === "v" || event.code === "KeyV") setVideoMode(!state.videoMode);
  }

  function populateSpeedOptions() {
    for (const value of timing.speeds) {
      const option = document.createElement("option");
      option.value = String(value);
      option.textContent = value + "×";
      elements.speed.appendChild(option);
    }
  }

  elements.playButton.addEventListener("click", () => {
    setPlaying(!state.isPlaying);
  });
  elements.settingsButton.addEventListener("click", toggleSettings);
  elements.closeSettings.addEventListener("click", closeSettings);
  elements.mobileDetailsButton.addEventListener("click", openDetails);
  elements.closeDetailsButton.addEventListener("click", closeDetails);
  elements.detailsBackdrop.addEventListener("click", (event) => {
    if (event.target === elements.detailsBackdrop) closeDetails();
  });
  elements.backdrop.addEventListener("click", (event) => {
    if (event.target === elements.backdrop) closeSettings();
  });
  elements.autoMode.addEventListener("click", () => setMode("auto"));
  elements.stepMode.addEventListener("click", () => setMode("step"));
  elements.nextStep.addEventListener("click", nextStep);
  elements.speed.addEventListener("change", (event) =>
    setSpeed(event.target.value),
  );
  elements.portrait.addEventListener("change", (event) =>
    setVideoMode(event.target.checked),
  );
  elements.reset.addEventListener("click", reset);
  window.addEventListener("keydown", handleKeyboard);
  window.addEventListener("resize", resizeCanvas);
  document.addEventListener("visibilitychange", () => {
    lastTimestamp = 0;
  });

  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(resizeCanvas);
    observer.observe(elements.visualFrame);
  }

  populateSpeedOptions();
  updateIndicators(false);
  resizeCanvas();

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
        videoMode: state.videoMode,
      });
    },
    setMode,
    setPlaying,
    setSpeed,
    setVideoMode,
    nextStep,
    reset,
  });

  try {
    if (typeof scene.init === "function") {
      scene.init(sceneApi);
    }
    if (hasDomScene) {
      scene.mount(sceneRoot, sceneApi);
    }
    sceneInitialized = true;
    resizeCanvas();
  } catch (error) {
    console.error("[app-generator] Scene initialization failed:", error);
    showFatalError(
      "Не удалось инициализировать визуализацию. Проверьте консоль браузера.",
    );
    return;
  }

  animationFrameId = requestAnimationFrame(animationLoop);
  window.setTimeout(() => {
    if (!state.isPlaying && state.mode === timing.defaultMode) setPlaying(true);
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
