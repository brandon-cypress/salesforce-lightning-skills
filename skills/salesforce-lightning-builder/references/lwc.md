# From Lightning screen to working app

## Place the feature

| Surface | Metadata and context | Verification |
| --- | --- | --- |
| Record region | `lightning__RecordPage`, targetConfig with supported objects and form factors. Declare `@api recordId` and objectApiName as needed. Pass context to children. | Switch between records without a full reload. Check the same component in a side region. |
| App page | `lightning__AppPage`, typed design properties that match public JS properties. Provide a default view or selection. | Open without a record ID. Check activation and navigation for the intended user. |
| Custom tab | `lightning__Tab` plus a CustomTab and app navigation entry. Omit property and supportedFormFactor tags for this target. | Navigate directly and through the app. Verify visibility with the intended permission set. |
| Home | `lightning__HomePage` supports Large. Use current user or explicit filters. | Check the assigned app and profile and a user with zero results. |
| Record quick action | `lightning__RecordAction`, ScreenAction for a dialog, Action with public invoke() for a headless action. Create the object action and place it in the appropriate layout or dynamic actions. | Check actual desktop record-page launch. Standard LWC quick actions are unavailable in the Salesforce mobile app. Provide another supported surface for the mobile task. |
| Flow screen | `lightning__FlowScreen` with typed properties and input/output roles | Report changes with FlowAttributeChangeEvent. Validate on navigation and preserve input on return. |

For a **whole app**, trace one route from app launch to successful work, including no data and no access. Reuse existing navigation. For a new app, plan the smallest necessary CustomApplication, standard or custom tabs, FlexiPages, record actions, LWC bundles, permissions and tests. Inspect existing metadata before composing it. Keep object names, namespace, API versions and app navigation order coherent. If placement is an admin step, state the exact App Builder target, object, region, action and audience. Exposing a bundle alone does not place it on a page.

For **console navigation**, preserve the workspace. Use PageReferences and `NavigationMixin.Navigate` or `GenerateUrl` for record links. Use the supported workspace API only after checking console context. Avoid hard-coded instance hosts, DOM routing and full-page redirects. For Experience Cloud and LWR, verify that the chosen modules and targets work in the actual host.

## Bundle contract

- Use the project's default package directory and casing. A `caseQueue` UI bundle contains `caseQueue.html`, `caseQueue.js`, `caseQueue.js-meta.xml`, optional scoped CSS, and `__tests__/caseQueue.test.js`. Its tag is `c-case-queue`. Expose only host components. Match metadata properties to `@api`, including types and defaults.
- Keep the container responsible for query state, selected IDs, authorization-sensitive actions and refresh. Children receive immutable inputs and dispatch narrowly scoped events with a primitive ID or a copied payload. Avoid mutating a wire result, public input or shared object. Use stable record keys, `lwc:if` branches and getters for derived values.
- A wide monitor can host a narrow panel. Use `@api flexipageRegionWidth` (SMALL, MEDIUM, LARGE) for App Builder regions and `@salesforce/client/formFactor` (Small, Medium, Large) for device-specific restrictions. Use content-driven wrapping for resize and zoom. Do not rely only on viewport breakpoints.
- A screen action may receive recordId after connectedCallback. Use a reactive wire, getter/setter or conditional template. Gate edit forms on the ID so an update cannot become a create. In a record-edit-form place submit and cancel controls inside the form. Close via CloseActionScreenEvent after success or cancellation. The host X can bypass cancel logic.
- For translated applications use custom labels for authored text, field metadata for field names, and Salesforce formatters for values. Check record types, restricted picklists, required fields and validation messages.

## Related contacts without a controller

For an Account record region, first check whether the standard related list supports the task. When the layout needs a custom presentation, use the [related list wire](https://developer.salesforce.com/docs/platform/lwc/guide/reference-wire-adapters-get-related-list-records.html). Verify the child relationship name and available fields for the target. This fragment belongs in the LWC JavaScript module.

```js
import { LightningElement, api, wire } from 'lwc';
import { getRelatedListRecords } from 'lightning/uiRelatedListApi';

export default class AccountContacts extends LightningElement {
    @api recordId;

    @wire(getRelatedListRecords, {
        parentRecordId: '$recordId',
        relatedListId: 'Contacts',
        fields: ['Contact.Id', 'Contact.Name'],
        optionalFields: ['Contact.Phone'],
        pageSize: 5
    })
    contacts;

    get rows() {
        return this.contacts.data?.records.map(({ id, fields }) => ({
            Id: id,
            Name: fields.Name.value,
            Phone: fields.Phone?.value,
            hasPhoneField: fields.Phone !== undefined
        })) ?? [];
    }
}
```

Branch on contacts.error and unresolved data before showing an empty list. Use the same rows for the table and stacked list. An omitted field differs from an accessible blank field. Check update access separately. For a one-field edit, open an inline lightning-record-edit-form bound to the selected **Contact** ID and Contact.Phone. Include lightning-messages, Save and Cancel inside the form. No quick action panel is needed. On success reconcile the returned field or use the updated LDS record, then restore focus. Check list membership again if the edit affects filtering. Reserve refreshApex for Apex wires.

## Behavior before polish

1. Start with a visible initial state. Never flash the empty state while a wire is unresolved. On context change clear old results and drafts. For imperative searches debounce typing and discard stale responses using a request sequence or context key.
2. Preserve filters, sort and scroll where possible. Use pagination with stable tie-breaking. Make filter removal reversible. An empty filtered result needs a way back.
3. Validate, prevent double submission, and keep input on a failed write. Place the actionable error beside its field or region. Return focus to the invalid input or error summary. Distinguish a failed save from a successful save followed by a refresh failure.
4. Reconcile the changed data and focus. Restore focus after closing or removing a row. Clean up timers, observers and external subscriptions on disconnect. Avoid initiating repeated requests in renderedCallback.

## Salesforce references

[App Builder](https://developer.salesforce.com/docs/platform/lwc/guide/use-config-for-app-builder.html) · [Custom tabs](https://developer.salesforce.com/docs/platform/lwc/guide/use-config-custom-tab.html) · [Form factors](https://developer.salesforce.com/docs/platform/lwc/guide/use-config-form-factors.html) · [Region width](https://developer.salesforce.com/docs/platform/lwc/guide/use-width-aware.html) · [Screen actions](https://developer.salesforce.com/docs/platform/lwc/guide/use-quick-actions-screen.html) · [Quick action support](https://developer.salesforce.com/docs/platform/lwc/guide/use-quick-actions.html) · [Navigation](https://developer.salesforce.com/docs/platform/lwc/guide/use-navigate-basic.html) · [Flow screen behavior](https://developer.salesforce.com/docs/platform/lwc/guide/use-best-practices-reactivity.html)
