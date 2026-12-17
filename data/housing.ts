export interface EligibilityGroup {
  id: string;
  name: string;
  target: string;
  incomeLimit: string;
  assetLimit: string;
  maxStay: string;
  highlights: string[];
}

export interface PreparationSection {
  title: string;
  items: string[];
}

export interface ApplyStep {
  step: number;
  title: string;
  summary: string;
  details: string[];
}

export interface RegionalListing {
  id: string;
  agency: "LH" | "SH" | "GH";
  region: "서울" | "경기";
  title: string;
  status: "접수예정" | "진행중" | "심사중" | "정기마감";
  schedule: string;
  target: string;
  note: string;
  url: string;
}

export interface PortalLink {
  name: string;
  agency: string;
  description: string;
  url: string;
}

export const HOUSING_OVERVIEW = {
  summary:
    "행복주택은 대학생·청년·신혼부부 등 젊은 계층과 주거약자의 주거 안정을 위해 직주근접이 가능한 도심·역세권 등에 주변 시세의 60~80% 수준 임대료로 공급하는 공공임대주택입니다.",
  keyPoints: [
    { label: "임대료 수준", value: "주변 시세의 60~80%" },
    { label: "갱신 주기", value: "2년 단위 재계약" },
    { label: "청약통장", value: "입주 전까지 가입 필수" },
    { label: "기준 연도", value: "2026년 소득·자산 기준" },
  ],
};

export const ELIGIBILITY_GROUPS: EligibilityGroup[] = [
  {
    id: "youth",
    name: "청년 계층",
    target: "만 19세~39세 미혼 무주택자 (또는 소득업무 종사 5년 이내 사회초년생 등)",
    incomeLimit: "1인 가구 월 4,576,036원 이하(120%) / 2인 가구 월 6,452,897원 이하(110%)",
    assetLimit: "총자산 2억 5,100만 원 이하 · 자동차 4,542만 원 이하",
    maxStay: "최장 10년 (2년 단위 갱신)",
    highlights: [
      "본인 기준 무주택자면 신청 가능 (부모님 주택 소유 여부와 무관)",
      "주택청약종합저축 가입 사실 증명 필요 (당첨 시 계좌 유지)",
    ],
  },
  {
    id: "newlywed",
    name: "신혼부부 · 예비신혼부부 · 한부모",
    target: "혼인 7년 이내 또는 만 6세 이하 자녀 둔 무주택세대구성원 (예비신혼부부 포함)",
    incomeLimit: "외벌이 100% (3인 8,168,429원 / 4인 8,802,202원) · 맞벌이 120% 이하",
    assetLimit: "세대 총자산 3억 4,500만 원 이하 · 자동차 4,542만 원 이하",
    maxStay: "무자녀 10년 / 자녀 1명 이상 최장 14년",
    highlights: [
      "신청자·배우자 포함 세대원 전원이 무주택자여야 함",
      "예비신혼부부는 입주 전까지 혼인관계증명서 제출 필수",
    ],
  },
  {
    id: "student",
    name: "대학생 계층",
    target: "대학 재학·입학·복학 예정인 미혼 무주택자 (취업준비생 포함)",
    incomeLimit: "본인·부모 합산 월평균 소득 100% 이하 (1·2인가구 가산 적용)",
    assetLimit: "본인 총자산 기준 충족 및 자동차 미소유 원칙",
    maxStay: "최장 6년 (졸업 후 청년 계층 전환 가능)",
    highlights: [
      "청약통장 미가입자도 신청 가능한 공고가 많으나 공고문 확인 필수",
      "해당 대학 소재지 또는 연접 지역 기준 우선공급 여부 확인",
    ],
  },
];

export const PREPARATION_CHECKLIST: PreparationSection[] = [
  {
    title: "필수 준비물 (신청 전 미리 챙길 것)",
    items: [
      "주택청약종합저축 가입 및 납입 내역 (공고일 기준 가입 여부 확인)",
      "공동인증서 · 금융인증서 또는 간편인증(카카오·PASS 등) 준비",
      "본인 및 세대원 소득 확인 (건강보험 보수월액, 국세청 소득금액증명)",
      "보유 자산·자동차 기준가액 점검 (보험개발원 차량기준가액 조회)",
      "우선공급·가점 항목 증빙 (해당 지역 거주기간, 청약납입횟수 등)",
    ],
  },
  {
    title: "서류제출 대상자 선정 시 준비 서류",
    items: [
      "주민등록등본 · 초본 (주소 변동 이력 포함)",
      "가족관계증명서 (상세) 및 혼인관계증명서 (해당 시)",
      "재직증명서 · 건강보험자격득실확인서 · 급여명세서 등 소득 증빙",
      "무주택 확인 및 금융정보 등 제공 동의서 (온라인/서면)",
      "우선공급·가점 증빙 서류 (재학증명서, 수급자증명서 등 해당자)",
    ],
  },
];

export const IMPORTANT_NOTICES: { title: string; detail: string }[] = [
  {
    title: "중복 청약 금지",
    detail:
      "동일 공고(또는 동일 기간 모집) 내 여러 단지나 여러 계층에 중복 신청하면 모두 무효 처리됩니다. 경쟁률·입지·배점을 따져 1곳만 신중히 선택하세요.",
  },
  {
    title: "예비입주자 모집의 대기 기간",
    detail:
      "정기/수시 공고 중 상당수는 기존 입주자 퇴거 시 입주하는 '예비입주자' 모집입니다. 예비번호를 받더라도 실제 입주까지 수개월 이상 걸릴 수 있습니다.",
  },
  {
    title: "자동차 가액 예외 없음",
    detail:
      "2026년 기준 자동차 가액(4,542만 원 이하)은 지분 소유라도 전체 차량 가액 기준으로 산정되는 경우가 많아 공고문 세부 기준을 꼭 확인해야 합니다.",
  },
  {
    title: "보증금·월세 상호전환 & 대출",
    detail:
      "입주 후 보증금을 높여 월세를 줄이거나 반대로 조절하는 전환 제도가 있습니다. 중소기업청년·버팀목 전세자금대출 등과 연계할 수 있는지 은행에 사전 확인하세요.",
  },
];

export const APPLY_STEPS: ApplyStep[] = [
  {
    step: 1,
    title: "모집공고 확인 및 자격 자가진단",
    summary: "LH 청약플러스·SH·GH 홈페이지에서 서울/경기 공고문 PDF 확인",
    details: [
      "공급 위치, 전용면적, 보증금·월세, 모집 호수(신규/예비) 확인",
      "내 계층(청년/신혼부부/대학생) 소득·자산·청약통장 기준 충족 여부 점검",
    ],
  },
  {
    step: 2,
    title: "인터넷 · 모바일 청약 접수",
    summary: "접수 기간 내 온라인 신청 (원칙적으로 현장 접수 불가)",
    details: [
      "LH 청약플러스 / SH인터넷청약 / GH 주택청약센터 로그인",
      "단지 · 공급형 · 계층 선택 후 서약서 동의 및 신청 완료 (접수증 저장)",
    ],
  },
  {
    step: 3,
    title: "서류제출 대상자 발표",
    summary: "모집 호수의 일정 배수(예: 2~3배수)로 1차 대상자 발표",
    details: [
      "문자/알림 또는 청약 사이트 '당첨/서류대상 조회'에서 확인",
      "대상자에 선정되었다고 최종 당첨이 아니므로 기한 내 서류 제출 필수",
    ],
  },
  {
    step: 4,
    title: "자격 검증 서류 제출",
    summary: "등기우편 또는 온라인 서류 제출 (공고문 안내 방식 준수)",
    details: [
      "등본·초본·가족관계증명서·소득/재직 서류를 공고일 이후 발급분으로 제출",
      "기한 내 미제출 시 탈락 처리되므로 마감일 최소 2일 전 발송 권장",
    ],
  },
  {
    step: 5,
    title: "소득·자산 조회 및 최종 당첨자 발표",
    summary: "사회보장정보시스템 검증 후 동·호수 또는 예비순번 확정",
    details: [
      "자산·소득 소명 요청이 오면 기한 내 소명 자료 제출",
      "최종 당첨자(또는 예비입주자 순번) 발표 확인",
    ],
  },
  {
    step: 6,
    title: "계약 체결 및 입주",
    summary: "계약금 납부 후 잔금·대출 실행 및 열쇠 수령",
    details: [
      "전자계약 또는 현장 계약 체결 (보통 보증금의 5~10% 계약금 납부)",
      "입주 지정 기간 내 잔금 납부, 전입신고 및 확정일자 받기",
    ],
  },
];

export const SEOUL_GYEONGGI_LISTINGS: RegionalListing[] = [
  {
    id: "lh-gwacheon-juam-c2",
    agency: "LH",
    region: "경기",
    title: "과천주암 C2블록 신혼희망타운 (행복주택)",
    status: "접수예정",
    schedule: "2026.12.28 ~ 12.30 접수 예정",
    target: "신혼부부 · 예비신혼부부 · 한부모가족",
    note: "과천주암 지구 신혼희망타운 내 행복주택 공급 공고",
    url: "https://apply.lh.or.kr",
  },
  {
    id: "lh-bucheon-gyeonggi",
    agency: "LH",
    region: "경기",
    title: "부천시 등 경기권 행복주택 예비입주자 모집",
    status: "진행중",
    schedule: "2026년 12월 중순 기준 공고·정정 진행",
    target: "대학생 · 청년 · 신혼부부 · 고령자 등",
    note: "LH 청약플러스 임대주택 공고문에서 경기도 필터로 단지별 일정 확인",
    url: "https://apply.lh.or.kr",
  },
  {
    id: "lh-seoul-gajwa-hwigyeong",
    agency: "LH",
    region: "서울",
    title: "서울가좌 · 휘경 · 번동3 행복주택 예비입주자",
    status: "진행중",
    schedule: "2026년 12월 연말 예비입주자 후속/정례 일정",
    target: "대학생 · 청년 · 신혼부부 · 고령자 등",
    note: "12월 분기 통합정례모집(3·6·9·12월) 및 단지별 정정공고 수시 확인",
    url: "https://apply.lh.or.kr",
  },
  {
    id: "gh-gyeonggi-2026h2",
    agency: "GH",
    region: "경기",
    title: "2026년 하반기 경기행복주택 예비입주자 통합모집 (24개 단지 약 970호)",
    status: "심사중",
    schedule: "10월 말 접수 마감 · 12월 현재 서류 심사 중",
    target: "청년 · 신혼부부 · 대학생 등",
    note: "12월 현재 GH는 장기전세·매입임대 예비입주자 모집 중심으로 공고 진행",
    url: "https://apply.gh.or.kr",
  },
  {
    id: "sh-seoul-2026",
    agency: "SH",
    region: "서울",
    title: "SH 서울주택도시개발공사 2026년 1·2차 행복주택",
    status: "정기마감",
    schedule: "1차 12월 입주 / 2차 2027.01.29 당첨자 발표 예정",
    target: "청년 · 신혼부부 · 대학생 등",
    note: "12월 현재 신규 행복주택 정기모집은 없으며 자립준비청년 매입임대·잔여세대 위주 공고",
    url: "https://www.i-sh.co.kr",
  },
];

export const PORTAL_LINKS: PortalLink[] = [
  {
    name: "LH 청약플러스",
    agency: "한국토지주택공사",
    description: "서울·경기 전역 LH 행복주택, 신혼희망타운, 통합정례모집 공고 확인",
    url: "https://apply.lh.or.kr",
  },
  {
    name: "SH 인터넷청약",
    agency: "서울주택도시개발공사",
    description: "서울시 SH 행복주택 정기모집 및 잔여세대 공고 확인",
    url: "https://www.i-sh.co.kr",
  },
  {
    name: "서울주거포털",
    agency: "서울특별시",
    description: "서울시 공공임대·청년월세·주거지원 통합 공고 확인",
    url: "https://housing.seoul.go.kr",
  },
  {
    name: "GH 주택청약센터",
    agency: "경기주택도시공사",
    description: "경기도 경기행복주택 및 도내 공공임대 공고 확인",
    url: "https://apply.gh.or.kr",
  },
];
