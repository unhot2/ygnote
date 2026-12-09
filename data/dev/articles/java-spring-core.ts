import type { Article } from "../types";

/** Java 탭: Spring 핵심 (IoC/DI, AOP, Boot) */
export const JAVA_SPRING_CORE_ARTICLES: Record<string, Article> = {
  "빈 생명주기": {
    summary: "Spring 빈은 컨테이너가 객체 생성 → 의존성 주입 → 초기화 콜백 → 사용 → 소멸 콜백 순서로 관리한다. 초기화 작업은 생성자가 아니라 @PostConstruct나 애플리케이션 이벤트에서 하는 것이 안전하다.",
    level: "중급",
    tags: ["Spring", "IoC"],
    updated: "2026-12-10",
    analogy:
      "회사의 직원 관리와 같다. 채용(생성), 장비 지급(의존성 주입), 오리엔테이션(초기화), 업무(사용), 퇴사 처리(소멸). 장비를 받기 전에 일을 시키면(생성자에서 주입된 의존성 사용) 문제가 생긴다.",
    why: "애플리케이션 시작 시 캐시 워밍업, 외부 연결 확인, 종료 시 자원 정리를 어디에 넣어야 하는지 헷갈리면, 의존성이 아직 없는데 쓰거나 트랜잭션이 걸리지 않는 문제가 생긴다.",
    flow: [
      { title: "빈 정의 스캔", desc: "@Component, @Bean으로 등록할 빈 목록을 만든다." },
      { title: "인스턴스 생성", desc: "생성자를 호출한다. 생성자 주입이면 이때 의존성이 함께 들어온다." },
      { title: "의존성 주입", desc: "필드·세터 주입이 있다면 이 단계에서 채운다." },
      { title: "초기화", desc: "@PostConstruct → InitializingBean.afterPropertiesSet → @Bean(initMethod) 순으로 실행된다. 이후 AOP 프록시가 만들어진다." },
      { title: "사용 → 소멸", desc: "애플리케이션 종료 시 @PreDestroy → DisposableBean.destroy → destroyMethod가 실행된다(싱글톤만)." },
    ],
    flowNote:
      "@PostConstruct는 프록시가 만들어지기 전 원본 객체에서 실행되므로, 그 안에서 @Transactional 메서드를 불러도 트랜잭션이 걸리지 않는다. 트랜잭션이 필요한 초기화는 ApplicationReadyEvent 리스너에서 한다.",
    concepts: [
      { term: "@PostConstruct", desc: "의존성 주입이 끝난 뒤 한 번 실행되는 초기화 메서드." },
      { term: "@PreDestroy", desc: "컨테이너 종료 직전 실행. 연결 종료, 스레드 풀 정리 등에 쓴다." },
      { term: "BeanPostProcessor", desc: "모든 빈의 초기화 전후에 끼어드는 확장 지점. AOP 프록시가 여기서 만들어진다." },
      { term: "ApplicationReadyEvent", desc: "애플리케이션이 완전히 준비된 뒤 발생하는 이벤트. 프록시와 트랜잭션이 모두 동작한다." },
    ],
    code: [
      {
        file: "CodeCache.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
@Slf4j
public class CodeCache {
    private final CodeRepository repository;      // 생성자 주입: 생성 시점에 이미 있음
    private Map<String, String> codes = Map.of();

    @PostConstruct
    void init() {                                 // 주입 완료 후 실행
        codes = repository.findAll().stream().collect(Collectors.toMap(Code::key, Code::value));
        log.info("코드 {}건 로딩", codes.size());
    }

    @PreDestroy
    void close() { log.info("CodeCache 종료"); }
}

// 트랜잭션이 필요한 시작 작업은 이벤트로
@Component
@RequiredArgsConstructor
class StartupJob {
    private final SeedService seedService;

    @EventListener(ApplicationReadyEvent.class)
    public void onReady() {
        seedService.seedIfEmpty();               // @Transactional 정상 동작 (프록시 경유)
    }
}`,
      },
    ],
    points: [
      "의존성은 생성자 주입으로 받는다. 필드 주입(@Autowired 필드)은 테스트와 불변성에 불리하다.",
      "초기화 로직이 무거우면 애플리케이션 시작이 느려지고, 실패하면 시작 자체가 실패한다. 꼭 필요한 것만 둔다.",
      "Kubernetes 같은 환경에서 종료 신호를 받으면 @PreDestroy가 실행될 시간이 필요하다. server.shutdown=graceful과 종료 유예 시간을 설정한다.",
    ],
    qa: [
      {
        q: "Spring 빈의 생명주기를 설명해 주세요.",
        a: "컨테이너가 빈을 생성하고, 의존성을 주입한 뒤, @PostConstruct 같은 초기화 콜백을 호출하고, BeanPostProcessor를 거쳐 필요하면 프록시로 감쌉니다. 이후 사용되다가 컨테이너가 종료될 때 @PreDestroy 같은 소멸 콜백이 호출됩니다.",
      },
    ],
    related: ["빈 스코프", "순환 참조", "프록시 방식", "자동 설정"],
  },

  "빈 스코프": {
    summary: "빈 스코프는 빈 객체가 언제 만들어지고 얼마나 사는지를 정한다. 기본은 싱글톤(컨테이너에 하나)이고, 필요에 따라 prototype(요청할 때마다 새로), request·session(HTTP 요청·세션마다) 스코프를 쓴다.",
    level: "중급",
    tags: ["Spring", "IoC"],
    updated: "2026-12-10",
    analogy:
      "싱글톤은 사무실 공용 프린터 한 대다. 모두가 같은 것을 쓴다. prototype은 일회용 볼펜으로, 달라고 할 때마다 새 것을 준다. request 스코프는 손님 한 명이 머무는 동안만 쓰는 번호표다.",
    why: "싱글톤 빈은 모든 요청 스레드가 공유하므로, 필드에 요청별 데이터를 저장하면 다른 사용자의 데이터가 섞이는 심각한 버그가 난다. 또 싱글톤에 prototype 빈을 주입하면 기대와 달리 한 번만 만들어진다.",
    flow: [
      { title: "singleton", desc: "컨테이너 시작 시 하나 생성, 종료까지 재사용. 상태를 가지면 안 된다(무상태)." },
      { title: "prototype", desc: "getBean할 때마다 새 객체. 컨테이너는 생성까지만 관리하고 소멸 콜백은 부르지 않는다." },
      { title: "request / session", desc: "HTTP 요청 또는 세션마다 하나. 웹 환경에서만 동작한다." },
      { title: "주입 시점 문제", desc: "싱글톤에 짧은 스코프 빈을 주입하면 주입 시점의 객체 하나에 고정된다. 프록시나 ObjectProvider로 해결한다." },
    ],
    flowNote:
      "request 스코프 빈을 싱글톤에 주입하려면 proxyMode = ScopedProxyMode.TARGET_CLASS로 가짜 프록시를 주입하고, 실제 호출 시 현재 요청의 빈을 찾아 위임하게 한다.",
    concepts: [
      { term: "무상태 싱글톤", desc: "필드에 변하는 요청 데이터를 두지 않는 빈. 의존성(final 필드)만 갖는다." },
      { term: "prototype", desc: "매번 새로 생성. 상태를 가진 일회성 객체가 필요할 때." },
      { term: "ObjectProvider", desc: "필요한 시점에 빈을 꺼내는 지연 조회 도구. prototype이나 스코프 빈을 매번 새로 얻을 때 쓴다." },
      { term: "스코프 프록시", desc: "짧은 스코프 빈 대신 주입되는 프록시. 호출 시 현재 스코프의 실제 빈에 위임한다." },
    ],
    code: [
      {
        file: "ScopeDemo.java",
        lang: "Spring Boot 3",
        code: `// ❌ 싱글톤에 요청별 상태: 동시 요청 시 다른 사용자 값이 섞임
@Service
class PriceService {
    private Long currentUserId;                     // 모든 스레드가 공유!
    public long price(Long userId, long base) {
        this.currentUserId = userId;
        return discount(base);                      // 그 사이 다른 요청이 currentUserId를 바꿈
    }
}
// ✅ 상태는 매개변수나 지역 변수로 전달
@Service
class SafePriceService {
    public long price(Long userId, long base) { return discount(userId, base); }
}

// request 스코프 + 프록시
@Component
@RequestScope                                       // = @Scope(value="request", proxyMode=TARGET_CLASS)
@Getter @Setter
class RequestContext { private String traceId; }

@Service
@RequiredArgsConstructor
class AuditService {
    private final RequestContext ctx;               // 프록시가 주입됨 → 호출 시 현재 요청 객체로 위임
    void log(String action) { System.out.println(ctx.getTraceId() + " " + action); }
}

// prototype을 매번 새로 얻기
@Service
@RequiredArgsConstructor
class ReportService {
    private final ObjectProvider<ReportBuilder> builders;   // ReportBuilder는 @Scope("prototype")
    Report build() { return builders.getObject().title("월간").build(); }
}`,
      },
    ],
    points: [
      "싱글톤 빈의 필드는 final 의존성만 둔다. 요청 데이터는 매개변수로 넘긴다.",
      "요청 단위 공유 데이터(추적 ID, 사용자 정보)는 request 스코프 빈, MDC, 또는 SecurityContext를 쓴다.",
      "prototype 빈은 컨테이너가 소멸을 관리하지 않으므로, 닫아야 하는 자원이 있다면 직접 정리한다.",
    ],
    qa: [
      {
        q: "Spring 빈이 기본 싱글톤일 때 주의할 점은?",
        a: "하나의 객체를 모든 요청 스레드가 공유하므로 무상태로 설계해야 합니다. 필드에 요청별로 바뀌는 값을 저장하면 동시성 문제로 다른 사용자의 데이터가 섞일 수 있습니다. 값은 지역 변수나 매개변수, ThreadLocal 기반 컨텍스트로 다룹니다.",
      },
    ],
    related: ["빈 생명주기", "순환 참조", "프록시 방식"],
  },

  "순환 참조": {
    summary: "순환 참조는 빈 A가 B를, B가 다시 A를 의존하는 구조다. Spring Boot 2.6부터 기본적으로 금지되어 시작 시 오류가 나며, 설계를 고쳐 순환을 끊는 것이 정답이다.",
    level: "중급",
    tags: ["Spring", "설계"],
    updated: "2026-12-10",
    analogy:
      "두 사람이 서로 \"네가 먼저 오면 갈게\"라고 기다리는 상황이다. 생성자 주입에서는 A를 만들려면 B가 필요하고 B를 만들려면 A가 필요해 아무도 만들어지지 못한다.",
    why: "서비스가 커지면서 OrderService가 MemberService를, MemberService가 OrderService를 부르는 구조가 자연스럽게 생긴다. 이는 책임 경계가 흐려졌다는 신호다. 오류 메시지를 읽고 순환을 끊는 방법을 알아야 한다.",
    flow: [
      { title: "A 생성 시도", desc: "A의 생성자에 B가 필요하다." },
      { title: "B 생성 시도", desc: "B의 생성자에 A가 필요하다. A는 아직 생성 중이다." },
      { title: "오류", desc: "BeanCurrentlyInCreationException과 함께 \"The dependencies of some of the beans form a cycle\" 메시지가 나온다." },
      { title: "해결", desc: "공통 로직을 제3의 빈으로 빼거나, 이벤트로 의존 방향을 끊거나, 한쪽이 상대 대신 하위 컴포넌트에 의존하게 한다." },
    ],
    flowNote:
      "spring.main.allow-circular-references=true로 예전 동작(필드·세터 주입 시 반쯤 만든 객체를 먼저 넘기기)을 켤 수 있지만, 문제를 숨길 뿐이다. @Lazy로 끊는 것도 임시방편이다.",
    concepts: [
      { term: "생성자 주입과 순환", desc: "생성자 주입은 순환이 있으면 시작 시점에 바로 실패한다. 덕분에 설계 문제를 일찍 발견한다." },
      { term: "책임 분리", desc: "두 서비스가 서로를 필요로 하면 공통 부분을 새 컴포넌트로 추출한다." },
      { term: "이벤트 기반 분리", desc: "A가 B를 직접 부르는 대신 이벤트를 발행하고 B가 구독하면 A → B 의존이 사라진다." },
      { term: "계층 방향", desc: "같은 계층끼리 서로 부르기보다, 상위가 하위를 부르는 한 방향 구조를 유지한다." },
    ],
    code: [
      {
        file: "CircularFix.java",
        lang: "Spring Boot 3",
        code: `// ❌ 순환: 시작 시 실패
@Service @RequiredArgsConstructor
class OrderService {
    private final MemberService memberService;
    void order(Long memberId) { memberService.addPoint(memberId, 100); }
    int countOrders(Long memberId) { return 3; }
}
@Service @RequiredArgsConstructor
class MemberService {
    private final OrderService orderService;
    void addPoint(Long id, int p) { }
    String grade(Long id) { return orderService.countOrders(id) > 10 ? "VIP" : "NORMAL"; }
}
// ┌─────┐
// |  orderService → memberService
// ↑     ↓
// |  memberService → orderService
// └─────┘

// ✅ 해결 1: 공통 조회를 별도 컴포넌트로
@Component @RequiredArgsConstructor
class OrderStatistics {                         // OrderRepository만 의존
    private final OrderRepository orderRepository;
    int countOrders(Long memberId) { return orderRepository.countByMemberId(memberId); }
}
// MemberService → OrderStatistics, OrderService → MemberService (한 방향)

// ✅ 해결 2: 이벤트로 의존 끊기
@Service @RequiredArgsConstructor
class OrderService2 {
    private final ApplicationEventPublisher events;
    void order(Long memberId) { events.publishEvent(new OrderCompleted(memberId)); }
}
@Component @RequiredArgsConstructor
class PointListener {
    private final MemberService memberService;
    @EventListener void on(OrderCompleted e) { memberService.addPoint(e.memberId(), 100); }
}`,
      },
    ],
    points: [
      "순환 참조 오류는 설정으로 끄지 말고 구조를 고친다.",
      "서비스끼리 서로 부르기 시작하면 도메인 경계를 다시 본다. 조회 전용 컴포넌트, 파사드, 이벤트가 흔한 해법이다.",
      "생성자 주입을 쓰면 순환이 시작 시점에 드러나므로 운영 중 NPE 같은 늦은 오류를 막을 수 있다.",
    ],
    qa: [
      {
        q: "순환 참조는 왜 문제이고 어떻게 해결하나요?",
        a: "두 빈이 서로를 의존하면 생성자 주입으로는 어느 쪽도 먼저 만들 수 없고, 구조적으로도 책임이 뒤섞였다는 신호입니다. 공통 로직을 별도 컴포넌트로 분리하거나, 이벤트로 의존 방향을 끊거나, 한쪽이 상대 대신 더 작은 하위 컴포넌트를 의존하게 바꿔 해결합니다.",
      },
    ],
    related: ["빈 생명주기", "빈 스코프", "SOLID 원칙"],
  },

  "프록시 방식": {
    summary: "Spring AOP는 원본 빈 대신 프록시 객체를 등록해, 메서드 호출 앞뒤에 트랜잭션·캐시·보안 같은 부가 기능을 끼워 넣는다. 인터페이스 기반 JDK 동적 프록시와 클래스 상속 기반 CGLIB 프록시가 있고, Spring Boot는 기본으로 CGLIB을 쓴다.",
    level: "중급",
    tags: ["Spring", "AOP"],
    updated: "2026-12-10",
    analogy:
      "연예인(원본 빈)과 매니저(프록시)다. 사람들은 연예인에게 직접 연락하지 않고 매니저를 통한다. 매니저는 일정 확인(트랜잭션 시작), 계약서 검토(권한 체크)를 하고 연예인에게 일을 넘긴 뒤, 끝나면 정산(커밋)한다. 연예인은 본업에만 집중한다.",
    why: "@Transactional, @Cacheable, @Async, @PreAuthorize가 모두 프록시로 동작한다. 프록시 방식을 이해하면 \"왜 private 메서드에는 안 되나\", \"왜 내부 호출에는 안 되나\", \"왜 final 클래스는 문제가 되나\"에 바로 답할 수 있다.",
    flow: [
      { title: "대상 탐색", desc: "빈 초기화 후 BeanPostProcessor가 어드바이스(@Transactional 등)가 적용될 빈인지 확인한다." },
      { title: "프록시 생성", desc: "CGLIB으로 원본 클래스를 상속한 하위 클래스를 런타임에 만들어, 원본 대신 컨테이너에 등록한다." },
      { title: "호출 가로채기", desc: "다른 빈이 메서드를 부르면 프록시의 오버라이드 메서드가 먼저 실행되어 어드바이스 체인을 돈다." },
      { title: "원본 위임", desc: "부가 기능 처리 후 원본 객체의 메서드를 호출하고, 결과를 받아 후처리한다." },
    ],
    flowNote:
      "CGLIB은 상속으로 프록시를 만들기 때문에 final 클래스, final 메서드, private 메서드는 오버라이드할 수 없어 부가 기능이 적용되지 않는다. Kotlin 클래스는 기본이 final이라 kotlin-spring 플러그인(all-open)이 필요하다.",
    concepts: [
      { term: "JDK 동적 프록시", desc: "인터페이스를 구현한 프록시를 만든다. 인터페이스 타입으로만 주입받을 수 있다." },
      { term: "CGLIB 프록시", desc: "클래스를 상속한 프록시. 인터페이스가 없어도 되고 구체 클래스 타입으로 주입 가능. Boot 기본값." },
      { term: "어드바이스 / 포인트컷", desc: "무엇을 할지(부가 기능) / 어디에 적용할지(대상 메서드 조건)." },
      { term: "어드바이저 순서", desc: "여러 부가 기능이 겹치면 @Order로 순서를 정한다(예: 재시도가 트랜잭션 바깥에 있어야 함)." },
    ],
    code: [
      {
        file: "ProxyCheck.java",
        lang: "Spring Boot 3",
        code: `@Service
public class PaymentService {
    @Transactional public void pay() { }
}

@Component
@RequiredArgsConstructor
class Checker implements CommandLineRunner {
    private final PaymentService paymentService;
    public void run(String... args) {
        System.out.println(paymentService.getClass());
        // class com.yg.PaymentService$$SpringCGLIB$$0   ← 원본이 아닌 프록시
        System.out.println(AopUtils.isAopProxy(paymentService));   // true
    }
}

// 프록시가 하는 일 (개념 코드)
class PaymentService$$Proxy extends PaymentService {
    private final PaymentService target;
    private final TransactionInterceptor tx;
    @Override public void pay() {
        tx.begin();
        try { target.pay(); tx.commit(); }
        catch (RuntimeException e) { tx.rollback(); throw e; }
    }
}

// 직접 만드는 AOP
@Aspect @Component
class SlowQueryAspect {
    @Around("execution(* com.yg..*Repository.*(..))")       // 포인트컷
    Object around(ProceedingJoinPoint pjp) throws Throwable { // 어드바이스
        long s = System.nanoTime();
        try { return pjp.proceed(); }
        finally {
            long ms = (System.nanoTime() - s) / 1_000_000;
            if (ms > 500) LoggerFactory.getLogger("slow").warn("{} {}ms", pjp.getSignature(), ms);
        }
    }
}`,
      },
    ],
    points: [
      "프록시 기반 기능은 public 메서드에, 외부 빈을 통해 호출될 때만 적용된다고 기억한다.",
      "생성자에서 this를 외부에 넘기거나, this.method()로 부르면 프록시를 우회한다.",
      "@Retryable과 @Transactional을 함께 쓰면 순서가 중요하다. 재시도가 바깥에 있어야 매 시도마다 새 트랜잭션이 열린다.",
    ],
    qa: [
      {
        q: "JDK 동적 프록시와 CGLIB의 차이는?",
        a: "JDK 동적 프록시는 인터페이스를 구현하는 프록시를 만들어 인터페이스가 있어야 하고 인터페이스 타입으로만 주입됩니다. CGLIB은 대상 클래스를 상속한 하위 클래스를 바이트코드로 만들어 인터페이스 없이도 동작하지만, final 클래스나 메서드에는 적용할 수 없습니다. Spring Boot는 기본으로 CGLIB을 사용합니다.",
      },
    ],
    related: ["@Transactional 동작 원리", "자기 호출 문제", "어노테이션과 리플렉션", "빈 생명주기"],
  },

  "자기 호출 문제": {
    summary: "같은 클래스 안에서 this.method()로 다른 메서드를 부르면 프록시를 거치지 않아 @Transactional, @Cacheable, @Async 같은 AOP 기능이 적용되지 않는다. 메서드를 다른 빈으로 분리하는 것이 가장 깔끔한 해결책이다.",
    level: "중급",
    tags: ["Spring", "AOP", "트러블슈팅"],
    updated: "2026-12-10",
    analogy:
      "매니저(프록시)를 거쳐야 계약 검토가 되는데, 연예인이 자기 동생(같은 클래스의 다른 메서드)에게 직접 일을 시키면 매니저는 그 사실을 모른다. 그래서 계약 검토(트랜잭션)가 빠진다.",
    why: "\"@Transactional(propagation = REQUIRES_NEW)를 붙였는데 새 트랜잭션이 안 열려요\", \"@Cacheable인데 캐시가 안 돼요\", \"@Async인데 동기로 실행돼요\"는 거의 모두 자기 호출이 원인이다. 증상만 보면 원인을 찾기 어려워 꼭 알아야 한다.",
    flow: [
      { title: "외부 호출", desc: "컨트롤러가 service.outer()를 부르면 프록시를 거쳐 원본 outer()가 실행된다." },
      { title: "내부 호출", desc: "outer() 안에서 inner()를 부르면 사실은 this.inner(). this는 프록시가 아닌 원본 객체다." },
      { title: "AOP 생략", desc: "프록시를 거치지 않으므로 inner()에 붙은 @Transactional, @Async 등이 무시된다." },
      { title: "해결", desc: "inner()를 다른 빈으로 옮기고 주입받아 호출하면 프록시를 거친다." },
    ],
    flowNote:
      "자기 자신을 주입받거나(@Lazy self) AopContext.currentProxy()를 쓰는 방법도 있지만, 구조를 복잡하게 만든다. 클래스 분리가 책임 측면에서도 더 낫다.",
    concepts: [
      { term: "this 호출", desc: "같은 객체 내부의 메서드 호출. 프록시 바깥이 아니라 원본 객체 안에서 일어난다." },
      { term: "영향받는 기능", desc: "@Transactional, @Cacheable, @Async, @Retryable, @PreAuthorize 등 프록시 기반 기능 전부." },
      { term: "AspectJ 위빙", desc: "바이트코드를 직접 바꾸는 방식이라 자기 호출에도 적용되지만, 설정이 복잡해 잘 쓰지 않는다." },
    ],
    code: [
      {
        file: "SelfInvocationFix.java",
        lang: "Spring Boot 3",
        code: `// ❌ 실패 로그를 남기려고 REQUIRES_NEW를 썼지만 자기 호출이라 무시됨
@Service
class OrderService {
    @Transactional
    public void order(OrderRequest req) {
        try {
            process(req);
        } catch (Exception e) {
            saveFailLog(req, e);      // this.saveFailLog() → 프록시 우회 → 같은 트랜잭션
            throw e;                  // 바깥 트랜잭션 롤백 → 실패 로그도 함께 롤백됨
        }
    }

    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveFailLog(OrderRequest req, Exception e) { /* insert */ }
}

// ✅ 다른 빈으로 분리
@Service
@RequiredArgsConstructor
class OrderService2 {
    private final FailLogService failLogService;

    @Transactional
    public void order(OrderRequest req) {
        try { process(req); }
        catch (Exception e) {
            failLogService.save(req, e);   // 프록시 경유 → 새 트랜잭션 → 로그는 커밋됨
            throw e;
        }
    }
}

@Service
class FailLogService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void save(OrderRequest req, Exception e) { /* insert */ }
}`,
      },
    ],
    points: [
      "AOP 어노테이션이 동작하지 않으면 가장 먼저 \"같은 클래스 안에서 부르고 있지 않은가\"를 확인한다.",
      "트랜잭션 로그를 debug로 켜면(logging.level.org.springframework.transaction=debug) 새 트랜잭션이 열리는지 바로 보인다.",
      "분리한 클래스는 이름이 책임을 드러내게 짓는다(FailLogService, PointEarner).",
    ],
    qa: [
      {
        q: "같은 클래스의 @Transactional 메서드를 호출하면 왜 트랜잭션이 적용되지 않나요?",
        a: "Spring의 트랜잭션은 프록시가 외부 호출을 가로채서 적용하는데, 같은 클래스 내부 호출은 this를 통해 원본 객체의 메서드를 직접 부르므로 프록시를 거치지 않습니다. 해결은 메서드를 별도 빈으로 분리해 주입받아 호출하는 것입니다.",
      },
    ],
    related: ["프록시 방식", "@Transactional 동작 원리", "전파 속성"],
  },

  "자동 설정": {
    summary: "Spring Boot 자동 설정은 클래스패스에 있는 라이브러리와 설정값을 보고, 필요한 빈(DataSource, ObjectMapper, DispatcherServlet 등)을 조건부로 대신 등록해 주는 기능이다. 내가 같은 빈을 등록하면 자동 설정은 물러난다.",
    level: "중급",
    tags: ["Spring Boot", "설정"],
    updated: "2026-12-10",
    analogy:
      "호텔 객실의 기본 세팅이다. 손님이 칫솔을 가져오지 않았으면(빈 없음) 호텔이 기본 칫솔을 놓아 두고, 손님이 자기 칫솔을 가져오면(직접 등록) 기본 칫솔은 치운다. 체크인 정보(application.yml)를 보고 베개 종류도 바꿔 준다.",
    why: "spring-boot-starter-data-jpa 한 줄로 DB 연결, 트랜잭션 매니저, JPA 설정이 다 되는 이유가 자동 설정이다. 반대로 \"내가 만든 설정이 왜 적용 안 되지?\", \"이 빈은 어디서 왔지?\"를 풀려면 조건 평가 방식을 알아야 한다.",
    flow: [
      { title: "후보 목록", desc: "각 라이브러리 jar의 META-INF/spring/...AutoConfiguration.imports 파일에 자동 설정 클래스 목록이 있다." },
      { title: "조건 평가", desc: "@ConditionalOnClass(클래스가 있나), @ConditionalOnMissingBean(사용자 빈이 없나), @ConditionalOnProperty(설정값) 등을 검사한다." },
      { title: "빈 등록", desc: "조건을 통과한 설정만 빈을 등록한다. 사용자 정의 빈이 먼저 처리되므로 사용자가 우선이다." },
      { title: "속성 바인딩", desc: "spring.datasource.* 같은 설정값이 @ConfigurationProperties로 바인딩되어 빈 생성에 쓰인다." },
    ],
    flowNote:
      "--debug로 실행하거나 debug=true를 설정하면 CONDITIONS EVALUATION REPORT가 출력되어, 어떤 자동 설정이 왜 적용되고 왜 빠졌는지 볼 수 있다. Actuator의 /actuator/conditions도 같은 정보를 준다.",
    concepts: [
      { term: "@SpringBootApplication", desc: "@Configuration + @EnableAutoConfiguration + @ComponentScan을 합친 어노테이션." },
      { term: "@ConditionalOnMissingBean", desc: "같은 타입의 빈이 없을 때만 등록. 사용자가 덮어쓸 수 있는 이유." },
      { term: "Starter", desc: "관련 라이브러리와 자동 설정을 한 번에 가져오는 의존성 묶음(spring-boot-starter-web 등)." },
      { term: "exclude", desc: "@SpringBootApplication(exclude = ...)나 spring.autoconfigure.exclude로 특정 자동 설정을 끈다." },
    ],
    code: [
      {
        file: "JacksonCustom.java",
        lang: "Spring Boot 3",
        code: `// 자동 설정된 ObjectMapper를 통째로 바꾸기보다 커스터마이저로 일부만 조정 (권장)
@Configuration
class JacksonConfig {
    @Bean
    Jackson2ObjectMapperBuilderCustomizer customizer() {
        return b -> b.featuresToDisable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS)
                     .timeZone(TimeZone.getTimeZone("Asia/Seoul"));
    }
}

// ❌ ObjectMapper 빈을 직접 만들면 자동 설정이 물러나 Boot 기본 설정(모듈 등록 등)이 사라질 수 있음
// @Bean ObjectMapper objectMapper() { return new ObjectMapper(); }

// 내 라이브러리용 자동 설정 만들기
@AutoConfiguration
@ConditionalOnClass(SlackClient.class)
@EnableConfigurationProperties(SlackProperties.class)
class SlackAutoConfiguration {
    @Bean
    @ConditionalOnMissingBean                       // 사용자가 직접 만들면 이건 생략
    @ConditionalOnProperty(prefix = "slack", name = "enabled", havingValue = "true")
    SlackClient slackClient(SlackProperties props) { return new SlackClient(props.webhookUrl()); }
}
// src/main/resources/META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports
// com.yg.slack.SlackAutoConfiguration`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `$ java -jar app.jar --debug | grep -A3 DataSourceAutoConfiguration
   DataSourceAutoConfiguration matched:
      - @ConditionalOnClass found required classes 'javax.sql.DataSource' (OnClassCondition)
   ...
   MongoAutoConfiguration:
      Did not match:
         - @ConditionalOnClass did not find required class 'com.mongodb.client.MongoClient'`,
      },
    ],
    points: [
      "자동 설정을 바꾸고 싶으면 먼저 application.yml 속성으로 가능한지 보고, 다음으로 Customizer 빈, 마지막으로 빈 직접 정의 순서로 접근한다.",
      "예상치 못한 빈이 생기거나 빠지면 --debug의 조건 평가 보고서를 본다.",
      "필요 없는 starter를 넣지 않는다. 클래스패스에 있으면 자동 설정이 동작해 시작 시간과 메모리를 쓴다.",
    ],
    qa: [
      {
        q: "Spring Boot 자동 설정은 어떻게 동작하나요?",
        a: "@EnableAutoConfiguration이 각 라이브러리의 AutoConfiguration.imports 파일에 등록된 자동 설정 클래스를 읽고, @ConditionalOnClass, @ConditionalOnMissingBean, @ConditionalOnProperty 같은 조건을 평가해 통과한 설정만 빈으로 등록합니다. 사용자가 같은 타입의 빈을 정의하면 자동 설정 빈은 등록되지 않습니다.",
      },
    ],
    related: ["프로파일과 설정 바인딩", "빈 생명주기", "Gradle과 Maven"],
  },

  "프로파일과 설정 바인딩": {
    summary: "프로파일은 local, dev, prod처럼 환경별로 다른 설정과 빈을 쓰게 해 주는 기능이고, @ConfigurationProperties는 설정 파일의 값을 타입이 있는 객체로 묶어 주입한다. 비밀값은 설정 파일이 아니라 환경 변수나 시크릿 저장소로 넣는다.",
    level: "기초",
    tags: ["Spring Boot", "설정"],
    updated: "2026-12-10",
    analogy:
      "여행 짐 꾸리기 체크리스트다. 공통 짐(application.yml)은 항상 챙기고, 바다 여행(prod)이면 수영복, 산 여행(local)이면 등산화를 추가한다. 여권 번호(비밀번호)는 리스트에 적지 않고 지갑(환경 변수)에 따로 둔다.",
    why: "로컬에서는 H2, 운영에서는 MySQL을 쓰고, 운영에서만 실제 결제 API를 호출하는 식의 환경 분리는 모든 프로젝트에 필요하다. 설정값을 @Value로 여기저기 흩어 쓰면 오타와 타입 오류를 시작 전에 잡지 못한다.",
    flow: [
      { title: "공통 설정", desc: "application.yml에 모든 환경 공통 값을 둔다." },
      { title: "프로파일 설정", desc: "application-local.yml, application-prod.yml에 환경별 값만 덮어쓴다." },
      { title: "프로파일 활성화", desc: "SPRING_PROFILES_ACTIVE=prod 환경 변수나 --spring.profiles.active=prod로 켠다." },
      { title: "우선순위", desc: "명령행 인자 > 환경 변수 > 프로파일 파일 > 기본 파일 순으로 나중 것이 이긴다." },
      { title: "타입 바인딩", desc: "@ConfigurationProperties(\"app.payment\")가 하위 값을 record에 담고, 검증 어노테이션으로 시작 시 검사한다." },
    ],
    flowNote:
      "환경 변수는 APP_PAYMENT_TIMEOUT처럼 대문자와 밑줄로 쓰면 app.payment.timeout에 자동 매핑된다(relaxed binding). 컨테이너와 Kubernetes에서 설정을 주입하기 좋다.",
    concepts: [
      { term: "@Profile", desc: "특정 프로파일에서만 빈을 등록한다(@Profile(\"!prod\")처럼 부정도 가능)." },
      { term: "@ConfigurationProperties", desc: "접두사 아래 설정을 객체로 바인딩. 자동 완성, 타입 변환(Duration, DataSize), 검증 지원." },
      { term: "@Value", desc: "값 하나를 주입. 간단하지만 흩어지기 쉽고 검증이 약하다." },
      { term: "spring.config.import", desc: "외부 설정 파일, Vault, AWS Parameter Store 등을 추가로 읽어 온다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  application:
    name: shop
app:
  payment:
    base-url: https://sandbox.pay.example.com
    timeout: 3s                     # Duration으로 자동 변환
    retry: 2
---
spring:
  config:
    activate:
      on-profile: prod
app:
  payment:
    base-url: https://api.pay.example.com
    api-key: \${PAYMENT_API_KEY}      # 비밀값은 환경 변수로`,
      },
      {
        file: "PaymentProperties.java",
        lang: "Spring Boot 3",
        code: `@ConfigurationProperties("app.payment")
@Validated
public record PaymentProperties(
    @NotBlank String baseUrl,
    @NotNull Duration timeout,
    @Min(0) @Max(5) int retry,
    String apiKey
) {}

@SpringBootApplication
@ConfigurationPropertiesScan                   // record 설정 클래스 자동 등록
public class ShopApplication { }

@Service
@RequiredArgsConstructor
class PaymentClient {
    private final PaymentProperties props;     // 타입 있는 설정 주입
}

// 로컬 전용 빈
@Configuration
@Profile("local")
class LocalDataInit {
    @Bean CommandLineRunner seed(ProductRepository repo) { return args -> repo.save(new Product("테스트 상품")); }
}`,
      },
    ],
    points: [
      "비밀번호, API 키, 토큰은 Git에 올라가는 설정 파일에 쓰지 않는다. 환경 변수, Kubernetes Secret, Vault 같은 저장소로 주입한다.",
      "관련 설정이 여러 개면 @Value 대신 @ConfigurationProperties + record로 묶고 @Validated로 시작 시점에 검증한다.",
      "운영 프로파일은 기본값으로 두지 않는다. 실수로 로컬에서 운영 DB에 붙는 사고를 막는다.",
      "spring-boot-configuration-processor를 추가하면 IDE에서 내 설정 키도 자동 완성된다.",
    ],
    qa: [
      {
        q: "@Value와 @ConfigurationProperties의 차이는?",
        a: "@Value는 값 하나를 필드에 주입하는 간단한 방식이고, @ConfigurationProperties는 접두사 아래 여러 값을 타입이 있는 객체로 묶어 바인딩합니다. 후자는 relaxed binding, Duration 같은 타입 변환, Bean Validation 검증, IDE 자동 완성을 지원해 설정이 많을 때 더 안전합니다.",
      },
    ],
    related: ["자동 설정", "빈 생명주기", "외부 API 호출(RestClient)"],
  },

  "캐시 적용(@Cacheable)": {
    summary: "Spring의 캐시 추상화는 @Cacheable, @CachePut, @CacheEvict 어노테이션으로 메서드 결과를 캐시에 저장하고 꺼낸다. 저장소(Caffeine 로컬 캐시, Redis 원격 캐시)는 설정으로 바꿀 수 있다.",
    level: "중급",
    tags: ["Spring", "캐시", "성능"],
    updated: "2026-12-10",
    analogy:
      "자주 받는 질문의 답을 포스트잇에 적어 모니터에 붙여 두는 것이다. 같은 질문(같은 인자)이 오면 다시 찾아보지 않고 포스트잇을 읽는다(@Cacheable). 답이 바뀌면 포스트잇을 떼거나(@CacheEvict) 새로 쓴다(@CachePut).",
    why: "코드 목록, 상품 상세, 설정값처럼 자주 읽고 거의 안 바뀌는 데이터를 매번 DB에서 읽으면 낭비다. 어노테이션 하나로 캐시를 붙일 수 있지만, 키 설계와 무효화, 프록시 제약을 모르면 오래된 데이터나 캐시 미적용 문제가 생긴다.",
    flow: [
      { title: "호출", desc: "프록시가 메서드 호출을 가로채 캐시 이름과 키(기본은 매개변수)를 계산한다." },
      { title: "캐시 확인", desc: "캐시에 값이 있으면 메서드를 실행하지 않고 바로 반환한다." },
      { title: "미스 시 실행", desc: "없으면 메서드를 실행하고 결과를 캐시에 저장한다." },
      { title: "무효화", desc: "데이터를 바꾸는 메서드에 @CacheEvict를 붙여 해당 키나 전체를 지운다." },
    ],
    flowNote:
      "캐시도 프록시 기반이라 같은 클래스 안에서 부르면 적용되지 않는다. 또 반환 객체를 그대로 캐시에 두므로, 로컬 캐시에서 꺼낸 객체를 수정하면 캐시 내용까지 바뀐다. 불변 DTO를 캐시한다.",
    concepts: [
      { term: "@Cacheable", desc: "캐시에 있으면 반환, 없으면 실행 후 저장." },
      { term: "@CacheEvict", desc: "캐시 삭제. allEntries = true면 해당 캐시 전체." },
      { term: "@CachePut", desc: "항상 실행하고 결과로 캐시를 갱신." },
      { term: "로컬 vs 원격", desc: "Caffeine은 JVM 메모리라 매우 빠르지만 서버마다 따로 있다. Redis는 서버 간 공유되지만 네트워크 비용이 있다." },
      { term: "키 설계", desc: "key = \"#id\"처럼 SpEL로 지정. 여러 인자·사용자별 캐시는 키에 모두 반영해야 섞이지 않는다." },
    ],
    code: [
      {
        file: "build.gradle.kts / application.yml",
        lang: "Config",
        code: `// build.gradle.kts
implementation("org.springframework.boot:spring-boot-starter-cache")
implementation("com.github.ben-manes.caffeine:caffeine")

# application.yml
spring:
  cache:
    type: caffeine
    cache-names: codes, products
    caffeine:
      spec: maximumSize=10000,expireAfterWrite=10m`,
      },
      {
        file: "ProductQueryService.java",
        lang: "Spring Boot 3",
        code: `@SpringBootApplication
@EnableCaching
public class ShopApplication { }

@Service
@RequiredArgsConstructor
public class ProductQueryService {
    private final ProductRepository repository;

    @Cacheable(cacheNames = "products", key = "#id", unless = "#result == null")
    public ProductDto get(Long id) {
        return repository.findById(id).map(ProductDto::from).orElse(null);
    }

    @Cacheable(cacheNames = "products", key = "'list:' + #category + ':' + #page")
    public List<ProductDto> list(String category, int page) { /* ... */ return List.of(); }
}

@Service
@RequiredArgsConstructor
class ProductCommandService {
    private final ProductRepository repository;

    @Transactional
    @CacheEvict(cacheNames = "products", allEntries = true)   // 목록 캐시까지 비우기
    public void update(Long id, ProductUpdate req) {
        repository.findById(id).orElseThrow().apply(req);
    }
}`,
      },
    ],
    points: [
      "모든 캐시에 크기 제한과 만료 시간을 둔다. 무한 캐시는 메모리 누수다.",
      "서버가 여러 대인데 로컬 캐시를 쓰면 서버마다 값이 다를 수 있다. 바뀌면 안 되는 데이터는 Redis로, 짧은 불일치를 감수할 수 있으면 로컬 캐시 + 짧은 TTL.",
      "캐시는 불변 DTO에 적용하고, 엔티티를 직접 캐시하지 않는다(지연 로딩 프록시, 영속성 문제).",
      "캐시 적중률(hit ratio)을 메트릭으로 확인한다. 적중률이 낮은 캐시는 메모리만 쓴다.",
    ],
    qa: [
      {
        q: "@Cacheable이 동작하지 않는 경우는?",
        a: "@EnableCaching이 없거나, 같은 클래스 내부에서 호출해 프록시를 거치지 않거나, private 메서드이거나, 키가 매번 달라지는 경우입니다. 캐시도 AOP 프록시 기반이라 트랜잭션과 같은 제약을 가집니다.",
      },
    ],
    related: ["프록시 방식", "자기 호출 문제", "로깅과 MDC"],
  },

  "@Async와 스케줄링": {
    summary: "@Async는 메서드를 별도 스레드 풀에서 비동기로 실행하고, @Scheduled는 정해진 주기나 cron 표현식으로 메서드를 자동 실행한다. 둘 다 스레드 풀 설정과 예외 처리를 직접 챙겨야 한다.",
    level: "중급",
    tags: ["Spring", "비동기", "배치"],
    updated: "2026-12-10",
    analogy:
      "@Async는 \"이거 처리해 놔\" 하고 쪽지를 넘긴 뒤 바로 내 일로 돌아가는 것이다(메일 발송을 기다리지 않음). @Scheduled는 알람 시계로, 매일 새벽 3시에 정산을 시작한다.",
    why: "회원가입 후 환영 메일, 주문 후 알림처럼 응답을 늦출 필요가 없는 작업은 비동기로 빼면 응답이 빨라진다. 하지만 기본 설정 그대로 쓰면 예외가 조용히 사라지고, 서버가 여러 대일 때 스케줄 작업이 중복 실행된다.",
    flow: [
      { title: "@Async 호출", desc: "프록시가 호출을 가로채 작업을 TaskExecutor에 넘기고 즉시 반환한다." },
      { title: "별도 스레드 실행", desc: "스레드 풀의 스레드가 메서드를 실행한다. 호출한 쪽의 트랜잭션과 ThreadLocal은 이어지지 않는다." },
      { title: "@Scheduled 등록", desc: "@EnableScheduling이면 스케줄러가 fixedRate, fixedDelay, cron에 맞춰 메서드를 호출한다." },
      { title: "중복 방지", desc: "서버가 여러 대면 모든 서버에서 실행된다. ShedLock 같은 분산 락으로 한 대만 실행되게 한다." },
    ],
    flowNote:
      "스케줄러는 기본적으로 스레드 하나로 모든 @Scheduled를 실행한다. 한 작업이 오래 걸리면 다른 작업이 밀린다. spring.task.scheduling.pool.size로 늘리거나 가상 스레드를 켠다.",
    concepts: [
      { term: "@EnableAsync / @EnableScheduling", desc: "각각 비동기와 스케줄링 기능을 켠다." },
      { term: "반환 타입", desc: "@Async 메서드는 void 또는 CompletableFuture를 반환한다. void의 예외는 AsyncUncaughtExceptionHandler로만 잡힌다." },
      { term: "fixedRate / fixedDelay / cron", desc: "시작 간격 고정 / 끝난 뒤 간격 / 달력 기반 표현식(초 분 시 일 월 요일)." },
      { term: "ShedLock", desc: "DB나 Redis에 락을 기록해 여러 서버 중 한 대만 스케줄 작업을 실행하게 하는 라이브러리." },
    ],
    code: [
      {
        file: "NotificationService.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@EnableAsync
@EnableScheduling
class AsyncConfig implements AsyncConfigurer {
    @Override
    public Executor getAsyncExecutor() {
        var ex = new ThreadPoolTaskExecutor();
        ex.setCorePoolSize(4); ex.setMaxPoolSize(8); ex.setQueueCapacity(500);
        ex.setThreadNamePrefix("async-");
        ex.initialize();
        return ex;
    }
    @Override
    public AsyncUncaughtExceptionHandler getAsyncUncaughtExceptionHandler() {
        return (e, method, params) -> LoggerFactory.getLogger("async").error("비동기 실패 {}", method.getName(), e);
    }
}

@Service
class MailService {
    @Async
    public void sendWelcome(String email) { /* SMTP 호출 2초 */ }
}

// 트랜잭션 커밋 후에 비동기 발송 (롤백됐는데 메일이 나가는 문제 방지)
@Component
@RequiredArgsConstructor
class SignUpListener {
    private final MailService mailService;
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void on(MemberJoined e) { mailService.sendWelcome(e.email()); }
}

// 스케줄 + 분산 락
@Component
class SettlementJob {
    @Scheduled(cron = "0 0 3 * * *", zone = "Asia/Seoul")      // 매일 03:00
    @SchedulerLock(name = "settlement", lockAtMostFor = "PT30M")
    public void run() { /* 정산 */ }
}`,
      },
    ],
    points: [
      "@Async용 스레드 풀을 직접 설정한다. 큐와 스레드 수에 상한을 두고 이름을 붙인다.",
      "DB 저장과 함께 하는 알림은 @TransactionalEventListener(AFTER_COMMIT)로 커밋 이후에 보낸다.",
      "메일·알림처럼 유실되면 안 되는 작업은 @Async(메모리)보다 메시지 큐나 Outbox 패턴이 안전하다. 서버가 재시작되면 메모리 큐의 작업은 사라진다.",
      "스케줄 작업은 서버 여러 대에서 중복 실행되지 않게 분산 락을 걸고, 실패 알림을 받을 수 있게 로그와 메트릭을 남긴다.",
    ],
    qa: [
      {
        q: "@Async 사용 시 주의할 점은?",
        a: "프록시 기반이라 자기 호출에는 적용되지 않고, 기본 실행기 설정이 상황에 맞지 않을 수 있어 스레드 풀을 직접 설정해야 합니다. void 메서드의 예외는 호출자에게 전달되지 않으므로 별도 핸들러가 필요하고, 호출한 쪽의 트랜잭션과 ThreadLocal 컨텍스트가 전파되지 않습니다.",
      },
    ],
    related: ["ExecutorService", "자기 호출 문제", "로깅과 MDC", "CompletableFuture"],
  },

  "로깅과 MDC": {
    summary: "Spring Boot는 SLF4J + Logback으로 로그를 남긴다. 레벨(ERROR~TRACE)을 상황에 맞게 쓰고, MDC에 요청 ID(traceId)를 넣으면 한 요청의 로그를 여러 줄, 여러 서버에 걸쳐 묶어 볼 수 있다.",
    level: "중급",
    tags: ["Spring", "운영", "로깅"],
    updated: "2026-12-10",
    analogy:
      "택배 송장 번호와 같다. 물건(요청)이 여러 물류 센터(서비스, 스레드)를 거쳐도 송장 번호(traceId)만 있으면 전체 이동 경로를 한 번에 조회할 수 있다. MDC는 그 번호를 모든 로그 줄에 자동으로 찍어 주는 도장이다.",
    why: "동시에 수백 개 요청이 처리되면 로그가 뒤섞여 \"이 오류가 어떤 요청의 것인지\" 알 수 없다. 장애 분석 시간의 대부분이 로그 찾기에 쓰인다. 레벨, 형식, 추적 ID만 잘 잡아도 분석 시간이 크게 줄어든다.",
    flow: [
      { title: "요청 진입", desc: "필터에서 요청 헤더의 traceId를 읽거나 새로 만들어 MDC.put(\"traceId\", id)." },
      { title: "로그 출력", desc: "로그 패턴의 %X{traceId}가 모든 로그 줄에 자동으로 찍힌다." },
      { title: "응답·정리", desc: "응답 헤더에 traceId를 넣어 주고, finally에서 MDC.clear()로 스레드를 정리한다." },
      { title: "수집·검색", desc: "로그를 JSON으로 출력해 ELK, Loki 같은 시스템에서 traceId로 검색한다." },
    ],
    flowNote:
      "Spring Boot 3에 Micrometer Tracing을 추가하면 traceId와 spanId를 자동으로 MDC에 넣고, 외부 호출 헤더로도 전파해 준다. 직접 필터를 만들 필요가 줄어든다.",
    concepts: [
      { term: "로그 레벨", desc: "ERROR(즉시 대응), WARN(주의), INFO(주요 흐름), DEBUG(개발용 상세), TRACE(매우 상세)." },
      { term: "MDC", desc: "Mapped Diagnostic Context. 스레드별 키-값 저장소로, 로그 패턴에서 꺼내 쓴다. ThreadLocal 기반." },
      { term: "구조화 로그", desc: "JSON 형식 로그. Spring Boot 3.4+는 logging.structured.format.console로 기본 지원한다." },
      { term: "파라미터 로그", desc: "log.info(\"id={}\", id)처럼 {}를 쓰면 레벨이 꺼져 있을 때 문자열을 만들지 않는다." },
    ],
    code: [
      {
        file: "TraceIdFilter.java",
        lang: "Spring Boot 3",
        code: `@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class TraceIdFilter extends OncePerRequestFilter {
    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String traceId = Optional.ofNullable(req.getHeader("X-Trace-Id"))
                .orElse(UUID.randomUUID().toString().substring(0, 8));
        MDC.put("traceId", traceId);
        res.setHeader("X-Trace-Id", traceId);
        try {
            chain.doFilter(req, res);
        } finally {
            MDC.clear();                       // ✅ 스레드 재사용 시 이전 값이 남지 않게
        }
    }
}

@Slf4j
@Service
class OrderService {
    void order(Long id) {
        log.info("주문 시작 orderId={}", id);                 // ✅ 파라미터 방식
        // log.debug("상세: " + bigObject.toString());       // ❌ 레벨이 꺼져도 문자열 생성
        try { /* ... */ }
        catch (Exception e) {
            log.error("주문 실패 orderId={}", id, e);         // ✅ 마지막 인자로 예외 → 스택 트레이스 출력
        }
    }
}`,
      },
      {
        file: "application.yml",
        lang: "YAML",
        code: `logging:
  pattern:
    console: "%d{HH:mm:ss.SSS} %-5level [%X{traceId:-}] %logger{36} - %msg%n"
  level:
    root: INFO
    com.yg: DEBUG                         # 내 코드만 상세하게
    org.hibernate.SQL: DEBUG              # 실행 SQL (운영에선 끄기)

# 출력 예
# 10:15:02.123 INFO  [a1b2c3d4] c.y.order.OrderService - 주문 시작 orderId=42
# 10:15:02.180 ERROR [a1b2c3d4] c.y.order.OrderService - 주문 실패 orderId=42`,
      },
    ],
    points: [
      "예외 로그는 메시지만이 아니라 예외 객체를 마지막 인자로 넘겨 스택 트레이스를 남긴다.",
      "비밀번호, 토큰, 카드 번호, 주민번호 같은 민감 정보는 로그에 남기지 않는다. 필요하면 마스킹한다.",
      "@Async, CompletableFuture 같은 다른 스레드로 넘어가면 MDC가 사라진다. TaskDecorator로 MDC를 복사하거나 Micrometer Context Propagation을 쓴다.",
      "운영에서는 JSON 구조화 로그로 출력해 수집 시스템에서 필드로 검색하게 한다.",
    ],
    qa: [
      {
        q: "MDC란 무엇이고 왜 쓰나요?",
        a: "스레드별로 키-값을 저장해 로그 패턴에서 꺼내 쓸 수 있게 하는 로깅 컨텍스트입니다. 요청마다 traceId를 넣어 두면 동시에 처리되는 여러 요청의 로그 중 특정 요청의 로그만 묶어 볼 수 있습니다. ThreadLocal 기반이라 요청이 끝나면 반드시 정리해야 합니다.",
      },
    ],
    related: ["@Async와 스케줄링", "필터 vs 인터셉터", "외부 API 호출(RestClient)"],
  },

  "외부 API 호출(RestClient)": {
    summary: "RestClient(Spring 6.1+)는 동기 HTTP 호출을 위한 현대적인 API로, RestTemplate을 대체한다. 기본 URL, 헤더, 타임아웃, 오류 처리를 빌더로 한곳에 설정하고, 선언형 HTTP 인터페이스(@HttpExchange)로 더 간단히 쓸 수도 있다.",
    level: "중급",
    tags: ["Spring", "HTTP", "외부 연동"],
    updated: "2026-12-10",
    analogy:
      "자주 연락하는 거래처 전용 전화기를 만들어 두는 것이다. 번호(기본 URL), 인사말(공통 헤더), 통화 제한 시간(타임아웃), 문제가 생겼을 때 대응 매뉴얼(오류 처리)을 미리 설정해 두면 매번 같은 준비를 반복하지 않는다.",
    why: "결제, 지도, 알림, 사내 다른 서비스 등 외부 API 호출은 거의 모든 서비스에 있다. 타임아웃 없이 호출하면 상대 서버가 느려질 때 우리 서버의 스레드가 모두 묶여 함께 죽는다. 오류 응답 처리와 로깅도 한곳에서 일관되게 해야 한다.",
    flow: [
      { title: "클라이언트 생성", desc: "RestClient.Builder로 baseUrl, 기본 헤더, 타임아웃이 설정된 요청 팩토리를 묶어 빈으로 만든다." },
      { title: "요청", desc: "client.get().uri(\"/users/{id}\", id).retrieve()로 요청을 보낸다." },
      { title: "응답 변환", desc: "body(User.class)로 JSON을 객체로 바꾼다. 4xx/5xx면 기본적으로 예외가 난다." },
      { title: "오류 처리", desc: "onStatus로 상태 코드별 예외를 업무 예외로 바꾼다." },
    ],
    flowNote:
      "타임아웃은 연결 타임아웃(서버에 연결하기까지)과 읽기 타임아웃(응답을 기다리는 시간) 두 가지를 모두 설정한다. 기본값은 사실상 무제한인 경우가 많다.",
    concepts: [
      { term: "RestClient", desc: "Spring 6.1+의 동기 HTTP 클라이언트. 플루언트 API." },
      { term: "RestTemplate", desc: "예전 동기 클라이언트. 유지보수 모드라 새 코드는 RestClient를 쓴다." },
      { term: "WebClient", desc: "WebFlux의 논블로킹 클라이언트. 리액티브 앱이나 스트리밍에 쓴다." },
      { term: "@HttpExchange", desc: "인터페이스에 어노테이션만 붙이면 구현체를 만들어 주는 선언형 HTTP 클라이언트(Feign과 비슷)." },
    ],
    code: [
      {
        file: "PaymentClientConfig.java",
        lang: "Spring Boot 3.4",
        code: `@Configuration
class PaymentClientConfig {
    @Bean
    RestClient paymentRestClient(RestClient.Builder builder, PaymentProperties props) {
        var settings = ClientHttpRequestFactorySettings.defaults()
            .withConnectTimeout(Duration.ofSeconds(1))       // 연결 타임아웃
            .withReadTimeout(props.timeout());               // 응답 대기 타임아웃
        return builder
            .baseUrl(props.baseUrl())
            .defaultHeader("Authorization", "Bearer " + props.apiKey())
            .requestFactory(ClientHttpRequestFactoryBuilder.detect().build(settings))
            .defaultStatusHandler(HttpStatusCode::is4xxClientError, (req, res) -> {
                throw new BusinessException(ErrorCode.PAYMENT_REJECTED, "status=" + res.getStatusCode());
            })
            .build();
    }
}

@Component
@RequiredArgsConstructor
class PaymentClient {
    private final RestClient paymentRestClient;

    PaymentResponse approve(PaymentRequest req) {
        return paymentRestClient.post()
            .uri("/v1/payments")
            .body(req)
            .retrieve()
            .body(PaymentResponse.class);
    }
}`,
      },
      {
        file: "UserApi.java",
        lang: "Spring Boot 3",
        code: `// 선언형 HTTP 인터페이스
@HttpExchange("/users")
interface UserApi {
    @GetExchange("/{id}") UserDto get(@PathVariable Long id);
    @PostExchange UserDto create(@RequestBody CreateUser req);
}

@Bean
UserApi userApi(RestClient.Builder builder) {
    RestClient client = builder.baseUrl("http://user-service").build();
    return HttpServiceProxyFactory.builderFor(RestClientAdapter.create(client)).build()
        .createClient(UserApi.class);
}
// 사용: userApi.get(42L)`,
      },
    ],
    points: [
      "모든 외부 호출에 연결·읽기 타임아웃을 설정한다. 상대가 느려져도 우리 서버가 함께 멈추지 않게 한다.",
      "RestClient.Builder는 Spring Boot가 주입해 주는 것을 쓴다. 공통 메시지 변환기와 관측(메트릭, 트레이싱)이 자동으로 연결된다.",
      "외부 API별로 클라이언트 빈을 분리해 각자 타임아웃과 오류 처리를 다르게 둔다.",
      "외부 호출을 @Transactional 안에서 하지 않는다. 응답을 기다리는 동안 DB 커넥션을 붙잡는다.",
    ],
    qa: [
      {
        q: "RestTemplate, WebClient, RestClient의 차이는?",
        a: "RestTemplate은 오래된 동기 클라이언트로 유지보수 모드입니다. WebClient는 WebFlux 기반 논블로킹 클라이언트로 리액티브 앱에 적합합니다. RestClient는 Spring 6.1에 추가된 동기 클라이언트로 WebClient와 비슷한 플루언트 API를 제공해, MVC 애플리케이션의 새 코드에 권장됩니다.",
      },
    ],
    related: ["타임아웃·재시도·서킷 브레이커", "프로파일과 설정 바인딩", "커스텀 예외 설계", "로깅과 MDC"],
  },

  "타임아웃·재시도·서킷 브레이커": {
    summary: "외부 시스템 장애가 우리 서비스로 번지지 않게 막는 세 가지 장치다. 타임아웃은 기다리는 시간을 제한하고, 재시도는 일시적 실패를 다시 시도하며, 서킷 브레이커는 계속 실패하는 대상 호출을 잠시 끊어 빠르게 실패시킨다.",
    level: "심화",
    tags: ["Spring", "장애 대응", "Resilience4j"],
    updated: "2026-12-10",
    analogy:
      "집의 전기 차단기와 같다. 어느 콘센트에서 계속 합선(외부 API 장애)이 나면 차단기가 내려가(Open) 그 회로를 끊어 집 전체(우리 서비스)가 타지 않게 한다. 잠시 후 조심스럽게 다시 올려 보고(Half-Open) 괜찮으면 다시 쓴다(Closed).",
    why: "결제사 API가 30초씩 응답을 안 주면, 우리 서버의 요청 스레드가 모두 그 응답을 기다리다 다른 기능까지 멈춘다. 이것이 장애 전파(연쇄 장애)다. MSA나 외부 연동이 많은 서비스에서 필수적인 안정성 패턴이다.",
    flow: [
      { title: "타임아웃", desc: "모든 외부 호출에 연결·읽기 시간 제한을 둔다. 기다림의 상한이 정해진다." },
      { title: "재시도", desc: "네트워크 순간 오류, 503 같은 일시적 실패는 짧은 간격(지수 백오프 + 지터)으로 몇 번 다시 시도한다." },
      { title: "서킷 Closed", desc: "정상 상태. 호출 결과를 기록하며 실패율을 계산한다." },
      { title: "서킷 Open", desc: "실패율이 임계치(예: 50%)를 넘으면 일정 시간 호출을 보내지 않고 즉시 실패시키거나 대체 응답(fallback)을 준다." },
      { title: "Half-Open → Closed", desc: "대기 시간이 지나면 몇 건만 시험 호출해 성공하면 Closed로, 실패하면 다시 Open으로." },
    ],
    flowNote:
      "재시도는 반드시 멱등한 요청에만 한다. 결제 승인처럼 두 번 실행되면 안 되는 요청을 재시도하면 이중 결제가 된다. 멱등 키를 함께 보내거나 재시도하지 않는다.",
    concepts: [
      { term: "지수 백오프 + 지터", desc: "재시도 간격을 1s, 2s, 4s처럼 늘리고 무작위 값을 섞어 모든 클라이언트가 동시에 재시도하는 것을 막는다." },
      { term: "서킷 브레이커 상태", desc: "Closed(정상), Open(차단), Half-Open(시험)." },
      { term: "Fallback", desc: "실패 시 대체 응답. 추천 목록 대신 인기 상품, 실시간 재고 대신 \"확인 중\" 등." },
      { term: "Bulkhead", desc: "외부 시스템별 동시 호출 수를 제한해, 하나가 느려져도 다른 기능의 자원을 빼앗지 않게 한다." },
      { term: "Resilience4j", desc: "Spring 생태계의 표준 장애 대응 라이브러리. 서킷 브레이커, 재시도, 타임 리미터, 벌크헤드 제공." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "Resilience4j",
        code: `resilience4j:
  circuitbreaker:
    instances:
      recommend:
        sliding-window-size: 20              # 최근 20건 기준
        failure-rate-threshold: 50           # 실패율 50% 넘으면 Open
        slow-call-duration-threshold: 2s     # 2초 넘으면 느린 호출로 집계
        slow-call-rate-threshold: 50
        wait-duration-in-open-state: 10s     # 10초 후 Half-Open
        permitted-number-of-calls-in-half-open-state: 3
  retry:
    instances:
      recommend:
        max-attempts: 3
        wait-duration: 200ms
        enable-exponential-backoff: true
        retry-exceptions:
          - org.springframework.web.client.ResourceAccessException   # 연결·타임아웃 오류만`,
      },
      {
        file: "RecommendClient.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
@Slf4j
class RecommendClient {
    private final RestClient recommendRestClient;     // 읽기 타임아웃 1초 설정됨

    @CircuitBreaker(name = "recommend", fallbackMethod = "popular")
    @Retry(name = "recommend")
    public List<ProductDto> forUser(Long userId) {
        return recommendRestClient.get().uri("/recommend/{id}", userId)
            .retrieve().body(new ParameterizedTypeReference<>() {});
    }

    // 서킷 Open 또는 모든 재시도 실패 시
    private List<ProductDto> popular(Long userId, Throwable t) {
        log.warn("추천 API 실패, 인기 상품으로 대체: {}", t.toString());
        return popularCache.top10();
    }
}
// Resilience4j 기본 순서: Retry(바깥) → CircuitBreaker(안쪽) → 실제 호출`,
      },
    ],
    points: [
      "타임아웃 없는 외부 호출은 장애의 씨앗이다. 가장 먼저, 반드시 설정한다.",
      "재시도는 일시적 오류(연결 실패, 타임아웃, 503)에만, 멱등한 요청에만 적용한다. 400 같은 클라이언트 오류는 재시도해도 같다.",
      "재시도 횟수 × 타임아웃이 사용자 응답 시간 예산 안에 들어가는지 계산한다.",
      "서킷 상태 변화를 메트릭과 알림으로 받아야 장애를 빨리 인지한다. Actuator와 Micrometer로 노출된다.",
    ],
    qa: [
      {
        q: "서킷 브레이커 패턴을 설명해 주세요.",
        a: "외부 호출의 실패율을 추적하다가 임계치를 넘으면 회로를 Open해 일정 시간 호출을 보내지 않고 즉시 실패나 대체 응답을 반환합니다. 시간이 지나면 Half-Open으로 일부 호출을 시험해 성공하면 Closed로 복구합니다. 장애가 난 서비스에 계속 요청해 자원을 낭비하고 연쇄 장애가 나는 것을 막습니다.",
      },
      {
        q: "재시도를 설계할 때 주의할 점은?",
        a: "멱등한 요청에만 적용하고, 일시적 오류만 재시도하며, 지수 백오프와 지터로 간격을 두어 재시도 폭주를 막아야 합니다. 또 전체 재시도 시간이 상위 타임아웃을 넘지 않도록 하고, 서킷 브레이커와 함께 써서 장애 중인 대상에 재시도가 쌓이지 않게 합니다.",
      },
    ],
    related: ["외부 API 호출(RestClient)", "프록시 방식", "@Async와 스케줄링"],
  },

  "API 문서화(Swagger·REST Docs)": {
    summary: "API 문서는 springdoc-openapi(Swagger UI)로 코드에서 자동 생성하거나, Spring REST Docs로 테스트를 통과한 요청·응답만 문서로 만든다. 빠른 공유는 Swagger, 정확성 보장은 REST Docs가 강점이다.",
    level: "기초",
    tags: ["Spring", "문서화", "협업"],
    updated: "2026-12-10",
    analogy:
      "Swagger는 가게 앞 자동 메뉴판이다. 메뉴를 바꾸면 바로 반영되고 손님이 눌러서 맛보기(Try it out)도 할 수 있다. REST Docs는 실제로 요리를 만들어 본 사진(테스트 결과)으로만 메뉴판을 만든다. 사진이 없으면 메뉴에 올라가지 않으니 거짓 메뉴가 없다.",
    why: "프론트엔드, 앱, 다른 팀이 우리 API를 쓰려면 정확한 문서가 필요하다. 문서를 손으로 관리하면 코드와 금방 어긋난다. 코드나 테스트에서 자동으로 만들면 항상 최신 상태를 유지한다.",
    flow: [
      { title: "Swagger: 의존성 추가", desc: "springdoc-openapi-starter-webmvc-ui를 추가하면 /swagger-ui.html이 생긴다." },
      { title: "Swagger: 설명 보강", desc: "@Operation, @Schema로 설명과 예시를 붙인다." },
      { title: "REST Docs: 테스트 작성", desc: "MockMvc 테스트에서 document(...)로 요청·응답 필드를 기술한다. 기술하지 않은 필드가 있으면 테스트가 실패한다." },
      { title: "REST Docs: 문서 빌드", desc: "테스트가 만든 스니펫을 Asciidoctor로 HTML 문서로 합친다." },
    ],
    flowNote:
      "두 방식을 섞는 방법도 있다. restdocs-api-spec 같은 도구로 REST Docs 테스트에서 OpenAPI 스펙을 생성해 Swagger UI로 보여 주면, 정확성과 편의성을 함께 얻는다.",
    concepts: [
      { term: "OpenAPI", desc: "REST API를 기술하는 표준 스펙(YAML/JSON). Swagger UI, 코드 생성기가 이를 읽는다." },
      { term: "springdoc-openapi", desc: "Spring Boot 3용 OpenAPI 자동 생성 라이브러리." },
      { term: "Spring REST Docs", desc: "테스트 기반 문서화. 문서와 실제 동작이 어긋날 수 없다." },
      { term: "운영 노출 주의", desc: "Swagger UI를 운영에 공개하면 공격 표면이 된다. 프로파일로 끄거나 인증을 건다." },
    ],
    code: [
      {
        file: "OrderController.java",
        lang: "springdoc-openapi",
        code: `// build.gradle.kts
// implementation("org.springdoc:springdoc-openapi-starter-webmvc-ui:2.8.9")

@Tag(name = "주문", description = "주문 생성·조회")
@RestController
@RequestMapping("/api/orders")
class OrderController {

    @Operation(summary = "주문 생성", description = "재고를 차감하고 주문을 만든다")
    @ApiResponse(responseCode = "201", description = "생성됨")
    @ApiResponse(responseCode = "409", description = "재고 부족 (ORDER_002)")
    @PostMapping
    ResponseEntity<OrderResponse> create(@Valid @RequestBody OrderRequest req) { /* ... */ return null; }
}

record OrderRequest(
    @Schema(description = "상품 ID", example = "42") @NotNull Long productId,
    @Schema(description = "수량", example = "2", minimum = "1") @Min(1) int quantity
) {}

# application-prod.yml: 운영에선 끄기
springdoc:
  swagger-ui:
    enabled: false
  api-docs:
    enabled: false`,
      },
      {
        file: "OrderControllerDocsTest.java",
        lang: "Spring REST Docs",
        code: `@WebMvcTest(OrderController.class)
@AutoConfigureRestDocs
class OrderControllerDocsTest {
    @Autowired MockMvc mvc;
    @MockitoBean OrderService orderService;

    @Test
    void 주문_생성() throws Exception {
        given(orderService.create(any())).willReturn(new OrderResponse(1L, "CREATED"));

        mvc.perform(post("/api/orders").contentType(APPLICATION_JSON)
                .content("{\\"productId\\":42,\\"quantity\\":2}"))
            .andExpect(status().isCreated())
            .andDo(document("order-create",
                requestFields(
                    fieldWithPath("productId").description("상품 ID"),
                    fieldWithPath("quantity").description("수량")),
                responseFields(
                    fieldWithPath("orderId").description("주문 ID"),
                    fieldWithPath("status").description("주문 상태"))));
        // 응답에 문서화하지 않은 필드가 생기면 이 테스트가 실패한다
    }
}`,
      },
    ],
    points: [
      "작은 팀, 빠른 개발에는 Swagger로 시작하고, 외부 공개 API나 정확성이 중요한 API는 REST Docs를 고려한다.",
      "에러 코드 목록과 인증 방법도 문서에 포함한다. 성공 응답만 있는 문서는 반쪽짜리다.",
      "운영 환경에서는 Swagger UI를 끄거나 인증 뒤에 둔다.",
    ],
    qa: [
      {
        q: "Swagger와 Spring REST Docs의 차이는?",
        a: "Swagger(springdoc)는 컨트롤러 코드와 어노테이션을 분석해 문서를 자동 생성하고 브라우저에서 바로 호출해 볼 수 있어 편리하지만, 어노테이션이 프로덕션 코드에 섞이고 실제 동작과 어긋날 수 있습니다. REST Docs는 테스트를 통과한 요청과 응답으로만 문서를 만들어 정확성이 보장되지만 테스트 작성 비용이 듭니다.",
      },
    ],
    related: ["응답 포맷", "요청 검증", "Spring 테스트 슬라이스"],
  },
};
