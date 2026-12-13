import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { SectionGalleryController } from "./section-gallery.controller";
import { SectionGallery } from "./section-gallery.entity";
import { SectionGalleryService } from "./section-gallery.service";

@Module({
  imports: [TypeOrmModule.forFeature([SectionGallery])],
  controllers: [SectionGalleryController],
  providers: [SectionGalleryService],
  exports: [SectionGalleryService],
})
export class SectionGalleryModule {}
