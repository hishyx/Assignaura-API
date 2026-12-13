import { StudentAnalyticsStatsDTO } from "../../../assignment/application/dtos/assignmentDto.js";
import {
  ClassroomCountDTO,
  CurrentAcademicYearDTO,
} from "../../../classroom/application/dtos/classroomDto.js";
import { UserRoleCountsDTO } from "../../../identity/application/dtos/userDto.js";
import { TeacherAnalyticsStatsDTO } from "../../../teaching-assignment/application/dtos/teachingAssignmentDto.js";

export interface SchoolCountDTO {
  total: number;
  active: number;
  inactive: number;
}

export interface ServerStatsDTO {
  uptimeSeconds: number;
  memoryMB: {
    rss: number;
    heapUsed: number;
    heapTotal: number;
  };
  nodeVersion: string;
  timestamp: string;
}

export interface PlatformAnalyticsResultDTO {
  schools: SchoolCountDTO;
  users: UserRoleCountsDTO;
  server: ServerStatsDTO;
}

export interface SchoolAnalyticsResultDTO {
  users: UserRoleCountsDTO;
  classrooms: ClassroomCountDTO;
  currentAcademicYear: CurrentAcademicYearDTO | null;
}

export type TeacherAnalyticsResultDTO = TeacherAnalyticsStatsDTO;

export type StudentAnalyticsResultDTO = StudentAnalyticsStatsDTO;
