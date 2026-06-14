import type { GitHubCommit, WorkType } from "./github";

export interface WeeklyGoal {
  id: string;
  title: string;
  description?: string;
  progress: number; // 0-100
  completed: boolean;
}

export interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  commits: GitHubCommit[];
  goals: WeeklyGoal[];
  summary?: string;
  tags: {
    repositories: string[];
    workTypes: WorkType[];
  };
  statistics: {
    totalCommits: number;
    commitsByRepository: Record<string, number>;
    commitsByWorkType: Record<WorkType, number>;
    goalCompletionRate: number;
  };
}

export interface ReportDraft {
  weekStart: string;
  weekEnd: string;
  manualContent?: string;
  goals: Omit<WeeklyGoal, "id">[];
}