import env from "../../../../shared/infrastructure/database/envConfig.js";
import jwt from "jsonwebtoken";
export default class JWTTokenServices {
    async generate(payload) {
        return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "1h" });
    }
    async verify(token) {
        return null;
    }
}
//# sourceMappingURL=jwt.js.map