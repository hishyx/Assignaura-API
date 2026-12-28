-- CreateTable
CREATE TABLE "AssignmentEvaluationAttachment" (
    "id" TEXT NOT NULL,
    "evaluationId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "fileKey" TEXT NOT NULL,
    "mimeType" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "sequence" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AssignmentEvaluationAttachment_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "AssignmentEvaluationAttachment" ADD CONSTRAINT "AssignmentEvaluationAttachment_evaluationId_fkey" FOREIGN KEY ("evaluationId") REFERENCES "AssignmentEvaluation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
