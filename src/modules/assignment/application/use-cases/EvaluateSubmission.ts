import AppError from "../../../../shared/application/AppError.js";
import {
  EvaluateSubmissionDTO,
  SubmissionItemDTO,
} from "../dtos/assignmentDto.js";
import { IAssignmentRepository } from "../interfaces/IAssignmentRepository.js";

export default class EvaluateSubmission {
  constructor(
    private readonly assignmentRepo: Pick<
      IAssignmentRepository,
      "getSubmissionEvaluationTarget" | "evaluateSubmission"
    >,
  ) {}

  execute = async (data: EvaluateSubmissionDTO): Promise<SubmissionItemDTO> => {
    const target = await this.assignmentRepo.getSubmissionEvaluationTarget(
      data.submissionId,
    );

    if (!target) {
      throw new AppError("Submission not found", 404);
    }

    if (target.teacherId !== data.teacherId) {
      throw new AppError("Forbidden", 403);
    }

    if (target.status === "IN_PROGRESS") {
      throw new AppError(
        "Cannot evaluate a submission that has not been submitted",
        400,
      );
    }

    return this.assignmentRepo.evaluateSubmission({
      submissionId: data.submissionId,
      evaluatedBy: data.teacherId,
      marksObtained: data.marksObtained,
      feedback: data.feedback ?? null,
      publishedAt: data.publish === false ? null : new Date(),
    });
  };
}
