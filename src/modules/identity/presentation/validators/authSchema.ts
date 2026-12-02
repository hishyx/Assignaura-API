import { z } from "zod";
import UserRoles from "../../domain/enums/UserRoles.js";

export const loginSchema = z
  .object({
    role: z.enum(UserRoles),
    password: z.string().min(1),

    admissionNumber: z.string().optional(),
    schoolCode: z.string().optional(),
    email: z.email().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === UserRoles.STUDENT) {
      if (!data.admissionNumber) {
        ctx.addIssue({
          code: "custom",
          path: ["admissionNumber"],
          message: "Admission number is required",
        });
      }

      if (!data.schoolCode) {
        ctx.addIssue({
          code: "custom",
          path: ["schoolCode"],
          message: "School code is required",
        });
      }
    } else if (!data.email) {
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Email is required",
      });
    }
  });

export type LoginRequest = z.infer<typeof loginSchema>;
