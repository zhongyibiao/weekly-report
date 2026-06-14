import type { GitHubCommit } from "@/types/github";
import type { WeeklyReport } from "@/types/report";

export function generateMarkdown(report: WeeklyReport): string {
  const lines: string[] = [
    `# 周报`,
    ``,
    `**时间范围**：${report.weekStart} 至 ${report.weekEnd}`,
    ``,
  ];

  // 统计信息
  lines.push(`## 统计信息`);
  lines.push(``);
  lines.push(`- **本周提交总数**：${report.statistics.totalCommits}`);
  lines.push(``);

  // 仓库分布
  lines.push(`### 仓库分布`);
  lines.push(``);
  for (const [repo, count] of Object.entries(report.statistics.commitsByRepository)) {
    lines.push(`- ${repo}: ${count} 次提交`);
  }
  lines.push(``);

  // 工作类型分布
  lines.push(`### 工作类型分布`);
  lines.push(``);
  for (const [type, count] of Object.entries(report.statistics.commitsByWorkType)) {
    if (count > 0) {
      lines.push(`- ${type}: ${count} 次提交`);
    }
  }
  lines.push(``);

  // 目标完成情况
  lines.push(`## 目标完成情况`);
  lines.push(``);
  lines.push(`**总体完成率**：${report.statistics.goalCompletionRate}%`);
  lines.push(``);

  for (const goal of report.goals) {
    const status = goal.completed ? "✅" : "⬜";
    const progressBar = `[${"█".repeat(Math.floor(goal.progress / 10))}${"░".repeat(10 - Math.floor(goal.progress / 10))}]`;
    lines.push(`${status} ${goal.title} ${progressBar} ${goal.progress}%`);
    if (goal.description) {
      lines.push(`   - ${goal.description}`);
    }
  }
  lines.push(``);

  // AI 摘要
  if (report.summary) {
    lines.push(`## 本周工作摘要`);
    lines.push(``);
    lines.push(report.summary);
    lines.push(``);
  }

  // 提交记录
  lines.push(`## 提交记录`);
  lines.push(``);

  const commitsByRepo: Record<string, GitHubCommit[]> = {};
  for (const commit of report.commits) {
    if (!commitsByRepo[commit.repository]) {
      commitsByRepo[commit.repository] = [];
    }
    commitsByRepo[commit.repository].push(commit);
  }

  for (const [repo, commits] of Object.entries(commitsByRepo)) {
    lines.push(`### ${repo}`);
    lines.push(``);
    for (const commit of commits) {
      const workTypeMatch = commit.message.match(/^(\w+)\//);
      const prefix = workTypeMatch ? `[${workTypeMatch[1]}] ` : "";
      lines.push(`- ${prefix}${commit.message}`);
      lines.push(`  - ${commit.author} · ${new Date(commit.date).toLocaleDateString("zh-CN")}`);
    }
    lines.push(``);
  }

  return lines.join("\n");
}

export function generateStats(report: WeeklyReport): string {
  const lines: string[] = [
    `| 指标 | 数值 |`,
    `|------|------|`,
    `| 本周提交总数 | ${report.statistics.totalCommits} |`,
    `| 目标完成率 | ${report.statistics.goalCompletionRate}% |`,
    `| 涉及仓库数 | ${report.tags.repositories.length} |`,
  ];

  return lines.join("\n");
}