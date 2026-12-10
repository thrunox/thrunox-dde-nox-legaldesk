# @melandlabs/qpdf-wasm

This package ships a WebAssembly build of **qpdf 12.4.2** together with the
two C libraries qpdf links against. Those third-party components keep their
own licenses; this package is distributed under the Apache License 2.0
(see `LICENSE`).

## Bundled third-party components

### qpdf — Apache License 2.0

- Upstream: https://github.com/qpdf/qpdf
- Version: 12.4.2, commit `4eba95899886e851cc41d76886483b347612f2a8`
- Copyright 2005-2021 Jay Berkenbilt, 2022-2026 Jay Berkenbilt and Manfred Holger
- License text: `licenses/qpdf-LICENSE.txt`
- Upstream NOTICE, including the public-domain Rijndael implementation and the
  sphlib-derived SHA-2 code: `licenses/qpdf-NOTICE.md`

### zlib — zlib license

- Upstream: https://github.com/madler/zlib
- Version 1.2.12, commit `21767c654d31d2dccdde4330529775c6c5fd5389`
- Copyright (C) 1995-2022 Jean-loup Gailly and Mark Adler
- License text: `licenses/zlib-LICENSE.txt`

### libjpeg-turbo — IJG License, BSD-3-Clause and zlib license

- Upstream: https://github.com/ImageMagick/jpeg-turbo
- Commit `7aa2a898c564041a24b09d0a6e780aaa632d08d3`
- License texts: `licenses/jpeg-turbo-LICENSE.md` (roll-up), and
  `licenses/jpeg-turbo-README.ijg` (the IJG license it refers to)

## Build script

The Docker build is derived from
[neslinesli93/qpdf-wasm](https://github.com/neslinesli93/qpdf-wasm)
(ISC licensed) — `licenses/upstream-packaging-LICENSE.txt`.

## Modifications made to the upstream build

The published binary is not the one neslinesli93/qpdf-wasm distributes:

- `build.sh` compiles with `-fwasm-exceptions`. Without it Emscripten removes
  libqpdf's `catch` blocks, and qpdf can then neither repair a structurally
  damaged file nor report "needs a password" through its exit status.
- `build.sh` exports `print` and `printErr` so callers can capture qpdf's
  output instead of it going to `console.log` / `console.error`.
- `build.sh` builds qpdf with `-DBUILD_SHARED_LIBS=OFF`; under Emscripten the
  shared and static targets both write `libqpdf.a` and race in a parallel
  build.
- `Dockerfile` pins qpdf 12.4.2 and takes the Emscripten image as a build
  argument, because emsdk publishes one tag per CPU architecture.
- `js/post.js` exposes `FS.unlink` and `FS.setIgnorePermissions` in addition to
  the file operations the upstream glue already exports.
