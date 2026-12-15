"use client";

import type { StatEffect } from "@/data/division-gear";
import {
  findWeapon,
  findWeaponMod,
  WEAPON_ATTRIBUTES,
  WEAPON_CLASSES,
  WEAPON_MOD_SLOTS,
  WEAPON_MODS_BY_SLOT,
  WEAPON_TALENTS,
  WEAPON_TYPE_CORE,
  type WeaponClassId,
  type WeaponKind,
} from "@/data/division-weapons";
import { useState } from "react";
import {
  formatStat,
  PROTO_MULTIPLIER,
  weaponBuildFrom,
  weaponProtoMultiplier,
  weaponsForSlot,
  type WeaponBuild,
  type WeaponSlotId,
} from "@/lib/division/build";
import { describeStats, EditorSheet, KindTabs, NONE, PickerToolbar, StepList, type Step } from "./EditorParts";
import { WEAPON_KIND_BADGE, WeaponImage } from "./WeaponTile";

const KIND_TABS = [
  ["normal", "일반"],
  ["named", "네임드"],
  ["exotic", "특급"],
] as const;

const CLASS_ORDER = Object.keys(WEAPON_CLASSES) as WeaponClassId[];

const ATTR_OPTIONS = WEAPON_ATTRIBUTES.map((a) => ({ value: a.id, label: formatStat(a.effect.stat, a.effect.value) }));

/**
 * 무기 칸을 고치는 시트. 장비 편집 시트와 같은 구조로
 * 왼쪽에 무기군별 무기 목록, 오른쪽에 속성·모드·특수효과 단계와 기본 수치를 둔다.
 */
export function WeaponEditor({
  slot,
  weapon,
  active,
  onActivate,
  onChange,
  onClose,
  previewDps,
  otherExotic,
}: {
  slot: WeaponSlotId;
  weapon: WeaponBuild;
  active?: boolean;
  onActivate?: () => void;
  onChange: (weapon: WeaponBuild) => void;
  onClose: () => void;
  /** 이 칸에 그 무기를 끼우고 기준 무기로 삼았을 때의 지속 DPS */
  previewDps: (weapon: WeaponBuild) => number;
  /** 다른 칸에 낀 특급 무기 이름 (특급은 하나만 쓸 수 있다) */
  otherExotic?: string;
}) {
  const [query, setQuery] = useState("");
  const [sortByDps, setSortByDps] = useState(false);
  const [selectedClass, setSelectedClass] = useState<"all" | WeaponClassId>("all");
  // 편집 창을 열 때 다른 칸에 있던 특급 무기. 이 칸에 특급을 끼우면 그 무기가 빠지므로 처음 값을 기억해 안내한다
  const [replacedExotic] = useState(otherExotic);
  const item = findWeapon(weapon.weaponId);
  const kind: WeaponKind = item?.kind ?? "normal";
  const update = (patch: Partial<WeaponBuild>) => onChange({ ...weapon, ...patch });

  // 무기를 바꿔도 고른 속성·부착물·특수효과·프로토·심화는 그대로 둔다 (해당 무기에서 쓰지 않는 부위는 계산에서 빠진다)
  const candidate = (id: string): WeaponBuild => ({
    ...weaponBuildFrom(id),
    attr: weapon.attr,
    talent: weapon.talent,
    mods: weapon.mods,
    attachments: weapon.attachments,
    proto: weapon.proto,
    expertise: weapon.expertise,
  });
  const selectItem = (id: string) => onChange(candidate(id));
  const slotWeapons = weaponsForSlot(slot);
  const availableClasses = CLASS_ORDER.filter((cls) => slotWeapons.some((w) => w.kind === kind && w.cls === cls));
  const activeClass: "all" | WeaponClassId =
    selectedClass !== "all" && availableClasses.includes(selectedClass) ? selectedClass : "all";
  const setKind = (next: WeaponKind) => {
    if (next === kind) return;
    const first = slotWeapons.find((w) => w.kind === next);
    if (first) selectItem(first.id);
  };

  const q = query.trim().toLowerCase();
  const list = slotWeapons.filter(
    (w) =>
      w.kind === kind &&
      (activeClass === "all" || w.cls === activeClass) &&
      (!q || [w.name, w.en, w.base, w.fixedTalent?.name, w.fixedTalent?.desc].some((t) => t?.toLowerCase().includes(q))),
  );
  const items = sortByDps
    ? (() => {
        const dpsMap = new Map(list.map((w) => [w.id, previewDps(candidate(w.id))]));
        return [...list].sort((a, b) => (dpsMap.get(b.id) ?? 0) - (dpsMap.get(a.id) ?? 0));
      })()
    : CLASS_ORDER.flatMap((cls) => list.filter((w) => w.cls === cls));
  const weaponClass = WEAPON_CLASSES[weapon.cls];
  const classCore = item?.coreOverride ?? weaponClass.core;
  const protoFor = (key: string, effect: StatEffect | undefined): Step["proto"] => {
    const on = weapon.proto?.includes(key) ?? false;
    return {
      on,
      toggle: () => {
        const current = weapon.proto ?? [];
        update({ proto: on ? current.filter((k) => k !== key) : [...current, key] });
      },
      label: effect ? formatStat(effect.stat, effect.value * PROTO_MULTIPLIER) : undefined,
    };
  };

  const steps: Step[] = [
    {
      key: "core1",
      title: "핵심 속성 1",
      value: null,
      options: [],
      select: () => {},
      locked: { label: formatStat(weaponClass.typeDmgStat, WEAPON_TYPE_CORE) },
      proto: protoFor("core1", { stat: weaponClass.typeDmgStat, value: WEAPON_TYPE_CORE }),
    },
    {
      key: "core2",
      title: "핵심 속성 2",
      value: null,
      options: [],
      select: () => {},
      locked: { label: classCore ? formatStat(classCore.stat, classCore.value) : "고유 핵심 속성 없음" },
      proto: classCore ? protoFor("core2", classCore) : undefined,
    },
  ];
  if (item?.perfectAttr) {
    const firstStat = item.perfectAttr.bonus.stats?.[0];
    steps.push({
      key: "attr",
      title: "무기 속성",
      value: null,
      options: [],
      select: () => {},
      locked: { label: item.perfectAttr.desc },
      proto: firstStat ? protoFor("attr", firstStat) : undefined,
    });
  } else {
    const selectedAttr = WEAPON_ATTRIBUTES.find((a) => a.id === weapon.attr)?.effect;
    steps.push({
      key: "attr",
      title: "무기 속성",
      value: weapon.attr,
      options: [NONE, ...ATTR_OPTIONS],
      select: (attr) => update({ attr }),
      proto: protoFor("attr", selectedAttr),
    });
  }
  if (item?.fixed) {
    steps.push({
      key: "fixed",
      title: kind === "exotic" ? "부착물" : "고유 능력치",
      value: null,
      options: [],
      select: () => {},
      locked: { label: kind === "exotic" ? "고정" : item.fixed.desc, desc: kind === "exotic" ? item.fixed.desc.replace(/^부착물: /, "") : undefined },
    });
  }
  const modSlots = kind !== "exotic" ? (item?.modSlots ?? []) : [];
  if (kind !== "exotic") {
    if (modSlots.length === 0) {
      steps.push({
        key: "attach-none",
        title: "부착물",
        value: null,
        options: [],
        select: () => {},
        locked: { label: "장착 가능 부위 없음" },
      });
    } else {
      for (const slotId of modSlots) {
        const slotLabel = WEAPON_MOD_SLOTS.find((s) => s.id === slotId)?.label ?? slotId;
        const selectedMod = findWeaponMod(slotId, weapon.attachments?.[slotId]);
        steps.push({
          key: `attach-${slotId}`,
          title: `부착물 · ${slotLabel}`,
          value: weapon.attachments?.[slotId] ?? null,
          options: [
            NONE,
            ...WEAPON_MODS_BY_SLOT[slotId].map((m) => ({
              value: m.id,
              label: m.labelFor ? m.labelFor(weapon.cls) : m.label,
            })),
          ],
          select: (modId) => update({ attachments: { ...weapon.attachments, [slotId]: modId } }),
          note: selectedMod?.note,
        });
      }
    }
  }
  if (item?.fixedTalent) {
    steps.push({
      key: "talent",
      title: "특수효과",
      value: null,
      options: [],
      select: () => {},
      locked: { label: item.fixedTalent.name, desc: item.fixedTalent.desc },
    });
  } else {
    const classTalents = WEAPON_TALENTS.filter((t) => !t.classes || t.classes.includes(weapon.cls)).map((t) => ({
      value: t.id,
      label: t.name,
      desc: t.desc,
    }));
    steps.push({
      key: "talent",
      title: "특수효과",
      value: weapon.talent,
      options: [NONE, ...classTalents],
      select: (talent) => update({ talent }),
      note: weapon.talent ? WEAPON_TALENTS.find((t) => t.id === weapon.talent)?.desc : undefined,
    });
  }

  const initialChosen = [
    ...(weapon.attr ? ["attr"] : []),
    ...modSlots.flatMap((slotId) => (weapon.attachments?.[slotId] ? [`attach-${slotId}`] : [])),
    ...(weapon.talent ? ["talent"] : []),
  ];

  const range = item?.range ?? weaponClass.baseRange;

  return (
    <EditorSheet title="무기" icon="🔫" wide onClose={onClose}>
      <KindTabs tabs={KIND_TABS} active={kind} onChange={setKind} />
      <PickerToolbar query={query} onQuery={setQuery} sortByDps={sortByDps} onToggleSort={() => setSortByDps((v) => !v)} />
      {availableClasses.length > 1 && (
        <div role="tablist" aria-label="무기 종류" className="flex flex-wrap gap-1 border-b px-3 py-1.5">
          {(
            [
              ["all", "전체"],
              ...availableClasses.map((cls) => [cls, WEAPON_CLASSES[cls].label] as const),
            ] as const
          ).map(([value, label]) => {
            const active = activeClass === value;
            return (
              <button
                key={value}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedClass(value)}
                className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                  active ? "bg-orange-500 text-white" : "bg-gray-50 text-gray-500 hover:text-gray-900"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* 왼쪽: 무기 한 줄 세로 목록 */}
        <ul className="flex w-32 shrink-0 flex-col gap-1.5 overflow-y-auto border-r bg-gray-50 p-2 sm:w-44">
          {items.map((w) => {
            const isActive = w.id === weapon.weaponId;
            return (
              <li key={w.id}>
                <button
                  type="button"
                  title={w.en ? `${w.name} (${w.en})` : w.name}
                  aria-pressed={isActive}
                  onClick={() => selectItem(w.id)}
                  className={`flex w-full flex-col items-center gap-1.5 rounded-lg p-2 transition-colors ${
                    isActive ? "bg-[#1a2438] shadow-sm ring-2 ring-orange-500" : "hover:bg-[#1a2438]"
                  }`}
                >
                  <WeaponImage weaponId={w.id} cls={w.cls} kind={w.kind} width={220} className="h-14 w-32 sm:w-36" />
                  <span className={`line-clamp-2 text-center text-xs font-medium leading-tight ${WEAPON_KIND_BADGE[w.kind].text}`}>
                    {w.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* 오른쪽: 선택한 무기 정보, 단계별 선택, 기본 수치 */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
          {kind === "exotic" && (
            <p className="rounded-xl bg-red-500/10 px-3 py-2 text-xs text-red-300">
              {replacedExotic
                ? `특급 무기는 1개만 쓸 수 있어요. ${replacedExotic}이(가) 기본 무기로 바뀌었어요.`
                : "특급 무기는 1개만 쓸 수 있어요. 다른 칸에 특급을 끼우면 이 무기가 기본 무기로 바뀌어요."}
            </p>
          )}
          {list.length === 0 && <p className="text-xs text-gray-400">검색 결과가 없어요.</p>}
          <div className="flex gap-3 rounded-xl bg-gray-50 p-3 text-xs leading-relaxed text-gray-600">
            <WeaponImage weaponId={weapon.weaponId} cls={weapon.cls} kind={kind} className="h-14 w-28" />
            <div className="flex min-w-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <b className={`text-sm ${WEAPON_KIND_BADGE[kind].text}`}>{item?.name ?? weapon.weaponId}</b>
                  <span className="text-[11px] font-medium text-gray-400">{weaponClass.label}</span>
                </div>
                {onActivate && (
                  <button
                    type="button"
                    onClick={onActivate}
                    aria-pressed={active}
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                      active
                        ? "border-orange-500 bg-orange-500 text-white"
                        : "border-gray-300 text-gray-500 hover:border-orange-400 hover:text-orange-600"
                    }`}
                  >
                    {active ? "● 기준 무기" : "기준 무기로 설정"}
                  </button>
                )}
              </div>
              {(item?.en || item?.base) && (
                <span className="text-[11px] text-gray-400">
                  {[item?.en, item?.base && `기반 ${item.base}`].filter(Boolean).join(" · ")}
                </span>
              )}
              <div className="my-1.5 grid grid-cols-3 gap-x-3 gap-y-0.5 text-[11px] text-gray-500">
                <span>
                  발당 데미지 <b className="tabular-nums text-gray-800">{weapon.damage.toLocaleString("ko-KR")}</b>
                </span>
                <span>
                  RPM <b className="tabular-nums text-gray-800">{weapon.rpm}</b>
                </span>
                <span>
                  탄창 <b className="tabular-nums text-gray-800">{weapon.mag}</b>
                </span>
                <span>
                  재장전 <b className="tabular-nums text-gray-800">{weapon.reload}초</b>
                </span>
                <span>
                  헤드샷 <b className="tabular-nums text-gray-800">{weaponClass.baseHsd}%</b>
                </span>
                <span>
                  적정 사거리 <b className="tabular-nums text-gray-800">{range}m</b>
                </span>
              </div>
              <p>
                <b className="text-gray-800">핵심 속성</b>{" "}
                <span className={weaponProtoMultiplier(weapon, "core1") > 1 ? "font-semibold text-purple-400" : ""}>
                  {formatStat(weaponClass.typeDmgStat, WEAPON_TYPE_CORE * weaponProtoMultiplier(weapon, "core1"))}
                </span>
                {classCore && (
                  <>
                    {", "}
                    <span className={weaponProtoMultiplier(weapon, "core2") > 1 ? "font-semibold text-purple-400" : ""}>
                      {formatStat(classCore.stat, classCore.value * weaponProtoMultiplier(weapon, "core2"))}
                    </span>
                  </>
                )}
              </p>
              {kind !== "exotic" && (
                <p>
                  <b className="text-gray-800">부착물</b>{" "}
                  {modSlots.length > 0
                    ? `${modSlots.length}칸 (${modSlots.map((id) => WEAPON_MOD_SLOTS.find((s) => s.id === id)?.label ?? id).join(" · ")})`
                    : "없음"}
                </p>
              )}
              {item?.fixedTalent && describeStats(item.fixedTalent.bonus) && (
                <p>
                  <b className="text-gray-800">특수효과 반영</b> {describeStats(item.fixedTalent.bonus)}
                </p>
              )}
            </div>
          </div>

          <StepList steps={steps} initialChosen={initialChosen} resetKey={weapon.weaponId} />

          <div className="rounded-xl border border-gray-200 p-3">
            <div className="mb-2 flex items-center justify-between text-xs">
              <span className="font-medium text-gray-500">심화 (Expertise · 무기 대미지 +1%/등급)</span>
              <div className="flex items-center gap-1">
                {[0, 15, 30].map((lv) => (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => update({ expertise: lv })}
                    className={`rounded border px-2 py-0.5 text-[11px] font-medium transition-colors ${
                      (weapon.expertise ?? 0) === lv
                        ? "border-orange-500 bg-orange-500 text-white"
                        : "border-gray-200 text-gray-500 hover:border-orange-400"
                    }`}
                  >
                    {lv === 0 ? "0" : `+${lv}%`}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-3 text-xs text-gray-500">
              <span>등급</span>
              <input
                type="range"
                min={0}
                max={30}
                step={1}
                value={Math.min(30, Math.max(0, weapon.expertise ?? 0))}
                onChange={(e) => update({ expertise: Number(e.target.value) })}
                className="flex-1 accent-orange-500"
              />
              <b className="w-16 text-right tabular-nums text-gray-900">
                {weapon.expertise ?? 0} (+{weapon.expertise ?? 0}%)
              </b>
            </label>
          </div>
        </div>
      </div>
    </EditorSheet>
  );
}
