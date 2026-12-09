import type { Article } from "../types";

/** React 탭: 렌더링 원리 (렌더링 과정·리렌더 조건·배칭·브라우저 렌더링) */
export const REACT_RENDER_ARTICLES: Record<string, Article> = {
  "Virtual DOM과 Fiber": {
    summary: "Virtual DOM은 화면 구조를 담은 JS 객체 트리이고, Fiber는 React 16부터 쓰는 그 트리의 작업 단위 구조다. Fiber 덕분에 React는 렌더 작업을 잘게 쪼개 중간에 멈추고, 급한 업데이트를 먼저 처리할 수 있다.",
    level: "중급",
    tags: ["React", "Fiber", "내부 동작"],
    updated: "2026-12-10",
    analogy: "Virtual DOM은 건물 설계도 사본이다. 실제 건물(DOM)을 부수고 다시 짓는 대신 설계도 두 장을 비교해 바뀐 부분만 공사한다. Fiber는 그 공사를 \"벽 하나\" 단위 작업 카드로 나눠서, 긴급 민원(사용자 입력)이 오면 하던 카드를 잠시 내려놓고 민원부터 처리하게 하는 작업 관리 방식이다.",
    why: "React 15까지의 Stack Reconciler는 재귀로 트리 전체를 한 번에 비교해서, 큰 화면에서는 수십 ms 동안 메인 스레드를 막아 입력이 버벅였다. Fiber는 이 작업을 중단 가능한 단위로 바꿔 Transition, Suspense 같은 동시성 기능의 기반이 됐다.",
    flow: [
      { title: "Element 생성", desc: "컴포넌트가 반환한 JSX → React Element(가벼운 객체)." },
      { title: "Fiber 트리", desc: "각 Element에 대응하는 Fiber 노드(state, props, 자식·형제 포인터)." },
      { title: "work-in-progress", desc: "업데이트 시 current 트리를 복제한 작업용 트리를 만든다." },
      { title: "작업 단위 처리", desc: "Fiber 하나씩 beginWork/completeWork. 틈틈이 브라우저에 양보." },
      { title: "커밋", desc: "완성된 트리의 변경 목록을 한 번에 DOM에 반영하고 트리를 교체." },
    ],
    flowNote: "렌더 단계는 중단·재시작될 수 있지만 커밋 단계는 한 번에 동기로 끝난다. 그래서 렌더 중 부수 효과는 금지다.",
    concepts: [
      { term: "Fiber 노드", desc: "컴포넌트 하나의 작업 정보. child, sibling, return 포인터로 연결." },
      { term: "더블 버퍼링", desc: "current와 workInProgress 두 트리를 번갈아 사용." },
      { term: "Lane", desc: "업데이트 우선순위를 비트로 표현(동기, 입력, Transition 등)." },
      { term: "Time slicing", desc: "약 5ms마다 브라우저에 제어권을 돌려주는 방식." },
    ],
    code: [
      {
        file: "fiber-concept.ts",
        lang: "TypeScript",
        code: `// Fiber 노드의 핵심 필드 (단순화)
type Fiber = {
  type: string | Function;       // "div" 또는 컴포넌트 함수
  key: string | null;
  stateNode: Node | null;        // 실제 DOM 노드
  child: Fiber | null;           // 첫 자식
  sibling: Fiber | null;         // 다음 형제
  return: Fiber | null;          // 부모
  memoizedState: unknown;        // 훅 연결 리스트 (useState 등)
  pendingProps: unknown;
  flags: number;                 // Placement, Update, Deletion
  lanes: number;                 // 우선순위
  alternate: Fiber | null;       // current ↔ workInProgress
};

// 작업 루프 (개념)
function workLoopConcurrent() {
  while (workInProgress !== null && !shouldYield()) {   // 시간 다 쓰면 양보
    workInProgress = performUnitOfWork(workInProgress);
  }
}
declare let workInProgress: Fiber | null;
declare function shouldYield(): boolean;
declare function performUnitOfWork(f: Fiber): Fiber | null;`,
      },
    ],
    points: [
      "Virtual DOM이 \"항상 빠르다\"는 오해다. 핵심은 선언형 + 충분히 빠른 최소 변경이다.",
      "렌더 함수는 순수해야 한다. Fiber가 렌더를 여러 번 버리거나 다시 할 수 있기 때문이다.",
      "StrictMode가 개발 중 렌더를 두 번 하는 것도 순수성 검사 목적이다.",
    ],
    qa: [
      { q: "Fiber가 해결한 문제는?", a: "기존 재귀 방식은 렌더를 시작하면 끝날 때까지 메인 스레드를 막았습니다. Fiber는 작업을 노드 단위로 쪼개 중간에 멈추고 우선순위가 높은 업데이트를 먼저 처리할 수 있게 해, 큰 화면에서도 입력 반응성을 유지하고 동시성 기능을 가능하게 했습니다." },
    ],
    related: ["React 렌더링 과정", "재조정과 key", "Transition"],
  },

  "재조정과 key": {
    summary: "재조정(Reconciliation)은 이전 트리와 새 트리를 비교해 바꿀 부분을 찾는 과정이다. React는 \"타입이 다르면 통째로 교체, 같으면 속성만 갱신, 형제 목록은 key로 짝 맞추기\"라는 휴리스틱으로 O(n)에 비교한다.",
    level: "중급",
    tags: ["React", "재조정", "key"],
    updated: "2026-12-10",
    analogy: "반 배치표를 새로 받았을 때, 학번(key)이 같은 학생은 그대로 두고 자리만 옮기며, 학번이 없어진 학생은 전학, 새 학번은 전입 처리한다. 반 이름(타입)이 바뀌었다면 그 반은 통째로 해체하고 새로 꾸린다.",
    why: "두 트리를 완벽히 비교하는 알고리즘은 O(n³)이라 쓸 수 없다. React의 휴리스틱 규칙을 알아야 \"왜 state가 초기화됐지?\" \"왜 입력값이 다른 줄로 갔지?\" 같은 버그를 이해하고, 반대로 key를 바꿔 의도적으로 초기화하는 기법도 쓸 수 있다.",
    flow: [
      { title: "루트부터 비교", desc: "같은 위치의 이전/새 Element를 본다." },
      { title: "타입 다름", desc: "<div> → <span>, <A> → <B>: 기존 서브트리 언마운트, 새로 마운트(state 소멸)." },
      { title: "타입 같음", desc: "DOM이면 바뀐 속성만, 컴포넌트면 새 props로 다시 렌더(state 유지)." },
      { title: "자식 목록", desc: "key로 이전 항목과 매칭. 없으면 순서(인덱스)로 매칭." },
      { title: "변경 표시", desc: "추가·이동·삭제를 flags로 기록 → 커밋에서 반영." },
    ],
    flowNote: "\"같은 위치 + 같은 타입 + 같은 key\"면 같은 컴포넌트로 본다. 셋 중 하나라도 다르면 새 컴포넌트다.",
    concepts: [
      { term: "위치 기반 식별", desc: "key가 없으면 트리상 위치로 같은 컴포넌트인지 판단." },
      { term: "key로 리셋", desc: "<Form key={userId} />처럼 key를 바꾸면 state가 초기화." },
      { term: "컴포넌트 안 컴포넌트 정의", desc: "렌더마다 새 함수 = 새 타입 → 매번 언마운트." },
      { term: "휴리스틱", desc: "완벽하진 않지만 실무에 충분한 단순 규칙." },
    ],
    code: [
      {
        file: "Reconcile.tsx",
        lang: "TypeScript",
        code: `import { useState } from "react";

// 1) key로 의도적인 초기화: 사용자가 바뀌면 폼 state를 깨끗이
export function EditPage({ userId }: { userId: string }) {
  return <ProfileForm key={userId} userId={userId} />;
}
declare function ProfileForm(p: { userId: string }): JSX.Element;

// 2) ❌ 컴포넌트 안에서 컴포넌트를 정의하면 매 렌더 새 타입
export function Parent() {
  const [n, setN] = useState(0);
  function Child() {                 // 렌더마다 다른 함수 → input 포커스·값이 날아감
    return <input />;
  }
  return <><button onClick={() => setN(n + 1)}>{n}</button><Child /></>;
}
// ✅ Child는 파일 최상위로 옮긴다

// 3) 같은 위치·같은 타입이면 state 유지
export function Toggle({ isA }: { isA: boolean }) {
  return isA ? <Counter label="A" /> : <Counter label="B" />;   // 같은 Counter → 숫자 유지!
  // 분리하려면: <Counter key={isA ? "a" : "b"} ... />
}
declare function Counter(p: { label: string }): JSX.Element;`,
      },
    ],
    points: [
      "컴포넌트는 항상 파일 최상위에 정의한다.",
      "state를 초기화하고 싶으면 useEffect로 리셋하지 말고 key를 바꾼다.",
      "조건부로 같은 컴포넌트를 바꿔 끼울 때 state가 남는 이유는 위치와 타입이 같아서다.",
    ],
    qa: [
      { q: "React의 diff 알고리즘이 O(n)인 이유는?", a: "다른 타입의 요소는 다른 트리를 만든다고 가정해 하위를 비교하지 않고 교체하며, 형제 목록은 key로 매칭한다는 두 가지 가정으로 트리 전체 비교를 같은 레벨 비교로 단순화했기 때문입니다." },
    ],
    related: ["리스트 렌더링", "인덱스 key 문제", "Virtual DOM과 Fiber"],
  },

  "리렌더가 일어나는 경우": {
    summary: "컴포넌트는 (1) 자신의 state가 바뀔 때, (2) 부모가 리렌더될 때, (3) 구독 중인 Context 값이 바뀔 때 다시 렌더된다. props가 바뀌어서가 아니라 부모가 렌더돼서 자식도 렌더된다는 점이 핵심이다.",
    level: "중급",
    tags: ["React", "리렌더", "성능"],
    updated: "2026-12-10",
    analogy: "팀장(부모)이 회의를 다시 열면 팀원(자식) 전원이 회의에 다시 들어온다. 팀원의 안건(props)이 그대로여도 마찬가지다. React.memo는 \"내 안건이 안 바뀌었으면 나는 빠질게요\"라는 면제 신청서다.",
    why: "\"props가 같으면 리렌더가 안 된다\"고 오해하면 불필요한 렌더의 원인을 엉뚱한 데서 찾는다. 리렌더 트리거를 정확히 알아야 state 위치 조정, memo, children 패턴 같은 올바른 처방을 고를 수 있다.",
    flow: [
      { title: "state 변경", desc: "setState에 이전과 다른 값(Object.is 비교)이 들어오면 예약." },
      { title: "해당 컴포넌트 렌더", desc: "state를 가진 컴포넌트 함수가 다시 실행된다." },
      { title: "자식 전파", desc: "반환한 JSX 안의 모든 자식 컴포넌트도 기본적으로 다시 렌더." },
      { title: "memo 확인", desc: "React.memo 자식은 props가 얕게 같으면 건너뛴다." },
      { title: "Context", desc: "Provider value가 바뀌면 useContext 쓰는 곳은 memo와 무관하게 렌더." },
    ],
    flowNote: "같은 값으로 setState하면 React는 대부분 렌더를 건너뛴다. 단, 객체는 새로 만들면 내용이 같아도 다른 값이다.",
    concepts: [
      { term: "Object.is", desc: "state 비교 기준. 새 객체·배열은 항상 다름." },
      { term: "React.memo", desc: "props 얕은 비교로 부모발 리렌더를 건너뜀." },
      { term: "children 패턴", desc: "부모가 받은 children은 이미 만들어진 Element라 다시 렌더되지 않음." },
      { term: "state 내리기", desc: "자주 바뀌는 state를 필요한 작은 컴포넌트로 옮긴다." },
    ],
    code: [
      {
        file: "Rerender.tsx",
        lang: "TypeScript",
        code: `import { memo, useState, type ReactNode } from "react";

function Heavy() { console.log("Heavy 렌더"); return <div>무거운 차트</div>; }
const MemoHeavy = memo(Heavy);

// ❌ input 칠 때마다 Heavy도 렌더
export function PageBad() {
  const [text, setText] = useState("");
  return <><input value={text} onChange={e => setText(e.target.value)} /><Heavy /></>;
}

// ✅ 1) state를 작은 컴포넌트로 내린다
function SearchBox() {
  const [text, setText] = useState("");
  return <input value={text} onChange={e => setText(e.target.value)} />;
}
export function PageGood() { return <><SearchBox /><Heavy /></>; }

// ✅ 2) children으로 받으면 부모 state가 바뀌어도 children은 재사용
function ScrollTracker({ children }: { children: ReactNode }) {
  const [y, setY] = useState(0);
  return <div onScroll={e => setY(e.currentTarget.scrollTop)}>{y}{children}</div>;
}
export const Page2 = () => <ScrollTracker><Heavy /></ScrollTracker>;

// ✅ 3) memo — 단, 매 렌더 새 객체/함수 props를 넘기면 효과 없음
// <MemoHeavy options={{ a: 1 }} />  ❌ 매번 새 객체
export const Page3 = () => <MemoHeavy />;`,
      },
    ],
    points: [
      "리렌더 자체는 나쁜 게 아니다. 느릴 때만 Profiler로 측정 후 최적화한다.",
      "memo보다 state 위치 조정과 children 패턴이 먼저다.",
      "Context value에 매번 새 객체를 넣으면 모든 소비자가 렌더된다. useMemo로 감싸거나 Context를 나눈다.",
    ],
    qa: [
      { q: "props가 바뀌지 않았는데 자식이 리렌더되는 이유는?", a: "React는 기본적으로 부모가 렌더되면 자식도 모두 다시 렌더하기 때문입니다. props 비교는 React.memo로 감쌌을 때만 수행됩니다." },
    ],
    related: ["리렌더와 DOM 변경의 차이", "React.memo 제대로 쓰기", "불필요한 리렌더 해결"],
  },

  "리렌더와 DOM 변경의 차이": {
    summary: "리렌더는 컴포넌트 함수를 다시 호출해 새 JSX를 계산하는 일이고, DOM 변경은 그 결과가 이전과 다를 때만 커밋 단계에서 일어난다. 리렌더가 100번 일어나도 결과가 같으면 실제 DOM은 한 번도 바뀌지 않는다.",
    level: "중급",
    tags: ["React", "렌더", "커밋"],
    updated: "2026-12-10",
    analogy: "리렌더는 디자이너가 시안을 다시 그려 보는 것이고, DOM 변경은 실제 간판을 교체하는 공사다. 시안이 이전과 똑같으면 공사 업체는 출동하지 않는다.",
    why: "\"리렌더 = 느림\"으로 오해하고 모든 컴포넌트를 memo로 감싸면 오히려 비교 비용과 코드 복잡도만 늘어난다. 진짜 비싼 것은 무거운 계산이 있는 렌더나 레이아웃을 바꾸는 DOM 변경이다.",
    flow: [
      { title: "렌더 단계", desc: "컴포넌트 함수 실행 → 새 Element 트리. 순수 계산, 화면 변화 없음." },
      { title: "비교", desc: "이전 Fiber와 새 결과를 비교해 변경 플래그를 기록." },
      { title: "커밋 단계", desc: "플래그가 있는 노드만 DOM 조작(삽입·속성 변경·삭제)." },
      { title: "브라우저", desc: "DOM이 바뀌었을 때만 스타일 계산·레이아웃·페인트." },
    ],
    flowNote: "React DevTools의 \"Highlight updates\"는 렌더를, 브라우저 DevTools의 Paint flashing은 실제 페인트를 보여 준다. 둘을 구분해서 본다.",
    concepts: [
      { term: "렌더 비용", desc: "함수 실행 + JSX 생성 + 비교. 보통 매우 싸다." },
      { term: "커밋 비용", desc: "실제 DOM 조작. 레이아웃 변경 시 비싸다." },
      { term: "순수 함수", desc: "같은 입력이면 같은 출력, 외부 상태 변경 없음." },
      { term: "useLayoutEffect", desc: "커밋 후 페인트 전에 동기 실행." },
    ],
    code: [
      {
        file: "RenderVsCommit.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useRef, useState } from "react";

export function Clock() {
  const [, force] = useState(0);
  const renders = useRef(0);
  renders.current++;                       // 렌더 횟수 (화면에는 안 씀)

  useEffect(() => {
    const id = setInterval(() => force(n => n + 1), 100);  // 0.1초마다 리렌더
    return () => clearInterval(id);
  }, []);

  // 결과가 매번 같으므로 DOM 변경은 0번
  return <p>고정된 문구</p>;
}

// 비싼 것은 렌더 안의 무거운 계산
export function Report({ rows }: { rows: number[] }) {
  // ❌ 매 렌더마다 정렬
  // const sorted = [...rows].sort((a, b) => a - b);
  // ✅ 측정해 보고 실제로 느리면 useMemo
  // const sorted = useMemo(() => rows.toSorted((a, b) => a - b), [rows]);
  return <p>{rows.length}행</p>;
}`,
      },
    ],
    points: [
      "리렌더 횟수보다 \"렌더 1회 비용 × 횟수\"와 실제 DOM 변경량을 본다.",
      "렌더 중에 DOM을 읽거나 쓰지 않는다. 커밋 이후(effect)에서 한다.",
      "최적화는 Profiler로 느린 컴포넌트를 확인한 다음에 한다.",
    ],
    qa: [
      { q: "리렌더되면 DOM이 항상 바뀌나요?", a: "아닙니다. 리렌더는 새 결과를 계산하는 단계일 뿐이고, 이전 결과와 비교해 차이가 있는 부분만 커밋 단계에서 DOM에 반영됩니다. 결과가 같으면 DOM은 건드리지 않습니다." },
    ],
    related: ["리렌더가 일어나는 경우", "React 렌더링 과정", "레이아웃과 페인트"],
  },

  "자동 배칭": {
    summary: "배칭은 여러 setState를 모아 한 번만 렌더하는 것이다. React 18부터는 이벤트 핸들러뿐 아니라 setTimeout, Promise, 네이티브 이벤트 안의 업데이트도 자동으로 묶는다(Automatic Batching).",
    level: "중급",
    tags: ["React 18", "배칭", "성능"],
    updated: "2026-12-10",
    analogy: "웨이터가 손님이 \"물 주세요\", \"포크도요\", \"냅킨도요\"라고 할 때마다 주방을 왕복하지 않고, 주문을 다 받은 뒤 한 번에 가져오는 것이다.",
    why: "React 17까지는 fetch 이후나 setTimeout 안의 setState가 각각 렌더를 일으켜, 중간 상태(로딩은 false인데 데이터는 아직 없음)가 화면에 잠깐 보이고 렌더 횟수도 늘었다. 18부터는 이런 코드도 한 번에 렌더된다.",
    flow: [
      { title: "업데이트 발생", desc: "setA(1); setB(2); setC(3);" },
      { title: "큐에 적재", desc: "즉시 렌더하지 않고 업데이트 큐에 넣는다." },
      { title: "작업 끝", desc: "현재 이벤트·마이크로태스크가 끝날 때까지 모은다." },
      { title: "한 번 렌더", desc: "모든 업데이트를 반영해 한 번만 렌더·커밋." },
    ],
    flowNote: "createRoot를 써야 자동 배칭이 적용된다. 옛 ReactDOM.render를 쓰면 17 동작이 유지된다.",
    concepts: [
      { term: "Automatic Batching", desc: "컨텍스트와 무관하게 업데이트를 묶는 React 18 기능." },
      { term: "flushSync", desc: "배칭을 깨고 즉시 렌더·DOM 반영을 강제." },
      { term: "업데이트 큐", desc: "Fiber마다 쌓이는 대기 중인 state 변경 목록." },
      { term: "중간 상태", desc: "배칭이 없을 때 잠깐 보이는 불완전한 화면." },
    ],
    code: [
      {
        file: "Batching.tsx",
        lang: "TypeScript",
        code: `import { useState } from "react";
import { flushSync } from "react-dom";

export function Loader() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<string[]>([]);
  console.log("render", loading, data.length);

  async function load() {
    setLoading(true);                              // 렌더 1
    const res = await fetch("/api/items").then(r => r.json());
    // React 17: 아래 두 줄이 각각 렌더 → loading=false, data=[] 순간이 보임
    // React 18: 한 번에 렌더
    setLoading(false);
    setData(res);
  }
  return <button onClick={load}>{loading ? "…" : \`\${data.length}개\`}</button>;
}

// 즉시 DOM이 필요할 때만 flushSync (예: 추가 직후 스크롤)
export function Chat({ listRef }: { listRef: React.RefObject<HTMLUListElement> }) {
  const [msgs, setMsgs] = useState<string[]>([]);
  function send(m: string) {
    flushSync(() => setMsgs(prev => [...prev, m]));   // 여기서 DOM 반영 완료
    listRef.current?.lastElementChild?.scrollIntoView();
  }
  return <button onClick={() => send("hi")}>보내기</button>;
}`,
      },
    ],
    points: [
      "같은 틱 안의 setState는 몇 번을 불러도 렌더는 한 번이다.",
      "flushSync는 성능을 해치므로 DOM 측정·스크롤 같은 특수 상황에만 쓴다.",
      "배칭돼도 각 setState의 순서는 지켜진다. 이전 값 기반이면 함수형 업데이트를 쓴다.",
    ],
    qa: [
      { q: "React 18 자동 배칭이란?", a: "이벤트 핸들러뿐 아니라 Promise, setTimeout, 네이티브 이벤트 핸들러 안의 여러 state 업데이트도 하나로 묶어 한 번만 렌더하는 기능입니다. createRoot를 사용하면 기본 적용되며, 즉시 반영이 필요하면 flushSync로 예외 처리합니다." },
    ],
    related: ["state와 이벤트 처리", "Transition", "useState"],
  },

  Transition: {
    summary: "Transition은 \"이 업데이트는 급하지 않다\"고 표시하는 기능이다. startTransition 안의 업데이트는 낮은 우선순위로 렌더되고, 그 사이 입력 같은 급한 업데이트가 오면 React가 하던 렌더를 버리고 급한 것부터 처리한다.",
    level: "심화",
    tags: ["React 18", "동시성", "성능"],
    updated: "2026-12-10",
    analogy: "검색창에 글자를 치는 것은 응급 환자, 결과 목록 1만 개를 다시 그리는 것은 정기 검진이다. Transition은 정기 검진 표를 붙여서, 응급 환자가 오면 검진을 잠시 미루게 한다.",
    why: "입력할 때마다 무거운 목록을 다시 그리면 타이핑이 끊긴다. 디바운스는 반응을 늦추지만, Transition은 입력은 즉시 반영하면서 무거운 렌더만 뒤로 미루고 필요 없어진 중간 렌더는 버린다.",
    flow: [
      { title: "급한 업데이트", desc: "setQuery(value) → 입력창은 즉시 갱신." },
      { title: "전환 표시", desc: "startTransition(() => setFilter(value))." },
      { title: "백그라운드 렌더", desc: "낮은 우선순위로 렌더. 시간 조각마다 브라우저에 양보." },
      { title: "중단·재시작", desc: "새 입력이 오면 진행 중이던 전환 렌더를 버리고 최신 값으로 다시." },
      { title: "커밋", desc: "완성되면 한 번에 화면 반영. 그동안 isPending=true." },
    ],
    flowNote: "Transition은 렌더를 빨라지게 하지 않는다. 급한 업데이트를 막지 않게 할 뿐이다. 렌더 자체가 느리면 memo나 가상 스크롤도 함께 본다.",
    concepts: [
      { term: "useTransition", desc: "[isPending, startTransition]. 대기 표시가 필요할 때." },
      { term: "startTransition", desc: "훅 밖(라이브러리, 라우터)에서 쓰는 함수 버전." },
      { term: "인터럽트 가능 렌더", desc: "Fiber 덕분에 중간에 멈추고 버릴 수 있다." },
      { term: "Suspense와 연동", desc: "전환 중엔 이미 보이는 화면을 fallback으로 가리지 않는다." },
    ],
    code: [
      {
        file: "SearchPage.tsx",
        lang: "TypeScript",
        code: `import { useState, useTransition, memo } from "react";

const ITEMS = Array.from({ length: 20000 }, (_, i) => \`항목 \${i}\`);

const ResultList = memo(function ResultList({ filter }: { filter: string }) {
  const rows = ITEMS.filter(x => x.includes(filter));   // 무거운 렌더
  return <ul>{rows.slice(0, 500).map(r => <li key={r}>{r}</li>)}</ul>;
});

export function SearchPage() {
  const [query, setQuery] = useState("");     // 급함: 입력창
  const [filter, setFilter] = useState("");   // 급하지 않음: 결과
  const [isPending, startTransition] = useTransition();

  return (
    <>
      <input
        value={query}
        onChange={e => {
          setQuery(e.target.value);                          // 즉시
          startTransition(() => setFilter(e.target.value));  // 나중에
        }}
      />
      <div style={{ opacity: isPending ? 0.5 : 1 }}>
        <ResultList filter={filter} />
      </div>
    </>
  );
}
// 입력값(controlled input의 value)은 Transition 안에서 바꾸지 않는다 → 타이핑이 밀린다`,
      },
    ],
    points: [
      "입력창 value는 급한 업데이트로, 그 값으로 그리는 무거운 결과만 Transition으로.",
      "값만 받는 입장이면 useDeferredValue가 더 간단하다.",
      "React 19에서는 startTransition에 async 함수를 넘겨 Actions로 쓴다.",
    ],
    qa: [
      { q: "useTransition과 디바운스의 차이는?", a: "디바운스는 일정 시간 동안 업데이트 자체를 미뤄서 빠른 기기에서도 반응이 늦습니다. Transition은 바로 렌더를 시작하되 낮은 우선순위로 처리하고, 급한 입력이 오면 중단 후 최신 값으로 다시 렌더하므로 기기 성능에 맞게 최대한 빨리 반영됩니다." },
    ],
    related: ["useDeferredValue", "Suspense", "Actions"],
  },

  Suspense: {
    summary: "Suspense는 자식이 아직 준비되지 않았을 때(코드 로딩, 데이터 대기) 대신 보여 줄 fallback을 선언하는 경계다. 로딩 처리를 각 컴포넌트의 if (loading)에서 꺼내 트리 구조로 선언하게 해 준다.",
    level: "중급",
    tags: ["React", "Suspense", "비동기"],
    updated: "2026-12-10",
    analogy: "공연장의 막(커튼)이다. 무대(자식 컴포넌트) 준비가 끝나지 않으면 막을 내린 채 \"잠시만 기다려 주세요\" 안내를 보여 주고, 준비가 끝나면 막을 걷는다. 막을 어디에 칠지(무대 전체냐, 일부냐)는 연출가가 정한다.",
    why: "컴포넌트마다 loading state를 두면 로딩 스피너가 여러 개 따로 깜빡이고, 부모-자식이 차례로 요청하는 워터폴이 숨는다. Suspense는 \"이 영역이 다 준비되면 보여 줘\"를 한 곳에서 선언해 로딩 UX를 설계할 수 있게 한다.",
    flow: [
      { title: "경계 선언", desc: "<Suspense fallback={<Spinner />}><Comments /></Suspense>" },
      { title: "중단(suspend)", desc: "자식이 lazy 로딩 중이거나 use(promise)로 데이터를 기다리면 Promise를 throw." },
      { title: "fallback 표시", desc: "가장 가까운 Suspense 경계가 fallback을 렌더." },
      { title: "재시도", desc: "Promise가 resolve되면 React가 자식을 다시 렌더." },
      { title: "공개", desc: "준비 완료 시 fallback을 실제 내용으로 교체." },
    ],
    flowNote: "Suspense는 useEffect 안에서 fetch하는 코드는 감지하지 못한다. lazy, use(), Suspense를 지원하는 라이브러리(TanStack Query suspense, Next.js 서버 컴포넌트)에서 동작한다.",
    concepts: [
      { term: "fallback", desc: "준비 중일 때 대신 보여 줄 UI." },
      { term: "React.lazy", desc: "컴포넌트 코드를 동적 import로 나눠 로딩." },
      { term: "중첩 경계", desc: "바깥은 페이지 스켈레톤, 안쪽은 영역별 스피너." },
      { term: "스트리밍 SSR", desc: "서버가 준비된 부분부터 HTML을 보내고 나머지는 나중에." },
    ],
    code: [
      {
        file: "PostPage.tsx",
        lang: "TypeScript",
        code: `import { Suspense, lazy, use } from "react";

const Chart = lazy(() => import("./Chart"));     // 코드 분할

function Comments({ promise }: { promise: Promise<string[]> }) {
  const comments = use(promise);                 // 준비 전이면 suspend
  return <ul>{comments.map(c => <li key={c}>{c}</li>)}</ul>;
}

export function PostPage({ commentsPromise }: { commentsPromise: Promise<string[]> }) {
  return (
    <article>
      <h1>본문은 바로 보인다</h1>

      <Suspense fallback={<p>차트 불러오는 중…</p>}>
        <Chart />
      </Suspense>

      <Suspense fallback={<p>댓글 불러오는 중…</p>}>
        <Comments promise={commentsPromise} />
      </Suspense>
    </article>
  );
}
// promise는 렌더 중에 새로 만들지 말고 부모·서버·라우터 loader에서 만들어 내려준다
// (렌더마다 새 Promise → 무한 suspend)`,
      },
    ],
    points: [
      "Suspense 경계 위치가 곧 로딩 UX 설계다. 함께 나타나야 할 것은 같은 경계에.",
      "에러는 Suspense가 아니라 에러 바운더리가 잡는다. 보통 둘을 같이 둔다.",
      "이미 보이는 화면을 fallback으로 바꾸고 싶지 않으면 업데이트를 Transition으로 감싼다.",
    ],
    qa: [
      { q: "Suspense는 어떻게 로딩 상태를 아나요?", a: "자식이 준비되지 않았을 때 Promise를 throw(suspend)하면 React가 이를 잡아 가장 가까운 Suspense 경계의 fallback을 보여 주고, Promise가 끝나면 자식을 다시 렌더합니다. lazy와 use()가 이 방식으로 동작합니다." },
    ],
    related: ["use()", "에러 바운더리", "스트리밍"],
  },

  "DOM과 CSSOM": {
    summary: "브라우저는 HTML을 파싱해 DOM 트리를, CSS를 파싱해 CSSOM 트리를 만들고, 둘을 합쳐 화면에 보일 노드만 담은 렌더 트리를 만든다. CSS는 렌더링을, 동기 script는 파싱 자체를 막는다.",
    level: "중급",
    tags: ["브라우저", "렌더링"],
    updated: "2026-12-10",
    analogy: "DOM은 가구 목록, CSSOM은 각 가구의 색·크기 지침서다. 둘을 합쳐 \"실제로 방에 놓을 가구와 모양\"(렌더 트리)이 정해져야 배치(레이아웃)와 칠(페인트)을 시작할 수 있다. display:none 가구는 목록에는 있어도 방에는 놓이지 않는다.",
    why: "첫 화면이 늦게 뜨는 원인 대부분은 이 단계에서 CSS·JS가 렌더링을 막기 때문이다. React 앱도 결국 이 파이프라인 위에서 돌아가므로, 번들을 어디에 어떻게 로드하는지가 첫 화면 속도를 좌우한다.",
    flow: [
      { title: "HTML 파싱", desc: "바이트 → 토큰 → 노드 → DOM 트리." },
      { title: "CSS 파싱", desc: "link·style을 읽어 CSSOM 트리. 완성 전에는 렌더링하지 않는다." },
      { title: "script 만남", desc: "일반 script는 파싱을 멈추고 다운로드·실행. defer/async는 막지 않음." },
      { title: "렌더 트리", desc: "DOM + CSSOM, 보이는 노드만(display:none 제외)." },
      { title: "레이아웃·페인트", desc: "위치·크기 계산 후 픽셀로 그린다." },
    ],
    flowNote: "CSS는 렌더 차단 리소스, 동기 JS는 파서 차단 리소스다. 그래서 CSS는 head에서 빨리, JS는 defer나 type=module로 늦게 실행한다.",
    concepts: [
      { term: "DOM", desc: "문서 구조를 표현한 노드 트리. JS로 조작 가능." },
      { term: "CSSOM", desc: "스타일 규칙 트리. 계산된 스타일의 근거." },
      { term: "defer / async", desc: "defer는 파싱 후 순서대로, async는 다운로드 즉시 순서 무관 실행." },
      { term: "Critical Rendering Path", desc: "첫 픽셀까지 거치는 필수 단계." },
    ],
    code: [
      {
        file: "index.html",
        lang: "HTML",
        code: `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <!-- CSS: 렌더 차단 → 작게, 빨리 -->
  <link rel="stylesheet" href="/app.css" />
  <!-- 중요한 리소스 미리 받기 -->
  <link rel="preload" href="/fonts/pretendard.woff2" as="font" type="font/woff2" crossorigin />

  <!-- ❌ 파싱을 멈춘다 -->
  <!-- <script src="/analytics.js"></script> -->

  <!-- ✅ 파싱 후 실행 (모듈은 기본 defer) -->
  <script type="module" src="/src/main.tsx"></script>
  <!-- ✅ 순서 상관없는 독립 스크립트 -->
  <script async src="/analytics.js"></script>
</head>
<body>
  <div id="root"></div>   <!-- React가 여기에 DOM을 채운다 -->
</body>
</html>`,
      },
    ],
    points: [
      "CSS는 head에, 스크립트는 defer/module/async로 파싱을 막지 않게.",
      "CSR 앱은 JS가 실행되기 전까지 빈 화면이다. 첫 화면이 중요하면 SSR/SSG를 고려한다.",
      "display:none은 렌더 트리에서 빠지고, visibility:hidden은 공간을 차지한 채 남는다.",
    ],
    qa: [
      { q: "브라우저 렌더링 과정을 설명해 주세요.", a: "HTML을 파싱해 DOM을, CSS를 파싱해 CSSOM을 만들고, 둘을 결합해 렌더 트리를 만듭니다. 이후 레이아웃 단계에서 각 노드의 위치와 크기를 계산하고, 페인트 단계에서 픽셀을 그리며, 컴포지트 단계에서 레이어를 합쳐 화면에 표시합니다." },
    ],
    related: ["레이아웃과 페인트", "리플로우를 부르는 코드", "Web Vitals"],
  },

  "레이아웃과 페인트": {
    summary: "레이아웃(리플로우)은 요소의 위치와 크기를 계산하는 단계, 페인트는 색·글자·그림자를 픽셀로 칠하는 단계, 컴포지트는 레이어를 합치는 단계다. transform과 opacity는 컴포지트만 다시 하므로 애니메이션에 가장 싸다.",
    level: "중급",
    tags: ["브라우저", "성능", "애니메이션"],
    updated: "2026-12-10",
    analogy: "레이아웃은 벽과 가구 위치를 다시 재는 측량, 페인트는 벽지를 다시 바르는 일, 컴포지트는 투명 필름 여러 장을 겹쳐 놓는 일이다. 필름을 옮기는 것(transform)은 측량도 도배도 필요 없다.",
    why: "width나 top을 애니메이션하면 매 프레임 레이아웃과 페인트가 다시 돌아 60fps(프레임당 16ms)를 못 지키고 버벅인다. 어떤 속성이 어느 단계를 부르는지 알면 같은 효과를 훨씬 싸게 만들 수 있다.",
    flow: [
      { title: "Style", desc: "어떤 CSS 규칙이 어느 요소에 적용되는지 계산." },
      { title: "Layout", desc: "박스의 위치·크기 계산. 하나가 바뀌면 주변·자식도 연쇄 계산." },
      { title: "Paint", desc: "레이어별로 그리기 명령 목록 생성·래스터화." },
      { title: "Composite", desc: "GPU가 레이어를 합쳐 최종 화면. transform/opacity는 여기만." },
    ],
    flowNote: "width·height·top·margin·font-size → 레이아웃부터 전부. color·background·box-shadow → 페인트부터. transform·opacity → 컴포지트만.",
    concepts: [
      { term: "리플로우", desc: "레이아웃 재계산. 가장 비싸다." },
      { term: "리페인트", desc: "레이아웃 변화 없이 다시 칠하기." },
      { term: "컴포지터 레이어", desc: "별도 레이어로 분리된 요소. GPU로 합성." },
      { term: "will-change", desc: "곧 바뀔 속성을 알려 미리 레이어를 만든다. 남용 금지." },
    ],
    code: [
      {
        file: "animation.css",
        lang: "CSS",
        code: `/* ❌ left 애니메이션: 매 프레임 Layout → Paint → Composite */
.toast-bad {
  position: absolute;
  left: -300px;
  transition: left 0.3s;
}
.toast-bad.show { left: 20px; }

/* ✅ transform 애니메이션: Composite만 */
.toast {
  position: absolute;
  left: 20px;
  transform: translateX(-320px);
  opacity: 0;
  transition: transform 0.3s, opacity 0.3s;
}
.toast.show { transform: translateX(0); opacity: 1; }

/* 자주 움직이는 요소만, 필요할 때만 */
.drawer { will-change: transform; }

/* 크기 변화 대신 scale */
.card:hover { transform: scale(1.03); }   /* width 변경 대신 */`,
      },
    ],
    points: [
      "애니메이션은 transform과 opacity로만 만든다.",
      "Chrome DevTools Performance 탭에서 보라색(Layout)·초록색(Paint) 막대가 길면 원인을 찾는다.",
      "will-change는 메모리를 쓰므로 실제로 움직이는 요소에만.",
    ],
    qa: [
      { q: "리플로우와 리페인트의 차이는?", a: "리플로우는 요소의 위치나 크기가 바뀌어 레이아웃을 다시 계산하는 것이고, 리페인트는 레이아웃 변화 없이 색상 등 시각적 속성만 다시 그리는 것입니다. 리플로우가 일어나면 리페인트도 따라오므로 더 비쌉니다." },
    ],
    related: ["DOM과 CSSOM", "리플로우를 부르는 코드", "Web Vitals"],
  },

  "리플로우를 부르는 코드": {
    summary: "offsetHeight, getBoundingClientRect, scrollTop 같은 레이아웃 값을 읽으면 브라우저는 최신 값을 주려고 즉시 레이아웃을 계산한다. 쓰기와 읽기를 번갈아 반복하면 매번 강제 동기 레이아웃이 일어나는 레이아웃 스래싱이 생긴다.",
    level: "심화",
    tags: ["브라우저", "성능"],
    updated: "2026-12-10",
    analogy: "가구를 하나 옮길 때마다(쓰기) 줄자로 방 전체를 다시 재는(읽기) 것이다. 가구를 다 옮긴 뒤 한 번만 재거나, 먼저 다 재 놓고 한꺼번에 옮기면 된다.",
    why: "브라우저는 원래 스타일 변경을 모아 프레임 끝에 한 번 레이아웃한다. 그런데 변경 직후 레이아웃 값을 읽으면 그 최적화가 깨진다. 목록 100개에 대해 이 패턴이 돌면 프레임 하나에 레이아웃이 100번 일어난다.",
    flow: [
      { title: "쓰기", desc: "el.style.width = \"100px\" → 레이아웃이 \"더러움\"으로 표시." },
      { title: "읽기", desc: "el.offsetHeight → 최신 값을 위해 즉시 레이아웃(강제 동기)." },
      { title: "반복", desc: "쓰기·읽기를 루프에서 번갈아 하면 매번 레이아웃." },
      { title: "해결", desc: "모든 읽기를 먼저, 모든 쓰기를 나중에(배치), 또는 requestAnimationFrame." },
    ],
    flowNote: "React에서는 렌더 중 DOM 접근이 금지라 이 문제가 줄지만, useLayoutEffect·이벤트 핸들러·서드파티 라이브러리에서 여전히 생긴다.",
    concepts: [
      { term: "강제 동기 레이아웃", desc: "JS가 레이아웃 값을 읽어 즉시 계산을 강요하는 것." },
      { term: "레이아웃 스래싱", desc: "읽기·쓰기 교차 반복으로 레이아웃이 연쇄 발생." },
      { term: "requestAnimationFrame", desc: "다음 페인트 직전에 실행. 쓰기를 모으기 좋다." },
      { term: "ResizeObserver", desc: "크기 변화를 폴링 없이 비동기로 통지." },
    ],
    code: [
      {
        file: "thrashing.ts",
        lang: "TypeScript",
        code: `// 레이아웃을 강제하는 대표 속성·메서드
// offsetTop/Left/Width/Height, clientWidth, scrollTop, scrollHeight,
// getBoundingClientRect(), getComputedStyle(), innerText, focus()

const boxes = [...document.querySelectorAll<HTMLElement>(".box")];

// ❌ 읽기·쓰기 교차 → 박스 수만큼 레이아웃
boxes.forEach(b => {
  const w = b.parentElement!.offsetWidth;   // 읽기 (강제 레이아웃)
  b.style.width = w / 2 + "px";             // 쓰기 (레이아웃 무효화)
});

// ✅ 읽기 먼저 모두, 쓰기는 나중에 한 번에
const widths = boxes.map(b => b.parentElement!.offsetWidth);
requestAnimationFrame(() => {
  boxes.forEach((b, i) => { b.style.width = widths[i] / 2 + "px"; });
});

// ✅ 크기 감지는 scroll/resize 핸들러에서 매번 읽지 말고 ResizeObserver
const ro = new ResizeObserver(entries => {
  for (const e of entries) console.log(e.contentRect.width);
});
ro.observe(document.querySelector(".panel")!);`,
      },
    ],
    points: [
      "같은 루프에서 레이아웃 값 읽기와 스타일 쓰기를 섞지 않는다.",
      "스크롤 위치 감지는 scroll 이벤트 + getBoundingClientRect 대신 IntersectionObserver.",
      "DevTools Performance에서 \"Forced reflow\" 경고와 함께 보라색 막대가 반복되면 스래싱이다.",
    ],
    qa: [
      { q: "레이아웃 스래싱은 무엇이고 어떻게 피하나요?", a: "DOM 스타일을 변경한 직후 offsetHeight 같은 레이아웃 속성을 읽는 일을 반복해, 브라우저가 매번 레이아웃을 강제로 다시 계산하는 현상입니다. 읽기를 먼저 모아서 하고 쓰기를 한꺼번에 하거나, requestAnimationFrame과 ResizeObserver·IntersectionObserver를 사용해 피합니다." },
    ],
    related: ["레이아웃과 페인트", "가상 스크롤", "useRef"],
  },
};
