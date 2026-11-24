import app from "./app.js";
import { connectDB } from "./shared/infrastructure/database/postgresConfig.js";
import env from "./shared/infrastructure/database/envConfig.js";
const port = env.PORT;
const bootstrap = async () => {
    try {
        await connectDB();
        app.listen(port, () => {
            console.log(`Server listening on port ${port}`);
        });
    }
    catch (error) {
        console.error("Application startup failed:", error);
        process.exit(1);
    }
};
bootstrap();
//# sourceMappingURL=server.js.map