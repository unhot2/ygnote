import type { Article } from "../types";

/** React 탭: JavaScript·TypeScript 기초 */
export const REACT_JS_ARTICLES: Record<string, Article> = {
  "var·let·const": {
    summary: "변수를 만드는 세 가지 방법 중 var는 옛날 방식이라 예상치 못한 버그를 만들기 쉬워 쓰지 않습니다. 평소에는 값을 바꿀 수 없는 const를 쓰고, 나중에 다른 값을 다시 넣어야 할 때만 let을 씁니다.",
    level: "기초",
    tags: ["JavaScript", "기초"],
    updated: "2026-12-10",
    analogy:
      "const는 이름표를 딱 붙여 놓은 상자입니다. 이 이름표를 다른 상자로 옮길 수는 없지만, 상자 안에 들어 있는 물건(객체나 배열 속 값)은 바꿀 수 있습니다. let은 이름표를 떼어서 아예 다른 상자에 다시 붙일 수 있습니다. 반면 var는 방 안 서랍({ }) 안에 넣었든 밖에 두었든 방 전체(함수) 어디서나 튀어나와 이름표가 겹쳐 버리는 낡은 방식입니다.",
    why: "var를 쓰면 반복문(for) 안에서 잠깐 만든 변수가 반복문 바깥에서도 살아 있거나, 잠시 뒤 실행되는 코드들이 전부 마지막 숫자 하나만 가리키는 황당한 버그가 생깁니다. 특히 React(리액트)에서는 화면 상태를 직접 고치지 않고 새 값으로 갈아끼우는 방식을 많이 쓰기 때문에 const가 기본이 됩니다.",
    flow: [
      { title: "유효 범위 확인", desc: "let과 const는 중괄호({ }) 안에서만 살아 있고, var는 중괄호를 무시하고 함수 전체에 퍼집니다." },
      { title: "선언 전 접근 막기", desc: "코드를 읽기 전 변수 이름부터 미리 등록(호이스팅)되는데, var는 '빈 값(undefined)'으로 넘어가 버리고 let/const는 선언 줄 전까지 접근을 에러로 막아 줍니다." },
      { title: "새 값 다시 넣기", desc: "let은 '='로 다른 값을 다시 넣을 수 있고, const는 다시 넣으려 하면 에러(TypeError)가 납니다. 단, const 상자 안의 객체 속성이나 배열 요소는 바뀔 수 있습니다." },
      { title: "실전 선택", desc: "무조건 const로 시작하고, 정말 값을 갈아끼워야 하는 카운터 같은 변수만 let으로 바꿉니다. var는 아예 쓰지 않습니다." },
    ],
    flowNote:
      "선언하기 전에 변수를 실수로 쓰면 let과 const는 '아직 준비 안 됐어요(ReferenceError)'라고 바로 알려 줍니다. 이 안전 구간을 TDZ(일시적 사각지대)라고 부르며, 덕분에 조용히 undefined가 들어가 버그가 숨는 일을 막아 줍니다.",
    concepts: [
      { term: "블록 스코프(중괄호 범위)", desc: "if문이나 for문 같은 중괄호 { } 안에서 만든 변수는 그 안에서만 쓸 수 있는 규칙입니다. let과 const가 따릅니다." },
      { term: "함수 스코프(함수 범위)", desc: "중괄호를 무시하고 함수 전체 어디서든 변수가 보이는 규칙입니다. var가 따르기 때문에 범위가 너무 넓어져 꼬이기 쉽습니다." },
      { term: "호이스팅(미리 등록)", desc: "자바스크립트가 코드를 실행하기 전에 '이런 변수들이 있구나' 하고 이름부터 맨 위로 끌어올려 기억해 두는 동작입니다." },
      { term: "TDZ(선언 전 접근 금지 구간)", desc: "let이나 const 변수가 코드 윗줄에서 미리 등록은 되었지만 실제 선언 줄을 만나기 전까지의 구간입니다. 이때 건드리면 에러가 나서 실수를 바로 잡을 수 있습니다." },
    ],
    code: [
      {
        file: "scope.js",
        lang: "JavaScript",
        code: `// var: 블록을 무시하고 함수 전체에서 보인다
if (true) { var a = 1; let b = 2; }
console.log(a);   // 1
console.log(b);   // ReferenceError: b is not defined

// 비동기 콜백에서의 차이
for (var i = 0; i < 3; i++) setTimeout(() => console.log("var", i));   // var 3, var 3, var 3
for (let j = 0; j < 3; j++) setTimeout(() => console.log("let", j));   // let 0, let 1, let 2

// const: 재할당 불가, 내용 변경은 가능
const user = { name: "윤규" };
user.name = "YG";        // OK
// user = {};            // TypeError: Assignment to constant variable.

// React에서는 내용 변경도 하지 않는다 (새 객체로 교체)
const next = { ...user, name: "새 이름" };`,
      },
    ],
    points: [
      "처음 변수를 만들 때는 무조건 const를 씁니다. 나중에 값을 다시 넣어야 할 때만 let으로 고치고, var는 쓰지 않습니다(코드 검사 도구 ESLint에서도 금지합니다).",
      "const는 '안의 내용물까지 영원히 얼린다'는 뜻이 아니라 '이 변수 이름에 다른 값을 다시 연결하지 않는다'는 뜻입니다. 내용물까지 못 바꾸게 하려면 Object.freeze나 TypeScript의 readonly를 씁니다.",
      "React의 상태(state) 변수도 const로 받고, 값을 바꿀 때는 함께 받은 전용 변경 함수(setter)만 호출합니다.",
    ],
    qa: [
      {
        q: "var, let, const는 어떻게 다른가요?",
        a: "var는 중괄호를 무시하고 함수 전체에서 보이며, 선언하기 전에 읽어도 에러 대신 undefined가 나와 버그를 찾기 어렵습니다. 반면 let과 const는 중괄호 안에서만 유효하고 선언 전에 쓰면 바로 에러를 내 주어 안전합니다. 그중 let은 나중에 다른 값을 다시 넣을 수 있고, const는 한 번 정한 값을 바꿀 수 없어 기본으로 사용합니다.",
      },
    ],
    related: ["스코프와 클로저", "ES6+ 핵심 문법", "이벤트 루프"],
  },

  "ES6+ 핵심 문법": {
    summary: "구조 분해, 전개 연산자(...), 화살표 함수, 템플릿 문자열, 옵셔널 체이닝(?.), 널 병합(??)은 React 코드에서 매일 쓰는 필수 문법입니다. 특히 ... 문법은 기존 데이터를 건드리지 않고 새 복사본을 만들어 수정할 때 꼭 필요합니다.",
    level: "기초",
    tags: ["JavaScript", "기초"],
    updated: "2026-12-10",
    analogy:
      "구조 분해는 택배 상자를 열어서 필요한 물건만 꺼내 내 책상에 이름을 붙여 놓는 것이고, 전개 연산자(...)는 상자 속 물건을 새 상자에 그대로 쏟아부은 뒤 바꿀 물건만 하나 교체하는 것입니다. 옵셔널 체이닝(?.)은 문이 닫혀 있으면 굳이 열다가 부딪히지 않고 그냥 지나가는 안전한 확인법입니다.",
    why: "React에서는 부모가 넘겨준 값(props)을 꺼낼 때 구조 분해를 쓰고, 화면 상태(state)를 바꿀 때 ...로 새 객체나 배열을 만들며, 서버에서 온 데이터가 비어 있을 때 에러가 나지 않게 ?.로 안전하게 읽습니다. 이 문법들이 손에 익지 않으면 React 예제 코드를 읽는 것부터 막히게 됩니다.",
    flow: [
      { title: "필요한 값만 꺼내기 (구조 분해)", desc: "const { name, age } = user처럼 점(.)을 여러 번 찍지 않고 객체나 배열에서 원하는 값만 쏙 뽑아 변수로 만듭니다." },
      { title: "복사하고 일부만 바꾸기 (전개 ...)", desc: "{ ...obj, key: 새값 }이나 [...arr, 새항목]으로 기존 값을 복사한 새 덩어리를 만들어 원본이 망가지지 않게 합니다." },
      { title: "비어 있어도 안 터지게 읽기 (?.)", desc: "user?.address?.city처럼 중간 값이 비어 있어도(null이나 undefined) 에러를 내지 않고 조용히 undefined로 끝냅니다." },
      { title: "비었을 때 기본값 채우기 (??)", desc: "값 ?? '기본'은 진짜 값이 비어 있을 때(null, undefined)만 기본값을 쓰고, 숫자 0이나 빈 글자('')는 그대로 살려 둡니다." },
    ],
    flowNote:
      "... 복사는 겉껍질 한 겹만 새로 만드는 '얕은 복사'입니다. 객체 안에 또 객체나 배열이 들어 있다면, 그 안쪽 값까지 바꿀 때는 안쪽도 ...로 한 번 더 복사해 주어야 원본이 같이 바뀌지 않습니다.",
    concepts: [
      { term: "화살표 함수 (=>)", desc: "(a) => a * 2처럼 함수를 짧게 쓰는 문법입니다. 바깥의 this를 그대로 물려받아 콜백 함수로 자주 씁니다." },
      { term: "템플릿 문자열 (` `)", desc: "작은따옴표 대신 백틱(`)을 쓰고 안에 ${변수}를 넣으면 더하기(+) 없이 문장 안에 값을 자연스럽게 끼워 넣을 수 있습니다." },
      { term: "옵셔널 체이닝 (?.)", desc: "왼쪽 값이 비어 있으면(null/undefined) 더 안쪽으로 들어가지 않고 멈춰서 undefined를 돌려주는 안전장치입니다." },
      { term: "널 병합 연산자 (??)", desc: "왼쪽이 null이나 undefined일 때만 오른쪽 기본값을 쓰는 문법입니다. ||와 달리 숫자 0을 '없는 값' 취급하지 않습니다." },
      { term: "배열 메서드 (map, filter 등)", desc: "원본 배열을 직접 고치지 않고, 조건에 맞게 걸러내거나(filter) 모양을 바꾼(map) 새 배열을 돌려줍니다." },
    ],
    code: [
      {
        file: "es6.js",
        lang: "JavaScript",
        code: `// 구조 분해 + 기본값 + 이름 바꾸기
const { name, age = 0, address: { city } = {} } = user;
function Profile({ name, onEdit }) { /* props 구조 분해 */ }

// 전개로 불변 업데이트
const todo = { id: 1, title: "공부", done: false, tags: ["js"] };
const doneTodo = { ...todo, done: true };                 // 새 객체
const tagged = { ...todo, tags: [...todo.tags, "react"] }; // 중첩 배열도 새로
const removed = todos.filter((t) => t.id !== 1);          // 삭제
const toggled = todos.map((t) => (t.id === 1 ? { ...t, done: !t.done } : t));  // 수정

// ?. 와 ??
const city2 = res?.data?.user?.address?.city ?? "미입력";
const count = 0;
console.log(count || 10);   // 10  ← 0을 거짓으로 봄
console.log(count ?? 10);   // 0   ← null/undefined만 대체

// 템플릿 문자열
const msg = \`\${name}님, 주문 \${items.length}건이 접수되었습니다.\`;`,
      },
    ],
    points: [
      "숫자 0이나 빈 문자열(\"\")도 정상적인 데이터로 취급해야 한다면 || 대신 ??를 씁니다.",
      "배열에 항목을 추가·수정·삭제할 때는 원본을 바꾸는 push, splice 대신 ..., map, filter로 새 배열을 만들어야 React가 '값이 바뀌었구나' 하고 화면을 다시 그립니다.",
      "객체가 몇 겹씩 깊게 들어가 있어 ... 쓰기가 너무 복잡하다면 데이터 구조를 평평하게 펴거나 Immer(복사본 작성을 도와주는 라이브러리) 사용을 고민해 보세요.",
    ],
    qa: [
      {
        q: "??와 ||는 둘 다 기본값을 주는 것 같은데 무슨 차이인가요?",
        a: "||는 왼쪽 값이 0, 빈 문자열(\"\"), false여도 무조건 '없는 셈' 치고 오른쪽 기본값을 써 버립니다. 예를 들어 재고가 0개인데 기본값 10이 나와 버릴 수 있죠. 반면 ??는 진짜 값이 비어 있는 null이나 undefined일 때만 오른쪽 기본값을 쓰기 때문에, 0이나 빈 문자열을 소중히 지켜야 할 때 훨씬 안전합니다.",
      },
    ],
    related: ["var·let·const", "this", "useState"],
  },

  "스코프와 클로저": {
    summary: "스코프는 '변수가 살아 있는 범위'이고, 클로저는 '함수가 자신이 태어날 때 주변에 있던 변수를 기억하고 들고 다니는 성질'입니다. React에서 버튼 클릭 함수나 useEffect 안의 코드가 그 당시 화면의 상태 값을 기억하는 이유가 바로 클로저 때문입니다.",
    level: "중급",
    tags: ["JavaScript", "함수"],
    updated: "2026-12-10",
    analogy:
      "클로저는 여행 갈 때 챙겨 온 폴라로이드 사진 한 장과 같습니다. 집(바깥 함수)을 떠나 멀리 가더라도 사진 속에 찍힌 가족(기억해 둔 변수)을 언제든 꺼내 볼 수 있습니다. 하지만 사진은 '찍은 그 순간'의 모습이라서, 나중에 집에 변화가 생겨도 옛날 사진 속 모습은 바뀌지 않습니다. 이것이 React에서 오래된 값을 붙잡고 있는 문제(stale closure)의 정체입니다.",
    why: "\"타이머(setInterval) 안에서 숫자가 계속 0으로만 찍혀요\", \"버튼을 눌렀는데 방금 바뀐 값이 아니라 옛날 값이 나와요\" 같은 React의 단골 버그는 클로저를 알면 원인이 한눈에 보입니다. 나만의 훅(커스텀 훅)이나 입력 지연 처리(디바운스)도 모두 이 원리로 만듭니다.",
    flow: [
      { title: "태어난 곳 기준 결정 (렉시컬 스코프)", desc: "함수가 볼 수 있는 바깥 변수는 함수가 '어디서 실행됐는지'가 아니라 코드상 '어디에 적혀 있는지'로 정해집니다." },
      { title: "가까운 곳부터 찾기 (스코프 체인)", desc: "변수를 찾으려면 먼저 내 함수 안을 보고, 없으면 바로 한 단계 바깥, 그래도 없으면 전역 순서로 올라가며 찾습니다." },
      { title: "변수 기억하기 (클로저)", desc: "안쪽 함수를 바깥으로 내보내면 바깥 함수가 끝나도 그 안쪽 함수가 바깥 변수를 계속 기억하고 사용합니다." },
      { title: "React 화면에서의 동작", desc: "React 컴포넌트가 화면을 한 번 그릴 때마다 함수가 새로 실행되고, 그때 만들어진 클릭 함수들은 '그 순간'의 상태 값을 사진처럼 기억합니다." },
    ],
    flowNote:
      "React에서 매 렌더링(화면 그리기)은 '그 순간 찍은 스냅샷 사진' 한 장입니다. 클릭 함수 안에 들어 있는 count는 클릭된 그 화면이 그려질 당시의 숫자이기 때문에, setCount를 불렀다고 해서 지금 실행 중인 함수 속 count 숫자가 마법처럼 바뀌지는 않고 다음 화면에서 새 숫자를 기억한 새 함수가 만들어집니다.",
    concepts: [
      { term: "렉시컬 스코프", desc: "함수를 어디서 부르는지가 아니라, 코드를 '작성한 위치'를 기준으로 바깥 변수를 볼 수 있는 규칙입니다." },
      { term: "클로저(Closure)", desc: "함수와 그 함수가 만들어질 때 주변에 있던 변수 보따리가 한 세트로 묶여 기억되는 현상입니다." },
      { term: "정보 은닉", desc: "클로저를 이용하면 바깥에서 함부로 값을 못 고치고 정해진 함수로만 다루게 숨겨진 변수를 만들 수 있습니다." },
      { term: "stale closure(오래된 값 기억 문제)", desc: "옛날 화면이 그려질 때 만들어진 함수가 최신 상태 값을 모르고 과거 값을 계속 붙잡고 있는 버그입니다." },
    ],
    code: [
      {
        file: "closure.ts",
        lang: "TypeScript",
        code: `// 클로저로 private 상태 만들기
function createCounter() {
  let count = 0;                       // 바깥에서 직접 접근 불가
  return {
    increment: () => ++count,
    get: () => count,
  };
}
const c = createCounter();
c.increment(); c.increment();
console.log(c.get());   // 2

// React: 렌더링마다 다른 클로저
function Counter() {
  const [count, setCount] = useState(0);

  const handleClick = () => {
    setCount(count + 1);
    setCount(count + 1);               // 같은 렌더링의 count(0)를 봄 → 결과 1
    console.log(count);                // 0 (이 핸들러가 기억하는 값)
  };

  const handleClickFixed = () => {
    setCount((c) => c + 1);
    setCount((c) => c + 1);            // ✅ 업데이트 함수는 최신 값을 받음 → 결과 2
  };
  return <button onClick={handleClick}>{count}</button>;
}`,
      },
    ],
    points: [
      "직전 상태 값을 바탕으로 계산해야 할 때는 setCount(count + 1) 대신 setCount(c => c + 1)처럼 함수 형태로 넘겨 항상 최신 값을 받으세요.",
      "setInterval이나 이벤트 리스너처럼 한 번 등록해 두고 오래 쓰는 함수는 useEffect 의존성 배열에 필요한 값을 빠뜨리지 않거나 useRef로 최신 값을 바라보게 합니다.",
      "클로저는 기억하는 변수를 메모리에서 지우지 못하게 붙잡고 있으므로, 아주 큰 데이터를 오래 살아있는 콜백에서 붙잡지 않도록 주의합니다.",
    ],
    qa: [
      {
        q: "클로저를 한 문장으로 쉽게 설명하면 무엇인가요?",
        a: "함수가 자신이 태어난 환경의 바깥 변수들을 기억하고 있어서, 바깥 함수가 이미 끝난 뒤에도 그 변수들을 꺼내 쓸 수 있는 능력입니다. React에서는 각 렌더링 시점의 props와 state를 이벤트 핸들러가 기억하는 방식으로 자연스럽게 쓰이지만, 때로는 과거 값을 붙잡는 실수를 조심해야 합니다.",
      },
    ],
    related: ["stale closure", "var·let·const", "useEffect와 의존성 배열", "this"],
  },

  "this": {
    summary: "자바스크립트의 this는 '지금 이 함수를 부른 주체가 누구인가'를 가리키는 대명사입니다. 객체에 붙여서 부르면 그 객체가 되고, 혼자 떼어서 부르면 undefined(엄격 모드)가 되며, 화살표 함수는 자기 this 없이 바깥의 this를 그대로 씁니다.",
    level: "중급",
    tags: ["JavaScript", "함수"],
    updated: "2026-12-10",
    analogy:
      "this는 일상 대화의 '나'라는 단어와 똑같습니다. 같은 '내가 할게'라는 말도 누가 말하느냐(함수를 누가 호출하느냐)에 따라 가리키는 사람이 달라집니다. 반면 화살표 함수는 '나'라는 개념이 없어서 항상 옆에 서 있는 선배(바깥 코드)가 말하는 '나'를 그대로 가리킵니다.",
    why: "예전 React 클래스 컴포넌트 시절에는 버튼 클릭에 메서드를 넘길 때마다 this가 사라져서 에러가 나는 것이 가장 흔한 실수였습니다. 요즘 함수형 컴포넌트에서는 this를 거의 쓰지 않지만, 에러 바운더리(오류 잡는 클래스 컴포넌트)나 오래된 코드, 외부 라이브러리를 읽을 때 꼭 알아야 합니다.",
    flow: [
      { title: "객체.함수()로 부를 때", desc: "obj.method()처럼 앞 객체에 점(.)을 찍어 부르면 this는 그 앞의 객체(obj)가 됩니다." },
      { title: "함수만 떼어서 부를 때", desc: "const fn = obj.method; fn()처럼 떼어서 부르면 주인이 사라져 this가 undefined가 됩니다(엄격 모드 기준)." },
      { title: "new로 새 객체 만들 때", desc: "new Person()처럼 생성자로 부르면 this는 방금 새로 만들어진 빈 객체를 가리킵니다." },
      { title: "bind 등으로 직접 고정", desc: "call, apply, bind를 쓰면 '이 함수의 this는 무조건 이 객체야'라고 못 박아 둘 수 있습니다." },
      { title: "화살표 함수일 때", desc: "화살표 함수는 부르는 방식과 상관없이 자신이 적힌 자리 바로 바깥의 this를 그대로 물려받으며, bind로도 안 바뀝니다." },
    ],
    flowNote:
      "객체의 메서드를 button.addEventListener('click', obj.method)처럼 다른 함수에 통째로 넘겨주면, 나중에 호출될 때 앞의 obj.이 떨어져 나가 this를 잃어버립니다. 이럴 때는 화살표 함수로 () => obj.method()처럼 감싸거나 .bind(obj)로 묶어 주어야 합니다.",
    concepts: [
      { term: "동적 this", desc: "일반 함수의 this는 코드를 짤 때가 아니라 '실제로 함수를 부르는 순간' 어떤 모양으로 불렀는지에 따라 정해집니다." },
      { term: "bind", desc: "함수의 this가 딴 데로 새지 않도록 특정 객체에 영구히 고정한 새 함수를 만들어 줍니다." },
      { term: "화살표 함수의 this", desc: "함수가 불린 방식과 상관없이, 코드상 바로 바깥 공간의 this를 그대로 따라가는 성질입니다." },
      { term: "엄격 모드('use strict')", desc: "실수를 줄이기 위한 자바스크립트 안전 규칙입니다. 요즘 모듈 파일과 class 안에서는 기본으로 켜져 있어 일반 함수 호출의 this가 undefined가 됩니다." },
    ],
    code: [
      {
        file: "this.js",
        lang: "JavaScript",
        code: `const counter = {
  count: 0,
  inc() { this.count++; return this.count; },
  incLater() {
    setTimeout(function () { console.log(this?.count); }, 0);   // undefined (일반 함수 호출)
    setTimeout(() => console.log(this.count), 0);               // 0 → 바깥(inc의 this = counter)
  },
};

counter.inc();                 // 1  (this = counter)
const inc = counter.inc;
// inc();                      // TypeError: Cannot read properties of undefined

const bound = counter.inc.bind(counter);
bound();                       // 2

// 클래스: 메서드를 콜백으로 넘길 때 화살표 함수 필드로
class Timer {
  seconds = 0;
  tick = () => { this.seconds++; };         // ✅ this 고정
}
const t = new Timer();
setInterval(t.tick, 1000);`,
      },
    ],
    points: [
      "새로운 React 코드는 this가 필요 없는 함수형 컴포넌트와 훅(Hook)으로 작성하세요.",
      "클래스 메서드를 클릭 이벤트나 타이머에 넘겨야 한다면 화살표 함수로 정의하거나 화살표 함수로 한 번 감싸서 넘기세요.",
      "반대로 일반 객체 { ... } 안의 메서드를 화살표 함수로 적으면 this가 그 객체를 가리키지 않고 더 바깥을 보게 되므로 일반 메서드 문법(inc() { ... })을 씁니다.",
    ],
    qa: [
      {
        q: "화살표 함수와 일반 함수의 this는 어떻게 다른가요?",
        a: "일반 함수는 함수를 '어떻게 호출했느냐'에 따라 this가 매번 달라집니다(obj.fn()이면 obj, 그냥 fn()이면 undefined). 반면 화살표 함수는 자기만의 this를 갖지 않고, 자기가 선언된 위치의 바깥 this를 그대로 가져다 쓰기 때문에 콜백 안에서 this를 잃어버릴 걱정이 없습니다.",
      },
    ],
    related: ["스코프와 클로저", "프로토타입", "ES6+ 핵심 문법"],
  },

  "프로토타입": {
    summary: "자바스크립트의 모든 객체는 자신에게 없는 기능을 물려받을 수 있는 '상위 연결고리(프로토타입)'를 하나씩 가지고 있습니다. 우리가 쓰는 class 문법도 겉만 클래식할 뿐 속에서는 이 프로토타입 연결로 동작합니다.",
    level: "중급",
    tags: ["JavaScript", "객체"],
    updated: "2026-12-10",
    analogy:
      "집안의 요리 비법 수첩과 같습니다. 내가 모르는 요리법(메서드)을 쓸 때 먼저 내 수첩(내 객체)을 찾아보고, 없으면 부모님 수첩(프로토타입), 거기도 없으면 조부모님 수첩까지 거슬러 올라가며 찾습니다. 조상 끝까지 찾아도 없으면 그때서야 '모른다(undefined)'고 답합니다.",
    why: "우리가 만든 배열 [1, 2]에 따로 함수를 넣은 적이 없는데도 .map()이나 .filter()를 바로 쓸 수 있는 이유, 모든 객체가 .toString()을 가진 이유가 바로 프로토타입입니다. 직접 이걸 만질 일은 거의 없지만 자바스크립트가 Java 같은 언어와 다르게 동작하는 근본 원리를 알 수 있습니다.",
    flow: [
      { title: "내 객체 먼저 찾기", desc: "d.speak()를 부르면 먼저 d 자신에게 speak가 있는지 확인합니다." },
      { title: "연결고리 타고 올라가기", desc: "없으면 숨겨진 상위 링크([[Prototype]])를 따라 부모 객체(Dog.prototype, Animal.prototype)로 올라가며 찾습니다." },
      { title: "최상단에서 멈춤", desc: "가장 꼭대기(Object.prototype) 위에는 null이 있어서, 여기까지 못 찾으면 undefined가 됩니다." },
      { title: "class와의 관계", desc: "class 안에 적은 메서드들은 각 인스턴스(찍어 낸 객체)마다 복사되지 않고 클래스의 prototype 한 곳에 모여 있어 메모리를 아낍니다." },
    ],
    flowNote:
      "class에 메서드를 적으면 붕어빵(인스턴스)을 백만 개 찍어 내도 함수는 붕어빵 틀(prototype)에 딱 하나만 있어 메모리가 절약됩니다. 반면 클래스 필드에 화살표 함수를 적으면 붕어빵마다 함수가 새로 하나씩 생깁니다.",
    concepts: [
      { term: "[[Prototype]] (숨은 상위 링크)", desc: "모든 객체가 내부에 숨겨 둔 '내 부모가 누구인지' 가리키는 연결선입니다. Object.getPrototypeOf(객체)로 볼 수 있습니다." },
      { term: "prototype 속성", desc: "함수나 class가 가지고 있는 공용 창고 객체입니다. new로 만든 객체들은 이 창고를 자신의 상위 링크로 삼습니다." },
      { term: "프로토타입 체인", desc: "속성이나 메서드를 찾을 때까지 상위 링크를 따라 줄줄이 거슬러 올라가는 사슬 구조입니다." },
      { term: "프로토타입 오염(보안 취약점)", desc: "외부에서 들어온 악의적인 데이터(__proto__)가 최상위 Object.prototype을 고쳐 모든 객체의 속성이 망가지는 해킹 수법입니다." },
    ],
    code: [
      {
        file: "prototype.js",
        lang: "JavaScript",
        code: `class Animal {
  constructor(name) { this.name = name; }
  speak() { return this.name + " 소리를 낸다"; }
}
class Dog extends Animal {
  speak() { return this.name + " 멍멍"; }
}

const d = new Dog("바둑이");
console.log(d.speak());                                         // 바둑이 멍멍
console.log(Object.getPrototypeOf(d) === Dog.prototype);        // true
console.log(Object.getPrototypeOf(Dog.prototype) === Animal.prototype);  // true
console.log(d.hasOwnProperty("name"), d.hasOwnProperty("speak"));        // true false

// 배열 메서드도 프로토타입에서 온다
console.log([1, 2].map === Array.prototype.map);                // true

// ⚠️ 프로토타입 오염: 신뢰할 수 없는 JSON을 깊은 병합할 때
const payload = JSON.parse('{"__proto__": {"isAdmin": true}}');
// 취약한 merge 함수로 합치면 모든 객체에 isAdmin = true가 생길 수 있다`,
      },
    ],
    points: [
      "실무에서는 class 문법을 편하게 쓰되, 내부적으로는 프로토타입으로 연결되어 동작한다는 점만 이해하면 충분합니다.",
      "Array.prototype 같은 자바스크립트 기본 내장 프로토타입을 마음대로 수정하면 다른 라이브러리와 충돌하므로 절대 건드리지 마세요.",
      "외부에서 받은 JSON(데이터 문자열)을 객체에 깊게 합칠 때는 __proto__나 constructor 같은 특수 키가 섞여 있지 않은지 걸러 내는 검증된 라이브러리를 씁니다.",
    ],
    qa: [
      {
        q: "프로토타입 체인이란 무엇인가요?",
        a: "객체에서 어떤 속성이나 메서드를 찾을 때, 자신에게 없으면 숨겨진 상위 객체 링크([[Prototype]])를 따라 부모와 조상 객체로 올라가며 차례로 찾는 구조입니다. 이 덕분에 배열이나 객체들이 공통 기능을 일일이 복사하지 않고도 물려받아 쓸 수 있습니다.",
      },
    ],
    related: ["this", "ES6+ 핵심 문법", "스코프와 클로저"],
  },

  "이벤트 루프": {
    summary: "자바스크립트는 한 번에 한 가지 일만 처리할 수 있지만, 타이머나 서버 통신처럼 오래 기다려야 하는 일은 브라우저에 넘겨두고 그동안 다른 코드를 먼저 실행합니다. 이벤트 루프는 현재 작업이 끝날 때마다 대기 줄에서 완료된 콜백들을 순서대로 꺼내 실행해 주는 '교통정리 담당자'이며, Promise(마이크로태스크)가 setTimeout(일반 태스크)보다 항상 먼저 실행됩니다.",
    level: "중급",
    tags: ["JavaScript", "비동기", "브라우저"],
    updated: "2026-12-10",
    analogy:
      "요리사가 딱 한 명뿐인 작은 식당입니다. 오븐에 빵을 굽기 시작하면(비동기 요청) 빵이 다 익을 때까지 멍하니 기다리지 않고 다른 손님의 샐러드를 만듭니다. 오븐 타이머가 울리면 '빵 다 구워졌어요'라는 쪽지가 대기판(큐)에 붙고, 요리사는 지금 하던 샐러드를 끝낸 뒤에야 대기판을 확인합니다. 이때 급한 VIP 쪽지(Promise 같은 마이크로태스크)는 일반 쪽지(setTimeout)보다 무조건 먼저 처리합니다.",
    why: "\"setTimeout(..., 0)으로 0초를 줬는데 왜 바로 실행되지 않지?\", \"무거운 반복문을 돌리니 클릭도 안 되고 화면이 얼어붙어요\" 같은 현상은 모두 이벤트 루프 때문에 벌어집니다. 이 흐름을 알면 화면이 버벅거리는 원인을 찾아 해결할 수 있습니다.",
    flow: [
      { title: "지금 할 일 처리 (콜 스택)", desc: "일반 동기 코드가 위에서 아래로 한 번에 하나씩 실행됩니다." },
      { title: "오래 걸리는 일 맡기기 (Web API)", desc: "setTimeout, fetch(네트워크 요청), 클릭 대기 같은 일은 브라우저가 뒤에서 따로 맡아 처리합니다." },
      { title: "대기 줄에 줄 서기 (큐)", desc: "브라우저가 일을 끝내면 실행할 함수가 급한 줄(마이크로태스크 큐: Promise, await 이후) 또는 일반 줄(태스크 큐: setTimeout, 클릭)에 들어갑니다." },
      { title: "꺼내서 실행 (이벤트 루프)", desc: "콜 스택이 텅 비면 ① 급한 줄을 싹 비울 때까지 실행하고 ② 필요하면 화면을 다시 그린 뒤 ③ 일반 줄에서 하나를 꺼내 실행하는 일을 반복합니다." },
    ],
    flowNote:
      "메인 요리사(콜 스택)가 거대한 배열 정렬이나 무거운 반복문 하나를 붙잡고 몇 초씩 안 놓아주면, 브라우저는 그사이 화면을 다시 그리지도 못하고 클릭에도 반응할 수 없습니다. 0.05초(50ms)를 넘기는 무거운 작업을 Long Task(긴 작업)라고 하며, 사용자가 느끼는 클릭 반응 속도 점수(INP)를 크게 떨어뜨립니다.",
    concepts: [
      { term: "콜 스택(Call Stack)", desc: "지금 당장 실행 중인 함수들이 쌓이는 작업대입니다. 자바스크립트에는 이 작업대가 딱 하나뿐입니다." },
      { term: "태스크(일반 대기 줄)", desc: "setTimeout, setInterval, 사용자 클릭 이벤트 등이 들어가는 대기 줄입니다. 한 바퀴에 하나씩 처리됩니다." },
      { term: "마이크로태스크(우선 대기 줄)", desc: "Promise.then이나 async/await 뒷부분이 들어가는 급한 대기 줄입니다. 한 번 비우기 시작하면 줄이 빌 때까지 전부 처리합니다." },
      { term: "requestAnimationFrame", desc: "브라우저가 다음 화면을 그리기 직전에 딱 맞춰 실행해 주는 예약 함수로, 부드러운 애니메이션을 만들 때 씁니다." },
      { term: "Web Worker(보조 요리사)", desc: "브라우저 뒤편에 별도 작업 공간(스레드)을 하나 더 열어, 화면이 멈추지 않게 무거운 계산을 대신 시키는 기능입니다." },
    ],
    code: [
      {
        file: "event-loop.js",
        lang: "JavaScript",
        code: `console.log("1 동기");
setTimeout(() => console.log("5 태스크(setTimeout)"), 0);
Promise.resolve().then(() => console.log("3 마이크로태스크"));
queueMicrotask(() => console.log("4 마이크로태스크"));
(async () => {
  console.log("2 async 함수 동기 부분");
  await null;
  console.log("4.5 await 이후 = 마이크로태스크");
})();

// 출력: 1 동기 → 2 async 함수 동기 부분 → 3 → 4 → 4.5 → 5

// ❌ 메인 스레드를 막는 무거운 작업: 그동안 클릭·렌더링 불가
function heavy() { const end = Date.now() + 3000; while (Date.now() < end) {} }

// ✅ 작업을 잘게 나눠 중간중간 양보
async function processInChunks(items) {
  for (let i = 0; i < items.length; i += 500) {
    items.slice(i, i + 500).forEach(work);
    await new Promise((r) => setTimeout(r, 0));    // 브라우저에 렌더링·입력 처리 기회
  }
}`,
      },
    ],
    points: [
      "시간이 오래 걸리는 계산은 500개씩 잘게 나누어 중간에 브라우저가 숨 쉴 틈(화면 그리기·클릭 처리)을 주거나 Web Worker로 넘기세요.",
      "setTimeout(fn, 0)은 '지금 당장'이 아니라 '지금 코드와 급한 Promise들이 다 끝난 다음'에 실행된다는 뜻입니다.",
      "Promise가 끝없이 또 다른 Promise를 만들면 급한 대기 줄이 영원히 비지 않아 화면이 아예 그려지지 않을 수 있습니다.",
      "React 18의 자동 배칭(여러 상태 변경을 묶어서 한 번에 그림)이나 Transition(급한 입력부터 먼저 반영)도 이 원리를 활용해 화면 끊김을 줄입니다.",
    ],
    qa: [
      {
        q: "이벤트 루프가 정확히 무슨 역할을 하나요?",
        a: "자바스크립트가 한 번에 한 일만 하면서도 화면이 멈추지 않고 비동기 작업을 처리할 수 있게 교통정리를 해 줍니다. 현재 실행 중인 코드(콜 스택)가 완전히 비면, 먼저 급한 줄(마이크로태스크)을 전부 실행하고 화면을 그린 뒤, 일반 줄(태스크)에서 다음 할 일을 하나씩 꺼내 실행하는 과정을 계속 반복합니다.",
      },
      {
        q: "setTimeout(..., 0)과 Promise.then 중 어느 것이 먼저 실행되나요?",
        a: "Promise.then이 먼저 실행됩니다. Promise 콜백은 우선순위가 높은 마이크로태스크 줄에 들어가서 현재 코드가 끝나자마자 전부 실행되고, setTimeout은 일반 태스크 줄에 들어가서 그다음 차례가 와야 실행되기 때문입니다.",
      },
    ],
    related: ["Promise와 async", "자동 배칭", "Transition", "레이아웃과 페인트"],
  },

  "Promise와 async": {
    summary: "Promise는 '지금 당장은 아니지만 나중에 결과가 나올 약속'을 담는 객체이고, async/await는 그 약속을 기다리는 코드를 위에서 아래로 읽기 쉽게 작성하는 문법입니다. 서로 기다릴 필요 없는 여러 요청은 Promise.all로 한꺼번에 보내고, 에러는 try/catch로 잡습니다.",
    level: "기초",
    tags: ["JavaScript", "비동기"],
    updated: "2026-12-10",
    analogy:
      "카페에서 주문하고 받는 진동벨입니다. 주문하자마자 커피 대신 진동벨(Promise)을 손에 쥐여 줍니다. 커피가 완성되어 벨이 울리면(fulfilled) 커피를 받고, 원두가 떨어졌다는 알림(rejected)이 오면 취소 처리합니다. await는 '진동벨 울릴 때까지 나는 여기서 잠깐 기다릴게'라는 뜻이지만, 그사이 카운터(브라우저)는 다른 손님 주문을 계속 받습니다.",
    why: "서버에서 데이터 가져오기, 파일 읽기, 타이머처럼 웹에서 일어나는 거의 모든 통신은 시간이 걸리는 비동기 작업입니다. 요청 3개를 아무 생각 없이 await로 줄줄이 기다리면 시간이 3배로 걸리고, 실패 처리를 빠뜨리면 화면이 이유 없이 조용히 멈춰 버립니다.",
    flow: [
      { title: "대기 중 (pending)", desc: "서버에 요청을 막 보냈고 아직 결과가 오지 않은 상태입니다." },
      { title: "성공 또는 실패 (fulfilled / rejected)", desc: "결과가 오면 성공 값과 함께 완료되거나, 에러와 함께 실패합니다. 한 번 결정된 상태는 다시 바뀌지 않습니다." },
      { title: "결과 받아서 쓰기 (then / await)", desc: "async 함수 안에서 await를 붙이면 약속이 끝날 때까지 기다렸다가 결과 값을 바로 변수에 담아 씁니다." },
      { title: "실패 잡기 (try / catch)", desc: "await 줄을 try { ... } catch (e) { ... }로 감싸야 네트워크가 끊기거나 실패했을 때 사용자에게 안내를 띄울 수 있습니다." },
    ],
    flowNote:
      "브라우저 기본 함수인 fetch는 인터넷이 아예 끊겼을 때만 실패(reject)로 취급하고, 서버가 404(찾을 수 없음)나 500(서버 오류)을 보내도 일단 '응답은 왔다'며 성공으로 넘깁니다. 따라서 반드시 if (!res.ok)로 정상 응답인지 직접 확인하고 에러를 던져 주어야 합니다.",
    concepts: [
      { term: "Promise.all", desc: "여러 요청을 동시에 출발시키고 모두 성공해야 결과 배열을 줍니다. 하나라도 실패하면 즉시 전체가 실패합니다." },
      { term: "Promise.allSettled", desc: "중간에 몇 개가 실패하더라도 전부 끝날 때까지 기다린 뒤, 각각의 성공/실패 결과를 모두 알려 줍니다." },
      { term: "Promise.race / any", desc: "race는 성공·실패 상관없이 가장 빨리 끝난 하나를, any는 가장 먼저 성공한 하나를 고릅니다." },
      { term: "AbortController(요청 취소기)", desc: "화면이 닫혔거나 응답이 너무 늦을 때(타임아웃) 진행 중인 fetch 요청을 중간에 끊어 버리는 도구입니다." },
    ],
    code: [
      {
        file: "api.ts",
        lang: "TypeScript",
        code: `async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("HTTP " + res.status);   // ✅ 404/500은 직접 처리
  return res.json() as Promise<T>;
}

// ❌ 순서대로: 300ms + 200ms + 400ms = 900ms
const user = await getJson<User>("/api/me");
const orders = await getJson<Order[]>("/api/orders");
const coupons = await getJson<Coupon[]>("/api/coupons");

// ✅ 동시에: max(300, 200, 400) = 400ms
const [user2, orders2, coupons2] = await Promise.all([
  getJson<User>("/api/me"),
  getJson<Order[]>("/api/orders"),
  getJson<Coupon[]>("/api/coupons"),
]);

// 일부 실패를 허용
const results = await Promise.allSettled([getJson("/api/reco"), getJson("/api/ads")]);
const reco = results[0].status === "fulfilled" ? results[0].value : [];

// 타임아웃 + 오류 처리
try {
  const data = await getJson<Product>("/api/products/1", AbortSignal.timeout(3000));
} catch (e) {
  if (e instanceof DOMException && e.name === "TimeoutError") showToast("응답이 늦어요");
  else showToast("잠시 후 다시 시도해 주세요");
}`,
      },
    ],
    points: [
      "서로 앞의 결과가 필요 없는 API(서버 요청)들은 하나씩 await하지 말고 Promise.all로 동시에 보내 로딩 시간을 줄이세요.",
      "fetch를 쓸 때는 항상 res.ok를 확인해 404/500 서버 에러가 조용히 넘어가지 않게 하세요.",
      "async 함수를 불러 놓고 await이나 .catch()를 빼먹으면 에러가 나도 알기 어렵습니다(TypeScript + 코드 검사 도구 ESLint의 규칙으로 예방할 수 있습니다).",
      "실제 React 프로젝트에서는 useEffect 안에서 직접 fetch를 짜기보다 캐시·재시도·중복 요청 방지를 알아서 해 주는 TanStack Query 같은 도구를 많이 씁니다.",
    ],
    qa: [
      {
        q: "Promise.all과 Promise.allSettled는 언제 구분해서 쓰나요?",
        a: "사용자 정보와 주문 목록처럼 모든 데이터가 다 있어야 화면을 그릴 수 있을 때는 하나만 실패해도 멈추는 Promise.all이 알맞습니다. 반대로 메인 상품 정보 옆에 추천 상품이나 광고처럼 일부가 실패해도 나머지라도 화면에 보여 주어야 할 때는 모두 끝까지 기다려 각각의 결과를 주는 Promise.allSettled를 씁니다.",
      },
    ],
    related: ["이벤트 루프", "TanStack Query", "useEffect와 의존성 배열"],
  },

  "모듈 import·export": {
    summary: "자바스크립트의 ES 모듈은 파일마다 독립된 공간을 갖고, export로 바깥에 공개한 코드만 다른 파일에서 import로 가져다 쓰는 규칙입니다. 이름표가 붙은 named export와 파일의 대표 하나를 내보내는 default export가 있으며, 빌드 도구는 이 연결을 보고 안 쓰는 코드를 자동으로 걷어냅니다.",
    level: "기초",
    tags: ["JavaScript", "모듈"],
    updated: "2026-12-10",
    analogy:
      "각 파일은 하나의 가게와 같습니다. 진열대(export)에 내놓은 물건만 다른 가게가 가져다 쓸 수 있고, 창고 안(내보내지 않은 변수·함수)은 밖에서 들여다볼 수 없습니다. 이때 named export는 '우유 주세요, 빵 주세요'처럼 이름으로 고르는 것이고, default export는 '이 집 대표 메뉴 하나 주세요'라고 부르는 것과 같습니다.",
    why: "화면을 컴포넌트, 훅, 도우미 함수 파일로 깔끔하게 쪼개고 서로 연결하는 것이 프로젝트 구조의 시작입니다. 반대로 파일끼리 서로를 물고 물리는 순환 참조나, 한 곳에 다 몰아넣고 다시 내보내는 습관은 앱 용량을 키우고 빌드 속도를 느리게 만듭니다.",
    flow: [
      { title: "내보내기 (export)", desc: "다른 파일에서도 쓰게 할 함수나 컴포넌트 앞에 export 또는 export default를 붙입니다." },
      { title: "가져오기 (import)", desc: "필요한 파일에서 import { 이름 } from './a' 또는 import 대표이름 from './A'로 불러옵니다." },
      { title: "딱 한 번만 실행", desc: "여러 파일이 같은 모듈을 import하더라도 파일 코드는 처음 불릴 때 딱 한 번만 실행되고 결과를 함께 공유합니다." },
      { title: "묶고 덜어내기 (번들링)", desc: "Vite나 Turbopack 같은 빌드 도구가 import 길을 따라 필요한 코드만 묶고, 아무도 안 가져간 export는 최종 파일에서 지웁니다(트리 셰이킹)." },
    ],
    flowNote:
      "import('./Chart')처럼 함수처럼 부르는 '동적 import'는 결과를 Promise로 돌려주며, 빌드 도구가 이 파일을 별도 조각 파일(청크)로 떼어 놓아 사용자가 그 기능을 열 때만 내려받게 만듭니다. 이것이 코드 스플리팅과 React.lazy의 원리입니다.",
    concepts: [
      { term: "named export (이름 있는 내보내기)", desc: "export function처럼 이름을 달아 여러 개를 내보내는 방식입니다. 가져올 때도 같은 이름을 써야 해서 오타가 적고 자동 완성이 잘 됩니다." },
      { term: "default export (기본 내보내기)", desc: "파일당 딱 하나만 내보내는 대표 방식입니다. 가져올 때 이름을 마음대로 지을 수 있고, Next.js의 페이지 파일 등은 이 방식이 필수입니다." },
      { term: "트리 셰이킹(안 쓰는 코드 털어내기)", desc: "나무를 흔들어 마른 잎을 떨어뜨리듯, import되지 않은 불필요한 코드를 최종 배포 파일에서 지워 용량을 줄이는 최적화입니다." },
      { term: "경로 별칭 (@/)", desc: "../../../components/Button처럼 헷갈리는 점(..) 경로 대신 @/components/Button처럼 기준 폴더부터 깔끔하게 적는 설정입니다." },
    ],
    code: [
      {
        file: "modules.ts",
        lang: "TypeScript",
        code: `// lib/format.ts
export function formatPrice(n: number) { return n.toLocaleString("ko-KR") + "원"; }
export const VAT_RATE = 0.1;
function internalHelper() {}               // export 안 함 → 외부에서 접근 불가

// components/PriceTag.tsx
export default function PriceTag({ value }: { value: number }) { return <span>{formatPrice(value)}</span>; }

// 사용하는 쪽
import PriceTag from "@/components/PriceTag";           // default
import { formatPrice, VAT_RATE } from "@/lib/format";   // named
import type { Product } from "@/types";                 // 타입만 가져오기 (런타임 코드 없음)

// 동적 import: 필요할 때만 로딩 (별도 청크)
async function openEditor() {
  const { Editor } = await import("@/components/Editor");
  render(Editor);
}

// ⚠️ 순환 import: a.ts ↔ b.ts 가 서로를 import하면 초기화 순서에 따라 undefined가 나올 수 있다`,
      },
    ],
    points: [
      "팀끼리 규칙을 하나로 정해 두세요. 보통 일반 컴포넌트와 유틸 함수는 named export, 프레임워크가 요구하는 Next.js 페이지 파일 등은 default export를 씁니다.",
      "TypeScript의 타입만 가져올 때는 import type { ... }을 쓰면 실제 실행 코드에 불필요한 흔적이 남지 않습니다.",
      "index.ts 하나에 폴더 안 모든 파일을 모아 다시 내보내는 방식(배럴 파일)이 너무 커지면 개발 서버가 느려지고 안 쓰는 코드 제거도 방해할 수 있습니다.",
      "A 파일이 B를, B 파일이 다시 A를 가져오는 '순환 import'가 생기면 값이 아직 안 채워져 undefined가 될 수 있으니 공통 코드는 C 파일로 분리하세요.",
    ],
    qa: [
      {
        q: "named export와 default export 중 무엇을 쓰는 게 좋나요?",
        a: "named export는 한 파일에서 여러 개를 내보낼 수 있고 가져올 때 원래 이름과 맞춰야 하므로 에디터의 자동 완성과 이름 일괄 변경에 유리합니다. default export는 파일의 대표 하나를 원하는 이름으로 가져올 수 있어 간편하지만 파일마다 부르는 이름이 제각각이 될 수 있어, 프레임워크가 강제하는 파일 외에는 named export를 주로 씁니다.",
      },
    ],
    related: ["코드 스플리팅", "지연 로딩", "Vite와 Turbopack", "npm과 패키지 관리"],
  },

  "기본 타입": {
    summary: "TypeScript는 자바스크립트에 '이 자리에는 문자열만, 저 자리에는 숫자만 들어온다'는 규칙(타입)을 붙여서 코드를 실행하기도 전에 실수를 잡아 주는 언어입니다. string, number, boolean, 배열, 객체 모양(type, interface), 여러 후보 중 하나(|)가 기본이며, 빌드하고 나면 타입 표시는 싹 사라지고 일반 자바스크립트로 실행됩니다.",
    level: "기초",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "택배 접수처의 규격 상자와 같습니다. '우편번호 칸에는 숫자 5자리만'이라고 미리 정해 두면, 글자를 잘못 적은 송장은 출발하기도 전 접수 단계(에디터/컴파일)에서 바로 걸러집니다. 배송 도중(사용자 브라우저 실행 중)에 '주소가 이상해서 배달 못 하겠다'고 터지는 사고가 확 줄어듭니다.",
    why: "props 이름에 오타를 내거나, 서버 응답에서 빠진 값을 읽다가 undefined 에러가 나는 실수를 브라우저를 열어 보기도 전에 에디터가 빨간 줄로 바로 알려 줍니다. 어떤 속성들이 있는지 자동 완성도 띄워 주기 때문에 요즘 React 프로젝트는 거의 모두 TypeScript를 씁니다.",
    flow: [
      { title: "알아서 추측 (타입 추론)", desc: "const count = 0이라고 적으면 TypeScript가 알아서 '아, 이건 숫자(number)구나' 하고 추론하므로 모든 곳에 타입을 다 적을 필요는 없습니다." },
      { title: "경계에만 표시 (타입 선언)", desc: "함수 입력값, 컴포넌트 props, 서버 응답처럼 값이 들어오고 나가는 입구에는 어떤 모양인지 타입을 적어 줍니다." },
      { title: "미리 검사", desc: "잘못된 값을 넣거나 없는 속성을 부르면 코드를 저장하는 순간 에디터가 빨간 줄로 경고를 띄웁니다." },
      { title: "실행 전 지우기", desc: "브라우저는 TypeScript를 직접 읽지 못하므로, 배포할 때는 타입 글자들을 전부 지우고 순수 자바스크립트로 바꾸어 내보냅니다." },
    ],
    flowNote:
      "타입 표시는 실행할 때 완전히 사라지기 때문에, 서버가 실제로 약속과 다른 이상한 데이터를 보내면 TypeScript만으로는 실행 중에 막아 주지 못합니다. 바깥에서 들어오는 데이터를 실행 중에도 깐깐하게 검사하려면 Zod 같은 검증 도구를 함께 씁니다.",
    concepts: [
      { term: "type vs interface", desc: "둘 다 객체의 생김새를 정할 때 씁니다. interface는 상속·확장에, type은 여러 후보 묶기(|) 등 다양한 조합에 편하며, 객체 정의는 팀 규칙대로 통일하면 됩니다." },
      { term: "유니온 타입 (|)", desc: "'loading' | 'success' | 'error'처럼 정해진 여러 타입이나 값 중 하나만 들어올 수 있게 제한합니다." },
      { term: "선택 속성 (?)", desc: "couponCode?: string처럼 물음표를 붙이면 '이 속성은 있을 수도 있고 없을 수도(undefined) 있다'는 뜻입니다." },
      { term: "any vs unknown", desc: "any는 타입 검사를 아예 꺼 버려 위험하고, unknown은 '아직 뭔지 모르니 쓰기 전에 typeof 등으로 꼭 확인하라'고 강제해 안전합니다." },
      { term: "strict(엄격) 모드", desc: "설정 파일(tsconfig.json)에서 strict: true를 켜면 null이나 undefined 실수까지 꼼꼼히 잡아 줍니다. 새 프로젝트에서는 무조건 켭니다." },
    ],
    code: [
      {
        file: "types.ts",
        lang: "TypeScript",
        code: `type OrderStatus = "CREATED" | "PAID" | "SHIPPED" | "CANCELED";   // 리터럴 유니온

interface Order {
  id: number;
  status: OrderStatus;
  items: OrderItem[];
  couponCode?: string;               // 선택
  readonly createdAt: string;        // 변경 불가
}

type OrderItem = { productId: number; name: string; price: number; qty: number };

function total(order: Order): number {
  return order.items.reduce((sum, i) => sum + i.price * i.qty, 0);
}

// props 타입
type ButtonProps = {
  label: string;
  variant?: "primary" | "ghost";
  onClick: () => void;
};
function Button({ label, variant = "primary", onClick }: ButtonProps) { /* ... */ }

// <Button label="저장" variant="danger" onClick={save} />
//                     ~~~~~~~ '"danger"' 형식은 '"primary" | "ghost"' 형식에 할당할 수 없습니다.

// unknown은 확인 후 사용
function parse(input: unknown) {
  if (typeof input === "string") return input.trim();   // 여기서는 string
  throw new Error("문자열이 아님");
}`,
      },
    ],
    points: [
      "tsconfig.json의 strict 옵션을 끄면 TypeScript의 핵심 안전장치 절반을 버리는 셈이니 꼭 켜 두세요.",
      "타입 쓰기 귀찮다고 any를 남발하면 버그가 그대로 통과합니다. 모르는 타입은 unknown으로 받고 확인해서 쓰세요.",
      "모든 변수마다 일일이 타입을 적지 말고 TypeScript의 자동 추론을 믿되, 함수 매개변수와 컴포넌트 props 같은 입구에만 신경 써서 적으세요.",
      "주문 상태처럼 정해진 몇 가지 단어만 들어와야 하는 값은 그냥 string 대신 'PAID' | 'CANCELED' 같은 리터럴 유니온으로 막아 두면 오타를 원천 차단할 수 있습니다.",
    ],
    qa: [
      {
        q: "객체 타입을 만들 때 type과 interface 중 무엇을 써야 하나요?",
        a: "둘 다 객체의 속성과 타입을 정하는 데 문제없이 쓸 수 있습니다. interface는 같은 이름으로 여러 번 적어 내용을 합치거나 extends로 물려받기 좋고, type은 |(유니온)처럼 여러 타입을 조합하는 표현까지 한결같이 쓸 수 있습니다. 실무에서는 팀에서 하나로 정해 일관되게 쓰는 것이 가장 중요합니다.",
      },
      {
        q: "any와 unknown은 둘 다 아무 값이나 받는 것 같은데 무엇이 다른가요?",
        a: "any는 '이제부터 타입 검사 안 할 테니 마음대로 써'라며 안전장치를 끄는 것이고, unknown은 '무슨 값이 들어올지 모르니 쓰기 전에 if (typeof input === \"string\")처럼 먼저 정체를 확인하고 써'라고 요구하는 안전한 타입입니다.",
      },
    ],
    related: ["제네릭", "유틸리티 타입", "타입 좁히기", "컴포넌트와 props"],
  },

  "제네릭": {
    summary: "제네릭은 함수나 타입을 만들 때 구체적인 타입을 미리 고정하지 않고 <T> 같은 빈칸(타입 매개변수)으로 비워 두었다가, 실제로 사용할 때 들어오는 값에 맞춰 타입이 정해지게 하는 기능입니다. 덕분에 하나의 코드로 여러 타입을 재사용하면서도 자동 완성과 타입 검사를 그대로 누릴 수 있습니다.",
    level: "중급",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "속이 훤히 비치는 투명 지퍼백과 같습니다. 사과를 넣든, 칫솔을 넣든 어떤 물건이든 담아서 재사용할 수 있고, 꺼낼 때도 겉에서 안이 다 보이니까 '아, 이건 사과구나' 하고 바로 알 수 있습니다. 반면 any는 불투명한 검은 봉지라서 안에 뭐가 들었는지 매번 헷갈리고 실수하기 쉽습니다.",
    why: "API 요청 함수 하나를 만들어 놓고 회원 목록을 불러올 때는 회원 타입으로, 상품 목록을 불러올 때는 상품 타입으로 결과를 딱 맞게 받고 싶을 때 제네릭이 필요합니다. 공용 Select나 Table 컴포넌트, 커스텀 훅을 안전하게 만들 때도 빠지지 않습니다.",
    flow: [
      { title: "빈칸 뚫어 두기", desc: "function first<T>(list: T[])처럼 이름 뒤에 <T>를 붙여 '나중에 정해질 타입 T' 자리를 만듭니다." },
      { title: "쓸 때 자동 채우기", desc: "first([1, 2])라고 부르면 TypeScript가 알아서 T를 number로 채워 결과도 number로 알려 줍니다. request<User[]>(...)처럼 직접 적어 줄 수도 있습니다." },
      { title: "최소 조건 걸기 (extends)", desc: "<T extends { id: number }>처럼 적어 두면 '적어도 id라는 숫자가 있는 타입만 들어올 수 있어'라고 안전선을 그을 수 있습니다." },
      { title: "기본 타입 정해 두기", desc: "<T = unknown>처럼 따로 알려 주지 않았을 때 쓸 기본 타입을 지정할 수도 있습니다." },
    ],
    flowNote:
      "React 코드가 들어 있는 .tsx 파일에서 화살표 함수로 제네릭을 쓸 때 <T>를 적으면 에디터가 <div> 같은 HTML/JSX 태그로 착각할 수 있습니다. 그럴 때는 <T,>처럼 뒤에 쉼표를 하나 붙이거나 일반 function 문법을 쓰면 깔끔하게 해결됩니다.",
    concepts: [
      { term: "타입 매개변수 (<T>)", desc: "함수에 값을 전달할 때 매개변수(x)를 쓰는 것처럼, 타입을 전달하기 위해 쓰는 빈칸 이름입니다. T, K 외에 TItem처럼 뜻이 담긴 이름도 좋습니다." },
      { term: "extends 제약", desc: "빈칸 T에 아무 타입이나 막 들어오지 못하도록 '최소한 이런 속성은 있어야 해' 하고 조건을 거는 문법입니다." },
      { term: "keyof", desc: "객체 타입이 가진 속성 이름들만 뽑아내는 키워드입니다. <K extends keyof T>로 적으면 그 객체에 실제로 존재하는 키만 넘기게 강제할 수 있습니다." },
      { term: "제네릭 컴포넌트", desc: "목록(List)이나 선택창(Select)처럼 어떤 데이터 배열이 들어오든 그 항목의 타입을 알아서 맞춰 주는 재사용 컴포넌트입니다." },
    ],
    code: [
      {
        file: "generic.tsx",
        lang: "TypeScript",
        code: `// 응답 래퍼
type ApiResponse<T> = { data: T; error: string | null };

async function request<T>(url: string): Promise<ApiResponse<T>> {
  const res = await fetch(url);
  return res.json();
}
const { data } = await request<User[]>("/api/users");
data[0].name;            // ✅ 자동 완성, User 타입

// 제약 + keyof
function pluck<T, K extends keyof T>(items: T[], key: K): T[K][] {
  return items.map((i) => i[key]);
}
const names = pluck(users, "name");     // string[]
// pluck(users, "nmae");                // ❌ 존재하지 않는 키

// 제네릭 컴포넌트
type ListProps<T> = {
  items: T[];
  getKey: (item: T) => string | number;
  render: (item: T) => React.ReactNode;
};
function List<T>({ items, getKey, render }: ListProps<T>) {
  return <ul>{items.map((i) => <li key={getKey(i)}>{render(i)}</li>)}</ul>;
}
<List items={products} getKey={(p) => p.id} render={(p) => p.name} />  // p: Product로 추론`,
      },
    ],
    points: [
      "여러 타입에 다 쓰려고 무작정 any를 쓰기 전에, 제네릭 <T>로 '들어온 타입을 그대로 기억해 내보내기'를 할 수 있는지 먼저 떠올려 보세요.",
      "반환값이나 다른 속성 타입에 전혀 쓰이지 않는 의미 없는 제네릭은 코드만 복잡해지니 만들지 않는 게 좋습니다.",
      "함수 안에서 item.id처럼 특정 속성을 꼭 써야 한다면 <T extends { id: number }>처럼 조건을 걸어 두어야 에러가 나지 않습니다.",
    ],
    qa: [
      {
        q: "제네릭은 결국 왜 쓰는 건가요?",
        a: "한 번 만든 함수나 컴포넌트를 여러 가지 타입에서 재사용하면서도, 입력과 출력 사이의 타입 연결고리를 끊지 않기 위해서입니다. any를 쓰면 재사용은 되지만 타입 정보가 전부 날아가 자동 완성과 검사가 사라지지만, 제네릭은 호출하는 순간의 타입을 그대로 유지해 주어 안전합니다.",
      },
    ],
    related: ["기본 타입", "유틸리티 타입", "커스텀 훅"],
  },

  "유틸리티 타입": {
    summary: "유틸리티 타입(Partial, Pick, Omit, Record, ReturnType 등)은 TypeScript가 기본으로 챙겨 주는 '타입 변형 도구'입니다. 기존에 만들어 둔 타입 하나를 바탕으로 필요한 부분만 뽑거나 빼서 새 타입을 만들 수 있어, 똑같은 속성을 여러 번 적는 수고와 실수를 줄여 줍니다.",
    level: "중급",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "원단 한 장으로 여러 벌의 옷을 만드는 옷 수선집과 같습니다. 기본 User 원단 하나만 잘 만들어 두면, 회원가입 때는 서버가 만들어 주는 id 소매만 떼어 내고(Omit), 목록 카드에는 이름과 아이디만 잘라 쓰며(Pick), 정보 수정 폼에서는 모든 항목을 선택 입력으로 바꾸는(Partial) 식입니다. 나중에 원본 원단에 새 속성이 추가되어도 수선한 타입들이 알아서 따라 바뀝니다.",
    why: "User 타입이 이미 있는데 수정용 폼 타입, 생성 요청 타입, 프로필 카드 타입을 매번 손으로 복사해서 따로 만들어 두면, 나중에 User에 필드 하나가 추가될 때마다 여러 파일을 돌아다니며 고쳐야 하고 쉽게 어긋납니다. 유틸리티 타입으로 원본에서 파생시키면 원본 하나만 고치면 끝납니다.",
    flow: [
      { title: "기준이 되는 원본 타입 하나 만들기", desc: "먼저 User처럼 핵심 데이터 구조를 한 곳에 제대로 정의합니다." },
      { title: "상황에 맞게 변형하기 (Omit, Pick, Partial)", desc: "필요 없는 필드는 Omit으로 빼고, 몇 개만 필요하면 Pick으로 고르며, 일부만 고쳐 보낼 때는 Partial로 선택 사항으로 바꿉니다." },
      { title: "함수에서 타입 뽑아내기 (ReturnType 등)", desc: "함수가 돌려주는 결과 타입을 일일이 새로 적지 않고 ReturnType<typeof 함수>로 바로 추출합니다." },
      { title: "원본 수정 시 자동 반영", desc: "나중에 User에 새 필드가 추가되거나 타입이 바뀌면, 여기서 파생된 모든 타입이 자동으로 최신 상태를 따라갑니다." },
    ],
    flowNote:
      "백엔드 서버의 API 문서(OpenAPI 등)에서 타입을 자동으로 만들어 주는 도구를 함께 쓰면, 원본 타입조차 사람이 일일이 타이핑하지 않고 항상 서버와 100% 일치시킬 수 있습니다.",
    concepts: [
      { term: "Partial<T> / Required<T>", desc: "객체의 모든 속성을 '있어도 되고 없어도 되는(?) 상태'로 바꾸거나, 반대로 전부 필수로 만듭니다." },
      { term: "Pick<T, K> / Omit<T, K>", desc: "Pick은 원본에서 원하는 속성만 골라내고, Omit은 반대로 지정한 속성만 쏙 빼고 나머지를 가져옵니다." },
      { term: "Record<K, V>", desc: "정해진 키(K)들마다 어떤 값(V)을 매핑하는 짝꿍 객체 타입을 만듭니다. 예: 상태별 한글 라벨 표." },
      { term: "ReturnType / Parameters / Awaited", desc: "함수의 반환값 타입, 입력 매개변수 타입, Promise 안에 들어 있는 진짜 결과 타입을 각각 뽑아냅니다." },
      { term: "NonNullable / Readonly", desc: "값에서 null과 undefined 가능성을 지우거나, 모든 속성을 읽기 전용(수정 불가)으로 잠급니다." },
    ],
    code: [
      {
        file: "utility.ts",
        lang: "TypeScript",
        code: `interface User {
  id: number;
  email: string;
  name: string;
  role: "USER" | "ADMIN";
  createdAt: string;
}

type CreateUserRequest = Omit<User, "id" | "createdAt">;           // 서버가 만드는 필드 제외
type UpdateUserRequest = Partial<Pick<User, "name" | "role">>;      // 일부만, 선택적으로
type UserCard = Pick<User, "id" | "name">;

const roleLabel: Record<User["role"], string> = {                    // 키 누락 시 오류
  USER: "일반",
  ADMIN: "관리자",
};

async function fetchUser(id: number) { return { id, name: "윤규", points: 100 }; }
type FetchedUser = Awaited<ReturnType<typeof fetchUser>>;            // { id: number; name: string; points: number }

// 컴포넌트 props 재사용
type InputProps = React.ComponentProps<"input"> & { label: string };  // input의 모든 속성 + label`,
      },
    ],
    points: [
      "비슷한 필드를 가진 타입을 복사·붙여넣기로 여러 개 만들고 있다면 Pick이나 Omit으로 원본에서 파생시킬 수 있는지 확인하세요.",
      "상태 이름별 안내 문구처럼 정해진 키를 빠짐없이 채워야 하는 객체에는 Record<유니온, string>을 쓰면 키를 하나라도 빼먹었을 때 바로 에러로 알려 줍니다.",
      "공용 Input이나 Button 컴포넌트를 만들 때 React.ComponentProps<\"input\">을 활용하면 기본 HTML 태그가 가진 onClick, disabled, placeholder 같은 속성을 한 번에 물려받을 수 있습니다.",
    ],
    qa: [
      {
        q: "Pick과 Omit은 어떤 기준으로 골라 쓰나요?",
        a: "원본 타입에서 내가 쓰고 싶은 속성이 몇 개 안 될 때는 필요한 것만 고르는 Pick이 깔끔하고, 반대로 대부분을 다 쓰는데 id나 생성일처럼 한두 개만 빼고 싶을 때는 Omit이 훨씬 짧고 편합니다. 둘 다 원본 타입과 연결되어 있어 원본이 바뀌면 자동으로 함께 바뀐다는 장점이 같습니다.",
      },
    ],
    related: ["기본 타입", "제네릭", "타입 좁히기"],
  },

  "타입 좁히기": {
    summary: "타입 좁히기는 typeof, in, instanceof, 혹은 공통 상태값(status) 비교 같은 조건문으로 '여러 가능성이 열려 있던 넓은 타입'을 '지금 이 블록 안에서는 확실히 이 타입'으로 좁혀 주는 과정입니다. 특히 status 필드로 상태를 나누는 판별 유니온은 React에서 로딩·성공·에러 화면을 버그 없이 그릴 때 아주 강력합니다.",
    level: "중급",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "택배 분류 센터와 같습니다. 겉모양이 같은 상자 여러 개가 들어와도 겉에 붙은 라벨(status: \"success\")을 확인하는 순간 그 안에 무엇이 들었는지 100% 확신할 수 있습니다. 라벨을 확인한 작업대에서는 '이 상자 안에는 무조건 data가 들어 있다'고 안심하고 바로 꺼내 쓸 수 있습니다.",
    why: "API 요청 상태를 isLoading, data, error 세 개의 boolean/변수로 따로 관리하면 '로딩 중(isLoading: true)인데 에러 메시지도 들어 있는' 말이 안 되는 상태가 생기기 쉽습니다. 판별 유니온으로 상태를 나누고 타입 좁히기를 쓰면 아예 불가능한 조합이 만들어지지 않고 각 화면에서 꼭 필요한 데이터만 안전하게 꺼내 씁니다.",
    flow: [
      { title: "여러 가능성이 섞인 넓은 타입", desc: "string | number나 unknown, 혹은 여러 상태 객체가 | 로 묶여 있어 아직 무엇인지 확신할 수 없는 상태입니다." },
      { title: "if문이나 switch문으로 정체 확인", desc: "typeof x === 'string', 'code' in err, state.status === 'success'처럼 자바스크립트 조건문으로 구분합니다." },
      { title: "조건문 안쪽에서 타입 좁히기", desc: "그 조건문이 통과된 블록 안에서는 TypeScript가 자동으로 타입을 좁혀 주어 해당 타입의 속성을 마음껏 쓸 수 있습니다." },
      { title: "빠진 경우 없는지 끝까지 확인 (완전성 검사)", desc: "switch문의 default에서 never 타입 변수에 대입해 두면, 나중에 새로운 상태가 추가되었을 때 처리가 빠진 곳을 에디터가 에러로 잡아 줍니다." },
    ],
    flowNote:
      "복잡한 객체 검사를 여러 곳에서 반복해야 한다면 function isApiError(x: unknown): x is ApiError처럼 '사용자 정의 타입 가드' 함수를 만들어 재사용할 수 있습니다. 다만 함수 안의 return 검사 조건이 허술하면 TypeScript를 속이는 셈이 되므로 꼼꼼히 적어야 합니다.",
    concepts: [
      { term: "판별 유니온(꼬리표 달린 묶음)", desc: "모든 후보 객체에 status나 type처럼 서로 다른 고정 글자 꼬리표를 하나씩 달아 둔 유니온 타입입니다. 꼬리표만 확인하면 나머지가 자동 결정됩니다." },
      { term: "typeof / instanceof / in", desc: "typeof는 글자·숫자 같은 기본 타입, instanceof는 Error 같은 클래스 인스턴스, in은 객체 안에 특정 속성이 있는지 확인할 때 씁니다." },
      { term: "타입 가드 함수 (x is T)", desc: "true를 반환하면 '이 변수는 확실히 T 타입이다'라고 TypeScript에게 보증해 주는 전용 판별 함수입니다." },
      { term: "never(절대 올 수 없는 타입)", desc: "모든 경우의 수를 다 처리하고 나면 남을 일이 없는 '불가능' 타입입니다. switch의 default에서 처리 누락을 잡는 안전장치로 씁니다." },
    ],
    code: [
      {
        file: "narrowing.tsx",
        lang: "TypeScript",
        code: `// ❌ 불가능한 조합이 가능한 상태
// { isLoading: true, data: [...], error: "실패" }

// ✅ 판별 유니온
type FetchState<T> =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: T }
  | { status: "error"; error: string };

function ProductList({ state }: { state: FetchState<Product[]> }) {
  switch (state.status) {
    case "idle":
    case "loading":
      return <Spinner />;
    case "success":
      return <ul>{state.data.map((p) => <li key={p.id}>{p.name}</li>)}</ul>;  // data 사용 가능
    case "error":
      return <p role="alert">{state.error}</p>;
    default: {
      const _exhaustive: never = state;    // 새 status 추가 시 여기서 컴파일 오류
      return _exhaustive;
    }
  }
}

// 사용자 정의 타입 가드
type ApiError = { code: string; message: string };
function isApiError(x: unknown): x is ApiError {
  return typeof x === "object" && x !== null && "code" in x && "message" in x;
}
try { await save(); } catch (e) {
  if (isApiError(e)) toast(e.message);          // e: ApiError
  else if (e instanceof Error) toast(e.message);
}`,
      },
    ],
    points: [
      "로딩·성공·실패 상태를 isLoading, isError 같은 여러 참/거짓 변수로 쪼개지 말고, status 꼬리표가 달린 하나의 판별 유니온 객체로 합치세요.",
      "try/catch의 catch (e)에서 잡히는 에러 e는 기본적으로 unknown입니다. 바로 e.message를 읽지 말고 if (e instanceof Error)처럼 좁힌 뒤 사용하세요.",
      "switch문 끝에 never 검사를 넣어 두면 몇 달 뒤 새 상태(\"retrying\" 등)를 추가했을 때 고쳐야 할 화면들을 컴파일러가 하나도 안 빠뜨리고 찾아 줍니다.",
    ],
    qa: [
      {
        q: "판별 유니온을 왜 React 상태 관리에 추천하나요?",
        a: "공통 꼬리표 필드(예: status: 'loading' | 'success' | 'error')로 각 상태를 분리해 두면, switch (state.status)로 분기할 때 TypeScript가 각 경우에 꼭 들어 있는 데이터(success일 때만 data, error일 때만 error)를 정확히 좁혀 줍니다. 덕분에 로딩 중인데 데이터가 있거나 에러가 동시에 뜨는 모순된 상태를 애초에 만들 수 없습니다.",
      },
    ],
    related: ["기본 타입", "유틸리티 타입", "에러 바운더리"],
  },
};
