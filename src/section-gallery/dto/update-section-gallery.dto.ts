import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  ValidateNested,
} from "class-validator";
import { GALLERY_AREAS, GALLERY_BRANCHES } from "../section-gallery.entity";

export class GalleryPhotoDto {
  @IsString()
  @MaxLength(500)
  image: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  caption_en?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  caption_ar?: string | null;

  @IsOptional()
  @IsIn(GALLERY_AREAS)
  area?: string | null;

  @IsOptional()
  @IsIn(GALLERY_BRANCHES)
  branch?: string | null;
}

export class GalleryContentDto {
  @IsNumber()
  @Type(() => Number)
  language_id: number;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  title?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  subtitle?: string | null;
}

export class UpdateSectionGalleryDto {
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GalleryContentDto)
  content: GalleryContentDto[];

  @IsArray()
  @ArrayMaxSize(60)
  @ValidateNested({ each: true })
  @Type(() => GalleryPhotoDto)
  photos: GalleryPhotoDto[];
}
