import { unstable_cache } from "next/cache";

/**
 * 타겟정보(확전 대상 아이템, 워싱턴 구역별 타겟 아이템)를 외부에서 가져온다.
 * - 확전: ProtoTrack.gg 공개 텍스트 파일. "Data: ProtoTrack.gg" 표기가 이용 조건이다.
 * - 구역: DivGaming 공개 API. 플레이어 제보라 비어 있을 수 있다. 출처 링크가 이용 조건이다.
 * 게임은 매일 08:00 UTC(한국 시간 오후 5시)에 바뀐다.
 */
const ESCALATION_URL = "https://prototrack.gg/target-loot/target-loot-current.txt";
const ZONE_URL = "https://divgaming.com/api/zone-loot";

const RESET_HOUR_UTC = 8;
/** 아직 오늘 값이 아닐 때, 그리고 제보가 쌓이는 구역 정보를 다시 확인하는 간격(초) */
const RECHECK_SECONDS = 600;
const DAY_SECONDS = 86_400;
const TIMEOUT_MS = 8_000;

export interface EscalationLoot {
  /** 원본 파일에 적힌 날짜 (YYYY-MM-DD) */
  date: string;
  missions: { name: string; loot: string }[];
}

export interface ZoneLoot {
  loot: string;
  /** confirmed: 제보가 일치, reported: 제보 1건, disputed: 제보가 엇갈림 */
  status: "confirmed" | "reported" | "disputed";
}

export interface ZoneLootReport {
  districts: Record<string, ZoneLoot>;
  missions: Record<string, ZoneLoot>;
}

export interface TargetLootResponse {
  /** 지금 적용 중인 게임 날짜. 오후 5시(KST)에 넘어간다 */
  day: string;
  /** 가져오지 못하면 null */
  escalation: EscalationLoot | null;
  zones: ZoneLootReport | null;
}

/** 지금 적용 중인 게임 날짜 (08:00 UTC 기준) */
export function currentLootDay(now = Date.now()): string {
  return new Date(now - RESET_HOUR_UTC * 3_600_000).toISOString().slice(0, 10);
}

/** ProtoTrack 텍스트 파일에서 날짜와 "Missions:" 목록을 읽는다. 형식이 다르면 null */
export function parseEscalation(text: string): EscalationLoot | null {
  const date = text.match(/^Date:\s*(\d{4}-\d{2}-\d{2})\s*$/m)?.[1];
  if (!date) return null;

  const lines = text.split(/\r?\n/).map((line) => line.trim());
  const start = lines.indexOf("Missions:");
  if (start === -1) return null;

  const missions: EscalationLoot["missions"] = [];
  for (const line of lines.slice(start + 1)) {
    const match = line.match(/^-\s*(.+?):\s+(.+)$/);
    if (!match) break;
    missions.push({ name: match[1], loot: match[2] });
  }
  return missions.length > 0 ? { date, missions } : null;
}

async function fetchEscalation(): Promise<EscalationLoot | null> {
  const res = await fetch(ESCALATION_URL, {
    next: { revalidate: RECHECK_SECONDS },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  return res.ok ? parseEscalation(await res.text()) : null;
}

/** 오늘 값을 한 번 받으면 하루 동안 저장해 두고 다시 요청하지 않는다. 오류는 저장되지 않는다 */
const getTodayEscalation = unstable_cache(
  async (day: string) => {
    const loot = await fetchEscalation();
    if (loot?.date !== day) throw new Error("오늘 확전 정보가 아직 없음");
    return loot;
  },
  ["division-escalation"],
  { revalidate: DAY_SECONDS },
);

async function getEscalation(day: string): Promise<EscalationLoot | null> {
  try {
    return await getTodayEscalation(day);
  } catch {
    // 갱신 직후라면 어제 값이라도 돌려주고, 화면에서 날짜를 알린다
    return fetchEscalation().catch(() => null);
  }
}

function readZones(value: unknown): Record<string, ZoneLoot> {
  const result: Record<string, ZoneLoot> = {};
  for (const [name, entry] of Object.entries((value ?? {}) as Record<string, { loot?: unknown; status?: unknown }>)) {
    if (typeof entry?.loot !== "string" || !entry.loot) continue;
    const status = entry.status === "confirmed" || entry.status === "disputed" ? entry.status : "reported";
    result[name] = { loot: entry.loot, status };
  }
  return result;
}

async function getZones(day: string): Promise<ZoneLootReport | null> {
  try {
    const res = await fetch(ZONE_URL, {
      next: { revalidate: RECHECK_SECONDS },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as {
      day?: string;
      districts?: unknown;
      missions?: unknown;
      missionList?: { dc?: string[] };
    };
    // 어제 제보가 오늘 값처럼 보이지 않도록 날짜가 다르면 비운다
    if (data.day !== day) return { districts: {}, missions: {} };
    const dcMissions = new Set(data.missionList?.dc ?? []);
    const missions = Object.entries(readZones(data.missions)).filter(([name]) => dcMissions.has(name));
    return { districts: readZones(data.districts), missions: Object.fromEntries(missions) };
  } catch {
    return null;
  }
}

export async function getTargetLoot(): Promise<TargetLootResponse> {
  const day = currentLootDay();
  const [escalation, zones] = await Promise.all([getEscalation(day), getZones(day)]);
  return { day, escalation, zones };
}
