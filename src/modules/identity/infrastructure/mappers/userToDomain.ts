import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { User as PrismaUser } from "../../../../../generated/prisma/client.js";
import { User } from "../../domain/entities/User.js";

const userToDomain = (user: PrismaUser | null): User | null => {
  if (!user) return null;

  const {
    id,
    name,
    email,
    phone,
    schoolId,
    admissionNumber,
    passwordHash,
    role,
    isActive,
  } = user;

  return new User(
    id,
    name,
    phone,
    email,
    schoolId,
    admissionNumber,
    passwordHash,
    role as UserRoles,
    isActive,
  );
};

export default userToDomain;
