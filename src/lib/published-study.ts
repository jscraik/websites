import { getEntry } from "astro:content";
import { workRoute } from "./portfolio";

/** Omit links to missing, draft or unlisted studies, even on other study pages. */
export async function publishedStudy(id: string) {
  const entry = await getEntry("work", id);
  return entry?.data.publicationState === "published" ? workRoute(entry) : undefined;
}
