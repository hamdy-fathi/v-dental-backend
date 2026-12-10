import { Controller, Post, UploadedFile, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";

@Controller()
export class SimpleUploadController {
  // Requires a signed-in admin (default auth). It used to be public, which let anyone upload
  // any file type to the site's /uploads folder. Nothing in the admin or website calls it.
  @Post("upload")
  @UseInterceptors(FileInterceptor("file"))
  uploadFile(@UploadedFile() file: Express.Multer.File) {
    return { url: `/uploads/${file.filename}` };
  }
}
