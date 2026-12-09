"use client";

import { useState } from "react";
import type { CodeExample } from "@/data/dev/types";

/** 어두운 배경 코드 블록 + 복사 버튼 */
export function CodeBlock({ example }: { example: CodeExample }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(example.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // 클립보드 권한이 없으면 조용히 넘어간다
    }
  }

  return (
    <div className="overflow-hidden rounded-xl bg-slate-900">
      <div className="flex h-11 items-center justify-between border-b border-slate-800 pl-4 pr-2">
        <div className="flex min-w-0 items-center gap-4 text-[13px]">
          <span className="truncate font-mono font-semibold text-slate-50">{example.file}</span>
          <span className="shrink-0 text-slate-400">{example.lang}</span>
        </div>
        <button
          type="button"
          onClick={copy}
          className="flex h-8 items-center gap-1.5 rounded-md border border-slate-700 px-2.5 text-xs text-slate-300 hover:bg-slate-800"
        >
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <rect x="9" y="9" width="12" height="12" rx="2" />
            <path d="M5 15V5a2 2 0 0 1 2-2h10" />
          </svg>
          {copied ? "복사됨" : "복사"}
        </button>
      </div>
      <pre className="overflow-x-auto px-5 py-4 font-mono text-[13px] leading-relaxed text-slate-200">
        <code>{example.code}</code>
      </pre>
    </div>
  );
}
