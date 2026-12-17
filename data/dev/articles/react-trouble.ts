import type { Article } from "../types";

/** React 탭: 렌더링 문제 해결 (불필요한 리렌더·흔한 버그·무거운 화면) */
export const REACT_TROUBLE_ARTICLES: Record<string, Article> = {
  "Profiler로 원인 찾기": {
    summary: "화면이 버벅일 때 \"어느 부품(컴포넌트)이 왜, 얼마나 걸려서 다시 그려졌는지\"를 눈으로 확인하는 도구입니다. 추측으로 코드를 고치지 않고, 실제로 느린 부분만 정확히 찾아 고칠 수 있게 도와줍니다.",
    level: "중급",
    tags: ["React", "성능", "디버깅"],
    updated: "2026-12-10",
    analogy: "자동차 정비소의 고장 진단기와 같습니다. \"차가 느려요\"라는 말만 듣고 엔진부터 바퀴까지 무작정 다 갈지 않고, 진단기를 꽂아 어느 부품에 이상이 있는지 먼저 확인한 뒤 딱 그 부품만 고치는 것과 같습니다.",
    why: "화면이 느려 보이는 이유는 불필요하게 화면을 너무 자주 다시 그리거나, 한 번 계산이 너무 무겁거나, 화면 요소가 너무 많은 등 여러 가지입니다. 원인을 모른 채 아무 곳에나 최적화 코드(memo 등)를 붙이면 효과도 없고 코드만 복잡해지므로, 먼저 측정해서 진짜 범인을 찾아야 합니다.",
    flow: [
      { title: "기록 설정 켜기", desc: "브라우저의 React 개발자 도구(DevTools) 설정에서 \"왜 다시 그려졌는지 기록하기(Record why each component rendered)\" 옵션을 켭니다." },
      { title: "동작 녹화하기", desc: "Profiler 탭에서 녹화 버튼(●)을 누른 뒤, 버벅이는 버튼 클릭이나 입력을 직접 해 보고 정지합니다." },
      { title: "오래 걸린 순간 고르기", desc: "위쪽 막대 그래프에서 유독 높고 노란색·주황색으로 표시된(시간이 오래 걸린) 시점을 클릭합니다." },
      { title: "원인 그래프 읽기", desc: "아래 불꽃 그래프(Flamegraph)에서 회색은 '다시 안 그려진 것', 색이 진할수록 '오래 걸린 것'입니다. 마우스를 올려 왜 다시 그려졌는지 확인합니다." },
      { title: "고친 뒤 다시 비교", desc: "상태(state) 위치를 옮기거나 계산을 줄인 뒤, 똑같은 동작을 다시 녹화해 시간이 줄었는지 확인합니다." },
    ],
    flowNote: "개발 중에는 검사 기능이 켜져 있어 실제 서비스보다 느리게 나옵니다. '몇 ms 걸렸다'는 숫자 자체보다 고치기 전과 후가 얼마나 차이 나는지 비교하는 용도로 쓰고, 최종 확인은 실제 배포 버전(프로덕션 빌드)과 브라우저 Performance 탭에서 합니다.",
    concepts: [
      { term: "커밋(Commit)", desc: "React가 바뀐 내용을 실제 웹 화면(DOM: 브라우저가 화면을 그리기 위해 만든 요소 트리)에 한 번 반영하는 단위입니다." },
      { term: "Flamegraph(불꽃 그래프)", desc: "부모-자식 트리 구조로 어떤 컴포넌트가 얼마나 오래 그려졌는지 색깔과 막대 길이로 보여 주는 그래프입니다." },
      { term: "Ranked(순위 보기)", desc: "가장 시간이 오래 걸린 컴포넌트부터 순서대로 줄 세워 보여 주는 화면입니다." },
      { term: "<Profiler> 태그", desc: "개발자 도구를 열지 않고도, 코드 안에 직접 감싸서 화면이 그려지는 시간을 숫자로 받아 볼 수 있는 기능입니다." },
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
      "\"왜 다시 그려졌나요?(Why did this render?)\" 안내를 보면 부모 때문인지, 전달값(props)이 바뀌어서인지, 내부 상태(state) 때문인지 바로 알 수 있습니다.",
      "\"Highlight updates\" 옵션을 켜면 화면에서 다시 그려지는 영역에 테두리가 반짝여 어디가 낭비되고 있는지 한눈에 보입니다.",
      "고치기 전과 후를 꼭 같은 행동으로 다시 측정해 실제로 빨라졌는지 숫자로 확인하세요.",
    ],
    qa: [
      { q: "React 화면이 느릴 때 어디부터 손을 대야 하나요?", a: "먼저 React 개발자 도구의 Profiler 탭으로 느린 동작을 녹화합니다. 어느 컴포넌트가 유독 오래 걸렸는지, 아니면 쓸데없이 여러 번 다시 그려졌는지를 먼저 확인한 뒤 그 원인에 맞춰 상태 위치를 옮기거나 메모이제이션, 가상 스크롤 같은 방법을 적용하고 다시 측정해 비교하면 됩니다." },
    ],
    related: ["불필요한 리렌더 해결", "React.memo 제대로 쓰기", "리렌더가 일어나는 경우"],
  },

  "React.memo 제대로 쓰기": {
    summary: "부모 컴포넌트가 다시 그려질 때, 자식에게 넘겨준 값(props)이 이전과 똑같다면 자식까지 굳이 다시 그리지 않고 건너뛰게 해 주는 기능입니다. 다만 매번 새로 만들어지는 객체·배열·함수를 넘기면 '다른 값'으로 착각해 효과가 사라집니다.",
    level: "중급",
    tags: ["React", "성능", "memo"],
    updated: "2026-12-10",
    analogy: "\"지난번과 내용이 똑같은 서류면 결재 없이 통과시킨다\"는 규칙과 같습니다. 그런데 내용은 글자 하나 안 틀리고 똑같은데 매번 새 종이에 다시 인쇄해서 가져오면, 담당자는 종이(메모리 주소)가 새것이라는 이유로 매번 처음부터 다시 결재하게 됩니다.",
    why: "React.memo를 붙였는데도 자식이 계속 다시 그려져서 '왜 안 되지?' 하고 당황하는 경우가 많습니다. 반대로 아주 가벼운 버튼에 memo를 남발하면 오히려 이전 값과 비교하는 일만 늘어나 손해이므로, 언제 효과가 있고 왜 풀리는지 알아야 합니다.",
    flow: [
      { title: "부모가 다시 실행됨", desc: "부모 컴포넌트의 상태가 바뀌면서 안에 있는 자식 태그들을 새로 만들어 냅니다." },
      { title: "이전 값과 겉면 비교", desc: "memo로 감싼 자식은 전달받은 값(props)들을 하나씩 이전 값과 같은지(Object.is 비교) 확인합니다." },
      { title: "모두 같으면 건너뜀", desc: "전달받은 값이 모두 같다면 자식을 다시 그리지 않고 아까 그려 둔 화면을 그대로 재사용합니다." },
      { title: "하나라도 다르면 다시 그림", desc: "단 하나의 값이라도 바뀌었거나 새로 만든 객체·함수라면 정상적으로 다시 그립니다." },
      { title: "내부 상태가 바뀌면 실행", desc: "전달값이 같아도 자식 자기 자신의 state(상태)나 구독 중인 Context(공유 데이터)가 바뀌면 다시 그려집니다." },
    ],
    flowNote: "자식 안에 내용물(children)로 HTML이나 컴포넌트를 바로 넣으면, 그것도 매번 새 객체가 되어 memo가 풀립니다. 이럴 땐 구조 자체를 분리하는 편이 훨씬 깔끔합니다.",
    concepts: [
      { term: "얕은 비교(Shallow comparison)", desc: "객체 속 내용까지 일일이 파고들지 않고, 겉에 붙은 참조(메모리 주소)가 같은지만 빠르게 비교하는 방식입니다." },
      { term: "참조 고정하기", desc: "매번 새 객체나 함수를 만들지 않도록 useMemo·useCallback으로 묶어 두거나, 아예 컴포넌트 바깥에 상수로 빼 두는 것입니다." },
      { term: "직접 비교 함수(arePropsEqual)", desc: "memo 두 번째 인자로 '언제 같다고 볼지' 직접 규칙을 정해 줄 수 있지만, 실수하기 쉬워 꼭 필요할 때만 씁니다." },
      { term: "효과가 좋은 상황", desc: "그리기 무거운 컴포넌트인데, 전달받는 값은 잘 안 바뀌고, 부모만 자주 다시 그려질 때 가장 큰 효과를 봅니다." },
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
      "memo를 붙이기 전에, 자주 바뀌는 상태(state)를 작은 컴포넌트로 내려 보내 애초에 부모가 다시 안 그려지게 할 수 있는지 먼저 살펴보세요.",
      "memo로 감싼 자식에게 객체·배열·함수를 넘긴다면, 그 값들도 useMemo나 useCallback으로 고정해 주어야 효과가 납니다.",
      "최신 React Compiler를 도입하면 이런 고정 작업을 사람이 직접 하지 않아도 자동으로 처리해 줍니다.",
    ],
    qa: [
      { q: "React.memo를 썼는데도 계속 다시 그려지는 이유는 뭔가요?", a: "겉보기에 내용은 같아도 부모가 실행될 때마다 새로 만들어진 객체, 배열, 함수를 넘겼기 때문입니다. React는 이들을 '다른 값'으로 봅니다. 또한 자식 내부의 state나 구독 중인 Context가 바뀌어도 다시 그려집니다. 넘기는 값을 useMemo·useCallback이나 바깥 상수로 고정하거나 Context를 분리하면 해결됩니다." },
    ],
    related: ["useMemo·useCallback", "불필요한 리렌더 해결", "React Compiler"],
  },

  "무한 렌더 루프": {
    summary: "화면을 그림 → 상태(state)를 바꿈 → 다시 화면을 그림 → 또 상태를 바꿈이 끝없이 반복되며 브라우저가 멈추는 버그입니다. 렌더링 도중에 상태를 바꾸거나, useEffect의 실행 조건을 잘못 적었을 때 주로 발생합니다.",
    level: "중급",
    tags: ["React", "버그", "useEffect"],
    updated: "2026-12-10",
    analogy: "거울 두 개를 마주 세워 둔 것과 같습니다. 한쪽이 비추면 다른 쪽이 또 비추고, 그게 다시 반사되어 끝없이 이어집니다. 거울 하나의 방향(실행 조건)을 틀어 주어야 이 무한 반사가 멈춥니다.",
    why: "\"Too many re-renders(너무 많이 다시 그려짐)\"라는 에러로 바로 멈추면 금방 찾을 수 있지만, useEffect 안에서 무한 루프가 돌면 에러도 없이 서버에 API 요청을 1초에 수백 번씩 보내 서버가 뻗거나 요금 폭탄을 맞을 수 있습니다.",
    flow: [
      { title: "화면 그리기 시작", desc: "React가 컴포넌트 함수를 실행합니다." },
      { title: "상태 변경 실행", desc: "그리는 도중에 setState를 바로 호출하거나, 화면이 그려진 직후 useEffect가 상태를 바꿉니다." },
      { title: "새 객체라 '바뀜'으로 착각", desc: "내용은 같아도 매번 새로 만든 객체나 배열이 의존성 목록에 있으면 '값이 또 바뀌었네!'라고 판단합니다." },
      { title: "끝없는 반복", desc: "바뀐 상태 때문에 화면을 다시 그리고, 그 과정에서 또 상태를 바꾸며 무한히 반복됩니다." },
    ],
    flowNote: "useEffect 안에서 바꾸는 값이 그 useEffect가 감시하는 목록(의존성 배열)과 연결되어 있다면 무한 루프가 걸리기 딱 좋습니다.",
    concepts: [
      { term: "렌더 중 setState 호출", desc: "onClick={() => setOpen(true)} 대신 onClick={setOpen(true)}처럼 괄호를 바로 실행해 버려 화면을 그릴 때마다 상태가 바뀌는 실수입니다." },
      { term: "의존성 배열([]) 빠뜨림", desc: "useEffect의 두 번째 인자([])를 아예 안 적으면 화면이 그려질 때마다 실행되어, 안에서 상태를 바꿀 때 무한 루프가 됩니다." },
      { term: "객체·배열 의존성", desc: "컴포넌트 안에서 매번 새로 만드는 객체나 배열을 감시 목록에 넣으면 매번 새것으로 인식해 계속 다시 실행됩니다." },
      { term: "계산 가능한 값을 state로 복사", desc: "기존 값으로 바로 계산할 수 있는 값을 굳이 useEffect로 또 다른 state에 복사하려다 루프에 빠지는 흔한 실수입니다." },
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
      "클릭 같은 이벤트에는 함수를 실행한 결과가 아니라 '나중에 실행할 함수' 자체(() => ...)를 넘기세요.",
      "useEffect의 감시 목록(의존성 배열)에는 웬만하면 숫자나 문자열(예: userId)처럼 단순한 값을 넣는 것이 안전합니다.",
      "브라우저 개발자 도구의 Network 탭에서 똑같은 API 요청이 쉴 새 없이 날아가고 있다면 useEffect 무한 루프를 의심하세요.",
    ],
    qa: [
      { q: "useEffect에서 무한 루프가 생기는 가장 흔한 이유는 무엇인가요?", a: "첫째, 감시 목록(의존성 배열)을 아예 안 적고 안에서 상태를 바꾸는 경우입니다. 둘째, effect가 바꾸는 상태를 감시 목록에도 같이 넣은 경우입니다. 셋째, 렌더링마다 새로 만들어지는 객체나 함수를 감시 목록에 넣은 경우입니다. 감시 목록에 단순한 값(문자열·숫자)을 쓰거나 useMemo로 고정하고, 기존 값으로 계산할 수 있는 값은 굳이 state로 만들지 않으면 막을 수 있습니다." },
    ],
    related: ["useEffect와 의존성 배열", "stale closure", "Profiler로 원인 찾기"],
  },

  "stale closure": {
    summary: "함수가 만들어질 당시의 오래된 값(예전 state나 props)을 계속 기억하고 있어서, 정작 값이 바뀐 뒤에도 옛날 값만 보고 동작하는 현상입니다. 타이머(setInterval)나 이벤트 리스너를 한 번만 등록해 둘 때 자주 겪습니다.",
    level: "중급",
    tags: ["React", "버그", "클로저"],
    updated: "2026-12-10",
    analogy: "작년에 찍은 아이 사진을 지갑에 넣고 다니며 \"우리 아이 키가 아직 이만하다\"고 말하는 것과 같습니다. 아이(현재 state)는 훌쩍 컸는데, 지갑 속 사진(함수가 기억하는 옛날 값)은 찍힌 그 순간에 멈춰 있어 최신 모습을 모릅니다.",
    why: "'카운터가 1에서 안 올라가요', '버튼을 눌렀는데 아까 입력한 예전 값으로 저장돼요' 같은 헷갈리는 버그의 진짜 원인입니다. React는 화면을 다시 그릴 때마다 그 순간의 스냅샷(기억)을 새로 만든다는 원리를 이해해야 고칠 수 있습니다.",
    flow: [
      { title: "첫 번째 실행(count = 0)", desc: "count가 0인 상태에서 'count + 1을 해라'라는 콜백 함수가 만들어집니다." },
      { title: "타이머에 등록", desc: "감시 목록을 빈 배열([])로 둔 useEffect가 그 콜백 함수를 1초마다 실행되게 등록합니다." },
      { title: "시간이 지나 count가 바뀜", desc: "화면의 count는 1로 바뀌었지만, 타이머는 여전히 아까 0일 때 만든 옛날 함수를 붙들고 있습니다." },
      { title: "계속 0 + 1만 반복", desc: "타이머 속 함수는 자기 기억 속 count가 여전히 0이므로 매초 setCount(0 + 1)만 실행합니다." },
      { title: "최신 값 연결하기", desc: "이전 값을 받아서 계산하는 함수형 업데이트나, 최신 값을 담는 ref, useEffectEvent 등으로 해결합니다." },
    ],
    flowNote: "코드 검사기(ESLint)가 'exhaustive-deps(빠진 의존성이 있다)' 경고를 띄우는 이유 대부분이 바로 이 옛날 값 문제를 미리 막아 주려는 것입니다. 경고를 끄지 말고 알려 주는 대로 고치는 편이 안전합니다.",
    concepts: [
      { term: "클로저(Closure)", desc: "함수가 태어날 때 주변에 있던 변수들의 값을 기억하고 함께 들고 다니는 자바스크립트의 성질입니다." },
      { term: "렌더 스냅샷", desc: "React 컴포넌트가 한 번 실행될 때마다 그 시점의 state와 props가 사진처럼 고정되어 함수 안에 남습니다." },
      { term: "함수형 업데이트", desc: "setCount(prev => prev + 1)처럼 작성하면 옛날 기억을 쓰지 않고 React가 건네주는 '지금 최신 값(prev)'으로 계산합니다." },
      { term: "useEffectEvent", desc: "React 19.2에 추가된 기능으로, effect 안에서 항상 최신 값을 읽으면서도 그 값이 바뀔 때마다 effect가 다시 실행되지 않게 해 줍니다." },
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
      "기존 state를 바탕으로 다음 값을 바꿀 때는 무조건 setX(prev => ...) 형태를 쓰세요.",
      "useEffect를 \"딱 한 번만 실행\"하려고 감시 목록 []을 비우기 전에, 그 안에서 읽고 있는 값이 나중에 바뀌진 않는지 꼭 확인하세요.",
      "효과를 재실행하고 싶진 않은데 최신 값만 살짝 읽고 싶다면 ref나 useEffectEvent를 활용하세요.",
    ],
    qa: [
      { q: "stale closure(오래된 클로저)가 무엇이고 어떻게 고치나요?", a: "함수가 처음 만들어졌을 때의 옛날 state나 props 값을 계속 붙잡고 있어서, 값이 바뀐 뒤에도 예전 값으로만 동작하는 버그입니다. setCount(c => c + 1)처럼 함수형 업데이트를 써서 최신 값을 받거나, 의존성 배열을 정확히 채워 함수를 새로 만들게 하거나, ref·useEffectEvent로 최신 값을 읽어서 해결합니다." },
    ],
    related: ["스코프와 클로저", "useEffect와 의존성 배열", "useMemo·useCallback"],
  },

  "인덱스 key 문제": {
    summary: "목록을 그릴 때 key로 배열 순서 번호(0, 1, 2... 같은 인덱스)를 쓰면, 항목이 추가·삭제·정렬될 때 React가 엉뚱한 줄을 같은 줄로 착각합니다. 그 결과 입력창 글자나 체크 상태 같은 내부 데이터가 다른 항목 줄에 남는 버그가 생깁니다.",
    level: "기초",
    tags: ["React", "버그", "key"],
    updated: "2026-12-10",
    analogy: "학교 사물함에 학생 이름 대신 \"1번 칸, 2번 칸\"이라는 번호표만 붙여 둔 것과 같습니다. 맨 앞 칸에 전학생이 들어와서 모두 한 칸씩 뒤로 밀렸는데, 사물함 안에 들어 있던 물건(입력값·체크 상태)은 칸에 그대로 남아 결국 모두가 남의 물건을 갖게 됩니다.",
    why: "화면의 이름이나 제목은 새 데이터로 덮어씌워져서 겉보기엔 멀쩡해 보이지만, 각 줄 안에 숨어 있는 입력창 글자나 체크 표시만 밀려서 버그를 늦게 발견하게 됩니다. 할 일 목록, 장바구니, 여러 줄 입력 폼에서 데이터가 뒤섞이는 큰 원인이 됩니다.",
    flow: [
      { title: "처음 상태", desc: "[A, B]가 있고 key가 0=A, 1=B입니다. 사용자가 A 줄 입력창에 \"메모\"라고 적습니다." },
      { title: "맨 앞에 C 추가", desc: "배열이 [C, A, B]가 되면서 순서 번호 기준 key가 0=C, 1=A, 2=B로 바뀝니다." },
      { title: "React의 착각", desc: "React는 \"key 0은 아까 있던 걔네!\"라고 생각해서 A가 쓰던 입력창(state)을 그대로 0번 자리에 남깁니다." },
      { title: "뒤섞인 결과", desc: "이름은 C인데 입력창에는 A가 적었던 \"메모\"가 들어 있고, B 줄은 새로 만들어지는 현상이 벌어집니다." },
      { title: "고유 ID로 해결", desc: "순서가 바뀌어도 절대 안 변하는 데이터 고유의 id를 key로 주면 React가 각 줄을 정확히 따라갑니다." },
    ],
    flowNote: "메뉴 이름이나 탭 목록처럼 순서가 절대 바뀌지 않고, 중간에 추가·삭제도 없으며, 각 줄에 입력창이나 자체 상태가 없다면 인덱스 key를 써도 괜찮습니다.",
    concepts: [
      { term: "변하지 않는 key", desc: "항목이 위아래로 움직여도 그 항목만의 이름표로 남는 값입니다(예: DB의 고유 id, 생성 시 만든 UUID)." },
      { term: "비제어 input", desc: "React 상태가 아니라 브라우저(DOM)가 직접 글자를 기억하는 입력창이라 key가 꼬이면 값이 특히 쉽게 어긋납니다." },
      { term: "랜덤 key 금지", desc: "key={Math.random()}처럼 그릴 때마다 새 값을 주면 React가 매번 새 항목인 줄 알고 입력창을 초기화해 버립니다." },
      { term: "조합 key", desc: "마땅한 id가 없다면 `${date}-${name}`처럼 겹치지 않는 여러 값을 이어 붙여 고유한 key를 만듭니다." },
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
      "서버 데이터에 id가 없다면 데이터를 처음 받거나 새 항목을 추가할 때 고유 id를 하나 만들어 붙여 두세요.",
      "코드 검사기(ESLint)의 react/no-array-index-key 규칙을 켜 두면 실수로 인덱스를 쓰는 걸 미리 막아 줍니다.",
      "고정된 안내 문구 목록이나 메뉴 이름처럼 전혀 변하지 않는 목록은 인덱스를 써도 문제없습니다.",
    ],
    qa: [
      { q: "배열의 인덱스(index)를 key로 써도 되는 경우는 언제인가요?", a: "목록의 순서가 바뀌거나(정렬·필터링) 중간에 항목이 추가·삭제될 일이 전혀 없고, 각 항목 안에 입력창이나 체크 상태 같은 자체 state가 없는 완전히 고정된 목록일 때만 안전합니다. 조금이라도 순서나 개수가 바뀐다면 반드시 고유한 id를 key로 써야 합니다." },
    ],
    related: ["리스트 렌더링", "재조정과 key", "폼 다루기"],
  },

  "하이드레이션 불일치": {
    summary: "하이드레이션(Hydration)은 서버가 미리 만들어 보낸 HTML 뼈대에 브라우저의 React가 클릭 같은 동작을 연결해 살아 움직이게 만드는 과정입니다. 이때 서버가 그린 내용과 브라우저가 처음 그린 내용이 다르면 에러가 나고 화면이 다시 그려집니다.",
    level: "중급",
    tags: ["React", "SSR", "Next.js", "버그"],
    updated: "2026-12-10",
    analogy: "공장에서 미리 조립해 보낸 책상(서버 HTML)에, 집에서 설명서(React 코드)를 보고 나사만 조여 마무리하는 것과 같습니다. 그런데 집에서 펼쳐 본 설명서 그림과 배달 온 책상 모양이 다르면 \"이거 다른 물건인데요?\" 하면서 책상을 다 뜯어고쳐야 합니다.",
    why: "Next.js 같은 서버 렌더링(SSR: 서버에서 미리 화면 HTML을 만들어 보내는 방식)을 쓰면 반드시 마주치는 문제입니다. 불일치가 나면 화면이 깜빡이거나 느려지고, 심하면 버튼을 눌렀는데 다른 버튼이 눌리는 엉뚱한 버그가 생길 수 있습니다.",
    flow: [
      { title: "서버에서 HTML 만들기", desc: "서버가 컴포넌트를 한 번 실행해 뼈대 HTML을 만들어 브라우저로 보냅니다." },
      { title: "화면에 먼저 보이기", desc: "자바스크립트가 다 내려받기 전에도 사용자는 화면을 볼 수 있습니다." },
      { title: "브라우저에서 다시 실행", desc: "자바스크립트가 준비되면 브라우저의 React가 똑같은 컴포넌트를 한 번 더 실행해 봅니다." },
      { title: "모양 비교 후 연결", desc: "서버가 보낸 화면과 브라우저 결과가 똑같으면 클릭 이벤트만 쏙 연결하고 끝냅니다(성공)." },
      { title: "다르면 에러 후 재조립", desc: "글자나 태그가 다르면 'Hydration failed' 경고를 띄우고 브라우저 기준으로 화면을 갈아 끼웁니다." },
    ],
    flowNote: "내 코드는 멀쩡한데 브라우저에 깔린 번역기나 비밀번호 자동완성 같은 확장 프로그램이 HTML을 몰래 바꿔서 에러가 나기도 합니다. 시크릿 창에서 열어 보면 내 코드 문제인지 금방 구분할 수 있습니다.",
    concepts: [
      { term: "원인 1: 서버에 없는 기능 쓰기", desc: "window, localStorage처럼 브라우저에만 있는 값을 첫 화면에 바로 쓰면 서버와 결과가 달라집니다." },
      { term: "원인 2: 매번 달라지는 값", desc: "현재 시각(Date.now()), 랜덤 값(Math.random()), 서버·브라우저 시간대 차이로 다른 결과가 나옵니다." },
      { term: "원인 3: 잘못된 HTML 태그 짝", desc: "<p> 안에 <div>를 넣거나 <a> 안에 <a>를 넣으면 브라우저가 멋대로 구조를 고쳐 버려 어긋납니다." },
      { term: "suppressHydrationWarning", desc: "현재 시간 표시처럼 서버와 몇 초 차이 나는 게 당연할 때만 경고를 꺼 두는 옵션입니다." },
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
      "브라우저가 처음 화면을 그릴 때만큼은 서버와 똑같은 내용을 보여 주고, localStorage 같은 브라우저 전용 값은 useEffect 안에서 화면이 뜬 뒤에 읽으세요.",
      "날짜나 시간은 서버와 브라우저의 시간대(타임존)를 맞추거나, 화면이 뜬 뒤 클라이언트에서만 글자로 변환하세요.",
      "에러 메시지에 나오는 비교 내용(diff)을 보면 어느 태그의 어떤 글자가 달랐는지 바로 찾을 수 있습니다.",
    ],
    qa: [
      { q: "Hydration failed 에러가 왜 나고 어떻게 해결하나요?", a: "서버가 미리 만든 HTML과 브라우저에서 React가 처음 그린 화면이 서로 달라서 생깁니다. 주로 window나 localStorage 사용, 현재 시간·랜덤 값, 잘못된 HTML 태그 중첩, 브라우저 확장 프로그램 때문에 발생합니다. 브라우저 전용 값은 useEffect 안에서 읽게 바꾸고, 시간처럼 어쩔 수 없는 부분만 suppressHydrationWarning을 쓰거나, 클라이언트 전용 동적 불러오기(ssr: false)로 해결합니다." },
    ],
    related: ["SSR·SSG·ISR", "Server vs Client Component", "브라우저 저장소"],
  },

  "가상 스크롤": {
    summary: "수천~수만 줄짜리 긴 목록을 전부 다 HTML로 만들지 않고, 지금 눈앞의 화면에 보이는 몇십 줄만 실제로 그린 뒤 스크롤할 때마다 내용물을 갈아 끼우는 기술입니다. TanStack Virtual이나 react-window 같은 도구를 주로 씁니다.",
    level: "중급",
    tags: ["React", "성능", "목록"],
    updated: "2026-12-10",
    analogy: "달리는 기차의 창문과 같습니다. 바깥 풍경은 수백 km나 되지만 승객은 창문 크기만큼만 봅니다. 풍경을 전부 한 번에 벽지로 붙이는 대신, 창문 크기 액자 몇 개만 두고 기차가 움직이는 위치에 맞춰 그림만 바꿔 끼우는 것입니다.",
    why: "1만 줄짜리 표를 그대로 화면에 그리면 브라우저가 만들어야 하는 HTML 요소(DOM 노드)가 수십만 개로 불어납니다. 그러면 처음 화면이 뜨는 데 몇 초씩 걸리고 스크롤할 때마다 심하게 버벅이며 메모리도 폭발합니다. 이건 React.memo로도 해결되지 않는 '요소 개수 자체'의 문제입니다.",
    flow: [
      { title: "전체 높이 잡아 두기", desc: "1만 개가 다 있는 것처럼 보이게 '전체 개수 × 한 줄 높이'만큼의 투명한 빈 공간 높이를 만듭니다." },
      { title: "보이는 범위 계산", desc: "지금 스크롤이 어디쯤 내려왔는지(scrollTop)를 계산해 몇 번째부터 몇 번째 줄이 눈에 보이는지 알아냅니다." },
      { title: "위아래 여유분 더하기(overscan)", desc: "너무 딱 맞게만 그리면 빠르게 스크롤할 때 잠깐 하얀 빈칸이 보이므로, 위아래 몇 줄을 미리 더 그려 둡니다." },
      { title: "제자리에 배치하기", desc: "실제로 그린 몇십 개 줄만 transform: translateY(...) 스타일로 스크롤 위치에 맞춰 정확히 띄워 줍니다." },
      { title: "스크롤 시 내용 교체", desc: "사용자가 스크롤하면 눈에 들어온 새로운 번호의 데이터로 화면 속 몇십 개 줄만 갈아 끼웁니다." },
    ],
    flowNote: "항목마다 글자 길이가 달라서 높이가 제각각이라면 measureElement 같은 기능을 켜서 실제 그려진 높이를 재 가며 배치해야 겹치지 않습니다.",
    concepts: [
      { term: "윈도잉(windowing)", desc: "창문(window)으로 보이는 범위만큼만 실제로 화면에 만들어 두는 기법이라는 뜻입니다." },
      { term: "여유 줄(overscan)", desc: "화면 밖 위아래에 미리 조금 더 그려 두는 여분 개수로, 빠른 스크롤 시 깜빡임을 막아 줍니다." },
      { term: "예상 높이(estimateSize)", desc: "미리 재 보기 전에 '대략 한 줄이 40px쯤 될 것'이라고 알려 주는 값으로, 실제와 비슷할수록 스크롤바 크기가 덜 출렁입니다." },
      { term: "무한 스크롤과 함께 쓰기", desc: "목록 바닥 근처에 닿을 때 다음 페이지 데이터를 불러오는 무한 스크롤과 같이 쓰면 수만 건도 거뜬합니다." },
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
      "항목이 몇십 개 수준이면 굳이 쓸 필요 없고, 수백~수천 개 이상이라 스크롤이 끊길 때 도입하세요.",
      "화면에 보이지 않는 줄은 HTML에 아예 없기 때문에 브라우저의 Ctrl+F 찾기 기능으로 검색되지 않는다는 점은 미리 알아 두어야 합니다.",
      "라이브러리 없이 간단히 화면 밖 그리기 비용만 줄이고 싶다면 CSS의 content-visibility: auto 속성도 좋은 대안입니다.",
    ],
    qa: [
      { q: "수천 개가 넘는 긴 목록이 너무 느릴 때 어떻게 해결하나요?", a: "지금 화면에 보이는 몇십 개 항목만 실제 HTML로 만드는 가상 스크롤을 적용하는 것이 가장 효과적입니다. 상황에 따라 한 번에 다 주지 않고 페이지네이션(쪽 나누기)이나 무한 스크롤로 데이터를 나누고, 각 줄 컴포넌트를 memo로 감싸거나 CSS의 content-visibility 속성을 함께 쓰는 것도 도움이 됩니다." },
    ],
    related: ["리플로우를 부르는 코드", "지연 로딩", "Profiler로 원인 찾기"],
  },

  "지연 로딩": {
    summary: "지금 당장 화면에 보이지 않거나 필요하지 않은 코드·이미지·데이터를 처음부터 한꺼번에 받지 않고, 실제로 필요해지는 순간에 불러오는 기술입니다. 첫 화면이 뜨는 속도를 크게 줄여 줍니다.",
    level: "중급",
    tags: ["React", "성능", "코드 분할"],
    updated: "2026-12-10",
    analogy: "여행 짐을 쌀 때 무거운 겨울 코트를 처음부터 다 짊어지고 가지 않고, 정작 추운 도시에 도착했을 때 꺼내 입는 것과 같습니다. 출발할 때 가방(첫 화면 로딩)이 훨씬 가벼워집니다.",
    why: "관리자 페이지, 무거운 차트 도구, 글쓰기 에디터처럼 일부 사용자나 특정 버튼을 눌렀을 때만 쓰는 코드까지 처음에 다 내려받으면, 모든 사용자가 첫 화면을 보기까지 오래 기다려야 합니다. 첫 화면에 꼭 필요한 것만 먼저 보내야 체감 속도가 빨라집니다.",
    flow: [
      { title: "무거운 조각 찾기", desc: "첫 화면에는 안 보이지만 용량이 큰 페이지나 에디터·차트 같은 부품을 골라냅니다." },
      { title: "lazy로 분리 표시", desc: "lazy(() => import(\"./Editor\"))처럼 적으면 빌드 도구가 알아서 별도 파일(청크)로 쪼개 둡니다." },
      { title: "로딩 중 안내(Suspense)", desc: "새 파일을 내려받는 잠깐 동안 대신 보여 줄 로딩 문구나 스피너를 <Suspense>로 감싸 정해 줍니다." },
      { title: "필요할 때 내려받기", desc: "사용자가 버튼을 눌러 그 화면을 열려고 하는 순간 비로소 네트워크로 그 파일을 받아 옵니다." },
      { title: "미리 받아 두기(프리로드)", desc: "버튼 위에 마우스를 올렸을 때(onMouseEnter) 슬쩍 미리 불러 두면, 막상 클릭했을 때 기다림 없이 바로 뜹니다." },
    ],
    flowNote: "접속하자마자 첫 화면 맨 위에 보이는 대표 이미지나 핵심 컴포넌트에 지연 로딩을 걸면 오히려 화면이 늦게 뜨므로(LCP: 가장 큰 콘텐츠가 뜨는 시간 지표 악화) 주의해야 합니다.",
    concepts: [
      { term: "React.lazy", desc: "컴포넌트 코드를 필요할 때 동적으로 불러오게 만들어 주는 React 함수입니다." },
      { term: "청크(Chunk)", desc: "번들러(코드 묶음 도구)가 나중에 따로 내려받기 좋게 잘라 놓은 자바스크립트 조각 파일입니다." },
      { term: "loading=\"lazy\"", desc: "이미지(<img>) 태그에 적기만 하면 스크롤해서 화면 근처에 왔을 때 이미지를 받아 오는 브라우저 기본 기능입니다." },
      { term: "IntersectionObserver", desc: "특정 요소가 지금 사용자 화면(뷰포트) 안에 들어왔는지 감지해 주는 브라우저 기능입니다." },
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
      "페이지(라우트) 단위로 코드를 쪼개는 것이 가장 안전하고 속도 개선 효과도 큽니다.",
      "lazy로 불러온 컴포넌트는 꼭 <Suspense>로 감싸야 하고, 인터넷 끊김 같은 로드 실패에 대비해 에러 경계(Error Boundary)도 두는 게 좋습니다.",
      "지연 로딩하는 이미지에는 width와 height를 미리 적어 두어야 이미지가 늦게 뜰 때 화면이 갑자기 아래로 밀리는 현상(CLS: 화면 밀림)을 막을 수 있습니다.",
    ],
    qa: [
      { q: "React에서 코드 분할(코드 스플리팅)과 지연 로딩은 어떻게 하나요?", a: "React.lazy와 동적 import()를 사용해 무거운 컴포넌트를 별도 파일로 떼어 내고, <Suspense>로 감싸 로딩 중에 보여 줄 화면(fallback)을 지정합니다. 보통 페이지 단위나 모달·에디터처럼 버튼을 눌러야 열리는 무거운 화면에 적용해 초기 로딩 속도를 높입니다." },
    ],
    related: ["코드 스플리팅", "Suspense", "이미지 최적화"],
  },

  useDeferredValue: {
    summary: "어떤 값의 '조금 늦게 따라오는 복사본'을 만들어 주는 기능입니다. 사용자가 입력하는 글자는 화면에 즉시 보여 주면서, 그 글자로 검색 결과를 다시 그리는 무거운 작업은 한 박자 늦춰 처리해 타이핑이 버벅이지 않게 합니다.",
    level: "중급",
    tags: ["React 18", "동시성", "성능"],
    updated: "2026-12-10",
    analogy: "강연자와 동시통역사와 같습니다. 강연자(사용자 입력)는 멈추지 않고 자기 속도로 계속 말하고, 통역사(무거운 검색 결과)는 한 박자 뒤에서 따라갑니다. 강연자가 말을 중간에 바꾸면 통역사는 아까 통역하던 문장을 버리고 새 내용으로 다시 통역합니다.",
    why: "입력창에 글자를 칠 때마다 아래 거대한 목록을 함께 필터링하면, 글자 하나 치는 것까지 뚝뚝 끊기게 됩니다. 직접 상태 변경 함수를 감쌀 수 있는 useTransition과 달리, 부모에게서 값(props)만 받아 쓰거나 외부 도구 결과를 받아 쓸 때는 useDeferredValue가 딱 맞습니다.",
    flow: [
      { title: "사용자가 입력함", desc: "검색어 query가 \"ab\"에서 \"abc\"로 바뀝니다." },
      { title: "급한 화면부터 즉시 반영", desc: "늦게 따라오는 값(deferred)은 아직 \"ab\"인 채로 먼저 그려서 입력창 글자부터 바로 바꿉니다." },
      { title: "뒷단에서 새 결과 계산", desc: "입력창을 막지 않고 뒤쪽에서 조용히 deferred = \"abc\"로 무거운 목록을 그리기 시작합니다." },
      { title: "새 입력이 오면 취소", desc: "결과를 그리는 도중에 사용자가 \"abcd\"를 치면, 하던 작업을 멈추고 최신 값으로 다시 시작합니다." },
      { title: "계산 완료 및 교체", desc: "입력이 멈추고 작업이 끝나면 화면의 결과 목록도 새 내용으로 바뀝니다." },
    ],
    flowNote: "무거운 결과 컴포넌트는 반드시 React.memo로 감싸야 합니다. 그래야 입력창만 급하게 다시 그릴 때 아직 값이 그대로인 결과 컴포넌트는 건너뛰고 진짜로 빨라집니다.",
    concepts: [
      { term: "지연된 값(Deferred value)", desc: "급한 화면을 그릴 땐 이전 값을 유지하고, 여유가 생겼을 때 새 값으로 바뀌는 값입니다." },
      { term: "아직 이전 결과임을 표시(Stale UI)", desc: "query !== deferred일 때는 아직 새 결과를 준비 중이라는 뜻이므로 목록을 살짝 흐리게 처리해 줄 수 있습니다." },
      { term: "initialValue", desc: "React 19부터 추가된 옵션으로, 맨 처음 화면이 뜰 때 쓸 초기 값을 지정할 수 있습니다." },
      { term: "디바운스와의 차이", desc: "디바운스처럼 무조건 몇백 ms를 기다리지 않고, 컴퓨터 성능이 빠르면 곧바로, 느리면 알아서 양보하며 그려 줍니다." },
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
      "setState 호출 코드를 직접 감쌀 수 있으면 useTransition을, 이미 만들어진 값(props 등)만 받아서 늦추고 싶으면 useDeferredValue를 씁니다.",
      "지연된 값을 넘겨받는 무거운 자식 컴포넌트에는 꼭 React.memo를 붙여야 효과가 납니다.",
      "화면 그리기가 아니라 서버에 보내는 API 요청 횟수를 줄이는 게 목적이라면 useDeferredValue 대신 디바운스를 써야 합니다.",
    ],
    qa: [
      { q: "useDeferredValue와 useTransition은 무엇이 다른가요?", a: "둘 다 급한 입력을 막지 않도록 무거운 화면 업데이트의 우선순위를 낮춰 줍니다. 차이는 적용 대상입니다. useTransition은 상태를 바꾸는 setState 코드를 직접 감쌀 수 있을 때 쓰고, useDeferredValue는 이미 부모에게서 props로 받은 값처럼 setState에 직접 손댈 수 없을 때 값 자체를 늦게 따라오게 만들고 싶을 때 씁니다." },
    ],
    related: ["Transition", "디바운스", "React.memo 제대로 쓰기"],
  },

  "디바운스": {
    summary: "연속으로 일어나는 이벤트가 모두 멈춘 뒤 일정 시간이 지났을 때 딱 마지막 한 번만 실행하는 기술입니다. 검색어 자동완성 API 요청, 창 크기 조절 후 계산, 문서 자동 저장처럼 '중간 과정 말고 마지막 결과만 중요할 때' 씁니다.",
    level: "기초",
    tags: ["JavaScript", "성능", "React"],
    updated: "2026-12-10",
    analogy: "엘리베이터 문과 같습니다. 사람들이 계속 타고 있는 동안에는 문이 닫히지 않고 기다리는 시간이 계속 초기화되다가, 마지막 사람이 탄 뒤 몇 초 동안 아무도 안 오면 그때 비로소 문이 닫히고 출발합니다. (반대로 쓰로틀은 '몇 초마다 한 번씩은 무조건 출발'하는 셔틀버스입니다.)",
    why: "검색창에 \"리액트\"라고 칠 때 디바운스가 없으면 \"ㄹ\", \"리\", \"리ㅇ\", \"리애\"처럼 글자가 바뀔 때마다 서버에 요청이 수십 번 날아갑니다. 서버 부담도 커지고, 먼저 보낸 요청 응답이 늦게 도착해 최신 검색 결과를 옛날 결과로 덮어써 버리는 버그도 생깁니다.",
    flow: [
      { title: "키보드 입력 발생", desc: "사용자가 검색창에 글자를 칠 때마다 이벤트가 일어납니다." },
      { title: "타이머 새로 맞추기", desc: "아까 맞춰 둔 0.3초(300ms) 타이머가 있다면 취소하고, 지금부터 다시 0.3초를 셉니다." },
      { title: "입력이 잠잠해짐", desc: "사용자가 타자를 멈추고 0.3초 동안 아무 입력이 없으면 타이머가 울립니다." },
      { title: "마지막 값으로 한 번만 실행", desc: "완성된 마지막 검색어로 서버에 딱 한 번만 요청을 보냅니다." },
      { title: "이전 요청 취소하기", desc: "혹시 앞서 나갔던 요청이 아직 응답 대기 중이라면 AbortController로 취소해 순서가 꼬이지 않게 막습니다." },
    ],
    flowNote: "입력창의 value 자체를 디바운스하면 내가 친 글자가 화면에 늦게 나타나 아주 답답해집니다. 입력창 글자는 즉시 바꾸고, 그 글자로 서버에 요청을 보내는 부분만 디바운스해야 합니다.",
    concepts: [
      { term: "디바운스(Debounce)", desc: "연속 동작이 멈춘 뒤 일정 시간(N ms) 후에 마지막 한 번만 실행하는 방식입니다." },
      { term: "쓰로틀(Throttle)", desc: "계속 움직이는 동안에도 일정 시간 간격(N ms)마다 최대 한 번씩 꾸준히 실행하는 방식입니다(스크롤·드래그)." },
      { term: "leading / trailing", desc: "처음 시작할 때 바로 한 번 실행할지(leading), 다 끝난 뒤 실행할지(trailing) 정하는 옵션입니다." },
      { term: "AbortController", desc: "이미 보낸 네트워크 요청(fetch)을 중간에 취소해 옛날 응답이 새 화면을 덮어쓰지 못하게 막는 브라우저 도구입니다." },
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
      "서버 API 호출 횟수를 줄이는 게 목적이면 디바운스, 화면을 그릴 때 타이핑이 안 끊기게 하는 게 목적이면 useDeferredValue를 쓰세요.",
      "대기 시간은 검색창 자동완성이라면 0.2~0.4초(200~400ms), 글 자동 저장이라면 1초 안팎을 많이 씁니다.",
      "TanStack Query 같은 데이터 도구를 쓴다면 디바운스된 값만 queryKey에 넣어 주어도 캐싱과 이전 요청 취소까지 깔끔하게 처리됩니다.",
    ],
    qa: [
      { q: "디바운스(Debounce)와 쓰로틀(Throttle)의 차이가 뭔가요?", a: "디바운스는 입력이 계속 이어지는 동안 기다렸다가 동작이 완전히 멈춘 뒤 마지막 한 번만 실행합니다. 반면 쓰로틀은 동작이 계속되는 중에도 '0.2초마다 한 번'처럼 정해진 간격마다 꾸준히 실행합니다. 그래서 검색어 입력·자동 저장에는 디바운스를, 스크롤 위치 계산이나 창 크기 조절에는 쓰로틀을 주로 씁니다." },
    ],
    related: ["useDeferredValue", "커스텀 훅", "TanStack Query"],
  },
};
