# Self-check

1. Duplicate selector "..." sonarqube(css:S4666)
2. Remove this use of the "void" operator.sonarqube(javascript:S3735)
3. Use a "for...of" loop, since the index is only used to read array elements.sonarqube(javascript:S4138)
4. Prefer `Number.parseFloat` over `parseFloat`.sonarqube(javascript:S7773)
5. Prefer `.dataset` over `getAttribute(…)`.sonarqube(javascript:S7761)
6. Extract this nested ternary operation into an independent statement.sonarqube(javascript:S3358)
7. Respect reduced-motion preferences here to avoid triggering motion sensitivity.sonarqube(css:S9440)
8. Interactive elements should not be assigned non-interactive roles.sonarqube(Web:S6843)
9. Use `<img>` or `<svg>` instead of the img role to ensure accessibility across all devices.sonarqube(Web:S6819)
10. Use `<dialog>` instead of the dialog role to ensure accessibility across all devices.sonarqube(Web:S6819)
11. Use `<address>` or `<details>` or `<fieldset>` or `<optgroup>` instead of the group role to ensure accessibility across all devices.sonarqube(Web:S6819)
12. Prefer `childNode.remove()` over `parentNode.removeChild(childNode)`.sonarqube(javascript:S7762)
13. Move function 'tape' to the outer scope.sonarqube(javascript:S7721)
14. Use `<output>` instead of the status role to ensure accessibility across all devices.sonarqube(Web:S6819)
15. Use an object spread instead of `Object.assign` eg: `{ ...foo }`.sonarqube(javascript:S6661)
16. Remove unused function '...'.sonarqube(javascript:S1481)
17. Remove the declaration of the unused '...' variable.sonarqube(javascript:S1481)
18. Use `.includes()`, rather than `.indexOf()`, when checking for existence.sonarqube(javascript:S7765)
19. Remove this "return" that does not affect the flow of execution.sonarqube(javascript:S3626)
20. Specify which properties should transition so future style changes do not animate unexpectedly.sonarqube(css:S9449)
21. The accessible name should be part of the visible label.sonarqube(Web:S7927)
22. A form label must be associated with a control and have accessible text.sonarqube(Web:S6853)

## Enforcement

The findings above are enforced for active source code and new or modified HTML documents:

| Finding                           | Preventive check                                                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| S4666 — duplicate CSS selectors   | Stylelint `no-duplicate-selectors`                                                                                                      |
| S3735, S3358, S3626, S6661, S1481 | ESLint core rules: `no-void`, `no-nested-ternary`, `no-useless-return`, `prefer-object-spread`, `no-unused-vars`                        |
| S4138, S7773, S7761, S7762, S7765 | ESLint Unicorn rules: `no-for-loop`, `prefer-number-properties`, `prefer-dom-node-dataset`, `prefer-dom-node-remove`, `prefer-includes` |
| S7721 — nested functions          | SonarJS `no-nested-functions` for scene code; the runtime's intentional state closures are exempt                                       |
| S9440, S9449                      | CSS check requires reduced-motion overrides and rejects `transition: all`                                                               |
| S6843, S6819, S7927, S6853        | HTML validation plus `check_html_a11y.py`: native semantic elements, interactive roles, visible labels and accessible-name consistency  |

Install dependencies once with `npm install` and install the Git hook with `pre-commit install`. Run `npm run lint:all` and `pre-commit run --all-files` to validate the repository manually.

GitHub Actions runs the same checks for pushes and pull requests. A failed check causes CI to fail; to make this a merge requirement, enable branch protection for `main` and require the **Static checks** status.

The findings in archived files under `Done (don't touch)/` are retained as historical reference material and are not rewritten by this change. The archive is excluded from linting, while active generator sources and new or modified HTML files are checked.
