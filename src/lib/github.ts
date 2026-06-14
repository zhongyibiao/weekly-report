import type { GitHubCommit, GitHubRepository, WorkType } from "@/types/github";

const GITHUB_API = "https://api.github.com";

export function getWeekBounds(): { start: string; end: string } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return {
    start: monday.toISOString().split("T")[0],
    end: sunday.toISOString().split("T")[0],
  };
}

function getWeekBoundsInternal(): { start: Date; end: Date } {
  const now = new Date();
  const dayOfWeek = now.getDay();
  const diffToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(now);
  monday.setDate(now.getDate() + diffToMonday);
  monday.setHours(0, 0, 0, 0);

  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);

  return {
    start: monday,
    end: sunday,
  };
}

export async function fetchUserRepositories(token: string): Promise<GitHubRepository[]> {
  const response = await fetch(`${GITHUB_API}/user/repos?per_page=100&sort=updated`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
    },
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch repositories: ${response.statusText}`);
  }

  return response.json();
}

export async function fetchWeeklyCommits(
  token: string,
  username: string,
  _weekStart: string,
  _weekEnd: string
): Promise<GitHubCommit[]> {
  const { start, end } = getWeekBoundsInternal();

  // Get user's repositories
  const reposResponse = await fetch(`${GITHUB_API}/user/repos?per_page=100&sort=updated`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github.v3+json",
    },
  });

  if (!reposResponse.ok) {
    throw new Error(`Failed to fetch repositories: ${reposResponse.statusText}`);
  }

  const repos: GitHubRepository[] = await reposResponse.json();
  const allCommits: GitHubCommit[] = [];

  // Fetch commits from each repository
  for (const repo of repos) {
    try {
      const commitsResponse = await fetch(
        `${GITHUB_API}/repos/${repo.full_name}/commits?per_page=100`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/vnd.github.v3+json",
          },
        }
      );

      if (!commitsResponse.ok) continue;

      const commits: Array<Record<string, unknown>> = await commitsResponse.json();

      for (const commit of commits) {
        const commitData = commit.commit as {
          author: { date: string; name: string };
          message: string;
        };
        const commitDate = new Date(commitData.author.date);

        // Filter by date range
        if (commitDate >= start && commitDate <= end) {
          allCommits.push({
            sha: commit.sha as string,
            message: commitData.message.split("\n")[0],
            author: commitData.author.name,
            date: commitData.author.date,
            repository: repo.full_name,
            url: commit.html_url as string,
          });
        }
      }
    } catch {
      // Skip repos that fail
      continue;
    }
  }

  return allCommits;
}

export function tagCommits(commits: GitHubCommit[]): {
  repositories: string[];
  workTypes: Record<WorkType, number>;
} {
  const repositories = new Set<string>();
  const workTypes: Record<WorkType, number> = {
    feat: 0,
    fix: 0,
    docs: 0,
    chore: 0,
    refactor: 0,
    test: 0,
    other: 0,
  };

  commits.forEach((commit) => {
    repositories.add(commit.repository);

    const match = commit.message.match(/^(\w+)\//);
    if (match) {
      const type = match[1].toLowerCase();
      if (type in workTypes) {
        workTypes[type as WorkType]++;
      } else {
        workTypes.other++;
      }
    } else {
      workTypes.other++;
    }
  });

  return {
    repositories: Array.from(repositories),
    workTypes,
  };
}