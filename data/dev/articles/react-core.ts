import type { Article } from "../types";

/** React 탭: React 핵심 (Hooks·실무 패턴·React 19) */
export const REACT_CORE_ARTICLES: Record<string, Article> = {
  useState: {
    summary: "화면이 기억해야 하는 값(예: 장바구니 수량, 입력한 글자)을 저장하고, 그 값이 바뀔 때 화면도 자동으로 다시 그리게 만드는 React의 기본 기능이다. 값을 바꾸는 전용 함수를 호출해야만 화면이 새로고침된다.",
    level: "기초",
    tags: ["React", "Hooks", "state"],
    updated: "2026-12-10",
    analogy: "화이트보드와 안내 방송의 조합이다. 일반 변수는 종이에 적어 둔 메모라서 컴포넌트가 다시 실행되면 사라지지만, useState는 교실 앞 화이트보드에 값을 적어 두고 바뀔 때마다 '내용 바뀌었으니 다시 보세요!'라고 방송해서 화면을 새로 그려 준다.",
    why: "React 컴포넌트는 화면을 다시 그릴 때마다 함수 전체가 처음부터 다시 실행된다. 그래서 let count = 0 같은 일반 변수를 쓰면 클릭해서 숫자를 올려도 다음 렌더링 때 다시 0으로 초기화된다. 값이 기억되면서 동시에 바뀐 값이 화면에도 반영되게 하려면 useState가 꼭 필요하다.",
    flow: [
      { title: "첫 화면 그리기", desc: "useState(초기값)을 부르면 React가 따로 마련한 보관함에 초기값을 넣고, [현재 값, 바꾸는 함수]를 돌려준다." },
      { title: "다시 그리기", desc: "화면이 새로 그려질 때는 초기값을 무시하고 보관함에 들어 있던 최신 값을 꺼내 준다." },
      { title: "값 변경 예약", desc: "바꾸는 함수(setState)에 새 값이나 '이전 값 => 새 값' 함수를 넘기면 변경 예약 줄에 넣는다." },
      { title: "바뀐 게 있는지 확인", desc: "이전 값과 새 값이 똑같다면(Object.is 비교) 불필요하게 화면을 다시 그리지 않고 건너뛴다." },
      { title: "화면 새로 그리기", desc: "예약된 변경을 순서대로 적용한 최신 값으로 컴포넌트 함수를 다시 실행해 화면을 갱신한다." },
    ],
    flowNote: "초기값은 맨 처음 화면을 그릴 때 딱 한 번만 쓰인다. 부모에게 받은 값(props)을 초기값으로 넣었더라도, 나중에 부모 값이 바뀐다고 state가 저절로 따라 바뀌지는 않는다(필요하면 key로 초기화한다).",
    concepts: [
      { term: "지연 초기화 (Lazy Init)", desc: "useState(() => 계산())처럼 함수로 넘기면 맨 처음 한 번만 계산해서 무거운 초기 작업(예: 저장소 읽기)의 낭비를 막는다." },
      { term: "함수형 업데이트", desc: "setCount(prev => prev + 1)처럼 직전 값을 받아 계산하면 연속으로 여러 번 바꿔도 값이 꼬이지 않는다." },
      { term: "계산으로 나오는 값 (파생 상태)", desc: "장바구니 총액처럼 기존 state로 계산할 수 있는 값은 state로 또 만들지 않고 그 자리에서 바로 계산한다." },
      { term: "객체·배열 교체 원칙", desc: "기존 배열에 push하거나 객체 속성을 직접 고치지 말고, 새 배열·새 객체를 만들어 넘겨야 바뀐 줄 안다." },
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
      "기존 값으로 계산할 수 있는 값(합계, 개수 등)은 state로 따로 저장하지 않는다.",
      "연관되어 항상 같이 바뀌는 값들은 하나의 객체로 묶거나 useReducer를 쓰는 편이 깔끔하다.",
      "배열·객체를 직접 수정(push, obj.a = 1)하면 React가 '값이 안 바뀌었네'라고 착각해 화면이 멈춘다.",
    ],
    qa: [
      { q: "useState 초기값에 값 대신 함수를 넘기는 이유는?", a: "useState(heavyWork())처럼 바로 실행해서 넘기면 화면이 다시 그려질 때마다 heavyWork()가 매번 실행되고 결과만 버려집니다. 반면 useState(() => heavyWork())처럼 함수를 넘기면 첫 화면을 그릴 때 딱 한 번만 실행되어 성능을 아낄 수 있습니다." },
    ],
    related: ["state와 이벤트 처리", "useRef", "훅 규칙"],
  },

  useRef: {
    summary: "화면이 다시 그려져도 값을 잃지 않고 기억하지만, 값이 바뀌어도 화면을 다시 그리지는 않는 '조용한 보관함'이다. 입력창에 커서를 옮기거나(HTML 요소 직접 조작) 타이머 번호처럼 화면에 보일 필요 없는 값을 담아 둘 때 쓴다.",
    level: "기초",
    tags: ["React", "Hooks", "DOM"],
    updated: "2026-12-10",
    analogy: "useState가 손님이 보는 메뉴판이라면 useRef는 카운터 밑 서랍이다. 메뉴판을 고치면 가게를 다시 안내해야(화면 다시 그리기) 하지만, 서랍 안에 펜이나 영수증을 넣었다 빼는 건 손님 화면을 다시 그릴 필요가 없다.",
    why: "입력창에 자동으로 커서(포커스)를 두거나, 스크롤 위치를 옮기거나, 타이머 번호(ID)를 기억해야 할 때가 있다. 이런 값까지 useState에 넣으면 값이 바뀔 때마다 화면 전체가 불필요하게 다시 그려지고, 일반 변수에 넣으면 리렌더 때마다 값이 날아간다. 그 중간 역할을 해 주는 것이 useRef다.",
    flow: [
      { title: "보관함 만들기", desc: "const ref = useRef(초기값)을 호출하면 { current: 초기값 } 형태의 상자가 하나 생긴다." },
      { title: "화면 요소에 연결", desc: "<input ref={ref} />처럼 붙이면 화면이 실제로 그려진 뒤 ref.current에 그 HTML 요소(DOM: 브라우저 화면 요소)가 들어간다." },
      { title: "필요할 때 꺼내 쓰기", desc: "버튼 클릭이나 useEffect 안에서 ref.current.focus()처럼 직접 요소를 다룬다." },
      { title: "조용히 값 바꾸기", desc: "ref.current = 타이머ID처럼 값을 바꿔도 화면은 다시 그려지지 않고 즉시 바뀐다." },
    ],
    flowNote: "화면을 그리는 도중(return 문 위)에는 ref.current를 읽거나 고치지 않는 것이 좋다. 화면에 꼭 보여 줘야 하는 값이라면 useRef 대신 useState를 써야 한다.",
    concepts: [
      { term: "HTML 요소 연결 (DOM ref)", desc: "JSX의 ref 속성에 넣어 두면 실제 화면에 만들어진 input이나 div 요소에 직접 접근할 수 있다." },
      { term: "화면과 무관한 값 보관", desc: "타이머 ID, 직전 렌더링 값, 중복 클릭 방지 플래그 등 화면에 그릴 필요 없는 값을 담는다." },
      { term: "ref를 일반 속성(prop)으로 전달", desc: "React 19부터는 자식 컴포넌트에 ref를 그냥 prop처럼 넘길 수 있다(예전에는 forwardRef로 감싸야 했다)." },
      { term: "ref 콜백", desc: "ref={node => ...}처럼 함수를 넘기면 요소가 화면에 붙고 떨어질 때 실행되어 크기를 재거나 정리할 수 있다." },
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
      "화면에 보여야 하는 데이터는 useState, 화면에 안 보이고 내부에서만 기억할 값은 useRef를 쓴다.",
      "HTML 요소(DOM) 직접 조작은 포커스 이동·스크롤·크기 측정처럼 React 문법만으로 안 될 때만 사용한다.",
      "React 18 이하 코드에서는 자식 컴포넌트에 ref를 넘길 때 forwardRef라는 래퍼가 필요했음을 알아두자.",
    ],
    qa: [
      { q: "useRef와 useState는 둘 다 값을 기억하는데 뭐가 다른가요?", a: "둘 다 화면이 다시 그려져도 값을 유지합니다. 하지만 useState는 값을 바꾸면 화면을 다시 그리고 다음 렌더링부터 새 값이 보이는 반면, useRef는 current 값을 바꿔도 화면을 다시 그리지 않고 그 즉시 값이 바뀝니다." },
    ],
    related: ["useState", "useEffect와 의존성 배열", "리플로우를 부르는 코드"],
  },

  "useMemo·useCallback": {
    summary: "useMemo는 오래 걸리는 계산 결과를 메모해 두었다가 재료(의존성)가 같으면 다시 계산하지 않고 꺼내 쓰는 기능이고, useCallback은 함수 자체를 매번 새로 만들지 않고 재사용하게 해 주는 기능이다. 정말 느린 계산을 아끼거나, 최적화된 자식 컴포넌트가 불필요하게 다시 그려지는 걸 막을 때만 쓴다.",
    level: "중급",
    tags: ["React", "Hooks", "성능"],
    updated: "2026-12-10",
    analogy: "useMemo는 복잡한 곱셈 답을 포스트잇에 적어 두고 숫자가 안 바뀌었으면 계산기 두드리지 않고 답만 읽는 것이고, useCallback은 같은 내용의 명함을 매번 새로 인쇄하지 않고 서랍에 있던 기존 명함을 그대로 건네주는 것이다. 명함이 새것인지 헌것인지 따지는 상대(React.memo 자식)가 있을 때만 의미가 있다.",
    why: "React 컴포넌트가 다시 실행될 때마다 안에 있던 계산과 함수는 매번 새로 만들어진다. 겉보기엔 똑같은 함수라도 컴퓨터 입장에서는 '새로 만든 다른 함수'로 보기 때문에, 이를 props로 받는 최적화된 자식 컴포넌트(React.memo)가 '어? props가 바뀌었네!' 하고 덩달아 다시 그려진다. 반대로 아무 곳에나 남발하면 기억해 두는 비용만 늘고 코드가 복잡해진다.",
    flow: [
      { title: "첫 실행", desc: "계산 결과(useMemo) 또는 함수(useCallback)를 만들고, 지켜볼 재료 목록(의존성 배열)과 함께 저장한다." },
      { title: "다음 렌더링", desc: "지켜볼 재료 목록의 값들이 이전과 같은지 하나씩 비교(Object.is)한다." },
      { title: "재료가 그대로면", desc: "새로 계산하거나 함수를 만들지 않고, 아까 저장해 둔 결과나 함수를 그대로 돌려준다." },
      { title: "재료가 바뀌었으면", desc: "그때만 새로 계산하거나 새 함수를 만들어 저장하고 돌려준다." },
    ],
    flowNote: "최신 React Compiler를 도입하면 이런 기억(메모이제이션) 작업을 컴파일러가 알아서 처리해 주므로, 사람이 일일이 useMemo·useCallback을 적을 일이 크게 줄어든다.",
    concepts: [
      { term: "참조 동일성 (새 객체 vs 같은 객체)", desc: "자바스크립트에서는 내용물이 같아도 {} !== {}다. 매번 새로 만들면 무조건 다른 값으로 취급된다." },
      { term: "useCallback과 useMemo의 관계", desc: "useCallback(함수, 재료)는 사실 useMemo(() => 함수, 재료)를 짧게 쓴 것과 똑같다." },
      { term: "정말 비싼 계산이란?", desc: "수천 개 목록 정렬·필터링처럼 눈에 띄게 시간이 걸리는(보통 1ms 이상) 작업이다. 단순 문자열 합치기엔 필요 없다." },
      { term: "낡은 값 버그 (stale closure)", desc: "의존성 배열에 필요한 변수를 빼먹으면 함수가 예전 값을 계속 붙잡고 있는 버그가 생긴다." },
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
      "무작정 쓰지 말고, 실제로 느린 곳이 확인되었을 때만 적용한다.",
      "useCallback은 받는 자식 컴포넌트가 React.memo로 감싸져 있거나, useEffect의 의존성에 들어갈 때만 효과가 있다.",
      "의존성 배열에는 안에서 쓴 값을 빠뜨리지 않도록 코드 검사 도구(ESLint)의 경고를 꼭 지킨다.",
    ],
    qa: [
      { q: "useMemo와 useCallback의 차이는 무엇인가요?", a: "useMemo는 함수를 실행해서 나온 '결과값'을 기억하고, useCallback은 '함수 그 자체'를 기억합니다. 둘 다 의존성 배열에 넣은 값이 바뀌지 않는 한 이전에 기억해 둔 것을 그대로 재사용합니다." },
    ],
    related: ["React.memo 제대로 쓰기", "React Compiler", "stale closure"],
  },

  "커스텀 훅": {
    summary: "여러 컴포넌트에서 똑같이 반복되는 상태 관리(useState, useEffect 등) 로직을 use로 시작하는 하나의 함수로 뽑아내 재사용하는 방법이다. 데이터(state)를 공유하는 게 아니라 '동작 방식(로직)'만 공유하므로, 쓰는 컴포넌트마다 각자의 독립된 데이터를 갖는다.",
    level: "중급",
    tags: ["React", "Hooks", "재사용"],
    updated: "2026-12-10",
    analogy: "커스텀 훅은 요리 레시피다. A 식당과 B 식당(두 컴포넌트)이 똑같은 김치찌개 레시피(커스텀 훅)를 보고 끓여도, 각자 자기 냄비(state)에서 따로 끓기 때문에 A 식당 손님이 소금을 더 넣어도 B 식당 찌개 맛이 변하지 않는다.",
    why: "예를 들어 '인터넷 연결 상태 확인', '창 크기 추적', '검색어 입력 지연(디바운스)' 같은 기능을 5개 페이지에 넣어야 할 때, 매번 useState와 useEffect를 복사해 붙이면 나중에 고칠 때 5군데를 다 찾아 고쳐야 한다. 커스텀 훅으로 묶어 두면 컴포넌트 코드는 훨씬 짧고 읽기 쉬워진다.",
    flow: [
      { title: "반복 패턴 발견", desc: "여러 컴포넌트에서 비슷한 useState + useEffect 코드가 겹치는 걸 찾는다." },
      { title: "함수로 뽑아내기", desc: "이름이 반드시 use로 시작하는 함수(예: useDebounce)를 만들고 그 안에 훅들을 옮긴다." },
      { title: "필요한 값 돌려주기", desc: "컴포넌트에서 쓸 값이나 함수만 골라서 return한다." },
      { title: "각자 따로 실행", desc: "두 컴포넌트가 같은 훅을 호출해도 각자의 저장 공간(state)이 따로 생긴다." },
    ],
    flowNote: "함수 이름이 use로 시작해야 React와 코드 검사 도구(린터)가 '아, 이건 훅이구나' 하고 규칙을 검사해 준다. 만약 안에서 React 훅을 하나도 안 쓴다면 use를 붙이지 말고 일반 함수로 만들면 된다.",
    concepts: [
      { term: "상태가 아닌 로직 재사용", desc: "값을 공유하고 싶을 때 쓰는 게 아니다. 데이터를 만드는 방법만 빌려 쓰는 것이다." },
      { term: "반환 형태 고르기", desc: "돌려줄 값이 1~2개면 배열 [값, 함수], 3개 이상이거나 이름을 붙이고 싶으면 객체 { data, loading }로 반환한다." },
      { term: "외부 상태 구독 (useSyncExternalStore)", desc: "브라우저 온라인 여부나 창 크기처럼 React 바깥 상태를 안전하게 읽어 올 때 권장하는 공식 훅이다." },
      { term: "역할에 맞는 이름 짓기", desc: "useMount처럼 모호한 이름보다 useOnline, useDebounce처럼 '무슨 기능인지' 드러나게 짓는다." },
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
      "커스텀 훅을 여러 곳에서 불러도 서로 값을 공유하지 않는다. 값을 공유하려면 부모 컴포넌트로 올리거나 Context, 전역 상태 도구를 써야 한다.",
      "구체적인 기능 단위(useDebounce, useOnline)로 만들어야 쓰기 편하다.",
      "서버에서 데이터를 불러오는(fetch) 로직은 직접 커스텀 훅으로 짜기보다 TanStack Query 같은 검증된 도구를 쓰는 편이 버그가 적다.",
    ],
    qa: [
      { q: "두 컴포넌트가 같은 커스텀 훅을 쓰면 state도 공유되나요?", a: "아니요, 공유되지 않습니다. 커스텀 훅은 상태를 다루는 '설계도(로직)'만 재사용할 뿐이며, 호출한 컴포넌트마다 각자의 독립된 state와 effect 공간이 새로 만들어집니다." },
    ],
    related: ["훅 규칙", "useEffect와 의존성 배열", "디바운스"],
  },

  "훅 규칙": {
    summary: "React의 훅(useState, useEffect 등)은 반드시 (1) 컴포넌트나 커스텀 훅의 맨 바깥 줄(최상위)에서만, (2) 화면을 그릴 때마다 항상 같은 순서와 개수로 호출해야 한다. 조건문(if)이나 반복문(for) 안에 넣으면 저장된 값들의 순서가 밀려 버그가 난다.",
    level: "기초",
    tags: ["React", "Hooks"],
    updated: "2026-12-10",
    analogy: "React는 훅을 이름이 아니라 '대기 번호표 순서'로 기억한다. 1번은 이름, 2번은 나이, 3번은 주소 칸인데, 어느 날 if 문 때문에 2번을 건너뛰어 버리면 3번 주소가 2번 나이 칸에 들어가면서 모든 값이 뒤죽박죽 섞여 버린다.",
    why: "이 규칙을 어기면 당장 에러가 안 나고 조용히 남의 값이 화면에 뜨는 무서운 버그가 생길 수도 있다. 왜 if 문이나 return 아래에 훅을 쓰면 안 되는지 이유를 알면, 에디터가 띄우는 빨간 경고(린터)를 편법으로 끄지 않고 바르게 고칠 수 있다.",
    flow: [
      { title: "렌더링 시작", desc: "React가 이 컴포넌트의 훅 보관함 목록을 맨 첫 번째 칸(1번)으로 맞춘다." },
      { title: "순서대로 읽기", desc: "코드에서 훅을 하나 만날 때마다 1번, 2번, 3번 칸을 차례대로 읽어 온다." },
      { title: "순서가 같을 때", desc: "매번 똑같은 개수와 순서로 훅이 호출되면 각자 자기 칸의 값을 정확히 찾는다." },
      { title: "순서가 깨질 때", desc: "if 문이나 조기 return 때문에 훅 개수가 달라지면 '예상보다 적은 훅이 호출됨' 에러가 나거나 값이 뒤섞인다." },
    ],
    flowNote: "유일한 예외로 React 19의 use() API는 조건문 안에서도 부를 수 있다. 그 외에 use로 시작하는 모든 훅은 반드시 최상위에서 호출해야 한다.",
    concepts: [
      { term: "최상위에서만 호출", desc: "if 문, for 반복문, 중첩된 함수, return 문 아래쪽에서는 절대 훅을 부르지 않는다." },
      { term: "React 함수 안에서만", desc: "일반 자바스크립트 유틸 함수나 클래스 컴포넌트에서는 훅을 쓸 수 없다." },
      { term: "자동 검사 도구 (ESLint)", desc: "eslint-plugin-react-hooks가 훅 순서 위반과 의존성 누락을 코드 작성 중에 바로 잡아 준다." },
      { term: "내부 저장 구조", desc: "React는 컴포넌트마다 훅들을 순서대로 줄 세워(연결 리스트) 저장하기 때문에 순서가 곧 이름 역할을 한다." },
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
      "조건에 따라 다르게 동작하고 싶다면 훅을 if 안에 넣지 말고, 훅을 먼저 부른 뒤 그 안쪽(useEffect 내부 등)에 if를 쓴다.",
      "조건부 return 문(early return)은 반드시 모든 훅 호출이 끝난 아래쪽에 둔다.",
      "의존성 배열 경고를 무시하는 주석을 달기보다, 왜 경고가 떴는지 구조를 고치는 게 안전하다.",
    ],
    qa: [
      { q: "왜 if 문 안에서 useState를 쓰면 안 되나요?", a: "React는 각 훅의 값을 변수 이름이 아니라 '호출된 순서(1번째, 2번째…)'로 구분해 저장합니다. 조건문 때문에 어떤 렌더링에서는 호출되고 어떤 렌더링에서는 건너뛰면 순서가 어긋나서 다른 훅의 값을 잘못 읽어 오기 때문입니다." },
    ],
    related: ["커스텀 훅", "use()", "ESLint"],
  },

  "라우팅(React Router)": {
    summary: "React Router는 브라우저 주소창(URL)에 따라 어떤 화면(컴포넌트)을 보여 줄지 연결해 주는 도구다. 페이지 전체를 새로고침하지 않고 주소와 화면만 부드럽게 바꿔 주며, 공통 메뉴바 안에 내용물만 갈아 끼우거나 이동 전 데이터를 미리 불러오는 기능도 제공한다.",
    level: "중급",
    tags: ["React Router", "라우팅", "SPA"],
    updated: "2026-12-10",
    analogy: "건물 로비의 안내 데스크다. 방문객이 '3층 회의실(/posts/1)'을 요청하면 건물 전체를 새로 짓지 않고(새로고침 없이), 로비와 복도(상단 메뉴·사이드바)는 그대로 둔 채 안내하는 방 화면만 쏙 바꿔 보여 준다.",
    why: "React 앱은 기본적으로 HTML 파일 하나(SPA: 단일 페이지 앱)로 돌아가기 때문에, 라우터 없이 화면만 바꾸면 주소창이 안 바뀌어서 뒤로 가기, 새로고침, 링크 공유가 전부 먹통이 된다. 라우터가 주소창과 화면을 짝지어 주고 중첩 레이아웃까지 깔끔하게 정리해 준다.",
    flow: [
      { title: "지도 그리기 (라우트 정의)", desc: "'/'는 홈, '/posts/:id'는 글 상세처럼 주소와 컴포넌트를 짝지어 등록한다." },
      { title: "주소 바꾸기", desc: "<Link>를 누르거나 navigate()를 호출하면 새로고침 없이 브라우저 주소만 바꾼다." },
      { title: "알맞은 화면 찾기", desc: "바뀐 주소와 일치하는 부모-자식 경로 목록을 찾아낸다." },
      { title: "데이터 미리 가져오기", desc: "필요한 데이터 로딩 함수(loader)가 설정되어 있으면 화면을 그리기 전에 병렬로 실행한다." },
      { title: "화면에 끼워 넣기", desc: "공통 껍데기(Layout)의 <Outlet /> 자리에 해당하는 자식 화면을 그려 넣는다." },
    ],
    flowNote: "배포한 사이트에서 하위 주소(/posts/1 등)로 들어가 새로고침했을 때 404 에러가 뜬다면, 서버가 어떤 주소로 들어오든 일단 index.html을 보내 주도록 설정(SPA fallback)해야 한다.",
    concepts: [
      { term: "중첩 라우트와 <Outlet />", desc: "상단 바·사이드바 같은 공통 틀 안에 내용물(<Outlet />)만 페이지별로 바꿔 끼운다." },
      { term: "동적 주소 (동적 세그먼트)", desc: "/posts/:id처럼 바뀌는 부분을 표시하고 useParams()로 id 값을 꺼내 쓴다." },
      { term: "loader / action", desc: "페이지에 들어가기 전 데이터 가져오기(loader)와 폼 전송 처리(action)를 라우트 단위로 맡긴다." },
      { term: "쿼리 스트링 (useSearchParams)", desc: "?page=2&sort=new처럼 검색어나 페이지 번호를 주소에 저장하고 읽어 온다." },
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
      "페이지 이동할 때는 <a href> 대신 <Link to>를 써야 화면 전체가 깜빡이며 새로고침되지 않는다.",
      "검색어, 필터, 페이지 번호처럼 남에게 링크로 공유할 수 있어야 하는 상태는 state가 아니라 주소창 쿼리에 둔다.",
      "Next.js를 사용하는 프로젝트라면 폴더 구조가 곧 주소가 되는 내장 라우팅을 쓰므로 React Router를 따로 설치할 필요가 없다.",
    ],
    qa: [
      { q: "React 앱에서 새로고침하면 404 페이지가 뜨는 이유는?", a: "화면 이동 시 React Router가 자바스크립트로 주소창만 바꾸었을 뿐, 실제로 서버 컴퓨터에 /posts/1 같은 파일이 있는 것은 아니기 때문입니다. 새로고침하면 브라우저가 서버에 그 파일을 달라고 요청했다가 404를 받게 되므로, 서버가 모든 경로 요청에 index.html을 돌려주도록 설정해야 합니다." },
    ],
    related: ["라우팅과 레이아웃", "동적 세그먼트", "코드 스플리팅"],
  },

  "에러 바운더리": {
    summary: "에러 바운더리(Error Boundary)는 화면 일부(자식 컴포넌트)를 그리다가 예상치 못한 에러가 났을 때, 앱 전체가 하얗게 멈춰 버리는 대신 '잠시 문제가 생겼습니다' 같은 대체 화면을 보여 주는 안전장치다. 단, 버튼 클릭(이벤트)이나 비동기 통신 에러는 잡지 못하므로 그쪽은 try/catch로 따로 처리해야 한다.",
    level: "중급",
    tags: ["React", "에러 처리"],
    updated: "2026-12-10",
    analogy: "건물의 방화문이다. 3층 회의실(댓글 위젯)에서 작은 불(에러)이 났을 때 방화문이 닫혀서 그 방 앞에만 '점검 중' 안내문을 붙이고, 1층 로비나 결제 창구 같은 다른 공간은 아무 문제 없이 계속 영업할 수 있게 막아 준다.",
    why: "기본적으로 React는 화면을 그리는 도중 에러를 만나면 안전을 위해 화면 전체를 지워 버린다(하얀 빈 화면). 작은 차트 위젯 하나에 오타나 undefined 에러가 났다고 사용자가 쓰던 결제 페이지 전체가 날아가면 치명적이므로, 구역별로 에러를 가두는 울타리가 필요하다.",
    flow: [
      { title: "에러 발생", desc: "하위 컴포넌트가 화면을 그리다가(렌더링) 에러를 던진다." },
      { title: "가장 가까운 울타리 찾기", desc: "에러가 위쪽 부모로 올라가다가 가장 먼저 만나는 에러 바운더리에서 멈춘다." },
      { title: "안전 모드로 전환", desc: "바운더리가 내부 상태를 '에러 남(hasError = true)'으로 바꾼다." },
      { title: "대체 화면 표시 & 기록", desc: "망가진 컴포넌트 대신 안내 화면(fallback)을 보여 주고, 에러 로그를 서버로 보낸다." },
      { title: "다시 시도", desc: "사용자가 '다시 시도' 버튼을 누르면 에러 상태를 초기화해 다시 그려 본다." },
    ],
    flowNote: "에러 바운더리는 아직 React 함수형 훅으로는 만들 수 없고 클래스 문법으로만 만들 수 있어서, 실무에서는 직접 짜지 않고 react-error-boundary 라이브러리를 설치해 간편하게 쓴다.",
    concepts: [
      { term: "잡을 수 있는 에러", desc: "화면을 그리는(렌더링) 과정이나 React 19의 use()에서 발생한 에러를 잡아낸다." },
      { term: "못 잡는 에러", desc: "버튼 클릭(onClick), setTimeout, 일반 fetch 비동기 코드, 서버 렌더링(SSR) 에러는 못 잡는다." },
      { term: "구역별 배치", desc: "앱 전체 최상단에 1개, 그리고 각 독립된 위젯(차트, 댓글 등)마다 1개씩 감싸 두면 피해 범위를 줄인다." },
      { term: "에러 기록 남기기", desc: "onError 콜백에서 Sentry 같은 오류 수집 도구로 에러 내용을 보내 원인을 파악한다." },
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
      "앱 맨 바깥에 하나 두고, 독립적인 위젯(차트, 피드 등)마다 각각 감싸 두는 것이 좋다.",
      "로딩 화면을 맡는 <Suspense>와 짝꿍이다. 로딩 중은 Suspense, 실패 시는 ErrorBoundary가 책임진다.",
      "Next.js App Router에서는 폴더 안에 error.tsx 파일만 만들면 자동으로 에러 바운더리가 된다.",
    ],
    qa: [
      { q: "에러 바운더리가 잡지 못하는 에러는 어떻게 처리하나요?", a: "버튼 클릭 같은 이벤트 핸들러나 setTimeout, 일반 비동기 요청(fetch) 안의 에러는 렌더링 중에 발생한 게 아니라서 에러 바운더리가 잡지 못합니다. 이런 곳은 try/catch로 직접 잡아서 에러 상태 state를 띄우거나, react-error-boundary의 showBoundary() 함수로 바운더리에 직접 넘겨 처리합니다." },
    ],
    related: ["Suspense", "use()", "Server Actions"],
  },

  "폼 라이브러리(react-hook-form)": {
    summary: "react-hook-form은 입력창 글자를 하나하나 state에 저장하지 않고 HTML 요소(DOM)가 스스로 값을 쥐고 있게 두어, 글자를 입력할 때마다 화면 전체가 버벅거리며 다시 그려지는 것을 막아 주는 폼 관리 도구다. 여기에 zod(조드) 같은 검사 도구를 붙이면 입력 규칙 검증과 TypeScript 타입까지 한 번에 해결된다.",
    level: "중급",
    tags: ["React", "폼", "검증"],
    updated: "2026-12-10",
    analogy: "손님이 한 글자 말할 때마다 비서가 받아 적고 전체 서류를 다시 인쇄하는 방식(기존 useState 방식) 대신, 손님에게 빈 종이(비제어 input)를 쥐여 주고 다 쓴 뒤 제출할 때만 비서가 규칙표(zod 스키마)를 보고 틀린 칸을 집어 주는 방식이다.",
    why: "입력 칸이 15~20개쯤 되는 회원가입·설문 페이지를 useState로 직접 짜면 값, 에러 메시지, 수정 여부, 제출 중 상태를 일일이 만들어야 하고, 글자 한 자 칠 때마다 폼 전체가 다시 그려져 느려진다. 폼 라이브러리를 쓰면 코드량도 확 줄고 타자 반응도 쾌적해진다.",
    flow: [
      { title: "규칙표 작성 (스키마)", desc: "zod로 '이메일 형식일 것', '비밀번호 8자 이상' 같은 규칙과 안내 문구를 정한다." },
      { title: "폼 준비 (useForm)", desc: "규칙표를 연결(zodResolver)해 폼 관리자 기능을 꺼내 온다." },
      { title: "입력창 연결 (register)", desc: "{...register('email')}을 입력창에 붙여 폼이 값을 추적하게 한다." },
      { title: "규칙 검사", desc: "제출 버튼을 누르거나 입력창에서 커서가 빠질 때(onBlur) 규칙에 맞는지 확인한다." },
      { title: "안전한 제출", desc: "검사를 모두 통과한 경우에만 깨끗한 데이터로 onSubmit 함수를 실행한다." },
    ],
    flowNote: "직접 만든 커스텀 드롭다운이나 UI 라이브러리 컴포넌트처럼 ref를 바로 받을 수 없는 입력 요소는 Controller로 한 번 감싸서 연결하면 된다.",
    concepts: [
      { term: "register", desc: "input에 name, ref, 값 변경·포커스 이벤트를 한 줄로 한꺼번에 연결해 준다." },
      { term: "formState", desc: "현재 어떤 칸에 에러가 났는지(errors), 지금 서버로 전송 중인지(isSubmitting) 알려 준다." },
      { term: "zodResolver", desc: "zod로 적은 검사 규칙표를 react-hook-form이 이해하고 검사할 수 있게 이어 주는 연결 장치다." },
      { term: "타입 자동 뽑기 (z.infer)", desc: "zod 규칙표만 적어 두면 TypeScript 데이터 타입을 따로 안 써도 자동으로 만들어 준다." },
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
      "검증 규칙은 zod 스키마 한 곳에만 적어 두면, 프론트엔드와 백엔드 서버에서 똑같은 규칙을 재사용할 수 있다.",
      "입력 중인 값을 실시간으로 화면 다른 곳에 보여 줘야 할 때만 watch를 쓴다(자주 쓰면 리렌더가 늘어난다).",
      "서버에 보냈다가 '이미 가입된 이메일' 같은 에러가 오면 setError('email', { message })로 해당 칸 아래에 띄운다.",
    ],
    qa: [
      { q: "react-hook-form을 쓰면 왜 성능이 좋아지나요?", a: "입력창 값을 React state로 매번 저장하지 않고 HTML 요소 자체(ref)에 맡겨 두는 '비제어 방식'을 쓰기 때문입니다. 덕분에 사용자가 타자를 칠 때마다 폼 전체가 다시 그려지지 않고, 에러 메시지가 뜨거나 제출할 때처럼 꼭 필요한 순간에만 화면을 갱신합니다." },
    ],
    related: ["폼 다루기", "Actions", "제네릭"],
  },

  "프론트엔드 인증 처리": {
    summary: "프론트엔드 인증은 사용자가 로그인한 뒤 서버가 준 출입증(세션 ID나 토큰)을 안전하게 간직하고, API 요청마다 함께 보내 신원을 증명하며, 출입증 유효기간이 끝나면 조용히 새 출입증으로 갈아 끼워 주는 과정이다. 출입증은 자바스크립트가 훔쳐볼 수 없는 HttpOnly 쿠키에 보관하고, 진짜 권한 차단은 반드시 서버에서 해야 한다.",
    level: "중급",
    tags: ["인증", "보안", "React"],
    updated: "2026-12-10",
    analogy: "놀이공원 팔찌와 구역 직원의 관계다. 매표소(로그인)에서 손목에 위조 방지 팔찌(HttpOnly 쿠키)를 채워 주면, 놀이기구(API) 탈 때마다 브라우저가 알아서 팔찌를 보여 준다. 지도에서 VIP 구역 버튼을 가리는 것(라우트 가드)은 사용자 안내용일 뿐, 진짜 VIP가 아니면 못 들어가게 막는 건 입구 직원(서버 권한 검사)의 몫이다.",
    why: "토큰을 브라우저 localStorage에 넣어 두면 악성 스크립트 공격(XSS: 웹사이트에 나쁜 자바스크립트 코드를 심어 정보를 빼가는 공격) 한 번에 통째로 털린다. 또 프론트 코드에서 메뉴만 숨겨 놓으면 개발자 도구로 API를 직접 호출해 뚫릴 수 있고, 출입증이 만료됐을 때 동시에 날아간 요청 여러 개가 각자 재발급을 요청해 꼬이는 문제도 자주 생긴다.",
    flow: [
      { title: "로그인 요청", desc: "아이디·비밀번호를 서버에 보내면, 서버가 브라우저에 '자바스크립트 접근 금지(HttpOnly)' 쿠키를 심어 준다." },
      { title: "자동 인증 요청", desc: "fetch 요청 시 credentials: 'include' 옵션을 켜면 브라우저가 알아서 쿠키를 실어 보낸다." },
      { title: "내 정보 확인", desc: "/api/me 같은 경로로 현재 로그인한 사용자 정보와 권한을 받아 화면을 그린다." },
      { title: "만료 시 1회만 갱신", desc: "서버가 '출입증 만료(401)'를 주면, 재발급 요청을 딱 한 번만 보내 새 쿠키를 받고 실패했던 요청을 다시 보낸다." },
      { title: "로그아웃", desc: "서버에 알려 쿠키를 지우고, 브라우저에 캐시해 둔 사용자 데이터도 깔끔히 비운다." },
    ],
    flowNote: "쿠키를 인증에 쓸 때는 남의 사이트에서 내 권한으로 몰래 요청을 보내는 공격(CSRF: 사이트 간 요청 위조)을 막기 위해 SameSite=Lax 옵션을 켜고, 프론트와 서버 주소(도메인)가 다르면 CORS(다른 출처 공유) 설정에서 credentials 허용도 맞춰 주어야 한다.",
    concepts: [
      { term: "세션 vs JWT(토큰)", desc: "세션은 서버가 명단을 들고 있어 강제 로그아웃이 쉽고, JWT(정보가 담긴 전자 서명 토큰)는 서버 부담이 적은 대신 중간에 취소하기 어렵다." },
      { term: "Access / Refresh 토큰", desc: "짧게 쓰는 열쇠(Access)가 만료되면, 오래 보관하는 교환권(Refresh)으로 새 열쇠를 받아 온다." },
      { term: "라우트 가드 (화면 보호)", desc: "로그인 안 한 사람이 마이페이지에 들어오면 로그인 화면으로 돌려보내는 사용자 편의(UX) 기능이다." },
      { term: "단일 갱신 (중복 요청 방지)", desc: "화면 하나에 API가 5개 동시에 실패해도, 토큰 재발급 요청은 한 번만 보내서 5개가 같이 기다리게 만든다." },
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
      "인증 토큰은 HttpOnly·Secure·SameSite 속성이 붙은 쿠키에 담아 자바스크립트 코드에서 읽을 수 없게 한다.",
      "프론트엔드에서의 권한 확인은 버튼·메뉴를 가리는 용도일 뿐, 모든 진짜 보안 검사는 백엔드 서버에서 수행한다.",
      "로그아웃할 때는 TanStack Query 등에 캐시되어 남아 있는 이전 사용자의 데이터도 반드시 함께 지운다.",
    ],
    qa: [
      { q: "로그인 열쇠(Access Token)가 만료되면 프론트에서는 어떻게 처리하나요?", a: "API 요청이 '인증 실패(401)'로 돌아오면 리프레시 토큰으로 새 열쇠를 받는 요청을 보낸 뒤, 아까 실패했던 원래 요청을 다시 시도합니다. 이때 한 화면에서 여러 요청이 동시에 401을 받더라도 재발급 Promise를 하나만 공유해 갱신 요청은 딱 한 번만 보내고, 재발급마저 실패하면 로그인 페이지로 이동시킵니다." },
    ],
    related: ["브라우저 저장소", "미들웨어", "TanStack Query"],
  },

  Actions: {
    summary: "React 19에서 새로 도입된 Actions는 폼을 제출하거나 비동기 작업을 실행할 때 매번 직접 짜야 했던 '로딩 중(isPending)', '에러 메시지', '입력칸 초기화' 같은 번거로운 상태 관리를 React가 대신 처리해 주는 기능이다. <form action={함수}>, useActionState, useFormStatus를 함께 사용한다.",
    level: "중급",
    tags: ["React 19", "폼", "비동기"],
    updated: "2026-12-10",
    analogy: "우체국 창구 시스템과 같다. 예전에는 손님이 '접수 중 팻말 들기', '결과 적기', '서식 지우기'를 다 손으로 해야 했다면, 이제는 서류만 창구(action)에 내밀면 창구 직원(React)이 알아서 '처리 중' 불을 켜고, 완료되면 결과나 에러를 알려 주고, 다음 사람을 위해 입력칸까지 깨끗이 비워 준다.",
    why: "React 18까지는 버튼 하나를 눌러 서버에 저장하려고 해도 isLoading, error state를 매번 만들고 try/catch/finally로 감싸야 해서 똑같은 코드가 수십 줄씩 반복됐다. Actions는 비동기 작업의 시작과 끝을 React가 직접 추적하게 해서 코드를 대폭 줄여 준다.",
    flow: [
      { title: "처리 함수 만들기", desc: "이전 상태와 폼 데이터(FormData)를 받아 새 상태를 돌려주는 async 함수를 만든다." },
      { title: "useActionState로 연결", desc: "const [state, formAction, isPending] = useActionState(함수, 초기값)으로 상태와 대기 여부를 얻는다." },
      { title: "폼에 꽂기", desc: "<form action={formAction}>에 넘기면 제출 시 자동으로 실행된다(preventDefault 불필요)." },
      { title: "진행 중 표시", desc: "실행되는 동안 isPending이 true가 되고, 폼 안의 버튼은 useFormStatus()로 대기 상태를 읽는다." },
      { title: "완료 및 초기화", desc: "함수가 돌려준 값이 새 state가 되고, 비제어 입력칸(input)의 내용은 자동으로 비워진다." },
    ],
    flowNote: "<form action={...}>에 함수를 넘기면 브라우저 기본 새로고침을 막는 e.preventDefault()를 따로 호출하지 않아도 되며, Next.js의 Server Actions와 똑같은 방식으로 동작한다.",
    concepts: [
      { term: "useActionState", desc: "액션 실행 결과(state), 폼에 넘길 함수(formAction), 진행 중 여부(isPending) 3가지를 한 번에 준다." },
      { term: "useFormStatus", desc: "폼 안에 들어 있는 자식 버튼 컴포넌트 등에서 현재 폼이 전송 중(pending)인지 알아내는 훅이다." },
      { term: "비동기 Transition", desc: "폼이 아니더라도 startTransition(async () => ...) 형태로 비동기 작업을 넘기면 Actions처럼 대기 상태를 관리할 수 있다." },
      { term: "입력칸 자동 초기화", desc: "폼 전송 액션이 성공적으로 끝나면 React가 별도 코드 없이도 input 내용을 깔끔히 비워 준다." },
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
      "useFormStatus()는 반드시 <form> 태그 바로 아래의 자식 컴포넌트 안에서 호출해야 폼 상태를 읽을 수 있다.",
      "실패했을 때 에러를 throw하기보다 { error: '메시지' } 같은 결과 값으로 돌려주어 state로 화면에 그리는 편이 다루기 쉽다.",
      "서버 응답 전에 화면을 먼저 바꿔 주고 싶다면 useOptimistic과 함께 쓰면 좋다.",
    ],
    qa: [
      { q: "React 19의 Actions는 기존 방식의 어떤 불편함을 해결하나요?", a: "기존에는 서버로 데이터를 보낼 때마다 로딩 중(isLoading), 에러 메시지, 폼 초기화 코드를 개발자가 일일이 useState와 try/finally로 짜야 했습니다. Actions는 이 반복 작업을 React가 Transition 기반으로 알아서 관리해 주어 코드가 짧아지고, 클라이언트 함수와 서버 액션을 같은 방식으로 다룰 수 있게 해 줍니다." },
    ],
    related: ["useOptimistic", "Server Actions", "Transition"],
  },

  "use()": {
    summary: "use()는 아직 도착하지 않은 비동기 데이터(Promise)나 전역 설정(Context)의 값을 화면을 그리는 도중에 바로 꺼내 읽을 수 있는 React 19 기능이다. 데이터가 아직 안 왔으면 기다렸다가(Suspense) 도착하는 즉시 화면을 그려 주며, 다른 훅과 달리 if 문 안에서도 부를 수 있다.",
    level: "중급",
    tags: ["React 19", "Suspense", "비동기"],
    updated: "2026-12-10",
    analogy: "진동벨이 달린 음식 주문이다. 주방(서버)에서 '조리 중 영수증(Promise)'만 먼저 손님(자식 컴포넌트)에게 건네주면, 손님은 음식이 나올 때까지 잠시 '준비 중 안내판(Suspense)'을 띄워 두었다가 진동벨이 울리는 순간 바로 식사(화면 렌더링)를 시작한다.",
    why: "예전에는 useEffect 안에서 fetch를 부르느라 '빈 화면 먼저 그리기 → 데이터 요청 → 다시 그리기' 순서로 느리게 동작하고, 로딩·에러 state도 다 따로 만들어야 했다. use()를 쓰면 데이터가 이미 도착한 것처럼 간결하게 코드를 짜고, 기다리는 화면은 <Suspense>에, 실패 화면은 <ErrorBoundary>에 깔끔히 맡길 수 있다.",
    flow: [
      { title: "약속(Promise) 미리 만들기", desc: "서버 컴포넌트나 컴포넌트 바깥의 캐시된 곳에서 데이터 요청 Promise를 생성한다." },
      { title: "자식에게 넘기기", desc: "완료될 때까지 기다리지(await) 않고 Promise 객체 자체를 props로 자식에게 넘긴다." },
      { title: "use(promise) 호출", desc: "아직 데이터가 안 왔으면 React가 그리기를 잠시 멈추고 가장 가까운 <Suspense>의 로딩 화면을 띄운다." },
      { title: "도착 시 다시 그리기", desc: "데이터가 도착하면 React가 컴포넌트를 다시 실행해 use() 자리에서 실제 데이터를 꺼내 준다." },
      { title: "실패 시 에러 넘기기", desc: "요청이 실패하면 에러가 던져져 가장 가까운 에러 바운더리(ErrorBoundary)가 받아 처리한다." },
    ],
    flowNote: "클라이언트 컴포넌트 함수 안쪽에서 fetch()를 직접 호출해 Promise를 만들어 use()에 넘기면, 화면이 다시 그려질 때마다 새 Promise가 생겨 무한 로딩에 빠진다. 반드시 서버나 캐시된 바깥 공간에서 만든 안정적인 Promise를 넘겨야 한다.",
    concepts: [
      { term: "if 문 안에서 호출 가능", desc: "기존 훅 규칙과 달리 if (open) { const theme = use(ThemeContext); }처럼 조건문·반복문 안에서도 쓸 수 있다." },
      { term: "Context 읽기도 가능", desc: "useContext(Context)와 같은 역할도 하지만 조건부로 필요할 때만 읽을 수 있다는 장점이 있다." },
      { term: "서버 → 클라이언트 스트리밍", desc: "서버에서 본문만 먼저 보내고 댓글 Promise는 넘겨주면, 본문이 먼저 뜨고 댓글은 도착하는 대로 이어서 뜬다." },
      { term: "안정적인 Promise 필요", desc: "렌더링 때마다 새로 만들어지는 Promise가 아니라 같은 요청에 대해 같은 객체를 유지해야 한다." },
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
      "use()는 로딩 화면을 담당하는 <Suspense>와 에러를 잡는 <ErrorBoundary>를 짝으로 같이 감싸서 쓴다.",
      "서버 컴포넌트 없이 클라이언트 단독으로 동작하는 앱에서는 use()보다 TanStack Query(useSuspenseQuery)를 쓰는 것이 훨씬 편하다.",
      "use() 호출을 try/catch로 감쌀 수 없으며, 실패 처리는 바깥의 ErrorBoundary에 맡긴다.",
    ],
    qa: [
      { q: "use()가 useState, useEffect 같은 기존 훅과 다른 점은?", a: "첫째, 훅 규칙의 예외라서 if 조건문이나 for 반복문 안에서도 자유롭게 호출할 수 있습니다. 둘째, 비동기 작업(Promise)을 받아 데이터가 도착할 때까지 화면 그리기를 잠시 멈추고 Suspense 로딩 화면을 띄우는 기능이 내장되어 있습니다." },
    ],
    related: ["Suspense", "Server vs Client Component", "에러 바운더리"],
  },

  useOptimistic: {
    summary: "useOptimistic은 서버에 저장 요청을 보냈을 때 응답이 올 때까지 기다리지 않고, '성공할 거라고 믿고' 화면부터 즉시 바꿔 보여 주는 React 19 훅이다. 작업이 끝나면 임시 화면은 자동으로 사라지고 서버에서 확정된 진짜 값으로 돌아가므로, 실패 시 원래대로 되돌리는 코드를 따로 짤 필요가 없다.",
    level: "중급",
    tags: ["React 19", "UX", "낙관적 업데이트"],
    updated: "2026-12-10",
    analogy: "카카오톡에서 메시지를 보냈을 때다. 서버 전송이 완전히 끝나기 전이라도 일단 내 화면에는 회색 말풍선(전송 중)으로 바로 띄워 두고, 전송이 성공하면 진짜 말풍선으로 바뀌고, 인터넷이 끊겨 실패하면 임시 말풍선이 사라지거나 재전송 표시가 뜨는 것과 같다.",
    why: "좋아요 버튼이나 댓글 등록을 눌렀는데 서버 응답까지 0.5초 동안 아무 반응이 없으면 사용자는 앱이 버벅거리거나 안 눌린 줄 안다. 이걸 직접 구현하려면 임시 state를 만들고 실패했을 때 원래 값으로 되돌리는 복잡한 롤백 코드를 짜야 하는데, useOptimistic은 요청이 끝나는 순간 자동으로 임시 값을 치워 주니 훨씬 간단하다.",
    flow: [
      { title: "임시 상태 준비", desc: "useOptimistic(실제 state, 합치는 함수) 형태로 화면에 보여 줄 임시 상태와 추가 함수를 만든다." },
      { title: "즉시 화면 바꾸기", desc: "폼 액션이나 Transition 안에서 addOptimistic(임시값)을 부른다." },
      { title: "먼저 그려 주기", desc: "실제 데이터에 임시값이 합쳐져서 서버 응답 전부터 화면이 바로 바뀐다." },
      { title: "서버 요청 진행", desc: "뒤에서 await fetch(...)로 실제 저장 요청을 보낸다." },
      { title: "자동 정리", desc: "요청이 끝나면 임시값은 저절로 사라지고, 갱신된 실제 state가 화면에 남는다(실패하면 원래 state로 복귀)." },
    ],
    flowNote: "addOptimistic은 반드시 폼 action이나 startTransition 안에서 호출해야 임시 상태가 유지된다. 일반 이벤트 핸들러에서 그냥 부르면 경고가 뜨면서 바로 사라져 버린다.",
    concepts: [
      { term: "낙관적 업데이트 (Optimistic UI)", desc: "'어차피 성공할 것'이라 낙관적으로 가정하고 응답을 기다리지 않고 화면부터 바꾸는 UX(사용자 경험) 기법이다." },
      { term: "기준이 되는 실제 state", desc: "useOptimistic의 첫 번째 인자로 넘기는 진짜 데이터(서버에서 확정된 값)다." },
      { term: "임시값 합치는 함수 (reducer)", desc: "(현재 목록, 방금 보낸 임시값)을 받아 화면에 임시로 띄울 새 목록을 만들어 돌려준다." },
      { term: "실패 시 자동 원복", desc: "요청이 실패해 실제 state를 바꾸지 않으면, 작업이 끝남과 동시에 임시값이 사라지며 자동으로 원래 상태로 돌아간다." },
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
      "좋아요, 북마크 토글, 채팅 메시지처럼 실패 확률이 낮고 잠깐 되돌아와도 큰 혼란이 없는 기능에 잘 어울린다.",
      "결제, 송금, 계정 삭제처럼 잘못 표시되면 큰일이 나는 작업에는 절대 쓰지 않는다.",
      "TanStack Query를 쓰는 프로젝트라면 onMutate 옵션으로 비슷한 낙관적 업데이트를 구현한다.",
    ],
    qa: [
      { q: "미리 화면을 바꿨는데 서버 요청이 실패하면 어떻게 되나요?", a: "useOptimistic으로 만든 임시 값은 비동기 액션이 끝나는 순간 React가 자동으로 버리고 원래의 실제 state를 다시 보여 줍니다. 따라서 실패했을 때 실제 state를 갱신하지 않았다면 별도의 되돌리기(롤백) 코드 없이도 자연스럽게 원래 화면으로 복구되며, 사용자에게 실패 안내만 띄워 주면 됩니다." },
    ],
    related: ["Actions", "낙관적 업데이트", "TanStack Query"],
  },

  "React Compiler": {
    summary: "React Compiler는 개발자가 코드를 빌드(변환)할 때 컴포넌트와 훅을 분석해서, useMemo·useCallback·React.memo 같은 성능 최적화 코드를 자동으로 넣어 주는 도구다. 2025년 10월에 정식 1.0 버전이 나왔으며, 이제 사람이 일일이 최적화 코드를 적지 않아도 기본적으로 빠른 React 앱을 만들 수 있게 해 준다.",
    level: "중급",
    tags: ["React Compiler", "성능", "빌드"],
    updated: "2026-12-10",
    analogy: "예전에는 요리사가 매번 '이 재료는 아까 썰어 뒀으니 다시 썰지 마!'라고 일일이 쪽지(useMemo, useCallback)를 붙여 뒀다면, 이제는 똑똑한 주방 보조(컴파일러)가 전체 레시피를 미리 읽어 보고 재료가 안 바뀐 부분마다 알아서 정확하게 쪽지를 붙여 주는 것이다.",
    why: "사람이 직접 useMemo와 useCallback을 쓰면 의존성 배열을 하나 빼먹어 버그를 내기 쉽고, 어디에 써야 효과가 있는지도 헷갈리며, 코드가 지저분해진다. React Compiler는 값 단위로 훨씬 정교하고 빠짐없이 기억(캐시) 코드를 넣어 주어 실수를 없애고 코드도 깔끔하게 유지해 준다.",
    flow: [
      { title: "플러그인 설치", desc: "프로젝트 빌드 설정(Next.js, Vite 등)에 React Compiler와 린트 규칙을 추가한다." },
      { title: "코드 분석", desc: "빌드할 때 컴파일러가 컴포넌트 안에서 데이터가 어떻게 흘러가는지 자동으로 읽는다." },
      { title: "규칙 검사", desc: "React 규칙(렌더링 중 값 직접 수정 금지 등)을 어긴 함수는 안전을 위해 최적화를 건너뛴다." },
      { title: "캐시 코드 자동 삽입", desc: "입력값이 이전과 같으면 계산 결과와 JSX를 재사용하는 코드를 컴파일 단계에서 자동으로 넣어 준다." },
      { title: "빠른 실행", desc: "실제 브라우저에서는 바뀐 데이터와 관련된 부분만 골라서 다시 계산한다." },
    ],
    flowNote: "Next.js에서는 next.config.ts에 reactCompiler: true 한 줄만 켜면 되고, Vite에서는 Babel 플러그인으로 켠다. 특정 컴포넌트만 빼고 싶을 때는 함수 맨 위에 'use no memo' 한 줄을 적으면 된다.",
    concepts: [
      { term: "세밀한 자동 메모이제이션", desc: "사람이 쓰기 힘든 조건문 안의 값까지 값 단위로 쪼개서 자동으로 기억해 준다." },
      { term: "React 규칙 지키기", desc: "컴파일러가 안전하게 최적화하려면 렌더링 도중 props·state를 직접 고치지 않고 훅 규칙을 지켜야 한다." },
      { term: "조금씩 도입하기", desc: "기존 큰 프로젝트라면 compilationMode: 'annotation'으로 설정해 'use memo'를 붙인 파일만 먼저 적용할 수 있다." },
      { term: "ESLint 경고 확인", desc: "eslint-plugin-react-hooks가 컴파일러가 최적화할 수 없는 위험한 코드를 미리 알려 준다." },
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
      "새로 시작하는 프로젝트는 React Compiler를 켜고 시작하면 수동 useMemo·useCallback을 거의 쓰지 않아도 된다.",
      "기존 프로젝트에 붙일 때는 먼저 린트(ESLint) 경고부터 해결한 뒤 점진적으로 적용하는 게 안전하다.",
      "렌더링 중에 배열이나 객체를 직접 수정(push 등)하면 컴파일러가 최적화를 포기하므로, 항상 새 값을 만들어 바꾸는 규칙을 지켜야 한다.",
    ],
    qa: [
      { q: "React Compiler를 쓰면 이제 useMemo나 useCallback은 아예 안 써도 되나요?", a: "네, 대부분의 상황에서는 안 써도 됩니다. 컴파일러가 값과 함수, JSX까지 자동으로 메모이제이션해 주기 때문입니다. 다만 useEffect의 의존성으로 참조가 절대 바뀌지 않아야 한다는 의도를 코드로 명확히 남기고 싶을 때처럼 특수한 경우에는 여전히 사용할 수 있습니다." },
    ],
    related: ["useMemo·useCallback", "React.memo 제대로 쓰기", "Vite와 Turbopack"],
  },
};
