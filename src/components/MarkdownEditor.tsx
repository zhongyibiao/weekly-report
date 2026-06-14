"use client";

import { useState } from "react";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onExport?: () => void;
}

export default function MarkdownEditor({ value, onChange, onExport }: MarkdownEditorProps) {
  const [preview, setPreview] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`px-3 py-1 text-sm font-medium rounded-lg ${
              !preview
                ? "bg-zinc-800 text-white dark:bg-zinc-700"
                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            编辑
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`px-3 py-1 text-sm font-medium rounded-lg ${
              preview
                ? "bg-zinc-800 text-white dark:bg-zinc-700"
                : "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400"
            }`}
          >
            预览
          </button>
        </div>
        {onExport && (
          <button
            type="button"
            onClick={onExport}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-500"
          >
            导出周报
          </button>
        )}
      </div>

      <div className="rounded-lg border border-zinc-200 dark:border-zinc-700 overflow-hidden">
        {preview ? (
          <div
            className="p-4 prose prose-sm dark:prose-invert max-w-none bg-white dark:bg-zinc-900 min-h-96"
            dangerouslySetInnerHTML={{
              __html: value
                .replace(/^# (.*$)/gim, "<h1>$1</h1>")
                .replace(/^## (.*$)/gim, "<h2>$1</h2>")
                .replace(/^### (.*$)/gim, "<h3>$1</h3>")
                .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
                .replace(/\*(.*)\*/gim, "<em>$1</em>")
                .replace(/^- (.*$)/gim, "<li>$1</li>")
                .replace(/\n/gim, "<br />"),
            }}
          />
        ) : (
          <textarea
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full min-h-96 p-4 font-mono text-sm bg-white dark:bg-zinc-900 border-0 resize-none focus:outline-none"
            placeholder="Markdown 内容..."
          />
        )}
      </div>
    </div>
  );
}