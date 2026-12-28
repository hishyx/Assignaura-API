import { z } from "zod";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";

const passwordSchema = z
  .string()
  .min(8)
  .refine(
    (password) => !/\s/.test(password),
    "Password must not contain whitespace",
  );

export const getUsersQuerySchema = z.object({
  role: z
    .enum([
      UserRoles.STUDENT,
      UserRoles.TEACHER,
      UserRoles.SCHOOL_ADMIN,
      UserRoles.PLATFORM_ADMIN,
      "ALL",
    ])
    .default("ALL"),
  schoolId: z.uuid().optional(),
});

export const getUsersByRoleQuerySchema = z.object({
  schoolId: z.uuid().optional(),
  classroomId: z.uuid().optional(),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(3),
  email: z.email().trim().nullable().optional(),
  phone: z.string().trim().min(5).nullable().optional(),
  admissionNumber: z.string().trim().min(1).nullable().optional(),
  password: z.preprocess(
    (value) => (value === "" ? undefined : value),
    passwordSchema.optional(),
  ),
  role: z.enum(UserRoles),
  schoolId: z.uuid().nullable().optional(),
  classroomId: z.uuid().nullable().optional(),
  profilePic: z.instanceof(Buffer).optional(),
});

export const editUserSchema = z
  .object({
    name: z.string().trim().min(3).optional(),
    email: z.email().trim().nullable().optional(),
    phone: z.string().trim().min(5).nullable().optional(),
    admissionNumber: z.string().trim().min(1).nullable().optional(),
    password: passwordSchema.optional(),
    isActive: z.boolean().optional(),
    classroomId: z.uuid().nullable().optional(),
    profilePic: z.instanceof(Buffer).optional(),
    removeProfilePic: z.boolean().optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided to update",
  });

export const accountCenterOptionsSchema = z.object({
  isPrivate: z.boolean().optional(),
});

export const updateAccountCenterPrivacySchema = z.object({
  isPrivate: z.boolean(),
});
