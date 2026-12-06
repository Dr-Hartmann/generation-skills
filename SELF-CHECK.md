# Self-check

1. Duplicate selector "#mReset", first used at line 350 sonarqube(css:S4666)
2. Duplicate selector "#mSpeed", first used at line 287 sonarqube(css:S4666)
3. Duplicate selector "#modal", first used at line 153 sonarqube(css:S4666)
4. Duplicate selector "html", first used at line 47 sonarqube(css:S4666)
5. Duplicate selector "body", first used at line 53 sonarqube(css:S4666)
6. Duplicate selector "#ambient", first used at line 71 sonarqube(css:S4666)
7. Duplicate selector ":root", first used at line 10 sonarqube(css:S4666)
8. Remove this use of the "void" operator. sonarqube(javascript:S3735)
9. Use a "for...of" loop, since the index is only used to read array elements. sonarqube(javascript:S4138)
10. Prefer `.dataset` over `getAttribute(…)`. sonarqube(javascript:S7761)
11. Extract this nested ternary operation into an independent statement. sonarqube(javascript:S3358)
12. Handle this exception, don't catch it at all, or explain in a comment why it is ignored. sonarqube(javascript:S2486)
13. Prefer `childNode.remove()` over `parentNode.removeChild(childNode)`. sonarqube(javascript:S7762)
14. Move function 'tape' to the outer scope. sonarqube(javascript:S7721)
15. Remove unused function '...'. sonarqube(javascript:S1481)
16. Remove the declaration of the unused '...' variable. sonarqube(javascript:S1481)
17. Remove this `return` that does not affect the flow of execution. sonarqube(javascript:S3626)
18. Specify which properties should transition so future style changes do not animate unexpectedly. sonarqube(css:S9449)
19. The accessible name should be part of the visible label. sonarqube(Web:S7927)
20. A form label must be associated with a control and have accessible text. sonarqube(Web:S6853)
21. Use `.includes()`, rather than `.indexOf()`, when checking for existence. sonarqube(javascript:S7765) Non-compliant code example ```js if (array.indexOf('foo') !== -1) { // Noncompliant // element found } if (string.lastIndexOf('bar') >= 0) { // Noncompliant // element found }``` Compliant code example ```js if (array.includes('foo')) { // element found } if (string.includes('bar')) { // element found }```
22. Prefer default parameters over reassignment.sonarqube(javascript:S7760) Non-compliant code example ```js function setWidth(width) { width = width || 100;  // Problem: width=0 becomes 100   // ... } setWidth(0);  // Unexpectedly uses 100 instead of 0``` Compliant code example ```js function setWidth(width = 100) { // width=0 stays 0, only undefined becomes 100 } setWidth(0);     // Correctly uses 0 setWidth();      // Uses default 100```
23. Prefer `Math.min()` to simplify ternary expressions. sonarqube(javascript:S7766) Non-compliant code example ```js const clampedHeight = height > 50 ? 50 : height; // Noncompliant const limitedWidth = width >= 100 ? 100 : width; // Noncompliant``` Compliant code example ```js const clampedHeight = Math.min(height, 50); const limitedWidth = Math.min(width, 100);```
24. Prefer `Number.parseFloat` over `parseFloat`. sonarqube(javascript:S7773) Non-compliant code example ```js const num1 = parseInt('42', 10); // Noncompliant const num2 = parseFloat('3.14'); // Noncompliant``` Compliant code example ```js const num1 = Number.parseInt('42', 10); const num2 = Number.parseFloat('3.14');```
25. Use an object spread instead of `Object.assign`. sonarqube(javascript:S6661) The object spread syntax improves clarity when you’re modifying an object, as demonstrated in this example: foo = { bar: 42, …​baz }. Additionally, it provides a more concise way to perform a shallow clone. Instead of using foo = Object.assign({}, bar), you can simply write foo = { …​bar }. ```js const a = Object.assign({}, foo); // Noncompliant: Use spread syntax to clone or merge objects const b = Object.assign({}, foo, bar); // Noncompliant: Use spread syntax to clone or merge objects const c = Object.assign({foo: 123}, bar); // Noncompliant: Use spread syntax to clone or merge objects const d = Object.assign({}); // Noncompliant: Use spread syntax to clone or merge objects``` To fix the code replace Object.assign() with a spread syntax. ```js const a = {...foo}; const b = {...foo, ...bar}; const c = {foo: 123, ...bar}; const d = {};```
26. Interactive elements should not be assigned non-interactive roles. sonarqube(Web:S6843). Use `<img>` or `<svg>` instead of the img role to ensure accessibility across all devices. sonarqube(Web:S6819). Ensure that interactive DOM elements are not given non-interactive ARIA roles. Use `<address>` or `<details>` or `<fieldset>` or `<optgroup>` instead of the group role to ensure accessibility across all devices. Use `<output>` instead of the status role to ensure accessibility across all devices. Use `<dialog>` instead of the dialog role to ensure accessibility across all devices. sonarqube(Web:S6819) Noncompliant code example ```html<button role="article">Click me!</button> <!-- Noncompliant; "button" is interactive, but "article" isn't -->```. Compliant solution ```html<button role="button">Click me!</button>```
27. Respect reduced-motion preferences here to avoid triggering motion sensitivity. sonarqube(css:S9440). Noncompliant code example: Keep the hover transform outside the media query and guard the transition so all users receive the intended final state. ```css.panel { transition: transform 400ms; /* Noncompliant */ } .panel:hover {   transform: translateX(1rem); }```. Compliant solution ```css .panel:hover { transform: translateX(1rem); } @media (prefers-reduced-motion: no-preference) { .panel { transition: transform 400ms; } }```

## Enforcement

| Finding | Preventive check |
| --- | --- |
| S4666 — duplicate CSS selectors | Stylelint `no-duplicate-selectors` for all `**/*.css` files. |
| S3735, S3358, S3626, S6661, S1481 | ESLint core rules: `no-void`, `no-nested-ternary`, `no-useless-return`, `prefer-object-spread`, `no-unused-vars`. |
| S4138, S7773, S7761, S7762, S7765 | ESLint Unicorn rules: `no-for-loop`, `prefer-number-properties`, `prefer-dom-node-dataset`, `prefer-dom-node-remove`, `prefer-includes`. |
| S7721 — nested functions | SonarJS `no-nested-functions` runs as a warning across all JavaScript files. |
| S9440, S9449 | The v2 stylesheet has regression coverage for reduced-motion overrides; Stylelint rejects `transition: all`. |
| S6843, S6819, S7927, S6853 | `html-validate` and `src/v2/app-generator/scripts/check_html_a11y.py` validate semantic elements, interactive roles, visible labels, and accessible names. |

Install dependencies with `npm install`, Python tooling with `python -m pip install --upgrade pre-commit ruff`, and the Git hook with `pre-commit install`. The JSON source-of-truth for linter rules and file patterns is `tooling.json`. Run `npm run lint:all` and `pre-commit run --all-files` to validate the repository manually.

GitHub Actions runs the checks on pushes and human pull requests. The completed HTML deliverables remain retained artifacts and are excluded from automatic formatting; source linters select files by extension rather than by individual file path.
