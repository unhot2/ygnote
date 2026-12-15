import type { Bonus } from "./division-gear";

export type SpecializationId =
  | "firewall"
  | "survivalist"
  | "demolitionist"
  | "sharpshooter"
  | "gunner"
  | "technician";

/** 모든 전문화 공통 기본 보너스: 모든 무기 대미지 +15% / 펄스 저항 +50% */
export const SPECIALIZATION_BASE_WD = 15;
export const SPECIALIZATION_BASE_PULSE_RES = 50;

export interface Specialization {
  id: SpecializationId;
  name: string;
  en: string;
  signatureWeapon: string;
  emblem?: string;
  weaponImage?: string;
  /** 시뮬레이터 스탯에 합산되는 보너스 (공통 무기 대미지 +15% 외) */
  bonus: Bonus;
  /** 조건부 토글이 켜졌을 때만 합산되는 보너스 */
  conditionalBonus?: Bonus;
  /** 전문화 선택 창에 표시할 상세 효과 목록 */
  effects: string[];
}

export const SPECIALIZATIONS: Specialization[] = [
  {
    id: "firewall",
    name: "화염방사병",
    en: "Firewall",
    signatureWeapon: "K8-JetStream 화염방사기",
    emblem: "/division/spec/firewall-emblem.webp",
    weaponImage: "/division/spec/firewall-weapon.webp",
    bonus: {},
    effects: [
      "주위 10미터 내에 있는 아군이 적에게 주는 대미지가 +10%만큼 증가합니다",
      "+20% 화상 지속 시간",
      "+30% 적 처치 시 생명력 회복",
      "방어구 키트 사용 시 10초에 걸쳐 방어도를 200%만큼, 생명력을 200%만큼 회복합니다.",
      "방어도 소진 시 5m 내의 적에게 화상 상태이상 효과를 부여합니다.",
      "+30% 엄폐물 간 이동 시 보너스 방어도",
    ],
  },
  {
    id: "gunner",
    name: "기관포병",
    en: "Gunner",
    signatureWeapon: "미니건",
    emblem: "/division/spec/gunner-emblem.webp",
    weaponImage: "/division/spec/gunner-weapon.webp",
    bonus: {
      stats: [{ stat: "armorOnKill", value: 10 }],
    },
    conditionalBonus: {
      stats: [
        { stat: "wh", value: 10 },
        { stat: "rof", value: 5 },
      ],
    },
    effects: [
      "방어구 키트 사용 시 방어도가 100%만큼 회복되며, 10초 동안 보너스 방어도를 30%만큼 얻습니다.",
      "매 3번째 재장전은 속도가 50%만큼 증가합니다.",
      "적 처치 시 방어도를 10%만큼 얻습니다",
      "60초마다 총 탄약 휴대량의 10%만큼 생성합니다. 파티원은 5%만큼 생성합니다.",
      "움직이지 않는 동안 무기 조작력이 10%만큼 증가합니다. 최소한 1초 동안 제자리에 있어야 합니다.",
      "적 처치 시 5초 동안 발사 속도가 5%만큼 증가합니다.",
    ],
  },
  {
    id: "technician",
    name: "기술 전문가",
    en: "Technician",
    signatureWeapon: "P-017 런처",
    emblem: "/division/spec/technician-emblem.webp",
    weaponImage: "/division/spec/technician-weapon.webp",
    bonus: {
      stats: [
        { stat: "skillTier", value: 1 },
        { stat: "repair", value: 10 },
      ],
    },
    effects: [
      "+1 스킬 등급",
      "드론, 스킬 머신, 로봇 대상 대미지가 +12%만큼 증가합니다",
      "방어구 키트가 10m 내의 모든 아군 스킬 머신에도 적용됩니다.",
      "설치 스킬 및 방해 상태이상 효과를 받지 않는 스킬로부터 5m 내에 있는 파티 멤버는 충격 및 방해 상태이상 효과에 면역이 됩니다.",
      "스킬 조준 시 15%의 보너스 방어도를 얻습니다.",
      "스킬 치유가 +10%만큼 증가합니다.",
    ],
  },
  {
    id: "sharpshooter",
    name: "명사수",
    en: "Sharpshooter",
    emblem: "/division/spec/sharpshooter-emblem.webp",
    weaponImage: "/division/spec/sharpshooter-weapon.webp",
    signatureWeapon: "TAC-50 C 소총",
    bonus: {
      stats: [{ stat: "stability", value: 15 }],
    },
    effects: [
      "방어구 키트가 방어도를 100%만큼 회복시키고, 상태이상 효과를 제거합니다. 또한 20초 동안 출혈, 독, 화상 저항을 증가시킵니다.",
      "무기 안정성이 15%만큼 증가하여, 반동이 감소하고 목표를 재포착하는 속도가 빨라집니다.",
      "소총 및 지정사수소총의 헤드샷 대미지가 15%만큼 증가하여 정밀 처치가 가능해집니다.",
      "사용자보다 적과 인접한 모든 그룹 멤버의 헤드샷 대미지가 +10%만큼 증가합니다.",
      "엄폐 후 20초가 지나면, 지정사수소총 탄약 및 소총 탄약이 10초마다 5개씩 생성됩니다.",
      "엄폐 상태일 때 추가 방어도를 얻습니다.",
    ],
  },
  {
    id: "demolitionist",
    name: "폭파전문가",
    en: "Demolitionist",
    emblem: "/division/spec/demolitionist-emblem.webp",
    weaponImage: "/division/spec/demolitionist-weapon.webp",
    signatureWeapon: "M32A1 다연장 유탄 발사기",
    bonus: {
      stats: [{ stat: "explosiveDmg", value: 10 }],
    },
    effects: [
      "폭발물 대미지가 10%만큼 증가합니다. 폭발성 수류탄, 스킬 및 효과에 영향을 줍니다.",
      "화상 저항이 20%만큼 증가합니다.",
      "방어구 키트가 방어도를 100%만큼 회복시키고, 15초 동안 무기 조작력을 30%만큼 증가시킵니다.",
      "그룹 멤버가 비엄폐 대상에게 입히는 대미지가 5%만큼 증가합니다.",
      "방어도가 0으로 감소하면 모든 주 무기 탄창이 채워집니다.",
      "폭발을 무시합니다. 60초마다 1번씩만 발동합니다.",
    ],
  },
  {
    id: "survivalist",
    name: "생존전문가",
    en: "Survivalist",
    emblem: "/division/spec/survivalist-emblem.webp",
    weaponImage: "/division/spec/survivalist-weapon.webp",
    signatureWeapon: "석궁",
    bonus: {},
    conditionalBonus: {
      stats: [{ stat: "skillHaste", value: 10 }],
    },
    effects: [
      "주는 치유량이 15%만큼 증가합니다.",
      "정예 대상 방호도가 10%만큼 증가합니다.",
      "그룹 멤버가 상태이상 효과가 적용된 대상을 공격할 때 10% 추가 대미지를 줍니다.",
      "전투 중 엄폐물에서 엄폐물로 이동하는 동안 1초마다 현재 무기 탄약이 5개씩 생성됩니다.",
      "엄폐 상태일 때 스킬 가속이 10%만큼 증가합니다.",
    ],
  },
];

export function findSpecialization(id: SpecializationId | null | undefined): Specialization | undefined {
  if (!id) return undefined;
  return SPECIALIZATIONS.find((s) => s.id === id);
}
