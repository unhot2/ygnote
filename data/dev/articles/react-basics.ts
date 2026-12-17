import type { Article } from "../types";

/** React 탭: React 기초 (개념·화면 그리기·웹 기초·프로젝트 시작) */
export const REACT_BASICS_ARTICLES: Record<string, Article> = {
  "React란 무엇인가": {
    summary: "React는 화면을 레고 블록처럼 작은 조각(컴포넌트)으로 나누어 조립하고, 데이터가 바뀌면 바뀐 부분만 알아서 다시 그려 주는 도구다. 개발자는 화면을 일일이 고치는 순서 대신 '데이터가 이럴 때 화면은 이런 모습이어야 한다'는 결과물만 적어 두면 된다.",
    level: "기초",
    tags: ["React", "기초"],
    updated: "2026-12-10",
    analogy:
      "기존 방식이 화가 옆에 서서 '거기 지우고 빨간 점 찍고 글자 바꿔'라고 매번 하나씩 지시하는 것이라면, React는 바뀐 설계도 한 장만 새로 건네주는 것이다. 그러면 화가(React)가 이전 그림과 새 설계도를 비교해서 달라진 부분만 알아서 고쳐 그린다.",
    why: "버튼을 누르면 숫자가 바뀌고, 알림이 뜨고, 목록이 늘어나는 등 화면이 복잡해지면 개발자가 화면 요소들을 일일이 찾아 고치는 코드가 꼬이기 쉽다. 조금만 놓쳐도 실제 데이터는 바뀌었는데 화면은 옛날 모습 그대로인 버그가 생긴다. React는 '데이터가 바뀌면 화면은 자동으로 따라간다'는 규칙으로 이 문제를 막아 준다.",
    flow: [
      { title: "화면 조각 만들기", desc: "버튼이나 카드 같은 화면 조각을 함수(컴포넌트)로 만들고 그릴 모양을 적는다." },
      { title: "바뀌는 값 등록", desc: "useState로 화면에서 변할 수 있는 값(상태, state)을 만들어 둔다." },
      { title: "사용자 행동", desc: "사용자가 버튼을 누르면 값을 바꿔 달라고 setState 함수로 요청한다." },
      { title: "새 화면 계산", desc: "React가 해당 함수를 다시 실행해서 바뀐 값에 맞는 새 화면 설계도를 만든다." },
      { title: "바뀐 곳만 반영", desc: "이전 설계도와 비교한 뒤 실제 브라우저 화면(DOM)에는 달라진 부분만 쏙 바꿔 끼운다." },
    ],
    flowNote: "React는 화면 그리기(UI)에만 집중하는 도구라서, 페이지 이동(라우팅)이나 서버에서 데이터 가져오는 기능 등은 필요에 따라 다른 도구와 함께 쓰거나 Next.js 같은 프레임워크를 사용한다.",
    concepts: [
      { term: "선언형 UI", desc: "'무엇을 어떻게 바꿀지' 순서를 적지 않고 '지금 상태라면 화면이 이래야 한다'고 결과 모양만 적는 방식." },
      { term: "컴포넌트", desc: "화면의 한 조각(버튼, 메뉴, 카드 등)과 그 동작을 하나로 묶어 재사용하는 블록. 이름은 꼭 대문자로 시작한다." },
      { term: "단방향 데이터 흐름", desc: "데이터는 항상 위(부모 컴포넌트)에서 아래(자식 컴포넌트)로만 흘러가서 흐름을 추적하기 쉽다." },
      { term: "Virtual DOM (가상 DOM)", desc: "실제 브라우저 화면을 매번 통째로 새로 고치면 느리기 때문에, 머릿속으로 먼저 비교해 볼 때 쓰는 가벼운 화면 설계도." },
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
      "같은 데이터(state)가 들어가면 언제나 같은 화면이 나오도록 작성해야 예측하기 쉽다.",
      "브라우저 화면 요소(DOM)를 직접 찾아 고치지 말고 React 상태 변경에 맡긴다. 꼭 직접 만져야 할 때만 useRef를 쓴다.",
      "React는 화면 그리기를 담당하는 라이브러리이므로 페이지 이동이나 서버 통신 등은 필요에 따라 도구를 추가한다.",
    ],
    qa: [
      {
        q: "일반 자바스크립트로도 화면을 바꿀 수 있는데 왜 굳이 React를 쓰나요?",
        a: "화면이 작을 때는 일반 자바스크립트로도 충분하지만, 기능이 많아지면 데이터와 화면이 어긋나는 버그가 급격히 늘어납니다. React는 데이터만 바꾸면 화면을 알아서 맞춰 주고, 화면을 부품(컴포넌트)처럼 재사용할 수 있게 해 주어 큰 서비스도 안정적으로 만들고 고칠 수 있기 때문입니다.",
      },
    ],
    related: ["JSX 문법", "컴포넌트와 props", "React 렌더링 과정"],
  },

  "JSX 문법": {
    summary: "JSX는 자바스크립트(JS) 코드 안에 HTML과 비슷한 모양으로 화면 구조를 바로 적어 넣을 수 있게 해 주는 문법이다. 겉보기엔 HTML 같지만 실제로는 실행 전에 자바스크립트 코드로 변환되며, 중괄호 { } 안에 변수나 계산식을 넣어 동적인 화면을 만든다.",
    level: "기초",
    tags: ["React", "JSX"],
    updated: "2026-12-10",
    analogy: "JSX는 직원이 보기 편하게 그림으로 만든 카페 주문서다. 주방(컴파일러)으로 넘어가면 기계가 처리하기 좋은 '아메리카노 1잔, 얼음 적게' 같은 표준 주문 데이터로 번역되어 실제로 음료가 만들어진다.",
    why: "원래 React를 순수 자바스크립트로만 쓰면 태그 하나 만들 때도 createElement('div', ...) 같은 함수를 겹겹이 써야 해서 화면 모양을 한눈에 알아보기 어렵다. JSX는 익숙한 HTML 모양으로 화면을 적으면서 자바스크립트 데이터도 바로 끼워 넣을 수 있게 해 준다. 다만 HTML과 조금 다른 규칙이 있어서 처음엔 헷갈리기 쉽다.",
    flow: [
      { title: "JSX로 작성", desc: "HTML처럼 태그를 적고 {name}처럼 중괄호 안에 변수를 넣는다." },
      { title: "자바스크립트로 번역", desc: "빌드 도구(Babel, TypeScript 등)가 태그를 jsx('h1', ...) 같은 함수 호출로 바꾼다." },
      { title: "설계도 객체 생성", desc: "함수가 실행되면 어떤 태그와 속성을 그릴지 적힌 자바스크립트 객체가 만들어진다." },
      { title: "실제 화면 표시", desc: "React가 이 설계도 객체를 읽어 브라우저 화면에 실제 요소를 그려 준다." },
    ],
    flowNote: "결국 JSX는 자바스크립트의 값(객체)으로 바뀌기 때문에 변수에 저장하거나 함수에서 그대로 돌려줄 수 있다.",
    concepts: [
      { term: "중괄호 { } 표현식", desc: "{ } 안에는 변수 이름이나 삼항 연산자처럼 '결과값'이 나오는 식만 넣을 수 있다. if문이나 for문은 바로 못 쓴다." },
      { term: "className과 htmlFor", desc: "자바스크립트에는 이미 class와 for라는 문법 단어가 있어서, JSX에서는 대신 className과 htmlFor라고 적는다." },
      { term: "Fragment (<>...</>)", desc: "여러 태그를 반환할 때 꼭 하나로 감싸야 하는데, 쓸데없는 div를 추가하고 싶지 않을 때 쓰는 투명한 포장지다." },
      { term: "카멜 표기법(camelCase)", desc: "onclick 대신 onClick, font-size 대신 fontSize처럼 중간 단어를 대문자로 이어 적는다." },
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
      "컴포넌트에서 반환하는 최상위 태그는 반드시 하나여야 한다. 여러 개라면 <>...</>로 감싼다.",
      "HTML에서는 <input>만 써도 되지만 JSX에서는 <input />처럼 끝을 꼭 닫아 줘야 에러가 안 난다.",
      "JSX는 입력된 글자를 일반 문자로 안전하게 바꿔 보여 주므로, 악성 스크립트 삽입 공격(XSS)을 기본적으로 막아 준다.",
    ],
    qa: [
      { q: "브라우저가 JSX 문법을 바로 이해하나요?", a: "아니요, 브라우저는 JSX를 읽지 못합니다. 우리가 코드를 실행하거나 빌드할 때 Babel, TypeScript, SWC 같은 도구가 JSX를 평범한 자바스크립트 함수 호출로 미리 번역해 주기 때문에 브라우저가 실행할 수 있습니다." },
    ],
    related: ["React란 무엇인가", "조건부 렌더링", "리스트 렌더링"],
  },

  "컴포넌트와 props": {
    summary: "컴포넌트는 화면의 한 조각을 만드는 함수이고, props(프롭스)는 부모 컴포넌트가 자식 컴포넌트에게 건네주는 입력값이다. 자식은 받은 props를 읽기만 할 뿐 직접 고칠 수 없으며, 값을 바꾸고 싶을 때는 부모가 같이 내려준 함수를 호출해 수정을 부탁한다.",
    level: "기초",
    tags: ["React", "컴포넌트"],
    updated: "2026-12-10",
    analogy: "컴포넌트는 붕어빵 틀이고 props는 틀에 넣는 재료(팥 또는 슈크림)다. 같은 틀에 다른 재료를 넣으면 여러 종류의 붕어빵을 찍어낼 수 있지만, 이미 구워진 붕어빵이 자기 속재료를 마음대로 바꿔치기할 수는 없다.",
    why: "비슷하게 생긴 버튼, 알림 카드, 상품 목록을 매번 새로 복사해서 만들면 디자인을 하나 바꿀 때 모든 곳을 다 고쳐야 한다. 컴포넌트를 만들고 바뀔 내용만 props로 받으면 한 번만 고쳐도 전체가 바뀐다. 또 데이터가 위에서 아래로만 내려오므로 오류가 나도 원인을 찾기 쉽다.",
    flow: [
      { title: "부모가 값 전달", desc: "부모가 <Card title=\"공지\" onClose={...} />처럼 속성을 적어 내려준다." },
      { title: "자식이 값 꺼내기", desc: "자식 함수에서 { title, onClose }처럼 필요한 값을 꺼내 쓴다." },
      { title: "화면 그리기", desc: "전달받은 값으로 제목과 닫기 버튼을 JSX로 만들어 보여 준다." },
      { title: "변경 요청", desc: "사용자가 닫기 버튼을 누르면 자식은 부모가 준 onClose 함수를 실행한다." },
      { title: "부모가 수정 후 다시 전달", desc: "부모가 자기 상태를 바꾸면 새 props가 내려가 자식 화면도 바뀐다." },
    ],
    flowNote: "'데이터는 위에서 아래로, 변경 요청은 아래에서 위로(함수 호출)'가 React의 가장 기본적인 대화 방식이다. 형제 컴포넌트끼리 값을 공유하려면 둘의 공통 부모로 데이터를 올리면 된다.",
    concepts: [
      { term: "props (전달인자)", desc: "부모가 자식에게 주는 설정값. 자식은 읽기만 가능하고 직접 수정하면 안 된다." },
      { term: "children", desc: "<Card>여기에 넣은 내용</Card>처럼 여는 태그와 닫는 태그 사이에 끼워 넣은 내용이 자동으로 들어오는 특별한 props." },
      { term: "상태 끌어올리기", desc: "형제 컴포넌트 두 개가 같은 값을 써야 할 때, 그 값을 두 형제를 감싸는 부모 컴포넌트로 옮겨 관리하는 방법." },
      { term: "합성(Composition)", desc: "큰 컴포넌트를 복잡한 조건으로 뭉뚱그리기보다, 작은 컴포넌트들을 children 등으로 레고처럼 조립해 쓰는 방식." },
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
      "컴포넌트 이름은 반드시 첫 글자를 대문자(예: Card)로 지어야 HTML 태그(예: div)와 구분된다.",
      "자식 안에서 props 값을 직접 바꾸지 말자. 수정이 필요하면 부모가 넘겨준 변경 함수를 호출한다.",
      "props를 할아버지 → 부모 → 손자처럼 너무 여러 단계 계속 내려보내야 하면 Context(공용 데이터 통로)를 고려한다.",
    ],
    qa: [
      { q: "props와 state(상태)는 어떻게 다른가요?", a: "props는 부모가 건네주는 읽기 전용 재료이고, state는 컴포넌트 자신이 직접 보관하고 바꾸는 내부 데이터입니다. 둘 다 값이 바뀌면 화면이 다시 그려지지만, 누가 그 값을 소유하고 고칠 수 있는지가 다릅니다." },
    ],
    related: ["state와 이벤트 처리", "Context", "로컬 vs 전역 상태"],
  },

  "state와 이벤트 처리": {
    summary: "state(상태)는 컴포넌트가 기억하는 데이터이며, 변경 함수(setState)로 값을 바꾸면 React가 화면을 자동으로 다시 그린다. 다만 변경 함수를 호출한 그 줄에서 바로 값이 바뀌는 것이 아니라, 다음번 화면을 그릴 때 새 값이 반영된다.",
    level: "기초",
    tags: ["React", "state", "이벤트"],
    updated: "2026-12-10",
    analogy: "한 번 화면을 그릴 때의 state는 방금 찍어 나온 폴라로이드 사진 속 모습이다. setCount(count + 1)은 '다음 장을 더 큰 숫자로 새로 찍어 줘'라고 카메라에 예약하는 것이라서, 지금 손에 들려 있는 현재 사진의 숫자가 즉시 변하지는 않는다.",
    why: "일반 자바스크립트 변수는 컴포넌트 함수가 다시 실행되면 처음 값으로 초기화되고, 값을 바꿔도 React가 화면을 새로 그려 주지 않는다. 오직 state만 이전 값을 기억하면서 화면을 다시 그리게 만든다. 이 '사진(스냅숏)' 성질을 모르면 값을 바꾼 직후 출력했을 때 옛날 값이 나와 당황하게 된다.",
    flow: [
      { title: "상태 만들기", desc: "const [count, setCount] = useState(0)처럼 초기값과 변경 함수를 준비한다." },
      { title: "클릭 연결", desc: "onClick={handleClick}처럼 버튼에 실행할 함수를 넘긴다(괄호 ()를 붙여 바로 실행하면 안 됨)." },
      { title: "변경 예약", desc: "사용자가 클릭하면 setCount를 호출해 다음 화면에서 쓸 새 값을 예약한다." },
      { title: "모아서 처리(배칭)", desc: "같은 클릭 안에서 여러 번 setState를 불러도 React가 한꺼번에 모아서 처리한다." },
      { title: "화면 다시 그리기", desc: "예약된 새 값으로 컴포넌트 함수를 처음부터 다시 실행해 화면을 갱신한다." },
    ],
    flowNote: "방금 바꾼 값에 이어서 또 계산해야 할 때는 setCount(count + 1) 대신 setCount(c => c + 1)처럼 직전 값을 받아 계산하는 함수를 넘겨야 안전하다.",
    concepts: [
      { term: "스냅숏(Snapshot)", desc: "한 번 화면을 그리는 동안 그 안의 state 값은 고정되어 바뀌지 않는다는 성질." },
      { term: "함수형 업데이트", desc: "setCount(prev => prev + 1)처럼 React가 들고 있는 가장 최신 값(prev)을 받아 새 값을 계산하는 방식." },
      { term: "불변 업데이트", desc: "객체나 배열 상태는 기존 것을 직접 수정(push 등)하지 않고, 복사본({ ...user })을 새로 만들어 넘겨야 React가 변화를 알아챈다." },
      { term: "합성 이벤트(SyntheticEvent)", desc: "크롬, 사파리 등 브라우저마다 조금씩 다른 클릭·입력 이벤트를 React가 똑같은 방식으로 다룰 수 있게 감싼 이벤트 객체." },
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
      "onClick={fn}처럼 함수 자체를 넘겨야 클릭할 때 실행된다. onClick={fn()}처럼 괄호를 쓰면 화면을 그릴 때 즉시 실행되어 버린다.",
      "객체나 배열 상태를 바꿀 때는 ... 연산자나 map/filter로 새 복사본을 만들어 setState에 넘긴다.",
      "기존 props나 state로 계산해서 바로 알 수 있는 값(예: 장바구니 총액)은 굳이 새로운 state로 만들지 않는다.",
    ],
    qa: [
      { q: "setCount를 호출한 바로 다음 줄에서 console.log(count)를 찍으면 왜 아직 옛날 값이 나오나요?", a: "state는 현재 화면을 그릴 때 찍힌 고정된 값이고, setCount는 '다음번에 다시 그릴 때 이 값으로 써 달라'고 예약만 하기 때문입니다. 바뀐 새 값이 바로 필요하면 변수에 계산 결과를 따로 담아 쓰거나, 함수형 업데이트(c => c + 1)를 사용합니다." },
    ],
    related: ["useState", "자동 배칭", "stale closure"],
  },

  "조건부 렌더링": {
    summary: "조건부 렌더링은 상황에 따라 다른 화면을 골라서 보여 주는 방법이다. JSX 바깥에서는 if문으로 먼저 걸러 내고(early return), JSX 안에서는 삼항 연산자(? :)나 && 기호를 주로 쓰는데, && 왼쪽에 숫자 0이 들어가면 화면에 숫자 '0'이 그대로 찍히는 점을 조심해야 한다.",
    level: "기초",
    tags: ["React", "JSX"],
    updated: "2026-12-10",
    analogy: "식당 입구 안내판과 같다. 영업 중이면 '어서 오세요', 재료 소진이면 '품절', 준비 중이면 '잠시 후 오픈' 팻말을 상황에 맞게 갈아 끼우는 것이다.",
    why: "화면은 거의 항상 여러 상황을 가진다. 데이터를 불러오는 중(로딩), 실패했을 때(에러), 데이터가 0개일 때, 정상일 때를 분명하게 나누어 처리하지 않으면 로딩 중에 '목록이 없습니다' 같은 문구가 잠깐 깜빡여 사용자를 헷갈리게 만든다.",
    flow: [
      { title: "특수 상황 먼저 처리", desc: "로딩 중이나 에러처럼 본문을 그릴 수 없는 상태는 함수 앞부분에서 if문으로 바로 반환한다." },
      { title: "둘 중 하나 고르기", desc: "JSX 안에서 '로그인 됨 ? 로그아웃 버튼 : 로그인 버튼'처럼 삼항 연산자로 나눈다." },
      { title: "있을 때만 보여 주기", desc: "{hasNew && <Badge />}처럼 조건이 참일 때만 그려지게 한다(왼쪽은 꼭 참/거짓 값으로 만든다)." },
      { title: "3가지 이상 갈래", desc: "상태가 여러 개라면 객체(미리 짝지어 둔 표)나 switch문으로 깔끔하게 고른다." },
    ],
    flowNote: "React는 null, undefined, false, true를 만나면 화면에 아무것도 그리지 않지만, 숫자 0과 NaN은 글자 그대로 화면에 출력해 버린다.",
    concepts: [
      { term: "조기 반환(early return)", desc: "로딩이나 에러 같은 예외 상황을 함수 맨 앞에서 먼저 끝내 버려서 아래쪽 본문 코드를 읽기 쉽게 만드는 기법." },
      { term: "삼항 연산자 (조건 ? A : B)", desc: "조건이 참이면 A를, 거짓이면 B를 보여 줄 때 쓰는 한 줄짜리 선택 문법." },
      { term: "&& 연산자 (단락 평가)", desc: "왼쪽이 참이면 오른쪽 화면을 보여 주고, 거짓이면 왼쪽 값을 그대로 내보낸다. 왼쪽에 0이 오면 0이 화면에 찍히는 이유다." },
      { term: "null 반환", desc: "컴포넌트가 화면에 아무것도 그리지 않고 싶을 때 return null;을 사용한다." },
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
      "&& 왼쪽에는 count > 0이나 Boolean(value)처럼 반드시 참/거짓(boolean) 값이 오도록 적는다.",
      "삼항 연산자 안에 또 삼항 연산자를 중첩하면 읽기 어렵다. 경우의 수가 3개 이상이면 조기 반환이나 객체 표로 정리한다.",
      "조건으로 컴포넌트를 화면에서 아예 빼 버리면 그 안의 입력값(state)도 함께 사라진다. 내용만 잠깐 가리고 싶다면 CSS로 숨긴다.",
    ],
    qa: [
      { q: "조건을 바꿔 컴포넌트를 잠깐 숨겼다가 다시 보이게 했더니 입력하던 내용이 다 날아갔어요. 왜 그런가요?", a: "조건이 거짓이 되면 React가 그 컴포넌트를 화면 트리에서 완전히 떼어 내기(언마운트) 때문에 내부에 있던 state도 같이 버려집니다. 입력값을 유지하고 싶다면 state를 부모 컴포넌트로 옮기거나 CSS 속성으로 눈에 보이지 않게만 처리해야 합니다." },
    ],
    related: ["JSX 문법", "리스트 렌더링", "재조정과 key"],
  },

  "리스트 렌더링": {
    summary: "데이터 목록(배열)을 화면에 여러 줄로 그릴 때는 배열의 map 메서드로 각 항목을 JSX로 바꾼다. 이때 각 줄마다 형제들 사이에서 겹치지 않고 바뀌지 않는 고유한 이름표인 key를 붙여 줘야 React가 항목의 추가, 삭제, 순서 이동을 정확히 알아본다.",
    level: "기초",
    tags: ["React", "key"],
    updated: "2026-12-10",
    analogy: "key는 학생들의 고유 학번이다. 교실 자리(배열 순서 번호, 인덱스)를 바꿔 앉아도 학번을 부르면 누구인지 정확히 찾아갈 수 있다. 반대로 '1번 자리, 2번 자리'로만 기억하면 자리가 바뀔 때 엉뚱한 학생에게 숙제를 돌려주는 사고가 난다.",
    why: "key를 빠뜨리거나 순서 번호(index)를 key로 쓰면, 목록 맨 앞에 새 항목을 넣거나 정렬했을 때 내가 체크한 체크박스나 입력 중인 글자가 다른 줄로 밀려 붙는 버그가 생긴다. 즉 key는 속도 때문만이 아니라 화면이 엉키지 않게 지키는 안전장치다.",
    flow: [
      { title: "목록 데이터 준비", desc: "서버나 상태에서 가져온 배열 데이터를 필요하면 거르거나(filter) 정렬한다." },
      { title: "하나씩 화면으로 변환", desc: "items.map(item => <Row key={item.id} item={item} />)처럼 항목마다 key를 달아 준다." },
      { title: "이전과 새 목록 대조", desc: "목록이 바뀌어 다시 그릴 때 React가 key를 보고 예전의 어떤 항목과 같은 것인지 짝을 맞춘다." },
      { title: "바뀐 항목만 손보기", desc: "같은 key는 재사용하고, 새로 생긴 key만 만들고, 없어진 key만 지운다." },
    ],
    flowNote: "key는 React가 내부적으로 항목을 구분하려고 쓰는 전용 이름표라서, 자식 컴포넌트 안에서는 props.key로 꺼내 쓸 수 없다. id 값이 필요하면 id={item.id}처럼 따로 넘겨야 한다.",
    concepts: [
      { term: "key (고유 이름표)", desc: "같은 목록 안에서 각 항목을 구별하는 값. 데이터베이스의 고유 id를 쓰는 것이 가장 좋다." },
      { term: "인덱스(순서 번호) key", desc: "0, 1, 2 같은 배열 순서 번호는 항목이 추가·삭제·정렬되지 않고 절대 바뀌지 않는 정적 목록일 때만 예외적으로 쓴다." },
      { term: "원본을 건드리지 않는 정렬", desc: "자바스크립트의 sort()는 원본 배열 자체를 망가뜨리므로 toSorted()를 쓰거나 [...arr].sort()처럼 복사본을 만들어 정렬한다." },
      { term: "Fragment에 key 주기", desc: "항목 하나가 <dt>와 <dd>처럼 여러 태그로 되어 있다면 <Fragment key={id}>로 묶어서 key를 붙인다." },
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
      "key={Math.random()}처럼 화면을 그릴 때마다 매번 새로 숫자를 만들면 React가 매번 새 항목인 줄 알고 전부 지웠다가 다시 만든다. 데이터가 처음 생길 때 고유 id를 정해 두자.",
      "항목이 추가·삭제·정렬되는 목록에서는 순서 번호(index)를 key로 쓰지 않는다.",
      "배열 상태를 바꿀 때는 push, splice, sort로 원본을 직접 고치지 말고, map이나 filter로 새 배열을 만들어 넘긴다.",
    ],
    qa: [
      { q: "key에 배열 순서 번호(index)를 넣으면 구체적으로 어떤 버그가 생기나요?", a: "예를 들어 할 일 목록 맨 앞에 새 항목을 하나 추가하면, 예전에 0번이었던 항목이 1번이 되고 새 항목이 0번이 됩니다. React는 key='0'이 그대로 있다고 착각해서, 첫 번째 줄에 있던 체크 상태나 입력 중이던 글자를 엉뚱한 새 항목에 그대로 붙여 버리는 버그가 발생합니다." },
    ],
    related: ["재조정과 key", "인덱스 key 문제", "조건부 렌더링"],
  },

  "폼 다루기": {
    summary: "React에서 사용자 입력창(폼)을 다루는 방법은 크게 두 가지다. 입력할 때마다 React 상태(state)에 저장하는 '제어 컴포넌트'와, 브라우저 입력창이 알아서 값을 들고 있게 두고 전송 버튼을 누를 때만 꺼내 읽는 '비제어 컴포넌트'가 있다.",
    level: "기초",
    tags: ["React", "폼"],
    updated: "2026-12-10",
    analogy: "제어 컴포넌트는 손님이 한 글자 말할 때마다 비서(state)가 받아 적고 다시 확인시켜 주는 방식이고, 비제어 컴포넌트는 손님이 신청서 종이에 끝까지 다 적은 뒤 제출할 때 한 번에 걷어 가는 방식이다.",
    why: "글자를 치는 도중에 '이메일 형식이 틀렸습니다'라고 바로 알려 주거나, 비밀번호 조건을 만족해야 가입 버튼이 켜지게 하려면 React가 지금 입력된 값을 실시간으로 알고 있어야 한다. 반대로 입력 칸이 수십 개인데 매 글자마다 화면 전체를 다시 그리면 코드도 복잡해지고 느려질 수 있어 상황에 맞게 골라 쓴다.",
    flow: [
      { title: "사용자가 글자 입력", desc: "사용자가 input 칸에 키보드로 값을 입력한다." },
      { title: "값 저장 방식 결정", desc: "제어 방식이면 onChange로 setState를 호출해 입력값을 React 상태로 옮긴다." },
      { title: "화면과 값 맞추기", desc: "제어 방식에서는 value={email}을 통해 input에 보이는 글자가 항상 state와 같아진다." },
      { title: "제출 처리", desc: "전송(onSubmit) 시 e.preventDefault()로 페이지가 새로고침되는 기본 동작을 막고 서버로 보낸다." },
      { title: "결과 보여 주기", desc: "성공하면 입력창을 비우고, 실패하면 에러 안내 문구를 화면에 띄운다." },
    ],
    flowNote: "input에 value={email}만 적고 onChange를 빠뜨리면 React가 값을 고정해 버려 타자가 아예 안 쳐진다. 비제어 방식으로 초기값만 넣고 싶을 때는 value 대신 defaultValue를 써야 한다.",
    concepts: [
      { term: "제어 컴포넌트", desc: "React 상태(value + onChange)가 입력값을 직접 관리하는 방식. 실시간 검사나 버튼 활성화에 좋다." },
      { term: "비제어 컴포넌트", desc: "브라우저(DOM)가 입력값을 들고 있고, 필요할 때 ref나 FormData로 한 번에 읽어 오는 방식." },
      { term: "FormData (폼 데이터 도구)", desc: "form 태그 안에 있는 name이 붙은 모든 입력값들을 자동으로 모아 주는 브라우저 기본 기능." },
      { term: "e.preventDefault()", desc: "원래 HTML form은 제출하면 페이지 전체를 새로고침하는데, React에서는 화면이 초기화되지 않도록 이 기본 동작을 막아 준다." },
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
      "체크박스(checkbox)는 value가 아니라 checked와 onChange로 체크 여부를 다룬다.",
      "입력 칸이 아주 많고 검사 규칙이 복잡하다면 react-hook-form 같은 전용 폼 라이브러리를 쓰면 훨씬 편하다.",
      "화면에서 하는 입력값 검사는 사용자를 편하게 하기 위한 것이고, 해킹 등을 막으려면 서버에서도 반드시 한 번 더 검사해야 한다.",
    ],
    qa: [
      { q: "제어 컴포넌트와 비제어 컴포넌트 중 무엇을 쓰는 게 좋나요?", a: "실시간으로 글자 수를 세거나 입력 중 에러를 바로 보여 줘야 한다면 제어 컴포넌트가 편리합니다. 반대로 회원가입처럼 제출 버튼을 누를 때만 값이 필요하고 단순한 폼이라면 비제어 방식(FormData)이 코드가 훨씬 짧고 성능 부담도 적습니다." },
    ],
    related: ["state와 이벤트 처리", "폼 라이브러리(react-hook-form)", "Actions"],
  },

  "HTML 시맨틱 태그": {
    summary: "시맨틱(의미 있는) 태그는 모든 곳에 아무 의미 없는 <div>만 쓰지 않고, 머리말은 <header>, 메뉴는 <nav>, 본문은 <main>, 클릭 동작은 <button>처럼 역할에 맞는 HTML 태그를 골라 쓰는 것이다. 이렇게 하면 시각장애인용 화면 읽기 도구(스크린 리더), 검색 엔진, 키보드 사용자 모두가 화면 구조를 정확히 이해할 수 있다.",
    level: "기초",
    tags: ["HTML", "접근성", "SEO"],
    updated: "2026-12-10",
    analogy: "<div>로만 만든 웹페이지는 모든 방문에 똑같이 '방'이라고만 적어 둔 집과 같다. 시맨틱 태그는 '현관', '거실', '주방', '비상구'라고 이름표를 붙여서 처음 온 손님(검색 봇이나 화면 읽기 도구)도 단번에 길을 찾게 해 준다.",
    why: "<div>에 onClick을 달아 버튼처럼 꾸며 놓으면 마우스로는 눌리지만, 키보드 Tab 키로 이동할 수 없고 Enter 키로도 눌리지 않으며, 화면 읽기 도구는 이것이 버튼이라는 사실조차 알지 못한다. 반대로 원래 <button> 태그를 쓰면 이 모든 기능이 공짜로 따라온다. 구글 같은 검색 엔진도 <main>과 <h1>~<h6> 제목을 보고 글의 핵심 내용을 파악한다.",
    flow: [
      { title: "큰 틀 나누기", desc: "<header>(상단), <nav>(메뉴), <main>(본문), <aside>(사이드), <footer>(하단)로 뼈대를 잡는다." },
      { title: "본문 조각 묶기", desc: "블로그 글처럼 혼자 떼어 내도 의미가 통하면 <article>, 주제별 묶음이면 <section>을 쓴다." },
      { title: "제목 순서 맞추기", desc: "가장 큰 제목 <h1>은 페이지에 하나만 쓰고, <h2>, <h3> 순서를 건너뛰지 않는다." },
      { title: "기능에 맞는 태그 선택", desc: "다른 주소로 이동할 땐 <a href>, 누르면 동작이 일어날 땐 <button>을 쓴다." },
    ],
    flowNote: "시맨틱 태그만으로 역할을 설명하기 어려울 때만 ARIA(화면 읽기 도구용 보조 속성, role·aria-*)를 덧붙인다. 기본 HTML 태그를 잘 쓰는 것이 가장 좋다.",
    concepts: [
      { term: "랜드마크 태그", desc: "<header>, <nav>, <main>, <footer>처럼 페이지의 큰 구역을 뜻하는 태그. 화면 읽기 도구가 원하는 구역으로 바로 점프할 때 쓴다." },
      { term: "button vs a", desc: "클릭했을 때 다른 페이지나 주소로 '이동'하면 <a>, 저장·삭제·창 열기 같은 '기능 실행'이면 <button>을 쓴다." },
      { term: "label (입력창 이름표)", desc: "<label htmlFor='id'>를 <input id='id'>와 연결하면 글자만 눌러도 입력창이 선택되고 화면 읽기 도구도 무슨 칸인지 읽어 준다." },
      { term: "alt (이미지 대체 글자)", desc: "이미지가 깨지거나 화면 읽기 도구가 읽을 때 대신 들려주는 설명. 단순 꾸밈용 이미지라면 alt=\"\"처럼 비워 둔다." },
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
      "클릭해서 동작하는 것은 <button>, 다른 곳으로 이동하는 것은 <a>를 쓰자. <div onClick>은 가급적 피한다.",
      "<form> 안에 있는 <button>은 따로 적지 않으면 기본적으로 제출(submit) 버튼이 된다. 단순 닫기·취소 버튼이라면 type=\"button\"을 꼭 적어 준다.",
      "사진에는 내용을 설명하는 alt를, 돋보기·X 같은 아이콘만 있는 버튼에는 aria-label=\"닫기\"처럼 뜻을 적어 준다.",
    ],
    qa: [
      { q: "<div>에 CSS로 버튼 모양만 예쁘게 입혀서 쓰면 안 되나요?", a: "눈으로 보기엔 같아 보여도, 키보드만 사용하는 사람이나 시각장애인(스크린 리더 사용자)은 그 <div>를 클릭하거나 버튼으로 인식할 수 없습니다. 처음부터 <button> 태그를 쓰면 키보드 조작, 포커스 이동, 화면 읽기 지원이 자동으로 해결되므로 훨씬 안전하고 코드도 줄어듭니다." },
    ],
    related: ["접근성", "CSS Flexbox와 Grid", "반응형"],
  },

  "CSS Flexbox와 Grid": {
    summary: "Flexbox(플렉스박스)는 요소들을 가로 또는 세로 '한 줄' 방향으로 정렬할 때 쓰고, Grid(그리드)는 가로와 세로 '바둑판' 모양으로 칸을 나눌 때 쓴다. 상단 메뉴바나 버튼 묶음처럼 한 방향 배치는 Flex가, 카드 목록이나 전체 페이지 틀처럼 격자 배치는 Grid가 편하다.",
    level: "기초",
    tags: ["CSS", "레이아웃"],
    updated: "2026-12-10",
    analogy: "Flexbox는 한 줄로 줄 선 사람들 사이의 간격과 높이를 맞추는 '줄 세우기'이고, Grid는 바둑판처럼 가로·세로 칸을 미리 그려 두고 그 칸에 알맞게 물건을 올려놓는 '수납장 배치'다.",
    why: "예전 CSS에서는 상자를 화면 한가운데 놓거나 카드 여러 개를 나란히 세우려면 복잡한 꼼수를 써야 했고 화면 크기가 바뀔 때마다 틀이 깨지기 쉬웠다. Flexbox와 Grid를 쓰면 정렬, 간격, 남은 공간 나누기를 몇 줄만으로 깔끔하게 해결할 수 있다.",
    flow: [
      { title: "배치 방향 정하기", desc: "한 방향(가로 혹은 세로) 나열이면 Flex, 행과 열을 동시에 잡으려면 Grid를 고른다." },
      { title: "부모 상자에 선언", desc: "정렬할 아이템들을 감싼 부모 요소에 display: flex 또는 display: grid를 적는다." },
      { title: "진행 방향 배치", desc: "Flex는 justify-content로 좌우(주축)를 맞추고, Grid는 grid-template-columns로 칸 너비를 나눈다." },
      { title: "교차 방향 정렬", desc: "align-items로 위아래 가운데 정렬 같은 교차 방향 높이를 맞춘다." },
      { title: "사이 간격 띄우기", desc: "요소들 사이는 일일이 margin을 계산하지 않고 gap 속성 한 줄로 띄운다." },
    ],
    flowNote: "Flex와 Grid는 둘 중 하나만 골라야 하는 경쟁 관계가 아니다. 전체 페이지의 큰 틀(사이드바 + 본문)은 Grid로 나누고, 각 구역 안의 버튼이나 글자 정렬은 Flex로 처리하는 식으로 함께 쓰는 경우가 가장 많다.",
    concepts: [
      { term: "주축과 교차축", desc: "Flex가 가로 방향(row)이면 가로가 주축, 세로가 교차축이다. 세로 방향(column)이면 반대가 된다." },
      { term: "flex: 1", desc: "줄 안에서 다른 요소들이 차지하고 남은 빈 공간을 이 요소가 꽉 채우도록 늘려 준다." },
      { term: "fr (비율 단위)", desc: "Grid에서 남은 공간을 몇 대 몇으로 나눌지 정할 때 쓰는 비율 단위(예: 1fr 2fr)." },
      { term: "auto-fill + minmax", desc: "화면이 넓어지면 한 줄에 카드 4개, 좁아지면 2개처럼 화면 폭에 맞춰 칸 개수를 자동으로 조절해 주는 편리한 조합." },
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
      "아이템 사이를 띄울 때는 각자 margin을 주지 말고 부모에 gap: 16px처럼 gap을 쓰는 게 훨씬 깔끔하다.",
      "Flex 안의 긴 글자가 줄어들지 않고 옆으로 삐져나갈 때는 해당 아이템에 min-width: 0을, 버튼이 찌그러지면 flex-shrink: 0을 넣어 보자.",
      "카드 목록을 반응형으로 만들 때는 repeat(auto-fill, minmax(220px, 1fr))를 쓰면 별도 미디어 쿼리 없이도 잘 동작한다.",
    ],
    qa: [
      { q: "Flexbox와 Grid 중 어떤 걸 써야 할지 헷갈려요.", a: "요소들을 한 줄(가로 또는 세로)로 줄 세워 간격과 정렬을 맞출 때는 Flexbox가 쉽습니다. 반대로 대시보드나 갤러리처럼 가로와 세로 칸의 크기를 먼저 딱 정해 두고 배치할 때는 Grid가 편합니다. 실무에서는 페이지 전체 구역은 Grid로, 그 안의 작은 버튼·메뉴 줄은 Flex로 섞어 씁니다." },
    ],
    related: ["반응형", "Tailwind CSS", "레이아웃과 페인트"],
  },

  "브라우저 저장소": {
    summary: "브라우저에 데이터를 저장해 두는 공간은 크게 쿠키(Cookie), localStorage, sessionStorage, IndexedDB 4가지가 있다. 로그인 증표처럼 보안이 중요한 값은 자바스크립트가 못 건드리는 HttpOnly 쿠키에, 다크모드 같은 가벼운 설정은 localStorage에, 아주 큰 데이터는 IndexedDB에 저장한다.",
    level: "기초",
    tags: ["브라우저", "보안"],
    updated: "2026-12-10",
    analogy: "쿠키는 가게에 들어갈 때마다 카운터에 자동으로 내미는 회원 카드, localStorage는 집 안 개인 서랍(꺼내 보기 전엔 서버도 모르고 껐다 켜도 남아 있음), sessionStorage는 호텔 방 금고(체크아웃해서 탭을 닫으면 비워짐), IndexedDB는 대용량 창고다.",
    why: "일반 React 상태(state)는 페이지를 새로고침하면 모두 날아간다. 그렇다고 아무 데이터나 아무 곳에 넣으면 문제가 생긴다. 예를 들어 로그인 토큰을 localStorage에 넣으면 악성 스크립트 공격(XSS) 한 번에 그대로 털릴 수 있고, 큰 데이터를 쿠키에 넣으면 서버에 요청을 보낼 때마다 불필요하게 같이 실려 나가 속도가 느려진다.",
    flow: [
      { title: "데이터 성격 파악", desc: "로그인 토큰(민감함) / 화면 테마(안 민감함) / 대용량 파일 중 무엇인지 나눈다." },
      { title: "서버와 매번 주고받을지 결정", desc: "요청할 때마다 서버가 확인해야 하는 정보(로그인 상태 등)는 쿠키를 쓴다." },
      { title: "유지 기간 고르기", desc: "브라우저 탭을 닫으면 지워져야 하면 sessionStorage, 계속 남아 있어야 하면 localStorage를 쓴다." },
      { title: "크기 확인", desc: "사진이나 오프라인 DB처럼 수 MB 이상의 큰 데이터는 IndexedDB를 쓴다." },
    ],
    flowNote: "Next.js처럼 서버에서 화면을 먼저 그리는 환경(SSR)에서는 아직 브라우저(window)가 없기 때문에, localStorage는 화면이 브라우저에 뜬 뒤(useEffect 안)에 읽어야 에러가 나지 않는다.",
    concepts: [
      { term: "쿠키 (Cookie)", desc: "약 4KB의 작은 저장소. 같은 사이트 서버로 요청을 보낼 때마다 자동으로 함께 전송된다. HttpOnly 옵션을 켜면 자바스크립트로 훔쳐볼 수 없어 안전하다." },
      { term: "localStorage", desc: "약 5MB까지 저장 가능. 같은 사이트의 모든 탭이 공유하며 사용자가 지우지 않는 한 브라우저를 껐다 켜도 유지된다." },
      { term: "sessionStorage", desc: "탭 하나마다 따로 생기는 임시 저장소. 해당 탭을 닫으면 그 즉시 사라진다." },
      { term: "IndexedDB", desc: "브라우저 안에 내장된 대용량 데이터베이스. 인터넷이 끊겨도 동작하는 메모장·오프라인 앱에서 주로 쓴다." },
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
      "로그인 토큰(JWT 등)이나 개인정보는 localStorage에 넣지 말고, 서버가 내려주는 HttpOnly 쿠키로 관리하는 것이 기본이다.",
      "localStorage는 글자(문자열)만 저장할 수 있으므로 객체나 배열을 넣을 때는 JSON.stringify로 글자로 바꾸고, 꺼낼 때 JSON.parse로 되돌린다.",
      "다른 브라우저 탭에서 localStorage 값이 바뀌면 storage 이벤트로 변화를 감지할 수 있다.",
    ],
    qa: [
      { q: "로그인 토큰(JWT)을 localStorage에 저장하면 왜 위험한가요?", a: "localStorage는 자바스크립트 코드로 누구나 읽을 수 있습니다. 만약 사이트 어딘가에 악성 스크립트가 침투(XSS 공격)하면 해커가 단 한 줄의 코드로 토큰을 빼돌릴 수 있습니다. 반면 HttpOnly 옵션이 붙은 쿠키는 자바스크립트가 아예 접근할 수 없어 훨씬 안전합니다(쿠키를 노리는 CSRF 공격은 SameSite 설정 등으로 막습니다)." },
    ],
    related: ["프론트엔드 인증 처리", "useEffect와 의존성 배열", "하이드레이션 불일치"],
  },

  "npm과 패키지 관리": {
    summary: "npm은 다른 개발자들이 만들어 둔 유용한 코드 묶음(패키지)을 내 프로젝트에 설치하고 실행 명령어를 관리해 주는 도구다. package.json에는 필요한 도구 목록과 대략적인 버전 범위를 적어 두고, lock 파일(package-lock.json)에는 실제로 깔린 정확한 버전을 기록한다.",
    level: "기초",
    tags: ["npm", "빌드"],
    updated: "2026-12-10",
    analogy: "package.json은 '우유 1리터 아무 브랜드나 사 와'라고 적은 장보기 메모이고, lock 파일은 '서울우유 1L, 2026년산, 바코드 8801...'처럼 정확히 무엇을 샀는지 찍힌 영수증이다. 팀원이나 배포 서버가 이 영수증(lock 파일)을 보고 장을 보면 모두가 100% 똑같은 재료를 갖게 된다.",
    why: "lock 파일 없이 '아무 최신 버전이나 깔아 줘'라고 하면 어제 설치한 내 컴퓨터와 오늘 설치한 동료 컴퓨터, 배포 서버에 조금씩 다른 버전이 깔릴 수 있다. 그러면 '내 컴퓨터에서는 잘 되는데 서버에서만 에러 난다'는 골치 아픈 문제가 터진다.",
    flow: [
      { title: "목록 파일 만들기", desc: "npm init -y 명령으로 프로젝트 명세서인 package.json을 만든다." },
      { title: "패키지 설치하기", desc: "실제 서비스에 들어갈 도구는 npm i react, 개발·테스트용 도구는 npm i -D vitest로 나누어 깐다." },
      { title: "버전 기록", desc: "package.json에는 허용 버전 범위(^19.0.0)가, package-lock.json에는 실제로 깔린 정확한 버전이 적힌다." },
      { title: "명령어 실행", desc: "npm run dev를 치면 scripts 항목에 적어 둔 개발 서버 실행 명령어가 돌아간다." },
      { title: "똑같은 환경 복원", desc: "자동 배포(CI) 서버에서는 npm ci를 실행해 lock 파일에 적힌 버전 그대로 한 치 오차 없이 설치한다." },
    ],
    flowNote: "package-lock.json은 모두가 같은 버전을 쓰기 위해 꼭 Git에 올려(커밋해) 두어야 하고, 실제로 설치된 무거운 폴더인 node_modules는 Git에 올리지 않는다. pnpm이나 yarn 같은 다른 도구를 쓸 때는 한 프로젝트에 섞어 쓰지 않는다.",
    concepts: [
      { term: "SemVer (숫자 3개 버전 규칙)", desc: "큰변화.기능추가.버그수정(MAJOR.MINOR.PATCH) 순서다. 맨 앞 숫자(MAJOR)가 올라가면 기존 코드가 깨질 수 있다는 뜻이다." },
      { term: "^ 와 ~ 기호", desc: "^1.2.3은 맨 앞 숫자 1이 유지되는 선에서 최신(1.x.x)을, ~1.2.3은 가운데 숫자 2까지 유지되는 최신(1.2.x)을 허용한다는 뜻이다." },
      { term: "devDependencies (개발 전용)", desc: "TypeScript나 테스트 도구처럼 개발할 때만 필요하고, 최종 사용자에게 보낼 완성본에는 들어가지 않는 도구 목록." },
      { term: "npx", desc: "내 컴퓨터에 영구 설치하지 않고 패키지의 실행 도구를 일회성으로 잠깐 내려받아 실행할 때 쓴다." },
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
      "package-lock.json은 반드시 Git에 커밋하고, 자동 배포(CI) 환경에서는 npm ci를 사용한다.",
      "실제 웹사이트 실행에 필요 없는 테스트·문법 검사 도구는 -D 옵션을 붙여 devDependencies로 설치한다.",
      "맨 앞 숫자(MAJOR)가 바뀌는 큰 업데이트를 할 때는 변경 안내 문서를 읽고 하나씩 천천히 올린다.",
    ],
    qa: [
      { q: "npm install 대신 npm ci를 쓰는 이유는 무엇인가요?", a: "npm install은 package.json의 허용 범위(^ 등) 안에서 더 새로운 버전이 나오면 몰래 올려서 lock 파일을 고칠 수도 있습니다. 반면 npm ci는 기존 node_modules 폴더를 싹 비우고 lock 파일에 적힌 정확한 버전만 설치하며, 두 파일이 어긋나 있으면 바로 에러를 내어 주므로 배포 서버에서 항상 똑같은 결과를 보장합니다." },
    ],
    related: ["Vite로 프로젝트 만들기", "모듈 import·export", "Vite와 Turbopack"],
  },

  "Vite로 프로젝트 만들기": {
    summary: "Vite(비트)는 React 같은 프론트엔드 프로젝트를 빠르고 간편하게 시작하고 빌드해 주는 도구다. 개발할 때는 전체 파일을 한꺼번에 묶지 않고 브라우저가 요청하는 파일만 즉시 내어주어 서버가 1초 만에 켜지며, 터미널 명령어 한 줄로 React + TypeScript 프로젝트를 바로 만들 수 있다.",
    level: "기초",
    tags: ["Vite", "빌드", "시작하기"],
    updated: "2026-12-10",
    analogy: "예전 빌드 도구(webpack)가 손님이 문 열기 전에 100가지 요리를 미리 다 만들어 놓고 시작하는 뷔페였다면, Vite는 손님(브라우저)이 지금 주문한 메뉴 한 접시만 즉석에서 내어주는 주문식 식당이다. 그래서 가게 문을 여는 데(개발 서버 시작) 기다리는 시간이 거의 없다.",
    why: "예전 방식은 코드가 늘어날수록 개발 서버를 켜거나 파일 하나를 고쳐 저장할 때마다 수십 초씩 기다려야 해서 작업 흐름이 끊겼다. Vite는 내가 고친 파일 딱 하나만 쏙 바꿔 끼워 주기 때문에 프로젝트가 커져도 저장하자마자 화면이 바로 바뀐다.",
    flow: [
      { title: "프로젝트 뼈대 생성", desc: "npm create vite@latest my-app -- --template react-ts 명령으로 기본 폴더를 만든다." },
      { title: "필요한 패키지 설치", desc: "폴더로 들어가(cd my-app) npm i를 실행해 React 등을 내려받는다." },
      { title: "개발 서버 켜기", desc: "npm run dev를 치면 브라우저가 요청한 파일만 번역해 주고, 고친 부분만 즉시 갈아 끼운다(HMR)." },
      { title: "배포용 압축 빌드", desc: "개발이 끝나면 npm run build로 파일을 묶고 압축해 dist 폴더에 최종 결과물을 만든다." },
      { title: "최종 결과 미리보기", desc: "npm run preview로 방금 만든 dist 폴더가 잘 작동하는지 내 컴퓨터에서 먼저 확인한다." },
    ],
    flowNote: "Vite로 만든 기본 React 앱은 브라우저에서 화면을 그리는 단일 페이지 앱(SPA)이다. 검색 엔진 노출(SEO)이 아주 중요하거나 서버에서 미리 HTML을 만들어 보내야 한다면 Next.js 같은 프레임워크를 함께 고려한다.",
    concepts: [
      { term: "ESM 개발 서버", desc: "브라우저가 기본으로 지원하는 자바스크립트 파일 불러오기(ES Module) 기능을 이용해, 개발 중엔 파일을 미리 뭉치지 않고 필요한 파일만 바로 전달하는 방식." },
      { term: "HMR (빠른 화면 교체)", desc: "코드를 고치고 저장했을 때 페이지 전체를 새로고침하지 않고 바뀐 컴포넌트만 쏙 교체해서, 입력 중이던 값(state)을 날리지 않게 해 주는 기능." },
      { term: "환경 변수 (VITE_)", desc: ".env 파일에 적어 두는 설정값. 보안을 위해 이름이 VITE_로 시작하는 변수만 브라우저 화면 코드에서 읽을 수 있다." },
      { term: "경로 별칭(alias)", desc: "../../../components/Button처럼 복잡하게 거슬러 올라가는 대신 @/components/Button처럼 짧게 부르도록 정하는 별명." },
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
      "결제 비밀키나 관리자 비밀번호처럼 숨겨야 하는 값은 절대 VITE_ 환경 변수에 넣지 말자. 브라우저로 나가는 코드에 그대로 노출된다.",
      "내 컴퓨터에서 백엔드 서버와 통신할 때 출처가 달라 막히는 문제(CORS)가 생기면 vite.config.ts의 server.proxy 설정으로 간단히 우회할 수 있다.",
      "@/ 같은 경로 별명을 쓸 때는 vite.config.ts와 tsconfig.json 두 군데에 똑같이 적어 줘야 에디터와 빌드 모두 정상 동작한다.",
    ],
    qa: [
      { q: "Vite는 왜 예전 도구(webpack)보다 개발 서버가 훨씬 빠른가요?", a: "webpack은 프로젝트를 켤 때 모든 파일을 읽고 하나로 묶은(번들링) 뒤에야 서버를 열어 줍니다. 반면 Vite는 최신 브라우저가 파일을 직접 불러오는 기능(ES 모듈)을 활용해, 지금 화면에 당장 필요한 파일만 그때그때 변환해서 보내 주기 때문에 파일이 수천 개여도 1초 만에 시작할 수 있습니다." },
    ],
    related: ["npm과 패키지 관리", "Vite와 Turbopack", "React란 무엇인가"],
  },
};
