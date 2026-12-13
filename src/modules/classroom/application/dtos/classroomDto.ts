export interface GetClassroomsDTO {
  schoolId?: string;
  academicYearId?: string;
  classTeacherId?: string;
  isActive?: boolean;
}

export interface ClassroomAcademicYearSummaryDTO {
  id: string;
  name: string;
  isCurrent: boolean;
}

export interface ClassroomTeacherSummaryDTO {
  id: string;
  name: string;
  email: string | null;
  profilePicUrl: string | null;
}

export interface ClassroomListItemDTO {
  id: string;
  class: string;
  division: string;
  schoolId: string;
  academicYearId: string;
  classTeacherId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  academicYear: ClassroomAcademicYearSummaryDTO;
  classTeacher: ClassroomTeacherSummaryDTO | null;
}

export interface ClassroomCountDTO {
  total: number;
  active: number;
  inactive: number;
  unassigned: number;
}

export interface CurrentAcademicYearDTO {
  id: string;
  name: string;
  startDate: Date;
  endDate: Date;
}

export interface SchoolClassroomStatsDTO {
  classrooms: ClassroomCountDTO;
  currentAcademicYear: CurrentAcademicYearDTO | null;
}

export interface ClassroomSchoolSummaryDTO {
  id: string;
  name: string;
  schoolCode: string;
}

export interface ClassroomDetailDTO {
  id: string;
  class: string;
  division: string;
  schoolId: string;
  academicYearId: string;
  classTeacherId: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  school: ClassroomSchoolSummaryDTO;
  academicYear: CurrentAcademicYearDTO & { isCurrent: boolean };
  classTeacher: (ClassroomTeacherSummaryDTO & { phone: string | null }) | null;
}

export interface CreateClassroomDTO {
  class: string;
  division: string;
  schoolId: string;
  classTeacherId?: string | null;
}

export interface CreateClassroomRepoDTO {
  class: string;
  division: string;
  schoolId: string;
  academicYearId: string;
  classTeacherId?: string | null;
}

export interface EditClassroomDTO {
  class?: string;
  division?: string;
  classTeacherId?: string | null;
  isActive?: boolean;
}
