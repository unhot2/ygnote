"use client";

import { useMemo, useState } from "react";
import { BASE_CHD, CHC_CAP, GEAR_SLOTS, type CoreId, type GearSlotId } from "@/data/division-gear";
import {
  BUILD_PRESETS,
  PRESET_CATEGORIES,
  PRESET_SOURCE,
  type BuildPreset,
  type PresetCategory,
} from "@/data/division-presets";
import { findWeapon } from "@/data/division-weapons";
import { computeBuild, gearPieceName, WEAPON_SLOTS, type Build } from "@/lib/division/build";
import { CoreIcon } from "./CoreIcon";
import { GearSlotCard } from "./GearSlotCard";
import { SpecializationSlotCard } from "./SpecializationSlotCard";
import { Panel, formatNumber } from "./ui";
import { WeaponSlotCard } from "./WeaponSlotCard";

const CORES: CoreId[] = ["red", "blue", "yellow"];
const PRESET_SLOT_ORDER: GearSlotId[] = ["mask", "backpack", "chest", "gloves", "holster", "kneepads"];
const noop = () => {};

function summarizeGear(build: Build): string {
  const counts = new Map<string, { name: string; count: number }>();
  for (const slot of GEAR_SLOTS) {
    const piece = build.gear[slot.id];
    if (!piece) continue;
    const name = gearPieceName(piece);
    const key = piece.source === "set" || piece.source === "brand" ? `${piece.source}:${piece.id}` : `${piece.source}:${piece.id}:${slot.id}`;
    const entry = counts.get(key);
    if (entry) entry.count += 1;
    else counts.set(key, { name, count: 1 });
  }
  return [...counts.values()].map((e) => (e.count > 1 ? `${e.name} ${e.count}세트` : e.name)).join(" + ");
}

/** 시뮬레이터 하단의 추천 장비 목록. 역할(공격형·스킬형·방어형)별로 골라 보고 누르면 그 세팅으로 빌드를 바꾼다 */
export function PresetPanel({ onApply }: { onApply: (preset: BuildPreset, build: Build) => void }) {
  const [category, setCategory] = useState<"all" | PresetCategory>("all");

  // 지금 조건(헤드샷 비율 등)은 빌드마다 다르니 각 추천 세팅 기준 지속 DPS·최대 1발·방어도·코어를 미리 계산해 둔다
  const presets = useMemo(
    () =>
      BUILD_PRESETS.map((preset) => {
        const build = preset.build();
        const result = computeBuild(build);
        return { preset, build, result };
      }).sort((a, b) => b.result.damage.armorHeadshotCrit - a.result.damage.armorHeadshotCrit),
    [],
  );

  const counts = useMemo(() => {
    const map: Record<"all" | PresetCategory, number> = { all: presets.length, offense: 0, skill: 0, defense: 0 };
    for (const item of presets) map[item.preset.category] += 1;
    return map;
  }, [presets]);

  const filtered = useMemo(
    () => (category === "all" ? presets : presets.filter((p) => p.preset.category === category)),
    [presets, category],
  );

  const activeCategoryDesc = PRESET_CATEGORIES.find((c) => c.id === category)?.desc;

  return (
    <Panel
      title="추천장비"
      action={
        <a href={PRESET_SOURCE.url} target="_blank" rel="noreferrer" className="text-[11px] text-gray-400 underline hover:text-gray-700">
          출처: {PRESET_SOURCE.label}
        </a>
      }
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div role="tablist" aria-label="추천 빌드 유형" className="flex flex-wrap gap-1.5">
          {PRESET_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? "border-orange-500 bg-orange-500 text-white"
                    : "border-gray-200 bg-gray-50 text-gray-600 hover:border-orange-400 hover:text-gray-900"
                }`}
              >
                {cat.label}
                <span className={`ml-1 tabular-nums text-[11px] ${active ? "text-white/80" : "text-gray-400"}`}>{counts[cat.id]}</span>
              </button>
            );
          })}
        </div>
        {activeCategoryDesc && <span className="text-[11px] text-gray-400">{activeCategoryDesc}</span>}
      </div>

      <ul className="grid grid-cols-1 gap-2.5">
        {filtered.map(({ preset, build, result }) => (
          <li
            key={preset.id}
            className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs leading-relaxed text-gray-600 sm:flex-row"
          >
            {/* 왼쪽: 실제 장비창과 동일한 2+2 + 6칸 축소 프리뷰 (비상호작용, 클릭 시 프리셋 적용) */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => onApply(preset, preset.build())}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onApply(preset, preset.build());
                }
              }}
              title={`${preset.name} 적용하기`}
              className="relative h-[326px] w-[260px] shrink-0 cursor-pointer overflow-hidden rounded-lg border border-gray-200/70 bg-[#0d1422] p-1.5 transition-colors hover:border-orange-400 sm:h-[374px] sm:w-[300px]"
            >
              <div className="pointer-events-none flex w-[560px] origin-top-left scale-[0.442] select-none flex-col gap-2 sm:scale-[0.514]">
                <div className="grid grid-cols-2 gap-2">
                  <SpecializationSlotCard specialization={build.specialization ?? null} onClick={noop} />
                  <WeaponSlotCard
                    label="권총"
                    weapon={build.weapons.sidearm}
                    active={build.activeWeapon === "sidearm"}
                    onClick={noop}
                    onActivate={noop}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <WeaponSlotCard
                    label="주무기"
                    weapon={build.weapons.primary}
                    active={build.activeWeapon === "primary"}
                    onClick={noop}
                    onActivate={noop}
                  />
                  <WeaponSlotCard
                    label="보조 무기"
                    weapon={build.weapons.secondary}
                    active={build.activeWeapon === "secondary"}
                    onClick={noop}
                    onActivate={noop}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {PRESET_SLOT_ORDER.map((slotId) => {
                    const slot = GEAR_SLOTS.find((s) => s.id === slotId)!;
                    return <GearSlotCard key={slotId} slot={slot} piece={build.gear[slotId]} onClick={noop} />;
                  })}
                </div>
              </div>
            </div>

            {/* 오른쪽: 세트 설명 및 스탯 요약 */}
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <div className="flex min-w-0 flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onApply(preset, preset.build())}
                    className="text-left text-sm font-semibold text-orange-600 underline-offset-2 hover:underline"
                  >
                    {preset.name}
                  </button>
                  {preset.isNew && (
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">NEW</span>
                  )}
                </div>
                <span className="shrink-0 rounded bg-orange-500/15 px-1.5 py-0.5 text-[10px] font-medium text-orange-600">
                  {preset.tag}
                </span>
              </div>
              <p>{preset.desc}</p>
              <p className="text-[11px] font-medium text-gray-700">{summarizeGear(build)}</p>
              <p className="text-[11px] text-gray-500">
                {WEAPON_SLOTS.map((slot) => findWeapon(build.weapons[slot.id].weaponId)?.name).join(" + ")}
              </p>
              {preset.note && <p className="text-[11px] text-gray-400">※ {preset.note}</p>}
              <div className="mt-auto flex flex-col gap-1.5 border-t border-gray-200/70 pt-2 text-[11px] text-gray-400">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5">
                    {CORES.map((core) => (
                      <span key={core} className="flex items-center gap-0.5 tabular-nums text-gray-700">
                        <CoreIcon kind={core} className="h-3 w-3" />
                        {result.cores[core]}
                      </span>
                    ))}
                  </span>
                  <span className="flex flex-wrap items-center gap-2.5 tabular-nums">
                    <span>
                      치확 <b className="text-gray-800">{+Math.min(result.chcRaw, CHC_CAP).toFixed(1)}%</b>
                    </span>
                    <span>
                      치뎀 <b className="text-gray-800">{+(BASE_CHD + result.stats.chd).toFixed(1)}%</b>
                    </span>
                    <span>
                      헤뎀 <b className="text-gray-800">{+result.stats.hsd.toFixed(1)}%</b>
                    </span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-end gap-3 tabular-nums">
                  <span>
                    최대 1발 <b className="text-orange-600">{formatNumber(result.damage.armorHeadshotCrit)}</b>
                  </span>
                  <span>
                    방어도 <b className="text-sky-400">{formatNumber(result.totalArmor)}</b>
                  </span>
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
