import AppError from "../../../../shared/application/AppError.js";
import UploadFolders from "../../../../shared/application/constants/uploadFolders.js";
import IImageUploadService, {
  UploadedImage,
} from "../../../../shared/application/interfaces/IImageUploadService.js";
import { IPasswordHasher } from "../../../../shared/application/interfaces/IPasswordHasher.js";
import { IUserRepository } from "../../../identity/application/interfaces/IUserRepository.js";
import { newSchoolDTO, newSchoolResultDTO } from "../dtos/creationDTOs.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class CreateSchool {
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
    newSchoolData: newSchoolDTO,
  ): Promise<newSchoolResultDTO> => {
    const [isCodeAvailable, emailInUse] = await Promise.all([
      this.schoolRepo.schoolCodeIsAvailable(newSchoolData.schoolCode),
      this.userRepo.emailExists(newSchoolData.admin.email),
    ]);

    if (!isCodeAvailable) {
      throw new AppError("School Code Already Taken", 409);
    }

    if (emailInUse) {
      throw new AppError("Admin email already in use", 409);
    }

    const [hashedPassword, hashedDefaultPassword] = await Promise.all([
      this.passwordHasher.hash(newSchoolData.admin.password),
      this.passwordHasher.hash(newSchoolData.defaultPassword),
    ]);

    const [logoResult, bannerResult] = await Promise.allSettled([
      newSchoolData.logo
        ? this.imageUploader.uploadImage(
            newSchoolData.logo,
            UploadFolders.LOGOS,
          )
        : Promise.resolve<UploadedImage | null>(null),
      newSchoolData.banner
        ? this.imageUploader.uploadImage(
            newSchoolData.banner,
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

    if (
      logoResult.status === "rejected" ||
      bannerResult.status === "rejected"
    ) {
      await this.cleanupImages(uploadedPublicIds);
      const firstErr =
        logoResult.status === "rejected"
          ? logoResult.reason
          : (bannerResult as PromiseRejectedResult).reason;
      throw firstErr;
    }

    try {
      const created = await this.schoolRepo.addSchool({
        name: newSchoolData.name,
        schoolCode: newSchoolData.schoolCode,
        defaultPassword: hashedDefaultPassword,
        logoUrl: logoResult.value?.url,
        logoPublicId: logoResult.value?.publicId,
        bannerUrl: bannerResult.value?.url,
        bannerPublicId: bannerResult.value?.publicId,
        admin: {
          ...newSchoolData.admin,
          password: hashedPassword,
        },
      });

      return {
        school: created.school ? created.school.toDTO() : null,
        admin: created.admin,
      };
    } catch (error) {
      await this.cleanupImages(uploadedPublicIds);
      throw error;
    }
  };
}
