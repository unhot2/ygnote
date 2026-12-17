import type { Article } from "../types";

/** Java 탭: 핵심 문법, 예외, 자주 쓰는 API */
export const JAVA_SYNTAX_ARTICLES: Record<string, Article> = {
  "제네릭": {
    summary: "제네릭은 클래스나 메서드가 어떤 종류의 데이터를 다룰지 나중에 정하도록 빈 칸(<T>)을 뚫어 두는 문법이다. List<String>처럼 타입을 적어 두면 엉뚱한 값이 들어갈 때 실행하기 전에 컴퓨터가 바로 막아 준다.",
    level: "중급",
    tags: ["문법", "타입"],
    updated: "2026-12-10",
    analogy:
      "이름표를 붙인 반찬통이다. 이름표 없는 상자(raw List)에는 김치든 사탕이든 아무거나 들어가서 꺼낼 때마다 \"이게 뭐였지?\" 하고 확인해야 하고 잘못 꺼내면 탈이 난다. 하지만 \"양말 전용(List<Sock>)\" 이름표를 붙이면 넣을 때부터 양말이 아닌 건 못 들어가고, 꺼낼 때도 당연히 양말이라고 확신할 수 있다.",
    why: "이름표를 안 붙이고 이것저것 섞어 담으면, 당장은 코드가 저장되지만 프로그램을 실행해서 꺼내는 순간 \"글자인 줄 알았는데 숫자네?\" 하고 에러(ClassCastException)가 나며 멈춘다. 또한 자바와 스프링의 기본 도구들(List, Optional, ResponseEntity<T> 등)이 거의 다 이 제네릭 문법을 쓰고 있어서, 원리를 알아야 라이브러리 설명서를 읽고 쓸 수 있다.",
    flow: [
      { title: "빈 칸 만들어 두기", desc: "class Box<T>처럼 아직 정해지지 않은 타입 자리를 T라는 빈 칸으로 비워 둔다." },
      { title: "진짜 타입 채워 넣기", desc: "실제로 쓸 때 Box<String>이라고 적으면 그 순간 T가 String(글자)으로 정해진다." },
      { title: "컴파일러가 미리 검사", desc: "글자 전용 상자에 숫자(123)를 넣으려고 하면 실행도 하기 전에 빨간 줄(컴파일 오류)로 막아 준다." },
      { title: "실행 시에는 이름표 떼기", desc: "검사가 끝나고 프로그램이 실행될 때는 타입 이름표를 지우고(타입 소거) 필요한 곳에 자동으로 변환 코드를 넣어 준다." },
    ],
    flowNote:
      "실행할 때는 <> 안의 타입 정보가 지워지기 때문에, 프로그램이 돌아가는 중에는 List<String>과 List<Integer>를 구분하지 못한다. 그래서 코드 안에서 new T()처럼 빈 칸으로 새 객체를 만들거나 instanceof List<String>처럼 검사하는 건 불가능하다.",
    concepts: [
      { term: "타입 매개변수", desc: "아직 정해지지 않은 타입을 대신 적는 기호다. 보통 T(Type, 타입), E(Element, 요소), K/V(Key/Value, 키와 값)처럼 알파벳 한 글자로 약속해서 쓴다." },
      { term: "제네릭 메서드", desc: "<T> T first(List<T> list)처럼 클래스 전체가 아니라 특정 메서드 하나에만 빈 칸(타입 매개변수)을 만들어 쓰는 방식이다." },
      { term: "한정 타입", desc: "<T extends Number>처럼 아무 타입이나 다 받지는 않고 '숫자(Number) 종류만 들어올 수 있어'라고 범위를 제한하는 문법이다." },
      { term: "와일드카드", desc: "? extends T는 값을 꺼내 읽기만 할 때(Producer, 생산자), ? super T는 값을 집어넣기만 할 때(Consumer, 소비자) 쓴다. 앞 글자를 따 PECS(Producer Extends, Consumer Super) 규칙이라고 부른다." },
    ],
    code: [
      {
        file: "GenericDemo.java",
        lang: "Java 21",
        code: `// 제네릭 클래스
public record ApiResponse<T>(boolean success, T data, String message) {
    public static <T> ApiResponse<T> ok(T data) { return new ApiResponse<>(true, data, null); }
}
ApiResponse<UserDto> res = ApiResponse.ok(new UserDto(1L, "윤규"));

// 한정 타입: 숫자만 받는 메서드
static <T extends Number> double sum(List<T> list) {
    return list.stream().mapToDouble(Number::doubleValue).sum();
}

// PECS: Producer Extends, Consumer Super
static void copy(List<? extends Number> src, List<? super Number> dst) {
    for (Number n : src) dst.add(n);    // src에서 꺼내고(extends), dst에 넣는다(super)
}
copy(List.of(1, 2), new ArrayList<Object>());

// ❌ raw 타입: 컴파일러 검사가 꺼진다
List raw = new ArrayList();
raw.add("a"); raw.add(1);
String s = (String) raw.get(1);   // ClassCastException (실행 중에야 발견)`,
      },
    ],
    points: [
      "<> 없이 List처럼 그냥 쓰는 방식(raw 타입)은 타입 검사를 아예 꺼 버리는 셈이니 쓰지 않는다. 컴파일러 경고도 무시하지 않는다.",
      "Object가 모든 타입의 부모라고 해서 List<Object> 자리에 List<String>을 넘길 수는 없다(상속 관계가 이어지지 않는 불공변). 여러 종류의 리스트를 받고 싶다면 List<? extends Object>나 List<?>를 쓴다.",
      "메서드의 반환 타입(돌려주는 값)에는 ? 같은 와일드카드를 쓰지 않는 편이 좋다. 받아서 쓰는 쪽의 코드가 불필요하게 복잡해진다.",
    ],
    qa: [
      {
        q: "제네릭을 쓰는 이유는?",
        a: "실행하기 전에 잘못된 종류의 데이터가 들어가는 걸 컴파일러가 미리 막아 주기 때문입니다. 매번 값을 꺼낼 때마다 직접 타입을 바꿀(형변환) 필요가 없어지고, 한 번 만든 클래스나 메서드를 여러 타입에 맞춰 안전하게 재사용할 수 있습니다.",
      },
      {
        q: "타입 소거란?",
        a: "우리가 코드에 적어 둔 <String> 같은 타입 정보가 컴파일(기계어 번역) 과정에서 지워지는 현상입니다. 예전 자바 코드와 호환되게 만들려고 도입한 규칙이라, 프로그램이 실행 중일 때는 List<String>과 List<Integer>가 똑같은 List로 취급됩니다.",
      },
    ],
    related: ["List·Set·Map 비교", "래퍼 클래스와 오토박싱", "Optional"],
  },

  "enum": {
    summary: "enum(열거형)은 주문 상태나 회원 등급처럼 '정해진 몇 가지 선택지'를 하나의 타입으로 묶어 두는 문법이다. 단순 글자나 숫자 대신 정해진 목록만 고르게 해서 오타 버그를 막아 주고, 값마다 정보와 기능도 붙일 수 있다.",
    level: "기초",
    tags: ["문법", "설계"],
    updated: "2026-12-10",
    analogy:
      "식당 메뉴판이다. 메뉴판에 없는 \"PAIDD\" 같은 오타 음식은 아예 주문조차 할 수 없고, 각 메뉴 옆에는 가격이나 설명 같은 추가 정보(필드)까지 깔끔하게 붙어 있다.",
    why: "주문 상태를 \"PAID\", \"paid\", \"Paid\"처럼 단순한 글자로 관리하면 개발자가 오타를 내도 프로그램이 그대로 실행돼 버려 나중에 큰 버그가 터진다. enum을 쓰면 목록에 없는 값을 적는 순간 컴파일러가 바로 잡아 주고, 상태별 규칙도 한곳에 모아 if-else 도배를 줄일 수 있다.",
    flow: [
      { title: "선택지 정하기", desc: "enum OrderStatus { CREATED, PAID, SHIPPED, CANCELED }처럼 허용할 값들을 나열한다." },
      { title: "정보와 규칙 붙이기", desc: "각 선택지마다 한글 이름이나 '취소 가능한지' 같은 기능을 함께 넣어 둔다." },
      { title: "switch로 빠짐없이 처리", desc: "switch 문으로 상태별 동작을 나눌 때 하나라도 빼먹으면 컴파일러가 바로 알려 준다." },
      { title: "DB(데이터베이스)에 글자로 저장", desc: "데이터베이스에 저장할 때는 순서 번호가 아니라 이름 그대로(@Enumerated(EnumType.STRING)) 저장한다." },
    ],
    flowNote:
      "JPA(자바 데이터베이스 매핑 도구)에서 기본값인 순서 번호 방식(EnumType.ORDINAL)으로 저장하면, 나중에 선택지 중간에 새 항목을 끼워 넣었을 때 기존 데이터의 번호 의미가 몽땅 어긋난다. 반드시 글자 이름 방식(STRING)으로 저장해야 한다.",
    concepts: [
      { term: "enum 상수", desc: "목록에 적은 각각의 값이다. 프로그램 전체에서 딱 하나씩만 만들어지므로(싱글톤) equals 대신 ==로 비교해도 안전하다." },
      { term: "values() / valueOf()", desc: "values()는 목록 전체를 배열로 가져오고, valueOf()는 글자 이름으로 해당 값을 찾아 준다(없는 이름을 찾으면 IllegalArgumentException 오류가 난다)." },
      { term: "EnumMap / EnumSet", desc: "enum을 키(Key)나 묶음으로 쓸 때 사용하는 전용 컬렉션이다. 내부가 단순한 배열·비트 구조라 일반 Map·Set보다 훨씬 빠르다." },
      { term: "상수별 메서드 구현", desc: "더하기, 빼기처럼 선택지마다 해야 할 계산이 다를 때 각 값 안에 전용 메서드를 다르게 구현해 둘 수 있다." },
    ],
    code: [
      {
        file: "OrderStatus.java",
        lang: "Java 21",
        code: `public enum OrderStatus {
    CREATED("주문 접수"),
    PAID("결제 완료"),
    SHIPPED("배송 중"),
    CANCELED("취소");

    private final String label;
    OrderStatus(String label) { this.label = label; }
    public String label() { return label; }

    public boolean canCancel() {                      // 상태 규칙을 enum 안에
        return this == CREATED || this == PAID;
    }
}

public enum Operator {                                // 값마다 다른 동작
    PLUS  { long apply(long a, long b) { return a + b; } },
    MINUS { long apply(long a, long b) { return a - b; } };
    abstract long apply(long a, long b);
}

// JPA 엔티티
@Enumerated(EnumType.STRING)                          // ✅ "PAID" 로 저장
private OrderStatus status;

System.out.println(Operator.PLUS.apply(3, 2));        // 5
System.out.println(OrderStatus.valueOf("PAID").label());   // 결제 완료`,
      },
    ],
    points: [
      "상태, 등급, 카테고리처럼 선택지가 정해져 있다면 일반 문자열 대신 enum으로 만든다.",
      "DB(데이터베이스) 저장 시 @Enumerated(EnumType.STRING)을 꼭 붙인다. 순서 번호(ORDINAL)로 저장하면 항목 추가나 순서 변경 때 데이터가 꼬인다.",
      "외부에서 들어온 글자를 valueOf()로 바꿀 때는 목록에 없는 값이 들어오면 에러가 나므로 미리 검사하거나 Arrays.stream(values())로 안전하게 찾는다.",
    ],
    qa: [
      {
        q: "enum을 상수(static final) 대신 쓰는 이유는?",
        a: "단순한 숫자나 글자 상수는 엉뚱한 값이 들어와도 막을 수 없지만, enum은 아예 하나의 타입이라 목록에 없는 값을 쓰면 실행 전에 걸러집니다. 또한 각 값마다 이름이나 계산 로직을 붙일 수 있고, switch 문에서 빠뜨린 상태가 없는지도 확인해 주며 ==로 비교해도 안전합니다.",
      },
    ],
    related: ["연산자와 제어문", "record와 sealed", "static과 final"],
  },

  "람다와 함수형 인터페이스": {
    summary: "람다는 이름 없는 짧은 함수를 (a, b) -> a + b처럼 한 줄로 적어 넘기는 문법이고, 함수형 인터페이스는 해야 할 메서드(일)가 딱 하나만 들어 있는 약속 틀이다. 람다는 이 약속 틀을 가장 간편하게 채우는 방법이다.",
    level: "중급",
    tags: ["문법", "함수형"],
    updated: "2026-12-10",
    analogy:
      "택시 기사님께 길 안내를 적어서 건네는 작은 메모지다. 예전에는 길을 알려주려고 \"안내원(익명 클래스)\"을 아예 한 사람 통째로 태워 보내야 했다면, 이제는 \"여기서 좌회전\"이라고 적힌 메모지(람다) 한 장만 건네면 된다.",
    why: "자바의 리스트 필터링(스트림), Optional, 비동기 작업, 스프링의 여러 기능들이 전부 \"이럴 때 어떤 일을 할지 동작을 넘겨줘\"라는 구조로 되어 있다. 어떤 모양의 함수 틀이 있는지 알면 라이브러리 설명서와 코드를 바로 읽고 원하는 동작을 끼워 넣을 수 있다.",
    flow: [
      { title: "메서드 1개짜리 틀 확인", desc: "해야 할 일이 딱 하나만 정의된 인터페이스(예: 두 값을 비교하는 Comparator)를 준비한다." },
      { title: "람다로 내용만 적기", desc: "(a, b) -> a.age() - b.age()처럼 껍데기는 생략하고 실제 동작 코드만 짧게 적는다." },
      { title: "알아서 타입 맞추기", desc: "컴파일러가 이 람다가 어디에 들어가는지 보고 매개변수 타입을 자동으로 추론한다." },
      { title: "필요한 순간에 실행", desc: "그 인터페이스의 메서드가 호출되는 시점에 람다 안의 코드가 실제로 실행된다." },
    ],
    flowNote:
      "람다 바깥에 있는 지역 변수는 람다 안에서 읽기만 할 수 있고 값을 바꿀 수는 없다(사실상 final 상태). 람다는 나중에 실행되거나 여러 스레드(작업 흐름)에서 동시에 돌 수 있어서, 바깥 변수가 마음대로 바뀌면 값이 꼬이기 때문이다.",
    concepts: [
      { term: "Function<T, R>", desc: "재료 T를 받아서 결과 R로 바꿔 돌려주는 함수다. 값을 변환하는 map 등에 쓴다." },
      { term: "Predicate<T>", desc: "재료 T를 받아서 참/거짓(boolean)을 판별해 주는 함수다. 조건을 거르는 filter 등에 쓴다." },
      { term: "Consumer<T> / Supplier<T>", desc: "Consumer는 값을 받아서 소비만 하고 돌려주지 않는다(forEach). Supplier는 받는 것 없이 새 값을 만들어 공급만 한다(orElseGet)." },
      { term: "메서드 참조", desc: "User::getName처럼 이미 만들어져 있는 메서드를 이름만 가리켜서 람다보다 더 짧게 넘기는 문법이다." },
      { term: "@FunctionalInterface", desc: "이 인터페이스는 메서드가 딱 하나뿐인 함수형 인터페이스라고 표시해서, 실수로 메서드를 하나 더 추가하면 컴파일러가 막아 주게 한다." },
    ],
    code: [
      {
        file: "LambdaDemo.java",
        lang: "Java 21",
        code: `// 익명 클래스 → 람다 → 메서드 참조
users.sort(new Comparator<User>() {
    @Override public int compare(User a, User b) { return a.name().compareTo(b.name()); }
});
users.sort((a, b) -> a.name().compareTo(b.name()));
users.sort(Comparator.comparing(User::name));            // ✅ 가장 읽기 쉬움

// 표준 함수형 인터페이스
Predicate<User> isAdult = u -> u.age() >= 20;
Function<User, String> toName = User::name;
Supplier<List<String>> listMaker = ArrayList::new;
Consumer<String> printer = System.out::println;

users.stream().filter(isAdult).map(toName).forEach(printer);

// 직접 정의
@FunctionalInterface
interface RetryAction<T> { T run() throws Exception; }

static <T> T retry(int times, RetryAction<T> action) throws Exception {
    for (int i = 1; ; i++) {
        try { return action.run(); }
        catch (Exception e) { if (i == times) throw e; }
    }
}
String body = retry(3, () -> httpClient.get("/health"));

// ❌ 바깥 변수 변경 불가
int count = 0;
// users.forEach(u -> count++);     // 컴파일 오류
long adults = users.stream().filter(isAdult).count();  // ✅`,
      },
    ],
    points: [
      "람다 안의 코드가 3줄을 넘어 복잡해지면 별도 메서드로 빼내고 클래스::메서드 형태(메서드 참조)로 넘기는 편이 훨씬 읽기 쉽다.",
      "새로운 함수형 인터페이스를 직접 만들기 전에, 자바가 기본으로 제공하는 java.util.function 패키지의 표준 인터페이스로 충분한지 먼저 본다.",
      "기본 람다 안에서는 처리를 강제하는 예외(checked 예외)를 그대로 던질 수 없다. 감싸서 런타임 예외로 바꾸거나 위 예시처럼 throws가 붙은 전용 인터페이스를 정의해 쓴다.",
    ],
    qa: [
      {
        q: "함수형 인터페이스란?",
        a: "구현해야 할 추상 메서드가 딱 하나만 들어 있는 인터페이스입니다. 할 일이 하나뿐이라 굳이 클래스 이름을 붙이지 않고 람다식이나 메서드 참조로 바로 구현해 넘길 수 있으며, Function, Predicate, Consumer, Supplier 같은 표준 틀이 java.util.function 패키지에 준비되어 있습니다.",
      },
      {
        q: "람다에서 지역 변수를 변경할 수 없는 이유는?",
        a: "람다는 바깥 지역 변수를 그대로 쓰는 게 아니라 값을 복사해서 들고 있다가, 나중에 다른 스레드(작업 흐름)에서도 실행될 수 있습니다. 원본 변수가 마음대로 바뀌면 복사된 값과 어긋나거나 동시 실행 오류가 나기 때문에 값이 바뀌지 않는(사실상 final) 변수만 쓰도록 제한합니다.",
      },
    ],
    related: ["중간·최종 연산", "Optional", "Comparable과 Comparator"],
  },

  "Optional": {
    summary: "Optional은 \"값이 있을 수도 있고 비어 있을 수도 있다\"는 사실을 아예 상자 타입으로 표현해 주는 도구다. 메서드가 결과 대신 이 상자를 돌려주면, 받는 쪽에서 값이 없는 경우(null)를 깜빡하지 않고 안전하게 처리하게 된다.",
    level: "기초",
    tags: ["문법", "null 안전"],
    updated: "2026-12-10",
    analogy:
      "선물 상자다. 열어 보기 전까지 안에 선물이 있는지 비었는지 모르지만, 적어도 \"상자\"를 손에 쥐고 있기 때문에 \"비어 있으면 이 기본 선물을 쓰자\"라고 미리 안전하게 대처할 수 있다. 반대로 null은 상자 자체가 허공에 없는 상태라, 무작정 손을 뻗어 열려다가 헛디뎌 넘어지는 것(NullPointerException)과 같다.",
    why: "자바에서 가장 흔하게 프로그램을 멈추게 만드는 에러가 바로 null을 확인하지 않고 메서드를 부를 때 나는 NullPointerException(NPE)이다. 회원 조회(findById)처럼 결과가 없을 수도 있는 메서드가 Optional을 돌려주면, 호출하는 개발자가 \"없을 때는 어떻게 하지?\"를 반드시 생각하고 처리하게 만든다.",
    flow: [
      { title: "상자에 담기", desc: "값이 확실히 있으면 Optional.of(값), null일 수도 있으면 Optional.ofNullable(값), 아예 비었으면 Optional.empty()로 만든다." },
      { title: "값 다듬기", desc: "map, filter, flatMap으로 상자 안의 값이 있을 때만 다른 모양으로 바꾼다. 상자가 비어 있으면 아무 일도 하지 않고 빈 상자 그대로 넘어간다." },
      { title: "안전하게 꺼내기", desc: "마지막에 orElse(기본값), orElseGet(없을 때만 실행해 만든 값), orElseThrow(없으면 예외 발생)로 실제 값을 꺼낸다." },
      { title: "있을 때만 실행하기", desc: "값을 꺼내는 대신 ifPresent, ifPresentOrElse로 값이 있을 때 할 동작만 지정할 수도 있다." },
    ],
    flowNote:
      "orElse(createDefault())처럼 쓰면 상자 안에 값이 이미 들어 있어도 createDefault() 메서드가 무조건 한 번 실행된다. 데이터베이스 조회나 새 객체 생성처럼 비용이 드는 기본값은 반드시 값이 없을 때만 실행되는 orElseGet(() -> createDefault()) 형태로 써야 한다.",
    concepts: [
      { term: "Optional.of vs ofNullable", desc: "of()는 null을 넣으면 그 즉시 에러(NPE)가 나고, ofNullable()은 null이 들어오면 알아서 빈 상자(empty)로 만들어 준다." },
      { term: "orElseThrow", desc: "상자가 비어 있으면 지정한 예외(에러)를 던진다. 서비스 코드에서 \"해당 회원이 없으면 404 에러\"를 표현할 때 가장 많이 쓴다." },
      { term: "map / flatMap", desc: "상자 안의 값을 꺼내지 않고 변환한다. 변환한 결과 자체가 또 Optional 상자라면 flatMap을 써서 상자가 두 겹으로 겹치지 않게 풀어 준다." },
      { term: "get()", desc: "확인 없이 무작정 상자에서 값을 꺼내는 메서드다. 비어 있으면 에러(NoSuchElementException)가 나므로 null 체크 없이 막 쓰는 것과 다를 바 없다." },
    ],
    code: [
      {
        file: "OptionalDemo.java",
        lang: "Spring Data JPA",
        code: `// ✅ 서비스에서 가장 흔한 패턴
public UserDto find(Long id) {
    return userRepository.findById(id)
        .map(UserDto::from)
        .orElseThrow(() -> new NotFoundException("사용자 없음: " + id));
}

// 체이닝으로 중첩 null 체크 제거
String city = Optional.ofNullable(user)
    .map(User::address)
    .map(Address::city)
    .orElse("미입력");

// ❌ 안티 패턴
Optional<User> opt = repo.findById(id);
if (opt.isPresent()) { User u = opt.get(); }          // null 체크와 다를 바 없음
class UserDto { Optional<String> nickname; }          // 필드에 Optional ❌ (직렬화·JPA 문제)
void update(Optional<String> name) { }                // 매개변수에 Optional ❌
List<User> users = Optional.ofNullable(list).orElse(List.of());  // 컬렉션은 빈 컬렉션을 반환하면 됨

// orElse vs orElseGet
repo.findByEmail(email).orElse(createGuest());        // 값이 있어도 createGuest() 실행
repo.findByEmail(email).orElseGet(this::createGuest); // 없을 때만 실행`,
      },
    ],
    points: [
      "Optional은 오직 메서드의 반환 타입(돌려주는 결과)에만 쓴다. 클래스의 필드, 메서드 매개변수, 리스트 요소로는 쓰지 않는다.",
      "여러 개를 담은 컬렉션(List 등)을 돌려주는 메서드는 Optional<List>로 감쌀 필요 없이 그냥 빈 리스트를 돌려주면 된다.",
      "isPresent()로 확인하고 get()으로 꺼내는 건 옛날 null 체크와 다를 바 없다. map, orElseThrow, ifPresent를 조합해 깔끔하게 처리한다.",
    ],
    qa: [
      {
        q: "Optional을 올바르게 쓰는 방법은?",
        a: "조회 결과가 없을 수도 있는 메서드의 반환 타입으로만 사용하고, 값을 꺼낼 때는 get() 대신 orElse, orElseGet, orElseThrow를 씁니다. 클래스 필드나 매개변수, 컬렉션 안에는 쓰지 않으며, 목록을 반환할 때는 Optional 대신 빈 리스트를 돌려주는 것이 정석입니다.",
      },
    ],
    related: ["람다와 함수형 인터페이스", "기본형 vs 참조형", "제네릭"],
  },

  "record와 sealed": {
    summary: "record는 데이터를 담는 불변 클래스를 단 한 줄로 만들어 주는 문법이고, sealed는 특정 클래스를 상속받을 수 있는 자식 목록을 딱 정해 두는 문법이다. 둘을 함께 쓰면 정해진 경우의 수를 빠짐없이 안전하게 분기할 수 있다.",
    level: "중급",
    tags: ["문법", "Java 17", "Java 21"],
    updated: "2026-12-10",
    analogy:
      "record는 규격 우편 봉투다. 들어갈 항목(필드)만 적어 두면 봉투 만들기, 내용 비교, 겉면 라벨 출력(toString)을 자바가 알아서 다 해 준다. sealed는 \"우리 프랜차이즈의 공식 지점은 서울점, 부산점, 대전점 딱 세 곳뿐\"이라고 정해 둔 공식 목록이다. 목록 밖의 가짜 지점이 끼어들 수 없으니 모든 지점을 빠뜨리지 않고 관리할 수 있다.",
    why: "예전에는 DTO(데이터 전달용 객체)나 요청·응답 객체를 하나 만들려고 해도 생성자, getter, equals, hashCode, toString을 수십 줄씩 반복해서 적어야 했다. record가 이 반복 작업을 없애 주고, sealed는 결제 결과(승인·거절·대기)처럼 정해진 상태 중 하나를 빼먹었을 때 실행 전에 에러로 알려 주어 버그를 막아 준다.",
    flow: [
      { title: "한 줄로 데이터 클래스 선언", desc: "record Point(int x, int y) {}라고 적으면 값이 바뀌지 않는 필드, 생성자, 조회 메서드, equals, hashCode, toString이 모두 자동 생성된다." },
      { title: "생성자에서 값 검사", desc: "간결한 생성자(compact constructor) 안에 이메일 형식 확인이나 소문자 변환 같은 검증 로직을 넣는다." },
      { title: "상속 가능한 자식 제한", desc: "sealed interface Result permits Success, Failure처럼 허락된 하위 타입만 상속할 수 있도록 딱 지정한다." },
      { title: "switch로 모든 경우 처리", desc: "switch (result) { case Success s -> ...; case Failure f -> ...; }에서 default(그 외)를 적지 않아도 컴파일러가 빠진 게 없는지 검사해 준다." },
    ],
    flowNote:
      "Java 21부터는 case Success(var data) ->처럼 레코드 패턴을 사용해 switch 문 안에서 곧바로 내부 필드를 꺼내 쓸 수 있어 코드가 훨씬 간결해진다.",
    concepts: [
      { term: "record", desc: "Java 16부터 정식 도입된 변경 불가능한(불변) 데이터 상자다. 값을 꺼낼 때 getX()가 아니라 x()처럼 필드 이름 그대로 호출한다." },
      { term: "compact constructor", desc: "record 안에서 매개변수 괄호 없이 쓰는 짧은 생성자다. 값을 저장하기 전에 검증하거나 다듬을 때 쓴다." },
      { term: "sealed / permits", desc: "Java 17 정식 기능으로, permits 뒤에 적은 클래스만 상속을 허락한다. 허락받은 자식 클래스는 반드시 final(더 이상 상속 불가), sealed, non-sealed 중 하나를 붙여야 한다." },
      { term: "패턴 매칭 switch", desc: "Java 21 정식 기능으로, 값이 어떤 타입인지에 따라 switch에서 바로 분기하고 값까지 꺼낸다. sealed와 함께 쓰면 누락 검사가 자동으로 된다." },
    ],
    code: [
      {
        file: "PaymentResult.java",
        lang: "Java 21",
        code: `// DTO를 record로
public record SignUpRequest(String email, String name) {
    public SignUpRequest {                                  // 검증 + 정규화
        if (email == null || !email.contains("@")) throw new IllegalArgumentException("이메일 형식");
        email = email.toLowerCase();
    }
}

// sealed + record로 결과 타입 표현
public sealed interface PaymentResult permits Approved, Declined, Pending {}
public record Approved(String txId, long amount) implements PaymentResult {}
public record Declined(String reason) implements PaymentResult {}
public record Pending(Duration retryAfter) implements PaymentResult {}

String message(PaymentResult r) {
    return switch (r) {                                     // default 불필요
        case Approved(var txId, var amount) -> "승인 " + txId + " / " + amount + "원";
        case Declined(var reason)           -> "거절: " + reason;
        case Pending p                      -> p.retryAfter().toSeconds() + "초 후 재시도";
    };   // 새 타입(Refunded)을 permits에 추가하면 여기서 컴파일 오류 → 처리 누락 방지
}`,
      },
    ],
    points: [
      "스프링 웹 요청·응답 DTO(데이터 전달용 객체), 설정값 묶음(@ConfigurationProperties), 이벤트 객체처럼 값을 담아 전달만 하는 객체는 record로 만들면 아주 간결하다.",
      "DB 테이블과 연결되는 JPA(자바 데이터베이스 매핑 도구) 엔티티는 record로 만들 수 없다. JPA는 기본 생성자와 가변 상태가 필요하므로 엔티티는 일반 클래스로 만든다.",
      "record 자체는 불변이지만 필드로 List 같은 수정 가능한 객체가 들어올 수 있으므로, compact constructor 안에서 List.copyOf로 감싸 안전하게 보호한다.",
      "if (x instanceof A) ... else if (x instanceof B)로 길게 이어지던 코드를 sealed + switch 패턴 매칭으로 바꾸면, 나중에 새 경우가 추가될 때 수정할 곳을 컴파일러가 정확히 짚어 준다.",
    ],
    qa: [
      {
        q: "record와 Lombok @Value의 차이는?",
        a: "둘 다 값을 바꿀 수 없는 불변 데이터 클래스를 간단히 만들어 주지만, record는 자바 언어 자체의 기능이라 별도 라이브러리나 플러그인이 필요 없고 최신 switch 패턴 매칭 기능과도 자연스럽게 연동됩니다. 대신 다른 클래스를 상속받을 수 없고 값 꺼내기 메서드 이름이 getX()가 아닌 x() 형태입니다.",
      },
      {
        q: "sealed 클래스는 언제 쓰나요?",
        a: "결제 결과(승인/거절/대기)나 이벤트 종류처럼 가질 수 있는 하위 타입의 경우의 수가 명확히 정해져 있고, 그 외의 엉뚱한 타입이 추가되면 안 될 때 씁니다. 패턴 매칭 switch와 함께 쓰면 모든 경우를 빠짐없이 처리했는지 컴파일러가 검사해 줍니다.",
      },
    ],
    related: ["불변 객체", "enum", "Java 17 주요 기능", "Java 21 주요 기능"],
  },

  "Checked vs Unchecked": {
    summary: "Checked 예외는 컴파일러가 \"이 에러가 나면 어떻게 할지 꼭 적어 둬\"라고 처리(catch나 throws)를 강제하는 예외이고, Unchecked 예외(RuntimeException 하위)는 강제하지 않는 예외다. 실무에서는 대부분 코드를 깔끔하게 유지하기 위해 Unchecked 예외를 쓴다.",
    level: "기초",
    tags: ["예외", "설계"],
    updated: "2026-12-10",
    analogy:
      "Checked 예외는 현관문을 나서기 전에 \"오늘 비 온다는데 우산 챙겼어? 대답 안 하면 못 나가!\"라고 확인하는 엄마다. 미리 대비하지 않으면 출발(컴파일) 자체가 안 된다. 반면 Unchecked 예외는 \"길 가다 맨홀에 빠질 수도 있으니 조심해\" 수준의 돌발 사고라 미리 대비를 강제하진 않고 실제로 일어났을 때 처리한다.",
    why: "Checked 예외를 무분별하게 쓰면 이 메서드를 부르는 모든 곳에 줄줄이 throws를 붙여야 해서 코드가 지저분해지거나, 귀찮아서 catch 블록을 텅 비워 에러를 영영 숨겨 버리는 최악의 코드가 생긴다. 또 스프링의 @Transactional은 기본적으로 Unchecked 예외가 터졌을 때만 DB 작업을 되돌리므로(롤백), Checked 예외가 나면 에러가 났는데도 데이터가 저장돼 버릴 수 있다.",
    flow: [
      { title: "Throwable (모든 오류의 뿌리)", desc: "자바에서 일어나는 모든 비정상 상황의 가장 꼭대기 부모로, Error와 Exception 두 갈래로 나뉜다." },
      { title: "Error (시스템 심각 장애)", desc: "OutOfMemoryError(메모리 부족)나 StackOverflowError처럼 코드로 수습할 수 없는 문제다. 코드에서 잡아 처리하려 들지 않는다." },
      { title: "Checked Exception (처리 강제)", desc: "Exception 중 RuntimeException이 아닌 예외(파일 입출력 IOException, DB SQLException)다. 반드시 잡거나 떠넘겨야 컴파일된다." },
      { title: "Unchecked Exception (자율 처리)", desc: "RuntimeException 아래에 있는 예외(IllegalArgumentException, NullPointerException)다. 강제하지 않으며 공통 예외 처리기에서 한꺼번에 받아 처리한다." },
    ],
    flowNote:
      "스프링은 JDBC(자바 DB 연결 도구)의 Checked 예외인 SQLException을 내부에서 알아서 Unchecked 예외인 DataAccessException으로 바꿔 던져 준다. 대부분의 오류는 호출한 곳에서 당장 복구할 방법이 없기 때문이다.",
    concepts: [
      { term: "Checked 예외", desc: "파일이 없을 때 다른 경로를 시도하는 것처럼, 호출한 쪽에서 실제로 복구할 수 있는 상황에 어울린다." },
      { term: "Unchecked 예외", desc: "개발자 실수나 당장 복구할 수 없는 오류에 쓰며, 서버의 공통 예외 처리기 한 곳으로 모아 에러 응답을 내려준다." },
      { term: "예외 전환", desc: "Checked 예외를 잡아서 우리 서비스에 맞는 의미 있는 Unchecked 예외로 감싸 다시 던지는 기법이다. 이때 원래 예외(cause)를 꼭 같이 넘겨야 원인이 사라지지 않는다." },
      { term: "예외 삼키기", desc: "catch 블록을 텅 비워 두고 아무것도 안 하는 행동이다. 장애가 나도 로그조차 남지 않아 원인을 영원히 못 찾게 만드는 최악의 패턴이다." },
    ],
    code: [
      {
        file: "ExceptionDemo.java",
        lang: "Java 21",
        code: `// Checked: 처리하지 않으면 컴파일 오류
String read(Path path) throws IOException {
    return Files.readString(path);
}

// ❌ 예외 삼키기
try { read(path); } catch (IOException e) { }               // 무슨 일이 있었는지 아무도 모름

// ❌ 원인 없이 감싸기
catch (IOException e) { throw new RuntimeException("읽기 실패"); }   // 스택 트레이스 소실

// ✅ 의미 있는 Unchecked 예외로 전환 + 원인 포함
public class FileLoadException extends RuntimeException {
    public FileLoadException(String message, Throwable cause) { super(message, cause); }
}
String load(Path path) {
    try {
        return Files.readString(path);
    } catch (IOException e) {
        throw new FileLoadException("설정 파일 읽기 실패: " + path, e);
    }
}

// @Transactional 롤백 규칙 주의
@Transactional
public void importData(Path path) throws IOException {
    repository.save(...);
    Files.readString(path);   // IOException(Checked) → 기본 설정이면 롤백 안 되고 커밋!
}`,
      },
    ],
    points: [
      "우리가 직접 새로 만드는 예외 클래스는 특별한 이유가 없다면 RuntimeException(Unchecked)을 상속받아 만든다.",
      "예외를 다른 예외로 감싸서 던질 때는 항상 원래 원인 예외(cause)를 생성자에 넘긴다. 그래야 로그에 Caused by로 진짜 원인이 남는다.",
      "예외를 잡았다면 복구 처리를 하거나, 로그를 남기고 다시 던지거나, 의미 있는 예외로 바꿔 던진다. 셋 중 아무것도 안 할 거면 잡지 않는다.",
      "Checked 예외를 던지는 @Transactional 메서드에서는 안전하게 롤백되도록 rollbackFor = Exception.class 옵션을 고려한다.",
    ],
    qa: [
      {
        q: "Checked 예외와 Unchecked 예외의 차이는?",
        a: "Checked 예외는 Exception을 상속하지만 RuntimeException이 아닌 예외로, 개발자가 try-catch로 잡거나 throws로 넘기지 않으면 아예 컴파일이 안 됩니다. 반면 Unchecked 예외는 RuntimeException의 자식들로, 강제 검사를 하지 않아 필요한 곳에서만 잡아서 처리할 수 있습니다.",
      },
      {
        q: "최근에 Unchecked 예외를 선호하는 이유는?",
        a: "대부분의 예외는 메서드를 부른 곳에서 당장 고칠 수 없어 결국 맨 위까지 올라가야 합니다. 이때 Checked 예외를 쓰면 그 과정의 모든 메서드에 throws를 줄줄이 붙여야 해서 코드가 지저분해지고 구현 방식이 드러납니다. Unchecked 예외로 던지고 맨 위 공통 처리기에서 한 번에 응답하는 편이 훨씬 깔끔합니다.",
      },
    ],
    related: ["커스텀 예외 설계", "try-with-resources", "@Transactional 동작 원리"],
  },

  "try-with-resources": {
    summary: "try-with-resources는 파일, DB(데이터베이스) 연결, 스트림처럼 다 쓰고 나면 꼭 닫아야 하는 자원을 try 블록이 끝날 때 자동으로 close해 주는 문법이다. 중간에 예외가 터져도 빠짐없이 닫힌다.",
    level: "기초",
    tags: ["예외", "자원 관리"],
    updated: "2026-12-10",
    analogy:
      "저절로 닫히는 자동문이다. 예전에는 방에서 나갈 때마다 손으로 문을 꼭 닫고 가야 했고(finally에서 close), 급하게 뛰쳐나가면(예외) 문 닫는 걸 잊어버리곤 했다. 이제는 자동문을 달아 두어 걸어 나가든 뛰쳐나가든 문이 알아서 완벽하게 닫힌다.",
    why: "close()를 빼먹으면 파일 핸들이나 DB 연결(커넥션), 네트워크 소켓이 계속 쌓여 \"열린 파일이 너무 많다(Too many open files)\"거나 커넥션 풀이 바닥나서 서버가 멈춘다. 예전처럼 finally 블록에서 직접 닫는 코드는 길고, 닫는 도중 에러가 나면 원래 에러 기록을 덮어써서 원인을 잃어버리기 쉬웠다.",
    flow: [
      { title: "try 괄호 안에 자원 열기", desc: "try (var in = Files.newBufferedReader(path))처럼 try 뒤의 소괄호 안에 사용할 자원을 선언해 연다." },
      { title: "블록 안에서 사용", desc: "중괄호 { ... } 안에서 파일을 읽거나 DB 작업을 수행한다." },
      { title: "끝날 때 거꾸로 자동 닫기", desc: "블록이 끝나면 정상이든 예외가 나든 상관없이, 선언한 순서의 반대 순서로 close()가 자동 호출된다." },
      { title: "에러 겹침 방지", desc: "본문 작업과 닫기(close) 둘 다에서 에러가 나면 본문 에러를 그대로 던지고 닫기 에러는 뒤에 덧붙여서(suppressed) 보관한다." },
    ],
    flowNote:
      "AutoCloseable이라는 인터페이스(약속)를 구현한 객체만 try (...) 괄호 안에 넣을 수 있다. 우리가 직접 만든 자원 클래스도 AutoCloseable을 구현하면 똑같이 자동 닫기 기능을 쓸 수 있다.",
    concepts: [
      { term: "AutoCloseable", desc: "'자동으로 닫을 수 있다'는 뜻으로 close() 메서드 하나만 가진 인터페이스다. 입출력용 Closeable의 상위 타입이기도 하다." },
      { term: "suppressed 예외", desc: "본래 작업에서 이미 에러가 난 뒤 자원을 닫는 과정에서도 추가로 발생한 에러다. e.getSuppressed()로 숨겨진 에러까지 확인할 수 있다." },
      { term: "역순 close", desc: "여러 자원을 한 번에 열면 나중에 연 것부터 거꾸로 닫아 안전하게 정리한다." },
      { term: "Java 9 개선", desc: "이미 바깥에 선언해 둔 변수(값이 바뀌지 않는 effectively final)라면 try (in)처럼 변수 이름만 넣어도 바로 쓸 수 있다." },
    ],
    code: [
      {
        file: "ResourceDemo.java",
        lang: "Java 21",
        code: `// ❌ 예전 방식: 길고, 예외가 덮일 수 있음
BufferedReader br = null;
try {
    br = Files.newBufferedReader(path);
    return br.readLine();
} finally {
    if (br != null) br.close();       // 여기서 예외가 나면 원래 예외가 사라짐
}

// ✅ try-with-resources
try (BufferedReader br = Files.newBufferedReader(path)) {
    return br.readLine();
}

// 여러 자원: 역순으로 닫힘 (rs → ps → conn)
try (Connection conn = dataSource.getConnection();
     PreparedStatement ps = conn.prepareStatement("select name from member where id = ?")) {
    ps.setLong(1, id);
    try (ResultSet rs = ps.executeQuery()) {
        return rs.next() ? rs.getString(1) : null;
    }
}

// 직접 만든 자원
class Timer implements AutoCloseable {
    private final long start = System.nanoTime();
    @Override public void close() {
        System.out.println("걸린 시간 " + (System.nanoTime() - start) / 1_000_000 + "ms");
    }
}
try (var t = new Timer()) { heavyWork(); }   // 끝나면 자동으로 시간 출력`,
      },
    ],
    points: [
      "Files.lines, Files.list처럼 파일 내용을 스트림으로 돌려주는 파일 API도 내부적으로 파일을 열어 두므로 반드시 try-with-resources로 감싼다.",
      "스프링의 JdbcTemplate이나 JPA(자바 데이터베이스 매핑 도구)는 DB 연결을 알아서 닫아 준다. 직접 DataSource에서 커넥션을 꺼내 쓸 때만 신경 쓰면 된다.",
      "HttpClient 응답 바디, InputStream, 작업 스레드 풀(ExecutorService, Java 19부터 AutoCloseable 지원)도 다 쓰면 닫아야 하는 자원이다.",
    ],
    qa: [
      {
        q: "try-with-resources의 장점은?",
        a: "AutoCloseable 자원을 블록이 끝나는 즉시 자동으로 닫아 주어 메모리나 연결 누수를 막아 줍니다. finally 블록을 길게 쓸 필요가 없어 코드가 짧아지고, 자원을 닫다가 발생한 예외를 suppressed로 따로 보관해 원래의 핵심 에러 원인을 잃어버리지 않습니다.",
      },
    ],
    related: ["Checked vs Unchecked", "I/O와 NIO", "커스텀 예외 설계"],
  },

  "커스텀 예외 설계": {
    summary: "커스텀 예외는 \"무엇이 잘못됐는지\"를 단순 시스템 오류가 아닌 우리 서비스의 말(예: 재고 부족, 주문 없음)로 표현하는 예외다. 에러 코드와 HTTP 상태 코드를 담은 기본 예외 하나를 만들고, 공통 예외 처리기에서 통일된 응답으로 바꿔 주는 구조가 실무 표준이다.",
    level: "중급",
    tags: ["예외", "설계", "Spring"],
    updated: "2026-12-10",
    analogy:
      "병원 진단서와 같다. 환자에게 그냥 \"아파요\"(RuntimeException)라고 적어 두면 다음 사람이 뭘 해야 할지 모른다. \"급성 장염, 질병코드 K52\"(OrderNotFoundException, ORDER_001)처럼 약속된 코드와 병명이 적혀 있어야 다음 사람(프론트엔드 화면, 운영팀)이 정확히 대응할 수 있다.",
    why: "모든 오류마다 자바 기본 예외인 IllegalArgumentException만 던지면, 프론트엔드는 \"무슨 오류인지\" 한글 문장을 일일이 잘라 비교해야 하고 모니터링에서도 어떤 업무 오류가 자주 나는지 구분할 수 없다. 예외 체계를 잘 잡아 두면 API 오류 응답이 일관되고 장애 분석이 훨씬 빨라진다.",
    flow: [
      { title: "에러 코드표 정의", desc: "ErrorCode enum 안에 HTTP(웹 통신 규약) 상태, 고유 에러 번호, 기본 안내 문구를 한곳에 모은다." },
      { title: "공통 기본 예외 만들기", desc: "RuntimeException을 상속한 BusinessException이 ErrorCode를 품도록 만든다." },
      { title: "상황에 맞게 던지기", desc: "특별한 처리가 필요하면 하위 예외를 나누거나, 대부분은 ErrorCode만 바꿔 담아 던진다." },
      { title: "한 곳에서 받아 응답하기", desc: "@RestControllerAdvice가 모든 예외를 가로채 { code, message } 형태의 통일된 JSON(데이터 교환 형식) 응답으로 바꿔 내려준다." },
    ],
    flowNote:
      "오류가 100가지라고 해서 예외 클래스를 100개씩 만들면 관리가 지옥이 된다. 처리 방식 자체가 달라야 할 때만 예외 클래스를 따로 나누고, 나머지는 ErrorCode만 바꿔 구분하는 것이 가장 균형이 좋다.",
    concepts: [
      { term: "ErrorCode", desc: "오류 식별 코드('ORDER_001'), HTTP 상태(404 등), 안내 메시지를 한곳에 모은 enum이다. 프론트엔드와 함께 약속하는 계약서 역할을 한다." },
      { term: "BusinessException", desc: "시스템 고장이 아니라 '재고 부족'이나 '주문 없음' 같은 업무 규칙 위반을 나타내는 우리 서비스의 대표 예외다." },
      { term: "예외 메시지", desc: "서버 로그에는 원인 파악에 필요한 값(주문 ID 등)을 남기고, 사용자 응답에는 안전하고 친절한 문구만 담아 내부 정보가 새지 않게 한다." },
      { term: "스택 트레이스 비용", desc: "예외 객체를 생성할 때마다 현재 실행 위치 기록(스택 트레이스)을 모으느라 비용이 든다. 일반 if문 대신 흐름 제어용으로 예외를 남발하면 안 된다." },
    ],
    code: [
      {
        file: "ErrorCode.java",
        lang: "Spring Boot 3",
        code: `@Getter
@RequiredArgsConstructor
public enum ErrorCode {
    ORDER_NOT_FOUND(HttpStatus.NOT_FOUND, "ORDER_001", "주문을 찾을 수 없습니다"),
    OUT_OF_STOCK(HttpStatus.CONFLICT, "ORDER_002", "재고가 부족합니다"),
    INVALID_INPUT(HttpStatus.BAD_REQUEST, "COMMON_001", "입력값이 올바르지 않습니다");

    private final HttpStatus status;
    private final String code;
    private final String message;
}

@Getter
public class BusinessException extends RuntimeException {
    private final ErrorCode errorCode;
    public BusinessException(ErrorCode errorCode, String detail) {
        super(errorCode.getMessage() + " - " + detail);   // 로그용 상세 정보
        this.errorCode = errorCode;
    }
}

// 사용
Order order = orderRepository.findById(id)
    .orElseThrow(() -> new BusinessException(ErrorCode.ORDER_NOT_FOUND, "id=" + id));`,
      },
      {
        file: "GlobalExceptionHandler.java",
        lang: "Spring Boot 3",
        code: `@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler {

    public record ErrorResponse(String code, String message) {}

    @ExceptionHandler(BusinessException.class)
    ResponseEntity<ErrorResponse> business(BusinessException e) {
        log.warn("business error: {}", e.getMessage());            // 예상된 오류: warn
        ErrorCode ec = e.getErrorCode();
        return ResponseEntity.status(ec.getStatus()).body(new ErrorResponse(ec.getCode(), ec.getMessage()));
    }

    @ExceptionHandler(Exception.class)
    ResponseEntity<ErrorResponse> unknown(Exception e) {
        log.error("unexpected error", e);                          // 예상 못한 오류: error + 스택
        return ResponseEntity.internalServerError().body(new ErrorResponse("COMMON_999", "잠시 후 다시 시도해 주세요"));
    }
}

// 응답 예: 404 {"code":"ORDER_001","message":"주문을 찾을 수 없습니다"}`,
      },
    ],
    points: [
      "예상 가능한 업무 오류(재고 부족 등)는 warn 레벨로 가볍게 남기고, 예상 못 한 서버 오류는 error 레벨로 상세 추적 기록(스택 트레이스)과 함께 남긴다.",
      "사용자에게 내려주는 응답에 SQL 쿼리문, 스택 트레이스, 내부 클래스 이름 같은 정보를 노출하지 않는다. 보안 취약점이 된다.",
      "에러 코드 목록은 API 문서에 함께 공개해 프론트엔드가 안내 문구 대신 코드(예: ORDER_001) 기준으로 화면을 분기하게 한다.",
      "Spring 6(Spring Boot 3)부터 기본 지원하는 표준 오류 응답 형식인 ProblemDetail(RFC 9457 웹 표준 규격)을 쓰는 것도 좋은 선택이다.",
    ],
    qa: [
      {
        q: "예외 처리를 어떻게 설계하셨나요?",
        a: "ErrorCode enum에 HTTP 상태, 고유 에러 코드, 메시지를 정의하고, 이를 필드로 가진 BusinessException을 업무 예외의 공통 부모로 두었습니다. @RestControllerAdvice에서 업무 예외, 입력값 검증 예외, 예상치 못한 예외를 구분해 모두 일관된 JSON 형식으로 응답하고 로그 중요도도 다르게 남겼습니다.",
      },
    ],
    related: ["Checked vs Unchecked", "@ControllerAdvice 예외 처리", "응답 포맷"],
  },

  "Object 클래스 메서드": {
    summary: "자바의 모든 클래스는 보이지 않는 최고 조상 Object를 자동으로 상속하며, equals, hashCode, toString, getClass 같은 기본 메서드를 물려받는다. 두 객체의 내용이 같은지 비교하거나 로그를 읽기 쉽게 찍으려면 이 메서드들을 내 클래스에 맞게 다시 작성(재정의)해야 한다.",
    level: "기초",
    tags: ["기초", "객체지향"],
    updated: "2026-12-10",
    analogy:
      "모든 사람이 태어날 때 기본으로 받는 서류 세트다. 신분 번호(hashCode), 본인 확인 방법(equals), 자기소개서(toString)가 들어 있는데, 처음 기본값은 \"메모리 주소가 완전히 똑같은 한 객체만 같은 것\"처럼 너무 단순하고 자기소개서도 외계어(User@1b6d3586)로 적혀 있어 상황에 맞게 고쳐 써야 할 때가 많다.",
    why: "equals를 다시 쓰지 않으면 이메일이 똑같은 두 객체라도 서로 다른 것으로 취급되어 리스트의 contains, remove나 Set의 중복 제거가 동작하지 않는다. toString을 다시 쓰지 않으면 에러 로그에 com.yg.User@1b6d3586 같은 알 수 없는 글자만 찍혀 디버깅이 매우 어려워진다.",
    flow: [
      { title: "equals (내용 비교)", desc: "기본은 ==(같은 메모리 주소인가)이지만, 재정의해서 안에 담긴 값이 같으면 같다고 판단하게 바꾼다." },
      { title: "hashCode (빠른 분류 번호)", desc: "equals가 true로 같은 두 객체는 반드시 같은 hashCode 숫자를 내놓아야 HashMap이나 HashSet이 제대로 동작한다." },
      { title: "toString (사람이 읽을 설명)", desc: "기본값인 '클래스명@해시값' 대신 주요 필드 값이 보이도록 읽기 쉽게 문자열로 만들어 준다." },
      { title: "기타 기본 메서드", desc: "실행 중 실제 타입을 알려 주는 getClass, 복제용 clone(사용 비권장), 스레드 대기·알림용 wait/notify 등이 있다." },
    ],
    flowNote:
      "record로 클래스를 만들면 모든 필드를 기준으로 equals, hashCode, toString이 자동 생성된다. 일반 클래스는 개발 도구(IDE)의 자동 생성 기능이나 Objects.equals, Objects.hash 도구를 써서 실수를 막는다.",
    concepts: [
      { term: "equals 규약", desc: "상식적인 비교 규칙이다. 자기 자신과는 항상 같고(반사성), A=B면 B=A이며(대칭성), A=B이고 B=C면 A=C이고(추이성), 늘 결과가 같으며(일관성), null과 비교하면 무조건 false여야 한다." },
      { term: "hashCode 규약", desc: "equals로 비교했을 때 같다면 hashCode() 값도 반드시 같아야 한다. 반대로 hashCode가 우연히 같다고 해서 equals까지 같을 필요는 없다." },
      { term: "Objects 유틸", desc: "null이 들어와도 에러 없이 안전하게 비교하는 Objects.equals(a, b), 해시 계산용 Objects.hash(...), null 검사용 Objects.requireNonNull 등을 제공한다." },
      { term: "clone", desc: "객체를 복사하는 옛날 방식이지만 내부 객체까지 복사되지 않는 얕은 복사 문제와 까다로운 규약 때문에 권장하지 않는다. 복사 생성자나 정적 메서드를 쓰는 편이 낫다." },
    ],
    code: [
      {
        file: "Email.java",
        lang: "Java 21",
        code: `public final class Email {
    private final String value;

    public Email(String value) { this.value = value.toLowerCase(); }

    @Override
    public boolean equals(Object o) {                 // 매개변수는 반드시 Object
        if (this == o) return true;
        if (!(o instanceof Email other)) return false;
        return value.equals(other.value);
    }

    @Override
    public int hashCode() { return Objects.hash(value); }

    @Override
    public String toString() { return "Email(" + value + ")"; }
}

Set<Email> set = new HashSet<>();
set.add(new Email("A@yg.com"));
set.add(new Email("a@yg.com"));
System.out.println(set.size());        // 1 (equals·hashCode 재정의 덕분)
System.out.println(set);               // [Email(a@yg.com)]

// 같은 일을 record로
public record EmailRecord(String value) {
    public EmailRecord { value = value.toLowerCase(); }
}`,
      },
    ],
    points: [
      "equals를 재정의하면 hashCode도 반드시 짝으로 함께 재정의한다.",
      "toString 안에 비밀번호, 주민번호, 인증 토큰 같은 민감 정보를 넣지 않는다. 로그에 그대로 남는다.",
      "JPA(자바 데이터베이스 매핑 도구) 엔티티의 equals/hashCode는 지연 로딩 프록시(가짜 대리 객체)와 저장 전 없는 ID 때문에 까다롭다. 꼭 필요할 때만 식별자 기준으로 신중하게 구현한다.",
      "서로를 참조하는 양방향 연관관계 엔티티에 Lombok @ToString을 그대로 쓰면 서로를 계속 호출하는 무한 루프에 빠져 StackOverflowError가 난다.",
    ],
    qa: [
      {
        q: "equals와 ==의 차이는?",
        a: "==는 숫자(int 등) 같은 기본형에서는 값을, 객체(참조형)에서는 완전히 같은 메모리 주소의 객체인지를 비교합니다. equals는 Object의 기본 구현은 ==와 같지만, 재정의해서 주소는 달라도 안에 든 논리적인 값이 같은지 비교하도록 만듭니다.",
      },
    ],
    related: ["equals와 hashCode", "HashMap 내부 동작", "기본형 vs 참조형"],
  },

  "날짜와 시간 API": {
    summary: "Java 8의 java.time 패키지(LocalDate, LocalDateTime, ZonedDateTime, Instant, Duration)는 한 번 정하면 값이 바뀌지 않아(불변) 안전하고 용도가 명확한 날짜·시간 도구다. 버그가 많은 옛날 Date, Calendar는 쓰지 않는다.",
    level: "기초",
    tags: ["API", "시간"],
    updated: "2026-12-10",
    analogy:
      "LocalDateTime은 방에 걸린 \"벽시계\"다. 지금 몇 시인지는 알지만 어느 나라 시계인지는 모른다. 반면 Instant는 전 세계 어디서 봐도 같은 순간을 가리키는 \"세계 표준 초시계\"다. 서버와 DB(데이터베이스)에는 헷갈리지 않게 초시계(Instant)로 기록하고, 사람에게 보여 줄 때 그 나라 벽시계로 바꿔 보여 주면 시간 착오가 없다.",
    why: "시간대(타임존) 개념 없이 날짜를 다루면 \"한국에서는 맞는데 해외 사용자에겐 하루 밀려 보인다\", \"서버를 옮겼더니 시간이 갑자기 9시간씩 차이 난다\" 같은 사고가 터진다. 어떤 날짜 타입을 언제 써야 하는지 알면 대부분 예방할 수 있다.",
    flow: [
      { title: "순간 기록 (Instant)", desc: "이벤트가 일어난 절대 시각은 세계 표준시(UTC) 기준 타임스탬프인 Instant로 기록한다." },
      { title: "DB에 기준 맞춰 저장", desc: "데이터베이스에는 세계 표준시(UTC) 기준으로 저장하고, 자바 실행 환경(JVM)과 DB의 시간대 설정을 명확히 맞춘다." },
      { title: "사용자 시간대로 변환", desc: "화면에 보여 줄 때 instant.atZone(ZoneId.of(\"Asia/Seoul\"))로 사용자의 지역 시간대로 바꾼다." },
      { title: "기간과 날짜 계산", desc: "시간 간격은 Duration(시·분·초 단위)·Period(년·월·일 단위)로 구하고, 날짜 연산은 plusDays, with 같은 메서드로 새 값을 만든다." },
    ],
    flowNote:
      "생일, 공휴일처럼 \"시간대와 무관한 달력 날짜\"는 LocalDate가 맞다. \"서울 기준 매일 오전 9시\"처럼 특정 지역의 시간대가 중요하면 ZonedDateTime을 쓴다.",
    concepts: [
      { term: "LocalDate / LocalTime / LocalDateTime", desc: "시간대 정보가 없는 날짜·시간이다. 사람이 읽는 달력과 벽시계 용도로 쓴다." },
      { term: "Instant", desc: "1970년 1월 1일 0시(UTC)부터 흐른 시간을 재는 절대 시점이다. 기계나 서버 기록용 타임스탬프로 쓴다." },
      { term: "ZonedDateTime / OffsetDateTime", desc: "시간대 이름(Asia/Seoul) 또는 시차 오프셋(+09:00)을 함께 기억하는 날짜·시간이다." },
      { term: "Duration / Period", desc: "Duration은 초·나노초 기반 시간 간격(2시간 30분), Period는 년·월·일 기반 날짜 간격(3개월)을 다룬다." },
      { term: "Clock", desc: "현재 시각을 외부에서 주입 가능하게 만드는 시계 부품이다. 테스트할 때 시간을 특정 시점으로 고정하고 싶을 때 쓴다." },
    ],
    code: [
      {
        file: "TimeDemo.java",
        lang: "Java 21",
        code: `LocalDate today = LocalDate.of(2026, 12, 10);
System.out.println(today.plusMonths(1).withDayOfMonth(1));     // 2027-01-01 (다음 달 1일)
System.out.println(today.getDayOfWeek());                      // THURSDAY

Instant now = Instant.parse("2026-12-09T17:00:00Z");
ZonedDateTime seoul = now.atZone(ZoneId.of("Asia/Seoul"));
System.out.println(seoul);                                     // 2026-12-10T02:00+09:00[Asia/Seoul]

Duration d = Duration.between(now, now.plusSeconds(5400));
System.out.println(d.toMinutes());                             // 90
System.out.println(Period.between(LocalDate.of(2000, 3, 1), today).getYears());  // 26 (만 나이)

DateTimeFormatter f = DateTimeFormatter.ofPattern("yyyy년 M월 d일 HH:mm");
System.out.println(seoul.format(f));                           // 2026년 12월 10일 02:00

// 테스트 가능한 코드: Clock 주입
@Service
@RequiredArgsConstructor
class CouponService {
    private final Clock clock;                                 // 운영: Clock.systemUTC() 빈
    boolean isExpired(Coupon c) { return Instant.now(clock).isAfter(c.expiresAt()); }
}
// 테스트: new CouponService(Clock.fixed(Instant.parse("2026-12-31T00:00:00Z"), ZoneOffset.UTC))`,
      },
    ],
    points: [
      "옛날 Date, Calendar, SimpleDateFormat은 값이 바뀔 수 있고 여러 스레드가 동시에 쓰면 값이 깨진다. 새 코드에서는 무조건 java.time만 쓴다.",
      "서버, DB, 자바 실행 환경(JVM)의 시간대 설정을 명시적으로 통일한다(예: JVM 옵션 -Duser.timezone=UTC 또는 Asia/Seoul로 팀 통일).",
      "API로 주고받는 시각은 2026-12-10T02:00:00+09:00처럼 시차 오프셋이 포함된 국제 표준 날짜 문자열(ISO-8601)로 주고받는다.",
      "비즈니스 로직 안에서 LocalDateTime.now()를 직접 부르면 테스트할 때 시간을 조종하기 어렵다. Clock을 주입받도록 만든다.",
    ],
    qa: [
      {
        q: "LocalDateTime과 ZonedDateTime, Instant는 언제 쓰나요?",
        a: "LocalDateTime은 시간대가 필요 없는 화면 입력값이나 단순 달력 날짜·시간에 씁니다. ZonedDateTime은 '서울 기준 오전 9시'처럼 특정 지역 시간대가 중요할 때 쓰고, Instant는 시간대와 무관한 전 세계 공통 절대 시점이므로 이벤트 발생 시각 기록과 DB 저장에 가장 적합합니다.",
      },
    ],
    related: ["불변 객체", "Java 8 주요 기능", "record와 sealed"],
  },

  "I/O와 NIO": {
    summary: "자바 I/O(java.io, 입출력)는 바이트·문자를 물 흐르는 파이프(스트림)처럼 한 방향으로 순서대로 기다리며 읽고 쓰는 방식이고, NIO(java.nio, 새로운 입출력)는 큰 그릇(버퍼)과 통로(채널)로 빠르게 옮기며 편리한 Files·Path API까지 제공한다. 일반적인 파일 작업은 Files API만으로 충분하다.",
    level: "중급",
    tags: ["API", "I/O"],
    updated: "2026-12-10",
    analogy:
      "I/O 스트림은 수도꼭지다. 물(데이터)이 한 방향으로만 흐르고, 물이 나올 때까지 컵을 대고 멍하니 기다려야 한다(블로킹). 반면 NIO의 버퍼와 채널은 큰 양동이로 물을 퍼 나르는 방식이고, 셀렉터(Selector)는 관리인 한 명이 수도꼭지 여러 개를 둘러보며 실제로 물이 나오는 꼭지만 골라 받는 똑똑한 방식이다.",
    why: "파일 업로드·다운로드, CSV(표 형태 텍스트) 처리, 로그 읽기는 실무에서 아주 자주 한다. 이때 수 GB짜리 큰 파일을 한 번에 메모리에 올리면 메모리 부족 오류(OutOfMemoryError)가 나고, 글자 인코딩(UTF-8 등)을 지정하지 않으면 한글이 외계어로 깨진다. Netty나 스프링 WebFlux 같은 고성능 서버도 NIO 위에서 동작한다.",
    flow: [
      { title: "경로 지정 (Path)", desc: "Path.of(\"data/orders.csv\")처럼 운영체제에 구애받지 않는 파일 위치 객체를 만든다." },
      { title: "크기에 맞는 읽기 방식 선택", desc: "작은 파일은 Files.readString으로 한 번에 읽고, 큰 파일은 Files.lines나 BufferedReader로 한 줄씩 흘려보내며 읽는다." },
      { title: "글자 인코딩 지정 (UTF-8)", desc: "StandardCharsets.UTF_8을 명시해 한글이 깨지지 않게 막는다(Java 18부터는 기본값도 UTF-8이다)." },
      { title: "다 쓴 자원 닫기", desc: "파일을 열어 둔 스트림과 리더는 반드시 try-with-resources로 감싸 닫는다." },
    ],
    flowNote:
      "이미지나 PDF 같은 이진 파일은 바이트 스트림(InputStream/OutputStream)으로, 텍스트 파일은 문자 스트림(Reader/Writer)으로 다룬다. 이름 앞에 Buffered가 붙은 클래스로 감싸면 데이터를 모아서 디스크와 주고받아 속도가 훨씬 빨라진다.",
    concepts: [
      { term: "InputStream / OutputStream", desc: "이미지, PDF 같은 바이트(0과 1) 단위 데이터를 읽고 쓰는 기본 통로다." },
      { term: "Reader / Writer", desc: "글자(문자) 단위 데이터를 인코딩 규칙(UTF-8 등)에 맞춰 읽고 쓰는 통로다." },
      { term: "Path / Files", desc: "NIO.2(Java 7)에서 추가된 파일 도구다. 파일 읽기, 쓰기, 복사, 이동, 목록 조회를 메서드 한 줄로 끝낼 수 있다." },
      { term: "Buffer / Channel", desc: "NIO에서 데이터를 임시로 담는 그릇(Buffer)과 양방향으로 오가는 통로(Channel)다. 대용량 파일 복사 등에 쓴다." },
      { term: "Selector", desc: "스레드(일꾼) 하나로 여러 네트워크 통로의 상태를 감시하다가 데이터가 들어온 곳만 골라 처리하는 논블로킹 I/O의 핵심이다." },
    ],
    code: [
      {
        file: "FileDemo.java",
        lang: "Java 21",
        code: `Path path = Path.of("data", "orders.csv");

// 작은 파일: 한 번에
String all = Files.readString(path, StandardCharsets.UTF_8);
Files.writeString(Path.of("out.txt"), "주문 완료\\n", StandardCharsets.UTF_8,
        StandardOpenOption.CREATE, StandardOpenOption.APPEND);

// ❌ 큰 파일(수 GB)을 한 번에 읽으면 OutOfMemoryError
List<String> lines = Files.readAllLines(path);

// ✅ 한 줄씩 스트림으로 (자원이므로 try-with-resources)
try (Stream<String> stream = Files.lines(path, StandardCharsets.UTF_8)) {
    long total = stream.skip(1)                               // 헤더 제외
        .map(line -> line.split(","))
        .mapToLong(cols -> Long.parseLong(cols[2]))
        .sum();
}

// 디렉터리 순회
try (Stream<Path> files = Files.walk(Path.of("logs"))) {
    files.filter(p -> p.toString().endsWith(".log")).forEach(System.out::println);
}

// 업로드 파일 저장 (Spring)
void save(MultipartFile file) throws IOException {
    Path target = Path.of("/data/uploads").resolve(UUID.randomUUID() + ".bin");
    try (InputStream in = file.getInputStream()) {
        Files.copy(in, target);                               // 스트림으로 복사, 메모리에 다 올리지 않음
    }
}`,
      },
    ],
    points: [
      "문자 인코딩(UTF-8 등)을 항상 명시한다. 내 컴퓨터와 운영 서버의 기본 인코딩이 달라 한글이 깨지는 사고가 잦다(특히 Java 18 이전).",
      "사용자가 입력한 글자로 파일 경로를 만들 때 ../ 같은 상위 폴더 이동 문자를 넣어 남의 파일을 훔쳐보는 경로 조작 공격을 막아야 한다(normalize 후 지정 폴더 안인지 확인).",
      "큰 파일은 스트림으로 한 줄씩 처리하고, 사용자가 업로드한 파일은 원래 이름 대신 UUID(무작위 고유 ID) 같은 새 이름으로 저장해 덮어쓰기와 보안 사고를 막는다.",
      "웹 서버 개발자가 직접 Selector를 만질 일은 거의 없다. Netty나 스프링 WebFlux 같은 프레임워크가 내부에서 알아서 감싸 준다.",
    ],
    qa: [
      {
        q: "IO와 NIO의 차이는?",
        a: "기존 IO는 스트림 기반으로 한 방향으로만 데이터를 읽고 쓰며 데이터가 올 때까지 스레드가 기다리는 블로킹 방식입니다. NIO는 버퍼와 채널 기반으로 양방향 이동이 가능하고, 셀렉터를 이용한 논블로킹 방식 덕분에 적은 스레드로 많은 연결을 동시에 처리할 수 있습니다. 또 Files, Path 같은 훨씬 편리한 파일 API를 제공합니다.",
      },
    ],
    related: ["try-with-resources", "Checked vs Unchecked", "WebFlux 개요"],
  },

  "어노테이션과 리플렉션": {
    summary: "어노테이션(@)은 코드 위에 붙이는 '메모 스티커'이고, 리플렉션은 프로그램이 실행되는 도중에 그 스티커와 클래스, 메서드, 필드 구조를 읽어 내고 조종하는 기술이다. 우리가 쓰는 Spring과 JPA, Jackson이 모두 이 둘의 조합으로 동작한다.",
    level: "중급",
    tags: ["API", "프레임워크 원리"],
    updated: "2026-12-10",
    analogy:
      "어노테이션은 택배 상자 겉면에 붙이는 스티커(\"취급 주의\", \"냉장 보관\")다. 스티커 자체는 아무 일도 하지 못한다. 리플렉션은 물류 센터 직원이 상자를 스캐너로 읽어 스티커 내용을 확인한 뒤, 실제로 냉장 창고에 넣거나 조심조심 옮기는 행동이다.",
    why: "@Transactional, @Autowired, @Entity, @JsonProperty 같은 기능들이 도대체 어떻게 마법처럼 동작하는지 원리를 이해하려면 어노테이션과 리플렉션을 알아야 한다. 직접 공통 기능(실행 시간 로깅, 권한 체크)을 만들고 싶을 때 나만의 어노테이션과 AOP(공통 기능 분리 기술)를 조합해 쓰기도 한다.",
    flow: [
      { title: "스티커 양식 정의", desc: "@interface로 새 어노테이션을 선언하고, 실행 중에도 지워지지 않게 @Retention(RUNTIME)을 붙인다." },
      { title: "코드에 스티커 붙이기", desc: "@Target으로 붙일 수 있는 위치(메서드, 필드 등)를 제한한 뒤 실제 클래스, 메서드, 필드에 붙인다." },
      { title: "리플렉션으로 훑어 찾기", desc: "프레임워크가 시작할 때 클래스들을 스캔해 getAnnotation으로 스티커가 붙은 곳을 찾아낸다." },
      { title: "실제 동작 입히기", desc: "찾아낸 정보를 바탕으로 객체를 자동 등록하거나, 대리인(프록시)을 세우고, 필드에 값을 채우거나 JSON 변환을 수행한다." },
    ],
    flowNote:
      "리플렉션은 실행 중에 구조를 뒤져서 접근하므로 일반 메서드 호출보다 느리고 컴파일 단계의 안전 검사를 피해 간다. 그래서 프레임워크 내부처럼 꼭 필요한 곳에서만 쓰고, 일반 앱 코드에서는 직접 쓸 일이 거의 없다.",
    concepts: [
      { term: "@Retention", desc: "어노테이션 스티커가 언제까지 남는지 정한다. SOURCE(컴파일 후 사라짐, @Override), CLASS(기본값, 바이트코드까지), RUNTIME(실행 중 리플렉션으로 읽기 가능)이 있다." },
      { term: "@Target", desc: "어노테이션을 붙일 수 있는 위치(클래스 TYPE, 메서드 METHOD, 필드 FIELD, 매개변수 PARAMETER 등)를 지정한다." },
      { term: "Class 객체", desc: "클래스의 설계도 정보를 담고 있는 객체다. User.class나 obj.getClass()로 얻는다." },
      { term: "애노테이션 프로세서", desc: "실행 중(리플렉션)이 아니라 컴파일 시점에 미리 어노테이션을 읽어 코드를 자동 생성하는 도구다. Lombok, QueryDSL, MapStruct가 이 방식이다." },
    ],
    code: [
      {
        file: "LogExecutionTime.java",
        lang: "Spring Boot 3",
        code: `// 1) 커스텀 어노테이션 정의
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
public @interface LogExecutionTime {
    String value() default "";
}

// 2) AOP로 어노테이션이 붙은 메서드에 동작 부여
@Aspect
@Component
@Slf4j
class ExecutionTimeAspect {
    @Around("@annotation(logTime)")
    Object around(ProceedingJoinPoint pjp, LogExecutionTime logTime) throws Throwable {
        long start = System.currentTimeMillis();
        try {
            return pjp.proceed();
        } finally {
            log.info("{} {} took {}ms", logTime.value(), pjp.getSignature().getName(),
                     System.currentTimeMillis() - start);
        }
    }
}

// 3) 사용
@LogExecutionTime("주문")
public OrderDto order(OrderRequest req) { /* ... */ return null; }
// 로그: 주문 order took 42ms`,
      },
      {
        file: "ReflectionDemo.java",
        lang: "Java 21",
        code: `// 프레임워크가 내부에서 하는 일 (단순화)
for (Method m : OrderService.class.getDeclaredMethods()) {
    LogExecutionTime ann = m.getAnnotation(LogExecutionTime.class);
    if (ann != null) {
        System.out.println(m.getName() + " → " + ann.value());   // order → 주문
    }
}

Field f = User.class.getDeclaredField("name");
f.setAccessible(true);                    // private 필드 접근 (JPA, Jackson이 이렇게 값을 채운다)
f.set(user, "윤규");`,
      },
    ],
    points: [
      "로깅, 권한 검사, 실행 시간 측정 같은 공통 기능은 커스텀 어노테이션과 AOP(공통 기능 분리 기술)로 만들면 핵심 비즈니스 코드가 훨씬 깔끔해진다.",
      "어노테이션 기반 AOP 기능은 대리인(프록시)을 거쳐 동작하므로, 같은 클래스 안의 메서드를 자기 자신이 직접 호출할 때(자기 호출)는 적용되지 않는다.",
      "Spring Boot 3의 네이티브 이미지(GraalVM, 실행 파일을 아주 빠르게 띄우는 방식)를 쓸 때는 리플렉션이 제한되므로 별도 힌트 설정이 필요할 수 있다.",
    ],
    qa: [
      {
        q: "리플렉션이란 무엇이고 어디에 쓰이나요?",
        a: "프로그램이 실행 중인 상태에서 클래스의 구조(필드, 메서드, 생성자, 어노테이션)를 조회하고, 객체를 만들거나 메서드를 호출하고 심지어 private 필드에 값을 넣는 기능입니다. Spring의 DI(의존성 주입)와 AOP, JPA의 DB 매핑, Jackson의 JSON 변환 같은 프레임워크들이 내부에서 사용합니다. 다만 일반 호출보다 느리고 정보 은닉을 깨뜨리므로 일반 앱 코드에서는 신중히 씁니다.",
      },
    ],
    related: ["프록시 방식", "@Transactional 동작 원리", "클래스 로더"],
  },
};
