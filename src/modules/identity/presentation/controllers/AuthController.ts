import { Request, Response } from "express";
import { LoginDTO, AuthResultDTO } from "../../application/dtos/authDto.js";
import { loginSchema } from "../validators/authSchema.js";

interface IAuthUseCases {
  login: {
    execute(data: LoginDTO): Promise<AuthResultDTO>;
  };
}

export default class AuthController {
  constructor(private authUseCases: IAuthUseCases) {}

  loginHandler = async (req: Request, res: Response): Promise<void> => {
    const data = loginSchema.parse(req.body);

    const result = await this.authUseCases.login.execute(data);

    res.status(200).json({
      success: true,
      data: result,
    });
  };
}
