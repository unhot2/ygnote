import { getDaysLeft, getEventBadge, getStatusLabel } from "@/lib/gift/eventStatus";
import type { GiftEvent } from "@/lib/gift/types";

const BADGE_LABEL = {
  urgent: (event: GiftEvent) => `D-${getDaysLeft(event.endDate)}`,
  new: () => "신규",
  end: () => "마감",
} as const;

function formatShortDate(dateStr: string): string {
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}.${d.getDate()}`;
}

function formatPeriod(event: GiftEvent): string {
  const start = formatShortDate(event.startDate);
  const end = formatShortDate(event.endDate);
  const daysLeft = getDaysLeft(event.endDate);
  const ddayText = daysLeft < 0 ? "종료" : `D-${daysLeft}`;
  return `${start} ~ ${end} (${ddayText})`;
}

interface EventCardProps {
  event: GiftEvent;
  onClick?: (event: GiftEvent) => void;
}

export function EventCard({ event, onClick }: EventCardProps) {
  const badge = getEventBadge(event);
  const statusLabel = getStatusLabel(event);
  const mainTag = event.applyMethodTags?.[0];

  return (
    <div className="card" onClick={() => onClick?.(event)}>
      <div className="card-thumb">
        {event.thumbnailUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.thumbnailUrl} alt={event.title} loading="lazy" />
        ) : (
          "썸네일"
        )}
        {badge && <span className={`badge ${badge}`}>{BADGE_LABEL[badge](event)}</span>}
      </div>
      <div className="card-body">
        <div className="card-title">{event.title}</div>
        <div className="card-prize">🎁 {event.prizeSummary}</div>
        <div className="card-meta">
          <div className="card-meta-row">
            <span className="icon">📅</span>
            {formatPeriod(event)} · {statusLabel}
          </div>
          {mainTag && (
            <div className="card-meta-row">
              <span className="icon">✍️</span>
              {mainTag}
            </div>
          )}
        </div>
        <div className="card-tags">
          <span className="tag">{event.category}</span>
          {event.applyMethodTags?.map((tag) => (
            <span className="tag" key={tag}>
              {tag}
            </span>
          ))}
        </div>
        <div className="card-source">
          <span>
            출처: {event.source?.type} · {event.source?.name}
          </span>
          <span>수집 {formatShortDate(event.collectedAt)}</span>
        </div>
      </div>
    </div>
  );
}
