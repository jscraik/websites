import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { productPictures } from "./product-pictures";

/** Reads a WebP file's size from its header. The three kinds each store it differently. */
function webpSize(file: Buffer) {
  const kind = file.toString("latin1", 12, 16);
  if (kind === "VP8X") return { width: file.readUIntLE(24, 3) + 1, height: file.readUIntLE(27, 3) + 1 };
  if (kind === "VP8L") {
    const bits = file.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
  }
  return { width: file.readUInt16LE(26) & 0x3fff, height: file.readUInt16LE(28) & 0x3fff };
}

describe("productPictures", () => {
  // The page reserves this much space before a picture arrives, so a wrong size makes the page jump.
  it.each(Object.entries(productPictures))("gives %s the size of its file", (_, { src, width, height }) => {
    expect(webpSize(readFileSync(`public${src}`))).toEqual({ width, height });
  });
});
