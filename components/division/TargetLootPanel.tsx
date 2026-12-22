"use client";

import { useEffect, useState } from "react";
import { DISTRICTS, lootNameKo, MISSION_NAMES } from "@/data/division-target-loot";
import type { TargetLootResponse, ZoneLoot } from "@/lib/division/target-loot";

const STATUS_LABEL: Record<ZoneLoot["status"], string> = {
  confirmed: "확인됨",
  reported: "제보 1건",
  disputed: "제보 엇갈림",
};

const STATUS_CLASS: Record<ZoneLoot["status"], string> = {
  confirmed: "bg-emerald-50 text-emerald-800",
  reported: "bg-amber-50 text-amber-800",
  disputed: "bg-gray-100 text-gray-500",
};

function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

/** 좁은 구역에서 넘치지 않게 긴 이름은 가운데에 가까운 띄어쓰기에서 두 줄로 나눈다 */
function splitLabel(text: string): string[] {
  if (text.length <= 8) return [text];
  const spaces = [...text.matchAll(/ /g)].map((match) => match.index);
  if (spaces.length === 0) return [text];
  const middle = text.length / 2;
  const at = spaces.reduce((best, i) => (Math.abs(i - middle) < Math.abs(best - middle) ? i : best));
  return [text.slice(0, at), text.slice(at + 1)];
}

/** 타겟정보 탭: 확전 대상 아이템과 워싱턴 구역별 타겟 아이템 */
export function TargetLootPanel() {
  const [data, setData] = useState<TargetLootResponse | null>(null);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/division/target-loot", { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<TargetLootResponse>) : Promise.reject(new Error(String(res.status)))))
      .then(setData)
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  if (failed) return <Message>타겟정보를 불러오지 못했어요. 잠시 뒤 다시 열어 주세요.</Message>;
  if (!data) return <Message>타겟정보를 불러오는 중이에요.</Message>;

  const { day, escalation, zones } = data;
  const reportedCount = zones ? DISTRICTS.filter(({ en }) => zones.districts[en]).length : 0;
  const missionReports = zones ? Object.entries(zones.missions) : [];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 p-4 pb-12">
      <p className="text-sm text-gray-600">
        <strong className="font-semibold text-gray-900">{formatDate(day)}</strong> 오후 5시부터 다음 날 오후 5시까지의
        정보예요.
      </p>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-gray-900">확전 대상 아이템</h2>
        {!escalation ? (
          <Notice>확전 정보를 가져오지 못했어요.</Notice>
        ) : (
          <>
            {escalation.date !== day && (
              <Notice>아직 오늘 정보가 올라오지 않아 {formatDate(escalation.date)} 정보를 보여드려요.</Notice>
            )}
            <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-[#111a2b]">
              {escalation.missions.map((mission) => (
                <li key={mission.name} className="flex items-center justify-between gap-4 px-4 py-3">
                  <Name ko={MISSION_NAMES[mission.name]} en={mission.name} />
                  <Name ko={lootNameKo(mission.loot)} en={mission.loot} highlight />
                </li>
              ))}
            </ul>
          </>
        )}
        <Source href="https://prototrack.gg/" label="Data: ProtoTrack.gg" />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-gray-900">워싱턴 구역별 타겟 아이템</h2>
        {!zones ? (
          <Notice>구역 정보를 가져오지 못했어요.</Notice>
        ) : (
          reportedCount === 0 && (
            <Notice>오늘은 아직 제보된 구역이 없어요. 게임 안 지도에서 확인해 주세요.</Notice>
          )
        )}
        {/* 휴대폰에서는 글자가 읽히는 크기를 지키고 옆으로 밀어서 본다 */}
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-[#0d1626]">
          <svg viewBox="0 0 1000 570" className="block w-full min-w-[760px]" role="group" aria-label="워싱턴 구역 약도">
            {DISTRICTS.map((district) => {
              const entry = zones?.districts[district.en];
              const active = selected === district.en;
              const [x, y] = district.label;
              return (
                <g
                  key={district.en}
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`${district.name}: ${entry ? (lootNameKo(entry.loot) ?? entry.loot) : "제보 없음"}`}
                  className="cursor-pointer outline-none [&:focus-visible>polygon]:stroke-white"
                  onClick={() => setSelected(active ? null : district.en)}
                  onKeyDown={(event) => {
                    if (event.key !== "Enter" && event.key !== " ") return;
                    event.preventDefault();
                    setSelected(active ? null : district.en);
                  }}
                >
                  <polygon
                    points={district.points}
                    strokeWidth={active ? 3 : 1.5}
                    strokeLinejoin="round"
                    className={`transition-colors ${
                      active ? "stroke-orange-500" : district.darkZone ? "stroke-red-500/60" : "stroke-gray-300"
                    } ${entry ? "fill-orange-100" : district.darkZone ? "fill-[#241722]" : "fill-gray-50"}`}
                  />
                  <text x={x} y={y - 4} textAnchor="middle" fontSize="14" className="fill-gray-600">
                    {district.name}
                  </text>
                  <text
                    x={x}
                    y={y + 15}
                    textAnchor="middle"
                    fontSize="14"
                    fontWeight="600"
                    className={entry ? "fill-orange-600" : "fill-gray-400"}
                  >
                    {(entry ? splitLabel(lootNameKo(entry.loot) ?? entry.loot) : ["제보 없음"]).map((line, index) => (
                      <tspan key={index} x={x} dy={index === 0 ? 0 : 18}>
                        {line}
                      </tspan>
                    ))}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
        {selected && <DistrictDetail en={selected} entry={zones?.districts[selected]} />}

        {missionReports.length > 0 && (
          <ul className="divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-[#111a2b]">
            {missionReports.map(([name, entry]) => (
              <li key={name} className="flex items-center justify-between gap-4 px-4 py-3">
                <Name ko={MISSION_NAMES[name]} en={name} />
                <span className="flex items-center gap-3">
                  <Name ko={lootNameKo(entry.loot)} en={entry.loot} highlight />
                  <Status status={entry.status} />
                </span>
              </li>
            ))}
          </ul>
        )}
        <p className="text-xs leading-relaxed text-gray-400">
          구역 정보는 플레이어 제보로 모은 값이라 비어 있거나 게임과 다를 수 있어요. 지도는 위치를 단순하게 그린
          약도예요.
        </p>
        <Source href="https://divgaming.com/" label="Data: DivGaming" />
      </section>
    </div>
  );
}

function DistrictDetail({ en, entry }: { en: string; entry?: ZoneLoot }) {
  const district = DISTRICTS.find((item) => item.en === en);
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-orange-500/60 bg-[#111a2b] px-4 py-3">
      <Name ko={district?.name} en={en} />
      {entry ? (
        <span className="flex items-center gap-3">
          <Name ko={lootNameKo(entry.loot)} en={entry.loot} highlight />
          <Status status={entry.status} />
        </span>
      ) : (
        <span className="text-sm text-gray-400">제보 없음</span>
      )}
    </div>
  );
}

function Name({ ko, en, highlight }: { ko?: string | null; en: string; highlight?: boolean }) {
  return (
    <span className={`flex min-w-0 flex-col ${highlight ? "text-right" : ""}`}>
      <span className={`text-sm font-semibold ${highlight ? "text-orange-600" : "text-gray-900"}`}>{ko ?? en}</span>
      {ko && ko !== en && <span className="text-xs text-gray-400">{en}</span>}
    </span>
  );
}

function Status({ status }: { status: ZoneLoot["status"] }) {
  return (
    <span className={`shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_CLASS[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

function Source({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="self-start text-xs font-medium text-orange-600 hover:underline"
    >
      {label} ↗
    </a>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">{children}</p>;
}

function Message({ children }: { children: React.ReactNode }) {
  return <p className="mx-auto w-full max-w-5xl p-8 text-center text-sm text-gray-500">{children}</p>;
}
