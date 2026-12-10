import { Logger } from "@nestjs/common";
import { createHash } from "crypto";
import * as fs from "fs/promises";
import * as path from "path";
import * as sharp from "sharp";

const logger = new Logger("BlogContent");

/**
 * URL-safe blog slug: trimmed, lower-case, spaces to hyphens, letters/digits/hyphens only
 * (Arabic letters are kept). "Teeth Whitening " -> "teeth-whitening".
 */
export function normalizeBlogSlug(value?: string | null): string {
  return (value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{N}-]+/gu, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
}

// <img ... src="data:image/png;base64,....">
const INLINE_IMAGE =
  /(<img\b[^>]*?\bsrc=)(["'])data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=\s]+)\2/gi;

/**
 * The admin rich-text editor embeds pasted images as base64, which made some blog pages
 * 400-800 KB of HTML. This writes each inline image to the uploads folder as WebP and points
 * the <img> at the file instead. File names are a hash of the image, so the same image in the
 * English and Arabic text (or a re-saved post) maps to one file. Images that fail to convert
 * are left as they were.
 */
export async function extractInlineImages(html: string): Promise<string> {
  if (!html || !html.includes("data:image/")) return html;

  const uploadsPath = process.env.UPLOADS_PATH || "/var/www/v-dental-backend/uploads";
  const publicBase = (
    process.env.PUBLIC_UPLOADS_URL || "https://www.vdentaleg.com/uploads"
  ).replace(/\/+$/, "");
  await fs.mkdir(uploadsPath, { recursive: true });

  let result = html;
  for (const match of html.matchAll(INLINE_IMAGE)) {
    const [inlineTag, prefix, quote, format, data] = match;
    const buffer = Buffer.from(data.replace(/\s/g, ""), "base64");
    const filename = `blog-${createHash("sha256").update(buffer).digest("hex").slice(0, 20)}.webp`;
    const filePath = path.join(uploadsPath, filename);
    try {
      const exists = await fs.access(filePath).then(
        () => true,
        () => false,
      );
      if (!exists) {
        await sharp(buffer, { animated: format === "gif" })
          .rotate()
          .resize({ width: 1600, withoutEnlargement: true })
          .webp({ quality: 80 })
          .toFile(filePath);
      }
      result = result.replace(
        inlineTag,
        () => `${prefix}${quote}${publicBase}/${filename}${quote}`,
      );
    } catch (error) {
      logger.warn(`Could not extract an inline ${format} image: ${(error as Error).message}`);
    }
  }
  return result;
}

export async function extractInlineImagesFromContent<T extends { description?: string }>(
  content: T[],
): Promise<T[]> {
  if (!Array.isArray(content)) return content;
  return Promise.all(
    content.map(async item =>
      item?.description
        ? { ...item, description: await extractInlineImages(item.description) }
        : item,
    ),
  );
}
