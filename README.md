# Salesforce Lightning Builder

Build Salesforce apps that fit the screen your users already work in. This agent skill helps a coding assistant choose the right Lightning page, implement it in Lightning Web Components, and verify the result against Salesforce Lightning Design System 2.

## Install

From the project where you want to use the skill, run the [skills.sh CLI](https://www.skills.sh/docs):

```sh
npx skills add brandon-cypress/salesforce-lightning-skills --skill salesforce-lightning-builder
```

Select your coding assistant when prompted. To target Codex or Claude Code directly, append `-a codex` or `-a claude-code`. The skill contains instructions and reusable source files. Installing it does not connect to Salesforce or deploy metadata.

## Try it

> Build a Cases workspace for a service console. Match a standard Salesforce list view in SLDS 2. Add search, owner filters, record navigation and a narrow layout. Keep filters when returning from a case. Include loading, empty and error states and Jest tests.

> Review this record page screenshot and the existing LWC. Make the related list feel native to Salesforce. Fix the header, gutters, action placement, density and keyboard behavior. Preserve the existing Apex contract.

> Create a screen action to edit two Contact fields with Lightning Data Service. Preserve input on validation failure, prevent duplicate saves and close only on success or cancellation.

In Codex you can start a prompt with `$salesforce-lightning-builder`. Include a screenshot, target object and form factors if you have them. Use fictional or redacted records.

## What you get

| Need | Included resource |
| --- | --- |
| Choose the right page layout and controls | [Screen patterns](skills/salesforce-lightning-builder/references/design.md) and [component guide](skills/salesforce-lightning-builder/references/components.md) |
| Build a full app or page region | [LWC assembly guide](skills/salesforce-lightning-builder/references/lwc.md) and [data and Apex guide](skills/salesforce-lightning-builder/references/apex.md) |
| Compare desktop and phone layouts | [Local Cosmos preview and verification steps](skills/salesforce-lightning-builder/references/verification.md) with a static Cases reference and an optional SLDS identifier lookup |
| Start a related-list card | [Open Opportunities](skills/salesforce-lightning-builder/assets/force-app/main/default/lwc/openOpportunities), a responsive Account card with a [bounded Apex query and tests](skills/salesforce-lightning-builder/assets/force-app/main/default/classes) |
| Start a record edit action | [Edit Contact Details](skills/salesforce-lightning-builder/assets/force-app/main/default/lwc/editContactDetails), a desktop screen action with LDS and Jest tests using the [Beta quick action panel](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/lightning-quick-action-panel.html) |

The [skill instructions](skills/salesforce-lightning-builder/SKILL.md) work without a Salesforce login. Adapt the samples to your project and verify permissions, page placement and visual behavior in your own environment. The examples use API 65.0. The optional local preview loads Salesforce styles and icons from separately installed packages.

## Run the examples locally

From the root of a checkout, use a temporary project for the included Jest tests, SLDS lint and optional Salesforce CLI conversion. These commands need Node.js and npm. The last command uses the Salesforce CLI and writes local metadata files.

```sh
TEST_DIR="$(mktemp -d)"
cp -R skills/salesforce-lightning-builder/assets/. "$TEST_DIR/"
cd "$TEST_DIR"
npm install --no-save --ignore-scripts --no-audit --no-fund @salesforce/sfdx-lwc-jest@8.0.2 @salesforce-ux/slds-linter@2.0.0
npx sfdx-lwc-jest -- --runInBand
npx slds-linter lint force-app/main/default/lwc
sf project convert source --root-dir force-app --output-dir converted
```

Keep the Jest files out of deployments. The sample project includes a `.forceignore` for this purpose. Merge relevant patterns into an existing project without overwriting its settings. Salesforce org testing is still required for Apex, permissions and final rendering.

Independent community project. Salesforce does not sponsor or endorse this skill. See [SLDS 2](https://www.lightningdesignsystem.com/2e1ef8501/p/85bd85-lightning-design-system-2), [Lightning Web Components](https://developer.salesforce.com/docs/platform/lwc/overview) and [Salesforce's Apex security guide](https://developer.salesforce.com/docs/platform/lwc/guide/apex-security.html) for platform guidance.
