"""Build a deterministic, self-contained v3 HTML mini-app."""

import argparse
import html
import json
import re
import sys
from html.parser import HTMLParser
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
SPEC_PATH = ROOT / "config" / "app-spec.json"

try:
    DEFAULT_SPEC = json.loads(SPEC_PATH.read_text(encoding="utf-8"))
except (OSError, json.JSONDecodeError) as error:
    raise RuntimeError(
        f"Cannot load generator configuration {SPEC_PATH}: {error}"
    ) from error

if not isinstance(DEFAULT_SPEC, dict):
    raise TypeError(f"{SPEC_PATH} must contain a JSON object.")
TEMPLATE_DIR = ROOT / "templates"
COMPONENT_DIR = TEMPLATE_DIR / "components"

REQUIRED_IDS = {
    "appRoot",
    "frameShell",
    "appTitle",
    "workspace",
    "stage",
    "visualFrame",
    "sceneCanvas",
    "sceneHost",
    "subtitleWindow",
    "subtitleText",
    "additionalText",
    "stepIndicator",
    "controlsButton",
    "controlBackdrop",
    "controlDialog",
    "controlTitle",
    "controlStepLabel",
    "playToggleButton",
    "previousStepButton",
    "nextStepButton",
    "autoModeButton",
    "stepModeButton",
    "verticalModeButton",
    "horizontalModeButton",
    "resetButton",
    "closeControlButton",
}


def read_json(path: Path) -> dict[str, Any]:
    try:
        value = json.loads(path.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as error:
        raise ValueError(f"Cannot read JSON file {path}: {error}") from error
    if not isinstance(value, dict):
        raise TypeError(f"{path} must contain a JSON object.")
    return value


def validate_scene_data(
    data: dict[str, Any], spec: dict[str, Any] = DEFAULT_SPEC
) -> None:
    title = data.get("title")
    description = data.get("description", "")

    if not isinstance(title, str) or not title.strip():
        raise ValueError("topic data: 'title' must be a non-empty string.")
    if len(title) > 120:
        raise ValueError("topic data: 'title' must not exceed 120 characters.")
    if not isinstance(description, str):
        raise TypeError("topic data: 'description' must be a string.")
    if len(description) > 300:
        raise ValueError("topic data: 'description' must not exceed 300 characters.")

    theme = data.get("theme", {})
    if not isinstance(theme, dict):
        raise TypeError("topic data: 'theme' must be an object when provided.")
    unknown_theme_keys = sorted(set(theme) - set(spec["palette"]))
    if unknown_theme_keys:
        raise ValueError(
            "topic data: unsupported theme keys: " + ", ".join(unknown_theme_keys)
        )

    safe_color = re.compile(
        r"^(?:#[0-9a-fA-F]{3,8}|"
        r"rgba?\(\s*[0-9.]+%?(?:\s*[, ]\s*[0-9.]+%?){2,3}\s*\)|"
        r"hsla?\(\s*[0-9.]+(?:deg)?(?:\s*[, ]\s*[0-9.]+%?){2,3}\s*\)|"
        r"[a-zA-Z]{1,20})$"
    )
    for key, value in theme.items():
        if not isinstance(value, str) or not safe_color.fullmatch(value.strip()):
            raise ValueError(
                f"topic data: theme value for {key!r} must be a simple CSS color."
            )

    opacity = data.get("subtitle_glass_opacity", spec["subtitles"]["glass_opacity"])
    if isinstance(opacity, bool) or not isinstance(opacity, (int, float)):
        raise TypeError("topic data: 'subtitle_glass_opacity' must be a number.")
    if not 0 <= opacity <= 1:
        raise ValueError(
            "topic data: 'subtitle_glass_opacity' must be between 0 and 1."
        )

    steps = data.get("steps")
    subtitle_spec = spec["subtitles"]
    if not isinstance(steps, list):
        raise TypeError("topic data: 'steps' must be an array.")
    if not subtitle_spec["min_steps"] <= len(steps) <= subtitle_spec["max_steps"]:
        raise ValueError(
            "topic data: expected "
            f"{subtitle_spec['min_steps']}–{subtitle_spec['max_steps']} steps; "
            f"received {len(steps)}."
        )

    seen_headings: set[str] = set()
    for index, step in enumerate(steps, start=1):
        if not isinstance(step, dict):
            raise TypeError(f"topic data: step {index} must be an object.")

        heading = step.get("heading")
        if not isinstance(heading, str) or not heading.strip():
            raise ValueError(f"topic data: step {index} needs a non-empty 'heading'.")
        normalized_heading = re.sub(r"\s+", " ", heading).strip().casefold()
        if normalized_heading in seen_headings:
            raise ValueError(
                f"topic data: step {index} has a duplicate slide heading: {heading!r}."
            )
        seen_headings.add(normalized_heading)

        additional_text = step.get("additional_text")
        if not isinstance(additional_text, str):
            raise TypeError(
                f"topic data: step {index} needs an 'additional_text' string; "
                "use an empty string when no additional text is needed."
            )

        subtitle = step.get("subtitle")
        if not isinstance(subtitle, str) or not subtitle.strip():
            raise ValueError(f"topic data: step {index} needs a non-empty 'subtitle'.")
        word_count = len(subtitle.split())
        if word_count > subtitle_spec["max_words"]:
            raise ValueError(
                f"topic data: subtitle {index} has {word_count} words; "
                f"maximum is {subtitle_spec['max_words']}."
            )


def validate_scene_script(source: str, path: Path) -> None:
    if not source.strip():
        raise ValueError(f"{path} is empty.")
    if re.search(r"</\s*script", source, flags=re.IGNORECASE):
        raise ValueError(
            f"{path} contains a closing script tag, which would break HTML embedding."
        )
    if re.search(r"^\s*(?:import\s|export\s)", source, flags=re.MULTILINE):
        raise ValueError(f"{path} must be a classic inline script, not an ES module.")
    if not re.search(r"window\s*\.\s*AppScene\s*=", source):
        raise ValueError(f"{path} must assign the scene API to window.AppScene.")
    has_canvas_renderer = bool(re.search(r"\bdraw\s*[:(]", source))
    has_dom_renderer = bool(
        re.search(r"\bmount\s*[:(]", source) and re.search(r"\brender\s*[:(]", source)
    )
    if not has_canvas_renderer and not has_dom_renderer:
        raise ValueError(
            f"{path} must provide draw(ctx, frame) or both mount(root, api) "
            "and render(frame)."
        )


def css_variables(
    spec: dict[str, Any], palette: dict[str, str], opacity: float
) -> dict[str, str]:
    layout = spec["layout"]
    controls = spec["controls"]
    typography = spec["typography"]
    animation = spec["animation"]
    subtitles = spec["subtitles"]

    glass_color = palette["subtitle_glass_color"].strip()
    if not re.fullmatch(r"#[0-9a-fA-F]{6}", glass_color):
        raise ValueError("palette.subtitle_glass_color must be a six-digit hex color.")
    red = int(glass_color[1:3], 16)
    green = int(glass_color[3:5], 16)
    blue = int(glass_color[5:7], 16)

    return {
        "COLOR_BACKGROUND": palette["background"],
        "COLOR_PANEL": palette["panel"],
        "COLOR_ACCENT": palette["accent"],
        "COLOR_ACCENT_DARK": palette["accent_dark"],
        "COLOR_TEXT": palette["text"],
        "COLOR_MUTED": palette["muted_text"],
        "COLOR_MODAL_SCRIM": palette["modal_scrim"],
        "COLOR_BORDER": palette["border"],
        "COLOR_CONTROL_BG": palette["control_background"],
        "COLOR_DANGER": palette["danger"],
        "COLOR_ACCENT_SOFT": palette["accent_soft"],
        "COLOR_ACCENT_GLOW": palette["accent_glow"],
        "COLOR_CONTROL_HOVER": palette["control_hover"],
        "COLOR_DIALOG_SHADOW": palette["dialog_shadow"],
        "COLOR_KEYBOARD_BG": palette["keyboard_background"],
        "COLOR_GRID_LINE": palette["grid_line"],
        "COLOR_FRAME_BORDER": palette["frame_border"],
        "COLOR_SUBTITLE_GLASS": f"rgba({red}, {green}, {blue}, {opacity})",
        "FONT_FAMILY": typography["font_family"],
        "SUBTITLE_SIZE": typography["subtitle_size"],
        "HEADING_WEIGHT": str(typography["heading_weight"]),
        "BODY_WEIGHT": str(typography["body_weight"]),
        "VERTICAL_ASPECT_RATIO": layout["vertical_aspect_ratio"],
        "HORIZONTAL_ASPECT_RATIO": layout["horizontal_aspect_ratio"],
        "SIDEBAR_WIDTH": layout["sidebar_width"],
        "FRAME_PADDING_PX": str(layout["frame_padding_px"]),
        "FRAME_BORDER_WIDTH_PX": str(layout["frame_border_width_px"]),
        "FRAME_BORDER_RADIUS_PX": str(layout["frame_border_radius_px"]),
        "GRID_SIZE_PX": str(layout["grid_size_px"]),
        "TOUCH_TARGET_PX": str(controls["min_touch_target_px"]),
        "MODAL_MAX_HEIGHT_DVH": str(controls["modal_max_height_dvh"]),
        "SUBTITLE_GLASS_OPACITY": str(opacity),
        "SUBTITLE_GLASS_BLUR_PX": str(subtitles["glass_blur_px"]),
        "SUBTITLE_TRANSITION_MS": str(animation["subtitle_transition_ms"]),
        "MODAL_ENTRY_SCALE": str(animation["modal_entry_scale"]),
        "ROOT_HEIGHT_FALLBACK": layout["root_height_fallback"],
        "ROOT_HEIGHT_DYNAMIC": layout["root_height_dynamic"],
        "PAGE_OVERFLOW": layout["page_overflow"],
    }


def render_css(spec: dict[str, Any], palette: dict[str, str], opacity: float) -> str:
    template = (TEMPLATE_DIR / "app.css").read_text(encoding="utf-8")
    component_css = (COMPONENT_DIR / "control-modal.css").read_text(encoding="utf-8")
    template = template + "\n\n" + component_css

    for key, value in css_variables(spec, palette, opacity).items():
        template = template.replace("{{" + key + "}}", value)

    unresolved = re.findall(r"\{\{[A-Z0-9_]+\}\}", template)
    if unresolved:
        raise ValueError("Unresolved CSS template tokens: " + ", ".join(unresolved))
    return template.strip()


def js_json(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace(
        "<", "\\u003c"
    )


def validate_html(
    source: str, expected_viewport: str | None = DEFAULT_SPEC["meta"]["viewport"]
) -> None:
    class DocumentCheck(HTMLParser):
        def __init__(self) -> None:
            super().__init__(convert_charrefs=True)
            self.ids: list[str] = []
            self.metas: list[dict[str, str | None]] = []
            self.tag_counts: dict[str, int] = {}
            self.meta_keys: dict[str, int] = {}
            self.style_count = 0
            self.script_count = 0
            self.dialog_count = 0
            self.external_assets: list[str] = []

        def handle_starttag(
            self, tag: str, attrs: list[tuple[str, str | None]]
        ) -> None:
            values = dict(attrs)
            self.tag_counts[tag] = self.tag_counts.get(tag, 0) + 1
            if values.get("id"):
                self.ids.append(str(values["id"]))
            if tag == "dialog":
                self.dialog_count += 1
            if tag == "meta":
                self.metas.append(values)
                charset = (values.get("charset") or "").strip().lower()
                name = (values.get("name") or "").strip().lower()
                if charset:
                    key = "charset:" + charset
                    self.meta_keys[key] = self.meta_keys.get(key, 0) + 1
                elif name:
                    key = "name:" + name
                    self.meta_keys[key] = self.meta_keys.get(key, 0) + 1
            elif tag == "style":
                self.style_count += 1
            elif tag == "script":
                self.script_count += 1
                if values.get("src"):
                    self.external_assets.append(str(values["src"]))
            elif tag == "link" and values.get("href"):
                self.external_assets.append(str(values["href"]))

    parser = DocumentCheck()
    parser.feed(source)
    parser.close()

    for tag in ("html", "head", "body", "title"):
        if parser.tag_counts.get(tag, 0) != 1:
            raise ValueError(f"Generated HTML must contain exactly one <{tag}> tag.")

    duplicate_meta = sorted(key for key, count in parser.meta_keys.items() if count > 1)
    if duplicate_meta:
        raise ValueError(
            "Generated HTML contains duplicate metadata tags: "
            + ", ".join(duplicate_meta)
        )

    for name in ("viewport", "theme-color", "description", "color-scheme"):
        if parser.meta_keys.get("name:" + name, 0) != 1:
            raise ValueError(
                f"Generated HTML must contain exactly one meta[name={name}] tag."
            )
    if parser.meta_keys.get("charset:utf-8", 0) != 1:
        raise ValueError(
            "Generated HTML must contain exactly one UTF-8 charset meta tag."
        )

    duplicates = sorted({item for item in parser.ids if parser.ids.count(item) > 1})
    if duplicates:
        raise ValueError(
            "Generated HTML contains duplicate IDs: " + ", ".join(duplicates)
        )

    missing = sorted(REQUIRED_IDS.difference(parser.ids))
    if missing:
        raise ValueError(
            "Generated HTML is missing required elements: " + ", ".join(missing)
        )

    if parser.dialog_count != 1:
        raise ValueError(
            "Generated HTML must contain exactly one shared control dialog."
        )
    if parser.style_count != 1 or parser.script_count != 1:
        raise ValueError(
            "Generated HTML must contain exactly one inline style and script."
        )
    if parser.external_assets:
        raise ValueError(
            "Generated HTML must not reference external files: "
            + ", ".join(parser.external_assets)
        )
    if re.search(r"\{\{[A-Z0-9_]+\}\}", source):
        raise ValueError("Generated HTML contains unresolved template tokens.")

    viewport = [
        meta for meta in parser.metas if (meta.get("name") or "").lower() == "viewport"
    ]
    if expected_viewport and (
        len(viewport) != 1 or viewport[0].get("content") != expected_viewport
    ):
        raise ValueError("Generated viewport meta tag differs from app-spec.json.")

    for required in (
        "requestAnimationFrame",
        "ResizeObserver",
        "window.AppScene",
        "AppControlModal",
    ):
        if required not in source:
            raise ValueError(
                f"Generated HTML is missing required runtime feature: {required}."
            )


def build_html(
    data: dict[str, Any], scene_source: str, spec: dict[str, Any] = DEFAULT_SPEC
) -> str:
    validate_scene_data(data, spec)
    validate_scene_script(scene_source, Path("scene renderer"))

    document = (TEMPLATE_DIR / "document.html").read_text(encoding="utf-8")
    modal_markup = (COMPONENT_DIR / "control-modal.html").read_text(encoding="utf-8")
    modal_script = (COMPONENT_DIR / "control-modal.js").read_text(encoding="utf-8")
    runtime = (TEMPLATE_DIR / "runtime.js").read_text(encoding="utf-8")

    timing = spec["animation"]
    palette = dict(spec["palette"])
    palette.update(data.get("theme", {}))
    opacity = float(
        data.get("subtitle_glass_opacity", spec["subtitles"]["glass_opacity"])
    )
    runtime_config = {
        "steps": data["steps"],
        "palette": palette,
        "visualizationFit": spec["layout"]["visualization_fit"],
        "subtitleGlassOpacity": opacity,
        "timing": {
            "autoStartDelayMs": timing["auto_start_delay_ms"],
            "transitionMs": timing["step_transition_ms"],
            "autoStepIntervalMs": timing["auto_step_interval_ms"],
            "speeds": timing["speeds"],
            "defaultSpeed": timing["default_speed"],
            "minSteps": spec["subtitles"]["min_steps"],
            "maxSteps": spec["subtitles"]["max_steps"],
        },
        "behavior": {
            "defaultMode": spec["behavior"]["default_mode"],
            "defaultOrientation": spec["behavior"]["default_orientation"],
        },
    }

    speed_options = chr(10).join(
        '<button type="button" data-speed="'
        + str(speed)
        + '" aria-pressed="'
        + str(speed == timing["default_speed"]).lower()
        + '">'
        + format(float(speed), "g")
        + "×</button>"
        for speed in timing["speeds"]
    )
    if timing["default_speed"] not in timing["speeds"]:
        raise ValueError("animation.default_speed must exist in animation.speeds.")
    modal_markup = modal_markup.replace("{{SPEED_OPTIONS}}", speed_options)

    replacements = {
        "LANGUAGE": html.escape(str(spec["language"]), quote=True),
        "VIEWPORT_META": (
            '<meta name="viewport" content="'
            + html.escape(spec["meta"]["viewport"], quote=True)
            + '">'
        ),
        "THEME_COLOR": html.escape(palette["background"], quote=True),
        "DESCRIPTION": html.escape(data.get("description", ""), quote=True),
        "TITLE": html.escape(data["title"], quote=True),
        "CSS": render_css(spec, palette, opacity),
        "APP_CONFIG": js_json(runtime_config),
        "SCENE_SCRIPT": scene_source.strip(),
        "CONTROL_MODAL": modal_markup.strip(),
        "CONTROL_MODAL_SCRIPT": modal_script.strip(),
        "RUNTIME_SCRIPT": runtime.strip(),
    }

    for key, value in replacements.items():
        document = document.replace("{{" + key + "}}", value)

    document = document.rstrip() + "\n"
    validate_html(document, spec["meta"]["viewport"])
    return document


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Generate one deterministic, self-contained v3 mini-app."
    )
    parser.add_argument("--config", type=Path, required=True, help="Topic JSON input.")
    parser.add_argument(
        "--scene", type=Path, required=True, help="AppScene JavaScript input."
    )
    parser.add_argument(
        "--output", type=Path, required=True, help="Standalone HTML output."
    )
    parser.add_argument(
        "--force", action="store_true", help="Replace an existing output file."
    )
    args = parser.parse_args()

    try:
        spec = DEFAULT_SPEC
        data = read_json(args.config)
        scene_source = args.scene.read_text(encoding="utf-8")
        document = build_html(data, scene_source, spec)
        output = args.output.resolve()

        if output.exists() and not args.force:
            print(
                f"Refusing to overwrite {output}. Pass --force to replace it.",
                file=sys.stderr,
            )
            return 2

        output.parent.mkdir(parents=True, exist_ok=True)
        output.write_text(document, encoding="utf-8", newline="\n")
    except (OSError, KeyError, TypeError, ValueError) as error:
        print(f"Generation failed: {error}", file=sys.stderr)
        return 1

    print(f"Generated and validated: {output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
