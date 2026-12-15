"use client";

import { BASE_CHD, CHC_CAP, CORE_ATTRIBUTES, GEAR_SLOTS, STAT_INFO, type StatKey } from "@/data/division-gear";
import { WEAPON_CLASSES } from "@/data/division-weapons";
import { activeWeaponOf, gearStatValue, isAllCoreGear, type Build, type BuildResult } from "@/lib/division/build";
import { formatNumber, formatShort, Panel } from "./ui";

const STAT_GROUPS: { id: (typeof STAT_INFO)[StatKey]["group"]; label: string }[] = [
  { id: "offense", label: "공격" },
  { id: "handling", label: "무기 조작" },
  { id: "defense", label: "방어" },
  { id: "skill", label: "스킬" },
];

export type ResultTab = "offense" | "defense" | "stats" | "sets";

const TABS: { id: ResultTab; label: string }[] = [
  { id: "offense", label: "공격" },
  { id: "defense", label: "방어" },
  { id: "stats", label: "스탯" },
  { id: "sets", label: "세트" },
];

function formatValue(stat: StatKey, value: number) {
  const { unit } = STAT_INFO[stat];
  if (unit === "%") return `${+value.toFixed(1)}%`;
  return `${formatNumber(value)}${unit}`;
}

/**
 * 결과 영역. 공격(최대 1발 데미지·구성 내역)과 방어(방어구별 방어도·방어도 % 증가) 중심으로 보여준다.
 */
export function ResultsPanel({
  build,
  result,
  gains,
  emptySlots,
  tab,
  onTabChange,
}: {
  build: Build;
  result: BuildResult;
  gains: { label: string; gain: number }[];
  emptySlots: number;
  tab: ResultTab;
  onTabChange: (tab: ResultTab) => void;
}) {
  return (
    <Panel title="결과">
      <div className="flex flex-col gap-3">
        <div role="tablist" className="flex gap-1 border-b border-gray-200">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => onTabChange(t.id)}
              className={`-mb-px border-b-2 px-3 py-1.5 text-sm font-semibold transition-colors ${
                tab === t.id ? "border-orange-500 text-orange-600" : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="h-[520px] overflow-y-auto pr-1 md:h-[640px]">
          {tab === "offense" && <OffenseTab build={build} result={result} gains={gains} emptySlots={emptySlots} />}
          {tab === "defense" && <DefenseTab build={build} result={result} emptySlots={emptySlots} />}
          {tab === "stats" && <StatsTab result={result} />}
          {tab === "sets" && <SetsTab result={result} />}
        </div>
      </div>
    </Panel>
  );
}

function OffenseTab({
  build,
  result,
  gains,
  emptySlots,
}: {
  build: Build;
  result: BuildResult;
  gains: { label: string; gain: number }[];
  emptySlots: number;
}) {
  const { damage, stats } = result;
  const weapon = activeWeaponOf(build);
  const chc = Math.min(result.chcRaw, CHC_CAP) / 100;
  const chd = (BASE_CHD + stats.chd) / 100;
  const hsd = stats.hsd / 100;
  const hsRate = build.conditions.hsRate / 100;
  // 기본 피해에서 발당 기대 피해까지 곱해지는 배율을 순서대로 늘어놓는다
  const segments = [
    ...damage.buckets.map((b) => ({ label: b.label, mult: b.multiplier, color: BUCKET_COLORS[b.label] ?? "bg-gray-400" })),
    { label: "치명타·헤드샷 기대", mult: 1 + chc * chd + hsRate * hsd, color: "bg-purple-500" },
  ];
  const shown = segments.filter((s) => s.mult > 1.0005);
  const totalLog = shown.reduce((acc, s) => acc + Math.log(s.mult), 0);

  const warnings: string[] = [];
  if (result.chcRaw > CHC_CAP)
    warnings.push(`치명타 확률 ${+result.chcRaw.toFixed(1)}% — 상한 ${CHC_CAP}%를 넘어 ${+(result.chcRaw - CHC_CAP).toFixed(1)}%가 낭비돼요.`);
  if (emptySlots > 0) warnings.push(`비어 있는 장비 칸이 ${emptySlots}개 있어요.`);

  // 공격 데미지 출처 정리 (증폭, 무기/방어구 코어, 전문화, 브랜드·세트·옵션)
  const weaponClass = WEAPON_CLASSES[weapon.cls];
  const wdSources = result.sources.wd ?? [];
  const typeDmgSources = result.sources[weaponClass.typeDmgStat] ?? [];
  const coreGearWd = wdSources.filter((s) => s.label.endsWith("코어")).reduce((sum, s) => sum + s.value, 0);
  const coreWeaponDmg = typeDmgSources.filter((s) => s.label.endsWith("코어")).reduce((sum, s) => sum + s.value, 0);
  const coreTotalWd = coreGearWd + coreWeaponDmg;
  const specWd = wdSources.filter((s) => s.label.includes("전문화 기본")).reduce((sum, s) => sum + s.value, 0);

  const extraOffenseLines: { label: string; value: string }[] = [
    ...result.amps.map((a) => ({ label: a.label, value: `증폭 +${+a.value.toFixed(1)}%` })),
    ...(coreTotalWd > 0 ? [{ label: "무기 코어 속성 데미지", value: `+${+coreTotalWd.toFixed(1)}%` }] : []),
    ...(specWd > 0 ? [{ label: "전문화 데미지", value: `+${+specWd.toFixed(1)}%` }] : []),
  ];

  // 브랜드·기어세트·네임드·특급·방어구 옵션·모듈·무기 부착물 등 기타 공격 보너스 (비슷한 항목은 합산)
  const groupedDamage = new Map<string, number>();
  const otherDamageKeys: StatKey[] = ["wd", "twd", weaponClass.typeDmgStat, "dta", "dth", "dtooc", "chd", "hsd"];
  for (const key of otherDamageKeys) {
    const statLabel = STAT_INFO[key].label;
    for (const s of result.sources[key] ?? []) {
      if (key === "wd" && (s.label.endsWith("코어") || s.label.includes("전문화 기본"))) continue;
      if (key === weaponClass.typeDmgStat && s.label.endsWith("코어")) continue;
      if (key === "hsd" && s.label.endsWith("기본 헤드샷")) continue;

      let groupLabel: string;
      if (s.label.endsWith(" 속성")) {
        groupLabel = `방어구 옵션 (${statLabel})`;
      } else if (s.label.endsWith(" 모드")) {
        groupLabel = `방어구 모듈 (${statLabel})`;
      } else if (s.label.startsWith("무기 부착물")) {
        groupLabel = `무기 부착물 (${statLabel})`;
      } else {
        groupLabel = `${s.label} (${statLabel})`;
      }
      groupedDamage.set(groupLabel, (groupedDamage.get(groupLabel) ?? 0) + s.value);
    }
  }
  for (const [label, value] of groupedDamage) {
    extraOffenseLines.push({ label, value: `+${+value.toFixed(1)}%` });
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 공격 섹션 */}
      <section className="flex flex-col gap-3 rounded-xl border border-orange-500/30 bg-orange-50/40 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-bold text-orange-600">공격</span>
          <span className="text-[11px] font-medium text-gray-400">최대 1발 데미지 (헤드샷 치명타)</span>
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-lg border border-orange-500/30 bg-[#0b111d] px-3 py-2.5">
          <div>
            <span className="text-[11px] font-medium text-sky-400">[방어도]</span>
            <b className="ml-1.5 text-lg tabular-nums text-orange-500">{formatNumber(damage.armorHeadshotCrit)}</b>
          </div>
          <div className="text-right">
            <span className="text-[11px] font-medium text-emerald-400">[생명력]</span>
            <b className="ml-1.5 text-lg tabular-nums text-orange-500">{formatNumber(damage.healthHeadshotCrit)}</b>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <Metric label="몸통" value={formatNumber(damage.body)} />
          <Metric label="몸통 치명타" value={formatNumber(damage.crit)} />
          <Metric label="헤드샷" value={formatNumber(damage.headshot)} />
          <Metric label="발당 기대" value={formatNumber(damage.expected)} />
          <Metric label="지속 DPS" value={formatShort(damage.sustainedDps)} hint="재장전" title={formatNumber(damage.sustainedDps)} />
          <Metric label="순간 DPS" value={formatShort(damage.burstDps)} title={formatNumber(damage.burstDps)} />
        </div>

        <div className="rounded-lg bg-gray-50 p-2.5">
          <h3 className="mb-1.5 text-[11px] font-semibold text-gray-400">공격 데미지 구성 내역</h3>
          {extraOffenseLines.length === 0 ? (
            <p className="text-xs text-gray-400">장비나 전문화를 장착하면 데미지 구성이 표시돼요.</p>
          ) : (
            <ul className="flex flex-col gap-1 text-xs">
              {extraOffenseLines.map((line, i) => (
                <li key={`${line.label}-${i}`} className="flex items-center justify-between gap-2">
                  <span className="truncate text-gray-600">{line.label}</span>
                  <b className="shrink-0 tabular-nums text-orange-500">{line.value}</b>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 데미지 배율 막대: 길이는 각 배율의 로그 비율 */}
      <div>
        <div className="mb-1.5 flex justify-between text-xs text-gray-400">
          <span>데미지 배율 (곱해지는 순서)</span>
          <span className="tabular-nums">
            기본 {formatShort(weapon.damage)} → 발당 기대 {formatShort(damage.expected)} (×{(damage.expected / Math.max(1, weapon.damage)).toFixed(2)})
          </span>
        </div>
        <div className="flex h-4 overflow-hidden rounded">
          {shown.map((s) => (
            <div key={s.label} className={s.color} style={{ flexGrow: totalLog > 0 ? Math.log(s.mult) / totalLog : 1 }} title={`${s.label} ×${s.mult.toFixed(2)}`} />
          ))}
        </div>
        <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs sm:grid-cols-3">
          {segments.map((s) => (
            <li key={s.label} className="flex items-center gap-1.5">
              <span className={`h-2 w-2 shrink-0 rounded-sm ${s.mult > 1.0005 ? s.color : "bg-gray-200"}`} aria-hidden />
              <span className="truncate text-gray-500">{s.label}</span>
              <b className={`ml-auto tabular-nums ${s.mult > 1.0005 ? "text-gray-900" : "text-gray-400"}`}>×{s.mult.toFixed(2)}</b>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[11px] text-gray-400">
          같은 버킷 안의 보너스는 더하고, 버킷끼리는 곱해요. 치명타 데미지와 헤드샷 데미지는 같은 버킷이라 더해요. 치명타 확률 {(chc * 100).toFixed(1)}% · 치명타 데미지 {(chd * 100).toFixed(0)}% ·
          헤드샷 데미지 {stats.hsd.toFixed(0)}% · RPM {Math.round(damage.rpm)} · 탄창 {damage.mag} · 재장전 {damage.reload.toFixed(2)}초
        </p>
      </div>

      <div>
        <h3 className="mb-1.5 text-xs font-semibold text-gray-400">다음 빨간 속성 1칸 효율</h3>
        <ul className="flex flex-col gap-1.5 text-sm">
          {gains.map((g, i) => (
            <li key={g.label} className="flex items-center gap-2">
              <span className="w-28 shrink-0 truncate text-gray-700 sm:w-36">{g.label}</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100">
                <span
                  className={`block h-full rounded-full ${i === 0 ? "bg-orange-500" : "bg-gray-300"}`}
                  style={{ width: `${gains[0].gain > 0 ? (g.gain / gains[0].gain) * 100 : 0}%` }}
                />
              </span>
              <b className="w-14 shrink-0 text-right tabular-nums text-gray-900">+{g.gain.toFixed(1)}%</b>
            </li>
          ))}
        </ul>
      </div>

      {warnings.length > 0 && (
        <ul className="flex flex-col gap-1 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          {warnings.map((w) => (
            <li key={w}>⚠️ {w}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

function DefenseTab({ build, result, emptySlots }: { build: Build; result: BuildResult; emptySlots: number }) {
  const { stats } = result;
  const blueCoreValue = CORE_ATTRIBUTES.blue.effect.value;
  const slotArmors = GEAR_SLOTS.map((slot) => {
    const piece = build.gear[slot.id];
    if (!piece) return { id: slot.id, label: slot.label, base: 0, core: 0, total: 0, equipped: false };
    const core = isAllCoreGear(piece)
      ? blueCoreValue
      : piece.core === "blue"
        ? gearStatValue(piece, "core", blueCoreValue)
        : 0;
    const exp = Math.min(30, Math.max(0, Math.round(piece.expertise ?? 0)));
    const base = Math.round(slot.baseArmor * (1 + exp / 100));
    return { id: slot.id, label: slot.label, base, core, total: base + core, equipped: true };
  });
  const armorPctSources = result.sources.armorPct ?? [];

  return (
    <div className="flex flex-col gap-4">
      <section className="flex flex-col gap-3 rounded-xl border border-sky-500/30 bg-sky-500/5 p-3">
        <div className="flex items-baseline justify-between gap-2">
          <span className="text-xs font-bold text-sky-400">방어</span>
          <div className="text-right">
            <span className="mr-1.5 text-[11px] text-gray-400">현재 방어도</span>
            <b className="text-xl tabular-nums text-gray-900">{formatNumber(result.totalArmor)}</b>
          </div>
        </div>

        <div className="rounded-lg bg-gray-50 p-2.5">
          <h3 className="mb-1.5 text-[11px] font-semibold text-gray-400">방어구별 방어도</h3>
          <ul className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {slotArmors.map((s) => (
              <li key={s.id} className="flex items-center justify-between gap-1">
                <span className="text-gray-500">{s.label}</span>
                {s.equipped ? (
                  <b className="tabular-nums text-gray-900" title={`기본 ${formatNumber(s.base)}${s.core > 0 ? ` + 코어 ${formatNumber(s.core)}` : ""}`}>
                    {formatNumber(s.total)}
                    {s.core > 0 && <span className="ml-1 text-[10px] font-medium text-sky-400">(+코어)</span>}
                  </b>
                ) : (
                  <span className="text-gray-400">0</span>
                )}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg bg-gray-50 p-2.5">
          <div className="mb-1 flex items-center justify-between text-[11px]">
            <span className="font-semibold text-gray-400">방어도 % 증가 (스킬·세트·SHD)</span>
            <b className="tabular-nums text-sky-400">+{+stats.armorPct.toFixed(1)}%</b>
          </div>
          {armorPctSources.length === 0 ? (
            <p className="text-xs text-gray-400">적용된 방어도 % 보너스가 없어요.</p>
          ) : (
            <ul className="flex flex-col gap-1 text-xs">
              {armorPctSources.map((src, i) => (
                <li key={`${src.label}-${i}`} className="flex items-center justify-between gap-2">
                  <span className="truncate text-gray-600">{src.label}</span>
                  <b className="shrink-0 tabular-nums text-sky-400">+{+src.value.toFixed(1)}%</b>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="rounded-lg bg-gray-50 px-2.5 py-1.5">
            <span className="text-gray-400">스킬 등급</span>
            <b className="float-right tabular-nums text-gray-900">{stats.skillTier}</b>
          </div>
          <div className="rounded-lg bg-gray-50 px-2.5 py-1.5">
            <span className="text-gray-400">방어도 재생</span>
            <b className="float-right tabular-nums text-gray-900">
              {stats.armorRegenPct > 0
                ? `${+stats.armorRegenPct.toFixed(1)}%`
                : stats.armorRegen > 0
                  ? `${formatNumber(stats.armorRegen)}/초`
                  : "0"}
            </b>
          </div>
          <div className="rounded-lg bg-gray-50 px-2.5 py-1.5">
            <span className="text-gray-400">처치 시 방어도</span>
            <b className="float-right tabular-nums text-gray-900">
              {stats.armorOnKill > 0 ? `+${+stats.armorOnKill.toFixed(1)}%` : "0"}
            </b>
          </div>
        </div>
      </section>

      {emptySlots > 0 && (
        <ul className="flex flex-col gap-1 rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
          <li>⚠️ 비어 있는 장비 칸이 {emptySlots}개 있어요.</li>
        </ul>
      )}
    </div>
  );
}

const BUCKET_COLORS: Record<string, string> = {
  "무기 데미지": "bg-red-500",
  "종합 무기 대미지": "bg-amber-500",
  "방어도 데미지": "bg-sky-500",
  "생명력 대미지": "bg-sky-500",
  "비엄폐 대상 대미지": "bg-blue-600",
  "증폭 데미지": "bg-orange-500",
};

/** 스탯 합계. 스탯을 누르면 어느 장비에서 온 수치인지 펼쳐 보여준다 */
function StatsTab({ result }: { result: BuildResult }) {
  const { stats } = result;
  return (
    <div className="flex flex-col gap-4">
      {STAT_GROUPS.map((group) => {
        const keys = (Object.keys(STAT_INFO) as StatKey[]).filter((k) => STAT_INFO[k].group === group.id && stats[k] !== 0);
        if (keys.length === 0) return null;
        return (
          <div key={group.id}>
            <h3 className="mb-1 text-xs font-semibold text-gray-400">{group.label}</h3>
            <ul className="divide-y text-sm">
              {keys.map((k) => (
                <li key={k}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between py-1.5">
                      <span className="text-gray-700">
                        <span className="mr-1 inline-block text-gray-300 transition-transform group-open:rotate-90">›</span>
                        {STAT_INFO[k].label}
                      </span>
                      <b className="tabular-nums text-gray-900">
                        {formatValue(k, k === "chd" ? BASE_CHD + stats[k] : stats[k])}
                        {k === "chc" && stats.chc > CHC_CAP && <span className="ml-1 text-xs text-amber-600">(상한 {CHC_CAP}%)</span>}
                      </b>
                    </summary>
                    <ul className="mb-2 ml-4 flex flex-col gap-0.5 text-xs text-gray-500">
                      {k === "chd" && (
                        <li className="flex justify-between">
                          <span>캐릭터 기본 치명타 데미지</span>
                          <span className="tabular-nums">+{BASE_CHD}%</span>
                        </li>
                      )}
                      {result.sources[k]?.map((src, i) => (
                        <li key={i} className="flex justify-between">
                          <span>{src.label}</span>
                          <span className="tabular-nums">+{formatValue(k, src.value)}</span>
                        </li>
                      ))}
                    </ul>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

/** 세트 효과 진행도: 몇 피스를 꼈는지 막대로, 켜진 효과는 아래에 */
export function SetsTab({ result }: { result: BuildResult }) {
  if (result.sets.length === 0) return <p className="rounded-lg bg-gray-50 p-3 text-sm text-gray-400">브랜드 1피스부터 세트 효과가 켜져요.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {result.sets.map((set) => {
        const done = set.count >= set.max;
        return (
          <li key={`${set.kind}:${set.id}`}>
            <div className="flex items-center justify-between gap-2 text-sm">
              <span className="truncate font-semibold text-gray-900">{set.name}</span>
              <span className={`shrink-0 text-xs font-semibold tabular-nums ${done ? "text-orange-600" : "text-gray-400"}`}>
                {Math.min(set.count, set.max)}/{set.max}
              </span>
            </div>
            <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-gray-100">
              <div
                className={`h-full rounded-full ${set.kind === "set" ? "bg-emerald-500" : "bg-yellow-400"}`}
                style={{ width: `${(Math.min(set.count, set.max) / set.max) * 100}%` }}
              />
            </div>
            {set.bonuses.length === 0 ? (
              <p className="mt-1 text-[11px] text-gray-400">2피스부터 효과가 켜져요.</p>
            ) : (
              <ul className="mt-1.5 flex flex-col gap-1">
                {set.bonuses.map((b) => (
                  <li key={b.title} className="text-[11px] leading-snug text-gray-500">
                    <b className="font-semibold text-gray-700">{b.title}</b>
                    {b.conditional && <span className="ml-1 text-orange-600">조건부</span>} · {b.detail}
                  </li>
                ))}
              </ul>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function Metric({ label, value, hint, accent, title }: { label: string; value: string; hint?: string; accent?: boolean; title?: string }) {
  return (
    <div className="rounded-lg bg-gray-50 px-2.5 py-2" title={title}>
      <div className="text-[11px] text-gray-400">{label}</div>
      <b className={`text-base tabular-nums leading-tight ${accent ? "text-orange-600" : "text-gray-900"}`}>{value}</b>
      {hint && <span className="ml-1 text-[10px] text-gray-400">{hint}</span>}
    </div>
  );
}
