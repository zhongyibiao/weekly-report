import WeeklyReport from "@/components/WeeklyReport";
import { getWeekBounds } from "@/lib/github";

export default function Home() {
  const { start, end } = getWeekBounds();

  return (
    <div className="space-y-8">
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-100">
          本周工作周报
        </h2>
        <p className="text-zinc-500">
          {start} 至 {end}
        </p>
      </div>

      <WeeklyReport weekStart={start} weekEnd={end} />
    </div>
  );
}