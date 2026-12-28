# Lightning screen patterns

Choose the closest native screen. Compare against a standard screen in the same org when available. A screenshot supplied by the user is the target for composition, labels and business actions. Map each region to the supported Salesforce primitive that reproduces its behavior.

## Frame and hierarchy

| User task | Composition | Details that matter |
| --- | --- | --- |
| Compare or process many records | Object home or work queue | One joined page header above a flush table. Object icon and small object label precede the selected view. Place view actions on the right, result metadata below the title, and list controls over the data. |
| Work a record | Record workspace | Reuse highlights and page actions. Give the main task, such as Activity or Feed, the wider region. Keep related context in the side region. Use the host template, typically about two thirds and one third on wide screens. |
| Inspect a record | Reference page | Give details and related records the main area. Put secondary context alongside. Use existing Details and Related tabs when present. An embedded LWC owns only its assigned region. |
| Scan a related set | Related list card | Object icon, plural title, verified count when known, relevant action or overflow. Use a small ordered preview. Keep tables flush with the card edge. A centered View All link should lead to the matching full set. |
| Complete one change | Standard action, screen action or modal | Short verb-led title, one coherent form, labels and feedback near fields, Cancel and the specific primary verb at the end. Keep important actions reachable when content scrolls. |
| Monitor work | App or Home page | Start with the actionable exception or queue. Group measures by decision, label the time range and unit, and make drill-down preserve filters. Offer a text or table alternative to a chart. |
| Move records through stages | Path or board | Use progress for a single record, columns for comparing records by stage. Support keyboard and menu alternatives to dragging. Confirm allowed transitions and required fields before committing. |

### Example composition for a Cases queue

- **Wide.** A Case icon and “Cases” sit above the view name “My Open Cases”. Put New Case at the far edge. The second row shows the result count and sort order on the left, Search this list, Refresh and Filters on the right. The first data column opens a case. The next columns explain what happened, its priority, who owns it and when it changed. Use row menus for occasional actions.
- **Narrow.** Keep the view and primary task together. Move secondary controls into overflow if space runs out. Make the subject or case number a clearly named link. Put status, priority and owner below it in a stable order. Preserve the same actions, filter state and selected record.
- **Filtered to zero.** Retain the view title, controls and filter chips. Offer Clear filters. For an empty source, offer a permitted creation action or explain when records appear. For a failed query, keep the controls, show an actionable error and provide Retry.

## Make it look native

**Spacing.** Let the host own the outer gutter. Use one layer of padding for text inside a card and none around a table that already owns its cells. Align headings, field labels, search and action baselines. Choose nearby SLDS spacing steps for related items and a larger step for section breaks. Prefer `slds-var-p-around_small` and `slds-var-m-left_small` for corresponding gaps in left-to-right layouts. Check the result for right-to-left languages. Avoid adding wrapper cards around every field, nested drop shadows, or large empty banners.

**Density and type.** Inherit the Salesforce typeface, line height and control height. Use native title slots, section headings and secondary text. Keep record identity stronger than metadata. Let record forms use `density="auto"` so they respond to Comfy, Compact and available space. Check translated labels and long names. Expose the full value of truncated text to keyboard and touch users.

**Controls.** Give a focused task one primary brand action. Standard list toolbars can use neutral actions. Use destructive variants for destructive choices. Preserve platform focus rings. Put adjacent related actions in a group, infrequent ones in a labeled menu. Avoid defaulting to icon-only actions when the verb is ambiguous.

**Icons and color.** Use `standard:case` or the correct object icon for identity, `utility:refresh` for a refresh control, and doctype icons for files. Name an icon-only button by its action. Mark visual duplicates decorative. Keep ordinary values plain. Reserve semantic emphasis for things users must notice, always with readable text. Verify contrast in supported modes, including hover, focus and disabled boundaries. Avoid arbitrary blue fills, gradient backgrounds, emoji and custom icon sets.

**Data.** Right-align comparable numbers. Format dates, currency and numbers using Salesforce locale-aware components. Preserve the currency code for multi-currency rows and keep date-only values out of timezone conversion. Use a count only for the set it describes. “Showing 5” and “5 total” are different promises.

## SLDS 2 styling order

1. Prefer the base component's public attributes, slots and variants. Base components pick up the host theme.
2. Use SLDS utilities on owned wrappers. For a missing pattern, use the documented shared SLDS blueprint and implement its interactions, semantics, keyboard flow and focus behavior.
3. If scoped CSS is necessary, target a class you own. Consume documented global hooks. Pair foreground and surface roles, and use density-aware spacing. For example, a custom summary inside a wider surface can use:

```css
.summary {
    background-color: var(--slds-g-color-surface-container-1);
    color: var(--slds-g-color-on-surface-2);
    padding-block: var(--slds-g-spacing-var-block-3);
    padding-inline: var(--slds-g-spacing-var-inline-4);
}
```

Do not redefine global hooks, override `.slds-*` selectors, dig through shadow DOM, or load a second SLDS stylesheet into Lightning Experience. Avoid legacy design tokens and dependence on `--slds-c-*` component hooks for production SLDS 2. For mixed-theme support, verify both themes and use a documented fallback where needed. Keep the org theme unchanged.

## Salesforce references

[Layouts](https://www.lightningdesignsystem.com/2e1ef8501/p/33e9af-layout) · [Cards](https://www.lightningdesignsystem.com/2e1ef8501/p/33cd77-cards) · [Display density](https://www.lightningdesignsystem.com/2e1ef8501/p/805bbe-display-density) · [Icons](https://www.lightningdesignsystem.com/2e1ef8501/p/63cc01-usage) · [Hook index](https://www.lightningdesignsystem.com/2e1ef8501/p/98b493-styling-hook-index) · [Version comparison](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css-slds1-slds2.html) · [CSS anti-patterns](https://developer.salesforce.com/docs/platform/lwc/guide/create-components-css-antipatterns.html)
