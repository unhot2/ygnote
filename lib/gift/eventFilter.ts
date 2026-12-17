import type { GiftEvent } from "./types";

// AC-16: 캐쉬백/숙박권/포인트 경품은 수집 단계에서 걸러내지만,
// 누락 대비 2차 방어선으로 화면 노출 전에 한 번 더 제외한다.
const EXCLUDED_KEYWORDS = ["캐시백", "캐쉬백", "포인트", "숙박권"];

export function hasExcludedKeyword(event: GiftEvent): boolean {
  const text = `${event.prizeSummary ?? ""} ${event.prizeDetail ?? ""}`;
  return EXCLUDED_KEYWORDS.some((keyword) => text.includes(keyword));
}

export function isExcludedPrize(event: GiftEvent): boolean {
  return hasExcludedKeyword(event);
}
