import { BaseMemberEntity } from "src/shared/entities/base.entity";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

/** Where a photo was taken; the website turns these into filter buttons. */
export const GALLERY_AREAS = ["reception", "rooms", "entrance", "team", "equipment"] as const;
export type GalleryArea = (typeof GALLERY_AREAS)[number];

/** Which branch a photo shows ("both" when it applies to either). */
export const GALLERY_BRANCHES = ["both", "new-cairo", "nasr-city"] as const;
export type GalleryBranch = (typeof GALLERY_BRANCHES)[number];

export type GalleryPhoto = {
  /** Upload path, e.g. "uploads/v-dental-reception.webp". */
  image: string;
  caption_en?: string | null;
  caption_ar?: string | null;
  area?: GalleryArea | null;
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

  // Photos in display order; the first one is shown largest.
  @Column("jsonb", { nullable: true })
  photos: GalleryPhoto[] | null;

  // Shown on the homepage.
  @Column({ default: true })
  is_active: boolean;
}
