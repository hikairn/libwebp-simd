export interface Picture {
  width: number;
  height: number;
  /**
   * Red, green, blue and opacity of each pixel, row by row. Ready for `new ImageData(data, width)`.
   */
  data: Uint8ClampedArray<ArrayBuffer>;
}

/** What the compiled code gives. Places in the memory are in bytes. */
interface Exports extends WebAssembly.Exports {
  memory: WebAssembly.Memory;
  _initialize(): void;
  malloc(bytes: number): number;
  free(at: number): void;
  WebPGetInfo(file: number, size: number, width: number, height: number): number;
  WebPDecodeRGBAInto(file: number, size: number, pixels: number, room: number, row: number): number;
}

/** What the compiled code asks of its host: nothing of use here. */
const HOST = { env: { emscripten_notify_memory_growth() {} } };

/**
 * Where the compiled code is: its address, its bytes, or the module itself, which can be sent to
 * workers.
 */
export type Source = string | URL | BufferSource | WebAssembly.Module;

async function start(source: Source): Promise<Exports> {
  if (source instanceof WebAssembly.Module)
    return (await WebAssembly.instantiate(source, HOST)).exports as Exports;
  const { instance } =
    typeof source === "string" || source instanceof URL
      ? await WebAssembly.instantiateStreaming(fetch(source), HOST)
      : await WebAssembly.instantiate(source, HOST);
  return instance.exports as Exports;
}

/** Loads the decoder. Gives what reads a WebP picture, which fails on anything else. */
export async function load(
  source: Source = new URL("./decoder.wasm", import.meta.url),
): Promise<(file: Uint8Array) => Picture> {
  const code = await start(source);
  code._initialize();

  return (file) => {
    const held: number[] = [];
    const hold = (bytes: number) => {
      const at = code.malloc(bytes);
      if (!at) throw new RangeError("There is not enough memory for this picture.");
      held.push(at);
      return at;
    };
    try {
      const [from, sizes] = [hold(file.length || 1), hold(8)];
      new Uint8Array(code.memory.buffer).set(file, from);
      if (!code.WebPGetInfo(from, file.length, sizes, sizes + 4))
        throw new TypeError("This is not a WebP picture.");
      const [width, height] = new Int32Array(code.memory.buffer, sizes, 2);
      const bytes = 4 * width * height;
      const to = hold(bytes);
      if (!code.WebPDecodeRGBAInto(from, file.length, to, bytes, 4 * width))
        throw new TypeError("This WebP picture is damaged, or it is animated.");
      return { width, height, data: new Uint8ClampedArray(code.memory.buffer, to, bytes).slice() };
    } finally {
      for (const at of held) code.free(at);
    }
  };
}
