export interface FukuokaSettlementTarget {
  name: string;
  totalShare: number;
  paidAmount: number;
  remainingAmount: number;
  status: "완료" | "대기";
}

export const FUKUOKA_SETTLEMENT_OVERVIEW = {
  totalExpense: 1153317,
  confirmedExpense: 1153317,
  unconfirmedExpense: 0,
  totalPaid: 1153276,
  totalRemaining: 41,
};

export const FUKUOKA_SETTLEMENT_TARGETS: FukuokaSettlementTarget[] = [
  {
    name: "이슬",
    totalShare: 384438,
    paidAmount: 384438,
    remainingAmount: 0,
    status: "완료",
  },
  {
    name: "전병현",
    totalShare: 384438,
    paidAmount: 384438,
    remainingAmount: 0,
    status: "완료",
  },
  {
    name: "최윤규",
    totalShare: 384441,
    paidAmount: 384400,
    remainingAmount: 41,
    status: "완료",
  },
];

export interface ExpenseRecordRow {
  category: string;
  merchant: string;
  currency: "KRW" | "JPY";
  amount: number;
  exchangeRate: number | null;
  confirmedKrw: number | null;
  status: "확정" | "미확정";
  calculatedKrw: number;
  shares: {
    이슬: number;
    전병현: number;
    최윤규: number;
  };
}

export const FUKUOKA_EXPENSE_RECORDS: ExpenseRecordRow[] = [
  {
    category: "숙박",
    merchant: "에어비앤비",
    currency: "KRW",
    amount: 257911,
    exchangeRate: null,
    confirmedKrw: null,
    status: "확정",
    calculatedKrw: 257911,
    shares: { 이슬: 85970, 전병현: 85970, 최윤규: 85971 },
  },
  {
    category: "숙박/식사",
    merchant: "료칸 야마노유",
    currency: "KRW",
    amount: 560661,
    exchangeRate: null,
    confirmedKrw: null,
    status: "확정",
    calculatedKrw: 560661,
    shares: { 이슬: 186887, 전병현: 186887, 최윤규: 186887 },
  },
  {
    category: "숙박",
    merchant: "Grad Residence",
    currency: "KRW",
    amount: 114844,
    exchangeRate: null,
    confirmedKrw: null,
    status: "확정",
    calculatedKrw: 114844,
    shares: { 이슬: 38281, 전병현: 38281, 최윤규: 38282 },
  },
  {
    category: "교통비",
    merchant: "구로카와 고속버스",
    currency: "KRW",
    amount: 219901,
    exchangeRate: null,
    confirmedKrw: null,
    status: "확정",
    calculatedKrw: 219901,
    shares: { 이슬: 73300, 전병현: 73300, 최윤규: 73301 },
  },
];

export const JAPAN_SETTLEMENT_MEMBERS = ["슬", "병현", "윤규"] as const;

export type SettlementMember = (typeof JAPAN_SETTLEMENT_MEMBERS)[number];

export interface JapanFundRow {
  label: string;
  amounts: Record<SettlementMember, number | null>;
}

export const JAPAN_FUND_ROWS: JapanFundRow[] = [
  {
    label: "10/24 공금",
    amounts: { 슬: 15000, 병현: 15000, 윤규: 15000 },
  },
  {
    label: "10/25 공금",
    amounts: { 슬: null, 병현: 5000, 윤규: 10000 },
  },
  {
    label: "10/26 공금",
    amounts: { 슬: null, 병현: 21000, 윤규: 3000 },
  },
];

export const JAPAN_FUND_SUMMARY = {
  sum: { 슬: 15000, 병현: 41000, 윤규: 28000 } satisfies Record<SettlementMember, number>,
  total: 84000,
  each: { 슬: 28000, 병현: 28000, 윤규: 28000 } satisfies Record<SettlementMember, number>,
  // 양수(+): 더 내야 하는 금액 / 음수(-): 돌려받아야 하는 금액
  diff: { 슬: 13000, 병현: -13000, 윤규: 0 } satisfies Record<SettlementMember, number>,
};

export interface KoreaExpenseRow {
  item: string;
  detail: string;
  amount: number;
}

export const KOREA_EXPENSE_ROWS: KoreaExpenseRow[] = [
  { item: "배민마트", detail: "음료/고기/김치", amount: 29980 },
  { item: "편의점", detail: "술", amount: 18600 },
];

export const KOREA_EXPENSE_SUMMARY = {
  sum: 48580,
  each: 48580 / 3,
};

export interface FukuokaRestaurant {
  no: number;
  name: string;
  description: string[];
  mapUrl: string;
}

export const FUKUOKA_RESTAURANTS: FukuokaRestaurant[] = [
  {
    no: 1,
    name: "스미게키죠 무사시자 (炭劇場 むさし座)",
    description: [
      "원시 화로구이의 인기 이자카야",
      "30분간 화로에 구운 생선구이 추천, 야키토리도 수준급",
      "현장방문예약 및 전화예약만 가능",
    ],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=炭劇場+むさし座+福岡",
  },
  {
    no: 2,
    name: "야키니쿠 스도 하루요시 (焼肉すどう 春吉)",
    description: [
      "후쿠오카 랭킹 1등 야키니쿠집",
      "샤토브리앙 샌드위치가 일품",
      "코스 예약제",
    ],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=焼肉すどう+春吉",
  },
  {
    no: 3,
    name: "돈카츠 와카바 하카타역점 (とんかつ わか葉)",
    description: [
      "사르르 녹는 저온조리 돈카츠",
      "소스가 밥도둑이어서 카츠동으로 추천",
    ],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=とんかつ+わか葉+博多駅",
  },
  {
    no: 4,
    name: "멘야 카네토라 텐진 본점 (麺や兼虎 天神本店)",
    description: [
      "쫀득한 면발 찍어먹는 츠케멘",
      "매운맛 조절 가능해서 추천",
    ],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=麺や兼虎+天神本店",
  },
  {
    no: 5,
    name: "하카타 고마사바야 (博多ごまさば屋)",
    description: ["신선한 고등어회를 참깨 소스에 버무린 후쿠오카 명물요리"],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=博多ごまさば屋",
  },
];
