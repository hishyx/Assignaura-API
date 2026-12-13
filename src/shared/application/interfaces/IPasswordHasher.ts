export interface IPasswordHasher {
  hash(password: string): Promise<string>;
  verify(passwordString: string, passwordHash: string): Promise<boolean>;
}

