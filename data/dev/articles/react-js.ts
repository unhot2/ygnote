import type { Article } from "../types";

/** React 탭: JavaScript·TypeScript 기초 */
export const REACT_JS_ARTICLES: Record<string, Article> = {
  "var·let·const": {
    summary: "var는 함수 단위 범위와 호이스팅 때문에 예측하기 어려워 쓰지 않는다. 기본은 const(재할당 불가)로 쓰고, 값을 다시 대입해야 할 때만 let을 쓴다.",
    level: "기초",
    tags: ["JavaScript", "기초"],
    updated: "2026-12-10",
    analogy:
      "const는 이름표를 붙인 상자다. 상자를 다른 상자로 바꿀 수는 없지만, 상자 안 물건(객체 내용)은 바꿀 수 있다. let은 이름표를 다른 상자로 옮겨 붙일 수 있다. var는 이름표가 방 전체(함수)에 붙어서 어느 서랍(블록)에서 붙였는지 상관없이 방 어디서나 보이는 낡은 방식이다.",
    why: "var를 쓰면 for 문 안에서 만든 변수가 밖에서도 보이거나, 비동기 콜백에서 모두 같은 값을 보는 버그가 생긴다. React 코드에서는 state를 직접 바꾸지 않는 습관 때문에 const가 대부분이다.",
    flow: [
      { title: "선언", desc: "const/let은 블록({ }) 범위, var는 함수 범위다." },
      { title: "호이스팅", desc: "모든 선언은 범위 맨 위로 끌어올려지지만, var는 undefined로 초기화되고 let/const는 초기화 전까지 접근 불가(TDZ)다." },
      { title: "재할당", desc: "let은 가능, const는 TypeError. const 객체의 속성 변경은 가능하다." },
      { title: "선택", desc: "기본 const → 바꿔야 하면 let → var는 쓰지 않는다." },
    ],
    flowNote:
      "TDZ(Temporal Dead Zone) 덕분에 선언 전에 쓰면 ReferenceError가 나서 실수를 바로 알 수 있다. var는 undefined로 조용히 넘어가 버그가 숨는다.",
    concepts: [
      { term: "블록 스코프", desc: "중괄호 { } 안에서만 유효한 범위. let, const가 따른다." },
      { term: "함수 스코프", desc: "함수 전체에서 유효한 범위. var가 따른다." },
      { term: "호이스팅", desc: "선언이 범위의 맨 위로 끌어올려지는 동작." },
      { term: "TDZ", desc: "let/const 선언 전 구간. 접근하면 ReferenceError." },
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
      "기본은 const. 다시 대입하는 변수만 let. var는 쓰지 않는다(ESLint no-var 규칙).",
      "const는 \"값이 불변\"이 아니라 \"재할당 불가\"다. 객체·배열 내용까지 막으려면 Object.freeze나 TypeScript readonly를 쓴다.",
      "React state는 const로 받고 setter로만 바꾼다.",
    ],
    qa: [
      {
        q: "var, let, const의 차이는?",
        a: "var는 함수 스코프이고 호이스팅 시 undefined로 초기화되어 선언 전 접근이 가능하며 재선언도 됩니다. let과 const는 블록 스코프이고 TDZ 때문에 선언 전 접근 시 오류가 나며 재선언이 불가합니다. let은 재할당이 가능하고 const는 불가능합니다.",
      },
    ],
    related: ["스코프와 클로저", "ES6+ 핵심 문법", "이벤트 루프"],
  },

  "ES6+ 핵심 문법": {
    summary: "구조 분해, 전개 연산자, 화살표 함수, 템플릿 문자열, 옵셔널 체이닝(?.), 널 병합(??)은 React 코드에서 매일 쓰는 문법이다. 특히 전개 연산자는 state를 불변으로 업데이트하는 기본 도구다.",
    level: "기초",
    tags: ["JavaScript", "기초"],
    updated: "2026-12-10",
    analogy:
      "구조 분해는 택배 상자에서 필요한 물건만 꺼내 이름표를 붙이는 것이고, 전개 연산자는 상자 내용물을 새 상자에 그대로 옮겨 담는 것이다. 옵셔널 체이닝은 \"문이 있으면 열고, 없으면 그냥 지나간다\"는 안전한 탐색이다.",
    why: "React 컴포넌트는 props 구조 분해로 시작하고, state 업데이트는 전개 연산자로 새 객체를 만들며, API 응답은 옵셔널 체이닝으로 안전하게 읽는다. 이 문법을 모르면 React 예제 코드를 읽기 어렵다.",
    flow: [
      { title: "구조 분해", desc: "const { name, age } = user, const [first, second] = list로 꺼낸다." },
      { title: "전개", desc: "{ ...obj, key: 새값 }, [...arr, item]으로 복사하며 일부만 바꾼다." },
      { title: "안전한 접근", desc: "user?.address?.city로 중간이 null이어도 undefined로 끝난다." },
      { title: "기본값", desc: "value ?? \"기본\"은 null/undefined일 때만, value || \"기본\"은 0, \"\"에서도 기본값을 쓴다." },
    ],
    flowNote:
      "전개 연산자는 얕은 복사다. 중첩 객체의 안쪽은 원본과 같은 참조를 공유하므로, 안쪽까지 바꾸려면 그 단계도 전개해야 한다.",
    concepts: [
      { term: "화살표 함수", desc: "(a) => a * 2. 자신의 this가 없고 바깥 this를 쓴다." },
      { term: "템플릿 문자열", desc: "백틱(`)과 \\${} 로 문자열 안에 값을 넣는다." },
      { term: "옵셔널 체이닝 ?.", desc: "왼쪽이 null/undefined면 즉시 undefined를 반환." },
      { term: "널 병합 ??", desc: "왼쪽이 null/undefined일 때만 오른쪽 값을 쓴다." },
      { term: "배열 메서드", desc: "map, filter, find, some, reduce. 원본을 바꾸지 않고 새 배열을 만든다." },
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
      "숫자 0이나 빈 문자열이 의미 있는 값이면 || 대신 ??를 쓴다.",
      "배열 수정은 push, splice 대신 map, filter, 전개로 새 배열을 만든다. React가 변경을 감지하는 방식과 맞다.",
      "깊은 중첩 객체 업데이트가 많다면 구조를 평평하게 바꾸거나 Immer를 고려한다.",
    ],
    qa: [
      {
        q: "??와 ||의 차이는?",
        a: "||는 왼쪽 값이 falsy(false, 0, 빈 문자열, null, undefined, NaN)이면 오른쪽 값을 반환하고, ??는 왼쪽 값이 null이나 undefined일 때만 오른쪽 값을 반환합니다. 0이나 빈 문자열을 유효한 값으로 유지하려면 ??를 씁니다.",
      },
    ],
    related: ["var·let·const", "this", "useState"],
  },

  "스코프와 클로저": {
    summary: "스코프는 변수를 찾을 수 있는 범위이고, 클로저는 함수가 자신이 만들어질 때의 바깥 변수를 기억하는 것이다. React의 이벤트 핸들러와 useEffect 콜백은 모두 클로저라서, 렌더링 당시의 state 값을 기억한다.",
    level: "중급",
    tags: ["JavaScript", "함수"],
    updated: "2026-12-10",
    analogy:
      "클로저는 여행 갈 때 챙긴 사진 한 장이다. 집(바깥 함수)을 떠난 뒤에도 사진(기억한 변수)을 꺼내 볼 수 있다. 다만 사진은 찍은 순간의 모습이라, 집이 바뀌어도 사진 속 모습은 그대로다. 이것이 React의 stale closure 문제다.",
    why: "\"setInterval 안에서 count가 계속 0이에요\", \"이벤트 핸들러가 옛날 값을 봐요\" 같은 React 버그는 클로저를 이해하면 바로 풀린다. 커스텀 훅, 디바운스, 메모이제이션도 클로저 위에서 동작한다.",
    flow: [
      { title: "렉시컬 스코프", desc: "함수가 어디서 \"선언\"됐는지에 따라 접근 가능한 바깥 변수가 정해진다(호출 위치가 아님)." },
      { title: "스코프 체인", desc: "변수를 찾을 때 현재 함수 → 바깥 함수 → 전역 순으로 올라간다." },
      { title: "클로저 형성", desc: "안쪽 함수를 바깥으로 반환하거나 콜백으로 넘기면, 바깥 변수가 함수와 함께 살아남는다." },
      { title: "React에서", desc: "매 렌더링마다 컴포넌트 함수가 다시 실행되고, 그때 만든 핸들러는 그 렌더링의 state를 기억한다." },
    ],
    flowNote:
      "React에서 각 렌더링은 \"그 순간의 사진\"이다. 핸들러 안의 count는 클릭 당시 렌더링의 count이고, setCount를 불러도 그 핸들러 안의 count는 바뀌지 않는다. 다음 렌더링에서 새 값을 가진 새 핸들러가 만들어진다.",
    concepts: [
      { term: "렉시컬 스코프", desc: "코드를 작성한 위치로 스코프가 정해지는 규칙." },
      { term: "클로저", desc: "함수 + 그 함수가 선언될 때의 바깥 변수 환경." },
      { term: "정보 은닉", desc: "클로저로 바깥에서 직접 접근할 수 없는 private 변수를 만들 수 있다." },
      { term: "stale closure", desc: "오래된 렌더링의 값을 기억한 콜백이 최신 값을 보지 못하는 문제." },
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
      "이전 state를 기준으로 계산할 때는 setCount(c => c + 1)처럼 업데이트 함수를 쓴다.",
      "setInterval, 이벤트 리스너 같은 오래 사는 콜백은 의존성 배열을 정확히 넣거나 useRef로 최신 값을 참조한다.",
      "클로저는 바깥 변수를 붙잡고 있으므로, 큰 객체를 오래 사는 콜백에서 참조하면 메모리가 해제되지 않는다.",
    ],
    qa: [
      {
        q: "클로저란 무엇인가요?",
        a: "함수가 선언될 때의 렉시컬 환경을 기억해, 그 함수가 바깥 함수의 실행이 끝난 뒤에 호출되더라도 바깥 변수에 접근할 수 있는 것입니다. 정보 은닉, 상태 유지, 콜백에 활용되며, React에서는 각 렌더링의 props와 state를 핸들러가 기억하는 방식으로 나타납니다.",
      },
    ],
    related: ["stale closure", "var·let·const", "useEffect와 의존성 배열", "this"],
  },

  "this": {
    summary: "JavaScript의 this는 함수를 \"어떻게 호출했는지\"에 따라 정해진다. 객체 메서드로 부르면 그 객체, 그냥 함수로 부르면 undefined(엄격 모드), new로 부르면 새 객체다. 화살표 함수는 자기 this가 없고 바깥 this를 쓴다.",
    level: "중급",
    tags: ["JavaScript", "함수"],
    updated: "2026-12-10",
    analogy:
      "\"나\"라는 단어와 같다. 같은 문장 \"내가 할게\"도 누가 말하느냐(누가 호출하느냐)에 따라 가리키는 사람이 달라진다. 화살표 함수는 혼잣말을 못 하고 항상 옆 사람(바깥 스코프)의 \"나\"를 빌려 쓴다.",
    why: "클래스 컴포넌트 시절에는 this 바인딩 실수가 가장 흔한 버그였다. 함수형 컴포넌트에서는 this를 거의 안 쓰지만, 이벤트 리스너, 라이브러리 콜백, 클래스 기반 코드(에러 바운더리)를 읽을 때 여전히 필요하다.",
    flow: [
      { title: "메서드 호출", desc: "obj.method()이면 this는 obj." },
      { title: "일반 함수 호출", desc: "method()처럼 떼어서 부르면 this는 undefined(엄격 모드, 모듈·클래스는 기본 엄격)." },
      { title: "new 호출", desc: "new Person()이면 this는 새로 만들어진 객체." },
      { title: "명시적 바인딩", desc: "call, apply, bind로 this를 직접 지정한다." },
      { title: "화살표 함수", desc: "선언된 위치의 바깥 this를 그대로 쓴다. bind로도 바뀌지 않는다." },
    ],
    flowNote:
      "메서드를 콜백으로 넘기면(button.addEventListener(\"click\", obj.method)) 호출 방식이 바뀌어 this를 잃는다. 화살표 함수로 감싸거나 bind한다.",
    concepts: [
      { term: "동적 this", desc: "일반 함수의 this는 호출 시점에 결정된다." },
      { term: "bind", desc: "this가 고정된 새 함수를 만든다." },
      { term: "화살표 함수의 this", desc: "렉시컬 this. 선언 위치에서 정해진다." },
      { term: "엄격 모드", desc: "\"use strict\", ES 모듈, 클래스 본문. 일반 호출의 this가 undefined가 된다." },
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
      "함수형 컴포넌트와 훅을 쓰면 this가 거의 필요 없다. 새 코드는 함수형으로 쓴다.",
      "콜백으로 넘길 메서드는 화살표 함수로 정의하거나 화살표 함수로 감싸서 넘긴다.",
      "객체 리터럴의 메서드를 화살표 함수로 정의하면 this가 객체가 아니라 바깥이 되므로 주의한다.",
    ],
    qa: [
      {
        q: "화살표 함수와 일반 함수의 this 차이는?",
        a: "일반 함수의 this는 호출 방식에 따라 동적으로 결정되어 메서드 호출이면 객체, 일반 호출이면 undefined, new면 새 객체가 됩니다. 화살표 함수는 자신의 this가 없고 선언된 위치의 바깥 스코프 this를 그대로 사용하며, bind나 call로 바꿀 수 없습니다.",
      },
    ],
    related: ["스코프와 클로저", "프로토타입", "ES6+ 핵심 문법"],
  },

  "프로토타입": {
    summary: "JavaScript 객체는 숨겨진 연결(프로토타입)을 통해 다른 객체의 속성과 메서드를 물려받는다. class 문법도 내부적으로는 프로토타입 체인으로 동작한다.",
    level: "중급",
    tags: ["JavaScript", "객체"],
    updated: "2026-12-10",
    analogy:
      "가족 족보다. 내가 모르는 요리법(메서드)을 찾을 때 먼저 내 수첩(객체 자신)을 보고, 없으면 부모님 수첩(프로토타입), 그다음 조부모님 수첩을 차례로 찾아본다. 끝까지 없으면 \"모름\"(undefined)이다.",
    why: "배열에 map이 있는 이유, 모든 객체에 toString이 있는 이유, class extends가 동작하는 원리가 프로토타입이다. 직접 프로토타입을 조작할 일은 드물지만, JavaScript가 Java와 다르게 동작하는 지점을 이해하는 데 필요하다.",
    flow: [
      { title: "속성 조회", desc: "obj.method를 찾을 때 obj 자신에 없으면 obj의 [[Prototype]]을 본다." },
      { title: "체인 따라가기", desc: "그 프로토타입에도 없으면 그 프로토타입의 프로토타입으로 계속 올라간다." },
      { title: "끝", desc: "Object.prototype의 프로토타입은 null이다. 여기까지 없으면 undefined." },
      { title: "class와 관계", desc: "class의 메서드는 클래스.prototype에 저장되고, 인스턴스는 그 프로토타입을 연결로 가진다." },
    ],
    flowNote:
      "메서드는 인스턴스마다 복사되지 않고 프로토타입 하나에만 있어 메모리를 아낀다. 반대로 클래스 필드에 화살표 함수를 두면 인스턴스마다 함수가 따로 만들어진다.",
    concepts: [
      { term: "[[Prototype]]", desc: "객체의 숨은 상위 객체 링크. Object.getPrototypeOf(obj)로 확인한다." },
      { term: "prototype 속성", desc: "함수(생성자, 클래스)가 가진 객체. new로 만든 인스턴스의 프로토타입이 된다." },
      { term: "프로토타입 체인", desc: "속성 조회가 거슬러 올라가는 연결 고리." },
      { term: "프로토타입 오염", desc: "Object.prototype을 수정해 모든 객체에 영향을 주는 보안 취약점. 사용자 입력 병합 시 주의." },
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
      "새 코드는 class 문법을 쓰되, 원리는 프로토타입이라는 점을 알아 둔다.",
      "내장 객체의 프로토타입(Array.prototype 등)을 수정하지 않는다.",
      "외부 입력을 객체에 깊게 병합할 때는 __proto__, constructor 키를 걸러 내거나 검증된 라이브러리를 쓴다.",
    ],
    qa: [
      {
        q: "프로토타입 체인이란?",
        a: "객체에서 속성을 찾을 때 자신에게 없으면 [[Prototype]] 링크를 따라 상위 객체에서 차례로 찾는 구조입니다. Object.prototype까지 올라가 없으면 undefined를 반환합니다. JavaScript의 상속과 class 문법은 이 체인으로 구현됩니다.",
      },
    ],
    related: ["this", "ES6+ 핵심 문법", "스코프와 클로저"],
  },

  "이벤트 루프": {
    summary: "JavaScript는 한 번에 한 가지 일만 하는 싱글 스레드지만, 비동기 작업(타이머, 네트워크)은 브라우저에 맡기고 끝나면 콜백을 큐에 넣는다. 이벤트 루프는 콜 스택이 비면 큐의 작업을 꺼내 실행한다. Promise(마이크로태스크)가 setTimeout(태스크)보다 먼저 실행된다.",
    level: "중급",
    tags: ["JavaScript", "비동기", "브라우저"],
    updated: "2026-12-10",
    analogy:
      "요리사가 한 명뿐인 식당이다. 오븐에 빵을 넣으면(비동기 요청) 기다리지 않고 다른 요리를 한다. 오븐 타이머가 울리면 \"다 됐어요\" 메모가 주문 대기판(큐)에 붙는다. 요리사는 지금 요리를 끝낸 뒤에만 대기판을 본다. VIP 메모(마이크로태스크)는 일반 메모보다 항상 먼저 처리한다.",
    why: "\"setTimeout 0인데 왜 늦게 실행되지?\", \"무거운 계산을 하니 화면이 멈춰요\", \"state를 바꿨는데 바로 반영이 안 돼요\" 같은 질문의 답이 이벤트 루프다. 화면이 멈추는 이유를 이해하면 성능 문제를 진단할 수 있다.",
    flow: [
      { title: "콜 스택", desc: "동기 코드가 차례로 실행된다." },
      { title: "Web API에 위임", desc: "setTimeout, fetch, 이벤트 리스너는 브라우저가 따로 처리한다." },
      { title: "큐에 등록", desc: "완료되면 콜백이 태스크 큐(setTimeout, 이벤트)나 마이크로태스크 큐(Promise.then, await 이후)에 들어간다." },
      { title: "루프", desc: "콜 스택이 비면 마이크로태스크를 모두 실행하고, 렌더링 기회를 가진 뒤, 태스크 하나를 꺼내 실행한다. 이를 반복한다." },
    ],
    flowNote:
      "콜 스택에서 오래 걸리는 동기 작업(큰 배열 정렬, 무거운 반복문)이 있으면 그동안 렌더링도 클릭 처리도 못 한다. 50ms 넘는 작업을 Long Task라고 하며 INP 같은 성능 지표를 나쁘게 만든다.",
    concepts: [
      { term: "콜 스택", desc: "실행 중인 함수들의 스택. 하나뿐이다." },
      { term: "태스크(매크로태스크)", desc: "setTimeout, setInterval, 사용자 이벤트, 메시지. 한 루프에 하나씩." },
      { term: "마이크로태스크", desc: "Promise 콜백, queueMicrotask, MutationObserver. 태스크 사이에 큐가 빌 때까지 모두 실행." },
      { term: "requestAnimationFrame", desc: "다음 화면 그리기 직전에 실행되는 콜백. 애니메이션에 쓴다." },
      { term: "Web Worker", desc: "별도 스레드에서 JS를 실행해 무거운 계산이 화면을 막지 않게 한다." },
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
      "무거운 계산은 잘게 나누거나 Web Worker로 옮겨 메인 스레드를 비워 둔다.",
      "setTimeout(fn, 0)은 \"즉시\"가 아니라 \"현재 작업과 모든 마이크로태스크가 끝난 뒤\"다.",
      "Promise 체인이 무한히 마이크로태스크를 만들면 렌더링이 영원히 오지 않는다.",
      "React 18의 자동 배칭과 Transition도 이 스케줄링 위에서 \"급한 업데이트를 먼저\" 처리하는 방식이다.",
    ],
    qa: [
      {
        q: "이벤트 루프의 동작을 설명해 주세요.",
        a: "JavaScript는 싱글 스레드로 콜 스택에서 동기 코드를 실행하고, 타이머나 네트워크 같은 비동기 작업은 브라우저 Web API에 맡깁니다. 완료된 콜백은 태스크 큐나 마이크로태스크 큐에 들어가고, 이벤트 루프는 콜 스택이 비면 마이크로태스크를 모두 처리한 뒤 렌더링 기회를 갖고 태스크를 하나씩 꺼내 실행합니다.",
      },
      {
        q: "setTimeout과 Promise.then 중 무엇이 먼저 실행되나요?",
        a: "Promise.then입니다. Promise 콜백은 마이크로태스크 큐에 들어가 현재 작업이 끝나자마자 모두 실행되고, setTimeout 콜백은 태스크 큐에 들어가 마이크로태스크가 모두 처리된 다음 루프에서 실행됩니다.",
      },
    ],
    related: ["Promise와 async", "자동 배칭", "Transition", "레이아웃과 페인트"],
  },

  "Promise와 async": {
    summary: "Promise는 나중에 완료될 비동기 작업의 결과를 나타내는 객체이고, async/await는 Promise를 동기 코드처럼 읽기 쉽게 쓰는 문법이다. 여러 요청은 Promise.all로 동시에 보내고, 오류는 try/catch로 처리한다.",
    level: "기초",
    tags: ["JavaScript", "비동기"],
    updated: "2026-12-10",
    analogy:
      "카페 진동벨이다. 주문하면 커피 대신 진동벨(Promise)을 받는다. 벨이 울리면(resolve) 커피를 받고, 재료가 떨어졌다는 연락(reject)이 오면 다른 걸 주문한다. await는 \"벨이 울릴 때까지 여기서 기다릴게\"라는 뜻이지만, 그동안 카페(브라우저)는 다른 손님을 계속 받는다.",
    why: "API 호출, 파일 읽기, 타이머 등 프론트엔드의 거의 모든 데이터 흐름이 비동기다. 순서대로 await하면 느려지고, 오류를 처리하지 않으면 Unhandled Rejection으로 조용히 실패한다.",
    flow: [
      { title: "pending", desc: "Promise가 만들어지면 대기 상태다." },
      { title: "fulfilled / rejected", desc: "작업이 성공하면 값과 함께 이행, 실패하면 오류와 함께 거부된다. 상태는 한 번만 바뀐다." },
      { title: "then / await", desc: "결과를 받는다. await는 async 함수 안에서만 쓸 수 있고, 이후 코드는 마이크로태스크로 이어진다." },
      { title: "오류 처리", desc: "catch 또는 try/catch. 처리하지 않은 reject는 unhandledrejection 이벤트가 된다." },
    ],
    flowNote:
      "fetch는 HTTP 404, 500에서도 reject되지 않는다. 네트워크 자체가 실패할 때만 reject된다. 응답의 ok(response.ok)를 직접 확인해야 한다.",
    concepts: [
      { term: "Promise.all", desc: "모두 성공하면 결과 배열, 하나라도 실패하면 즉시 reject." },
      { term: "Promise.allSettled", desc: "성공·실패와 상관없이 모두 끝날 때까지 기다리고 각각의 결과를 준다." },
      { term: "Promise.race / any", desc: "가장 먼저 끝난 것 / 가장 먼저 성공한 것." },
      { term: "AbortController", desc: "fetch 요청을 취소한다. 컴포넌트가 사라질 때나 타임아웃에 쓴다." },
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
      "서로 의존하지 않는 요청은 Promise.all로 동시에 보낸다.",
      "fetch는 HTTP 오류에서 reject되지 않는다. response.ok를 확인한다.",
      "async 함수를 호출하고 await이나 catch를 빠뜨리면 오류가 조용히 사라진다. ESLint의 no-floating-promises(TypeScript) 규칙이 잡아 준다.",
      "React 컴포넌트에서는 직접 fetch + useEffect보다 TanStack Query 같은 라이브러리가 캐시, 재시도, 경합 상태를 처리해 준다.",
    ],
    qa: [
      {
        q: "Promise.all과 Promise.allSettled의 차이는?",
        a: "Promise.all은 모든 Promise가 성공하면 결과 배열을 반환하지만 하나라도 실패하면 즉시 reject됩니다. Promise.allSettled는 성공 여부와 관계없이 모든 Promise가 끝날 때까지 기다린 뒤 각각의 상태와 값 또는 이유를 담은 배열을 반환합니다.",
      },
    ],
    related: ["이벤트 루프", "TanStack Query", "useEffect와 의존성 배열"],
  },

  "모듈 import·export": {
    summary: "ES 모듈은 파일마다 자기 범위를 갖고, export로 내보낸 것만 다른 파일에서 import할 수 있다. 이름 있는 export와 기본(default) export가 있고, 번들러는 이 정보로 안 쓰는 코드를 제거(트리 셰이킹)한다.",
    level: "기초",
    tags: ["JavaScript", "모듈"],
    updated: "2026-12-10",
    analogy:
      "각 파일은 가게다. 진열대(export)에 올린 물건만 다른 가게가 가져갈 수 있고, 창고(내보내지 않은 코드)는 밖에서 볼 수 없다. 대표 상품(default export)은 이름 없이 \"그 가게 대표 상품 주세요\"라고 가져갈 수 있다.",
    why: "컴포넌트, 훅, 유틸 함수를 파일로 나누고 연결하는 것이 프로젝트 구조의 기본이다. 순환 import, default와 named의 혼용, 거대한 index.ts 재수출은 빌드 크기와 개발 속도에 영향을 준다.",
    flow: [
      { title: "내보내기", desc: "export function, export const, export default로 공개한다." },
      { title: "가져오기", desc: "import { a } from \"./a\"(이름 있는), import A from \"./A\"(기본), import * as m from \"./m\"." },
      { title: "모듈 평가", desc: "모듈은 처음 import될 때 한 번만 실행되고, 이후에는 같은 인스턴스를 공유한다." },
      { title: "번들링", desc: "Vite, Turbopack 같은 번들러가 import 그래프를 따라 필요한 코드만 묶고, 쓰지 않는 export는 제거한다." },
    ],
    flowNote:
      "동적 import(import(\"./Chart\"))는 Promise를 반환하며, 번들러가 그 모듈을 별도 파일(청크)로 분리한다. 코드 스플리팅과 React.lazy의 기반이다.",
    concepts: [
      { term: "named export", desc: "이름으로 내보내고 같은 이름으로 가져온다. 자동 완성과 리팩터링에 유리." },
      { term: "default export", desc: "파일당 하나. 가져올 때 이름을 마음대로 붙일 수 있다. Next.js 페이지 파일은 default가 필수." },
      { term: "트리 셰이킹", desc: "사용하지 않는 export를 번들에서 제거하는 최적화. ES 모듈의 정적 구조 덕분에 가능." },
      { term: "경로 별칭", desc: "@/components/Button처럼 긴 상대 경로 대신 쓰는 별칭. tsconfig paths로 설정." },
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
      "팀 규칙을 정한다. 보통 컴포넌트·유틸은 named export, 프레임워크가 요구하는 파일(Next.js page, layout)은 default export.",
      "타입만 가져올 때는 import type을 쓰면 번들에 불필요한 코드가 들어가지 않는다.",
      "모든 것을 다시 내보내는 거대한 index.ts(배럴 파일)는 개발 서버 속도와 트리 셰이킹을 해칠 수 있다.",
      "순환 import 경고가 나오면 공통 부분을 세 번째 모듈로 분리한다.",
    ],
    qa: [
      {
        q: "named export와 default export의 차이는?",
        a: "named export는 파일에서 여러 개를 이름으로 내보내고 가져올 때 같은 이름을 써야 해 자동 완성과 일괄 이름 변경에 유리합니다. default export는 파일당 하나이며 가져올 때 이름을 자유롭게 정할 수 있어 편하지만 이름이 제각각이 될 수 있습니다.",
      },
    ],
    related: ["코드 스플리팅", "지연 로딩", "Vite와 Turbopack", "npm과 패키지 관리"],
  },

  "기본 타입": {
    summary: "TypeScript는 JavaScript에 타입을 더해, 코드를 실행하기 전에 오류를 잡는다. string, number, boolean, 배열, 객체 타입(type, interface), 유니온(|), 리터럴 타입이 기본이다. 타입은 컴파일 후 사라진다.",
    level: "기초",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "택배 송장의 정해진 칸이다. \"우편번호는 숫자 5자리\"처럼 칸마다 형식이 정해져 있으면, 잘못 적은 송장은 접수 단계(컴파일)에서 바로 반려된다. 배송(실행) 중에 \"주소를 못 찾겠다\"는 일이 줄어든다.",
    why: "props 이름 오타, API 응답 필드 누락, undefined 접근 같은 오류를 브라우저에서 확인하기 전에 에디터가 빨간 줄로 알려 준다. 자동 완성 덕분에 개발 속도도 빨라진다. 대부분의 React 프로젝트가 TypeScript를 쓴다.",
    flow: [
      { title: "타입 추론", desc: "const count = 0이면 number로 자동 추론된다. 대부분은 직접 쓰지 않아도 된다." },
      { title: "타입 선언", desc: "함수 매개변수, props, API 응답 같은 경계에는 타입을 명시한다." },
      { title: "검사", desc: "tsc나 에디터가 타입이 맞지 않는 코드를 오류로 표시한다." },
      { title: "제거", desc: "빌드 시 타입은 지워지고 순수 JavaScript만 남는다. 런타임 검사는 하지 않는다." },
    ],
    flowNote:
      "타입은 런타임에 존재하지 않는다. 서버 응답이 타입과 다르게 와도 TypeScript는 모른다. 외부 데이터는 Zod 같은 런타임 검증 라이브러리로 확인한다.",
    concepts: [
      { term: "type vs interface", desc: "둘 다 객체 모양을 정의. interface는 확장·병합, type은 유니온·교차 등 더 다양한 표현. 팀 규칙으로 통일." },
      { term: "유니온 타입", desc: "\"loading\" | \"success\" | \"error\"처럼 여러 타입 중 하나." },
      { term: "optional 속성", desc: "name?: string. 있을 수도 없을 수도 있다(undefined 가능)." },
      { term: "any vs unknown", desc: "any는 검사를 끈다(피한다). unknown은 사용 전에 타입을 확인해야 한다(안전)." },
      { term: "strict 모드", desc: "tsconfig의 strict: true. null 검사 등 핵심 검사를 켠다. 반드시 켠다." },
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
      "tsconfig에서 strict를 켠다. 끄면 TypeScript를 쓰는 이점의 절반이 사라진다.",
      "any 대신 unknown을 쓰고, 꼭 필요하면 범위를 좁게 둔다.",
      "타입을 모든 변수에 붙이지 않는다. 추론에 맡기고, 함수 경계와 외부 데이터에 집중한다.",
      "상태 값처럼 정해진 값의 집합은 string 대신 리터럴 유니온으로 표현한다.",
    ],
    qa: [
      {
        q: "type과 interface의 차이는?",
        a: "둘 다 객체 타입을 정의할 수 있습니다. interface는 extends로 확장하고 같은 이름으로 여러 번 선언하면 병합되어 라이브러리 타입 확장에 유리합니다. type은 유니온, 교차, 매핑 타입 등 더 다양한 타입 표현이 가능합니다. 객체 모양은 어느 쪽이든 괜찮고 팀 규칙으로 통일하면 됩니다.",
      },
      {
        q: "any와 unknown의 차이는?",
        a: "any는 타입 검사를 완전히 꺼서 어떤 연산이든 허용하므로 오류를 숨깁니다. unknown은 어떤 값이든 담을 수 있지만 사용하기 전에 typeof나 타입 가드로 타입을 좁혀야 하므로 안전합니다.",
      },
    ],
    related: ["제네릭", "유틸리티 타입", "타입 좁히기", "컴포넌트와 props"],
  },

  "제네릭": {
    summary: "TypeScript 제네릭은 함수나 타입이 다룰 타입을 매개변수(T)로 받아, 여러 타입에 재사용하면서도 타입 정보를 잃지 않게 한다. API 응답 래퍼, 커스텀 훅, 공용 컴포넌트에서 자주 쓴다.",
    level: "중급",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "투명한 지퍼백이다. 무엇을 넣든 쓸 수 있지만(재사용), 넣은 순간 안에 무엇이 들었는지 보인다(타입 유지). any는 불투명한 상자라 꺼낼 때마다 무엇인지 확인해야 한다.",
    why: "fetchJson<User>(url)처럼 결과 타입을 지정하면 응답을 쓰는 모든 곳에서 자동 완성과 검사가 된다. 공용 Select, Table 컴포넌트나 useFetch 훅을 any 없이 만들려면 제네릭이 필요하다.",
    flow: [
      { title: "타입 매개변수 선언", desc: "function first<T>(list: T[]): T | undefined." },
      { title: "호출 시 결정", desc: "first([1, 2])면 T가 number로 추론된다. 명시도 가능(first<string>(...))." },
      { title: "제약", desc: "<T extends { id: number }>로 T가 가져야 할 최소 모양을 정한다." },
      { title: "기본값", desc: "<T = unknown>처럼 기본 타입을 줄 수 있다." },
    ],
    flowNote:
      "TSX 파일에서 화살표 함수 제네릭을 쓸 때 <T>가 JSX 태그로 오해될 수 있다. <T,>처럼 쉼표를 붙이거나 function 선언을 쓴다.",
    concepts: [
      { term: "타입 매개변수", desc: "T, K, V 같은 이름. 의미 있는 이름(TItem)을 써도 된다." },
      { term: "extends 제약", desc: "타입 매개변수가 만족해야 할 조건." },
      { term: "keyof", desc: "객체 타입의 키 유니온. <K extends keyof T>로 존재하는 키만 받게 한다." },
      { term: "제네릭 컴포넌트", desc: "props 타입을 제네릭으로 받아 항목 타입에 맞게 동작하는 컴포넌트." },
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
      "any로 \"아무거나 받기\" 대신 제네릭으로 \"받은 타입을 그대로 유지\"한다.",
      "제네릭이 결과 타입에 영향을 주지 않는다면 굳이 쓰지 않는다. 필요 없는 제네릭은 읽기만 어렵다.",
      "타입 매개변수에는 가능한 한 extends 제약을 걸어 함수 안에서 쓸 수 있는 속성을 보장한다.",
    ],
    qa: [
      {
        q: "제네릭을 왜 쓰나요?",
        a: "여러 타입에서 재사용할 함수나 컴포넌트를 만들면서도 입력과 출력의 타입 관계를 유지하기 위해서입니다. any를 쓰면 타입 정보가 사라지지만 제네릭은 호출 시점의 타입을 추론해 자동 완성과 타입 검사를 그대로 제공합니다.",
      },
    ],
    related: ["기본 타입", "유틸리티 타입", "커스텀 훅"],
  },

  "유틸리티 타입": {
    summary: "TypeScript 내장 유틸리티 타입(Partial, Pick, Omit, Record, ReturnType 등)은 기존 타입을 변형해 새 타입을 만든다. 같은 모양을 반복 정의하지 않고 원본 타입 하나에서 파생시켜 일관성을 유지한다.",
    level: "중급",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "옷 수선집이다. 원단(원본 타입)은 하나인데, 소매만 떼어 내거나(Omit), 필요한 부분만 잘라 내거나(Pick), 모든 단추를 선택 사항으로 바꾸는(Partial) 식으로 새 옷을 만든다. 원단이 바뀌면 수선한 옷들도 자동으로 따라 바뀐다.",
    why: "User 타입이 있는데 수정 폼용, 생성 요청용, 목록용 타입을 따로 손으로 만들면 필드가 추가될 때마다 여러 곳을 고쳐야 하고 금방 어긋난다. 유틸리티 타입으로 파생시키면 원본만 고치면 된다.",
    flow: [
      { title: "원본 정의", desc: "User 타입을 한 번 정의한다." },
      { title: "파생", desc: "생성 요청은 Omit<User, \"id\" | \"createdAt\">, 수정은 Partial<...>, 목록 카드는 Pick<User, \"id\" | \"name\">." },
      { title: "함수에서 추출", desc: "ReturnType<typeof fn>, Parameters<typeof fn>, Awaited<...>로 함수 시그니처에서 타입을 뽑는다." },
      { title: "변경 전파", desc: "원본 User에 필드가 추가되면 파생 타입들이 자동으로 반영된다." },
    ],
    flowNote:
      "API 스키마(OpenAPI)에서 타입을 자동 생성하는 도구(openapi-typescript 등)를 쓰면 원본 타입 자체도 손으로 쓰지 않아도 된다.",
    concepts: [
      { term: "Partial<T> / Required<T>", desc: "모든 속성을 선택 / 필수로." },
      { term: "Pick<T, K> / Omit<T, K>", desc: "일부 속성만 고르기 / 일부 속성 빼기." },
      { term: "Record<K, V>", desc: "키 K, 값 V인 객체. Record<OrderStatus, string>." },
      { term: "ReturnType / Parameters / Awaited", desc: "함수 반환 타입 / 매개변수 튜플 / Promise 안의 타입." },
      { term: "NonNullable / Readonly", desc: "null·undefined 제거 / 모든 속성 읽기 전용." },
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
      "같은 필드를 가진 타입을 손으로 여러 번 쓰고 있다면 유틸리티 타입으로 파생시킬 수 있는지 본다.",
      "Record<유니온, 값>을 쓰면 유니온에 값이 추가될 때 누락된 키를 컴파일러가 알려 준다.",
      "React.ComponentProps<\"button\">으로 기본 HTML 속성을 상속하면 공용 컴포넌트가 onClick, disabled 등을 자연스럽게 받는다.",
    ],
    qa: [
      {
        q: "Pick과 Omit은 언제 쓰나요?",
        a: "기존 타입에서 일부 속성만 필요하면 Pick, 일부 속성만 빼고 나머지가 필요하면 Omit을 씁니다. 예를 들어 생성 요청 타입은 서버가 만드는 id와 생성 시각을 Omit으로 빼서 원본 타입에서 파생시키면, 원본이 바뀔 때 자동으로 따라 바뀝니다.",
      },
    ],
    related: ["기본 타입", "제네릭", "타입 좁히기"],
  },

  "타입 좁히기": {
    summary: "타입 좁히기는 typeof, in, instanceof, 판별 속성 비교 같은 검사로 넓은 타입(유니온, unknown)을 더 구체적인 타입으로 좁히는 것이다. 특히 status 같은 공통 필드로 구분하는 판별 유니온은 React 상태 관리에 아주 유용하다.",
    level: "중급",
    tags: ["TypeScript", "타입"],
    updated: "2026-12-10",
    analogy:
      "택배 분류 센터다. 상자에 붙은 라벨(status: \"success\")을 확인하면 그 상자에 무엇이 들었는지 확실히 알 수 있다. 라벨을 확인한 뒤에는 \"이 상자엔 data가 있다\"고 안심하고 열 수 있다.",
    why: "로딩·성공·실패 상태를 isLoading, data, error 세 변수로 따로 두면 \"로딩 중인데 에러도 있는\" 불가능한 조합이 생긴다. 판별 유니온으로 표현하면 불가능한 상태가 아예 만들어지지 않고, 각 분기에서 필요한 필드만 안전하게 쓴다.",
    flow: [
      { title: "넓은 타입", desc: "string | number, unknown, 여러 모양의 유니온." },
      { title: "검사", desc: "typeof x === \"string\", \"data\" in res, err instanceof Error, state.status === \"success\"." },
      { title: "좁혀진 블록", desc: "검사가 참인 블록 안에서 TypeScript가 타입을 구체적으로 인식한다." },
      { title: "완전성 검사", desc: "switch의 default에서 never 타입에 대입해 처리하지 않은 경우를 컴파일 오류로 잡는다." },
    ],
    flowNote:
      "사용자 정의 타입 가드(function isUser(x): x is User)를 만들면 복잡한 검사도 재사용할 수 있다. 단, 검사 로직이 틀리면 타입이 거짓말을 하게 되므로 신중히 작성한다.",
    concepts: [
      { term: "판별 유니온", desc: "공통 리터럴 필드(status, type)로 구분되는 유니온 타입." },
      { term: "typeof / instanceof / in", desc: "기본형 / 클래스 인스턴스 / 속성 존재 여부로 좁히기." },
      { term: "타입 가드 함수", desc: "x is T를 반환 타입으로 가지는 함수." },
      { term: "never", desc: "절대 존재할 수 없는 타입. 모든 경우를 처리했는지 확인하는 데 쓴다." },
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
      "상태를 여러 boolean으로 나누기보다 판별 유니온 하나로 표현하면 불가능한 상태가 사라진다.",
      "catch의 오류는 unknown이다. instanceof Error나 타입 가드로 좁힌 뒤 사용한다.",
      "switch에 never 완전성 검사를 넣어 두면 새 경우가 추가될 때 처리 누락을 컴파일러가 알려 준다.",
    ],
    qa: [
      {
        q: "판별 유니온이란?",
        a: "공통된 리터럴 타입 필드(예: status)를 가진 여러 객체 타입의 유니온입니다. 그 필드를 비교하면 TypeScript가 어떤 타입인지 좁혀 주므로, 각 분기에서 해당 타입에만 있는 속성을 안전하게 사용할 수 있고 불가능한 상태 조합을 타입 수준에서 막을 수 있습니다.",
      },
    ],
    related: ["기본 타입", "유틸리티 타입", "에러 바운더리"],
  },
};
