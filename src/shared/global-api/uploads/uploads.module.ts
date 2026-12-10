import { Global, Module } from "@nestjs/common";
import { MulterModule } from "@nestjs/platform-express";
import { diskStorage } from "multer";
import * as fs from "fs";
import { SimpleUploadController } from "./simple-upload.controller";
import { UploadsController } from "./uploads.controller";
import { UploadsService } from "./uploads.service";
import { descriptiveFilename } from "./upload-filename";

@Global()
@Module({
  imports: [
    MulterModule.register({
      storage: diskStorage({
        destination: (req, file, cb) => {
          const uploadsPath = process.env.UPLOADS_PATH || "/var/www/v-dental-backend/uploads";

          // Ensure uploads directory exists
          if (!fs.existsSync(uploadsPath)) {
            fs.mkdirSync(uploadsPath, { recursive: true });
          }

          cb(null, uploadsPath);
        },
        filename: (req, file, cb) => {
          cb(null, descriptiveFilename(file.originalname));
        },
      }),
    }),
  ],
  controllers: [UploadsController, SimpleUploadController],
  providers: [UploadsService],
})
export class UploadsModule {}
