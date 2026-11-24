import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../domain/enums/UserRoles.js";
export default class LoginUser {
    userRepo;
    passwordHasher;
    tokenServices;
    constructor(userRepo, passwordHasher, tokenServices) {
        this.userRepo = userRepo;
        this.passwordHasher = passwordHasher;
        this.tokenServices = tokenServices;
    }
    execute = async (data) => {
        let user = null;
        if (data.role === UserRoles.STUDENT) {
            if (!data.admissionNumber || !data.schoolCode) {
                throw new AppError("Invalid credentials", 401);
            }
            user = await this.userRepo.getStudentByAdmissionNumberAndSchoolCode(data.admissionNumber, data.schoolCode);
        }
        else {
            if (!data.email) {
                throw new AppError("Invalid credentials", 401);
            }
            user = await this.userRepo.getUserByEmail(data.email, data.role);
        }
        if (!user || !user.active) {
            throw new AppError("Invalid credentials", 401);
        }
        const isMatch = await this.passwordHasher.verify(data.password, user.getPasswordHash);
        if (!isMatch) {
            throw new AppError("Invalid credentials", 401);
        }
        const tokenPayload = user.getSafeUser;
        const token = await this.tokenServices.generate(tokenPayload);
        return {
            token,
            user: tokenPayload,
        };
    };
}
//# sourceMappingURL=LoginUser.js.map