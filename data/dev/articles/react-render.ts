import type { Article } from "../types";

/** React 탭: 렌더링 원리 (렌더링 과정·리렌더 조건·배칭·브라우저 렌더링) */
export const REACT_RENDER_ARTICLES: Record<string, Article> = {
  "Virtual DOM과 Fiber": {
    summary: "Virtual DOM(가상 돔)은 화면을 어떻게 그릴지 적어 둔 가벼운 메모장이고, Fiber(파이버)는 그 작업을 잘게 쪼개서 순서대로 처리하게 해 주는 React의 작업 관리자입니다. 덕분에 화면이 커져도 클릭이나 글자 입력이 버벅이지 않고 부드럽게 반응합니다.",
    level: "중급",
    tags: ["React", "Fiber", "내부 동작"],
    updated: "2026-12-10",
    analogy: "집을 리모델링할 때 매번 벽을 부수고 새로 지으면(실제 화면 수정) 시간과 돈이 엄청나게 듭니다. 그래서 먼저 종이 설계도(Virtual DOM) 위에서 수정해 보고, 바뀐 부분만 실제 집에 공사합니다. 그리고 Fiber는 공사를 \"방 전체\" 단위가 아니라 \"벽돌 하나\" 단위의 작은 쪽지로 쪼개 놓은 작업표입니다. 공사를 하다가도 갑자기 급한 택배(사용자 클릭이나 타자 입력)가 오면 잠깐 붓을 내려놓고 택배부터 받은 뒤 다시 이어서 칠할 수 있게 해 줍니다.",
    why: "예전 버전의 React(15 버전까지)는 화면을 그리기 시작하면 끝날 때까지 절대 중간에 멈출 수 없었습니다. 그래서 데이터가 수천 줄인 무거운 화면을 그리는 도중에 사용자가 검색창에 글자를 쳐도, 화면 그리기가 다 끝날 때까지 먹통처럼 멈춰 있다가 뒤늦게 글자가 뜨곤 했습니다. 이 답답한 끊김 현상을 해결하려고 도입된 구조가 바로 Fiber입니다.",
    flow: [
      { title: "설계도 그리기", desc: "컴포넌트가 화면 모양(JSX)을 반환하면, React가 이를 가벼운 자바스크립트 객체(Element)로 만듭니다." },
      { title: "작업표(Fiber) 만들기", desc: "각 화면 조각마다 상태(state), 전달받은 값(props), 부모·자식 연결 정보를 담은 Fiber 노드를 만듭니다." },
      { title: "임시 작업판 준비", desc: "화면이 바뀔 때는 지금 보이는 화면을 바로 건드리지 않고, 뒷면에 똑같은 작업용 트리(work-in-progress)를 복제해 둡니다." },
      { title: "쪼개서 처리하고 양보하기", desc: "작업표를 하나씩 처리하다가 브라우저가 급한 일(클릭, 입력 등)을 해야 하면 잠깐 멈추고 양보합니다." },
      { title: "한 번에 화면 반영", desc: "뒷면에서 새 화면 계산이 모두 끝나면, 달라진 부분만 실제 웹페이지(DOM)에 한 번에 반영하고 트리를 교체합니다." },
    ],
    flowNote: "뒷면에서 계산하는 단계(렌더 단계)는 중간에 멈췄다 다시 시작할 수 있지만, 실제 화면에 반영하는 단계(커밋 단계)는 화면이 반쪽만 바뀌면 안 되므로 한 번에 끝냅니다. 그래서 화면을 계산하는 도중에 서버 요청이나 타이머 같은 외부 작업을 실행하면 안 됩니다.",
    concepts: [
      { term: "Virtual DOM (가상 돔)", desc: "실제 브라우저 화면(DOM)을 직접 건드리기 전에 메모리 안에서 먼저 계산해 보는 가벼운 화면 설계도입니다." },
      { term: "Fiber 노드", desc: "컴포넌트 하나의 정보와 작업 순서를 적어 둔 작은 작업 카드입니다. 부모·자식·옆 형제 카드와 서로 연결되어 있습니다." },
      { term: "더블 버퍼링 (이중 화면)", desc: "현재 보이는 판(current)과 뒷면에서 새로 준비하는 판(workInProgress) 두 개를 두고, 완성이 끝나면 통째로 맞바꾸는 방식입니다." },
      { term: "Time slicing (시간 쪼개기)", desc: "오래 걸리는 작업을 약 5ms(0.005초) 단위로 잘게 쪼개어, 틈틈이 브라우저가 사용자 입력이나 애니메이션을 처리할 수 있게 양보하는 기술입니다." },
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
      "\"Virtual DOM이 무조건 실제 화면 수정보다 빠르다\"는 것은 오해입니다. 핵심은 개발자가 일일이 화면을 고치지 않아도 React가 충분히 빠르게 바뀐 부분만 알아서 고쳐 준다는 점입니다.",
      "React는 화면을 계산하다가 급한 일이 생기면 하던 작업을 버리고 처음부터 다시 계산할 수도 있습니다. 그래서 컴포넌트 함수 안에서는 언제 다시 실행돼도 결과가 똑같도록 순수하게 작성해야 합니다.",
      "개발 모드에서 <StrictMode>를 쓰면 컴포넌트를 일부러 두 번씩 실행해 주는데, 바로 이 순수성이 지켜졌는지 확인해 주기 위해서입니다.",
    ],
    qa: [
      { q: "Fiber가 도대체 어떤 문제를 해결했나요?", a: "예전 React는 화면을 한 번 그리기 시작하면 끝날 때까지 중간에 멈출 수 없어서, 무거운 화면을 그리는 동안 버튼 클릭이나 글자 입력이 먹통처럼 버벅였습니다. Fiber는 화면 계산 작업을 아주 작은 조각으로 나누어, 급한 사용자 입력이 오면 잠깐 하던 일을 멈추고 입력부터 처리한 뒤 이어서 그릴 수 있게 해 주었습니다." },
    ],
    related: ["React 렌더링 과정", "재조정과 key", "Transition"],
  },

  "재조정과 key": {
    summary: "재조정(Reconciliation)은 이전 화면 설계도와 새 화면 설계도를 비교해서 정확히 어디가 달라졌는지 찾아내는 과정입니다. React는 태그 이름이 다르면 아예 새로 만들고, 목록에서는 key라는 이름표로 각 줄을 구별해 최소한의 비용으로 화면을 고칩니다.",
    level: "중급",
    tags: ["React", "재조정", "key"],
    updated: "2026-12-10",
    analogy: "학교에서 새 학기 반 배치표를 받았다고 생각해 봅시다. 출석번호(key)가 같은 학생은 자리만 옮기고 기존 사물함(데이터)을 그대로 씁니다. 출석번호가 빠진 학생은 전학 처리하고, 새 번호만 새로 사물함을 만들어 줍니다. 그런데 반 자체가 \"미술반\"에서 \"음악반\"으로 바뀌었다면(태그·컴포넌트 종류 변경), 기존 반은 아예 해체하고 처음부터 새로 꾸립니다.",
    why: "두 화면 구조를 컴퓨터가 빈틈없이 100% 비교하려면 요소가 늘어날수록 계산량이 기하급수적으로 폭발해 화면이 멈춰 버립니다. 그래서 React는 실무에 딱 맞는 단순한 규칙 두 가지를 정해 빠르게 비교합니다. 이 규칙을 모르면 \"어? 왜 입력하던 글자가 갑자기 사라졌지?\" 혹은 \"왜 체크박스가 엉뚱한 줄로 옮겨갔지?\" 같은 황당한 버그를 겪게 됩니다.",
    flow: [
      { title: "같은 자리끼리 비교", desc: "맨 위(루트)부터 내려가며 이전 화면과 새 화면의 같은 위치에 있는 요소를 비교합니다." },
      { title: "종류가 다르면 교체", desc: "<div>가 <span>으로 바뀌거나 <A>가 <B>로 바뀌면, 기존 요소와 그 아래 자식들을 통째로 지우고 새로 만듭니다(내부 state도 사라짐)." },
      { title: "종류가 같으면 유지", desc: "같은 태그나 같은 컴포넌트라면 기존 것을 버리지 않고 바뀐 속성(props)이나 스타일만 업데이트합니다(내부 state 유지)." },
      { title: "목록은 key로 짝 맞추기", desc: "여러 개가 나열된 목록에서는 key 이름표를 보고 같은 요소끼리 짝을 맞춥니다. key가 없으면 순서(번호표)로 대충 맞춥니다." },
      { title: "바뀐 점만 표시 후 반영", desc: "추가·이동·삭제할 대상에만 표시를 해 두었다가, 마지막 단계에서 실제 화면에 한꺼번에 반영합니다." },
    ],
    flowNote: "React가 \"이건 아까 그 컴포넌트와 같은 애구나\"라고 알아보는 조건은 딱 세 가지, \"같은 위치 + 같은 종류 + 같은 key\"입니다. 셋 중 하나라도 달라지면 React는 아예 새로운 컴포넌트로 보고 상태를 처음부터 다시 시작합니다.",
    concepts: [
      { term: "위치 기반 식별", desc: "별도의 key를 주지 않으면 트리에서 몇 번째 자리에 있는지를 기준으로 같은 요소인지 판단하는 방식입니다." },
      { term: "key로 상태 초기화하기", desc: "<ProfileForm key={userId} />처럼 key 값을 바꿔 주면, React가 새 컴포넌트로 인식해 입력 폼의 값(state)을 깔끔하게 초기화해 줍니다." },
      { term: "컴포넌트 안에 컴포넌트 정의 금지", desc: "부모 컴포넌트 함수 안에서 자식 컴포넌트를 선언하면, 부모가 다시 그려질 때마다 자식 함수가 새로 만들어져 React가 매번 다른 종류로 착각하고 초기화해 버립니다." },
      { term: "휴리스틱 (실용적 규칙)", desc: "수학적으로 100% 완벽한 비교 대신, 실제 웹 화면에서 거의 항상 잘 맞는 단순하고 빠른 규칙을 적용하는 방법입니다." },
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
      "컴포넌트는 반드시 다른 컴포넌트 바깥(파일의 맨 위층)에 정의해야 입력 포커스나 상태가 매번 날아가지 않습니다.",
      "사용자가 바뀔 때 폼 입력값을 깨끗이 비우고 싶다면, 복잡한 useEffect 대신 컴포넌트에 key={userId}를 달아 주는 것이 훨씬 깔끔합니다.",
      "조건문으로 같은 컴포넌트를 바꿔 끼웠는데도 이전 값이 남아 있다면, 같은 자리에 같은 종류의 컴포넌트가 있어서 React가 재사용했기 때문입니다. 따로 관리하려면 각각 다른 key를 주면 됩니다.",
    ],
    qa: [
      { q: "두 화면을 비교하는 게 원래 엄청 느린 작업이라는데, React는 어떻게 빠르게 비교하나요?", a: "트리의 모든 노드를 일일이 대조하는 대신, ① 태그나 컴포넌트 종류가 다르면 아래쪽은 비교도 안 하고 통째로 갈아 끼우고, ② 목록은 개발자가 붙여 준 key 이름표로만 짝을 맞춘다는 두 가지 단순한 규칙을 쓰기 때문입니다. 덕분에 요소 개수에 비례하는 아주 빠른 속도로 비교할 수 있습니다." },
    ],
    related: ["리스트 렌더링", "인덱스 key 문제", "Virtual DOM과 Fiber"],
  },

  "리렌더가 일어나는 경우": {
    summary: "React 컴포넌트는 ① 내 안의 상태(state)가 바뀔 때, ② 부모 컴포넌트가 다시 그려질 때, ③ 내가 구독하고 있는 Context(공유 데이터) 값이 바뀔 때 다시 실행됩니다(리렌더). 특히 전달받은 값(props)이 그대로여도 부모가 다시 그려지면 자식도 함께 다시 실행된다는 점이 중요합니다.",
    level: "중급",
    tags: ["React", "리렌더", "성능"],
    updated: "2026-12-10",
    analogy: "팀장님(부모 컴포넌트)이 회의를 다시 소집하면, 팀원(자식 컴포넌트)들도 회의실에 다 같이 다시 들어옵니다. 내 담당 업무(props)가 어제와 똑같아도 팀장이 부르면 일단 참석해야 하는 것과 같습니다. 이때 React.memo는 \"팀장님, 제 업무가 어제랑 똑같으면 이번 회의는 그냥 빠지겠습니다\"라고 미리 내는 면제 신청서입니다.",
    why: "많은 입문자가 \"props가 바뀔 때만 자식이 다시 그려진다\"고 오해해서, 화면이 느려졌을 때 엉뚱한 곳을 고치려 듭니다. 진짜 이유를 알아야 무작정 모든 코드를 복잡하게 감싸는 대신, 상태(state)의 위치를 옮기거나 children으로 감싸는 등 훨씬 쉽고 효과적인 해결책을 쓸 수 있습니다.",
    flow: [
      { title: "상태 변경 요청", desc: "setState로 기존과 다른 값(Object.is로 비교)이 들어오면 다시 그리기를 예약합니다." },
      { title: "해당 컴포넌트 실행", desc: "상태를 가진 컴포넌트 함수가 처음부터 다시 실행되어 새 화면(JSX)을 만듭니다." },
      { title: "자식들에게 전파", desc: "그 컴포넌트 안에 들어 있는 모든 자식 컴포넌트 함수도 기본적으로 함께 다시 실행됩니다." },
      { title: "memo 검사", desc: "자식이 React.memo로 감싸져 있다면, 전달받은 props가 이전과 같을 때 실행을 건너뜁니다." },
      { title: "Context 변경 확인", desc: "useContext로 공유 데이터를 구독 중인 컴포넌트는 부모가 memo로 막혀 있어도 무조건 다시 실행됩니다." },
    ],
    flowNote: "이전과 완전히 똑같은 값으로 setState를 호출하면 React는 대부분 다시 그리지 않고 건너뜁니다. 단, 객체나 배열은 안의 글자가 같아도 { ... }로 새로 만들면 메모리 주소가 달라서 \"다른 값\"으로 판단합니다.",
    concepts: [
      { term: "Object.is (값 비교 기준)", desc: "React가 이전 값과 새 값이 같은지 비교하는 기준입니다. 숫자나 글자는 내용이 같으면 같다고 보지만, 새로 만든 객체·배열은 내용이 같아도 무조건 다르다고 봅니다." },
      { term: "React.memo", desc: "부모가 다시 그려질 때 자식의 props가 이전과 같다면, 자식 컴포넌트 실행을 건너뛰게 해 주는 기능입니다." },
      { term: "children 패턴", desc: "부모 컴포넌트 안에 자식을 직접 적지 않고 바깥에서 <Parent><Child /></Parent>처럼 넘기면, 부모 상태가 바뀌어도 Child는 다시 실행되지 않습니다." },
      { term: "state 내리기 (상태 분리)", desc: "검색창 입력값처럼 자주 바뀌는 state를 페이지 전체에 두지 않고, 검색창 컴포넌트 안으로 쏙 내려서 다른 무거운 컴포넌트가 영향받지 않게 하는 방법입니다." },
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
      "컴포넌트가 다시 실행(리렌더)되는 것 자체는 나쁜 현상이 아닙니다. 실제로 화면이 버벅일 때만 개발자 도구의 Profiler(성능 측정기)로 원인을 찾아 최적화하세요.",
      "React.memo를 덕지덕지 붙이기 전에, 먼저 \"자주 바뀌는 state를 작은 컴포넌트로 내리기\"와 \"children으로 넘기기\"를 쓰는 것이 훨씬 깔끔합니다.",
      "Context의 value={{ user, setUser }}처럼 매번 새 객체를 만들어 넘기면, 그 Context를 쓰는 모든 컴포넌트가 불필요하게 다시 그려지므로 주의해야 합니다.",
    ],
    qa: [
      { q: "자식 컴포넌트에 넘긴 props가 하나도 안 바뀌었는데 왜 자식이 다시 실행되나요?", a: "React의 기본 동작은 '부모가 다시 그려지면 그 안의 자식도 전부 다시 그려 본다'이기 때문입니다. props가 안 바뀌었을 때 건너뛰게 하려면 React.memo를 쓰거나, 자식을 children prop으로 분리해서 전달해야 합니다." },
    ],
    related: ["리렌더와 DOM 변경의 차이", "React.memo 제대로 쓰기", "불필요한 리렌더 해결"],
  },

  "리렌더와 DOM 변경의 차이": {
    summary: "리렌더(Re-render)는 React가 컴포넌트 함수를 다시 실행해 새 화면 설계도를 계산하는 일이고, DOM 변경은 그 계산 결과가 이전과 실제로 다를 때만 브라우저 화면을 고치는 일입니다. 함수가 100번 다시 실행되어도 결과 화면이 똑같다면 실제 브라우저 화면은 한 번도 바뀌지 않습니다.",
    level: "중급",
    tags: ["React", "렌더", "커밋"],
    updated: "2026-12-10",
    analogy: "리렌더는 디자이너가 가게 간판 시안을 머릿속이나 종이에 다시 그려 보는 작업이고, DOM 변경은 실제로 사다리를 타고 올라가 간판을 떼고 새 간판을 다는 공사입니다. 시안을 100번 다시 검토했더라도 최종 시안이 어제 간판과 똑같다면 공사 아저씨는 출동하지 않습니다.",
    why: "\"리렌더 = 무조건 느림\"이라고 오해하면, 모든 컴포넌트에 최적화를 걸다가 코드만 복잡해지고 오히려 비교 비용 때문에 느려질 수 있습니다. 컴퓨터 입장에서 진짜 부담되는 것은 단순한 함수 재실행이 아니라, 함수 안의 무거운 계산이나 실제 브라우저 화면을 크게 갈아엎는 작업입니다.",
    flow: [
      { title: "렌더 단계 (계산)", desc: "컴포넌트 함수를 다시 실행해 새 화면 설계도를 만듭니다. 순수한 계산일 뿐 실제 화면은 변하지 않습니다." },
      { title: "차이 비교", desc: "이전 설계도와 새 설계도를 비교해서 실제로 바뀐 부분에만 변경 표시를 남깁니다." },
      { title: "커밋 단계 (실제 반영)", desc: "변경 표시가 붙은 요소만 골라 실제 브라우저 DOM(글자 수정, 태그 추가·삭제 등)을 조작합니다." },
      { title: "브라우저 그리기", desc: "실제로 DOM이 바뀐 경우에만 브라우저가 위치 계산과 색칠을 다시 수행합니다." },
    ],
    flowNote: "React DevTools(리액트 개발자 도구)의 \"Highlight updates\" 옵션은 함수가 다시 실행된 것(리렌더)을 보여 주고, 브라우저 개발자 도구의 Paint flashing은 실제 화면이 다시 칠해진 것(DOM 반영 후 그리기)을 보여 줍니다. 둘은 서로 다른 단계입니다.",
    concepts: [
      { term: "렌더 비용", desc: "자바스크립트 함수를 실행하고 가벼운 객체 트리를 비교하는 비용으로, 보통은 매우 빠르고 가볍습니다." },
      { term: "커밋 비용", desc: "실제 브라우저 화면(DOM)을 수정하는 비용입니다. 화면 크기나 배치가 바뀌면 브라우저가 할 일이 많아져 무거워집니다." },
      { term: "순수 함수", desc: "같은 입력이 들어오면 언제나 같은 결과를 내놓고, 함수 바깥의 값을 몰래 바꾸지 않는 안전한 함수를 말합니다." },
      { term: "useLayoutEffect", desc: "실제 화면(DOM)에 반영된 직후, 브라우저가 화면에 픽셀을 찍기 전에 즉시 실행되는 특수 훅입니다." },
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
      "단순히 \"리렌더가 몇 번 일어났나\" 숫자만 세기보다, \"한 번 실행할 때 얼마나 무거운 계산을 하나\"와 \"실제 DOM이 얼마나 바뀌나\"를 보는 것이 중요합니다.",
      "렌더(함수 실행) 도중에는 실제 DOM 크기를 재거나 값을 바꾸지 말고, 커밋 이후에 실행되는 useEffect 등에서 처리하세요.",
      "느낌으로 미리 최적화하지 말고, React DevTools의 Profiler로 정말 느린 컴포넌트를 찾아낸 뒤 손을 대세요.",
    ],
    qa: [
      { q: "컴포넌트가 리렌더되면 브라우저 화면도 매번 새로 그려지나요?", a: "아닙니다. 리렌더는 React가 '화면이 어떻게 바뀌어야 하는지' 계산만 해 보는 단계입니다. 이전 결과와 비교해 달라진 부분이 있을 때만 커밋 단계에서 실제 DOM을 수정하며, 결과가 완전히 같다면 브라우저는 아무 일도 하지 않습니다." },
    ],
    related: ["리렌더가 일어나는 경우", "React 렌더링 과정", "레이아웃과 페인트"],
  },

  "자동 배칭": {
    summary: "배칭(Batching)은 여러 번의 상태(state) 변경을 모아서 화면을 딱 한 번만 다시 그리는 기능입니다. React 18부터는 버튼 클릭 안뿐만 아니라 setTimeout, 서버 응답(fetch 등) 이후에 상태를 여러 번 바꿔도 알아서 하나로 묶어 처리해 줍니다.",
    level: "중급",
    tags: ["React 18", "배칭", "성능"],
    updated: "2026-12-10",
    analogy: "식당에서 손님이 \"물 주세요\", 이어서 \"포크도요\", \"휴지도요\"라고 세 번 말할 때마다 직원이 주방에 세 번 왕복하면 너무 비효율적입니다. 주문을 끝까지 다 들은 뒤 한 번만 주방에 가서 쟁반에 한꺼번에 가져오는 것이 바로 배칭입니다.",
    why: "React 17까지는 버튼 클릭 이벤트 안에서는 묶어 줬지만, 서버에서 데이터를 받아 온 뒤(fetch 이후)나 타이머(setTimeout) 안에서는 setState를 부를 때마다 매번 화면을 다시 그렸습니다. 그래서 \"로딩은 끝났는데 데이터는 아직 빈 화면\" 같은 어정쩡한 중간 화면이 잠깐 깜빡이곤 했는데, React 18의 자동 배칭이 이 문제를 해결했습니다.",
    flow: [
      { title: "연속 상태 변경", desc: "함수 안에서 setA(1); setB(2); setC(3); 처럼 여러 상태를 잇달아 바꿉니다." },
      { title: "대기열에 모으기", desc: "React가 즉시 화면을 그리지 않고, 바꿀 내용들을 순서대로 대기열(큐)에 차곡차곡 쌓아 둡니다." },
      { title: "현재 코드 끝날 때까지 대기", desc: "지금 실행 중인 클릭 이벤트나 비동기 코드 묶음이 끝날 때까지 기다립니다." },
      { title: "모아서 한 번만 그리기", desc: "코드가 끝나면 쌓아 둔 변경 사항을 한 번에 계산해서 화면을 딱 한 번만 업데이트합니다." },
    ],
    flowNote: "React 18의 새 진입 함수인 createRoot를 사용해야 자동 배칭이 동작합니다. 옛날 방식인 ReactDOM.render를 그대로 쓰면 React 17처럼 동작합니다.",
    concepts: [
      { term: "Automatic Batching (자동 배칭)", desc: "클릭 이벤트든, 타이머든, 서버 응답 후든 상관없이 한 번에 일어난 여러 상태 변경을 자동으로 묶어 한 번만 렌더하는 React 18 기능입니다." },
      { term: "flushSync", desc: "자동 배칭을 일부러 끄고, 지금 당장 화면(DOM)에 즉시 반영하라고 강제하는 탈출구 함수입니다." },
      { term: "업데이트 큐 (대기열)", desc: "각 컴포넌트가 '다음에 바꿀 state 목록'을 임시로 쌓아 두는 대기 줄입니다." },
      { term: "중간 상태 (불완전 화면)", desc: "로딩 표시만 먼저 꺼지고 데이터는 아직 들어오지 않은 것처럼, 여러 state가 따로 놀아 잠깐 어색하게 보이는 상태입니다." },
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
      "같은 코드 흐름 안에서 setState를 3번 호출하든 10번 호출하든, 화면은 딱 한 번만 다시 그려지니 마음 놓고 상태를 나누어 써도 됩니다.",
      "flushSync는 성능 최적화를 건너뛰는 기능이라 남용하면 화면이 느려집니다. 메시지를 추가하자마자 바로 스크롤을 맨 아래로 내려야 하는 특수한 경우에만 쓰세요.",
      "묶여서 처리되더라도 호출한 순서는 그대로 지켜집니다. 직전 값을 바탕으로 여러 번 더하려면 setCount(c => c + 1)처럼 함수 형태로 넘겨야 안전합니다.",
    ],
    qa: [
      { q: "React 18의 자동 배칭이 예전 버전과 무엇이 다른가요?", a: "React 17까지는 클릭 같은 기본 이벤트 안의 setState만 묶어 주고, fetch 응답 후나 setTimeout 안에서는 호출할 때마다 화면을 다시 그렸습니다. React 18에서는 createRoot를 쓰면 어떤 비동기 코드 안에서도 여러 setState를 자동으로 묶어 딱 한 번만 다시 그리므로 깜빡임이 줄고 성능이 좋아집니다." },
    ],
    related: ["state와 이벤트 처리", "Transition", "useState"],
  },

  Transition: {
    summary: "Transition(전환)은 React에게 \"이 화면 업데이트는 지금 당장 급하지 않으니 천천히 그려도 돼\"라고 알려 주는 기능입니다. 무거운 목록을 그리는 도중에도 사용자가 글자를 치거나 버튼을 누르면, 하던 일을 잠깐 멈추고 급한 입력부터 바로 반응해 줍니다.",
    level: "심화",
    tags: ["React 18", "동시성", "성능"],
    updated: "2026-12-10",
    analogy: "병원 응급실과 같습니다. 검색창에 글자가 바로바로 찍히는 건 위급한 \"응급 환자\"이고, 아래쪽 검색 결과 2만 줄을 새로 그리는 건 \"정기 검진\"입니다. startTransition은 \"이건 정기 검진이에요\"라고 표를 붙여 두어, 글자 입력(응급 환자)이 들어오면 검진을 잠깐 미루고 응급 환자부터 먼저 보게 하는 규칙입니다.",
    why: "검색창에 한 글자 칠 때마다 아래 목록 수만 개를 다시 걸러서 그리면, 타자를 칠 때 화면이 뚝뚝 끊기며 글자가 한참 뒤에 뜹니다. 기존에는 입력이 멈출 때까지 기다리는 디바운스(Debounce)를 썼지만 반응이 굼떠 보였습니다. Transition은 입력창은 즉시 보여 주면서 무거운 결과만 뒤로 미루고, 새 글자가 오면 쓸모없어진 이전 계산을 버려 훨씬 쾌적합니다.",
    flow: [
      { title: "급한 일 먼저 처리", desc: "setQuery(value)처럼 입력창 글자를 바꾸는 급한 업데이트는 즉시 화면에 반영합니다." },
      { title: "급하지 않은 일 표시", desc: "startTransition(() => setFilter(value))로 무거운 결과 목록 업데이트에 낮은 우선순위를 줍니다." },
      { title: "틈틈이 뒤에서 계산", desc: "React가 남는 시간마다 조금씩 결과 목록을 계산하면서, 중간중간 새 입력이 없는지 살핍니다." },
      { title: "새 입력 오면 버리고 재시작", desc: "계산 도중 사용자가 다음 글자를 치면, 옛날 값으로 그리던 작업은 버리고 최신 글자로 다시 시작합니다." },
      { title: "완성되면 화면 교체", desc: "무거운 화면 계산이 끝나면 한 번에 보여 줍니다. 기다리는 동안은 isPending이 true가 됩니다." },
    ],
    flowNote: "Transition이 무거운 계산 자체를 마법처럼 빠르게 만들어 주는 것은 아닙니다. 다만 그 무거운 작업이 사용자의 타이핑이나 클릭을 막지 못하게 뒤로 양보시켜 줄 뿐입니다. 목록 자체가 너무 느리면 memo나 가상 스크롤도 함께 써야 합니다.",
    concepts: [
      { term: "useTransition", desc: "[isPending, startTransition]을 돌려주는 훅입니다. 아직 뒤에서 그리는 중일 때 로딩 흐림 효과 등을 보여 주고 싶을 때 씁니다." },
      { term: "startTransition", desc: "isPending 표시가 필요 없거나, 컴포넌트 함수 바깥(라우터 등)에서 급하지 않은 업데이트를 감쌀 때 쓰는 함수입니다." },
      { term: "중단 가능한 렌더", desc: "Fiber 구조 덕분에 급하지 않은 화면을 그리다가도 중간에 멈추고 버릴 수 있는 성질입니다." },
      { term: "Suspense와의 조화", desc: "탭을 전환할 때 Transition으로 감싸 두면, 새 탭이 준비될 때까지 갑자기 화면 전체가 로딩 스피너로 덮이지 않고 기존 화면을 유지해 줍니다." },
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
      "입력창의 value처럼 사용자가 즉각 반응을 기대하는 상태는 절대 startTransition 안에 넣지 마세요. 오히려 타이핑이 밀려 버립니다.",
      "상태를 직접 바꾸는 쪽이 아니라, 부모에게서 값만 전달받아 무겁게 그리는 쪽이라면 useDeferredValue를 쓰는 편이 더 간단합니다.",
      "React 19에서는 startTransition 안에 서버 요청 같은 비동기(async) 함수를 직접 넣는 Actions 기능으로 확장되었습니다.",
    ],
    qa: [
      { q: "useTransition은 디바운스(Debounce)와 뭐가 다른가요?", a: "디바운스는 사용자가 타자를 멈출 때까지 무조건 정해진 시간(예: 0.3초)을 기다렸다가 시작하므로, 컴퓨터가 아무리 빨라도 반응이 늦어집니다. 반면 Transition은 기다리지 않고 즉시 시작하되 낮은 우선순위로 처리하고, 새 입력이 오면 중간 작업을 버리기 때문에 기기 성능이 좋을수록 지연 없이 바로 반영됩니다." },
    ],
    related: ["useDeferredValue", "Suspense", "Actions"],
  },

  Suspense: {
    summary: "Suspense는 자식 컴포넌트가 아직 데이터를 불러오거나 코드를 내려받는 중이라 준비되지 않았을 때, 대신 보여 줄 로딩 화면(fallback)을 바깥에서 깔끔하게 지정해 주는 울타리입니다. 컴포넌트마다 if (loading) 코드를 적지 않아도 로딩 화면을 한곳에서 관리할 수 있습니다.",
    level: "중급",
    tags: ["React", "Suspense", "비동기"],
    updated: "2026-12-10",
    analogy: "연극 무대의 커튼과 같습니다. 무대 뒤에서 배우와 소품(자식 컴포넌트)을 준비하는 동안에는 커튼(Suspense)을 내려서 \"잠시만 기다려 주세요\"라는 안내 문구(fallback)를 보여 주고, 준비가 다 끝나면 커튼을 걷어 본 공연을 보여 줍니다. 무대 전체에 커튼을 칠지, 왼쪽 소품 구역에만 칠지는 연출가가 정하면 됩니다.",
    why: "컴포넌트마다 각자 loading 상태를 만들어 스피너를 띄우면, 화면 여기저기서 로딩 아이콘이 제각각 깜빡거려 정신이 없습니다. 또한 부모가 로딩을 끝내야 자식이 데이터를 요청하는 답답한 순서 꼬임도 자주 생깁니다. Suspense를 쓰면 \"이 구역이 다 준비될 때까지 이 로딩 화면을 보여 줘\"라고 선언적으로 UX를 설계할 수 있습니다.",
    flow: [
      { title: "울타리(경계) 감싸기", desc: "<Suspense fallback={<Spinner />}><Comments /></Suspense>처럼 로딩 처리를 묶고 싶은 영역을 감쌉니다." },
      { title: "아직 준비 안 됨 알림", desc: "자식이 지연 로딩(lazy) 중이거나 use(promise)로 데이터를 기다리고 있으면, 아직 못 그린다고 신호(Promise를 throw)를 보냅니다." },
      { title: "대체 화면(fallback) 표시", desc: "가장 가까이에 있는 Suspense 울타리가 이 신호를 잡아서 대신 fallback 로딩 화면을 보여 줍니다." },
      { title: "준비 완료 후 재시도", desc: "코드나 데이터가 다 도착하면, React가 자동으로 해당 자식 컴포넌트를 다시 그려 봅니다." },
      { title: "본 화면 공개", desc: "이제 에러 없이 그려지면 로딩 화면을 걷어 내고 실제 완성된 내용을 화면에 보여 줍니다." },
    ],
    flowNote: "Suspense는 컴포넌트 안에서 useEffect로 직접 fetch하는 일반적인 코드는 감지하지 못합니다. React.lazy, React 19의 use(), 또는 TanStack Query나 Next.js처럼 Suspense를 공식 지원하는 도구와 함께 써야 동작합니다.",
    concepts: [
      { term: "fallback (대체 화면)", desc: "자식이 준비되는 동안 화면이 텅 비어 보이지 않도록 대신 띄워 두는 로딩 스피너나 스켈레톤(뼈대) UI입니다." },
      { term: "React.lazy", desc: "당장 첫 화면에 필요 없는 무거운 컴포넌트 코드를 따로 쪼개 놓았다가, 실제로 화면에 나올 때 내려받게 해 주는 기능입니다." },
      { term: "중첩 경계", desc: "바깥쪽 Suspense는 전체 페이지 뼈대를, 안쪽 Suspense는 댓글이나 차트 같은 부분 로딩을 각각 다르게 보여 주는 배치 방식입니다." },
      { term: "스트리밍 SSR", desc: "서버가 페이지 전체 데이터를 기다리지 않고, 먼저 준비된 본문 HTML부터 브라우저로 보내 준 뒤 늦게 끝나는 댓글 등은 나중에 채워 보내는 방식입니다." },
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
      "Suspense를 어디에 감싸느냐가 곧 사용자 경험(UX) 설계입니다. 한꺼번에 같이 뜨는 게 자연스러운 요소들은 하나의 Suspense로 묶으세요.",
      "로딩 중 네트워크 에러가 났을 때는 Suspense가 아니라 에러 바운더리(Error Boundary)가 잡아 주므로, 보통 둘을 짝지어 감쌉니다.",
      "이미 잘 보이던 화면이 상태 변경 때문에 갑자기 로딩 스피너로 바뀌어 버린다면, 그 업데이트를 Transition으로 감싸서 방지할 수 있습니다.",
    ],
    qa: [
      { q: "Suspense는 자식이 로딩 중인 걸 어떻게 알아채나요?", a: "자식 컴포넌트가 아직 데이터나 코드가 준비되지 않았을 때, 진행 중인 비동기 작업(Promise)을 던져(throw) 잠깐 멈춥니다. 그러면 React가 이를 받아 가장 가까운 Suspense의 fallback을 대신 보여 주고, 작업이 끝났다는 알림이 오면 자식을 다시 그립니다." },
    ],
    related: ["use()", "에러 바운더리", "스트리밍"],
  },

  "DOM과 CSSOM": {
    summary: "브라우저는 HTML 글자를 읽어 화면 뼈대(DOM)를 만들고, CSS를 읽어 꾸미기 규칙(CSSOM)을 만든 뒤, 두 개를 합쳐 실제로 화면에 그릴 요소들만 추린 렌더 트리를 만듭니다. 이 과정에서 CSS는 화면 그리기를 기다리게 만들고, 일반 <script> 태그는 HTML 읽기 자체를 멈추게 합니다.",
    level: "중급",
    tags: ["브라우저", "렌더링"],
    updated: "2026-12-10",
    analogy: "방 인테리어에 비유하자면, DOM은 \"방에 놓을 가구 목록(책상, 의자, 침대)\"이고 CSSOM은 \"가구별 색상과 치수 설명서\"입니다. 목록과 설명서를 합쳐서 창고에 넣을 가구(display: none)를 빼고 나면 \"실제로 방에 배치할 가구 목록\"(렌더 트리)이 나옵니다. 그제야 줄자로 위치를 재고(레이아웃) 페인트칠(페인트)을 시작할 수 있습니다.",
    why: "웹사이트 첫 화면이 하얗게 오래 멈춰 있는 원인의 대부분은 HTML을 읽는 도중 CSS나 무거운 자바스크립트 파일이 길을 막기 때문입니다. React로 만든 앱도 결국 브라우저가 이 순서를 거쳐 화면을 띄우므로, CSS와 JS 파일을 어디에 어떻게 넣느냐가 첫 로딩 속도를 결정합니다.",
    flow: [
      { title: "HTML 읽어 DOM 만들기", desc: "서버에서 받은 HTML 글자를 위에서부터 차례로 해석해 태그들의 가족 관계도(DOM 트리)를 만듭니다." },
      { title: "CSS 읽어 CSSOM 만들기", desc: "CSS 파일이나 <style>을 읽어 스타일 규칙표(CSSOM 트리)를 만듭니다. 디자인이 엉키지 않게 이게 다 완성될 때까지 화면을 그리지 않고 기다립니다." },
      { title: "script 만나면 멈춤", desc: "중간에 일반 <script>를 만나면 HTML 읽기를 딱 멈추고 JS를 받아 실행한 뒤에야 다음 줄을 읽습니다. defer나 async를 붙이면 멈추지 않습니다." },
      { title: "렌더 트리 합치기", desc: "DOM과 CSSOM을 합쳐 실제로 화면에 보일 요소만 남깁니다. display: none 요소는 여기서 빠집니다." },
      { title: "위치 계산 후 칠하기", desc: "요소들의 크기와 위치를 계산(레이아웃)한 뒤 실제 픽셀로 화면에 그려 줍니다(페인트)." },
    ],
    flowNote: "CSS는 화면 그리기(렌더링)를 막고, 일반 <script>는 HTML 읽기(파싱)까지 막습니다. 그래서 CSS는 <head> 안에 넣어 최대한 빨리 받게 하고, JS는 defer나 type=\"module\"을 써서 HTML을 다 읽은 뒤 실행되게 합니다.",
    concepts: [
      { term: "DOM (문서 객체 모델)", desc: "HTML 태그들을 자바스크립트가 읽고 바꿀 수 있도록 나무(트리) 모양의 객체로 만들어 둔 구조입니다." },
      { term: "CSSOM (CSS 객체 모델)", desc: "CSS 스타일 규칙들을 DOM처럼 나무 모양으로 정리해 둔 스타일 지도입니다." },
      { term: "defer / async", desc: "HTML 읽기를 막지 않고 스크립트를 받게 해 줍니다. defer는 HTML을 다 읽은 뒤 순서대로 실행하고, async는 다운이 끝나는 즉시 순서 상관없이 실행합니다." },
      { term: "Critical Rendering Path (핵심 렌더링 경로)", desc: "브라우저가 HTML·CSS·JS를 받아 화면에 첫 픽셀을 찍기까지 반드시 거쳐야 하는 일련의 단계입니다." },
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
      "CSS는 <head>에 두고 불필요하게 크지 않게 유지하며, <script>에는 defer, type=\"module\", 또는 async를 붙여 HTML 해석을 가로막지 않게 하세요.",
      "기본 React 앱(CSR, 클라이언트 렌더링)은 JS 파일이 다 내려와 실행되기 전까지는 빈 <div id=\"root\">만 보입니다. 첫 화면이 바로 떠야 하는 서비스라면 서버에서 미리 HTML을 그려 주는 SSR/SSG를 고려하세요.",
      "display: none은 아예 화면 공간도 차지하지 않아 렌더 트리에서 빠지지만, visibility: hidden은 투명하게만 보일 뿐 자리는 차지하므로 렌더 트리에 남습니다.",
    ],
    qa: [
      { q: "브라우저가 HTML과 CSS를 받아서 화면을 그리는 순서를 쉽게 설명해 주세요.", a: "먼저 HTML을 읽어 요소들의 뼈대(DOM)를 만들고, CSS를 읽어 스타일 규칙(CSSOM)을 만듭니다. 그다음 둘을 합쳐 화면에 실제로 보일 요소만 추린 렌더 트리를 만든 뒤, 각 요소의 위치와 크기를 계산(레이아웃)하고 색과 글자를 칠해(페인트) 여러 겹을 합쳐(컴포지트) 화면에 띄웁니다." },
    ],
    related: ["레이아웃과 페인트", "리플로우를 부르는 코드", "Web Vitals"],
  },

  "레이아웃과 페인트": {
    summary: "브라우저가 화면을 그릴 때, 레이아웃(리플로우)은 상자들의 위치와 크기를 재는 단계이고, 페인트는 그 안에 색·글자·그림자를 칠하는 단계며, 컴포지트는 투명 필름처럼 나뉜 층을 합치는 단계입니다. 애니메이션을 줄 때 transform과 opacity는 마지막 합치기 단계만 다시 하므로 가장 부드럽고 빠릅니다.",
    level: "중급",
    tags: ["브라우저", "성능", "애니메이션"],
    updated: "2026-12-10",
    analogy: "방 꾸미기에 비유하면, 레이아웃은 방 안의 벽과 가구 위치를 줄자로 다시 재는 \"측량\", 페인트는 벽지를 새로 바르고 칠하는 \"도배\", 컴포지트는 이미 그려진 투명 필름 여러 장을 겹쳐서 위치만 살짝 옮기는 \"필름 겹치기\"입니다. 필름을 옆으로 미는 것(transform)은 줄자로 다시 잴 필요도, 도배를 다시 할 필요도 없어 1초에 60번씩 움직여도 전혀 버겁지 않습니다.",
    why: "요소를 움직이려고 width나 left, top 값을 계속 바꾸면 매 프레임마다 주변 가구 위치까지 전부 다시 계산하고 색칠하느라 1초에 60프레임(한 장당 약 16ms)을 못 맞춰 화면이 뚝뚝 끊깁니다. 어떤 CSS 속성이 어느 단계부터 다시 돌리는지 알면, 똑같은 움직임도 훨씬 부드럽게 만들 수 있습니다.",
    flow: [
      { title: "1. Style (스타일 계산)", desc: "각 요소에 어떤 CSS 규칙이 적용되는지 최종 색과 크기를 확정합니다." },
      { title: "2. Layout (위치·크기 계산)", desc: "요소들이 화면 어디에 얼마나 크게 놓일지 계산합니다. 하나가 커지면 옆과 아래 요소들도 줄줄이 다시 계산해야 해서 무겁습니다." },
      { title: "3. Paint (픽셀 칠하기)", desc: "계산된 영역에 배경색, 글자, 테두리, 그림자 등을 실제 그림으로 그립니다." },
      { title: "4. Composite (레이어 합치기)", desc: "그래픽 카드(GPU)가 그려진 층들을 합쳐 최종 화면을 만듭니다. transform과 opacity 변경은 이 단계만 다시 합니다." },
    ],
    flowNote: "속성별 부담 정도: width·height·top·margin·font-size를 바꾸면 2번(Layout)부터 전부 다시 합니다. color·background·box-shadow는 3번(Paint)부터 다시 합니다. transform·opacity는 4번(Composite)만 다시 해서 가장 가볍습니다.",
    concepts: [
      { term: "리플로우 (Reflow / Layout)", desc: "요소의 크기나 위치가 변해 화면 전체나 일부의 배치를 처음부터 다시 계산하는 무거운 작업입니다." },
      { term: "리페인트 (Repaint)", desc: "크기나 위치는 그대로인데 글자색이나 배경색 등 겉모습만 바뀌어 다시 칠하는 작업입니다." },
      { term: "컴포지터 레이어", desc: "움직임이 많은 요소를 브라우저가 별도의 투명 필름(층)으로 분리해 그래픽 카드(GPU)가 빠르게 옮길 수 있게 한 것입니다." },
      { term: "will-change", desc: "브라우저에게 \"이 요소는 곧 움직일 테니 미리 별도 필름으로 분리해 둬\"라고 힌트를 주는 CSS 속성입니다. 메모리를 많이 쓰므로 꼭 필요한 곳에만 씁니다." },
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
      "부드러운 애니메이션이나 이동 효과는 left나 width 대신 transform과 opacity로 만드세요.",
      "애니메이션이 끊긴다면 Chrome 개발자 도구의 Performance(성능) 탭을 녹화해 보라색(Layout)·초록색(Paint) 막대가 길게 뜨는지 확인하세요.",
      "will-change는 모든 요소에 붙이면 오히려 그래픽 메모리가 부족해져 느려지니, 실제로 움직이는 서랍이나 모달 같은 요소에만 씁니다.",
    ],
    qa: [
      { q: "리플로우(레이아웃)와 리페인트의 차이가 뭔가요?", a: "리플로우는 요소의 크기나 위치가 달라져서 주변 요소들까지 배치를 다시 계산하는 것이고, 리페인트는 배치는 그대로인 채 색상이나 그림자처럼 겉에 칠해진 모습만 다시 그리는 것입니다. 리플로우가 일어나면 위치가 바뀌었으니 색칠(리페인트)도 다시 해야 해서 훨씬 비싼 작업입니다." },
    ],
    related: ["DOM과 CSSOM", "리플로우를 부르는 코드", "Web Vitals"],
  },

  "리플로우를 부르는 코드": {
    summary: "자바스크립트로 요소의 크기를 바꾼 직후에 offsetHeight나 getBoundingClientRect() 같은 크기·위치 값을 읽어 오면, 브라우저는 정확한 최신 숫자를 알려 주기 위해 기다리지 않고 그 자리에서 즉시 레이아웃을 다시 계산합니다. 이렇게 \"바꾸고 바로 읽고\"를 반복문 안에서 돌리면 화면이 크게 버벅이는 레이아웃 스래싱(Layout Thrashing)이 발생합니다.",
    level: "심화",
    tags: ["브라우저", "성능"],
    updated: "2026-12-10",
    analogy: "방 안의 가구를 10개 옮겨야 하는데, 가구 하나를 밀어 놓고는 바로 줄자를 꺼내 방 전체 길이를 다시 재고(읽기), 또 다음 가구 하나 밀고 다시 줄자로 재는(쓰기·읽기 반복) 꼴입니다. 먼저 가구 위치를 다 재 놓은 뒤 한꺼번에 옮기거나, 다 옮기고 나서 마지막에 딱 한 번만 재면 훨씬 빠릅니다.",
    why: "원래 브라우저는 똑똑해서 자바스크립트로 스타일을 여러 번 바꿔도 바로 계산하지 않고 모아 두었다가 프레임이 끝날 때 딱 한 번만 레이아웃을 계산합니다. 그런데 스타일을 바꾼 바로 다음 줄에서 크기나 위치를 물어보면 브라우저가 그 최적화를 포기하고 즉시 계산해 버립니다. 카드 100개짜리 목록에서 이 실수를 하면 1프레임 안에 레이아웃 계산을 100번 하게 됩니다.",
    flow: [
      { title: "스타일 쓰기 (변경)", desc: "el.style.width = \"100px\"처럼 크기를 바꾸면 브라우저는 \"나중에 레이아웃 다시 계산해야지\"라고 표시만 해 둡니다." },
      { title: "레이아웃 값 읽기", desc: "바로 다음 줄에서 el.offsetHeight를 읽으면 최신 값을 구해야 하므로 브라우저는 즉시 강제 레이아웃 계산을 실행합니다." },
      { title: "반복문에서 악순환", desc: "이 쓰기와 읽기가 for문 안에서 번갈아 실행되면 요소 개수만큼 강제 레이아웃이 반복됩니다." },
      { title: "읽기와 쓰기 분리로 해결", desc: "모든 요소의 크기를 먼저 다 읽어 배열에 저장해 둔 다음, 스타일 변경(쓰기)을 한꺼번에 모아서 처리합니다." },
    ],
    flowNote: "React에서는 보통 화면을 그리는 도중 DOM에 직접 접근하지 않기 때문에 이 문제가 덜 생기지만, useLayoutEffect, 스크롤 이벤트 핸들러, 외부 차트·애니메이션 라이브러리 안에서는 여전히 자주 발생합니다.",
    concepts: [
      { term: "강제 동기 레이아웃", desc: "원래 나중에 한 번에 계산하려던 레이아웃을, 자바스크립트가 크기·위치 값을 물어보는 바람에 당장 그 자리에서 강제로 계산하게 만드는 현상입니다." },
      { term: "레이아웃 스래싱", desc: "스타일 쓰기와 레이아웃 값 읽기를 번갈아 반복해 강제 레이아웃 계산이 쉴 새 없이 연쇄적으로 터지는 성능 문제입니다." },
      { term: "requestAnimationFrame", desc: "브라우저가 다음 화면을 그리기 직전 타이밍에 맞춰 코드를 실행해 주는 함수로, 화면 수정 작업을 한데 모을 때 유용합니다." },
      { term: "ResizeObserver", desc: "요소 크기가 바뀌었는지 계속 물어보지(폴링) 않아도, 크기가 바뀔 때만 브라우저가 알아서 알려 주는 편리한 도구입니다." },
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
      "같은 반복문 안에서 크기·위치 읽기와 스타일 수정 쓰기를 절대 섞지 말고, 읽기를 모두 끝낸 뒤 쓰기를 모아서 하세요.",
      "스크롤 위치나 요소가 화면에 들어왔는지 확인할 때는 scroll 이벤트마다 getBoundingClientRect()를 부르지 말고 IntersectionObserver를 사용하세요.",
      "개발자 도구의 Performance 탭에서 빨간 삼각형과 함께 \"Forced reflow(강제 리플로우)\" 경고가 계속 뜬다면 이 문제를 의심해 보세요.",
    ],
    qa: [
      { q: "레이아웃 스래싱이 뭔가요? 어떻게 피할 수 있죠?", a: "요소의 스타일을 바꾼 직후에 offsetHeight나 getBoundingClientRect() 같은 크기·위치 값을 읽어 오는 동작을 반복해, 브라우저가 매번 레이아웃 계산을 강제로 다시 하게 만드는 현상입니다. 이를 피하려면 먼저 필요한 크기 값들을 한꺼번에 다 읽어 둔 뒤 스타일 수정을 몰아서 하거나, ResizeObserver·IntersectionObserver 같은 브라우저 관찰 기능을 활용하면 됩니다." },
    ],
    related: ["레이아웃과 페인트", "가상 스크롤", "useRef"],
  },
};
