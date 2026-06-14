import { type NextRequest } from "next/server";
import { saveReport, loadReport } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const weekStart = searchParams.get("weekStart");

    if (!weekStart) {
      return Response.json({ error: "weekStart is required" }, { status: 400 });
    }

    const content = loadReport(weekStart);

    return Response.json({ content, weekStart });
  } catch (error) {
    console.error("Failed to load report:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to load report" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { weekStart, content } = body as { weekStart: string; content: string };

    if (!weekStart || !content) {
      return Response.json({ error: "Missing required fields" }, { status: 400 });
    }

    const filepath = saveReport(weekStart, content);

    return Response.json({ success: true, filepath });
  } catch (error) {
    console.error("Failed to save report:", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Failed to save report" },
      { status: 500 }
    );
  }
}