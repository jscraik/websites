import type { CollectionEntry } from "astro:content";

/** A work collection entry with its validated portfolio metadata. */
export type WorkEntry = CollectionEntry<"work">;

/** Compares collection entries by ascending metadata order. */
export const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;

/** Returns an entry's destination override or its default work detail route. */
export function workRoute(entry: Pick<WorkEntry, "id" | "data">) {
  return entry.data.href ?? "/work/" + entry.id + "/";
}
