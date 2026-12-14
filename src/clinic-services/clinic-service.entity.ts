import { BaseMemberEntity } from "src/shared/entities/base.entity";
import { Column, Entity, PrimaryGeneratedColumn } from "typeorm";

export const SERVICE_LANGUAGES = ["en", "ar"] as const;
export type ServiceLanguage = (typeof SERVICE_LANGUAGES)[number];

export type ServiceStep = { title: string; text: string };
export type ServiceFaq = { question: string; answer: string };

/**
 * One language's text for a treatment. The website falls back to the other language for any
 * field left empty.
 */
export type ServiceText = {
  /** Name in menus, cards, the footer and the breadcrumb. */
  name: string;
  /** One sentence for the branch pages and the "Other treatments" cards. */
  summary: string;
  /** Label of the "Jump to" link on the services page. */
  short: string;
  /** Text of the booking button. */
  book: string;
  /** Paragraph on the services page and under "About the treatment". */
  description: string;
  /** "Is it right for you?" points. */
  good_for: string[];
  /** Heading at the top of the treatment's page. */
  h1: string;
  /** Intro under that heading. */
  lead: string;
  steps: ServiceStep[];
  /** The first question also appears in the services page FAQ. */
  faqs: ServiceFaq[];
  seo_title: string;
  seo_description: string;
};

/**
 * A treatment on the website: a card on /services, its own page at /services/<slug>, and links
 * in the footer and on the branch pages. Deleting is a soft delete, so a deleted service can be
 * restored and the built-in list is never loaded again.
 */
@Entity("clinic_services")
export class ClinicService extends BaseMemberEntity {
  @PrimaryGeneratedColumn()
  id: number;

  /** Page address (/services/<slug>). Fixed once created so links and Google keep working. */
  @Column("varchar", { length: 80, unique: true })
  slug: string;

  /** Position on the services page, footer and branch pages (lowest first). */
  @Column("int", { default: 0 })
  sort_order: number;

  @Column("boolean", { default: true })
  is_active: boolean;

  /** An upload name, or a path to a photo that ships with the website (/images/...). */
  @Column("varchar", { length: 500, nullable: true })
  image: string | null;

  @Column("jsonb")
  content: Record<ServiceLanguage, ServiceText>;

  /** Doctors whose title contains one of these words are listed as the treatment's specialists. */
  @Column("jsonb", { default: () => "'[]'::jsonb" })
  doctor_keywords: string[];

  /** Before & after cases whose description mentions these words show on the treatment. */
  @Column("jsonb", { default: () => "'[]'::jsonb" })
  case_keywords: string[];

  /** Blog posts for the "Read our guide" link (public slugs); the first published one is used. */
  @Column("jsonb", { default: () => "'[]'::jsonb" })
  blog_slugs: string[];
}
