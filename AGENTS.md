# AGENTS.md

## Shared policy reference

The common policy authority is EG-AI-001. For owner-authorized agent work governed by that policy, the approved runtime must resolve and load the verified shared policy revision and applicable shared contracts before consequential work, preserving the selected revision for that work unit. Re-resolve the current authority for a new authorized work unit. If required loading or provenance cannot be verified, stop the governed work rather than infer a policy.

This is a stable policy reference, not a copy of the shared policy. Public contributors prepare contributions under [CONTRIBUTING.md](CONTRIBUTING.md) and the local target rules below; review-only tools assess those target contracts. Neither is the owner-authorized execution runtime or gains authority over its checkpoints, managed branch mutations, final merge or Registry/release decisions. No private access is required or granted to contribute or review; governed maintainer actions require the approved shared-policy load.

## Repository-local authorities

- [Contribution and engineering contract](CONTRIBUTING.md)
- [D007 runtime boundary](docs/decisions/007-standalone-spring-publishing-boundary.md) and [D005 delivery policy](docs/decisions/005-lsp-first-capability-delivery.md)
- [Release gate](docs/preview-release-gate.md), [pinned refresh gate](docs/pinned-release-refresh-gate.md) and [platform evidence](docs/platform-validation.md)
- [Merge policy](.github/merge-gate-policy.json) and [dependency lifecycle](.github/dependency-update-policy.json)

These local authorities retain project-specific desired state and evidence gates. Resolve conflicts with their owner. Retain independently applicable native platform, Java-floor, semantic, D007/D005, capability, privacy and release evidence; one check is not a substitute for another. Do not resurrect private Java transport, invent capability support or infer release authorization from a green CI. Exclude historical `spikes/` code from production; reactivation requires an explicit reviewed decision and dependency-ownership reconciliation.
