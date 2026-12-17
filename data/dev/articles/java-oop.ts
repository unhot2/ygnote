import type { Article } from "../types";

/** Java 탭: 객체지향 */
export const JAVA_OOP_ARTICLES: Record<string, Article> = {
  "클래스와 객체": {
    summary: "클래스는 물건을 찍어 내는 설계도이고, 객체(인스턴스)는 그 설계도를 바탕으로 실제로 만든 결과물이에요. 데이터(상태)와 그 데이터를 다루는 기능(행동)을 한 덩어리로 묶어서 관리할 때 씁니다.",
    level: "기초",
    tags: ["객체지향", "기초"],
    updated: "2026-12-10",
    analogy:
      "붕어빵 틀(클래스)과 실제로 구워 낸 붕어빵(객체)을 떠올려 보세요. 틀은 하나뿐이지만 팥 붕어빵, 슈크림 붕어빵처럼 속 재료(값)가 다른 붕어빵을 여러 개 만들 수 있습니다. 각 붕어빵이 서로 다른 상태(속 재료)를 갖는 셈이죠.",
    why: "처음 코딩할 때는 계좌 잔액 변수와 출금 계산 코드를 파일 여기저기에 따로 두기 쉽습니다. 그러면 잔액이 마이너스가 되는 실수를 막는 검사 코드도 여러 곳에 흩어져서 관리가 어려워져요. 데이터와 그 데이터를 다루는 규칙을 하나의 클래스에 모아 두면 실수를 원천 차단할 수 있습니다.",
    flow: [
      { title: "설계도(클래스) 만들기", desc: "계좌에 필요한 정보(이름, 잔액), 처음 만들 때 검사할 규칙, 입금·출금 기능을 한 파일에 적습니다." },
      { title: "new로 실체(객체) 찍어 내기", desc: "new Account(\"윤규\", 1000)을 실행하면 메모리 공간(Heap)에 진짜 계좌가 하나 만들어지고 초기값이 채워집니다." },
      { title: "리모컨(참조)으로 기능 부르기", desc: "변수에 그 계좌를 가리키는 주소가 담기고, account.withdraw(500)처럼 점(.)을 찍어 일을 시킵니다." },
      { title: "스스로 규칙 지키기", desc: "출금 기능이 실행될 때 잔액이 부족하면 스스로 에러를 내어 잘못된 값이 저장되지 않게 막습니다." },
    ],
    flowNote:
      "좋은 객체는 \"잔액이 얼마야?\"라고 값을 꺼내와서 밖에서 직접 빼는 대신, \"500원 출금해 줘\"라고 부탁하면 알아서 검사하고 처리하게 만듭니다. 이를 '묻지 말고 시켜라(Tell, Don't Ask)' 원칙이라고 불러요.",
    concepts: [
      { term: "필드 (멤버 변수)", desc: "객체가 기억하고 있는 상태 데이터예요. 예: 계좌 주인 이름, 현재 잔액. 보통 밖에서 함부로 못 바꾸게 숨겨 둡니다." },
      { term: "생성자 (Constructor)", desc: "new로 객체를 만들 때 딱 한 번 자동 실행되는 초기 세팅 코드예요. '잔액이 마이너스면 못 만든다' 같은 기본 규칙을 여기서 검사합니다." },
      { term: "this", desc: "객체가 '나 자신'을 가리킬 때 쓰는 말이에요. 밖에서 들어온 이름(매개변수)과 내 필드 이름이 똑같을 때 구분하려고 붙입니다." },
      { term: "인스턴스 멤버 vs static 멤버", desc: "인스턴스 멤버는 붕어빵마다 따로 가지는 값(각 계좌 잔액)이고, static 멤버는 모든 붕어빵이 함께 공유하는 클래스 전체의 값이에요." },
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
      "객체를 처음 만드는 생성자에서 필수 값을 받고 검사하면, 잔액이 비거나 잘못된 '불량 객체'가 아예 태어나지 않습니다.",
      "값을 읽고 바꾸는 메서드(getter/setter)를 습관적으로 다 만들지 마세요. 특히 값을 마음대로 덮어쓰는 setter는 안전장치를 무력화합니다.",
      "채워야 할 값이 많다면 Account.open(...)처럼 이름이 뚜렷한 생성 도우미나 빌더 패턴을 쓰면 코드를 읽기가 훨씬 쉬워집니다.",
    ],
    qa: [
      {
        q: "클래스, 객체, 인스턴스의 차이가 뭔가요?",
        a: "클래스는 자동차 설계도, 객체는 설계도대로 공장에서 찍어 낸 실제 자동차라고 생각하면 됩니다. 인스턴스도 실제 자동차를 뜻하지만, '이 자동차는 아반떼 설계도(클래스)에서 나왔다'처럼 어떤 설계도의 결과물인지 관계를 강조할 때 부르는 말이라 실무에서는 객체와 거의 같은 뜻으로 씁니다.",
      },
    ],
    related: ["캡슐화", "접근 제어자", "static과 final", "불변 객체"],
  },

  "접근 제어자": {
    summary: "접근 제어자(public, protected, default, private)는 내 클래스의 변수와 기능을 다른 코드에게 어디까지 공개할지 정하는 자물쇠입니다. 처음에는 최대한 꽁꽁 닫아 두고 꼭 필요한 것만 여는 게 원칙이에요.",
    level: "기초",
    tags: ["객체지향", "캡슐화"],
    updated: "2026-12-10",
    analogy:
      "집 안 공간의 출입 권한과 똑같습니다. public은 택배 기사님도 올 수 있는 현관 앞, protected는 같은 동네(패키지) 이웃과 멀리 사는 가족(자식 클래스), default(생략)는 같은 동네 이웃까지만, private은 오직 나만 들어갈 수 있는 내 방이에요.",
    why: "귀찮다고 모든 변수와 기능에 public을 붙이면, 다른 파일들이 내 코드의 속사정까지 다 끌어다 쓰게 됩니다. 나중에 내부 코드를 조금만 고쳐도 연결된 수십 개 파일이 한꺼번에 고장 나죠. 공개 범위를 좁혀 두면 내부를 마음대로 고쳐도 바깥 코드는 안전합니다.",
    flow: [
      { title: "private (내 방)", desc: "오직 같은 클래스 안에서만 쓸 수 있어요. 객체의 중요 데이터(필드)는 무조건 private으로 숨깁니다." },
      { title: "default / 생략 (같은 동네)", desc: "키워드를 아예 안 적으면 같은 폴더(패키지) 안의 파일들끼리만 쓸 수 있습니다." },
      { title: "protected (동네 + 가족)", desc: "같은 패키지 안의 코드와, 다른 패키지에 있더라도 나를 물려받은 자식 클래스까지 허용합니다." },
      { title: "public (현관 앞)", desc: "프로젝트 어디서나 부를 수 있어요. 외부와 약속한 진짜 공식 기능에만 붙입니다." },
    ],
    flowNote:
      "처음에 좁게 닫아 뒀다가 필요할 때 넓히는 건 쉽지만, 이미 다 열어 둔 걸 나중에 다시 닫으려면 그걸 쓰고 있던 모든 코드를 뜯어고쳐야 합니다. 그래서 무조건 가장 좁은 private부터 시작하는 게 안전해요.",
    concepts: [
      { term: "private", desc: "클래스 내부 전용입니다. 상태 데이터(필드)와 내부 계산용 보조 메서드에 붙입니다." },
      { term: "package-private (default)", desc: "접근 제어자를 아무것도 쓰지 않은 상태예요. 같은 패키지 안에서만 서로 도울 때 유용합니다." },
      { term: "protected", desc: "상속받은 자식 클래스에게만 열어 주는 확장 통로예요. 너무 많이 열면 부모와 자식이 끈끈하게 얽혀 수정이 어려워집니다." },
      { term: "public", desc: "외부에 공개하는 공식 버튼(API)이에요. 한 번 공개하면 이름이나 사용법을 바꾸기 어려우니 신중해야 합니다." },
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
      "데이터(필드)는 private으로 숨기고, 기능(메서드)은 꼭 외부에 보여 줄 것만 public으로 여세요. 이것만 지켜도 코드가 훨씬 단단해집니다.",
      "테스트 코드에서 부르려고 억지로 private을 public으로 바꾸지 마세요. 같은 패키지 폴더에 테스트를 두고 키워드를 생략(package-private)하면 충분합니다.",
      "Spring(스프링)에서 내부 도우미용 컴포넌트 클래스는 public을 빼고 만들면, 다른 패키지에서 실수로 직접 가져다 쓰는 일을 막을 수 있습니다.",
    ],
    qa: [
      {
        q: "protected와 아무것도 안 쓰는 default의 차이가 뭔가요?",
        a: "둘 다 같은 패키지 안에서는 똑같이 접근할 수 있습니다. 차이점은 '다른 패키지'에 있을 때인데, default는 접근이 완전히 막히는 반면 protected는 나를 상속받은 자식 클래스라면 다른 패키지에 있어도 접근을 허용해 줍니다.",
      },
    ],
    related: ["캡슐화", "클래스와 객체", "main 메서드와 패키지"],
  },

  "static과 final": {
    summary: "static은 개별 객체가 아니라 클래스 전체가 딱 하나만 공유해서 쓰는 공용 물건을 만들고, final은 한 번 값을 정하면 절대 못 바꾸게 못 박는 키워드입니다. 둘을 같이 쓰는 static final은 변하지 않는 공용 상수를 만들 때 씁니다.",
    level: "기초",
    tags: ["객체지향", "기초"],
    updated: "2026-12-10",
    analogy:
      "static은 교실 벽에 걸린 시계예요. 학생(객체)마다 손목시계를 하나씩 차는 게 아니라 교실(클래스)에 딱 하나만 걸려 있어서 모두가 같은 시계를 봅니다. final은 코팅된 메뉴판 가격이에요. 한 번 코팅하면 볼펜으로 고칠 수 없죠.",
    why: "여러 사용자가 동시에 접속하는 서버에서 바뀌는 값에 static을 잘못 쓰면, A 사용자의 데이터가 B 사용자에게 섞이는 심각한 버그가 터집니다. 반대로 바뀌면 안 되는 값에 final을 잘 붙여 두면, 실수로 값을 덮어쓰는 버그를 실행하기도 전에 컴파일러가 잡아 줍니다.",
    flow: [
      { title: "클래스 첫 등장", desc: "프로그램이 클래스를 처음 읽을 때 static으로 표시된 값들이 메모리에 딱 한 번 만들어집니다." },
      { title: "객체 없이 바로 사용", desc: "new로 객체를 만들지 않아도 Math.max()나 Order.MAX_QTY처럼 클래스 이름으로 바로 부릅니다." },
      { title: "final 딱 한 번 대입", desc: "final 변수는 처음 선언할 때나 생성자 안에서 단 한 번만 값을 넣을 수 있습니다." },
      { title: "다시 넣으려 하면 차단", desc: "이후 값을 바꾸려고 하면 컴파일 에러가 납니다. 단, 리스트처럼 안의 내용을 바꿀 수 있는 객체는 내용물 추가까지 막진 못해요." },
    ],
    flowNote:
      "final List<String> list = new ArrayList<>()라고 쓰면, list 변수가 '다른 리스트로 갈아타는 것'만 막아 줄 뿐 list.add()로 내용물을 넣는 건 못 막습니다. 내용물까지 꽁꽁 얼리려면 List.of() 같은 수정 불가 리스트를 써야 해요.",
    concepts: [
      { term: "static 필드", desc: "클래스 전체에 딱 하나만 있는 공용 변수입니다. 모든 객체와 요청(스레드)이 함께 씁니다." },
      { term: "static 메서드", desc: "객체를 만들지 않고 바로 부르는 기능입니다. 특정 객체의 상태(this)가 없으므로 일반 인스턴스 필드는 쓸 수 없어요." },
      { term: "final 변수", desc: "한 번 담은 값을 다른 값으로 바꿔 담을 수 없는 변수예요. 객체의 값이 안 변하게 만들 때 필수입니다." },
      { term: "final 클래스 / 메서드", desc: "클래스에 붙이면 상속(물려받기)을 금지하고(예: String), 메서드에 붙이면 자식이 내용을 고쳐 쓰는 것(오버라이딩)을 금지합니다." },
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
      "static은 최대 수량 같은 상수나 Math.abs() 같은 단순 계산 도우미, 객체 생성 도우미에만 쓰세요. 계속 변하는 데이터를 static에 두면 동시성 버그의 주범이 됩니다.",
      "Spring(스프링) 서비스에서 의존하는 다른 객체 필드는 무조건 final로 선언하고 생성자로 받으세요. 깜빡하고 안 넣어 준 실수를 바로 잡아 줍니다.",
      "메서드 안의 지역 변수에 final을 붙이면 실수로 값을 덮어쓰는 걸 막을 수 있지만, 코드가 길어질 수 있어 팀 스타일에 맞춰 씁니다.",
    ],
    qa: [
      {
        q: "왜 static 메서드 안에서는 일반(인스턴스) 변수를 쓸 수 없나요?",
        a: "static 메서드는 new로 객체를 만들기도 전에 클래스 이름만으로 바로 부를 수 있기 때문입니다. 아직 만들어진 객체가 하나도 없을 수도 있는데 '내 잔액(this.balance)'을 찾으려고 하면 어느 계좌의 잔액인지 알 수 없어서 자바가 아예 막아 둡니다.",
      },
      {
        q: "final 키워드를 붙이는 세 곳은 각각 무슨 뜻인가요?",
        a: "변수에 붙이면 '값을 다시 대입하지 마라', 메서드에 붙이면 '자식 클래스가 이 기능을 고쳐 쓰지 마라', 클래스에 붙이면 '이 클래스를 부모로 삼아 상속하지 마라'라는 뜻입니다.",
      },
    ],
    related: ["불변 객체", "클래스와 객체", "상속과 다형성"],
  },

  "오버로딩 vs 오버라이딩": {
    summary: "오버로딩은 같은 이름의 메서드를 입력값(매개변수) 모양만 다르게 여러 개 만드는 것이고, 오버라이딩은 부모 클래스에서 물려받은 메서드를 자식이 똑같은 모양으로 자기 입맛에 맞게 새로 고쳐 쓰는 것입니다.",
    level: "기초",
    tags: ["객체지향", "다형성"],
    updated: "2026-12-10",
    analogy:
      "오버로딩은 카페 키오스크의 '결제하기' 버튼이 현금, 카드, 포인트 중 무엇을 내미느냐에 따라 알아서 다르게 처리되는 것과 같아요. 오버라이딩은 프랜차이즈 본사(부모)의 '아메리카노 만들기' 레시피를 특정 지점(자식)이 같은 메뉴 이름 그대로 원두나 얼음 양만 바꿔 자기 방식대로 만드는 겁니다.",
    why: "두 단어의 이름이 비슷해서 초보자들이 정말 자주 헷갈리지만, 언제 어떤 코드가 실행될지 결정되는 시점이 완전히 다릅니다. 오버로딩은 코드를 번역(컴파일)할 때 정해지고, 오버라이딩은 프로그램이 실제로 돌아갈 때(런타임) 진짜 객체가 누구냐에 따라 결정됩니다.",
    flow: [
      { title: "오버로딩: 입력만 다르게 여러 개", desc: "한 클래스 안에 print(int), print(String)처럼 이름은 같고 받는 값의 종류나 개수를 다르게 만듭니다." },
      { title: "컴파일 때 결정 (오버로딩)", desc: "코드를 검사할 때 넘겨주는 변수의 '겉으로 적힌 타입'을 보고 어느 메서드를 부를지 미리 딱 정해 둡니다." },
      { title: "오버라이딩: 부모 기능 덮어쓰기", desc: "자식 클래스가 부모의 메서드 이름, 입력값, 반환 타입을 똑같이 맞추고 안의 내용만 새로 적습니다." },
      { title: "실행할 때 결정 (오버라이딩)", desc: "겉 타입이 Animal이어도 실제 들어 있는 객체가 Dog라면 실행 순간에 Dog의 sound()가 불립니다." },
    ],
    flowNote:
      "입력값(매개변수)은 똑같은데 돌려주는 값(반환 타입)만 다르게 만들면 오버로딩이 되지 않고 에러가 납니다. 부르는 쪽에서는 반환값을 안 받고 그냥 호출할 수도 있어서 컴파일러가 구별할 수 없기 때문이에요.",
    concepts: [
      { term: "오버로딩 (Overloading)", desc: "같은 클래스 안에서 메서드 이름은 같고 입력값 목록(타입·개수)을 다르게 여러 개 만드는 것입니다. 컴파일 시점에 정해져요." },
      { term: "오버라이딩 (Overriding)", desc: "부모에게 물려받은 메서드를 자식이 똑같은 모양(시그니처)으로 다시 구현하는 것입니다. 실행 시점의 실제 객체에 따라 불려요." },
      { term: "@Override 어노테이션", desc: "'나는 부모 메서드를 덮어쓰는 중이야'라는 표식입니다. 메서드 이름에 오타가 나면 컴파일러가 바로 에러로 알려 줍니다." },
      { term: "덮어쓰기 규칙", desc: "오버라이딩할 때는 부모가 열어 둔 접근 범위보다 좁게(예: public을 private으로) 바꿀 수 없습니다." },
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
      "부모 메서드를 재정의할 때는 무조건 @Override를 붙이세요. 사소한 대소문자 오타 때문에 전혀 다른 새 메서드가 만들어지는 실수를 막아 줍니다.",
      "오버로딩을 너무 많이 만들면 실제로 어느 메서드가 불릴지 헷갈립니다. 하는 일이 다르면 payByCard, payByPoint처럼 이름을 명확히 나누세요.",
      "객체를 비교하는 equals 메서드를 재정의할 때 입력 타입을 Object로 쓰지 않고 내 클래스 타입으로 적으면, 오버라이딩이 아니라 오버로딩이 되어 List나 Map에서 비교가 제대로 안 됩니다.",
    ],
    qa: [
      {
        q: "오버로딩과 오버라이딩을 한 줄로 구분하면?",
        a: "오버로딩은 한 클래스 안에서 '같은 이름으로 입력값만 다른 여러 버전 만들기(확장)'이고, 오버라이딩은 상속 관계에서 '부모가 물려준 기능을 자식이 새로 덮어쓰기(재정의)'입니다.",
      },
    ],
    related: ["상속과 다형성", "추상클래스 vs 인터페이스", "Object 클래스 메서드"],
  },

  "상속과 다형성": {
    summary: "상속은 부모 클래스의 데이터와 기능을 물려받아 재사용하는 것이고, 다형성은 하나의 통일된 타입(예: 할인 정책)으로 여러 다른 방식의 구현체를 갈아 끼우며 쓸 수 있는 능력입니다. 실무에서는 클래스 상속보다 인터페이스와 다형성을 훨씬 많이 씁니다.",
    level: "기초",
    tags: ["객체지향", "다형성"],
    updated: "2026-12-10",
    analogy:
      "다형성은 벽에 붙은 220V 콘센트와 똑같습니다. 콘센트 모양(인터페이스)은 하나지만 드라이기, 청소기, 노트북 충전기(구현 객체) 무엇이든 꽂기만 하면 알아서 작동하죠. 전기를 쓰는 쪽은 지금 꽂힌 게 드라이기인지 청소기인지 신경 쓸 필요가 없습니다.",
    why: "할인 방식이나 결제 수단이 늘어날 때마다 if-else문을 계속 이어 붙이면, 새 기능이 추가될 때마다 기존 주문 코드를 매번 뜯어고쳐야 하고 버그가 나기 쉽습니다. 다형성을 쓰면 기존 코드는 한 줄도 안 건드리고 새 클래스 하나만 추가해서 기능을 늘릴 수 있어요.",
    flow: [
      { title: "공통 약속 정하기", desc: "DiscountPolicy(할인 정책)라는 인터페이스에 'discount(가격) 기능이 있어야 한다'고 약속을 정합니다." },
      { title: "각자 방식으로 만들기", desc: "정액 할인(FixedDiscount)과 정률 할인(RateDiscount) 클래스를 따로 만들어 각자 계산식을 넣습니다." },
      { title: "약속 타입으로만 부르기", desc: "OrderService는 정액인지 정률인지 몰라도, 그저 DiscountPolicy의 discount()만 호출합니다." },
      { title: "실행 때 갈아 끼우기", desc: "실제로 들어온 객체가 정률 할인이면 정률 계산이 실행됩니다. 새 할인이 필요하면 클래스만 하나 더 만들면 끝!" },
    ],
    flowNote:
      "부모 클래스를 그대로 물려받는 상속(extends)은 부모의 속사정까지 다 물려받아 서로 너무 끈끈하게 묶입니다. 부모를 고치면 자식들이 줄줄이 고장 날 수 있어요. 그래서 실무에서는 상속보다는 필요한 기능을 부품처럼 조립해 쓰는 '조합(Composition)'과 인터페이스를 더 선호합니다.",
    concepts: [
      { term: "상속 (extends)", desc: "부모 클래스의 변수와 메서드를 물려받는 문법입니다. 자바에서는 한 번에 한 부모 클래스만 상속할 수 있어요." },
      { term: "업캐스팅 (Upcasting)", desc: "자식 객체(예: 강아지)를 부모 타입 변수(예: 동물)에 담는 것입니다. 별도 변환 없이 자동으로 됩니다." },
      { term: "다형성 (Polymorphism)", desc: "겉보기엔 같은 부모/인터페이스 타입인데, 실제로 들어 있는 객체에 따라 다르게 동작하는 성질입니다." },
      { term: "조합 (Composition)", desc: "상속으로 물려받지 않고, 다른 객체를 내 필드로 데리고 있으면서 일을 맡기는 방식이에요. 부품을 갈아 끼우기 쉽습니다." },
      { term: "super", desc: "자식 클래스 안에서 부모 클래스의 생성자나 메서드를 직접 부를 때 쓰는 키워드입니다." },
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
      "상속은 '강아지는 동물이다(is-a)'처럼 관계가 아주 명확할 때만 쓰세요. 단순히 코드 몇 줄 베껴 쓰려고 상속을 쓰면 나중에 구조가 꼬입니다.",
      "변수나 메서드 입력값 타입을 적을 때는 ArrayList 같은 구체적인 클래스보다 List 같은 인터페이스 타입으로 적는 습관을 들이세요.",
      "부모 타입으로 받아 놓고 다시 자식 타입으로 강제 변환((Dog) animal)하는 코드가 자주 보인다면 설계가 어딘가 잘못된 신호입니다. 꼭 필요할 땐 Java 21의 instanceof 패턴 매칭으로 안전하게 쓰세요.",
    ],
    qa: [
      {
        q: "다형성이 왜 그렇게 중요한가요?",
        a: "기능을 쓰는 코드가 구체적인 구현(카카오페이, 토스페이 등)에 묶이지 않고 공통 약속(결제 인터페이스)만 바라보게 해 주기 때문입니다. 덕분에 새 결제 수단이 추가되어도 주문 코드는 건드리지 않아도 되고, 스프링(Spring)이 알아서 부품을 갈아 끼워 주는 DI(의존성 주입)도 이 원리 덕분에 가능합니다.",
      },
      {
        q: "상속보다 조합을 더 추천하는 이유는 뭔가요?",
        a: "상속은 부모와 자식이 태어날 때부터 평생 묶여서 부모 코드를 고치면 자식이 깨질 위험이 크고, 실행 중에 다른 걸로 바꿀 수도 없습니다. 반면 조합은 필요한 기능을 인터페이스로 받아서 부품처럼 갈아 끼우므로 훨씬 유연하고 테스트하기도 쉽습니다.",
      },
    ],
    related: ["추상클래스 vs 인터페이스", "오버로딩 vs 오버라이딩", "SOLID 원칙"],
  },

  "추상클래스 vs 인터페이스": {
    summary: "추상클래스는 공통으로 쓸 변수와 일부 기능을 미리 만들어 물려주는 '반쪽짜리 부모 설계도'이고, 인터페이스는 변수 없이 '이 기능들을 할 수 있어야 한다'는 약속만 적어 둔 '자격증 명세서'입니다.",
    level: "중급",
    tags: ["객체지향", "설계"],
    updated: "2026-12-10",
    analogy:
      "추상클래스는 골조와 수도·배관 공사가 이미 끝난 '반쯤 지어진 집'이에요. 공통 기반은 같이 쓰고 인테리어(추상 메서드)만 각자 채우죠. 인터페이스는 '운전면허'나 '요리 자격증' 같아요. 무엇을 할 수 있는지만 보증하고, 한 사람이 여러 자격증을 동시에 딸 수 있습니다.",
    why: "여러 클래스가 비슷한 코드를 가질 때 '이걸 추상클래스로 묶을까, 인터페이스로 뺄까?'를 매번 고민하게 됩니다. 둘의 역할 차이를 알면 흐름은 똑같고 세부 단계만 다를 땐 추상클래스를, 완전히 다른 것들이 같은 역할만 수행할 땐 인터페이스를 고를 수 있어요.",
    flow: [
      { title: "할 수 있는 역할 정의 (인터페이스)", desc: "'알림을 보낼 수 있다'라는 공통 약속은 Notifier 인터페이스로 정합니다." },
      { title: "공통 순서 뽑아내기 (추상클래스)", desc: "문자와 이메일 알림 모두 '수신자 검사 → 실제 발송 → 로그 기록' 순서가 같다면 추상클래스에 그 뼈대를 만들어 둡니다." },
      { title: "빈칸 채워 구현하기", desc: "문자 알림과 이메일 알림 클래스는 추상클래스를 물려받아 비어 있는 '실제 발송(doSend)' 부분만 각자 채웁니다." },
      { title: "사용자는 인터페이스만 보기", desc: "알림을 보내는 쪽은 구체적인 추상클래스나 자식 클래스 대신 Notifier 인터페이스만 보고 호출합니다." },
    ],
    flowNote:
      "Java 8부터는 인터페이스도 default 키워드로 기본 코드를 넣을 수 있어서 두 개념이 조금 가까워졌습니다. 하지만 '변하는 상태 값(인스턴스 필드)'과 '생성자'는 여전히 추상클래스만 가질 수 있다는 결정적 차이가 남아 있어요.",
    concepts: [
      { term: "추상클래스 (abstract class)", desc: "완성된 메서드와 미완성(추상) 메서드를 섞어서 가질 수 있고, 일반 필드와 생성자도 가집니다. 클래스는 하나만 상속할 수 있어요." },
      { term: "인터페이스 (interface)", desc: "어떤 기능이 있는지 규칙만 정해 둔 약속입니다. 개인 상태 변수(인스턴스 필드)는 못 가지며, 한 클래스가 여러 인터페이스를 동시에 구현할 수 있어요." },
      { term: "default 메서드", desc: "인터페이스 안에 기본 구현 코드를 미리 적어 두는 문법입니다. 이미 인터페이스를 쓰고 있는 기존 클래스들을 고장 내지 않고 새 기능을 추가할 때 씁니다." },
      { term: "템플릿 메서드 패턴", desc: "추상클래스가 전체 작업 순서를 꽉 쥐고 고정해 두고, 중간의 세부 단계만 자식 클래스가 구현하게 여는 설계 방식입니다." },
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
      "고민될 땐 먼저 인터페이스로 역할을 정의하세요. 여러 구현체들이 똑같은 상태 변수나 실행 순서를 공유해야 할 때만 추상클래스를 추가하면 됩니다.",
      "인터페이스는 역할별로 작고 가볍게 쪼개세요. 쓸모없는 기능까지 억지로 구현하게 만드는 거대한 인터페이스는 좋은 설계가 아닙니다.",
      "인터페이스의 default 메서드는 기존 코드를 살리면서 기능을 덧붙일 때 쓰는 비상용 도구입니다. 거기에 복잡한 비즈니스 로직을 잔뜩 채우지 마세요.",
    ],
    qa: [
      {
        q: "추상클래스와 인터페이스의 가장 큰 차이는 뭔가요?",
        a: "추상클래스는 상태(필드)와 생성자를 가질 수 있고 한 개만 상속할 수 있어서, 공통 데이터와 작업 흐름을 물려줄 때 씁니다. 반면 인터페이스는 상태(인스턴스 필드)를 가질 수 없고 여러 개를 동시에 구현할 수 있어서, '무엇을 할 수 있는지' 역할을 약속할 때 씁니다.",
      },
    ],
    related: ["상속과 다형성", "SOLID 원칙", "오버로딩 vs 오버라이딩"],
  },

  "캡슐화": {
    summary: "캡슐화는 객체 안의 중요한 데이터를 밖에서 함부로 만지지 못하게 숨기고, 오직 정해진 메서드(버튼)를 통해서만 안전하게 값을 바꾸도록 만드는 원칙입니다.",
    level: "기초",
    tags: ["객체지향", "설계"],
    updated: "2026-12-10",
    analogy:
      "음료수 자판기를 생각해 보세요. 손님은 밖에서 동전 투입구와 음료 버튼(public 메서드)만 누를 수 있고, 안쪽의 돈통과 음료 재고(private 필드)에는 손을 댈 수 없습니다. 만약 자판기 문이 활짝 열려 있으면 돈을 안 내고 음료를 꺼내 가는 일이 벌어지겠죠.",
    why: "모든 데이터를 열어 두거나 값을 무조건 덮어쓰는 setStatus() 같은 메서드를 만들어 두면, '배송이 끝난 주문을 취소 상태로 바꾸는' 말도 안 되는 코드가 프로젝트 어디서든 생길 수 있습니다. 버그가 터졌을 때 도대체 어디서 값을 잘못 바꿨는지 찾느라 밤을 새우게 되죠.",
    flow: [
      { title: "데이터 꽁꽁 숨기기", desc: "객체 안의 상태 변수는 전부 private으로 감춰 밖에서 직접 수정하지 못하게 합니다." },
      { title: "의미 있는 버튼 만들기", desc: "단순한 setStatus() 대신 cancel(), addLine()처럼 업무 뜻이 담긴 메서드를 만듭니다." },
      { title: "버튼 안에서 규칙 검사", desc: "cancel() 메서드가 실행될 때 '이미 배송 중이면 취소 불가'라는 규칙을 스스로 검사하고 막습니다." },
      { title: "리스트 돌려줄 때도 조심", desc: "내부 목록(List)을 밖으로 줄 땐 원본을 주지 말고 수정 못 하는 복사본을 줘서 몰래 수정하는 걸 막습니다." },
    ],
    flowNote:
      "초보자가 가장 많이 실수하는 부분이 getter로 내부 List를 그대로 return lines; 해 주는 것입니다. 그러면 밖에서 order.getLines().clear()를 호출해 주문 상품을 몰래 다 비워 버릴 수 있어요.",
    concepts: [
      { term: "정보 은닉", desc: "내부 데이터와 작동 방식을 밖에서 보거나 만지지 못하게 감추는 것입니다." },
      { term: "불변식 (지켜야 할 규칙)", desc: "'재고는 0 이상이어야 한다', '배송된 주문은 취소할 수 없다'처럼 객체가 평생 어기면 안 되는 규칙입니다." },
      { term: "방어적 복사", desc: "외부에서 리스트를 받거나 밖으로 내보낼 때 원본 대신 복사본을 만들어 줘서 남이 내 데이터를 몰래 바꾸지 못하게 지키는 기법입니다." },
      { term: "Tell, Don't Ask (묻지 말고 시켜라)", desc: "객체에서 값을 꺼내 밖에서 if문으로 계산하지 말고, 객체에게 직접 '이 일 해 줘'라고 시키는 원칙입니다." },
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
      "Lombok(롬복)의 @Data를 붙이면 모든 필드에 값을 마음대로 바꾸는 setter가 자동으로 생깁니다. 핵심 비즈니스 객체에는 @Getter만 쓰고 변경은 전용 메서드로 만드세요.",
      "리스트 같은 컬렉션을 돌려줄 때는 List.copyOf() 등으로 감싸서 밖에서 add나 remove를 못 하게 막으세요.",
      "서비스 클래스에 if문이 너무 많다면, 그 검사 로직을 데이터 주인인 객체 안으로 옮길 수 있는지 고민해 보세요.",
    ],
    qa: [
      {
        q: "귀찮게 왜 캡슐화를 하나요? 그냥 getter/setter 다 열어 두면 편하지 않나요?",
        a: "당장은 편해 보이지만, 프로젝트가 커지면 누구나 객체의 값을 규칙 없이 아무렇게나 바꿀 수 있게 됩니다. 캡슐화를 해 두면 값이 바뀌는 통로가 객체 안의 몇 개 메서드로 딱 모이기 때문에 규칙이 깨질 일이 없고, 나중에 내부 구조를 고쳐도 다른 코드가 망가지지 않습니다.",
      },
    ],
    related: ["접근 제어자", "불변 객체", "클래스와 객체"],
  },

  "불변 객체": {
    summary: "불변 객체는 한 번 태어나면 죽을 때까지 안의 값이 절대 바뀌지 않는 객체입니다. 값이 바뀔 일이 없으니 여러 곳에서 같이 써도 안전하고, 값을 고치고 싶을 때는 바뀐 내용으로 새 객체를 만들어 돌려줍니다.",
    level: "중급",
    tags: ["객체지향", "동시성", "설계"],
    updated: "2026-12-10",
    analogy:
      "한 번 인쇄되어 나온 종이 영수증과 같아요. 금액을 볼펜으로 지우고 고칠 수 없으니 누구에게 복사본을 나눠 줘도 금액이 바뀔 걱정이 없습니다. 금액이 틀렸으면 영수증을 새로 한 장 더 출력하죠. 반면 칠판에 적은 숫자는 지나가던 누군가 몰래 지우고 고칠 수 있습니다.",
    why: "여기저기서 같은 객체를 공유해서 쓰다 보면, 분명 1,000원이었던 값이 갑자기 다른 코드 때문에 0원으로 바뀌어 있는 황당한 버그를 겪게 됩니다. 특히 여러 요청이 동시에 몰리는 서버 환경에서는 불변 객체를 쓰면 복잡한 잠금(동기화) 처리 없이도 데이터가 절대 꼬이지 않아요.",
    flow: [
      { title: "모든 필드 final 고정", desc: "생성자에서 딱 한 번 값을 채우면 두 번 다시 바꿀 수 없게 final로 잠급니다." },
      { title: "변경 메서드 없애기", desc: "setAmount()처럼 안의 값을 고치는 메서드를 아예 만들지 않습니다." },
      { title: "내부 리스트도 잠그기", desc: "만약 필드에 List가 들어 있다면 생성할 때 List.copyOf()로 복제해서 밖에서 내용을 못 바꾸게 막습니다." },
      { title: "바꾸고 싶으면 새 객체 반환", desc: "돈을 더하는 add()를 부르면 내 금액을 고치는 게 아니라 합쳐진 새 Money 객체를 만들어 돌려줍니다." },
    ],
    flowNote:
      "Java 16부터 나온 record 문법을 쓰면 모든 필드가 자동으로 private final이 되어 불변 객체를 아주 짧게 만들 수 있습니다. 단, record 안에 List 같은 가변 객체가 들어 있다면 생성자에서 List.copyOf로 한 번 더 감싸야 완벽한 불변이 됩니다.",
    concepts: [
      { term: "불변 객체 (Immutable Object)", desc: "만들어진 뒤 내부 상태가 절대 변하지 않는 객체입니다. 자바의 String, BigDecimal, LocalDate가 대표적입니다." },
      { term: "값 객체 (Value Object)", desc: "돈(Money)이나 이메일(Email)처럼 '값 자체'가 중요한 객체입니다. 불변으로 만들고 내용물이 같으면 같은 것으로 취급합니다." },
      { term: "새 객체 반환 (with 메서드)", desc: "원본은 가만히 두고 일부 값만 바꾼 복사본을 새로 만들어 돌려주는 방식입니다. 날짜의 plusDays()가 이렇게 동작합니다." },
      { term: "멀티 스레드 안전", desc: "값이 절대 바뀌지 않기 때문에 여러 작업이 동시에 읽어도 값이 망가질 걱정이 없습니다." },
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
      "데이터 전달용 객체(DTO)나 설정값, 금액 같은 값 객체는 record를 써서 처음부터 불변으로 만드세요.",
      "날짜를 다룰 때 옛날 Date 클래스는 값이 바뀔 수 있어 위험합니다. 불변으로 설계된 LocalDate나 Instant를 쓰세요.",
      "'매번 새 객체를 만들면 메모리가 낭비되지 않을까?' 걱정하기 쉬운데, 금방 쓰고 버려지는 작은 객체는 자바가 아주 빠르게 치워 주니(GC) 성능 문제가 생기기 전까진 안심하고 쓰세요.",
      "데이터베이스와 연결되는 JPA 엔티티는 프레임워크 특성상 완전한 불변으로 쓰기 어렵지만, 이 경우에도 setter를 없애고 의미 있는 메서드로만 값을 바꾸는 게 좋습니다.",
    ],
    qa: [
      {
        q: "불변 객체를 쓰면 뭐가 그렇게 좋은가요?",
        a: "누군가 내 데이터를 몰래 바꿔서 생기는 황당한 버그가 사라집니다. 여러 스레드가 동시에 접근해도 잠금 장치 없이 안전하고, HashMap의 키(Key)로 써도 중간에 값이 변해 데이터를 잃어버릴 일이 없어서 코드 전체의 신뢰도가 크게 올라갑니다.",
      },
      {
        q: "자바에서 불변 객체를 만들려면 어떻게 해야 하나요?",
        a: "가장 쉬운 방법은 record를 쓰는 것입니다. 일반 클래스로 만든다면 모든 필드에 private final을 붙이고, setter 메서드를 만들지 않으며, 생성자나 getter에서 리스트 같은 가변 데이터를 List.copyOf 등으로 복사해 보호하면 됩니다.",
      },
    ],
    related: ["record와 sealed", "String과 StringBuilder", "캡슐화", "static과 final"],
  },

  "SOLID 원칙": {
    summary: "SOLID는 나중에 기능을 추가하거나 고칠 때 코드가 와르르 무너지지 않도록 지켜 주는 다섯 가지 객체지향 설계 원칙입니다. 한 줄로 줄이면 '역할마다 클래스를 쪼개고, 구체적인 구현 대신 약속(인터페이스)에 기대어 코딩하라'는 뜻입니다.",
    level: "중급",
    tags: ["객체지향", "설계", "면접"],
    updated: "2026-12-10",
    analogy:
      "레고 블록을 생각해 보세요. 블록 하나는 한 가지 모양 역할만 하고(S: 단일 책임), 새 블록을 끼워 집을 키우되 기존 블록을 칼로 깎지 않으며(O: 개방-폐쇄), 같은 규격 블록이면 빨간색 대신 파란색을 끼워도 딱 맞고(L: 리스코프 치환), 필요한 돌기만 달린 작은 블록을 쓰며(I: 인터페이스 분리), 블록끼리 본드로 붙이지 않고 표준 요철 규격에 맞춰 연결합니다(D: 의존 역전).",
    why: "서비스를 운영하다 보면 '이번엔 토스페이도 추가해 주세요', '알림은 문자 말고 카톡으로 바꿔 주세요' 같은 요청이 끝없이 들어옵니다. SOLID 원칙 없이 코드가 한 덩어리로 뭉쳐 있으면, 작은 기능 하나 바꿀 때마다 수백 줄을 고쳐야 하고 예상치 못한 버그가 터집니다.",
    flow: [
      { title: "S (단일 책임 원칙)", desc: "클래스 하나는 딱 한 가지 역할만 맡습니다. 주문 가격 계산과 이메일 발송을 한 클래스에 우겨넣지 마세요." },
      { title: "O (개방-폐쇄 원칙)", desc: "새 기능을 추가(확장)할 때 기존에 잘 돌아가던 코드를 뜯어고치지 말고(수정 닫힘), 새 클래스만 추가해서 해결합니다." },
      { title: "L (리스코프 치환 원칙)", desc: "부모 자리에 자식 객체를 넣어도 원래 기대한 대로 자연스럽게 동작해야 합니다. 부모 규칙을 깨는 자식을 만들지 마세요." },
      { title: "I (인터페이스 분리 원칙)", desc: "거대한 인터페이스 하나에 모든 기능을 넣지 말고, 각자가 꼭 필요한 기능만 들어 있는 작은 인터페이스로 나눕니다." },
      { title: "D (의존 역전 원칙)", desc: "핵심 주문 로직이 '카카오페이' 같은 구체적인 회사 코드에 직접 매달리지 않고, '결제 수단'이라는 인터페이스에만 의존하게 만듭니다." },
    ],
    flowNote:
      "다섯 가지 원칙은 무조건 다 지켜야 하는 법이 아니라 코드를 편하게 고치기 위한 도구입니다. 앞으로 바뀔 일이 전혀 없는 단순한 코드까지 억지로 인터페이스를 만들고 쪼개면 오히려 파일만 많아져 복잡해지니, 실제로 자주 바뀌는 부분에 적용하세요.",
    concepts: [
      { term: "SRP (단일 책임 원칙)", desc: "Single Responsibility Principle. 클래스가 바뀌어야 하는 이유는 오직 하나뿐이어야 합니다." },
      { term: "OCP (개방-폐쇄 원칙)", desc: "Open-Closed Principle. 다형성을 이용해 기존 코드를 건드리지 않고 새 기능을 덧붙입니다." },
      { term: "LSP (리스코프 치환 원칙)", desc: "Liskov Substitution Principle. 자식 클래스가 부모의 역할을 대신했을 때 황당한 예외가 나거나 엉뚱하게 동작하면 안 됩니다." },
      { term: "ISP (인터페이스 분리 원칙)", desc: "Interface Segregation Principle. 안 쓰는 기능까지 억지로 구현하지 않도록 인터페이스를 작고 알맞게 나눕니다." },
      { term: "DIP (의존 역전 원칙)", desc: "Dependency Inversion Principle. 구체적인 클래스(new KakaoPay()) 대신 인터페이스에 의존하고, 실제 객체는 밖에서 넣어 줍니다." },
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
      "클래스 이름에 Manager, Util, Handler 같은 애매한 단어가 들어가고 코드가 수백 줄이 넘어가면 역할이 너무 많은 것(SRP 위반)일 확률이 높습니다.",
      "새로운 결제 수단이나 등급이 생길 때마다 여러 파일의 if-else나 switch문을 찾아 고치고 있다면 OCP를 적용할 타이밍입니다.",
      "테스트 코드를 짤 때 가짜 객체로 바꾸기 어렵다면 코드 안에서 직접 new로 구체 클래스를 만들어 쓰고 있는 것입니다. DIP를 적용해 밖에서 주입받게 바꾸세요.",
    ],
    qa: [
      {
        q: "면접에서 SOLID 원칙을 물어보면 어떻게 쉽게 설명하나요?",
        a: "변경에 강한 코드를 만들기 위한 5가지 원칙입니다. 한 클래스가 한 가지 일만 하게 하고(SRP), 기존 코드를 안 고치고 기능을 추가할 수 있게 하며(OCP), 자식이 부모 역할을 제대로 대신하고(LSP), 인터페이스를 필요한 만큼 작게 쪼개고(ISP), 구체적인 클래스 대신 추상적인 인터페이스에 의존하게 만드는 것(DIP)이라고 답하면 됩니다.",
      },
      {
        q: "스프링(Spring) 프레임워크는 SOLID랑 무슨 관계가 있나요?",
        a: "스프링 자체가 SOLID를 쉽게 실천하게 해 주는 도구입니다. 우리가 인터페이스로 역할을 정해 두면 스프링이 알맞은 구현 객체를 찾아서 자동으로 끼워 주기(DI: 의존성 주입) 때문에, 주문 코드는 추상 인터페이스에만 의존하고(DIP) 결제 수단이 늘어나도 기존 코드를 고칠 필요가 없어집니다(OCP).",
      },
    ],
    related: ["상속과 다형성", "추상클래스 vs 인터페이스", "캡슐화", "빈 생명주기"],
  },
};
