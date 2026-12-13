import { Body, Controller, HttpCode, Post, Put } from "@nestjs/common";
import { Auth } from "src/shared/decorators/auth.decorator";
import { Roles } from "src/shared/decorators/roles.decorator";
import { AuthType, Role } from "src/shared/enum/global-enum";
import { UpdateSectionGalleryDto } from "./dto/update-section-gallery.dto";
import { SectionGalleryService } from "./section-gallery.service";

@Controller("section-gallery")
export class SectionGalleryController {
  constructor(private readonly service: SectionGalleryService) {}

  /** Public: what the homepage shows (null until first saved). */
  @Post("/get-active")
  @HttpCode(200)
  @Auth(AuthType.None)
  async getActive() {
    return this.service.getActiveSectionGallery();
  }

  /** Admin: the full record for the edit form, hidden or not. */
  @Post("/index")
  @HttpCode(200)
  @Auth(AuthType.Bearer)
  @Roles(Role.SUPER_ADMIN, Role.SYSTEM_ADMIN, Role.CONTENT_MANAGER)
  async show() {
    return this.service.getForEdit();
  }

  @Put("/update")
  @Auth(AuthType.Bearer)
  @Roles(Role.SUPER_ADMIN, Role.SYSTEM_ADMIN, Role.CONTENT_MANAGER)
  async update(@Body() update: UpdateSectionGalleryDto) {
    return this.service.save(update);
  }
}
