import type { Article } from "../types";

/** React 탭: React 핵심 (Hooks·실무 패턴·React 19) */
export const REACT_CORE_ARTICLES: Record<string, Article> = {
  useState: {
    summary: "useState는 컴포넌트에 기억할 값을 만들고, setter로 바꾸면 리렌더를 예약하는 훅이다. 초기값이 비싸면 함수로 넘기는 지연 초기화, 이전 값 기반 변경은 함수형 업데이트, 객체·배열은 새 값으로 교체가 기본 규칙이다.",
    level: "기초",
    tags: ["React", "Hooks", "state"],
    updated: "2026-12-10",
    analogy: "useState는 컴포넌트 옆에 붙은 사물함이다. 렌더(함수 실행)가 끝나도 사물함 안의 값은 남아 있고, 사물함 번호는 훅 호출 순서로 정해진다.",
    why: "컴포넌트 함수는 렌더마다 처음부터 다시 실행되므로 일반 변수는 매번 초기화된다. 값을 렌더 사이에 보존하면서 바뀌면 화면도 갱신하려면 useState가 필요하다.",
    flow: [
      { title: "첫 렌더", desc: "useState(초기값) → 훅 슬롯에 값 저장, [값, setter] 반환." },
      { title: "다음 렌더", desc: "같은 순서의 슬롯에서 저장된 값을 꺼낸다(초기값 무시)." },
      { title: "업데이트", desc: "setter(새값 또는 prev => 새값)를 큐에 넣는다." },
      { title: "비교", desc: "Object.is로 이전과 같으면 렌더를 건너뛸 수 있다." },
      { title: "리렌더", desc: "큐를 순서대로 적용한 값으로 컴포넌트 재실행." },
    ],
    flowNote: "초기값은 첫 렌더에만 쓰인다. props로 초기값을 받은 뒤 props가 바뀌어도 state는 따라가지 않는다(필요하면 key로 리셋).",
    concepts: [
      { term: "지연 초기화", desc: "useState(() => expensive()). 첫 렌더에만 계산." },
      { term: "함수형 업데이트", desc: "setX(prev => …). 연속 업데이트·클로저 문제 해결." },
      { term: "파생 상태", desc: "다른 값으로 계산 가능하면 state로 두지 않는다." },
      { term: "useReducer", desc: "업데이트 로직이 복잡하거나 여러 값이 함께 바뀔 때." },
    ],
    code: [
      {
        file: "Cart.tsx",
        lang: "TypeScript",
        code: `import { useState } from "react";

type Item = { id: number; name: string; qty: number; price: number };

export function Cart() {
  // 지연 초기화: localStorage 읽기를 첫 렌더에만
  const [items, setItems] = useState<Item[]>(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem("cart") : null;
    return saved ? JSON.parse(saved) : [];
  });

  // ❌ 파생 상태를 state로 만들고 동기화하지 않는다
  // const [total, setTotal] = useState(0); useEffect(() => setTotal(...), [items]);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);   // ✅ 렌더 중 계산

  const inc = (id: number) =>
    setItems(prev => prev.map(i => (i.id === id ? { ...i, qty: i.qty + 1 } : i)));

  const remove = (id: number) => setItems(prev => prev.filter(i => i.id !== id));

  return (
    <div>
      {items.map(i => (
        <p key={i.id}>
          {i.name} × {i.qty}
          <button onClick={() => inc(i.id)}>+</button>
          <button onClick={() => remove(i.id)}>삭제</button>
        </p>
      ))}
      <strong>합계 {total.toLocaleString()}원</strong>
    </div>
  );
}`,
      },
    ],
    points: [
      "계산할 수 있는 값은 state가 아니다.",
      "서로 항상 같이 바뀌는 값은 하나의 객체 state나 useReducer로 묶는다.",
      "state 객체를 직접 수정(push, obj.x = …)하면 Object.is가 같다고 판단해 화면이 안 바뀐다.",
    ],
    qa: [
      { q: "useState 초기값에 함수를 넘기는 이유는?", a: "useState(expensive())는 매 렌더마다 expensive()를 호출하고 결과를 버립니다. useState(() => expensive())처럼 함수를 넘기면 첫 렌더에만 실행되어 불필요한 계산을 피할 수 있습니다." },
    ],
    related: ["state와 이벤트 처리", "useRef", "훅 규칙"],
  },

  useRef: {
    summary: "useRef는 렌더 사이에 유지되지만 바뀌어도 리렌더를 일으키지 않는 상자({ current })를 만든다. DOM 요소에 직접 접근하거나, 타이머 id·이전 값처럼 화면에 보이지 않는 값을 보관할 때 쓴다.",
    level: "기초",
    tags: ["React", "Hooks", "DOM"],
    updated: "2026-12-10",
    analogy: "useState가 손님에게 보이는 진열대라면 useRef는 계산대 밑 서랍이다. 서랍 안 물건을 바꿔도 진열대(화면)는 다시 꾸미지 않는다.",
    why: "input에 포커스 주기, 스크롤 이동, 외부 라이브러리(차트, 지도)에 DOM 넘기기는 선언형만으로 안 된다. 또 setInterval id를 state에 넣으면 불필요한 리렌더가 생긴다.",
    flow: [
      { title: "생성", desc: "const ref = useRef<HTMLInputElement>(null)" },
      { title: "연결", desc: "<input ref={ref} /> → 커밋 시 ref.current에 DOM 할당." },
      { title: "사용", desc: "이벤트 핸들러·effect에서 ref.current.focus()." },
      { title: "값 보관", desc: "ref.current = timerId. 리렌더 없이 즉시 바뀜." },
    ],
    flowNote: "렌더 중에는 ref.current를 읽거나 쓰지 않는다(초기화 제외). 렌더 결과가 ref에 의존하면 화면과 값이 어긋난다.",
    concepts: [
      { term: "DOM ref", desc: "JSX ref 속성으로 실제 DOM 노드를 받는다." },
      { term: "가변 값 ref", desc: "렌더와 무관한 값(타이머, 이전 값, 플래그)." },
      { term: "ref as prop", desc: "React 19부터 함수 컴포넌트가 ref를 일반 prop으로 받는다(forwardRef 불필요)." },
      { term: "ref 콜백", desc: "ref={node => …}. 노드가 붙고 떨어질 때 호출." },
    ],
    code: [
      {
        file: "SearchInput.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useRef, useState, type Ref } from "react";

// React 19: ref를 일반 prop으로 받는다
function TextInput({ ref, ...rest }: { ref?: Ref<HTMLInputElement>; placeholder?: string }) {
  return <input ref={ref} {...rest} />;
}

export function SearchInput() {
  const inputRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);      // 리렌더 불필요한 값
  const [sec, setSec] = useState(0);

  useEffect(() => { inputRef.current?.focus(); }, []);   // 마운트 후 포커스

  const start = () => {
    if (timerRef.current) return;
    timerRef.current = window.setInterval(() => setSec(s => s + 1), 1000);
  };
  const stop = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = null;
  };

  return (
    <>
      <TextInput ref={inputRef} placeholder="검색" />
      <p>{sec}초</p>
      <button onClick={start}>시작</button>
      <button onClick={stop}>정지</button>
    </>
  );
}`,
      },
    ],
    points: [
      "화면에 보여야 하는 값은 state, 보일 필요 없는 값은 ref.",
      "DOM 조작은 포커스·스크롤·측정처럼 선언형으로 안 되는 경우에만.",
      "React 19 이전 버전에서는 자식에 ref를 넘기려면 forwardRef가 필요했다.",
    ],
    qa: [
      { q: "useRef와 useState의 차이는?", a: "둘 다 렌더 사이에 값을 유지하지만, useState는 값이 바뀌면 리렌더를 일으키고 useRef는 current를 바꿔도 리렌더하지 않습니다. 또 ref 값은 즉시 바뀌고 state는 다음 렌더에 반영됩니다." },
    ],
    related: ["useState", "useEffect와 의존성 배열", "리플로우를 부르는 코드"],
  },

  "useMemo·useCallback": {
    summary: "useMemo는 계산 결과를, useCallback은 함수 자체를 의존성이 바뀔 때까지 재사용한다. 목적은 (1) 비싼 계산 생략, (2) memo 자식이나 effect 의존성에 넘길 참조를 안정화하는 것이며, 그 외에는 쓰지 않는 편이 낫다.",
    level: "중급",
    tags: ["React", "Hooks", "성능"],
    updated: "2026-12-10",
    analogy: "useMemo는 계산기 결과를 메모지에 적어 두고 숫자가 같으면 다시 계산하지 않는 것, useCallback은 같은 전화번호 카드를 매번 새로 인쇄하지 않고 재사용하는 것이다. 받는 사람(memo 자식)이 \"카드가 새것인지\"를 따질 때만 의미가 있다.",
    why: "렌더마다 새로 만들어지는 객체·함수는 React.memo 자식에게 \"props가 바뀌었다\"고 보이게 하고, useEffect 의존성에 넣으면 effect가 매번 실행된다. 반대로 아무 데나 감싸면 메모리와 비교 비용만 늘고 코드가 읽기 어려워진다.",
    flow: [
      { title: "첫 렌더", desc: "값/함수를 만들고 의존성 배열과 함께 저장." },
      { title: "다음 렌더", desc: "의존성을 Object.is로 하나씩 비교." },
      { title: "같으면", desc: "저장된 값/함수를 그대로 반환(같은 참조)." },
      { title: "다르면", desc: "새로 계산·생성하고 저장 갱신." },
    ],
    flowNote: "React Compiler를 켜면 이런 메모이제이션을 컴파일러가 자동으로 넣는다. 새 프로젝트라면 수동 useMemo·useCallback은 점점 줄어든다.",
    concepts: [
      { term: "참조 동일성", desc: "{} !== {}. 내용이 같아도 새 객체는 다른 값." },
      { term: "useCallback(fn, deps)", desc: "useMemo(() => fn, deps)와 같다." },
      { term: "비싼 계산", desc: "대략 1ms 이상(console.time으로 측정)." },
      { term: "의존성 누락", desc: "오래된 값을 계속 쓰는 stale closure 원인." },
    ],
    code: [
      {
        file: "ProductTable.tsx",
        lang: "TypeScript",
        code: `import { memo, useCallback, useMemo, useState } from "react";

type Product = { id: number; name: string; price: number };

const Row = memo(function Row({ p, onSelect }: { p: Product; onSelect: (id: number) => void }) {
  return <li onClick={() => onSelect(p.id)}>{p.name}</li>;
});

export function ProductTable({ products }: { products: Product[] }) {
  const [keyword, setKeyword] = useState("");
  const [selected, setSelected] = useState<number | null>(null);

  // ✅ 1) 비싼 계산: products/keyword가 같으면 재사용
  const filtered = useMemo(
    () => products.filter(p => p.name.includes(keyword)).toSorted((a, b) => a.price - b.price),
    [products, keyword],
  );

  // ✅ 2) memo 자식에 넘기는 함수: 참조 안정화
  const handleSelect = useCallback((id: number) => setSelected(id), []);

  // ❌ 불필요: 싼 계산, memo 아닌 곳에 쓰는 값
  // const title = useMemo(() => \`상품 \${filtered.length}개\`, [filtered]);

  return (
    <>
      <input value={keyword} onChange={e => setKeyword(e.target.value)} />
      <p>선택: {selected ?? "없음"}</p>
      <ul>{filtered.map(p => <Row key={p.id} p={p} onSelect={handleSelect} />)}</ul>
    </>
  );
}`,
      },
    ],
    points: [
      "먼저 측정하고, 느린 곳에만 쓴다.",
      "useCallback은 받는 쪽이 memo이거나 effect 의존성일 때만 의미가 있다.",
      "의존성 배열은 eslint-plugin-react-hooks의 exhaustive-deps 규칙을 따른다.",
    ],
    qa: [
      { q: "useMemo와 useCallback의 차이는?", a: "useMemo는 함수를 실행한 결과값을 기억하고, useCallback은 함수 자체를 기억합니다. useCallback(fn, deps)는 useMemo(() => fn, deps)와 같습니다. 둘 다 의존성이 바뀔 때만 새로 만듭니다." },
    ],
    related: ["React.memo 제대로 쓰기", "React Compiler", "stale closure"],
  },

  "커스텀 훅": {
    summary: "커스텀 훅은 use로 시작하는 함수 안에 여러 훅과 로직을 묶어 재사용하는 방법이다. 상태 자체를 공유하는 것이 아니라 상태를 다루는 로직을 공유하며, 각 컴포넌트는 독립된 state를 갖는다.",
    level: "중급",
    tags: ["React", "Hooks", "재사용"],
    updated: "2026-12-10",
    analogy: "커스텀 훅은 레시피다. 두 식당(컴포넌트)이 같은 김치찌개 레시피를 써도 냄비(state)는 각자 따로 끓는다.",
    why: "온라인 상태 감지, 창 크기, 디바운스, 데이터 요청 같은 로직을 컴포넌트마다 복사하면 버그 수정도 여러 곳에서 해야 한다. 커스텀 훅으로 빼면 컴포넌트는 \"무엇을\"만 남고 \"어떻게\"는 훅 안에 숨는다.",
    flow: [
      { title: "중복 발견", desc: "여러 컴포넌트에 같은 useState+useEffect 조합이 있다." },
      { title: "추출", desc: "function useXxx(인자) { …훅들… return 필요한 값 }" },
      { title: "사용", desc: "컴포넌트에서 const v = useXxx(인자)." },
      { title: "독립 실행", desc: "호출한 컴포넌트마다 별도 state·effect가 생긴다." },
    ],
    flowNote: "이름이 use로 시작해야 린터가 훅 규칙을 검사한다. 내부에서 훅을 하나도 안 쓰면 그냥 일반 함수로 만든다.",
    concepts: [
      { term: "로직 재사용", desc: "상태가 아니라 상태를 다루는 방법을 공유." },
      { term: "반환 형태", desc: "값 2개 이하면 튜플, 그 이상이면 객체." },
      { term: "useSyncExternalStore", desc: "브라우저 API·외부 스토어 구독 시 권장 훅." },
      { term: "추상화 수준", desc: "useMount처럼 생명주기를 감싸는 훅은 피한다." },
    ],
    code: [
      {
        file: "hooks.ts",
        lang: "TypeScript",
        code: `import { useEffect, useState, useSyncExternalStore } from "react";

// 1) 디바운스된 값
export function useDebounce<T>(value: T, delay = 300) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);           // 값이 바뀌면 이전 타이머 취소
  }, [value, delay]);
  return debounced;
}

// 2) 브라우저 상태 구독: useSyncExternalStore
function subscribe(cb: () => void) {
  window.addEventListener("online", cb);
  window.addEventListener("offline", cb);
  return () => {
    window.removeEventListener("online", cb);
    window.removeEventListener("offline", cb);
  };
}
export function useOnline() {
  return useSyncExternalStore(subscribe, () => navigator.onLine, () => true);
}

// 사용
// const q = useDebounce(keyword);
// const online = useOnline();
// {!online && <Banner>오프라인입니다</Banner>}`,
      },
    ],
    points: [
      "커스텀 훅끼리는 state를 공유하지 않는다. 공유가 필요하면 Context나 외부 스토어.",
      "구체적인 목적(useOnline, useDebounce)으로 만든다. 범용 생명주기 래퍼는 피한다.",
      "데이터 요청 훅은 직접 만들기보다 TanStack Query 같은 검증된 라이브러리를 쓴다.",
    ],
    qa: [
      { q: "커스텀 훅을 쓰는 두 컴포넌트는 state를 공유하나요?", a: "아닙니다. 커스텀 훅은 로직만 재사용하며, 훅을 호출하는 컴포넌트마다 독립된 state와 effect가 만들어집니다. 상태를 공유하려면 상태를 부모로 올리거나 Context, 전역 상태 라이브러리를 사용합니다." },
    ],
    related: ["훅 규칙", "useEffect와 의존성 배열", "디바운스"],
  },

  "훅 규칙": {
    summary: "훅은 (1) 컴포넌트나 커스텀 훅의 최상위에서만, (2) 매 렌더 같은 순서로 호출해야 한다. React는 훅을 이름이 아니라 호출 순서로 구분하므로 조건문·반복문 안에서 호출하면 state가 뒤섞인다.",
    level: "기초",
    tags: ["React", "Hooks"],
    updated: "2026-12-10",
    analogy: "React는 훅을 번호표 순서로 기억한다. 1번 useState, 2번 useEffect, 3번 useState… 어느 날 조건 때문에 2번을 건너뛰면 3번 손님이 2번 사물함을 열어 남의 물건을 꺼내게 된다.",
    why: "이 규칙을 어기면 에러가 바로 나지 않고 엉뚱한 값이 나오는 미묘한 버그가 된다. 규칙이 왜 있는지 알면 린터 경고를 무시하지 않게 된다.",
    flow: [
      { title: "렌더 시작", desc: "컴포넌트 Fiber의 훅 리스트 포인터를 처음으로." },
      { title: "훅 호출", desc: "호출할 때마다 리스트의 다음 칸을 읽는다." },
      { title: "순서 유지", desc: "매 렌더 같은 개수·순서면 같은 칸을 읽는다." },
      { title: "순서 깨짐", desc: "개수가 달라지면 \"Rendered fewer hooks than expected\" 에러 또는 값 뒤섞임." },
    ],
    flowNote: "React 19의 use()는 예외로 조건문 안에서 호출할 수 있다. 그 외 use로 시작하는 훅은 모두 규칙을 따른다.",
    concepts: [
      { term: "최상위 호출", desc: "if, for, 중첩 함수, early return 뒤에서 호출 금지." },
      { term: "React 함수에서만", desc: "일반 JS 함수·클래스에서는 호출 불가." },
      { term: "eslint-plugin-react-hooks", desc: "rules-of-hooks, exhaustive-deps 규칙으로 검사." },
      { term: "연결 리스트", desc: "Fiber.memoizedState에 훅이 순서대로 연결된다." },
    ],
    code: [
      {
        file: "Rules.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useState } from "react";

// ❌ 조건부 훅
export function Bad({ isLogin }: { isLogin: boolean }) {
  if (!isLogin) return <p>로그인 필요</p>;      // early return 뒤에 훅 → 개수가 바뀐다
  const [name, setName] = useState("");
  return <input value={name} onChange={e => setName(e.target.value)} />;
}

// ✅ 훅은 항상 먼저, 조건은 그 다음
export function Good({ isLogin }: { isLogin: boolean }) {
  const [name, setName] = useState("");
  useEffect(() => {
    if (!isLogin) return;                     // 조건은 훅 "안"에서
    document.title = \`\${name}님\`;
  }, [isLogin, name]);

  if (!isLogin) return <p>로그인 필요</p>;
  return <input value={name} onChange={e => setName(e.target.value)} />;
}

// eslint.config.js
// import reactHooks from "eslint-plugin-react-hooks";
// export default [reactHooks.configs["recommended-latest"]];`,
      },
    ],
    points: [
      "조건은 훅 바깥이 아니라 훅 안쪽(effect 본문, 계산식)에 둔다.",
      "early return은 모든 훅 호출 뒤에 둔다.",
      "exhaustive-deps 경고는 끄지 말고 코드 구조를 고친다.",
    ],
    qa: [
      { q: "훅을 조건문 안에서 쓰면 안 되는 이유는?", a: "React는 각 훅의 state를 호출 순서로 식별해 컴포넌트의 훅 리스트에 저장합니다. 조건에 따라 호출 개수나 순서가 바뀌면 다음 렌더에서 다른 훅의 값을 읽게 되어 state가 뒤섞이기 때문입니다." },
    ],
    related: ["커스텀 훅", "use()", "ESLint"],
  },

  "라우팅(React Router)": {
    summary: "React Router는 URL에 따라 어떤 컴포넌트를 보여 줄지 정하는 라이브러리다. v7부터는 Remix와 합쳐져 단순 라이브러리 모드(BrowserRouter)와 loader·action을 쓰는 데이터/프레임워크 모드를 함께 제공한다.",
    level: "중급",
    tags: ["React Router", "라우팅", "SPA"],
    updated: "2026-12-10",
    analogy: "건물 안내 데스크다. 방문자가 \"3층 회의실\"(URL)을 말하면 해당 방(컴포넌트)으로 안내하고, 복도·로비(레이아웃)는 그대로 둔 채 방만 바꿔 준다.",
    why: "SPA는 페이지가 하나라서 URL을 직접 관리하지 않으면 새로고침·뒤로 가기·링크 공유가 동작하지 않는다. 라우터는 URL과 화면을 동기화하고, 중첩 레이아웃과 데이터 로딩 시점을 정리해 준다.",
    flow: [
      { title: "라우트 정의", desc: "path와 element(또는 Component), 중첩 children." },
      { title: "URL 변경", desc: "<Link>나 navigate()가 history.pushState로 URL만 바꾼다(새로고침 없음)." },
      { title: "매칭", desc: "현재 URL과 맞는 라우트 체인을 찾는다." },
      { title: "데이터 로딩", desc: "데이터 모드면 각 라우트 loader를 병렬 실행." },
      { title: "렌더", desc: "부모 레이아웃의 <Outlet /> 자리에 자식 라우트를 그린다." },
    ],
    flowNote: "정적 호스팅에서 새로고침 시 404가 나면 서버가 모든 경로를 index.html로 돌려주도록(SPA fallback) 설정해야 한다.",
    concepts: [
      { term: "중첩 라우트 + Outlet", desc: "공통 레이아웃 안에 자식 화면을 끼운다." },
      { term: "동적 세그먼트", desc: "/posts/:id → useParams().id." },
      { term: "loader / action", desc: "라우트 진입 전 데이터 로딩, 폼 제출 처리." },
      { term: "useSearchParams", desc: "?page=2&sort=new 같은 쿼리 상태." },
    ],
    code: [
      {
        file: "router.tsx",
        lang: "TypeScript",
        code: `import { createBrowserRouter, RouterProvider, Outlet, Link, useLoaderData, useParams } from "react-router";

function Layout() {
  return (
    <>
      <nav><Link to="/">홈</Link> <Link to="/posts">글</Link></nav>
      <main><Outlet /></main>          {/* 자식 라우트가 여기 */}
    </>
  );
}

async function postLoader({ params }: { params: { id?: string } }) {
  const res = await fetch(\`/api/posts/\${params.id}\`);
  if (!res.ok) throw new Response("Not Found", { status: 404 });
  return res.json() as Promise<{ title: string; body: string }>;
}

function PostDetail() {
  const post = useLoaderData() as { title: string; body: string };
  const { id } = useParams();
  return <article><h1>#{id} {post.title}</h1><p>{post.body}</p></article>;
}

const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    errorElement: <p>문제가 발생했습니다.</p>,
    children: [
      { index: true, element: <p>홈</p> },
      { path: "posts/:id", loader: postLoader, Component: PostDetail },
    ],
  },
]);

export const App = () => <RouterProvider router={router} />;`,
      },
    ],
    points: [
      "페이지 이동은 <a href> 대신 <Link>로(전체 새로고침 방지).",
      "필터·페이지 번호처럼 공유 가능해야 하는 상태는 URL 쿼리에 둔다.",
      "Next.js를 쓰면 파일 기반 라우팅을 쓰므로 React Router는 필요 없다.",
    ],
    qa: [
      { q: "SPA에서 새로고침하면 404가 나는 이유는?", a: "클라이언트 라우터가 URL만 바꿨기 때문에 서버에는 /posts/1 같은 실제 파일이 없습니다. 새로고침 시 서버가 그 경로를 찾다 404를 반환하므로, 모든 경로 요청에 index.html을 돌려주도록 서버나 호스팅을 설정해야 합니다." },
    ],
    related: ["라우팅과 레이아웃", "동적 세그먼트", "코드 스플리팅"],
  },

  "에러 바운더리": {
    summary: "에러 바운더리는 자식 컴포넌트 트리의 렌더 중 에러를 잡아 앱 전체가 하얗게 죽는 대신 대체 UI를 보여 주는 컴포넌트다. 이벤트 핸들러와 비동기 코드의 에러는 잡지 못하므로 그쪽은 try/catch로 처리한다.",
    level: "중급",
    tags: ["React", "에러 처리"],
    updated: "2026-12-10",
    analogy: "건물의 방화문이다. 한 방(위젯)에서 불이 나도 방화문이 닫혀 그 구역만 \"점검 중\" 안내를 붙이고 나머지 층은 정상 운영된다.",
    why: "React는 렌더 중 처리되지 않은 에러가 나면 전체 트리를 언마운트한다. 댓글 위젯 하나의 버그로 결제 페이지 전체가 빈 화면이 되는 것을 막으려면 영역별 경계가 필요하다.",
    flow: [
      { title: "에러 발생", desc: "자식의 렌더·생명주기·생성자에서 throw." },
      { title: "전파", desc: "가장 가까운 에러 바운더리까지 위로 올라간다." },
      { title: "상태 전환", desc: "getDerivedStateFromError로 hasError=true." },
      { title: "대체 UI", desc: "fallback을 렌더. componentDidCatch에서 로깅." },
      { title: "복구", desc: "reset 버튼이나 key 변경으로 다시 시도." },
    ],
    flowNote: "에러 바운더리는 아직 클래스 컴포넌트로만 만들 수 있다. 실무에서는 react-error-boundary 패키지를 주로 쓴다.",
    concepts: [
      { term: "잡는 것", desc: "렌더, 생명주기, 하위 생성자, Suspense의 use() 거절." },
      { term: "못 잡는 것", desc: "이벤트 핸들러, setTimeout, 바운더리 자신의 에러, SSR." },
      { term: "세분화", desc: "페이지 전체 + 위젯 단위로 여러 겹 배치." },
      { term: "에러 리포팅", desc: "onError/componentDidCatch에서 Sentry 등으로 전송." },
    ],
    code: [
      {
        file: "Dashboard.tsx",
        lang: "TypeScript",
        code: `import { ErrorBoundary, useErrorBoundary } from "react-error-boundary";
import { Suspense } from "react";

function Fallback({ error, resetErrorBoundary }: { error: Error; resetErrorBoundary: () => void }) {
  return (
    <div role="alert">
      <p>이 영역을 불러오지 못했습니다: {error.message}</p>
      <button onClick={resetErrorBoundary}>다시 시도</button>
    </div>
  );
}

// 이벤트 핸들러 에러를 바운더리로 넘기고 싶을 때
function SaveButton() {
  const { showBoundary } = useErrorBoundary();
  return (
    <button onClick={async () => {
      try { await fetch("/api/save", { method: "POST" }); }
      catch (e) { showBoundary(e); }
    }}>저장</button>
  );
}

export function Dashboard() {
  return (
    <>
      <ErrorBoundary FallbackComponent={Fallback} onError={e => console.error("report", e)}>
        <Suspense fallback={<p>로딩…</p>}>
          <SalesChart />
        </Suspense>
      </ErrorBoundary>
      <ErrorBoundary FallbackComponent={Fallback}>
        <Comments /><SaveButton />
      </ErrorBoundary>
    </>
  );
}
declare function SalesChart(): JSX.Element;
declare function Comments(): JSX.Element;`,
      },
    ],
    points: [
      "앱 최상단 1개 + 독립 위젯마다 1개씩 둔다.",
      "Suspense와 짝으로 둔다: 로딩은 Suspense, 실패는 ErrorBoundary.",
      "Next.js App Router는 error.tsx 파일이 자동으로 에러 바운더리가 된다.",
    ],
    qa: [
      { q: "에러 바운더리가 잡지 못하는 에러는?", a: "이벤트 핸들러 안의 에러, setTimeout이나 Promise 같은 비동기 코드의 에러, 서버 사이드 렌더링 중 에러, 에러 바운더리 자체에서 난 에러는 잡지 못합니다. 이벤트 핸들러는 try/catch로 처리하거나 showBoundary 같은 방법으로 바운더리에 넘깁니다." },
    ],
    related: ["Suspense", "use()", "Server Actions"],
  },

  "폼 라이브러리(react-hook-form)": {
    summary: "react-hook-form은 입력값을 비제어(ref) 방식으로 관리해 타이핑마다 폼 전체가 리렌더되지 않게 하는 폼 라이브러리다. zod 같은 스키마로 검증 규칙과 TypeScript 타입을 한 곳에서 정의한다.",
    level: "중급",
    tags: ["React", "폼", "검증"],
    updated: "2026-12-10",
    analogy: "모든 손님의 말을 비서가 받아 적던 방식(제어 컴포넌트) 대신, 손님이 각자 서식에 쓰고 비서는 제출할 때와 오류가 있을 때만 확인하는 방식이다. zod 스키마는 서식 작성 규칙표다.",
    why: "필드가 20개인 회원가입 폼을 useState로 만들면 state, onChange, 에러 메시지, touched 여부, 제출 중 상태를 다 직접 관리해야 하고 입력마다 전체가 리렌더된다. 라이브러리는 이 반복을 없애고 성능도 챙긴다.",
    flow: [
      { title: "스키마 정의", desc: "zod로 필드 규칙과 에러 메시지 작성." },
      { title: "useForm", desc: "resolver로 스키마 연결, 기본값 설정." },
      { title: "register", desc: "{...register(\"email\")}로 input을 폼에 등록." },
      { title: "검증", desc: "제출 시(또는 mode에 따라 blur/change 시) 스키마로 검증." },
      { title: "handleSubmit", desc: "통과하면 타입이 보장된 data로 onSubmit 호출." },
    ],
    flowNote: "UI 라이브러리처럼 ref를 못 받는 제어 컴포넌트는 Controller로 감싸 연결한다.",
    concepts: [
      { term: "register", desc: "name, ref, onChange, onBlur를 한 번에 연결." },
      { term: "formState", desc: "errors, isSubmitting, isDirty 등 폼 상태." },
      { term: "zodResolver", desc: "zod 스키마를 검증기로 사용." },
      { term: "z.infer", desc: "스키마에서 TypeScript 타입 자동 생성." },
    ],
    code: [
      {
        file: "SignupForm.tsx",
        lang: "TypeScript",
        code: `import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const schema = z
  .object({
    email: z.string().email("이메일 형식이 아닙니다."),
    password: z.string().min(8, "8자 이상 입력하세요."),
    confirm: z.string(),
    age: z.coerce.number().int().min(14, "만 14세 이상만 가입할 수 있습니다."),
  })
  .refine(v => v.password === v.confirm, { path: ["confirm"], message: "비밀번호가 다릅니다." });

type FormValues = z.infer<typeof schema>;        // 타입 자동 생성

export function SignupForm() {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    mode: "onBlur",                                // 포커스 벗어날 때 검증
  });

  const onSubmit = async (data: FormValues) => {
    await fetch("/api/signup", { method: "POST", body: JSON.stringify(data) });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate>
      <input {...register("email")} placeholder="이메일" />
      {errors.email && <small>{errors.email.message}</small>}

      <input type="password" {...register("password")} />
      {errors.password && <small>{errors.password.message}</small>}

      <input type="password" {...register("confirm")} />
      {errors.confirm && <small>{errors.confirm.message}</small>}

      <input type="number" {...register("age")} />
      {errors.age && <small>{errors.age.message}</small>}

      <button disabled={isSubmitting}>{isSubmitting ? "가입 중…" : "가입"}</button>
    </form>
  );
}`,
      },
    ],
    points: [
      "검증 규칙은 스키마 한 곳에. 같은 zod 스키마를 서버에서도 재사용할 수 있다.",
      "필드 값을 화면에 실시간으로 보여야 할 때만 watch를 쓴다(리렌더 발생).",
      "서버 에러는 setError(\"email\", { message })로 필드에 붙인다.",
    ],
    qa: [
      { q: "react-hook-form이 성능에 유리한 이유는?", a: "입력값을 React state가 아닌 DOM(ref)에 두는 비제어 방식이라 타이핑할 때마다 폼 전체가 리렌더되지 않습니다. 검증 결과나 구독한 값이 바뀔 때만 필요한 부분이 렌더됩니다." },
    ],
    related: ["폼 다루기", "Actions", "제네릭"],
  },

  "프론트엔드 인증 처리": {
    summary: "프론트엔드 인증은 로그인 후 받은 세션/토큰을 안전하게 보관하고, 요청마다 붙이고, 만료되면 갱신하며, 권한 없는 화면 접근을 막는 일이다. 토큰은 HttpOnly 쿠키에 두고, 화면 가드는 UX일 뿐 실제 권한 검사는 서버가 한다.",
    level: "중급",
    tags: ["인증", "보안", "React"],
    updated: "2026-12-10",
    analogy: "놀이공원 손목 밴드다. 입구(로그인)에서 밴드(쿠키)를 채워 주면 놀이기구마다(API) 직원이 밴드를 확인한다. 안내 지도에서 VIP 구역을 숨기는 것(라우트 가드)은 편의일 뿐, VIP 구역 입구의 직원(서버 검사)이 진짜 보안이다.",
    why: "토큰을 localStorage에 두면 XSS 한 번에 탈취되고, 프론트에서만 권한을 막으면 개발자 도구로 API를 직접 호출해 우회된다. 액세스 토큰 만료 시 동시 요청 여러 개가 각자 갱신을 시도하는 경쟁 문제도 흔하다.",
    flow: [
      { title: "로그인", desc: "아이디·비밀번호 POST → 서버가 HttpOnly 쿠키(세션 또는 토큰) 설정." },
      { title: "요청", desc: "fetch(..., { credentials: \"include\" })로 쿠키 자동 전송." },
      { title: "사용자 정보", desc: "/api/me로 로그인 여부·역할을 받아 화면 상태에 반영." },
      { title: "만료 처리", desc: "401이면 refresh 한 번만 시도 후 원래 요청 재시도, 실패 시 로그인 이동." },
      { title: "로그아웃", desc: "서버가 쿠키 삭제·토큰 폐기, 클라이언트 캐시 초기화." },
    ],
    flowNote: "쿠키 인증은 CSRF 방어(SameSite=Lax, CSRF 토큰)가 함께 필요하다. 다른 도메인 API면 CORS credentials 설정도 맞춘다.",
    concepts: [
      { term: "세션 vs JWT", desc: "세션은 서버 저장·즉시 폐기 쉬움, JWT는 무상태·폐기 어려움." },
      { term: "Access/Refresh 토큰", desc: "짧은 액세스 토큰 + 긴 리프레시 토큰으로 갱신." },
      { term: "라우트 가드", desc: "로그인 안 됐으면 로그인 페이지로 보내는 UX 처리." },
      { term: "단일 갱신", desc: "동시 401에도 refresh 요청은 한 번만." },
    ],
    code: [
      {
        file: "api.ts",
        lang: "TypeScript",
        code: `// 동시 401이 와도 refresh는 한 번만
let refreshing: Promise<boolean> | null = null;

async function refresh() {
  refreshing ??= fetch("/api/auth/refresh", { method: "POST", credentials: "include" })
    .then(r => r.ok)
    .finally(() => { refreshing = null; });
  return refreshing;
}

export async function api<T>(url: string, init: RequestInit = {}): Promise<T> {
  const opts = { ...init, credentials: "include" as const };
  let res = await fetch(url, opts);
  if (res.status === 401 && (await refresh())) {
    res = await fetch(url, opts);                 // 원래 요청 재시도
  }
  if (res.status === 401) {
    location.href = \`/login?next=\${encodeURIComponent(location.pathname)}\`;
    throw new Error("UNAUTHORIZED");
  }
  if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
  return res.json();
}

// 라우트 가드 (React Router)
// function RequireAuth({ children }) {
//   const { user, isLoading } = useMe();         // /api/me
//   if (isLoading) return <Spinner />;
//   if (!user) return <Navigate to="/login" replace />;
//   return children;
// }`,
      },
    ],
    points: [
      "토큰은 HttpOnly·Secure·SameSite 쿠키. JS에서 읽을 일이 없게 설계한다.",
      "프론트 권한 체크는 화면 숨김용. 모든 API는 서버에서 다시 권한을 검사한다.",
      "로그아웃 시 TanStack Query 캐시 등 사용자 데이터도 비운다.",
    ],
    qa: [
      { q: "Access Token이 만료되면 프론트에서 어떻게 처리하나요?", a: "API가 401을 반환하면 리프레시 토큰으로 갱신 요청을 한 번만 보내고, 성공하면 실패했던 요청을 재시도합니다. 동시에 여러 요청이 실패해도 갱신은 하나의 Promise를 공유해 한 번만 하며, 갱신도 실패하면 로그인 페이지로 보냅니다." },
    ],
    related: ["브라우저 저장소", "미들웨어", "TanStack Query"],
  },

  Actions: {
    summary: "React 19의 Actions는 비동기 함수를 Transition 안에서 실행해 대기 상태, 에러, 낙관적 업데이트, 폼 초기화를 React가 관리하게 하는 기능이다. <form action={fn}>, useActionState, useFormStatus로 구성된다.",
    level: "중급",
    tags: ["React 19", "폼", "비동기"],
    updated: "2026-12-10",
    analogy: "택배 접수 창구다. 고객(사용자)이 상자를 내밀면(form 제출) 창구 직원(React)이 접수 중 표시를 켜고, 처리 결과(성공·오류 메시지)를 돌려주며, 다음 손님을 위해 서식을 비운다. 개발자는 \"상자를 어떻게 처리할지\"만 적으면 된다.",
    why: "React 18까지 제출 처리는 isPending, error state를 직접 만들고 try/finally로 관리해야 했다. Actions는 이 반복 코드를 없애고, Next.js Server Actions와 같은 모델로 클라이언트·서버 제출을 통일한다.",
    flow: [
      { title: "액션 정의", desc: "async (prevState, formData) => 새 상태." },
      { title: "연결", desc: "const [state, formAction, isPending] = useActionState(action, 초기값)." },
      { title: "제출", desc: "<form action={formAction}> → Transition 안에서 액션 실행." },
      { title: "대기", desc: "isPending=true, 자식은 useFormStatus로 pending 확인." },
      { title: "완료", desc: "반환값이 새 state, 비제어 필드는 자동 초기화." },
    ],
    flowNote: "action 속성에 함수를 넘기면 preventDefault가 필요 없고, JS 로드 전 제출도 서버 액션이면 동작(점진적 향상)한다.",
    concepts: [
      { term: "useActionState", desc: "액션 결과 state + 감싼 액션 + isPending." },
      { term: "useFormStatus", desc: "가장 가까운 부모 form의 pending, data 읽기(react-dom)." },
      { term: "async Transition", desc: "startTransition(async () => …)도 Action이다." },
      { term: "폼 자동 리셋", desc: "액션 성공 후 비제어 입력이 초기화된다." },
    ],
    code: [
      {
        file: "CommentForm.tsx",
        lang: "TypeScript",
        code: `import { useActionState } from "react";
import { useFormStatus } from "react-dom";

type State = { error: string | null; count: number };

async function addComment(prev: State, formData: FormData): Promise<State> {
  const text = String(formData.get("text") ?? "").trim();
  if (!text) return { ...prev, error: "내용을 입력하세요." };
  const res = await fetch("/api/comments", { method: "POST", body: JSON.stringify({ text }) });
  if (!res.ok) return { ...prev, error: "등록에 실패했습니다." };
  return { error: null, count: prev.count + 1 };
}

function SubmitButton() {
  const { pending } = useFormStatus();        // 부모 form 상태
  return <button disabled={pending}>{pending ? "등록 중…" : "등록"}</button>;
}

export function CommentForm() {
  const [state, formAction, isPending] = useActionState(addComment, { error: null, count: 0 });
  return (
    <form action={formAction}>
      <textarea name="text" disabled={isPending} />
      <SubmitButton />
      {state.error && <p role="alert">{state.error}</p>}
      <small>이번 세션에 {state.count}개 작성</small>
    </form>
  );
}`,
      },
    ],
    points: [
      "useFormStatus는 form 안의 자식 컴포넌트에서만 동작한다.",
      "액션의 반환값을 state로 쓰므로 에러도 throw 대신 값으로 돌려주는 편이 다루기 쉽다.",
      "즉각적인 화면 반영이 필요하면 useOptimistic과 함께 쓴다.",
    ],
    qa: [
      { q: "React 19 Actions가 해결하는 문제는?", a: "비동기 제출 시 직접 관리하던 pending, error, 낙관적 업데이트, 폼 초기화를 React가 Transition 기반으로 처리하게 해 반복 코드를 줄입니다. 같은 API로 클라이언트 함수와 서버 액션을 모두 다룰 수 있습니다." },
    ],
    related: ["useOptimistic", "Server Actions", "Transition"],
  },

  "use()": {
    summary: "use()는 Promise나 Context를 렌더 중에 읽는 React 19 API다. Promise를 넘기면 끝날 때까지 컴포넌트를 suspend하고, 다른 훅과 달리 조건문·반복문 안에서도 호출할 수 있다.",
    level: "중급",
    tags: ["React 19", "Suspense", "비동기"],
    updated: "2026-12-10",
    analogy: "택배 송장(Promise)을 받아 든 직원이 \"물건이 도착할 때까지 이 창구는 잠시 닫습니다\"(Suspense fallback) 하고, 도착하면 바로 내용물을 꺼내 쓰는 것이다.",
    why: "useEffect에서 fetch하면 첫 렌더 → effect → 요청 → 다시 렌더로 늦고, 로딩·에러 state를 직접 관리해야 한다. use()는 \"데이터가 준비됐다고 가정하고\" 컴포넌트를 쓰게 하고, 로딩과 에러는 Suspense·에러 바운더리에 맡긴다.",
    flow: [
      { title: "Promise 생성", desc: "서버 컴포넌트, 라우터 loader, 캐시된 함수 등 렌더 밖에서 만든다." },
      { title: "전달", desc: "props로 자식에게 Promise를 넘긴다." },
      { title: "use(promise)", desc: "pending이면 suspend → 가장 가까운 Suspense fallback." },
      { title: "resolve", desc: "React가 다시 렌더하며 use가 값을 반환." },
      { title: "reject", desc: "에러가 던져져 에러 바운더리가 처리." },
    ],
    flowNote: "클라이언트 컴포넌트 렌더 안에서 fetch()로 Promise를 새로 만들면 렌더마다 새 Promise라 무한 대기한다. 반드시 캐시되거나 바깥에서 만든 Promise를 넘긴다.",
    concepts: [
      { term: "조건부 호출 가능", desc: "if (show) use(ThemeContext)처럼 써도 된다." },
      { term: "use(Context)", desc: "useContext와 같지만 조건부로 읽을 수 있다." },
      { term: "서버 → 클라이언트 스트리밍", desc: "서버 컴포넌트가 await 없이 Promise를 넘기면 클라이언트가 use로 받는다." },
      { term: "안정적인 Promise", desc: "같은 요청이면 같은 Promise 객체여야 한다." },
    ],
    code: [
      {
        file: "app/posts/[id]/page.tsx",
        lang: "TypeScript",
        code: `// 서버 컴포넌트 (Next.js App Router)
import { Suspense } from "react";
import { Comments } from "./Comments";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const post = await getPost(id);              // 본문은 기다림
  const commentsPromise = getComments(id);     // 댓글은 await 없이 넘김 → 스트리밍
  return (
    <article>
      <h1>{post.title}</h1>
      <Suspense fallback={<p>댓글 로딩…</p>}>
        <Comments promise={commentsPromise} />
      </Suspense>
    </article>
  );
}
declare function getPost(id: string): Promise<{ title: string }>;
declare function getComments(id: string): Promise<{ id: number; text: string }[]>;

// ./Comments.tsx
// "use client";
// import { use } from "react";
// export function Comments({ promise }: { promise: Promise<{ id: number; text: string }[]> }) {
//   const comments = use(promise);
//   return <ul>{comments.map(c => <li key={c.id}>{c.text}</li>)}</ul>;
// }`,
      },
    ],
    points: [
      "use()는 Suspense·에러 바운더리와 짝으로 쓴다.",
      "클라이언트 단독 앱의 데이터 요청은 use보다 TanStack Query(useSuspenseQuery)가 실용적이다.",
      "try/catch로 use를 감싸지 않는다. 에러는 바운더리가 잡는다.",
    ],
    qa: [
      { q: "use()가 다른 훅과 다른 점은?", a: "조건문이나 반복문 안에서도 호출할 수 있고, Promise를 받아 준비될 때까지 컴포넌트를 suspend시킬 수 있습니다. Context도 읽을 수 있어 조건부 useContext처럼 쓸 수 있습니다." },
    ],
    related: ["Suspense", "Server vs Client Component", "에러 바운더리"],
  },

  useOptimistic: {
    summary: "useOptimistic은 서버 응답을 기다리지 않고 성공을 가정한 값을 즉시 화면에 보여 주는 React 19 훅이다. 액션이 끝나면 낙관적 값은 자동으로 사라지고 실제 state로 돌아가므로 실패 시 롤백 코드가 따로 필요 없다.",
    level: "중급",
    tags: ["React 19", "UX", "낙관적 업데이트"],
    updated: "2026-12-10",
    analogy: "메신저에서 메시지를 보내면 일단 회색 말풍선(보내는 중)으로 바로 보이고, 전송이 끝나면 진짜 말풍선으로 바뀌거나 실패 표시가 뜨는 것과 같다.",
    why: "좋아요, 댓글 작성 같은 작업에서 응답을 기다리면 수백 ms 동안 반응이 없어 느리게 느껴진다. 직접 구현하면 임시 상태와 롤백 로직이 복잡해지는데, useOptimistic은 액션 수명에 맞춰 이를 자동 관리한다.",
    flow: [
      { title: "선언", desc: "const [optimistic, addOptimistic] = useOptimistic(state, reducer)" },
      { title: "액션 시작", desc: "Transition/폼 액션 안에서 addOptimistic(임시값)." },
      { title: "즉시 표시", desc: "optimistic에 임시값이 합쳐져 바로 렌더." },
      { title: "서버 요청", desc: "await로 실제 작업 수행." },
      { title: "정리", desc: "액션 종료 시 낙관적 값 폐기 → 갱신된 실제 state 표시(실패면 원래대로)." },
    ],
    flowNote: "addOptimistic은 반드시 액션(Transition) 안에서 호출해야 한다. 밖에서 호출하면 경고와 함께 즉시 사라진다.",
    concepts: [
      { term: "낙관적 업데이트", desc: "성공을 가정하고 먼저 화면을 바꾸는 패턴." },
      { term: "기준 state", desc: "첫 인자. 실제 데이터(서버 확정값)." },
      { term: "reducer", desc: "(현재, 임시값) => 화면에 보여 줄 값." },
      { term: "자동 롤백", desc: "액션이 끝나면 기준 state로 복귀." },
    ],
    code: [
      {
        file: "Chat.tsx",
        lang: "TypeScript",
        code: `import { useOptimistic, useState, startTransition } from "react";

type Msg = { id: string; text: string; sending?: boolean };

export function Chat({ initial }: { initial: Msg[] }) {
  const [messages, setMessages] = useState(initial);
  const [optimistic, addOptimistic] = useOptimistic(
    messages,
    (current: Msg[], text: string) => [...current, { id: "temp", text, sending: true }],
  );

  async function send(formData: FormData) {
    const text = String(formData.get("text"));
    addOptimistic(text);                               // 즉시 회색 말풍선
    try {
      const saved: Msg = await fetch("/api/messages", { method: "POST", body: text }).then(r => r.json());
      startTransition(() => setMessages(prev => [...prev, saved]));   // 확정값 반영
    } catch {
      alert("전송 실패");                               // 낙관적 값은 자동으로 사라짐
    }
  }

  return (
    <>
      <ul>
        {optimistic.map(m => (
          <li key={m.id} style={{ opacity: m.sending ? 0.5 : 1 }}>{m.text}</li>
        ))}
      </ul>
      <form action={send}><input name="text" /><button>보내기</button></form>
    </>
  );
}`,
      },
    ],
    points: [
      "실패 가능성이 낮고 되돌려도 혼란이 적은 작업(좋아요, 댓글, 토글)에 쓴다.",
      "결제·삭제처럼 되돌리면 혼란스러운 작업에는 쓰지 않는다.",
      "TanStack Query를 쓰면 onMutate로 같은 패턴을 구현한다.",
    ],
    qa: [
      { q: "낙관적 업데이트에서 실패하면 어떻게 되나요?", a: "useOptimistic의 낙관적 값은 액션이 끝나면 자동으로 버려지고 기준 state가 다시 표시됩니다. 실패해서 기준 state를 갱신하지 않았다면 원래 화면으로 돌아가므로 별도 롤백 코드 없이 에러 안내만 추가하면 됩니다." },
    ],
    related: ["Actions", "낙관적 업데이트", "TanStack Query"],
  },

  "React Compiler": {
    summary: "React Compiler는 빌드 시점에 컴포넌트와 훅을 분석해 useMemo·useCallback·React.memo에 해당하는 메모이제이션을 자동으로 넣어 주는 컴파일러다. 2025년 10월 1.0이 나왔고, React 17 이상에서 Babel 플러그인으로 쓴다.",
    level: "중급",
    tags: ["React Compiler", "성능", "빌드"],
    updated: "2026-12-10",
    analogy: "사람이 일일이 \"이건 메모해 두자\"고 포스트잇을 붙이던 일을, 문서 전체를 읽은 편집자(컴파일러)가 필요한 곳마다 정확하게 붙여 주는 것이다.",
    why: "수동 메모이제이션은 의존성 누락으로 버그가 나기 쉽고, 어디에 써야 하는지 판단도 어렵고, 코드를 지저분하게 만든다. 컴파일러는 값 단위로 더 세밀하게, 빠짐없이 메모이제이션해 \"기본적으로 빠른\" 코드를 만든다.",
    flow: [
      { title: "설치", desc: "babel-plugin-react-compiler와 eslint 규칙 추가." },
      { title: "분석", desc: "컴포넌트·훅의 데이터 흐름을 정적으로 분석." },
      { title: "규칙 확인", desc: "React 규칙(순수성, 불변성)을 어긴 함수는 건너뛴다." },
      { title: "변환", desc: "값·JSX를 캐시 슬롯에 저장하고 입력이 같으면 재사용하는 코드로 바꾼다." },
      { title: "실행", desc: "리렌더 시 바뀐 입력에 의존하는 부분만 다시 계산." },
    ],
    flowNote: "Next.js는 next.config의 reactCompiler 옵션, Vite는 @vitejs/plugin-react의 babel 플러그인으로 켠다. 문제가 있는 컴포넌트는 \"use no memo\" 지시어로 제외할 수 있다.",
    concepts: [
      { term: "자동 메모이제이션", desc: "조건부 분기 안의 값까지 세밀하게 캐시." },
      { term: "React 규칙", desc: "렌더 중 props·state 변경 금지, 훅 규칙 준수." },
      { term: "점진 도입", desc: "compilationMode: \"annotation\"으로 \"use memo\" 붙은 곳만." },
      { term: "eslint-plugin-react-hooks", desc: "컴파일러가 최적화 못 하는 코드를 경고." },
    ],
    code: [
      {
        file: "next.config.ts",
        lang: "TypeScript",
        code: `// Next.js
import type { NextConfig } from "next";
const config: NextConfig = { reactCompiler: true };
export default config;

// Vite (vite.config.ts)
// react({ babel: { plugins: [["babel-plugin-react-compiler", {}]] } })

// 컴파일 전 (사람이 작성)
function TodoList({ todos, filter }: { todos: { id: number; done: boolean }[]; filter: string }) {
  const visible = todos.filter(t => (filter === "done" ? t.done : true));
  const onClick = () => console.log(visible.length);
  return <List items={visible} onClick={onClick} />;
}
declare function List(p: { items: unknown[]; onClick: () => void }): JSX.Element;

// 컴파일 후 (개념) — 입력이 같으면 이전 결과 재사용
// const $ = _c(4);
// let visible;
// if ($[0] !== todos || $[1] !== filter) { visible = todos.filter(...); $[0]=todos; $[1]=filter; $[2]=visible; }
// else visible = $[2];
// ... onClick, JSX도 같은 방식으로 캐시`,
      },
    ],
    points: [
      "새 프로젝트는 켜고 시작하고, 수동 useMemo/useCallback은 필요한 곳에서만 남긴다.",
      "기존 프로젝트는 린트 경고부터 정리한 뒤 annotation 모드로 점진 도입한다.",
      "렌더 중 객체를 직접 수정하는 코드는 컴파일러가 최적화하지 않으므로 불변 업데이트를 지킨다.",
    ],
    qa: [
      { q: "React Compiler를 쓰면 useMemo가 필요 없나요?", a: "대부분의 경우 필요 없습니다. 컴파일러가 값과 JSX를 자동으로 메모이제이션합니다. 다만 effect 의존성으로 참조를 정확히 통제해야 하는 경우처럼 의도를 명시하고 싶을 때는 여전히 쓸 수 있습니다." },
    ],
    related: ["useMemo·useCallback", "React.memo 제대로 쓰기", "Vite와 Turbopack"],
  },
};
