export interface GetSubjectsDTO {
  schoolId?: string;
  isActive?: boolean;
}

export interface SubjectListItemDTO {
  id: string;
  name: string;
  schoolId: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface EditSubjectDTO {
  name?: string;
  isActive?: boolean;
}

export interface CreateSubjectDTO {
  name: string;
  schoolId: string;
}
