"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { DevTabId } from "@/data/dev/types";
import { topicHref, type MajorNode } from "@/lib/dev/tree";
import { TAB_STYLES } from "./tabStyles";

export interface TopicTreeProps {
  tab: DevTabId;
  tree: MajorNode[];
  currentSlug: string;
  /** 소주제를 눌렀을 때 (모바일 드로어 닫기용) */
  onNavigate?: () => void;
}

/** 왼쪽 대주제 > 중주제 > 소주제 트리 */
export function TopicTree({ tab, tree, currentSlug, onNavigate }: TopicTreeProps) {
  const style = TAB_STYLES[tab];
  const currentMajor = tree.find((m) => m.mids.some((mid) => mid.leaves.some((l) => l.slug === currentSlug)))?.title;
  const [open, setOpen] = useState<Record<string, boolean>>(() => (currentMajor ? { [currentMajor]: true } : {}));
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  // 검색어가 있으면 제목이 맞는 소주제만 남기고, 남은 대주제는 모두 펼친다
  const visibleTree = useMemo(() => {
    if (!q) return tree;
    return tree
      .map((major) => ({
        ...major,
        mids: major.mids
          .map((mid) => ({ ...mid, leaves: mid.leaves.filter((l) => l.title.toLowerCase().includes(q)) }))
          .filter((mid) => mid.leaves.length > 0),
      }))
      .filter((major) => major.mids.length > 0);
  }, [tree, q]);

  return (
    <div>
      <label className="mx-1 mb-3 flex h-9 items-center gap-2 rounded-lg border border-gray-200 px-2.5 text-sm text-gray-500 focus-within:border-gray-400">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <line x1="21" y1="21" x2="16.5" y2="16.5" />
        </svg>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="이 탭에서 주제 찾기"
          aria-label="이 탭에서 주제 찾기"
          className="min-w-0 flex-1 bg-transparent text-gray-900 outline-none placeholder:text-gray-400"
        />
      </label>

      <div className="mb-2 flex gap-3 px-2 text-xs text-gray-600">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-green-700" aria-hidden />
          작성 완료
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full border-[1.5px] border-gray-400" aria-hidden />
          작성 예정
        </span>
      </div>

      {visibleTree.length === 0 && <p className="px-2 py-4 text-sm text-gray-500">맞는 주제가 없습니다.</p>}

      <ul className="space-y-0.5">
        {visibleTree.map((major) => {
          const isOpen = Boolean(q) || Boolean(open[major.title]);
          const count = major.mids.reduce((sum, mid) => sum + mid.leaves.length, 0);
          return (
            <li key={major.title}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpen((prev) => ({ ...prev, [major.title]: !prev[major.title] }))}
                className="flex min-h-10 w-full items-center gap-2 rounded-lg px-2 text-left text-sm font-semibold text-gray-900 hover:bg-gray-100"
              >
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  aria-hidden
                  className={`shrink-0 text-gray-500 transition-transform ${isOpen ? "rotate-90" : ""}`}
                >
                  <polyline points="9 6 15 12 9 18" />
                </svg>
                <span className="flex-1">{major.title}</span>
                <span className="text-xs font-medium text-gray-500">{count}</span>
              </button>

              {isOpen && (
                <div className="mb-2 ml-[15px] mt-0.5 border-l border-gray-200 pl-2">
                  {major.mids.map((mid) => (
                    <div key={mid.title}>
                      <div className="px-2 pb-0.5 pt-1.5 text-xs font-semibold text-gray-600">{mid.title}</div>
                      <ul>
                        {mid.leaves.map((leaf) => {
                          const isCurrent = leaf.slug === currentSlug;
                          return (
                            <li key={leaf.slug}>
                              <Link
                                href={topicHref(tab, leaf.slug)}
                                onClick={onNavigate}
                                aria-current={isCurrent ? "page" : undefined}
                                className={`flex min-h-9 items-center gap-2 rounded-md px-2 text-[13.5px] ${
                                  isCurrent
                                    ? `${style.softBg} ${style.text} font-semibold`
                                    : "text-gray-700 hover:bg-gray-100"
                                }`}
                              >
                                <span
                                  aria-hidden
                                  className={`h-2 w-2 shrink-0 rounded-full ${
                                    leaf.written ? "bg-green-700" : "border-[1.5px] border-gray-400"
                                  }`}
                                />
                                <span>{leaf.title}</span>
                                <span className="sr-only">{leaf.written ? "(작성 완료)" : "(작성 예정)"}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
