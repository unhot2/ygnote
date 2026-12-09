import type { Article } from "../types";

/** React 탭: 스타일링과 성능 · 테스트와 빌드 */
export const REACT_STYLE_TEST_ARTICLES: Record<string, Article> = {
  "Tailwind CSS": {
    summary: "Tailwind CSS는 flex, p-4, text-gray-500 같은 작은 유틸리티 클래스를 조합해 HTML에서 바로 스타일을 입히는 CSS 프레임워크다. v4부터는 설정 파일 대신 CSS 안의 @theme로 디자인 토큰을 정의하고, 실제로 쓴 클래스만 CSS로 생성한다.",
    level: "기초",
    tags: ["CSS", "Tailwind"],
    updated: "2026-12-10",
    analogy: "레고 블록이다. 매번 새 모양을 깎아 만드는(CSS 클래스 작성) 대신, 정해진 규격의 블록(유틸리티)을 끼워 맞춘다. 규격이 정해져 있으니 누가 만들어도 간격과 색이 일정하다.",
    why: "CSS 파일과 컴포넌트를 오가며 클래스 이름을 짓고, 쓰지 않는 CSS가 쌓이고, 팀원마다 간격·색이 달라지는 문제를 줄인다. 디자인 토큰(간격, 색, 폰트)이 강제되어 일관성이 생긴다.",
    flow: [
      { title: "설치", desc: "npm i tailwindcss @tailwindcss/postcss (또는 @tailwindcss/vite)." },
      { title: "불러오기", desc: "전역 CSS에 @import \"tailwindcss\"." },
      { title: "토큰 정의", desc: "@theme { --color-brand: …; } → bg-brand 클래스 생성." },
      { title: "클래스 작성", desc: "className=\"flex items-center gap-2 md:gap-4 hover:bg-gray-50\"." },
      { title: "빌드", desc: "소스를 스캔해 사용한 클래스만 CSS로 출력." },
    ],
    flowNote: "클래스 이름을 문자열 조합(`text-${color}-500`)으로 만들면 스캔이 못 찾아 CSS가 생성되지 않는다. 완성된 클래스 이름을 그대로 써야 한다.",
    concepts: [
      { term: "유틸리티 우선", desc: "한 가지 역할의 작은 클래스를 조합." },
      { term: "변형(variant)", desc: "hover:, focus:, md:, dark: 접두사로 상태·반응형." },
      { term: "@theme", desc: "v4의 CSS 기반 디자인 토큰 정의." },
      { term: "임의 값", desc: "w-[237px], grid-cols-[240px_1fr]처럼 대괄호." },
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
      "클래스 이름은 완성된 문자열로 쓴다. 조건부는 clsx로 통째로 고른다.",
      "길어진 클래스 묶음은 @apply보다 React 컴포넌트로 추출하는 것이 낫다.",
      "충돌하는 클래스를 덮어쓸 때는 tailwind-merge(twMerge)를 쓴다.",
    ],
    qa: [
      { q: "Tailwind의 장단점은?", a: "장점은 클래스 이름을 짓지 않아도 되고, 사용한 스타일만 빌드되어 CSS가 작고, 디자인 토큰으로 일관성이 생긴다는 점입니다. 단점은 마크업에 클래스가 길게 늘어나 가독성이 떨어질 수 있고 유틸리티 이름을 익혀야 한다는 점이며, 컴포넌트 추출로 보완합니다." },
    ],
    related: ["반응형", "CSS Flexbox와 Grid", "접근성"],
  },

  "접근성": {
    summary: "웹 접근성(a11y)은 시각·청각·운동 장애가 있거나 키보드·스크린 리더만 쓰는 사람도 서비스를 이용할 수 있게 만드는 것이다. 시맨틱 HTML, 키보드 조작, 충분한 대비, 대체 텍스트, 포커스 관리가 기본이며 WCAG 2.2 AA가 일반적인 기준이다.",
    level: "중급",
    tags: ["접근성", "HTML", "UX"],
    updated: "2026-12-10",
    analogy: "건물의 경사로와 점자 블록이다. 휠체어 사용자를 위해 만들었지만 유모차, 캐리어를 끄는 사람 모두 편해진다. 키보드 단축키와 명확한 라벨도 모든 사용자에게 도움이 된다.",
    why: "마우스로만 열리는 메뉴, 라벨 없는 아이콘 버튼, 연한 회색 글씨는 일부 사용자를 완전히 막는다. 공공·금융 서비스는 법적 의무이기도 하고, 접근성 좋은 마크업은 테스트(getByRole)와 SEO에도 유리하다.",
    flow: [
      { title: "시맨틱 HTML", desc: "button, a, label, nav, main, h1~h6을 올바르게." },
      { title: "키보드", desc: "Tab으로 모든 기능에 도달, Enter/Space로 실행, Esc로 닫기." },
      { title: "포커스", desc: "보이는 포커스 링, 모달 열면 안으로 이동·가두기, 닫으면 원래 자리로." },
      { title: "정보 전달", desc: "색만으로 구분하지 않기, 대비 4.5:1 이상, 이미지 alt." },
      { title: "검증", desc: "axe·Lighthouse 자동 검사 + 키보드·스크린 리더 수동 확인." },
    ],
    flowNote: "자동 검사는 문제의 일부(대략 30~40%)만 찾는다. 키보드만으로 주요 흐름을 끝까지 해 보는 수동 테스트가 꼭 필요하다.",
    concepts: [
      { term: "WCAG", desc: "웹 접근성 국제 지침. 인식·운용·이해·견고성 4원칙." },
      { term: "ARIA", desc: "role, aria-label, aria-expanded 등. HTML로 안 될 때 보조." },
      { term: "포커스 트랩", desc: "모달이 열려 있는 동안 Tab이 모달 밖으로 안 나가게." },
      { term: "aria-live", desc: "동적으로 바뀐 메시지(토스트, 에러)를 스크린 리더가 읽게." },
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
      "outline: none으로 포커스 링을 지우지 않는다. 지우면 focus-visible로 대체 스타일을 준다.",
      "모달·드롭다운은 직접 만들기보다 네이티브 dialog나 Radix·React Aria 같은 검증된 라이브러리를.",
      "eslint-plugin-jsx-a11y로 기본 실수를 잡는다.",
    ],
    qa: [
      { q: "웹 접근성을 높이기 위해 프론트엔드에서 하는 일은?", a: "시맨틱 태그와 올바른 폼 라벨을 사용하고, 모든 기능을 키보드로 조작할 수 있게 하며, 모달 등에서 포커스를 관리합니다. 이미지 대체 텍스트, 충분한 색 대비, 색 외의 구분 수단을 제공하고, 필요한 곳에만 ARIA를 보조로 씁니다. axe 같은 도구와 스크린 리더로 검증합니다." },
    ],
    related: ["HTML 시맨틱 태그", "Testing Library", "반응형"],
  },

  "반응형": {
    summary: "반응형 웹은 하나의 코드로 모바일부터 데스크톱까지 화면 폭에 맞춰 레이아웃이 바뀌게 만드는 것이다. 모바일 기준으로 먼저 작성하고 min-width 미디어 쿼리로 넓은 화면을 덧붙이며, 컴포넌트 단위로는 컨테이너 쿼리를 쓴다.",
    level: "기초",
    tags: ["CSS", "반응형", "모바일"],
    updated: "2026-12-10",
    analogy: "물은 담긴 그릇 모양을 따른다. 고정된 폭의 블록이 아니라 그릇(화면)에 맞춰 흘러가는 레이아웃을 만드는 것이 반응형이다.",
    why: "트래픽의 절반 이상이 모바일이다. 데스크톱 기준으로 만든 뒤 모바일을 끼워 맞추면 가로 스크롤, 잘린 버튼, 작은 터치 영역이 생긴다. 모바일 우선이면 핵심 콘텐츠부터 생각하게 된다.",
    flow: [
      { title: "viewport 메타", desc: "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\" />" },
      { title: "모바일 기본", desc: "한 열, 전체 폭, 큰 터치 영역(44px 이상)." },
      { title: "브레이크포인트", desc: "@media (min-width: 768px) 등에서 열 추가." },
      { title: "유동 단위", desc: "%, fr, rem, clamp()로 크기가 자연스럽게 변하게." },
      { title: "컨테이너 쿼리", desc: "카드처럼 놓인 위치에 따라 바뀌는 컴포넌트는 부모 폭 기준." },
    ],
    flowNote: "Tailwind의 md:, lg:도 min-width 기준이다. 접두사 없는 클래스가 모바일 스타일이다.",
    concepts: [
      { term: "모바일 우선", desc: "기본 스타일은 작은 화면, min-width로 확장." },
      { term: "clamp()", desc: "clamp(1rem, 2.5vw, 1.5rem)처럼 최소·선호·최대." },
      { term: "컨테이너 쿼리", desc: "@container (min-width: 400px) — 부모 폭 기준." },
      { term: "반응형 이미지", desc: "srcset·sizes로 화면에 맞는 해상도 선택." },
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
      "기기 이름이 아니라 콘텐츠가 깨지는 지점에 브레이크포인트를 둔다.",
      "고정 px 폭 대신 max-width + 유동 폭을 쓴다.",
      "DevTools 기기 모드와 실제 기기에서 모두 확인한다(터치, 주소창 높이 변화).",
    ],
    qa: [
      { q: "모바일 퍼스트 방식의 장점은?", a: "작은 화면에서 꼭 필요한 콘텐츠와 기능부터 설계하게 되고, 기본 스타일이 가벼워 모바일 성능에 유리하며, min-width 미디어 쿼리로 넓은 화면에 기능을 더하는 방식이라 CSS 덮어쓰기가 줄어듭니다." },
    ],
    related: ["CSS Flexbox와 Grid", "Tailwind CSS", "이미지 최적화"],
  },

  "코드 스플리팅": {
    summary: "코드 스플리팅은 하나의 거대한 JS 번들을 여러 청크로 나눠, 지금 페이지에 필요한 코드만 먼저 받게 하는 기법이다. 동적 import()가 분할 지점이 되며, 라우트 단위 분할이 가장 효과가 크다. Next.js는 페이지별로 자동 분할한다.",
    level: "중급",
    tags: ["성능", "번들", "빌드"],
    updated: "2026-12-10",
    analogy: "백과사전 전집을 한 번에 택배로 받는 대신, 지금 읽을 권만 먼저 받고 나머지는 필요할 때 받는 것이다.",
    why: "모든 화면의 코드가 첫 번들에 들어가면 메인 페이지만 보러 온 사용자도 관리자 화면, 차트, 에디터 코드를 다운로드·파싱해야 한다. 특히 저사양 모바일에서는 JS 파싱·실행 시간이 첫 상호작용을 크게 늦춘다.",
    flow: [
      { title: "측정", desc: "번들 분석기(rollup-plugin-visualizer, @next/bundle-analyzer)로 큰 모듈 확인." },
      { title: "분할 지점 선택", desc: "라우트, 모달, 무거운 라이브러리를 쓰는 기능." },
      { title: "동적 import", desc: "import(\"./Heavy\") → 번들러가 별도 청크 생성." },
      { title: "로딩 UI", desc: "lazy + Suspense 또는 next/dynamic의 loading." },
      { title: "프리페치", desc: "곧 필요할 청크는 hover·유휴 시간에 미리 받기." },
    ],
    flowNote: "너무 잘게 나누면 요청 수가 늘어 오히려 느려진다. HTTP/2 환경에서도 수십 KB 이상 의미 있는 단위로 나눈다.",
    concepts: [
      { term: "청크", desc: "번들러가 분할한 JS 파일 단위." },
      { term: "동적 import()", desc: "Promise로 모듈을 불러오는 표준 문법. 분할 지점." },
      { term: "트리 셰이킹", desc: "사용하지 않는 export를 번들에서 제거(ESM 필요)." },
      { term: "next/dynamic", desc: "Next.js의 lazy 래퍼. ssr: false 옵션 지원." },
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
      "먼저 번들 분석으로 큰 덩어리를 찾고, 첫 화면에 안 쓰는 것부터 분리한다.",
      "날짜·차트·에디터·엑셀처럼 무거운 라이브러리는 동적 import 후보 1순위.",
      "라이브러리는 ESM 버전과 개별 경로 import로 트리 셰이킹되게 쓴다.",
    ],
    qa: [
      { q: "번들 크기를 줄이는 방법은?", a: "번들 분석기로 큰 모듈을 찾아 라우트·기능 단위로 동적 import해 코드 스플리팅하고, 트리 셰이킹이 되는 ESM 라이브러리와 개별 import를 쓰며, 무거운 라이브러리를 가벼운 대안이나 브라우저 내장 API로 바꿉니다. Next.js에서는 서버 컴포넌트로 옮겨 클라이언트 번들에서 빼는 방법도 있습니다." },
    ],
    related: ["지연 로딩", "Vite와 Turbopack", "Web Vitals"],
  },

  "이미지 최적화": {
    summary: "이미지는 대부분 페이지에서 가장 큰 리소스다. 적절한 크기로 줄이고, WebP·AVIF 같은 최신 포맷을 쓰고, 화면 밖 이미지는 지연 로딩하며, 첫 화면 대표 이미지는 우선 로딩하고, width/height로 자리를 미리 잡는 것이 핵심이다. Next.js는 next/image로 이를 자동화한다.",
    level: "중급",
    tags: ["성능", "이미지", "Next.js"],
    updated: "2026-12-10",
    analogy: "액자 크기에 맞게 사진을 인화하는 것이다. 엽서 크기 액자에 포스터 크기 사진을 넣고 접어 쓰면(큰 원본을 CSS로 축소) 운반비(전송량)만 낭비된다.",
    why: "4000px 원본 사진을 모바일에서 360px로 보여 주면 수 MB를 낭비하고 LCP가 느려진다. 크기를 지정하지 않은 이미지는 로딩될 때 아래 콘텐츠를 밀어내 CLS를 일으킨다.",
    flow: [
      { title: "크기", desc: "표시 크기의 1~2배(레티나)로 리사이즈, srcset으로 여러 해상도." },
      { title: "포맷", desc: "사진은 AVIF/WebP, 아이콘·로고는 SVG." },
      { title: "자리 확보", desc: "width/height 또는 aspect-ratio로 CLS 방지." },
      { title: "로딩 우선순위", desc: "LCP 이미지는 priority(fetchpriority=high), 나머지는 lazy." },
      { title: "전달", desc: "CDN과 긴 캐시 헤더." },
    ],
    flowNote: "LCP 이미지에 loading=\"lazy\"를 주면 오히려 늦어진다. 첫 화면의 대표 이미지는 즉시·우선 로딩한다.",
    concepts: [
      { term: "srcset / sizes", desc: "브라우저가 화면 폭·DPR에 맞는 파일을 고르게 한다." },
      { term: "AVIF / WebP", desc: "JPEG 대비 크게 작은 최신 포맷." },
      { term: "fetchpriority", desc: "high로 중요한 이미지를 먼저 받게." },
      { term: "next/image", desc: "리사이즈·포맷 변환·lazy·자리 확보를 자동 처리." },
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
      "모든 img에 width/height(또는 aspect-ratio)를 준다.",
      "첫 화면의 큰 이미지 하나만 priority, 나머지는 기본 lazy.",
      "sizes를 정확히 주지 않으면 불필요하게 큰 이미지를 받는다.",
    ],
    qa: [
      { q: "LCP를 개선하기 위한 이미지 최적화 방법은?", a: "LCP 요소인 이미지를 지연 로딩에서 제외하고 preload나 fetchpriority=high로 우선 로딩하며, 표시 크기에 맞게 리사이즈하고 AVIF·WebP 같은 효율적인 포맷을 사용합니다. CDN으로 가까운 곳에서 제공하고 srcset으로 기기별 적절한 해상도를 받게 합니다." },
    ],
    related: ["Web Vitals", "지연 로딩", "반응형"],
  },

  "Web Vitals": {
    summary: "Core Web Vitals는 구글이 정한 사용자 체감 성능 지표로 LCP(가장 큰 콘텐츠 표시 시간), INP(상호작용 후 다음 화면까지 지연), CLS(예상치 못한 레이아웃 이동) 세 가지다. 좋은 기준은 각각 2.5초 이하, 200ms 이하, 0.1 이하이며 실제 사용자 75번째 백분위수로 평가한다.",
    level: "중급",
    tags: ["성능", "Web Vitals", "SEO"],
    updated: "2026-12-10",
    analogy: "식당 평가 항목이다. LCP는 메인 요리가 나오기까지 걸린 시간, INP는 \"물 주세요\" 했을 때 반응 속도, CLS는 먹는 중에 접시가 갑자기 밀려나는 일이 얼마나 있었는지다.",
    why: "\"빠르다\"는 느낌을 숫자로 측정해야 개선 여부를 판단할 수 있다. Web Vitals는 검색 순위 신호이기도 하고, 실제 사용자 데이터(RUM)로 보면 개발자 PC에서 안 보이던 저사양 기기 문제가 드러난다.",
    flow: [
      { title: "실측 수집", desc: "web-vitals 라이브러리나 Next.js useReportWebVitals로 실제 사용자 지표 전송." },
      { title: "현황 확인", desc: "PageSpeed Insights·Search Console의 CrUX 데이터(75 백분위)." },
      { title: "원인 분석", desc: "Lighthouse, DevTools Performance로 재현." },
      { title: "개선", desc: "LCP: 리소스 우선순위·SSR, INP: 긴 작업 쪼개기, CLS: 자리 확보." },
      { title: "회귀 방지", desc: "CI에서 Lighthouse 예산, 대시보드로 추이 모니터링." },
    ],
    flowNote: "INP는 2024년 3월 FID를 대체했다. 첫 입력만 보던 FID와 달리 페이지 수명 전체의 상호작용 지연을 본다.",
    concepts: [
      { term: "LCP", desc: "뷰포트 내 가장 큰 이미지·텍스트 블록이 그려진 시간. ≤2.5s." },
      { term: "INP", desc: "클릭·탭·키 입력에서 다음 페인트까지 지연. ≤200ms." },
      { term: "CLS", desc: "예상치 못한 레이아웃 이동 점수 합. ≤0.1." },
      { term: "TTFB·FCP", desc: "보조 지표. 서버 응답, 첫 콘텐츠 표시." },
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
      "실험실(Lighthouse) 점수보다 실제 사용자(필드) 데이터가 기준이다.",
      "INP 문제는 대부분 메인 스레드를 50ms 이상 막는 긴 작업이다.",
      "CLS는 대부분 크기 없는 이미지·광고·늦게 끼어드는 배너와 웹폰트 교체가 원인이다.",
    ],
    qa: [
      { q: "Core Web Vitals 세 가지와 개선 방법은?", a: "LCP는 가장 큰 콘텐츠가 보이는 시간으로 이미지 우선 로딩과 서버 렌더링으로, INP는 상호작용 응답 지연으로 긴 작업 분할과 Transition으로, CLS는 레이아웃 이동으로 이미지·광고 크기 지정과 폰트 로딩 최적화로 개선합니다. 기준은 각각 2.5초, 200ms, 0.1 이하입니다." },
    ],
    related: ["이미지 최적화", "레이아웃과 페인트", "코드 스플리팅"],
  },

  Vitest: {
    summary: "Vitest는 Vite 기반의 빠른 테스트 러너로, Jest와 거의 같은 API(describe, it, expect, vi.fn)를 쓰면서 Vite 설정(별칭, 플러그인)을 그대로 공유한다. 순수 함수·훅·컴포넌트 단위 테스트에 쓴다.",
    level: "기초",
    tags: ["테스트", "Vitest"],
    updated: "2026-12-10",
    analogy: "공장 출고 전 부품 검사대다. 완성차(E2E)를 다 조립해 도로 주행하기 전에, 바퀴·브레이크(함수·컴포넌트)를 하나씩 빠르게 검사한다.",
    why: "Jest는 TypeScript·ESM 설정이 번거롭고 Vite 프로젝트와 변환 파이프라인이 달라 \"앱에선 되는데 테스트에선 안 되는\" 문제가 생긴다. Vitest는 같은 설정을 써서 이 차이를 없애고, 감시 모드에서 변경된 테스트만 빠르게 다시 돈다.",
    flow: [
      { title: "설치", desc: "npm i -D vitest jsdom @testing-library/react" },
      { title: "설정", desc: "vite.config의 test: { environment: \"jsdom\", setupFiles }." },
      { title: "작성", desc: "*.test.ts에 describe/it/expect." },
      { title: "실행", desc: "npx vitest (감시 모드) / vitest run (CI)." },
      { title: "커버리지", desc: "vitest run --coverage (v8)." },
    ],
    flowNote: "Next.js 프로젝트도 vitest.config.ts를 따로 두고 @vitejs/plugin-react로 쓸 수 있다. 단, async 서버 컴포넌트는 단위 테스트보다 E2E로 검증한다.",
    concepts: [
      { term: "vi.fn / vi.spyOn", desc: "가짜 함수, 기존 함수 감시." },
      { term: "vi.mock", desc: "모듈 전체를 가짜로 교체." },
      { term: "vi.useFakeTimers", desc: "setTimeout 등을 가짜 시간으로 제어." },
      { term: "environment", desc: "node(기본) 또는 jsdom/happy-dom(DOM 필요 시)." },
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
      "비즈니스 로직은 컴포넌트에서 순수 함수로 빼서 Vitest로 촘촘히 테스트한다.",
      "it.each로 경계값(0, 경계 직전, 경계)을 표처럼 검사한다.",
      "CI에서는 vitest run으로 감시 모드 없이 한 번 실행한다.",
    ],
    qa: [
      { q: "단위 테스트, 통합 테스트, E2E 테스트의 차이는?", a: "단위 테스트는 함수나 컴포넌트 하나를 격리해 빠르게 검증하고, 통합 테스트는 여러 모듈이 함께 동작하는지(예: 컴포넌트 + 훅 + 가짜 API) 확인하며, E2E 테스트는 실제 브라우저에서 사용자 시나리오 전체를 검증합니다. 아래로 갈수록 느리지만 실제 사용 환경에 가깝습니다." },
    ],
    related: ["Testing Library", "Playwright", "Vite와 Turbopack"],
  },

  "Testing Library": {
    summary: "React Testing Library는 컴포넌트 내부 구현이 아니라 사용자가 보는 것(역할, 라벨, 텍스트)으로 요소를 찾고, user-event로 실제처럼 클릭·입력해서 결과를 검증하는 테스트 도구다. \"사용자처럼 테스트할수록 신뢰도가 높다\"가 원칙이다.",
    level: "중급",
    tags: ["테스트", "React", "Testing Library"],
    updated: "2026-12-10",
    analogy: "자동차 시승 평가단이다. 엔진 내부 부품 번호(state, 클래스 이름)를 확인하는 대신, 운전자처럼 \"시동 버튼을 누르면 계기판에 속도가 뜨는가\"만 본다. 엔진을 교체(리팩터링)해도 시승 결과가 같으면 통과다.",
    why: "state 값이나 내부 함수 호출을 검사하는 테스트는 리팩터링할 때마다 깨지고, 정작 사용자에게 보이는 버그는 못 잡는다. 역할과 라벨로 요소를 찾으면 접근성도 함께 검증된다.",
    flow: [
      { title: "렌더", desc: "render(<LoginForm />)" },
      { title: "찾기", desc: "screen.getByRole(\"button\", { name: \"로그인\" }) 우선." },
      { title: "상호작용", desc: "const user = userEvent.setup(); await user.type(…), user.click(…)." },
      { title: "비동기 대기", desc: "await screen.findByText(…) 로 나타날 때까지 기다림." },
      { title: "검증", desc: "expect(…).toBeInTheDocument(), toBeDisabled() (jest-dom)." },
    ],
    flowNote: "쿼리 우선순위: getByRole > getByLabelText > getByPlaceholderText > getByText > getByTestId(최후의 수단).",
    concepts: [
      { term: "getBy / queryBy / findBy", desc: "없으면 에러 / null 반환 / 비동기로 기다림." },
      { term: "user-event", desc: "실제 브라우저처럼 keydown→input→keyup 순서로 이벤트 발생." },
      { term: "jest-dom", desc: "toBeVisible, toHaveValue 같은 DOM 매처." },
      { term: "MSW", desc: "네트워크 레벨에서 API를 가짜로 응답(Mock Service Worker)." },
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
      "getByRole로 찾을 수 없다면 접근성 문제일 가능성이 높다.",
      "fetch를 직접 모킹하기보다 MSW로 네트워크를 가짜로 만들면 구현 변경에 강하다.",
      "fireEvent보다 user-event를 쓴다(포커스, 키 입력 순서까지 재현).",
    ],
    qa: [
      { q: "Testing Library가 구현 세부 사항 테스트를 피하라고 하는 이유는?", a: "state나 내부 메서드를 검사하는 테스트는 동작이 같아도 리팩터링하면 깨지고, 사용자가 실제로 겪는 문제는 놓칠 수 있습니다. 사용자가 보는 역할, 라벨, 텍스트로 상호작용하고 결과를 검증하면 리팩터링에 강하고 실제 사용과 가까운 신뢰도 높은 테스트가 됩니다." },
    ],
    related: ["Vitest", "Playwright", "접근성"],
  },

  Playwright: {
    summary: "Playwright는 실제 Chromium·Firefox·WebKit 브라우저를 띄워 사용자 시나리오 전체를 자동으로 실행하는 E2E 테스트 도구다. 요소가 준비될 때까지 자동으로 기다리고, 실패 시 트레이스로 각 단계의 화면·네트워크를 되감아 볼 수 있다.",
    level: "중급",
    tags: ["테스트", "E2E", "Playwright"],
    updated: "2026-12-10",
    analogy: "출시 전 실제 고객을 대신하는 로봇 테스터다. 진짜 브라우저로 회원가입부터 결제까지 매일 똑같이 해 보고, 막힌 지점은 CCTV(트레이스)로 되감아 보여 준다.",
    why: "단위 테스트가 모두 통과해도 라우팅, 실제 API, 쿠키, 빌드 설정이 엮이면 깨질 수 있다. 로그인, 결제, 글쓰기 같은 핵심 흐름은 실제 브라우저에서 끝까지 확인해야 배포를 믿을 수 있다.",
    flow: [
      { title: "설치", desc: "npm init playwright@latest → 설정·예제 생성." },
      { title: "작성", desc: "page.goto → getByRole로 찾고 click/fill → expect(locator)." },
      { title: "자동 대기", desc: "액션 전 요소가 보이고 활성화될 때까지 기다림, expect도 재시도." },
      { title: "실행", desc: "npx playwright test (병렬, 여러 브라우저)." },
      { title: "디버깅", desc: "--ui 모드, 실패 시 trace 뷰어로 단계별 확인." },
    ],
    flowNote: "로그인은 매 테스트마다 하지 말고 setup 프로젝트에서 한 번 해서 storageState로 저장해 재사용한다.",
    concepts: [
      { term: "Locator", desc: "page.getByRole(…) 등. 지연 평가·자동 대기." },
      { term: "웹 우선 assertion", desc: "expect(locator).toBeVisible()은 조건이 맞을 때까지 재시도." },
      { term: "storageState", desc: "로그인된 쿠키·저장소를 파일로 저장해 재사용." },
      { term: "trace", desc: "실패 단계의 DOM 스냅숏·네트워크·콘솔 기록." },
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
      "E2E는 느리고 비싸므로 핵심 사용자 흐름 몇 개에 집중한다.",
      "page.waitForTimeout(고정 대기)는 쓰지 않는다. 자동 대기와 웹 우선 assertion을 쓴다.",
      "테스트마다 독립된 데이터로 시작해 순서에 의존하지 않게 만든다.",
    ],
    qa: [
      { q: "E2E 테스트가 불안정(flaky)해지는 원인과 대책은?", a: "고정 시간 대기, 테스트 간 데이터 공유, 애니메이션·네트워크 타이밍, 깨지기 쉬운 CSS 선택자가 주요 원인입니다. 자동 대기와 재시도하는 assertion을 쓰고, 역할 기반 locator를 사용하며, 테스트마다 독립된 데이터를 준비하고, 외부 의존 API는 목킹하거나 안정적인 테스트 환경을 둡니다." },
    ],
    related: ["Testing Library", "Vitest", "접근성"],
  },

  "Vite와 Turbopack": {
    summary: "Vite와 Turbopack은 webpack 이후 세대의 빠른 프론트엔드 빌드 도구다. Vite는 개발 중 네이티브 ESM으로 파일을 바로 제공하고 프로덕션은 Rollup 계열(Rolldown)로 번들링하며, Turbopack은 Rust로 작성된 Next.js 전용 번들러로 Next.js 16부터 dev·build 기본값이다.",
    level: "중급",
    tags: ["빌드", "Vite", "Turbopack", "Next.js"],
    updated: "2026-12-10",
    analogy: "옛 인쇄소(webpack)는 책 한 글자를 고쳐도 책 전체를 다시 조판했다. 새 인쇄소들은 고친 페이지만 다시 찍는다(증분 빌드). Vite는 독자가 펼친 페이지만 그때그때 찍어 주고, Turbopack은 한 번 찍은 페이지를 기억해 다음엔 재사용한다.",
    why: "프로젝트가 커지면 webpack 개발 서버 시작이 수십 초, 수정 반영이 수 초 걸려 개발 흐름이 끊긴다. 새 도구는 Rust·Go 기반 변환(esbuild, SWC, Oxc)과 증분 계산으로 이를 크게 줄인다.",
    flow: [
      { title: "변환", desc: "TS/JSX → JS. Vite는 esbuild/Oxc, Turbopack은 SWC (모두 네이티브 코드)." },
      { title: "개발 서버", desc: "Vite: 요청된 모듈만 변환. Turbopack: 함수 단위 증분 캐시." },
      { title: "HMR", desc: "수정한 모듈만 교체, state 유지(React Fast Refresh)." },
      { title: "프로덕션 빌드", desc: "번들링·트리 셰이킹·압축·청크 분할." },
      { title: "선택", desc: "Next.js면 Turbopack(기본), 그 외 React SPA·라이브러리면 Vite." },
    ],
    flowNote: "Next.js에서 webpack 전용 커스텀 설정(webpack() 함수)을 쓰고 있다면 Turbopack 전환 전에 대응 플러그인·로더가 있는지 확인한다.",
    concepts: [
      { term: "esbuild / SWC / Oxc", desc: "Go·Rust로 만든 초고속 JS/TS 변환기." },
      { term: "Rolldown", desc: "Rollup 호환 API의 Rust 번들러. Vite의 차세대 번들러." },
      { term: "증분 계산", desc: "바뀐 입력에 의존하는 작업만 다시 계산." },
      { term: "React Fast Refresh", desc: "컴포넌트 수정 시 state를 유지한 채 갱신." },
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
      "빌드 도구 선택은 프레임워크가 정해 주는 경우가 많다. Next.js는 Turbopack, Vite 기반 프레임워크는 Vite.",
      "빌드 속도보다 결과 번들 크기가 사용자에게 중요하다. 분석기로 함께 확인한다.",
      "전환 시 환경 변수 접두사(NEXT_PUBLIC_ vs VITE_)와 경로 별칭 설정을 맞춘다.",
    ],
    qa: [
      { q: "Vite가 개발 서버를 빠르게 시작하는 원리는?", a: "개발 중에는 앱 코드를 미리 번들링하지 않고 브라우저의 네이티브 ES 모듈 import를 이용해 요청된 파일만 그때그때 변환해 제공하기 때문입니다. node_modules 의존성은 한 번만 미리 번들링해 캐시하고, 수정 시에는 바뀐 모듈만 HMR로 교체합니다." },
    ],
    related: ["Vite로 프로젝트 만들기", "코드 스플리팅", "ESLint"],
  },

  ESLint: {
    summary: "ESLint는 코드를 실행하지 않고 분석해 버그 가능성이 있는 패턴과 팀 규칙 위반을 찾아 주는 정적 분석 도구다. ESLint 9부터 eslint.config.js(flat config)가 기본이며, React 프로젝트는 react-hooks 규칙과 typescript-eslint가 핵심이다.",
    level: "기초",
    tags: ["ESLint", "코드 품질", "빌드"],
    updated: "2026-12-10",
    analogy: "글쓰기 맞춤법 검사기다. 문장을 다 읽기 전에(실행 전에) 빨간 밑줄로 \"이 변수는 선언만 하고 안 썼어요\", \"훅을 조건문 안에서 불렀어요\"라고 알려 준다. 문체 통일(포매팅)은 Prettier가 맡는다.",
    why: "훅 의존성 누락, 사용하지 않는 변수, await 빠뜨린 Promise, == 비교 같은 실수는 런타임에서야 드러나 디버깅 비용이 크다. 린터는 이를 저장 순간에 잡고, 리뷰에서 스타일 논쟁을 없앤다.",
    flow: [
      { title: "설정", desc: "eslint.config.js에 규칙 세트(recommended)와 플러그인 조합." },
      { title: "편집기", desc: "VS Code ESLint 확장으로 입력하는 즉시 표시." },
      { title: "자동 수정", desc: "eslint --fix로 고칠 수 있는 규칙은 자동 수정." },
      { title: "커밋 전", desc: "lint-staged + husky로 바뀐 파일만 검사." },
      { title: "CI", desc: "npm run lint 실패 시 병합 차단." },
    ],
    flowNote: "포매팅(들여쓰기, 따옴표)은 Prettier에 맡기고 ESLint는 코드 품질 규칙에 집중하는 것이 현재 권장 구성이다.",
    concepts: [
      { term: "flat config", desc: "eslint.config.js에 설정 객체 배열을 export." },
      { term: "규칙 수준", desc: "\"off\" / \"warn\" / \"error\"." },
      { term: "react-hooks", desc: "rules-of-hooks, exhaustive-deps (+ React Compiler 관련 규칙)." },
      { term: "typescript-eslint", desc: "타입 정보를 활용한 규칙(no-floating-promises 등)." },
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
      "exhaustive-deps 경고를 eslint-disable로 끄지 말고 코드를 고친다.",
      "규칙을 처음부터 많이 켜기보다 recommended에서 시작해 팀이 합의한 것만 추가한다.",
      "CI에서 lint를 필수 체크로 두어야 규칙이 실제로 지켜진다.",
    ],
    qa: [
      { q: "ESLint와 Prettier의 역할 차이는?", a: "ESLint는 사용하지 않는 변수, 훅 규칙 위반 같은 코드 품질과 잠재적 버그를 찾는 정적 분석 도구이고, Prettier는 들여쓰기, 따옴표, 줄바꿈 같은 코드 형식을 일관되게 맞추는 포매터입니다. 둘을 함께 쓰되 형식 관련 규칙은 Prettier에 맡겨 충돌을 피합니다." },
    ],
    related: ["훅 규칙", "Vite와 Turbopack", "npm과 패키지 관리"],
  },
};
