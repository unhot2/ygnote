import type { Article } from "../types";
import { REACT_JS_ARTICLES } from "./react-js";
import { REACT_BASICS_ARTICLES } from "./react-basics";
import { REACT_RENDER_ARTICLES } from "./react-render";
import { REACT_CORE_ARTICLES } from "./react-core";
import { REACT_TROUBLE_ARTICLES } from "./react-trouble";
import { REACT_STATE_NEXT_ARTICLES } from "./react-state-next";
import { REACT_STYLE_TEST_ARTICLES } from "./react-style-test";

export const REACT_ARTICLES: Record<string, Article> = {
  ...REACT_JS_ARTICLES,
  ...REACT_BASICS_ARTICLES,
  ...REACT_RENDER_ARTICLES,
  ...REACT_CORE_ARTICLES,
  ...REACT_TROUBLE_ARTICLES,
  ...REACT_STATE_NEXT_ARTICLES,
  ...REACT_STYLE_TEST_ARTICLES,
  "React 렌더링 과정": {
    summary: "React의 화면 업데이트는 트리거, 렌더, 커밋 세 단계로 일어나고, 실제 DOM은 바뀐 부분만 고친다.",
    level: "기초",
    tags: ["렌더링", "Virtual DOM"],
    updated: "2026-12-09",
    analogy:
      "식당에 비유하면 트리거는 손님의 주문, 렌더는 주방에서 요리를 새로 만드는 일, 커밋은 완성된 요리를 테이블에 내놓는 일이다. 주방이 코스 전체를 다시 만들어도, 테이블 위에서는 달라진 접시만 바뀐다.",
    why: "\"리렌더가 왜 이렇게 자주 일어나지?\", \"값을 바꿨는데 화면이 왜 그대로지?\" 같은 문제는 대부분 이 단계를 구분하지 못해서 생긴다. 리렌더(컴포넌트 함수 재호출)와 DOM 변경은 다른 일이라는 것이 성능 최적화의 출발점이다.",
    flow: [
      { title: "트리거", desc: "setState 호출, 부모 리렌더, 구독 중인 Context 값 변경 중 하나가 일어난다." },
      { title: "렌더", desc: "컴포넌트 함수를 다시 호출해 새 JSX 트리(가상 DOM)를 만든다. 화면은 아직 그대로다." },
      { title: "재조정", desc: "이전 트리와 새 트리를 비교(diffing)해 실제로 바뀐 노드만 골라낸다." },
      { title: "커밋", desc: "골라낸 변경만 실제 DOM에 반영하고, 화면이 그려진 뒤 useEffect가 실행된다." },
    ],
    flowNote:
      "렌더 단계는 계산만 하므로 몇 번 반복돼도 화면에 영향이 없다. 비교 결과 바뀐 것이 없으면 커밋 단계에서 DOM을 하나도 건드리지 않는다.",
    concepts: [
      { term: "Virtual DOM", desc: "화면을 자바스크립트 객체 트리로 표현한 것. 실제 DOM보다 만들고 비교하는 비용이 훨씬 싸다." },
      { term: "Fiber", desc: "렌더 작업을 잘게 쪼개 우선순위를 매기는 React 내부 구조. 급한 입력을 먼저 처리할 수 있게 해 준다." },
      { term: "key", desc: "목록에서 어떤 항목이 같은 항목인지 알려 주는 이름표. 바뀌면 React는 다른 컴포넌트로 보고 새로 만든다." },
    ],
    code: [
      {
        file: "RenderDemo.tsx",
        lang: "TypeScript",
        code: `function Parent() {
  const [count, setCount] = useState(0);
  console.log("Parent 렌더");       // 버튼을 누를 때마다 찍힌다

  return (
    <>
      <button onClick={() => setCount(count + 1)}>+1</button>
      <p>{count}</p>
      <Child />
    </>
  );
}

function Child() {
  console.log("Child 렌더");        // props가 없어도 부모를 따라 찍힌다
  return <p>나는 바뀐 게 없어요</p>;
}

// 버튼 클릭 한 번의 콘솔 결과
// Parent 렌더
// Child 렌더
// → 두 함수 모두 다시 호출됐지만, 실제 DOM에서 바뀐 건 <p>{count}</p>의 숫자 하나뿐`,
      },
    ],
    points: [
      "리렌더 자체는 나쁜 것이 아니다. 느려졌을 때만 Profiler로 측정하고 고친다.",
      "렌더 중에는 계산만 한다. API 호출, DOM 조작, setState는 이벤트 핸들러나 useEffect에서 한다.",
      "목록 key에 배열 인덱스를 쓰면 항목을 끼워 넣거나 지울 때 입력값과 상태가 엉뚱한 항목에 붙는다. 고유 id를 쓴다.",
    ],
    qa: [
      {
        q: "Virtual DOM을 쓰면 무조건 빠른가요?",
        a: "아닙니다. 비교 작업 자체도 비용입니다. 장점은 개발자가 DOM을 직접 조작하지 않아도 바뀐 부분만 효율적으로 반영해 준다는 것이고, 큰 목록이나 잦은 업데이트에서는 여전히 최적화가 필요합니다.",
      },
      {
        q: "setState를 연속으로 세 번 호출하면 렌더도 세 번 일어나나요?",
        a: "React 18부터는 이벤트 핸들러, Promise, setTimeout 안의 업데이트를 모아 한 번에 렌더합니다(자동 배칭). 이전 값에 기반해 더하려면 setCount(c => c + 1)처럼 함수형 업데이트를 씁니다.",
      },
    ],
    related: ["재조정과 key", "리렌더가 일어나는 경우", "불필요한 리렌더 해결"],
  },

  "불필요한 리렌더 해결": {
    summary: "먼저 Profiler로 느린 컴포넌트를 찾고, 상태를 쓰는 곳으로 내리는 구조 변경을 해 본 뒤, 마지막에 memo로 막는다.",
    level: "중급",
    tags: ["성능", "리렌더", "문제해결"],
    updated: "2026-12-09",
    analogy:
      "한 학생에게 전할 말을 교실 전체 방송으로 하면 모든 학생이 하던 일을 멈춘다. 상태를 필요한 컴포넌트 가까이에 두면 그 컴포넌트만 반응한다.",
    why: "입력창에 글자를 칠 때마다 화면이 버벅이거나, 목록이 길어질수록 클릭 반응이 늦어지는 문제는 대부분 상관없는 컴포넌트까지 다시 렌더되기 때문이다. 원인을 모르고 memo부터 붙이면 코드만 복잡해지고 효과가 없는 경우가 많다.",
    flow: [
      { title: "측정", desc: "React DevTools Profiler로 녹화하고, 오래 걸린 컴포넌트를 찾는다." },
      { title: "원인 확인", desc: "\"왜 렌더됐나\" 옵션으로 state, props, 부모 리렌더 중 무엇 때문인지 본다." },
      { title: "구조로 해결", desc: "상태를 쓰는 컴포넌트로 내리거나, 무거운 부분을 children으로 넘긴다." },
      { title: "마지막에 memo", desc: "그래도 남으면 React.memo와 useCallback으로 같은 props일 때 렌더를 건너뛴다." },
    ],
    flowNote:
      "3단계(구조 변경)만으로 해결되는 경우가 많다. memo는 props 비교 비용과 코드 복잡도가 생기므로 측정으로 효과를 확인한 곳에만 쓴다.",
    concepts: [
      { term: "상태 내리기", desc: "상태를 실제로 쓰는 가장 가까운 컴포넌트로 옮긴다. 부모가 다시 렌더되지 않으니 형제도 그대로다." },
      { term: "React.memo", desc: "props가 이전과 같으면 렌더를 건너뛴다. 객체·함수 props가 매번 새로 만들어지면 소용이 없다." },
      { term: "useCallback", desc: "함수를 렌더 사이에 같은 참조로 유지한다. memo 컴포넌트에 함수를 넘길 때 짝으로 쓴다." },
    ],
    code: [
      {
        file: "SearchPage.tsx",
        lang: "TypeScript",
        code: `// 나쁜 예: 글자를 칠 때마다 Page 전체가 렌더되고 HeavyList도 같이 렌더된다
function Page() {
  const [text, setText] = useState("");
  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <HeavyList />
    </>
  );
}

// 해결 1: 상태를 쓰는 곳으로 내린다 → 입력해도 SearchBox만 렌더된다
function SearchBox() {
  const [text, setText] = useState("");
  return <input value={text} onChange={(e) => setText(e.target.value)} />;
}

function Page() {
  return (
    <>
      <SearchBox />
      <HeavyList />
    </>
  );
}

// 해결 2: 구조를 바꿀 수 없으면 memo + useCallback
const HeavyList = memo(function HeavyList({ onSelect }: Props) {
  /* 수천 개 항목 렌더 */
});

const handleSelect = useCallback((id: string) => setSelected(id), []);`,
      },
    ],
    points: [
      "memo 컴포넌트에 렌더마다 새로 만든 객체(인라인 style 객체 등)를 넘기면 memo가 무력화된다. 컴포넌트 밖으로 빼거나 useMemo로 고정한다.",
      "Context 값이 바뀌면 그 Context를 쓰는 모든 컴포넌트가 렌더된다. 자주 바뀌는 값과 거의 안 바뀌는 값은 Context를 나눈다.",
      "긴 목록은 렌더를 줄이는 것보다 화면에 보이는 것만 그리는 가상 스크롤(react-window 등)이 효과가 크다.",
      "React Compiler를 켜면 memo, useMemo, useCallback을 상당 부분 자동으로 넣어 준다.",
    ],
    qa: [
      {
        q: "useMemo와 useCallback을 모든 곳에 쓰면 안 되나요?",
        a: "비교와 메모리 비용이 생기고 의존성 배열 실수로 오래된 값 버그가 생길 수 있습니다. 측정해서 느린 곳, memo 컴포넌트에 넘기는 값, 비싼 계산에만 씁니다.",
      },
      {
        q: "무한 렌더 루프는 왜 생기나요?",
        a: "렌더 중에 setState를 호출하거나, useEffect 안에서 의존성 배열에 있는 값을 다시 바꾸면 렌더 → 변경 → 렌더가 반복됩니다. 계산으로 얻을 값은 상태로 만들지 않는 것이 가장 확실한 예방법입니다.",
      },
    ],
    related: ["Profiler로 원인 찾기", "React.memo 제대로 쓰기", "무한 렌더 루프"],
  },

  "useEffect와 의존성 배열": {
    summary: "useEffect는 렌더링이 끝난 뒤 외부 시스템과 동기화하는 훅이고, 의존성 배열의 값이 바뀔 때만 다시 실행된다.",
    level: "기초",
    tags: ["Hooks", "렌더링"],
    updated: "2026-12-09",
    analogy:
      "퇴근 후 할 일 메모와 같다. 본업(화면 그리기)을 다 끝낸 다음에 실행하고, 같은 일을 다시 하기 전에는 지난번에 벌여 놓은 것부터 정리(클린업)한다.",
    why: "데이터 요청, 구독, 타이머처럼 렌더링 밖의 일을 안전하게 처리하는 방법이다. 의존성을 잘못 적으면 무한 루프나 오래된 값(stale closure) 버그가 난다.",
    flow: [
      { title: "렌더", desc: "컴포넌트 함수가 실행돼 JSX를 만든다. effect는 아직 실행되지 않는다." },
      { title: "커밋", desc: "DOM에 반영되고 브라우저가 화면을 그린다." },
      { title: "의존성 비교", desc: "배열의 값을 이전과 비교한다. 같으면 여기서 끝난다." },
      { title: "클린업 후 실행", desc: "이전 effect의 정리 함수를 먼저 부르고, 새 effect를 실행한다." },
    ],
    flowNote:
      "언마운트될 때도 마지막 클린업이 실행된다. 그래서 구독 해제, 타이머 정리, 요청 취소를 클린업에 넣는다.",
    concepts: [
      { term: "실행 시점", desc: "화면이 그려진 뒤 실행된다. 렌더링 중에 하면 안 되는 일을 여기서 한다." },
      { term: "의존성 배열", desc: "[]이면 마운트 때 한 번, [a]이면 a가 바뀔 때마다, 생략하면 매 렌더마다 실행된다." },
      { term: "클린업", desc: "반환한 함수는 다음 실행 전과 언마운트 때 호출된다. 구독 해제, 타이머 정리에 쓴다." },
    ],
    code: [
      {
        file: "UserProfile.tsx",
        lang: "TypeScript",
        code: `function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(\`/api/users/\${userId}\`, { signal: controller.signal })
      .then((res) => res.json())
      .then(setUser);

    return () => controller.abort(); // userId가 바뀌면 이전 요청 취소
  }, [userId]);

  return <p>{user?.name ?? "불러오는 중"}</p>;
}`,
      },
    ],
    points: [
      "계산으로 얻을 수 있는 값을 effect에서 setState로 만들지 않는다. 렌더 중에 바로 계산한다.",
      "의존성 배열은 ESLint 규칙(react-hooks/exhaustive-deps)이 알려 주는 대로 채운다.",
      "서버 데이터는 TanStack Query나 Server Component로 옮기면 effect가 대부분 필요 없어진다.",
    ],
    qa: [
      {
        q: "개발 모드에서 useEffect가 두 번 실행되는 이유는?",
        a: "StrictMode가 클린업 누락을 찾기 위해 마운트, 언마운트, 마운트를 한 번 더 하기 때문입니다. 클린업을 제대로 쓰면 결과가 같습니다.",
      },
      {
        q: "useEffect와 useLayoutEffect의 차이는?",
        a: "useLayoutEffect는 브라우저가 화면을 그리기 전에 동기로 실행됩니다. 레이아웃 측정처럼 깜빡임을 막아야 할 때만 씁니다.",
      },
    ],
    related: ["React 렌더링 과정", "커스텀 훅", "무한 렌더 루프"],
  },
};
