/**
 * 타겟정보 탭의 고정 데이터: 워싱턴 구역 약도와 영문 이름 → 한글 이름 표.
 * 매일 바뀌는 값은 여기 넣지 않는다 (lib/division/target-loot.ts가 외부에서 가져온다).
 * 구역·임무의 한글 이름은 게임 내 공식 표기를 확인하지 못해 옮긴 이름이라 화면에 영문도 함께 보여준다.
 */
import { BRANDS, GEAR_SETS } from "./division-gear";

export interface District {
  /** DivGaming 데이터에서 쓰는 영문 이름 */
  en: string;
  name: string;
  /** 약도 좌표 (viewBox 0 0 1000 570). 실제 위치 관계를 단순화한 모양이다 */
  points: string;
  /** 글자를 놓을 가운데 좌표 */
  label: [x: number, y: number];
  darkZone?: boolean;
}

export const DISTRICTS: District[] = [
  { en: "DZ West", name: "다크존 서부", points: "20,20 200,20 200,110 110,130 20,90", label: [108, 66], darkZone: true },
  { en: "West End", name: "웨스트 엔드", points: "210,20 400,20 400,125 210,125", label: [305, 72] },
  { en: "Downtown West", name: "다운타운 서부", points: "410,20 610,20 610,135 410,135", label: [510, 77] },
  { en: "Downtown East", name: "다운타운 동부", points: "620,20 730,20 730,270 570,270 570,145 620,145", label: [650, 205] },
  { en: "Judiciary Square", name: "저디셔리 스퀘어", points: "740,20 850,20 850,270 740,270", label: [795, 145] },
  { en: "DZ East", name: "다크존 동부", points: "860,40 985,40 985,270 860,270", label: [922, 155], darkZone: true },
  { en: "Roosevelt Island", name: "루스벨트 섬", points: "20,160 125,145 140,265 70,295 30,260", label: [80, 220] },
  { en: "Foggy Bottom", name: "포기 보텀", points: "150,135 330,135 330,285 200,285", label: [250, 210] },
  { en: "Constitution Hall", name: "컨스티튜션 홀", points: "340,135 400,135 400,145 440,145 440,345 340,345", label: [390, 245] },
  { en: "White House", name: "백악관", points: "450,145 560,145 560,285 450,285", label: [505, 215] },
  { en: "Federal Triangle", name: "페더럴 트라이앵글", points: "450,295 570,295 570,280 850,280 850,345 450,345", label: [650, 315] },
  { en: "West Potomac Park", name: "웨스트 포토맥 공원", points: "200,295 330,295 330,355 440,355 440,440 230,440", label: [325, 398] },
  { en: "East Mall", name: "이스트 몰", points: "450,355 780,355 780,425 450,425", label: [615, 390] },
  { en: "Capitol Hill", name: "캐피톨 힐", points: "860,280 985,280 985,490 790,490 790,355 860,355", label: [888, 415] },
  { en: "Southwest", name: "사우스웨스트", points: "450,435 780,435 780,490 450,490", label: [615, 463] },
  { en: "DZ South", name: "다크존 남부", points: "560,500 860,500 860,555 560,555", label: [710, 528], darkZone: true },
];

export const MISSION_NAMES: Record<string, string> = {
  "Roosevelt Island": "루스벨트 섬",
  "Capitol Building": "국회의사당",
  "District Union Arena": "디스트릭트 유니언 아레나",
  "Tidal Basin": "타이들 베이슨",
  "Grand Washington Hotel": "그랜드 워싱턴 호텔",
  "Jefferson Trade Center": "제퍼슨 무역 센터",
  "ViewPoint Museum": "뷰포인트 박물관",
  "American History Museum": "미국 역사 박물관",
  "Air & Space Museum": "항공우주 박물관",
  "Lincoln Memorial": "링컨 기념관",
  "Bank Headquarters": "은행 본부",
  "DCD Headquarters": "DCD 본부",
  "Space Administration HQ": "우주국 본부",
  "Jefferson Plaza": "제퍼슨 플라자",
  "Federal Emergency Bunker": "연방 비상 벙커",
  "Potomac Event Center": "포토맥 이벤트 센터",
  "Manning National Zoo": "매닝 국립 동물원",
  "Camp White Oak": "캠프 화이트 오크",
  "The Pentagon": "펜타곤",
  "DARPA Research Labs": "DARPA 연구소",
  "National Bond Armory": "국채 무기고",
  "Nelson Theatre Hostages": "넬슨 극장 인질",
  Aquarium: "수족관",
  "NSA Security Alert": "NSA 보안 경보",
  Embassy: "대사관",
  "Marina Supply Route": "마리나 보급로",
  "Tens Nightclub": "텐스 나이트클럽",
  "Detention Center Rescue": "구금 센터 구출",
  "Capital Globe Anomaly": "캐피털 글로브 이상 현상",
  "Conspiracy Zone Hideout": "음모 구역 은신처",
  "Library of Congress Retrieval": "의회 도서관 회수",
  "The Georgetown Dead Zone": "조지타운 데드 존",
  "Liberty Island": "리버티 섬",
  "Pathway Park": "패스웨이 공원",
  "Stranded Tanker": "좌초된 유조선",
  "Wall Street": "월 스트리트",
};

const LOOT_NAMES: Record<string, string> = {
  mask: "마스크",
  masks: "마스크",
  backpack: "배낭",
  backpacks: "배낭",
  chest: "조끼",
  chests: "조끼",
  "chest piece": "조끼",
  gloves: "장갑",
  holster: "권총집",
  holsters: "권총집",
  kneepads: "무릎보호대",
  "assault rifle": "돌격소총",
  "assault rifles": "돌격소총",
  smg: "기관단총",
  smgs: "기관단총",
  "submachine guns": "기관단총",
  lmg: "경기관총",
  lmgs: "경기관총",
  "light machine guns": "경기관총",
  rifle: "소총",
  rifles: "소총",
  mmr: "지정사수소총",
  mmrs: "지정사수소총",
  "marksman rifles": "지정사수소총",
  shotgun: "산탄총",
  shotguns: "산탄총",
  pistol: "권총",
  pistols: "권총",
  mods: "개조 부품",
  "gear mods": "보호장구 개조 부품",
  "skill mods": "스킬 개조 부품",
  "weapon attachments": "무기 부착물",
  "marksman rifle": "지정사수소총",
  "gear mod": "보호장구 개조 부품",
  "skill mod": "스킬 개조 부품",
  "skill attachment": "스킬 부착물",
  // 출처마다 표기가 조금 다른 브랜드
  "alps summit armaments": "알프스 정상 군수산업",
  "china light industries corporation": "차이나 경공업",
  "zwiadowka sp.z o.o": "즈비아도프카 Sp. z o.o.",
};

const normalize = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\.$/, "");

const lootLookup = new Map<string, string>([
  ...Object.entries(LOOT_NAMES),
  ...[...BRANDS, ...GEAR_SETS].map((item) => [normalize(item.en), item.name] as [string, string]),
]);

/** 영문 타겟 이름을 한글로. 표에 없으면 null (화면에서는 영문 그대로 보여준다) */
export function lootNameKo(en: string): string | null {
  return lootLookup.get(normalize(en)) ?? null;
}
