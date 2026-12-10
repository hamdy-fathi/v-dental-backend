import { Type } from "class-transformer";
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import { User } from "src/users/user.entity";

export const DOCTOR_BRANCHES = ["new-cairo", "nasr-city"];

export class DoctorDto {
  @IsString()
  @MaxLength(100)
  name: string;

  @IsString()
  @MaxLength(200)
  short_description: string;

  @IsString()
  small_image: string;

  // Optional: leave empty when the doctor has no profile (the site then hides the icon).
  @ValidateIf((doctor: DoctorDto) => Boolean(doctor.facebook?.trim()))
  @IsUrl()
  facebook?: string;

  @ValidateIf((doctor: DoctorDto) => Boolean(doctor.instagram?.trim()))
  @IsUrl()
  instagram?: string;

  @IsString()
  image_main: string;

  // Branches this doctor works at; the website lists the doctor on those branch pages.
  @IsOptional()
  @IsArray()
  @IsIn(DOCTOR_BRANCHES, { each: true })
  branches?: string[];
}

export class SectionDoctorsContentDto {
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  id?: number;

  // Language ID
  @IsNumber()
  language_id: number;

  // Title
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  // Description
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  // Doctors array as JSONB
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DoctorDto)
  @IsOptional()
  doctors?: DoctorDto[];

  // Is active/visible
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}

export class SectionDoctorsUpdateContentDto {
  // ID for updates
  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  id: number;

  // Language ID
  @IsNumber()
  language_id: number;

  // Title
  @IsString()
  @IsOptional()
  @MaxLength(100)
  title?: string;

  // Description
  @IsString()
  @IsOptional()
  @MaxLength(500)
  description?: string;

  // Doctors array as JSONB
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DoctorDto)
  @IsOptional()
  doctors?: DoctorDto[];

  // Is active/visible
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;
}

export class CreateSectionDoctorsDto {
  // Content array for multiple languages
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionDoctorsContentDto)
  content: SectionDoctorsContentDto[];

  createdBy: User;
}

export class UpdateSectionDoctorsDto {
  // Content array for multiple languages with IDs
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SectionDoctorsUpdateContentDto)
  content: SectionDoctorsUpdateContentDto[];

  createdBy: User;
}
