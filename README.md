<h1 align="center">libwebp-simd</h1>

<p align="center"><strong>The WebP decoder of Google, compiled to WebAssembly with SIMD.</strong></p>

<p align="center">
  <a href="https://github.com/hikairn/libwebp-simd/actions/workflows/check.yml"><img src="https://img.shields.io/github/actions/workflow/status/hikairn/libwebp-simd/check.yml?label=Check&logo=githubactions&logoColor=white" alt="Check status"></a>
  <a href="https://github.com/hikairn/libwebp-simd/releases/latest"><img src="https://img.shields.io/github/v/release/hikairn/libwebp-simd?label=Release&logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI%2BPHBhdGggZD0iTTEyLjU4NiAyLjU4NkEyIDIgMCAwIDAgMTEuMTcyIDJINGEyIDIgMCAwIDAtMiAydjcuMTcyYTIgMiAwIDAgMCAuNTg2IDEuNDE0bDguNzA0IDguNzA0YTIuNDI2IDIuNDI2IDAgMCAwIDMuNDIgMGw2LjU4LTYuNThhMi40MjYgMi40MjYgMCAwIDAgMC0zLjQyeiI%2BPC9wYXRoPjxjaXJjbGUgY3g9IjcuNSIgY3k9IjcuNSIgcj0iLjUiIGZpbGw9IndoaXRlIj48L2NpcmNsZT48L3N2Zz4%3D" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-BSD_3--Clause-blue?logo=data%3Aimage%2Fsvg%2Bxml%3Bbase64%2CPHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIyNCIgaGVpZ2h0PSIyNCIgdmlld0JveD0iMCAwIDI0IDI0IiBmaWxsPSJub25lIiBzdHJva2U9IndoaXRlIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIgc3Ryb2tlLWxpbmVqb2luPSJyb3VuZCI%2BPHBhdGggZD0iTTEyIDN2MTgiPjwvcGF0aD48cGF0aCBkPSJtMTkgOCAzIDhhNSA1IDAgMCAxLTYgMHpWNyI%2BPC9wYXRoPjxwYXRoIGQ9Ik0zIDdoMWExNyAxNyAwIDAgMCA4LTIgMTcgMTcgMCAwIDAgOCAyaDEiPjwvcGF0aD48cGF0aCBkPSJtNSA4IDMgOGE1IDUgMCAwIDEtNiAwelY3Ij48L3BhdGg%2BPHBhdGggZD0iTTcgMjFoMTAiPjwvcGF0aD48L3N2Zz4%3D" alt="License: BSD 3-Clause"></a>
</p>

---

It gives the exact pixels of a picture, which matters when they hold data, because browsers may
change colors to suit the screen or to protect privacy. It needs no canvas, so it also runs in
workers. Its SIMD comes from the SSE code of libwebp.

It reads still pictures, with or without loss and transparency. It does not read animations and does
not write WebP.

## Use it

npm only installs packages from the address of a release when the project allows it, so add this
line to its `.npmrc`:

```ini
allow-remote=root
```

Then install the [version](https://github.com/hikairn/libwebp-simd/releases) that you want:

```sh
npm install https://github.com/hikairn/libwebp-simd/releases/download/v1.6.0/libwebp-simd.tgz
```

```ts
import { load } from "libwebp-simd";

const decode = await load();
const { width, height, data } = decode(new Uint8Array(await file.arrayBuffer()));
```

`load` finds the compiled code beside its own file. When a bundler moves it, give its address, as
with Vite:

```ts
import url from "libwebp-simd/decoder.wasm?url";

const decode = await load(url);
```

It also takes the bytes, as in Node, or a `WebAssembly.Module`, to compile once for many workers.

## Work on it

You need Docker, which compiles the decoder with the version of Emscripten in `Dockerfile`.

```sh
npm install
npm run compile
npm test
```

The package has the version of libwebp that it holds. When something else changes here, a number
follows, as in `1.6.0-1`.

Each week, a bot looks for a new version of libwebp, compiles it, tests it, and opens a pull
request. Dependabot does the same for Emscripten and the other tools.

To publish, push a tag with the version of `package.json`, such as `v1.6.0`.

## License

[BSD 3-Clause](LICENSE), as libwebp itself, with its [grant of patents](PATENTS). Keep the license
with your copies.
