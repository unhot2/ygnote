"use client";

import {
  CORE_ATTRIBUTES,
  GEAR_SETS,
  GEAR_TALENTS,
  MINOR_ATTRIBUTES,
  STAT_INFO,
  type CoreId,
  type GEAR_SLOTS,
} from "@/data/division-gear";
import { findExoticGear } from "@/data/division-exotic-gear";
import {
  findNamed,
  formatStat,
  gearPieceName,
  gearStatValue,
  isAllCoreGear,
  namedAttrLabel,
  protoMultiplier,
  type GearPiece,
} from "@/lib/division/build";
import { GearLogo } from "./GearLogo";
import { CORE_NAMES, CoreIcon } from "./CoreIcon";
import { ExoticGearImage } from "./ExoticGearImage";
import { GearSlotIcon } from "./GearSlotIcon";

export function minorLabel(id: string): string {
  const minor = MINOR_ATTRIBUTES.find((m) => m.id === id);
  return minor ? formatStat(minor.effect.stat, minor.effect.value) : id;
}

/**
 * 장비 종류별 타일 색. 인게임 등급색처럼 일반(브랜드)은 노랑, 네임드는 주황, 기어세트는 초록, 특급은 빨강이다.
 */
export const SOURCE_STYLE: Record<GearPiece["source"], { label: string; tint: string; stripe: string }> = {
  brand: { label: "브랜드", tint: "from-yellow-500/25", stripe: "bg-yellow-400" },
  named: { label: "네임드", tint: "from-orange-500/35", stripe: "bg-orange-500" },
  set: { label: "기어세트", tint: "from-emerald-500/30", stripe: "bg-emerald-500" },
  exotic: { label: "특급", tint: "from-red-500/35", stripe: "bg-red-500" },
};

/** 프로토타입 속성이 붙은 장비의 타일 색 */
const PROTO_STYLE = { label: "프로토타입", tint: "from-purple-500/40", stripe: "bg-purple-500" };

function inferStatKind(stat: string | undefined): CoreId {
  if (!stat) return "red";
  const group = STAT_INFO[stat as keyof typeof STAT_INFO]?.group;
  if (group === "defense") return "blue";
  if (group === "skill") return "yellow";
  return "red";
}

/**
 * 인게임 보호장구 카드 스타일의 장비 칸 타일.
 * 수치 텍스트는 빼고 왼쪽 엠블럼 + 약간 오른쪽에 겹친 장비 이미지 + 하단 왼쪽 코어·옵션·개조 아이콘 + 하단 오른쪽 탤런트로 구성한다.
 */
export function GearSlotCard({
  slot,
  piece,
  onClick,
}: {
  slot: (typeof GEAR_SLOTS)[number];
  piece: GearPiece | null;
  onClick: () => void;
}) {
  const named = piece?.source === "named" ? findNamed(piece.id) : undefined;
  const exotic = piece?.source === "exotic" ? findExoticGear(piece.id) : undefined;
  const talentName = (() => {
    if (named) return named.kind === "talent" ? named.effectName ?? null : null;
    if (exotic) return exotic.talentName;
    if (!piece || !slot.hasTalent) return null;
    if (piece.source === "set") {
      const set = GEAR_SETS.find((g) => g.id === piece.id);
      return set ? (slot.id === "chest" ? set.chest.name : set.backpack.name) : null;
    }
    return GEAR_TALENTS.find((t) => t.id === piece.talent)?.name ?? null;
  })();

  const tooltipLines: string[] = [];
  const attrIcons: { kind: CoreId; proto: boolean; empty: boolean; title: string }[] = [];
  const hasProto = (piece?.proto?.length ?? 0) > 0;
  const style = piece ? (hasProto ? PROTO_STYLE : SOURCE_STYLE[piece.source]) : null;

  if (piece) {
    if (isAllCoreGear(piece)) {
      tooltipLines.push("코어: 무기 데미지 +15%, 방어도 +170,000, 스킬 티어 +1");
    } else {
      const coreEffect = CORE_ATTRIBUTES[piece.core].effect;
      tooltipLines.push(`코어: ${formatStat(coreEffect.stat, gearStatValue(piece, "core", coreEffect.value))}`);
    }

    if (named?.kind === "attr") {
      const mult = protoMultiplier(piece, "named");
      const text = namedAttrLabel(named, mult);
      tooltipLines.push(text);
      attrIcons.push({
        kind: inferStatKind(named.bonus.stats?.[0]?.stat),
        proto: mult > 1,
        empty: false,
        title: text,
      });
    }
    piece.minors.forEach((id, i) => {
      const text = exotic?.attrs[i]?.startsWith("text:") ? exotic.attrs[i].slice(5) : null;
      if (text) {
        tooltipLines.push(text);
        attrIcons.push({ kind: "blue", proto: false, empty: false, title: text });
        return;
      }
      const attr = MINOR_ATTRIBUTES.find((m) => m.id === id);
      if (!attr) {
        attrIcons.push({ kind: "red", proto: false, empty: true, title: "빈 속성" });
        return;
      }
      const mult = protoMultiplier(piece, `minor-${i}`);
      const label = formatStat(attr.effect.stat, gearStatValue(piece, `minor-${i}`, attr.effect.value));
      tooltipLines.push(label);
      attrIcons.push({ kind: attr.kind, proto: mult > 1, empty: false, title: label });
    });
  }

  const modAttr = piece && slot.hasMod ? MINOR_ATTRIBUTES.find((m) => m.id === piece.mod) : undefined;
  const modProto = piece ? protoMultiplier(piece, "mod") > 1 : false;
  if (piece && modAttr) {
    const label = formatStat(modAttr.effect.stat, gearStatValue(piece, "mod", modAttr.effect.value));
    tooltipLines.push(`개조: ${label}`);
  }
  const showModIcon = piece && slot.hasMod && (!exotic || exotic.mod);
  const coreProto = piece ? protoMultiplier(piece, "core") > 1 : false;
  const expertise = piece ? Math.min(30, Math.max(0, Math.round(piece.expertise ?? 0))) : 0;
  const pieceTitle = piece
    ? [gearPieceName(piece), named?.brand, ...tooltipLines, expertise > 0 && `심화: ${expertise}등급 (+${expertise}%)`, talentName && `★ ${talentName}`].filter(Boolean).join("\n")
    : `${slot.label} 선택`;

  return (
    <button
      type="button"
      onClick={onClick}
      title={pieceTitle}
      className={`relative flex h-28 overflow-hidden rounded-lg border sm:h-32 ${piece ? "border-gray-200" : "border-dashed border-gray-300"} bg-[#0b111d] text-left transition-colors hover:border-orange-400 ${
        style ? `bg-linear-to-r ${style.tint} via-[#111a2b]/85 to-[#0b111d]` : "hover:bg-orange-50/40"
      }`}
    >
      <span className={`w-2 shrink-0 ${style ? style.stripe : "bg-gray-100"}`} aria-hidden />
      {piece ? (
        <span className="relative flex min-w-0 flex-1 flex-col justify-between p-2.5">
          {/* 왼쪽 엠블럼 (이미지 왼쪽에 겹쳐지게 배치) */}
          {!exotic && (
            <GearLogo
              source={piece.source}
              id={piece.id}
              name={gearPieceName(piece)}
              bare
              watermark
              className="pointer-events-none absolute left-4 top-1/2 h-24 w-24 -translate-y-1/2 sm:left-6 sm:h-28 sm:w-28"
            />
          )}

          {/* 앞면 장비 이미지 (엠블럼보다 약간 오른쪽으로 겹쳐지게 배치) */}
          <span className="pointer-events-none absolute inset-y-0 left-[38%] flex -translate-x-1/4 items-center justify-center sm:left-[40%]">
            {exotic ? (
              <ExoticGearImage id={piece.id} slot={slot.id} className="h-20 w-20 sm:h-24 sm:w-24" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={`/division/slots/${slot.id}.webp`}
                alt=""
                className="h-20 w-20 object-contain drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)] sm:h-24 sm:w-24"
              />
            )}
          </span>

          {/* 상단: 부위·이름만 한 줄로 가볍게 표시 */}
          <span className="relative z-10 flex items-center justify-between gap-2">
            <span
              className={`truncate text-[11px] font-semibold drop-shadow ${
                exotic ? "text-red-400" : named ? "text-amber-700" : "text-gray-800"
              }`}
            >
              {gearPieceName(piece)}
            </span>
          </span>

          {/* 하단: 왼쪽 코어·옵션·부착물 아이콘 / 오른쪽 탤런트 */}
          <span className="relative z-10 mt-auto flex items-end justify-between gap-2">
            <span className="flex items-center gap-1">
              {isAllCoreGear(piece) ? (
                <span className="flex items-center gap-0.5" title="고정 코어 3종: 무기 데미지 +15% · 방어도 +170,000 · 스킬 티어 +1">
                  <CoreIcon kind="red" variant="core" className="h-5 w-5" />
                  <CoreIcon kind="blue" variant="core" className="h-5 w-5" />
                  <CoreIcon kind="yellow" variant="core" className="h-5 w-5" />
                </span>
              ) : (
                <span title={`${CORE_NAMES[piece.core]} 코어 · ${CORE_ATTRIBUTES[piece.core].label}${coreProto ? " (1.5배)" : ""}`}>
                  <CoreIcon kind={piece.core} variant="core" proto={coreProto} className="h-6 w-6" />
                </span>
              )}
              {attrIcons.map((icon, i) => (
                <span key={i} title={icon.title}>
                  <CoreIcon kind={icon.kind} variant="attr" proto={icon.proto} empty={icon.empty} className="h-5 w-5" />
                </span>
              ))}
              {showModIcon && (
                <span
                  title={
                    modAttr
                      ? `개조: ${formatStat(modAttr.effect.stat, modAttr.effect.value * (modProto ? 1.5 : 1))}`
                      : "빈 개조 슬롯"
                  }
                >
                  <CoreIcon
                    kind={modAttr?.kind ?? "red"}
                    variant="mod"
                    proto={modProto}
                    empty={!modAttr}
                    className="h-5 w-5"
                  />
                </span>
              )}
              {expertise > 0 && (
                <span
                  title={`심화 ${expertise}등급 (기본 방어도 +${expertise}%)`}
                  className="rounded border border-gray-400/40 bg-[#0b111d]/80 px-1 text-[9px] font-semibold tabular-nums text-gray-300"
                >
                  {expertise}
                </span>
              )}
            </span>

            {talentName && (
              <span className="max-w-[46%] truncate rounded border border-white/15 bg-[#0b111d]/80 px-1.5 py-0.5 text-[10px] font-medium text-orange-600">
                ★ {talentName}
              </span>
            )}
          </span>
        </span>
      ) : (
        <span className="flex flex-1 items-center gap-3 p-3 text-gray-400">
          <GearSlotIcon slot={slot.id} className="h-10 w-10 shrink-0 text-gray-300" />
          <span className="flex flex-col">
            <span className="text-xs font-semibold text-gray-500">{slot.label}</span>
            <span className="text-[11px]">눌러서 장비 고르기</span>
          </span>
        </span>
      )}
    </button>
  );
}
