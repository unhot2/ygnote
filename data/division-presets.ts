/**
 * 추천 장비 세트. 출처: Overgear "The Division 2 Best Builds for Any Activities" 및 Y8S4(스피어폴) 커뮤니티 메타 빌드 반영.
 * 출처에 없는 코어·부가 속성·무기 속성/모드는 빌드 의도에 맞는 일반적인 값(공격 빌드는 치명타 위주)으로 채웠다.
 * 시뮬레이터에 없는 장비·특수효과는 가장 가까운 것으로 대신하고 note에 적는다.
 */
import type { CoreId, GearSlotId } from "./division-gear";
import type { SpecializationId } from "./division-specializations";
import { findExoticGear } from "./division-exotic-gear";
import { findWeapon, type WeaponModSlotId } from "./division-weapons";
import {
  createEmptyBuild,
  emptyGearPiece,
  weaponBuildFrom,
  type Build,
  type GearPiece,
  type WeaponBuild,
  type WeaponSlotId,
} from "@/lib/division/build";

export type PresetCategory = "offense" | "skill" | "defense";

export const PRESET_CATEGORIES: { id: "all" | PresetCategory; label: string; desc: string }[] = [
  { id: "all", label: "전체", desc: "모든 추천 빌드" },
  { id: "offense", label: "공격형", desc: "화력 · 치명타 · 저격 · 근접 DPS" },
  { id: "skill", label: "스킬형", desc: "스킬 딜 · 하이브리드 · 상태이상 · 힐러" },
  { id: "defense", label: "방어형", desc: "방패 탱커 · 생존 · 팀 방어 지원" },
];

export interface BuildPreset {
  id: string;
  name: string;
  category: PresetCategory;
  /** 신규/최신 시즌 세트 포함 추천 빌드 여부 */
  isNew?: boolean;
  /** 용도 (PvE DPS, 스킬, 방어 등) */
  tag: string;
  desc: string;
  /** 출처와 다르게 넣은 부분 */
  note?: string;
  build: () => Build;
}

export const PRESET_SOURCE = {
  label: "Overgear · Y8S4 커뮤니티 메타",
  url: "https://overgear.com/guides/division-2/best-builds-for-any-activities/",
};

type Piece = [source: GearPiece["source"], id: string, core: CoreId, minors: (string | null)[], mod?: string | null, talent?: string | null];
type Weapon = [id: string, talent?: string | null];

function gear(piece: Piece): GearPiece {
  const [source, id, core, minors, mod = null, talent = null] = piece;
  const base = emptyGearPiece(source, id);
  // 특급 장비의 고정 코어·속성은 emptyGearPiece가 채워 두므로, 고를 수 있는 칸("any"로 비어 있는 칸)만 채운다
  if (source === "exotic") {
    return {
      ...base,
      core: findExoticGear(id)?.core === "any" ? core : base.core,
      minors: base.minors.map((m, i) => m ?? minors[i] ?? null),
      mod: base.mod === null && mod ? mod : base.mod,
    };
  }
  return { ...base, core, minors: base.minors.map((_, i) => minors[i] ?? null), mod, talent };
}

function defaultAttachments(modSlots: WeaponModSlotId[] | undefined, isSniper: boolean): Partial<Record<WeaponModSlotId, string | null>> {
  if (!modSlots?.length) return {};
  const defaults: Record<WeaponModSlotId, string> = {
    optic: isSniper ? "optic-hsd-30" : "optic-chc",
    mag: "mag-ext",
    underbarrel: "ub-chc",
    muzzle: isSniper ? "muzzle-hsd" : "muzzle-chc",
  };
  return Object.fromEntries(modSlots.map((slot) => [slot, defaults[slot]]));
}

function weapon([id, talent = null]: Weapon, defaultAttr = "chd", opticOverride?: string, underbarrelOverride?: string): WeaponBuild {
  const base = weaponBuildFrom(id);
  const item = findWeapon(id);
  // 네임드·특급은 고유 속성·특수효과가 고정이고, 특급은 부착물도 고정이다
  if (item?.kind === "exotic") return base;
  const attachments = defaultAttachments(item?.modSlots, item?.cls === "mmr");
  if (opticOverride && attachments.optic !== undefined) attachments.optic = opticOverride;
  if (underbarrelOverride && attachments.underbarrel !== undefined) attachments.underbarrel = underbarrelOverride;
  if (item?.kind === "named") {
    return {
      ...base,
      attr: item.perfectAttr ? null : defaultAttr,
      talent: item.fixedTalent ? null : talent,
      mods: [],
      attachments,
    };
  }
  return { ...base, attr: defaultAttr, talent, mods: [], attachments };
}

function preset(
  gearList: Record<GearSlotId, Piece>,
  weapons: Record<WeaponSlotId, Weapon>,
  options: {
    hsRate?: number;
    defaultWeaponAttr?: string;
    activeWeapon?: WeaponSlotId;
    specialization?: SpecializationId;
    opticOverride?: string;
    underbarrelOverride?: string;
  } = {},
): () => Build {
  const { hsRate = 20, defaultWeaponAttr = "chd", activeWeapon = "primary", specialization = "firewall", opticOverride, underbarrelOverride } =
    options;
  return () => {
    const empty = createEmptyBuild();
    return {
      ...empty,
      specialization,
      gear: Object.fromEntries(Object.entries(gearList).map(([slot, piece]) => [slot, gear(piece)])) as Build["gear"],
      weapons: {
        primary: weapon(weapons.primary, defaultWeaponAttr, opticOverride, underbarrelOverride),
        secondary: weapon(weapons.secondary, defaultWeaponAttr),
        sidearm: weapon(weapons.sidearm, defaultWeaponAttr),
      },
      activeWeapon,
      conditions: { ...empty.conditions, hsRate },
    };
  };
}

export const BUILD_PRESETS: BuildPreset[] = [
  // ── 직접 조합한 추천 빌드 ─────────────────────────────────────
  {
    id: "custom-tipping-pristine-overdogs",
    name: "빅 알레한드로 저울 + 훌륭한 귀감 + 오버독스",
    category: "offense",
    isNew: true,
    tag: "직접 조합 · 연사 극딜 1위",
    desc: "기울어진 저울 4세트(치뎀 극대화) + 훌륭한 귀감(8배율 +60%) + 오버독스(+30% 증폭)로 치확 60%와 최고 수준의 1발·지속 DPS를 뽑는 조합",
    build: preset(
      {
        mask: ["set", "tipping-scales", "red", ["chc"], "chc"],
        chest: ["named", "pristine-example", "red", ["chc", "chd"], "chd"],
        backpack: ["set", "tipping-scales", "red", ["chd"], "chc"],
        gloves: ["exotic", "overdogs", "red", ["chc", "chd"]],
        holster: ["set", "tipping-scales", "red", ["chc"]],
        kneepads: ["set", "tipping-scales", "red", ["chc"]],
      },
      { primary: ["big-alejandro"], secondary: ["bullet-king"], sidearm: ["tdi-kard", "preservation"] },
      { specialization: "technician", opticOverride: "optic-hsd-30", underbarrelOverride: "ub-pulse" },
    ),
  },
  {
    id: "custom-lexington-striker-chest-backbone",
    name: "렉싱턴 기동(방탄복) + 근본 + 오버독스",
    category: "offense",
    isNew: true,
    tag: "직접 조합 · 돌격소총 극딜 1위",
    desc: "기동타격대 방탄복(최대 중첩) + 근본(완벽한 무적의 부대 +35%) + 오버독스(+30% 증폭) + 신중함으로 돌격소총 최고 1발·DPS를 내는 조합",
    build: preset(
      {
        mask: ["set", "striker", "red", ["chc"], "chc"],
        chest: ["set", "striker", "red", ["chc"], "chd"],
        backpack: ["named", "backbone", "red", ["chc", "chd"], "chd"],
        gloves: ["exotic", "overdogs", "red", ["chc", "chd"]],
        holster: ["set", "striker", "red", ["chd"]],
        kneepads: ["set", "striker", "red", ["chc"]],
      },
      { primary: ["lexington", "measured"], secondary: ["rock-n-roll"], sidearm: ["tdi-kard", "preservation"] },
      { specialization: "gunner", defaultWeaponAttr: "dtooc" },
    ),
  },
  {
    id: "custom-lexington-striker-overdogs",
    name: "렉싱턴 기동타격대 + 훌륭한 귀감 + 오버독스",
    category: "offense",
    isNew: true,
    tag: "직접 조합 · 돌격소총 8배율 극딜",
    desc: "기술전문가(링크된 레이저 포인터) + 8배율 스코프 훌륭한 귀감(+60%) + 기동 4세트 + 오버독스 + 신중함 조합으로 치확 57%와 최상위 1발 데미지를 뽑는 세팅",
    build: preset(
      {
        mask: ["set", "striker", "red", ["chc"], "chc"],
        chest: ["named", "pristine-example", "red", ["chc", "chd"], "chd"],
        backpack: ["set", "striker", "red", ["chd"], "chc"],
        gloves: ["exotic", "overdogs", "red", ["chc", "chd"]],
        holster: ["set", "striker", "red", ["chc"]],
        kneepads: ["set", "striker", "red", ["chc"]],
      },
      { primary: ["lexington", "measured"], secondary: ["rock-n-roll"], sidearm: ["tdi-kard", "preservation"] },
      { specialization: "technician", defaultWeaponAttr: "dtooc", opticOverride: "optic-hsd-30", underbarrelOverride: "ub-pulse" },
    ),
  },
  {
    id: "custom-ouroboros-hunter-memento",
    name: "우로보로스 사냥꾼 + 메멘토",
    category: "offense",
    tag: "직접 조합 · 근접 런앤건",
    desc: "기관단총 치확 핵심 속성과 소수 치확 옵션으로 치확 60%를 채우고 나머지를 전부 치명타 데미지로 몰아준 근접 화력 조합",
    build: preset(
      {
        mask: ["set", "hunters-fury", "red", ["chd"], "chd"],
        chest: ["brand", "grupo", "red", ["chc", "chd"], "chd", "obliterate"],
        backpack: ["exotic", "memento", "red", [], "chd"],
        gloves: ["set", "hunters-fury", "red", ["chc"]],
        holster: ["set", "hunters-fury", "red", ["chd"]],
        kneepads: ["set", "hunters-fury", "blue", ["chd"]],
      },
      { primary: ["ouroboros"], secondary: ["rock-n-roll"], sidearm: ["tdi-kard", "preservation"] },
      { specialization: "gunner", defaultWeaponAttr: "dtooc" },
    ),
  },
  {
    id: "custom-lexington-hb-focus",
    name: "렉싱턴 하트브레이커 + 훌륭한 귀감",
    category: "defense",
    isNew: true,
    tag: "직접 조합 · 공방 밸런스",
    desc: "기술전문가 펄스 레이저와 4방어 하트브레이커 + 훌륭한 귀감(8배율) + 오버독스로 높은 방어도와 1발 화력을 동시에 챙기는 공방 밸런스 조합",
    build: preset(
      {
        mask: ["set", "heartbreaker", "blue", ["chc"], "chd"],
        chest: ["named", "pristine-example", "red", ["chc", "chd"], "chd"],
        backpack: ["set", "heartbreaker", "blue", ["chc"], "chd"],
        gloves: ["exotic", "overdogs", "red", ["chc", "chd"]],
        holster: ["set", "heartbreaker", "blue", ["chc"]],
        kneepads: ["set", "heartbreaker", "blue", ["chd"]],
      },
      { primary: ["lexington", "measured"], secondary: ["acs12", "flatline"], sidearm: ["m45a1", "preservation"] },
      { specialization: "technician", defaultWeaponAttr: "dtooc", opticOverride: "optic-hsd-30", underbarrelOverride: "ub-pulse" },
    ),
  },
  {
    id: "custom-foundry-catharsis-tank",
    name: "주조소 + 카타르시스 + 수호자 (순수 방어)",
    category: "defense",
    tag: "직접 조합 · 순수 방어",
    desc: "6방어 코어와 방어도 재생·상태이상 저항으로 버티면서 카타르시스·기술전문가 방패 수리로 전선을 지키는 방어 특화 조합",
    build: preset(
      {
        mask: ["exotic", "catharsis", "blue", [], "armorRegen"],
        chest: ["set", "foundry", "blue", ["armorRegen"], "armorRegen"],
        backpack: ["named", "keeper", "blue", ["armorRegen", "hazard"], "armorRegen"],
        gloves: ["set", "foundry", "blue", ["armorRegen"]],
        holster: ["set", "foundry", "blue", ["hazard"]],
        kneepads: ["set", "foundry", "blue", ["armorRegen"]],
      },
      { primary: ["scorpio"], secondary: ["rock-n-roll"], sidearm: ["liberty"] },
      { specialization: "technician", activeWeapon: "sidearm" },
    ),
  },
  {
    id: "custom-infinite-regen-tank",
    name: "무한 자힐 재생 탱커 (닌자바이크)",
    category: "defense",
    isNew: true,
    tag: "직접 조합 · 초재생",
    desc: "닌자바이크 백팩으로 길라 3셋·골란 2셋·벨스톤 2셋·황제의 근위병(+1% 재생)을 동시에 켜 매초 전체 방어도 4% + 고정 39,400이 자동 회복되는 탱커 조합",
    build: preset(
      {
        mask: ["brand", "gila", "blue", ["armorRegen", "hazard"], "armorRegen"],
        chest: ["named", "pointman", "blue", ["armorRegen", "hazard"], "armorRegen"],
        backpack: ["exotic", "ninjabike-backpack", "red", [], "armorRegen"],
        gloves: ["brand", "golan", "blue", ["armorRegen", "hazard"]],
        holster: ["brand", "belstone", "blue", ["armorRegen", "hazard"]],
        kneepads: ["named", "emperors-guard", "blue", ["armorRegen"]],
      },
      { primary: ["scorpio"], secondary: ["rock-n-roll"], sidearm: ["liberty"] },
      { specialization: "technician", activeWeapon: "sidearm" },
    ),
  },
  {
    id: "custom-capacitor-refractor-hybrid",
    name: "축전기 리프랙터 + 웨이브폼",
    category: "skill",
    isNew: true,
    tag: "직접 조합 · 스킬 데미지",
    desc: "기술전문가(+1 스킬 등급)를 활용해 6스킬 등급을 유지하면서 모든 부위 스킬 데미지와 축전기·웨이브폼·완벽한 협공을 묶은 극스킬 조합",
    build: preset(
      {
        mask: ["set", "refractor", "red", ["skillDmg"], "skillHaste"],
        chest: ["set", "refractor", "yellow", ["skillDmg"], "skillHaste"],
        backpack: ["named", "force-multiplier", "yellow", ["skillDmg", "skillHaste"], "skillHaste"],
        gloves: ["set", "refractor", "yellow", ["skillDmg"]],
        holster: ["exotic", "waveform", "yellow", ["skillDmg", "skillHaste"]],
        kneepads: ["set", "refractor", "yellow", ["skillDmg"]],
      },
      { primary: ["capacitor"], secondary: ["harmony"], sidearm: ["tdi-kard", "in-sync"] },
      { specialization: "technician" },
    ),
  },

  // ── 공격형 ────────────────────────────────────────────────
  {
    id: "st-elmos-striker",
    name: "성 엘모 공격세트",
    category: "offense",
    tag: "PvE DPS · 만능",
    desc: "스트라이커 4피스 + 메멘토로 지속 화력을 쌓는 가장 무난한 최상위 빌드",
    build: preset(
      {
        mask: ["set", "striker", "red", ["chc"], "chd"],
        chest: ["brand", "sombra", "red", ["chc", "chd"], "chd", "obliterate"],
        backpack: ["exotic", "memento", "red", [], "chd"],
        gloves: ["set", "striker", "red", ["chc"]],
        holster: ["set", "striker", "red", ["chd"]],
        kneepads: ["set", "striker", "red", ["chd"]],
      },
      { primary: ["st-elmos-engine"], secondary: ["gr9", "fast-hands"], sidearm: ["m45a1", "killer"] },
      { specialization: "gunner" },
    ),
    note: "GR9 특수효과 Frenzy는 없어서 빠른 손으로 대신했어요.",
  },
  {
    id: "tipping-scales-lmg",
    name: "저울 경기관총세트",
    category: "offense",
    isNew: true,
    tag: "PvE DPS · 경기관총",
    desc: "기울어진 저울 4피스(조끼·배낭)와 빅 알레한드로로 치명타 데미지를 극한까지 끌어올리는 지속 화력 빌드",
    build: preset(
      {
        mask: ["exotic", "coyotes-mask", "red", [], "chd"],
        chest: ["set", "tipping-scales", "red", ["chc"], "chd"],
        backpack: ["set", "tipping-scales", "red", ["chd"], "chd"],
        gloves: ["named", "contractors-glove", "red", ["chc"]],
        holster: ["set", "tipping-scales", "red", ["chd"]],
        kneepads: ["set", "tipping-scales", "red", ["chd"]],
      },
      { primary: ["big-alejandro"], secondary: ["bullet-king"], sidearm: ["m45a1", "killer"] },
      { specialization: "gunner" },
    ),
  },
  {
    id: "concentrated-company-dps",
    name: "집중된 중대 화력세트",
    category: "offense",
    isNew: true,
    tag: "파티 DPS · 신규 세트",
    desc: "집중된 중대 4피스와 평등한 자(완벽한 절멸) 조끼로 징표 적 처치마다 무기·치명타 데미지를 쌓는 빌드",
    build: preset(
      {
        mask: ["exotic", "coyotes-mask", "red", [], "chd"],
        chest: ["named", "equalizer", "red", ["chc", "chd"], "chd"],
        backpack: ["set", "concentrated-company", "red", ["chd"], "chd"],
        gloves: ["set", "concentrated-company", "red", ["chc"]],
        holster: ["set", "concentrated-company", "red", ["chd"]],
        kneepads: ["set", "concentrated-company", "red", ["chd"]],
      },
      { primary: ["lexington", "killer"], secondary: ["scorpio"], sidearm: ["m45a1", "killer"] },
      { specialization: "gunner", defaultWeaponAttr: "dtooc" },
    ),
  },
  {
    id: "kingbreaker-spotter",
    name: "킹브레이커 펄스세트",
    category: "offense",
    tag: "PvE DPS · 돌격소총",
    desc: "하트브레이커에 완벽한 스포터 조끼(밀착점)와 왕 분쇄자를 쓰는 공방 밸런스 변형",
    build: preset(
      {
        mask: ["set", "heartbreaker", "blue", ["chd"], "chd"],
        chest: ["named", "closer", "blue", ["chc", "chd"], "chd"],
        backpack: ["set", "heartbreaker", "blue", ["chd"], "chd"],
        gloves: ["set", "heartbreaker", "blue", ["chc"]],
        holster: ["set", "heartbreaker", "blue", ["chd"]],
        kneepads: ["named", "foxs-prayer", "blue", ["chd"]],
      },
      { primary: ["kingbreaker"], secondary: ["acs12", "flatline"], sidearm: ["m45a1", "killer"] },
      { specialization: "technician" },
    ),
  },
  {
    id: "hunters-fury-ouroboros",
    name: "헌터스 퓨리 근접세트",
    category: "offense",
    tag: "파밍 · 기관단총",
    desc: "가까이 붙어 처치하며 생존하는 헌터스 퓨리 4피스 + 인티미데이트 조끼",
    build: preset(
      {
        mask: ["set", "hunters-fury", "red", ["chc"], "chd"],
        chest: ["brand", "sokolov", "red", ["chc", "chd"], "chd", "intimidate"],
        backpack: ["exotic", "memento", "red", [], "chd"],
        gloves: ["set", "hunters-fury", "red", ["chc"]],
        holster: ["set", "hunters-fury", "red", ["chd"]],
        kneepads: ["set", "hunters-fury", "red", ["chd"]],
      },
      { primary: ["ouroboros"], secondary: ["m870", "close-personal"], sidearm: ["m45a1", "killer"] },
      { specialization: "gunner" },
    ),
  },
  {
    id: "iron-will-hotshot",
    name: "핫샷 저격세트",
    category: "offense",
    tag: "파밍 · 저격",
    desc: "강철의 의지로 바디샷을 헤드샷으로 바꾸는 핫샷 4피스 저격 빌드",
    build: preset(
      {
        mask: ["set", "hotshot", "red", ["hsd"], "hsd"],
        chest: ["exotic", "iron-will", "red", [], "hsd"],
        backpack: ["named", "melon-baller", "red", ["chd", "hsd"], "hsd"],
        gloves: ["set", "hotshot", "red", ["hsd"]],
        holster: ["set", "hotshot", "red", ["chd"]],
        kneepads: ["set", "hotshot", "red", ["hsd"]],
      },
      { primary: ["shroud"], secondary: ["the-white-death"], sidearm: ["d50", "killer"] },
      { specialization: "sharpshooter", hsRate: 60 },
    ),
  },
  {
    id: "negotiator-focus",
    name: "협상가 광역세트",
    category: "offense",
    tag: "PvE DPS · 전설",
    desc: "협상가 4피스로 표식 적에게 대미지를 퍼뜨리고 완벽한 포커스 조끼(훌륭한 귀감)로 원거리 화력을 올리는 빌드",
    build: preset(
      {
        mask: ["set", "negotiator", "red", ["chc"], "chd"],
        chest: ["named", "pristine-example", "red", ["chc", "chd"], "chd"],
        backpack: ["set", "negotiator", "red", ["chd"], "chd"],
        gloves: ["named", "contractors-glove", "red", ["chc"]],
        holster: ["set", "negotiator", "red", ["chd"]],
        kneepads: ["set", "negotiator", "red", ["chd"]],
      },
      { primary: ["famas", "fast-hands"], secondary: ["m1a", "ranger"], sidearm: ["m45a1", "killer"] },
      { specialization: "technician", opticOverride: "optic-hsd-30" },
    ),
  },

  // ── 스킬형 ────────────────────────────────────────────────
  {
    id: "apex-protocol-hybrid",
    name: "에이펙스 프로토콜 하이브리드",
    category: "skill",
    isNew: true,
    tag: "Y8S4 신규 · 스킬/화력",
    desc: "에이펙스 프로토콜 4피스로 무기 적중 스택을 쌓아 스킬 등급·무기 피해·징표 증폭을 동시에 얻는 Y8S4 하이브리드 빌드",
    build: preset(
      {
        mask: ["exotic", "coyotes-mask", "red", [], "chd"],
        chest: ["set", "apex-protocol", "red", ["chc"], "chd"],
        backpack: ["set", "apex-protocol", "yellow", ["skillDmg"], "skillDmg"],
        gloves: ["set", "apex-protocol", "red", ["chc"]],
        holster: ["named", "picaros-holster", "yellow", ["chd"]],
        kneepads: ["set", "apex-protocol", "yellow", ["skillDmg"]],
      },
      { primary: ["capacitor"], secondary: ["harmony"], sidearm: ["tdi-kard"] },
      { specialization: "technician", defaultWeaponAttr: "dtooc" },
    ),
    note: "전문화 기술 전문가(+1 스킬 등급) 기준으로 에이펙스 엔진 발동 시 5~6등급 스킬과 높은 무기 화력을 함께 낼 수 있어요.",
  },
  {
    id: "turret-drone-skill",
    name: "하나·와이번 터렛·드론 세트",
    category: "skill",
    tag: "스킬 · 정석 원거리",
    desc: "하나-U·와이번·웨이브폼·축전기로 안정적인 6티어 터렛/드론 화력을 내는 전설 난이도 정석 스킬 빌드",
    build: preset(
      {
        mask: ["brand", "hana", "yellow", ["skillDmg", "skillHaste"], "skillHaste"],
        chest: ["brand", "wyvern", "yellow", ["skillDmg", "skillHaste"], "skillHaste", "glass-cannon"],
        backpack: ["named", "force-multiplier", "yellow", ["skillDmg", "skillHaste"], "skillHaste"],
        gloves: ["brand", "hana", "yellow", ["skillDmg", "skillHaste"]],
        holster: ["exotic", "waveform", "yellow", []],
        kneepads: ["brand", "wyvern", "yellow", ["skillDmg", "skillHaste"]],
      },
      { primary: ["capacitor"], secondary: ["harmony"], sidearm: ["tdi-kard"] },
      { specialization: "technician" },
    ),
    note: "엠프리스 브랜드 세트 보너스가 아직 목록에 없어 하나-U·와이번 조합으로 구성했어요.",
  },
  {
    id: "refactor-skill",
    name: "리팩터 스킬세트",
    category: "skill",
    tag: "스킬 · 흡혈",
    desc: "리팩터 4피스와 완벽한 연합 공격 배낭(충격량 증폭기)으로 무기와 스킬 대미지를 번갈아 올리는 스킬 빌드",
    build: preset(
      {
        mask: ["set", "refactor", "yellow", ["skillDmg"], "skillDmg"],
        chest: ["brand", "hana", "yellow", ["skillDmg", "skillHaste"], "skillDmg", "glass-cannon"],
        backpack: ["named", "force-multiplier", "yellow", ["skillDmg", "skillHaste"], "skillDmg"],
        gloves: ["set", "refactor", "yellow", ["skillDmg"]],
        holster: ["set", "refactor", "yellow", ["skillHaste"]],
        kneepads: ["set", "refactor", "yellow", ["skillDmg"]],
      },
      { primary: ["capacitor"], secondary: ["harmony"], sidearm: ["m45a1", "in-sync"] },
      { specialization: "technician" },
    ),
    note: "와이번 조끼의 Kinetic Momentum은 없어서 출처의 대안인 하나-U 글래스 캐논을 넣었어요.",
  },
  {
    id: "ember-engine-fafnir",
    name: "엠버 엔진 화상세트",
    category: "skill",
    isNew: true,
    tag: "상태이상 · 화상",
    desc: "엠버 엔진 4피스와 불쾌 마스크로 화상을 퍼뜨리는 상태이상 빌드",
    build: preset(
      {
        mask: ["exotic", "vile", "yellow", [], "status"],
        chest: ["set", "ember-engine", "yellow", ["status"], "status"],
        backpack: ["set", "ember-engine", "yellow", ["status"], "status"],
        gloves: ["set", "ember-engine", "yellow", ["status"]],
        holster: ["brand", "golan", "blue", ["status", "armorRegen"]],
        kneepads: ["set", "ember-engine", "yellow", ["status"]],
      },
      { primary: ["fafnir"], secondary: ["pyromaniac"], sidearm: ["m45a1", "killer"] },
    ),
    note: "출처의 보호장구 개조 '스킬 가속' 대신 상태이상 효과를 넣었어요.",
  },
  {
    id: "ortiz-reficere-healer",
    name: "오티즈: 레피세레 힐러세트",
    category: "skill",
    isNew: true,
    tag: "신규 세트 · 힐러",
    desc: "오티즈: 레피세레 4피스로 치유 효율을 대폭 끌어올리고 BTSU 데이터 장갑으로 팀 과충전을 지원하는 전설 힐러 빌드",
    build: preset(
      {
        mask: ["set", "ortiz-reficere", "yellow", ["repair"], "skillHaste"],
        chest: ["set", "ortiz-reficere", "yellow", ["repair"], "skillHaste"],
        backpack: ["set", "ortiz-reficere", "yellow", ["repair"], "skillHaste"],
        gloves: ["exotic", "btsu-data-gloves", "yellow", []],
        holster: ["brand", "alps", "yellow", ["repair", "skillHaste"]],
        kneepads: ["set", "ortiz-reficere", "yellow", ["repair"]],
      },
      { primary: ["scorpio"], secondary: ["caduceus"], sidearm: ["tdi-kard"] },
      { specialization: "survivalist" },
    ),
  },

  // ── 방어형 ────────────────────────────────────────────────
  {
    id: "field-general-support",
    name: "야전 사령관 방어·지원세트",
    category: "defense",
    isNew: true,
    tag: "Y8S4 신규 · 팀 방어/증폭",
    desc: "야전 사령관 4피스(전격전 조끼)와 전방 관측자 마스크로 팀 전체에 보너스 방어도·증폭 피해·비엄폐 대상 대미지를 제공하는 Y8S4 서포트 탱커",
    build: preset(
      {
        mask: ["exotic", "forward-observer", "blue", ["chc", "chd"], "chd"],
        chest: ["set", "field-general", "blue", ["chc"], "chd"],
        backpack: ["named", "the-setup", "blue", ["chc", "chd"], "chd"],
        gloves: ["set", "field-general", "blue", ["chc"]],
        holster: ["set", "field-general", "yellow", ["chd"]],
        kneepads: ["set", "field-general", "blue", ["chd"]],
      },
      { primary: ["scorpio"], secondary: ["caduceus"], sidearm: ["tdi-kard"] },
    ),
  },
  {
    id: "heartbreaker",
    name: "하트브레이커 방어세트",
    category: "defense",
    tag: "방어 · 공방 겸비",
    desc: "하트브레이커 4피스에 청부업자의 장갑·여우의 기도로 높은 방어도와 보너스 방어도, 대미지를 함께 챙기는 빌드",
    build: preset(
      {
        mask: ["set", "heartbreaker", "blue", ["chd"], "chd"],
        chest: ["set", "heartbreaker", "blue", ["chc"], "chd"],
        backpack: ["set", "heartbreaker", "blue", ["chd"], "chd"],
        gloves: ["named", "contractors-glove", "blue", ["chc"]],
        holster: ["set", "heartbreaker", "blue", ["chd"]],
        kneepads: ["named", "foxs-prayer", "blue", ["chd"]],
      },
      { primary: ["police-m4", "flatline"], secondary: ["acs12", "flatline"], sidearm: ["m45a1", "killer"] },
      { specialization: "technician" },
    ),
  },
  {
    id: "foundry-tank",
    name: "주조소의 방패 정석 탱커",
    category: "defense",
    tag: "방어 · 방패 탱커",
    desc: "주조소의 방패 4피스와 카타르시스·수호자 배낭으로 방패와 방어도를 동시에 유지하는 전설·레이드 정석 탱커 빌드",
    build: preset(
      {
        mask: ["exotic", "catharsis", "blue", [], "armorRegen"],
        chest: ["set", "foundry", "blue", ["armorRegen"], "armorRegen"],
        backpack: ["named", "keeper", "blue", ["armorRegen", "explosiveRes"], "armorRegen"],
        gloves: ["set", "foundry", "blue", ["armorRegen"]],
        holster: ["set", "foundry", "blue", ["hazard"]],
        kneepads: ["set", "foundry", "blue", ["armorRegen"]],
      },
      { primary: ["scorpio"], secondary: ["rock-n-roll"], sidearm: ["liberty"] },
      { specialization: "technician" },
    ),
    note: "주조소 4피스 현장 수리·방패 생명력·정예 대상 방호도는 단일 표적 DPS 수치에는 반영되지 않아요.",
  },
  {
    id: "aegis-tank",
    name: "아이기스 피해 저항 탱커",
    category: "defense",
    tag: "방어 · 생존 특화",
    desc: "아이기스 4피스와 카타르시스·완벽한 흡혈귀 배낭으로 다수의 적에게 조준될수록 단단해지는 전선 탱커 빌드",
    build: preset(
      {
        mask: ["exotic", "catharsis", "blue", [], "armorRegen"],
        chest: ["set", "aegis", "blue", ["armorRegen"], "armorRegen"],
        backpack: ["named", "liquid-engineer", "blue", ["armorRegen", "hazard"], "armorRegen"],
        gloves: ["set", "aegis", "blue", ["armorRegen"]],
        holster: ["set", "aegis", "blue", ["hazard"]],
        kneepads: ["set", "aegis", "blue", ["armorRegen"]],
      },
      { primary: ["scorpio"], secondary: ["kingbreaker"], sidearm: ["tdi-kard"] },
    ),
    note: "아이기스 4피스 피해 저항 효과는 단일 표적 DPS 수치에는 반영되지 않아요.",
  },
];
