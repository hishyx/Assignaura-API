import "dotenv/config";
import { z } from "zod";

const envSchema = z.object({
  PORT: z.coerce.number().min(1).max(65535),

  NODE_ENV: z.enum(["development", "production", "test"]),

  CLIENT_URLS: z
    .string()
    .transform((value) =>
      value
        .trim()
        .replace(/^\[|\]$/g, "")
        .split(",")
        .map((url) => url.trim().replace(/^["']|["']$/g, ""))
        .filter(Boolean),
    )
    .pipe(z.array(z.string().url()).min(1)),

  DATABASE_URL: z.string().url(),

  REDIS_URL: z.string().url(),

  ACCESS_TOKEN_SECRET: z.string().min(32),
  REFRESH_TOKEN_SECRET: z.string().min(32),

  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),

  FILEBASE_KEY: z.string().min(1),
  FILEBASE_SECRET: z.string().min(1),
  FILEBASE_BUCKET: z.string().min(1),
  FILEBASE_ENDPOINT: z.string().url(),

  // REDIS_URL: z.string().url().optional(),
});

const env = envSchema.parse(process.env);

export default env;
