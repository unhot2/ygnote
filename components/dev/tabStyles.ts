import type { DevTabId } from "@/data/dev/types";

/** 탭별 포인트 색. Tailwind가 찾을 수 있도록 클래스 이름을 문자열 그대로 적는다. */
export const TAB_STYLES: Record<
  DevTabId,
  { text: string; softBg: string; border: string; dot: string; borderTop: string }
> = {
  java: { text: "text-orange-700", softBg: "bg-orange-50", border: "border-orange-600", dot: "bg-orange-600", borderTop: "border-t-orange-600" },
  react: { text: "text-sky-700", softBg: "bg-sky-50", border: "border-sky-600", dot: "bg-sky-600", borderTop: "border-t-sky-600" },
  infra: { text: "text-emerald-700", softBg: "bg-emerald-50", border: "border-emerald-600", dot: "bg-emerald-600", borderTop: "border-t-emerald-600" },
  ai: { text: "text-violet-700", softBg: "bg-violet-50", border: "border-violet-600", dot: "bg-violet-600", borderTop: "border-t-violet-600" },
  cs: { text: "text-rose-700", softBg: "bg-rose-50", border: "border-rose-600", dot: "bg-rose-600", borderTop: "border-t-rose-600" },
};
