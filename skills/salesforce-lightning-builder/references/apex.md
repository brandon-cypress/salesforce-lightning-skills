# Salesforce data and Apex

## Choose the smallest supported data path

| Requirement | Start with | Refresh after a change |
| --- | --- | --- |
| Display or edit supported record fields | LDS record forms, imported schema and field metadata | Handle success and error events. LDS manages its cache. |
| Custom UI for a record or related list | UI API adapters such as getRecord and getRelatedListRecords, or createRecord / updateRecord / deleteRecord | Use the updated record and related wire results. Check list membership separately. |
| Combined, filtered or paginated reads | `lightning/graphql` where supported. Request only needed fields and pageInfo. Check plural errors and possible partial data. | Retain the wire result and await its refresh() when membership or sorting may have changed. Check offline support separately. |
| Shared server rules, unsupported objects, or an atomic multi-record change | A narrow Apex method. Separate read and write contracts. | Refresh an Apex wire with its full result, re-run an imperative read, and notify LDS of changed records that it also consumes. |

Use an imperative call for a user-initiated mutation. Independent updateRecord calls are separate transactions. A failed Promise.all cannot undo earlier successes. For a single atomic operation validate all rows before DML, use an all-or-none transaction and propagate failures. If partial success is intentional, return per-ID outcomes, retain failed drafts and show which records were saved.

## Apex contract

1. Inspect object and field API names, field types, record types, picklist values, sharing, expected volume and class API version. Never invent required fields, IDs or entitlement. Use a top-level public class with explicit `with sharing` and `public static @AuraEnabled` methods. Avoid overloads. Expose only needed fields, through top-level DTOs with annotated properties where appropriate. Apex inner classes are unsupported as LWC method arguments and return values.
2. Use `@AuraEnabled(cacheable=true)` for wired, read-only methods. Pass named parameters as plain objects matching Apex names. An undefined wire parameter suppresses the call, while null still invokes it. Do not serialize a JavaScript Map. Treat wire data as immutable.
3. Enforce class access, record sharing, object CRUD and field permissions separately. Use explicit `WITH USER_MODE` queries and user-mode DML, such as `update as user changes;`, on supported versions. Sharing alone covers records. Database defaults differ across versions, including the API 67.0 boundary. For graceful field omission, design the read deliberately, use Security.stripInaccessible where applicable and inspect removed fields. A rejected query cannot be sanitized after it throws.
4. Validate IDs, parent scope, allowed transitions, input length and row limits on the server. Requery the permitted set, check membership, and construct fresh write records from allowed fields. Treat client-supplied sObjects and filter parameters as untrusted. Bind values in SOQL. Allowlist field names and sort direction for dynamic queries.
5. Query once for a collection using sets and maps. Avoid SOQL and DML inside loops. Bound responses, use deterministic ordering with an Id tie-breaker, and page large sets with a stable cursor. Plan for concurrent edits, retry safety and governor limits. Handle expected failures with useful, sanitized messages. Keep traces, query text, credentials and restricted fields out of the UI.

### Refresh example

Assume a successful imperative Apex save returned the committed record IDs. Keep the wire result passed into the decorated handler, including its metadata. For views that consume both data sources:

```js
import { refreshApex } from '@salesforce/apex';
import { notifyRecordUpdateAvailable } from 'lightning/uiRecordApi';

async function reconcile(changedIds, wiredList) {
    const records = [...new Set(changedIds)].map(recordId => ({ recordId }));
    await Promise.all([
        refreshApex(wiredList),
        notifyRecordUpdateAvailable(records)
    ]);
}
```

If reconciliation fails after the write, tell the user the save succeeded and offer to reload. Retrying the write can duplicate work. Skip refresh paths the page does not use.

## Tests and permissions

- Include .cls-meta.xml files. Keep class access minimal. The bundled permission set grants only the controller. The user also needs appropriate object, field and record access. Do not grant administrator privileges to make a test pass.
- Use isolated test data, org-supported picklists and Test.startTest / Test.stopTest around the behavior. Assert selected IDs, order, limits, wrong-parent exclusion, null input, empty data and post-DML state. Include failure, bulk, duplicate and rollback cases for writes.
- Test under realistic positive and restricted principals with System.runAs and user-mode operations. Verify actual class access through the intended user experience as well. A direct Apex test invocation alone cannot demonstrate UI class permission.
- The sample [controller](../assets/force-app/main/default/classes/OpenOpportunitiesController.cls) illustrates an existing Apex contract with deterministic ordering. Evaluate LDS or GraphQL first for a new read. Adapt its test data to custom validation rules in the target org.

[Data guidelines](https://developer.salesforce.com/docs/platform/lwc/guide/data-guidelines.html) · [GraphQL](https://developer.salesforce.com/docs/platform/lwc/guide/reference-graphql-intro.html) · [Expose Apex](https://developer.salesforce.com/docs/platform/lwc/guide/apex-expose-method.html) · [Wire Apex](https://developer.salesforce.com/docs/platform/lwc/guide/apex-wire-method.html) · [Secure Apex](https://developer.salesforce.com/docs/platform/lwc/guide/apex-security.html) · [Cache refresh](https://developer.salesforce.com/docs/platform/lwc/guide/apex-result-caching.html) · [Notify LDS](https://developer.salesforce.com/docs/platform/lwc/guide/reference-notify-record-update.html) · [Permission tests](https://trailhead.salesforce.com/content/learn/modules/apex-testing-write-unit-tests/create-specialized-tests)
