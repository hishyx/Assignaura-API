export interface GetMeDTO {
  userId: string;
}

export interface SchoolSummaryDTO {
  name: string;
  schoolCode: string;
  logo: string | null;
}

export interface BaseUserResultDTO {
  name: string;
  email: string | null;
  school: SchoolSummaryDTO | null;
}

export interface BaseUserRecord extends BaseUserResultDTO {
  isActive: boolean;
}
