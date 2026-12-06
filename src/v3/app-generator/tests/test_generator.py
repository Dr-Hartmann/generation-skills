from __future__ import annotations

import sys
import unittest
from copy import deepcopy
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

from check_html_a11y import check_accessibility  # type: ignore # noqa: E402
from generate_app import (  # noqa: E402 # type: ignore
    DEFAULT_SPEC,
    TEMPLATE_DIR,
    build_html,
    read_json,
    validate_html,
)

ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = ROOT / "examples"


class V3GeneratorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.spec = DEFAULT_SPEC
        cls.scene_data = read_json(EXAMPLES / "scene.json")
        cls.scene_script = (EXAMPLES / "scene.js").read_text(encoding="utf-8")

    def build_example(self, data=None) -> str:
        return build_html(
            deepcopy(data or self.scene_data), self.scene_script, self.spec
        )

    def test_builds_self_contained_document_with_one_dialog(self) -> None:
        document = self.build_example()
        validate_html(document, self.spec["meta"]["viewport"])
        self.assertIn("window.AppScene", document)
        self.assertIn("window.AppControlModal", document)
        self.assertEqual(document.count("<dialog"), 1)
        self.assertNotIn("{{", document)
        self.assertNotIn('src="', document)

    def test_modal_component_is_embedded_from_separate_files(self) -> None:
        document = self.build_example()
        components = TEMPLATE_DIR / "components"
        modal_markup = (components / "control-modal.html").read_text(encoding="utf-8")
        modal_script = (components / "control-modal.js").read_text(encoding="utf-8")
        self.assertIn('id="controlDialog"', modal_markup)
        self.assertIn("window.AppControlModal", modal_script)
        self.assertIn('id="controlDialog"', document)
        self.assertIn("function handleKeydown", document)

    def test_frame_has_vertical_and_horizontal_layout_rules(self) -> None:
        css = (TEMPLATE_DIR / "app.css").read_text(encoding="utf-8")
        self.assertIn(".app-root.is-vertical .frame-shell", css)
        self.assertIn(".app-root.is-horizontal .frame-shell", css)
        self.assertIn("grid-template-columns: minmax(0, 1fr) var(--sidebar-width)", css)
        self.assertIn("linear-gradient", css)

    def test_vertical_subtitle_is_a_foreground_overlay(self) -> None:
        css = (TEMPLATE_DIR / "app.css").read_text(encoding="utf-8")
        subtitle_start = css.index(".app-root.is-vertical .subtitle-window {")
        subtitle_end = css.index("\n}", subtitle_start) + 2
        subtitle_rule = css[subtitle_start:subtitle_end]
        self.assertIn("top: 50%;", subtitle_rule)
        self.assertIn("left: 50%;", subtitle_rule)
        self.assertIn("z-index: 4;", subtitle_rule)
        self.assertIn("pointer-events: none;", subtitle_rule)

        canvas_start = css.index("#sceneCanvas {")
        canvas_end = css.index("\n}", canvas_start) + 2
        canvas_rule = css[canvas_start:canvas_end]
        self.assertIn("inset: 0;", canvas_rule)
        self.assertIn("width: 100%;", canvas_rule)
        self.assertIn("height: 100%;", canvas_rule)

    def test_subtitle_opacity_is_configurable(self) -> None:
        data = deepcopy(self.scene_data)
        data["subtitle_glass_opacity"] = 0.37
        document = self.build_example(data)
        self.assertIn("rgba(17, 24, 32, 0.37)", document)
        self.assertIn("--subtitle-glass-opacity: 0.37", document)

    def test_rejects_subtitle_opacity_outside_range(self) -> None:
        data = deepcopy(self.scene_data)
        data["subtitle_glass_opacity"] = 1.1
        with self.assertRaisesRegex(ValueError, "between 0 and 1"):
            self.build_example(data)

    def test_rejects_boolean_subtitle_opacity(self) -> None:
        data = deepcopy(self.scene_data)
        data["subtitle_glass_opacity"] = True
        with self.assertRaisesRegex(TypeError, "must be a number"):
            self.build_example(data)

    def test_step_mode_only_changes_automatic_mode(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        start = runtime.index("function setMode")
        end = runtime.index("function setPlaying", start)
        self.assertNotIn("state.isPlaying", runtime[start:end])
        self.assertIn("state.mode = mode;", runtime[start:end])

    def test_manual_navigation_uses_modulo_and_is_mode_independent(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        self.assertIn(
            "(state.currentStep + direction + steps.length) % steps.length", runtime
        )
        self.assertNotIn('state.mode !== "step"', runtime)
        self.assertIn('if (event.key === "ArrowRight")', runtime)
        self.assertIn('if (event.key === "ArrowLeft")', runtime)
        self.assertIn("navigate(1);", runtime)
        self.assertIn("navigate(-1);", runtime)

    def test_modal_contains_all_shared_actions(self) -> None:
        modal = (TEMPLATE_DIR / "components" / "control-modal.html").read_text(
            encoding="utf-8"
        )
        for identifier in (
            "playToggleButton",
            "previousStepButton",
            "nextStepButton",
            "autoModeButton",
            "stepModeButton",
            "verticalModeButton",
            "horizontalModeButton",
            "resetButton",
        ):
            self.assertIn('id="' + identifier + '"', modal)

    def test_subtitle_and_additional_text_are_synchronized(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        self.assertIn("elements.subtitleText.textContent = current.subtitle;", runtime)
        self.assertIn(
            "elements.additionalText.textContent = current.additional_text ||", runtime
        )

    def test_accessibility_checker_accepts_generated_document(self) -> None:
        self.assertEqual(check_accessibility(self.build_example()), [])

    def test_rejects_duplicate_headings(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"][1]["heading"] = " " + data["steps"][0]["heading"].upper() + " "
        with self.assertRaisesRegex(ValueError, "duplicate slide heading"):
            self.build_example(data)

    def test_rejects_non_string_additional_text(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"][0]["additional_text"] = None
        with self.assertRaisesRegex(TypeError, "additional_text"):
            self.build_example(data)

    def test_rejects_wrong_slide_count(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"] = data["steps"][:5]
        with self.assertRaisesRegex(ValueError, "expected 6–10 steps"):
            self.build_example(data)

    def test_theme_override_is_applied(self) -> None:
        data = deepcopy(self.scene_data)
        data["theme"] = {"accent": "#36C878"}
        document = self.build_example(data)
        self.assertIn("--app-accent: #36C878", document)


if __name__ == "__main__":
    unittest.main()
