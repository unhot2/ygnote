"use client";

import {
  findSpecialization,
  SPECIALIZATION_BASE_PULSE_RES,
  SPECIALIZATION_BASE_WD,
  SPECIALIZATIONS,
  type SpecializationId,
} from "@/data/division-specializations";
import { EditorSheet } from "./EditorParts";

/**
 * 전문화 선택 시트.
 * 왼쪽에서 전문화를 고르면 오른쪽에 엠블럼·시그니처 무기 이미지와 공통(+15%) 및 세부 효과를 보여준다.
 */
export function SpecializationEditor({
  specialization,
  onChange,
  onClose,
}: {
  specialization: SpecializationId | null;
  onChange: (next: SpecializationId | null) => void;
  onClose: () => void;
}) {
  const selected = findSpecialization(specialization);

  return (
    <EditorSheet title="전문화" icon="🎖️" onClose={onClose}>
      <div className="flex min-h-0 flex-1">
        {/* 왼쪽: 전문화 목록 */}
        <ul className="flex w-28 shrink-0 flex-col gap-1 overflow-y-auto border-r bg-gray-50 p-1.5 sm:w-32">
          {SPECIALIZATIONS.map((spec) => {
            const active = spec.id === specialization;
            return (
              <li key={spec.id}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onChange(spec.id)}
                  className={`flex w-full flex-col items-center gap-1 rounded-lg p-2 transition-colors ${
                    active ? "bg-[#1a2438] shadow-sm ring-2 ring-orange-500" : "hover:bg-[#1a2438]"
                  }`}
                >
                  {spec.emblem ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={spec.emblem} alt="" className="h-10 w-10 object-contain" />
                  ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#0b111d] text-xs font-bold text-gray-400">
                      {spec.name.slice(0, 2)}
                    </span>
                  )}
                  <span className={`text-center text-[11px] font-semibold leading-tight ${active ? "text-orange-600" : "text-gray-800"}`}>
                    {spec.name}
                  </span>
                </button>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-pressed={specialization === null}
              onClick={() => onChange(null)}
              className={`flex w-full items-center justify-center rounded-lg p-2 text-xs font-medium transition-colors ${
                specialization === null ? "bg-[#1a2438] text-orange-600 ring-2 ring-orange-500" : "text-gray-400 hover:bg-[#1a2438]"
              }`}
            >
              선택 안 함
            </button>
          </li>
        </ul>

        {/* 오른쪽: 선택한 전문화 엠블럼·시그니처 무기 이미지 및 효과 정보 */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 overflow-y-auto p-3">
          {selected ? (
            <>
              <div className="flex flex-wrap items-center gap-3 rounded-xl bg-gray-50 p-3">
                {selected.emblem && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selected.emblem} alt={`${selected.name} 엠블럼`} className="h-16 w-16 shrink-0 object-contain" />
                )}
                {selected.weaponImage && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={selected.weaponImage}
                    alt={selected.signatureWeapon}
                    className="h-16 w-32 shrink-0 object-contain"
                  />
                )}
                <div className="flex min-w-0 flex-col">
                  <b className="text-base text-orange-600">{selected.name}</b>
                  <span className="text-xs text-gray-400">{selected.en}</span>
                  <span className="mt-1 text-xs font-medium text-gray-700">시그니처 무기 · {selected.signatureWeapon}</span>
                </div>
              </div>

              <div className="rounded-xl border border-orange-500/30 bg-orange-50 px-3 py-2.5 text-xs">
                <div className="font-semibold text-orange-700">전문화 공통 기본</div>
                <p className="mt-0.5 text-sm font-semibold text-gray-900">
                  모든 무기 대미지 +{SPECIALIZATION_BASE_WD}% / 펄스 저항 +{SPECIALIZATION_BASE_PULSE_RES}%
                </p>
              </div>

              <div className="rounded-xl border border-gray-200 p-3">
                <h3 className="mb-2 text-xs font-semibold text-gray-400">전문화 효과</h3>
                <ul className="flex flex-col gap-2 text-xs leading-relaxed text-gray-700">
                  {selected.effects.map((effect, i) => (
                    <li key={i} className="flex items-start gap-2 rounded-lg bg-gray-50 px-3 py-2">
                      <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange-500" aria-hidden />
                      <span>{effect}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">전문화가 선택되지 않았어요. 왼쪽에서 전문화를 선택해 주세요.</p>
          )}
        </div>
      </div>
    </EditorSheet>
  );
}
