"use client";

import type { GitHubCommit } from "@/types/github";

interface CommitListProps {
  commits: GitHubCommit[];
}

const WORK_TYPE_COLORS: Record<string, string> = {
  feat: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  fix: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
  docs: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  chore: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200",
  refactor: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200",
  test: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
  other: "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
};

export default function CommitList({ commits }: CommitListProps) {
  const commitsByRepo = commits.reduce(
    (acc, commit) => {
      if (!acc[commit.repository]) {
        acc[commit.repository] = [];
      }
      acc[commit.repository].push(commit);
      return acc;
    },
    {} as Record<string, GitHubCommit[]>
  );

  return (
    <div className="space-y-6">
      {Object.entries(commitsByRepo).map(([repo, repoCommits]) => (
        <div key={repo} className="space-y-2">
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-100">
            {repo}
          </h3>
          <div className="space-y-2">
            {repoCommits.map((commit) => {
              const workTypeMatch = commit.message.match(/^(\w+)\//);
              const workType = workTypeMatch ? workTypeMatch[1] : "other";

              return (
                <div
                  key={commit.sha}
                  className="flex items-start gap-3 p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`px-2 py-0.5 text-xs font-medium rounded ${WORK_TYPE_COLORS[workType]}`}
                      >
                        {workType}
                      </span>
                      <span className="text-sm text-zinc-600 dark:text-zinc-400">
                        {commit.author}
                      </span>
                      <span className="text-xs text-zinc-400">
                        {new Date(commit.date).toLocaleDateString("zh-CN")}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-zinc-700 dark:text-zinc-200 truncate">
                      {commit.message}
                    </p>
                  </div>
                  <a
                    href={commit.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-600 hover:underline dark:text-blue-400"
                  >
                    查看
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}