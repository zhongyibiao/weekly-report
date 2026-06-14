"use client";

import type { WeeklyGoal } from "@/types/report";

interface GoalTrackerProps {
  goals: WeeklyGoal[];
  onUpdateGoal: (goal: WeeklyGoal) => void;
  onAddGoal: (title: string, description?: string) => void;
  onDeleteGoal: (id: string) => void;
}

export default function GoalTracker({
  goals,
  onUpdateGoal,
  onAddGoal,
  onDeleteGoal,
}: GoalTrackerProps) {
  const completionRate =
    goals.length > 0
      ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
          本周目标
        </h3>
        <div className="flex items-center gap-2">
          <span className="text-sm text-zinc-500">完成率</span>
          <span className="font-medium text-zinc-700 dark:text-zinc-200">
            {completionRate}%
          </span>
        </div>
      </div>

      <div className="space-y-2">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={goal.completed}
                  onChange={(e) =>
                    onUpdateGoal({
                      ...goal,
                      completed: e.target.checked,
                      progress: e.target.checked ? 100 : goal.progress,
                    })
                  }
                  className="w-4 h-4 rounded border-zinc-300"
                />
                <span
                  className={`font-medium ${
                    goal.completed
                      ? "text-zinc-400 line-through"
                      : "text-zinc-700 dark:text-zinc-200"
                  }`}
                >
                  {goal.title}
                </span>
              </div>
              <button
                onClick={() => onDeleteGoal(goal.id)}
                className="text-xs text-red-500 hover:text-red-700"
              >
                删除
              </button>
            </div>

            {goal.description && (
              <p className="text-sm text-zinc-500 pl-6">{goal.description}</p>
            )}

            <div className="flex items-center gap-3 pl-6">
              <input
                type="range"
                min="0"
                max="100"
                value={goal.progress}
                onChange={(e) =>
                  onUpdateGoal({
                    ...goal,
                    progress: Number(e.target.value),
                    completed: Number(e.target.value) === 100,
                  })
                }
                className="flex-1 h-2 rounded-lg appearance-none bg-zinc-200 dark:bg-zinc-700"
              />
              <span className="text-sm font-medium w-12 text-right">
                {goal.progress}%
              </span>
            </div>
          </div>
        ))}
      </div>

      <AddGoalForm onAdd={onAddGoal} />
    </div>
  );
}

function AddGoalForm({ onAdd }: { onAdd: (title: string, description?: string) => void }) {
  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const titleInput = form.elements.namedItem("title") as HTMLInputElement;
    const descInput = form.elements.namedItem("description") as HTMLInputElement;

    if (titleInput.value.trim()) {
      onAdd(titleInput.value.trim(), descInput.value.trim() || undefined);
      form.reset();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="p-4 rounded-lg bg-zinc-50 dark:bg-zinc-900 space-y-3">
      <input
        type="text"
        name="title"
        placeholder="添加新目标..."
        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm"
      />
      <input
        type="text"
        name="description"
        placeholder="描述（可选）"
        className="w-full px-3 py-2 rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-sm"
      />
      <button
        type="submit"
        className="px-4 py-2 bg-zinc-800 text-white text-sm font-medium rounded-lg hover:bg-zinc-700 dark:bg-zinc-700 dark:hover:bg-zinc-600"
      >
        添加目标
      </button>
    </form>
  );
}