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
21. Use `.includes()`, rather than `.indexOf()`, when checking for existence. sonarqube(javascript:S7765) Non-compliant code example `js if (array.indexOf('foo') !== -1) { // Noncompliant // element found } if (string.lastIndexOf('bar') >= 0) { // Noncompliant // element found }`. Compliant code example `js if (array.includes('foo')) { // element found } if (string.includes('bar')) { // element found }`
22. Prefer default parameters over reassignment.sonarqube(javascript:S7760) Non-compliant code example `js function setWidth(width) { width = width || 100; // width=0 becomes 100 // ... } setWidth(0); // Unexpectedly uses 100 instead of 0`. Compliant solution `js function setWidth(width = 100) { // width=0 stays 0, only undefined becomes 100 } setWidth(0); // Correctly uses 0 setWidth(); // Uses default 100`
23. Prefer `Math.min()` to simplify ternary expressions. sonarqube(javascript:S7766)
24. Prefer `Number.parseFloat` over `parseFloat`. sonarqube(javascript:S7773)
25. Use an object spread instead of `Object.assign`. sonarqube(javascript:S6661)
26. Interactive elements should not be assigned non-interactive roles. sonarqube(Web:S6843, Web:S6819)
27. Respect reduced-motion preferences here to avoid triggering motion sensitivity. sonarqube(css:S9440).

## Enforcement

| Finding                           | Preventive check                                                                                                                                                        |
| --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| S4666 — duplicate CSS selectors   | Stylelint `no-duplicate-selectors` for all `**/*.css` files.                                                                                                            |
| S3735, S3358, S3626, S6661, S1481 | ESLint core rules: `no-void`, `no-nested-ternary`, `no-useless-return`, `prefer-object-spread`, `no-unused-vars`.                                                       |
| S4138, S7773, S7761, S7762, S7765 | ESLint Unicorn rules: `no-for-loop`, `prefer-number-properties`, `prefer-dom-node-dataset`, `prefer-dom-node-remove`, `prefer-includes`.                                |
| S7721 — nested functions          | SonarJS `no-nested-functions` runs as a warning across all JavaScript files.                                                                                            |
| S9440, S9449                      | The v2 stylesheet has regression coverage for reduced-motion overrides; Stylelint rejects `transition: all`.                                                            |
| S6843, S6819, S7927, S6853        | Shared controls use semantic HTML and accessible names; verify focus, labels, and keyboard behavior during browser review. No custom HTML accessibility checker is run. |

Install dependencies with `npm install`, Python tooling with `python -m pip install --upgrade pre-commit ruff`, and the Git hook with `pre-commit install`. The JSON source of truth for linter rules, Ruff formatting, and file patterns is `tooling.json`. Run `npm run lint:all` and `pre-commit run --all-files` to validate the repository manually.

GitHub Actions runs the checks on pushes and human pull requests. Completed HTML deliverables remain retained artifacts and are excluded from automatic source linting; source linters select files by extension rather than by individual file path.
