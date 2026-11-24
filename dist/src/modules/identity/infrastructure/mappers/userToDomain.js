import { User } from "../../domain/entities/User.js";
const userToDomain = (user) => {
    if (!user)
        return null;
    const { id, name, email, phone, schoolId, admissionNumber, passwordHash, role, isActive, } = user;
    return new User(id, name, phone, email, schoolId, admissionNumber, passwordHash, role, isActive);
};
export default userToDomain;
//# sourceMappingURL=userToDomain.js.map