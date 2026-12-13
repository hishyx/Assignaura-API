import OTP_REASONS from "../../domain/enums/otpReasons.js";

export interface VerifyOtpDTO {
  email: string;
  otp: string;
  reason: OTP_REASONS;
}

export default class VerifyOtp {
  execute = async (data: VerifyOtpDTO): Promise<void> => {
    console.log(`Entered OTP is: ${data.otp}`);
  };
}
