import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UpdateSectionGalleryDto } from "./dto/update-section-gallery.dto";
import {
  DEFAULT_GALLERY_CATEGORIES,
  GalleryCategory,
  GalleryContent,
  GalleryPhoto,
  SectionGallery,
} from "./section-gallery.entity";

@Injectable()
export class SectionGalleryService {
  constructor(
    @InjectRepository(SectionGallery)
    private readonly repository: Repository<SectionGallery>,
  ) {}

  /** The gallery record, or null before it is first saved. */
  async get(): Promise<SectionGallery | null> {
    const [gallery] = await this.repository.find({ order: { id: "ASC" }, take: 1 });
    return gallery ?? null;
  }

  /** For the admin form: the saved gallery, or an empty one. */
  async getForEdit() {
    const gallery = await this.get();
    return {
      is_active: gallery?.is_active ?? true,
      content: gallery?.content ?? [],
      categories: gallery?.categories ?? DEFAULT_GALLERY_CATEGORIES,
      photos: gallery?.photos ?? [],
    };
  }

  /**
   * For the website. Null until the gallery is first saved (the site then shows its built-in
   * clinic photos); `is_active: false` when an admin has hidden it.
   */
  async getActiveSectionGallery(): Promise<{
    is_active: boolean;
    content: GalleryContent[];
    categories: GalleryCategory[];
    photos: GalleryPhoto[];
  } | null> {
    const gallery = await this.get();
    if (!gallery) return null;
    if (!gallery.is_active) return { is_active: false, content: [], categories: [], photos: [] };
    return {
      is_active: true,
      content: gallery.content ?? [],
      categories: gallery.categories ?? DEFAULT_GALLERY_CATEGORIES,
      photos: (gallery.photos ?? []).filter(photo => photo?.image),
    };
  }

  /** Creates the record on the first save, then updates it. */
  async save(dto: UpdateSectionGalleryDto) {
    const existing = await this.get();
    // Copy only the known fields: the app's global validation does not strip unknown ones.
    const text = (value?: string | null) => value?.trim() || null;
    const content: GalleryContent[] = dto.content.map(item => ({
      language_id: item.language_id,
      title: text(item.title),
      subtitle: text(item.subtitle),
    }));
    // Categories without a name in either language are dropped, and repeated ids keep the first.
    const categories: GalleryCategory[] | null =
      dto.categories === undefined
        ? (existing?.categories ?? null)
        : dto.categories
            .map(category => ({
              id: category.id,
              name_en: text(category.name_en),
              name_ar: text(category.name_ar),
            }))
            .filter(
              (category, index, list) =>
                (category.name_en || category.name_ar) &&
                list.findIndex(other => other.id === category.id) === index,
            );
    const known = new Set((categories ?? DEFAULT_GALLERY_CATEGORIES).map(category => category.id));
    const photos: GalleryPhoto[] = dto.photos.map(photo => ({
      image: photo.image,
      caption_en: text(photo.caption_en),
      caption_ar: text(photo.caption_ar),
      area: photo.area && known.has(photo.area) ? photo.area : null,
      branch: (photo.branch as GalleryPhoto["branch"]) || null,
    }));
    const gallery = this.repository.merge(existing ?? this.repository.create(), {
      is_active: dto.is_active ?? true,
      content,
      categories,
      photos,
    });
    const saved = await this.repository.save(gallery);
    return {
      is_active: saved.is_active,
      content: saved.content ?? [],
      categories: saved.categories ?? DEFAULT_GALLERY_CATEGORIES,
      photos: saved.photos ?? [],
    };
  }
}
