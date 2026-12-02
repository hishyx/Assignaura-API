import { z } from "zod";

export const newSchoolSchema = z
  .object({
    name: z.string().min(5),
    schoolCode: z.string().min(3),
    logo: z.instanceof(Buffer).optional(),
    banner: z.instanceof(Buffer).optional(),
    admin: z.object({
      name: z.string().min(5),
      email: z.string().min(7),
      password: z.string().min(8),
    }),
  })
  .superRefine((school, ctx) => {
    if (!school.admin.email.includes("@")) {
      ctx.addIssue({
        code: "custom",
        path: ["admin", "email"],
        message: "Invalid email address",
      });
    }

    if (/\s/.test(school.admin.password)) {
      ctx.addIssue({
        code: "custom",
        path: ["admin", "password"],
        message: "Password must not contain whitespace",
      });
    }
  });
