import { randomInt } from "node:crypto";
import OTP_REASONS from "../../domain/enums/otpReasons.js";

export interface SendOtpDTO {
  email: string;
  reason: OTP_REASONS;
}

export default class SendOtp {
  execute = async (data: SendOtpDTO): Promise<void> => {
    const otp = randomInt(100000, 1000000).toString();
    console.log(`OTP for ${data.email} (${data.reason}): ${otp}`);
  };
}
