import {
  CreateSubjectDTO,
  EditSubjectDTO,
  GetSubjectsDTO,
  SubjectListItemDTO,
} from "../dtos/subjectDto.js";

export interface ISubjectRepository {
  getSubjects(filter: GetSubjectsDTO): Promise<SubjectListItemDTO[]>;
  getSubjectById(id: string): Promise<SubjectListItemDTO | null>;
  subjectExists(
    schoolId: string,
    name: string,
    excludeSubjectId?: string,
  ): Promise<boolean>;
  createSubject(data: CreateSubjectDTO): Promise<SubjectListItemDTO>;
  editSubject(id: string, data: EditSubjectDTO): Promise<SubjectListItemDTO>;
  softDeleteSubject(id: string): Promise<SubjectListItemDTO>;
}
