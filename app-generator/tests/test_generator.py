import json
import sys
import unittest
from copy import deepcopy
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parents[1] / "scripts"
sys.path.insert(0, str(SCRIPT_DIR))

from generate_app import (  # type: ignore
    SPEC_PATH,
    TEMPLATE_DIR,
    build_html,
    output_filename,
    read_inline_input,
    read_json,
    validate_html,
    validate_scene_script,
)

ROOT = Path(__file__).resolve().parents[1]
EXAMPLES = ROOT / "examples"


class GeneratorTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.spec = read_json(SPEC_PATH)
        cls.scene_data = read_json(EXAMPLES / "scene.json")
        cls.scene_script = (EXAMPLES / "scene.js").read_text(encoding="utf-8")

    def build_example(self) -> str:
        return build_html(deepcopy(self.scene_data), self.scene_script, self.spec)

    def test_inline_input_generates_valid_standalone_document(self) -> None:
        payload = (
            json.dumps(self.scene_data, ensure_ascii=False)
            + chr(10)
            + "---APP-SCENE-JS---"
            + chr(10)
            + self.scene_script
        )
        data, scene_script = read_inline_input(payload)
        document = build_html(data, scene_script, self.spec)

        validate_html(document, self.spec["meta"]["viewport"])
        self.assertIn("window.AppScene", document)
        self.assertIn('"heading":"Исходное состояние"', document)

    def test_inline_input_requires_one_separator(self) -> None:
        with self.assertRaisesRegex(ValueError, "one ---APP-SCENE-JS--- separator"):
            read_inline_input(json.dumps(self.scene_data, ensure_ascii=False))

    def test_inline_input_requires_non_empty_scene_source(self) -> None:
        payload = (
            json.dumps(self.scene_data, ensure_ascii=False)
            + chr(10)
            + "---APP-SCENE-JS---"
            + chr(10)
            + "   "
        )
        with self.assertRaisesRegex(
            ValueError, "Inline scene renderer source must not be empty"
        ):
            read_inline_input(payload)

    def test_additional_text_is_rendered_in_standard_details_ui(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        self.assertIn(
            "elements.desktopAdditionalText.textContent = additionalText;", runtime
        )
        self.assertIn("elements.detailsText.textContent = additionalText;", runtime)
        self.assertIn(
            "elements.mobileDetailsButton.hidden = !hasAdditionalText;", runtime
        )

    def test_output_filename_uses_original_topic_title(self) -> None:
        self.assertEqual(
            output_filename("Карьера и старт в IT"),
            "Карьера и старт в IT.html",
        )
        self.assertEqual(output_filename("AI / ML"), "AI - ML.html")

    def test_example_generates_valid_standalone_document(self) -> None:
        document = self.build_example()
        validate_html(document, self.spec["meta"]["viewport"])
        self.assertIn(
            '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">',
            document,
        )
        self.assertIn("window.AppScene", document)
        self.assertIn('"heading":"Исходное состояние"', document)
        self.assertIn('"additional_text":""', document)
        self.assertNotIn("{{", document)

    def test_rejects_too_many_subtitle_words(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"][0]["subtitle"] = "слово " * 13
        with self.assertRaisesRegex(ValueError, "maximum is 12"):
            build_html(data, self.scene_script, self.spec)

    def test_rejects_missing_slide_heading(self) -> None:
        data = deepcopy(self.scene_data)
        del data["steps"][0]["heading"]
        with self.assertRaisesRegex(ValueError, "non-empty 'heading'"):
            build_html(data, self.scene_script, self.spec)

    def test_rejects_duplicate_slide_headings(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"][1]["heading"] = "  " + data["steps"][0]["heading"].upper() + "  "
        with self.assertRaisesRegex(ValueError, "duplicate slide heading"):
            build_html(data, self.scene_script, self.spec)

    def test_rejects_non_string_additional_text(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"][0]["additional_text"] = None
        with self.assertRaisesRegex(TypeError, "additional_text.*string"):
            build_html(data, self.scene_script, self.spec)

    def test_accepts_empty_additional_text(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"][0]["additional_text"] = ""
        document = build_html(data, self.scene_script, self.spec)
        self.assertIn('"additional_text":""', document)

    def test_rejects_wrong_number_of_steps(self) -> None:
        data = deepcopy(self.scene_data)
        data["steps"] = data["steps"][:5]
        with self.assertRaisesRegex(ValueError, "expected 6–10 steps"):
            build_html(data, self.scene_script, self.spec)

    def test_rejects_script_termination_in_scene_code(self) -> None:
        source = self.scene_script + "\n</script>"
        with self.assertRaisesRegex(ValueError, "closing script tag"):
            validate_scene_script(source, Path("scene.js"))

    def test_rejects_scene_without_required_api(self) -> None:
        with self.assertRaisesRegex(ValueError, "window.AppScene"):
            validate_scene_script("function draw() {}", Path("scene.js"))

    def test_rejects_duplicate_dom_ids(self) -> None:
        document = self.build_example()
        document = document.replace('id="playButton"', 'id="settingsButton"', 1)
        with self.assertRaisesRegex(ValueError, "duplicate IDs"):
            validate_html(document, self.spec["meta"]["viewport"])

    def test_rejects_viewport_without_name_attribute(self) -> None:
        document = self.build_example()
        document = document.replace(
            '<meta name="viewport" content=',
            "<meta content=",
            1,
        )
        with self.assertRaisesRegex(ValueError, "exactly one meta\\[name=viewport\\]"):
            validate_html(document, self.spec["meta"]["viewport"])

    def test_rejects_duplicate_document_and_metadata_tags(self) -> None:
        document = self.build_example()
        duplicate_head = document.replace("<head>", "<head><head>", 1)
        with self.assertRaisesRegex(ValueError, "exactly one <head>"):
            validate_html(duplicate_head, self.spec["meta"]["viewport"])

        theme_color = self.spec["palette"]["background"]
        duplicate_meta = document.replace(
            "</head>",
            f'<meta name="theme-color" content="{theme_color}" />'
            + chr(10)
            + "</head>",
            1,
        )
        self.assertEqual(duplicate_meta.count('name="theme-color"'), 2)
        with self.assertRaisesRegex(ValueError, "duplicate metadata tags"):
            validate_html(duplicate_meta, self.spec["meta"]["viewport"])

        duplicate_body = document.replace("<body>", "<body><body>", 1)
        with self.assertRaisesRegex(ValueError, "exactly one <body>"):
            validate_html(duplicate_body, self.spec["meta"]["viewport"])

    def test_scene_initialization_precedes_first_draw(self) -> None:
        """Ensure scene setup completes before the runtime's first render."""
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        self.assertIn("let sceneInitialized = false;", runtime)
        self.assertIn(
            "if (!sceneInitialized || cssWidth <= 0 || cssHeight <= 0) return;", runtime
        )
        self.assertLess(
            runtime.index("scene.init(sceneApi)"),
            runtime.index("sceneInitialized = true;"),
        )
        self.assertLess(
            runtime.index("scene.mount(sceneRoot, sceneApi)"),
            runtime.index("sceneInitialized = true;"),
        )
        self.assertLess(
            runtime.index("sceneInitialized = true;"),
            runtime.index("resizeCanvas();", runtime.index("sceneInitialized = true;")),
        )

    def test_mobile_modal_backdrop_respects_reserved_safe_areas(self) -> None:
        css = (TEMPLATE_DIR / "app.css").read_text(encoding="utf-8")
        self.assertIn(
            "right: calc(var(--right-reserved) + env(safe-area-inset-right, 0px));",
            css,
        )
        self.assertIn(
            "bottom: calc(var(--bottom-reserved) + env(safe-area-inset-bottom, 0px));",
            css,
        )
        self.assertIn("@media (min-width: {{BREAKPOINT_PX}}px)", css)
        self.assertIn(
            "  .modal-backdrop,\n  .details-backdrop {\n    right: 0;\n    bottom: 0;",
            css,
        )

    def test_keyboard_shortcuts_do_not_leak_from_modal(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        self.assertIn("if (modalIsOpen) {", runtime)
        self.assertIn("elements.appRoot.inert = true;", runtime)
        self.assertIn("elements.appRoot.inert = false;", runtime)
        self.assertIn("target.matches(", runtime)
        self.assertIn("[role='button']", runtime)
        self.assertIn("[role='slider']", runtime)
        self.assertIn("[role='switch']", runtime)
        self.assertIn("if (isInteractiveTarget(event)) return;", runtime)
        self.assertIn("function isInteractiveTarget(event)", runtime)

    def test_accepts_isolated_dom_scene_without_canvas_draw(self) -> None:
        source = """
window.AppScene = {
  mount(root, api) { root.innerHTML = "<main>Scene</main>"; },
  render(frame) {},
};
"""
        validate_scene_script(source, Path("dom-scene.js"))
        data = deepcopy(self.scene_data)
        document = build_html(data, source, self.spec)
        self.assertIn('id="sceneHost"', document)
        self.assertIn("scene.mount(sceneRoot, sceneApi)", document)
        self.assertIn("scene.render(createFrame", document)

    def test_theme_and_layout_profile_are_applied(self) -> None:
        data = deepcopy(self.scene_data)
        data["theme"] = {"accent": "#B45CFF", "background": "#10182B"}
        data["layout_profile"] = "immersive"
        document = build_html(data, self.scene_script, self.spec)
        self.assertIn('"accent":"#B45CFF"', document)
        self.assertIn('"layoutProfile":"immersive"', document)
        self.assertIn('content="#10182B"', document)

    def test_rejects_unsafe_theme_color(self) -> None:
        data = deepcopy(self.scene_data)
        data["theme"] = {"accent": "red); background:url(https://invalid)"}
        with self.assertRaisesRegex(ValueError, "simple CSS color"):
            build_html(data, self.scene_script, self.spec)

    def test_rejects_unknown_layout_profile(self) -> None:
        data = deepcopy(self.scene_data)
        data["layout_profile"] = "unbounded"
        with self.assertRaisesRegex(ValueError, "layout_profile"):
            build_html(data, self.scene_script, self.spec)

    def test_global_hotkeys_respect_shadow_dom_controls(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        self.assertIn("event.composedPath()", runtime)
        self.assertIn("isInteractiveTarget(event)", runtime)

    def test_hotkeys_ignore_keyboard_layout_and_keep_button_focus_usable(self) -> None:
        runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")
        for code in ("KeyR", "KeyS", "KeyV"):
            self.assertIn('event.code === "' + code + '"', runtime)
        self.assertIn("const activationKey =", runtime)
        self.assertIn('control.matches("[role=\'slider\']")', runtime)

    def test_spec_is_valid_json(self) -> None:
        parsed = json.loads(SPEC_PATH.read_text(encoding="utf-8"))
        self.assertEqual(parsed["version"], 1)
        self.assertNotIn("target_fps", parsed["animation"])


if __name__ == "__main__":
    unittest.main()
