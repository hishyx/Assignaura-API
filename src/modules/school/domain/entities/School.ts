export class School {
  constructor(
    private id: string,
    private name: string,
    private schoolCode: string,
    private logo: string | null,
    private banner: string | null,
    private isActive: boolean,
  ) {}

  get active() {
    return this.isActive;
  }
}
