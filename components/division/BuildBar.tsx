"use client";

import { useEffect, useRef, useState } from "react";
import { CHC_CAP } from "@/data/division-gear";
import type { SavedBuild } from "@/lib/division/storage";
import { formatNumber } from "./ui";

interface ServerStatusState {
  status: string;
  isMaintenance: boolean;
  isOnline: boolean | null;
  lastModifiedAt: string | null;
}

/**
 * 화면 맨 위에 붙는 빌드 바.
 * 빌드 이름·저장 목록·공유 링크와 최대 1발(방어도 기준)·현재 방어도·치확·치명타 데미지·헤드샷 데미지를 한 곳에 모은다.
 */
export function BuildBar({
  name,
  onRename,
  saved,
  onSave,
  onLoad,
  onDelete,
  onShare,
  maxShotDamage,
  totalArmor,
  chcRaw,
  chd,
  hsd,
}: {
  name: string;
  onRename: (name: string) => void;
  saved: SavedBuild[];
  onSave: () => void;
  onLoad: (id: string) => void;
  onDelete: (id: string) => void;
  onShare: () => Promise<boolean>;
  /** 방어도 표적 헤드샷 치명타 기준 무기 1발 최대 피해 */
  maxShotDamage: number;
  /** 현재 전체 방어도 */
  totalArmor: number;
  chcRaw: number;
  chd: number;
  hsd: number;
}) {
  const menuRef = useRef<HTMLDetailsElement>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [serverStatus, setServerStatus] = useState<ServerStatusState | null>(null);
  const chc = Math.min(chcRaw, CHC_CAP);

  useEffect(() => {
    let active = true;
    fetch("/api/division/server-status")
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ServerStatusState | null) => {
        if (active && data) {
          setServerStatus(data);
        }
      })
      .catch(() => {
        // 네트워크 오류 시 확인 불가 상태로 유지
      });
    return () => {
      active = false;
    };
  }, []);

  const isOnline = serverStatus?.isOnline;
  const statusLabel =
    serverStatus === null
      ? "확인중"
      : isOnline === true
        ? "정상"
        : isOnline === false
          ? serverStatus.isMaintenance
            ? "점검중"
            : "장애"
          : "확인불가";
  const dotClass =
    isOnline === true
      ? "bg-emerald-500"
      : isOnline === false
        ? "bg-red-500"
        : "bg-gray-400";
  const textClass =
    isOnline === true
      ? "text-emerald-500"
      : isOnline === false
        ? "text-red-500"
        : "text-gray-400";

  const flash = (text: string) => {
    setNotice(text);
    window.setTimeout(() => setNotice(null), 1800);
  };
  const closeMenu = () => menuRef.current?.removeAttribute("open");

  return (
    <div className="sticky top-0 z-30 border-b border-gray-200 bg-[#0f1726]/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-2 px-4 py-2">
        <input
          value={name}
          onChange={(e) => onRename(e.target.value)}
          aria-label="빌드 이름"
          className="h-8 w-32 rounded-md border border-gray-200 bg-gray-50 px-2 text-sm font-semibold text-gray-900 focus:border-orange-500 focus:outline-none sm:w-44"
        />
        {/* 저장해 둔 빌드 목록 */}
        <details ref={menuRef} className="relative">
          <summary className="flex h-8 cursor-pointer list-none items-center rounded-md border border-gray-200 px-2.5 text-xs font-medium text-gray-700 hover:border-orange-400">
            저장 목록 {saved.length > 0 && <span className="ml-1 text-gray-400">{saved.length}</span>} ▾
          </summary>
          <div className="absolute left-0 top-9 z-40 w-64 rounded-lg border border-gray-200 bg-[#111a2b] p-1.5 shadow-xl">
            {saved.length === 0 ? (
              <p className="p-2 text-xs text-gray-400">아직 저장한 빌드가 없어요.</p>
            ) : (
              <ul className="flex max-h-72 flex-col overflow-y-auto">
                {saved.map((item) => (
                  <li key={item.id} className="flex items-center gap-1 rounded-md hover:bg-gray-50">
                    <button
                      type="button"
                      onClick={() => {
                        onLoad(item.id);
                        closeMenu();
                      }}
                      className="min-w-0 flex-1 truncate px-2 py-1.5 text-left text-sm text-gray-900"
                    >
                      {item.name}
                      <span className="ml-1 text-[10px] text-gray-400">{new Date(item.savedAt).toLocaleDateString("ko-KR")}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDelete(item.id)}
                      aria-label={`${item.name} 삭제`}
                      className="px-2 py-1 text-xs text-gray-400 hover:text-red-400"
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>
        <BarButton
          onClick={() => {
            onSave();
            flash("저장했어요");
          }}
        >
          저장
        </BarButton>
        <BarButton onClick={async () => flash((await onShare()) ? "링크를 복사했어요" : "복사하지 못했어요")}>공유 링크</BarButton>
        {notice && <span className="text-xs text-orange-600">{notice}</span>}

        <div className="ml-auto flex flex-col items-end gap-1.5">
          <a
            href="https://www.ubisoft.com/ko-kr/help/game/the-division-2"
            target="_blank"
            rel="noopener noreferrer"
            title={
              serverStatus?.lastModifiedAt
                ? `PC 서버 상태: ${serverStatus.status} (업데이트: ${new Date(serverStatus.lastModifiedAt).toLocaleString("ko-KR")})`
                : "유비소프트 디비전2 PC 서버 상태 확인"
            }
            className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-gray-50 px-2.5 py-0.5 text-[11px] font-medium text-gray-600 transition-colors hover:border-orange-400 hover:text-gray-900"
          >
            <span>서버상태</span>
            <span className={`inline-flex items-center gap-1 font-semibold ${textClass}`}>
              <span className={`size-2 rounded-full ${dotClass}`} aria-hidden />
              {statusLabel}
            </span>
          </a>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <div className="text-right" title={`방어도 표적 헤드샷 치명타 최대 1발 데미지 ${formatNumber(maxShotDamage)}`}>
              <div className="text-[10px] text-gray-400">최대 1발</div>
              <b className="text-base tabular-nums leading-none text-orange-600">{formatNumber(maxShotDamage)}</b>
            </div>
            <div className="text-right" title={`현재 전체 방어도 ${formatNumber(totalArmor)}`}>
              <div className="text-[10px] text-gray-400">방어도</div>
              <b className="text-base tabular-nums leading-none text-sky-400">{formatNumber(totalArmor)}</b>
            </div>
            <div className="text-right" title={chcRaw > CHC_CAP ? `상한 ${CHC_CAP}% (실제 합계 ${+chcRaw.toFixed(1)}%)` : undefined}>
              <div className="text-[10px] text-gray-400">치명타 확률</div>
              <b className={`text-base tabular-nums leading-none ${chcRaw > CHC_CAP ? "text-amber-500" : "text-gray-900"}`}>
                {+chc.toFixed(1)}%
              </b>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-gray-400">치명타 데미지</div>
              <b className="text-base tabular-nums leading-none text-gray-900">{+chd.toFixed(1)}%</b>
            </div>
            <div className="text-right">
              <div className="text-[10px] text-gray-400">헤드샷 데미지</div>
              <b className="text-base tabular-nums leading-none text-gray-900">{+hsd.toFixed(1)}%</b>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function BarButton({ children, onClick, active }: { children: React.ReactNode; onClick: () => void; active?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-8 rounded-md border px-2.5 text-xs font-medium transition-colors ${
        active ? "border-orange-500 bg-orange-500 text-white" : "border-gray-200 text-gray-700 hover:border-orange-400"
      }`}
    >
      {children}
    </button>
  );
}
