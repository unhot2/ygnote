import type { GiftEvent } from "./types";

export type EventBadgeType = "urgent" | "new" | "end" | null;

/**
 * endDate까지 남은 일 수. 마감 지났으면 음수.
 */
export function getDaysLeft(endDate: string): number {
  const end = new Date(endDate);
  const now = new Date();
  const diffMs = end.setHours(0, 0, 0, 0) - now.setHours(0, 0, 0, 0);
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * 카드 상단 배지 종류를 계산한다. 'urgent' | 'new' | 'end' | null
 * - end: 마감일이 지남
 * - urgent: 마감 D-3 이내
 * - new: 수집일이 오늘 기준 1일 이내
 */
export function getEventBadge(event: GiftEvent): EventBadgeType {
  const daysLeft = getDaysLeft(event.endDate);
  if (daysLeft < 0) return "end";
  if (daysLeft <= 3) return "urgent";

  const collected = new Date(event.collectedAt);
  const now = new Date();
  const diffDays = Math.round(
    (now.setHours(0, 0, 0, 0) - collected.setHours(0, 0, 0, 0)) /
      (1000 * 60 * 60 * 24)
  );
  if (diffDays <= 1) return "new";

  return null;
}

/**
 * 목록/상세 화면에 쓰는 상태 라벨. '진행중' | '마감임박' | '종료'
 */
export function getStatusLabel(event: GiftEvent): "진행중" | "마감임박" | "종료" {
  const daysLeft = getDaysLeft(event.endDate);
  if (daysLeft < 0) return "종료";
  if (daysLeft <= 3) return "마감임박";
  return "진행중";
}
