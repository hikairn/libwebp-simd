#!/bin/bash
# Compiles the decoder of libwebp to dist/decoder.wasm. `npm run compile` runs it with Emscripten.
set -euo pipefail
folder=$(realpath "$(dirname "$0")")
# The package has the version of libwebp. What follows a dash is a change of ours.
version=$(sed --quiet --regexp-extended 's/^  "version": "([0-9.]+).*/\1/p' "$folder/package.json")

cd "$(mktemp --directory)"
site=https://storage.googleapis.com/downloads.webmproject.org/releases/webp
curl --fail --silent --show-error --location --retry 3 \
  --output libwebp.tar.gz "$site/libwebp-$version.tar.gz"
sha256sum --check "$folder/libwebp.sha256"
tar --extract --file=libwebp.tar.gz --strip-components=1

# Only what reads pictures. The files for processors of another kind leave themselves empty.
sources=$(ls src/{dec,dsp,utils}/*.c | grep --invert-match --extended-regexp 'enc|cost|ssim')
mkdir --parents "$folder/dist"
# Emscripten turns the SSE code of libwebp into the SIMD of WebAssembly.
# shellcheck disable=SC2086
emcc -O3 -DNDEBUG -msimd128 -msse4.1 -fno-strict-aliasing -I. -Isrc $sources \
  --no-entry -sSTANDALONE_WASM -sALLOW_MEMORY_GROWTH \
  -sEXPORTED_FUNCTIONS=_malloc,_free,_WebPGetInfo,_WebPDecodeRGBAInto \
  -o "$folder/dist/decoder.wasm"
