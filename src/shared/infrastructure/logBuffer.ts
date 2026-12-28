import { LogEntryDTO, LogListener } from "../application/dtos/logDto.js";

const MAX_LOG_ENTRIES = 200;

const entries: LogEntryDTO[] = [];
const listeners = new Set<LogListener>();

export const logBuffer = {
  push(entry: LogEntryDTO): void {
    entries.push(entry);
    if (entries.length > MAX_LOG_ENTRIES) {
      entries.shift();
    }

    for (const listener of listeners) {
      try {
        listener(entry);
      } catch {
        // Never let a log subscriber throw back into the logger
      }
    }
  },

  getRecent(): LogEntryDTO[] {
    return [...entries];
  },

  subscribe(listener: LogListener): () => void {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
};
