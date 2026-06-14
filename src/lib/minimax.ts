import type { GitHubCommit } from "@/types/github";
import type { WeeklyGoal } from "@/types/report";

interface MinMaxMessage {
  role: "user" | "assistant" | "system";
  content: string;
  sender_name?: string;
  sender_type?: string;
}

interface MinMaxResponse {
  id: string;
  reply?: string;
  choices?: Array<{
    finish_reason: string;
    messages: Array<{
      sender_type: string;
      sender_name: string;
      text: string;
    }>;
  }>;
  base_resp?: {
    status_code: number;
    status_msg: string;
  };
}

export async function generateSummary(
  commits: GitHubCommit[],
  goals: WeeklyGoal[],
  weekStart: string,
  weekEnd: string
): Promise<string> {
  const token = process.env.MINMAX_TOKEN;
  if (!token) {
    throw new Error("MINMAX_TOKEN is not configured");
  }

  const commitsSummary = commits
    .map((c) => `- [${c.repository}] ${c.message}`)
    .join("\n");

  const goalsSummary = goals
    .map((g) => `- ${g.title} (${g.progress}%完成: ${g.completed ? "已完成" : "进行中"})`)
    .join("\n");

  const messages: MinMaxMessage[] = [
    {
      role: "user",
      content: `请为以下工作生成周报摘要：

时间范围：${weekStart} 至 ${weekEnd}

本周提交记录：
${commitsSummary}

目标完成情况：
${goalsSummary}

请用中文生成一份简洁的周报摘要，突出重点工作和成果。`,
      sender_name: "用户",
      sender_type: "USER",
    },
  ];

  const response = await fetch(
    "https://api.minimax.chat/v1/text/chatcompletion_pro",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "abab6.5s-chat",
        messages,
        bot_setting: [
          {
            bot_name: "周报助手",
            content: "你是一个专业的周报助手，负责总结一周的工作成果。请根据提交记录和目标完成情况，生成一份简洁专业的周报摘要。",
          },
        ],
        reply_constraints: {
          reply_length: "medium",
          sender_type: "BOT",
          sender_name: "周报助手",
        },
      }),
    }
  );

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`MinMax API failed: ${response.statusText} - ${errorText}`);
  }

  const data: MinMaxResponse = await response.json();

  if (data.base_resp && data.base_resp.status_code !== 0) {
    throw new Error(`MinMax API error: ${data.base_resp.status_msg}`);
  }

  // Try different response formats
  const content = data.reply || data.choices?.[0]?.messages?.[0]?.text;
  if (!content) {
    return "摘要生成失败：未收到有效响应";
  }

  return content;
}