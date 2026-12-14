import { getStore } from "@netlify/blobs";
import { RecapRepository } from "./recapRepository";

/**
 * Recap storage on Netlify Blobs, in a site-wide store named "recaps".
 * Each recap is stored as JSON under its slug, plus a small index entry
 * under "by-username-year:<username>:<year>" for the cache lookup.
 * Site-wide stores persist across deploys, so /r/:slug links keep working.
 * See https://docs.netlify.com/build/data-and-storage/netlify-blobs/
 */
export function getRecapRepository(): RecapRepository {
  return new RecapRepository(getStore("recaps"));
}
