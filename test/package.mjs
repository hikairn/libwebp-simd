import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { load } from "libwebp-simd";

const decode = await load(
  await readFile(fileURLToPath(import.meta.resolve("libwebp-simd/decoder.wasm"))),
);
const { width, height } = decode(await readFile("lossy.webp"));
if (width !== 131 || height !== 97) throw new Error("The package does not work.");
