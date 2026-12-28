# Verify the Lightning experience

## Compare the rendered result

Use a standard Salesforce page or a supplied screenshot at the same zoom, theme, density, region width and data volume. With an authorized target, use [Live Preview](https://developer.salesforce.com/docs/platform/lwc/guide/get-started-test-components.html) or a suitable test org. A single component preview can miss parent layout, permissions and host actions. Without a renderer, perform a structural review and identify the visual checks still open.

| Check | Look for | Correct the cause |
| --- | --- | --- |
| Silhouette | Duplicate header, gratuitous card layers, excess vertical space above the first record | Remove wrappers before changing font sizes or margins. Let the host own its frame. |
| Alignment | Misaligned icon and title, double gutters, table set inside extra padding, actions on a different baseline | Use component slots, one grid and consistent SLDS spacing. |
| Visual hierarchy | Every action blue, badges on every value, decorative charts displacing work | Emphasize the task and record identity. Match neighboring primary and overflow actions. |
| Density | Test Comfy and Compact, realistic long labels and numbers, and a missing optional value | Use density-aware forms and spacing. Inspect wrapping, ellipses and how to reach the full value. |
| Responsive behavior | Wide desktop, narrow App Builder column, phone if supported, 200% zoom and both sides of breakpoints | Check the rightmost action, last row menu, popovers, scroll areas, sticky footer and browser overflow. Maintain an equivalent task path. |
| Accessibility | Heading order, visible focus, names, contrast, Tab and Shift+Tab, Enter, Escape and focus return | Test with keyboard and screen reader where available. Announce status changes and errors without stealing focus. Never rely on color or hover alone. |
| State transitions | Loading, slow request, zero, filtered zero, many results, denied, save error, success and refresh error | Exercise retry, double click and record switch. Check for stale records, lost input and duplicate writes. |

Re-render after changes. Capture evidence without customer records or identifiers. For a visual review, report the location, observed mismatch and specific correction. For a build, make the correction and test again.

## Local SLDS tools

Use installed project tools where available. The [Salesforce SLDS Linter](https://developer.salesforce.com/docs/platform/slds-linter/guide/get-started-intro.html) can check a single bundle. Replace the path with the changed source. Review the results before applying any fixes.

```sh
npx @salesforce-ux/slds-linter lint force-app/main/default/lwc/openOpportunities
```

For a class, icon or hook name, run the optional [lookup](../scripts/slds.mjs) from a directory with `@salesforce-ux/sds-metadata` installed. The script reads local JSON. It does not check whether a component supports a given attribute or variant. Confirm those in the component reference. If offline without the package, use available official references and report uncertain names.

The [visual reference](../assets/visual-reference.html) is a static, noninteractive Cases list using the real SLDS 2 Cosmos stylesheet and SLDS icon sprites. Use it to compare shape and spacing. Implement production interactions with native LWC controls. To run both tools in isolation on macOS or Linux, start in the installed skill folder. Use the project's package policy for downloads. No credentials or org are required.

```sh
SKILL_DIR="$PWD"
PREVIEW_DIR="$(mktemp -d)"
cp "$SKILL_DIR/assets/visual-reference.html" "$PREVIEW_DIR/index.html"
cd "$PREVIEW_DIR"
npm install --ignore-scripts --no-audit --no-fund --no-save \
  @salesforce-ux/sds-metadata@2.264.1 \
  @salesforce-ux/design-system-2@2.264.2 \
  @salesforce-ux/design-system@2.264.3
node "$SKILL_DIR/scripts/slds.mjs" find utility:filter
node "$SKILL_DIR/scripts/slds.mjs" check standard:case slds-page-header --slds-g-color-on-surface-2
python3 -m http.server 8000 --bind 127.0.0.1
```

Open [the local reference](http://127.0.0.1:8000/) and resize it. Stop the server when done. The pinned packages reproduce the sample. Prefer release-matched metadata for live work. Lookup returns 0 for matches, 1 for missing or deprecated identifiers or a component hook, and 2 for setup or usage errors.

## Behavior and release evidence

The sample [Salesforce project](../assets/sfdx-project.json) includes a [.forceignore](../assets/.forceignore). Preserve the target project’s settings and ensure Jest files are excluded from deployment. Check the converted package for test JavaScript before sending metadata to an org.

- Run the repository's lint and [LWC Jest tests](https://developer.salesforce.com/docs/platform/lwc/guide/testing). Assert public behavior, wire configuration, events, error recovery and navigation. Jest stubs cannot verify Salesforce styling, sharing or live base component interactions.
- For a server change run Apex tests and inspect access with a representative non-admin when an authorized org is available. Validate only the intended component set and dependencies. Confirm the explicit target and test selection. Local syntax checks do not compile Apex against the org.
- For the examples, place Open Opportunities on an Account record page. Check controller access, record sharing, Opportunity fields, five-row ordering and navigation. Create a Contact screen action pointing to Edit Contact Details and verify late record context, validation, cancel and save. The panel is Beta. Verify that the target permits its use.
- After a requested release verify the active page assignment, permission set, app navigation, actual saved record after reload and failure path. State any remaining manual placement or validation precisely.
