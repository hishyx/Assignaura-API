import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import {
  extractProfilePicBuffer,
  parseOptionalBoolean,
  parseValidUUID,
} from "../../../../shared/presentation/utils/requestParsers.js";
import CreateUser from "../../application/use-cases/CreateUser.js";
import DeleteUser from "../../application/use-cases/DeleteUser.js";
import EditUser from "../../application/use-cases/EditUser.js";
import GetMe from "../../application/use-cases/GetMe.js";
import GetUserById from "../../application/use-cases/GetUserById.js";
import GetUsers from "../../application/use-cases/GetUsers.js";
import {
  createUserSchema,
  editUserSchema,
  getUsersByRoleQuerySchema,
  getUsersQuerySchema,
} from "../validators/userSchema.js";

export default class UserController {
  constructor(
    private getMeUseCase: GetMe,
    private getUsersUseCase: GetUsers,
    private getUserByIdUseCase: GetUserById,
    private createUserUseCase: CreateUser,
    private editUserUseCase: EditUser,
    private deleteUserUseCase: DeleteUser,
  ) {}

  getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const result = await this.getMeUseCase.execute(req.user.id);
    res.status(200).json({ success: true, data: result });
  };

  getUsers = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const { role, schoolId } = getUsersQuerySchema.parse({
      role: req.query.role ?? req.query.filter,
      schoolId: req.query.schoolId,
    });

    const isPlatformAdmin = req.user.role === UserRoles.PLATFORM_ADMIN;

    if (!isPlatformAdmin) {
      if (!req.user.schoolId || role === UserRoles.PLATFORM_ADMIN) {
        throw new AppError("Forbidden", 403);
      }
    }

    const result = await this.getUsersUseCase.execute({
      role,
      schoolId: isPlatformAdmin ? schoolId : (req.user.schoolId ?? undefined),
    });

    res.status(200).json({ success: true, data: result });
  };

  private getUsersByRole =
    (role: UserRoles) =>
    async (req: Request, res: Response): Promise<void> => {
      if (!req.user) {
        throw new AppError("Not authenticated", 401);
      }

      const { schoolId, classroomId } = getUsersByRoleQuerySchema.parse(
        req.query,
      );
      const isPlatformAdmin = req.user.role === UserRoles.PLATFORM_ADMIN;

      if (!isPlatformAdmin) {
        if (!req.user.schoolId || role === UserRoles.PLATFORM_ADMIN) {
          throw new AppError("Forbidden", 403);
        }

        if (schoolId && schoolId !== req.user.schoolId) {
          throw new AppError("Forbidden", 403);
        }
      }

      const resolvedSchoolId =
        role === UserRoles.PLATFORM_ADMIN
          ? undefined
          : isPlatformAdmin
            ? schoolId
            : (req.user.schoolId ?? undefined);

      const result = await this.getUsersUseCase.execute(
        {
          role,
          schoolId: resolvedSchoolId,
          ...(role === UserRoles.STUDENT && classroomId && { classroomId }),
        },
        {
          userId: req.user.id,
          role: req.user.role,
          schoolId: req.user.schoolId,
        },
      );

      res.status(200).json({ success: true, data: result });
    };

  getPlatformAdmins = this.getUsersByRole(UserRoles.PLATFORM_ADMIN);
  getSchoolAdmins = this.getUsersByRole(UserRoles.SCHOOL_ADMIN);
  getTeachers = this.getUsersByRole(UserRoles.TEACHER);
  getStudents = this.getUsersByRole(UserRoles.STUDENT);

  getUserById = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const targetUserId = parseValidUUID(
      req.params.id,
      "User ID is required",
      "Invalid user ID",
    );

    const result = await this.getUserByIdUseCase.execute(targetUserId, {
      userId: req.user.id,
      role: req.user.role,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({ success: true, data: result });
  };

  createUser = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const profilePic = extractProfilePicBuffer(req);
    const data = createUserSchema.parse({
      ...req.body,
      profilePic,
    });
    const isPlatformAdmin = req.user.role === UserRoles.PLATFORM_ADMIN;

    if (!isPlatformAdmin) {
      if (!req.user.schoolId || data.role === UserRoles.PLATFORM_ADMIN) {
        throw new AppError("Forbidden", 403);
      }
    }

    const result = await this.createUserUseCase.execute({
      ...data,
      schoolId: isPlatformAdmin ? data.schoolId : req.user.schoolId,
    });

    res.status(201).json({ success: true, data: result });
  };

  editUser = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const targetUserId = parseValidUUID(
      req.params.id,
      "User ID is required",
      "Invalid user ID",
    );

    const profilePic = extractProfilePicBuffer(req);
    const data = editUserSchema.parse({
      ...req.body,
      profilePic,
      isActive: parseOptionalBoolean(req.body?.isActive, "isActive"),
      removeProfilePic: parseOptionalBoolean(
        req.body?.removeProfilePic,
        "removeProfilePic",
      ),
    });

    if (targetUserId === req.user.id && data.isActive === false) {
      throw new AppError("You cannot deactivate yourself", 400);
    }

    const result = await this.editUserUseCase.execute(targetUserId, data, {
      userId: req.user.id,
      role: req.user.role,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({ success: true, data: result });
  };

  deleteUser = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const targetUserId = parseValidUUID(
      req.params.id,
      "User ID is required",
      "Invalid user ID",
    );

    if (targetUserId === req.user.id) {
      throw new AppError("You cannot delete yourself", 400);
    }

    const result = await this.deleteUserUseCase.execute(targetUserId, {
      userId: req.user.id,
      role: req.user.role,
      schoolId: req.user.schoolId,
    });

    res.status(200).json({ success: true, data: result });
  };
}
