import "dotenv/config";
import { z } from "zod";
const envSchema = z.object({
    PORT: z.coerce.number().min(1).max(65535),
    // NODE_ENV: z.enum(["development", "production", "test"]),
    DATABASE_URL: z.string().url(),
    JWT_SECRET: z.string().min(32),
    // REDIS_URL: z.string().url().optional(),
});
const env = envSchema.parse(process.env);
export default env;
//# sourceMappingURL=envConfig.js.map