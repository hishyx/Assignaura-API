export const getLocalTodayDateString = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const getLocalCurrentMonthString = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

export const toUtcDateOnly = (dateStr: string): Date =>
  new Date(`${dateStr}T00:00:00.000Z`);

export const getMonthUtcRange = (
  monthStr: string,
): { startDate: Date; endDate: Date } => {
  const [year, month] = monthStr.split("-").map(Number);
  return {
    startDate: new Date(Date.UTC(year, month - 1, 1)),
    endDate: new Date(Date.UTC(year, month, 0)),
  };
};
