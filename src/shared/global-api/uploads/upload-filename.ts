import { extname } from "path";

/**
 * File name for an upload, based on the uploader's file name so images get descriptive URLs
 * (good for image search): "Clinic Reception New Cairo.JPG" -> "clinic-reception-new-cairo-lr3k9x2a.jpg".
 * Non-Latin names fall back to "image". A short time-based suffix keeps names unique.
 */
export function descriptiveFilename(originalName: string): string {
  const ext = extname(originalName).toLowerCase();
  const base = originalName
    .slice(0, originalName.length - ext.length)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60)
    .replace(/-+$/, "");
  const unique = `${Date.now().toString(36)}${Math.floor(Math.random() * 1296).toString(36)}`;
  return `${base || "image"}-${unique}${ext}`;
}
