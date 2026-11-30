#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const javaSelector = requiredEnv("EXPECTED_JAVA_MAJOR");
if (!/^[1-9][0-9]*$/.test(javaSelector) || !Number.isSafeInteger(Number(javaSelector))) throw new Error("Invalid resolved Java maintenance major: " + JSON.stringify(javaSelector));
const EXPECTED_JAVA_MAJOR = Number(javaSelector);
const EXPECTED_RUST_CHANNEL = "stable";

const expectedOs = requiredEnv("EXPECTED_OS");
const expectedArch = requiredEnv("EXPECTED_ARCH");
const evidencePath = requiredEnv("PLATFORM_EVIDENCE");
const sourceHead = requiredEnv("SOURCE_HEAD_SHA");
const testedCommit = requiredEnv("GITHUB_SHA");

const actualOs = normalizeOs(process.platform);
const actualArch = normalizeArch(process.arch);
const nodeVersion = process.versions.node;
const javaVersion = commandOutput(javaTool("java"), ["-version"]);
const javacVersion = commandOutput(javaTool("javac"), ["-version"]);
const rustcVersion = commandOutput("rustc", ["--version"]);
const stableRustcVersion = commandOutput("rustup", ["run", EXPECTED_RUST_CHANNEL, "rustc", "--version"]);
const cargoVersion = commandOutput("cargo", ["--version"]);

assertEqual(actualOs, expectedOs, "host OS");
assertEqual(actualArch, expectedArch, "host architecture");
assertNodeLts(process.release.lts);
assertEqual(javaMajor(javaVersion), EXPECTED_JAVA_MAJOR, "Java major version");
assertEqual(javaMajor(javacVersion), EXPECTED_JAVA_MAJOR, "javac major version");
assertEqual(rustVersion(rustcVersion), rustVersion(stableRustcVersion), "Rust toolchain (current installed stable)");
assertSha(sourceHead, "source HEAD");
assertSha(testedCommit, "tested commit");

const roundTripRoot = fs.mkdtempSync(path.join(os.tmpdir(), "zed-spring-platform-"));
try {
  const nested = path.join(roundTripRoot, "space path", "unicode-한글.txt");
  fs.mkdirSync(path.dirname(nested), { recursive: true });
  fs.writeFileSync(nested, "platform-validation\n", "utf8");
  assertEqual(fs.readFileSync(nested, "utf8"), "platform-validation\n", "filesystem round trip");
} finally {
  fs.rmSync(roundTripRoot, { recursive: true, force: true });
}

const evidence = {
  schemaVersion: 1,
  repository: process.env.GITHUB_REPOSITORY ?? null,
  sourceHead,
  testedCommit,
  runId: process.env.GITHUB_RUN_ID ?? null,
  runAttempt: process.env.GITHUB_RUN_ATTEMPT ?? null,
  runner: {
    name: process.env.RUNNER_NAME ?? null,
    os: process.env.RUNNER_OS ?? null,
    arch: process.env.RUNNER_ARCH ?? null,
    expectedOs,
    expectedArch,
    actualOs,
    actualArch,
  },
  runtime: {
    node: nodeVersion,
    nodeLts: process.release.lts,
    expectedJavaMajor: EXPECTED_JAVA_MAJOR,
    java: firstLine(javaVersion),
    javac: firstLine(javacVersion),
    rustc: firstLine(rustcVersion),
    cargo: firstLine(cargoVersion),
  },
  host: {
    platform: process.platform,
    arch: process.arch,
    release: os.release(),
    pathSeparator: path.sep,
  },
};

fs.mkdirSync(path.dirname(evidencePath), { recursive: true });
fs.writeFileSync(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, "utf8");
process.stdout.write(`${JSON.stringify(evidence, null, 2)}\n`);

function requiredEnv(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function normalizeOs(platform) {
  if (platform === "linux") return "linux";
  if (platform === "darwin") return "macos";
  if (platform === "win32") return "windows";
  return platform;
}

function normalizeArch(arch) {
  if (arch === "x64") return "x86_64";
  if (arch === "arm64") return "arm64";
  return arch;
}

function javaTool(name) {
  const executable = process.platform === "win32" ? `${name}.exe` : name;
  if (!process.env.JAVA_HOME) return executable;
  const candidate = path.join(process.env.JAVA_HOME, "bin", executable);
  return fs.existsSync(candidate) ? candidate : executable;
}

function commandOutput(command, args) {
  const result = spawnSync(command, args, {
    encoding: "utf8",
    shell: false,
    stdio: ["ignore", "pipe", "pipe"],
  });
  const stdout = result.stdout ?? "";
  const stderr = result.stderr ?? "";
  const combined = `${stdout}\n${stderr}`.trim();
  if (result.error) throw result.error;
  if (result.status !== 0) {
    throw new Error(`${command} ${args.join(" ")} failed with status ${result.status}: ${combined}`);
  }
  return combined;
}

function javaMajor(output) {
  const match = output.match(/(?:java|javac|openjdk)(?: version)?[ =\"]+(\d+)/i)
    ?? output.match(/\b(\d+)(?:\.\d+)+(?:[+._-]|\b)/);
  if (!match) throw new Error(`cannot parse Java version from: ${output}`);
  return Number(match[1]);
}

function rustVersion(output) {
  const match = output.match(/^rustc\s+(\d+\.\d+\.\d+)/m);
  if (!match) throw new Error(`cannot parse rustc version from: ${output}`);
  return match[1];
}

function firstLine(value) {
  return value.split(/\r?\n/, 1)[0];
}

function assertNodeLts(value) {
  if (typeof value !== "string" || value.length === 0) {
    throw new Error(`Node runtime is not an LTS release: ${JSON.stringify(process.versions.node)}`);
  }
}

function assertSha(value, label) {
  if (!/^[0-9a-f]{40}$/i.test(value)) {
    throw new Error(`${label} is not a full Git SHA: ${JSON.stringify(value)}`);
  }
}

function assertEqual(actual, expected, label) {
  if (actual !== expected) {
    throw new Error(`${label} mismatch: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}
