import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put } from "@nestjs/common";
import { Auth } from "src/shared/decorators/auth.decorator";
import { Roles } from "src/shared/decorators/roles.decorator";
import { AuthType, Role } from "src/shared/enum/global-enum";
import { ClinicServicesService } from "./clinic-services.service";
import {
  CreateClinicServiceDto,
  ReorderClinicServicesDto,
  SetClinicServiceActiveDto,
  UpdateClinicServiceDto,
} from "./dto/clinic-service.dto";

/** Same roles that see Services in the admin menu. */
const EDITORS = [Role.CEO, Role.SUPER_ADMIN, Role.SYSTEM_ADMIN, Role.CONTENT_MANAGER];

/** Treatments on the website: /services, /services/<slug>, the footer and the branch pages. */
@Controller("clinic-services")
export class ClinicServicesController {
  constructor(private readonly service: ClinicServicesService) {}

  /** Public: the visible services, in order. */
  @Get("/active")
  @Auth(AuthType.None)
  getActive() {
    return this.service.getActive();
  }

  @Get("/list")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  list() {
    return this.service.list();
  }

  @Get("/blog-options")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  blogOptions() {
    return this.service.blogOptions();
  }

  @Get("/show/:id")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  show(@Param("id", ParseIntPipe) id: number) {
    return this.service.show(id);
  }

  @Post("/store")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  create(@Body() dto: CreateClinicServiceDto) {
    return this.service.create(dto);
  }

  @Put("/update")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  update(@Body() dto: UpdateClinicServiceDto) {
    return this.service.update(dto);
  }

  @Put("/reorder")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  reorder(@Body() dto: ReorderClinicServicesDto) {
    return this.service.reorder(dto.ids);
  }

  @Put("/set-active")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  setActive(@Body() dto: SetClinicServiceActiveDto) {
    return this.service.setActive(dto.id, dto.is_active);
  }

  @Delete("/delete/:id")
  @Auth(AuthType.Bearer)
  @Roles(...EDITORS)
  remove(@Param("id", ParseIntPipe) id: number) {
    return this.service.remove(id);
  }
}
