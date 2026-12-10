import { Injectable } from "@nestjs/common";
import * as fs from "fs";
import * as path from "path";
import * as sharp from "sharp";

@Injectable()
export class UploadsService {
  async handleFilesUpload(files: Array<Express.Multer.File>) {
    const processedFiles = [];

    for (const file of files) {
      if (UploadsService.WEBP_SOURCE_TYPES.includes(file.mimetype)) {
        const converted = await this.convertToWebp(file);
        processedFiles.push({
          name: `uploads/${converted.filename}`,
          originalSize: file.size,
          compressedSize: converted.size,
          compressionRatio: Math.round((1 - converted.size / file.size) * 100),
        });
      } else {
        // SVG and PDF are stored as uploaded.
        processedFiles.push({
          name: `uploads/${file.filename}`,
        });
      }
    }

    return processedFiles;
  }

  private static readonly WEBP_SOURCE_TYPES = [
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
  ];

  /**
   * Saves a photo as WebP (max 1600 px on the longest side) under the same descriptive name with a
   * .webp extension, and removes the original. If conversion fails the original is kept.
   */
  private async convertToWebp(
    file: Express.Multer.File,
  ): Promise<{ filename: string; size: number }> {
    const uploadPath = process.env.UPLOADS_PATH || "/var/www/v-dental-backend/uploads";
    const originalPath = path.join(uploadPath, file.filename);
    const webpFilename = `${path.parse(file.filename).name}.webp`;
    const webpPath = path.join(uploadPath, webpFilename);
    const tempPath = `${webpPath}.tmp`;

    try {
      // Read into memory first: sharp keeps an input file open on Windows, which blocks the unlink below.
      const input = fs.readFileSync(originalPath);
      const render = (quality: number) =>
        sharp(input)
          .rotate()
          .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
          .webp({ quality, effort: 5 })
          .toFile(tempPath);

      let info = await render(80);
      if (info.size > 300 * 1024) {
        info = await render(65);
      }

      fs.unlinkSync(originalPath);
      fs.renameSync(tempPath, webpPath);
      return { filename: webpFilename, size: info.size };
    } catch (error) {
      console.error("Error converting image to WebP:", error);
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      return { filename: file.filename, size: file.size };
    }
  }
}
