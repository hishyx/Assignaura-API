import bcrypt from "bcrypt";
import { IPasswordHasher } from "../../../modules/identity/application/interfaces/IPasswordHasher.js";

export default class BcryptServices implements IPasswordHasher {
  hash = async (password: string): Promise<string> => {
    return bcrypt.hash(password, 10);
  };
  verify = async (
    passwordString: string,
    passwordHash: string,
  ): Promise<boolean> => {
    return bcrypt.compare(passwordString, passwordHash);
  };
}
