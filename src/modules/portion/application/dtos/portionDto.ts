import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { UploadFile } from "../../../../shared/application/interfaces/IStorageProvider.js";
import { AttachmentInputDTO } from "../../../../shared/application/utils/attachmentStorage.js";

export interface PortionRequester {
  userId: string;
  role: UserRoles;
  schoolId: string;
}

export interface PortionAttachmentRecordDTO {
  id: string;
  fileName: string;
  fileKey: string;
  mimeType: string;
  fileSize: number;
  sequence: number;
  createdAt: Date;
}

export interface PortionAttachmentDTO {
  id: string;
  url: string;
  mimeType: string;
  fileSize: number;
  sequence: number;
  createdAt: Date;
}

export interface PortionBaseDTO {
  id: string;
  teachingAssignmentId: string;
  timetableEntryId: string | null;
  createdBy: string;
  date: string;
  title: string | null;
  description: string;
  createdAt: Date;
  updatedAt: Date;
  teachingAssignment: {
    id: string;
    schoolId: string;
    teacherId: string;
    teacher: {
      id: string;
      name: string;
    };
    subject: {
      id: string;
      name: string;
    };
    classroom: {
      id: string;
      class: string;
      division: string;
    };
  };
  timetableEntry: {
    id: string;
    dayOfTheWeek: string;
    timeSlot: {
      id: string;
      name: string;
      startTime: string;
      endTime: string;
      sequence: number;
    };
  } | null;
}

export interface PortionRecordDTO extends PortionBaseDTO {
  attachments: PortionAttachmentRecordDTO[];
}

export interface PortionDTO extends PortionBaseDTO {
  attachments: PortionAttachmentDTO[];
}

export interface CreatePortionInputDTO {
  teacherId: string;
  schoolId: string;
  teachingAssignmentId: string;
  timetableEntryId?: string | null;
  date?: string;
  title?: string | null;
  description: string;
  attachments?: UploadFile[];
}

export interface CreatePortionRepoDTO {
  teachingAssignmentId: string;
  timetableEntryId?: string | null;
  createdBy: string;
  date: Date;
  title?: string | null;
  description: string;
  attachments?: AttachmentInputDTO[];
}

export interface EditPortionInputDTO {
  timetableEntryId?: string | null;
  date?: string;
  title?: string | null;
  description?: string;
  attachments?: UploadFile[];
  attachmentsToRemove?: string[];
}

export interface EditPortionRepoDTO {
  timetableEntryId?: string | null;
  date?: Date;
  title?: string | null;
  description?: string;
  attachments?: AttachmentInputDTO[];
  attachmentsToRemove?: string[];
}

export interface GetPortionsQueryDTO {
  teachingAssignmentId?: string;
  classroomId?: string;
  subjectId?: string;
  timetableEntryId?: string;
  date?: string;
  month?: string;
}

export interface GetPortionsFilterDTO {
  schoolId: string;
  teacherId?: string;
  classroomIds?: string[];
  teachingAssignmentId?: string;
  classroomId?: string;
  subjectId?: string;
  timetableEntryId?: string;
  startDate?: Date;
  endDate?: Date;
}
