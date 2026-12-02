import { Request, Response } from "express";
import AppError from "../../../../shared/application/AppError.js";
import { BaseUserResultDTO, GetMeDTO } from "../../application/dtos/userDto.js";

interface IUserUseCases {
  getMe: {
    execute(data: GetMeDTO): Promise<BaseUserResultDTO>;
  };
}

export default class UserController {
  constructor(private userUseCases: IUserUseCases) {}

  getMe = async (req: Request, res: Response): Promise<void> => {
    if (!req.user) {
      throw new AppError("Not authenticated", 401);
    }

    const result = await this.userUseCases.getMe.execute({
      userId: req.user.id,
    });
    res.status(200).json({ success: true, data: result });
  };
}
