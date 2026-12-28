import { z } from "zod";

const schoolAdminSchema = z.object({
  name: z.string().trim().min(5),
  email: z.email().trim(),
  password: z
    .string()
    .min(8)
    .refine(
      (password) => !/\s/.test(password),
      "Password must not contain whitespace",
    ),
});

const defaultPasswordSchema = z
  .string()
  .min(8)
  .refine(
    (password) => !/\s/.test(password),
    "Default password must not contain whitespace",
  );

export const newSchoolSchema = z.object({
  name: z.string().trim().min(5),
  schoolCode: z.string().trim().min(3),
  defaultPassword: defaultPasswordSchema,
  logo: z.instanceof(Buffer).optional(),
  banner: z.instanceof(Buffer).optional(),
  admin: schoolAdminSchema,
});

export const editSchoolSchema = z
  .object({
    name: z.string().trim().min(5).optional(),
    schoolCode: z.string().trim().min(3).optional(),
    defaultPassword: defaultPasswordSchema.optional(),
    logo: z.instanceof(Buffer).optional(),
    banner: z.instanceof(Buffer).optional(),
    removeLogo: z.boolean().optional(),
    removeBanner: z.boolean().optional(),
    isActive: z.boolean().optional(),
    adminsToRemove: z.array(z.uuid()).optional(),
    adminsToAdd: z.array(schoolAdminSchema).optional(),
  })
  .refine((data) => Object.values(data).some((value) => value !== undefined), {
    message: "At least one field must be provided to update",
  });

export const schoolRequestSchema = z.object({
  email: z.email().trim().toLowerCase(),
});
