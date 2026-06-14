/* eslint-disable @typescript-eslint/no-explicit-any */
import { type NextRequest } from "next/server";
import { getServerSession } from "next-auth/next";
import { fetchWeeklyCommits, tagCommits } from "@/lib/github";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions) as any;
    if (!session?.user?.githubUsername) {
      return Response.json({ error: "Unauthorized" }, { status: 401 });
    }

    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      return Response.json({ error: "GITHUB_TOKEN not configured" }, { status: 500 });
    }

    const searchParams = request.nextUrl.searchParams;
    const weekStart = searchParams.get("weekStart") || new Date().toISOString().split("T")[0];

    const commits = await fetchWeeklyCommits(
      token,
      session.user.githubUsername,
      weekStart,
      weekStart
    );

    const tags = tagCommits(commits);

    return Response.json({
      commits,
      tags,
      statistics: {
        totalCommits: commits.length,
        commitsByRepository: Object.fromEntries(
          tags.repositories.map((r) => [r, commits.filter((c) => c.repository === r).length])
        ),
        commitsByWorkType: tags.workTypes,
      },
    });
  } catch (error) {
    console.error("Failed to fetch commits:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to fetch commits" },
      { status: 500 }
    );
  }
}