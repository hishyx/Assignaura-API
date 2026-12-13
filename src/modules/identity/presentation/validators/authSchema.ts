import { z } from "zod";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import OTP_REASONS from "../../domain/enums/otpReasons.js";

export const loginSchema = z
  .object({
    role: z.enum(UserRoles).optional(),
    password: z.string().min(1),

    admissionNumber: z.string().trim().optional(),
    schoolCode: z.string().trim().optional(),
    email: z.email().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === UserRoles.STUDENT || (!data.role && data.admissionNumber)) {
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

export const sendOtpSchema = z.object({
  email: z.email().trim(),
  reason: z.enum(OTP_REASONS),
});

export const verifyOtpSchema = z.object({
  email: z.email().trim(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be 6 digits"),
  reason: z.enum(OTP_REASONS),
});
