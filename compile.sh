#!/bin/bash
# Compiles the decoder of libwebp to dist/decoder.wasm. To run in the image of Emscripten: `npm run compile`.
set -euo pipefail
folder=$(realpath "$(dirname "$0")")
# shellcheck source=libwebp.env
source "$folder/libwebp.env"

cd "$(mktemp --directory)"
curl --fail --silent --show-error --location --retry 3 --output libwebp.tar.gz "https://storage.googleapis.com/downloads.webmproject.org/releases/webp/libwebp-$VERSION.tar.gz"
sha256sum --check <<< "$SUM  libwebp.tar.gz"
tar --extract --file=libwebp.tar.gz --strip-components=1

# Only what reads pictures. The files for processors of another kind leave themselves empty.
sources=$(ls src/dec/*.c src/dsp/*.c src/utils/*.c | grep --invert-match --extended-regexp 'enc|cost|ssim')
mkdir --parents "$folder/dist"
# Emscripten turns the SSE code of libwebp into the SIMD of WebAssembly.
# shellcheck disable=SC2086
emcc -O3 -DNDEBUG -msimd128 -msse4.1 -fno-strict-aliasing -I. -Isrc $sources \
  --no-entry -sSTANDALONE_WASM -sALLOW_MEMORY_GROWTH -sEXPORTED_FUNCTIONS=_malloc,_free,_WebPGetInfo,_WebPDecodeRGBAInto -o "$folder/dist/decoder.wasm"
