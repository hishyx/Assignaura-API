import bcrypt from "bcrypt";
export default class BcryptServices {
    hash = async (password) => {
        return bcrypt.hash(password, 10);
    };
    verify = async (passwordString, passwordHash) => {
        return bcrypt.compare(passwordString, passwordHash);
    };
}
//# sourceMappingURL=bcrypt.js.map