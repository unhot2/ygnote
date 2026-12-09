import type { Article } from "../types";

/** React 탭: 렌더링 문제 해결 (불필요한 리렌더·흔한 버그·무거운 화면) */
export const REACT_TROUBLE_ARTICLES: Record<string, Article> = {
  "Profiler로 원인 찾기": {
    summary: "React DevTools Profiler는 각 커밋에서 어떤 컴포넌트가 왜, 얼마나 오래 렌더됐는지 기록한다. 최적화는 추측이 아니라 Profiler로 느린 컴포넌트와 렌더 원인을 확인한 뒤에 한다.",
    level: "중급",
    tags: ["React", "성능", "디버깅"],
    updated: "2026-12-10",
    analogy: "자동차 정비소의 진단기다. \"차가 느려요\"라는 말만으로 부품을 다 갈지 않고, 진단기를 꽂아 어느 실린더가 문제인지 확인한 뒤 그 부품만 고친다.",
    why: "느려 보이는 원인은 리렌더 횟수, 한 번의 무거운 계산, 거대한 DOM, 네트워크 등 다양하다. 측정 없이 memo를 뿌리면 효과가 없거나 오히려 복잡해진다. Profiler는 \"무엇이 왜 렌더됐는지\"를 바로 보여 준다.",
    flow: [
      { title: "설정", desc: "DevTools 설정에서 \"Record why each component rendered\" 켜기." },
      { title: "녹화", desc: "Profiler 탭 ● 버튼 → 느린 동작 재현 → 정지." },
      { title: "커밋 선택", desc: "상단 막대에서 오래 걸린 커밋(높고 노란 막대)을 고른다." },
      { title: "Flamegraph", desc: "회색=렌더 안 됨, 색이 진할수록 오래 걸림. 원인(Why did this render?) 확인." },
      { title: "처방 후 재측정", desc: "state 위치·memo·가상화 등 적용 후 같은 시나리오로 비교." },
    ],
    flowNote: "개발 모드는 프로덕션보다 느리다. 절대 시간보다 상대 비교에 쓰고, 최종 확인은 프로덕션 빌드 + 브라우저 Performance 탭으로 한다.",
    concepts: [
      { term: "커밋", desc: "DOM에 반영된 한 번의 업데이트 단위." },
      { term: "Flamegraph", desc: "트리 구조로 컴포넌트별 렌더 시간 표시." },
      { term: "Ranked", desc: "렌더 시간이 긴 순으로 정렬한 보기." },
      { term: "<Profiler> API", desc: "코드로 onRender 콜백을 받아 렌더 시간 수집." },
    ],
    code: [
      {
        file: "Measure.tsx",
        lang: "TypeScript",
        code: `import { Profiler, type ProfilerOnRenderCallback } from "react";

const onRender: ProfilerOnRenderCallback = (id, phase, actualDuration, baseDuration) => {
  // actualDuration: 이번 커밋에 실제로 걸린 시간
  // baseDuration: memo 없이 전체를 렌더했다면 걸렸을 시간 추정
  if (actualDuration > 16) {
    console.warn(\`[\${id}] \${phase} \${actualDuration.toFixed(1)}ms (base \${baseDuration.toFixed(1)}ms)\`);
  }
};

export function App() {
  return (
    <Profiler id="ProductList" onRender={onRender}>
      <ProductList />
    </Profiler>
  );
}
declare function ProductList(): JSX.Element;

// 체크리스트
// 1. 같은 동작에 렌더되는 컴포넌트 수가 예상보다 많은가? → state 위치, Context 분리
// 2. 렌더 1회가 오래 걸리는 컴포넌트가 있는가? → 계산 useMemo, 목록 가상화
// 3. "Props changed: onClick" 이 반복되는가? → 함수 참조 안정화(useCallback/Compiler)`,
      },
    ],
    points: [
      "\"Why did this render?\"에서 Props changed / Hook changed / Parent rendered를 구분한다.",
      "Highlight updates 옵션으로 화면에서 렌더되는 영역을 눈으로 확인한다.",
      "최적화 전후를 같은 시나리오로 측정해 효과를 숫자로 남긴다.",
    ],
    qa: [
      { q: "React 성능 문제를 어떻게 진단하나요?", a: "React DevTools Profiler로 느린 동작을 녹화해 어떤 커밋에서 어떤 컴포넌트가 오래 걸렸는지, 렌더 원인이 무엇인지 확인합니다. 그다음 원인에 맞게 state 위치 조정, 메모이제이션, 가상 스크롤 등을 적용하고 다시 측정해 비교합니다." },
    ],
    related: ["불필요한 리렌더 해결", "React.memo 제대로 쓰기", "리렌더가 일어나는 경우"],
  },

  "React.memo 제대로 쓰기": {
    summary: "React.memo는 props가 얕은 비교로 같으면 부모가 렌더돼도 자식 렌더를 건너뛰게 한다. 매 렌더 새로 만드는 객체·배열·함수·JSX를 props로 넘기면 비교가 항상 실패해 효과가 사라진다.",
    level: "중급",
    tags: ["React", "성능", "memo"],
    updated: "2026-12-10",
    analogy: "memo는 \"지난번과 같은 서류면 결재 생략\" 규칙이다. 그런데 매번 내용은 같아도 새 종이에 다시 출력해 오면(새 객체), 담당자는 종이가 다르니 다시 결재한다.",
    why: "memo를 감싸 놓고 효과가 없는 경우가 대부분 이 참조 문제다. 반대로 렌더가 싼 컴포넌트에 memo를 쓰면 비교 비용만 늘어난다. 언제 효과가 있는지 알아야 한다.",
    flow: [
      { title: "부모 렌더", desc: "부모가 다시 실행되며 자식 JSX를 새로 만든다." },
      { title: "props 비교", desc: "memo 자식은 각 prop을 Object.is로 이전과 비교." },
      { title: "모두 같음", desc: "렌더 생략, 이전 결과 재사용." },
      { title: "하나라도 다름", desc: "정상적으로 다시 렌더." },
      { title: "내부 변화", desc: "자신의 state·Context 변화로는 memo와 무관하게 렌더." },
    ],
    flowNote: "children으로 JSX를 넘기면 그것도 매번 새 객체라 memo가 깨진다. 이때는 children을 넘기는 쪽 구조를 바꾸는 편이 낫다.",
    concepts: [
      { term: "얕은 비교", desc: "prop 하나하나를 Object.is로 비교. 내부까지는 안 본다." },
      { term: "참조 안정화", desc: "useMemo/useCallback 또는 컴포넌트 밖 상수." },
      { term: "arePropsEqual", desc: "memo(Comp, (a, b) => …) 사용자 비교 함수. 신중히." },
      { term: "효과 있는 곳", desc: "렌더가 무겁고 + props가 자주 안 바뀌고 + 부모가 자주 렌더." },
    ],
    code: [
      {
        file: "MemoPitfalls.tsx",
        lang: "TypeScript",
        code: `import { memo, useCallback, useMemo, useState } from "react";

const Chart = memo(function Chart(p: { data: number[]; options: { color: string }; onPick: (i: number) => void }) {
  console.log("Chart render");      // 무거운 렌더라고 가정
  return <svg>{p.data.length}</svg>;
});

const DEFAULT_OPTIONS = { color: "blue" };   // ✅ 컴포넌트 밖 상수: 항상 같은 참조

export function Page({ raw }: { raw: number[] }) {
  const [tick, setTick] = useState(0);

  // ❌ 매 렌더 새 값 → memo 무효
  // <Chart data={raw.filter(x => x > 0)} options={{ color: "blue" }} onPick={i => console.log(i)} />

  // ✅ 참조 안정화
  const data = useMemo(() => raw.filter(x => x > 0), [raw]);
  const onPick = useCallback((i: number) => console.log(i), []);

  return (
    <>
      <button onClick={() => setTick(t => t + 1)}>{tick}</button>
      <Chart data={data} options={DEFAULT_OPTIONS} onPick={onPick} />
    </>
  );
}`,
      },
    ],
    points: [
      "memo 전에 state를 내리거나 children 패턴으로 렌더 범위를 줄일 수 있는지 먼저 본다.",
      "memo를 쓰면 그 컴포넌트에 넘기는 객체·함수 props도 함께 안정화해야 한다.",
      "React Compiler를 쓰면 이 작업을 자동으로 해 준다.",
    ],
    qa: [
      { q: "React.memo를 썼는데도 리렌더되는 이유는?", a: "props 중 객체, 배열, 함수가 부모 렌더마다 새로 만들어져 얕은 비교에서 다르다고 판단되거나, 컴포넌트 내부 state나 구독 중인 Context가 바뀌었기 때문입니다. 참조를 useMemo·useCallback으로 고정하거나 Context를 분리해 해결합니다." },
    ],
    related: ["useMemo·useCallback", "불필요한 리렌더 해결", "React Compiler"],
  },

  "무한 렌더 루프": {
    summary: "무한 렌더 루프는 렌더 → state 변경 → 렌더가 끝없이 반복되는 버그다. 렌더 중 setState 호출, 의존성 없이 state를 바꾸는 useEffect, 매번 새 객체를 의존성에 넣은 effect가 3대 원인이다.",
    level: "중급",
    tags: ["React", "버그", "useEffect"],
    updated: "2026-12-10",
    analogy: "거울 두 개를 마주 세운 것이다. 렌더가 state를 바꾸고, 바뀐 state가 다시 렌더를 부르고… 영원히 반사된다. 거울 하나의 각도(의존성·조건)를 바꿔야 멈춘다.",
    why: "\"Too many re-renders\" 에러로 바로 멈추면 다행이지만, effect 루프는 에러 없이 API를 초당 수백 번 호출해 서버와 요금에 피해를 준다.",
    flow: [
      { title: "렌더", desc: "컴포넌트 실행." },
      { title: "트리거", desc: "렌더 중 setState, 또는 커밋 후 effect가 setState." },
      { title: "값 변화", desc: "새 객체라서 항상 \"바뀜\"으로 판정." },
      { title: "다시 렌더", desc: "다시 같은 경로로 setState → 반복." },
    ],
    flowNote: "effect의 의존성이 effect 안에서 set하는 값과 연결되어 있으면 루프를 의심한다.",
    concepts: [
      { term: "렌더 중 setState", desc: "onClick={setOpen(true)}처럼 호출해 버리는 실수." },
      { term: "effect 의존성 누락", desc: "useEffect(() => setX(...)) 의존성 배열 없음 → 매 렌더 실행." },
      { term: "객체 의존성", desc: "deps에 렌더마다 새로 만든 객체·배열·함수." },
      { term: "파생 상태 동기화", desc: "계산 가능한 값을 effect로 state에 복사하는 안티패턴." },
    ],
    code: [
      {
        file: "Loops.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useMemo, useState } from "react";

export function Examples({ userId }: { userId: string }) {
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<{ name: string } | null>(null);
  const [items, setItems] = useState<number[]>([]);

  // ❌ 1) 렌더 중 호출 → Too many re-renders
  // <button onClick={setOpen(true)}>열기</button>
  // ✅ <button onClick={() => setOpen(true)}>열기</button>

  // ❌ 2) 의존성 배열 없음 → 매 렌더마다 fetch → setUser → 렌더 …
  // useEffect(() => { fetch(\`/api/u/\${userId}\`).then(r => r.json()).then(setUser); });
  // ✅
  useEffect(() => {
    let ignore = false;
    fetch(\`/api/u/\${userId}\`).then(r => r.json()).then(u => { if (!ignore) setUser(u); });
    return () => { ignore = true; };
  }, [userId]);

  // ❌ 3) 렌더마다 새 객체를 의존성으로
  // const filter = { min: 1 };
  // useEffect(() => { setItems(load(filter)); }, [filter]);
  // ✅ 원시값을 의존성으로 하거나 useMemo
  const filter = useMemo(() => ({ min: 1 }), []);
  useEffect(() => { setItems(load(filter)); }, [filter]);

  return <p>{open ? "열림" : "닫힘"} {user?.name} {items.length}</p>;
}
declare function load(f: { min: number }): number[];`,
      },
    ],
    points: [
      "이벤트 핸들러에는 함수를 넘긴다. 호출 결과를 넘기지 않는다.",
      "effect 의존성에는 가능하면 원시값(id, 문자열)을 넣는다.",
      "Network 탭에서 같은 요청이 반복되면 effect 루프를 의심한다.",
    ],
    qa: [
      { q: "useEffect에서 무한 루프가 생기는 대표적인 경우는?", a: "의존성 배열 없이 effect 안에서 state를 바꾸는 경우, effect가 바꾸는 state를 의존성에 넣은 경우, 렌더마다 새로 만들어지는 객체나 함수를 의존성에 넣은 경우입니다. 의존성을 원시값으로 바꾸거나 useMemo로 고정하고, 파생 값은 effect 대신 렌더 중에 계산합니다." },
    ],
    related: ["useEffect와 의존성 배열", "stale closure", "Profiler로 원인 찾기"],
  },

  "stale closure": {
    summary: "stale closure는 함수가 만들어질 당시 렌더의 state·props를 계속 붙잡고 있어 최신 값을 못 보는 문제다. setInterval, 이벤트 리스너, 의존성을 빠뜨린 useEffect·useCallback에서 주로 생긴다.",
    level: "중급",
    tags: ["React", "버그", "클로저"],
    updated: "2026-12-10",
    analogy: "작년 사진을 지갑에 넣고 다니며 \"우리 아이 키가 이만하다\"고 말하는 것이다. 사진(클로저)은 찍힌 순간의 모습만 담고 있어서 지금 키(최신 state)를 모른다.",
    why: "\"카운터가 1에서 멈춰요\", \"리스너가 옛날 값을 써요\" 같은 버그의 정체다. 각 렌더가 자기만의 state 스냅숏과 함수를 갖는다는 React 모델을 이해해야 고칠 수 있다.",
    flow: [
      { title: "렌더 1", desc: "count=0인 스냅숏에서 콜백 함수 생성." },
      { title: "등록", desc: "의존성 []인 effect가 그 콜백을 setInterval에 등록." },
      { title: "렌더 2..n", desc: "count는 바뀌지만 interval은 여전히 렌더 1의 콜백." },
      { title: "증상", desc: "콜백 안의 count는 항상 0 → setCount(0 + 1)만 반복." },
      { title: "해결", desc: "함수형 업데이트, 올바른 의존성, ref, useEffectEvent." },
    ],
    flowNote: "eslint의 exhaustive-deps 경고는 대부분 stale closure를 미리 알려 주는 것이다. 끄지 말고 고친다.",
    concepts: [
      { term: "클로저", desc: "함수가 선언될 때의 변수 환경을 기억하는 것." },
      { term: "렌더 스냅숏", desc: "렌더마다 state·props·함수가 새로 만들어진다." },
      { term: "함수형 업데이트", desc: "setX(prev => …)는 현재 값을 인자로 받는다." },
      { term: "useEffectEvent", desc: "effect 안에서 최신 값을 읽되 의존성에 넣지 않는 이벤트 함수(React 19.2)." },
    ],
    code: [
      {
        file: "Stale.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useEffectEvent, useRef, useState } from "react";

export function Timer() {
  const [count, setCount] = useState(0);

  // ❌ count는 항상 0으로 고정
  // useEffect(() => {
  //   const id = setInterval(() => setCount(count + 1), 1000);
  //   return () => clearInterval(id);
  // }, []);

  // ✅ 1) 함수형 업데이트: 최신 값을 인자로
  useEffect(() => {
    const id = setInterval(() => setCount(c => c + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>{count}</p>;
}

// ✅ 2) 최신 값을 읽기만 할 때: useEffectEvent
export function ChatRoom({ roomId, theme }: { roomId: string; theme: string }) {
  const onConnected = useEffectEvent(() => {
    showToast(\`연결됨 (\${theme})\`);          // 항상 최신 theme
  });
  useEffect(() => {
    const conn = connect(roomId);
    conn.on("connected", onConnected);
    return () => conn.close();
  }, [roomId]);                               // theme 바뀌어도 재연결 안 함
  return null;
}

// ✅ 3) ref에 최신 값 보관 (이전 버전 호환)
export function useLatest<T>(value: T) {
  const ref = useRef(value);
  useEffect(() => { ref.current = value; });
  return ref;
}
declare function showToast(m: string): void;
declare function connect(id: string): { on(e: string, f: () => void): void; close(): void };`,
      },
    ],
    points: [
      "이전 값으로 다음 값을 계산하면 무조건 함수형 업데이트.",
      "의존성 배열을 비워 \"한 번만\" 실행하려 하기 전에, 안에서 읽는 값이 무엇인지 확인한다.",
      "최신 값 읽기만 필요하고 재실행은 원치 않으면 useEffectEvent.",
    ],
    qa: [
      { q: "stale closure란 무엇이고 어떻게 해결하나요?", a: "함수가 생성된 시점의 state나 props를 계속 참조해 최신 값을 보지 못하는 문제입니다. 함수형 업데이트로 최신 state를 받거나, 의존성 배열을 정확히 채워 함수를 다시 만들거나, ref나 useEffectEvent로 최신 값을 읽어 해결합니다." },
    ],
    related: ["스코프와 클로저", "useEffect와 의존성 배열", "useMemo·useCallback"],
  },

  "인덱스 key 문제": {
    summary: "목록의 key로 배열 인덱스를 쓰면 항목이 추가·삭제·정렬될 때 React가 다른 데이터를 같은 컴포넌트로 착각해, 입력값·체크 상태·포커스 같은 내부 state가 엉뚱한 줄에 남는다.",
    level: "기초",
    tags: ["React", "버그", "key"],
    updated: "2026-12-10",
    analogy: "사물함을 \"첫 번째 칸, 두 번째 칸\"으로만 구분하는 것이다. 맨 앞에 새 사람이 오면 모두 한 칸씩 밀리는데, 사물함 내용물(state)은 칸에 그대로 남아서 전부 남의 물건을 갖게 된다.",
    why: "화면 텍스트는 props로 다시 그려져 멀쩡해 보이는데, 컴포넌트 내부 state나 비제어 input 값만 어긋나서 발견이 늦다. 특히 할 일 목록, 장바구니, 동적 폼 필드에서 데이터 오류로 이어진다.",
    flow: [
      { title: "초기", desc: "[A, B] → key 0=A, 1=B. A 줄 input에 \"메모\" 입력." },
      { title: "앞에 추가", desc: "[C, A, B] → key 0=C, 1=A, 2=B." },
      { title: "React 판단", desc: "key 0 컴포넌트 재사용 → props만 C로 바뀜, 내부 state(\"메모\")는 그대로." },
      { title: "증상", desc: "C 줄에 A의 메모가 보이고, key 2(B)는 새로 생성." },
      { title: "해결", desc: "데이터 고유 id를 key로." },
    ],
    flowNote: "목록이 정적이고(순서·개수 불변) 항목에 state가 없으면 인덱스 key도 문제없다.",
    concepts: [
      { term: "안정적인 key", desc: "항목이 존재하는 동안 바뀌지 않는 값(DB id, 생성 시 UUID)." },
      { term: "비제어 input", desc: "DOM이 값을 가지고 있어 key 혼동에 특히 취약." },
      { term: "렌더 중 key 생성 금지", desc: "Math.random()은 매번 새 key → 매 렌더 재마운트." },
      { term: "복합 key", desc: "고유 id가 없으면 여러 필드를 조합(`${date}-${name}`)." },
    ],
    code: [
      {
        file: "IndexKeyBug.tsx",
        lang: "TypeScript",
        code: `import { useState } from "react";

type Row = { id: string; name: string };

function Item({ name }: { name: string }) {
  const [memo, setMemo] = useState("");     // 내부 state
  return <li>{name} <input value={memo} onChange={e => setMemo(e.target.value)} /></li>;
}

export function List() {
  const [rows, setRows] = useState<Row[]>([
    { id: "a", name: "A" },
    { id: "b", name: "B" },
  ]);
  const addFirst = () => setRows(prev => [{ id: crypto.randomUUID(), name: "새 항목" }, ...prev]);

  return (
    <>
      <button onClick={addFirst}>맨 앞에 추가</button>
      {/* ❌ 메모가 다른 줄로 밀린다 */}
      <ul>{rows.map((r, i) => <Item key={i} name={r.name} />)}</ul>
      {/* ✅ */}
      <ul>{rows.map(r => <Item key={r.id} name={r.name} />)}</ul>
      {/* ❌ 매 렌더 새 key → 매번 초기화 */}
      {/* <Item key={Math.random()} ... /> */}
    </>
  );
}`,
      },
    ],
    points: [
      "id가 없는 데이터는 받을 때(또는 생성할 때) 한 번 id를 붙여 저장한다.",
      "ESLint react/no-array-index-key 규칙으로 실수를 막는다.",
      "정적 목록(메뉴, 탭 이름)은 인덱스 key도 괜찮다.",
    ],
    qa: [
      { q: "인덱스를 key로 써도 되는 경우는?", a: "목록이 정적이어서 항목의 순서와 개수가 바뀌지 않고, 항목이 내부 state나 비제어 입력을 갖지 않으며, 필터링·정렬도 하지 않는 경우에만 괜찮습니다. 그 외에는 고유 id를 사용합니다." },
    ],
    related: ["리스트 렌더링", "재조정과 key", "폼 다루기"],
  },

  "하이드레이션 불일치": {
    summary: "하이드레이션은 서버가 만든 HTML에 클라이언트 React가 이벤트를 붙이며 \"이어받는\" 과정이다. 서버와 클라이언트의 첫 렌더 결과가 다르면(시간, 랜덤, window, 로컬 저장소) 불일치 에러가 나고 해당 부분이 클라이언트에서 다시 그려진다.",
    level: "중급",
    tags: ["React", "SSR", "Next.js", "버그"],
    updated: "2026-12-10",
    analogy: "서버가 미리 조립해 보낸 가구(HTML)에 클라이언트가 설명서(컴포넌트)를 보며 나사만 조이는 단계다. 설명서와 가구 모양이 다르면 \"이거 다른 가구인데요?\" 하고 분해 후 다시 조립해야 한다.",
    why: "불일치가 나면 깜빡임, 성능 저하, 심하면 이벤트가 엉뚱한 요소에 붙는 버그가 생긴다. Next.js 같은 SSR 프레임워크를 쓰면 반드시 만나는 문제라 원인 패턴을 알아 두어야 한다.",
    flow: [
      { title: "서버 렌더", desc: "서버에서 컴포넌트 실행 → HTML 전송." },
      { title: "HTML 표시", desc: "JS 로드 전에도 화면이 보인다." },
      { title: "클라이언트 렌더", desc: "같은 컴포넌트를 브라우저에서 다시 실행." },
      { title: "비교", desc: "결과가 기존 DOM과 같으면 이벤트만 연결(하이드레이션 성공)." },
      { title: "불일치", desc: "다르면 경고 + 가장 가까운 Suspense 경계까지 클라이언트 렌더로 교체." },
    ],
    flowNote: "브라우저 확장 프로그램이 HTML을 바꿔도(번역, 비밀번호 관리자) 불일치가 날 수 있다. 시크릿 창에서 재현해 구분한다.",
    concepts: [
      { term: "원인 1: 환경 차이", desc: "typeof window, localStorage, navigator로 분기." },
      { term: "원인 2: 비결정적 값", desc: "Date.now(), Math.random(), toLocaleString(타임존)." },
      { term: "원인 3: 잘못된 HTML 중첩", desc: "<p> 안에 <div>, <a> 안에 <a> → 브라우저가 고쳐 버림." },
      { term: "suppressHydrationWarning", desc: "시간 표시처럼 의도된 차이에만 한 단계 억제." },
    ],
    code: [
      {
        file: "ClientOnly.tsx",
        lang: "TypeScript",
        code: `"use client";
import { useEffect, useState, useSyncExternalStore } from "react";

// ❌ 서버엔 window가 없어 다른 결과
// export function Theme() { return <p>{localStorage.getItem("theme") ?? "light"}</p>; }

// ✅ 1) 마운트 후에 읽기: 첫 렌더는 서버와 같게
export function Theme() {
  const [theme, setTheme] = useState<string | null>(null);
  useEffect(() => { setTheme(localStorage.getItem("theme") ?? "light"); }, []);
  return <p>{theme ?? "…"}</p>;
}

// ✅ 2) 클라이언트 여부 감지 훅
const noop = () => () => {};
export function useIsClient() {
  return useSyncExternalStore(noop, () => true, () => false);
}

// ✅ 3) 시간처럼 의도된 차이
export function Now() {
  return <time suppressHydrationWarning>{new Date().toLocaleTimeString("ko-KR")}</time>;
}

// ✅ 4) Next.js: 아예 클라이언트에서만 렌더
// const Map = dynamic(() => import("./Map"), { ssr: false });   // Client Component 안에서

// ❌ 잘못된 중첩도 불일치 원인
// <p><div>…</div></p>  → <p><span>…</span></p> 또는 <div>`,
      },
    ],
    points: [
      "첫 렌더는 서버와 똑같이, 브라우저 전용 값은 useEffect 이후에.",
      "날짜는 서버·클라이언트 타임존을 고정하거나 클라이언트에서만 포맷한다.",
      "에러 메시지의 diff를 보면 어느 요소의 어떤 텍스트가 달랐는지 나온다.",
    ],
    qa: [
      { q: "Hydration failed 에러의 원인과 해결 방법은?", a: "서버와 클라이언트의 첫 렌더 결과가 다를 때 발생합니다. window·localStorage 분기, Date나 Math.random 같은 비결정적 값, 잘못된 HTML 중첩, 브라우저 확장 프로그램이 주요 원인입니다. 브라우저 전용 값은 useEffect 이후에 읽고, 의도된 차이는 suppressHydrationWarning, 클라이언트 전용 컴포넌트는 ssr:false 동적 import로 처리합니다." },
    ],
    related: ["SSR·SSG·ISR", "Server vs Client Component", "브라우저 저장소"],
  },

  "가상 스크롤": {
    summary: "가상 스크롤(windowing)은 수천~수만 개 목록 중 화면에 보이는 몇십 개만 실제 DOM으로 만들고, 스크롤 위치에 따라 내용을 바꿔 끼우는 기법이다. TanStack Virtual, react-window 같은 라이브러리로 구현한다.",
    level: "중급",
    tags: ["React", "성능", "목록"],
    updated: "2026-12-10",
    analogy: "기차 창문이다. 창밖 풍경은 수백 km지만 승객은 창문 크기만큼만 본다. 가상 스크롤은 창문 크기의 액자 몇 개만 두고, 달리는 위치에 맞춰 액자 속 그림을 갈아 끼운다.",
    why: "1만 행 테이블을 그대로 렌더하면 DOM 노드 수십만 개가 생겨 첫 렌더 수 초, 스크롤 버벅임, 메모리 폭증이 생긴다. memo로는 해결되지 않는 DOM 양 자체의 문제다.",
    flow: [
      { title: "전체 높이 계산", desc: "항목 수 × 예상 높이로 스크롤 영역 크기를 만든다." },
      { title: "보이는 범위", desc: "scrollTop과 컨테이너 높이로 시작·끝 인덱스 계산." },
      { title: "overscan", desc: "위아래로 몇 개 더 렌더해 빠른 스크롤 시 빈칸 방지." },
      { title: "위치 지정", desc: "보이는 항목만 transform: translateY로 제자리에 배치." },
      { title: "스크롤", desc: "범위가 바뀌면 렌더할 항목만 교체." },
    ],
    flowNote: "항목 높이가 제각각이면 measureElement로 실제 높이를 측정하는 동적 측정 모드를 쓴다.",
    concepts: [
      { term: "windowing", desc: "보이는 창(window) 범위만 렌더." },
      { term: "overscan", desc: "보이는 범위 밖에 미리 렌더하는 여분 개수." },
      { term: "estimateSize", desc: "측정 전 예상 높이. 실제와 가까울수록 스크롤바가 안정적." },
      { term: "무한 스크롤 결합", desc: "끝에 가까워지면 다음 페이지 요청." },
    ],
    code: [
      {
        file: "VirtualList.tsx",
        lang: "TypeScript",
        code: `import { useRef } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";

export function VirtualList({ rows }: { rows: { id: number; text: string }[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: rows.length,                   // 1만 개여도
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,               // 예상 행 높이
    overscan: 8,
  });

  return (
    <div ref={parentRef} style={{ height: 600, overflow: "auto" }}>
      <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
        {virtualizer.getVirtualItems().map(v => (       // 실제로는 ~30개만
          <div
            key={rows[v.index].id}
            data-index={v.index}
            ref={virtualizer.measureElement}           // 가변 높이 측정
            style={{ position: "absolute", top: 0, left: 0, width: "100%", transform: \`translateY(\${v.start}px)\` }}
          >
            {rows[v.index].text}
          </div>
        ))}
      </div>
    </div>
  );
}`,
      },
    ],
    points: [
      "수백 개 이상이고 스크롤이 버벅이면 가상화를 검토한다(수십 개는 불필요).",
      "브라우저 찾기(Ctrl+F)로 화면 밖 항목은 검색되지 않는다는 단점이 있다.",
      "CSS content-visibility: auto는 라이브러리 없이 화면 밖 렌더 비용을 줄이는 대안이다.",
    ],
    qa: [
      { q: "대량의 목록을 렌더할 때 성능을 개선하는 방법은?", a: "화면에 보이는 항목만 DOM으로 만드는 가상 스크롤을 적용합니다. 그 외에 페이지네이션이나 무한 스크롤로 데이터 양을 나누고, 항목 컴포넌트를 memo로 감싸며, content-visibility 같은 CSS 최적화를 함께 고려합니다." },
    ],
    related: ["리플로우를 부르는 코드", "지연 로딩", "Profiler로 원인 찾기"],
  },

  "지연 로딩": {
    summary: "지연 로딩은 당장 필요 없는 코드·이미지·데이터를 필요해지는 순간에 불러오는 기법이다. React에서는 lazy()와 Suspense로 컴포넌트 코드를, loading=\"lazy\"와 IntersectionObserver로 이미지·데이터를 늦게 불러온다.",
    level: "중급",
    tags: ["React", "성능", "코드 분할"],
    updated: "2026-12-10",
    analogy: "여행 짐을 쌀 때 겨울 외투를 처음부터 다 들고 가지 않고, 추운 도시에 도착하면 그곳에서 받는 것이다. 첫 걸음(첫 화면)이 가벼워진다.",
    why: "관리자 화면, 차트 라이브러리, 에디터처럼 일부 사용자만 쓰는 무거운 코드가 첫 번들에 들어가면 모든 사용자의 첫 화면이 느려진다. 첫 화면에 꼭 필요한 것만 먼저 보내는 것이 LCP·INP 개선의 기본이다.",
    flow: [
      { title: "분리 대상 찾기", desc: "번들 분석기로 큰 모듈, 첫 화면에 안 보이는 화면을 찾는다." },
      { title: "lazy 선언", desc: "const Editor = lazy(() => import(\"./Editor\"))" },
      { title: "Suspense 경계", desc: "로딩 중 fallback 지정." },
      { title: "필요 시 로딩", desc: "렌더되는 순간 별도 청크 파일을 요청." },
      { title: "프리로드", desc: "hover나 유휴 시간에 미리 import()로 체감 지연 제거." },
    ],
    flowNote: "첫 화면(above the fold)에 보이는 이미지·컴포넌트는 지연 로딩하면 오히려 LCP가 나빠진다.",
    concepts: [
      { term: "React.lazy", desc: "default export 컴포넌트를 동적 import로 로딩." },
      { term: "청크", desc: "번들러가 동적 import 단위로 분리한 JS 파일." },
      { term: "loading=\"lazy\"", desc: "이미지·iframe을 뷰포트 근처에서 로딩하는 브라우저 기능." },
      { term: "IntersectionObserver", desc: "요소가 화면에 들어오는지 감지." },
    ],
    code: [
      {
        file: "LazyPage.tsx",
        lang: "TypeScript",
        code: `import { lazy, Suspense, useState } from "react";

// 무거운 에디터는 별도 청크로
const loadEditor = () => import("./MarkdownEditor");
const MarkdownEditor = lazy(loadEditor);

export function PostWrite() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        onMouseEnter={loadEditor}            // hover 시 미리 받아 두기
        onClick={() => setOpen(true)}
      >
        글쓰기
      </button>

      {open && (
        <Suspense fallback={<p>에디터 준비 중…</p>}>
          <MarkdownEditor />
        </Suspense>
      )}

      {/* 화면 아래 이미지: 브라우저 지연 로딩 */}
      <img src="/banner.webp" alt="이벤트 배너" loading="lazy" width={800} height={200} />
    </>
  );
}

// named export 컴포넌트는 이렇게
// const Chart = lazy(() => import("./charts").then(m => ({ default: m.LineChart })));`,
      },
    ],
    points: [
      "라우트(페이지) 단위 분할이 가장 효과가 크고 안전하다.",
      "lazy 컴포넌트는 반드시 Suspense 안에, 로드 실패는 에러 바운더리로.",
      "이미지에 width/height를 지정해 지연 로딩 시 레이아웃 이동(CLS)을 막는다.",
    ],
    qa: [
      { q: "React에서 코드 스플리팅은 어떻게 하나요?", a: "React.lazy와 동적 import()로 컴포넌트를 별도 청크로 분리하고, Suspense로 로딩 중 fallback을 지정합니다. 주로 라우트 단위나 모달·에디터처럼 첫 화면에 필요 없는 무거운 컴포넌트에 적용합니다." },
    ],
    related: ["코드 스플리팅", "Suspense", "이미지 최적화"],
  },

  useDeferredValue: {
    summary: "useDeferredValue는 값의 \"늦게 따라오는 버전\"을 만든다. 입력값은 즉시 반영하고, 그 값으로 그리는 무거운 화면은 지연된 값으로 백그라운드 렌더해 타이핑이 끊기지 않게 한다.",
    level: "중급",
    tags: ["React 18", "동시성", "성능"],
    updated: "2026-12-10",
    analogy: "동시통역사다. 연사(입력)는 쉬지 않고 말하고, 통역(무거운 결과)은 조금 늦게 따라간다. 연사가 말을 바꾸면 통역사는 하던 문장을 버리고 최신 내용으로 다시 시작한다.",
    why: "useTransition은 setState를 직접 감싸야 하지만, 값만 props로 받는 컴포넌트나 서드파티 훅의 결과에는 감쌀 setState가 없다. useDeferredValue는 값 쪽에서 같은 효과를 낸다.",
    flow: [
      { title: "입력", desc: "query가 \"ab\" → \"abc\"로 바뀐다." },
      { title: "급한 렌더", desc: "deferred는 아직 \"ab\"인 채로 먼저 렌더 → 입력창 즉시 갱신." },
      { title: "백그라운드 렌더", desc: "deferred=\"abc\"로 낮은 우선순위 렌더 시작." },
      { title: "중단 가능", desc: "그사이 또 입력이 오면 버리고 최신 값으로 다시." },
      { title: "완료", desc: "결과 목록이 새 값으로 바뀜." },
    ],
    flowNote: "무거운 자식은 반드시 memo로 감싸야 한다. 그래야 급한 렌더에서 deferred 값이 그대로일 때 자식 렌더를 건너뛴다.",
    concepts: [
      { term: "지연된 값", desc: "급한 렌더에서는 이전 값, 백그라운드 렌더에서 새 값." },
      { term: "stale 표시", desc: "value !== deferred면 결과가 아직 이전 것임을 표시." },
      { term: "initialValue", desc: "React 19: 첫 렌더에 쓸 초기 지연값 지정." },
      { term: "디바운스와 차이", desc: "고정 지연 없음, 기기 성능만큼 빠르게." },
    ],
    code: [
      {
        file: "Search.tsx",
        lang: "TypeScript",
        code: `import { memo, useDeferredValue, useState } from "react";

const SlowResults = memo(function SlowResults({ query }: { query: string }) {
  const items = heavySearch(query);           // 수십 ms 걸리는 계산
  return <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>;
});

export function Search() {
  const [query, setQuery] = useState("");
  const deferred = useDeferredValue(query);
  const isStale = query !== deferred;

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />   {/* 항상 즉시 */}
      <div style={{ opacity: isStale ? 0.5 : 1, transition: "opacity 0.2s" }}>
        <SlowResults query={deferred} />      {/* 늦게 따라옴 */}
      </div>
    </>
  );
}
declare function heavySearch(q: string): string[];

// Suspense와 함께: 새 결과를 불러오는 동안 이전 결과를 유지 (fallback으로 안 바뀜)
// <Suspense fallback={<Spinner />}><Results query={deferred} /></Suspense>`,
      },
    ],
    points: [
      "setState를 직접 다룰 수 있으면 useTransition, 값만 받으면 useDeferredValue.",
      "무거운 자식은 memo로 감싼다. 아니면 효과가 없다.",
      "네트워크 요청 횟수를 줄이는 목적이라면 디바운스가 맞다.",
    ],
    qa: [
      { q: "useDeferredValue와 useTransition의 차이는?", a: "useTransition은 상태를 업데이트하는 코드를 startTransition으로 감싸 우선순위를 낮추고, useDeferredValue는 이미 받은 값의 지연 버전을 만들어 그 값을 쓰는 렌더의 우선순위를 낮춥니다. setState에 접근할 수 없을 때 useDeferredValue를 씁니다." },
    ],
    related: ["Transition", "디바운스", "React.memo 제대로 쓰기"],
  },

  "디바운스": {
    summary: "디바운스는 연속으로 일어나는 이벤트가 멈춘 뒤 일정 시간이 지나면 마지막 한 번만 실행하는 기법이다. 검색어 자동완성 API 호출, 창 크기 변경 후 계산, 자동 저장처럼 \"마지막 값만 중요한\" 작업에 쓴다.",
    level: "기초",
    tags: ["JavaScript", "성능", "React"],
    updated: "2026-12-10",
    analogy: "엘리베이터 문이다. 사람이 계속 타는 동안은 문이 닫히지 않고, 마지막 사람이 탄 뒤 몇 초간 아무도 안 오면 그때 닫힌다. 비슷한 쓰로틀은 \"몇 초마다 한 번은 무조건 출발\"하는 셔틀버스다.",
    why: "검색창에 \"리액트\"를 치면 키 입력마다 요청이 가서 \"ㄹ\", \"리\", \"리ㅇ\"… 불필요한 API 호출이 쌓이고, 응답 순서가 뒤바뀌면 이전 검색 결과가 덮어쓰는 버그도 생긴다.",
    flow: [
      { title: "입력", desc: "키를 칠 때마다 이벤트 발생." },
      { title: "타이머 재설정", desc: "이전 타이머를 취소하고 새로 300ms 타이머." },
      { title: "멈춤", desc: "300ms 동안 입력이 없으면 타이머 실행." },
      { title: "실행", desc: "마지막 값으로 한 번만 API 호출." },
      { title: "경쟁 방지", desc: "이전 요청은 AbortController로 취소하거나 결과 무시." },
    ],
    flowNote: "입력창 value 자체를 디바운스하면 타이핑이 밀린다. 입력은 즉시 state에 반영하고, 그 값을 쓰는 부수 효과만 디바운스한다.",
    concepts: [
      { term: "디바운스", desc: "마지막 이벤트 후 N ms 뒤 한 번." },
      { term: "쓰로틀", desc: "N ms마다 최대 한 번(스크롤, 드래그)." },
      { term: "leading/trailing", desc: "처음에 실행할지, 끝에 실행할지." },
      { term: "AbortController", desc: "진행 중인 fetch를 취소해 경쟁 상태 방지." },
    ],
    code: [
      {
        file: "SearchSuggest.tsx",
        lang: "TypeScript",
        code: `import { useEffect, useState } from "react";

function useDebounce<T>(value: T, delay = 300) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), delay);
    return () => clearTimeout(t);              // 값이 바뀌면 이전 타이머 취소
  }, [value, delay]);
  return v;
}

export function SearchSuggest() {
  const [query, setQuery] = useState("");      // 입력은 즉시
  const debounced = useDebounce(query, 300);   // 요청은 멈춘 뒤
  const [items, setItems] = useState<string[]>([]);

  useEffect(() => {
    if (!debounced) { setItems([]); return; }
    const ctrl = new AbortController();
    fetch(\`/api/suggest?q=\${encodeURIComponent(debounced)}\`, { signal: ctrl.signal })
      .then(r => r.json())
      .then(setItems)
      .catch(e => { if (e.name !== "AbortError") throw e; });
    return () => ctrl.abort();                 // 다음 검색이 오면 이전 요청 취소
  }, [debounced]);

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <ul>{items.map(i => <li key={i}>{i}</li>)}</ul>
    </>
  );
}`,
      },
    ],
    points: [
      "API 호출 수를 줄이는 목적이면 디바운스, 렌더 반응성이 목적이면 useDeferredValue.",
      "검색은 200~400ms, 자동 저장은 1초 안팎이 일반적이다.",
      "TanStack Query를 쓰면 디바운스된 값을 queryKey에 넣는 것만으로 캐시와 취소까지 처리된다.",
    ],
    qa: [
      { q: "디바운스와 쓰로틀의 차이는?", a: "디바운스는 이벤트가 연속으로 발생하는 동안 기다렸다가 멈춘 뒤 마지막 한 번만 실행하고, 쓰로틀은 일정 간격마다 최대 한 번씩 실행합니다. 검색어 입력에는 디바운스, 스크롤·리사이즈 중 위치 계산에는 쓰로틀이 적합합니다." },
    ],
    related: ["useDeferredValue", "커스텀 훅", "TanStack Query"],
  },
};
