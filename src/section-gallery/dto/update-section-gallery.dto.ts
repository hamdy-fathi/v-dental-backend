import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  ValidateNested,
} from "class-validator";
import { GALLERY_BRANCHES, MAX_GALLERY_CATEGORIES } from "../section-gallery.entity";

const CATEGORY_ID = /^[a-z0-9][a-z0-9-]{0,39}$/;

export class GalleryCategoryDto {
  @IsString()
  @Matches(CATEGORY_ID)
  id: string;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  name_en?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(40)
  name_ar?: string | null;
}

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

  // The category id. Ids not in the saved categories are dropped when saving.
  @IsOptional()
  @IsString()
  @MaxLength(40)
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

  // Optional so an older admin page that doesn't send categories leaves them as they are.
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_GALLERY_CATEGORIES)
  @ValidateNested({ each: true })
  @Type(() => GalleryCategoryDto)
  categories?: GalleryCategoryDto[];

  @IsArray()
  @ArrayMaxSize(60)
  @ValidateNested({ each: true })
  @Type(() => GalleryPhotoDto)
  photos: GalleryPhotoDto[];
}
