import type { Metadata } from "next";
import Link from "next/link";
import { DevTabs } from "@/components/dev/DevTabs";

export const metadata: Metadata = {
  title: "개발자 노트 | YGNOTE",
  description: "Java, React, Infra, AI, CS 기초를 개념부터 원리 그림, 코드 예시, 면접 질문까지 정리한 개발자 노트",
};

export default function DevLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col break-keep bg-white">
      <header className="flex items-center justify-between gap-4 border-b border-gray-200 p-4">
        <h1 className="whitespace-nowrap text-lg font-semibold">
          개발자 노트 <span aria-hidden>📘</span>
        </h1>
        <Link
          href="/"
          className="flex items-center gap-1.5 rounded-full border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100 sm:px-4"
        >
          <span aria-hidden>🏠</span>
          <span className="sm:hidden">홈</span>
          <span className="hidden sm:inline">홈으로</span>
        </Link>
      </header>
      <DevTabs />
      {children}
    </main>
  );
}
