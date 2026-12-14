import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  OnApplicationBootstrap,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { DataSource, Repository } from "typeorm";
import { ClinicService, ServiceLanguage, ServiceText } from "./clinic-service.entity";
import { DEFAULT_CLINIC_SERVICES } from "./clinic-services.defaults";
import {
  ClinicServiceFieldsDto,
  CreateClinicServiceDto,
  ServiceTextDto,
  UpdateClinicServiceDto,
} from "./dto/clinic-service.dto";

/** CMS blog slugs saved with typos, mapped to their public slug (as in the website's lib/blog-slugs.ts). */
const LEGACY_BLOG_SLUGS: Record<string, string> = {
  "professional-teeth-whiteningl": "professional-teeth-whitening",
};

const publicBlogSlug = (slug: string) => LEGACY_BLOG_SLUGS[slug.trim()] ?? slug.trim();

const clean = (value?: string | null) => (value ?? "").trim();

/** Trimmed, non-empty and without repeats (ignoring case). */
function cleanList(values?: string[] | null) {
  const seen = new Set<string>();
  const result: string[] = [];
  for (const value of values ?? []) {
    const text = clean(value);
    if (!text || seen.has(text.toLowerCase())) continue;
    seen.add(text.toLowerCase());
    result.push(text);
  }
  return result;
}

function cleanText(text?: ServiceTextDto | null): ServiceText {
  return {
    name: clean(text?.name),
    summary: clean(text?.summary),
    short: clean(text?.short),
    book: clean(text?.book),
    description: clean(text?.description),
    good_for: (text?.good_for ?? []).map(clean).filter(Boolean),
    h1: clean(text?.h1),
    lead: clean(text?.lead),
    steps: (text?.steps ?? [])
      .map(step => ({ title: clean(step?.title), text: clean(step?.text) }))
      .filter(step => step.title || step.text),
    faqs: (text?.faqs ?? [])
      .map(faq => ({ question: clean(faq?.question), answer: clean(faq?.answer) }))
      .filter(faq => faq.question || faq.answer),
    seo_title: clean(text?.seo_title),
    seo_description: clean(text?.seo_description),
  };
}

@Injectable()
export class ClinicServicesService implements OnApplicationBootstrap {
  readonly #logger = new Logger(ClinicServicesService.name);

  constructor(
    @InjectRepository(ClinicService)
    private readonly repository: Repository<ClinicService>,
    private readonly dataSource: DataSource,
  ) {}

  async onApplicationBootstrap() {
    try {
      await this.loadDefaultsIfEmpty();
    } catch (error) {
      this.#logger.error(`Could not load the built-in services: ${error}`);
    }
  }

  /**
   * Fills an empty table with the services the website shipped with. Deleted rows count, so this
   * runs once: deleting every service later does not bring them back.
   */
  async loadDefaultsIfEmpty() {
    if ((await this.repository.count({ withDeleted: true })) > 0) return;
    await this.repository
      .createQueryBuilder()
      .insert()
      .into(ClinicService)
      .values(
        DEFAULT_CLINIC_SERVICES.map((service, index) => ({
          ...service,
          sort_order: index,
          is_active: true,
        })),
      )
      .orIgnore()
      .execute();
    this.#logger.log(`Loaded ${DEFAULT_CLINIC_SERVICES.length} built-in services`);
  }

  /** Public: the visible services in order, as the website needs them. */
  async getActive() {
    const services = await this.repository.find({
      where: { is_active: true },
      order: { sort_order: "ASC", id: "ASC" },
    });
    return services.map(service => ({
      slug: service.slug,
      image: service.image,
      content: service.content,
      doctor_keywords: service.doctor_keywords ?? [],
      case_keywords: service.case_keywords ?? [],
      blog_slugs: service.blog_slugs ?? [],
    }));
  }

  /** Admin: every service in order, shown or hidden. */
  async list() {
    const services = await this.repository.find({ order: { sort_order: "ASC", id: "ASC" } });
    return services.map(service => this.#forAdmin(service));
  }

  async show(id: number) {
    return this.#forAdmin(await this.#find(id));
  }

  async create(dto: CreateClinicServiceDto) {
    const slug = clean(dto.slug);
    const existing = await this.repository.findOne({ where: { slug }, withDeleted: true });
    if (existing && !existing.deletedAt) {
      throw new ConflictException("Another service already uses this address.");
    }
    // A deleted service's address can be used again.
    if (existing) await this.repository.delete(existing.id);

    const { max } = await this.repository
      .createQueryBuilder("service")
      .select("MAX(service.sort_order)", "max")
      .getRawOne();
    const service = this.repository.create({
      slug,
      sort_order: (max ?? -1) + 1,
      is_active: dto.is_active ?? true,
      image: null,
      doctor_keywords: [],
      case_keywords: [],
      blog_slugs: [],
      ...this.#fields(dto),
    });
    return this.#forAdmin(await this.repository.save(service));
  }

  /** The address (slug) never changes here. */
  async update(dto: UpdateClinicServiceDto) {
    const service = await this.#find(dto.id);
    Object.assign(service, this.#fields(dto));
    return this.#forAdmin(await this.repository.save(service));
  }

  /** `ids` is every service in its new order. */
  async reorder(ids: number[]) {
    const current = await this.repository.find({ select: { id: true } });
    const known = new Set(current.map(service => service.id));
    if (
      ids.length !== known.size ||
      new Set(ids).size !== ids.length ||
      ids.some(id => !known.has(id))
    ) {
      throw new BadRequestException(
        "The list of services has changed. Reload the page and try again.",
      );
    }
    await this.dataSource.transaction(async manager => {
      for (const [index, id] of ids.entries()) {
        await manager.update(ClinicService, { id }, { sort_order: index });
      }
    });
    return this.list();
  }

  async setActive(id: number, isActive: boolean) {
    const service = await this.#find(id);
    service.is_active = isActive;
    return this.#forAdmin(await this.repository.save(service));
  }

  /** Soft delete: the row stays in the database (deleted_at is set) and can be restored there. */
  async remove(id: number) {
    await this.#find(id);
    await this.repository.softDelete(id);
    return { deleted: true, id };
  }

  /** Blog posts for the "Read our guide" choice: public slug, published or not, title per language. */
  async blogOptions() {
    const rows: Array<{
      slug: string | null;
      published: boolean;
      titles: Array<{ language_id: number; title: string | null }> | null;
    }> = await this.dataSource.query(`
      SELECT b.slug,
             b.is_published AS published,
             CASE WHEN json_typeof(b.content::json) = 'array' THEN (
               SELECT json_agg(json_build_object('language_id', c->'language_id', 'title', c->>'title'))
               FROM json_array_elements(b.content::json) c
             ) END AS titles
      FROM blogs b
      WHERE b.deleted_at IS NULL AND b.slug IS NOT NULL AND btrim(b.slug) <> ''
      ORDER BY b.id DESC
    `);
    return rows.map(row => ({
      slug: publicBlogSlug(row.slug!),
      published: !!row.published,
      titles: (row.titles ?? []).map(t => ({
        language_id: Number(t.language_id),
        title: clean(t.title),
      })),
    }));
  }

  async #find(id: number) {
    const service = await this.repository.findOne({ where: { id } });
    if (!service) throw new NotFoundException("This service no longer exists.");
    return service;
  }

  /** The editable fields, cleaned. Optional fields that were not sent are left out. */
  #fields(dto: ClinicServiceFieldsDto): Partial<ClinicService> {
    const content: Record<ServiceLanguage, ServiceText> = {
      en: cleanText(dto.content?.en),
      ar: cleanText(dto.content?.ar),
    };
    if (!content.en.name && !content.ar.name) {
      throw new BadRequestException("Give the service a name in English or Arabic.");
    }
    const fields: Partial<ClinicService> = { content };
    if (dto.is_active !== undefined) fields.is_active = dto.is_active;
    if (dto.image !== undefined) fields.image = clean(dto.image) || null;
    if (dto.doctor_keywords !== undefined) fields.doctor_keywords = cleanList(dto.doctor_keywords);
    if (dto.case_keywords !== undefined) fields.case_keywords = cleanList(dto.case_keywords);
    if (dto.blog_slugs !== undefined)
      fields.blog_slugs = cleanList(dto.blog_slugs).map(publicBlogSlug);
    return fields;
  }

  #forAdmin(service: ClinicService) {
    return {
      id: service.id,
      slug: service.slug,
      sort_order: service.sort_order,
      is_active: service.is_active,
      image: service.image,
      content: service.content,
      doctor_keywords: service.doctor_keywords ?? [],
      case_keywords: service.case_keywords ?? [],
      blog_slugs: service.blog_slugs ?? [],
      updated_at: service.updatedAt,
    };
  }
}
