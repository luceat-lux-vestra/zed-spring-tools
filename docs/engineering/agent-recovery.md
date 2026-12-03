# Crash-Recoverable Agent Work

Repository-local recovery authority for zed-spring-tools. The
[portable execution policy](agent-execution-policy.md) owns authorization,
replacement-first design, CI observation and integrity; this recovery contract
owns durable checkpoints and exact evidence.
The [contribution contract](../../CONTRIBUTING.md) and [release contract](../preview-release-gate.md)
own domain and deployment semantics. No document grants extra authorization.

## Authority and resume

For recovery distinguish normative authority from descriptive facts. User
authorization, applicable policy and enforceable obligations bound permitted
actions; live GitHub state establishes what happened. Neither substitutes for
the other. For descriptive recovery prefer current GitHub state, then the
owning Issue/checkpoint, portfolio metadata and session memory. GitHub is
authoritative for refs, Issues, PRs, checks, reviews, rulesets and merge state;
actual Registry lifecycle and exact-revision runtime evidence are authoritative
for release claims. Reconcile conflicts before dependent mutation.

Before mutation, read local policies, discover open PRs and the owning Issue,
read its checkpoint and current refs/base/HEAD, check relevant enforcement,
review and deployment state, compare with the checkpoint, and derive one next
safe work unit. Classify MATCH, CHECKPOINT_STALE_BUT_RECONCILABLE,
EXTERNAL_STATE_MISSING_RETRYABLE, CONFLICT or UNKNOWN. Material unknown or
insufficient evidence blocks dependent mutation or merge, not a proven test
FAIL. STOP allows bounded diagnosis and truthful checkpoint persistence/readback,
not another CI observation. Distinguish planned negative controls from unexpected
failures.

## Durable checkpoint

For recoverable work, maintain one mutable owning-Issue comment marked:

```text
<!-- agent-resume-checkpoint:v1 -->
```

Use the following semantic fields for each work item. Markdown or structured
YAML is acceptable if the same information is explicit and unambiguous;
when a repository has a machine consumer, use its documented encoding. This
YAML is illustrative, not a second mandatory serialization format:

```yaml
schema: agent-resume/v1
repository: luceat-lux-vestra/zed-spring-tools
work_item: <issue-number>
work_unit: <stable-logical-id>
phase: <current lifecycle phase or documented repository-specific extension>
status: <current work state and per-obligation evidence judgments>
completed: <concise verified outcomes or links>
blockers: <specific outstanding obligations and owners, or none>
branch: <branch-or-null>
pr: <pr-number-or-null>
expected:
  branch_head: <sha-or-null>
  pr_head: <sha-or-null>
  base: <actual target branch or null>
  base_head: <observed base SHA or null>
last_verified:
  at: <timestamp>
  authority: github
next_safe_work_unit: <scope, evidence obligations and stop condition>
last_mutation:
  kind: <operation-or-none>
  outcome: verified | unknown | none
stop_condition: <governance-policy stop condition>
```

The semantic minimum is owner/work item, current unit/phase, relevant refs and
exact provenance, verified outcomes, present evidence status/blockers, last
mutation and authoritative read-back when relevant, next safe unit and STOP
condition. Use `PASS`, `FAIL`, `PENDING`, `UNVERIFIED`, `BLOCKED`, `NOT STARTED`
per obligation; `N/A` requires explicit scoped justification and is not PASS.
Use EG-AI-001's distinct adoption lifecycle for rollout reporting. A local
work item without GitHub uses the same semantic minimum in one approved,
access-controlled durable record outside production history, with nonapplicable
GitHub fields omitted or null. Discover or configure its location; do not create
competing local and GitHub records.

Do not commit the mutable checkpoint into a production branch. The checkpoint may summarize the **current** CI or portfolio judgment needed to resume safely, but it is never an authoritative mirror of those systems. Fresh-read GitHub and relevant live authorities before any decision that depends on them.

Checkpoint updates must not move the production PR HEAD. Deliberately stale checkpoints are test-only.

Do not intentionally leave checkpoints stale during normal work. Staleness is a recovery condition caused by interruption, lost response, concurrent movement, or failed checkpoint write.

### Rolling-checkpoint comment discipline

For each persistent owning work item, maintain **one canonical mutable rolling-checkpoint comment** when durable recovery is required, across all its work units. The marker `<!-- agent-resume-checkpoint:v1 -->` identifies that canonical comment.

The rolling checkpoint is a **latest-state snapshot, not an append-only log**.
Each edit replaces obsolete or superseded state. Keep completed work only as
concise results needed to understand the current situation; keep the current
state, blockers, next safe work unit, and stop condition. Do not retain old
`Step N`, prior CI snapshots, superseded HEAD states, or turn-by-turn progress
merely for chronology. Use Git commits, PR history, Issue events, review records,
and other independently durable evidence for history.

Before writing any checkpoint or progress status to an Issue:

1. fresh-read the Issue comments;
2. locate the canonical marker or reconcile an existing unmarked checkpoint for the same owning work item into the single canonical record;
3. if exactly one canonical checkpoint exists, **edit that comment in place**;
4. if none exists, create exactly one marked checkpoint only when the work unit actually needs a durable resume record;
5. if multiple checkpoint comments already exist, **do not create another**. Reconcile the existing duplicates first and select one canonical mutable checkpoint.

The following are checkpoint state and **must not create a new top-level Issue comment**: session/turn handoff, plan/status snapshot, phase change, candidate HEAD, CI progress/result summary, next safe work unit, merge-readiness state, housekeeping status, or any `Durable checkpoint` / `Rolling Checkpoint` equivalent. Update the canonical rolling checkpoint instead, replacing stale content rather than appending another historical section.

A new top-level comment is allowed only when it is **not checkpoint state** and has independent durable value, such as a user/human decision, review discussion, immutable external evidence that must retain its own permalink, or a repository-specific record explicitly required by policy. Never delete or rewrite user-authored comments, human decisions, review discussion, or immutable evidence merely to enforce the rolling-checkpoint rule.

Checkpoint scope follows work ownership: keep volatile execution state on the owning Issue. Parent/portfolio/tracker Issues may link or summarize the owning work item, but must not receive duplicate long-form checkpoint snapshots for the same state.

This rule is session-independent. A new chat, agent process, reconnect, resume, or model invocation does **not** justify a new checkpoint comment. Reuse the existing canonical comment ID across sessions and work units until the owning work item is done.

Use one designated writer. Where supported, use a lock/lease or version-checked atomic update and confirm the prior revision. On concurrent or uncertain writes, reread authority, reconcile and STOP; never use last-writer-wins or create a duplicate marker to bypass a conflict.

## Mutation and recovery

A coherent work unit may contain multiple material mutations. Each requires
fresh preconditions, bounded mutation, authoritative read-back and verified
postcondition before checkpoint advancement. Continue inside the unit until its
declared stop condition, or stop early on pending, conflict, failure or material
unknown. Bounded non-CI mutation readback may resolve a specific uncertainty;
if unresolved, STOP without blind replay. Checkpoint persistence is part of
stopping safely, not permission to advance. Audit comprehensively before
editing; consolidate replacements and affected consumers/tests/docs.

## Same-HEAD evidence after base advancement

Any changed PR HEAD invalidates prior HEAD-specific CI/review proof. Do not
relabel a synthetic merge run as HEAD-only proof. Before merge, fresh-read the
owning item, current HEAD/base, required checks and provenance, live enforcement,
review state and resolved mergeability; inspect the complete final candidate.
Require the current repository Merge Gate, its actual producer identity and
applicable component proof under .github/merge-gate-policy.json. Read live rules
rather than assuming strict latest-base policy. Release and Registry claims
require their own exact-revision D007 desktop/runtime evidence.

If HEAD is unchanged but base advanced, record old/new base, exact HEAD,
required-check SHA/event/provenance and result, current mergeability, both
deltas, semantic-interaction judgment and live rules. Reuse evidence only
when all required checks/reviews remain satisfied, proof applies to the actual
unchanged input, no material interaction exists, and no gate requires current
composition or updated base. Distinct filenames alone are insufficient:
workflow, dependencies, pinned runtime/toolchain, platform matrix, capability
and release evidence, generated artifacts and security changes can interact.
A prior synthetic merge run proves only its old composition; obtain current
composition proof where needed. Unknown mergeability or material interaction
fails closed; bounded non-CI reconciliation may resolve temporary mergeability
uncertainty. If unresolved, STOP. Record applicable gates and any revalidation. No automatic rebase, reuse or rerun; record REUSE, REVALIDATE or
BLOCKED_UNKNOWN and reason. Normal guarded merge must satisfy all live rules.

## Completion and public privacy

Merged is not automatically done. Verify default-branch tree, branch/PR
housekeeping and applicable push/build/release evidence; reconcile owning
Issue acceptance and central coordination. Stop at the selected work-unit
boundary. A source-only change need not manufacture a deployment claim. Record source
adoption, actual instruction loading, mechanical enforcement and each required
acceptance obligation separately; residual transfer is not PASS or waiver.
Work-unit completion does not establish campaign acceptance. Do not start
another target in the same unit without explicit broader authorization.

This repository is public. Use only public-safe metadata and evidence in
commits, Issues, PRs, logs and checkpoints. No credentials, hidden reasoning,
private prompts/transcripts, personal secrets, confidential employer/customer
data or sensitive private-repository provenance.
