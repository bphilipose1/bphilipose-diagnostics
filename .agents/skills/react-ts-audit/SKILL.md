---
name: react-ts-audit
description: Perform a read-only audit of this React website when asked to review security, TypeScript and React correctness, accessibility, and dependency health across the repository.
---

# React and TypeScript audit

Audit the current checkout, including uncommitted work. Return the report in chat. Keep project files, configuration, lockfiles and installed dependencies unchanged.

## Run the project checks

From the website package root, run each command independently and capture its exit status and relevant diagnostics.

```sh
npx tsc --noEmit
npm run lint
npm audit --audit-level=moderate
```

Use the project's installed TypeScript compiler. If it is missing, record the type check as unavailable and avoid letting npx fetch a package. Check which files the effective TypeScript configuration covers and whether strict checking is enabled. Compiler help output, a missing tsconfig, and JS/JSX outside type checking are coverage gaps.

Inspect the lint script and its pre/post hooks for writes. If a command would write fixes, caches or TypeScript build information into the checkout, run it in a disposable copy of the current files with the same tooling, or report the limitation. Leave dependency installation, audit fixes and source edits to a separate task. Continue the review if any check fails or the npm registry is unavailable.

## Inspect the repository

Inventory all project files, including hidden, ignored and untracked files, public assets, build output if present, docs, configuration, scripts and lockfiles. Exclude Git internals and installed third-party dependency trees from the file walk. Review each file for applicable issues, using format-appropriate inspection for assets. List any unreadable or uninspected paths. Use searches to locate candidates, then check the surrounding code and actual usage.

- **Secrets and PII.** Look for credentials, private keys, personal records and sensitive values exposed through logs, fixtures, static assets, asset metadata or client bundles. Trace who can access a value. Distinguish intentional public portfolio details and example values from unintended disclosure. Keep matched values out of tool output and the report. Cite the field name, data type and location. For exposed credentials, recommend revocation or rotation as well as removal.
- **XSS and new-tab links.** Trace values passed to `dangerouslySetInnerHTML` and other raw HTML sinks to their source and any sanitization. Inspect links using `target="_blank"`, including shared link components, for missing `rel="noopener noreferrer"` tokens. Report the actual opener or referrer consequence in context and keep link hardening distinct from HTML injection.
- **Strict TypeScript.** Review explicit and inferred `any`, double assertions such as `as unknown as T`, non-null assertions and unchecked casts at data boundaries. Identify the missing proof and suggest a specific type, narrowing check or runtime validation. Include JS/JSX in the React review when compiler coverage is limited.
- **React correctness.** Check hook order and dependencies, stale closures, effect cleanup, state mutation and unstable list keys. Describe the render, reorder or unmount sequence that causes the defect.
- **Accessibility.** Inspect rendered semantics across shared components and pages. Check accessible names, form labels, image alternatives, keyboard operation, dialog focus management and visible focus. Flag runtime checks that remain necessary when the source is inconclusive.
- **Dependencies.** Map each direct dependency and dev dependency to usage across imports, lazy loading, CSS, npm scripts, configuration, plugins, type declarations and tooling conventions. Confirm these paths before recommending removal. For npm advisories, identify the installed version and dependency chain in the lockfile, and distinguish production exposure from development use.

## Report findings

Group confirmed findings by severity, highest first (Critical, High, Moderate, Low). Rank by impact, reachability and likelihood. Preserve the registry severity when reporting an advisory and explain any difference in local priority. Merge duplicate diagnostics that share a cause.

For each finding, give a short title, repo-relative `path:line` (1-based), redacted evidence, the concrete impact and a specific proposed fix. Use the declaration or resolved lockfile entry for dependencies. For binary assets, use the asset path and metadata field or a referencing source line. Keep uncertain candidates separate and identify the evidence needed to resolve them.

Close with the outcome of each command and any coverage gaps. Distinguish diagnostics from checks that could not run. If there are no confirmed findings, state that conclusion within the inspected scope.
