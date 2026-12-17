import type { Article } from "../types";

/** React 탭: 스타일링과 성능 · 테스트와 빌드 */
export const REACT_STYLE_TEST_ARTICLES: Record<string, Article> = {
  "Tailwind CSS": {
    summary: "Tailwind CSS는 별도의 CSS 파일을 열어 디자인 코드를 쓰지 않고, HTML이나 React 코드의 className 안에 미리 만들어진 짧은 스타일 이름(`flex`, `p-4` 등)을 조립해서 화면을 꾸미는 도구다. 실제로 코드에서 쓴 스타일만 골라서 최종 CSS 파일을 만들어 주기 때문에 결과물이 가볍다.",
    level: "기초",
    tags: ["CSS", "Tailwind"],
    updated: "2026-12-10",
    analogy: "가구를 만들 때 매번 나무를 톱으로 자르고 색을 칠하는 대신, 규격이 딱 정해진 레고 블록을 끼워 맞추는 것과 같다. '파란색 4cm 블록', '여백 16px 블록'처럼 이미 준비된 조각을 조합하므로 누가 만들어도 디자인 간격과 색이 들쑥날쑥하지 않고 일정하게 맞는다.",
    why: "보통 CSS를 따로 작성하면 버튼 하나 꾸밀 때마다 '이 클래스 이름을 뭘로 짓지?' 고민하게 되고, 나중에 버튼을 지워도 CSS 파일에 옛날 코드가 남아 파일이 계속 커진다. 또한 팀원마다 여백을 15px, 16px처럼 제각각 쓰기 쉬운데, Tailwind는 정해진 규칙의 클래스만 골라 쓰게 해서 이런 혼란과 CSS 파일 비대화를 막아 준다.",
    flow: [
      { title: "설치하기", desc: "프로젝트에 Tailwind CSS 패키지를 설치한다." },
      { title: "스타일 불러오기", desc: "전역 CSS 파일 맨 위에 @import \"tailwindcss\"; 한 줄을 넣어 기능을 켠다." },
      { title: "우리 팀 기준 정하기", desc: "v4 버전부터는 CSS 파일 안의 @theme 블록에 브랜드 색이나 글꼴 같은 기준값을 적어 둔다." },
      { title: "코드에 바로 조립하기", desc: "컴포넌트의 className에 flex(가로 배치), p-4(안쪽 여백), hover:bg-gray-50(마우스 올렸을 때 배경색)처럼 원하는 스타일 이름을 이어 적는다." },
      { title: "필요한 것만 묶기", desc: "빌드할 때 도구가 전체 코드를 훑어서 실제로 사용한 클래스만 뽑아 최종 CSS 파일로 만들어 준다." },
    ],
    flowNote: "Tailwind는 코드를 글자 그대로 훑어서 어떤 스타일이 쓰였는지 찾는다. 그래서 `text-${color}-500`처럼 변수로 클래스 이름을 쪼개서 조립하면 도구가 찾지 못해 스타일이 빠지므로, 반드시 완성된 이름 전체를 그대로 적어야 한다.",
    concepts: [
      { term: "유틸리티 클래스", desc: "p-4(안쪽 여백), text-center(가운데 정렬)처럼 딱 한 가지 스타일 역할만 하는 짧은 클래스 이름이다." },
      { term: "상태·화면 크기 접두사", desc: "hover:(마우스 올릴 때), md:(태블릿 이상 화면), dark:(다크 모드)처럼 조건을 앞에 붙여 상황에 맞게 스타일을 바꾼다." },
      { term: "@theme", desc: "Tailwind v4에서 우리 서비스만의 대표 색상이나 글꼴을 CSS 파일 안에 직접 등록해 두는 영역이다." },
      { term: "대괄호 임의 값", desc: "미리 정해진 크기에 없는 237px 같은 정확한 수치가 필요할 때 w-[237px]처럼 대괄호 안에 직접 써서 바로 적용한다." },
    ],
    code: [
      {
        file: "globals.css",
        lang: "CSS",
        code: `@import "tailwindcss";

@theme {
  --color-brand: oklch(0.62 0.19 255);     /* bg-brand, text-brand */
  --font-sans: "Pretendard", sans-serif;
  --breakpoint-3xl: 1920px;                 /* 3xl: 변형 */
}

/* 반복되는 조합은 컴포넌트로 빼는 것이 먼저, 꼭 필요할 때만 @apply */
@layer components {
  .btn { @apply rounded-lg px-4 py-2 font-medium; }
}

/* Button.tsx
import clsx from "clsx";
export function Button({ variant = "primary", className, ...p }) {
  return (
    <button
      className={clsx(
        "rounded-lg px-4 py-2 text-sm font-medium transition-colors",
        variant === "primary" && "bg-brand text-white hover:bg-brand/90",
        variant === "ghost" && "text-gray-700 hover:bg-gray-100 dark:text-gray-200",
        className,
      )}
      {...p}
    />
  );
}
*/`,
      },
    ],
    points: [
      "조건에 따라 스타일을 바꿀 때는 문자열을 조각내지 말고, 완성된 클래스 이름 전체를 clsx 같은 도구로 골라 넣는다.",
      "같은 클래스 묶음이 너무 길고 여러 곳에서 반복된다면 @apply로 CSS에 숨기기보다 React 버튼 컴포넌트로 빼는 편이 관리하기 쉽다.",
      "기본 버튼 스타일 위에 바깥에서 전달받은 className을 덮어쓸 때 스타일이 충돌하면 tailwind-merge(twMerge)를 써서 뒤쪽 클래스가 깔끔하게 이기게 만든다.",
    ],
    qa: [
      { q: "Tailwind의 장단점은?", a: "가장 큰 장점은 클래스 이름을 지으려고 고민할 필요가 없고, 실제로 쓴 스타일만 CSS로 만들어져 용량이 작으며, 정해진 색상·여백 기준 덕분에 여러 명이 작업해도 화면 통일감이 살아난다는 점입니다. 반대로 HTML 태그 안에 클래스가 길게 늘어져 처음엔 코드가 복잡해 보일 수 있고 이름을 익히는 시간이 필요한데, 반복되는 UI를 작은 React 컴포넌트로 나누면 코드가 훨씬 깔끔해집니다." },
    ],
    related: ["반응형", "CSS Flexbox와 Grid", "접근성"],
  },

  "접근성": {
    summary: "웹 접근성(줄여서 a11y)은 눈이 잘 안 보이거나, 마우스를 못 쓰고 키보드나 화면 읽기 프로그램(스크린 리더)을 쓰는 사람까지 누구나 불편함 없이 웹 서비스를 이용하게 만드는 기준이다. 알맞은 HTML 태그 선택, 키보드 조작 지원, 충분한 글자 색 대비가 기본이다.",
    level: "중급",
    tags: ["접근성", "HTML", "UX"],
    updated: "2026-12-10",
    analogy: "건물 입구의 경사로와 엘리베이터 점자 버튼과 같다. 휠체어나 시각장애인을 위해 만든 시설이지만, 유모차를 끄는 부모나 무거운 캐리어를 든 여행객, 양손에 짐을 든 사람 모두에게 훨씬 편한 환경이 된다. 웹사이트에서도 키보드 조작과 명확한 안내는 모든 사용자의 편의를 높인다.",
    why: "단순히 div 태그로 버튼을 만들면 마우스로는 눌리지만 키보드 Tab 키로는 이동조차 안 되고, 아이콘만 있는 닫기 버튼에 설명이 없으면 화면 읽기 프로그램 사용자는 그게 무슨 버튼인지 알 수 없다. 또한 연한 회색 글씨는 밝은 햇빛 아래 스마트폰에서 일반 사용자도 읽기 힘들며, 공공·금융 서비스에서는 법적으로도 꼭 지켜야 하는 필수 기준이다.",
    flow: [
      { title: "알맞은 태그 쓰기", desc: "버튼은 button, 이동은 a, 입력 설명은 label처럼 역할에 맞는 HTML(시맨틱) 태그를 사용한다." },
      { title: "키보드만으로 움직이기", desc: "Tab 키로 모든 버튼과 입력창에 순서대로 닿고, Enter나 Space로 누르며, Esc로 창을 닫을 수 있게 만든다." },
      { title: "현재 위치 보여 주기", desc: "키보드로 이동할 때 지금 어디에 있는지 테두리(포커스 링)가 잘 보이게 두고, 팝업창을 열면 초점이 창 안으로 들어가게 관리한다." },
      { title: "눈과 귀로 잘 구분되게", desc: "글자와 배경의 색 대비를 뚜렷하게(4.5:1 이상) 맞추고, 빨간색 같은 색깔만으로 오류를 알리지 않으며, 사진에는 설명 글(alt)을 적는다." },
      { title: "직접 확인하기", desc: "axe나 Lighthouse 같은 자동 검사 도구를 돌린 뒤, 마우스를 떼고 직접 키보드만으로 화면 끝까지 써 보며 점검한다." },
    ],
    flowNote: "자동 검사 프로그램이 잡아내는 접근성 문제는 전체의 약 30~40%뿐이다. 나머지 많은 문제는 개발자가 마우스 없이 키보드만 눌러 보거나 화면 읽기 프로그램을 켜 보고 직접 확인해야 찾을 수 있다.",
    concepts: [
      { term: "WCAG", desc: "웹 접근성을 평가하는 국제 표준 안내서로, 사용자가 내용을 보고·조작하고·이해하는 데 문제가 없도록 기준을 정해 둔 것이다." },
      { term: "ARIA", desc: "HTML 태그만으로 '이 버튼이 메뉴를 펼치는 버튼인지' 설명하기 부족할 때, role이나 aria-label 같은 꼬리표를 붙여 화면 읽기 프로그램에 뜻을 알려 주는 속성이다." },
      { term: "포커스 트랩", desc: "모달(팝업) 창이 떠 있는 동안 Tab 키를 눌렀을 때 커서가 뒤쪽 가려진 화면으로 빠져나가지 않고 팝업 안에서만 돌게 가두는 장치다." },
      { term: "aria-live", desc: "'저장되었습니다' 같은 안내 문구가 화면에 갑자기 떴을 때, 화면 읽기 프로그램이 이를 알아채고 사용자에게 바로 읽어 주도록 표시하는 속성이다." },
    ],
    code: [
      {
        file: "Dialog.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useRef } from "react";

// 네이티브 <dialog>는 포커스 트랩·Esc 닫기·배경 비활성화를 기본 제공한다
export function ConfirmDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="dlg-title">
      <h2 id="dlg-title">삭제할까요?</h2>
      <p>삭제한 글은 복구할 수 없습니다.</p>
      <button onClick={onClose} autoFocus>취소</button>
      <button onClick={onClose}>삭제</button>
    </dialog>
  );
}

// 아이콘 버튼에는 이름을
export const CloseButton = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} aria-label="닫기"><svg aria-hidden="true">{/* x */}</svg></button>
);

// 아코디언 상태 전달
// <button aria-expanded={open} aria-controls="faq-1">질문</button>
// <div id="faq-1" hidden={!open}>답변</div>

// 동적 알림
// <p role="status" aria-live="polite">{saved && "저장되었습니다."}</p>`,
      },
    ],
    points: [
      "포커스 테두리가 안 예쁘다고 `outline: none`으로 그냥 지워 버리면 키보드 사용자는 지금 어디에 있는지 길을 잃는다. 지울 때는 키보드 탐색 시에만 보이는 `focus-visible` 스타일을 꼭 대신 넣어 준다.",
      "모달 창이나 드롭다운 메뉴는 키보드 이동과 바깥 클릭 처리를 직접 다 구현하기 까다로우므로, HTML 기본 `<dialog>` 태그나 Radix UI·React Aria처럼 접근성이 이미 검증된 도구를 쓰는 것이 안전하다.",
      "`eslint-plugin-jsx-a11y` 같은 검사 도구를 켜 두면 alt 누락이나 잘못된 태그 사용 같은 기초 실수를 코드 작성 중에 바로 잡아 준다.",
    ],
    qa: [
      { q: "웹 접근성을 높이기 위해 프론트엔드에서 하는 일은?", a: "먼저 div 대신 button·label·nav처럼 역할에 맞는 HTML 태그를 써서 브라우저와 보조 기기가 화면 구조를 이해하게 합니다. 그리고 마우스 없이 키보드만으로 모든 기능을 쓸 수 있도록 초점 이동과 팝업 안 포커스 가두기를 처리하며, 글자 색 대비를 높이고 이미지 설명(alt)과 필요한 ARIA 속성을 추가한 뒤, 자동 검사 도구와 키보드 직접 테스트로 마무리합니다." },
    ],
    related: ["HTML 시맨틱 태그", "Testing Library", "반응형"],
  },

  "반응형": {
    summary: "반응형 웹은 스마트폰, 태블릿, 큰 모니터처럼 서로 다른 화면 크기에 맞춰 하나의 웹사이트 코드가 자동으로 레이아웃을 재배치하게 만드는 기술이다. 보통 작은 모바일 화면을 먼저 기본으로 만들고, 화면이 넓어질 때마다 칸을 늘려 나가는 방식을 쓴다.",
    level: "기초",
    tags: ["CSS", "반응형", "모바일"],
    updated: "2026-12-10",
    analogy: "물은 어떤 모양의 그릇에 담느냐에 따라 자연스럽게 모양이 바뀐다. 좁은 컵에 넣으면 길쭉해지고 넓은 대접에 넣으면 넓게 퍼지듯, 웹사이트도 고정된 크기의 딱딱한 상자가 아니라 화면 크기에 맞춰 부드럽게 자리를 잡는 그릇으로 만드는 것이다.",
    why: "오늘날 웹 방문자의 절반 이상이 스마트폰으로 접속한다. 큰 모니터 기준으로만 화면을 만든 뒤 억지로 모바일에 끼워 맞추면 글자가 너무 작아지거나 화면이 옆으로 삐져나가 가로 스크롤이 생긴다. 반대로 작은 모바일 화면부터 먼저 정리하면 꼭 필요한 내용만 깔끔하게 담게 되고, 큰 화면에서는 여백과 옆 칸을 자연스럽게 추가할 수 있다.",
    flow: [
      { title: "화면 크기 알려 주기", desc: "HTML 문서 상단에 viewport 메타 태그를 넣어 모바일 브라우저가 화면을 실제 기기 폭에 맞게 그리도록 설정한다." },
      { title: "모바일 기본 틀 잡기", desc: "먼저 좁은 화면 기준으로 한 줄(1열)에 세로로 쌓이게 만들고, 손가락으로 누르기 편하게 버튼 크기를 44px 이상 넉넉히 잡는다." },
      { title: "화면 넓어지면 칸 나누기", desc: "화면 폭이 768px 이상처럼 일정 기준(브레이크포인트)을 넘어가면 @media 규칙으로 2열, 3열로 나란히 배치한다." },
      { title: "유연한 단위 쓰기", desc: "고정된 px 대신 %, fr, rem이나 화면 크기에 따라 글자 크기가 자연스럽게 커지는 clamp() 함수를 사용한다." },
      { title: "카드 자체 크기도 살피기", desc: "같은 카드라도 좁은 사이드바에 들어갈 때와 넓은 본문에 들어갈 때 모양을 바꾸고 싶다면, 전체 화면이 아니라 부모 박스 폭을 보는 컨테이너 쿼리를 쓴다." },
    ],
    flowNote: "Tailwind CSS에서 쓰는 `md:`, `lg:` 같은 접두사도 모바일 우선(min-width) 방식이다. 아무 접두사도 없는 기본 클래스가 모바일용이고, `md:`는 화면이 태블릿 크기 이상일 때 덮어씌우는 스타일이다.",
    concepts: [
      { term: "모바일 우선 (Mobile First)", desc: "가장 작은 스마트폰 화면 디자인을 기본으로 먼저 작성하고, 화면이 커질수록 필요한 레이아웃을 덧붙여 나가는 설계 방식이다." },
      { term: "clamp()", desc: "`clamp(최소, 기본, 최대)` 형태로, 화면이 아무리 작아지거나 커져도 글자나 여백이 지정한 범위 안에서만 부드럽게 변하게 막아 주는 CSS 함수다." },
      { term: "컨테이너 쿼리 (@container)", desc: "전체 모니터 창 크기가 아니라, 컴포넌트가 감싸진 바로 위 부모 박스의 너비에 따라 내부 배치를 바꾸는 기능이다." },
      { term: "반응형 이미지 (srcset/sizes)", desc: "작은 폰에는 가벼운 작은 사진을, 큰 화면에는 선명한 큰 사진을 브라우저가 알아서 골라 받도록 후보 목록을 주는 속성이다." },
    ],
    code: [
      {
        file: "responsive.css",
        lang: "CSS",
        code: `/* 모바일 우선 */
.page { display: grid; gap: 16px; padding: 16px; }

@media (min-width: 768px) {
  .page { grid-template-columns: 240px 1fr; padding: 24px; }
}
@media (min-width: 1280px) {
  .page { grid-template-columns: 240px 1fr 280px; }
}

/* 유동 타이포그래피 */
h1 { font-size: clamp(1.5rem, 1rem + 2vw, 2.5rem); }

/* 컨테이너 쿼리: 카드가 넓은 칸에 놓이면 가로 배치 */
.card-wrap { container-type: inline-size; }
.card { display: grid; gap: 8px; }
@container (min-width: 420px) {
  .card { grid-template-columns: 120px 1fr; }
}

/* Tailwind
<div class="grid gap-4 p-4 md:grid-cols-[240px_1fr] xl:grid-cols-[240px_1fr_280px]">
<div class="@container"><div class="grid @md:grid-cols-[120px_1fr]">…</div></div> */`,
      },
    ],
    points: [
      "화면이 바뀌는 기준점(브레이크포인트)은 '아이폰 가로 폭' 같은 특정 기기 크기에 맞추기보다, 실제 화면에서 글자나 카드가 어색하게 깨지기 시작하는 지점에 두는 것이 좋다.",
      "박스 너비를 `width: 800px`처럼 고정하지 말고, `width: 100%; max-width: 800px;`처럼 최대치만 제한해 작은 화면에서도 잘리지 않게 만든다.",
      "개발자 도구의 모바일 미리보기만 믿지 말고 실제 스마트폰에서도 눌러 보며 손가락 터치감과 주소창 높이에 따른 화면 변화를 확인한다.",
    ],
    qa: [
      { q: "모바일 퍼스트 방식의 장점은?", a: "작은 화면에서 가장 중요한 정보와 버튼부터 배치하게 되어 불필요한 요소를 덜어낼 수 있습니다. 또한 기본 코드가 가벼워서 모바일 로딩에 유리하고, 화면이 넓어질 때만 min-width 조건으로 칸을 추가하는 방향이라 기존 스타일을 복잡하게 지우고 덮어쓰는 일이 크게 줄어듭니다." },
    ],
    related: ["CSS Flexbox와 Grid", "Tailwind CSS", "이미지 최적화"],
  },

  "코드 스플리팅": {
    summary: "코드 스플리팅(Code Splitting)은 웹사이트의 모든 자바스크립트(JS) 코드를 거대한 파일 하나에 몰아넣지 않고, 여러 개의 작은 조각(청크)으로 나누어 사용자가 지금 보고 있는 화면에 꼭 필요한 코드만 먼저 내려받게 하는 기법이다.",
    level: "중급",
    tags: ["성능", "번들", "빌드"],
    updated: "2026-12-10",
    analogy: "100권짜리 백과사전 전집을 첫날 한꺼번에 택배로 다 받아서 쌓아 두는 대신, 오늘 읽을 1권만 먼저 받고 나머지 책은 실제로 펼쳐 볼 때 그때그때 배달받는 것과 같다. 당장 안 볼 책까지 들고 오느라 현관이 막힐 일이 없다.",
    why: "모든 페이지 코드를 한 파일에 다 묶어 두면, 메인 화면만 잠깐 보러 온 사람도 관리자 페이지, 복잡한 차트, 엑셀 내보내기 기능 코드까지 전부 다운로드하고 해석하느라 첫 화면이 늦게 뜬다. 특히 사양이 낮은 스마트폰이나 느린 네트워크에서는 첫 화면이 멈춘 것처럼 보이기 쉽다.",
    flow: [
      { title: "무거운 파일 찾기", desc: "번들 분석기(Bundle Analyzer)로 우리 앱의 최종 코드 중에서 어떤 라이브러리나 페이지가 용량을 많이 차지하는지 지도처럼 확인한다." },
      { title: "쪼갤 곳 고르기", desc: "페이지(라우트)별 화면이나, 버튼을 눌렀을 때만 열리는 무거운 모달·차트·에디터 같은 기능을 분리 대상으로 고른다." },
      { title: "동적 import로 나누기", desc: "평소 import 문 대신 import(\"./Heavy\") 문법을 쓰면 빌드 도구가 이 지점을 보고 별도 파일 조각으로 떼어 낸다." },
      { title: "기다리는 화면 보여 주기", desc: "나눈 코드가 네트워크로 내려오는 짧은 순간 동안 화면이 비지 않게 React의 Suspense나 next/dynamic의 로딩 표시를 띄운다." },
      { title: "미리 살짝 받아 두기", desc: "사용자가 곧 누를 것 같은 링크 위에 마우스를 올리거나 브라우저가 한가할 때 다음 페이지 조각을 미리 받아 두면 이동이 훨씬 빨라진다." },
    ],
    flowNote: "무조건 코드를 아주 자잘하게 많이 쪼갠다고 좋은 것은 아니다. 너무 작은 파일이 수십 개 생기면 오히려 서버에 파일을 달라고 요청하는 횟수가 늘어 느려질 수 있으므로, 페이지 단위나 무거운 기능 단위로 굵직하게 나누는 것이 효과적이다.",
    concepts: [
      { term: "청크 (Chunk)", desc: "원래 하나였던 큰 자바스크립트 묶음을 빌드 도구가 여러 개로 쪼개서 만든 각각의 작은 파일 조각을 뜻한다." },
      { term: "동적 import()", desc: "파일 맨 위에 고정으로 불러오는 대신, 코드가 실행되는 도중 진짜 필요할 때 파일을 불러오게 하는 자바스크립트 표준 문법이다." },
      { term: "트리 셰이킹 (Tree Shaking)", desc: "나무를 흔들어 마른 잎을 떨어뜨리듯, 외부 라이브러리에서 내가 실제로 쓰지 않는 나머지 기능 코드를 최종 파일에서 제거해 주는 최적화다." },
      { term: "next/dynamic", desc: "Next.js에서 특정 컴포넌트를 필요할 때만 따로 불러오고 싶을 때 쓰는 전용 도구로, 로딩 화면이나 서버 렌더링 제외(ssr: false) 설정이 편하다." },
    ],
    code: [
      {
        file: "split.tsx",
        lang: "TypeScript",
        code: `// 1) 라우트 단위 (React Router)
const router = createBrowserRouter([
  { path: "/", Component: Home },
  { path: "/admin", lazy: () => import("./routes/admin") },   // 관리자 코드는 따로
]);

// 2) 기능 단위: 버튼을 눌러야 필요한 무거운 라이브러리
async function exportExcel(rows: unknown[]) {
  const XLSX = await import("xlsx");                 // 클릭 시에만 다운로드
  const ws = XLSX.utils.json_to_sheet(rows);
  // ...
  return ws;
}

// 3) Next.js: 클라이언트 전용 무거운 컴포넌트
// "use client";
// import dynamic from "next/dynamic";
// const Editor = dynamic(() => import("./Editor"), { ssr: false, loading: () => <p>로딩…</p> });

// 4) 트리 셰이킹을 돕는 import
// ❌ import _ from "lodash";            // 전체 포함
// ✅ import debounce from "lodash-es/debounce";

import { createBrowserRouter } from "react-router";
declare function Home(): JSX.Element;
export { router, exportExcel };`,
      },
    ],
    points: [
      "무작정 쪼개기 전에 번들 분석 도구를 먼저 돌려 보고, 첫 화면에 필요 없는데 용량만 큰 덩어리부터 분리한다.",
      "달력, 차트, 텍스트 에디터, 엑셀 변환기처럼 덩치가 큰 라이브러리는 사용자가 해당 기능을 쓸 때만 불러오게 분리하면 효과가 매우 크다.",
      "라이브러리를 가져올 때는 전체를 한 번에 불러오기보다 필요한 함수만 따로 꺼내 오고(예: `lodash-es/debounce`), 쓰지 않는 코드가 자동으로 빠지는지(트리 셰이킹) 확인한다.",
    ],
    qa: [
      { q: "번들 크기를 줄이는 방법은?", a: "먼저 번들 분석 도구로 어떤 파일이 용량을 차지하는지 확인한 뒤, 페이지나 무거운 기능 단위로 동적 import를 적용해 첫 로딩에서 빼냅니다. 또한 필요한 함수만 골라 빠지는 최신 ESM 형태의 라이브러리나 가벼운 대체 도구를 쓰고, Next.js를 쓴다면 클라이언트 번들에 포함되지 않는 서버 컴포넌트를 적극 활용해 브라우저가 받을 자바스크립트 양을 줄입니다." },
    ],
    related: ["지연 로딩", "Vite와 Turbopack", "Web Vitals"],
  },

  "이미지 최적화": {
    summary: "이미지 최적화는 웹페이지에서 가장 용량을 많이 차지하는 사진과 그림을 화면 크기에 알맞게 줄이고, 용량이 적은 최신 파일 형식으로 바꾸며, 당장 안 보이는 아래쪽 이미지는 스크롤할 때 불러오도록 조절해 화면을 빠르게 띄우는 작업이다.",
    level: "중급",
    tags: ["성능", "이미지", "Next.js"],
    updated: "2026-12-10",
    analogy: "작은 탁상용 액자에 넣을 사진을 벽보 크기의 대형 포스터로 인화해서 가져온 뒤 억지로 접어 넣는 것을 상상해 보자. 보이는 건 작은 사진인데 무겁게 들고 오느라 힘만 든다. 액자 크기에 딱 맞게 인화해서 가져오는 것이 이미지 최적화다.",
    why: "카메라로 찍은 4000px짜리 수 MB 원본 사진을 스마트폰의 작은 360px 칸에 그대로 넣으면, 사용자는 작은 썸네일 하나 보려고 데이터와 로딩 시간을 엄청나게 낭비하게 된다. 게다가 이미지의 가로·세로 크기를 미리 적어 두지 않으면 사진이 뒤늦게 뜨면서 아래 있던 글과 버튼이 갑자기 아래로 밀려 잘못 누르는 사고가 생긴다.",
    flow: [
      { title: "알맞은 크기로 줄이기", desc: "화면에 보이는 크기의 1~2배 정도로 사진 해상도를 줄이고, 기기 화면 폭에 따라 다른 크기를 내려받게 srcset을 설정한다." },
      { title: "가벼운 형식 고르기", desc: "사진은 기존 JPEG보다 용량이 훨씬 작은 AVIF나 WebP 형식으로 바꾸고, 로고나 아이콘은 확대해도 안 깨지는 SVG를 쓴다." },
      { title: "빈 자리 미리 맡아 두기", desc: "img 태그에 width/height나 비율(aspect-ratio)을 적어, 사진이 오기 전에도 공간이 비워져 화면이 출렁거리지 않게 한다." },
      { title: "중요한 사진 먼저 받기", desc: "첫 화면 맨 위의 대표 사진은 가장 먼저(priority) 받게 하고, 스크롤해야 보이는 아래쪽 사진은 나중에(lazy) 받게 나눈다." },
      { title: "가까운 곳에서 빠르게 전달", desc: "사용자 가까운 지역 서버에서 사진을 보내 주는 CDN과 브라우저 저장(캐시)을 활용해 다음 방문 때도 바로 뜨게 만든다." },
    ],
    flowNote: "화면을 열자마자 바로 보이는 가장 큰 대표 이미지에까지 지연 로딩(`loading=\"lazy\"`)을 걸어 두면, 브라우저가 '나중에 받아도 되겠지' 하고 미루다가 오히려 첫 화면 표시 시간이 느려진다. 첫 화면의 핵심 이미지는 즉시 로딩해야 한다.",
    concepts: [
      { term: "srcset / sizes", desc: "작은 폰용 이미지와 큰 모니터용 이미지 주소를 여러 개 적어 두고, 브라우저가 현재 화면에 딱 맞는 파일을 스스로 골라 받게 하는 HTML 속성이다." },
      { term: "AVIF / WebP", desc: "기존 JPEG나 PNG보다 화질은 비슷하게 유지하면서 파일 용량을 크게 줄여 주는 최신 웹 이미지 형식이다." },
      { term: "fetchpriority", desc: "여러 파일이 동시에 내려올 때 '이 사진이 제일 중요하니(high) 먼저 받아 줘'라고 브라우저에 우선순위를 알려 주는 속성이다." },
      { term: "next/image", desc: "Next.js가 제공하는 이미지 컴포넌트로, 크기 조절·최신 형식 변환·지연 로딩·자리 확보를 개발자 대신 자동으로 해 준다." },
    ],
    code: [
      {
        file: "Hero.tsx",
        lang: "TypeScript",
        code: `import Image from "next/image";
import hero from "@/public/hero.jpg";          // 정적 import → width/height·blur 자동

export function Hero() {
  return (
    <>
      {/* LCP 이미지: 우선 로딩 */}
      <Image
        src={hero}
        alt="서울 야경"
        priority
        placeholder="blur"
        sizes="100vw"
        className="h-auto w-full"
      />

      {/* 카드 썸네일: 화면 밖은 자동 lazy, 화면 폭별 크기 힌트 */}
      <Image
        src="https://cdn.example.com/p/1.jpg"
        alt="상품 썸네일"
        width={400}
        height={300}
        sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
      />
    </>
  );
}

// 순수 HTML이라면
// <img src="/p-800.webp" srcset="/p-400.webp 400w, /p-800.webp 800w"
//      sizes="(min-width: 768px) 50vw, 100vw" width="800" height="600" loading="lazy" alt="…">

// next.config.ts: 외부 이미지 도메인 허용
// images: { remotePatterns: [{ protocol: "https", hostname: "cdn.example.com" }], formats: ["image/avif", "image/webp"] }`,
      },
    ],
    points: [
      "모든 이미지에는 가로·세로 크기나 비율을 미리 지정해 사진이 로딩되면서 화면이 덜컹거리는 현상(CLS)을 막는다.",
      "첫 화면에 크게 보이는 대표 이미지 하나만 우선 로딩(priority)으로 두고, 나머지는 스크롤할 때 불러오게(lazy) 둔다.",
      "반응형 화면에서 `sizes` 속성을 안 적어 주면 브라우저가 무조건 제일 큰 원본 크기를 기준으로 이미지를 받아 데이터를 낭비할 수 있다.",
    ],
    qa: [
      { q: "LCP를 개선하기 위한 이미지 최적화 방법은?", a: "첫 화면에서 가장 크게 보이는 핵심 이미지(LCP 요소)에는 지연 로딩을 끄고 priority나 fetchpriority=\"high\"를 주어 브라우저가 가장 먼저 받게 해야 합니다. 동시에 실제 화면 크기에 맞게 해상도를 줄이고 AVIF나 WebP 같은 가벼운 파일 형식으로 변환해 전송량을 줄이면, 대표 이미지가 화면에 뜨는 속도가 크게 빨라집니다." },
    ],
    related: ["Web Vitals", "지연 로딩", "반응형"],
  },

  "Web Vitals": {
    summary: "Web Vitals(Core Web Vitals)는 구글이 '사용자가 쓰기에 빠르고 쾌적한 웹사이트인지' 점수를 매기기 위해 정한 3가지 핵심 지표다. 큰 화면이 얼마나 빨리 뜨는지(LCP), 클릭했을 때 얼마나 바로 반응하는지(INP), 화면 요소가 갑자기 움직이지 않는지(CLS)를 숫자로 측정한다.",
    level: "중급",
    tags: ["성능", "Web Vitals", "SEO"],
    updated: "2026-12-10",
    analogy: "맛집 서비스 점수를 매기는 3가지 기준과 같다. 주문한 대표 메뉴가 식탁에 나오기까지 걸린 시간(LCP), 직원을 불렀을 때 바로 대답해 주는 반응 속도(INP), 밥 먹는 도중에 옆 사람이 갑자기 식탁을 밀쳐 접시가 움직이는 황당한 일(CLS)이 얼마나 없었는지를 보는 것이다.",
    why: "단순히 '우리 사이트 빠른 것 같은데?'라는 감에만 의존하면 정말 어디가 느린지 고치기 어렵다. 게다가 내 최신 맥북에서는 빨라 보여도 실제 사용자의 보급형 스마트폰에서는 버벅거릴 수 있어서, 구글 검색 순위에도 반영되는 객관적인 숫자로 상태를 확인하고 개선해야 한다.",
    flow: [
      { title: "실제 사용자 기록 모으기", desc: "web-vitals 도구나 Next.js의 useReportWebVitals를 써서 실제 방문자들의 브라우저에서 측정된 속도 점수를 서버로 모은다." },
      { title: "전체 성적표 확인하기", desc: "PageSpeed Insights나 구글 Search Console에서 실제 사용자 중 하위 25%까지 포함한 기준(75 백분위수)을 통과했는지 확인한다." },
      { title: "느린 원인 찾기", desc: "크롬 개발자 도구의 Lighthouse와 Performance 탭으로 느려진 지점과 무거운 작업을 눈으로 찾아낸다." },
      { title: "지표별로 고치기", desc: "LCP는 대표 이미지 우선 로딩, INP는 무거운 계산 쪼개기, CLS는 이미지·배너 자리 미리 비워 두기로 각각 해결한다." },
      { title: "다시 나빠지지 않게 막기", desc: "코드를 배포할 때마다 자동 검사(CI)로 점수가 떨어지지 않았는지 감시한다." },
    ],
    flowNote: "2024년 3월부터 반응 속도 지표가 FID에서 INP로 바뀌었다. 예전 FID는 페이지에서 딱 '첫 번째 클릭'의 지연만 봤다면, INP는 사용자가 페이지를 닫을 때까지 겪는 '모든 클릭과 입력'의 반응 속도를 꼼꼼히 본다.",
    concepts: [
      { term: "LCP (최대 콘텐츠 페인트)", desc: "화면 안에서 가장 큰 사진이나 글 덩어리가 보이기까지 걸린 시간이다. 2.5초 이내가 좋음 기준이다." },
      { term: "INP (다음 페인트까지 상호작용)", desc: "버튼을 누르거나 글자를 쳤을 때 화면이 실제로 바뀌어 반응하기까지 걸리는 지연 시간이다. 0.2초(200ms) 이하가 좋다." },
      { term: "CLS (누적 레이아웃 이동)", desc: "로딩 중에 이미지나 광고가 뒤늦게 끼어들면서 원래 있던 버튼이나 글자가 엉뚱한 곳으로 밀려난 정도다. 0.1 이하가 좋다." },
      { term: "TTFB / FCP", desc: "서버가 첫 응답을 보내기까지 걸린 시간(TTFB)과, 흰 화면에 첫 글자나 그림이 보이기 시작한 시간(FCP)으로 원인 분석에 함께 쓰인다." },
    ],
    code: [
      {
        file: "app/web-vitals.tsx",
        lang: "TypeScript",
        code: `"use client";
import { useReportWebVitals } from "next/web-vitals";

export function WebVitals() {
  useReportWebVitals(metric => {
    // metric.name: "LCP" | "INP" | "CLS" | "FCP" | "TTFB"
    const body = JSON.stringify({ name: metric.name, value: metric.value, rating: metric.rating, path: location.pathname });
    navigator.sendBeacon?.("/api/vitals", body) || fetch("/api/vitals", { method: "POST", body, keepalive: true });
  });
  return null;
}

// 개선 체크리스트
// LCP: 대표 이미지 priority, 폰트 preload, SSR/SSG로 HTML에 콘텐츠 포함, TTFB 단축
// INP: 이벤트 핸들러의 무거운 작업 분할(scheduler.yield / setTimeout), useTransition,
//      긴 목록 가상화, 서드파티 스크립트 지연
// CLS: 이미지·광고·임베드에 크기 지정, 폰트 font-display: swap + size-adjust,
//      위쪽에 동적으로 끼워 넣는 배너 금지(공간 미리 확보)`,
      },
    ],
    points: [
      "내 컴퓨터에서 돌리는 테스트 점수(Lighthouse)보다 실제 사용자들이 겪은 현장 데이터(필드 데이터)가 훨씬 중요하다.",
      "클릭 반응이 느린(INP 문제) 주범은 대부분 한 번 클릭할 때 브라우저 혼자서 50ms 이상 오래 걸리는 무거운 자바스크립트 계산을 처리하기 때문이다.",
      "화면이 덜컹거리는(CLS 문제) 주범은 크기 지정 없는 이미지, 뒤늦게 툭 튀어나오는 상단 배너, 늦게 바뀌는 웹 폰트다.",
    ],
    qa: [
      { q: "Core Web Vitals 세 가지와 개선 방법은?", a: "첫째 LCP(가장 큰 요소 표시 시간, 2.5초 이하)는 대표 이미지 우선 로딩과 서버 렌더링으로, 둘째 INP(클릭 후 반응 속도, 200ms 이하)는 무거운 작업을 잘게 쪼개고 useTransition으로 급한 화면 반응부터 처리해 개선합니다. 셋째 CLS(화면 밀림 현상, 0.1 이하)는 이미지·광고의 크기를 미리 지정하고 위쪽에 갑자기 배너를 끼워 넣지 않음으로써 해결합니다." },
    ],
    related: ["이미지 최적화", "레이아웃과 페인트", "코드 스플리팅"],
  },

  Vitest: {
    summary: "Vitest는 Vite 환경에 맞춰 만들어진 아주 빠른 테스트 실행 도구다. 내가 만든 계산 함수나 React 컴포넌트 조각이 의도한 대로 똑바로 동작하는지 컴퓨터가 자동으로 수십·수백 번 확인해 주며, 기존에 많이 쓰던 Jest와 사용법이 거의 같아 배우기 쉽다.",
    level: "기초",
    tags: ["테스트", "Vitest"],
    updated: "2026-12-10",
    analogy: "자동차 공장의 부품 검사대다. 차를 다 조립해서 도로 주행 테스트까지 나가기 전에, 바퀴나 브레이크 부품(함수 하나, 작은 컴포넌트 하나)만 따로 떼어 내서 규격대로 작동하는지 몇 초 만에 빠르게 점검해 보는 것과 같다.",
    why: "기능을 하나 고칠 때마다 브라우저를 열어 손으로 일일이 버튼을 눌러 확인하면 시간도 오래 걸리고, 깜빡하고 놓친 곳에서 버그가 터진다. 기존 테스트 도구인 Jest는 TypeScript나 최신 JS 문법을 Vite 프로젝트와 맞추는 설정이 까다로웠는데, Vitest는 Vite 설정을 그대로 공유해 설정 스트레스 없이 아주 빠르게 테스트를 돌릴 수 있다.",
    flow: [
      { title: "도구 설치하기", desc: "vitest와 브라우저 화면을 흉내 내 주는 jsdom, React 테스트 도구를 설치한다." },
      { title: "테스트 환경 설정", desc: "vite.config 파일에 테스트용 가상 화면(jsdom)을 쓰겠다고 설정을 한 줄 적어 준다." },
      { title: "확인 목록(테스트) 쓰기", desc: "`*.test.ts` 파일에 '장바구니 금액이 맞는지' 같은 조건을 describe, it, expect 문법으로 적는다." },
      { title: "자동 실행하기", desc: "개발 중에는 코드를 저장할 때마다 바뀐 부분만 다시 검사하고(npx vitest), 배포 전에는 전체를 한 번에 검사한다(vitest run)." },
      { title: "빠진 곳 없는지 보기", desc: "`--coverage` 옵션을 붙이면 내가 짠 코드 중 테스트가 한 번도 안 지나간 줄이 어디인지 비율로 보여 준다." },
    ],
    flowNote: "Next.js 프로젝트에서도 `vitest.config.ts` 파일만 따로 만들어 주면 Vitest를 쓸 수 있다. 다만 데이터베이스에 직접 연결하는 비동기(async) 서버 컴포넌트는 단위 테스트보다 실제 브라우저로 확인하는 E2E 테스트가 더 적합하다.",
    concepts: [
      { term: "vi.fn / vi.spyOn", desc: "진짜 함수 대신 '이 함수가 몇 번, 어떤 값으로 불렸는지' 기록해 주는 가짜(모의) 함수나 감시 카메라를 달아 주는 기능이다." },
      { term: "vi.mock", desc: "테스트할 때 실제 결제 API나 외부 파일이 실행되지 않도록 모듈 통째로 가짜 버전으로 바꿔치기하는 기능이다." },
      { term: "vi.useFakeTimers", desc: "3초 뒤에 실행되는 타이머(setTimeout)를 테스트할 때 진짜 3초를 기다리지 않고 시간을 순식간에 앞으로 감아 확인하는 기능이다." },
      { term: "environment (node / jsdom)", desc: "테스트가 실행될 배경이다. 순수 계산 함수는 빠른 node 환경에서, HTML 버튼이나 화면이 필요하면 가짜 브라우저인 jsdom 환경에서 돌린다." },
    ],
    code: [
      {
        file: "price.test.ts",
        lang: "TypeScript",
        code: `// vitest.config.ts
// import { defineConfig } from "vitest/config";
// import react from "@vitejs/plugin-react";
// export default defineConfig({
//   plugins: [react()],
//   test: { environment: "jsdom", setupFiles: ["./vitest.setup.ts"], globals: true },
// });

import { describe, it, expect, vi, beforeEach } from "vitest";
import { calcTotal, debounce } from "./price";

describe("calcTotal", () => {
  it("수량 × 가격을 합산한다", () => {
    expect(calcTotal([{ price: 1000, qty: 2 }, { price: 500, qty: 1 }])).toBe(2500);
  });
  it("빈 장바구니는 0원", () => {
    expect(calcTotal([])).toBe(0);
  });
  it.each([
    [0, 0],
    [49999, 3000],
    [50000, 0],
  ])("주문 %i원이면 배송비 %i원", (amount, fee) => {
    expect(calcTotal([{ price: amount, qty: 1 }], { withShipping: true }) - amount).toBe(fee);
  });
});

describe("debounce", () => {
  beforeEach(() => vi.useFakeTimers());
  it("마지막 호출만 실행한다", () => {
    const fn = vi.fn();
    const d = debounce(fn, 300);
    d("a"); d("b"); d("c");
    vi.advanceTimersByTime(300);
    expect(fn).toHaveBeenCalledOnce();
    expect(fn).toHaveBeenCalledWith("c");
  });
});`,
      },
    ],
    points: [
      "가격 계산이나 날짜 변환처럼 화면과 상관없는 핵심 규칙은 컴포넌트 밖의 순수 함수로 빼 두면 Vitest로 훨씬 쉽고 촘촘하게 검사할 수 있다.",
      "0원일 때, 무료배송 경계 금액인 49,999원일 때, 50,000원일 때처럼 경계선 값들은 `it.each`로 표처럼 묶어서 한 번에 테스트한다.",
      "자동 배포 검사(CI) 서버에서는 파일 변경을 기다리며 멈춰 있지 않도록 반드시 `vitest run` 명령으로 한 번만 실행하고 끝나게 한다.",
    ],
    qa: [
      { q: "단위 테스트, 통합 테스트, E2E 테스트의 차이는?", a: "단위 테스트는 함수나 컴포넌트 하나만 떼어 내어 가장 빠르게 확인하는 것이고, 통합 테스트는 컴포넌트·상태·가짜 API 등 여러 부품이 서로 잘 맞물려 돌아가는지 확인하는 것입니다. 마지막으로 E2E 테스트는 실제 브라우저를 띄워 로그인부터 결제까지 진짜 사용자처럼 처음부터 끝까지 시나리오를 밟아 보며, 뒤로 갈수록 속도는 느리지만 실제 환경과 가장 비슷합니다." },
    ],
    related: ["Testing Library", "Playwright", "Vite와 Turbopack"],
  },

  "Testing Library": {
    summary: "React Testing Library는 코드 내부의 state 이름이나 변수 구조를 들춰보는 대신, 실제 사용자가 눈으로 보는 버튼 이름, 입력창 라벨, 화면 문구를 기준으로 요소를 찾아 클릭하고 입력해 보며 화면이 제대로 바뀌는지 확인하는 테스트 도구다.",
    level: "중급",
    tags: ["테스트", "React", "Testing Library"],
    updated: "2026-12-10",
    analogy: "자동차 시승 평가단과 같다. 보닛을 열어 엔진 부품 번호가 뭔지 검사하는 대신, 실제 운전자처럼 '시동 버튼을 누르면 계기판에 숫자가 뜨는가?'만 확인한다. 나중에 엔진 부품을 더 좋은 걸로 바꿔도(코드 리팩터링) 운전 결과가 똑같으면 합격이다.",
    why: "컴포넌트 내부의 state 이름이나 CSS 클래스 이름에 기대어 테스트를 짜 두면, 화면 기능은 똑같은데 내부 코드만 정리(리팩터링)해도 테스트가 줄줄이 깨진다. 반면 '로그인 버튼', '이메일 입력칸'처럼 사용자가 실제로 보고 만지는 기준(역할과 라벨)으로 테스트하면 코드 구조 변경에도 강하고, 버튼 설명이 빠진 접근성 문제도 자연스럽게 발견된다.",
    flow: [
      { title: "화면 그리기", desc: "`render(<LoginForm />)`으로 테스트용 가상 화면에 컴포넌트를 띄운다." },
      { title: "사용자가 보는 요소 찾기", desc: "`getByRole(\"button\", { name: \"로그인\" })`처럼 화면에 드러난 역할과 이름으로 버튼이나 입력칸을 찾는다." },
      { title: "진짜처럼 누르고 쓰기", desc: "`userEvent`를 사용해 실제 사람처럼 이메일 입력칸에 글자를 타이핑하고 로그인 버튼을 클릭한다." },
      { title: "결과가 뜰 때까지 기다리기", desc: "서버 응답처럼 시간이 걸려 나타나는 문구는 `findByText`를 써서 화면에 뜰 때까지 잠시 기다린다." },
      { title: "화면에 잘 나왔는지 확인", desc: "환영 문구가 화면에 보이는지, 실패 시 버튼이 다시 눌리는 상태인지 확인한다." },
    ],
    flowNote: "요소를 찾는 우선순위는 실제 사용자와 접근성 기준에 가까운 순서다: `getByRole`(버튼·제목 등 역할) → `getByLabelText`(입력창 라벨) → `getByPlaceholderText` → `getByText` → `getByTestId`(다른 방법이 전혀 없을 때만 최후로 사용).",
    concepts: [
      { term: "getBy / queryBy / findBy", desc: "찾는 요소가 없을 때 각각 다르게 동작한다. getBy는 바로 에러를 내고, queryBy는 null을 주며(사라졌는지 확인할 때 유용), findBy는 비동기로 나타날 때까지 기다린다." },
      { term: "user-event", desc: "단순히 클릭 신호만 한 번 보내는 게 아니라, 마우스가 올라가고 포커스가 옮겨지고 키보드가 눌리는 실제 브라우저의 동작 순서를 그대로 재현한다." },
      { term: "jest-dom", desc: "`toBeInTheDocument()`(화면에 있는지), `toBeDisabled()`(비활성화됐는지)처럼 화면 상태를 읽기 쉬운 영어 문장으로 확인하게 해 주는 도우미다." },
      { term: "MSW (Mock Service Worker)", desc: "실제 백엔드 서버를 켜지 않고도 네트워크 요청을 중간에서 가로채 가짜 성공·실패 응답을 돌려주는 도구다." },
    ],
    code: [
      {
        file: "LoginForm.test.tsx",
        lang: "TypeScript",
        code: `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import { LoginForm } from "./LoginForm";

const server = setupServer(
  http.post("/api/login", async ({ request }) => {
    const { email } = (await request.json()) as { email: string };
    return email === "yg@test.dev"
      ? HttpResponse.json({ name: "윤규" })
      : HttpResponse.json({ message: "계정 정보가 올바르지 않습니다." }, { status: 401 });
  }),
);
beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

it("로그인 성공 시 환영 문구를 보여 준다", async () => {
  const user = userEvent.setup();
  render(<LoginForm />);

  await user.type(screen.getByLabelText("이메일"), "yg@test.dev");
  await user.type(screen.getByLabelText("비밀번호"), "password1");
  await user.click(screen.getByRole("button", { name: "로그인" }));

  expect(await screen.findByText("윤규님 환영합니다")).toBeInTheDocument();
});

it("실패하면 에러 메시지를 보여 주고 버튼을 다시 활성화한다", async () => {
  const user = userEvent.setup();
  render(<LoginForm />);
  await user.type(screen.getByLabelText("이메일"), "wrong@test.dev");
  await user.type(screen.getByLabelText("비밀번호"), "x");
  await user.click(screen.getByRole("button", { name: "로그인" }));

  expect(await screen.findByRole("alert")).toHaveTextContent("올바르지 않습니다");
  expect(screen.getByRole("button", { name: "로그인" })).toBeEnabled();
});`,
      },
    ],
    points: [
      "`getByRole`이나 `getByLabelText`로 요소를 도저히 찾을 수 없다면 테스트 도구가 이상한 게 아니라, 화면에 버튼 역할이나 입력창 라벨(접근성)이 빠져 있을 확률이 높다.",
      "컴포넌트 코드 안의 `fetch` 함수를 억지로 가짜로 바꾸기보다 MSW로 네트워크 응답 자체를 가짜로 만들면, 나중에 데이터 요청 도구를 바꿔도 테스트가 깨지지 않는다.",
      "기계적인 `fireEvent` 대신 실제 사람 손처럼 동작하는 `user-event`를 써야 포커스 이동이나 입력 중 막히는 실제 버그를 잡을 수 있다.",
    ],
    qa: [
      { q: "Testing Library가 구현 세부 사항 테스트를 피하라고 하는 이유는?", a: "내부 state 변수명이나 함수 호출 여부를 검사하는 테스트는 기능은 그대로인데 코드 구조만 정리(리팩터링)해도 억울하게 깨지기 때문입니다. 반대로 사용자가 화면에서 실제로 보고 누르는 역할과 텍스트를 기준으로 테스트하면 내부 코드를 아무리 바꿔도 안 깨질 뿐 아니라, 사용자가 실제로 겪을 버그와 접근성 문제까지 정확히 잡아낼 수 있습니다." },
    ],
    related: ["Vitest", "Playwright", "접근성"],
  },

  Playwright: {
    summary: "Playwright는 가짜 화면이 아니라 실제 크롬(Chromium), 파이어폭스, 사파리(WebKit) 브라우저를 프로그램이 직접 띄워 로그인부터 글 작성, 결제까지 사용자 시나리오 전체를 처음부터 끝까지 자동으로 클릭하며 검사하는 E2E(종단 간) 테스트 도구다.",
    level: "중급",
    tags: ["테스트", "E2E", "Playwright"],
    updated: "2026-12-10",
    analogy: "앱을 출시하기 전에 실제 손님 대신 매장을 한 바퀴 돌아보는 로봇 테스터다. 진짜 브라우저를 켜고 회원가입, 장바구니 담기, 결제까지 매일 똑같이 해 보고, 중간에 막히면 어느 화면에서 어떤 통신이 실패했는지 CCTV 녹화(트레이스)처럼 되감아 보여 준다.",
    why: "함수 단위 테스트와 컴포넌트 테스트를 전부 통과했더라도, 막상 실제 페이지 이동, 로그인 쿠키, 백엔드 API, 빌드 결과물이 다 합쳐지면 화면이 하얗게 뜨거나 버튼이 안 눌리는 문제가 생길 수 있다. 돈이 오가는 결제나 로그인·글쓰기 같은 핵심 흐름은 진짜 브라우저에서 끝까지 돌려 봐야 안심하고 배포할 수 있다.",
    flow: [
      { title: "설치하기", desc: "`npm init playwright@latest`로 테스트에 필요한 실제 브라우저들과 설정 파일을 한 번에 설치한다." },
      { title: "시나리오 적기", desc: "`page.goto`로 주소에 접속한 뒤, `getByRole`로 입력창과 버튼을 찾아 채우고 눌러서 다음 페이지로 넘어갔는지 확인한다." },
      { title: "알아서 기다리기", desc: "버튼이 화면에 다 그려지고 눌릴 수 있는 상태가 될 때까지 Playwright가 알아서 잠깐 기다렸다가 클릭한다." },
      { title: "여러 브라우저로 실행", desc: "`npx playwright test`를 실행하면 크롬·사파리 등 여러 브라우저에서 동시에 테스트를 돌린다." },
      { title: "실패 지점 되감기", desc: "테스트가 실패하면 트레이스 뷰어(trace)를 열어 어느 클릭 직후에 화면이 멈췄고 어떤 서버 에러가 났는지 영상처럼 되감아 본다." },
    ],
    flowNote: "모든 테스트마다 로그인 화면부터 거쳐 가면 시간이 너무 오래 걸린다. 미리 로그인만 한 번 실행해서 인증 정보(쿠키·저장소)를 `storageState` 파일로 저장해 두면, 나머지 테스트들은 로그인된 상태로 바로 시작할 수 있다.",
    concepts: [
      { term: "Locator", desc: "`page.getByRole(...)`처럼 화면 요소를 찾아두는 위치 지정자다. 실제로 클릭하는 순간까지 기다리며 요소를 다시 확인해 줘서 안정적이다." },
      { term: "웹 우선 확인 (Auto-retry)", desc: "`expect(locator).toBeVisible()`처럼 작성하면 0.01초 만에 실패로 끝내지 않고, 화면이 뜰 때까지 잠시 재시도하며 기다려 준다." },
      { term: "storageState", desc: "로그인한 뒤 브라우저에 저장된 쿠키와 세션 정보를 파일로 저장해 두어 다른 테스트에서 바로 재사용하게 하는 기능이다." },
      { term: "트레이스 (Trace)", desc: "테스트가 실패했을 때 각 단계의 화면 스크린샷, 마우스 클릭 위치, 네트워크 통신 기록을 한눈에 되감아 볼 수 있는 디버깅 기록이다." },
    ],
    code: [
      {
        file: "e2e/post.spec.ts",
        lang: "TypeScript",
        code: `import { test, expect } from "@playwright/test";

test.use({ storageState: "e2e/.auth/user.json" });   // 로그인 상태 재사용

test("글을 작성하면 목록 맨 위에 보인다", async ({ page }) => {
  await page.goto("/posts/new");

  await page.getByLabel("제목").fill("Playwright로 테스트하기");
  await page.getByLabel("본문").fill("E2E 테스트는 핵심 흐름만 촘촘하게.");
  await page.getByRole("button", { name: "저장" }).click();

  await expect(page).toHaveURL(/\\/posts\\/\\d+$/);                    // 상세로 이동
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Playwright로 테스트하기");

  await page.goto("/posts");
  await expect(page.getByRole("listitem").first()).toContainText("Playwright로 테스트하기");
});

// playwright.config.ts
// export default defineConfig({
//   use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
//   webServer: { command: "npm run build && npm run start", url: "http://localhost:3000" },
//   projects: [{ name: "setup", testMatch: /auth\\.setup\\.ts/ },
//              { name: "chromium", use: devices["Desktop Chrome"], dependencies: ["setup"] }],
// });`,
      },
    ],
    points: [
      "실제 브라우저를 띄우는 E2E 테스트는 무겁고 느리므로, 모든 사소한 화면을 다 검사하려 하지 말고 로그인·결제·핵심 작성 흐름 몇 가지에 집중한다.",
      "`page.waitForTimeout(3000)`처럼 '무조건 3초 기다려' 같은 고정 대기 코드는 컴퓨터 속도에 따라 실패하거나 시간만 낭비하므로 쓰지 않는다.",
      "테스트 A가 만든 글을 테스트 B가 지워 버리면 실행 순서에 따라 결과가 흔들리므로, 각 테스트는 서로 겹치지 않는 독립된 데이터를 사용하게 만든다.",
    ],
    qa: [
      { q: "E2E 테스트가 불안정(flaky)해지는 원인과 대책은?", a: "어제는 통과했는데 오늘은 실패하는 불안정한 테스트는 주로 고정 시간 대기(sleep), 여러 테스트가 같은 데이터를 건드려 꼬이는 문제, 네트워크 지연, 그리고 디자인이 바뀌면 깨지는 CSS 선택자 때문에 생깁니다. 이를 막으려면 자동 대기 기능이 있는 역할 기반 Locator와 재시도하는 expect를 쓰고, 각 테스트마다 독립된 테스트 데이터를 준비해야 합니다." },
    ],
    related: ["Testing Library", "Vitest", "접근성"],
  },

  "Vite와 Turbopack": {
    summary: "Vite와 Turbopack은 우리가 작성한 TypeScript와 React 코드를 브라우저가 이해할 수 있는 자바스크립트로 빠르게 변환하고 묶어 주는 최신 빌드 도구다. 옛날 도구(webpack)보다 훨씬 빨라서, 코드를 저장하자마자 브라우저 화면이 눈 깜짝할 새 바뀐다.",
    level: "중급",
    tags: ["빌드", "Vite", "Turbopack", "Next.js"],
    updated: "2026-12-10",
    analogy: "옛날 인쇄소(webpack)는 책에서 오타 한 글자만 고쳐도 책 전체를 처음부터 끝까지 다시 인쇄해서 내놓느라 한참 걸렸다. 반면 Vite는 독자가 지금 펼친 페이지만 그 자리에서 즉시 찍어 주고, Turbopack은 한 번 찍어 둔 페이지를 기억해 뒀다가 고친 페이지만 새로 찍어 합쳐 주니 속도가 비교할 수 없이 빠르다.",
    why: "프로젝트 파일이 수백 개로 늘어나면 예전 도구인 webpack은 개발 서버를 켜는 데만 수십 초가 걸리고, 글자 하나 고쳐도 화면이 몇 초 뒤에 바뀌어 개발 집중력이 뚝뚝 끊긴다. Vite와 Turbopack은 자바스크립트보다 훨씬 빠른 언어(Rust, Go)로 변환기를 만들고, 실제로 바뀐 부분만 다시 계산해서 개발 속도를 극적으로 끌어올린다.",
    flow: [
      { title: "언어 변환", desc: "브라우저가 바로 못 읽는 TypeScript나 JSX(React 문법)를 순수 자바스크립트로 빠르게 바꾼다(Vite는 esbuild/Oxc, Turbopack은 SWC 사용)." },
      { title: "개발 서버 띄우기", desc: "Vite는 전체를 다 묶지 않고 브라우저가 요청한 파일만 바로 내어주고, Turbopack은 함수 단위로 결과를 기억(캐시)해 재사용한다." },
      { title: "수정 즉시 반영 (HMR)", desc: "코드를 고쳐 저장하면 페이지 전체를 새로고침하지 않고, 입력 중이던 값(state)은 그대로 둔 채 바뀐 컴포넌트만 살짝 갈아 끼운다." },
      { title: "배포용 압축", desc: "실제 사용자에게 내보낼 때는 여러 파일을 깔끔하게 합치고, 안 쓰는 코드는 덜어 내며(트리 셰이킹), 용량을 줄여 출력한다." },
      { title: "프로젝트에 맞게 고르기", desc: "Next.js를 쓰면 기본 탑재된 Turbopack을 쓰고, 순수 React 앱(SPA)을 만든다면 Vite를 쓰는 것이 현재 표준이다." },
    ],
    flowNote: "Next.js 16부터는 Turbopack이 개발(`next dev`)과 빌드(`next build`) 모두의 기본값이다. 만약 예전 프로젝트에서 webpack 전용 특수 플러그인 설정을 직접 넣고 있었다면, Turbopack에서도 지원하는지 확인해야 한다.",
    concepts: [
      { term: "esbuild / SWC / Oxc", desc: "자바스크립트가 아닌 Go나 Rust 같은 아주 빠른 프로그래밍 언어로 만들어져, 코드를 눈 깜짝할 새 변환해 주는 초고속 엔진들이다." },
      { term: "Rolldown", desc: "기존에 Vite가 배포용 빌드에 쓰던 Rollup을 더 빠른 Rust 언어로 새로 만든 차세대 번들러다." },
      { term: "증분 계산", desc: "1000개 파일 중 1개만 고쳤다면, 그 1개와 연결된 부분만 다시 계산하고 나머지 999개는 아까 결과를 그대로 재사용하는 기술이다." },
      { term: "React Fast Refresh", desc: "개발 중 화면 코드를 수정해도 브라우저를 새로고침하지 않아, 열려 있던 모달이나 입력 중이던 state 값이 날아가지 않고 화면만 바로 바뀌는 기능이다." },
    ],
    code: [
      {
        file: "package.json",
        lang: "JSON",
        code: `{
  "scripts": {
    "dev": "next dev",              // Next.js 16: Turbopack 기본
    "build": "next build",          // Next.js 16: Turbopack 기본
    "build:webpack": "next build --webpack"
  }
}

// Next.js 15에서 Turbopack 사용
// "dev": "next dev --turbopack"

// Vite 프로젝트
// "dev": "vite",
// "build": "tsc -b && vite build",
// "preview": "vite preview"

// next.config.ts — Turbopack 로더 예 (SVG를 컴포넌트로)
// turbopack: {
//   rules: { "*.svg": { loaders: ["@svgr/webpack"], as: "*.js" } },
// },`,
      },
    ],
    points: [
      "개발 도구는 쓰는 프레임워크를 따라가는 게 가장 편하다. Next.js는 Turbopack, 그 외의 React 앱은 Vite를 기본으로 쓰면 된다.",
      "개발 서버 속도가 빠른 것도 좋지만, 실제 사용자에게 전달되는 최종 파일 크기가 더 중요하므로 빌드 결과물 크기도 함께 점검한다.",
      "두 도구를 오갈 때는 브라우저용 환경 변수 이름 규칙(`NEXT_PUBLIC_` vs `VITE_`)과 `@/` 같은 경로 별칭 설정이 맞는지 확인해야 한다.",
    ],
    qa: [
      { q: "Vite가 개발 서버를 빠르게 시작하는 원리는?", a: "기존 도구처럼 개발 서버를 켤 때 수백 개의 앱 파일을 미리 다 합쳐(번들링) 두지 않고, 최신 브라우저가 기본으로 이해하는 모듈 방식(네이티브 ESM)을 이용해 사용자가 화면을 열 때 실제로 필요한 파일만 그때그때 변환해서 보내 주기 때문입니다. 잘 안 바뀌는 node_modules 라이브러리만 처음에 한 번 미리 묶어 두고, 수정 시에는 바뀐 파일만 교체하므로 시작이 엄청나게 빠릅니다." },
    ],
    related: ["Vite로 프로젝트 만들기", "코드 스플리팅", "ESLint"],
  },

  ESLint: {
    summary: "ESLint는 우리가 작성한 코드를 실제로 실행해 보기도 전에 꼼꼼히 읽고 분석해서, 실수로 버그가 될 만한 코드나 팀에서 정한 규칙에 어긋난 부분을 빨간 밑줄로 바로 알려 주는 코드 검사기다.",
    level: "기초",
    tags: ["ESLint", "코드 품질", "빌드"],
    updated: "2026-12-10",
    analogy: "글을 쓸 때 쓰는 맞춤법 검사기와 같다. 문서를 완성해 제출하기 전에 '이 변수는 만들어 놓고 한 번도 안 썼어요', 'React 훅을 if문 안에 잘못 넣었어요' 하고 빨간 밑줄로 미리 짚어 준다. 참고로 들여쓰기나 따옴표 모양처럼 글씨체를 깔끔하게 줄 맞추는 일은 Prettier가 맡는다.",
    why: "만들어 놓고 안 쓴 변수, `useEffect` 의존성 배열 빠뜨림, `await`를 안 붙여서 데이터가 안 기다려지는 실수, `==`와 `===` 혼동 등은 프로그램을 직접 돌려 보기 전까지 알아채기 어렵고 나중에 큰 버그로 이어진다. ESLint는 코드를 저장하는 순간 이런 실수를 잡아 주고, 코드 리뷰에서 사소한 문법 스타일로 다투는 시간도 없애 준다.",
    flow: [
      { title: "규칙판 만들기", desc: "ESLint 9부터 기본인 `eslint.config.js` 파일에 추천 규칙 세트와 React·TypeScript용 플러그인을 불러와 설정한다." },
      { title: "편집기에서 바로 보기", desc: "VS Code에 ESLint 확장을 설치해 두면 코드를 치는 도중에도 틀린 부분에 바로 빨간·노란 밑줄이 뜬다." },
      { title: "간단한 건 자동 수정", desc: "`eslint --fix` 명령을 돌리면 안 쓰는 import 정리처럼 자동으로 고칠 수 있는 규칙은 알아서 고쳐 준다." },
      { title: "Git 커밋 전 검사", desc: "husky와 lint-staged를 연결해 코드를 저장소(Git)에 올리기 직전, 바뀐 파일들에 문제가 없는지 자동으로 훑는다." },
      { title: "합치기 전 최종 문지기", desc: "팀 자동 검사(CI) 단계에서 `npm run lint`가 실패하면 코드가 합쳐지지 않도록 막아 품질을 지킨다." },
    ],
    flowNote: "들여쓰기 칸 수, 작은따옴표/큰따옴표 통일, 줄바꿈 같은 '보기 좋은 모양(포매팅)'은 Prettier에게 맡기고, ESLint는 '버그가 날 만한 코드 품질 검사'에만 집중하게 나누어 쓰는 것이 서로 부딪히지 않고 가장 깔끔하다.",
    concepts: [
      { term: "flat config (eslint.config.js)", desc: "ESLint 9부터 도입된 새 설정 파일 형식으로, 복잡한 옛날 설정 대신 자바스크립트 배열 하나에 규칙을 순서대로 담아 읽기 쉽다." },
      { term: "규칙 수준 (off / warn / error)", desc: "각 규칙을 끌지(off), 노란 경고만 띄울지(warn), 빨간 에러를 내서 통과를 막을지(error) 강도를 정한다." },
      { term: "react-hooks 규칙", desc: "React에서 훅을 조건문 안에 쓰면 안 된다거나, useEffect에 필요한 값을 빼먹지 않았는지 검사해 주는 핵심 규칙 모음이다." },
      { term: "typescript-eslint", desc: "TypeScript의 타입 정보를 함께 읽어서, Promise 결과를 `await`로 안 기다리고 방치하는 것 같은 더 깊은 실수까지 잡아 주는 도구다." },
    ],
    code: [
      {
        file: "eslint.config.js",
        lang: "JavaScript",
        code: `import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";
import globals from "globals";

export default tseslint.config(
  { ignores: ["dist", ".next", "coverage"] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs["recommended-latest"],
  jsxA11y.flatConfigs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    languageOptions: { globals: globals.browser },
    rules: {
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      eqeqeq: "error",
    },
  },
);

// package.json
// "lint": "eslint .",
// "lint:fix": "eslint . --fix"
// "lint-staged": { "*.{ts,tsx}": ["eslint --fix", "prettier --write"] }`,
      },
    ],
    points: [
      "`useEffect` 의존성 경고가 뜬다고 `eslint-disable` 주석으로 입을 막아 버리면 나중에 화면 값이 안 바뀌는 버그가 생기므로, 경고가 왜 떴는지 보고 코드를 고친다.",
      "처음부터 수백 개 규칙을 다 켜서 숨 막히게 만들기보다, `recommended`(추천) 규칙으로 시작해 팀에서 꼭 필요한 것만 하나씩 추가한다.",
      "내 컴퓨터에서만 검사하고 끝내지 말고, GitHub Actions 같은 자동 검사(CI) 단계에 `lint`를 필수로 걸어 두어야 팀 전체가 규칙을 지키게 된다.",
    ],
    qa: [
      { q: "ESLint와 Prettier의 역할 차이는?", a: "ESLint는 안 쓰는 변수나 React 훅 규칙 위반처럼 프로그램에 버그를 일으킬 수 있는 '코드의 논리와 품질'을 검사하는 도구이고, Prettier는 들여쓰기 간격, 세미콜론 유무, 줄바꿈처럼 실행 결과와는 무관한 '코드의 겉모양(스타일)'을 통일해 주는 포매터입니다. 둘을 함께 쓰되 모양 관련 규칙은 Prettier에 맡겨 충돌을 피합니다." },
    ],
    related: ["훅 규칙", "Vite와 Turbopack", "npm과 패키지 관리"],
  },
};
