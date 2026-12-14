import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { ClinicService } from "./clinic-service.entity";
import { ClinicServicesController } from "./clinic-services.controller";
import { ClinicServicesService } from "./clinic-services.service";

@Module({
  imports: [TypeOrmModule.forFeature([ClinicService])],
  controllers: [ClinicServicesController],
  providers: [ClinicServicesService],
})
export class ClinicServicesModule {}
