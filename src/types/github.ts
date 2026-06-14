export interface GitHubCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
  repository: string;
  url: string;
}

export interface GitHubRepository {
  name: string;
  full_name: string;
  url: string;
}

export interface CommitTag {
  type: "repository" | "worktype";
  value: string;
}

export type WorkType = "feat" | "fix" | "docs" | "chore" | "refactor" | "test" | "other";

export const WORK_TYPES: WorkType[] = ["feat", "fix", "docs", "chore", "refactor", "test"];

export function extractWorkType(message: string): WorkType {
  const match = message.match(/^(\w+)\//);
  if (match) {
    const type = match[1].toLowerCase();
    if (WORK_TYPES.includes(type as WorkType)) {
      return type as WorkType;
    }
  }
  return "other";
}