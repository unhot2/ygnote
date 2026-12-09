"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { DEV_TABS } from "@/data/dev/tree";
import { TAB_STYLES } from "./tabStyles";

/** /dev 상단 탭 바 (Java · React · Infra · AI) */
export function DevTabs() {
  const pathname = usePathname();
  const activeId = pathname.split("/")[2];

  return (
    <nav aria-label="분야" className="sticky top-0 z-20 flex overflow-x-auto border-b border-gray-200 bg-white md:gap-1 md:px-4">
      {DEV_TABS.map((tab) => {
        const isActive = tab.id === activeId;
        const style = TAB_STYLES[tab.id];
        return (
          <Link
            key={tab.id}
            href={`/dev/${tab.id}`}
            aria-current={isActive ? "page" : undefined}
            className={`-mb-px flex flex-1 items-center justify-center gap-2 whitespace-nowrap h-12 border-b-2 px-2 text-sm font-medium transition-colors md:flex-none md:px-4 ${
              isActive ? `${style.border} text-gray-900` : "border-transparent text-gray-500 hover:text-gray-800"
            }`}
          >
            <span aria-hidden className={`h-2 w-2 rounded-full ${style.dot}`} />
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
