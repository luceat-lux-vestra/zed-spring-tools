# AGENTS.md

## Shared policy reference

The common policy authority is EG-AI-001. For owner-authorized agent work governed by that policy, the approved runtime must resolve and load the verified shared policy revision and applicable shared contracts before consequential work, preserving the selected revision for that work unit. Re-resolve the current authority for a new authorized work unit. If required loading or provenance cannot be verified for a newly authorized work unit, stop the governed work rather than infer a policy. The single shared-authority model deliberately accepts that availability boundary: within an interrupted work unit the approved runtime may retain and verify its exact pinned snapshot, rather than create a competing local normative fallback.

This is a stable policy reference, not a copy of the shared policy. Public contributors prepare contributions under [CONTRIBUTING.md](CONTRIBUTING.md) and the local target rules below; review-only tools assess those target contracts. Neither is the owner-authorized execution runtime or gains authority over its checkpoints, managed branch mutations, final merge or Registry/release decisions. No private access is required or granted to contribute or review; governed maintainer actions require the approved shared-policy load.

## Repository-local authorities

- [Contribution and engineering contract](CONTRIBUTING.md)
- [D007 runtime boundary](docs/decisions/007-standalone-spring-publishing-boundary.md) and [D005 delivery policy](docs/decisions/005-lsp-first-capability-delivery.md)
- [Release gate](docs/preview-release-gate.md), [pinned refresh gate](docs/pinned-release-refresh-gate.md) and [platform evidence](docs/platform-validation.md)
- [Merge policy](.github/merge-gate-policy.json) and [dependency lifecycle](.github/dependency-update-policy.json)

These local authorities retain project-specific desired state and evidence gates. Resolve conflicts with their owner. Retain independently applicable native platform, Java-floor, semantic, D007/D005, capability, privacy and release evidence; one check is not a substitute for another. Do not resurrect private Java transport, invent capability support or infer release authorization from a green CI. Exclude historical `spikes/` code from production; reactivation requires an explicit reviewed decision and dependency-ownership reconciliation.

## Target merge evidence (authorized maintainer only)

Require the current Merge Gate, its actual producer identity and applicable component proof under [the merge policy](.github/merge-gate-policy.json), and inspect the final candidate and live enforcement. A changed PR HEAD invalidates prior HEAD-specific CI/review proof; affected evidence must be requalified under the shared policy, including required final-review freshness. Do not relabel an old synthetic merge run as HEAD-only or current-composition proof. On a same-HEAD base advance, record the old/new base, exact HEAD, required-check SHA/event/producer provenance and result, current mergeability, candidate/base deltas and material interactions against current live rules. Record `REUSE`, `REVALIDATE` or `BLOCKED_UNKNOWN` with the reason; reuse only evidence applicable to the actual unchanged input where all required obligations remain satisfied. Distinct filenames alone are insufficient: consider workflow, dependency, pinned runtime/toolchain, platform matrix, capability, privacy, security and release interactions. Unknown material interaction or required proof is a merge blocker; do not automatically reuse, rebase or rerun solely because the base moved.
