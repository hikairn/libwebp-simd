<h1 align="center">libwebp-simd</h1>

<p align="center"><strong>The WebP decoder of Google, compiled to WebAssembly with SIMD.</strong></p>

<p align="center">
  <a href="https://github.com/hikairn/libwebp-simd/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/hikairn/libwebp-simd/check.yml?label=Check&logo=githubactions&logoColor=white" alt="Check status"></a>
  <a href="https://github.com/hikairn/libwebp-simd/releases/latest"><img src="https://img.shields.io/github/v/release/hikairn/libwebp-simd?label=Release&logo=github&logoColor=white" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-BSD_3--Clause-blue" alt="License: BSD 3-Clause"></a>
</p>

---

- **The exact pixels**, for pictures that hold data. Browsers may change colors to suit the screen, or to protect privacy.
- **In workers too**, one call for each picture, without a canvas.
- **SIMD**, from the SSE code of libwebp.
- **Only what decodes**: still pictures, with or without loss, with or without transparency. It does not read animations and does not write WebP.

## Use it

```sh
npm install https://github.com/hikairn/libwebp-simd/releases/latest/download/libwebp-simd.tgz
```

```ts
import { load } from "libwebp-simd";

const decode = await load();
const { width, height, data } = decode(new Uint8Array(await file.arrayBuffer()));
```

`load` finds the compiled code beside its own file. When a bundler moves it, give its address, as with Vite:

```ts
import url from "libwebp-simd/decoder.wasm?url";

const decode = await load(url);
```

It also takes the bytes, as in Node, or a `WebAssembly.Module`, to compile once for many workers.

## Work on it

Docker compiles the decoder, with the version of Emscripten that `Dockerfile` names.

```sh
npm install
npm run compile
npm test
```

Each week, a new version of libwebp or of Emscripten is compiled, tested and proposed as a pull request.

To publish, change the version in `package.json`, then push a tag such as `v1.0.1`.

## License

[BSD 3-Clause](LICENSE), as libwebp itself, with its [grant of patents](PATENTS). Keep the license with your copies.
