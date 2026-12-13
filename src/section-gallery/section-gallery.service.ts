import { Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { UpdateSectionGalleryDto } from "./dto/update-section-gallery.dto";
import { GalleryContent, GalleryPhoto, SectionGallery } from "./section-gallery.entity";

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
    photos: GalleryPhoto[];
  } | null> {
    const gallery = await this.get();
    if (!gallery) return null;
    if (!gallery.is_active) return { is_active: false, content: [], photos: [] };
    return {
      is_active: true,
      content: gallery.content ?? [],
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
    const photos: GalleryPhoto[] = dto.photos.map(photo => ({
      image: photo.image,
      caption_en: text(photo.caption_en),
      caption_ar: text(photo.caption_ar),
      area: (photo.area as GalleryPhoto["area"]) || null,
      branch: (photo.branch as GalleryPhoto["branch"]) || null,
    }));
    const gallery = this.repository.merge(existing ?? this.repository.create(), {
      is_active: dto.is_active ?? true,
      content,
      photos,
    });
    const saved = await this.repository.save(gallery);
    return { is_active: saved.is_active, content: saved.content ?? [], photos: saved.photos ?? [] };
  }
}
