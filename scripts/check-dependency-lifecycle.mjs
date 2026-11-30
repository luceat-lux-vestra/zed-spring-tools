#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

// Discover declaration files by tracked path, not a list of today's modules.
// A root has one lifecycle owner across its manifests and companion files.
// Keep the exact paths used by the central detector (e.g. Cargo.lock and
// settings.gradle) alongside the build manifests that express requirements.
const declarationKinds = {
  "Cargo.toml": ["cargo", true], "Cargo.lock": ["cargo", false],
  "pom.xml": ["maven", true],
  "build.gradle": ["gradle", true], "build.gradle.kts": ["gradle", true],
  "settings.gradle": ["gradle", true], "settings.gradle.kts": ["gradle", true],
  "gradle.lockfile": ["gradle", false],
  "go.mod": ["gomod", true], "go.sum": ["gomod", false],
  "package.json": ["npm", true], "package-lock.json": ["npm", false],
  "npm-shrinkwrap.json": ["npm", false], "pnpm-lock.yaml": ["npm", false],
  "yarn.lock": ["npm", false],
  ".gitmodules": ["gitsubmodule", true],
};

function discoverDependencyRoots(paths) {
  const roots = new Map();
  for (const path of paths) {
    const slash = path.lastIndexOf("/");
    const name = path.slice(slash + 1);
    if (!Object.hasOwn(declarationKinds, name)) continue;
    const [ecosystem, primary] = declarationKinds[name];
    const directory = slash < 0 ? "/" : "/" + path.slice(0, slash);
    const key = ecosystem + ":" + directory;
    if (!roots.has(key)) roots.set(key, {ecosystem, directory, paths: [], primary: false});
    const root = roots.get(key);
    root.paths.push(path);
    root.primary ||= primary;
  }
  return roots;
}

export function validateLifecycle(paths, read, now = new Date().toISOString().slice(0, 10)) {
  const failures = [];
  const fail = message => failures.push(message);
  const {entries} = JSON.parse(read(".github/dependency-update-policy.json"));
  const tracked = new Set(paths);
  const deps = read(".github/dependabot.yml");
  const managed = new Set([...deps.matchAll(/^[ \t]*-[ \t]*package-ecosystem:[ \t]*["']?([a-z-]+)["']?[ \t]*\r?\n[ \t]*directory:[ \t]*["']?(\/[^"'\s]*)["']?/gm)].map(m=>m[1]+":"+m[2]));
  const ids = new Set();
  for (const e of entries) {
    if (ids.has(e.id)) fail("duplicate policy id "+e.id);
    ids.add(e.id);
    if (!["DEPENDABOT","CHANNEL","UPDATE_PR","REVIEWED_FREEZE"].includes(e.strategy) || !e.owner || !e.authority || !e.mechanism || !e.validation || !Array.isArray(e.source_paths) || !e.source_paths.length) fail("incomplete entry "+e.id);
    for (const p of e.source_paths ?? []) if (!tracked.has(p)) fail("missing policy source "+p);
    if (e.strategy === "REVIEWED_FREEZE") {
      const r = e.revisit ?? {};
      if (!/^\d{4}-\d{2}-\d{2}$/.test(r.review_by ?? "") || r.review_by <= now || !r.rationale || !r.evidence || !r.trigger) fail("expired or incomplete freeze "+e.id);
    }
  }
  const roots = discoverDependencyRoots(tracked);
  const rootOwners = new Map();
  for (const entry of entries) {
    const {ecosystem, directory} = entry.provenance ?? {};
    if (ecosystem === undefined && directory === undefined) continue;
    const key = ecosystem + ":" + directory;
    if (!roots.has(key)) {fail("orphan dependency root owner "+entry.id+": "+key);continue;}
    if (!rootOwners.has(key)) rootOwners.set(key, []);
    rootOwners.get(key).push(entry);
  }
  for (const [key, root] of roots) {
    if (!root.primary) fail("orphan dependency companion without manifest "+key);
    const owners = rootOwners.get(key) ?? [];
    if (owners.length !== 1) {fail("missing or ambiguous dependency root "+key);continue;}
    const owner = owners[0];
    for (const path of root.paths) {
      const claims = entries.filter(e=>e.source_paths?.includes(path));
      if (!owner.source_paths?.includes(path)) fail("missing exact dependency source path "+path+" in "+owner.id);
      if (claims.length !== 1 || claims[0] !== owner) fail("missing or ambiguous dependency path ownership "+path);
    }
    const active = managed.has(key);
    if (owner.strategy==="DEPENDABOT"?!active:owner.strategy!=="REVIEWED_FREEZE"||active) fail("dependency root strategy mismatch "+key);
  }
  if (!managed.has("github-actions:/")) fail("missing native Actions coverage");
  const expression = String.fromCharCode(36,123,123);
  for (const p of paths.filter(p=>/^\.github\/workflows\/[^/]+\.ya?ml$/.test(p))) {
    const w=read(p);
    for(const m of w.matchAll(/^[ \t]*(?:runs-on|runner):[ \t]*([^\n#]+?)[ \t]*(?:#.*)?$/gm)) {
      const label=m[1].trim().replace(/^["']|["']$/g,"");
      if(label===expression+" matrix.runner }}") continue;
      if(/^(?:ubuntu|macos|windows)-/.test(label) && !label.endsWith("-latest")) {
        const owners=entries.filter(e=>e.strategy==="REVIEWED_FREEZE" && e.provenance?.label===label && e.source_paths.includes(p));
        if(owners.length!==1) fail("missing or ambiguous explicit runner ownership "+p+": "+label);
      }
    }
    const selectors=[...w.matchAll(/^[ \t]*node-version:[^\n]*$/gm)];
    const fresh=[...w.matchAll(/^([ \t]*)node-version:[ \t]*([^\n]+)\r?\n([ \t]*)check-latest:[ \t]*true[ \t]*$/gm)];
    if(selectors.length!==fresh.length) fail("Node channel missing fresh resolution "+p);
    for(const m of fresh){
      const selector=m[2].trim().replace(/^["']|["']$/g,"");
      const lts=selector==="lts/*" || (selector===expression+" env.NODE_LTS }}" && /^[ \t]*NODE_LTS:[ \t]*["']lts\/\*["'][ \t]*$/m.test(w));
      if(!lts||m[1]!==m[3]) fail("non-LTS Node maintenance selector "+p);
    }
    if(/\b(?:ACTIONLINT_REV|ACTIONLINT_VERSION|ZIZMOR_VERSION|ZIZMOR_WHEEL_SHA256)\b/.test(w)) fail("manual security tool pin "+p);
  }
  const ci=read(".github/workflows/ci.yml");
  const drift=read(".github/workflows/repository-drift.yml");
  // One native maintenance selector plus two deliberately scoped compatibility
  // tests. Check the reviewed job shapes rather than accepting arbitrary Java
  // expressions or a second runtime authority.
  const platformPath = ".github/workflows/platform-validation.yml";
  const platform = read(platformPath);
  const javaPath = ".java-version";
  const javaOwner = entries.filter(e => e.strategy === "UPDATE_PR" &&
    e.provenance?.selector_file === javaPath);
  if (!tracked.has(javaPath) || !/^[1-9][0-9]*$/.test(tracked.has(javaPath) ? read(javaPath).trim() : "") ||
      javaOwner.length !== 1 || ![javaPath, platformPath, "scripts/platform-validation.mjs"].every(p => javaOwner[0]?.source_paths.includes(p)) ||
      Object.hasOwn(javaOwner[0]?.provenance ?? {}, "selector") || Object.hasOwn(javaOwner[0]?.provenance ?? {}, "selector_blob"))
    fail("Java maintenance selector ownership invalid");
  const jobBody = (workflow, id) => workflow.split(new RegExp("^  " + id + ":[ \\t]*$", "m"))[1]?.split(/^  [\w-]+:[ \t]*$/m)[0] ?? "";
  const javaStep = body => body.split(/^      - /m).filter(s => /^uses: actions\/setup-java@[0-9a-f]{40}(?:\s|$)/.test(s));
  const latest = step => /^          check-latest: true[ \t]*$/m.test(step);
  const maintenanceSteps = javaStep(jobBody(platform, "platform"));
  if (maintenanceSteps.length !== 1 || !/^          java-version-file: \.java-version[ \t]*$/m.test(maintenanceSteps[0] ?? "") ||
      /^          java-version:/m.test(maintenanceSteps[0] ?? "") || !/^          distribution: microsoft[ \t]*$/m.test(maintenanceSteps[0] ?? "") ||
      !latest(maintenanceSteps[0] ?? "") || /\bJAVA_LTS\b/.test(platform) ||
      !platform.includes('or . == ".java-version"') ||
      !read("scripts/platform-validation.mjs").includes('new URL("../.java-version", import.meta.url)'))
    fail("Java maintenance consumer or platform selector scope invalid");
  for (const [path, body, job] of [
    [".github/workflows/ci.yml", ci, "rust"],
    [platformPath, platform, "spring-runtime-floor"],
  ]) {
    const steps = javaStep(jobBody(body, job));
    const owners = entries.filter(e => e.strategy === "REVIEWED_FREEZE" && e.revisit?.constraint === "COMPATIBILITY" &&
      e.provenance?.job === job && e.source_paths.includes(path) && /^[1-9][0-9]*$/.test(e.provenance?.selector ?? ""));
    const selector = owners[0]?.provenance?.selector;
    const literal = (steps[0] ?? "").match(/^          java-version: ["']?([1-9][0-9]*)["']?[ \t]*$/m)?.[1];
    if (owners.length !== 1 || steps.length !== 1 || literal !== selector ||
        /^          java-version-file:/m.test(steps[0] ?? "") || !/^          distribution: temurin[ \t]*$/m.test(steps[0] ?? "") || !latest(steps[0] ?? ""))
      fail("Java compatibility floor ownership invalid " + job);
  }

  if(!/go-version:\s*['"]stable['"]\s*\n\s*check-latest: true/.test(ci)||!ci.includes("bash .github/scripts/check-actions-security.sh")) fail("managed actionlint channel absent");
  const security=ci.split(/^  workflow-security:[ \t]*$/m)[1]?.split(/^  [\w-]+:[ \t]*$/m)[0]??"";
  const header=security.split(/^    steps:[ \t]*$/m)[0];
  const permissions=header.match(/^    permissions:[ \t]*\n((?:      [^\n]+\n)+)/m);
  if(!permissions||permissions[1].trim()!=="contents: read") fail("workflow-security token scope must be contents: read only");
  const zizmor=[...security.matchAll(/uses: zizmorcore\/zizmor-action@([0-9a-f]{40})/g)].map(m=>m[1]);
  if(zizmor.length!==2||new Set(zizmor).size!==1) fail("zizmor positive/negative immutable pins differ");
  for(const name of ["Validate workflows with managed zizmor","Prove zizmor negative control"]){
    const section=security.split("- name: "+name+"\n")[1]?.split("\n      - name: ")[0]??"";
    for(const input of ["strict-collection: true","fail-on-no-inputs: true","online-audits: false","advanced-security: false","annotations: false","token: "+expression+" github.token }}"]) if(!section.includes(input)) fail("zizmor trust contract "+name+": "+input);
    if(/^\s*(?:min-severity|min-confidence|version):/m.test(section)) fail("zizmor unreviewed filtering or version override "+name);
    if((section.match(/^\s*token:/gm)??[]).length!==1) fail("zizmor token input must be unique "+name);
    if(section.includes("continue-on-error: true")!==(name==="Prove zizmor negative control")) fail("zizmor failure gate drift "+name);
  }
  const clear=security.indexOf('run: rm -f "$RUNNER_TEMP/zizmor"');
  if(clear<0||clear<security.indexOf("- name: Validate workflows with managed zizmor")||clear>=security.indexOf("- name: Prove zizmor negative control")) fail("zizmor negative control output reset missing");
  if(!ci.includes("test \"$ZIZMOR_NEGATIVE_OUTCOME\" = failure")||!ci.includes("grep -q 'unpinned-uses' \"$RUNNER_TEMP/zizmor\"")) fail("zizmor negative outcome verifier missing");
  if(!ci.includes("run: mvn -B -ntp -f tests/fixtures/spring-codelens-showcase/pom.xml compile")) fail("active fixture compile gate missing");
  if(!drift.includes("run: node scripts/check-dependency-lifecycle.mjs")) fail("scheduled lifecycle check missing");
  return failures;
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]){
  const root=join(dirname(fileURLToPath(import.meta.url)),"..");
  const paths=execFileSync("git",["ls-files","-z"],{cwd:root,encoding:"utf8"}).split("\0").filter(Boolean);
  const failures=validateLifecycle(paths,p=>readFileSync(join(root,p),"utf8"));
  if(failures.length){console.error(failures.join("\n"));process.exitCode=1;}
  else console.log("Dependency lifecycle ownership: PASS");
}
