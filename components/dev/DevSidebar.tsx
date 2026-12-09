"use client";

import { useEffect, useState } from "react";
import type { DevTabId } from "@/data/dev/types";
import type { MajorNode } from "@/lib/dev/tree";
import { TopicTree } from "./TopicTree";

export interface DevSidebarProps {
  tab: DevTabId;
  tabLabel: string;
  tree: MajorNode[];
  currentSlug: string;
  progress: { written: number; total: number };
}

/** 데스크톱에서는 왼쪽 고정 목차, 모바일에서는 "목차" 버튼으로 여는 드로어 */
export function DevSidebar({ tab, tabLabel, tree, currentSlug, progress }: DevSidebarProps) {
  const [drawerOpen, setDrawerOpen] = useState(false);

  // 드로어가 열려 있으면 Esc로 닫는다
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const progressLine = (
    <p className="px-2 pb-3 text-xs text-gray-500">
      {tabLabel} 주제 {progress.total}개 중 {progress.written}개 작성
    </p>
  );

  return (
    <>
      {/* 데스크톱 */}
      <aside
        aria-label={`${tabLabel} 주제 목차`}
        className="sticky top-12 hidden h-[calc(100vh-3rem)] w-72 shrink-0 overflow-y-auto border-r border-gray-100 px-3 py-5 md:block"
      >
        {progressLine}
        <TopicTree tab={tab} tree={tree} currentSlug={currentSlug} />
      </aside>

      {/* 모바일: 목차 열기 버튼 */}
      <div className="px-4 pt-4 md:hidden">
        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex h-10 items-center gap-2 rounded-lg border border-gray-200 px-3 text-sm font-semibold text-gray-900"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
            <line x1="4" y1="6" x2="20" y2="6" />
            <line x1="4" y1="12" x2="20" y2="12" />
            <line x1="4" y1="18" x2="20" y2="18" />
          </svg>
          목차
        </button>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-40 md:hidden" role="dialog" aria-modal="true" aria-label={`${tabLabel} 주제 목차`}>
          <button
            type="button"
            aria-label="목차 닫기"
            onClick={() => setDrawerOpen(false)}
            className="absolute inset-0 bg-black/40"
          />
          <nav className="absolute inset-y-0 left-0 w-[300px] max-w-[85vw] overflow-y-auto bg-white px-3 pb-8 shadow-xl">
            <div className="flex h-14 items-center justify-between px-1">
              <span className="text-base font-bold">{tabLabel} 목차</span>
              <button
                type="button"
                aria-label="목차 닫기"
                onClick={() => setDrawerOpen(false)}
                className="flex h-11 w-11 items-center justify-center"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
                  <line x1="6" y1="6" x2="18" y2="18" />
                  <line x1="18" y1="6" x2="6" y2="18" />
                </svg>
              </button>
            </div>
            {progressLine}
            <TopicTree tab={tab} tree={tree} currentSlug={currentSlug} onNavigate={() => setDrawerOpen(false)} />
          </nav>
        </div>
      )}
    </>
  );
}
