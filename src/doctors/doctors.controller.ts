import {
  Body,
  Controller,
  Get,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
  ApiBody,
} from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles.guard';
import { Roles } from 'src/auth/guards/roles.decorator';

@ApiTags('Doctors')
@ApiBearerAuth()
@Controller('doctors')
@UseGuards(JwtAuthGuard, RolesGuard)
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  /**
   * ===========================
   * GET APPOINTMENT REQUESTS
   * ===========================
   */
  @Get('appointments/requests')
  @Roles('doctor')
  @ApiOperation({ summary: 'Get appointment requests' })
  @ApiResponse({ status: 200 })
  async getAppointmentRequests(@Req() req) {
    return this.doctorsService.getAppointmentRequests(req.user.userId);
  }

  

  /**
   * ===========================
   * ACCEPT APPOINTMENT
   * ===========================
   */
//   @Patch('appointments/:id/accept')
//   @Roles('doctor')
//   @ApiOperation({ summary: 'Accept appointment request' })
//   async acceptAppointment(@Req() req, @Body('id') id: string) {
//     return this.doctorsService.acceptAppointment(req.user.userId, id);
//   }

//   /**
//    * ===========================
//    * CANCEL APPOINTMENT
//    * ===========================
//    */
//   @Patch('appointments/:id/cancel')
//   @Roles('doctor')
//   @ApiOperation({ summary: 'Cancel appointment' })
//   async cancelAppointment(@Req() req, @Body('id') id: string) {
//     return this.doctorsService.cancelAppointment(req.user.userId, id);
//   }

//   /**
//    * ===========================
//    * SCHEDULE APPOINTMENT
//    * ===========================
//    */
//   @Patch('appointments/schedule')
//   @Roles('doctor')
//   @ApiOperation({ summary: 'Schedule appointment' })
//   @ApiBody({ type: ScheduleAppointmentDto })
//   async scheduleAppointment(
//     @Req() req,
//     @Body() dto: ScheduleAppointmentDto,
//   ) {
//     return this.doctorsService.scheduleAppointment(
//       req.user.userId,
//       dto,
//     );
//   }
}
