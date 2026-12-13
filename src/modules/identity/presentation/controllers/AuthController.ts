import { Request, Response } from "express";
import env from "../../../../shared/infrastructure/envConfig.js";
import LoginUser from "../../application/use-cases/LoginUser.js";
import SendOtp from "../../application/use-cases/SendOtp.js";
import VerifyOtp from "../../application/use-cases/VerifyOtp.js";
import {
  loginSchema,
  sendOtpSchema,
  verifyOtpSchema,
} from "../validators/authSchema.js";

export default class AuthController {
  constructor(
    private loginUser: LoginUser,
    private sendOtpUseCase: SendOtp,
    private verifyOtpUseCase: VerifyOtp,
  ) {}

  loginHandler = async (req: Request, res: Response): Promise<void> => {
    const data = loginSchema.parse(req.body);

    const result = await this.loginUser.execute(data);

    res.cookie("accessToken", result.token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 1000,
    });

    res.status(200).json({
      success: true,
      data: {
        user: result.user,
      },
    });
  };

  logoutHandler = async (req: Request, res: Response): Promise<void> => {
    res.clearCookie("accessToken", {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: "lax",
    });

    res.status(200).json({
      success: true,
      message: "Logged out successfully",
    });
  };

  sendOtpHandler = async (req: Request, res: Response): Promise<void> => {
    const data = sendOtpSchema.parse(req.body);

    await this.sendOtpUseCase.execute(data);

    res.status(200).json({
      success: true,
      message: "OTP sent",
    });
  };

  verifyOtpHandler = async (req: Request, res: Response): Promise<void> => {
    const data = verifyOtpSchema.parse(req.body);

    await this.verifyOtpUseCase.execute(data);

    res.status(200).json({
      success: true,
      message: "OTP verified",
    });
  };
}
