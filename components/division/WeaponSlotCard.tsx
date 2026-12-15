"use client";

import {
  findWeapon,
  findWeaponMod,
  WEAPON_ATTRIBUTES,
  WEAPON_CLASSES,
  WEAPON_MOD_SLOTS,
  WEAPON_TALENTS,
  WEAPON_TYPE_CORE,
} from "@/data/division-weapons";
import { formatStat, weaponProtoMultiplier, type WeaponBuild } from "@/lib/division/build";
import { formatShort } from "./ui";
import { WEAPON_KIND_BADGE, WeaponImage } from "./WeaponTile";

// 인게임 등급색: 일반 노랑, 네임드 주황, 특급 빨강 (왼쪽 띠와 옅어지는 배경)
const KIND_STYLE = {
  normal: { stripe: "bg-yellow-400", tint: "from-yellow-500/25" },
  named: { stripe: "bg-orange-500", tint: "from-orange-500/35" },
  exotic: { stripe: "bg-red-500", tint: "from-red-500/35" },
} as const;

const PROTO_STYLE = { stripe: "bg-purple-500", tint: "from-purple-500/40" };

/**
 * 무기 칸 타일 (주무기·보조 무기·권총).
 * 장비 카드처럼 위쪽에 무기 이름, 가운데 무기 이미지, 맨 아래에 부착물 칸·심화와 ★ 특수효과를 보여준다.
 */
export function WeaponSlotCard({
  label,
  weapon,
  active,
  onClick,
  onActivate,
}: {
  label: string;
  weapon: WeaponBuild;
  active: boolean;
  onClick: () => void;
  onActivate: () => void;
}) {
  const item = findWeapon(weapon.weaponId);
  const kind = item?.kind ?? "normal";
  const hasProto = (weapon.proto?.length ?? 0) > 0;
  const style = hasProto ? PROTO_STYLE : KIND_STYLE[kind];
  const weaponClass = WEAPON_CLASSES[weapon.cls];
  const classCore = item?.coreOverride ?? weaponClass.core;
  const core1Proto = weaponProtoMultiplier(weapon, "core1") > 1;
  const core2Proto = weaponProtoMultiplier(weapon, "core2") > 1;
  const attrMult = weaponProtoMultiplier(weapon, "attr");

  const attr = (() => {
    if (item?.perfectAttr) {
      const stats = item.perfectAttr.bonus.stats;
      if (attrMult > 1 && stats?.length) {
        return stats.map((e) => formatStat(e.stat, e.value * attrMult)).join(", ");
      }
      return item.perfectAttr.desc;
    }
    const found = WEAPON_ATTRIBUTES.find((a) => a.id === weapon.attr);
    return found ? formatStat(found.effect.stat, found.effect.value * attrMult) : null;
  })();
  const talent = item?.fixedTalent?.name ?? WEAPON_TALENTS.find((t) => t.id === weapon.talent)?.name ?? null;
  const expertise = Math.min(30, Math.max(0, Math.round(weapon.expertise ?? 0)));
  const modSlots = kind !== "exotic" ? (item?.modSlots ?? []) : [];

  const tooltip = [
    `${label}: ${item?.name ?? weapon.weaponId}`,
    `${weaponClass.label} · ${formatShort(weapon.damage)} · ${weapon.rpm}RPM`,
    `핵심: ${formatStat(weaponClass.typeDmgStat, WEAPON_TYPE_CORE * (core1Proto ? 1.5 : 1))}${
      classCore ? `, ${formatStat(classCore.stat, classCore.value * (core2Proto ? 1.5 : 1))}` : ""
    }`,
    attr && `속성: ${attr}`,
    expertise > 0 && `심화: ${expertise}등급 (+${expertise}%)`,
    talent && `★ ${talent}`,
  ]
    .filter(Boolean)
    .join("\n");

  return (
    <div
      className={`relative flex h-28 overflow-hidden rounded-lg border bg-[#0b111d] bg-linear-to-r ${style.tint} via-[#111a2b]/85 to-[#0b111d] sm:h-32 ${
        active ? "border-orange-500" : "border-gray-200"
      }`}
    >
      <span className={`w-1.5 shrink-0 ${style.stripe}`} aria-hidden />
      <button
        type="button"
        onClick={onClick}
        title={tooltip}
        className="flex min-w-0 flex-1 flex-col justify-between gap-1 p-2 text-left transition-colors hover:bg-white/5"
      >
        {/* 위쪽: 무기 이름 */}
        <span className={`relative z-10 truncate pr-10 text-xs font-semibold ${WEAPON_KIND_BADGE[kind].text}`}>
          {item?.name ?? weapon.weaponId}
        </span>

        {/* 가운데: 무기 이미지 */}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-6 py-4">
          <WeaponImage weaponId={weapon.weaponId} cls={weapon.cls} kind={kind} width={320} className="h-full max-h-20 w-full sm:max-h-24" />
        </span>

        {/* 맨 아래: 왼쪽 부착물·심화 / 오른쪽 ★ 특수효과 */}
        <span className="relative z-10 mt-auto flex items-end justify-between gap-1 pt-0.5">
          <span className="flex items-center gap-1">
            {modSlots.map((slotId) => {
              const mod = findWeaponMod(slotId, weapon.attachments?.[slotId]);
              const slotLabel = WEAPON_MOD_SLOTS.find((s) => s.id === slotId)?.label ?? slotId;
              const modTitle = mod
                ? `${slotLabel}: ${mod.labelFor ? mod.labelFor(weapon.cls) : mod.label}`
                : `${slotLabel}: 비어 있음`;
              return (
                <span
                  key={slotId}
                  title={modTitle}
                  className={`h-2 w-2 rounded-[2px] border ${
                    mod ? "border-orange-400 bg-orange-500" : "border-gray-400/50 bg-transparent"
                  }`}
                />
              );
            })}
            {expertise > 0 && (
              <span
                title={`무기 심화 ${expertise}등급 (무기 대미지 +${expertise}%)`}
                className="rounded border border-gray-400/40 bg-[#0b111d]/80 px-1 text-[9px] font-semibold tabular-nums text-gray-300"
              >
                {expertise}
              </span>
            )}
          </span>

          {talent && (
            <span className="max-w-[65%] truncate rounded border border-white/15 bg-[#0b111d]/80 px-1.5 py-0.5 text-[10px] font-medium text-orange-600">
              ★ {talent}
            </span>
          )}
        </span>
      </button>
      {/* DPS 계산 기준 무기 표시·전환 */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onActivate();
        }}
        aria-pressed={active}
        title={active ? "지금 계산 기준 무기예요" : "이 무기로 계산 기준 전환"}
        className={`absolute right-1.5 top-1.5 z-20 cursor-pointer rounded px-1.5 py-0.5 text-[10px] font-semibold transition-colors ${
          active ? "bg-orange-500 text-white" : "border border-gray-200 bg-[#0b111d]/90 text-gray-400 hover:border-orange-400 hover:text-orange-600"
        }`}
      >
        {active ? "● 기준" : "기준"}
      </button>
    </div>
  );
}
