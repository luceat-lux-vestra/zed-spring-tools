# Automated platform validation

`Platform Validation` is the repository's native, headless platform/runtime
evidence. Pull requests enter it through the canonical `CI` DAG; the reusable
workflow retains evidence for the caller's exact source HEAD and synthetic merge
commit. Deliberate full-matrix runs use `platform-validation-manual.yml` (`workflow_dispatch`), which resolves LTS automatically and calls the same reusable workflow; there is no version input.

D007 changed the runtime boundary on 2026-09-25. This workflow now validates the
official **standalone Spring Tools language server** from `5.3.0.RELEASE`. The former JDT/Spring/bridge
layer is retired and is not part of current platform evidence.

## Automatic pull-request scope

`CI` is the sole substantive pull-request orchestration owner. It always calls
the reusable Platform Validation workflow, whose small `platform-scope` job
decides whether the expensive matrix is applicable. The reviewed applicability
surface remains Rust/Cargo inputs, extension Rust sources, coordinator
code/tests, protocol inputs, the platform/runtime scripts, or this workflow
itself, the CI caller, the manual caller or the Java LTS resolver. Renames consider both the current and previous filename.

Documentation, repository metadata, governance-only changes, and other inputs
outside that evidence boundary return a successful non-applicable result without
fanning out six native runners plus the JDK floor job. Draft pull requests also
defer the expensive matrix. An unreadable, incomplete, empty, or malformed
changed-file set fails closed to full platform validation. `workflow_dispatch`
remains the explicit full-matrix recovery and verification path.

The internal `platform-gate` remains the reusable workflow's completeness
aggregate, but the repository ruleset still requires only one external merge
authority: `Merge Gate`. The canonical CI gate now includes the reusable
Platform Validation result, so an applicable platform/runtime failure blocks
that single final gate while a non-applicable PR remains green.

## Native matrix

| Host | Architecture | GitHub runner |
| --- | --- | --- |
| Linux | x86_64 | `ubuntu-latest` |
| Linux | arm64 | `ubuntu-26.04-arm` |
| macOS | x86_64 | `macos-26-intel` |
| macOS | arm64 | `macos-latest` |
| Windows | x86_64 | `windows-latest` |
| Windows | arm64 | `windows-11-arm` |

Each tuple executes the same product-contract and real-runtime evidence. Moving labels follow GitHub's production image channels only where native architecture is retained. Cache producer and validation consumer select identical images. Architecture-specific labels have finite provider-gap ownership in `.github/dependency-update-policy.json`; a compatible GA replacement requires fresh native evidence.

### Layer 1 — native substrate and product contracts

The explicit architecture-specific standard runner labels are managed by the
central provider GA audit and reviewed update PRs (not compatibility freezes).
Keep platform and protected-main cache producer labels aligned when the provider
changes a native image; the current provider target is resolved by the audit.

The workflow records and asserts the real runner OS/architecture, checks the
repository's native path/filesystem assumptions, validates wrapper selection,
runs the coordinator contract suite, executes the native platform capability
probes, and runs the Rust test suite.

The coordinator suite is enumerated by
`scripts/run-coordinator-tests.mjs` so Windows and Unix hosts discover the same
test files. Platform-specific probes use native file URIs, paths, and wall-clock
deadlines rather than inheriting POSIX-only fixtures.

### Layer 2 — real pinned standalone Spring runtime

Every native tuple reads `protocol/spring-artifacts.json` and requires
`mode: "standalone"`. It downloads the exact canonical
`spring-boot-language-server-standalone-exec.jar`, then verifies both the
declared byte size and SHA-256 before launch.

The smoke creates a real Maven Spring Boot fixture under a path containing both
spaces and non-ASCII characters, starts the pinned server with the production
standalone JVM vector, and drives an LSP session. The Java child is launched with
the exact worktree as its native `cwd`. On Windows,
`spring.boot.ls.project.dir=.` avoids duplicating a Unicode worktree through the
JVM command-line boundary; on POSIX the property keeps the exact absolute
worktree so path aliases such as macOS `/var` and `/private/var` cannot import
one physical project under two URI identities. It requires the server to:

1. initialize successfully;
2. open both a Java document and a `spring-boot-properties` document;
3. discover the Boot application through
   `sts/spring-boot/executableBootProjects` **without JDT LS**;
4. exercise the local `sts/project/gav` fallback;
5. answer a real properties completion request;
6. avoid every retired private-Java callback
   (`sts/addClasspathListener`, `sts/removeClasspathListener`,
   `sts/javaType`, Javadoc/location/search/hierarchy callbacks); and
7. complete bounded LSP shutdown/process cleanup.

The smoke also treats `sts/javaCodeComplete` as the known standalone callback
whose product behavior is an explicit empty result; it is not tunneled to the
official Java extension.

### Current Java LTS and independent minimum runtime

CI and the manual caller each resolve the newest Java LTS once using the
read-only official Adoptium metadata contract (`adoptium-lts/v1`). All ordinary
Java consumers use the same output and `check-latest: true` for patch freshness.
The primary CodeLens Maven build checks the installed JDK and retains the
fixture's Java target. The six native platform legs use Microsoft OpenJDK for
native Windows ARM64 coverage and verify Java/javac against the resolved major.
Unavailable metadata or an unavailable native vendor build fails closed; no
numeric fallback or latest-GA alias is permitted.

### JDK 21 runtime floor

A separate Linux x86_64 job runs the same real standalone runtime smoke on the
declared minimum JDK 21. The six-way matrix owns native host portability; the
floor job owns the minimum JVM claim.

## What this evidence does not prove

These checks are stronger than compile-only or mock-only portability tests, but
they remain **headless CI evidence**. They do not prove the exact submitted
commit works as a Zed desktop development extension, nor do they exercise the
real Registry install/update/uninstall lifecycle.

For #159 and Registry preparation, the exact final source HEAD must still be
loaded and manually exercised in Zed. A later HEAD cannot inherit that manual
evidence from an earlier revision.

Historical JDT/bridge gates remain in research/spike records and
`COMPATIBILITY.md` for regression history; they are not current standalone
runtime evidence.

## Cache ownership

Rust follows rust-toolchain.toml's stable channel. Protected-main cache writers
are rust-main-cache-seed.yml (Linux ARM64 shared main-ci-rust-arm64 family) and
rust-platform-main-cache-seed.yml (the other five families). PR consumers are
read-only; misses must still compile. Producer/consumer OS, architecture and
RUST_TOOLCHAIN inputs must agree. Existing #176 owns first-PR warmup and reuse
measurement; do not create another producer for the same cache identity without
measured evidence. Cache hits never substitute for the real product gates.

## Evidence artifacts

Each native platform job uploads `platform-evidence.json` and
`spring-runtime-evidence.json`. The standalone runtime artifact records the
source HEAD, tested commit, host OS/architecture, exact Spring Tools
tag/source-commit/artifact checksum, observed server callbacks, executable
project discovery, and completion result.

The JDK-floor job independently uploads its standalone runtime evidence.

A deterministic failure is a failed gate. The acceptance path is to classify the
failure, fix its responsibility layer at a new HEAD, and run the complete gate
again. Rerun-until-green is not evidence.
