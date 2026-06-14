"use client";

import { useState } from "react";
import type { GitHubCommit, WorkType } from "@/types/github";
import type { WeeklyGoal } from "@/types/report";
import CommitList from "./CommitList";
import GoalTracker from "./GoalTracker";
import MarkdownEditor from "./MarkdownEditor";

interface WeeklyReportProps {
  initialCommits?: GitHubCommit[];
  weekStart: string;
  weekEnd: string;
}

export default function WeeklyReport({ initialCommits = [], weekStart, weekEnd }: WeeklyReportProps) {
  const [commits] = useState(initialCommits);
  const [goals, setGoals] = useState<WeeklyGoal[]>([]);
  const [summary, setSummary] = useState("");
  const [markdown, setMarkdown] = useState("");

  const _tags = {
    repositories: [...new Set(commits.map((c) => c.repository))],
    workTypes: Object.entries(
      commits.reduce(
        (acc, c) => {
          const match = c.message.match(/^(\w+)\//);
          const type = (match ? match[1] : "other") as WorkType;
          acc[type] = (acc[type] || 0) + 1;
          return acc;
        },
        {} as Record<WorkType, number>
      )
    ).map(([type]) => type as WorkType),
  };

  const handleAddGoal = (title: string, description?: string) => {
    const newGoal: WeeklyGoal = {
      id: crypto.randomUUID(),
      title,
      description,
      progress: 0,
      completed: false,
    };
    setGoals([...goals, newGoal]);
  };

  const handleUpdateGoal = (updated: WeeklyGoal) => {
    setGoals(goals.map((g) => (g.id === updated.id ? updated : g)));
  };

  const handleDeleteGoal = (id: string) => {
    setGoals(goals.filter((g) => g.id !== id));
  };

  const handleGenerateSummary = async () => {
    try {
      const response = await fetch("/api/summary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ commits, goals, weekStart, weekEnd }),
      });
      const data = await response.json();
      setSummary(data.summary);
    } catch (error) {
      console.error("Failed to generate summary:", error);
    }
  };

  const handleExport = async () => {
    const completionRate =
      goals.length > 0
        ? Math.round(goals.reduce((acc, g) => acc + g.progress, 0) / goals.length)
        : 0;

    const md = `# 周报

**时间范围**：${weekStart} 至 ${weekEnd}

## 统计信息

- 本周提交总数：${commits.length}
- 目标完成率：${completionRate}%

## 提交记录

${commits.map((c) => `- ${c.repository}: ${c.message}`).join("\n")}

## 本周工作摘要

${summary || "（待生成）"}

## 目标完成情况

${goals
  .map((g) => `- ${g.title}: ${g.progress}% ${g.completed ? "(已完成)" : ""}`)
  .join("\n")}
`;

    setMarkdown(md);

    try {
      await fetch("/api/goals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ weekStart, content: md }),
      });
      alert("周报已保存到 reports 目录");
    } catch (error) {
      console.error("Failed to save report:", error);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-6">
        <div className="p-6 rounded-xl bg-zinc-50 dark:bg-zinc-900">
          <h2 className="text-xl font-semibold mb-4 text-zinc-800 dark:text-zinc-100">
            提交记录
          </h2>
          {commits.length > 0 ? (
            <CommitList commits={commits} />
          ) : (
            <p className="text-zinc-500">暂无提交记录</p>
          )}
        </div>
      </div>

      <div className="space-y-6">
        <div className="p-6 rounded-xl bg-zinc-50 dark:bg-zinc-900">
          <GoalTracker
            goals={goals}
            onUpdateGoal={handleUpdateGoal}
            onAddGoal={handleAddGoal}
            onDeleteGoal={handleDeleteGoal}
          />
        </div>

        <div className="p-6 rounded-xl bg-zinc-50 dark:bg-zinc-900">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-zinc-800 dark:text-zinc-100">
              AI 摘要
            </h2>
            <button
              onClick={handleGenerateSummary}
              className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-500"
            >
              生成摘要
            </button>
          </div>
          {summary ? (
            <p className="text-zinc-700 dark:text-zinc-200 whitespace-pre-wrap">
              {summary}
            </p>
          ) : (
            <p className="text-zinc-500">点击按钮生成 AI 摘要</p>
          )}
        </div>

        <div className="p-6 rounded-xl bg-zinc-50 dark:bg-zinc-900">
          <MarkdownEditor
            value={markdown}
            onChange={setMarkdown}
            onExport={handleExport}
          />
        </div>
      </div>
    </div>
  );
}