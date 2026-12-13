import { IUserRepository } from "../../../identity/application/interfaces/IUserRepository.js";
import { ISchoolRepository } from "../../../school/application/interfaces/ISchoolRepository.js";
import { PlatformAnalyticsResultDTO } from "../dtos/analyticsDto.js";

const toMB = (bytes: number): number => Math.round(bytes / 1024 / 1024);

export class GetPlatformAnalytics {
  constructor(
    private readonly userRepo: Pick<IUserRepository, "getUserCountsByRole">,
    private readonly schoolRepo: Pick<ISchoolRepository, "getSchoolCount">,
  ) {}

  execute = async (): Promise<PlatformAnalyticsResultDTO> => {
    const [schools, users] = await Promise.all([
      this.schoolRepo.getSchoolCount(),
      this.userRepo.getUserCountsByRole(),
    ]);

    const mem = process.memoryUsage();

    return {
      schools,
      users,
      server: {
        uptimeSeconds: Math.floor(process.uptime()),
        memoryMB: {
          rss: toMB(mem.rss),
          heapUsed: toMB(mem.heapUsed),
          heapTotal: toMB(mem.heapTotal),
        },
        nodeVersion: process.version,
        timestamp: new Date().toISOString(),
      },
    };
  };
}
