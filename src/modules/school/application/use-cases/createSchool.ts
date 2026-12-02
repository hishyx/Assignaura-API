import AppError from "../../../../shared/application/AppError.js";
import Folders from "../../../../shared/infrastructure/storage/folders.js";
import { IPasswordHasher } from "../../../identity/application/interfaces/IPasswordHasher.js";
import { newSchoolDTO } from "../dtos/creationDTOs.js";
import { ISchoolRepository } from "../interfaces/ISchoolRepository.js";

export class createNewSchool {
  constructor(
    private schoolRepo: ISchoolRepository,
    private passwordHasher: IPasswordHasher,
    private ImageUploaderService: {
      uploadImage: (buffer: Buffer, folder: string) => any;
    },
  ) {}

  execute = async (newSchoolData: newSchoolDTO) => {
    const isAvailable = await this.schoolRepo.schoolCodeIsAvailable(
      newSchoolData.schoolCode,
    );

    if (!isAvailable) throw new AppError("School Code Already Taken", 409);

    const hashedPassword = await this.passwordHasher.hash(
      newSchoolData.admin.password,
    );

    const [logo, banner] = await Promise.all([
      newSchoolData.logo
        ? this.ImageUploaderService.uploadImage(
            newSchoolData.logo,
            Folders.LOGOS,
          )
        : Promise.resolve(null),

      newSchoolData.banner
        ? this.ImageUploaderService.uploadImage(
            newSchoolData.banner,
            Folders.BANNERS,
          )
        : Promise.resolve(null),
    ]);

    const newSchool = {
      ...newSchoolData,
      admin: {
        ...newSchoolData.admin,
        password: hashedPassword,
      },
      logo,
      banner,
    };

    console.log(newSchool);

    const school = await this.schoolRepo.addSchool(newSchool);

    return school;
  };
}
