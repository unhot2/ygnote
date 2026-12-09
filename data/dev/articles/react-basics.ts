import type { Article } from "../types";

/** React 탭: React 기초 (개념·화면 그리기·웹 기초·프로젝트 시작) */
export const REACT_BASICS_ARTICLES: Record<string, Article> = {
  "React란 무엇인가": {
    summary: "React는 화면을 컴포넌트 단위로 나누고, 상태(state)가 바뀌면 React가 알아서 화면을 다시 그려 주는 UI 라이브러리다. 개발자는 \"어떻게 바꿀지\"가 아니라 \"지금 상태에서 화면이 어떻게 보여야 하는지\"만 선언한다.",
    level: "기초",
    tags: ["React", "기초"],
    updated: "2026-12-10",
    analogy:
      "직접 DOM을 다루는 방식은 화가에게 \"여기 지우고, 저기 빨간 점 찍고\"를 하나하나 지시하는 것이다. React는 \"지금 장면은 이렇다\"라는 설계도를 넘기면, 화가(React)가 이전 그림과 비교해서 바뀐 부분만 고쳐 그린다.",
    why: "화면이 복잡해질수록 \"버튼을 누르면 이 요소를 숨기고, 저 숫자를 바꾸고…\" 하는 명령형 코드는 상태와 화면이 어긋나는 버그를 만든다. React는 상태 → 화면을 함수 하나로 표현하게 해서 이 불일치를 구조적으로 없앤다.",
    flow: [
      { title: "컴포넌트 작성", desc: "화면 조각을 함수로 만들고 JSX로 무엇을 그릴지 반환한다." },
      { title: "상태 정의", desc: "useState로 바뀔 수 있는 값을 선언한다." },
      { title: "이벤트 발생", desc: "사용자가 클릭하면 setState로 새 상태를 요청한다." },
      { title: "다시 렌더", desc: "React가 컴포넌트 함수를 다시 호출해 새 JSX를 얻는다." },
      { title: "비교 후 반영", desc: "이전 결과와 비교해 실제 DOM에는 바뀐 부분만 적용한다." },
    ],
    flowNote: "React는 라이브러리라서 라우팅, 데이터 요청, 빌드는 직접 고르거나 Next.js 같은 프레임워크를 쓴다.",
    concepts: [
      { term: "선언형 UI", desc: "결과 모습을 기술하면 변경 과정은 도구가 처리하는 방식." },
      { term: "컴포넌트", desc: "UI와 로직을 묶은 재사용 단위. 대문자로 시작하는 함수." },
      { term: "단방향 데이터 흐름", desc: "데이터는 부모 → 자식(props)으로만 흐른다." },
      { term: "Virtual DOM", desc: "실제 DOM 대신 비교에 쓰는 가벼운 JS 객체 트리." },
    ],
    code: [
      {
        file: "Counter.tsx",
        lang: "TypeScript",
        code: `// 명령형(바닐라 JS): 상태와 화면을 직접 맞춰야 한다
// let count = 0;
// button.onclick = () => { count++; label.textContent = String(count); };

// 선언형(React): 상태만 바꾸면 화면은 따라온다
import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>현재 값: {count}</p>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </div>
  );
}`,
      },
    ],
    points: [
      "UI = f(state). 같은 state면 항상 같은 화면이 나와야 한다.",
      "DOM을 직접 건드리지 않는다. 꼭 필요하면 useRef로 접근한다.",
      "React는 View만 담당한다. 라우터, 상태 관리, SSR은 별도 선택이다.",
    ],
    qa: [
      {
        q: "React를 쓰는 이유는?",
        a: "선언형으로 화면을 작성해 상태와 UI의 불일치를 줄이고, 컴포넌트로 재사용성을 높이며, 변경된 부분만 DOM에 반영해 개발 생산성과 유지보수성을 높이기 위해서입니다. 생태계가 커서 라우팅, 상태 관리, SSR 도구도 풍부합니다.",
      },
    ],
    related: ["JSX 문법", "컴포넌트와 props", "React 렌더링 과정"],
  },

  "JSX 문법": {
    summary: "JSX는 JavaScript 안에서 HTML처럼 생긴 문법으로 UI를 적는 방식이다. 빌드 시 React.createElement(또는 jsx()) 호출로 바뀌므로 결국 JS 객체이며, 중괄호 { } 안에는 JS 표현식을 넣을 수 있다.",
    level: "기초",
    tags: ["React", "JSX"],
    updated: "2026-12-10",
    analogy: "JSX는 HTML 모양의 주문서다. 주방(Babel·TS 컴파일러)에 들어가면 \"div 하나, 안에 p 하나\" 같은 객체 주문표로 다시 쓰인다.",
    why: "UI 구조와 그 UI를 만드는 로직을 한 파일에서 읽을 수 있게 한다. 다만 HTML과 미묘하게 달라서(className, 닫는 태그 필수 등) 처음에 오류가 자주 난다.",
    flow: [
      { title: "JSX 작성", desc: "<h1 className=\"title\">{name}</h1>" },
      { title: "컴파일", desc: "jsx(\"h1\", { className: \"title\", children: name })로 변환된다." },
      { title: "React Element", desc: "{ type: \"h1\", props: {...} } 형태의 객체가 만들어진다." },
      { title: "렌더", desc: "React가 이 객체 트리를 실제 DOM으로 만든다." },
    ],
    flowNote: "그래서 JSX는 값이다. 변수에 담고, 배열에 넣고, 함수에서 반환할 수 있다.",
    concepts: [
      { term: "표현식 삽입", desc: "{ } 안에는 값이 되는 식만 가능. if·for 문은 안 된다." },
      { term: "className", desc: "class는 JS 예약어라 className을 쓴다. for는 htmlFor." },
      { term: "Fragment", desc: "<>...</>로 감싸 불필요한 div 없이 여러 요소를 반환." },
      { term: "camelCase 속성", desc: "onClick, tabIndex, style={{ fontSize: 14 }}." },
    ],
    code: [
      {
        file: "Profile.tsx",
        lang: "TypeScript",
        code: `type Props = { name: string; tags: string[]; isAdmin: boolean };

export function Profile({ name, tags, isAdmin }: Props) {
  return (
    <>                                   {/* Fragment: 루트는 하나여야 한다 */}
      <h2 className="title">{name}님</h2>
      <label htmlFor="memo">메모</label>
      <input id="memo" />                {/* 닫는 슬래시 필수 */}
      <p style={{ color: "gray", fontSize: 14 }}>
        태그 {tags.length}개 · {isAdmin ? "관리자" : "일반"}
      </p>
    </>
  );
}

// 컴파일 결과(개념)
// jsx(Fragment, { children: [ jsx("h2", { className: "title", children: [name, "님"] }), ... ] })`,
      },
    ],
    points: [
      "반환 루트는 하나. 여러 개면 Fragment로 감싼다.",
      "{ } 안에는 표현식만. 조건은 삼항/&&, 반복은 map을 쓴다.",
      "JSX는 기본적으로 문자열을 이스케이프해서 XSS를 막는다. dangerouslySetInnerHTML은 최후의 수단이다.",
    ],
    qa: [
      { q: "JSX는 브라우저가 이해하나요?", a: "아닙니다. Babel이나 TypeScript, SWC 같은 컴파일러가 jsx() 함수 호출로 바꿔 준 뒤에야 브라우저에서 실행됩니다. 결과는 React Element라는 평범한 JS 객체입니다." },
    ],
    related: ["React란 무엇인가", "조건부 렌더링", "리스트 렌더링"],
  },

  "컴포넌트와 props": {
    summary: "컴포넌트는 props를 입력받아 JSX를 반환하는 함수다. props는 부모가 자식에게 내려주는 읽기 전용 값이며, 자식은 props를 바꾸지 않고 필요하면 부모가 준 콜백으로 변경을 요청한다.",
    level: "기초",
    tags: ["React", "컴포넌트"],
    updated: "2026-12-10",
    analogy: "컴포넌트는 붕어빵 틀, props는 틀에 넣는 재료(팥·슈크림)다. 같은 틀로 다른 재료를 넣으면 다른 붕어빵이 나오지만, 구워진 붕어빵이 재료를 거꾸로 바꾸지는 않는다.",
    why: "같은 모양의 버튼, 카드, 목록 항목을 복사·붙여넣기 하지 않고 하나의 컴포넌트에 props만 바꿔 재사용한다. 단방향 흐름이라 데이터가 어디서 왔는지 추적하기 쉽다.",
    flow: [
      { title: "부모가 전달", desc: "<Card title=\"공지\" onClose={handleClose} />" },
      { title: "자식이 수신", desc: "function Card({ title, onClose }) 로 구조 분해한다." },
      { title: "렌더", desc: "props 값으로 JSX를 만든다." },
      { title: "변경 요청", desc: "자식은 onClose()를 호출하고, 실제 상태 변경은 부모가 한다." },
      { title: "다시 전달", desc: "부모 state가 바뀌면 새 props로 자식이 다시 렌더된다." },
    ],
    flowNote: "\"상태는 위로, 이벤트는 콜백으로\"가 기본 패턴이다. 형제끼리 값을 공유하려면 공통 부모로 state를 끌어올린다.",
    concepts: [
      { term: "props", desc: "부모 → 자식 입력값. 읽기 전용." },
      { term: "children", desc: "태그 사이에 넣은 내용이 들어오는 특별한 prop." },
      { term: "상태 끌어올리기", desc: "여러 자식이 공유할 state를 공통 부모로 옮기는 것." },
      { term: "합성", desc: "상속 대신 컴포넌트를 조합(children, 슬롯 props)해 확장." },
    ],
    code: [
      {
        file: "Card.tsx",
        lang: "TypeScript",
        code: `import type { ReactNode } from "react";

type CardProps = {
  title: string;
  variant?: "info" | "warn";   // 선택 prop
  onClose?: () => void;          // 변경은 콜백으로 요청
  children: ReactNode;
};

export function Card({ title, variant = "info", onClose, children }: CardProps) {
  // props.title = "x";  // ❌ props는 읽기 전용
  return (
    <section className={variant === "warn" ? "card warn" : "card"}>
      <header>
        <h3>{title}</h3>
        {onClose && <button onClick={onClose}>닫기</button>}
      </header>
      {children}
    </section>
  );
}

// 사용하는 쪽 (부모)
// const [open, setOpen] = useState(true);
// {open && <Card title="공지" onClose={() => setOpen(false)}><p>점검 안내</p></Card>}`,
      },
    ],
    points: [
      "컴포넌트 이름은 대문자로 시작해야 HTML 태그와 구분된다.",
      "props를 직접 수정하지 않는다. 바꾸고 싶으면 부모의 setter를 콜백으로 받는다.",
      "props가 너무 깊게 여러 단계를 내려가면(prop drilling) Context나 합성을 고려한다.",
    ],
    qa: [
      { q: "props와 state의 차이는?", a: "props는 부모가 넘겨주는 읽기 전용 입력이고, state는 컴포넌트가 스스로 소유하며 setter로 바꾸는 값입니다. 둘 다 바뀌면 리렌더가 일어나지만, 값의 주인이 누구인지가 다릅니다." },
    ],
    related: ["state와 이벤트 처리", "Context", "로컬 vs 전역 상태"],
  },

  "state와 이벤트 처리": {
    summary: "state는 컴포넌트가 기억하는 값이고, setState로 바꾸면 React가 컴포넌트를 다시 렌더한다. 이벤트 핸들러에서 setState를 호출해도 값은 즉시 바뀌지 않고 다음 렌더에 반영된다.",
    level: "기초",
    tags: ["React", "state", "이벤트"],
    updated: "2026-12-10",
    analogy: "state는 렌더마다 찍는 스냅숏 사진이다. setState는 \"다음 사진은 이렇게 찍어 줘\"라는 요청이라, 지금 손에 든 사진(현재 렌더의 값)은 그대로다.",
    why: "일반 변수는 렌더가 끝나면 사라지고 바뀌어도 화면이 다시 그려지지 않는다. state만이 값을 보존하면서 화면 갱신을 일으킨다. 스냅숏 특성을 모르면 \"setCount 했는데 왜 console.log가 옛날 값이지?\" 같은 혼란이 생긴다.",
    flow: [
      { title: "선언", desc: "const [count, setCount] = useState(0)" },
      { title: "이벤트", desc: "onClick={handleClick}에 함수를 넘긴다(호출 결과가 아님)." },
      { title: "업데이트 요청", desc: "setCount(c => c + 1)로 큐에 넣는다." },
      { title: "배칭", desc: "같은 이벤트 안의 여러 setState는 한 번에 처리된다." },
      { title: "리렌더", desc: "새 값으로 컴포넌트 함수가 다시 실행된다." },
    ],
    flowNote: "이전 값 기반으로 여러 번 바꿀 때는 setCount(count + 1) 대신 함수형 업데이트 setCount(c => c + 1)를 쓴다.",
    concepts: [
      { term: "스냅숏", desc: "한 렌더 안에서 state 값은 고정이다." },
      { term: "함수형 업데이트", desc: "setX(prev => next). 최신 값을 기준으로 계산." },
      { term: "불변 업데이트", desc: "객체·배열은 복사본을 만들어 set한다." },
      { term: "합성 이벤트", desc: "React가 브라우저 이벤트를 감싼 SyntheticEvent." },
    ],
    code: [
      {
        file: "TodoInput.tsx",
        lang: "TypeScript",
        code: `import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  function addThree() {
    setCount(count + 1);
    setCount(count + 1);
    setCount(count + 1);
    console.log(count);          // 0 (스냅숏) → 결과도 1만 증가
  }
  function addThreeOk() {
    setCount(c => c + 1);
    setCount(c => c + 1);
    setCount(c => c + 1);        // 3 증가
  }
  return (
    <>
      <p>{count}</p>
      <button onClick={addThree}>잘못된 +3</button>
      <button onClick={addThreeOk}>+3</button>
      {/* onClick={addThree()} ❌ 렌더 중 바로 호출된다 */}
    </>
  );
}

export function Profile() {
  const [user, setUser] = useState({ name: "", tags: [] as string[] });
  // user.name = "YG"  ❌ 직접 변경은 리렌더가 안 일어난다
  const rename = (name: string) => setUser(prev => ({ ...prev, name }));
  const addTag = (t: string) => setUser(prev => ({ ...prev, tags: [...prev.tags, t] }));
  return <button onClick={() => { rename("YG"); addTag("dev"); }}>변경</button>;
}`,
      },
    ],
    points: [
      "핸들러는 함수 자체를 넘긴다: onClick={fn} 또는 onClick={() => fn(id)}.",
      "객체·배열 state는 전개 연산자로 새 값을 만들어 set한다.",
      "props나 다른 state로 계산할 수 있는 값은 state로 만들지 않는다(파생 값).",
    ],
    qa: [
      { q: "setState 직후 값을 읽으면 왜 이전 값인가요?", a: "state는 렌더 시점의 스냅숏이고 setState는 다음 렌더를 예약할 뿐이기 때문입니다. 새 값이 필요하면 계산한 값을 변수에 담아 쓰거나, 함수형 업데이트로 이전 값을 기준으로 계산합니다." },
    ],
    related: ["useState", "자동 배칭", "stale closure"],
  },

  "조건부 렌더링": {
    summary: "조건에 따라 다른 JSX를 보여 주는 방법이다. JSX 밖에서는 if/early return, JSX 안에서는 삼항 연산자와 && 를 쓴다. && 왼쪽에 숫자 0이 오면 0이 그대로 화면에 찍히는 함정이 있다.",
    level: "기초",
    tags: ["React", "JSX"],
    updated: "2026-12-10",
    analogy: "식당 메뉴판에서 \"품절이면 '품절' 스티커, 아니면 가격 표시\"처럼, 상태에 맞는 안내문을 골라 붙이는 것이다.",
    why: "로딩·에러·빈 목록·정상 상태처럼 화면은 거의 항상 여러 갈래를 가진다. 갈래를 명확히 나누지 않으면 로딩 중에 빈 목록 문구가 잠깐 보이는 식의 깜빡임이 생긴다.",
    flow: [
      { title: "예외 상태 먼저", desc: "if (loading) return <Spinner />; if (error) return <Error />;" },
      { title: "둘 중 하나", desc: "{isLogin ? <Logout /> : <Login />}" },
      { title: "있을 때만", desc: "{hasNew && <Badge />} (불리언 보장)" },
      { title: "여러 갈래", desc: "객체 맵이나 switch로 컴포넌트를 고른다." },
    ],
    flowNote: "null, undefined, false, true는 아무것도 그리지 않지만 0과 NaN은 그대로 출력된다.",
    concepts: [
      { term: "early return", desc: "특수 상태를 함수 앞쪽에서 먼저 반환해 본문을 단순하게." },
      { term: "삼항 연산자", desc: "조건 ? A : B. 두 갈래일 때." },
      { term: "단락 평가 &&", desc: "왼쪽이 falsy면 왼쪽 값을 그대로 반환." },
      { term: "null 반환", desc: "컴포넌트가 아무것도 그리지 않게 한다." },
    ],
    code: [
      {
        file: "OrderList.tsx",
        lang: "TypeScript",
        code: `type Props = { loading: boolean; error?: string; orders: { id: number; name: string }[] };

export function OrderList({ loading, error, orders }: Props) {
  if (loading) return <p>불러오는 중…</p>;     // early return
  if (error) return <p role="alert">{error}</p>;
  if (orders.length === 0) return <p>주문이 없습니다.</p>;

  return (
    <>
      {/* ❌ orders.length && ... 는 0일 때 "0"이 찍힌다 */}
      {orders.length > 0 && <h3>총 {orders.length}건</h3>}
      <ul>{orders.map(o => <li key={o.id}>{o.name}</li>)}</ul>
    </>
  );
}

// 여러 갈래는 맵으로
const STATUS_VIEW = {
  ready: <span>준비</span>,
  shipping: <span>배송 중</span>,
  done: <span>완료</span>,
} as const;
export const Status = ({ s }: { s: keyof typeof STATUS_VIEW }) => STATUS_VIEW[s];`,
      },
    ],
    points: [
      "&& 왼쪽은 반드시 불리언으로: count > 0 &&, !!value &&.",
      "중첩 삼항은 읽기 어렵다. 갈래가 3개 이상이면 early return이나 맵으로.",
      "조건에 따라 컴포넌트를 아예 빼면 내부 state가 초기화된다. 숨기기만 하려면 CSS(hidden)를 쓴다.",
    ],
    qa: [
      { q: "조건부로 숨길 때 state가 사라지는 이유는?", a: "조건이 false가 되면 해당 컴포넌트가 트리에서 언마운트되어 state도 함께 버려지기 때문입니다. 값을 유지하려면 state를 부모로 올리거나 CSS로 보이지만 않게 처리합니다." },
    ],
    related: ["JSX 문법", "리스트 렌더링", "재조정과 key"],
  },

  "리스트 렌더링": {
    summary: "배열을 map으로 JSX 배열로 바꿔 목록을 그린다. 각 항목에는 형제 사이에서 고유하고 변하지 않는 key를 줘야 React가 추가·삭제·이동을 올바르게 추적한다.",
    level: "기초",
    tags: ["React", "key"],
    updated: "2026-12-10",
    analogy: "key는 학생 번호다. 자리(인덱스)를 바꿔 앉아도 번호로 누가 누군지 알 수 있다. 자리 번호로 부르면 자리가 바뀔 때 엉뚱한 학생에게 숙제를 돌려주게 된다.",
    why: "key가 없거나 인덱스면 중간에 항목을 넣거나 정렬할 때 입력값·체크 상태가 다른 줄로 옮겨 가는 버그가 생긴다. 성능 문제가 아니라 정확성 문제다.",
    flow: [
      { title: "데이터 준비", desc: "서버에서 받은 배열을 그대로 또는 filter/sort로 가공한다." },
      { title: "map", desc: "items.map(item => <Row key={item.id} item={item} />)" },
      { title: "key 비교", desc: "다음 렌더에 React가 key로 이전 항목과 짝을 맞춘다." },
      { title: "최소 변경", desc: "같은 key는 재사용, 새 key는 생성, 사라진 key는 제거." },
    ],
    flowNote: "key는 props로 전달되지 않는다. 자식에서 id가 필요하면 별도 prop으로 넘긴다.",
    concepts: [
      { term: "key", desc: "형제 사이에서 항목을 식별하는 값. DB id가 가장 좋다." },
      { term: "인덱스 key", desc: "순서가 절대 안 바뀌는 정적 목록에서만 허용." },
      { term: "불변 정렬", desc: "sort는 원본을 바꾸므로 toSorted() 또는 [...arr].sort()." },
      { term: "Fragment key", desc: "<Fragment key={id}>로 여러 요소 묶음에 key 부여." },
    ],
    code: [
      {
        file: "TodoList.tsx",
        lang: "TypeScript",
        code: `import { Fragment, useState } from "react";

type Todo = { id: string; text: string; done: boolean };

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);

  const add = (text: string) =>
    setTodos(prev => [{ id: crypto.randomUUID(), text, done: false }, ...prev]);

  const toggle = (id: string) =>
    setTodos(prev => prev.map(t => (t.id === id ? { ...t, done: !t.done } : t)));

  const remove = (id: string) => setTodos(prev => prev.filter(t => t.id !== id));

  const sorted = todos.toSorted((a, b) => Number(a.done) - Number(b.done)); // 원본 보존

  return (
    <ul>
      {sorted.map(t => (
        <li key={t.id}>                              {/* ✅ 고유·불변 */}
          <input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} />
          {t.text}
          <button onClick={() => remove(t.id)}>삭제</button>
        </li>
      ))}
    </ul>
  );
}

// 여러 요소를 묶을 때
// {terms.map(t => <Fragment key={t.id}><dt>{t.term}</dt><dd>{t.desc}</dd></Fragment>)}`,
      },
    ],
    points: [
      "key는 렌더 중에 만들지 않는다(Math.random(), 매번 새 UUID ❌). 데이터 생성 시 부여한다.",
      "추가·삭제·정렬이 있는 목록에서 인덱스 key는 금지.",
      "배열 state는 map/filter/전개로 새 배열을 만든다. push/splice/sort 직접 호출 ❌.",
    ],
    qa: [
      { q: "key에 인덱스를 쓰면 어떤 문제가 생기나요?", a: "항목이 앞에 추가되거나 정렬되면 인덱스가 다른 데이터를 가리키게 되어, React가 엉뚱한 컴포넌트를 재사용합니다. 그 결과 input 값이나 체크 상태 같은 내부 state가 다른 줄에 붙는 버그가 생깁니다." },
    ],
    related: ["재조정과 key", "인덱스 key 문제", "조건부 렌더링"],
  },

  "폼 다루기": {
    summary: "React에서 입력은 state로 값을 쥐는 제어 컴포넌트와, DOM이 값을 쥐고 제출 시 읽는 비제어 컴포넌트로 다룬다. 실시간 검증이 필요하면 제어, 단순 제출이면 비제어(FormData)가 간단하다.",
    level: "기초",
    tags: ["React", "폼"],
    updated: "2026-12-10",
    analogy: "제어 컴포넌트는 모든 글자를 비서(state)가 받아 적고 다시 보여 주는 방식이고, 비제어 컴포넌트는 손님이 종이에 다 쓴 뒤 제출할 때 한 번에 걷어 가는 방식이다.",
    why: "입력값을 버튼 활성화, 실시간 에러 메시지, 자동 포맷(전화번호 하이픈)에 쓰려면 값이 state에 있어야 한다. 반대로 필드가 많은데 모두 state로 만들면 타이핑마다 폼 전체가 리렌더된다.",
    flow: [
      { title: "입력", desc: "사용자가 글자를 친다." },
      { title: "onChange", desc: "제어: setValue(e.target.value)로 state 갱신." },
      { title: "리렌더", desc: "value={value}로 화면이 state를 따라간다." },
      { title: "제출", desc: "onSubmit에서 e.preventDefault() 후 검증·전송." },
      { title: "결과 반영", desc: "성공 시 초기화, 실패 시 에러 표시." },
    ],
    flowNote: "value만 주고 onChange를 안 주면 입력이 막힌다(읽기 전용 경고). 비제어는 defaultValue를 쓴다.",
    concepts: [
      { term: "제어 컴포넌트", desc: "value + onChange. state가 단일 진실 공급원." },
      { term: "비제어 컴포넌트", desc: "defaultValue + ref 또는 FormData로 제출 시 읽기." },
      { term: "FormData", desc: "form 요소의 name 기준으로 값을 모아 주는 브라우저 API." },
      { term: "preventDefault", desc: "form 기본 동작(페이지 새로고침)을 막는다." },
    ],
    code: [
      {
        file: "SignupForm.tsx",
        lang: "TypeScript",
        code: `import { useState, type FormEvent } from "react";

// 1) 제어 컴포넌트: 실시간 검증
export function EmailField() {
  const [email, setEmail] = useState("");
  const invalid = email.length > 0 && !email.includes("@");   // 파생 값 (state 아님)
  return (
    <>
      <input value={email} onChange={e => setEmail(e.target.value)} aria-invalid={invalid} />
      {invalid && <small>이메일 형식이 아닙니다.</small>}
    </>
  );
}

// 2) 비제어 + FormData: 단순 제출
export function SignupForm() {
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    const res = await fetch("/api/signup", { method: "POST", body: JSON.stringify(data) });
    if (!res.ok) setError("가입에 실패했습니다.");
    else e.currentTarget.reset();
  }

  return (
    <form onSubmit={onSubmit}>
      <input name="name" defaultValue="" required />
      <select name="role" defaultValue="dev">
        <option value="dev">개발자</option>
        <option value="pm">기획자</option>
      </select>
      <label><input type="checkbox" name="agree" /> 약관 동의</label>
      <button>가입</button>
      {error && <p role="alert">{error}</p>}
    </form>
  );
}`,
      },
    ],
    points: [
      "checkbox는 value가 아니라 checked/onChange로 제어한다.",
      "필드가 많고 검증 규칙이 복잡하면 react-hook-form 같은 라이브러리를 쓴다.",
      "클라이언트 검증은 UX용이다. 서버에서 반드시 다시 검증한다.",
    ],
    qa: [
      { q: "제어 컴포넌트와 비제어 컴포넌트의 차이는?", a: "제어 컴포넌트는 입력값을 React state가 소유하고 value와 onChange로 동기화합니다. 비제어 컴포넌트는 DOM이 값을 소유하고 필요할 때 ref나 FormData로 읽습니다. 실시간 검증·포맷팅에는 제어, 단순 제출과 성능에는 비제어가 유리합니다." },
    ],
    related: ["state와 이벤트 처리", "폼 라이브러리(react-hook-form)", "Actions"],
  },

  "HTML 시맨틱 태그": {
    summary: "header, nav, main, article, section, aside, footer, button처럼 의미를 가진 태그를 쓰면 스크린 리더, 검색 엔진, 키보드 사용자가 화면 구조를 이해할 수 있다. div에 onClick을 다는 대신 button을 쓰는 것이 출발점이다.",
    level: "기초",
    tags: ["HTML", "접근성", "SEO"],
    updated: "2026-12-10",
    analogy: "div만 쓴 화면은 모든 방문에 \"방\"이라고만 적힌 집이다. 시맨틱 태그는 \"현관, 거실, 주방\" 문패를 붙여서 처음 온 사람(스크린 리더, 검색 봇)도 길을 찾게 한다.",
    why: "div 버튼은 키보드 Tab으로 포커스가 안 가고 Enter로 눌리지 않으며 스크린 리더가 버튼이라고 읽지 않는다. 시맨틱 태그는 이런 기능을 공짜로 준다. 검색 엔진도 main과 h1~h6 구조로 본문을 파악한다.",
    flow: [
      { title: "레이아웃 구분", desc: "header / nav / main / aside / footer로 큰 영역을 나눈다." },
      { title: "콘텐츠 단위", desc: "독립 글은 article, 주제 묶음은 section(제목 포함)." },
      { title: "제목 계층", desc: "h1은 페이지당 하나, 단계를 건너뛰지 않는다." },
      { title: "상호작용", desc: "동작은 button, 이동은 a(href), 입력은 label과 짝지은 input." },
    ],
    flowNote: "시맨틱 태그로 해결 안 될 때만 ARIA(role, aria-*)를 보조로 쓴다. \"ARIA를 안 쓰는 게 최선의 ARIA\"라는 말이 있다.",
    concepts: [
      { term: "랜드마크", desc: "header, nav, main 등. 스크린 리더가 영역 간 점프에 사용." },
      { term: "button vs a", desc: "페이지 이동은 a, 그 자리에서 동작은 button." },
      { term: "label", desc: "htmlFor로 input과 연결하면 클릭 영역 확대 + 읽기 지원." },
      { term: "alt", desc: "img 대체 텍스트. 장식용이면 alt=\"\"." },
    ],
    code: [
      {
        file: "Layout.tsx",
        lang: "TypeScript",
        code: `export function Layout() {
  return (
    <>
      <header>
        <nav aria-label="주요 메뉴">
          <a href="/notes">노트</a>
          <a href="/about">소개</a>
        </nav>
      </header>

      <main>
        <article>
          <h1>React 렌더링 과정</h1>
          <section>
            <h2>트리거</h2>
            <p>…</p>
          </section>
          <img src="/flow.png" alt="트리거, 렌더, 커밋 3단계 흐름도" />
        </article>
        <aside>관련 글</aside>
      </main>

      <footer>© YGNOTE</footer>
    </>
  );
}

// ❌ <div className="btn" onClick={save}>저장</div>
// ✅ <button type="button" onClick={save}>저장</button>`,
      },
    ],
    points: [
      "클릭되는 것은 button 또는 a. div onClick은 피한다.",
      "form 안의 button은 기본 type이 submit이다. 제출이 아니면 type=\"button\".",
      "이미지에는 의미 있는 alt를, 아이콘 버튼에는 aria-label을 준다.",
    ],
    qa: [
      { q: "시맨틱 태그를 써야 하는 이유는?", a: "접근성(스크린 리더·키보드 사용), SEO(검색 엔진의 구조 파악), 유지보수(코드만 봐도 영역 의미가 보임) 때문입니다. button처럼 기본 동작과 포커스를 제공하는 태그를 쓰면 직접 구현할 코드도 줄어듭니다." },
    ],
    related: ["접근성", "CSS Flexbox와 Grid", "반응형"],
  },

  "CSS Flexbox와 Grid": {
    summary: "Flexbox는 한 방향(가로 또는 세로)으로 요소를 나열·정렬할 때, Grid는 행과 열 두 방향을 동시에 나눌 때 쓴다. 네비게이션 바나 버튼 묶음은 Flex, 카드 목록이나 페이지 레이아웃은 Grid가 편하다.",
    level: "기초",
    tags: ["CSS", "레이아웃"],
    updated: "2026-12-10",
    analogy: "Flexbox는 한 줄로 선 사람들 간격을 조절하는 줄 세우기이고, Grid는 바둑판 위에 칸을 정해 놓고 말을 올려 두는 배치다.",
    why: "float와 position으로 하던 레이아웃은 가운데 정렬 하나에도 꼼수가 필요했다. Flex와 Grid는 정렬, 간격, 남는 공간 분배를 선언적으로 처리해서 반응형 레이아웃을 몇 줄로 만든다.",
    flow: [
      { title: "방향 결정", desc: "한 줄 나열이면 Flex, 2차원 배치면 Grid." },
      { title: "컨테이너 설정", desc: "display: flex 또는 grid를 부모에 준다." },
      { title: "주축 정렬", desc: "Flex: justify-content, Grid: grid-template-columns." },
      { title: "교차축 정렬", desc: "align-items로 세로(또는 가로) 정렬." },
      { title: "간격", desc: "gap으로 아이템 사이 간격(margin 계산 불필요)." },
    ],
    flowNote: "둘은 경쟁 관계가 아니다. 페이지는 Grid로 나누고, 각 칸 안의 내용은 Flex로 정렬하는 조합이 흔하다.",
    concepts: [
      { term: "주축/교차축", desc: "flex-direction이 row면 주축은 가로, 교차축은 세로." },
      { term: "flex: 1", desc: "남는 공간을 비율대로 나눠 가진다." },
      { term: "fr", desc: "Grid에서 남는 공간의 비율 단위." },
      { term: "auto-fill + minmax", desc: "화면 폭에 맞춰 열 개수를 자동으로 바꾼다." },
    ],
    code: [
      {
        file: "layout.css",
        lang: "CSS",
        code: `/* Flex: 헤더 - 로고 왼쪽, 메뉴 오른쪽, 세로 가운데 */
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.header .search { flex: 1; }          /* 남는 공간 전부 */

/* 완벽한 가운데 정렬 */
.center { display: flex; justify-content: center; align-items: center; }
/* 또는 */ .center2 { display: grid; place-items: center; }

/* Grid: 사이드바 + 본문 */
.page {
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 24px;
}

/* Grid: 반응형 카드 목록 (미디어 쿼리 없이) */
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 16px;
}

/* Tailwind로 쓰면
   <div class="flex items-center justify-between gap-4">
   <div class="grid grid-cols-[240px_1fr] gap-6"> */`,
      },
    ],
    points: [
      "간격은 margin 대신 gap을 쓴다.",
      "flex 아이템이 줄어들어 글자가 깨지면 min-width: 0 또는 flex-shrink: 0을 확인한다.",
      "카드 목록은 repeat(auto-fill, minmax())로 반응형을 쉽게 만든다.",
    ],
    qa: [
      { q: "Flexbox와 Grid는 언제 각각 쓰나요?", a: "Flexbox는 1차원(한 줄) 배치에서 아이템 크기에 따라 유연하게 정렬할 때, Grid는 2차원(행·열) 구조를 먼저 정하고 아이템을 배치할 때 씁니다. 보통 페이지 골격은 Grid, 컴포넌트 내부 정렬은 Flex로 조합합니다." },
    ],
    related: ["반응형", "Tailwind CSS", "레이아웃과 페인트"],
  },

  "브라우저 저장소": {
    summary: "브라우저에 데이터를 남기는 방법은 쿠키, localStorage, sessionStorage, IndexedDB가 있다. 인증 토큰은 JS가 읽을 수 없는 HttpOnly 쿠키에, 테마 같은 비민감 설정은 localStorage에, 큰 데이터는 IndexedDB에 둔다.",
    level: "기초",
    tags: ["브라우저", "보안"],
    updated: "2026-12-10",
    analogy: "쿠키는 매번 가게에 갈 때 자동으로 내미는 회원 카드, localStorage는 집 서랍(꺼내기 전엔 아무도 모름, 오래 보관), sessionStorage는 호텔 방 금고(체크아웃=탭 닫으면 비워짐), IndexedDB는 창고다.",
    why: "저장소마다 수명, 용량, 서버 전송 여부, 보안 특성이 다르다. 토큰을 localStorage에 넣으면 XSS 한 번에 탈취되고, 큰 데이터를 쿠키에 넣으면 모든 요청이 무거워진다.",
    flow: [
      { title: "무엇을 저장?", desc: "민감(토큰) / 비민감 설정 / 대용량 데이터로 나눈다." },
      { title: "서버가 필요?", desc: "요청마다 서버가 읽어야 하면 쿠키." },
      { title: "수명", desc: "탭 단위면 sessionStorage, 영구면 localStorage." },
      { title: "용량", desc: "수 MB 이상, 구조화 데이터면 IndexedDB." },
    ],
    flowNote: "localStorage는 동기 API라 큰 데이터를 자주 쓰면 메인 스레드를 막는다. SSR 환경에서는 window가 없으므로 useEffect 안에서 접근한다.",
    concepts: [
      { term: "쿠키", desc: "약 4KB. 요청마다 자동 전송. HttpOnly·Secure·SameSite 옵션." },
      { term: "localStorage", desc: "약 5MB. 같은 출처 모든 탭에서 공유, 만료 없음." },
      { term: "sessionStorage", desc: "탭마다 분리, 탭 닫으면 삭제." },
      { term: "IndexedDB", desc: "비동기, 대용량, 객체 저장. 오프라인 앱에 사용." },
    ],
    code: [
      {
        file: "useLocalStorage.ts",
        lang: "TypeScript",
        code: `import { useEffect, useState } from "react";

// 테마처럼 비민감 설정을 localStorage와 동기화하는 훅
export function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);

  // SSR에서는 window가 없으므로 마운트 후에 읽는다
  useEffect(() => {
    const saved = localStorage.getItem(key);
    if (saved !== null) setValue(JSON.parse(saved) as T);
  }, [key]);

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));   // 문자열만 저장 가능
  }, [key, value]);

  return [value, setValue] as const;
}

// 사용: const [theme, setTheme] = useLocalStorage<"light" | "dark">("theme", "light");

// 인증 토큰은 서버가 이렇게 내려준다 (JS에서 읽기 불가)
// Set-Cookie: session=abc; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600`,
      },
    ],
    points: [
      "토큰·개인정보는 localStorage에 넣지 않는다. HttpOnly 쿠키가 기본.",
      "localStorage에는 문자열만 들어간다. JSON.stringify/parse를 거친다.",
      "다른 탭의 변경은 window의 storage 이벤트로 감지할 수 있다.",
    ],
    qa: [
      { q: "JWT를 localStorage와 쿠키 중 어디에 저장하나요?", a: "XSS에 노출되지 않도록 HttpOnly·Secure 쿠키를 권장합니다. 쿠키는 CSRF 위험이 있으므로 SameSite=Lax 이상과 CSRF 토큰으로 막습니다. localStorage는 JS로 읽을 수 있어 스크립트 주입 시 바로 탈취됩니다." },
    ],
    related: ["프론트엔드 인증 처리", "useEffect와 의존성 배열", "하이드레이션 불일치"],
  },

  "npm과 패키지 관리": {
    summary: "npm은 Node.js 패키지를 설치하고 스크립트를 실행하는 도구다. package.json에 의존성 범위를, lock 파일에 실제 설치된 정확한 버전을 기록하며, CI에서는 npm ci로 lock 그대로 설치한다.",
    level: "기초",
    tags: ["npm", "빌드"],
    updated: "2026-12-10",
    analogy: "package.json은 장보기 목록(\"우유 1리터 아무 브랜드\"), lock 파일은 영수증(\"서울우유 1L, 바코드 …\")이다. 다른 사람이 영수증대로 사면 똑같은 장바구니가 된다.",
    why: "lock 파일 없이 설치하면 개발자마다, 배포 서버마다 다른 하위 버전이 깔려 \"내 컴퓨터에선 되는데\" 문제가 생긴다. 의존성 구분(dependencies vs devDependencies)과 버전 범위를 알아야 번들 크기와 보안 업데이트를 관리할 수 있다.",
    flow: [
      { title: "초기화", desc: "npm init -y로 package.json 생성." },
      { title: "설치", desc: "npm i react (런타임), npm i -D vitest (개발용)." },
      { title: "기록", desc: "package.json에 ^범위, package-lock.json에 정확한 버전." },
      { title: "실행", desc: "npm run dev → scripts의 명령 실행, node_modules/.bin 우선." },
      { title: "재현", desc: "CI·배포에서 npm ci로 lock 그대로 깨끗이 설치." },
    ],
    flowNote: "lock 파일은 반드시 커밋하고, node_modules는 커밋하지 않는다. pnpm·yarn을 쓰면 각자의 lock 파일을 쓴다(섞지 않는다).",
    concepts: [
      { term: "SemVer", desc: "MAJOR.MINOR.PATCH. MAJOR가 바뀌면 호환이 깨질 수 있다." },
      { term: "^ 와 ~", desc: "^1.2.3은 1.x.x 최신, ~1.2.3은 1.2.x 최신까지 허용." },
      { term: "devDependencies", desc: "빌드·테스트에만 필요한 패키지." },
      { term: "npx", desc: "설치 없이 패키지 실행 파일을 한 번 실행." },
    ],
    code: [
      {
        file: "package.json",
        lang: "JSON",
        code: `{
  "name": "my-app",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "test": "vitest",
    "lint": "eslint ."
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "typescript": "~5.7.0",
    "vite": "^6.0.0",
    "vitest": "^3.0.0"
  }
}

// 자주 쓰는 명령
// npm i                설치 (lock 갱신 가능)
// npm ci               lock 그대로 깨끗이 설치 (CI용)
// npm outdated         업데이트 가능한 패키지 확인
// npm audit            알려진 취약점 점검
// npm ls react         의존성 트리에서 react 버전 확인`,
      },
    ],
    points: [
      "lock 파일은 커밋한다. CI에서는 npm ci.",
      "런타임에 필요 없는 도구는 -D로 설치한다.",
      "MAJOR 업데이트는 변경 로그(마이그레이션 가이드)를 읽고 한 번에 하나씩 올린다.",
    ],
    qa: [
      { q: "npm install과 npm ci의 차이는?", a: "npm install은 package.json 범위 안에서 설치하며 lock 파일을 갱신할 수 있습니다. npm ci는 node_modules를 지우고 lock 파일과 정확히 같은 버전만 설치하며, package.json과 lock이 맞지 않으면 실패합니다. 그래서 재현 가능한 CI 빌드에 씁니다." },
    ],
    related: ["Vite로 프로젝트 만들기", "모듈 import·export", "Vite와 Turbopack"],
  },

  "Vite로 프로젝트 만들기": {
    summary: "Vite는 개발 중에는 번들링 없이 브라우저의 ES 모듈로 파일을 바로 제공해 서버가 즉시 뜨고, 배포 빌드 때만 번들링하는 프론트엔드 빌드 도구다. npm create vite@latest로 React + TypeScript 프로젝트를 몇 초 만에 만든다.",
    level: "기초",
    tags: ["Vite", "빌드", "시작하기"],
    updated: "2026-12-10",
    analogy: "예전 도구(webpack)는 손님이 오기 전에 모든 요리를 미리 다 만들어 두는 뷔페였다. Vite는 주문(브라우저 요청)이 들어온 요리만 바로 만들어 내는 주문식 식당이라 문을 여는 데 시간이 거의 안 걸린다.",
    why: "프로젝트가 커질수록 전체 번들링 방식은 개발 서버 시작과 수정 반영(HMR)이 느려진다. Vite는 수정한 파일만 다시 보내 큰 프로젝트에서도 저장 즉시 화면이 바뀐다.",
    flow: [
      { title: "생성", desc: "npm create vite@latest my-app -- --template react-ts" },
      { title: "설치", desc: "cd my-app && npm i" },
      { title: "개발 서버", desc: "npm run dev → 요청된 모듈만 변환해 제공, HMR." },
      { title: "빌드", desc: "npm run build → 번들링·압축된 dist/ 생성." },
      { title: "미리보기", desc: "npm run preview로 dist를 로컬에서 확인 후 배포." },
    ],
    flowNote: "Vite는 SPA를 만든다. SEO가 중요하거나 서버 렌더링이 필요하면 Next.js 같은 프레임워크를 고려한다.",
    concepts: [
      { term: "ESM 개발 서버", desc: "번들 없이 import를 브라우저가 직접 요청." },
      { term: "HMR", desc: "페이지 새로고침 없이 수정한 모듈만 교체. state 유지." },
      { term: "환경 변수", desc: "VITE_ 접두사가 붙은 변수만 클라이언트에 노출." },
      { term: "별칭(alias)", desc: "@/components처럼 경로를 짧게." },
    ],
    code: [
      {
        file: "vite.config.ts",
        lang: "TypeScript",
        code: `// 생성 직후 구조
// my-app/
//  ├─ index.html        ← 진입점 (Vite는 HTML이 시작점)
//  ├─ src/main.tsx      ← createRoot(...).render(<App />)
//  ├─ src/App.tsx
//  └─ vite.config.ts

import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },   // import Button from "@/components/Button"
  },
  server: {
    port: 3000,
    proxy: { "/api": "http://localhost:8080" },        // 개발 중 CORS 없이 백엔드 호출
  },
});

// .env
// VITE_API_URL=https://api.example.com   → import.meta.env.VITE_API_URL
// SECRET_KEY=...                          → 클라이언트에 노출 안 됨 (VITE_ 없음)`,
      },
    ],
    points: [
      "API 키 같은 비밀은 VITE_ 변수로 넣지 않는다. 번들에 그대로 포함된다.",
      "개발 중 백엔드 호출은 server.proxy로 CORS를 피한다.",
      "TS 경로 별칭은 tsconfig의 paths와 vite alias를 함께 맞춘다.",
    ],
    qa: [
      { q: "Vite가 webpack보다 개발 서버가 빠른 이유는?", a: "개발 중에는 전체를 번들링하지 않고 브라우저의 네이티브 ES 모듈 import를 이용해 요청된 파일만 변환해 주기 때문입니다. 의존성은 esbuild로 미리 한 번 묶어 두고, 수정 시에는 바뀐 모듈만 HMR로 교체합니다." },
    ],
    related: ["npm과 패키지 관리", "Vite와 Turbopack", "React란 무엇인가"],
  },
};
