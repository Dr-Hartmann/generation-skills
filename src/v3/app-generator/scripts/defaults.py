"""Generator-owned defaults for v3.

Agents provide topic content only. Shared frame, style and runtime parameters
are injected by the generator and are not part of topic JSON input.
"""

DEFAULT_SPEC = {
    "language": "ru",
    "meta": {
        "viewport": "width=device-width, initial-scale=1, viewport-fit=cover",
    },
    "layout": {
        "root_height_fallback": "100vh",
        "root_height_dynamic": "100dvh",
        "page_overflow": "hidden",
        "vertical_aspect_ratio": "9 / 16",
        "horizontal_aspect_ratio": "16 / 9",
        "sidebar_width": "clamp(220px, 25vw, 340px)",
        "frame_padding_px": 16,
        "frame_border_width_px": 2,
        "frame_border_radius_px": 28,
        "grid_size_px": 32,
        "visualization_fit": "contain",
    },
    "controls": {
        "min_touch_target_px": 44,
        "modal_max_height_dvh": 90,
    },
    "palette": {
        "background": "#0F0F13",
        "panel": "rgba(26, 26, 32, 0.92)",
        "accent": "#2EAC65",
        "accent_dark": "#1E7A47",
        "text": "#FFFFFF",
        "muted_text": "#A0A0A0",
        "subtitle_glass_color": "#111820",
        "grid_line": "rgba(255, 255, 255, 0.055)",
        "frame_border": "rgba(46, 172, 101, 0.35)",
        "modal_scrim": "rgba(0, 0, 0, 0.58)",
        "border": "rgba(255, 255, 255, 0.12)",
        "control_background": "rgba(255, 255, 255, 0.07)",
        "control_hover": "rgba(255, 255, 255, 0.13)",
        "keyboard_background": "rgba(255, 255, 255, 0.06)",
        "danger": "#E5484D",
        "accent_soft": "rgba(46, 172, 101, 0.15)",
        "accent_glow": "rgba(46, 172, 101, 0.12)",
        "dialog_shadow": "rgba(0, 0, 0, 0.62)",
    },
    "typography": {
        "font_family": "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        "heading_weight": 800,
        "body_weight": 400,
        "subtitle_size": "clamp(17px, 2vw, 24px)",
    },
    "animation": {
        "auto_start_delay_ms": 500,
        "speeds": [0.5, 1, 2],
        "default_speed": 1,
        "auto_step_interval_ms": 5000,
        "step_transition_ms": 600,
        "subtitle_transition_ms": 300,
        "modal_entry_scale": 0.95,
    },
    "subtitles": {
        "min_steps": 6,
        "max_steps": 10,
        "max_words": 12,
        "glass_opacity": 0.24,
        "glass_blur_px": 14,
    },
    "test_viewports": {
        "vertical_phone": (390, 844),
        "horizontal_phone": (844, 390),
        "desktop": (1920, 1080),
    },
    "behavior": {
        "default_mode": "auto",
        "default_orientation": "auto",
    },
}
