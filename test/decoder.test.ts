import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { expect, test } from "vitest";
import { load } from "../src/index.ts";
import sums from "./pictures/sums.json" with { type: "json" };

const decoder = await readFile(new URL("../dist/decoder.wasm", import.meta.url));
const decode = await load(decoder);
const open = (name: string) => readFile(new URL(`pictures/${name}.webp`, import.meta.url));
const sumOf = (bytes: Uint8ClampedArray) => createHash("sha256").update(bytes).digest("hex");
const PICTURES = Object.entries(sums);

/**
 * The sums are those of the pixels that libwebp 1.6.0 gives outside of WebAssembly, through
 * ImageMagick.
 */
test.each(PICTURES)(
  "%s: the same pixels as with the libwebp of a computer",
  async (name, { width, height, sum }) => {
    const picture = decode(await open(name));
    expect([picture.width, picture.height, picture.data.length]).toEqual([
      width,
      height,
      4 * width * height,
    ]);
    expect(sumOf(picture.data)).toBe(sum);
  },
);

test("the decoder uses SIMD", () => {
  // Opcode v128.load: 0xfd 0x00, then how it is aligned (16 bytes at most) and from where.
  const loads = decoder.reduce(
    (count, byte, i) =>
      count + Number(byte === 0xfd && decoder[i + 1] === 0 && decoder[i + 2] <= 4),
    0,
  );
  expect(loads).toBeGreaterThan(100);
});

test("a module can be shared", async () => {
  const other = await load(await WebAssembly.compile(decoder));
  expect(sumOf(other(await open("lossy")).data)).toBe(sums.lossy.sum);
});

test("anything else is refused, and the next picture still opens", async () => {
  const file = await open("lossless");
  expect(() => decode(new Uint8Array())).toThrow("not a WebP picture");
  expect(() => decode(new Uint8Array(1000))).toThrow("not a WebP picture");
  expect(() => decode(file.subarray(0, file.length >> 1))).toThrow("damaged");
  expect(() => decode(new Uint8Array(file).fill(255, 200))).toThrow("damaged");
  expect(sumOf(decode(file).data)).toBe(sums.lossless.sum);
});

test("an animated picture is refused", async () => {
  const file = await open("animated");
  expect(() => decode(file)).toThrow("animated");
});

test("the memory is given back, even after a damaged picture", async () => {
  const file = await open("large");
  const damaged = file.subarray(0, file.length >> 1);
  // Together they would need more than the 2 GB that there can be.
  for (let i = 0; i < 2500; i++) {
    decode(file);
    expect(() => decode(damaged)).toThrow("damaged");
  }
}, 120_000);
