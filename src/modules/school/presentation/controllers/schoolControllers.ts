import { Request, Response } from "express";
import { School } from "../../domain/entities/School.js";
import { newSchoolSchema } from "../../presentation/validators/schoolSchema.js";
import {
  newSchoolDTO,
  newSchoolResultDTO,
} from "../../application/dtos/creationDTOs.js";
import { buffer } from "node:stream/consumers";

export interface ISchoolUseCases {
  createSchool: {
    execute(schoolData: newSchoolDTO): Promise<newSchoolResultDTO>;
  };
}

export class SchoolController {
  constructor(private schoolUseCases: ISchoolUseCases) {}

  createSchool = async (req: Request, res: Response) => {
    req.body.admin = JSON.parse(req.body.admin);

    const data = newSchoolSchema.parse(req.body);

    const files = req.files as {
      [fieldname: string]: Express.Multer.File[];
    };

    data.logo = files?.logo?.[0]?.buffer;
    data.banner = files?.banner?.[0]?.buffer;

    const result = await this.schoolUseCases.createSchool.execute(data);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
