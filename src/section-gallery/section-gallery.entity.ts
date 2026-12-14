import { BaseMemberEntity } from "src/shared/entities/base.entity";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

/**
 * A filter button on the website. Photos point to a category by id, so renaming one keeps its
 * photos. Ids are lowercase letters, digits and dashes.
 */
export type GalleryCategory = {
  id: string;
  name_en?: string | null;
  name_ar?: string | null;
};

/** Used until an admin saves their own list. The ids match the photos' earlier fixed areas. */
export const DEFAULT_GALLERY_CATEGORIES: GalleryCategory[] = [
  { id: "reception", name_en: "Reception & waiting", name_ar: "الاستقبال والانتظار" },
  { id: "rooms", name_en: "Treatment rooms", name_ar: "غرف العلاج" },
  { id: "entrance", name_en: "Entrance", name_ar: "المدخل" },
  { id: "team", name_en: "Our team", name_ar: "فريقنا" },
  { id: "equipment", name_en: "Equipment", name_ar: "الأجهزة" },
];
export const MAX_GALLERY_CATEGORIES = 12;

/** Which branch a photo shows ("both" when it applies to either). */
export const GALLERY_BRANCHES = ["both", "new-cairo", "nasr-city"] as const;
export type GalleryBranch = (typeof GALLERY_BRANCHES)[number];

export type GalleryPhoto = {
  /** Upload path, e.g. "uploads/v-dental-reception.webp". */
  image: string;
  caption_en?: string | null;
  caption_ar?: string | null;
  /** The category id. */
  area?: string | null;
  branch?: GalleryBranch | null;
};

export type GalleryContent = {
  language_id: number;
  title?: string | null;
  subtitle?: string | null;
};

/**
 * The homepage "Inside the clinic" gallery. A single record: the photos are shared by both
 * languages (each photo carries an English and an Arabic caption), so they are uploaded once.
 */
@Entity()
export class SectionGallery extends BaseMemberEntity {
  @PrimaryGeneratedColumn()
  id: number;

  // Section title and subtitle per language.
  @Column("jsonb", { nullable: true })
  content: GalleryContent[] | null;

  // Filter buttons in display order; null until an admin saves their own list.
  @Column("jsonb", { nullable: true })
  categories: GalleryCategory[] | null;

  // Photos in display order; the first one is shown largest.
  @Column("jsonb", { nullable: true })
  photos: GalleryPhoto[] | null;

  // Shown on the homepage.
  @Column({ default: true })
  is_active: boolean;
}
