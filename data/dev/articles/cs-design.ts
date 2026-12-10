import type { Article } from "../types";

/** CS 탭: 설계와 패턴 (디자인 패턴 · 아키텍처 · 코드 품질) */
export const CS_DESIGN_ARTICLES: Record<string, Article> = {
  "싱글톤 패턴": {
    summary: "싱글톤 패턴은 클래스의 인스턴스가 애플리케이션 전체에서 딱 하나만 만들어지도록 보장하고, 어디서든 그 인스턴스에 접근할 수 있게 하는 패턴이다. 설정, 커넥션 풀처럼 공유 자원에 쓰지만, 전역 상태와 테스트 어려움이라는 부작용이 있어 실무에서는 DI 컨테이너가 관리하는 싱글톤을 쓰는 것이 일반적이다.",
    level: "기초",
    tags: ["디자인 패턴", "생성 패턴"],
    updated: "2026-12-10",
    analogy: "회사에 하나뿐인 대표 전화번호다. 누가 걸든 같은 안내 데스크로 연결된다. 편리하지만 데스크 하나가 바쁘거나 잘못된 안내를 하면 회사 전체가 영향을 받는다.",
    why: "Spring 빈은 기본이 싱글톤이다. 그래서 빈에 요청별 상태를 필드로 두면 동시 요청끼리 데이터가 섞이는 사고가 난다. 싱글톤의 장점과 위험을 알아야 이런 버그를 피하고, 직접 싱글톤을 만들지 말아야 하는 이유도 설명할 수 있다.",
    flow: [
      { title: "생성자 숨기기", desc: "생성자를 private으로 막아 외부에서 new로 만들 수 없게 한다." },
      { title: "유일한 인스턴스 보관", desc: "클래스 안에 static 필드로 인스턴스 하나를 둔다." },
      { title: "접근 메서드 제공", desc: "getInstance() 같은 정적 메서드로 그 인스턴스를 돌려준다." },
      { title: "스레드 안전 보장", desc: "여러 스레드가 동시에 처음 호출해도 하나만 만들어지게 한다. 클래스 로딩이나 enum을 이용하는 방법이 가장 안전하다." },
    ],
    flowNote: "Spring의 싱글톤은 \"컨테이너 안에서 하나\"라는 뜻이고 클래스 자체가 싱글톤 패턴으로 구현된 것은 아니다. 그래서 테스트에서 가짜 객체로 바꾸기 쉽다.",
    concepts: [
      { term: "Eager 초기화", desc: "클래스 로딩 시점에 바로 만든다. 단순하고 스레드 안전하지만 쓰지 않아도 생성된다." },
      { term: "Holder 패턴", desc: "내부 정적 클래스가 처음 참조될 때 인스턴스를 만든다. 지연 초기화와 스레드 안전을 함께 얻는다." },
      { term: "Enum 싱글톤", desc: "enum 원소 하나로 만든다. 직렬화와 리플렉션 공격에도 안전하다(Effective Java 권장)." },
      { term: "무상태 (Stateless)", desc: "요청마다 달라지는 값을 필드에 두지 않는 것. 공유 인스턴스가 안전하려면 필수다." },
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
      "Spring을 쓴다면 직접 싱글톤을 만들지 말고 빈으로 등록한다. 테스트와 교체가 쉬워진다.",
      "싱글톤 빈에 요청·사용자별 상태를 필드로 두지 않는다. 동시성 버그의 대표 원인이다.",
      "전역 접근(getInstance)이 많아지면 의존 관계가 코드에 숨어 테스트가 어려워진다.",
      "더블 체크 락킹을 직접 구현하려면 volatile이 필요하다. Holder나 enum이 더 간단하고 안전하다.",
    ],
    qa: [
      { q: "싱글톤 패턴의 단점은?", a: "전역 상태라 어디서 바뀌는지 추적하기 어렵고, 의존성이 숨어 테스트에서 가짜 객체로 바꾸기 어렵습니다. 멀티스레드에서 상태를 가지면 동시성 문제가 생기고, 클래스 간 결합도가 높아집니다." },
      { q: "Spring 빈이 싱글톤인데 동시 요청을 어떻게 처리하나요?", a: "빈이 상태를 갖지 않도록(무상태) 설계하기 때문입니다. 요청별 데이터는 메서드 파라미터와 지역 변수로 다루고, 각 요청 스레드는 자기 스택에서 실행되므로 서로 섞이지 않습니다." },
    ],
    related: ["팩토리 패턴", "전략 패턴", "임계 영역과 뮤텍스·세마포어"],
  },

  "전략 패턴": {
    summary: "전략 패턴은 같은 목적을 이루는 여러 알고리즘(전략)을 각각 클래스로 분리하고, 공통 인터페이스로 갈아 끼울 수 있게 하는 패턴이다. if-else나 switch로 분기하던 로직을 객체로 바꿔, 새 방식이 추가돼도 기존 코드를 고치지 않아도 된다.",
    level: "중급",
    tags: ["디자인 패턴", "행위 패턴"],
    updated: "2026-12-10",
    analogy: "내비게이션의 경로 옵션이다. \"최단 거리\", \"최소 시간\", \"무료 도로\" 중 하나를 고르면 같은 \"길 찾기\" 버튼이 다르게 동작한다. 새 옵션 \"전기차 충전소 경유\"를 추가해도 버튼은 그대로다.",
    why: "결제 수단별 처리, 회원 등급별 할인, 알림 채널(메일·SMS·푸시)별 발송처럼 \"종류에 따라 다르게\"가 들어간 코드는 시간이 지나면 거대한 switch문이 된다. 전략 패턴은 이를 OCP(개방-폐쇄 원칙)에 맞게 정리하는 가장 실용적인 패턴이며, Spring에서는 빈 주입과 결합해 아주 자주 쓴다.",
    flow: [
      { title: "인터페이스 정의", desc: "전략들이 공통으로 가질 메서드를 인터페이스로 만든다. 예: DiscountPolicy.discount(price)." },
      { title: "전략 구현", desc: "방식마다 구현 클래스를 만든다. 예: VipDiscount, CouponDiscount." },
      { title: "컨텍스트에 주입", desc: "사용하는 쪽은 구체 클래스가 아니라 인터페이스에 의존하고, 생성자나 메서드로 전략을 받는다." },
      { title: "실행 시 선택", desc: "조건에 맞는 전략을 Map이나 팩토리에서 골라 실행한다." },
    ],
    flowNote: "Java에서는 람다도 전략이다. Comparator가 대표적인 전략 패턴이며, 전략이 단순하면 클래스 대신 람다로 충분하다.",
    concepts: [
      { term: "Context", desc: "전략을 사용하는 쪽. 어떤 전략인지 몰라도 인터페이스로 호출한다." },
      { term: "Strategy", desc: "교체 가능한 알고리즘의 공통 인터페이스." },
      { term: "OCP", desc: "확장에는 열려 있고 수정에는 닫혀 있어야 한다는 원칙. 새 전략 추가가 기존 코드 수정 없이 가능하다." },
      { term: "합성 vs 상속", desc: "전략 패턴은 상속 대신 합성(필드로 들고 있기)으로 행동을 바꾼다. 실행 중에도 교체할 수 있다." },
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
      "분기가 2~3개이고 늘어날 일이 없으면 단순한 if문이 낫다. 분기가 늘어나거나 각 분기 로직이 커질 때 도입한다.",
      "Spring에서는 List나 Map<String, 인터페이스>로 모든 구현 빈을 주입받아 선택하는 방식이 깔끔하다.",
      "전략마다 단위 테스트를 따로 작성할 수 있어 테스트가 쉬워진다.",
      "상태에 따라 행동이 바뀌고 상태 전이까지 관리해야 한다면 상태(State) 패턴을 고려한다.",
    ],
    qa: [
      { q: "전략 패턴과 템플릿 메서드 패턴의 차이는?", a: "둘 다 알고리즘의 일부를 바꿀 수 있게 하지만, 템플릿 메서드는 상속으로 하위 클래스가 단계를 재정의하고, 전략은 합성으로 알고리즘 전체를 객체로 갈아 끼웁니다. 전략이 결합도가 낮고 실행 중 교체가 가능합니다." },
      { q: "전략 패턴을 쓰면 무엇이 좋아지나요?", a: "새 방식을 추가할 때 기존 코드를 고치지 않아 회귀 버그 위험이 줄고, 각 전략을 독립적으로 테스트할 수 있으며, 거대한 조건문이 사라져 읽기 쉬워집니다." },
    ],
    related: ["템플릿 메서드 패턴", "팩토리 패턴", "클린 코드"],
  },

  "팩토리 패턴": {
    summary: "팩토리 패턴은 객체를 만드는 코드를 사용하는 코드에서 분리해, \"무엇을 어떻게 만들지\"를 한곳(팩토리)에 모으는 패턴이다. 정적 팩토리 메서드, 팩토리 메서드 패턴, 추상 팩토리 패턴으로 나뉘며, 생성 로직이 복잡하거나 조건에 따라 다른 구현을 돌려줘야 할 때 쓴다.",
    level: "중급",
    tags: ["디자인 패턴", "생성 패턴"],
    updated: "2026-12-10",
    analogy: "카페에서 \"아이스 라떼 하나\"라고 주문하면 바리스타(팩토리)가 컵 크기, 얼음 양, 우유 종류를 알아서 정해 만들어 준다. 손님은 만드는 과정을 몰라도 된다. 레시피가 바뀌어도 손님 주문 방식은 그대로다.",
    why: "List.of(), Optional.of(), LocalDate.of(), Executors.newFixedThreadPool()처럼 Java 표준 라이브러리 곳곳에 팩토리가 있다. 생성자보다 의미가 분명하고, 캐싱이나 하위 타입 반환이 가능해서 실무 코드와 라이브러리 설계에 자주 쓴다.",
    flow: [
      { title: "생성 책임 분리", desc: "new 호출을 팩토리 메서드나 팩토리 클래스 안으로 옮긴다." },
      { title: "의미 있는 이름", desc: "of, from, valueOf, create처럼 생성 의도를 드러내는 이름을 붙인다." },
      { title: "구현 선택", desc: "입력값이나 설정에 따라 적절한 구현 클래스를 골라 인터페이스 타입으로 반환한다." },
      { title: "사용", desc: "호출하는 쪽은 인터페이스만 알고, 구체 클래스가 바뀌어도 영향을 받지 않는다." },
    ],
    flowNote: "Spring을 쓰면 DI 컨테이너가 거대한 팩토리 역할을 한다. 그래서 직접 팩토리 클래스를 만들 일은 줄었지만, 도메인 객체 생성(정적 팩토리 메서드)에서는 여전히 매우 유용하다.",
    concepts: [
      { term: "정적 팩토리 메서드", desc: "생성자 대신 static 메서드로 객체를 만든다. 이름을 붙일 수 있고, 캐싱과 하위 타입 반환이 가능하다." },
      { term: "팩토리 메서드 패턴", desc: "객체 생성 메서드를 추상화하고, 어떤 객체를 만들지는 하위 클래스가 결정하게 한다." },
      { term: "추상 팩토리 패턴", desc: "서로 관련된 객체 묶음(예: 다크 테마의 버튼·체크박스)을 일관되게 만드는 인터페이스." },
      { term: "빌더 패턴", desc: "선택 인자가 많은 객체를 단계적으로 만드는 생성 패턴. 팩토리와 함께 자주 쓰인다." },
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
      "생성자 인자의 의미가 헷갈리거나 같은 타입 인자가 여러 개면 정적 팩토리 메서드로 이름을 붙인다.",
      "관례적인 이름: of(여러 값), from(하나를 변환), valueOf, getInstance(캐싱 가능), newInstance(매번 새로).",
      "팩토리 안의 switch는 한곳에만 있으면 괜찮다. 같은 분기가 여러 곳에 퍼지면 전략 패턴과 함께 쓴다.",
      "선택 인자가 4개 이상이면 빌더 패턴(Lombok @Builder 등)을 고려한다.",
    ],
    qa: [
      { q: "생성자 대신 정적 팩토리 메서드를 쓰는 이유는?", a: "이름으로 의도를 표현할 수 있고, 호출할 때마다 새 객체를 만들 필요가 없어 캐싱이 가능하며, 반환 타입의 하위 타입을 돌려줄 수 있어 구현을 숨길 수 있습니다. 입력 검증도 한곳에 모을 수 있습니다." },
      { q: "팩토리 메서드 패턴과 추상 팩토리 패턴의 차이는?", a: "팩토리 메서드는 객체 하나의 생성을 하위 클래스에 맡기고, 추상 팩토리는 서로 관련된 여러 객체를 한 세트로 만드는 인터페이스를 제공합니다." },
    ],
    related: ["싱글톤 패턴", "전략 패턴", "템플릿 메서드 패턴"],
  },

  "템플릿 메서드 패턴": {
    summary: "템플릿 메서드 패턴은 알고리즘의 전체 순서(뼈대)는 상위 클래스에 고정하고, 단계별 세부 구현만 하위 클래스가 채우도록 하는 패턴이다. 공통 흐름의 중복을 없애고, 바뀌는 부분만 골라 확장할 수 있다.",
    level: "중급",
    tags: ["디자인 패턴", "행위 패턴"],
    updated: "2026-12-10",
    analogy: "프랜차이즈 매장 운영 매뉴얼이다. \"문 열기 → 재료 준비 → 영업 → 정산 → 문 닫기\" 순서는 본사가 정해 두고, \"재료 준비\" 단계는 피자 매장과 치킨 매장이 각자 방식으로 채운다.",
    why: "Spring의 JdbcTemplate, RestTemplate, TransactionTemplate 같은 \"~Template\" 클래스가 이 아이디어에서 이름을 따왔다. 연결 열기·닫기, 예외 처리, 트랜잭션 같은 반복 코드를 템플릿이 맡고 개발자는 핵심 로직만 넘긴다. 배치 작업, 파일 파서, 외부 연동 처리에서도 자주 쓴다.",
    flow: [
      { title: "뼈대 정의", desc: "상위 클래스에 전체 순서를 담은 템플릿 메서드를 만들고 final로 막는다." },
      { title: "단계 추상화", desc: "바뀌는 단계는 abstract 메서드로 선언한다." },
      { title: "훅 제공", desc: "필요할 때만 재정의하는 선택 단계는 기본 구현이 있는 훅 메서드로 둔다." },
      { title: "하위 클래스 구현", desc: "각 하위 클래스가 추상 단계를 구현한다. 순서는 건드리지 않는다." },
    ],
    flowNote: "상속은 결합도가 높다. Java 8 이후에는 바뀌는 부분을 람다(콜백)로 넘기는 \"템플릿 콜백\" 방식이 더 흔하다. JdbcTemplate의 RowMapper가 그 예다.",
    concepts: [
      { term: "템플릿 메서드", desc: "알고리즘 순서를 정의한 메서드. 하위 클래스가 순서를 바꾸지 못하게 final로 둔다." },
      { term: "추상 단계", desc: "하위 클래스가 반드시 구현해야 하는 단계." },
      { term: "훅 (Hook)", desc: "기본 동작이 있고 필요할 때만 재정의하는 선택 단계." },
      { term: "할리우드 원칙", desc: "\"우리가 연락할 테니 먼저 연락하지 마세요.\" 상위 클래스가 하위 클래스를 호출하는 제어의 역전 구조." },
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
      "템플릿 메서드는 final로 선언해 하위 클래스가 순서를 깨지 못하게 한다.",
      "단계가 하나뿐이거나 구현이 짧으면 상속보다 람다를 넘기는 템플릿 콜백이 가볍다.",
      "상속 계층이 깊어지면 흐름을 따라가기 어렵다. 2단계 이상 상속은 피한다.",
      "Spring의 JdbcTemplate, TransactionTemplate을 쓸 때 \"반복은 템플릿이, 핵심은 콜백이\"라는 구조를 떠올리면 이해가 쉽다.",
    ],
    qa: [
      { q: "템플릿 메서드 패턴의 단점은?", a: "상속을 쓰므로 하위 클래스가 상위 클래스에 강하게 묶이고, 상위 클래스 변경이 모든 하위 클래스에 영향을 줍니다. 또 Java는 단일 상속이라 다른 클래스를 상속할 수 없게 됩니다. 그래서 전략 패턴이나 콜백으로 대체하는 경우가 많습니다." },
      { q: "Spring의 JdbcTemplate은 어떤 패턴인가요?", a: "템플릿 콜백 패턴입니다. 커넥션 획득, PreparedStatement 생성, 예외 변환, 자원 해제는 템플릿이 처리하고, SQL과 결과 매핑(RowMapper)만 콜백으로 받습니다." },
    ],
    related: ["전략 패턴", "팩토리 패턴", "프록시와 데코레이터 패턴"],
  },

  "프록시와 데코레이터 패턴": {
    summary: "프록시와 데코레이터는 둘 다 진짜 객체와 같은 인터페이스를 가진 대리 객체로 감싸서 호출을 가로채는 패턴이다. 프록시는 접근 제어(지연 로딩, 권한, 캐시, 트랜잭션)가 목적이고, 데코레이터는 기능을 덧붙이는(로깅, 압축, 암호화) 것이 목적이다.",
    level: "심화",
    tags: ["디자인 패턴", "구조 패턴", "Spring"],
    updated: "2026-12-10",
    analogy: "프록시는 연예인의 매니저다. 섭외 전화를 먼저 받아 일정과 조건을 확인하고 필요할 때만 연예인에게 전달한다. 데코레이터는 선물 포장이다. 상자 안 물건은 그대로인데 포장지, 리본, 카드를 한 겹씩 더할 수 있다.",
    why: "Spring의 @Transactional, @Cacheable, @Async, Spring Security 메서드 보안, JPA 지연 로딩이 모두 프록시로 동작한다. \"같은 클래스 안에서 호출하면 @Transactional이 안 먹는다\", \"LazyInitializationException\" 같은 실무 문제는 프록시 원리를 알아야 해결할 수 있다.",
    flow: [
      { title: "공통 인터페이스", desc: "진짜 객체와 대리 객체가 같은 인터페이스(또는 같은 클래스 타입)를 가진다." },
      { title: "감싸기", desc: "대리 객체가 진짜 객체를 필드로 가진다. 사용하는 쪽은 대리 객체를 진짜처럼 쓴다." },
      { title: "전처리", desc: "호출을 받으면 먼저 트랜잭션 시작, 권한 확인, 캐시 조회, 로그 기록 등을 한다." },
      { title: "위임", desc: "필요하면 진짜 객체의 메서드를 호출한다. 캐시 히트면 호출을 생략할 수도 있다." },
      { title: "후처리", desc: "커밋·롤백, 결과 캐싱, 실행 시간 기록 등을 하고 결과를 돌려준다." },
    ],
    flowNote: "Spring은 빈을 등록할 때 실제 객체 대신 프록시를 컨테이너에 넣는다. 그래서 외부에서 호출해야 프록시를 거치고, 객체 내부에서 this.method()로 부르면 프록시를 건너뛴다.",
    concepts: [
      { term: "프록시 패턴", desc: "대상 객체에 대한 접근을 제어한다. 지연 로딩(가상 프록시), 원격 호출, 보호, 캐싱 프록시 등이 있다." },
      { term: "데코레이터 패턴", desc: "객체를 감싸 기능을 동적으로 추가한다. 여러 겹으로 쌓을 수 있다. Java I/O 스트림이 대표적이다." },
      { term: "JDK 동적 프록시", desc: "인터페이스 기반으로 실행 중에 프록시를 만든다." },
      { term: "CGLIB 프록시", desc: "클래스를 상속해 프록시를 만든다. Spring Boot의 기본 방식이며 final 클래스·메서드는 프록시할 수 없다." },
      { term: "AOP", desc: "로깅, 트랜잭션처럼 여러 곳에 걸친 관심사를 분리하는 방법. Spring AOP는 프록시로 구현된다." },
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
      "같은 클래스 안에서 @Transactional, @Cacheable, @Async 메서드를 호출하면 적용되지 않는다. 다른 빈으로 분리한다.",
      "CGLIB 프록시는 상속을 쓰므로 final 클래스나 final·private 메서드에는 부가 기능이 적용되지 않는다.",
      "JPA 지연 로딩 엔티티는 프록시다. 트랜잭션이 끝난 뒤 접근하면 LazyInitializationException이 난다.",
      "프록시와 데코레이터는 구조가 거의 같다. 구분 기준은 의도(접근 제어 vs 기능 추가)다.",
    ],
    qa: [
      { q: "@Transactional이 같은 클래스 내부 호출에서 동작하지 않는 이유는?", a: "Spring은 빈을 프록시로 감싸 외부 호출을 가로채 트랜잭션을 시작합니다. 내부에서 this.method()로 호출하면 프록시가 아닌 실제 객체의 메서드를 직접 부르므로 트랜잭션 처리가 끼어들 틈이 없습니다." },
      { q: "프록시 패턴과 데코레이터 패턴의 차이는?", a: "구조는 같지만 목적이 다릅니다. 프록시는 대상에 대한 접근을 제어(지연 생성, 권한, 캐시)하고, 데코레이터는 대상에 새 기능을 덧붙이며 여러 겹으로 조합하는 데 초점이 있습니다." },
    ],
    related: ["템플릿 메서드 패턴", "전략 패턴", "옵저버 패턴"],
  },

  "옵저버 패턴": {
    summary: "옵저버 패턴은 한 객체(주체)의 상태가 바뀌면 그 객체를 구독하는 여러 객체(옵저버)에게 자동으로 알리는 패턴이다. 알리는 쪽은 누가 듣는지 몰라도 되므로, 이벤트를 발행하는 코드와 반응하는 코드를 느슨하게 연결할 수 있다.",
    level: "중급",
    tags: ["디자인 패턴", "행위 패턴", "이벤트"],
    updated: "2026-12-10",
    analogy: "유튜브 채널 구독이다. 크리에이터는 영상을 올리기만 하고, 알림은 구독자 모두에게 자동으로 간다. 크리에이터는 구독자가 누구인지, 몇 명인지 신경 쓰지 않는다. 구독과 취소도 구독자 마음대로다.",
    why: "\"회원 가입하면 환영 메일 발송, 쿠폰 지급, 통계 기록\"을 가입 서비스 안에 다 넣으면 가입 로직이 점점 비대해진다. 옵저버 패턴(Spring의 ApplicationEvent)으로 분리하면 가입 서비스는 이벤트만 발행하고 후속 작업은 각자 처리한다. Kafka 같은 메시지 브로커, 프런트엔드의 이벤트 리스너, 리액티브 스트림도 같은 아이디어다.",
    flow: [
      { title: "구독 등록", desc: "옵저버가 주체에 자신을 등록한다(addListener, subscribe)." },
      { title: "상태 변화", desc: "주체에서 의미 있는 일이 일어난다. 예: 주문 완료." },
      { title: "알림", desc: "주체가 등록된 모든 옵저버의 메서드를 호출하거나 이벤트를 발행한다." },
      { title: "각자 처리", desc: "옵저버들이 받은 이벤트로 각자 할 일을 한다. 주체는 결과를 기다리지 않을 수도 있다." },
    ],
    flowNote: "같은 JVM 안에서는 Spring 이벤트로, 서비스 사이에서는 Kafka 같은 메시지 브로커로 같은 구조를 만든다. 후자는 발행-구독(Pub/Sub)이라 부르며 중간에 브로커가 있어 결합도가 더 낮다.",
    concepts: [
      { term: "Subject (주체)", desc: "상태를 가지고 옵저버 목록을 관리하며 변화를 알리는 객체." },
      { term: "Observer (관찰자)", desc: "알림을 받아 반응하는 객체. 공통 인터페이스로 호출된다." },
      { term: "Pub/Sub", desc: "발행자와 구독자 사이에 이벤트 채널(브로커)을 두어 서로를 전혀 모르게 하는 확장된 형태." },
      { term: "@TransactionalEventListener", desc: "트랜잭션 커밋 후에만 이벤트를 처리하게 하는 Spring 기능. 롤백된 데이터로 메일이 나가는 사고를 막는다." },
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
      "외부 부작용(메일, 푸시, 외부 API)은 @TransactionalEventListener로 커밋 후에 실행한다.",
      "기본 Spring 이벤트는 동기 실행이다. 리스너 예외가 발행자에게 전파될 수 있으니 @Async 여부와 예외 처리를 정한다.",
      "옵저버가 많아지면 흐름 추적이 어려워진다. 이벤트 이름과 리스너 위치를 일관되게 관리한다.",
      "같은 JVM 이벤트는 서버가 죽으면 사라진다. 반드시 처리돼야 하는 작업은 아웃박스 패턴이나 메시지 브로커를 쓴다.",
    ],
    qa: [
      { q: "옵저버 패턴과 Pub/Sub의 차이는?", a: "옵저버 패턴은 주체가 옵저버 목록을 직접 갖고 호출합니다. Pub/Sub은 중간에 브로커나 이벤트 채널이 있어 발행자와 구독자가 서로를 전혀 모르며, 보통 비동기로 동작하고 다른 프로세스나 서버로도 전달됩니다." },
      { q: "이벤트 기반으로 바꾸면 어떤 장단점이 있나요?", a: "핵심 로직과 부가 작업이 분리되어 결합도가 낮아지고 기능 추가가 쉬워집니다. 대신 흐름이 코드에 드러나지 않아 디버깅이 어렵고, 비동기라면 순서·중복·실패 처리를 따로 고민해야 합니다." },
    ],
    related: ["동기 vs 비동기", "전략 패턴", "헥사고날 아키텍처"],
  },

  "레이어드 아키텍처": {
    summary: "레이어드 아키텍처는 애플리케이션을 표현(Controller), 응용·비즈니스(Service), 영속성(Repository) 같은 계층으로 나누고, 위 계층이 아래 계층만 호출하도록 하는 구조다. 가장 널리 쓰이는 기본 구조로, 역할 분리가 명확하고 이해하기 쉽다.",
    level: "기초",
    tags: ["아키텍처", "Spring"],
    updated: "2026-12-10",
    analogy: "식당의 홀, 주방, 창고다. 홀 직원(Controller)은 주문을 받아 주방에 전달하고, 주방(Service)은 요리 규칙대로 조리하며, 재료는 창고(Repository)에서 꺼낸다. 손님이 창고에 직접 들어가지 않고, 홀 직원이 요리하지 않는다.",
    why: "Spring 프로젝트 대부분이 Controller-Service-Repository 구조로 시작한다. 각 계층에 무엇을 두고 무엇을 두지 말아야 하는지 모르면, 컨트롤러에 비즈니스 로직이 쌓이거나 서비스가 HTTP 객체에 의존하는 등 유지보수가 어려운 코드가 된다.",
    flow: [
      { title: "Presentation (Controller)", desc: "HTTP 요청을 받아 검증하고 DTO로 바꿔 서비스를 호출한다. 응답 형식을 만든다." },
      { title: "Application (Service)", desc: "유스케이스 흐름과 트랜잭션 경계를 담당한다. 여러 도메인 객체와 리포지토리를 조율한다." },
      { title: "Domain", desc: "핵심 비즈니스 규칙을 담은 엔티티와 값 객체. 가능한 한 다른 계층에 의존하지 않는다." },
      { title: "Infrastructure (Repository)", desc: "DB, 외부 API, 메시지 큐 같은 기술적 세부 사항을 다룬다." },
    ],
    flowNote: "의존 방향은 위에서 아래로만 흐른다. 아래 계층이 위 계층을 알면(예: Repository가 Controller DTO를 사용) 계층 분리가 무너진다.",
    concepts: [
      { term: "관심사 분리", desc: "각 계층이 하나의 관심사(입출력, 비즈니스, 저장)만 책임지게 하는 원칙." },
      { term: "DTO", desc: "계층 사이에서 데이터를 옮기는 객체. API 응답에 엔티티를 그대로 노출하지 않기 위해 쓴다." },
      { term: "트랜잭션 경계", desc: "보통 서비스 메서드 단위로 @Transactional을 건다." },
      { term: "엄격한 / 느슨한 계층", desc: "바로 아래 계층만 호출하는지, 더 아래 계층도 건너뛰어 호출할 수 있는지의 차이." },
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
      "컨트롤러는 얇게, 비즈니스 규칙은 서비스나 도메인 객체에 둔다.",
      "서비스가 HttpServletRequest 같은 웹 기술에 의존하지 않게 한다. 그래야 배치나 메시지 소비자에서도 재사용할 수 있다.",
      "엔티티를 API 응답으로 직접 반환하지 않는다. 내부 구조 노출, 순환 참조, 지연 로딩 문제가 생긴다.",
      "서비스가 거대해지면(수천 줄) 유스케이스별로 쪼개거나 도메인 객체로 로직을 옮긴다.",
    ],
    qa: [
      { q: "레이어드 아키텍처의 단점은?", a: "서비스 계층이 영속성 계층(JPA, DB)에 직접 의존해 비즈니스 로직이 기술에 묶이기 쉽고, 모든 로직이 서비스에 몰려 거대해지는 경향이 있습니다. 이를 보완하려고 의존성 역전을 적용한 헥사고날·클린 아키텍처가 등장했습니다." },
      { q: "비즈니스 로직은 서비스와 엔티티 중 어디에 두나요?", a: "한 엔티티의 상태와 규칙(재고 차감, 상태 전이)은 엔티티에, 여러 엔티티나 외부 시스템을 조율하는 흐름은 서비스에 둡니다. 서비스는 \"무엇을 어떤 순서로\", 엔티티는 \"어떻게 바뀌는가\"를 담당합니다." },
    ],
    related: ["헥사고날 아키텍처", "DDD 기초", "클린 코드"],
  },

  "헥사고날 아키텍처": {
    summary: "헥사고날 아키텍처(포트와 어댑터)는 비즈니스 로직(도메인과 유스케이스)을 가운데 두고, DB, 웹, 메시지 큐 같은 외부 기술은 바깥의 어댑터로 분리하는 구조다. 안쪽은 인터페이스(포트)만 정의하고 바깥이 이를 구현하므로, 의존 방향이 항상 바깥에서 안쪽으로 향한다.",
    level: "심화",
    tags: ["아키텍처", "설계"],
    updated: "2026-12-10",
    analogy: "멀티탭과 플러그다. 가전제품(비즈니스 로직)은 표준 콘센트 모양(포트)만 알고, 벽 전원이 한전이든 태양광이든 발전기든(어댑터) 상관없다. 여행 가서 콘센트 모양이 달라도 변환 어댑터만 바꾸면 된다.",
    why: "DB를 MySQL에서 다른 저장소로 바꾸거나, 결제사를 교체하거나, REST 외에 Kafka 메시지로도 같은 기능을 열어야 할 때 핵심 로직을 건드리지 않아도 된다. 외부 의존 없이 도메인 로직만 빠르게 단위 테스트할 수 있다는 것이 가장 큰 실무 이점이다.",
    flow: [
      { title: "도메인 중심", desc: "엔티티와 도메인 규칙은 프레임워크나 DB를 모르는 순수 코드로 둔다." },
      { title: "인바운드 포트", desc: "외부가 애플리케이션에 요청하는 유스케이스 인터페이스. 예: PlaceOrderUseCase." },
      { title: "아웃바운드 포트", desc: "애플리케이션이 외부에 필요로 하는 기능의 인터페이스. 예: LoadProductPort, PaymentPort." },
      { title: "어댑터 구현", desc: "웹 컨트롤러(인바운드 어댑터)가 유스케이스를 호출하고, JPA·외부 API 클라이언트(아웃바운드 어댑터)가 아웃바운드 포트를 구현한다." },
      { title: "조립", desc: "Spring DI가 포트 인터페이스에 어댑터 구현을 연결한다." },
    ],
    flowNote: "핵심은 의존성 역전(DIP)이다. 레이어드에서는 서비스가 Repository 구현에 의존하지만, 헥사고날에서는 서비스가 정의한 포트를 영속성 어댑터가 구현하므로 화살표가 뒤집힌다.",
    concepts: [
      { term: "포트", desc: "애플리케이션 경계의 인터페이스. 인바운드(사용받는 쪽)와 아웃바운드(사용하는 쪽)가 있다." },
      { term: "어댑터", desc: "포트를 특정 기술로 연결하는 구현. 웹, CLI, 메시지 소비자, JPA, HTTP 클라이언트 등." },
      { term: "의존성 역전 원칙 (DIP)", desc: "고수준 모듈이 저수준 모듈에 의존하지 않고, 둘 다 추상화에 의존해야 한다는 원칙." },
      { term: "클린 아키텍처", desc: "같은 철학을 동심원(엔티티, 유스케이스, 어댑터, 프레임워크)으로 표현한 구조. 헥사고날과 매우 비슷하다." },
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
      "작은 CRUD 서비스에는 과할 수 있다. 도메인 규칙이 복잡하거나 외부 연동이 많고 오래 유지보수할 서비스에 효과가 크다.",
      "도메인 모델과 JPA 엔티티를 분리하면 순수성이 높아지지만 매핑 코드가 늘어난다. 팀 상황에 맞게 절충한다.",
      "패키지 구조(adapter/in, adapter/out, application/port)를 정하고 ArchUnit 같은 도구로 의존 방향을 검사하면 구조가 무너지지 않는다.",
      "외부 결제사, 메일 발송 같은 연동은 아웃바운드 포트로 감싸 두면 교체와 테스트가 쉬워진다.",
    ],
    qa: [
      { q: "레이어드 아키텍처와 헥사고날 아키텍처의 가장 큰 차이는?", a: "의존 방향입니다. 레이어드는 위에서 아래로(서비스 → 영속성) 의존해서 비즈니스 로직이 DB 기술에 묶이기 쉽습니다. 헥사고날은 비즈니스 로직이 포트를 정의하고 외부 기술이 이를 구현해, 모든 의존이 바깥에서 안쪽(도메인)으로 향합니다." },
      { q: "헥사고날 아키텍처의 단점은?", a: "인터페이스와 매핑 클래스가 많아져 코드량과 초기 비용이 늘어납니다. 단순한 CRUD에서는 이득보다 복잡도가 클 수 있어, 도메인 복잡도와 수명을 보고 도입을 결정합니다." },
    ],
    related: ["레이어드 아키텍처", "DDD 기초", "테스트 주도 개발(TDD)"],
  },

  "DDD 기초": {
    summary: "DDD(도메인 주도 설계)는 소프트웨어의 구조와 언어를 비즈니스 도메인에 맞추는 설계 방법이다. 도메인 전문가와 개발자가 같은 용어(유비쿼터스 언어)를 쓰고, 큰 시스템을 경계가 분명한 영역(바운디드 컨텍스트)으로 나누며, 엔티티·값 객체·애그리거트로 규칙을 코드에 담는다.",
    level: "심화",
    tags: ["아키텍처", "설계", "도메인"],
    updated: "2026-12-10",
    analogy: "같은 \"상품\"이라도 마케팅팀에게는 이미지와 홍보 문구, 물류팀에게는 무게와 창고 위치, 정산팀에게는 원가와 수수료다. 하나의 거대한 상품 클래스에 모두 넣으면 누구에게도 맞지 않는다. 팀(컨텍스트)마다 자기 언어로 된 상품을 따로 두는 것이 DDD의 출발점이다.",
    why: "비즈니스가 복잡해질수록 \"이 필드가 왜 여기 있지?\", \"주문 상태 변경 규칙이 어디 있지?\" 같은 문제가 생긴다. DDD는 규칙을 엔티티 안에 모으고, 경계를 나눠 변경의 파급을 줄인다. 마이크로서비스를 어떻게 나눌지 정할 때도 바운디드 컨텍스트가 가장 좋은 기준이 된다.",
    flow: [
      { title: "도메인 이해", desc: "도메인 전문가와 대화하며 핵심 개념, 규칙, 용어를 정리한다. 이벤트 스토밍 같은 워크숍을 쓰기도 한다." },
      { title: "유비쿼터스 언어", desc: "회의, 문서, 코드에서 같은 단어를 같은 의미로 쓴다. 클래스 이름이 곧 업무 용어가 된다." },
      { title: "바운디드 컨텍스트 나누기", desc: "같은 용어가 같은 의미를 가지는 범위로 시스템을 나눈다. 예: 주문, 결제, 배송, 정산." },
      { title: "전술 설계", desc: "컨텍스트 안에서 엔티티, 값 객체, 애그리거트, 도메인 서비스, 리포지토리로 모델을 만든다." },
      { title: "컨텍스트 간 연동", desc: "컨텍스트끼리는 API나 도메인 이벤트로 소통하고, 서로의 내부 모델에 직접 의존하지 않는다." },
    ],
    flowNote: "DDD의 진짜 가치는 전략 설계(언어와 경계)에 있다. 엔티티·값 객체 같은 전술 패턴만 따라 하고 경계를 고민하지 않으면 복잡도만 늘어난다.",
    concepts: [
      { term: "엔티티", desc: "식별자(ID)로 구분되며 생명 주기 동안 상태가 바뀌는 객체. 예: 주문, 회원." },
      { term: "값 객체", desc: "값 자체로 같음을 판단하고 불변인 객체. 예: 금액, 주소, 기간. 검증 로직을 담기 좋다." },
      { term: "애그리거트", desc: "함께 일관성을 지켜야 하는 객체 묶음. 루트를 통해서만 수정하며, 트랜잭션 단위가 된다." },
      { term: "바운디드 컨텍스트", desc: "하나의 모델과 용어가 일관되게 적용되는 경계. 서비스나 모듈 분리의 기준이 된다." },
      { term: "도메인 이벤트", desc: "도메인에서 일어난 의미 있는 사건. 예: OrderPlaced. 다른 애그리거트나 컨텍스트와 연동할 때 쓴다." },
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
      "setStatus() 같은 세터 대신 cancel(), pay()처럼 업무 의미가 드러나는 메서드로 상태를 바꾼다.",
      "애그리거트는 작게 유지한다. 다른 애그리거트는 객체 참조 대신 ID로 참조하면 트랜잭션과 로딩 범위가 단순해진다.",
      "금액, 이메일, 기간 같은 원시 값은 값 객체로 감싸면 검증이 한곳에 모이고 실수가 줄어든다.",
      "모든 프로젝트에 DDD가 필요하지는 않다. 도메인 규칙이 복잡하고 오래 진화할 핵심 영역에 집중해서 적용한다.",
    ],
    qa: [
      { q: "엔티티와 값 객체의 차이는?", a: "엔티티는 ID로 구분되어 속성이 바뀌어도 같은 대상입니다(이름을 바꿔도 같은 회원). 값 객체는 속성 값이 같으면 같은 것으로 보며 불변입니다(1000원은 어느 1000원이든 같음). 값을 바꾸려면 새 객체를 만듭니다." },
      { q: "애그리거트를 나누는 기준은?", a: "하나의 트랜잭션 안에서 반드시 함께 일관성을 지켜야 하는 규칙이 있는 객체끼리 묶습니다. 즉시 일관성이 필요 없으면 별도 애그리거트로 나누고 도메인 이벤트로 결과적 일관성을 맞춥니다." },
    ],
    related: ["헥사고날 아키텍처", "레이어드 아키텍처", "클린 코드"],
  },

  "클린 코드": {
    summary: "클린 코드는 작성자가 아닌 다른 사람(그리고 몇 달 뒤의 나)이 읽고, 이해하고, 안전하게 고칠 수 있는 코드다. 의도를 드러내는 이름, 한 가지 일만 하는 작은 함수, 일관된 추상화 수준, 테스트 가능성이 핵심이다.",
    level: "기초",
    tags: ["코드 품질", "리팩터링"],
    updated: "2026-12-10",
    analogy: "잘 정리된 주방이다. 칼은 칼꽂이에, 양념은 이름표를 붙여 한곳에 둔다. 처음 온 요리사도 무엇이 어디 있는지 바로 찾고, 요리하다 실수로 다른 재료를 쓰지 않는다. 정리 안 된 주방은 처음 만든 사람만 쓸 수 있다.",
    why: "코드는 한 번 쓰고 수십 번 읽힌다. 읽기 어려운 코드는 리뷰 시간을 늘리고, 버그를 숨기고, 수정할 때마다 다른 곳을 망가뜨린다. AI가 코드를 많이 써 주는 시대에는 그 코드를 빠르게 읽고 판단하는 능력과 좋은 코드의 기준이 더 중요해졌다.",
    flow: [
      { title: "이름 짓기", desc: "변수, 함수, 클래스 이름만 보고 무엇을, 왜 하는지 알 수 있게 짓는다. 주석으로 이름을 설명해야 한다면 이름을 바꾼다." },
      { title: "함수 쪼개기", desc: "한 함수는 한 가지 일만, 하나의 추상화 수준으로 한다. 들여쓰기가 깊으면 조기 반환(guard clause)과 추출을 쓴다." },
      { title: "중복 제거", desc: "같은 규칙이 여러 곳에 있으면 한곳으로 모은다. 단, 우연히 비슷한 코드까지 무리하게 합치지 않는다." },
      { title: "부작용 드러내기", desc: "상태를 바꾸는 함수와 값을 계산하는 함수를 구분한다. 이름과 시그니처에 부작용이 드러나야 한다." },
      { title: "테스트로 보호", desc: "리팩터링 전에 테스트를 두고, 작은 단계로 고치며 계속 확인한다." },
    ],
    flowNote: "클린 코드는 규칙 목록이 아니라 \"읽는 사람의 부담을 줄인다\"는 목표다. 팀의 컨벤션과 일관성이 개인 취향보다 중요하다.",
    concepts: [
      { term: "의도를 드러내는 이름", desc: "d 대신 elapsedDays, check() 대신 isEligibleForRefund()처럼 무엇을 왜 하는지 담는다." },
      { term: "단일 책임 원칙 (SRP)", desc: "클래스나 함수는 변경 이유가 하나여야 한다." },
      { term: "Guard Clause", desc: "예외 상황을 함수 앞에서 먼저 반환해 중첩 if를 줄이는 기법." },
      { term: "매직 넘버 제거", desc: "의미 없는 숫자·문자열 리터럴을 이름 있는 상수나 enum으로 바꾼다." },
      { term: "보이스카우트 규칙", desc: "코드를 처음 봤을 때보다 조금이라도 깨끗하게 해 두고 떠난다." },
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
      "함수 이름이 \"그리고(and)\"로 설명된다면 두 가지 일을 하고 있다. 쪼갠다.",
      "주석은 \"무엇\"이 아니라 \"왜\"를 설명할 때 쓴다. 무엇을 하는지는 코드가 말해야 한다.",
      "boolean 인자(process(order, true))는 의미가 숨는다. 메서드를 둘로 나누거나 enum을 쓴다.",
      "현재 시각, 난수, 외부 호출은 주입받게 만들면 테스트가 쉬워진다(Clock, Random, 포트).",
    ],
    qa: [
      { q: "좋은 코드의 기준은 무엇이라고 생각하나요?", a: "다른 사람이 빠르게 이해하고 안전하게 수정할 수 있는 코드입니다. 이름으로 의도가 드러나고, 각 단위가 한 가지 책임만 가지며, 테스트로 동작이 보장되어 변경을 두려워하지 않아도 되는 코드라고 생각합니다." },
      { q: "중복은 항상 제거해야 하나요?", a: "아닙니다. 같은 이유로 함께 바뀌는 진짜 중복은 합쳐야 하지만, 지금 우연히 비슷할 뿐 바뀌는 이유가 다른 코드를 합치면 나중에 조건문이 늘어 더 복잡해집니다. 섣부른 추상화보다 약간의 중복이 나을 때가 있습니다." },
    ],
    related: ["테스트 주도 개발(TDD)", "전략 패턴", "레이어드 아키텍처"],
  },

  "테스트 주도 개발(TDD)": {
    summary: "TDD는 실패하는 테스트를 먼저 작성하고(Red), 그 테스트를 통과하는 최소한의 코드를 짠 뒤(Green), 동작을 유지하며 코드를 다듬는(Refactor) 짧은 주기를 반복하는 개발 방식이다. 테스트가 설계 도구이자 안전망 역할을 한다.",
    level: "중급",
    tags: ["코드 품질", "테스트"],
    updated: "2026-12-10",
    analogy: "시험 문제를 먼저 만들고 공부하는 것과 같다. \"이 문제를 풀 수 있어야 한다\"를 먼저 정하면 무엇을 공부해야 할지(무엇을 구현해야 할지)가 분명해진다. 그리고 나중에 공부 방법을 바꿔도(리팩터링) 같은 문제를 다시 풀어 보면 실력이 유지되는지 바로 안다.",
    why: "테스트를 나중에 쓰면 테스트하기 어려운 구조가 이미 굳어 있거나, 바빠서 아예 안 쓰게 된다. TDD는 처음부터 테스트 가능한 작은 단위로 설계하게 만들고, 리팩터링을 안심하고 할 수 있게 한다. AI 코딩 에이전트에게 작업을 맡길 때도 테스트를 먼저 주면 결과를 자동으로 검증할 수 있다.",
    flow: [
      { title: "Red: 실패하는 테스트", desc: "구현하려는 동작 하나를 테스트로 쓴다. 아직 구현이 없으니 실패(또는 컴파일 오류)해야 한다." },
      { title: "Green: 최소 구현", desc: "테스트를 통과하는 가장 단순한 코드를 쓴다. 이 단계에서는 깔끔함보다 통과가 목표다." },
      { title: "Refactor: 정리", desc: "테스트가 계속 통과하는 상태에서 중복 제거, 이름 개선, 구조 정리를 한다." },
      { title: "반복", desc: "다음 동작(경계값, 예외 상황)으로 넘어가 같은 주기를 반복한다. 한 주기는 몇 분 단위로 짧게 유지한다." },
    ],
    flowNote: "Red 단계에서 테스트가 실제로 실패하는 것을 확인해야 한다. 처음부터 통과하는 테스트는 아무것도 검증하지 않는 테스트일 수 있다.",
    concepts: [
      { term: "Red-Green-Refactor", desc: "실패 → 통과 → 정리의 짧은 반복 주기." },
      { term: "Given-When-Then", desc: "준비, 실행, 검증으로 테스트를 구성하는 형식. 읽기 쉬운 테스트의 기본 틀이다." },
      { term: "테스트 더블", desc: "테스트에서 실제 의존성 대신 쓰는 가짜 객체. Stub(정해진 값 반환), Mock(호출 검증), Fake(간단한 실제 구현) 등이 있다." },
      { term: "테스트 피라미드", desc: "빠른 단위 테스트를 가장 많이, 통합 테스트는 적당히, E2E 테스트는 적게 두는 구성." },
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
      "버그를 고칠 때는 먼저 그 버그를 재현하는 실패 테스트를 쓴다. 같은 버그가 다시 생기는 것을 막는다.",
      "테스트하기 어렵다면 설계 신호다. 현재 시각, 랜덤, 외부 API 같은 의존성을 주입받게 바꾼다.",
      "구현 세부(private 메서드, 호출 순서)보다 관찰 가능한 동작을 검증해야 리팩터링에 강한 테스트가 된다.",
      "모든 코드에 TDD를 강제할 필요는 없다. 규칙이 복잡한 도메인 로직, 계산, 검증 로직에서 효과가 가장 크다.",
    ],
    qa: [
      { q: "TDD의 장점과 단점은?", a: "장점은 테스트 가능한 설계가 자연스럽게 나오고, 요구사항이 테스트로 문서화되며, 리팩터링과 회귀 버그 방지에 강한 안전망이 생긴다는 점입니다. 단점은 초기 속도가 느리게 느껴지고, 요구사항이 불분명한 탐색 단계나 UI처럼 변화가 잦은 영역에서는 테스트 유지 비용이 커질 수 있다는 점입니다." },
      { q: "Mock을 많이 쓰면 어떤 문제가 생기나요?", a: "테스트가 구현 세부(어떤 메서드를 몇 번 호출했는지)에 묶여 리팩터링할 때마다 테스트가 깨집니다. 또 가짜 동작이 실제와 달라 테스트는 통과하는데 운영에서 실패할 수 있습니다. 경계(외부 API, 메일 등)에만 Mock을 쓰고 내부는 실제 객체로 테스트하는 편이 좋습니다." },
    ],
    related: ["클린 코드", "헥사고날 아키텍처", "전략 패턴"],
  },
};
