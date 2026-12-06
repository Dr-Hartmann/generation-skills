"""Check accessible names and native semantic elements in generated HTML."""

from __future__ import annotations

import argparse
import sys
from dataclasses import dataclass, field
from html.parser import HTMLParser
from pathlib import Path


VOID_ELEMENTS = {
    "area",
    "base",
    "br",
    "col",
    "embed",
    "hr",
    "img",
    "input",
    "link",
    "meta",
    "param",
    "source",
    "track",
    "wbr",
}
FORM_CONTROLS = {"input", "select", "textarea"}
NON_LABEL_INPUT_TYPES = {"hidden", "button", "submit", "reset", "image"}
INTERACTIVE_TAGS = {
    "a",
    "button",
    "input",
    "select",
    "textarea",
    "summary",
}
NON_INTERACTIVE_ROLES = {
    "article",
    "banner",
    "blockquote",
    "caption",
    "cell",
    "code",
    "columnheader",
    "complementary",
    "contentinfo",
    "definition",
    "deletion",
    "directory",
    "document",
    "emphasis",
    "feed",
    "figure",
    "generic",
    "group",
    "heading",
    "img",
    "insertion",
    "list",
    "listitem",
    "log",
    "main",
    "marquee",
    "math",
    "navigation",
    "none",
    "note",
    "paragraph",
    "presentation",
    "region",
    "row",
    "rowgroup",
    "separator",
    "status",
    "strong",
    "subscript",
    "superscript",
    "table",
    "term",
    "timer",
}
NATIVE_ROLE_TAGS = {
    "img": {"img", "svg"},
    "dialog": {"dialog"},
    "group": {"address", "details", "fieldset", "optgroup"},
    "status": {"output"},
}


@dataclass
class Element:
    tag: str
    attrs: dict[str, str | None]
    line: int
    parent: Element | None = None
    children: list[Element | str] = field(default_factory=list)


class ElementTreeParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.root = Element("#document", {}, 1)
        self.stack = [self.root]
        self.elements: list[Element] = []

    def _add_element(
        self, tag: str, attrs: list[tuple[str, str | None]], push: bool
    ) -> None:
        node = Element(
            tag=tag.lower(),
            attrs=dict(attrs),
            line=self.getpos()[0],
            parent=self.stack[-1],
        )
        self.stack[-1].children.append(node)
        self.elements.append(node)
        if push and node.tag not in VOID_ELEMENTS:
            self.stack.append(node)

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._add_element(tag, attrs, push=True)

    def handle_startendtag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        self._add_element(tag, attrs, push=False)

    def handle_endtag(self, tag: str) -> None:
        tag = tag.lower()
        for index in range(len(self.stack) - 1, 0, -1):
            if self.stack[index].tag == tag:
                del self.stack[index:]
                return

    def handle_data(self, data: str) -> None:
        self.stack[-1].children.append(data)


def is_hidden(element: Element) -> bool:
    return (
        "hidden" in element.attrs
        or (element.attrs.get("aria-hidden") or "").lower() == "true"
    )


def visible_text(element: Element) -> str:
    if is_hidden(element) or element.tag in {"script", "style", "template"}:
        return ""
    parts: list[str] = []
    for child in element.children:
        if isinstance(child, str):
            parts.append(child)
        else:
            parts.append(visible_text(child))
    return " ".join(" ".join(parts).split())


def descendants(element: Element):
    for child in element.children:
        if isinstance(child, Element):
            yield child
            yield from descendants(child)


def is_form_control(element: Element) -> bool:
    if element.tag not in FORM_CONTROLS:
        return False
    if element.tag == "input":
        input_type = (element.attrs.get("type") or "text").lower()
        return input_type not in NON_LABEL_INPUT_TYPES
    return True


def associated_labels(control: Element, elements: list[Element]) -> list[Element]:
    element_id = control.attrs.get("id")
    labels = [
        item
        for item in elements
        if item.tag == "label" and element_id and item.attrs.get("for") == element_id
    ]
    parent = control.parent
    while parent is not None:
        if parent.tag == "label":
            labels.append(parent)
            break
        parent = parent.parent
    return labels


def referenced_text(element: Element, elements_by_id: dict[str, Element]) -> str:
    label_ids = (element.attrs.get("aria-labelledby") or "").split()
    return " ".join(
        visible_text(elements_by_id[item])
        for item in label_ids
        if item in elements_by_id
    ).strip()


def check_accessibility(source: str) -> list[str]:
    parser = ElementTreeParser()
    parser.feed(source)
    parser.close()

    errors: list[str] = []
    elements_by_id = {
        str(element.attrs["id"]): element
        for element in parser.elements
        if element.attrs.get("id")
    }

    def report(element: Element, message: str) -> None:
        errors.append(f"line {element.line}: {message}")

    for element in parser.elements:
        role = (element.attrs.get("role") or "").lower().strip()
        if role and element.tag in INTERACTIVE_TAGS and role in NON_INTERACTIVE_ROLES:
            report(
                element,
                f"interactive <{element.tag}> must not use non-interactive role={role!r}.",
            )

        if role in NATIVE_ROLE_TAGS and element.tag not in NATIVE_ROLE_TAGS[role]:
            allowed = ", ".join(sorted(NATIVE_ROLE_TAGS[role]))
            report(
                element,
                f"role={role!r} should use a native element ({allowed}).",
            )

        labels = (
            associated_labels(element, parser.elements)
            if is_form_control(element)
            else []
        )
        label_texts = [visible_text(label) for label in labels]
        label_text = " ".join(text for text in label_texts if text).strip()

        if is_form_control(element):
            has_aria_label = bool((element.attrs.get("aria-label") or "").strip())
            aria_labelledby_text = referenced_text(element, elements_by_id)
            if not label_text and not has_aria_label and not aria_labelledby_text:
                report(
                    element, "form control has no associated label or accessible name."
                )
            if labels and not label_text:
                report(element, "associated form label has no accessible text.")
            if label_text:
                explicit_name = (
                    element.attrs.get("aria-label") or ""
                ).strip() or aria_labelledby_text
                if (
                    explicit_name
                    and label_text.casefold() not in explicit_name.casefold()
                ):
                    report(
                        element,
                        "accessible name must contain the associated visible label "
                        f"{label_text!r}.",
                    )

        visible_label = visible_text(element)
        if element.tag in INTERACTIVE_TAGS and visible_label:
            aria_name = (element.attrs.get("aria-label") or "").strip()
            labelledby_name = referenced_text(element, elements_by_id)
            explicit_name = aria_name or labelledby_name
            if (
                explicit_name
                and visible_label.casefold() not in explicit_name.casefold()
            ):
                report(
                    element,
                    "accessible name must contain the visible label "
                    f"{visible_label!r}.",
                )

    for label in (item for item in parser.elements if item.tag == "label"):
        label_text = visible_text(label)
        if not label_text:
            report(label, "label must contain accessible text.")

        target_id = label.attrs.get("for")
        if target_id:
            target = elements_by_id.get(target_id)
            if target is None or not is_form_control(target):
                report(
                    label,
                    f"label for={target_id!r} is not associated with a form control.",
                )
        elif not any(is_form_control(item) for item in descendants(label)):
            report(
                label, "label must contain a form control or reference one with for."
            )

    return errors


def check_files(html_files: list[Path]) -> int:
    failed = False

    for html_file in html_files:
        try:
            source = html_file.read_text(encoding="utf-8")
            errors = check_accessibility(source)
        except OSError as error:
            print(
                f"Accessibility check failed for {html_file}: {error}",
                file=sys.stderr,
            )
            failed = True
            continue

        if errors:
            print(f"Accessibility errors in {html_file}:", file=sys.stderr)
            for error in errors:
                print(f"  {error}", file=sys.stderr)
            failed = True
        else:
            print(f"Accessibility OK: {html_file}")

    return int(failed)


def main() -> int:
    parser = argparse.ArgumentParser(
        description="Check accessible names and native semantics in generated HTML."
    )
    parser.add_argument("html_files", nargs="+", type=Path)
    args = parser.parse_args()
    return check_files(args.html_files)


if __name__ == "__main__":
    raise SystemExit(main())
