import { getDaysLeft, getStatusLabel } from "@/lib/gift/eventStatus";
import type { GiftEvent } from "@/lib/gift/types";

function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const date = `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, "0")}.${String(d.getDate()).padStart(2, "0")}`;
  const hasTime = d.getHours() !== 0 || d.getMinutes() !== 0;
  if (!hasTime) return date;
  return `${date} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

interface EventDetailModalProps {
  event: GiftEvent | null;
  onClose: () => void;
}

export function EventDetailModal({ event, onClose }: EventDetailModalProps) {
  if (!event) return null;

  const statusLabel = getStatusLabel(event);
  const remainingLabel =
    statusLabel === "종료" ? "종료" : `남은 시간 D-${getDaysLeft(event.endDate)}`;

  return (
    <div className="detail-overlay" onClick={onClose}>
      <div className="detail-mock" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="detail-close" onClick={onClose} aria-label="닫기">
          ✕
        </button>
        <div className="detail-thumb" />
        <div className="detail-body">
          <div className="detail-title">{event.title}</div>

          <div className="detail-row">
            <div className="label">경품</div>
            <div className="value">{event.prizeDetail}</div>
          </div>

          <div className="detail-row">
            <div className="label">응모기간</div>
            <div className="value">
              {formatDate(event.startDate)} ~ {formatDate(event.endDate)} · {remainingLabel}
            </div>
          </div>

          <div className="detail-row">
            <div className="label">응모방법</div>
            <div className="value">
              <ol className="steps">
                {event.applyMethodSteps.map((step, i) => (
                  <li key={i}>{step}</li>
                ))}
              </ol>
            </div>
          </div>

          <div className="detail-row">
            <div className="label">출처</div>
            <div className="value">
              {event.source.name} · {event.collectedAt} 수집 ·{" "}
              <a href={event.source.url} target="_blank" rel="noreferrer">
                원문 링크
              </a>
            </div>
          </div>

          {event.notes && (
            <div className="detail-row">
              <div className="label">유의사항</div>
              <div className="value">{event.notes}</div>
            </div>
          )}

          <a className="cta" href={event.source.url} target="_blank" rel="noreferrer">
            원문에서 응모하러 가기 →
          </a>
        </div>
      </div>
    </div>
  );
}
