import { Request, Response } from "express";
import { LoginDTO, AuthResultDTO } from "../../application/dtos/authDto.js";

interface IIdentityUseCases {
  login: {
    execute(data: LoginDTO): Promise<AuthResultDTO>;
  };
}

export default class AuthController {
  constructor(private identityUseCases: IIdentityUseCases) {}

  loginHandler = async (req: Request, res: Response): Promise<void> => {
    const result = await this.identityUseCases.login.execute(req.body);
    res.status(200).json({ success: true, data: result });
  };
}
