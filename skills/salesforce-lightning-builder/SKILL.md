---
name: salesforce-lightning-builder
description: Build, refine, or review Salesforce Lightning Experience apps and Lightning Web Components (LWC) that look and behave like native Salesforce. Use for SLDS 2 / Cosmos layouts, record pages, related lists, work queues, dashboards, screen actions, responsive forms, and the Lightning Data Service or Apex controllers behind them. Also use for explicit Salesforce-style prototypes and visual fixes to existing Lightning UI.
---

# Salesforce Lightning Builder

Start from the Salesforce screen a user would expect for this job. Preserve the user's workflow and data contract. When asked to build, implement the working experience in the project.

## Choose the surface

1. Inspect the brief, any screenshot, the closest existing page, `sfdx-project.json`, neighboring bundles, metadata, tests, and supported API versions. Identify the user, primary task, host region, form factors, and state after the main action. Ask only when a missing fact changes implementation materially.
2. For a new Salesforce app, default to native Lightning Experience and SLDS 2. Use standard App Builder components, list views, actions and forms where they cover the task. Build custom LWC for the gap. Preserve the requested framework for an external prototype. Never ship a static mockup in place of a requested LWC.
3. Read [Lightning screen patterns](references/design.md) before laying out the screen. For each region choose a pattern, a native component and the one reason, if any, that custom markup is necessary. Match the requested theme and density. Use the [component guide](references/components.md) to check implementation choices.

## Build the experience

- Let Salesforce supply the shell, navigation, record highlights and modal frame it already owns. Keep embedded content aligned with neighboring regions. Put the record identity and common task first. Keep high-volume lists compact and scannable.
- Start with documented `lightning-*` components, variants and slots, then SLDS utilities. Use shared blueprints and semantic global hooks on your own markup for genuine gaps. Avoid guessed classes, component internals, hard-coded brand palettes and component-hook dependencies in SLDS 2.
- For a Salesforce implementation, follow [LWC and app assembly](references/lwc.md). Connect real actions and record navigation. Handle initial loading, no results, restricted access, errors, saving and recovery where applicable. Keep edited data on failure. Design for the actual region width and keyboard path.
- Use record forms or LDS first. For multi-object reads, transactions, or server logic read [data and Apex](references/apex.md). Treat the client as untrusted. Match the target schema and implement tests with the code.
- Adapt only relevant starter files. [Open Opportunities](assets/force-app/main/default/lwc/openOpportunities) pairs a responsive Account card with [Apex and tests](assets/force-app/main/default/classes). [Edit Contact Details](assets/force-app/main/default/lwc/editContactDetails) is a desktop LDS screen action using the Beta quick action panel. The [sample access metadata](assets/force-app/main/default/permissionsets) only grants controller entry. Sample API 65.0 is illustrative. Do not change existing project versions or deploy samples wholesale.

## Review the result

Use [verification and visual comparison](references/verification.md) before delivery. Compare the rendered screen with its Salesforce counterpart at matching width, theme, density and data volume. Fix differences and recheck. Use the [Cosmos case list](assets/visual-reference.html) for wide and narrow list composition and [identifier lookup](scripts/slds.mjs) to verify exact class, icon and hook names. These tools are optional and run locally.

Report what was built, where it fits, how to reach it, and which tests and visual states were actually verified. Distinguish local results, org validation, deployment, assignments and page activation. Use an org only when authorized for the requested operation and target. Never infer deployment permission from an authenticated CLI.

Primary references are [Salesforce Lightning Design System 2](https://www.lightningdesignsystem.com/2e1ef8501/p/85bd85-lightning-design-system-2), the [LWC Developer Guide](https://developer.salesforce.com/docs/platform/lwc/overview), the [Component Reference](https://developer.salesforce.com/docs/platform/lightning-component-reference/guide/components.html) and the [Apex Developer Guide](https://developer.salesforce.com/docs/atlas.en-us.apexcode.meta/apexcode/). Check current support for release-sensitive details.
