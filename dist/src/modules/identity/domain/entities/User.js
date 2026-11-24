export class User {
    id;
    name;
    phone;
    email;
    schoolId;
    admissionNumber;
    passwordHash;
    role;
    isActive;
    constructor(id, name, phone, email, schoolId, admissionNumber, passwordHash, role, isActive) {
        this.id = id;
        this.name = name;
        this.phone = phone;
        this.email = email;
        this.schoolId = schoolId;
        this.admissionNumber = admissionNumber;
        this.passwordHash = passwordHash;
        this.role = role;
        this.isActive = isActive;
    }
    get getPasswordHash() {
        return this.passwordHash;
    }
    get getSafeUser() {
        return {
            id: this.id,
            name: this.name,
            role: this.role,
        };
    }
    get active() {
        return this.isActive;
    }
}
//# sourceMappingURL=User.js.map