import { type NextRequest } from "next/server";
import { generateSummary } from "@/lib/minimax";
import type { GitHubCommit } from "@/types/github";
import type { WeeklyGoal } from "@/types/report";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { commits, goals, weekStart, weekEnd } = body as {
      commits: GitHubCommit[];
      goals: WeeklyGoal[];
      weekStart: string;
      weekEnd: string;
    };

    if (!commits || !goals || !weekStart || !weekEnd) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const summary = await generateSummary(commits, goals, weekStart, weekEnd);

    return Response.json({ summary });
  } catch (error) {
    console.error("Failed to generate summary:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to generate summary" },
      { status: 500 }
    );
  }
}