import prisma from "../../../../shared/infrastructure/database/postgresConfig.js";
import UserRoles from "../../domain/enums/UserRoles.js";
import userToDomain from "../mappers/userToDomain.js";
export default class UserRepository {
    getUserByEmail = async (email, role) => {
        const user = await prisma.user.findFirst({
            where: {
                email,
                role,
            },
        });
        return userToDomain(user);
    };
    getStudentByAdmissionNumberAndSchoolCode = async (admissionNumber, schoolCode) => {
        const user = await prisma.user.findFirst({
            where: {
                admissionNumber,
                role: UserRoles.STUDENT,
                school: {
                    schoolCode,
                },
            },
        });
        return userToDomain(user);
    };
}
//# sourceMappingURL=UserRepository.js.map