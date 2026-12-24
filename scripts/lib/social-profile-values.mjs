import { createHash } from "node:crypto";

/** Collect manifest-defined outputs and their expected export dimensions. */
export function outputSpecifications(manifest) {
  return Object.values(manifest.platforms).flatMap((specification) => [
    { path: specification.avatar.output, width: specification.avatar.width, height: specification.avatar.height },
    { path: specification.banner.output, width: specification.banner.width, height: specification.banner.height },
    {
      path: specification.banner.master_output,
      width: specification.banner.width * specification.banner.master_scale,
      height: specification.banner.height * specification.banner.master_scale
    },
    {
      path: specification.preview_fixture.output,
      width: specification.preview_fixture.width,
      height: specification.preview_fixture.height
    }
  ]);
}

/** Round geometry values to two decimal places for compact generated markup. */
export function formatNumber(value) {
  return Number(value.toFixed(2));
}

/** Convert a six-digit hex colour to an rgba colour with the supplied alpha. */
export function withAlpha(hex, alpha) {
  const channels = hex.match(/[0-9a-f]{2}/gi)?.map((channel) => Number.parseInt(channel, 16));
  if (channels?.length !== 3) throw new Error(`Expected a six-digit hex colour; received ${hex}.`);
  return `rgba(${channels.join(", ")}, ${alpha})`;
}

/** Return the SHA-256 hexadecimal digest of an input buffer or string. */
export function sha256(value) {
  return createHash("sha256").update(value).digest("hex");
}

/** Sort the top-level object keys for stable serialisation. */
export function sortObject(value) {
  return Object.fromEntries(Object.entries(value).sort(([left], [right]) => left.localeCompare(right)));
}

/** Escape text before interpolating it into generated HTML. */
export function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}
