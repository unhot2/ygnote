"use client";

import { useState } from "react";
import { PATCHES, type PatchNote } from "@/data/division-patches";

function formatDate(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return `${y}년 ${m}월 ${d}일`;
}

/** 패치 탭: 맨 위 최신 패치는 펼쳐 두고, 지난 패치는 눌러서 펼친다 */
export function PatchPanel() {
  const [openId, setOpenId] = useState<string | null>(PATCHES[0]?.id ?? null);

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-3 p-4 pb-12">
      <p className="text-xs leading-relaxed text-gray-400">
        유비소프트 공식 패치 노트를 한글로 요약 번역했어요. 세부 문구와 정확한 수치는 각 패치의 원문 링크에서 확인해
        주세요.
      </p>
      {PATCHES.map((patch, index) => (
        <PatchCard
          key={patch.id}
          patch={patch}
          latest={index === 0}
          open={openId === patch.id}
          onToggle={() => setOpenId(openId === patch.id ? null : patch.id)}
        />
      ))}
    </div>
  );
}

function PatchCard({
  patch,
  latest,
  open,
  onToggle,
}: {
  patch: PatchNote;
  latest: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const hasDetail = patch.sections.length > 0 || patch.maintenance || patch.sourceUrl;

  return (
    <article
      className={`rounded-2xl border bg-[#111a2b] ${latest ? "border-orange-500/60" : "border-gray-200"}`}
    >
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        disabled={!hasDetail}
        className="flex w-full items-start justify-between gap-3 p-4 text-left"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex flex-wrap items-center gap-2 text-xs">
            {latest && (
              <span className="rounded-full bg-orange-500 px-2 py-0.5 font-semibold text-white">최신</span>
            )}
            <span className="font-mono font-semibold text-orange-600">{patch.version}</span>
            <span className="text-gray-400">{formatDate(patch.date)}</span>
          </span>
          <span className="text-base font-semibold text-gray-900">{patch.title}</span>
          <span className="text-sm leading-relaxed text-gray-600">{patch.summary}</span>
        </span>
        {hasDetail && (
          <span aria-hidden className={`mt-1 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}>
            ▾
          </span>
        )}
      </button>

      {open && hasDetail && (
        <div className="flex flex-col gap-4 border-t border-gray-200 p-4">
          {patch.maintenance && (
            <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800">🛠 점검: {patch.maintenance}</p>
          )}
          {patch.sections.map((section) => (
            <section key={section.title} className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-gray-900">{section.title}</h3>
              {section.intro && <p className="text-sm text-gray-500">{section.intro}</p>}
              <ul className="flex flex-col gap-1.5">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-2 text-sm leading-relaxed text-gray-700">
                    <span aria-hidden className="text-orange-600">
                      •
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {patch.sourceUrl && (
            <a
              href={patch.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start text-xs font-medium text-orange-600 hover:underline"
            >
              {patch.sourceLabel ?? "원문 보기"} ↗
            </a>
          )}
        </div>
      )}
    </article>
  );
}
