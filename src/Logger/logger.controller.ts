import { Controller, Get, Query, Req, UseGuards } from "@nestjs/common";
import { ApiQuery, ApiTags } from "@nestjs/swagger";
import { LoggerService } from "./logger.service";
import { Roles } from "src/auth/guards/roles.decorator";
import { JwtAuthGuard } from "src/auth/guards/jwt-auth.guard";
import { RolesGuard } from "src/auth/guards/roles.guard";

@ApiTags("Logs")
@Controller("logs")
@UseGuards(JwtAuthGuard, RolesGuard)
export class LoggerController {
  constructor(private readonly loggerService: LoggerService) {}

  @Get("user")
  @Roles("doctor")
  @ApiQuery({ name: "page", required: false, type: Number })
  @ApiQuery({ name: "limit", required: false, type: Number })
  @ApiQuery({
    name: "level",
    required: false,
    enum: ["info", "warn", "error", "debug"],
  })
  async getUserLogs(
    @Req() req,
    @Query("page") page?: number,
    @Query("limit") limit?: number,
    @Query("level") level?: "info" | "warn" | "error" | "debug"
  ) {
      const userId = req.user.userId;
      console.log(userId )

     const logs = await this.loggerService.findByUserId(userId, {
      page: Number(page) || 1,
      limit: Number(limit) || 20,
      level,
     });
      return logs;
  }
}
