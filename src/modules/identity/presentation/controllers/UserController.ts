import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { setAuthCookies } from "../../../../shared/presentation/utils/authCookies.js";
import {
  extractProfilePicBuffer,
  parseOptionalBoolean,
  parseValidUUID,
} from "../../../../shared/presentation/utils/requestParsers.js";
import AddToAccountCenter from "../../application/use-cases/AddToAccountCenter.js";
import CreateUser from "../../application/use-cases/CreateUser.js";
import DeleteUser from "../../application/use-cases/DeleteUser.js";
import EditUser from "../../application/use-cases/EditUser.js";
import GetAccountCenter from "../../application/use-cases/GetAccountCenter.js";
import GetMe from "../../application/use-cases/GetMe.js";
import GetUserById from "../../application/use-cases/GetUserById.js";
import GetUsers from "../../application/use-cases/GetUsers.js";
import RemoveFromAccountCenter from "../../application/use-cases/RemoveFromAccountCenter.js";
import SwitchAccount from "../../application/use-cases/SwitchAccount.js";
import UpdateAccountCenterPrivacy from "../../application/use-cases/UpdateAccountCenterPrivacy.js";
import { loginSchema } from "../validators/authSchema.js";
import {
  accountCenterOptionsSchema,
  createUserSchema,
  editUserSchema,
  getUsersByRoleQuerySchema,
  getUsersQuerySchema,
  updateAccountCenterPrivacySchema,
} from "../validators/userSchema.js";

export default class UserController {
  constructor(
    private getMeUseCase: GetMe,
    private getUsersUseCase: GetUsers,
    private getUserByIdUseCase: GetUserById,
    private createUserUseCase: CreateUser,
    private editUserUseCase: EditUser,
    private deleteUserUseCase: DeleteUser,
    private getAccountCenterUseCase: GetAccountCenter,
    private addToAccountCenterUseCase: AddToAccountCenter,
    private switchAccountUseCase: SwitchAccount,
    private removeFromAccountCenterUseCase: RemoveFromAccountCenter,
    private updateAccountCenterPrivacyUseCase: UpdateAccountCenterPrivacy,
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

  getAccountCenter = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const result = await this.getAccountCenterUseCase.execute(req.user.id);

    res.status(200).json({ success: true, data: result });
  };

  addToAccountCenter = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const credentials = loginSchema.parse(req.body);
    const { isPrivate } = accountCenterOptionsSchema.parse(req.body);
    const result = await this.addToAccountCenterUseCase.execute(
      req.user.id,
      credentials,
      isPrivate,
    );

    res.status(201).json({ success: true, data: result });
  };

  updateAccountCenterPrivacy = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const { isPrivate } = updateAccountCenterPrivacySchema.parse(req.body);
    await this.updateAccountCenterPrivacyUseCase.execute(
      req.user.id,
      isPrivate,
    );

    res.status(200).json({
      success: true,
      message: "Account center privacy updated",
    });
  };

  switchAccount = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const targetUserId = parseValidUUID(
      req.params.id,
      "User ID is required",
      "Invalid user ID",
    );

    const result = await this.switchAccountUseCase.execute(
      req.user.id,
      targetUserId,
    );

    setAuthCookies(res, result.accessToken, result.refreshToken);

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
      },
    });
  };

  removeFromAccountCenter = async (
    req: Request,
    res: Response,
  ): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const targetUserId = parseValidUUID(
      req.params.id,
      "User ID is required",
      "Invalid user ID",
    );

    const result = await this.removeFromAccountCenterUseCase.execute(
      req.user.id,
      targetUserId,
    );

    res.status(200).json({ success: true, data: result });
  };
}
