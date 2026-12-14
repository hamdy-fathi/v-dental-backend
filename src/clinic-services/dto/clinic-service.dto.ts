import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
  IsDefined,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";

/** Lower-case words joined by single hyphens, e.g. "dental-implants". */
export const SERVICE_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export class ServiceStepDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  title?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1500)
  text?: string;
}

export class ServiceFaqDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  question?: string;

  @IsOptional()
  @IsString()
  @MaxLength(3000)
  answer?: string;
}

export class ServiceTextDto {
  @IsOptional() @IsString() @MaxLength(80) name?: string;
  @IsOptional() @IsString() @MaxLength(250) summary?: string;
  @IsOptional() @IsString() @MaxLength(40) short?: string;
  @IsOptional() @IsString() @MaxLength(60) book?: string;
  @IsOptional() @IsString() @MaxLength(2000) description?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(8)
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  good_for?: string[];

  @IsOptional() @IsString() @MaxLength(120) h1?: string;
  @IsOptional() @IsString() @MaxLength(600) lead?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ValidateNested({ each: true })
  @Type(() => ServiceStepDto)
  steps?: ServiceStepDto[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(12)
  @ValidateNested({ each: true })
  @Type(() => ServiceFaqDto)
  faqs?: ServiceFaqDto[];

  @IsOptional() @IsString() @MaxLength(120) seo_title?: string;
  @IsOptional() @IsString() @MaxLength(300) seo_description?: string;
}

export class ServiceContentDto {
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ServiceTextDto)
  en: ServiceTextDto;

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ServiceTextDto)
  ar: ServiceTextDto;
}

/** Everything an admin can edit; the address (slug) is set once, on create. */
export class ClinicServiceFieldsDto {
  @IsOptional()
  @IsBoolean()
  is_active?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  image?: string | null;

  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ServiceContentDto)
  content: ServiceContentDto;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  doctor_keywords?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @IsString({ each: true })
  @MaxLength(60, { each: true })
  case_keywords?: string[];

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsString({ each: true })
  @MaxLength(200, { each: true })
  blog_slugs?: string[];
}

export class CreateClinicServiceDto extends ClinicServiceFieldsDto {
  @IsString()
  @MaxLength(80)
  @Matches(SERVICE_SLUG_PATTERN, {
    message: "The address can only use lower-case letters, numbers and single hyphens.",
  })
  slug: string;
}

export class UpdateClinicServiceDto extends ClinicServiceFieldsDto {
  @IsInt()
  @Min(1)
  id: number;
}

export class ClinicServiceIdDto {
  @IsInt()
  @Min(1)
  id: number;
}

export class SetClinicServiceActiveDto extends ClinicServiceIdDto {
  @IsBoolean()
  is_active: boolean;
}

export class ReorderClinicServicesDto {
  @IsArray()
  @ArrayMaxSize(200)
  @IsInt({ each: true })
  ids: number[];
}
