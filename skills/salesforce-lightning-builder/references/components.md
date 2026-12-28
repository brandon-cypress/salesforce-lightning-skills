# Component selection

The [base component catalog](https://developer.salesforce.com/docs/platform/lwc/guide/base-components-all.html) maps guidelines to implementations. Check the [component reference](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/components.html) for the actual attributes, slots, supported environments, status and events. An SLDS pattern name does not guarantee a matching tag.

## Structure and actions

| Intent | Native choice | Implementation cue |
| --- | --- | --- |
| Object or record header | Standard highlights panel, or SLDS page header for a custom workspace | No invented `lightning-page-header`. Use a real heading, object icon, grouped actions and a wrapping metadata row. |
| Related content | `lightning-card`, `lightning-tile` | Use title, icon-name, actions and footer. Pick either title text or a richer title slot. Add body padding only where the content needs it. |
| Responsive columns | `lightning-layout` and `lightning-layout-item` | Start with size 12 and multiple-rows. Set wider device sizes where useful. A desktop sidebar can still need a single column. |
| Separate views | `lightning-tabset`, `lightning-tab` | Keep persistent controls outside the switching region. Use scoped tabs for a subsection. Avoid nesting navigation unless tasks are independent. |
| Reveal details in place | `lightning-accordion`, `lightning-accordion-section` | Stable section names. Expand a section containing errors before focusing it. |
| One or more actions | `lightning-button`, `lightning-button-group`, `lightning-button-icon` | Give icon buttons action-specific alternative-text. Supply type="submit" explicitly for a Save inside a form. |
| Overflow | `lightning-button-menu`, `lightning-menu-item` | Handle select via event.detail.value. Use a meaningful accessible name, stable values and automatic alignment near an edge. |
| Dialog opened by a component | Extend `LightningModal` from `lightning/modal` | Use lightning-modal-body, optional header and footer, and an accessible label. Await open(), handle dismissal and restore focus to the invoker. |
| Simple confirmation | `lightning/confirm`, `lightning/alert`, `lightning/prompt` | Await the result before committing. Describe the affected record and consequence. |
| Screen action | `lightning__RecordAction` with `ScreenAction` | Let the host open the dialog. The [quick action panel](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-quick-action-panel.html) is marked Beta. Check project policy before using it. |
| Step or stage | `lightning-progress-indicator` and `lightning-progress-step` | Use type="path" only when supported. Progress display alone does not implement a record stage transition. Check release status. |

## Data and editing

| Intent | Native choice | Implementation cue |
| --- | --- | --- |
| Standard record fields | `lightning-record-form` | Use the requested fields and mode. Use layout-type only when admin-controlled layout is the requirement. |
| Editable section | `lightning-record-edit-form`, `lightning-input-field`, `lightning-messages` | Let field metadata drive picklists, requiredness and errors. For custom client validation, choose lightning-input plus UI API where needed. |
| Read-only section | `lightning-record-view-form`, `lightning-output-field` | Retain localized labels, help and field formatting. |
| Search records | `lightning-record-picker` | Choose object-api-name, supported filters and display information. Read event.detail.recordId, including null when cleared. |
| Single or multiple choices | `lightning-combobox`, `lightning-radio-group`, `lightning-checkbox-group`, `lightning-dual-listbox` | Combobox is single-select. Use the record's actual record type for picklists. Verify target mobile support. |
| Custom fields | `lightning-input`, `lightning-textarea`, `lightning-input-address` | Label every field. If label-hidden, retain the accessible label. Read checked for toggles. Clear stale custom validity before calling reportValidity(). |
| Attachments | `lightning-file-upload` | Bind the intended record, restrict accepted types, handle uploadfinished, and confirm attachment visibility. |
| Active filters | `lightning-pill`, `lightning-pill-container` | Removal updates results and count. Keep keyboard focus in the filter controls. |
| Values | `lightning-formatted-number`, `lightning-formatted-date-time`, `lightning-formatted-email`, `lightning-formatted-phone` | Use UTC for date-only ISO values. Let actual timestamps use the intended timezone. Check fraction vs percent units. |
| Feedback | `lightning-spinner`, `lightning-progress-bar`, `lightning/toast` | Scope the spinner to its region with alternative text. Persist actionable errors inline. Use toast for transient success and check host support. |

## Data-heavy screens

- For a comparable grid use [lightning-datatable](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-datatable). Set an accessible label, exact case-sensitive key-field, typed columns, and a useful first column. Hide selection when there is no selection action. Use date-local for dates, date for timestamps. Prefer standard types and row actions over custom cells.
- Implement sort, filter, pagination and counts over the same set. Expose the current sort. Reset the cursor on filter or sort changes. Prevent duplicate page loads. Maintain selection by ID and define whether Select All means this page or all results. Scope inline save errors to the affected drafts.
- For [keyboard navigation](https://developer.salesforce.com/docs/platform/lwc/guide/data-table-a11y.html), test arrow keys, Enter or Space to interact, and Escape to return. For actionable custom types, pass `tabindex={internalTabIndex}` and `data-navigation="enable"` through to the focusable control. Prefer standard cell layout.
- For phones avoid lightning-datatable. Use a semantic list with a record link, a few labeled values, and equivalent actions. If the desktop region is too narrow for meaningful comparison, use that same list there. Keep actions accessible without hover.
- For real parent-child data consider `lightning-tree-grid` or `lightning-tree` with stable keys, expansion state and an alternative for unsupported hosts. A flat status group rarely needs a tree.

## When a base component is missing

Use the [SLDS pattern library](https://www.lightningdesignsystem.com/2e1ef8501/p/355656-patterns) and [shared blueprints](https://v1.lightningdesignsystem.com/components/overview/). Keep the base controls inside the custom structure. For instance, a timeline can use semantic list items, real headings, a button with aria-expanded to reveal each detail, and standard icons and date formatting. Implement the event, keyboard behavior, focus, loading and error cases the blueprint leaves open. Never paste generated internal Salesforce DOM into the bundle.
