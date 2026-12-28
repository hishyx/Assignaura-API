export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal";

export interface LogEntryDTO {
  level: LogLevel;
  time: string;
  message: string;
  data: Record<string, unknown>;
}

export type LogListener = (entry: LogEntryDTO) => void;
