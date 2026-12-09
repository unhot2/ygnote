import type { Article } from "../types";

/** Java 탭: 객체지향 */
export const JAVA_OOP_ARTICLES: Record<string, Article> = {
  "클래스와 객체": {
    summary: "클래스는 객체를 만들기 위한 설계도이고, 객체(인스턴스)는 그 설계도로 만든 실체다. 클래스에는 상태(필드)와 행동(메서드)을 함께 담는다.",
    level: "기초",
    tags: ["객체지향", "기초"],
    updated: "2026-12-10",
    analogy:
      "붕어빵 틀(클래스)과 붕어빵(객체)이다. 틀은 하나지만 붕어빵은 여러 개 찍어 낼 수 있고, 각 붕어빵은 팥, 슈크림처럼 속(필드 값)이 다를 수 있다.",
    why: "Java 코드는 모두 클래스 안에 있다. 데이터만 담는 클래스와 로직만 담는 클래스로 나누는 \"절차적 코드\"에서 벗어나, 데이터와 그 데이터를 다루는 행동을 한곳에 두는 것이 객체지향 설계의 출발점이다.",
    flow: [
      { title: "클래스 정의", desc: "필드(상태), 생성자(초기화 규칙), 메서드(행동)를 정의한다." },
      { title: "new로 생성", desc: "new Account(\"윤규\", 1000)이면 Heap에 객체가 만들어지고 생성자가 실행된다." },
      { title: "참조로 사용", desc: "변수에는 객체의 참조가 담기고, account.deposit(500)처럼 메서드를 호출한다." },
      { title: "상태 변화", desc: "메서드가 자신의 필드를 바꾸며, 규칙(잔액은 음수 불가)을 스스로 지킨다." },
    ],
    flowNote:
      "좋은 객체는 \"데이터를 꺼내 밖에서 계산\"하게 두지 않고, \"이 일을 해 줘\"라고 메시지를 보내면 스스로 처리한다. 이를 Tell, Don't Ask 원칙이라고 한다.",
    concepts: [
      { term: "필드", desc: "객체가 가진 상태(데이터). 보통 private으로 숨긴다." },
      { term: "생성자", desc: "객체를 만들 때 한 번 실행되는 초기화 코드. 객체가 처음부터 올바른 상태가 되도록 검증한다." },
      { term: "this", desc: "현재 객체 자신을 가리키는 참조. 필드와 매개변수 이름이 같을 때 구분한다." },
      { term: "인스턴스 vs static", desc: "인스턴스 멤버는 객체마다 따로, static 멤버는 클래스에 하나만 존재한다." },
    ],
    code: [
      {
        file: "Account.java",
        lang: "Java 21",
        code: `public class Account {
    private final String owner;     // 상태
    private long balance;

    public Account(String owner, long balance) {       // 생성 시 규칙 검증
        if (balance < 0) throw new IllegalArgumentException("잔액은 음수일 수 없습니다");
        this.owner = owner;
        this.balance = balance;
    }

    public void withdraw(long amount) {                // 행동 + 규칙을 객체가 스스로 지킨다
        if (amount > balance) throw new IllegalStateException("잔액 부족");
        balance -= amount;
    }

    public long getBalance() { return balance; }
}

// ❌ 묻고 밖에서 처리 (규칙이 여기저기 흩어짐)
if (account.getBalance() >= 500) account.setBalance(account.getBalance() - 500);

// ✅ 시키기
account.withdraw(500);`,
      },
    ],
    points: [
      "생성자에서 필수 값을 받고 검증하면 \"반쯤 만들어진 객체\"가 생기지 않는다.",
      "모든 필드에 getter/setter를 기계적으로 만들지 않는다. setter는 규칙을 우회하는 통로가 된다.",
      "필드가 많은 객체는 정적 팩토리 메서드(Account.open(...))나 빌더로 의도를 드러낸다.",
    ],
    qa: [
      {
        q: "클래스와 객체, 인스턴스의 차이는?",
        a: "클래스는 객체의 구조와 행동을 정의한 설계도이고, 객체는 그 설계도로 메모리에 만들어진 실체입니다. 인스턴스는 \"어떤 클래스의 객체\"라는 관계를 강조할 때 쓰는 말로, 실제로는 객체와 거의 같은 뜻입니다.",
      },
    ],
    related: ["캡슐화", "접근 제어자", "static과 final", "불변 객체"],
  },

  "접근 제어자": {
    summary: "접근 제어자(public, protected, default, private)는 클래스와 멤버를 어디까지 보여 줄지 정한다. 최대한 좁게 열어 두는 것이 기본 원칙이다.",
    level: "기초",
    tags: ["객체지향", "캡슐화"],
    updated: "2026-12-10",
    analogy:
      "집의 공간 구분과 같다. public은 누구나 들어오는 현관, protected는 가족(자식 클래스)과 같은 동네(패키지) 사람까지, default는 같은 동네 사람까지, private은 나만 들어가는 내 방이다.",
    why: "모든 걸 public으로 열어 두면 다른 코드가 내부 구현에 의존하게 되어, 조금만 고쳐도 여러 곳이 깨진다. 접근 범위를 좁히면 내부를 자유롭게 바꿀 수 있고, 잘못 쓰이는 것을 컴파일러가 막아 준다.",
    flow: [
      { title: "private", desc: "같은 클래스 안에서만 접근. 필드는 기본적으로 private." },
      { title: "default(생략)", desc: "같은 패키지 안에서만 접근. 패키지 내부 협력용 클래스에 쓴다." },
      { title: "protected", desc: "같은 패키지 + 다른 패키지의 자식 클래스까지 접근." },
      { title: "public", desc: "어디서나 접근. 외부에 약속하는 API에만 쓴다." },
    ],
    flowNote:
      "공개 범위를 넓히는 건 쉽지만 좁히는 건 어렵다. 이미 다른 코드가 쓰고 있기 때문이다. 그래서 처음엔 가장 좁게 시작한다.",
    concepts: [
      { term: "private", desc: "클래스 내부 전용. 필드와 내부 도우미 메서드에 쓴다." },
      { term: "package-private", desc: "아무것도 안 쓴 상태. 같은 패키지 전용. 기능별 패키지 구조에서 유용하다." },
      { term: "protected", desc: "상속을 위한 확장 지점. 남용하면 자식이 부모 내부에 강하게 묶인다." },
      { term: "public", desc: "외부 계약. 바꾸면 사용하는 모든 곳에 영향을 준다." },
    ],
    code: [
      {
        file: "order/OrderService.java",
        lang: "Java 21",
        code: `package com.yg.shop.order;

public class OrderService {                    // 컨트롤러가 써야 하므로 public
    private final PriceCalculator calculator;  // 필드는 private

    OrderService(PriceCalculator calculator) { // 같은 패키지(테스트, 설정)에서만 생성
        this.calculator = calculator;
    }

    public long order(Cart cart) {             // 외부에 약속하는 기능만 public
        validate(cart);
        return calculator.total(cart);
    }

    private void validate(Cart cart) {         // 내부 도우미는 private
        if (cart.isEmpty()) throw new IllegalArgumentException("빈 장바구니");
    }
}

class PriceCalculator {                        // 패키지 내부 협력 클래스: public 아님
    long total(Cart cart) { return cart.items().stream().mapToLong(Item::price).sum(); }
}`,
      },
    ],
    points: [
      "필드는 private, 메서드는 필요한 만큼만 public. 이 두 가지만 지켜도 대부분의 캡슐화가 된다.",
      "같은 패키지 테스트에서 접근하려고 private을 public으로 바꾸지 않는다. package-private으로 충분하다.",
      "Spring 빈의 내부 구현 클래스는 package-private으로 두면 다른 패키지에서 잘못 직접 쓰는 것을 막을 수 있다.",
    ],
    qa: [
      {
        q: "protected와 default의 차이는?",
        a: "default는 같은 패키지 안에서만 접근할 수 있고, protected는 같은 패키지에 더해 다른 패키지에 있는 자식 클래스에서도 접근할 수 있습니다.",
      },
    ],
    related: ["캡슐화", "클래스와 객체", "main 메서드와 패키지"],
  },

  "static과 final": {
    summary: "static은 객체가 아니라 클래스에 속하는 멤버를 만들고, final은 한 번 정한 뒤 바꿀 수 없게 한다. 둘을 합친 static final은 상수를 만들 때 쓴다.",
    level: "기초",
    tags: ["객체지향", "기초"],
    updated: "2026-12-10",
    analogy:
      "static은 교실 벽의 시계다. 학생(객체)마다 하나씩 있는 게 아니라 교실(클래스)에 하나만 있고 모두가 같은 시계를 본다. final은 도장 찍힌 서류다. 한 번 찍으면 고칠 수 없다.",
    why: "static 필드에 상태를 두면 모든 요청이 공유해 동시성 버그와 메모리 누수가 생긴다. 반대로 final을 잘 쓰면 실수로 값이 바뀌는 것을 컴파일러가 막아 준다. 언제 쓰고 언제 피할지를 아는 것이 중요하다.",
    flow: [
      { title: "클래스 로딩", desc: "클래스가 처음 쓰일 때 static 필드가 한 번 초기화되고 static 블록이 실행된다." },
      { title: "static 사용", desc: "객체 없이 Math.max(), Order.MAX_QTY처럼 클래스 이름으로 접근한다." },
      { title: "final 대입", desc: "final 변수는 선언 시나 생성자에서 딱 한 번만 대입할 수 있다." },
      { title: "변경 시도", desc: "다시 대입하면 컴파일 오류. 단 final 참조가 가리키는 객체의 내용은 바뀔 수 있다." },
    ],
    flowNote:
      "final List<String> list = new ArrayList<>()에서 final은 list 변수가 다른 리스트를 가리키지 못하게 할 뿐, list.add()는 막지 않는다. 내용까지 막으려면 불변 컬렉션(List.of)을 쓴다.",
    concepts: [
      { term: "static 필드", desc: "클래스에 하나만 존재하는 변수. 모든 객체와 스레드가 공유한다." },
      { term: "static 메서드", desc: "객체 없이 호출하는 메서드. 인스턴스 필드에 접근할 수 없다. 유틸리티나 정적 팩토리에 쓴다." },
      { term: "final 변수", desc: "재할당 불가. 필드에 쓰면 불변 객체의 기초가 된다." },
      { term: "final 클래스/메서드", desc: "final 클래스는 상속 불가(String), final 메서드는 오버라이드 불가." },
    ],
    code: [
      {
        file: "StaticFinal.java",
        lang: "Java 21",
        code: `public class Order {
    public static final int MAX_QTY = 99;      // 상수: 대문자 + 밑줄
    private static int createdCount = 0;       // ⚠️ 공유 상태: 멀티 스레드에서 위험

    private final long id;                     // 생성 후 바뀌지 않는 필드

    public Order(long id) {
        this.id = id;
        createdCount++;                        // ❌ 여러 스레드가 동시에 오면 값이 틀어진다
    }

    public static Order of(long id) {          // ✅ 정적 팩토리 메서드
        return new Order(id);
    }
}

// final 참조 vs 불변 객체
final List<String> names = new ArrayList<>();
names.add("윤규");                // 가능: 내용 변경
// names = new ArrayList<>();     // 컴파일 오류: 재할당
final List<String> fixed = List.of("A");
// fixed.add("B");                // UnsupportedOperationException`,
      },
      {
        file: "SpringBean.java",
        lang: "Spring Boot 3",
        code: `@Service
public class CouponService {
    // ❌ static 캐시: 테스트 간 공유, 메모리 누수, 동시성 문제
    private static Map<Long, Coupon> cache = new HashMap<>();

    // ✅ 의존성은 final 필드 + 생성자 주입
    private final CouponRepository repository;

    public CouponService(CouponRepository repository) {
        this.repository = repository;
    }
}`,
      },
    ],
    points: [
      "static은 상수, 유틸리티 메서드, 정적 팩토리에만 쓴다. 변하는 상태를 static 필드에 두지 않는다.",
      "Spring 빈의 의존성 필드는 final로 선언하고 생성자로 주입한다. 누락 시 컴파일 단계에서 잡힌다.",
      "지역 변수와 매개변수에 final을 붙이면 재할당 실수를 막지만, 팀 컨벤션에 맞춘다.",
    ],
    qa: [
      {
        q: "static 메서드에서 인스턴스 필드를 쓸 수 없는 이유는?",
        a: "static 메서드는 객체 없이 클래스 이름으로 호출되기 때문에 어떤 객체의 필드를 써야 할지 알 수 없습니다. this가 존재하지 않습니다.",
      },
      {
        q: "final 키워드의 세 가지 쓰임은?",
        a: "변수에 쓰면 재할당을 막고, 메서드에 쓰면 오버라이드를 막고, 클래스에 쓰면 상속을 막습니다.",
      },
    ],
    related: ["불변 객체", "클래스와 객체", "상속과 다형성"],
  },

  "오버로딩 vs 오버라이딩": {
    summary: "오버로딩은 같은 이름의 메서드를 매개변수만 다르게 여러 개 만드는 것이고, 오버라이딩은 부모 클래스의 메서드를 자식이 같은 모양으로 다시 구현하는 것이다.",
    level: "기초",
    tags: ["객체지향", "다형성"],
    updated: "2026-12-10",
    analogy:
      "오버로딩은 \"주문하기\" 버튼이 카드 결제, 현금 결제, 포인트 결제처럼 받는 것에 따라 다르게 동작하는 것이다. 오버라이딩은 프랜차이즈 본사 레시피(부모)를 지점(자식)이 같은 메뉴 이름으로 자기 방식대로 만드는 것이다.",
    why: "이름은 비슷하지만 동작 시점이 완전히 다르다. 오버로딩은 컴파일 때 어떤 메서드를 쓸지 정해지고, 오버라이딩은 실행 때 실제 객체를 보고 정해진다. 이 차이가 다형성의 핵심이고 면접 단골 질문이다.",
    flow: [
      { title: "오버로딩 정의", desc: "같은 클래스에 pay(int), pay(Card), pay(int, String)처럼 매개변수 개수나 타입을 다르게 만든다." },
      { title: "컴파일 시 결정", desc: "컴파일러가 인자의 선언 타입을 보고 어떤 pay를 부를지 고정한다(정적 바인딩)." },
      { title: "오버라이딩 정의", desc: "자식이 부모의 메서드를 같은 이름, 같은 매개변수, 호환되는 반환 타입으로 재정의한다." },
      { title: "실행 시 결정", desc: "Animal a = new Dog(); a.sound()는 실제 객체가 Dog이므로 Dog의 sound가 실행된다(동적 바인딩)." },
    ],
    flowNote:
      "반환 타입만 다른 것은 오버로딩이 아니다. 컴파일러가 어떤 메서드를 부를지 구분할 수 없어서 오류가 난다.",
    concepts: [
      { term: "오버로딩", desc: "같은 이름, 다른 매개변수 목록. 같은 클래스 안에서. 컴파일 시점에 결정." },
      { term: "오버라이딩", desc: "같은 시그니처의 메서드를 자식이 재정의. 상속 관계에서. 실행 시점에 결정." },
      { term: "@Override", desc: "오버라이딩임을 표시. 이름이나 매개변수를 틀리면 컴파일러가 잡아 준다." },
      { term: "접근 범위 규칙", desc: "오버라이딩한 메서드는 부모보다 접근 범위를 좁힐 수 없고, 더 넓은 checked 예외를 던질 수 없다." },
    ],
    code: [
      {
        file: "OverloadOverride.java",
        lang: "Java 21",
        code: `class Printer {
    void print(int n)    { System.out.println("int: " + n); }      // 오버로딩
    void print(String s) { System.out.println("String: " + s); }
    void print(Object o) { System.out.println("Object: " + o); }
}

class Animal {
    String sound() { return "..."; }
}
class Dog extends Animal {
    @Override String sound() { return "멍멍"; }                       // 오버라이딩
}

Printer p = new Printer();
Object obj = "hi";
p.print(obj);                 // Object: hi  ← 선언 타입(Object)으로 컴파일 시 결정

Animal a = new Dog();
System.out.println(a.sound()); // 멍멍       ← 실제 객체(Dog)로 실행 시 결정

// ❌ @Override 없이 오타 → 새 메서드가 생겨 오버라이딩이 안 됨
class Cat extends Animal {
    String Sound() { return "야옹"; }   // 대문자 S: 부모 메서드가 그대로 호출됨
}`,
      },
    ],
    points: [
      "오버라이딩에는 항상 @Override를 붙인다. 오타와 시그니처 실수를 컴파일러가 잡아 준다.",
      "오버로딩이 너무 많으면 어떤 메서드가 불릴지 헷갈린다. 의미가 다르면 이름을 다르게 짓는다(payByCard, payByPoint).",
      "equals를 재정의할 때 매개변수를 Object가 아닌 자기 타입으로 쓰면 오버로딩이 되어 컬렉션에서 동작하지 않는다.",
    ],
    qa: [
      {
        q: "오버로딩과 오버라이딩의 차이는?",
        a: "오버로딩은 같은 클래스에서 이름은 같고 매개변수가 다른 메서드를 여러 개 정의하는 것으로 컴파일 시점에 호출할 메서드가 정해집니다. 오버라이딩은 상속받은 메서드를 자식 클래스가 같은 시그니처로 재정의하는 것으로 실행 시점의 실제 객체 타입에 따라 호출됩니다.",
      },
    ],
    related: ["상속과 다형성", "추상클래스 vs 인터페이스", "Object 클래스 메서드"],
  },

  "상속과 다형성": {
    summary: "상속은 부모 클래스의 필드와 메서드를 물려받아 확장하는 것이고, 다형성은 같은 타입의 참조로 여러 구현을 바꿔 끼워 쓸 수 있는 성질이다. 실무에서는 상속보다 인터페이스와 조합을 더 많이 쓴다.",
    level: "기초",
    tags: ["객체지향", "다형성"],
    updated: "2026-12-10",
    analogy:
      "다형성은 콘센트와 같다. 벽의 콘센트(인터페이스)는 하나지만 드라이기, 충전기, 청소기(구현체) 무엇이든 꽂아 쓸 수 있다. 콘센트를 쓰는 쪽은 무엇이 꽂혔는지 몰라도 된다.",
    why: "결제 수단, 알림 채널, 할인 정책처럼 \"종류가 늘어나는 것\"을 if-else로 처리하면 새 종류가 생길 때마다 기존 코드를 고쳐야 한다. 다형성을 쓰면 새 클래스를 추가하는 것만으로 확장된다. Spring의 DI도 이 원리 위에서 동작한다.",
    flow: [
      { title: "공통 타입 정의", desc: "DiscountPolicy 인터페이스에 discount(price) 메서드를 정한다." },
      { title: "구현 여러 개", desc: "FixedDiscount, RateDiscount가 각자 방식으로 구현한다." },
      { title: "타입으로 사용", desc: "OrderService는 DiscountPolicy 타입만 알고 discount()를 호출한다." },
      { title: "실행 시 결정", desc: "주입된 실제 객체의 메서드가 실행된다. 새 정책은 클래스만 추가하면 된다." },
    ],
    flowNote:
      "상속(extends)은 부모의 내부 구현까지 물려받아 강하게 묶인다. 부모를 고치면 자식이 깨질 수 있다. 그래서 \"상속보다 조합(composition)\"이 권장되고, 다형성은 주로 인터페이스로 얻는다.",
    concepts: [
      { term: "상속(extends)", desc: "부모의 멤버를 물려받는다. Java는 클래스 단일 상속만 허용한다." },
      { term: "업캐스팅", desc: "자식 객체를 부모 타입 변수에 담는 것. 자동으로 된다." },
      { term: "다형성", desc: "하나의 타입으로 여러 구현을 다루는 것. 실행 시 실제 객체의 메서드가 호출된다." },
      { term: "조합", desc: "다른 객체를 필드로 가지고 일을 맡기는 방식. 상속보다 결합이 느슨하다." },
      { term: "super", desc: "부모의 생성자나 메서드를 호출할 때 쓴다." },
    ],
    code: [
      {
        file: "DiscountPolicy.java",
        lang: "Spring Boot 3",
        code: `public interface DiscountPolicy {
    long discount(long price);
}

@Component("fixed")
class FixedDiscount implements DiscountPolicy {
    public long discount(long price) { return Math.max(0, price - 1_000); }
}

@Component("rate")
class RateDiscount implements DiscountPolicy {
    public long discount(long price) { return price * 90 / 100; }
}

// ❌ 종류가 늘 때마다 수정해야 하는 코드
long pay(String type, long price) {
    if (type.equals("fixed")) return price - 1_000;
    else if (type.equals("rate")) return price * 90 / 100;
    throw new IllegalArgumentException();
}

// ✅ 다형성: 새 정책은 클래스만 추가
@Service
@RequiredArgsConstructor
class OrderService {
    private final Map<String, DiscountPolicy> policies;   // Spring이 빈 이름 → 구현체로 주입

    long pay(String type, long price) {
        return policies.get(type).discount(price);
    }
}`,
      },
    ],
    points: [
      "상속은 \"A는 B다(is-a)\"가 명확하고 부모가 상속을 위해 설계됐을 때만 쓴다. 코드 재사용만을 위한 상속은 피한다.",
      "변수와 매개변수 타입은 구현 클래스보다 인터페이스로 선언한다(List<String> list = new ArrayList<>()).",
      "다운캐스팅((Dog) animal)이 자주 필요하다면 설계를 다시 본다. Java 21에서는 패턴 매칭(if (a instanceof Dog d))으로 안전하게 쓴다.",
    ],
    qa: [
      {
        q: "다형성이란 무엇이고 왜 중요한가요?",
        a: "하나의 타입 참조로 여러 구현 객체를 다룰 수 있는 성질입니다. 사용하는 쪽은 인터페이스에만 의존하므로, 새 구현을 추가하거나 바꿔도 기존 코드를 수정하지 않아도 됩니다. OCP를 지키는 핵심 수단이고 Spring DI의 기반입니다.",
      },
      {
        q: "상속보다 조합을 권장하는 이유는?",
        a: "상속은 부모의 구현에 강하게 결합되어 부모 변경이 자식을 깨뜨릴 수 있고, 컴파일 시점에 관계가 고정됩니다. 조합은 필요한 객체를 필드로 가지고 인터페이스로 협력하므로 결합이 느슨하고 실행 중에도 교체할 수 있습니다.",
      },
    ],
    related: ["추상클래스 vs 인터페이스", "오버로딩 vs 오버라이딩", "SOLID 원칙"],
  },

  "추상클래스 vs 인터페이스": {
    summary: "추상클래스는 공통 상태와 일부 구현을 물려주는 \"미완성 부모\"이고, 인터페이스는 무엇을 할 수 있는지만 약속하는 \"역할 명세\"다. 클래스는 하나만 상속하지만 인터페이스는 여러 개 구현할 수 있다.",
    level: "중급",
    tags: ["객체지향", "설계"],
    updated: "2026-12-10",
    analogy:
      "추상클래스는 반쯤 지은 집이다. 기초 공사와 배관(공통 필드와 구현)은 이미 돼 있고, 인테리어(추상 메서드)만 각자 채운다. 인터페이스는 자격증이다. \"운전 가능\", \"요리 가능\"처럼 무엇을 할 수 있는지만 보장하고, 한 사람이 여러 자격증을 가질 수 있다.",
    why: "공통 코드를 어디에 둘지, 확장 지점을 어떻게 열지 결정할 때 매번 고민하게 된다. 둘의 차이를 알면 템플릿 메서드 패턴(추상클래스)과 전략 패턴(인터페이스)을 상황에 맞게 고를 수 있다.",
    flow: [
      { title: "역할 정의", desc: "\"알림을 보낼 수 있다\" 같은 능력은 인터페이스(Notifier)로 정의한다." },
      { title: "공통 흐름 추출", desc: "여러 구현이 같은 순서(검증 → 전송 → 기록)를 따른다면 추상클래스에 흐름을 두고 단계만 추상 메서드로 연다." },
      { title: "구현", desc: "구현 클래스는 인터페이스를 implements하거나 추상클래스를 extends해 빈 부분을 채운다." },
      { title: "사용", desc: "사용하는 쪽은 인터페이스 타입에 의존한다." },
    ],
    flowNote:
      "Java 8부터 인터페이스도 default 메서드로 구현을 가질 수 있어 경계가 흐려졌다. 그래도 인스턴스 필드(상태)와 생성자는 추상클래스만 가질 수 있다는 차이는 남아 있다.",
    concepts: [
      { term: "추상클래스", desc: "abstract class. 필드, 생성자, 구현 메서드, 추상 메서드를 모두 가질 수 있다. 단일 상속." },
      { term: "인터페이스", desc: "상수와 추상 메서드, default/static/private 메서드를 가질 수 있다. 인스턴스 필드 불가. 다중 구현." },
      { term: "default 메서드", desc: "인터페이스에 기본 구현을 넣는 기능. 기존 구현체를 깨지 않고 메서드를 추가할 때 쓴다." },
      { term: "템플릿 메서드 패턴", desc: "추상클래스가 알고리즘 순서를 정하고, 세부 단계만 자식이 구현하는 패턴." },
    ],
    code: [
      {
        file: "Notifier.java",
        lang: "Java 21",
        code: `// 인터페이스: 역할(무엇을 할 수 있는가)
public interface Notifier {
    void send(String to, String message);

    default void sendAll(List<String> targets, String message) {   // 기본 구현
        targets.forEach(t -> send(t, message));
    }
}

// 추상클래스: 공통 흐름 + 상태
public abstract class AbstractNotifier implements Notifier {
    private final Logger log = LoggerFactory.getLogger(getClass());   // 공통 상태

    @Override
    public final void send(String to, String message) {    // 흐름 고정 (템플릿 메서드)
        if (to == null || to.isBlank()) throw new IllegalArgumentException("수신자 없음");
        doSend(to, message);                                // 달라지는 단계만 위임
        log.info("sent to {}", to);
    }

    protected abstract void doSend(String to, String message);
}

class SmsNotifier extends AbstractNotifier {
    protected void doSend(String to, String msg) { /* SMS API 호출 */ }
}
class EmailNotifier extends AbstractNotifier {
    protected void doSend(String to, String msg) { /* 메일 발송 */ }
}`,
      },
    ],
    points: [
      "기본은 인터페이스로 역할을 정의한다. 여러 구현이 같은 상태와 흐름을 공유할 때만 추상클래스를 둔다.",
      "인터페이스는 작게 나눈다. 쓰지 않는 메서드까지 구현하게 만드는 큰 인터페이스는 ISP 위반이다.",
      "default 메서드는 하위 호환을 위한 도구다. 인터페이스에 비즈니스 로직을 잔뜩 넣는 용도로 쓰지 않는다.",
    ],
    qa: [
      {
        q: "추상클래스와 인터페이스의 차이는?",
        a: "추상클래스는 필드와 생성자, 구현 메서드를 가질 수 있고 단일 상속만 됩니다. 공통 상태와 흐름을 공유할 때 씁니다. 인터페이스는 인스턴스 상태 없이 역할을 정의하고 다중 구현이 가능합니다. Java 8 이후 default 메서드로 구현도 가질 수 있지만 상태는 가질 수 없습니다.",
      },
    ],
    related: ["상속과 다형성", "SOLID 원칙", "오버로딩 vs 오버라이딩"],
  },

  "캡슐화": {
    summary: "캡슐화는 객체의 내부 상태를 숨기고, 정해진 메서드로만 상태를 바꾸게 해서 객체가 스스로 규칙을 지키게 하는 것이다.",
    level: "기초",
    tags: ["객체지향", "설계"],
    updated: "2026-12-10",
    analogy:
      "자판기는 내부의 돈통과 재고를 숨기고, 버튼과 투입구만 보여 준다. 손님이 돈통을 직접 열 수 있다면 규칙(돈을 넣어야 음료가 나옴)이 무너진다. 버튼(메서드)만 열어 두면 자판기가 규칙을 지킨다.",
    why: "필드를 public으로 열거나 모든 필드에 setter를 만들면, 어디서든 객체를 잘못된 상태로 만들 수 있다. 버그가 나면 상태를 바꾼 곳을 프로젝트 전체에서 찾아야 한다. 캡슐화하면 상태 변경 지점이 한곳으로 모인다.",
    flow: [
      { title: "필드 숨기기", desc: "모든 필드를 private으로 선언한다." },
      { title: "의미 있는 메서드", desc: "setStatus 대신 cancel(), ship()처럼 업무 의미가 있는 메서드를 연다." },
      { title: "규칙 검증", desc: "메서드 안에서 \"배송 시작 후에는 취소 불가\" 같은 규칙을 검사한다." },
      { title: "안전한 노출", desc: "컬렉션을 반환할 땐 원본 대신 읽기 전용 복사본을 준다." },
    ],
    flowNote:
      "getter로 내부 컬렉션을 그대로 돌려주면 밖에서 add, remove로 몰래 상태를 바꿀 수 있다. 캡슐화가 새는 가장 흔한 지점이다.",
    concepts: [
      { term: "정보 은닉", desc: "구현 세부사항을 숨겨 외부가 의존하지 못하게 하는 것." },
      { term: "불변식", desc: "객체가 언제나 지켜야 하는 규칙(재고 ≥ 0, 취소된 주문은 배송 불가)." },
      { term: "방어적 복사", desc: "가변 객체를 받거나 돌려줄 때 복사본을 써서 외부 변경으로부터 보호하는 기법." },
      { term: "Tell, Don't Ask", desc: "상태를 꺼내 밖에서 판단하지 말고, 객체에 일을 시키는 원칙." },
    ],
    code: [
      {
        file: "Order.java",
        lang: "Java 21",
        code: `public class Order {
    private OrderStatus status = OrderStatus.CREATED;
    private final List<OrderLine> lines = new ArrayList<>();

    public void addLine(OrderLine line) {
        if (status != OrderStatus.CREATED) throw new IllegalStateException("주문 확정 후 상품 추가 불가");
        lines.add(line);
    }

    public void cancel() {                                // setStatus 대신 의미 있는 행동
        if (status == OrderStatus.SHIPPED) throw new IllegalStateException("배송 후 취소 불가");
        status = OrderStatus.CANCELED;
    }

    public List<OrderLine> getLines() {
        return List.copyOf(lines);                        // ✅ 읽기 전용 복사본
        // return lines;                                  // ❌ 밖에서 lines.clear() 가능
    }
}

// ❌ 캡슐화가 깨진 코드
order.setStatus(OrderStatus.CANCELED);   // 배송 여부 확인 없이 아무 데서나 변경
order.getLines().add(freeGift);          // 규칙 우회`,
      },
    ],
    points: [
      "Lombok @Data는 모든 필드에 setter를 만든다. 엔티티와 도메인 객체에는 @Getter만 쓰고 변경은 메서드로 연다.",
      "컬렉션 필드는 List.copyOf나 Collections.unmodifiableList로 돌려준다.",
      "규칙이 서비스 계층에 흩어져 있다면 그 규칙을 객체 안으로 옮길 수 있는지 살펴본다.",
    ],
    qa: [
      {
        q: "캡슐화를 하는 이유는?",
        a: "객체의 상태를 외부에서 직접 바꾸지 못하게 해서 객체가 스스로 불변식을 지키게 하고, 내부 구현을 바꿔도 외부 코드에 영향이 없게 하기 위해서입니다. 상태 변경 지점이 한곳에 모여 버그를 찾기도 쉬워집니다.",
      },
    ],
    related: ["접근 제어자", "불변 객체", "클래스와 객체"],
  },

  "불변 객체": {
    summary: "불변 객체는 만들어진 뒤 상태가 절대 바뀌지 않는 객체다. 공유해도 안전하고, 스레드 동기화가 필요 없고, 버그 추적이 쉬워진다. 값을 바꾸고 싶으면 새 객체를 만든다.",
    level: "중급",
    tags: ["객체지향", "동시성", "설계"],
    updated: "2026-12-10",
    analogy:
      "인쇄된 영수증이다. 금액을 고칠 수 없으니 누구에게 보여 줘도 안전하다. 금액이 바뀌면 영수증을 새로 발행한다. 반대로 칠판에 쓴 금액은 누가 몰래 지울 수 있다.",
    why: "가변 객체를 여러 곳에서 공유하면 \"누가 이 값을 바꿨지?\"를 추적하느라 시간을 쓴다. 멀티 스레드 환경에서는 동기화 없이도 안전하다는 큰 장점이 있다. String, LocalDate, BigDecimal, record가 모두 불변이다.",
    flow: [
      { title: "모든 필드 final", desc: "생성자에서 한 번만 값을 정한다." },
      { title: "setter 없음", desc: "상태를 바꾸는 메서드를 두지 않는다." },
      { title: "가변 필드 방어", desc: "List 같은 가변 객체를 받으면 복사해서 보관하고, 꺼낼 때도 수정 불가하게 준다." },
      { title: "변경은 새 객체로", desc: "money.add(other)는 자신을 바꾸지 않고 새 Money를 돌려준다." },
    ],
    flowNote:
      "record는 필드가 자동으로 private final이 되어 불변 객체를 쉽게 만든다. 단, 필드가 List라면 리스트 자체는 가변이므로 생성자에서 List.copyOf로 감싸야 진짜 불변이 된다.",
    concepts: [
      { term: "불변 객체", desc: "생성 후 관찰 가능한 상태가 바뀌지 않는 객체." },
      { term: "값 객체", desc: "Money, Email처럼 값 자체가 의미인 객체. 불변으로 만들고 equals를 값 기준으로 구현한다." },
      { term: "with 메서드", desc: "일부만 바꾼 새 객체를 돌려주는 메서드(withAmount). LocalDate.plusDays가 같은 방식이다." },
      { term: "안전한 공유", desc: "불변 객체는 상태가 바뀌지 않으므로 여러 스레드가 락 없이 공유해도 안전하다." },
    ],
    code: [
      {
        file: "Money.java",
        lang: "Java 21",
        code: `public record Money(BigDecimal amount, String currency) {

    public Money {                                         // 간결한 생성자: 검증
        if (amount.signum() < 0) throw new IllegalArgumentException("음수 금액");
        Objects.requireNonNull(currency);
    }

    public Money add(Money other) {                        // 자신을 바꾸지 않고 새 객체 반환
        if (!currency.equals(other.currency)) throw new IllegalArgumentException("통화 불일치");
        return new Money(amount.add(other.amount), currency);
    }
}

Money a = new Money(new BigDecimal("1000"), "KRW");
Money b = a.add(new Money(new BigDecimal("500"), "KRW"));
System.out.println(a);   // Money[amount=1000, currency=KRW]  ← 그대로
System.out.println(b);   // Money[amount=1500, currency=KRW]

// 가변 필드가 있는 record
public record Team(String name, List<String> members) {
    public Team {
        members = List.copyOf(members);    // ✅ 외부 리스트 변경으로부터 보호 + 수정 불가
    }
}`,
      },
    ],
    points: [
      "DTO, 설정값, 값 객체는 record로 만들어 불변으로 둔다.",
      "날짜는 가변인 java.util.Date 대신 불변인 LocalDate, Instant를 쓴다.",
      "불변 객체는 변경할 때마다 새 객체가 생기지만, 대부분 짧게 쓰고 버려져 GC 부담이 작다. 성능이 정말 문제일 때만 가변으로 바꾼다.",
      "JPA 엔티티는 프록시와 더티 체킹 때문에 완전한 불변으로 만들기 어렵다. 대신 setter를 막고 의미 있는 메서드로만 변경한다.",
    ],
    qa: [
      {
        q: "불변 객체의 장점은?",
        a: "상태가 바뀌지 않아 여러 스레드가 동기화 없이 안전하게 공유할 수 있고, HashMap 키나 Set 원소로 써도 안전하며, 다른 곳에 넘겨도 예기치 않게 바뀌지 않아 버그 추적이 쉽습니다. 실패 원자성도 자연스럽게 보장됩니다.",
      },
      {
        q: "불변 객체를 만드는 방법은?",
        a: "모든 필드를 private final로 두고 setter를 없애며, 클래스를 final로 하거나 record를 씁니다. 가변 객체를 필드로 가지면 생성자와 getter에서 방어적 복사를 합니다.",
      },
    ],
    related: ["record와 sealed", "String과 StringBuilder", "캡슐화", "static과 final"],
  },

  "SOLID 원칙": {
    summary: "SOLID는 변경에 강한 객체지향 설계를 위한 다섯 가지 원칙(단일 책임, 개방-폐쇄, 리스코프 치환, 인터페이스 분리, 의존 역전)이다. 핵심은 \"바뀌는 것을 분리하고, 추상에 의존하라\"다.",
    level: "중급",
    tags: ["객체지향", "설계", "면접"],
    updated: "2026-12-10",
    analogy:
      "레고 블록을 떠올리자. 블록마다 한 가지 모양만 하고(SRP), 새 블록을 꽂아 확장하되 기존 블록은 깎지 않으며(OCP), 같은 규격이면 어떤 블록이든 끼워지고(LSP), 필요한 돌기만 있으며(ISP), 블록끼리 직접 붙지 않고 규격(인터페이스)에 맞춰 연결된다(DIP).",
    why: "요구사항은 계속 바뀐다. SOLID를 따르면 기능 하나를 바꿀 때 고칠 곳이 적고, 테스트하기 쉬운 구조가 된다. Spring의 DI와 인터페이스 중심 설계가 바로 이 원칙들을 실천하는 도구다.",
    flow: [
      { title: "S: 단일 책임", desc: "클래스는 바뀌는 이유가 하나여야 한다. 주문 계산과 이메일 발송은 다른 클래스로." },
      { title: "O: 개방-폐쇄", desc: "확장에는 열려 있고 수정에는 닫혀 있어야 한다. 새 결제 수단은 클래스 추가로." },
      { title: "L: 리스코프 치환", desc: "자식은 부모 자리에 넣어도 기대대로 동작해야 한다." },
      { title: "I: 인터페이스 분리", desc: "쓰지 않는 메서드에 의존하지 않도록 인터페이스를 작게 나눈다." },
      { title: "D: 의존 역전", desc: "상위 정책이 하위 구현(MySQL, Kakao API)이 아니라 추상(인터페이스)에 의존한다." },
    ],
    flowNote:
      "원칙은 목표가 아니라 도구다. 바뀔 일이 없는 곳까지 인터페이스를 만들면 오히려 복잡해진다. 실제로 변경이 생기는 지점에 적용한다.",
    concepts: [
      { term: "SRP", desc: "Single Responsibility. 한 클래스는 한 액터(변경 요청자)만 책임진다." },
      { term: "OCP", desc: "Open-Closed. 다형성으로 기존 코드 수정 없이 기능을 추가한다." },
      { term: "LSP", desc: "Liskov Substitution. 정사각형이 직사각형을 상속해 setWidth가 높이까지 바꾸면 위반이다." },
      { term: "ISP", desc: "Interface Segregation. 범용 인터페이스 하나보다 역할별 작은 인터페이스 여러 개." },
      { term: "DIP", desc: "Dependency Inversion. 구체 클래스 대신 인터페이스에 의존하고, 구현은 밖에서 주입받는다." },
    ],
    code: [
      {
        file: "PaymentService.java",
        lang: "Spring Boot 3",
        code: `// ❌ SRP·OCP·DIP 위반: 계산 + 결제사 연동 + 알림이 한 클래스에, 구체 클래스에 직접 의존
class OrderServiceBad {
    private final KakaoPayClient kakao = new KakaoPayClient();
    void order(Order o) {
        long price = o.total() * 90 / 100;                 // 할인 규칙
        kakao.pay(price);                                  // 결제사가 바뀌면 이 클래스를 수정
        new SmtpMailer().send(o.email(), "주문 완료");       // 알림 방식 변경도 이 클래스 수정
    }
}

// ✅ 역할 분리 + 추상에 의존 + 주입
interface PaymentGateway { void pay(long amount); }          // DIP: 상위가 정의한 추상
interface OrderNotifier { void completed(Order o); }         // ISP: 작은 역할 단위

@Component class KakaoPayGateway implements PaymentGateway { public void pay(long a) { /* ... */ } }
@Component class TossPayGateway  implements PaymentGateway { public void pay(long a) { /* ... */ } }  // OCP: 추가만

@Service
@RequiredArgsConstructor
class OrderService {                                         // SRP: 주문 흐름만 책임
    private final DiscountPolicy discountPolicy;
    private final PaymentGateway paymentGateway;
    private final OrderNotifier notifier;

    void order(Order o) {
        long price = discountPolicy.discount(o.total());
        paymentGateway.pay(price);
        notifier.completed(o);
    }
}`,
      },
    ],
    points: [
      "클래스 이름에 And, Manager, Util이 붙고 수백 줄이 넘어가면 SRP를 의심한다.",
      "새 종류가 추가될 때마다 같은 if-else나 switch를 여러 곳에서 고치고 있다면 OCP를 적용할 때다.",
      "테스트에서 가짜 객체로 바꾸기 어렵다면 구체 클래스에 직접 의존(new)하고 있는 것이다. DIP로 주입받게 바꾼다.",
    ],
    qa: [
      {
        q: "SOLID 원칙을 설명해 주세요.",
        a: "단일 책임은 클래스가 하나의 변경 이유만 갖게 하고, 개방-폐쇄는 기존 코드를 수정하지 않고 확장할 수 있게 하며, 리스코프 치환은 자식이 부모를 대체해도 동작이 깨지지 않게 하고, 인터페이스 분리는 사용하지 않는 메서드에 의존하지 않게 작게 나누며, 의존 역전은 구체 구현이 아닌 추상에 의존하게 하는 원칙입니다.",
      },
      {
        q: "Spring은 SOLID를 어떻게 돕나요?",
        a: "인터페이스로 역할을 정의하고 구현은 빈으로 등록한 뒤 DI 컨테이너가 주입해 주므로, 사용하는 쪽은 추상에만 의존하게 됩니다(DIP). 구현을 추가하거나 교체해도 사용하는 코드는 바뀌지 않습니다(OCP).",
      },
    ],
    related: ["상속과 다형성", "추상클래스 vs 인터페이스", "캡슐화", "빈 생명주기"],
  },
};
