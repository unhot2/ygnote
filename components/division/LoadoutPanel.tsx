"use client";

import { GEAR_SLOTS, type CoreId, type GearSlotId } from "@/data/division-gear";
import { type Build, type BuildResult, type WeaponSlotId } from "@/lib/division/build";
import { CORE_NAMES, CoreIcon } from "./CoreIcon";
import { GearSlotCard } from "./GearSlotCard";
import { SpecializationSlotCard } from "./SpecializationSlotCard";
import { Panel } from "./ui";
import { WeaponSlotCard } from "./WeaponSlotCard";

// 인게임 장비창 순서: 마스크·배낭 / 조끼·장갑 / 권총집·무릎보호대
const SLOT_ORDER: GearSlotId[] = ["mask", "backpack", "chest", "gloves", "holster", "kneepads"];
const CORES: CoreId[] = ["red", "blue", "yellow"];

/**
 * 장비 패널: 머리에 공격·방어·스킬 핵심/속성 개수,
 * 상단 전문화 + 권총(2칸), 아래 주무기 + 보조 무기(2칸), 보호장구 6칸.
 */
export function LoadoutPanel({
  build,
  result,
  onEditSpecialization,
  onEditSlot,
  onEditWeapon,
  onActivateWeapon,
  onReset,
}: {
  build: Build;
  result: BuildResult;
  onEditSpecialization: () => void;
  onEditSlot: (slot: GearSlotId) => void;
  onEditWeapon: (slot: WeaponSlotId) => void;
  onActivateWeapon: (slot: WeaponSlotId) => void;
  onReset: () => void;
}) {
  return (
    <Panel
      title="장비"
      action={
        <span className="flex items-center gap-3">
          {/* 핵심 속성 개수 / 속성 개수 */}
          <span className="flex items-center gap-2 text-xs">
            {CORES.map((core) => (
              <span key={core} className="flex items-center gap-1" title={`${CORE_NAMES[core]} 핵심 ${result.cores[core]} · 속성 ${result.attrs[core]}`}>
                <CoreIcon kind={core} className="h-4 w-4" />
                <b className="tabular-nums text-gray-900">{result.cores[core]}</b>
                <span className="tabular-nums text-gray-400">/{result.attrs[core]}</span>
              </span>
            ))}
          </span>
          <button type="button" onClick={onReset} className="text-xs font-medium text-gray-400 hover:text-gray-700">
            초기화
          </button>
        </span>
      }
    >
      <div className="flex flex-col gap-2">
        <h3 className="text-[11px] font-semibold text-gray-400">전문화 · 무기</h3>
        {/* 1줄: 전문화 + 권총 (2칸) */}
        <div className="grid grid-cols-2 gap-2">
          <SpecializationSlotCard specialization={build.specialization ?? null} onClick={onEditSpecialization} />
          <WeaponSlotCard
            label="권총"
            weapon={build.weapons.sidearm}
            active={build.activeWeapon === "sidearm"}
            onClick={() => onEditWeapon("sidearm")}
            onActivate={() => onActivateWeapon("sidearm")}
          />
        </div>
        {/* 2줄: 주무기 + 보조 무기 (2칸) */}
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["primary", "주무기"],
              ["secondary", "보조 무기"],
            ] as const
          ).map(([id, label]) => (
            <WeaponSlotCard
              key={id}
              label={label}
              weapon={build.weapons[id]}
              active={build.activeWeapon === id}
              onClick={() => onEditWeapon(id)}
              onActivate={() => onActivateWeapon(id)}
            />
          ))}
        </div>

        <h3 className="mt-1 text-[11px] font-semibold text-gray-400">보호장구</h3>
        <div className="grid grid-cols-2 gap-2">
          {SLOT_ORDER.map((id) => {
            const slot = GEAR_SLOTS.find((s) => s.id === id)!;
            return <GearSlotCard key={id} slot={slot} piece={build.gear[id]} onClick={() => onEditSlot(id)} />;
          })}
        </div>
      </div>
    </Panel>
  );
}
