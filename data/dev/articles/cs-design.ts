import type { Article } from "../types";

/** CS 탭: 설계와 패턴 (디자인 패턴 · 아키텍처 · 코드 품질) */
export const CS_DESIGN_ARTICLES: Record<string, Article> = {
  "싱글톤 패턴": {
    summary: "프로그램 전체에서 객체를 딱 하나만 만들어 두고, 필요한 곳마다 그 하나를 함께 꺼내 쓰는 방법이에요. 설정값이나 번호표 생성기처럼 여러 개가 생기면 오히려 꼬이는 대상을 하나로 관리할 때 씁니다.",
    level: "기초",
    tags: ["디자인 패턴", "생성 패턴"],
    updated: "2026-12-10",
    analogy: "회사 건물에 딱 하나뿐인 대표 안내 데스크예요. 직원이든 손님이든 안내가 필요할 때마다 새 데스크를 만들지 않고 같은 데스크로 찾아가죠. 편리하지만 데스크가 하나뿐이라 안내원이 누군가의 개인 서류를 책상에 올려두면 다음 사람 정보와 뒤섞이는 사고가 날 수 있어요.",
    why: "번호표를 뽑는 기계나 공통 설정처럼 프로그램 안에서 딱 하나만 있어야 하는 게 여러 개 생기면, 같은 번호가 중복으로 나오거나 메모리를 낭비하게 됩니다. 반대로 Spring(자바 웹 프레임워크)에서는 우리가 만든 서비스 객체를 기본적으로 하나만 만들어 공유하기 때문에, 그 안에 사용자별 정보(예: 로그인한 사람 ID)를 저장해 두면 여러 사람의 요청이 동시에 들어올 때 데이터가 뒤섞이는 큰 버그가 터집니다.",
    flow: [
      { title: "밖에서 새로 못 만들게 막기", desc: "다른 코드에서 new(새 객체 만들기)로 마음대로 복제품을 만들지 못하게 생성자를 private(내부 전용)으로 잠급니다." },
      { title: "유일한 객체 보관하기", desc: "클래스 안에 자기 자신을 담는 공용 칸(static)을 하나 만들어 둡니다." },
      { title: "꺼내 쓰는 통로 열기", desc: "getInstance() 같은 정적 메서드를 만들어, 누가 부르든 아까 만든 그 하나만 돌려줍니다." },
      { title: "동시에 불러도 하나만 만들기", desc: "여러 작업(스레드)이 동시에 처음 부르더라도 딱 하나만 만들어지도록 자바가 클래스를 불러올 때 보장하는 방식(Holder)이나 enum을 씁니다." },
    ],
    flowNote: "Spring을 쓸 때는 클래스에 직접 싱글톤 코드를 짜지 않아도, Spring의 DI(의존성 주입: 필요한 객체를 대신 만들어 꽂아 주는 기능) 컨테이너가 알아서 객체를 하나만 만들어 관리해 줍니다. 그래서 테스트할 때 가짜 객체로 바꿔 끼우기도 훨씬 편합니다.",
    concepts: [
      { term: "미리 만들기 (Eager 초기화)", desc: "프로그램이 클래스 파일을 불러오는 순간 바로 하나를 만들어 둡니다. 단순하고 안전하지만 당장 안 쓰는데도 미리 만들어 두는 단점이 있어요." },
      { term: "필요할 때 만들기 (Holder 패턴)", desc: "클래스 안의 작은 보조 클래스(Holder)가 실제로 처음 불릴 때 객체를 만듭니다. 꼭 필요할 때만 만들면서도 여러 작업이 동시에 와도 안전합니다." },
      { term: "열거형 싱글톤 (Enum)", desc: "enum 상수 하나만 선언해 만드는 방법입니다. 가장 간단하면서도 외부에서 억지로 복제하려는 시도까지 막아 줍니다." },
      { term: "상태를 갖지 않기 (Stateless)", desc: "여럿이 같이 쓰는 객체에는 요청마다 달라지는 값(현재 사용자 ID 등)을 저장하지 않는 원칙입니다. 대신 메서드에 파라미터(전달값)로 넘겨 각자 따로 처리해야 안전합니다." },
    ],
    code: [
      {
        file: "Singletons.java",
        lang: "Java 21",
        code: `// 1) Holder 패턴: 지연 초기화 + 스레드 안전 (JVM 클래스 로딩이 보장)
public class IdGenerator {
    private IdGenerator() {}
    private static class Holder {
        static final IdGenerator INSTANCE = new IdGenerator();
    }
    public static IdGenerator getInstance() { return Holder.INSTANCE; }

    private final java.util.concurrent.atomic.AtomicLong seq = new java.util.concurrent.atomic.AtomicLong();
    public long next() { return seq.incrementAndGet(); }   // 공유 상태는 스레드 안전하게
}

// 2) Enum 싱글톤
enum AppConfig {
    INSTANCE;
    private final String region = System.getenv().getOrDefault("REGION", "ap-northeast-2");
    public String region() { return region; }
}

// 3) 실무: Spring 빈(기본 싱글톤). 요청별 값은 필드가 아니라 파라미터로
@org.springframework.stereotype.Service
class OrderService {
    // private Long currentUserId;   // ❌ 모든 요청이 공유해 데이터가 섞인다
    public void place(Long userId, Long productId) { /* 지역 변수로 처리 */ }
}`,
      },
    ],
    points: [
      "Spring을 쓰고 있다면 직접 싱글톤 패턴을 짜지 말고 Spring이 관리하는 객체(빈)로 등록하세요. 나중에 테스트용 가짜 객체로 바꾸기 훨씬 쉽습니다.",
      "여러 요청이 함께 쓰는 싱글톤 객체에는 사용자별·요청별 데이터를 필드에 저장해 두지 마세요. A 손님 주문 정보에 B 손님 정보가 덮어써지는 장애의 주원인입니다.",
      "어디서든 getInstance()로 직접 꺼내 쓰기 시작하면, 이 코드가 누구에게 의존하는지 눈에 안 보여서 나중에 고치거나 테스트하기가 어려워집니다.",
      "두 번 확인하며 잠그는 복잡한 방식(double-checked locking)을 억지로 쓰기보다 Holder 패턴이나 enum을 쓰는 게 훨씬 간단하고 실수도 적습니다.",
    ],
    qa: [
      { q: "싱글톤 패턴의 단점은?", a: "프로그램 어디서든 접근할 수 있는 공용 변수처럼 변해서, 누가 언제 값을 바꿨는지 추적하기 어려워집니다. 또 코드가 특정 싱글톤에 직접 묶여 있어 테스트할 때 가짜 객체로 바꿔 끼우기 힘들고, 안에 데이터를 저장해 두면 여러 요청이 동시에 올 때 값이 꼬입니다." },
      { q: "Spring 빈이 싱글톤인데 동시 요청을 어떻게 처리하나요?", a: "객체 안에 사용자별 데이터를 저장해 두지 않고(무상태 설계) 메서드 안에서 잠깐 쓰는 지역 변수와 전달받은 파라미터만 사용하기 때문입니다. 각 사용자의 요청은 서로 다른 작업 공간(스택)에서 따로 실행되므로 값이 섞이지 않습니다." },
    ],
    related: ["팩토리 패턴", "전략 패턴", "임계 영역과 뮤텍스·세마포어"],
  },

  "전략 패턴": {
    summary: "같은 일을 하지만 상황에 따라 방식만 바뀔 때, 각 방식을 독립된 부품(객체)으로 만들어 두고 필요할 때 갈아 끼워 쓰는 방법이에요. if-else나 switch문이 길게 늘어지는 걸 깔끔하게 막아 줍니다.",
    level: "중급",
    tags: ["디자인 패턴", "행위 패턴"],
    updated: "2026-12-10",
    analogy: "내비게이션의 길 찾기 옵션이에요. \"최단 거리\", \"최소 시간\", \"무료 도로\" 중 원하는 옵션을 고르면 똑같은 \"길 안내 시작\" 버튼을 눌러도 전혀 다른 경로를 계산해 주죠. 나중에 \"전기차 충전소 경유\" 옵션이 새로 생겨도 기존 버튼이나 다른 옵션 코드는 건드릴 필요가 없습니다.",
    why: "결제 수단(카드·카카오페이·계좌이체), 회원 등급별 할인, 알림 발송(이메일·문자·앱 푸시)처럼 종류에 따라 처리 방식이 달라지는 코드는 기능이 늘어날수록 끝없는 if-else 덩어리가 됩니다. 새 방식 하나를 추가하려다 기존 결제 코드까지 건드려서 엉뚱한 버그가 나기도 쉽죠. 전략 패턴을 쓰면 새 방식을 새 클래스로만 추가하면 되어 안전합니다.",
    flow: [
      { title: "공통 규칙 정하기", desc: "모든 방식이 똑같이 따라야 할 껍데기(인터페이스)를 만듭니다. 예: pay(금액)라는 메서드 이름을 하나로 통일합니다." },
      { title: "방식별로 따로 만들기", desc: "카드 결제, 카카오페이 결제처럼 각 방식을 맡는 작은 클래스를 따로 만듭니다." },
      { title: "부품 꽂아 쓰기", desc: "실제로 결제를 진행하는 코드(PaymentService)는 특정 결제 방식 이름을 직접 적지 않고 공통 규칙(인터페이스)만 바라봅니다." },
      { title: "상황에 맞게 골라 실행", desc: "사용자가 고른 결제 수단에 맞는 부품을 목록(Map)에서 바로 꺼내 실행합니다." },
    ],
    flowNote: "자바에서는 전달할 동작이 아주 단순하면 클래스를 여러 개 만들지 않고 람다(이름 없는 짧은 함수)만 넘겨서 전략 패턴처럼 쓸 수도 있습니다. 예를 들어 정렬 기준을 넘기는 Comparator가 대표적이에요.",
    concepts: [
      { term: "컨텍스트 (Context, 사용하는 쪽)", desc: "전략 부품을 받아서 실제로 실행하는 본체입니다. 지금 꽂힌 부품이 카드인지 카카오페이인지 몰라도 똑같이 버튼(pay)만 누릅니다." },
      { term: "전략 (Strategy, 부품 규칙)", desc: "갈아 끼울 수 있는 방식들이 공통으로 따르는 인터페이스(약속)입니다." },
      { term: "개방-폐쇄 원칙 (OCP)", desc: "새로운 기능을 추가(확장)할 때는 열려 있고, 기존에 잘 돌아가는 코드를 고치는 일(수정)에는 닫혀 있어야 한다는 설계 원칙입니다." },
      { term: "상속 대신 조립 (합성)", desc: "부모 클래스를 물려받아 기능을 바꾸는 대신 필요한 부품 객체를 안에 끼워 넣는 방식이라 실행 중에도 부품을 쉽게 바꿀 수 있습니다." },
    ],
    code: [
      {
        file: "PaymentStrategy.java",
        lang: "Java 21 · Spring",
        code: `import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

enum PayMethod { CARD, KAKAO, BANK }

interface PaymentProcessor {
    PayMethod method();
    String pay(long amount);
}

@Component class CardProcessor implements PaymentProcessor {
    public PayMethod method() { return PayMethod.CARD; }
    public String pay(long amount) { return "카드 결제 " + amount; }
}

@Component class KakaoProcessor implements PaymentProcessor {
    public PayMethod method() { return PayMethod.KAKAO; }
    public String pay(long amount) { return "카카오페이 결제 " + amount; }
}

@Service
class PaymentService {
    private final Map<PayMethod, PaymentProcessor> processors;

    // Spring이 모든 구현체를 List로 주입 → 수단별 Map으로 정리
    PaymentService(List<PaymentProcessor> list) {
        this.processors = list.stream()
            .collect(Collectors.toMap(PaymentProcessor::method, Function.identity()));
    }

    String pay(PayMethod method, long amount) {
        PaymentProcessor p = Optional.ofNullable(processors.get(method))
            .orElseThrow(() -> new IllegalArgumentException("지원하지 않는 결제 수단: " + method));
        return p.pay(amount);              // switch 없음. 새 수단은 클래스만 추가
    }
}`,
      },
    ],
    points: [
      "선택지가 2~3개뿐이고 앞으로 늘어날 일이 없다면 억지로 패턴을 쓰지 말고 단순한 if문으로 짜는 게 훨씬 읽기 좋습니다.",
      "Spring에서는 같은 인터페이스를 구현한 클래스들을 List나 Map으로 한꺼번에 주입받아 수단별로 골라 쓰는 방식이 가장 깔끔합니다.",
      "각 방식을 작은 클래스로 쪼개 두면 카드 결제 테스트와 카카오페이 테스트를 서로 독립적으로 짤 수 있어 편합니다.",
      "만약 \"결제 대기 → 결제 완료 → 취소\"처럼 상태가 계속 바뀌고 상태에 따라 행동이 달라져야 한다면 상태(State) 패턴이 더 잘 맞습니다.",
    ],
    qa: [
      { q: "전략 패턴과 템플릿 메서드 패턴의 차이는?", a: "둘 다 바뀌는 부분을 분리하지만 방식이 다릅니다. 템플릿 메서드는 부모 클래스를 상속받아 일부 단계만 덮어쓰는 방식이고, 전략 패턴은 아예 방식 전체를 별도 객체(부품)로 만들어 갈아 끼우는 방식입니다. 전략 패턴이 서로 덜 묶여 있어서 실행 중에 방식을 바꾸기도 훨씬 유리합니다." },
      { q: "전략 패턴을 쓰면 무엇이 좋아지나요?", a: "새로운 결제 수단이나 할인 정책을 추가할 때 기존 코드를 거의 고치지 않아도 되므로 멀쩡히 돌아가던 기존 기능이 망가질 위험이 줄어듭니다. 또 각 방식이 짧게 분리되어 있어 코드를 읽고 테스트하기가 쉬워집니다." },
    ],
    related: ["템플릿 메서드 패턴", "팩토리 패턴", "클린 코드"],
  },

  "팩토리 패턴": {
    summary: "객체를 만드는 복잡한 과정(new)을 사용하는 코드에서 떼어 내어, \"무엇을 어떻게 만들지\" 전담하는 공장(팩토리) 한곳에 모아 두는 방법이에요. 부르는 쪽은 이름만 말하면 완성된 객체를 바로 받아 쓸 수 있습니다.",
    level: "중급",
    tags: ["디자인 패턴", "생성 패턴"],
    updated: "2026-12-10",
    analogy: "카페 카운터에서 \"아이스 라떼 한 잔 주세요\"라고 주문하는 것과 같아요. 손님(사용하는 코드)은 원두를 몇 그램 갈고 우유를 몇 ml 붓고 얼음을 몇 개 넣는지 몰라도, 바리스타(팩토리)가 레시피대로 딱 만들어 건네줍니다. 레시피가 조금 바뀌어도 손님이 주문하는 말은 똑같죠.",
    why: "객체를 만들 때 입력값이 올바른지 검사해야 하거나, 조건에 따라 다른 종류의 객체를 골라 줘야 하거나, 생성자가 여러 개라 뭘 넣어야 할지 헷갈릴 때가 많습니다. 이 코드를 여기저기 복사해 두면 규칙이 바뀔 때마다 모든 곳을 찾아 고쳐야 하죠. 자바 기본 기능인 List.of(), Optional.of(), LocalDate.of()도 모두 팩토리를 써서 의미를 명확히 한 대표 예시입니다.",
    flow: [
      { title: "만드는 코드 숨기기", desc: "밖에서 new를 함부로 부르지 못하게 감추고, 대신 객체를 만들어 주는 전담 메서드나 클래스를 둡니다." },
      { title: "뜻이 드러나는 이름 짓기", desc: "zero(), won(), from()처럼 무엇을 만드는지 이름만 봐도 알 수 있게 짓습니다." },
      { title: "검사하고 골라 만들기", desc: "올바른 값인지 확인하고, 조건(\"email\"인지 \"sms\"인지 등)에 맞는 알맞은 객체를 만들어 돌려줍니다." },
      { title: "결과만 받아 쓰기", desc: "부르는 쪽은 구체적으로 어떤 클래스가 만들어졌는지 몰라도 공통 인터페이스만 보고 사용합니다." },
    ],
    flowNote: "Spring에서는 DI(의존성 주입) 컨테이너가 커다란 공장 역할을 대신 해 줍니다. 그래서 별도 팩토리 클래스를 자주 만들진 않지만, Money.won(1000)처럼 값을 검증하며 객체를 만드는 \"정적 팩토리 메서드\"는 실무에서 아주 많이 씁니다.",
    concepts: [
      { term: "정적 팩토리 메서드", desc: "생성자(new) 대신 static 메서드로 객체를 만드는 방법입니다. 이름을 붙일 수 있고, 자주 쓰는 값은 미리 만들어 재사용(캐싱)할 수도 있습니다." },
      { term: "팩토리 메서드 패턴", desc: "객체를 만드는 메서드 틀만 정해 두고, 실제로 어떤 객체를 만들지는 자식 클래스가 정하도록 넘기는 구조입니다." },
      { term: "추상 팩토리 패턴", desc: "다크 모드의 버튼·체크박스처럼 서로 짝을 맞춰야 하는 객체 세트를 한꺼번에 만들어 주는 공장입니다." },
      { term: "빌더 (Builder) 패턴", desc: "선택해야 할 입력값이 너무 많을 때 .name(...).age(...)처럼 단계별로 조립해 객체를 만드는 방법입니다." },
    ],
    code: [
      {
        file: "Money.java",
        lang: "Java 21",
        code: `import java.math.BigDecimal;

// 정적 팩토리 메서드: 생성 의도를 이름으로 드러내고, 검증을 한곳에 모은다
public final class Money {
    private static final Money ZERO = new Money(BigDecimal.ZERO);   // 자주 쓰는 값은 캐싱
    private final BigDecimal amount;

    private Money(BigDecimal amount) {                              // 생성자는 숨긴다
        if (amount.signum() < 0) throw new IllegalArgumentException("음수 금액");
        this.amount = amount;
    }

    public static Money zero() { return ZERO; }
    public static Money won(long value) { return new Money(BigDecimal.valueOf(value)); }
    public static Money from(String text) { return new Money(new BigDecimal(text.replace(",", ""))); }

    public Money plus(Money other) { return new Money(amount.add(other.amount)); }
    @Override public String toString() { return amount.toPlainString() + "원"; }
}

// 조건에 따라 다른 구현을 돌려주는 팩토리
interface Notifier { void send(String to, String msg); }
class EmailNotifier implements Notifier { public void send(String to, String m) { System.out.println("메일→" + to); } }
class SmsNotifier implements Notifier { public void send(String to, String m) { System.out.println("SMS→" + to); } }

class NotifierFactory {
    static Notifier forChannel(String channel) {
        return switch (channel) {
            case "email" -> new EmailNotifier();
            case "sms" -> new SmsNotifier();
            default -> throw new IllegalArgumentException("알 수 없는 채널: " + channel);
        };
    }
}`,
      },
    ],
    points: [
      "생성자만 봐서는 무슨 값인지 헷갈리거나 같은 타입 입력값이 여러 개라면, from(), won() 같은 정적 팩토리 메서드로 이름을 붙여 주세요.",
      "관례적으로 여러 값을 모을 땐 of, 하나를 변환할 땐 from, 이미 만든 걸 재사용할 수 있을 땐 getInstance, 매번 새로 만들 땐 newInstance라는 이름을 씁니다.",
      "팩토리 한곳에만 switch 분기가 모여 있다면 괜찮지만, 똑같은 분기가 다른 파일 여러 곳에 퍼져 있다면 전략 패턴과 함께 쓰는 게 좋습니다.",
      "입력해야 할 값이 4개 이상이고 선택 항목이 많다면 빌더 패턴(예: Lombok의 @Builder)을 쓰는 편이 실수를 줄여 줍니다.",
    ],
    qa: [
      { q: "생성자 대신 정적 팩토리 메서드를 쓰는 이유는?", a: "생성자는 클래스 이름과 똑같아야 해서 역할을 설명할 수 없지만, 정적 팩토리 메서드는 Money.zero()나 Money.from(\"1,000\")처럼 의도를 이름으로 분명히 드러낼 수 있습니다. 또 0원처럼 자주 쓰는 객체는 매번 새로 만들지 않고 재사용(캐싱)할 수 있고, 값 검증도 한곳에 모을 수 있습니다." },
      { q: "팩토리 메서드 패턴과 추상 팩토리 패턴의 차이는?", a: "팩토리 메서드는 객체 하나를 만드는 일을 자식 클래스에 맡기는 것이고, 추상 팩토리는 서로 어울리는 여러 객체(예: 윈도우용 버튼+창 vs 맥용 버튼+창)를 한 세트로 맞춰서 만들어 주는 점이 다릅니다." },
    ],
    related: ["싱글톤 패턴", "전략 패턴", "템플릿 메서드 패턴"],
  },

  "템플릿 메서드 패턴": {
    summary: "전체 작업 순서는 부모 클래스에 고정해 두고, 단계마다 조금씩 다른 세부 내용만 자식 클래스가 채워 넣도록 만드는 방법이에요. 똑같은 흐름을 여러 번 복사하지 않게 해 줍니다.",
    level: "중급",
    tags: ["디자인 패턴", "행위 패턴"],
    updated: "2026-12-10",
    analogy: "프랜차이즈 가게의 운영 매뉴얼이에요. 본사에서 \"1. 매장 문 열기 → 2. 재료 손질하기 → 3. 영업하기 → 4. 마감 정산하기\" 순서는 딱 정해 놓습니다. 대신 \"2. 재료 손질하기\" 단계는 피자 가게면 도우를 펴고, 치킨 가게면 닭을 튀기며 각 매장이 자기 방식대로 채워 넣는 거죠.",
    why: "파일을 읽고 한 줄씩 변환한 뒤 닫는 작업이나, 데이터베이스(DB)에 연결하고 SQL을 실행한 뒤 연결을 끊는 일은 매번 순서가 똑같습니다. 핵심 한두 줄만 다르고 앞뒤 준비·마무리 코드는 매번 반복되죠. Spring의 JdbcTemplate, TransactionTemplate처럼 이름 뒤에 Template이 붙은 도구들이 바로 이 원리로 반복 코드를 없애 줍니다.",
    flow: [
      { title: "전체 순서 고정하기", desc: "부모 클래스에 전체 흐름 메서드를 만들고, 자식이 순서를 바꾸지 못하게 final(수정 금지)로 잠급니다." },
      { title: "비워 둘 단계 정하기", desc: "종류마다 달라져야 하는 단계는 이름만 정해 둔 추상(abstract) 메서드로 남겨 둡니다." },
      { title: "선택 단계(훅) 두기", desc: "필요할 때만 바꿀 수 있는 선택 단계는 기본 동작을 채워 둔 메서드(훅)로 둡니다." },
      { title: "자식이 빈칸 채우기", desc: "각 자식 클래스는 비어 있는 단계만 자기 방식대로 구현하면 전체 흐름이 완성됩니다." },
    ],
    flowNote: "부모를 상속받아 빈칸을 채우는 방식은 두 클래스가 강하게 묶입니다. 그래서 요즘 자바에서는 상속 대신 \"바뀌는 한 부분만 람다(짧은 함수)로 넘기는\" 템플릿 콜백 방식을 훨씬 더 자주 씁니다.",
    concepts: [
      { term: "템플릿 메서드", desc: "전체 작업 순서를 정해 둔 뼈대 메서드입니다. 자식이 순서를 망가뜨리지 못하게 final로 막습니다." },
      { term: "추상 단계", desc: "자식 클래스가 반드시 직접 채워 넣어야 하는 필수 빈칸입니다." },
      { term: "훅 (Hook, 선택 단계)", desc: "기본 동작이 이미 들어 있어서, 바꾸고 싶은 자식만 골라 덮어쓸 수 있는 선택 빈칸입니다." },
      { term: "할리우드 원칙", desc: "\"먼저 연락하지 마세요, 우리가 부를게요\"라는 뜻으로, 자식이 부모를 부르는 게 아니라 부모의 정해진 흐름이 알아서 자식의 메서드를 호출하는 구조입니다." },
    ],
    code: [
      {
        file: "ReportExporter.java",
        lang: "Java 21",
        code: `import java.util.List;
import java.util.function.Function;

// 1) 상속 방식
abstract class ReportExporter<T> {
    public final String export(List<T> rows) {          // 템플릿 메서드: 순서 고정
        StringBuilder sb = new StringBuilder();
        sb.append(header());
        for (T row : rows) sb.append(formatRow(row)).append('\\n');
        if (includeFooter()) sb.append(footer(rows.size()));
        return sb.toString();
    }
    protected abstract String header();                  // 추상 단계
    protected abstract String formatRow(T row);
    protected boolean includeFooter() { return true; }   // 훅
    protected String footer(int count) { return "총 " + count + "건\\n"; }
}

class CsvOrderExporter extends ReportExporter<String[]> {
    protected String header() { return "id,amount\\n"; }
    protected String formatRow(String[] r) { return String.join(",", r); }
    protected boolean includeFooter() { return false; }
}

// 2) 템플릿 콜백 방식: 바뀌는 부분만 람다로 넘긴다
class Exporter {
    static <T> String export(String header, List<T> rows, Function<T, String> formatter) {
        StringBuilder sb = new StringBuilder(header);
        rows.forEach(r -> sb.append(formatter.apply(r)).append('\\n'));
        return sb.toString();
    }
}`,
      },
    ],
    points: [
      "뼈대 메서드는 꼭 final로 선언해서 자식 클래스가 작업 순서를 멋대로 바꾸지 못하게 막아 주세요.",
      "달라지는 부분이 한두 줄 정도로 짧다면 무겁게 상속 구조를 만들지 말고, 람다 함수를 넘기는 방식(템플릿 콜백)이 훨씬 가볍고 깔끔합니다.",
      "상속이 부모-자식-손자처럼 2단계 이상 깊어지면 코드 흐름을 따라가기 어려워지니 얕게 유지하는 게 좋습니다.",
      "Spring의 JdbcTemplate을 쓸 때도 \"연결·해제 같은 반복은 템플릿이 하고, SQL과 결과 변환만 내가 넘긴다\"라고 생각하면 쉽게 이해됩니다.",
    ],
    qa: [
      { q: "템플릿 메서드 패턴의 단점은?", a: "상속을 쓰기 때문에 자식 클래스가 부모 클래스에 강하게 묶입니다. 부모가 바뀌면 모든 자식이 영향을 받고, 자바는 클래스를 하나만 상속받을 수 있어 다른 클래스를 상속받지 못하는 제약도 생깁니다. 그래서 단순한 경우는 전략 패턴이나 콜백 함수로 대신하는 일이 많습니다." },
      { q: "Spring의 JdbcTemplate은 어떤 패턴인가요?", a: "템플릿 메서드 아이디어를 함수 전달(콜백) 방식으로 발전시킨 템플릿 콜백 패턴입니다. DB 연결 가져오기, 에러 처리, 자원 닫기 같은 반복 작업은 JdbcTemplate이 맡고, 개발자는 실행할 SQL과 결과를 객체로 바꾸는 짧은 함수(RowMapper)만 넘겨주면 됩니다." },
    ],
    related: ["전략 패턴", "팩토리 패턴", "프록시와 데코레이터 패턴"],
  },

  "프록시와 데코레이터 패턴": {
    summary: "두 패턴 모두 진짜 객체와 똑같은 껍데기를 쓴 '대리 객체'로 감싸서, 메서드를 부르기 전후에 원하는 일을 끼워 넣는 방법이에요. 프록시는 접근을 통제하거나 대신 일하는 데(캐시, 권한 검사, 지연 로딩) 쓰고, 데코레이터는 기존 기능 위에 새 기능을 겹겹이 덧붙이는 데(로그, 압축, 버퍼링) 씁니다.",
    level: "심화",
    tags: ["디자인 패턴", "구조 패턴", "Spring"],
    updated: "2026-12-10",
    analogy: "프록시는 바쁜 연예인의 매니저예요. 섭외 전화가 오면 매니저가 먼저 받아서 조건을 따져 보고, 거절할 건 거절하고 꼭 필요한 일만 연예인에게 넘기죠. 데코레이터는 선물 포장이에요. 안에 든 선물은 그대로인데, 포장지를 씌우고 리본을 묶고 메시지 카드를 붙이며 기능을 한 겹씩 더해 나갈 수 있습니다.",
    why: "Spring에서 @Transactional(트랜잭션 자동 처리), @Cacheable(결과 저장해 재사용), @Async(비동기 실행), JPA(자바 DB 도구)의 지연 로딩이 모두 프록시로 돌아갑니다. 실무에서 \"같은 클래스 안의 메서드를 불렀더니 @Transactional이 적용 안 된다\" 같은 흔한 버그도 프록시가 어떻게 가로채는지 알아야 원인을 바로 찾을 수 있습니다.",
    flow: [
      { title: "똑같은 껍데기 쓰기", desc: "대리 객체도 진짜 객체와 같은 인터페이스(사용법)를 가져서, 부르는 쪽은 대리 객체인지 모르고 똑같이 씁니다." },
      { title: "진짜 객체 품기", desc: "대리 객체가 진짜 객체를 자기 안에 보관합니다." },
      { title: "부르기 전 처리", desc: "외부에서 메서드를 호출하면 대리 객체가 먼저 가로채서 캐시 확인, 권한 검사, 트랜잭션 시작 같은 일을 합니다." },
      { title: "진짜에게 넘기기", desc: "필요하면 진짜 객체의 메서드를 부릅니다. 이미 캐시에 답이 있으면 진짜 객체를 아예 안 부를 수도 있습니다." },
      { title: "부른 뒤 마무리", desc: "작업이 끝나면 DB 저장 확정(커밋)이나 실패 시 되돌리기(롤백), 걸린 시간 기록 등을 한 뒤 결과를 돌려줍니다." },
    ],
    flowNote: "Spring은 우리가 만든 서비스 객체 대신 그걸 감싼 프록시 객체를 등록해 둡니다. 그래서 밖에서 호출해야 프록시를 거치며 @Transactional이 켜지고, 객체 안에서 자기 메서드(this.place())를 부르면 프록시를 건너뛰어 작동하지 않게 됩니다.",
    concepts: [
      { term: "프록시 패턴", desc: "진짜 객체에 접근하는 걸 제어합니다. 꼭 필요할 때만 객체를 만들거나(지연 로딩), 권한을 체크하거나, 결과를 미리 저장해 두고 대신 답해 줍니다(캐시)." },
      { term: "데코레이터 패턴", desc: "진짜 객체를 감싸서 새로운 기능을 동적으로 추가합니다. 자바 입출력(I/O)에서 파일 쓰기에 압축과 버퍼링을 겹겹이 씌우는 게 대표적입니다." },
      { term: "JDK 동적 프록시", desc: "인터페이스를 바탕으로 프로그램 실행 중에 자동으로 프록시를 만들어 내는 자바 기본 방식입니다." },
      { term: "CGLIB 프록시", desc: "인터페이스 없이도 클래스를 상속해서 프록시를 만드는 방식입니다. Spring Boot의 기본값이며, 상속이 불가능한 final 클래스나 메서드에는 적용되지 않습니다." },
      { term: "AOP (관점 지향 프로그래밍)", desc: "로깅, 보안, 트랜잭션처럼 여러 기능에 공통으로 들어가는 부가 작업을 핵심 코드에서 떼어 내어 한꺼번에 끼워 넣는 기법입니다. Spring에서는 프록시로 구현합니다." },
    ],
    code: [
      {
        file: "ProxyExamples.java",
        lang: "Java 21",
        code: `import java.io.*;
import java.util.*;
import java.util.zip.GZIPOutputStream;

interface ProductRepository { String findName(long id); }

class DbProductRepository implements ProductRepository {
    public String findName(long id) { return "상품" + id; }   // 느린 DB 조회라고 가정
}

// 캐싱 프록시: 접근을 제어해 필요할 때만 진짜 객체 호출
class CachingProductRepository implements ProductRepository {
    private final ProductRepository target;
    private final Map<Long, String> cache = new HashMap<>();
    CachingProductRepository(ProductRepository target) { this.target = target; }
    public String findName(long id) {
        return cache.computeIfAbsent(id, target::findName);
    }
}

// 데코레이터: Java I/O는 기능을 겹겹이 덧붙인다
class DecoratorDemo {
    static void write(File f, String text) throws IOException {
        try (Writer w = new BufferedWriter(                     // 버퍼링 추가
                 new OutputStreamWriter(                        // 문자 → 바이트
                     new GZIPOutputStream(                      // 압축 추가
                         new FileOutputStream(f)), "UTF-8"))) {
            w.write(text);
        }
    }
}

// Spring 함정: 자기 호출은 프록시를 거치지 않는다
// @Service class OrderService {
//     public void placeAll() { place(); }          // this.place() → @Transactional 무시
//     @Transactional public void place() { ... }
// }`,
      },
    ],
    points: [
      "같은 클래스 내부에서 @Transactional, @Cacheable, @Async가 붙은 다른 메서드를 직접 부르면 프록시를 안 거치므로 동작하지 않습니다. 별도 클래스로 분리해 호출하세요.",
      "Spring Boot의 기본 프록시(CGLIB)는 상속으로 만들어지므로 final 클래스나 final·private 메서드에는 부가 기능이 붙지 않습니다.",
      "JPA에서 연관 데이터를 나중에 가져오는 지연 로딩 객체도 사실 프록시입니다. DB 연결(트랜잭션)이 이미 끝난 뒤에 값을 꺼내려 하면 오류(LazyInitializationException)가 납니다.",
      "프록시와 데코레이터는 코드 모양은 거의 같습니다. \"접근을 막거나 대신 처리하나(프록시)\" vs \"기능을 덧대어 확장하나(데코레이터)\"로 구분하면 쉽습니다.",
    ],
    qa: [
      { q: "@Transactional이 같은 클래스 내부 호출에서 동작하지 않는 이유는?", a: "Spring이 트랜잭션을 켜 주는 코드는 진짜 객체가 아니라 그 밖을 감싼 프록시 객체에 들어 있습니다. 밖에서 부를 때는 프록시를 거쳐서 트랜잭션이 시작되지만, 클래스 안에서 this.method()로 부르면 프록시를 거치지 않고 진짜 객체 자기 자신을 바로 부르기 때문에 트랜잭션 처리가 빠져 버립니다." },
      { q: "프록시 패턴과 데코레이터 패턴의 차이는?", a: "생김새는 거의 같지만 목적이 다릅니다. 프록시는 권한 검사, 캐시 확인, 지연 로딩처럼 대상에 대한 접근을 통제하거나 대신 처리하는 게 목적이고, 데코레이터는 압축·버퍼링·로깅처럼 기존 기능 위에 여러 기능을 레고처럼 겹겹이 덧붙이는 게 목적입니다." },
    ],
    related: ["템플릿 메서드 패턴", "전략 패턴", "옵저버 패턴"],
  },

  "옵저버 패턴": {
    summary: "한 곳에서 어떤 사건(상태 변화)이 일어났을 때, 그 소식을 기다리며 구독해 둔 여러 곳에 자동으로 알림을 보내 각자 할 일을 하게 만드는 방법이에요. 소식을 전하는 쪽은 누가 듣는지 일일이 알 필요가 없습니다.",
    level: "중급",
    tags: ["디자인 패턴", "행위 패턴", "이벤트"],
    updated: "2026-12-10",
    analogy: "유튜브 채널 구독과 알림 설정이에요. 유튜버는 새 영상을 올리기만 하면, 구독 버튼을 눌러 둔 사람들에게 자동으로 알림이 가죠. 유튜버가 구독자 한 명 한 명에게 전화를 돌릴 필요도 없고, 구독자가 늘어나거나 취소해도 유튜버가 영상을 올리는 방법은 똑같습니다.",
    why: "\"회원가입을 완료하면 환영 메일을 보내고, 가입 쿠폰을 주고, 가입 통계를 남긴다\"를 회원가입 함수 하나에 다 넣으면 코드가 끝없이 길어지고, 메일 서버가 느릴 때 회원가입까지 느려집니다. 옵저버 패턴(Spring의 이벤트 기능)으로 나누면 회원가입은 \"가입 완료!\" 소식만 뿌리고 끝내고, 메일·쿠폰·통계는 각자 알아서 처리하게 분리할 수 있습니다.",
    flow: [
      { title: "미리 구독하기", desc: "알림을 받고 싶은 객체(옵저버)들이 소식이 나오는 곳에 자신을 등록합니다." },
      { title: "사건 발생", desc: "중심 객체에서 중요한 일이 일어납니다(예: 회원 가입 완료, 주문 완료)." },
      { title: "일괄 알림 보내기", desc: "중심 객체가 \"방금 이런 일이 생겼어요\"라고 등록된 모든 곳이나 이벤트 통로에 알립니다." },
      { title: "각자 알아서 처리", desc: "알림을 받은 쪽은 각자 맡은 일(메일 발송, 쿠폰 지급)을 진행합니다." },
    ],
    flowNote: "하나의 서버 프로그램 안에서는 Spring 이벤트 기능으로, 여러 서버 사이에서는 Kafka(카프카) 같은 메시지 브로커로 같은 구조를 만듭니다. 중간에 브로커(우체국 같은 중계소)를 두면 발행-구독(Pub/Sub) 모델이라고 부르며, 서로를 전혀 몰라도 통신할 수 있습니다.",
    concepts: [
      { term: "주체 (Subject, 발행자)", desc: "상태를 갖고 있다가 변화가 생기면 알림을 보내는 쪽입니다." },
      { term: "옵저버 (Observer, 구독자)", desc: "알림을 받아서 실제 후속 작업을 처리하는 쪽입니다." },
      { term: "발행-구독 (Pub/Sub)", desc: "보내는 쪽과 받는 쪽 사이에 메시지 브로커(중계소)를 두어, 서로 존재를 전혀 몰라도 이벤트를 주고받게 하는 확장 구조입니다." },
      { term: "@TransactionalEventListener", desc: "DB 작업이 완전히 성공해 저장(커밋)된 뒤에만 이벤트를 처리하도록 해 주는 Spring 기능입니다. 가입이 실패로 되돌려졌는데 환영 메일이 나가는 사고를 막아 줍니다." },
    ],
    code: [
      {
        file: "SignupEvents.java",
        lang: "Java 21 · Spring",
        code: `import org.springframework.context.ApplicationEventPublisher;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.event.TransactionalEventListener;

record MemberJoined(Long memberId, String email) {}

@Service
class MemberService {
    private final ApplicationEventPublisher events;
    MemberService(ApplicationEventPublisher events) { this.events = events; }

    @Transactional
    public Long join(String email) {
        Long id = 1L;                                  // 회원 저장 (생략)
        events.publishEvent(new MemberJoined(id, email)); // 누가 듣는지 모른다
        return id;
    }
}

@Component
class WelcomeMailListener {
    @Async                                             // 메일 발송이 가입 응답을 늦추지 않게
    @TransactionalEventListener                        // 커밋 성공 후에만 실행
    void on(MemberJoined e) { System.out.println("환영 메일 → " + e.email()); }
}

@Component
class CouponListener {
    @TransactionalEventListener
    void on(MemberJoined e) { System.out.println("가입 쿠폰 지급 → " + e.memberId()); }
}`,
      },
    ],
    points: [
      "메일 발송이나 알림처럼 되돌릴 수 없는 외부 작업은 @TransactionalEventListener를 써서 DB 저장이 완전히 성공한 뒤에만 실행되게 하세요.",
      "Spring의 기본 이벤트는 순서대로 기다리며 실행(동기)됩니다. 리스너에서 에러가 나면 원래 작업까지 실패할 수 있으므로, 따로 비동기로 돌릴지(@Async)와 에러 처리를 미리 정해야 합니다.",
      "이벤트를 너무 남발하면 \"이 버튼 눌렀을 때 도대체 어디까지 실행되는 거지?\" 하고 흐름을 추적하기 어려워지니 이름과 파일 위치를 깔끔하게 정리하세요.",
      "메모리 안에서만 도는 이벤트는 서버가 갑자기 꺼지면 사라집니다. 절대 놓치면 안 되는 중요한 작업은 DB에 기록해 두거나 Kafka 같은 메시지 브로커를 써야 합니다.",
    ],
    qa: [
      { q: "옵저버 패턴과 Pub/Sub의 차이는?", a: "옵저버 패턴은 주체가 구독자 목록을 직접 들고 있다가 메서드를 불러 주는 방식입니다. 반면 Pub/Sub은 중간에 이벤트 채널이나 메시지 브로커가 있어서 발행자와 구독자가 서로를 전혀 알지 못하고, 주로 비동기로 다른 서버까지 메시지를 전달할 때 씁니다." },
      { q: "이벤트 기반으로 바꾸면 어떤 장단점이 있나요?", a: "핵심 로직과 부가 작업이 분리되어 새 기능을 붙이기 아주 쉬워집니다. 하지만 코드 흐름이 한눈에 안 보여서 디버깅하기 까다롭고, 비동기로 돌릴 경우 순서가 뒤바뀌거나 실패했을 때 다시 시도하는 처리까지 신경 써야 합니다." },
    ],
    related: ["동기 vs 비동기", "전략 패턴", "헥사고날 아키텍처"],
  },

  "레이어드 아키텍처": {
    summary: "프로그램의 코드를 역할에 따라 위에서 아래로 몇 개의 층(계층)으로 나누고, 위층이 아래층에만 일을 시키도록 정리한 가장 기본적인 설계 구조예요. 보통 웹 요청 처리(Controller), 업무 흐름(Service), 데이터 저장(Repository) 층으로 나눕니다.",
    level: "기초",
    tags: ["아키텍처", "Spring"],
    updated: "2026-12-10",
    analogy: "식당의 홀, 주방, 식자재 창고로 나누어 일하는 것과 같아요. 홀 직원(Controller)은 손님 주문을 받아 주방에 넘기고, 요리사(Service)는 레시피 규칙에 맞춰 요리하며, 창고 담당(Repository)이 재료를 꺼내 줍니다. 손님이 직접 창고에 들어가지 않고 홀 직원이 프라이팬을 잡지 않으니 역할이 깔끔하게 나뉘죠.",
    why: "대부분의 Spring 웹 프로젝트가 이 구조로 시작합니다. 각 층에 무슨 코드를 넣고 무엇을 빼야 할지 기준이 없으면, 요청을 받는 컨트롤러 안에 복잡한 계산이 뒤섞이거나 DB 저장 코드가 웹 요청 객체에 묶여서 나중에 화면만 바꾸려 해도 전체를 뜯어고쳐야 하는 지저분한 코드가 됩니다.",
    flow: [
      { title: "표현 계층 (Controller)", desc: "사용자의 HTTP(웹) 요청을 받아 입력값이 맞는지 확인하고, 전달용 객체(DTO)로 정리해 서비스에 넘긴 뒤 응답을 돌려줍니다." },
      { title: "응용·서비스 계층 (Service)", desc: "\"주문하기\" 같은 하나의 업무 순서와 DB 트랜잭션(한 묶음 처리)을 관리합니다." },
      { title: "도메인 계층 (Domain)", desc: "상품 재고를 깎거나 주문 상태를 바꾸는 등 핵심 규칙을 담은 객체들입니다." },
      { title: "영속성 계층 (Repository)", desc: "DB에 데이터를 저장하거나 꺼내 오는 기술적인 일을 맡습니다." },
    ],
    flowNote: "화살표(의존 방향)는 항상 위에서 아래로만 내려가야 합니다. 아래층인 Repository가 위층인 Controller의 요청 객체를 가져다 쓰기 시작하면 층을 나눈 의미가 무너집니다.",
    concepts: [
      { term: "관심사 분리", desc: "입출력 처리, 업무 규칙, DB 저장처럼 성격이 다른 일을 섞지 않고 각자 전담 구역에만 두는 원칙입니다." },
      { term: "DTO (데이터 전달 객체)", desc: "계층 사이를 오갈 때 필요한 값만 담아 옮기는 상자입니다. DB 테이블과 연결된 엔티티를 API 응답으로 그대로 내보내지 않으려고 씁니다." },
      { term: "트랜잭션 경계", desc: "중간에 에러가 나면 전부 되돌려야 하는 작업 묶음의 시작과 끝으로, 보통 서비스 메서드 단위에 @Transactional을 붙입니다." },
      { term: "엄격한 계층 vs 느슨한 계층", desc: "바로 한 칸 아래층만 부를 수 있게 막으면 엄격한 계층, 필요하면 한 칸 건너뛰어 아래층을 부를 수 있게 허용하면 느슨한 계층입니다." },
    ],
    code: [
      {
        file: "OrderLayers.java",
        lang: "Java 21 · Spring",
        code: `// Presentation: HTTP 관심사만
@RestController
@RequestMapping("/orders")
class OrderController {
    private final OrderService service;
    OrderController(OrderService service) { this.service = service; }

    @PostMapping
    OrderResponse create(@Valid @RequestBody CreateOrderRequest req) {
        Long id = service.place(req.memberId(), req.productId(), req.quantity());
        return new OrderResponse(id);
    }
}

// Application: 유스케이스 흐름 + 트랜잭션
@Service
class OrderService {
    private final OrderRepository orders;
    private final ProductRepository products;
    OrderService(OrderRepository o, ProductRepository p) { this.orders = o; this.products = p; }

    @Transactional
    public Long place(Long memberId, Long productId, int qty) {
        Product product = products.findById(productId).orElseThrow();
        product.decreaseStock(qty);                    // 규칙은 도메인 객체 안에
        return orders.save(Order.create(memberId, product, qty)).getId();
    }
}

// Domain: 비즈니스 규칙
@Entity
class Product {
    @Id Long id;
    int stock;
    void decreaseStock(int qty) {
        if (qty > stock) throw new IllegalStateException("재고 부족");
        stock -= qty;
    }
}

// Infrastructure
interface OrderRepository extends JpaRepository<Order, Long> {}
interface ProductRepository extends JpaRepository<Product, Long> {}

record CreateOrderRequest(@NotNull Long memberId, @NotNull Long productId, @Min(1) int quantity) {}
record OrderResponse(Long id) {}`,
      },
    ],
    points: [
      "컨트롤러는 최대한 가볍게 유지하고, 진짜 업무 규칙은 서비스나 도메인 객체에 두세요.",
      "서비스 계층에는 HttpServletRequest 같은 웹 전용 도구를 들이지 마세요. 그래야 웹이 아닌 배치 작업이나 메시지 처리에서도 서비스 코드를 그대로 재사용할 수 있습니다.",
      "DB와 연결된 엔티티 객체를 API 응답으로 직접 내보내지 마세요. 내부 정보가 새어 나가거나 불필요한 DB 조회가 추가로 터지는 원인이 됩니다.",
      "서비스 파일 하나가 수천 줄로 비대해지면 업무 기능별로 쪼개거나 규칙을 도메인 객체 안으로 옮겨 주세요.",
    ],
    qa: [
      { q: "레이어드 아키텍처의 단점은?", a: "서비스 계층이 DB 저장 도구(Repository, JPA)에 바로 기대어 있어서 핵심 업무 코드가 특정 DB 기술에 묶이기 쉽다는 점입니다. 또 모든 코드를 서비스에 몰아넣다 보면 서비스만 뚱뚱해지는 경향이 있어, 이를 보완하려고 헥사고날·클린 아키텍처가 나왔습니다." },
      { q: "비즈니스 로직은 서비스와 엔티티 중 어디에 두나요?", a: "\"재고가 부족하면 안 된다\"처럼 객체 하나가 지켜야 할 자기 규칙은 엔티티 안에 두고, 여러 엔티티를 불러와 순서대로 조율하고 저장하는 전체 흐름은 서비스에 두는 것이 깔끔합니다." },
    ],
    related: ["헥사고날 아키텍처", "DDD 기초", "클린 코드"],
  },

  "헥사고날 아키텍처": {
    summary: "가장 중요한 핵심 업무 로직(도메인)을 한가운데에 순수하게 두고, 웹·DB·외부 API 같은 기술 요소는 바깥쪽에 어댑터로 떼어 내어 연결하는 설계 구조예요. 흔히 '포트와 어댑터(Port & Adapter)' 구조라고도 부릅니다.",
    level: "심화",
    tags: ["아키텍처", "설계"],
    updated: "2026-12-10",
    analogy: "노트북이나 가전제품의 충전 단자와 어댑터예요. 노트북(핵심 로직)은 USB-C라는 표준 단자(포트)만 맞추면 됩니다. 전기가 벽 콘센트에서 오든 보조배터리에서 오든 태양광 발전기에서 오든 상관없고, 해외에 나가 콘센트 모양이 달라지면 바깥의 변환 어댑터만 바꿔 끼우면 되죠.",
    why: "서비스가 커지면 DB를 바꾸거나, 결제 회사를 교체하거나, 웹 요청 외에 메시지 큐로도 같은 주문 기능을 실행해야 할 때가 옵니다. 핵심 업무 코드가 DB나 웹 기술에 직접 얽혀 있으면 하나를 바꿀 때 핵심 코드까지 다 고쳐야 하죠. 반대로 핵심 로직을 가운데 고립시키면 DB나 웹 서버를 띄우지 않고도 핵심 규칙만 순식간에 테스트할 수 있어 개발과 유지보수가 훨씬 편해집니다.",
    flow: [
      { title: "핵심 로직 순수하게 두기", desc: "가장 안쪽의 도메인·업무 규칙에는 웹이나 DB 기술 코드를 섞지 않습니다." },
      { title: "들어오는 문(인바운드 포트) 열기", desc: "바깥에서 \"주문하기\" 같은 기능을 부를 때 사용할 인터페이스(약속)를 정합니다." },
      { title: "나가는 문(아웃바운드 포트) 정하기", desc: "핵심 로직이 밖에서 데이터를 가져오거나 저장할 때 쓸 인터페이스를 정합니다." },
      { title: "바깥 어댑터 붙이기", desc: "웹 컨트롤러(들어오는 어댑터)가 들어오는 문을 부르고, JPA나 외부 API 클라이언트(나가는 어댑터)가 나가는 문 약속을 실제로 구현합니다." },
      { title: "Spring으로 연결하기", desc: "프로그램이 뜰 때 Spring DI(의존성 주입)가 인터페이스와 실제 어댑터 구현체를 자동으로 짝지어 줍니다." },
    ],
    flowNote: "핵심 원리는 '의존성 역전(DIP)'입니다. 일반 레이어드 구조에서는 서비스가 DB 기술을 직접 가리키지만, 헥사고날에서는 핵심 서비스가 정해 둔 문(포트)에 바깥의 DB 어댑터가 맞춰 들어가므로 의존 화살표가 항상 바깥에서 안쪽으로 향합니다.",
    concepts: [
      { term: "포트 (Port)", desc: "안쪽 핵심 로직이 바깥과 소통하기 위해 열어 둔 인터페이스(콘센트 규격)입니다. 요청을 받는 인바운드 포트와 밖으로 요청하는 아웃바운드 포트가 있습니다." },
      { term: "어댑터 (Adapter)", desc: "포트를 실제 기술(웹 컨트롤러, JPA, 외부 HTTP 통신 등)로 연결해 주는 변환 부품입니다." },
      { term: "의존성 역전 원칙 (DIP)", desc: "중요한 핵심 로직이 세부 기술(DB, 웹)에 휘둘리지 않고, 반대로 세부 기술이 핵심 로직이 정한 인터페이스에 맞추도록 설계하는 원칙입니다." },
      { term: "클린 아키텍처", desc: "헥사고날과 같은 철학을 양파 껍질 같은 동심원(엔티티 → 유스케이스 → 어댑터 → 프레임워크)으로 표현한 구조입니다." },
    ],
    code: [
      {
        file: "hexagonal/",
        lang: "Java 21 · Spring",
        code: `// ── application/port/in
public interface PlaceOrderUseCase {
    Long place(Long productId, int qty);
}

// ── application/port/out
public interface LoadProductPort { Product load(Long productId); }
public interface SaveOrderPort { Long save(Order order); }

// ── application/service: 포트에만 의존 (JPA, 웹을 모른다)
@Service
class PlaceOrderService implements PlaceOrderUseCase {
    private final LoadProductPort loadProduct;
    private final SaveOrderPort saveOrder;
    PlaceOrderService(LoadProductPort l, SaveOrderPort s) { this.loadProduct = l; this.saveOrder = s; }

    @Transactional
    public Long place(Long productId, int qty) {
        Product p = loadProduct.load(productId);
        p.decreaseStock(qty);
        return saveOrder.save(Order.of(p, qty));
    }
}

// ── adapter/in/web
@RestController
class OrderWebAdapter {
    private final PlaceOrderUseCase useCase;
    OrderWebAdapter(PlaceOrderUseCase useCase) { this.useCase = useCase; }
    @PostMapping("/orders") Long create(@RequestBody OrderReq r) { return useCase.place(r.productId(), r.qty()); }
}

// ── adapter/out/persistence: 아웃바운드 포트를 JPA로 구현
@Component
class ProductPersistenceAdapter implements LoadProductPort {
    private final ProductJpaRepository repo;
    ProductPersistenceAdapter(ProductJpaRepository repo) { this.repo = repo; }
    public Product load(Long id) { return repo.findById(id).map(ProductEntity::toDomain).orElseThrow(); }
}

// 테스트: 포트를 가짜로 바꾸면 DB 없이 유스케이스 검증 가능
// new PlaceOrderService(id -> new Product(id, 10), order -> 1L).place(1L, 3);`,
      },
    ],
    points: [
      "단순한 게시판(CRUD: 생성·조회·수정·삭제)처럼 규칙이 거의 없는 작은 프로젝트에 쓰면 파일만 많아져 오히려 불편합니다. 업무 규칙이 복잡하고 오래 키울 서비스에 잘 맞습니다.",
      "핵심 도메인 모델과 DB 저장용 JPA 엔티티를 완전히 분리하면 코드는 깨끗해지지만 서로 값을 옮겨 담는 변환 코드가 늘어납니다. 팀 규모와 상황에 맞게 타협하는 것도 방법입니다.",
      "adapter/in, adapter/out, application/port처럼 폴더 규칙을 정하고, ArchUnit 같은 검사 도구로 안쪽 코드가 바깥쪽을 잘못 불러오지 않게 막아 두면 구조가 오래 유지됩니다.",
      "외부 결제사나 메일 발송 연동은 아웃바운드 포트로 감싸 두면 나중에 회사를 바꾸거나 가짜 객체로 테스트하기가 매우 쉬워집니다.",
    ],
    qa: [
      { q: "레이어드 아키텍처와 헥사고날 아키텍처의 가장 큰 차이는?", a: "코드가 서로 바라보는 방향입니다. 레이어드는 위에서 아래(서비스 → DB)로 의존하기 때문에 핵심 로직이 DB 기술에 얽매이기 쉽습니다. 반면 헥사고날은 핵심 로직이 필요한 문(포트)만 정의해 두고 DB나 웹 같은 외부 기술이 거기에 맞춰 구현하므로, 모든 의존이 바깥에서 안쪽(핵심)으로 향합니다." },
      { q: "헥사고날 아키텍처의 단점은?", a: "포트 인터페이스와 데이터를 옮겨 담는 변환 코드가 많아져서 초기 개발 속도가 느려지고 코드량이 늘어납니다. 단순한 CRUD에서는 얻는 이득보다 복잡도가 커질 수 있어 업무 복잡도와 서비스 수명을 보고 도입을 결정합니다." },
    ],
    related: ["레이어드 아키텍처", "DDD 기초", "테스트 주도 개발(TDD)"],
  },

  "DDD 기초": {
    summary: "DDD(도메인 주도 설계)는 복잡한 현실의 비즈니스 업무 규칙을 가장 중심에 놓고, 기획자·현업 담당자와 개발자가 똑같은 용어를 쓰며 소프트웨어의 구조와 코드를 짜는 설계 방법이에요.",
    level: "심화",
    tags: ["아키텍처", "설계", "도메인"],
    updated: "2026-12-10",
    analogy: "같은 \"상품\"이라도 부서마다 보는 모습이 달라요. 마케팅팀에게는 사진과 홍보 문구가 중요하고, 물류팀에게는 무게와 창고 위치가 중요하고, 정산팀에게는 원가와 수수료가 중요하죠. 이걸 하나의 거대한 Product 파일에 다 우겨 넣으면 모두가 쓰기 힘들어집니다. 각 부서의 경계(컨텍스트)마다 자기 업무에 딱 맞는 \"상품\"을 따로 정의해서 쓰는 게 DDD의 출발점이에요.",
    why: "서비스가 커질수록 기획서에서는 \"주문 취소\"라고 부르는데 코드에는 updateStatus(3)처럼 적혀 있어 서로 말이 안 통하거나, \"배송이 시작된 주문은 취소할 수 없다\"는 규칙이 여기저기 흩어져 구멍이 뚫리는 일이 생깁니다. DDD는 이런 업무 규칙을 관련 객체 안에 단단히 모으고, 시스템 경계를 깔끔하게 나눠 큰 서비스도 꼬이지 않게 키워 갈 수 있게 해 줍니다.",
    flow: [
      { title: "업무 제대로 이해하기", desc: "현업 전문가와 이야기하며 실제 서비스에서 어떤 일이 일어나고 어떤 규칙을 지켜야 하는지 정리합니다." },
      { title: "공통 언어(유비쿼터스 언어) 맞추기", desc: "회의할 때 쓰는 말, 문서의 용어, 코드의 클래스·메서드 이름을 전부 똑같은 단어로 통일합니다." },
      { title: "경계(바운디드 컨텍스트) 나누기", desc: "같은 단어가 하나의 뜻으로만 쓰이는 영역별로 시스템을 쪼갭니다(예: 주문, 결제, 배송, 정산)." },
      { title: "영역 안 모델링하기", desc: "각 영역 안에서 고유 번호를 가진 대상(엔티티), 값 그 자체(값 객체), 함께 묶어 관리할 덩어리(애그리거트)로 규칙을 코드에 담습니다." },
      { title: "영역끼리 느슨하게 소통하기", desc: "다른 영역의 데이터는 직접 건드리지 않고 API 호출이나 이벤트(\"주문 완료됨\")로만 소식을 주고받습니다." },
    ],
    flowNote: "DDD에서 진짜 중요한 건 기술적인 클래스 문법보다 '공통 언어'와 '경계 나누기'입니다. 경계 고민 없이 엔티티·값 객체 문법만 따라 하면 코드만 복잡해지기 쉽습니다.",
    concepts: [
      { term: "엔티티 (Entity)", desc: "고유한 ID(식별자)가 있어서 이름이나 상태가 바뀌어도 여전히 같은 대상으로 구분되는 객체입니다(예: 회원, 주문)." },
      { term: "값 객체 (Value Object)", desc: "ID 없이 들어 있는 값 자체로 같고 다름을 판단하며, 한 번 만들면 값이 안 바뀌는(불변) 객체입니다(예: 1,000원, 주소, 기간)." },
      { term: "애그리거트 (Aggregate)", desc: "주문과 주문 상세 목록처럼 항상 함께 규칙을 지켜야 해서 한 덩어리로 묶어 관리하는 객체 그룹입니다. 대표 객체(루트)를 통해서만 수정해야 안전합니다." },
      { term: "바운디드 컨텍스트 (Bounded Context)", desc: "특정 용어와 규칙이 일관되게 통하는 분명한 경계입니다. 나중에 마이크로서비스를 나눌 때도 좋은 기준이 됩니다." },
      { term: "도메인 이벤트", desc: "\"주문이 접수됐다\"처럼 업무상 중요한 일이 벌어졌음을 알리는 기록입니다. 다른 영역과 연결할 때 씁니다." },
    ],
    code: [
      {
        file: "Order.java",
        lang: "Java 21",
        code: `import java.util.*;

// 값 객체: 불변, 값으로 비교, 자기 검증
record Money(long amount) {
    Money {
        if (amount < 0) throw new IllegalArgumentException("금액은 음수일 수 없다");
    }
    Money plus(Money o) { return new Money(amount + o.amount); }
    Money times(int n) { return new Money(amount * n); }
}

record OrderLine(Long productId, Money price, int quantity) {
    Money total() { return price.times(quantity); }
}

enum OrderStatus { PLACED, PAID, SHIPPED, CANCELED }

// 애그리거트 루트: 주문 라인은 Order를 통해서만 바꾼다
class Order {
    private final Long id;
    private final List<OrderLine> lines = new ArrayList<>();
    private OrderStatus status = OrderStatus.PLACED;

    Order(Long id) { this.id = id; }

    void addLine(Long productId, Money price, int qty) {
        if (status != OrderStatus.PLACED) throw new IllegalStateException("결제 후에는 상품을 추가할 수 없다");
        lines.add(new OrderLine(productId, price, qty));
    }

    void cancel() {                                     // 업무 용어 그대로 메서드 이름
        if (status == OrderStatus.SHIPPED) throw new IllegalStateException("배송 후 취소 불가");
        status = OrderStatus.CANCELED;
    }

    Money totalAmount() {
        return lines.stream().map(OrderLine::total).reduce(new Money(0), Money::plus);
    }

    List<OrderLine> lines() { return List.copyOf(lines); }  // 외부 수정 차단
}`,
      },
    ],
    points: [
      "order.setStatus(CANCELED)처럼 단순 값 변경 메서드 대신 order.cancel()처럼 실제 업무 의미가 드러나는 이름으로 메서드를 만드세요.",
      "함께 묶는 덩어리(애그리거트)는 최대한 작게 유지하고, 다른 덩어리는 객체 통째로 들고 있지 말고 ID만 참조하면 관리가 훨씬 단순해집니다.",
      "금액, 이메일, 날짜 범위 같은 값은 단순 숫자나 문자열(long, String)로 두지 말고 Money 같은 값 객체로 감싸 두면 음수 금액 같은 실수를 미리 막을 수 있습니다.",
      "단순한 화면 위주의 기능에까지 억지로 DDD를 적용할 필요는 없습니다. 규칙이 까다롭고 자주 바뀌는 핵심 업무 영역에 집중해 쓰는 것이 효과적입니다.",
    ],
    qa: [
      { q: "엔티티와 값 객체의 차이는?", a: "\"바뀌어도 같은 것인가?\"로 생각하면 쉽습니다. 회원은 이름이나 주소를 바꿔도 회원 번호(ID)가 같으면 같은 회원이므로 엔티티입니다. 반면 돈 1,000원은 어느 1,000원이든 똑같고, 금액을 바꾸고 싶으면 2,000원이라는 새 값을 쓰면 되므로 값 객체입니다." },
      { q: "애그리거트를 나누는 기준은?", a: "두 데이터가 동시에 맞지 않으면 큰일이 나는지 보면 됩니다. 예를 들어 주문 총액과 주문 상품 목록은 하나의 주문 처리 안에서 반드시 일치해야 하므로 한 덩어리로 묶습니다. 반대로 주문과 회원 포인트 적립은 잠깐 시차가 있어도 된다면 따로 떼어 내어 이벤트로 처리하는 편이 좋습니다." },
    ],
    related: ["헥사고날 아키텍처", "레이어드 아키텍처", "클린 코드"],
  },

  "클린 코드": {
    summary: "지금 당장 나만 알아보는 코드가 아니라, 동료나 몇 달 뒤의 내가 다시 읽었을 때도 무슨 뜻인지 바로 이해하고 안전하게 고칠 수 있는 읽기 좋은 코드예요.",
    level: "기초",
    tags: ["코드 품질", "리팩터링"],
    updated: "2026-12-10",
    analogy: "칼은 칼꽂이에, 소금·설탕은 이름표를 붙여 제자리에 정리해 둔 주방이에요. 처음 온 요리사도 도구가 어디 있는지 한눈에 찾고 실수 없이 요리할 수 있죠. 반대로 아무 데나 쌓아 둔 주방은 처음 어지른 사람 외에는 아무도 손대기 어렵습니다.",
    why: "코드는 처음 작성할 때보다 나중에 읽고 고치는 시간이 훨씬 많습니다. 이름만 봐서는 무슨 일인지 알 수 없고 if문이 다섯 겹씩 겹쳐 있는 코드는 작은 수정 하나 하다가도 버그를 만들기 딱 좋습니다. 특히 요즘처럼 AI가 코드를 빠르게 만들어 줄 때도, 그 코드가 괜찮은지 읽고 판단하려면 깔끔한 코드의 기준을 알고 있어야 합니다.",
    flow: [
      { title: "뜻이 통하는 이름 짓기", desc: "d 대신 elapsedDays, chk() 대신 isRefundable()처럼 이름만 읽어도 무슨 역할인지 바로 알게 적습니다." },
      { title: "한 함수에 한 일만 담기", desc: "함수가 길어지거나 if문이 깊어지면, 안 되는 조건은 앞부분에서 바로 끝내 버리고(조기 반환) 의미 있는 단위로 함수를 쪼갭니다." },
      { title: "똑같은 규칙 한곳에 모으기", desc: "같은 계산이나 규칙이 여러 파일에 복사되어 있다면 하나로 합칩니다. 단, 우연히 비슷해 보일 뿐 성격이 다른 코드까지 억지로 합치진 않습니다." },
      { title: "값을 바꾸는 일 숨기지 않기", desc: "계산만 해서 결과를 주는 함수인지, 실제로 데이터를 수정하는 함수인지 이름만 보고도 구분되게 만듭니다." },
      { title: "테스트로 안전망 깔기", desc: "코드를 예쁘게 고치기(리팩터링) 전후에 테스트를 돌려 기능이 그대로 잘 도는지 확인합니다." },
    ],
    flowNote: "클린 코드는 무조건 외워야 하는 딱딱한 법칙이 아니라 \"읽는 사람의 머리를 덜 쓰게 해 준다\"는 배려입니다. 혼자만의 취향보다 팀 전체가 맞추기로 한 일관된 스타일이 더 중요합니다.",
    concepts: [
      { term: "의도를 드러내는 이름", desc: "주석으로 구구절절 설명하지 않아도 변수명과 함수명 자체로 무슨 뜻인지 읽히는 이름입니다." },
      { term: "단일 책임 원칙 (SRP)", desc: "클래스나 함수 하나가 맡는 역할(나중에 고쳐야 할 이유)은 한 가지뿐이어야 한다는 원칙입니다." },
      { term: "조기 반환 (Guard Clause)", desc: "예외 상황이나 안 되는 조건을 함수 맨 앞에서 먼저 return으로 끝내 버려, 겹겹이 쌓인 if문을 평평하게 펴는 기법입니다." },
      { term: "매직 넘버 없애기", desc: "코드 한가운데에 설명 없이 7이나 2 같은 숫자를 덜렁 써 두지 않고 REFUND_PERIOD나 OrderStatus.PAID처럼 이름 있는 상수로 바꾸는 것입니다." },
      { term: "보이스카우트 규칙", desc: "코드를 건드릴 일이 생겼을 때, 처음 봤을 때보다 조금이라도 더 깨끗하게 정리해 두고 나오는 습관입니다." },
    ],
    code: [
      {
        file: "RefundPolicy.java",
        lang: "Java 21",
        code: `import java.time.*;

// Before: 이름이 의미를 숨기고, 중첩이 깊고, 매직 넘버가 있다
class Before {
    boolean chk(Order o) {
        if (o != null) {
            if (o.getStatus() == 2) {
                if (Duration.between(o.getPaidAt(), LocalDateTime.now()).toDays() <= 7) {
                    return true;
                }
            }
        }
        return false;
    }
}

// After: 이름이 의도를, 조기 반환이 흐름을, 상수가 규칙을 설명한다
class RefundPolicy {
    private static final Duration REFUND_PERIOD = Duration.ofDays(7);
    private final Clock clock;                        // 시간 의존성 주입 → 테스트 가능

    RefundPolicy(Clock clock) { this.clock = clock; }

    boolean isRefundable(Order order) {
        if (order == null) return false;
        if (order.getStatus() != OrderStatus.PAID) return false;
        return isWithinRefundPeriod(order.getPaidAt());
    }

    private boolean isWithinRefundPeriod(LocalDateTime paidAt) {
        LocalDateTime deadline = paidAt.plus(REFUND_PERIOD);
        return !LocalDateTime.now(clock).isAfter(deadline);
    }
}`,
      },
    ],
    points: [
      "함수가 하는 일을 설명할 때 \"이것도 하고, 그리고 저것도 한다\"처럼 '그리고'가 들어간다면 함수를 쪼갤 때라는 신호입니다.",
      "주석은 코드가 \"무엇을 하는지\" 적기보다 \"왜 이렇게 짰는지(특수한 이유)\"를 남길 때 쓰는 게 좋습니다.",
      "process(order, true)처럼 true/false를 넘기면 코드를 읽을 때 저 true가 무슨 뜻인지 헷갈립니다. 메서드를 둘로 나누거나 뜻을 담은 이름으로 바꾸세요.",
      "현재 시각(Clock)이나 랜덤값처럼 실행할 때마다 달라지는 요소는 밖에서 넣어 주도록 만들면 테스트하기가 훨씬 쉬워집니다.",
    ],
    qa: [
      { q: "좋은 코드의 기준은 무엇이라고 생각하나요?", a: "다른 개발자가 읽었을 때 금방 이해하고, 수정해도 다른 곳이 망가지지 않을 거라고 안심할 수 있는 코드입니다. 이름으로 의도가 잘 드러나고, 함수가 한 가지 일만 하며, 테스트로 동작이 뒷받침되는 코드가 좋은 코드라고 생각합니다." },
      { q: "중복은 항상 제거해야 하나요?", a: "꼭 그렇지는 않습니다. 같은 업무 규칙이라 앞으로도 함께 바뀔 코드는 하나로 모아야 하지만, 지금 우연히 모양만 비슷할 뿐 나중에 각자 다르게 바뀔 코드까지 합쳐 버리면 오히려 if문이 늘어나 더 복잡해집니다. 어설프게 합치기보다 약간의 중복을 두는 게 나을 때도 있습니다." },
    ],
    related: ["테스트 주도 개발(TDD)", "전략 패턴", "레이어드 아키텍처"],
  },

  "테스트 주도 개발(TDD)": {
    summary: "기능을 만들기 전에 먼저 '이 기능이 제대로 동작하는지 확인하는 테스트 코드'를 작성해 실패를 확인하고(Red), 그 테스트를 통과할 만큼만 코드를 짠 뒤(Green), 코드를 깔끔하게 다듬는(Refactor) 과정을 짧게 반복하는 개발 방법이에요.",
    level: "중급",
    tags: ["코드 품질", "테스트"],
    updated: "2026-12-10",
    analogy: "요리 경연 대회나 시험 공부할 때 채점 기준표를 먼저 만들어 두는 것과 같아요. \"단짠 비율이 맞고 속까지 다 익어야 합격\"이라는 테스트를 먼저 정해 두면 무엇을 만들어야 할지 헷갈리지 않고, 나중에 조리 도구나 순서를 바꿔 보더라도(리팩터링) 여전히 합격 기준을 통과하는지 바로 확인해 볼 수 있죠.",
    why: "기능을 다 짠 뒤에 테스트를 쓰려고 하면 구조가 이미 꼬여 있어서 테스트하기 어렵거나, 일정이 바빠서 아예 건너뛰게 됩니다. TDD는 처음부터 테스트하기 좋은 작은 단위로 코드를 짜게 이끌어 주고, 나중에 코드를 고치더라도 기존 기능이 망가지지 않았다는 든든한 안전망을 만들어 줍니다.",
    flow: [
      { title: "Red (실패하는 테스트 쓰기)", desc: "내가 만들 기능의 동작 하나를 테스트 코드로 먼저 적습니다. 아직 실제 코드가 없으니 실행하면 당연히 실패합니다." },
      { title: "Green (통과만 시키기)", desc: "방금 짠 테스트가 초록불(통과)이 되도록 가장 단순한 코드를 빠르게 작성합니다. 이때는 코드가 투박해도 괜찮습니다." },
      { title: "Refactor (깔끔하게 다듬기)", desc: "테스트가 계속 통과하는지 지켜보면서, 중복을 없애고 이름을 고치며 코드를 예쁘게 정리합니다." },
      { title: "짧게 반복하기", desc: "8자 미만인 경우, 특수문자가 없는 경우, null인 경우처럼 다음 조건을 하나씩 추가하며 몇 분 단위로 이 주기를 반복합니다." },
    ],
    flowNote: "첫 단계(Red)에서는 테스트가 실제로 실패하는 걸 눈으로 꼭 확인해야 합니다. 처음부터 통과해 버리는 테스트는 내가 실수로 아무것도 검사하지 않게 짠 빈 테스트일 수 있습니다.",
    concepts: [
      { term: "Red-Green-Refactor", desc: "테스트 실패 확인 → 최소 구현으로 통과 → 코드 정리로 이어지는 TDD의 핵심 3단계 주기입니다." },
      { term: "Given-When-Then", desc: "어떤 조건이 주어졌을 때(Given), 무엇을 실행하면(When), 이런 결과가 나와야 한다(Then)는 순서로 읽기 쉽게 테스트를 짜는 틀입니다." },
      { term: "테스트 더블 (가짜 객체)", desc: "테스트할 때 실제 DB나 외부 결제 서버 대신 쓰는 대역 객체입니다. 정해진 답만 돌려주는 Stub, 호출됐는지 확인하는 Mock, 간단히 흉내 낸 Fake 등이 있습니다." },
      { term: "테스트 피라미드", desc: "실행이 빠른 단위 테스트(메서드 하나 검증)를 가장 많이 두고, 여러 부품을 묶은 통합 테스트는 중간만큼, 화면부터 DB까지 전체를 돌리는 E2E(종단 간) 테스트는 꼭 필요한 것만 적게 두는 전략입니다." },
    ],
    code: [
      {
        file: "PasswordPolicyTest.java",
        lang: "Java 21 · JUnit 5",
        code: `import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.ValueSource;
import static org.assertj.core.api.Assertions.assertThat;

// 1) Red: 요구사항을 테스트로 먼저 쓴다 (PasswordPolicy는 아직 없다)
class PasswordPolicyTest {
    PasswordPolicy policy = new PasswordPolicy();

    @Test
    void 영문_숫자_특수문자를_포함한_8자_이상은_유효하다() {
        assertThat(policy.isValid("abcd123!")).isTrue();
    }

    @ParameterizedTest
    @ValueSource(strings = {"abc12!", "abcdefgh!", "abcd1234", ""})
    void 조건을_하나라도_어기면_유효하지_않다(String pw) {
        assertThat(policy.isValid(pw)).isFalse();
    }

    @Test
    void null은_유효하지_않다() {
        assertThat(policy.isValid(null)).isFalse();
    }
}

// 2) Green → 3) Refactor 후의 구현
class PasswordPolicy {
    private static final int MIN_LENGTH = 8;

    boolean isValid(String pw) {
        if (pw == null || pw.length() < MIN_LENGTH) return false;
        return pw.chars().anyMatch(Character::isLetter)
            && pw.chars().anyMatch(Character::isDigit)
            && pw.chars().anyMatch(c -> !Character.isLetterOrDigit(c));
    }
}`,
      },
    ],
    points: [
      "운영 중에 버그가 발견됐다면 무작정 코드부터 고치지 말고, 먼저 그 버그를 재현해 실패하는 테스트를 하나 추가한 뒤 고치세요. 같은 버그가 다시 살아나는 걸 막아 줍니다.",
      "테스트 코드를 짜려고 했는데 너무 복잡하고 준비할 게 많다면 \"지금 코드 구조가 너무 무겁게 묶여 있다\"는 신호입니다. 시간이나 외부 통신은 밖에서 넣어 주도록 구조를 가볍게 나누세요.",
      "private 메서드가 몇 번 불렸는지 같은 내부 구현을 검사하기보다, 입력을 넣었을 때 밖으로 나오는 최종 결과를 검증해야 나중에 코드를 리팩터링해도 테스트가 깨지지 않습니다.",
      "화면 디자인이나 단순 연결 코드까지 모두 TDD로 짤 필요는 없습니다. 가격 계산, 할인 조건, 비밀번호 규칙처럼 실수하면 치명적인 핵심 규칙에서 효과가 가장 큽니다.",
    ],
    qa: [
      { q: "TDD의 장점과 단점은?", a: "장점은 테스트하기 좋은 깔끔한 구조가 자연스럽게 나오고, 테스트 코드 자체가 기능 설명서 역할을 하며, 코드를 고칠 때 안전망이 생긴다는 점입니다. 단점은 처음에 손이 느리게 느껴질 수 있고, 기획이 수시로 바뀌는 초기 탐색 단계나 화면(UI) 작업에서는 테스트를 계속 고쳐야 해서 비용이 커질 수 있습니다." },
      { q: "Mock을 많이 쓰면 어떤 문제가 생기나요?", a: "테스트가 실제 결과가 아니라 \"내부에서 어떤 메서드를 몇 번 불렀는지\"에 너무 얽매이게 되어, 로직을 조금만 다듬어도 테스트가 자꾸 깨집니다. 또 가짜 객체는 개발자가 상상한 대로만 움직이기 때문에, 테스트는 다 통과했는데 실제 서비스에서는 실패하는 일이 생길 수 있어 외부 시스템 경계에만 최소한으로 쓰는 게 좋습니다." },
    ],
    related: ["클린 코드", "헥사고날 아키텍처", "전략 패턴"],
  },
};
