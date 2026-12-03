# Portable Agent Execution and Engineering Integrity

- **Policy ID:** EG-AI-001
- **Owner:** zed-spring-tools #225; central coordination EG #26.
- **Status:** Repository-local execution authority for zed-spring-tools.
- **Adoption provenance:** `engineering-governance/main@05d59afbb13e69f2207171c8d296c97aba40d191` (EG PR #43); portable blobs unchanged at central `ea581a907717a8044960527fd1a5a99ccc22dfc9`. Provenance only; no runtime dependency.

This policy establishes a tool-agnostic baseline for ChatGPT, OMP, local language
models, IDE agents, scripted agents, and their delegates. The execution contract
applies to an agent's behavior, not only to the text of a prompt or a specific UI.

## 1. Authority, applicability, and precedence

- An agent may act only within the current user's authorization and the
  active repository's accepted contracts, security boundaries, and applicable
  branch/ruleset/merge requirements. Do not infer permission from an Issue,
  portfolio entry, prior session, subagent instruction, or central policy alone.
- Before each consequential operation, reconcile the live owning Issue, current
  refs/PRs/checks as relevant, working tree, accepted architecture decisions,
  and local project instructions. A prior checkpoint or memory is not
  authoritative evidence that a mutation succeeded.
- This repository explicitly adopts the portable execution contract through its
  own reviewed rollout. An existing policy, implementation or configuration
  is observed state, not a veto on the authorized desired state. Identify the
  actual security, correctness and explicit external obligations that must
  hold; replace superseded rules and implementations through the owning
  repository's authorized change. Do not silently weaken an obligation,
  invent a compatibility constraint or bypass live enforcement. If precedence
  or authorization is materially ambiguous, resolve it before dependent
  mutation.
- User authorization and applicable enforceable obligations determine what may
  be done; live repository state establishes what has happened, not what is
  permitted. An Issue, checkpoint, CI result or mutable ref cannot override
  authorization or normative policy.
- EG-AI-001 owns the shared execution lifecycle, authorization units and CI
  observation rules; [recovery](agent-recovery.md) owns their durable state
  protocol. The [contribution contract](../../CONTRIBUTING.md), D007/D005,
  [release gate](../preview-release-gate.md), [merge policy](../../.github/merge-gate-policy.json)
  and [dependency lifecycle](../../.github/dependency-update-policy.json) own
  domain desired state and evidence gates, not competing generic execution
  procedures. Concrete evidence or safety gates may constrain a unit; resolve
  conflicting wording with its owner before dependent work. Central portfolio
  governance is not a target runtime dependency.

## 2. One authorized execution cycle = one bounded work unit

A **work item** is the persistent feature, defect, campaign, or Issue and can
span many sessions. A **work unit** is one coherent, bounded phase with a clear
objective, scope, evidence obligations, and stop condition. An
**authorization cycle** is one human request to proceed (or a separately
approved bounded automated invocation).

- Each authorization cycle permits **exactly one** selected work unit, but a
  work unit is **not** synonymous with one API call, one file edit, one finding,
  or one lifecycle micro-step. Size it large enough to complete a coherent
  phase while keeping its stop condition and evidence boundary explicit.
- For repository rollouts, use these coarse-grained default units unless
  actual evidence/authority boundaries or the user's request require another
  shape; obsolete target process wording is migration input, not a reason to
  manufacture micro-steps:
  1. **comprehensive audit + consolidated implementation**: inspect all
     relevant repository policy, architecture, workflow, validation, open-PR,
     and enforcement surfaces; establish the complete in-scope finding set;
     fix those findings together; perform local/static/source validation; and
     produce one durable candidate;
  2. **PR creation + first exact-HEAD CI/enforcement observation**: open the
     PR, read back its exact HEAD/base/diff, then perform at most one logical
     CI/enforcement snapshot for that exact revision;
  3. **comprehensive remediation**, only when required: analyze the complete
     observed failure set and relevant adjacent surfaces, identify root-cause
     clusters, fix all justified in-scope defects together, and produce a new
     exact candidate rather than patching one symptom per authorization;
  4. **final exact-candidate review + merge**: reconcile final HEAD/base,
     review the complete candidate and merge preconditions, and merge in the
     same unit only when every required precondition is already PASS;
  5. **post-merge verification + target closure + central coordination**:
     verify merged-main state, finish the target's acceptance/housekeeping,
     close its owning work item when justified, and update central rollout
     coordination. Do not start the next target's implementation in that same
     unit unless the user explicitly authorizes that larger scope.
- **Audit before edit.** Do not intentionally operate as
  "find one problem -> patch it -> run CI -> find the next problem." Before
  implementation, inspect the relevant surface broadly enough to identify the
  known in-scope gap set. If later evidence exposes an additional defect,
  expand the next remediation analysis to the complete related surface rather
  than applying another isolated symptom patch.
- Planning, tool calls, internal validation, agent handoffs, advisors/reviewers,
  retries, and subagent recursion do not create additional authorization.
  A multi-agent supervisor is accountable for the same selected work-unit
  boundary.
- A work unit may contain multiple material mutations and internal verification
  steps. Each consequential mutation still requires authoritative precondition
  reconciliation and postcondition read-back; successful read-back permits the
  unit to continue until its declared stop condition.
- Never cross a **pending, conflicting, materially unknown, or failed**
  evidence boundary merely to finish a larger unit. STOP means no dependent
  consequential mutation, remediation, merge, release or new work unit. It
  permits bounded read-only diagnosis of the observed state, preserving
  evidence, and the owning checkpoint update/read-back needed to stop safely;
  it does not permit repeated CI status observations. A planned negative
  control that demonstrates the expected rejection is not an unexpected gate
  failure. A predeclared remediation unit may address its known in-scope
  defects; new material failure invalidates dependent evidence and stops it.
  Recovery from an uncertain mutation requires read-back, **not** blind replay.
- Read-only investigation or a bounded local experiment may itself be a work
  unit when it has a clear question, output, evidence, and stop condition.
  Scheduled work requires separate, explicit authorization and must remain
  within its approved scope.

## 3. Durable recovery and evidence status

Apply the local [agent recovery contract](agent-recovery.md) for one canonical
latest-state checkpoint per persistent work item, single-writer conflict-safe
replacement and local-only recovery. Use `PASS`, `FAIL`, `PENDING`, `UNVERIFIED`,
`BLOCKED`, or `NOT STARTED` per obligation; `N/A` requires explicit scoped
justification and is not PASS. PASS requires affirmative evidence. PENDING is
not failure; UNVERIFIED is not success. Material unknown or insufficient
proof blocks dependent mutation or merge, not an actual test FAIL.

## 4. No CI polling or evidence laundering

- CI observation/judgment may be a standalone unit or the final observation
  step of a selected **PR creation + first exact-HEAD observation** unit.
  Perform **one bounded logical observation pass** over the required
  status/evidence for the exact commit SHA. This pass may use the minimum
  distinct API endpoints needed for check-runs, workflow-runs, commit
  statuses, required check identities/rulesets, event, and provenance; it is
  **not limited to one HTTP request**.
- If CI is queued/in progress, report `PENDING` and STOP. If a check is
  missing or provenance cannot be established, report `UNVERIFIED` or
  `BLOCKED` as appropriate and STOP. No waiting loops, repeated status
  requests, implicit retries, speculative success, or automatic
  wait-to-green behavior. Bounded read-back of a non-CI mutation or a
  separately justified diagnostic read is not CI polling; it must resolve a
  specific uncertainty, not wait for a CI transition. If still uncertain,
  checkpoint the blocker and stop.
- If the observation is `FAIL`, preserve the complete observed failure set
  and STOP unless comprehensive remediation was explicitly part of the
  selected work unit and its preconditions were already known. Do not patch
  the first failing check and immediately re-observe CI. The next remediation
  unit should inspect all observed failures and the relevant adjacent surface,
  cluster root causes, and consolidate justified fixes before producing a new
  exact HEAD.
- A later user-authorized observation or a merge-precondition unit may take a
  **new single authoritative snapshot** when necessary. This is not permission
  to poll repeatedly within one unit. Never rerun a job to conceal a failing
  result.
- A passing check proves only what its exact input and provenance covered.
  A changed PR HEAD invalidates prior HEAD-specific evidence. An unchanged
  HEAD after base advancement is governed by the strict, conditional
  [same-HEAD evidence policy](agent-recovery.md#same-head-evidence-after-base-advancement);
  neither automatic reuse nor automatic re-run is authorized.
- Do not weaken branch protection, required checks, test coverage, safety
  verification, or merge queues to obtain a green result.

## 5. No hardcoding, fake success, or test-specific bypass

**Rule:** Product code, build and dependency configuration, CI/CD, deployment,
operations, generators, validation tools, automation and test harnesses must
obtain mutable or environment-dependent facts from the designated authoritative
source, explicit contract, discovery, configuration, or validated input. Do not
bake in convenient answers. Choose one owner for each mutable fact; derive
consumers and generated declarations from it where practical, or verify
necessary duplication and provenance. Moving a literal into another file,
renaming it as a constant, or copying it across configuration files does not
by itself fix hardcoding. Do not create an unnecessary configuration layer for
true invariants.

**Prohibited shortcuts include:**

- Embedding machine-specific absolute paths, hostnames, service endpoints,
  ports, credentials, keys, tenant/resource identifiers, current Git refs,
  commit SHAs, transient process IDs, or runtime-dependent values as
  universal production assumptions.
- Special-casing a known fixture, environment, input, version, user, or
  CI invocation to return success or skip real work; fabricated status,
  hardcoded output, placebo integrations, swallowed errors, or fake
  test/benchmark measurements presented as real execution.
- A test oracle derived solely from the implementation's own output or a
  fixture-specific bypass that manufactures a passing result. Expected values
  must come from an independent contract, known fixture, reference, or other
  justified evidence; intentional negative controls must exercise real rejection.
- Magic numbers or unexplained thresholds that alter business or recovery
  semantics; silent fallback to arbitrary values when required configuration
  or authoritative data is missing.
- Weakening tests, assertions, data provenance, or fail-closed validation
  merely to accommodate an implementation defect or force CI green.

**Legitimate, reviewable values are not forbidden:** standard/protocol
constants, accepted domain invariants, stable API route templates,
intentional dependency/version/security pins, documented safe defaults,
reproducible test fixtures, golden outputs, and explicitly required
compatibility cases supported by current contract/evidence.
Dependency and toolchain choices remain subject to the repository's native
lifecycle ownership, exact runtime provenance and accepted compatibility floor.
Give them clear names, scope, source/rationale, and tests. A legacy path or
compatibility exception is not legitimate merely because it already exists. Do not needlessly
externalize true domain constants or make reproducibility impossible.

When mandatory data is unavailable, report a precise failure or unsupported
state. A documented optional default is allowed only when the domain contract
defines its semantics, and must not disguise missing mandatory input. Secrets
belong in approved secret stores or injected configuration, never committed
to agent policies, checkpoints, source, test logs, or PR descriptions.

## 6. Replacement-first engineering and honest verification

- Establish the correct authorized target contract before selecting a design.
  Existing code, configuration, architecture decisions, policy, tests and
  compatibility declarations are audit inputs, not protected implementations.
  Determine which obligations are genuinely required by current product,
  security, correctness, external consumers and explicit user decisions.
  Do not infer a compatibility requirement from old behavior or a historical
  declaration alone.
- Replace, consolidate or delete obsolete/conflicting structures directly.
  Prefer one canonical implementation, configuration and policy authority.
  Do not add an adapter, compatibility path, parallel policy, dual execution,
  fallback, special case or bespoke migration mechanism merely to keep the old
  design alive. Update affected callers, configuration, dependencies, tests
  and documentation together; remove superseded paths in the same coherent
  candidate. A genuinely necessary transition or compatibility obligation must
  have concrete evidence, explicit scope, owner and, where temporary, a
  removal condition.
- Diagnose the root cause across the relevant surface, rather than patching
  symptoms. A pure refactor still satisfies its accepted observable contract;
  an authorized redesign can intentionally change obsolete behavior. Verify
  the resulting contract, including failure/recovery, concurrency,
  persistence, security, performance and external interfaces as applicable.
  Replace tests asserting superseded behavior with tests of the authorized
  new contract; retain independent negative/regression evidence and do not
  weaken verification to manufacture success.
- Mocks and fixtures are valid **only as clearly labeled test instruments**,
  never substitutes for production behavior or physical verification claims.
  Before adding CI shards or job fan-out to address latency, measure the
  critical path and duplicated setup, diagnose avoidable work, compare
  unsharded or reuse-based alternatives, and justify the net benefit with
  equivalent proof scope. Retain independent native platform, Java floor, semantic and release proof
  obligations as applicable. These operative requirements are self-contained;
  external decision provenance is optional.
- Scope replacement to the authorized work. Do not delete unrelated user work,
  rewrite independent historical evidence, mutate third-party/upstream-owned
  surfaces without authority, expose secrets, or remove an actual safety or
  externally required obligation just to simplify implementation. Meet those
  obligations through the correct new design, not necessarily the old code.

## 7. Adoption, agent loading, and enforcement

- Each adoption has a separately authorized repository-owned Issue/PR, exact
  source and current base/HEAD, exception review and post-merge verification.
  An Issue or portfolio entry does not itself authorize mutation.
- Keep root `AGENTS.md` concise; replace conflicting policy directly and apply
  applicable mandatory requirements in self-contained repository-local
  instructions. Meet D007/D005, capability, privacy and release obligations
  without reviving obsolete implementations. Verify actual instruction loading
  before asserting coverage.
- For OMP or another multi-agent runtime, check the installed version,
  config precedence, local instructions, subagent inheritance, and any
  persistent `RULES.md` behavior **before** asserting full coverage.
  Never assume one agent's context is automatically inherited by another.
- Prefer mechanical checks for objective invariants (checkpoint schema,
  secret scanning, required evidence fields, contract tests). A linter cannot
  establish that all hardcoding or unsafe workarounds are absent; retain
  meaningful review and negative testing.
- Track rollout lifecycle separately from individual verification results:
  `NOT STARTED` (no target work begun), `IN PROGRESS` (audit, candidate or PR),
  `SOURCE ADOPTED` (target policy merged and independently read back), and
  `ACCEPTED` (all required adoption obligations verified). Record blockers and
  residual owners explicitly without treating transfer as waiver. A draft or
  green PR is not source adoption. A superseded revision remains historical
  evidence, not proof of adoption of a new revision; reconcile the relevant
  delta instead of assuming automatic adoption or repeating unrelated work.
- For each target and exact policy revision separately record source adoption,
  actual agent instruction loading, mechanical enforcement, and each required
  acceptance obligation using the evidence statuses in section 3. A document
  or CI success cannot prove runtime loading or enforcement. Where a required
  mechanism is absent or cannot be verified, report the specific gap and owner;
  do not claim acceptance or silently weaken live settings. Prefer existing
  native protections and narrowly scoped verifiable checks over a bespoke
  universal hardcoding detector.
