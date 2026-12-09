import type { Article } from "../types";

/** Java 탭: 핵심 문법, 예외, 자주 쓰는 API */
export const JAVA_SYNTAX_ARTICLES: Record<string, Article> = {
  "제네릭": {
    summary: "제네릭은 클래스나 메서드가 다룰 타입을 나중에 정하게 해 주는 문법이다. List<String>처럼 쓰면 컴파일러가 타입을 검사해 주어 형변환과 ClassCastException이 사라진다.",
    level: "중급",
    tags: ["문법", "타입"],
    updated: "2026-12-10",
    analogy:
      "라벨을 붙인 보관함이다. 라벨 없는 상자(raw List)에는 아무거나 들어가서 꺼낼 때마다 \"이게 뭐였지?\" 확인해야 한다. \"양말 전용(List<Sock>)\" 라벨을 붙이면 넣을 때부터 검사되고, 꺼낼 때 확인할 필요가 없다.",
    why: "컬렉션, Optional, ResponseEntity<T>, Repository<T, ID>까지 Java와 Spring API 대부분이 제네릭이다. 와일드카드(? extends, ? super)를 이해해야 유연한 API를 만들고 라이브러리 시그니처를 읽을 수 있다.",
    flow: [
      { title: "타입 매개변수 선언", desc: "class Box<T>처럼 타입 자리를 T로 비워 둔다." },
      { title: "사용 시 타입 지정", desc: "Box<String>으로 쓰면 T가 String이 된다." },
      { title: "컴파일 검사", desc: "box.put(123)처럼 다른 타입을 넣으면 컴파일 오류가 난다." },
      { title: "타입 소거", desc: "컴파일 후에는 타입 정보가 지워지고(T → Object) 필요한 곳에 형변환이 자동으로 들어간다." },
    ],
    flowNote:
      "타입 소거 때문에 실행 중에는 List<String>과 List<Integer>를 구분할 수 없다. 그래서 new T()나 instanceof List<String>은 쓸 수 없다.",
    concepts: [
      { term: "타입 매개변수", desc: "T(Type), E(Element), K/V(Key/Value) 같은 관례적 이름을 쓴다." },
      { term: "제네릭 메서드", desc: "<T> T first(List<T> list)처럼 메서드 단위로 타입 매개변수를 선언한다." },
      { term: "한정 타입", desc: "<T extends Number>는 Number와 그 하위 타입만 허용한다." },
      { term: "와일드카드", desc: "? extends T는 꺼내기 전용(Producer), ? super T는 넣기 전용(Consumer). PECS 규칙." },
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
      "raw 타입(List)은 쓰지 않는다. 컴파일러 경고를 무시하지 않는다.",
      "List<Object>에 List<String>을 넣을 수 없다(제네릭은 불공변). 여러 하위 타입을 받으려면 List<? extends Object>나 List<?>를 쓴다.",
      "반환 타입에는 와일드카드를 쓰지 않는다. 쓰는 쪽이 불편해진다.",
    ],
    qa: [
      {
        q: "제네릭을 쓰는 이유는?",
        a: "컴파일 시점에 타입을 검사해 잘못된 타입이 들어가는 것을 막고, 꺼낼 때 형변환이 필요 없게 하며, 여러 타입에 재사용 가능한 코드를 만들 수 있기 때문입니다.",
      },
      {
        q: "타입 소거란?",
        a: "제네릭 타입 정보가 컴파일 후 바이트코드에서 지워지는 것입니다. 하위 호환을 위해 도입됐고, 그래서 실행 중에는 List<String>과 List<Integer>가 같은 List로 취급됩니다.",
      },
    ],
    related: ["List·Set·Map 비교", "래퍼 클래스와 오토박싱", "Optional"],
  },

  "enum": {
    summary: "enum은 정해진 값의 목록(상태, 등급, 타입)을 타입으로 만든 것이다. 문자열이나 숫자 상수보다 안전하고, 값마다 필드와 메서드를 가질 수 있다.",
    level: "기초",
    tags: ["문법", "설계"],
    updated: "2026-12-10",
    analogy:
      "식당 메뉴판이다. 메뉴판에 없는 음식(\"PAIDD\" 같은 오타)은 주문할 수 없고, 메뉴마다 가격과 설명(필드)이 붙어 있다.",
    why: "주문 상태를 \"PAID\", \"paid\", \"Paid\" 같은 문자열로 다루면 오타 하나로 버그가 난다. enum을 쓰면 컴파일러가 잘못된 값을 막고, 상태별 로직을 enum 안에 모아 if-else를 줄일 수 있다.",
    flow: [
      { title: "값 정의", desc: "enum OrderStatus { CREATED, PAID, SHIPPED, CANCELED }." },
      { title: "필드·메서드 추가", desc: "각 값에 한글 이름, 다음 상태로 갈 수 있는지 같은 정보를 붙인다." },
      { title: "switch로 분기", desc: "switch 식에서 모든 값을 다루지 않으면 컴파일러가 알려 준다." },
      { title: "저장", desc: "DB에는 이름(@Enumerated(EnumType.STRING))으로 저장한다." },
    ],
    flowNote:
      "JPA에서 EnumType.ORDINAL(순서 번호)로 저장하면 중간에 값을 추가할 때 기존 데이터의 의미가 바뀐다. 반드시 STRING으로 저장한다.",
    concepts: [
      { term: "enum 상수", desc: "각 값은 해당 enum 타입의 싱글톤 객체다. ==로 비교해도 안전하다." },
      { term: "values() / valueOf()", desc: "모든 값 배열, 이름으로 값 찾기(없으면 IllegalArgumentException)." },
      { term: "EnumMap / EnumSet", desc: "enum을 키로 쓰는 전용 컬렉션. 내부가 배열·비트라 매우 빠르다." },
      { term: "상수별 메서드 구현", desc: "값마다 메서드를 다르게 구현해 전략 패턴처럼 쓸 수 있다." },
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
      "상태, 타입, 등급처럼 값이 정해진 것은 문자열 대신 enum으로 만든다.",
      "JPA는 @Enumerated(EnumType.STRING)을 쓴다. ORDINAL은 순서 변경에 취약하다.",
      "외부 입력을 valueOf로 바꿀 때는 없는 값이면 예외가 나므로 검증하거나 Arrays.stream(values())로 찾는다.",
    ],
    qa: [
      {
        q: "enum을 상수(static final) 대신 쓰는 이유는?",
        a: "enum은 타입이라 잘못된 값을 컴파일 시점에 막고, 값마다 필드와 메서드를 가질 수 있으며, switch에서 누락을 검사할 수 있습니다. 싱글톤이 보장되어 ==로 비교해도 안전합니다.",
      },
    ],
    related: ["연산자와 제어문", "record와 sealed", "static과 final"],
  },

  "람다와 함수형 인터페이스": {
    summary: "람다는 이름 없는 함수를 짧게 쓰는 문법((a, b) -> a + b)이고, 함수형 인터페이스는 추상 메서드가 하나뿐인 인터페이스다. 람다는 이 인터페이스의 구현으로 취급된다.",
    level: "중급",
    tags: ["문법", "함수형"],
    updated: "2026-12-10",
    analogy:
      "택시 기사에게 길 안내를 쪽지로 건네는 것과 같다. 예전에는 \"안내원\"이라는 사람(익명 클래스)을 통째로 보내야 했지만, 이제는 \"여기서 좌회전\"이라는 쪽지(람다)만 건네면 된다.",
    why: "스트림, Optional, CompletableFuture, Spring의 콜백 API가 모두 람다를 받는다. 어떤 함수형 인터페이스가 어떤 모양인지 알면 API 시그니처를 바로 읽을 수 있다.",
    flow: [
      { title: "인터페이스", desc: "추상 메서드가 하나인 인터페이스(예: Comparator의 compare)." },
      { title: "람다 작성", desc: "(a, b) -> a.age() - b.age()로 그 메서드의 구현만 적는다." },
      { title: "타입 추론", desc: "컴파일러가 대입되는 자리의 타입을 보고 매개변수 타입을 추론한다." },
      { title: "실행", desc: "그 인터페이스의 메서드가 호출될 때 람다 본문이 실행된다." },
    ],
    flowNote:
      "람다 안에서 바깥 지역 변수는 읽을 수만 있다(effectively final). 값을 바꾸려 하면 컴파일 오류가 난다. 여러 스레드에서 실행될 수 있기 때문이다.",
    concepts: [
      { term: "Function<T, R>", desc: "T를 받아 R을 돌려준다. map에 쓴다." },
      { term: "Predicate<T>", desc: "T를 받아 boolean을 돌려준다. filter에 쓴다." },
      { term: "Consumer<T> / Supplier<T>", desc: "받기만 하고 반환 없음(forEach) / 받지 않고 값만 공급(orElseGet)." },
      { term: "메서드 참조", desc: "User::getName처럼 이미 있는 메서드를 람다 대신 쓰는 문법." },
      { term: "@FunctionalInterface", desc: "추상 메서드가 하나인지 컴파일러가 검사하게 하는 표시." },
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
      "람다가 3줄을 넘어가면 메서드로 빼고 메서드 참조로 넘기는 편이 읽기 쉽다.",
      "새 함수형 인터페이스를 만들기 전에 java.util.function의 표준 인터페이스로 충분한지 먼저 본다.",
      "람다 안에서 checked 예외를 던질 수 없다. 감싸서 런타임 예외로 바꾸거나 위 예시처럼 throws가 있는 인터페이스를 정의한다.",
    ],
    qa: [
      {
        q: "함수형 인터페이스란?",
        a: "추상 메서드가 딱 하나인 인터페이스입니다. 람다식이나 메서드 참조로 구현할 수 있고, Function, Predicate, Consumer, Supplier 같은 표준 인터페이스가 java.util.function 패키지에 있습니다.",
      },
      {
        q: "람다에서 지역 변수를 변경할 수 없는 이유는?",
        a: "람다는 지역 변수의 값을 복사해서 캡처하며, 다른 스레드에서 나중에 실행될 수 있습니다. 원본 변수가 바뀌면 값이 어긋나거나 동시성 문제가 생기므로 사실상 final인 변수만 쓸 수 있게 제한합니다.",
      },
    ],
    related: ["중간·최종 연산", "Optional", "Comparable과 Comparator"],
  },

  "Optional": {
    summary: "Optional은 \"값이 없을 수도 있음\"을 타입으로 표현하는 컨테이너다. 메서드 반환 타입에 써서 호출한 쪽이 null 처리를 잊지 않게 한다.",
    level: "기초",
    tags: ["문법", "null 안전"],
    updated: "2026-12-10",
    analogy:
      "선물 상자다. 열어 보기 전까지 안에 선물이 있는지 모르지만, 적어도 \"상자\"라는 걸 알기 때문에 \"비었으면 이걸로 대신하자\"를 미리 정할 수 있다. null은 상자 자체가 없는 상태라, 열려고 손을 뻗으면 넘어진다(NPE).",
    why: "NullPointerException은 Java에서 가장 흔한 예외다. findById처럼 결과가 없을 수 있는 메서드가 Optional을 돌려주면, 호출한 쪽이 \"없을 때\"를 반드시 생각하게 된다. Spring Data JPA의 findById도 Optional을 반환한다.",
    flow: [
      { title: "생성", desc: "Optional.of(값), Optional.ofNullable(null일 수 있는 값), Optional.empty()." },
      { title: "변환", desc: "map, filter, flatMap으로 값이 있을 때만 변환한다. 없으면 그대로 빈 상태가 전달된다." },
      { title: "꺼내기", desc: "orElse(기본값), orElseGet(지연 생성), orElseThrow(예외)로 마지막에 꺼낸다." },
      { title: "처리", desc: "ifPresent, ifPresentOrElse로 값이 있을 때 동작을 실행한다." },
    ],
    flowNote:
      "orElse(createDefault())는 값이 있어도 createDefault()를 항상 실행한다. 비용이 큰 기본값은 orElseGet(() -> createDefault())로 쓴다.",
    concepts: [
      { term: "Optional.of vs ofNullable", desc: "of는 null을 넣으면 즉시 NPE, ofNullable은 null이면 empty가 된다." },
      { term: "orElseThrow", desc: "값이 없으면 예외. 서비스 계층에서 \"없으면 404\"를 표현할 때 가장 많이 쓴다." },
      { term: "map / flatMap", desc: "값을 변환. 변환 결과가 Optional이면 flatMap으로 중첩을 푼다." },
      { term: "get()", desc: "값이 없으면 NoSuchElementException. isPresent 확인 없이 쓰면 null 체크를 안 한 것과 같다." },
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
      "Optional은 반환 타입에만 쓴다. 필드, 매개변수, 컬렉션 요소로 쓰지 않는다.",
      "컬렉션을 반환하는 메서드는 Optional<List> 대신 빈 리스트를 반환한다.",
      "get()과 isPresent() 조합 대신 map, orElseThrow, ifPresent를 쓴다.",
    ],
    qa: [
      {
        q: "Optional을 올바르게 쓰는 방법은?",
        a: "결과가 없을 수 있는 메서드의 반환 타입으로만 쓰고, 꺼낼 때는 get 대신 orElse, orElseGet, orElseThrow를 씁니다. 필드나 매개변수, 컬렉션에는 쓰지 않으며, 컬렉션은 빈 컬렉션을 반환합니다.",
      },
    ],
    related: ["람다와 함수형 인터페이스", "기본형 vs 참조형", "제네릭"],
  },

  "record와 sealed": {
    summary: "record는 데이터를 담는 불변 클래스를 한 줄로 만드는 문법이고, sealed는 상속할 수 있는 클래스를 지정한 목록으로 제한하는 문법이다. 둘을 함께 쓰면 패턴 매칭으로 안전하게 분기할 수 있다.",
    level: "중급",
    tags: ["문법", "Java 17", "Java 21"],
    updated: "2026-12-10",
    analogy:
      "record는 규격 봉투다. 칸(필드)만 정하면 봉투 만들기, 내용 비교, 겉면 표시(toString)가 자동으로 된다. sealed는 \"이 회사의 정식 지점은 서울점, 부산점뿐\"이라는 공식 목록이다. 목록에 없는 가짜 지점은 생길 수 없으니 모든 지점을 빠짐없이 처리했는지 확인할 수 있다.",
    why: "DTO, 요청·응답 객체, 이벤트, 값 객체를 만들 때 생성자, getter, equals, hashCode, toString을 반복해서 쓰던 코드가 사라진다. sealed와 패턴 매칭을 쓰면 결과 타입(성공·실패) 같은 \"정해진 경우의 수\"를 컴파일러가 빠짐없이 검사한다.",
    flow: [
      { title: "record 선언", desc: "record Point(int x, int y) {} 한 줄로 private final 필드, 생성자, 접근자, equals, hashCode, toString이 생긴다." },
      { title: "검증 추가", desc: "간결한 생성자(compact constructor)에서 값 검증을 넣는다." },
      { title: "sealed 계층", desc: "sealed interface Result permits Success, Failure로 구현 타입을 제한한다." },
      { title: "패턴 매칭 switch", desc: "switch (result) { case Success s -> ...; case Failure f -> ...; }에서 default 없이도 모든 경우를 검사한다." },
    ],
    flowNote:
      "Java 21의 레코드 패턴을 쓰면 case Success(var data) -> 처럼 필드를 바로 꺼낼 수 있다.",
    concepts: [
      { term: "record", desc: "Java 16 정식. 불변 데이터 캐리어. 접근자는 getX()가 아니라 x() 형태다." },
      { term: "compact constructor", desc: "매개변수 목록 없이 쓰는 생성자. 검증과 정규화를 넣는다." },
      { term: "sealed / permits", desc: "Java 17 정식. 허용된 하위 타입만 상속할 수 있다. 하위 타입은 final, sealed, non-sealed 중 하나여야 한다." },
      { term: "패턴 매칭 switch", desc: "Java 21 정식. 타입별로 분기하며 sealed와 함께 쓰면 누락을 컴파일러가 검사한다." },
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
      "Spring MVC 요청·응답 DTO, @ConfigurationProperties, 이벤트 객체는 record로 만들면 간결하다.",
      "JPA 엔티티는 record로 만들 수 없다(기본 생성자, 프록시, 가변 상태가 필요). 엔티티는 일반 클래스로.",
      "record의 필드가 List 같은 가변 객체면 compact constructor에서 List.copyOf로 감싼다.",
      "sealed 계층은 if-else instanceof 체인을 switch 패턴 매칭으로 바꾸고, 경우가 추가될 때 컴파일러가 수정 지점을 알려 준다.",
    ],
    qa: [
      {
        q: "record와 Lombok @Value의 차이는?",
        a: "둘 다 불변 데이터 클래스를 만들지만 record는 언어 기능이라 별도 라이브러리가 필요 없고, 레코드 패턴 같은 언어 기능과 연동됩니다. 대신 상속을 할 수 없고 접근자 이름이 getX가 아닌 x 형태입니다.",
      },
      {
        q: "sealed 클래스는 언제 쓰나요?",
        a: "결제 결과, 이벤트 종류처럼 하위 타입의 경우의 수가 정해져 있고 그 외 타입이 생기면 안 될 때 씁니다. 패턴 매칭 switch와 함께 쓰면 모든 경우를 처리했는지 컴파일러가 검사합니다.",
      },
    ],
    related: ["불변 객체", "enum", "Java 17 주요 기능", "Java 21 주요 기능"],
  },

  "Checked vs Unchecked": {
    summary: "Checked 예외는 컴파일러가 처리(catch나 throws)를 강제하는 예외이고, Unchecked 예외(RuntimeException 하위)는 강제하지 않는다. 실무에서는 대부분 Unchecked 예외를 쓴다.",
    level: "기초",
    tags: ["예외", "설계"],
    updated: "2026-12-10",
    analogy:
      "Checked 예외는 \"우산 챙겼어?\"라고 출발 전에 꼭 묻는 엄마다. 대비하지 않으면 집을 나설 수 없다(컴파일 오류). Unchecked 예외는 \"설마 맨홀에 빠지겠어?\" 수준의 사고라, 미리 대비를 강제하지 않고 일어나면 처리한다.",
    why: "Checked 예외를 무분별하게 쓰면 모든 메서드에 throws가 번지거나, 귀찮아서 catch 후 무시하는 최악의 코드가 생긴다. 또 Spring의 @Transactional은 기본적으로 Unchecked 예외만 롤백하므로, 예외 종류에 따라 데이터가 커밋될 수도 있다.",
    flow: [
      { title: "Throwable", desc: "모든 예외의 최상위. Error와 Exception으로 나뉜다." },
      { title: "Error", desc: "OutOfMemoryError, StackOverflowError처럼 애플리케이션이 복구할 수 없는 문제. 잡지 않는다." },
      { title: "Checked Exception", desc: "Exception 중 RuntimeException이 아닌 것(IOException, SQLException). 처리를 강제한다." },
      { title: "Unchecked Exception", desc: "RuntimeException 하위(IllegalArgumentException, NullPointerException). 강제하지 않는다." },
    ],
    flowNote:
      "Spring은 JDBC의 Checked 예외인 SQLException을 DataAccessException(Unchecked)으로 바꿔 던진다. 대부분의 예외는 호출한 쪽에서 복구할 방법이 없기 때문이다.",
    concepts: [
      { term: "Checked 예외", desc: "호출한 쪽이 실제로 복구할 수 있는 상황(파일 없음 → 다른 경로 시도)에 적합하다." },
      { term: "Unchecked 예외", desc: "프로그래밍 오류나 복구할 수 없는 상황. 공통 예외 처리기에서 한 번에 처리한다." },
      { term: "예외 전환", desc: "Checked 예외를 잡아 의미 있는 Unchecked 예외로 감싸 던지는 것. 원인(cause)을 반드시 포함한다." },
      { term: "예외 삼키기", desc: "catch 후 아무것도 하지 않는 것. 장애 원인을 영원히 숨기는 최악의 패턴." },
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
      "새로 만드는 예외는 기본적으로 RuntimeException을 상속한다.",
      "예외를 감쌀 때는 항상 원인(cause)을 생성자에 넘긴다. 로그에 Caused by가 남아야 원인을 찾을 수 있다.",
      "예외를 잡았다면 처리하거나, 로그를 남기고 다시 던지거나, 의미 있는 예외로 바꾼다. 셋 다 아니면 잡지 않는다.",
      "Checked 예외를 던지는 @Transactional 메서드는 rollbackFor = Exception.class를 고려한다.",
    ],
    qa: [
      {
        q: "Checked 예외와 Unchecked 예외의 차이는?",
        a: "Checked 예외는 Exception을 상속하고 RuntimeException이 아닌 예외로, 컴파일러가 catch나 throws 처리를 강제합니다. Unchecked 예외는 RuntimeException 하위로 처리를 강제하지 않습니다. 복구 가능한 상황에는 Checked, 프로그래밍 오류나 복구 불가 상황에는 Unchecked가 적합합니다.",
      },
      {
        q: "최근에 Unchecked 예외를 선호하는 이유는?",
        a: "대부분의 예외는 호출한 쪽에서 복구할 수 없어 결국 상위로 전달되는데, Checked 예외는 그 과정의 모든 메서드에 throws를 강제해 코드를 오염시키고 구현 세부사항을 노출합니다. 공통 예외 처리기에서 한 번에 다루는 편이 깔끔합니다.",
      },
    ],
    related: ["커스텀 예외 설계", "try-with-resources", "@Transactional 동작 원리"],
  },

  "try-with-resources": {
    summary: "try-with-resources는 파일, DB 커넥션, 스트림처럼 다 쓰면 닫아야 하는 자원을 try 블록이 끝날 때 자동으로 close해 주는 문법이다. 예외가 나도 반드시 닫힌다.",
    level: "기초",
    tags: ["예외", "자원 관리"],
    updated: "2026-12-10",
    analogy:
      "자동으로 닫히는 문이다. 예전에는 나갈 때마다 문을 닫아야 했고(finally에서 close), 급하게 뛰쳐나가면(예외) 잊어버리곤 했다. 이제는 문이 알아서 닫힌다.",
    why: "close를 빼먹으면 파일 핸들, DB 커넥션, 소켓이 쌓여 \"Too many open files\"나 커넥션 풀 고갈로 서버가 멈춘다. finally로 직접 닫는 코드는 길고, close 중 예외가 원래 예외를 덮어 원인을 잃기 쉽다.",
    flow: [
      { title: "자원 선언", desc: "try (var in = Files.newBufferedReader(path)) 처럼 괄호 안에 자원을 연다." },
      { title: "본문 실행", desc: "try 블록 안에서 자원을 쓴다." },
      { title: "자동 close", desc: "블록이 끝나면 정상이든 예외든 선언의 역순으로 close()가 호출된다." },
      { title: "억제된 예외", desc: "본문 예외와 close 예외가 모두 나면 본문 예외를 던지고 close 예외는 suppressed로 붙인다." },
    ],
    flowNote:
      "AutoCloseable 인터페이스를 구현한 객체만 쓸 수 있다. 직접 만든 자원 클래스도 AutoCloseable을 구현하면 같은 방식으로 쓸 수 있다.",
    concepts: [
      { term: "AutoCloseable", desc: "close() 메서드 하나를 가진 인터페이스. Closeable(IO용)의 상위 타입이다." },
      { term: "suppressed 예외", desc: "close 중 발생한 예외. e.getSuppressed()로 확인할 수 있다." },
      { term: "역순 close", desc: "여러 자원을 선언하면 나중에 연 것부터 닫는다." },
      { term: "Java 9 개선", desc: "이미 선언된 effectively final 변수를 try (in) 처럼 바로 쓸 수 있다." },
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
      "Files.lines, Files.list처럼 Stream을 돌려주는 파일 API도 자원이다. try-with-resources로 감싼다.",
      "Spring의 JdbcTemplate, JPA는 커넥션을 알아서 닫아 준다. 직접 DataSource에서 커넥션을 꺼낼 때만 신경 쓴다.",
      "HttpClient 응답 바디, InputStream, ExecutorService(Java 19+ AutoCloseable)도 닫아야 하는 자원이다.",
    ],
    qa: [
      {
        q: "try-with-resources의 장점은?",
        a: "AutoCloseable 자원을 블록이 끝날 때 자동으로 닫아 누수를 막고, 코드가 짧아지며, close 중 발생한 예외를 suppressed로 보관해 원래 예외를 잃지 않습니다.",
      },
    ],
    related: ["Checked vs Unchecked", "I/O와 NIO", "커스텀 예외 설계"],
  },

  "커스텀 예외 설계": {
    summary: "커스텀 예외는 \"무엇이 잘못됐는지\"를 업무 언어로 표현한 예외다. 에러 코드와 HTTP 상태를 담은 기본 예외 하나를 만들고, 공통 예외 처리기에서 일관된 응답으로 바꾸는 구조가 실무 표준이다.",
    level: "중급",
    tags: ["예외", "설계", "Spring"],
    updated: "2026-12-10",
    analogy:
      "병원 진단서와 같다. \"아파요\"(RuntimeException)보다 \"급성 장염, 코드 K52\"(OrderNotFoundException, ORDER_001)라고 적혀 있어야 다음 사람(프론트엔드, 운영자)이 정확히 대응한다.",
    why: "예외마다 IllegalArgumentException을 쓰면 프론트엔드는 \"무슨 오류인지\" 문자열을 파싱해야 하고, 모니터링에서 오류 종류를 구분할 수 없다. 예외 체계를 잘 잡으면 API 오류 응답이 일관되고, 장애 분석이 빨라진다.",
    flow: [
      { title: "에러 코드 정의", desc: "ErrorCode enum에 코드, HTTP 상태, 기본 메시지를 모은다." },
      { title: "기본 예외", desc: "BusinessException(RuntimeException)이 ErrorCode를 갖는다." },
      { title: "구체 예외", desc: "필요하면 OrderNotFoundException처럼 하위 예외를 만들거나, ErrorCode만 바꿔 던진다." },
      { title: "공통 처리", desc: "@RestControllerAdvice가 예외를 잡아 { code, message } 형태의 응답으로 바꾼다." },
    ],
    flowNote:
      "예외 클래스를 오류마다 하나씩 만들면 수백 개가 된다. 처리 방식이 다를 때만 클래스를 나누고, 나머지는 ErrorCode로 구분하는 것이 균형이 좋다.",
    concepts: [
      { term: "ErrorCode", desc: "오류 식별자, HTTP 상태, 메시지를 한곳에 모은 enum. 프론트엔드와 공유하는 계약이다." },
      { term: "BusinessException", desc: "업무 규칙 위반을 나타내는 공통 상위 예외." },
      { term: "예외 메시지", desc: "로그에는 원인 파악에 필요한 값(id 등)을, 응답에는 사용자용 문구를 담는다. 내부 정보는 응답에 노출하지 않는다." },
      { term: "스택 트레이스 비용", desc: "예외 생성 시 스택 수집 비용이 있다. 흐름 제어용으로 예외를 남발하지 않는다." },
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
      "예상된 업무 오류는 warn, 예상 못한 오류는 error 레벨로 스택 트레이스와 함께 남긴다.",
      "응답에 SQL, 스택 트레이스, 내부 클래스명을 노출하지 않는다. 보안 취약점이 된다.",
      "에러 코드 목록은 API 문서에 함께 공개해 프론트엔드가 코드 기준으로 분기하게 한다.",
      "Spring 6의 ProblemDetail(RFC 9457) 형식을 표준 오류 응답으로 쓰는 것도 좋은 선택이다.",
    ],
    qa: [
      {
        q: "예외 처리를 어떻게 설계하셨나요?",
        a: "ErrorCode enum에 HTTP 상태, 에러 코드, 메시지를 정의하고, 이를 가진 BusinessException을 업무 예외의 상위로 두었습니다. @RestControllerAdvice에서 BusinessException과 검증 예외, 예상 못한 예외를 구분해 일관된 형식으로 응답하고, 로그 레벨도 다르게 남겼습니다.",
      },
    ],
    related: ["Checked vs Unchecked", "@ControllerAdvice 예외 처리", "응답 포맷"],
  },

  "Object 클래스 메서드": {
    summary: "모든 클래스는 Object를 상속하고, equals, hashCode, toString, getClass 같은 메서드를 물려받는다. 값 비교가 필요한 클래스는 equals와 hashCode를, 디버깅을 위해 toString을 재정의한다.",
    level: "기초",
    tags: ["기초", "객체지향"],
    updated: "2026-12-10",
    analogy:
      "모든 사람이 태어날 때 받는 기본 서류 세트다. 신분증(hashCode), 본인 확인 방법(equals), 자기소개서(toString)가 들어 있는데, 기본 서류는 \"주민등록번호가 같으면 같은 사람\"처럼 너무 단순해서 상황에 맞게 다시 써야 할 때가 많다.",
    why: "equals를 재정의하지 않으면 내용이 같은 객체도 다르다고 판단되어 contains, remove, Set 중복 제거가 동작하지 않는다. toString을 재정의하지 않으면 로그에 com.yg.User@1b6d3586 같은 쓸모없는 값만 찍힌다.",
    flow: [
      { title: "equals", desc: "기본은 ==(같은 객체인가). 재정의해서 값이 같으면 같다고 판단하게 한다." },
      { title: "hashCode", desc: "equals가 true인 두 객체는 같은 hashCode를 가져야 한다. HashMap, HashSet이 이를 이용한다." },
      { title: "toString", desc: "기본은 클래스명@해시값. 재정의해서 주요 필드를 보여 준다." },
      { title: "기타", desc: "getClass(런타임 타입), clone(사용 비권장), wait/notify(저수준 동기화)." },
    ],
    flowNote:
      "record는 equals, hashCode, toString을 모든 필드 기준으로 자동 생성한다. 일반 클래스는 IDE 생성 기능이나 Objects.equals, Objects.hash를 쓴다.",
    concepts: [
      { term: "equals 규약", desc: "반사성(a=a), 대칭성(a=b면 b=a), 추이성, 일관성, null과 비교 시 false." },
      { term: "hashCode 규약", desc: "equals가 같으면 hashCode도 같아야 한다. 반대(hashCode가 같으면 equals도 같다)는 필요 없다." },
      { term: "Objects 유틸", desc: "Objects.equals(a, b), Objects.hash(...), Objects.requireNonNull, Objects.toString." },
      { term: "clone", desc: "얕은 복사와 Cloneable 규약 문제로 권장하지 않는다. 복사 생성자나 정적 팩토리를 쓴다." },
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
      "equals를 재정의하면 hashCode도 반드시 함께 재정의한다.",
      "toString에 비밀번호, 주민번호, 토큰 같은 민감 정보를 넣지 않는다. 로그에 그대로 남는다.",
      "JPA 엔티티의 equals/hashCode는 지연 로딩 프록시와 아직 없는 ID 때문에 까다롭다. 필요할 때만, 식별자 기준으로 신중하게 구현한다.",
      "양방향 연관관계 엔티티에 Lombok @ToString을 그대로 쓰면 서로를 계속 호출해 StackOverflowError가 난다.",
    ],
    qa: [
      {
        q: "equals와 ==의 차이는?",
        a: "==는 기본형이면 값을, 참조형이면 같은 객체인지(주소)를 비교합니다. equals는 Object의 기본 구현은 ==와 같지만, 재정의해서 객체의 논리적 값이 같은지 비교하도록 만듭니다.",
      },
    ],
    related: ["equals와 hashCode", "HashMap 내부 동작", "기본형 vs 참조형"],
  },

  "날짜와 시간 API": {
    summary: "Java 8의 java.time 패키지(LocalDate, LocalDateTime, ZonedDateTime, Instant, Duration)는 불변이고 명확한 날짜·시간 타입을 제공한다. 오래된 Date, Calendar는 쓰지 않는다.",
    level: "기초",
    tags: ["API", "시간"],
    updated: "2026-12-10",
    analogy:
      "LocalDateTime은 \"벽시계\"다. 지금 몇 시인지는 알지만 어느 나라 시계인지는 모른다. Instant는 \"세계 표준 초시계\"로, 전 세계 어디서 봐도 같은 순간을 가리킨다. 서버와 DB에는 초시계(Instant)로 기록하고, 사람에게 보여 줄 때 그 나라 벽시계로 바꾼다.",
    why: "시간대(타임존) 버그는 \"한국에서는 맞는데 해외 사용자에겐 하루 밀려 보인다\", \"서버를 옮겼더니 9시간 차이가 난다\" 같은 형태로 나타난다. 어떤 타입을 언제 써야 하는지 알면 대부분 예방할 수 있다.",
    flow: [
      { title: "순간 기록", desc: "이벤트가 일어난 시각은 Instant(UTC 기준 타임스탬프)로 기록한다." },
      { title: "저장", desc: "DB에는 UTC 기준(TIMESTAMP, timestamptz)으로 저장한다. JVM과 DB의 타임존을 명시적으로 맞춘다." },
      { title: "변환", desc: "보여 줄 때 instant.atZone(ZoneId.of(\"Asia/Seoul\"))로 사용자의 시간대로 바꾼다." },
      { title: "계산", desc: "기간은 Duration(시간 단위)·Period(날짜 단위), 날짜 연산은 plusDays, with 같은 메서드로." },
    ],
    flowNote:
      "생일, 휴일처럼 \"시간대와 무관한 날짜\"는 LocalDate가 맞다. \"서울 기준 매일 오전 9시\"처럼 시간대가 의미 있으면 ZonedDateTime을 쓴다.",
    concepts: [
      { term: "LocalDate / LocalTime / LocalDateTime", desc: "시간대 정보가 없는 날짜·시간. 사람이 읽는 달력과 시계." },
      { term: "Instant", desc: "1970-01-01T00:00Z부터의 경과 시간. 기계용 타임스탬프." },
      { term: "ZonedDateTime / OffsetDateTime", desc: "시간대(Asia/Seoul) 또는 오프셋(+09:00)을 가진 날짜·시간." },
      { term: "Duration / Period", desc: "Duration은 초·나노초 기반(2시간 30분), Period는 년·월·일 기반(3개월)." },
      { term: "Clock", desc: "현재 시각을 주입 가능하게 만드는 추상화. 테스트에서 시간을 고정할 때 쓴다." },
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
      "Date, Calendar, SimpleDateFormat은 가변이고 스레드에 안전하지 않다. 새 코드는 java.time만 쓴다.",
      "서버, DB, JVM의 타임존을 명시적으로 설정한다(예: JVM -Duser.timezone=UTC 또는 Asia/Seoul로 팀 통일).",
      "API로 주고받는 시각은 ISO-8601 문자열(2026-12-10T02:00:00+09:00)로 오프셋을 포함한다.",
      "LocalDateTime.now()를 비즈니스 로직에서 직접 부르면 테스트가 어렵다. Clock을 주입받는다.",
    ],
    qa: [
      {
        q: "LocalDateTime과 ZonedDateTime, Instant는 언제 쓰나요?",
        a: "LocalDateTime은 시간대 없는 날짜·시간으로 화면 입력값 등에 쓰고, ZonedDateTime은 특정 시간대 기준의 일정에 쓰며, Instant는 시간대와 무관한 절대 시점으로 이벤트 발생 시각 기록과 저장에 씁니다.",
      },
    ],
    related: ["불변 객체", "Java 8 주요 기능", "record와 sealed"],
  },

  "I/O와 NIO": {
    summary: "Java I/O(java.io)는 바이트·문자를 스트림으로 순서대로 읽고 쓰는 블로킹 방식이고, NIO(java.nio)는 버퍼와 채널, 그리고 편리한 Files·Path API를 제공한다. 일반 파일 작업은 Files API로 충분하다.",
    level: "중급",
    tags: ["API", "I/O"],
    updated: "2026-12-10",
    analogy:
      "I/O 스트림은 수도꼭지다. 물(데이터)이 한 방향으로 흐르고, 물이 올 때까지 컵을 대고 기다린다(블로킹). NIO의 버퍼와 채널은 양동이로 물을 퍼 나르는 방식이고, 셀렉터는 여러 수도꼭지를 한 사람이 돌아보며 물이 나오는 곳만 받는 관리인이다.",
    why: "파일 업로드·다운로드, CSV 처리, 로그 읽기는 실무에서 자주 한다. 큰 파일을 한 번에 메모리에 올리면 OutOfMemoryError가 나고, 문자 인코딩을 지정하지 않으면 한글이 깨진다. Netty, Tomcat NIO 커넥터, WebFlux도 NIO 위에서 동작한다.",
    flow: [
      { title: "경로 지정", desc: "Path.of(\"data/orders.csv\")로 파일 위치를 표현한다." },
      { title: "읽기 방식 선택", desc: "작은 파일은 Files.readString, 큰 파일은 Files.lines나 BufferedReader로 한 줄씩." },
      { title: "인코딩 지정", desc: "StandardCharsets.UTF_8을 명시한다(Java 18부터 기본값도 UTF-8)." },
      { title: "닫기", desc: "스트림과 리더는 try-with-resources로 닫는다." },
    ],
    flowNote:
      "바이트 스트림(InputStream/OutputStream)은 이미지, PDF 같은 바이너리에, 문자 스트림(Reader/Writer)은 텍스트에 쓴다. Buffered가 붙은 클래스로 감싸면 디스크 접근 횟수가 줄어 훨씬 빠르다.",
    concepts: [
      { term: "InputStream / OutputStream", desc: "바이트 단위 입출력의 최상위 추상 클래스." },
      { term: "Reader / Writer", desc: "문자 단위 입출력. 인코딩을 고려한다." },
      { term: "Path / Files", desc: "NIO.2(Java 7)의 파일 API. 읽기, 쓰기, 복사, 이동, 목록 조회를 한 줄로." },
      { term: "Buffer / Channel", desc: "NIO의 데이터 그릇과 양방향 통로. 대용량 파일 복사, 메모리 매핑에 쓴다." },
      { term: "Selector", desc: "하나의 스레드로 여러 채널의 이벤트를 감시하는 논블로킹 I/O의 핵심." },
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
      "인코딩을 항상 명시한다. 운영 서버의 기본 인코딩이 달라 한글이 깨지는 사고가 잦다(Java 18 이전).",
      "사용자 입력으로 파일 경로를 만들 때 ../ 같은 경로 조작을 막는다(normalize 후 기준 폴더 안인지 확인).",
      "큰 파일은 스트림으로 처리하고, 업로드 파일은 원래 이름 대신 UUID 같은 이름으로 저장한다.",
      "서버 애플리케이션에서 직접 Selector를 다룰 일은 드물다. Netty나 WebFlux 같은 프레임워크가 감싸 준다.",
    ],
    qa: [
      {
        q: "IO와 NIO의 차이는?",
        a: "IO는 스트림 기반으로 한 방향으로 데이터를 읽고 쓰며 블로킹 방식입니다. NIO는 버퍼와 채널 기반으로 양방향이고, 셀렉터를 이용한 논블로킹 방식을 지원해 적은 스레드로 많은 연결을 처리할 수 있습니다. 또 Files, Path 같은 편리한 파일 API를 제공합니다.",
      },
    ],
    related: ["try-with-resources", "Checked vs Unchecked", "WebFlux 개요"],
  },

  "어노테이션과 리플렉션": {
    summary: "어노테이션은 코드에 붙이는 메타데이터 표시이고, 리플렉션은 실행 중에 클래스, 메서드, 필드, 어노테이션 정보를 읽고 조작하는 기능이다. Spring, JPA, Jackson이 이 둘로 동작한다.",
    level: "중급",
    tags: ["API", "프레임워크 원리"],
    updated: "2026-12-10",
    analogy:
      "어노테이션은 택배 상자에 붙인 스티커(\"취급 주의\", \"냉장 보관\")다. 스티커 자체는 아무 일도 하지 않는다. 리플렉션은 물류 센터 직원이 상자를 스캔해 스티커를 읽고 그에 맞게 처리하는 것이다.",
    why: "@Transactional, @Autowired, @Entity, @JsonProperty가 \"어떻게\" 동작하는지 이해하려면 어노테이션과 리플렉션을 알아야 한다. 직접 공통 기능(로그, 권한 체크)을 만들 때 커스텀 어노테이션과 AOP를 조합해 쓰기도 한다.",
    flow: [
      { title: "어노테이션 정의", desc: "@interface로 선언하고, @Retention(RUNTIME)으로 실행 중에도 남게 한다." },
      { title: "코드에 부착", desc: "클래스, 메서드, 필드 등에 붙인다(@Target으로 위치 제한)." },
      { title: "리플렉션으로 탐색", desc: "프레임워크가 시작할 때 클래스를 스캔해 getAnnotation으로 표시를 찾는다." },
      { title: "동작 부여", desc: "찾은 정보로 빈 등록, 프록시 생성, 필드 주입, JSON 매핑 같은 일을 한다." },
    ],
    flowNote:
      "리플렉션은 일반 메서드 호출보다 느리고 컴파일 타임 검사를 피해 가므로, 프레임워크 내부처럼 꼭 필요한 곳에서만 쓴다. 애플리케이션 코드에서는 직접 쓸 일이 드물다.",
    concepts: [
      { term: "@Retention", desc: "SOURCE(컴파일 후 사라짐, @Override), CLASS(기본), RUNTIME(실행 중 리플렉션으로 읽기 가능)." },
      { term: "@Target", desc: "어노테이션을 붙일 수 있는 위치(TYPE, METHOD, FIELD, PARAMETER 등)." },
      { term: "Class 객체", desc: "클래스의 메타정보. User.class, obj.getClass()로 얻는다." },
      { term: "애노테이션 프로세서", desc: "컴파일 시점에 어노테이션을 읽어 코드를 생성하는 도구. Lombok, QueryDSL, MapStruct." },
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
      "공통 관심사(로깅, 권한, 실행 시간 측정)는 커스텀 어노테이션 + AOP로 만들면 비즈니스 코드가 깔끔해진다.",
      "어노테이션 기반 AOP도 프록시로 동작하므로 자기 호출에는 적용되지 않는다.",
      "Spring Boot 3의 네이티브 이미지(GraalVM)는 리플렉션을 제한적으로 지원하므로 힌트 설정이 필요할 수 있다.",
    ],
    qa: [
      {
        q: "리플렉션이란 무엇이고 어디에 쓰이나요?",
        a: "실행 중에 클래스의 구조(필드, 메서드, 생성자, 어노테이션)를 조회하고 객체를 생성하거나 메서드를 호출하는 기능입니다. Spring의 DI와 AOP, JPA의 엔티티 매핑, Jackson의 JSON 변환 같은 프레임워크가 사용합니다. 느리고 캡슐화를 깨므로 애플리케이션 코드에서는 신중히 씁니다.",
      },
    ],
    related: ["프록시 방식", "@Transactional 동작 원리", "클래스 로더"],
  },
};
