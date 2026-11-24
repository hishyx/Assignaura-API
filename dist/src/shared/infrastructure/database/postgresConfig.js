import { PrismaClient } from "../../../../generated/prisma/client.js";
import { PrismaPg } from "@prisma/adapter-pg";
import env from "./envConfig.js";
const adapter = new PrismaPg({
    connectionString: env.DATABASE_URL,
});
const prisma = new PrismaClient({ adapter });
export const connectDB = async () => {
    await prisma.$connect();
    console.log("PostgreSQL connected successfully");
};
export default prisma;
//# sourceMappingURL=postgresConfig.js.map