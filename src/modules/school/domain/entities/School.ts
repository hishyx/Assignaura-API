export interface SchoolDTO {
  id: string;
  name: string;
  schoolCode: string;
  logoUrl: string | null;
  bannerUrl: string | null;
  isActive: boolean;
}

export class School {
  constructor(
    private id: string,
    private name: string,
    private schoolCode: string,
    private logoUrl: string | null,
    private logoPublicId: string | null,
    private bannerUrl: string | null,
    private bannerPublicId: string | null,
    private isActive: boolean,
  ) {}

  get active() {
    return this.isActive;
  }

  get getLogoPublicId() {
    return this.logoPublicId;
  }

  get getBannerPublicId() {
    return this.bannerPublicId;
  }

  toDTO(): SchoolDTO {
    return {
      id: this.id,
      name: this.name,
      schoolCode: this.schoolCode,
      logoUrl: this.logoUrl,
      bannerUrl: this.bannerUrl,
      isActive: this.isActive,
    };
  }
}
