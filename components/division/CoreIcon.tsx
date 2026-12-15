import type { CoreId } from "@/data/division-gear";

const COLORS: Record<CoreId, string> = {
  red: "#ef4444",
  blue: "#3b82f6",
  yellow: "#eab308",
};

const PROTO_COLOR = "#a855f7";
const EMPTY_COLOR = "#475569";

/** 아이콘 안쪽을 비워 보이게 칠하는 어두운 색 (장비 패널 바탕과 비슷한 남색) */
const HOLLOW = "#111a2b";

export const CORE_NAMES: Record<CoreId, string> = { red: "공격", blue: "방어", yellow: "스킬" };

/**
 * 인게임 공격·방어·스킬 아이콘.
 * - variant="core": 핵심 속성 (굵은 4분할 고리 / 방패 / 배터리)
 * - variant="attr": 일반 속성 (가는 점선 테두리 + 가운데 점)
 * - variant="mod": 보호장구 개조/부착물 (톱니 + 십자 표시)
 */
export function CoreIcon({
  kind,
  variant = "core",
  proto = false,
  empty = false,
  className = "h-5 w-5",
}: {
  kind: CoreId;
  variant?: "core" | "attr" | "mod";
  proto?: boolean;
  empty?: boolean;
  className?: string;
}) {
  const color = empty ? EMPTY_COLOR : proto ? PROTO_COLOR : COLORS[kind];
  const isCore = variant === "core";

  if (!empty) {
    const dir = isCore ? "cores" : variant === "attr" ? "attrs" : "mods";
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`/division/${dir}/${kind}.webp`}
        alt=""
        aria-hidden
        className={`shrink-0 object-contain ${proto ? "drop-shadow-[0_0_4px_rgba(168,85,247,0.95)]" : ""} ${className}`}
      />
    );
  }

  if (variant === "mod") {
    return (
      <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden>
        <path
          d="M10.5 2h3l.6 2.5 1.8.8 2.1-1.4 2.1 2.1-1.4 2.1.8 1.8L22 10.5v3l-2.5.6-.8 1.8 1.4 2.1-2.1 2.1-2.1-1.4-1.8.8-.6 2.5h-3l-.6-2.5-1.8-.8-2.1 1.4-2.1-2.1 1.4-2.1-.8-1.8L2 13.5v-3l2.5-.6.8-1.8-1.4-2.1 2.1-2.1 2.1 1.4 1.8-.8z"
          fill="none"
          stroke={color}
          strokeWidth={1.7}
          strokeLinejoin="round"
        />
        <circle cx="12" cy="12" r="4.2" fill={HOLLOW} stroke={color} strokeWidth={1.4} />
        {!empty && <path d="M12 9.6v4.8M9.6 12h4.8" stroke={color} strokeWidth={1.6} strokeLinecap="round" />}
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} aria-hidden>
      {kind === "red" &&
        (isCore ? (
          <>
            {/* 인게임 핵심 공격: 4분할 호 + 가운데 빈 원 */}
            <circle
              cx="12"
              cy="12"
              r="7.4"
              fill={HOLLOW}
              stroke={color}
              strokeWidth={3.8}
              strokeDasharray="8.4 3.2"
              strokeDashoffset="1.6"
            />
          </>
        ) : (
          <>
            {/* 일반 공격 속성: 가는 8분할 고리 + 가운데 점 */}
            <circle
              cx="12"
              cy="12"
              r="8.2"
              fill="none"
              stroke={color}
              strokeWidth={1.8}
              strokeDasharray="3.8 2.6"
            />
            {!empty && <circle cx="12" cy="12" r="2.8" fill={color} />}
          </>
        ))}
      {kind === "blue" && (
        <>
          <path
            d="M12 2.2 20 5v6.3c0 4.9-3.3 8.7-8 10.5-4.7-1.8-8-5.6-8-10.5V5z"
            fill={isCore ? color : "none"}
            stroke={color}
            strokeWidth={1.8}
            strokeLinejoin="round"
          />
          {isCore ? (
            <path d="M12 5.6 16.8 7.3v4.2c0 3.1-2 5.6-4.8 6.8-2.8-1.2-4.8-3.7-4.8-6.8V7.3z" fill={HOLLOW} />
          ) : (
            !empty && <circle cx="12" cy="11.5" r="2.6" fill={color} />
          )}
        </>
      )}
      {kind === "yellow" && (
        <>
          <rect x="9" y="1.8" width="6" height="2.6" rx="0.6" fill={color} />
          <rect
            x="5.2"
            y="4.4"
            width="13.6"
            height="17.6"
            rx="1.6"
            fill={isCore ? HOLLOW : "none"}
            stroke={color}
            strokeWidth={isCore ? 3 : 1.8}
          />
          {!isCore && !empty && <circle cx="12" cy="13.2" r="2.6" fill={color} />}
        </>
      )}
    </svg>
  );
}
