# Third-party material and boundaries

This file covers both things a release of this project puts in front of a user:
the experimental source tree, and the WebAssembly binary the Zed extension
registry builds from it. It is not a complete notice inventory for a future
repackaged product distribution, which remains an open question — see the Spring
Tools section below.

## No third-party runtime binaries in Git

The repository does not contain the Spring Tools standalone JAR or extracted JARs, JDT LS,
the official Zed Java extension or proxy binary, a Zed application, generated
WASM, or other acquired runtime artifacts. Local experiments keep those inputs
and their evidence under ignored `tmp/` paths.

## Official Zed Java extension patch experiments

S005 and S006 contain research-only patch files targeting the official
`zed-extensions/java` proxy at commit
`9148b8972c1b93fbe5512a9ecf0ba33c3182970d`. The upstream project identifies
that source as Apache License 2.0. The patch headers and adjacent `UPSTREAM.md`
files retain the exact provenance and scope. No patched proxy binary is
included, and the accepted product architecture does not use either patch.

- Upstream source: <https://github.com/zed-extensions/java>
- Fixed upstream license:
  <https://github.com/zed-extensions/java/blob/9148b8972c1b93fbe5512a9ecf0ba33c3182970d/LICENSE>
- Local provenance:
  [`spikes/s005-classpath-callback/proxy/UPSTREAM.md`](spikes/s005-classpath-callback/proxy/UPSTREAM.md)
  and
  [`spikes/s006-spring-boot-end-to-end/proxy/UPSTREAM.md`](spikes/s006-spring-boot-end-to-end/proxy/UPSTREAM.md)

## Spring Tools experiment inputs

This extension downloads the unchanged official Spring Tools standalone JAR as a separately
acquired, pinned, checksum-verified input. The pin is **`5.3.0.RELEASE`**
(`spring-boot-language-server-standalone-exec.jar`) since 2026-08-01; the local PoC and every
gate before that date used `5.2.0.RELEASE` (`vscode-spring-boot-2.2.0-RC1.vsix`).
Neither VSIX nor its extracted content is committed here, and this repository's
eventual project license will not relicense it.

The licensing input was re-read when the pin moved rather than carried over. In
the `5.3.0.RELEASE` package, `extension/package.json` declares `"license":
"EPL-1.0"`, and `extension/LICENSE.txt` is **byte-identical** to the file already
inspected in `5.2.0.RELEASE` (11,615 bytes). So the Eclipse Public License 1.0
characterisation above is verified against the artifact now shipped, not
inherited from the previous one.

**A third-party inventory does ship, and it covers part of the package.** The
language server jar carries `META-INF/third-party-open-source-licenses.txt`, a
per-artifact list naming groupId, artifactId, version and license: **243
artifacts in `5.3.0.RELEASE`** and 244 in `5.2.0.RELEASE`, the difference being
the dependency movement the refresh audit recorded. An earlier version of this
file said no such inventory existed; that was read from the standalone JAR tree, which has
no package-level notice file, and it missed the one inside the jar.

What is still missing is coverage of the rest of the package: the seven other
bundled jars — `commons-lsp-extensions`, `jdt-ls-commons`, `jdt-ls-extension`,
`xml-ls-extension`, `sts-gradle-tooling`, `reactor-core` and
`reactive-streams` — carry no notice or license file of their own, and the standalone JAR
has none at the package level. So the inventory is real but partial, which is
not the same as absent and still not enough to approve project-operated
repackaging or mirroring. The current low-risk boundary is user-supplied or
direct acquisition of the unchanged official asset; the production acquisition
decision remains open.

See [`docs/research/005-distribution-and-licensing.md`](docs/research/005-distribution-and-licensing.md)
for exact artifact identity, checksums, primary sources, inferences, and
unresolved compliance questions.

## Tree-sitter properties grammar

`extension.toml` declares one grammar dependency so Zed can classify
`*.factories` and `jpa-named-queries.properties` as their own languages — Zed
routes a file to a language server only through a language, and a language
requires a grammar.

- Upstream source:
  <https://github.com/tree-sitter-grammars/tree-sitter-properties>
- Pinned revision: `579b62f5ad8d96c2bb331f07d1408c92767531d9` (upstream v0.3.0, the same revision the official Java extension pins)
- Upstream license: MIT
- Local use: the two `languages/*/highlights.scm` files are adapted from that
  repository's `queries/highlights.scm`.

Zed fetches and builds this grammar at extension install time. No grammar source
or generated parser is committed here.

## Rust dependencies compiled into the distributed WebAssembly

This repository commits no binary, but the extension registry builds
`zed-spring-tools` from this source on its own runners and serves the resulting
`extension.wasm` to every user. The Rust dependency tree is statically linked
into that binary, so those crates are redistributed even though they appear here
only as a lockfile. They are listed for that reason.

`Cargo.lock` is the authoritative pinned set: 114 packages besides this crate,
all resolved through crates.io with a recorded checksum. The four direct
dependencies are:

| Crate | Version | License |
| --- | --- | --- |
| `zed_extension_api` | 0.7.0 | Apache-2.0 |
| `flate2` | 1.1.11 | MIT OR Apache-2.0 |
| `sha2` | 0.11.3 | MIT OR Apache-2.0 |
| `zip` | 9.10.0 | MIT |

The prior 96-package audit remains applicable to unchanged packages. The
zip 9.8.2 update removes zip 7.1.0 and adds 19 exact locked package entries,
resulting in 114 packages besides this crate. The new entries were reviewed
as described below, and sha2 0.11.3 remains independently reviewed. The earlier
dependency cleanup added or upgraded no package: it removed `tempfile` and eight
packages that were reachable only through it (`errno`, `fastrand`,
`getrandom` 0.4, `linux-raw-sys`, `r-efi`, `rustix`, `windows-link`, and
`windows-sys`). At that cleanup boundary, the remaining lock graph was a strict subset of the
previously audited graph. No copyleft-only license appears in the reviewed graph; r-efi provides a
choice of permissive licenses as documented below.

For the `flate2` 1.1.11 refresh, the changed and newly introduced package
metadata was re-read rather than carried forward: `flate2` 1.1.11 remains
`MIT OR Apache-2.0`, `miniz_oxide` 0.9.1 remains
`MIT OR Zlib OR Apache-2.0`, and the newly locked `zlib-rs` 0.6.7 declares
`Zlib`.

After sha2 0.11.2 was yanked, Cargo regenerated the lock at non-yanked 0.11.3.
The update changes only the version and registry checksum of the
existing sha2 package in Cargo.lock at that update boundary. At the
upstream release commit [`9efc7ca`](https://github.com/RustCrypto/hashes/commit/9efc7ca3478f4618751e7ad3391f86e774d753f1),
[`Cargo.toml`](https://github.com/RustCrypto/hashes/blob/9efc7ca3478f4618751e7ad3391f86e774d753f1/sha2/Cargo.toml)
declares `MIT OR Apache-2.0`; the
[`LICENSE-MIT`](https://github.com/RustCrypto/hashes/blob/9efc7ca3478f4618751e7ad3391f86e774d753f1/sha2/LICENSE-MIT)
and [`LICENSE-APACHE`](https://github.com/RustCrypto/hashes/blob/9efc7ca3478f4618751e7ad3391f86e774d753f1/sha2/LICENSE-APACHE)
files were inspected on 2026-12-03. This is a release-source license reading,
not a claim of independently downloading the registry archive. The previously
removed tempfile-only subtree was absent at that boundary; the zip update
reintroduces some package names under different dependency paths.

## zip 9.8.2 dependency delta license reading

The 19 newly locked entries were read from the exact crates.io archives
after SHA-256 verification against the candidate Cargo.lock in
[license readback run 47001838216](https://github.com/luceat-lux-vestra/zed-spring-tools/actions/runs/47001838216).
That run records the package/version, registry checksum, SPDX expression and
license-file digests/excerpts. The final combined lock was regenerated by Cargo
in [run 47011440729](https://github.com/luceat-lux-vestra/zed-spring-tools/actions/runs/47011440729);
its only package identity change from that audited zip candidate is the
separately reviewed sha2 0.11.3 replacement.

- MIT OR Apache-2.0: bumpalo 3.20.4, getrandom 0.4.3, js-sys 0.3.107,
  rustversion 1.0.23, syn 3.0.10, typed-path 0.13.0, wasm-bindgen,
  wasm-bindgen-macro, wasm-bindgen-macro-support and wasm-bindgen-shared
  0.2.130, windows-link 0.2.1 and windows-sys 0.61.2.
- MIT: cfg_aliases 0.2.2 (including its NOTICES.md for adapted Tectonic
  macro code), nix 0.32.0 and zip 9.8.2.
- CC0-1.0 OR MIT-0 OR Apache-2.0: constant_time_eq 0.6.2.
- Apache-2.0 OR MIT: zeroize 1.9.2 and zeroize_derive 1.5.0.
- MIT OR Apache-2.0 OR LGPL-2.1-or-later: r-efi 6.0.0. The exact release
  [README](https://github.com/r-efi/r-efi/blob/v6.0.0/README.md) and
  [AUTHORS](https://github.com/r-efi/r-efi/blob/v6.0.0/AUTHORS)
  explicitly provide the MIT option and its copyright/permission notice.
  The archive manifest independently declares the same alternative licenses;
  the permissive MIT option is selected for this inventory. The automated
  archive scan did not search for AUTHORS, so this additional reading is
  release-source evidence rather than archive-file verification.

This is a dependency-license inventory refresh, not a conclusion that the
separately documented third-party distribution/repackaging questions are
resolved. Target-specific lock entries are inventoried without assuming
that all are linked into the distributed WASM.

## zip 9.9.0 license refresh

The Dependabot update changes only the version and registry checksum of the
existing `zip` entry in `Cargo.lock`, retaining the 114-package inventory.
The release-source [`Cargo.toml`](https://github.com/zip-rs/zip2/blob/14ded2960736eac53da02675114679892cf686b3/Cargo.toml)
declares version 9.9.0 and `MIT`; its
[`LICENSE`](https://github.com/zip-rs/zip2/blob/14ded2960736eac53da02675114679892cf686b3/LICENSE)
is byte-identical to the v9.8.2 license (Git blob
`84d5f4d7aff4675d822d01470c01e150465a72bf`). Both manifests and license files
were read on 2026-12-12. This establishes release-source licensing, not an
independent registry-archive download or checksum verification.

## zip 9.10.0 license refresh

The Dependabot update replaces only the existing `zip` version and registry
checksum in `Cargo.lock`; the 114-package inventory is unchanged. The exact
[crates.io archive](https://static.crates.io/crates/zip/zip-9.10.0.crate) matches
the lockfile SHA-256
`9fffaf455379727f22cc7e9c3cbb53957829e61d7d92d8462d626e7f9114d304`.
Its manifest declares version 9.10.0 and `MIT`, and its `LICENSE` is
byte-identical to the 9.9.0 registry-archive license (Git blob
`84d5f4d7aff4675d822d01470c01e150465a72bf`).

## pin-project-lite 0.2.19 transitive repair

The yanked pin-project-lite 0.2.17 entry was replaced with the non-yanked
0.2.19 release using native Cargo lock generation. The exact downloaded
archive checksum was verified against Cargo.lock in
[run 47013633592](https://github.com/luceat-lux-vestra/zed-spring-tools/actions/runs/47013633592); its manifest declares
Apache-2.0 OR MIT, and both license files were read. No other package
identity changed and the 114-entry count remains unchanged.

The Java bridge under `bridge/` is this project's own source, compiled by
`build.rs` with `javac --release 21` and embedded in the WASM. It adds no
third-party dependency.
