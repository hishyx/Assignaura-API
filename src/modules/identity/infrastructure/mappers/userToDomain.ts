import { User } from "../../domain/entities/User.js";
import { User as PrismaUser } from "../../../../../generated/prisma/client.js";
import UserRoles from "../../domain/enums/UserRoles.js";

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
