-- AlterTable
ALTER TABLE "TimeTableTemplate" ADD COLUMN     "offDays" "DayOfWeek"[] DEFAULT ARRAY['SUNDAY']::"DayOfWeek"[];
