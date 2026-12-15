"use client";

import {
  findSpecialization,
  SPECIALIZATION_BASE_PULSE_RES,
  SPECIALIZATION_BASE_WD,
  type SpecializationId,
} from "@/data/division-specializations";

/**
 * 전문화 칸 타일. 권총 칸과 나란히 2열 상단에 배치되며,
 * 왼쪽에 전문화 엠블럼, 가운데·오른쪽에 시그니처 무기 이미지를 보여준다.
 */
export function SpecializationSlotCard({
  specialization,
  onClick,
}: {
  specialization: SpecializationId | null;
  onClick: () => void;
}) {
  const spec = findSpecialization(specialization);

  return (
    <button
      type="button"
      onClick={onClick}
      title={spec ? [`전문화: ${spec.name} (${spec.signatureWeapon})`, `모든 무기 대미지 +${SPECIALIZATION_BASE_WD}%`, `펄스 저항 +${SPECIALIZATION_BASE_PULSE_RES}%`, ...spec.effects].join("\n") : "전문화 선택"}
      className={`relative flex h-28 overflow-hidden rounded-lg border bg-[#0b111d] text-left transition-colors hover:border-orange-400 sm:h-32 ${
        spec
          ? "border-gray-200 bg-linear-to-r from-orange-500/20 via-[#111a2b]/85 to-[#0b111d]"
          : "border-dashed border-gray-300 hover:bg-orange-50/40"
      }`}
    >
      <span className={`w-1.5 shrink-0 ${spec ? "bg-orange-500" : "bg-gray-100"}`} aria-hidden />
      {spec ? (
        <span className="relative flex min-w-0 flex-1 flex-col justify-between p-2">
          {/* 위쪽: 전문화 이름 */}
          <span className="relative z-10 flex items-center justify-between gap-1">
            <span className="truncate text-xs font-semibold text-orange-600">{spec.name}</span>
            <span className="shrink-0 text-[10px] text-gray-400">전문화</span>
          </span>

          {/* 가운데: 왼쪽 엠블럼 + 오른쪽 시그니처 무기 */}
          <span className="pointer-events-none absolute inset-0 flex items-center justify-center px-3">
            {spec.emblem && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={spec.emblem}
                alt=""
                className="absolute left-3 top-1/2 h-20 w-20 -translate-y-1/2 object-contain opacity-45 sm:left-5 sm:h-24 sm:w-24"
              />
            )}
            {spec.weaponImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={spec.weaponImage}
                alt=""
                className="relative z-10 ml-12 h-20 w-44 object-contain drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)] sm:ml-14 sm:h-24 sm:w-52"
              />
            ) : (
              <span className="relative z-10 text-xs font-medium text-gray-400">{spec.signatureWeapon}</span>
            )}
          </span>

          {/* 맨 아래: 공통 보너스 · 시그니처 무기 */}
          <span className="relative z-10 mt-auto flex items-center justify-between gap-1 pt-0.5 text-[10px]">
            <span className="truncate font-medium text-red-400">
              무기 대미지 +{SPECIALIZATION_BASE_WD}% · 펄스 저항 +{SPECIALIZATION_BASE_PULSE_RES}%
            </span>
            <span className="shrink-0 text-gray-400">{spec.signatureWeapon}</span>
          </span>
        </span>
      ) : (
        <span className="flex flex-1 flex-col items-center justify-center gap-1 p-3 text-gray-400">
          <span className="text-xs font-semibold text-gray-500">전문화</span>
          <span className="text-[11px]">눌러서 선택</span>
        </span>
      )}
    </button>
  );
}
