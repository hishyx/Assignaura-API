import UserRoles from "../../../../shared/domain/enums/UserRoles.js";

export class User {
  constructor(
    private id: string,
    private name: string,
    private phone: string | null,
    private email: string | null,
    private schoolId: string | null,
    private admissionNumber: string | null,
    private passwordHash: string,
    private role: UserRoles,
    private isActive: boolean,
  ) {}

  get getPasswordHash(): string {
    return this.passwordHash;
  }

  get getRole(): UserRoles {
    return this.role;
  }

  get getSafeUser() {
    return {
      id: this.id,
      name: this.name,
      role: this.role,
      schoolId: this.schoolId,
    };
  }

  get active() {
    return this.isActive;
  }
}
