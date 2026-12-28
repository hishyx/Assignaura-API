import AppError from "../../../../shared/application/AppError.js";
import UploadFolders from "../../../../shared/application/constants/uploadFolders.js";
import IImageUploadService, {
  UploadedImage,
} from "../../../../shared/application/interfaces/IImageUploadService.js";
import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import UserRoles from "../../../../shared/domain/enums/UserRoles.js";
import { IUserRepository } from "../../../identity/application/interfaces/IUserRepository.js";
import {
  EditSchoolDataDTO,
  EditSchoolInputDTO,
  EditSchoolResultDTO,
} from "../dtos/schoolDTOs.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class EditSchool {
  constructor(
    private schoolRepo: ISchoolRepository,
    private userRepo: Pick<IUserRepository, "emailExists">,
    private passwordHasher: IPasswordHasher,
    private imageUploader: IImageUploadService,
  ) {}

  private cleanupImages = async (publicIds: string[]): Promise<void> => {
    if (publicIds.length === 0 || !this.imageUploader.deleteImage) return;
    await Promise.allSettled(
      publicIds.map((id) => this.imageUploader.deleteImage!(id)),
    );
  };

  execute = async (
    userId: string,
    schoolId: string,
    schoolData: EditSchoolInputDTO,
    role: UserRoles,
  ): Promise<EditSchoolResultDTO> => {
    const existing = await this.schoolRepo.getSchool(schoolId);
    if (!existing) {
      throw new AppError("School not found", 404);
    }

    if (role !== UserRoles.PLATFORM_ADMIN) {
      const caller = existing.users.find(
        (u) =>
          u.id === userId && u.role === UserRoles.SCHOOL_ADMIN && u.isActive,
      );
      if (!caller) {
        throw new AppError("Unauthorized", 403);
      }
    }

    const currentSchool = existing.school.toDTO();
    if (
      schoolData.isActive !== undefined &&
      schoolData.isActive !== currentSchool.isActive &&
      role !== UserRoles.PLATFORM_ADMIN
    ) {
      throw new AppError("Only platform admins can change school status", 403);
    }
    if (
      schoolData.schoolCode !== undefined &&
      schoolData.schoolCode !== currentSchool.schoolCode
    ) {
      const isCodeAvailable = await this.schoolRepo.schoolCodeIsAvailable(
        schoolData.schoolCode,
      );
      if (!isCodeAvailable) {
        throw new AppError("School Code Already Taken", 409);
      }
    }

    if (schoolData.adminsToRemove?.length) {
      const removeSet = new Set(schoolData.adminsToRemove);
      if (removeSet.has(userId)) {
        throw new AppError("You cannot remove yourself as an admin", 400);
      }

      const remainingActiveAdmins = existing.users.filter(
        (u) =>
          u.role === UserRoles.SCHOOL_ADMIN &&
          u.isActive &&
          !removeSet.has(u.id),
      ).length;

      if (remainingActiveAdmins + (schoolData.adminsToAdd?.length ?? 0) < 1) {
        throw new AppError("School must have at least one active admin", 400);
      }
    }

    let hashedAdmins: EditSchoolDataDTO["adminsToAdd"];
    if (schoolData.adminsToAdd?.length) {
      const emails = schoolData.adminsToAdd.map((a) => a.email);
      if (new Set(emails).size !== emails.length) {
        throw new AppError("Duplicate admin emails in request", 400);
      }

      const emailChecks = await Promise.all(
        emails.map((email) => this.userRepo.emailExists(email)),
      );
      if (emailChecks.some(Boolean)) {
        throw new AppError("Admin email already in use", 409);
      }

      hashedAdmins = await Promise.all(
        schoolData.adminsToAdd.map(async (admin) => ({
          ...admin,
          password: await this.passwordHasher.hash(admin.password),
        })),
      );
    }

    const [logoResult, bannerResult] = await Promise.allSettled([
      schoolData.logo
        ? this.imageUploader.uploadImage(schoolData.logo, UploadFolders.LOGOS)
        : Promise.resolve<UploadedImage | null>(null),
      schoolData.banner
        ? this.imageUploader.uploadImage(
            schoolData.banner,
            UploadFolders.BANNERS,
          )
        : Promise.resolve<UploadedImage | null>(null),
    ]);

    const uploadedPublicIds: string[] = [];
    if (logoResult.status === "fulfilled" && logoResult.value) {
      uploadedPublicIds.push(logoResult.value.publicId);
    }
    if (bannerResult.status === "fulfilled" && bannerResult.value) {
      uploadedPublicIds.push(bannerResult.value.publicId);
    }

    if (logoResult.status === "rejected" || bannerResult.status === "rejected") {
      await this.cleanupImages(uploadedPublicIds);
      const firstErr =
        logoResult.status === "rejected"
          ? logoResult.reason
          : (bannerResult as PromiseRejectedResult).reason;
      throw firstErr;
    }

    const hashedDefaultPassword = schoolData.defaultPassword
      ? await this.passwordHasher.hash(schoolData.defaultPassword)
      : undefined;

    const repoData: EditSchoolDataDTO = {
      name: schoolData.name,
      schoolCode: schoolData.schoolCode,
      ...(hashedDefaultPassword !== undefined && {
        defaultPassword: hashedDefaultPassword,
      }),
      isActive: schoolData.isActive,
      adminsToRemove: schoolData.adminsToRemove,
      adminsToAdd: hashedAdmins,
      ...(logoResult.value
        ? {
            logoUrl: logoResult.value.url,
            logoPublicId: logoResult.value.publicId,
          }
        : schoolData.removeLogo
          ? { logoUrl: null, logoPublicId: null }
          : {}),
      ...(bannerResult.value
        ? {
            bannerUrl: bannerResult.value.url,
            bannerPublicId: bannerResult.value.publicId,
          }
        : schoolData.removeBanner
          ? { bannerUrl: null, bannerPublicId: null }
          : {}),
    };

    const stalePublicIds: string[] = [];
    if (
      (logoResult.value || schoolData.removeLogo) &&
      existing.school.getLogoPublicId
    ) {
      stalePublicIds.push(existing.school.getLogoPublicId);
    }
    if (
      (bannerResult.value || schoolData.removeBanner) &&
      existing.school.getBannerPublicId
    ) {
      stalePublicIds.push(existing.school.getBannerPublicId);
    }

    let updated;
    try {
      updated = await this.schoolRepo.editSchool(schoolId, repoData);
      if (!updated) {
        throw new AppError("School not found", 404);
      }
    } catch (error) {
      await this.cleanupImages(uploadedPublicIds);
      throw error;
    }

    await this.cleanupImages(stalePublicIds);

    return {
      school: updated.school.toDTO(),
      admins: updated.users.filter(
        (u) => u.role === UserRoles.SCHOOL_ADMIN && u.isActive,
      ),
    };
  };
}
