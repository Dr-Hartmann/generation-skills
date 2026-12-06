(() => {
  "use strict";

  function init(options) {
    const root = options.root;
    const appRoot = options.appRoot;
    const onAction = options.onAction;
    const dialog = root.querySelector("#controlDialog");
    const closeButton = root.querySelector("#closeControlButton");
    let returnFocusTo = null;

    function isOpen() {
      return root.classList.contains("open");
    }

    function open() {
      if (isOpen()) return;
      returnFocusTo = document.activeElement;
      root.hidden = false;
      root.setAttribute("aria-hidden", "false");
      root.classList.add("open");
      document.body.classList.add("modal-open");
      appRoot.inert = true;
      dialog.focus();
    }

    function close() {
      if (!isOpen()) return;
      root.classList.remove("open");
      root.hidden = true;
      root.setAttribute("aria-hidden", "true");
      document.body.classList.remove("modal-open");
      appRoot.inert = false;
      if (returnFocusTo && typeof returnFocusTo.focus === "function") {
        returnFocusTo.focus();
      }
    }

    function dispatch(action, value) {
      if (typeof onAction === "function") onAction(action, value);
    }

    function handleClick(event) {
      const button = event.target.closest("button");
      if (!button || !root.contains(button)) return;

      if (button === closeButton) {
        close();
        return;
      }

      if (button.dataset.controlAction) {
        dispatch(button.dataset.controlAction);
        return;
      }

      if (button.dataset.mode) {
        dispatch("mode", button.dataset.mode);
        return;
      }

      if (button.dataset.speed) {
        dispatch("speed", Number(button.dataset.speed));
        return;
      }

      if (button.dataset.orientation) {
        dispatch("orientation", button.dataset.orientation);
      }
    }

    function handleKeydown(event) {
      if (!isOpen()) return;

      if (event.key === "Escape") {
        event.preventDefault();
        event.stopImmediatePropagation();
        close();
        return;
      }

      if (event.key !== "Tab") return;
      const focusable = Array.from(
        dialog.querySelectorAll(
          "button:not(:disabled), input:not(:disabled), select:not(:disabled), [href], [tabindex]:not([tabindex='-1'])",
        ),
      ).filter((element) => !element.hasAttribute("hidden"));
      const first = focusable[0];
      const last = focusable.at(-1);

      if (!first || !last) {
        event.preventDefault();
        dialog.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    function sync(state) {
      const label = "Слайд " + (state.stepIndex + 1) + " / " + state.totalSteps;
      root.querySelector("#controlStepLabel").textContent = label;
      root.querySelector("#playToggleButton").textContent =
        state.isPlaying ? "Пауза" : "Пуск";

      root.querySelectorAll("[data-mode]").forEach((button) => {
        const active = button.dataset.mode === state.mode;
        button.setAttribute("aria-pressed", String(active));
      });

      root.querySelectorAll("[data-speed]").forEach((button) => {
        const active = Number(button.dataset.speed) === state.speed;
        button.setAttribute("aria-pressed", String(active));
      });

      root.querySelectorAll("[data-orientation]").forEach((button) => {
        const active = button.dataset.orientation === state.orientation;
        button.setAttribute("aria-pressed", String(active));
      });
    }

    root.addEventListener("click", handleClick);
    root.addEventListener("click", (event) => {
      if (event.target === root) close();
    });
    document.addEventListener("keydown", handleKeydown, true);

    return Object.freeze({ open, close, isOpen, sync });
  }

  window.AppControlModal = Object.freeze({ init });
})();
