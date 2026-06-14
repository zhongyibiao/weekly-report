import fs from "fs";
import path from "path";

const REPORTS_DIR = path.join(process.cwd(), "reports");

export function ensureReportsDir(): void {
  if (!fs.existsSync(REPORTS_DIR)) {
    fs.mkdirSync(REPORTS_DIR, { recursive: true });
  }
}

export function saveReport(weekStart: string, content: string): string {
  ensureReportsDir();
  const filename = `weekly-report-${weekStart}.md`;
  const filepath = path.join(REPORTS_DIR, filename);
  fs.writeFileSync(filepath, content, "utf-8");
  return filepath;
}

export function loadReport(weekStart: string): string | null {
  ensureReportsDir();
  const filename = `weekly-report-${weekStart}.md`;
  const filepath = path.join(REPORTS_DIR, filename);
  if (fs.existsSync(filepath)) {
    return fs.readFileSync(filepath, "utf-8");
  }
  return null;
}

export function listReports(): string[] {
  ensureReportsDir();
  return fs
    .readdirSync(REPORTS_DIR)
    .filter((f) => f.endsWith(".md"))
    .map((f) => f.replace("weekly-report-", "").replace(".md", ""));
}