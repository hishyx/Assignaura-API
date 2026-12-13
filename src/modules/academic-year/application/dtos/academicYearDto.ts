export interface GetAcademicYearsDTO {
  schoolId?: string;
  isCurrent?: boolean;
}

export interface AcademicYearListItemDTO {
  id: string;
  schoolId: string;
  name: string;
  startDate: Date;
  endDate: Date;
  isCurrent: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAcademicYearDTO {
  schoolId: string;
  name: string;
  startDate: Date;
  endDate: Date;
  isCurrent?: boolean;
}

export interface EditAcademicYearDTO {
  name?: string;
  startDate?: Date;
  endDate?: Date;
  isCurrent?: boolean;
}
