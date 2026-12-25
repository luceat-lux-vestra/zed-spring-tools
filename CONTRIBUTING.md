# Contributing

Thanks for helping build Spring tooling for Zed. This repository has an
installable extension whose capability parity with VS Code Spring Tools is
tracked row by row. Headless integration evidence now runs across the maintained
desktop architecture/JDK matrix, while Zed desktop + official Java extension
end-to-end claims remain bounded by the exact runtime evidence recorded for each
capability.

## Before proposing a change

Read `AGENTS.md`, the accepted decisions in `docs/decisions/`, and the
maintained authority for the work you are changing. `docs/implementation-plan.md`
is a historical M1-M6 milestone record, not the current roadmap. Current
capability/support truth lives in the capability inventory, compatibility and
limitations documents; release work is owned by Epic #108 and the current
release gate. D007 is the current runtime publishing boundary: it supersedes
the private cross-extension Java-coordination portions of D002/D003/D004/D006,
#159 is closed, and the retired sibling-workdir/proxy/bridge transport must not
be reintroduced without a new recorded decision.

Keep a contribution to one investigation, experiment, decision, or reviewed
implementation slice. Open an issue before broad architecture, packaging,
runtime-download, or capability-scope work so its evidence and exit criteria can
be agreed first.

## How much process applies to you

This repository keeps a heavy evidence discipline, but not all of it lands on
every contribution. Three tiers decide how much applies, and which tier a rule
sits in depends on the rule's nature, not on who you are.

**Rules that apply to everything, with no exceptions.** These are what the
project *is*, not house style:

- Never present an inference as a confirmed fact.
- State the exact host tuple for any runtime observation. Without it the
  observation cannot be reused, because behaviour is not portable across tuples.
- Leave untested platforms and capabilities labeled `untested`. Never claim
  support you have not observed.
- Pin external inputs by version and checksum; never treat an unpinned `latest`
  download as evidence.
- Preserve failed observations. Do not rewrite a failed result as a success.

The issue and pull-request templates ask for these directly, so following the
template is usually enough.

**Rules that are the maintainer's job, not a barrier to entry.** Commit-message
form, one-scope-per-change, and document structure matter for `main`'s history,
but you do not have to get them right to contribute. A branch merges by squash
when its intermediate commits are not worth keeping, so a messy branch with a
correct change is welcome; the final commit body gets written at merge.

**Rules that apply only to evidence-bearing work.** If you are writing a research
document, a spike, or a decision, the sections below apply in full. A typo fix, a
small bug fix, or a documentation correction does not need a spike plan.

## Documentation-only validation

A narrowly bounded documentation-only pull request avoids Rust/coordinator
product build and toolchain work when every changed file is an accepted root
document or Markdown under `docs/**`. The component jobs still appear, while
workflow-security and Dependency Review continue to run. The reusable Platform
Validation component also remains present but returns a successful
non-applicable result unless its reviewed platform/runtime path set is touched.
One required `Merge Gate` fails unless every canonical component declared by
`.github/merge-gate-policy.json` and wired into the canonical CI DAG succeeds.
Mixed or unrecognized docs-only paths fall back to the full Rust/coordinator
gate, while unknown or incomplete platform scope fails closed to the full
platform matrix.
Generated `CONTRIBUTORS.md` and `THIRD_PARTY_NOTICES.md` are not eligible
for the docs-only shortcut because CI validates them against repository state.

## Branching

The desired GitHub Flow contract is PR-gated, squash-only linear history on
`main`. Ordinary PRs use native mergeability, applicable required checks and
review, and readable live branch/ruleset enforcement against
[the merge policy](.github/merge-gate-policy.json). Do not infer current
enforcement from this document. An absent, unknown or insufficient required
gate blocks merge; do not call missing evidence an actual test failure.
Current composition and check-producer identity must be verified.

- Branch from `main`, one branch per change, kept short-lived.
- Name the branch for the Conventional Commit type it carries, followed by a
  short slug: `feat/`, `fix/`, `docs/`, `spike/`, `refactor/`, `test/`, or
  `chore/`. Use the evidence identifier where one exists, as in
  `spike/s013-authentic-spring-removal-contract`.
- Every commit needs a body explaining why the change is needed, what materially
  changed, and which validation was run or remains pending.
- Pull requests merge by squash only. Rebase-merge and merge commits are disabled
  by repository policy; intermediate branch commits may still be rewritten during
  development when that helps produce a coherent candidate.

## Scoped settings verification

Do not require an administrator inventory or human shell readback solely
because a PR, commit or workflow file changed. Verify all affected controls, whether publicly readable or administrator-only,
at initial adoption, on actual setting or material
trust-boundary changes (including required contexts, bypass rights, privileged
events/tokens, untrusted-code access or cache/artifact publication authority),
concrete relevant drift or incident/recovery evidence, and explicit release
or external obligations. A source-only change within an existing trusted
workflow with unchanged boundaries is not itself a trigger. Use authorized
targeted read-only access against the merge policy, not the entire inventory.

Missing or inaccessible fields remain UNVERIFIED, never PASS. Unrelated
unreadable fields do not block ordinary merges; known material relevant drift
or missing evidence for a triggered required control blocks the affected
operation. Never bypass native enforcement. Retain explicit Registry release
operator verification, exact-source CodeQL and platform/runtime proof, and
all other applicable release obligations. Initial-adoption administrator
residuals in #237 remain separately owned. No recurring or blanket manual
audit, replacement checker, new required context or dedicated credential.
Out-of-band settings drift may not be detected immediately. This adopts
[EG #59](https://github.com/luceat-lux-vestra/engineering-governance/issues/59).

## Issue and pull-request metadata

Metadata records routing and ownership; empty fields are preferable to invented
information.

- Capability and product work receives at least one `area:*` label after initial
  triage. A `state:*` label is used only when the item proposes or records that
  inventory state.
- `research`, `decision`, and `spike` identify evidence-bearing work. General
  labels such as `bug` and `documentation` cover ordinary triage.
- An assignee means that person owns the next action. Pull-request authors are
  not assigned redundantly.
- Work belongs to the milestone that actually owns its current delivery
  horizon. Release work uses the native `Registry publication & v1.0 readiness`
  milestone where applicable; repository hygiene may have no milestone. Do not
  invent a due date without a real commitment.
- The implementation plan is historical. Current work is owned by the
  capability/compatibility authorities plus the active GitHub Epic/Track/Task
  hierarchy. A GitHub Project should be added only when a durable concurrent
  backlog needs a separate status board, not to duplicate those sources.
- The maintainer applies or corrects metadata before merge; contributors do not
  need repository triage permission to submit a complete change.
- Pull-request `area:*`, `research`, `decision`, `spike`, and `documentation`
  labels are applied from changed paths by `.github/labeler.yml`. That PR
  automation is additive only.
- Issue titles that use the repository's explicit `bug/fix`, `docs`,
  `research`, `decision/adr/architecture/design`, `spike`, `task`,
  `hardening`, `governance`, `track`, or `epic` protocol are reconciled to the corresponding managed
  label by `.github/workflows/issue-metadata.yml`. For issues, these managed
  labels form one singular work-kind dimension, so an explicit prefix may
  replace a conflicting managed kind. Titles outside that protocol are left
  unchanged; body text is never classified heuristically. This does not change
  PR path labels, which remain additive routing metadata.
- `state:*` and `area:*` remain manual for issues because a title or body cannot
  prove inventory state or component ownership.

Record actual authorship and material assistance accurately using the applicable
Git author/co-author metadata. Do not invent a model identity or reuse stale
model-specific trailers.

## Research and spikes

- Separate confirmed facts, primary sources, inferences, hypotheses, runtime
  verification needs, blockers, and candidate experiments.
- Record exact versions, commits, URLs, file paths, access dates, and checksums
  where applicable.
- Write a spike plan with one narrow hypothesis and success/failure criteria
  before writing disposable code.
- Preserve failed and successful observations. Do not rewrite a failed gate as
  success or promote spike code directly into production.
- Update the relevant index whenever a research, spike, or decision document is
  added.

## Repository hygiene

Research, experiment, migration, and temporary GitHub Actions workflows should stay off protected default branch where practical. If an exceptional ephemeral workflow must land under `.github/workflows`, filenames beginning with `research-`, `temporary-`, `tmp-`, or `experiment-` must declare non-empty `# lifecycle-owner:` and `# lifecycle-retire:` header metadata. The owner identifies the issue/campaign responsible for the workflow; the retirement field states the concrete deletion or consolidation condition. Historical Actions runs/artifacts are not automatically evidence. Preserve them when a concrete issue, PR, R2A campaign, security/release decision, benchmark, or migration record consumes them as immutable proof. Orphaned temporary/research/one-off history with no such consumer may be deleted after exact workflow-ID/path/run-count validation; never delete evidence-bearing history solely for sidebar cosmetics. Old run history is not a reason to keep or recreate obsolete workflow source.

- Do not commit credentials, private evidence, logs, profiles, screenshots,
  downloaded VSIX/JAR/JDT/Zed artifacts, generated WASM, or build output.
- Pin external inputs by version and checksum; never treat an unpinned `latest`
  download as supported evidence.
- Dependency updates arrive as weekly Dependabot pull requests and stay pinned:
  every Cargo requirement is an exact `=` version. A bump that changes the direct
  dependency table or the locked package count in `THIRD_PARTY_NOTICES.md` fails
  `node scripts/check-third-party-notices.mjs` until the notice is updated,
  license reading included.
- Keep paths and process launching platform-neutral. Untested platforms remain
  `untested`; six native headless tuples do not establish Zed desktop support.
  Remote/WSL support requires a separate decision and driven evidence.
- Keep D007 standalone Spring acquisition and Java editor ownership within
  the accepted runtime boundary. New integration or distribution surfaces need
  a recorded decision and evidence, not a preservation or compatibility shim.
- Preserve upstream attribution for research patches and do not imply that this
  project redistributes third-party runtime binaries.

## Validation and pull requests

[Agent instructions](AGENTS.md) identify the shared execution and recovery policy reference for governed maintainer work. Run the relevant independent source, contract, build, and runtime checks for the change. Preserve the exact-revision D007 desktop/runtime and Registry lifecycle evidence for release claims; passing source or headless checks alone cannot establish those claims.

Require the current Merge Gate, its actual producer identity and applicable component proof under [the merge policy](.github/merge-gate-policy.json), and inspect the final candidate and live enforcement. A changed PR HEAD invalidates prior HEAD-specific CI/review proof; affected evidence must be requalified under the shared policy, including required final-review freshness. Do not relabel an old synthetic merge run as HEAD-only or current-composition proof. On a same-HEAD base advance, record the old/new base, exact HEAD, required-check SHA/event/producer provenance and result, current mergeability, candidate/base deltas and material interactions against current live rules. Record `REUSE`, `REVALIDATE` or `BLOCKED_UNKNOWN` with the reason; reuse only evidence applicable to the actual unchanged input where all required obligations remain satisfied. Distinct filenames alone are insufficient: consider workflow, dependency, pinned runtime/toolchain, platform matrix, capability, privacy, security and release interactions. Unknown material interaction or required proof is a merge blocker; do not automatically reuse, rebase or rerun solely because the base moved. Do not constrain work to one micro-step or retain obsolete behavior solely
because it exists. A pull request should list changed files, validation performed,
unverified items, platform/JDK coverage, and the next follow-up. Runtime evidence
must state its exact host tuple.

All public repository artifacts (commits, issues, pull requests, logs and checkpoints) must be public-safe. Do not include private prompts, credentials, personal secrets, confidential employer/customer information or sensitive private-repository provenance. Preserve evidence using verified public-safe summaries or authorized private records.

By participating, you agree to follow `CODE_OF_CONDUCT.md`.
