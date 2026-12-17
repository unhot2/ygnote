import type { Article } from "../types";

/** Java 탭: Spring 핵심 (IoC/DI, AOP, Boot) */
export const JAVA_SPRING_CORE_ARTICLES: Record<string, Article> = {
  "빈 생명주기": {
    summary: "Spring에서 '빈(Bean)'은 개발자 대신 Spring이 직접 만들고 관리해 주는 객체다. 빈 생명주기는 Spring이 객체를 만들어 필요한 부품을 끼우고, 초기화하고, 쓰다가, 서버를 끌 때 정리하기까지의 전체 과정을 말한다.",
    level: "중급",
    tags: ["Spring", "IoC"],
    updated: "2026-12-10",
    analogy:
      "회사에서 신입 직원을 뽑아 일 시키는 과정과 같다. 채용하고(객체 생성) → 노트북과 사원증을 지급한 뒤(필요한 부품 연결) → 오리엔테이션을 하고(초기화) → 실무에 투입했다가(사용) → 퇴사할 때 장비를 반납받는다(정리). 노트북을 받기도 전에 일을 시키면 문제가 생기듯, Spring도 부품을 다 연결한 뒤에 초기화 작업을 해야 안전하다.",
    why: "서버가 켜질 때 DB에서 공통 코드 목록을 미리 불러오거나, 서버를 끌 때 열어 둔 연결을 깔끔하게 닫고 싶을 때가 있다. 이때 초기화 코드를 아무 곳(특히 생성자 안)에나 넣으면 필요한 부품이 아직 연결되지 않았거나, 트랜잭션(DB 작업을 하나로 묶어 처리하는 기능) 같은 부가 기능이 동작하지 않아 오류가 난다.",
    flow: [
      { title: "1. 빈 목록 찾기", desc: "@Component, @Bean 표시가 붙은 클래스들을 훑어 'Spring이 관리할 객체 목록'을 만든다." },
      { title: "2. 객체 만들기", desc: "생성자를 불러 실제 객체를 만든다. 생성자로 부품을 받는 방식(생성자 주입)이면 이때 부품도 함께 들어온다." },
      { title: "3. 부품 마저 끼우기", desc: "생성자 외에 필드나 세터(setter)로 받기로 한 부품이 있다면 이 단계에서 채워 넣는다." },
      { title: "4. 초기화 & 대리인 감싸기", desc: "@PostConstruct가 붙은 초기화 메서드를 실행한다. 그다음 BeanPostProcessor(빈 가공기)가 필요하면 트랜잭션 등을 대신 처리할 대리인(프록시) 객체로 감싼다." },
      { title: "5. 사용 후 종료 시 정리", desc: "서비스가 도는 동안 빈을 사용하다가, 서버를 끌 때 @PreDestroy가 붙은 메서드를 실행해 연결을 닫고 정리한다(싱글톤 빈만 해당)." },
    ],
    flowNote:
      "중요한 주의점이 있다. @PostConstruct는 대리인(프록시)으로 감싸기 전 원본 객체에서 실행되므로, 그 안에서 @Transactional(DB 묶음 처리) 메서드를 불러도 트랜잭션이 걸리지 않는다. 서버 시작 직후 트랜잭션이 필요한 작업은 모든 준비가 끝난 뒤 울리는 ApplicationReadyEvent에서 실행한다.",
    concepts: [
      { term: "@PostConstruct", desc: "Spring이 객체를 만들고 필요한 부품을 모두 연결해 준 직후, 딱 한 번 자동으로 실행되는 준비 메서드 표시다." },
      { term: "@PreDestroy", desc: "서버가 꺼지기 직전에 자동으로 실행되는 정리 메서드 표시다. DB 연결 닫기, 작업 스레드 정리 등에 쓴다." },
      { term: "BeanPostProcessor", desc: "빈이 만들어진 뒤 추가 가공을 해 주는 Spring 내부 장치다. 트랜잭션이나 캐시 같은 기능을 붙이는 대리인(프록시)이 이 단계에서 만들어진다." },
      { term: "ApplicationReadyEvent", desc: "서버가 모든 빈과 대리인 객체 준비까지 완전히 마치고 요청을 받을 수 있을 때 발생하는 신호다. 여기서는 @Transactional도 정상 동작한다." },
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
      "필요한 부품(의존성)은 가급적 생성자에서 받는다. 객체가 만들어지는 순간부터 부품이 비어 있는 일을 막고 테스트도 쉬워진다.",
      "초기화(@PostConstruct) 로직이 너무 무겁거나 실패하면 서버 자체가 켜지지 않는다. 꼭 필요한 가벼운 준비 작업만 넣는다.",
      "클라우드나 쿠버네티스 환경에서 서버를 끌 때 @PreDestroy가 끝까지 실행되려면 여유 시간이 필요하다. server.shutdown=graceful(진행 중인 요청과 정리를 마치고 안전하게 종료)과 유예 시간을 설정한다.",
    ],
    qa: [
      {
        q: "Spring 빈의 생명주기를 설명해 주세요.",
        a: "Spring이 빈(관리 대상 객체)을 생성하고 필요한 부품(의존성)을 넣어 준 뒤, @PostConstruct 같은 초기화 메서드를 실행합니다. 이어서 BeanPostProcessor를 거쳐 필요하면 트랜잭션 등을 처리하는 대리인(프록시) 객체로 감싼 뒤 서비스에서 사용하다가, 서버가 종료될 때 @PreDestroy 같은 정리 메서드를 호출하고 마무리합니다.",
      },
    ],
    related: ["빈 스코프", "순환 참조", "프록시 방식", "자동 설정"],
  },

  "빈 스코프": {
    summary: "빈 스코프(Scope)는 Spring이 관리하는 객체(빈)를 '몇 개 만들고, 언제까지 살려 둘지' 정하는 규칙이다. 기본값은 앱 전체에서 딱 1개만 만들어 돌려쓰는 싱글톤(Singleton)이고, 필요에 따라 요청할 때마다 새로 만들거나(prototype) 웹 요청·로그인 세션 동안만 유지(request·session)할 수 있다.",
    level: "중급",
    tags: ["Spring", "IoC"],
    updated: "2026-12-10",
    analogy:
      "싱글톤은 사무실에 한 대뿐인 공용 프린터다. 직원 모두가 같은 프린터를 함께 쓴다. prototype은 달라고 할 때마다 새것을 꺼내 주는 일회용 종이컵이고, request 스코프는 손님이 식당에 들어왔다가 나갈 때까지만 손에 쥐고 있는 주문 번호표다.",
    why: "기본값인 싱글톤 객체는 모든 사용자의 요청이 동시에 공유해서 쓴다. 만약 여기에 '현재 요청한 사용자 ID' 같은 변하는 값을 필드로 저장해 두면, A 사용자 처리 중에 B 사용자의 값이 덮어쓰여 남의 정보가 섞이는 큰 사고가 난다. 반대로 매번 새 객체가 필요한데 싱글톤에 그냥 연결해 두면 처음 만든 1개만 계속 재사용되는 문제가 생긴다.",
    flow: [
      { title: "1. singleton (기본값)", desc: "서버가 켜질 때 딱 1개만 만들어져 서버가 꺼질 때까지 모두가 함께 쓴다. 요청마다 바뀌는 값을 필드에 저장하면 절대 안 된다(무상태 유지)." },
      { title: "2. prototype", desc: "빈을 꺼낼 때마다 매번 새 객체를 만들어 준다. Spring은 만들어 주기만 할 뿐, 다 쓴 뒤 정리(@PreDestroy)까지는 챙기지 않는다." },
      { title: "3. request / session", desc: "웹 요청 1건이 끝나기 전까지(request), 또는 한 사용자의 로그인 세션이 유지되는 동안(session) 각각 하나씩 따로 만들어 쓴다." },
      { title: "4. 싱글톤과 짧은 스코프의 충돌", desc: "1개뿐인 싱글톤 안에 request나 prototype 빈을 그대로 끼워 넣으면, 처음 1번만 연결되고 고정되어 버린다. 이때는 가짜 대리인(프록시)이나 ObjectProvider(필요할 때 꺼내 오는 도우미)로 해결한다." },
    ],
    flowNote:
      "하나뿐인 싱글톤 빈에 '매 요청마다 새로 생기는 request 빈'을 연결하려면 proxyMode = ScopedProxyMode.TARGET_CLASS 설정을 붙인다. 그러면 실제 객체 대신 가짜 대리인이 먼저 들어가 있다가, 메서드가 불리는 순간 현재 요청에 맞는 진짜 객체를 찾아 연결해 준다.",
    concepts: [
      { term: "무상태 싱글톤", desc: "공용 객체 안에 요청마다 바뀌는 값(필드)을 두지 않는 설계다. 변하지 않는 부품(final 의존성)만 갖고 있어 여럿이 동시에 써도 안전하다." },
      { term: "prototype", desc: "일회용 컵처럼 요청할 때마다 매번 새로운 객체가 필요할 때 쓰는 스코프다." },
      { term: "ObjectProvider", desc: "필요한 바로 그 순간에 Spring에게 '새 빈 하나 꺼내 줘'라고 요청할 수 있는 지연 조회 도우미다." },
      { term: "스코프 프록시", desc: "수명이 짧은 빈(request 등) 대신 싱글톤 안에 미리 넣어 두는 가짜 대리인 객체다. 호출될 때 현재 요청에 해당하는 진짜 빈을 찾아 연결해 준다." },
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
      "싱글톤 빈의 멤버 변수(필드)에는 변하지 않는 부품(final 의존성)만 둔다. 요청마다 달라지는 값은 반드시 메서드의 매개변수나 지역 변수로 넘긴다.",
      "한 번의 웹 요청 안에서 여러 메서드가 공유해야 하는 값(요청 추적 ID, 로그인 사용자 정보 등)은 request 스코프 빈이나 MDC(로그 추적 저장소), SecurityContext를 활용한다.",
      "prototype 빈은 Spring이 종료 정리를 해 주지 않으므로, 파일이나 연결처럼 닫아야 할 자원이 있다면 개발자가 직접 정리한다.",
    ],
    qa: [
      {
        q: "Spring 빈이 기본 싱글톤일 때 주의할 점은?",
        a: "객체 하나를 수많은 요청이 동시에 나눠 쓰기 때문에 상태를 가지면 안 됩니다(무상태 설계). 만약 필드에 '현재 사용자 번호' 같은 값을 저장해 두면 다른 요청과 값이 섞여 치명적인 버그가 납니다. 요청별 데이터는 지역 변수나 매개변수, 또는 스레드별 저장소(ThreadLocal) 기반 컨텍스트로만 다뤄야 합니다.",
      },
    ],
    related: ["빈 생명주기", "순환 참조", "프록시 방식"],
  },

  "순환 참조": {
    summary: "순환 참조는 빈 A가 일을 하려면 빈 B가 필요하고, 동시에 빈 B도 빈 A가 필요해서 서로 물고 물리는 구조다. Spring Boot 2.6부터는 이런 꼬인 구조를 기본으로 금지해 서버 시작 시 오류를 내며, 역할을 분리해 한 방향으로 흐르게 고치는 것이 정답이다.",
    level: "중급",
    tags: ["Spring", "설계"],
    updated: "2026-12-10",
    analogy:
      "두 친구가 서로 \"네가 먼저 출발하면 나도 출발할게\"라며 전화기만 붙잡고 기다리는 상황이다. 주문 서비스가 회원 서비스를 먼저 만들어 달라고 하고, 회원 서비스는 주문 서비스를 먼저 만들어 달라고 하니 Spring 입장에서는 어느 쪽도 먼저 만들 수 없어 멈춰 버린다.",
    why: "기능이 늘어나다 보면 주문 서비스(OrderService)가 회원 포인트를 올리려고 회원 서비스(MemberService)를 부르고, 회원 서비스는 회원 등급을 매기려고 주문 횟수를 물으러 다시 주문 서비스를 부르는 일이 흔히 생긴다. 이는 두 서비스의 역할 정리가 덜 됐다는 신호이며, 초기에 고치지 않으면 코드가 스파게티처럼 엉킨다.",
    flow: [
      { title: "1. A 만들기 시도", desc: "OrderService를 만들려고 보니 생성자에 MemberService가 필요하다." },
      { title: "2. B 만들기 시도", desc: "MemberService를 먼저 만들려고 보니 이번엔 생성자에 OrderService가 필요하다. A는 아직 완성되기 전이다." },
      { title: "3. 서버 시작 실패", desc: "결국 아무것도 만들지 못하고 BeanCurrentlyInCreationException('빈들이 서로 순환하며 의존하고 있습니다') 오류를 내며 멈춘다." },
      { title: "4. 한 방향으로 풀기", desc: "겹치는 조회 기능을 제3의 작은 클래스로 빼거나, 이벤트를 발행해 직접 부르지 않게 끊어 준다." },
    ],
    flowNote:
      "설정 파일에 spring.main.allow-circular-references=true를 넣거나 @Lazy(나중에 연결)를 붙여 임시로 넘길 수는 있지만, 엉킨 실타래를 덮어 둘 뿐이다. 책임이 겹친 부분을 떼어 내어 구조를 고치는 것이 근본 해결책이다.",
    concepts: [
      { term: "생성자 주입과 순환", desc: "생성자에서 부품을 받는 방식은 서로 물고 물리는 구조가 있으면 서버를 켜자마자 바로 실패한다. 덕분에 설계 문제를 운영 전에 일찍 발견한다." },
      { term: "책임 분리", desc: "A와 B가 서로를 필요로 하면, 공통으로 쓰거나 한쪽만 떼어 낼 수 있는 기능(예: 주문 횟수 조회)을 제3의 새 클래스로 뽑아내는 방법이다." },
      { term: "이벤트 기반 분리", desc: "주문이 끝났을 때 회원 서비스를 직접 부르는 대신 '주문 완료!' 방송(이벤트)만 띄우고, 회원 쪽 리스너가 방송을 듣고 포인트를 올리게 하면 직접 연결이 끊어진다." },
      { term: "계층 방향", desc: "같은 높이의 서비스끼리 서로 부르기보다, 위에서 아래로(상위 서비스 → 하위 컴포넌트) 한 방향으로만 흐르게 유지하는 원칙이다." },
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
      "순환 참조 오류가 나면 설정으로 우회하지 말고, 왜 두 클래스가 서로를 찾는지 역할부터 분리한다.",
      "주문 횟수 조회 같은 단순 읽기 기능을 별도 컴포넌트(OrderStatistics 등)로 떼어 내기만 해도 순환이 쉽게 풀리는 경우가 많다.",
      "생성자 주입을 쓰면 이런 구조적 문제가 생겼을 때 숨겨지지 않고 서버 시작 시점에 즉시 드러나 운영 중 예기치 못한 오류를 막는다.",
    ],
    qa: [
      {
        q: "순환 참조는 왜 문제이고 어떻게 해결하나요?",
        a: "두 빈이 서로를 필요로 하면 생성자 방식으로는 어느 쪽도 먼저 만들 수 없을 뿐더러, 두 클래스의 역할이 뒤섞여 유지보수가 어려워졌다는 신호입니다. 공통 기능을 제3의 컴포넌트로 분리하거나, 이벤트 발행으로 직접 호출을 끊거나, 한쪽이 상대 서비스 대신 더 작은 하위 컴포넌트만 참조하도록 한 방향 구조로 고쳐 해결합니다.",
      },
    ],
    related: ["빈 생명주기", "빈 스코프", "SOLID 원칙"],
  },

  "프록시 방식": {
    summary: "Spring의 프록시(Proxy) 방식은 진짜 객체(원본 빈) 앞에 '대리인 객체'를 세워 두고, 누군가 메서드를 부를 때 대리인이 먼저 가로채서 트랜잭션(DB 작업 묶음), 캐시, 보안 검사 같은 공통 작업을 대신 처리해 주는 원리다.",
    level: "중급",
    tags: ["Spring", "AOP"],
    updated: "2026-12-10",
    analogy:
      "유명 연예인(원본 객체)과 매니저(프록시) 관계와 같다. 방송국이나 광고주가 연락하면 매니저가 먼저 받아서 계약서 검토(권한 확인)와 일정 잡기(트랜잭션 시작)를 처리한 뒤 연예인에게 본업(비즈니스 로직)을 넘긴다. 일이 끝나면 정산(DB 저장 또는 오류 시 취소)까지 매니저가 마무리한다.",
    why: "개발자가 @Transactional(DB 묶음 처리), @Cacheable(결과 임시 저장), @Async(비동기 실행) 같은 어노테이션 한 줄만 붙여도 마법처럼 동작하는 이유가 바로 이 프록시 덕분이다. 이 원리를 알아야 '왜 private 메서드에는 안 먹히지?', '왜 같은 클래스 안에서 부르면 안 되지?', '왜 final을 붙이면 문제가 되지?' 같은 실전 문제를 바로 이해할 수 있다.",
    flow: [
      { title: "1. 대상 확인", desc: "빈이 만들어진 뒤 Spring의 빈 가공기(BeanPostProcessor)가 '@Transactional 같은 부가 기능이 붙어 있네?' 하고 대상을 찾는다." },
      { title: "2. 대리인(프록시) 생성", desc: "CGLIB이라는 기술로 원본 클래스를 상속받은 대리인 클래스를 실행 중에 자동으로 만들고, 컨테이너에는 원본 대신 이 대리인을 등록한다." },
      { title: "3. 호출 가로채기", desc: "컨트롤러 등 다른 객체가 메서드를 부르면 대리인이 먼저 호출을 받아 부가 기능(트랜잭션 시작 등)을 실행한다." },
      { title: "4. 원본 실행 및 마무리", desc: "대리인이 진짜 객체의 메서드를 실행시킨 뒤, 성공하면 DB에 확정 저장(커밋)하고 예외가 나면 되돌림(롤백)으로 마무리한다." },
    ],
    flowNote:
      "Spring Boot가 기본으로 쓰는 CGLIB 방식은 원본 클래스를 '상속'해서 대리인을 만든다. 자바 문법상 final이 붙은 클래스·메서드나 private 메서드는 자식이 물려받아 덮어쓸(오버라이드) 수 없으므로 부가 기능이 적용되지 않는다. (Kotlin 클래스는 기본이 final이라 kotlin-spring 플러그인이 필요하다.)",
    concepts: [
      { term: "JDK 동적 프록시", desc: "인터페이스(설계도)를 구현해서 대리인을 만드는 방식이다. 인터페이스가 꼭 있어야 하며 그 인터페이스 타입으로만 주입받을 수 있다." },
      { term: "CGLIB 프록시", desc: "인터페이스가 없어도 원본 클래스를 직접 상속해 대리인을 만드는 방식이다. 쓰기 편해 Spring Boot의 기본값이지만 final 클래스·메서드는 막힌다." },
      { term: "어드바이스 / 포인트컷", desc: "AOP(공통 기능 분리 기술) 용어로, 어드바이스는 '끼워 넣을 부가 기능(예: 실행 시간 측정)'을, 포인트컷은 '어느 메서드에 끼워 넣을지 조건'을 뜻한다." },
      { term: "어드바이저 순서", desc: "한 메서드에 여러 부가 기능이 겹칠 때 @Order로 순서를 정하는 규칙이다. 예를 들어 재시도(@Retryable)가 트랜잭션 바깥에 있어야 실패할 때마다 새 트랜잭션으로 다시 시도할 수 있다." },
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
      "프록시 기반 기능은 'public 메서드'에, '다른 클래스(외부 빈)를 통해 호출될 때'만 작동한다고 기억한다.",
      "생성자 안에서 자기 자신(this)을 밖으로 넘기거나, 같은 클래스 안에서 this.메서드()로 부르면 대리인을 건너뛰어 부가 기능이 빠진다.",
      "@Retryable과 @Transactional을 함께 쓸 때는 순서(@Order)가 중요하다. 재시도가 바깥에 있어야 매 시도마다 새 트랜잭션이 열린다.",
    ],
    qa: [
      {
        q: "JDK 동적 프록시와 CGLIB의 차이는?",
        a: "JDK 동적 프록시는 인터페이스를 바탕으로 대리인을 만들기 때문에 인터페이스가 필수이고 인터페이스 타입으로만 주입받아야 합니다. 반면 CGLIB은 클래스를 직접 상속해 대리인을 만들기 때문에 인터페이스 없이도 동작하지만 final 클래스나 final 메서드에는 적용할 수 없습니다. Spring Boot는 편리함 때문에 기본값으로 CGLIB을 씁니다.",
      },
    ],
    related: ["@Transactional 동작 원리", "자기 호출 문제", "어노테이션과 리플렉션", "빈 생명주기"],
  },

  "자기 호출 문제": {
    summary: "자기 호출(Self-Invocation) 문제는 같은 클래스 안에서 내 메서드가 내 다른 메서드를 부를 때(this.메서드()), 대리인(프록시)을 거치지 않고 원본 객체끼리 직접 대화해 @Transactional이나 @Cacheable, @Async 같은 기능이 작동하지 않는 현상이다.",
    level: "중급",
    tags: ["Spring", "AOP", "트러블슈팅"],
    updated: "2026-12-10",
    analogy:
      "매니저(프록시)를 거쳐야 계약서 확인과 정산(트랜잭션)이 되는데, 연예인(원본 객체)이 매니저에게 말하지 않고 같은 팀 내부(같은 클래스의 다른 메서드)에서 직접 일을 시킨 것과 같다. 매니저는 그런 일이 있었는지도 모르니 정산 처리가 아예 빠진다.",
    why: "실무에서 \"@Transactional(propagation = REQUIRES_NEW)을 붙였는데 새 트랜잭션이 안 열려요\", \"@Cacheable인데 캐시가 안 돼요\", \"@Async인데 동기로 실행돼요\"라는 문제의 거의 대부분은 자기 호출 때문이다. 겉보기 증상만 봐서는 원인을 찾기 어려워 원리를 꼭 알아야 한다.",
    flow: [
      { title: "1. 외부에서 첫 호출", desc: "컨트롤러가 orderService.order()를 부르면 대리인(프록시)을 거쳐 원본의 order()가 시작된다." },
      { title: "2. 같은 클래스 내부 호출", desc: "order() 안에서 saveFailLog()를 부르면 자바 문법상 this.saveFailLog()와 같다. 이때 this는 대리인이 아니라 진짜 원본 객체 자신이다." },
      { title: "3. 부가 기능 무시됨", desc: "대리인을 통과하지 않았으므로 saveFailLog()에 붙인 @Transactional(새 트랜잭션)이나 @Async, @Cacheable이 완전히 무시된다." },
      { title: "4. 다른 빈으로 분리해 해결", desc: "saveFailLog()를 FailLogService 같은 별도 빈으로 옮기고 주입받아 호출하면 대리인을 정상적으로 거친다." },
    ],
    flowNote:
      "자기 자신을 주입받거나(@Lazy self) AopContext.currentProxy()로 대리인을 억지로 꺼내 부르는 꼼수도 있지만, 코드가 기형적으로 복잡해진다. 별도 클래스로 역할을 쪼개는 편이 구조적으로도 훨씬 깔끔하다.",
    concepts: [
      { term: "this 호출", desc: "같은 클래스 내부의 다른 메서드를 부르는 것. 대리인 바깥이 아니라 원본 객체 안쪽에서 바로 일어나기 때문에 Spring이 가로챌 수 없다." },
      { term: "영향받는 기능", desc: "@Transactional(트랜잭션), @Cacheable(캐시), @Async(비동기), @Retryable(재시도), @PreAuthorize(권한 검사) 등 대리인 원리로 도는 기능 전부다." },
      { term: "AspectJ 위빙", desc: "대리인 대신 컴파일·로딩 시점에 클래스 코드 자체를 개조해 넣는 방식이다. 자기 호출에도 먹히지만 설정이 복잡해 보통은 클래스를 분리해 해결한다." },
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
      "AOP 어노테이션(@Transactional, @Cacheable, @Async)이 말을 안 들으면 제일 먼저 \"같은 클래스 안에서 부르고 있지 않은가\"를 확인한다.",
      "설정에서 트랜잭션 로그 레벨을 debug로(logging.level.org.springframework.transaction=debug) 켜면 새 트랜잭션이 실제로 열렸는지 눈으로 바로 보인다.",
      "별도 빈으로 분리할 때는 FailLogService, PointEarner처럼 무엇을 하는 클래스인지 이름이 책임을 드러내게 짓는다.",
    ],
    qa: [
      {
        q: "같은 클래스의 @Transactional 메서드를 호출하면 왜 트랜잭션이 적용되지 않나요?",
        a: "Spring의 트랜잭션은 외부에서 들어오는 호출을 대리인(프록시) 객체가 가로채서 시작하고 끝냅니다. 그런데 같은 클래스 안에서 메서드를 부르면 this(원본 객체 자신)의 메서드를 직접 실행하게 되어 대리인을 지나치지 않습니다. 해결하려면 그 메서드를 별도 빈(클래스)으로 분리해 주입받아 호출해야 합니다.",
      },
    ],
    related: ["프록시 방식", "@Transactional 동작 원리", "전파 속성"],
  },

  "자동 설정": {
    summary: "Spring Boot의 자동 설정(Auto Configuration)은 프로젝트에 추가한 라이브러리와 설정값을 살펴본 뒤, DB 연결이나 JSON 변환기 같은 필수 부품(빈)을 개발자가 일일이 적지 않아도 조건에 맞게 알아서 등록해 주는 기능이다.",
    level: "중급",
    tags: ["Spring Boot", "설정"],
    updated: "2026-12-10",
    analogy:
      "호텔 객실의 기본 비품 세팅과 같다. 손님이 칫솔을 안 가져왔으면(직접 등록한 빈 없음) 호텔이 기본 칫솔을 놓아두고, 손님이 자기 칫솔을 챙겨 오면(직접 빈 등록) 호텔은 기본 칫솔을 치운다. 또 체크인 정보(application.yml)를 보고 베개 종류까지 알아서 맞춰 준다.",
    why: "spring-boot-starter-data-jpa 의존성 한 줄만 넣어도 DB 연결, 트랜잭션 관리자, JPA 설정이 알아서 다 돌아가는 이유가 바로 자동 설정이다. 반대로 \"내가 만든 설정이 왜 안 먹히지?\", \"이 빈은 어디서 생겼지?\"를 추적하려면 자동 설정이 조건을 따지는 방식을 알아야 한다.",
    flow: [
      { title: "1. 후보 목록 읽기", desc: "추가한 라이브러리(jar) 안의 META-INF/spring/...AutoConfiguration.imports 파일에서 '자동으로 세팅해 줄 설정 클래스 목록'을 읽어 온다." },
      { title: "2. 조건 검사", desc: "@ConditionalOnClass(특정 라이브러리가 있나?), @ConditionalOnMissingBean(개발자가 직접 만든 게 없나?), @ConditionalOnProperty(설정값이 켜져 있나?) 같은 조건을 검사한다." },
      { title: "3. 빈 자동 등록", desc: "조건을 통과한 설정만 실제로 빈을 등록한다. 개발자가 직접 만든 빈이 먼저 우선권을 가지므로, 내가 직접 등록하면 자동 설정은 양보하고 물러난다." },
      { title: "4. 설정값 연결", desc: "application.yml에 적은 spring.datasource.* 같은 값을 읽어 와서 빈을 만들 때 채워 넣는다." },
    ],
    flowNote:
      "앱을 실행할 때 --debug 옵션을 주거나 설정에 debug=true를 넣으면 'CONDITIONS EVALUATION REPORT'라는 보고서가 출력된다. 어떤 자동 설정이 조건을 통과해 켜졌고, 무엇이 어떤 이유로 빠졌는지 한눈에 볼 수 있다(/actuator/conditions에서도 확인 가능).",
    concepts: [
      { term: "@SpringBootApplication", desc: "@Configuration(설정 클래스) + @EnableAutoConfiguration(자동 설정 켜기) + @ComponentScan(내 클래스 찾아 빈 등록) 세 가지를 하나로 합친 시작점 어노테이션이다." },
      { term: "@ConditionalOnMissingBean", desc: "'개발자가 같은 타입의 빈을 직접 만들어 두지 않았을 때만 이걸 등록해라'라는 조건이다. 덕분에 우리가 원하는 대로 기본 동작을 쉽게 덮어쓸 수 있다." },
      { term: "Starter", desc: "웹 개발이나 DB 작업 등 특정 목적에 필요한 라이브러리들과 자동 설정을 한 세트로 묶어 둔 의존성 꾸러미(spring-boot-starter-web 등)다." },
      { term: "exclude", desc: "특정 자동 설정이 아예 돌지 않게 끄고 싶을 때 @SpringBootApplication(exclude = ...)나 spring.autoconfigure.exclude 설정으로 제외하는 기능이다." },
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
      "자동 설정을 바꾸고 싶으면 ① application.yml 설정값으로 가능한지 먼저 보고 → ② Customizer(일부만 고치는 빈) 등록 → ③ 마지막으로 빈을 통째로 직접 정의하는 순서로 접근한다.",
      "예상치 못한 빈이 생기거나 기대한 빈이 빠지면 --debug 옵션으로 조건 평가 보고서를 열어 확인한다.",
      "필요 없는 starter 의존성은 넣지 않는다. 라이브러리가 프로젝트에 들어 있기만 해도 자동 설정이 돌아가 시작 시간과 메모리를 쓴다.",
    ],
    qa: [
      {
        q: "Spring Boot 자동 설정은 어떻게 동작하나요?",
        a: "@EnableAutoConfiguration이 각 라이브러리의 AutoConfiguration.imports 파일에 적힌 자동 설정 클래스 목록을 읽은 뒤, @ConditionalOnClass(라이브러리 유무), @ConditionalOnMissingBean(사용자 빈 유무), @ConditionalOnProperty(설정값 조건) 같은 조건을 평가해 통과한 설정만 빈으로 등록합니다. 사용자가 같은 타입의 빈을 직접 정의하면 자동 설정 빈은 물러납니다.",
      },
    ],
    related: ["프로파일과 설정 바인딩", "빈 생명주기", "Gradle과 Maven"],
  },

  "프로파일과 설정 바인딩": {
    summary: "프로파일(Profile)은 내 컴퓨터(local), 개발 서버(dev), 실제 운영 서버(prod)처럼 환경에 따라 다른 설정과 빈을 골라 쓰게 해 주는 기능이다. @ConfigurationProperties는 설정 파일의 여러 값을 타입이 명확한 자바 객체로 묶어 안전하게 꺼내 쓰게 해 준다.",
    level: "기초",
    tags: ["Spring Boot", "설정"],
    updated: "2026-12-10",
    analogy:
      "여행 짐 싸기 리스트와 같다. 여권·속옷 같은 공통 짐(application.yml)은 항상 챙기고, 휴양지(prod)에 갈 때는 수영복을, 산(local)에 갈 때는 등산화를 추가로 꺼낸다. 단, 여권 번호나 비밀번호 같은 귀중품은 리스트(Git 코드)에 적지 않고 지갑(환경 변수·비밀 저장소)에 따로 넣어 다닌다.",
    why: "내 PC에서는 테스트용 DB(H2)를 쓰고 실제 운영에서는 MySQL과 실제 결제 API를 써야 한다. 또 설정값 하나하나를 @Value로 여기저기 흩어 써 놓으면 오타가 나거나 숫자 자리에 글자를 적어도 서버를 켜기 전까지 알아차리기 어렵다.",
    flow: [
      { title: "1. 공통 설정 작성", desc: "application.yml에 모든 환경에서 똑같이 쓰는 공통 값을 둔다." },
      { title: "2. 환경별 덮어쓰기", desc: "application-local.yml, application-prod.yml에 해당 환경에서만 바꿀 값을 적는다." },
      { title: "3. 프로파일 켜기", desc: "서버를 켤 때 환경 변수(SPRING_PROFILES_ACTIVE=prod)나 실행 인자(--spring.profiles.active=prod)로 지금 어떤 환경인지 알려 준다." },
      { title: "4. 우선순위 적용", desc: "실행 시 직접 넘긴 옵션 > 환경 변수 > 환경별 설정 파일 > 기본 설정 파일 순으로 나중 값이 앞선 값을 덮어쓴다." },
      { title: "5. 객체로 묶어 검증", desc: "@ConfigurationProperties(\"app.payment\")로 하위 값들을 record에 한꺼번에 담고, 빈 값 여부나 숫자 범위를 서버 시작 시 바로 검사한다." },
    ],
    flowNote:
      "환경 변수로 APP_PAYMENT_TIMEOUT처럼 대문자와 밑줄(_)로 값을 넣어도 Spring이 app.payment.timeout 설정으로 알아서 연결해 준다(완화된 바인딩). 덕분에 도커(Docker)나 쿠버네티스 환경에서 설정을 바깥에서 꽂아 넣기 아주 편하다.",
    concepts: [
      { term: "@Profile", desc: "특정 환경(프로파일)일 때만 빈을 등록하게 제한한다(@Profile(\"!prod\")처럼 운영이 아닐 때만 켜는 조건도 가능)." },
      { term: "@ConfigurationProperties", desc: "같은 접두사 아래의 여러 설정을 자바 객체(record 등)로 한 번에 받아 오는 기능이다. 시간(3s → Duration) 변환, 유효성 검사, IDE 자동 완성을 지원한다." },
      { term: "@Value", desc: "설정값 딱 하나만 콕 집어 변수에 넣을 때 쓴다. 간단하지만 여러 곳에 흩어지기 쉽고 오타·검증에 약하다." },
      { term: "spring.config.import", desc: "프로젝트 바깥의 설정 파일이나 비밀 저장소(Vault, AWS Parameter Store 등)에서 설정을 추가로 읽어 오는 옵션이다." },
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
      "비밀번호, API 키, 토큰 같은 민감한 정보는 Git에 올라가는 설정 파일에 절대 그대로 적지 않는다. 환경 변수나 Kubernetes Secret, Vault 같은 시크릿 저장소로 주입한다.",
      "관련 설정이 여러 개면 @Value 대신 @ConfigurationProperties + record로 묶고 @Validated로 서버 시작 시점에 잘못된 값을 바로 잡아낸다.",
      "기본 프로파일을 운영(prod)으로 두지 않는다. 실수로 내 PC에서 실행했다가 실제 운영 DB에 붙는 사고를 막는다.",
      "spring-boot-configuration-processor를 추가해 두면 개발 도구(IDE)에서 내가 만든 설정 키도 자동 완성된다.",
    ],
    qa: [
      {
        q: "@Value와 @ConfigurationProperties의 차이는?",
        a: "@Value는 값 하나를 필드에 주입하는 간단한 방식이지만 여러 곳에 흩어지기 쉽고 검증이 어렵습니다. 반면 @ConfigurationProperties는 같은 접두사 아래의 여러 값을 타입이 명확한 객체로 묶어 주기 때문에, 대소문자/밑줄 자동 매핑(relaxed binding), Duration 같은 타입 변환, 시작 시 유효성 검증(@Validated), IDE 자동 완성까지 지원해 설정이 많을 때 훨씬 안전합니다.",
      },
    ],
    related: ["자동 설정", "빈 생명주기", "외부 API 호출(RestClient)"],
  },

  "캐시 적용(@Cacheable)": {
    summary: "캐시(Cache)는 자주 찾지만 잘 바뀌지 않는 결과를 임시 기억 장소에 저장해 두고, 같은 요청이 다시 오면 DB까지 가지 않고 바로 꺼내 주는 기술이다. Spring에서는 @Cacheable, @CacheEvict 같은 어노테이션만으로 간단히 붙일 수 있다.",
    level: "중급",
    tags: ["Spring", "캐시", "성능"],
    updated: "2026-12-10",
    analogy:
      "자주 받는 질문의 답을 포스트잇에 적어 모니터에 붙여 두는 것과 같다. 누군가 같은 질문을 하면(@Cacheable) 매번 두꺼운 매뉴얼(DB)을 뒤지지 않고 포스트잇을 보고 바로 답해 준다. 내용이 바뀌면 낡은 포스트잇을 떼어 버리거나(@CacheEvict) 새 답으로 고쳐 적는다(@CachePut).",
    why: "공통 코드 목록이나 상품 상세, 설정값처럼 하루에도 수만 번 읽히는데 거의 안 바뀌는 데이터를 매번 DB에서 읽으면 시간과 서버 자원이 크게 낭비된다. 다만 언제 캐시를 지워야 할지(무효화)와 대리인(프록시) 제약을 모르면 수정 뒤에도 옛날 데이터가 보이거나 캐시가 아예 작동하지 않는 문제가 생긴다.",
    flow: [
      { title: "1. 호출 가로채기", desc: "대리인(프록시) 객체가 메서드 호출을 가로채서 어떤 캐시 서랍(cacheNames)에서 어떤 키(기본은 전달한 인자)를 찾을지 계산한다." },
      { title: "2. 캐시 먼저 확인", desc: "기억 장소에 해당 키의 값이 이미 있으면(Cache Hit) 메서드를 아예 실행하지 않고 저장된 값을 바로 돌려준다." },
      { title: "3. 없으면 실행 후 저장", desc: "캐시에 없으면(Cache Miss) 그때 실제 메서드(DB 조회 등)를 실행하고, 나온 결과를 다음번을 위해 캐시에 넣어 둔다." },
      { title: "4. 수정 시 비우기", desc: "데이터를 수정·삭제하는 메서드에는 @CacheEvict를 붙여 해당 키나 서랍 전체를 지워야 옛날 데이터가 남지 않는다." },
    ],
    flowNote:
      "캐시 역시 대리인(프록시) 방식으로 동작하므로 같은 클래스 안에서 메서드를 부르면 적용되지 않는다. 또 로컬 메모리 캐시에 일반 객체를 그대로 넣었다가 꺼낸 쪽에서 값을 바꾸면 캐시에 든 원본까지 함께 망가지므로, 수정할 수 없는 불변 DTO(데이터 전달용 객체)로 저장해야 한다.",
    concepts: [
      { term: "@Cacheable", desc: "'캐시에 있으면 바로 꺼내 주고, 없으면 메서드를 실행해 저장해 두라'는 표시다." },
      { term: "@CacheEvict", desc: "데이터가 바뀌었을 때 낡은 캐시를 삭제하라는 표시다. allEntries = true를 주면 해당 캐시 서랍 전체를 비운다." },
      { term: "@CachePut", desc: "캐시 확인 없이 항상 메서드를 실행하고, 그 새 결과로 캐시를 덮어쓸 때 쓴다." },
      { term: "로컬 vs 원격", desc: "Caffeine 같은 로컬 캐시는 서버 메모리 안에 있어 매우 빠르지만 서버 여러 대가 내용을 공유하지 못한다. Redis 같은 원격 캐시는 모든 서버가 같은 값을 보지만 네트워크 비용이 든다." },
      { term: "키 설계", desc: "key = \"#id\"처럼 무엇을 기준으로 구분해 저장할지 정하는 규칙(SpEL 표현식)이다. 인자가 여러 개이거나 사용자별 데이터라면 조건을 모두 키에 넣어야 값이 섞이지 않는다." },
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
      "모든 캐시에는 반드시 최대 저장 크기와 만료 시간(TTL)을 정해 둔다. 끝없이 쌓아 두면 메모리가 꽉 차서 서버가 죽는다.",
      "서버가 2대 이상일 때 로컬 캐시를 쓰면 서버마다 서로 다른 값을 보여 줄 수 있다. 바뀌면 안 되는 중요한 데이터는 Redis를 쓰고, 약간의 시간 차를 감수할 수 있는 정보만 짧은 만료 시간으로 로컬 캐시를 쓴다.",
      "DB와 연결된 엔티티를 직접 캐시하지 말고(지연 로딩 오류 위험), 필요한 값만 담은 가벼운 불변 DTO를 캐시한다.",
      "캐시가 실제로 얼마나 잘 맞고 있는지(적중률, Hit Ratio) 지표를 확인한다. 거의 안 맞는 캐시는 메모리만 차지한다.",
    ],
    qa: [
      {
        q: "@Cacheable이 동작하지 않는 경우는?",
        a: "설정 클래스에 @EnableCaching이 없거나, 같은 클래스 내부에서 호출해(자기 호출) 대리인(프록시)을 거치지 않았거나, 메서드가 private일 때 동작하지 않습니다. 또한 매개변수가 매번 달라져 캐시 키가 계속 새로 만들어지면 저장만 되고 재사용되지 않습니다. 캐시도 대리인 방식이라 트랜잭션(@Transactional)과 똑같은 제약을 받습니다.",
      },
    ],
    related: ["프록시 방식", "자기 호출 문제", "로깅과 MDC"],
  },

  "@Async와 스케줄링": {
    summary: "@Async는 오래 걸리는 일을 다른 일꾼(별도 스레드 풀)에게 맡겨 두고 바로 다음 코드로 넘어가게 해 주는 기능이고, @Scheduled는 '매일 새벽 3시'나 '10초마다'처럼 정해진 시간에 메서드를 자동으로 실행해 주는 알람 기능이다.",
    level: "중급",
    tags: ["Spring", "비동기", "배치"],
    updated: "2026-12-10",
    analogy:
      "@Async는 동료에게 \"이 메일 좀 대신 보내 줘\" 하고 쪽지를 넘긴 뒤, 메일이 다 갈 때까지 기다리지 않고 바로 내 일을 계속하는 것이다. @Scheduled는 매일 새벽 3시에 울리도록 맞춰 둔 알람 시계로, 사람이 누르지 않아도 시간이 되면 정산 작업을 시작한다.",
    why: "회원가입 후 환영 메일이나 주문 후 알림처럼 사용자가 끝날 때까지 기다릴 필요 없는 작업은 비동기로 빼면 화면 응답이 훨씬 빨라진다. 하지만 기본 설정 그대로 쓰면 비동기 작업 중 난 오류가 조용히 사라지고, 서버가 여러 대일 때 예약 작업이 서버 수만큼 중복 실행되는 문제가 생긴다.",
    flow: [
      { title: "1. @Async 호출 넘기기", desc: "대리인(프록시)이 메서드 호출을 가로채 작업 대기열(TaskExecutor)에 넘기고, 호출한 쪽은 기다리지 않고 즉시 빠져나온다." },
      { title: "2. 다른 스레드에서 실행", desc: "작업 풀(스레드 풀)의 일꾼이 메서드를 실행한다. 주의할 점은 원래 요청의 트랜잭션과 스레드 저장소(ThreadLocal)는 이어지지 않는다는 것이다." },
      { title: "3. @Scheduled 알람 등록", desc: "@EnableScheduling을 켜 두면 스케줄러가 주기(fixedRate, fixedDelay)나 달력 표현식(cron)에 맞춰 메서드를 자동 호출한다." },
      { title: "4. 서버 여러 대 중복 방지", desc: "운영 서버가 여러 대면 모든 서버에서 스케줄이 동시에 돈다. ShedLock 같은 분산 잠금(락) 도구로 한 대만 실행되게 막아야 한다." },
    ],
    flowNote:
      "Spring의 @Scheduled는 기본 설정에서 단 1개의 스레드가 모든 예약 작업을 순서대로 처리한다. 한 작업이 오래 걸리면 다른 예약 작업도 계속 밀리므로, spring.task.scheduling.pool.size로 스레드 수를 늘리거나 가상 스레드를 켜는 것이 좋다.",
    concepts: [
      { term: "@EnableAsync / @EnableScheduling", desc: "각각 비동기 실행(@Async) 기능과 예약 실행(@Scheduled) 기능을 켜는 스위치다." },
      { term: "반환 타입", desc: "@Async 메서드는 결과를 안 돌려주는 void나 나중에 결과를 받을 수 있는 CompletableFuture를 반환한다. void의 예외는 별도 처리기(AsyncUncaughtExceptionHandler)로만 잡힌다." },
      { term: "fixedRate / fixedDelay / cron", desc: "시작 간격 고정 / 이전 작업이 끝난 뒤 간격 / 달력 시간표 표현식(초 분 시 일 월 요일)이다." },
      { term: "ShedLock", desc: "DB나 Redis에 '내가 작업 중'이라는 잠금 표시를 남겨 여러 서버 중 딱 한 대만 예약 작업을 실행하게 하는 라이브러리다." },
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
      "@Async용 스레드 풀(일꾼 목록)을 직접 설정한다. 대기열(큐)과 스레드 최대 수에 상한을 두고, 로그에서 알아보기 쉽게 이름 접두사를 붙인다.",
      "DB 저장과 함께 보내는 알림은 @TransactionalEventListener(AFTER_COMMIT)로 DB 저장이 완전히 확정된 뒤에 보낸다(저장 실패했는데 환영 메일만 나가는 사고 방지).",
      "@Async 작업은 서버 메모리 안에 대기하므로 서버가 갑자기 재시작되면 사라진다. 절대 유실되면 안 되는 메일·알림은 메시지 큐나 Outbox 패턴(DB에 할 일을 먼저 기록하는 방식)이 안전하다.",
      "예약 작업(@Scheduled)은 서버 여러 대에서 중복 실행되지 않게 분산 락을 걸고, 실패 시 바로 알 수 있게 로그와 지표를 남긴다.",
    ],
    qa: [
      {
        q: "@Async 사용 시 주의할 점은?",
        a: "대리인(프록시) 기반이라 같은 클래스 내부 호출(자기 호출)에는 비동기가 적용되지 않으며, 기본 스레드 풀은 제한이 없거나 상황에 맞지 않을 수 있어 스레드 수와 큐 크기를 직접 설정해야 합니다. 또한 void 메서드의 예외는 호출한 쪽으로 전달되지 않으므로 별도 예외 핸들러가 필요하고, 원래 요청의 트랜잭션과 ThreadLocal 컨텍스트도 자동으로 이어지지 않습니다.",
      },
    ],
    related: ["ExecutorService", "자기 호출 문제", "로깅과 MDC", "CompletableFuture"],
  },

  "로깅과 MDC": {
    summary: "Spring Boot는 SLF4J와 Logback을 통해 프로그램의 동작 기록(로그)을 남긴다. 상황별 로그 레벨(ERROR~TRACE)을 구분해 쓰고, MDC라는 스레드별 메모장에 요청 추적 번호(traceId)를 넣어 두면 한 사용자의 요청 로그만 깔끔하게 모아 볼 수 있다.",
    level: "중급",
    tags: ["Spring", "운영", "로깅"],
    updated: "2026-12-10",
    analogy:
      "택배 송장 번호와 같다. 물건(사용자 요청)이 여러 물류 센터와 트럭(여러 메서드와 서버)을 거치더라도, 상자마다 송장 번호(traceId)가 찍혀 있으면 전체 이동 경로를 한 번에 조회할 수 있다. MDC는 그 번호를 모든 로그 줄에 자동으로 찍어 주는 도장이다.",
    why: "동시에 수백 명 요청이 들어오면 콘솔 로그가 뒤죽박죽 섞여 \"이 에러가 대체 어떤 요청에서 난 거지?\" 알기 어렵다. 장애 분석 시간의 대부분이 관련 로그를 찾는 데 쓰이는데, 로그 레벨·형식·추적 번호만 잘 잡아 두어도 원인 파악 시간이 크게 줄어든다.",
    flow: [
      { title: "1. 요청 입구에서 번호 부여", desc: "필터(Filter)가 요청 헤더에서 traceId를 읽거나 새로 만들어 MDC.put(\"traceId\", id)로 현재 스레드 저장소에 넣는다." },
      { title: "2. 모든 로그에 자동 출력", desc: "로그 출력 형식의 %X{traceId} 덕분에 어디서 로그를 찍든 추적 번호가 자동으로 따라 찍힌다." },
      { title: "3. 끝나면 반드시 비우기", desc: "응답 헤더에도 traceId를 실어 주고, finally에서 MDC.clear()로 비운다. 서버는 스레드를 재사용하므로 안 비우면 다음 손님 로그에 옛날 번호가 찍힌다." },
      { title: "4. 모아서 검색하기", desc: "로그를 JSON 형태로 저장해 ELK, Loki 같은 로그 수집 시스템에서 traceId 하나로 전체 흐름을 검색한다." },
    ],
    flowNote:
      "Spring Boot 3에 Micrometer Tracing을 추가하면 개발자가 필터를 직접 짜지 않아도 traceId와 spanId를 자동으로 MDC에 넣어 주고, 다른 서버를 호출할 때도 HTTP 헤더로 넘겨준다.",
    concepts: [
      { term: "로그 레벨", desc: "중요도 단계다. ERROR(즉시 대응할 장애), WARN(주의 필요), INFO(주요 업무 흐름), DEBUG(개발용 상세), TRACE(아주 미세한 추적) 순이다." },
      { term: "MDC", desc: "Mapped Diagnostic Context의 약자로, 현재 요청을 처리 중인 스레드(일꾼) 전용 키-값 메모장(ThreadLocal 기반)이다. 로그 패턴에서 꺼내 자동으로 찍어 준다." },
      { term: "구조화 로그", desc: "사람이 읽는 줄글 대신 검색 도구가 필드별로 바로 쪼개 읽을 수 있는 JSON 형식 로그다(Spring Boot 3.4+는 설정 한 줄로 지원)." },
      { term: "파라미터 로그", desc: "log.info(\"id={}\", id)처럼 {} 자리를 쓰는 방식이다. 해당 레벨이 꺼져 있을 때 불필요한 문자열 합치기를 하지 않아 성능에 유리하다." },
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
      "예외 로그를 남길 때는 메시지만 적지 말고 반드시 예외 객체(e)를 마지막 인자로 넘겨 에러가 발생한 위치(스택 트레이스)를 함께 남긴다.",
      "비밀번호, 인증 토큰, 카드 번호, 주민등록번호 같은 민감 정보는 절대 로그에 그대로 남기지 않는다(필요하면 ***로 마스킹).",
      "@Async, CompletableFuture처럼 다른 스레드로 작업을 넘기면 MDC 내용이 자동으로 따라가지 않는다. TaskDecorator로 MDC를 복사하거나 Micrometer Context Propagation을 써야 추적이 이어진다.",
      "운영 환경에서는 JSON 구조화 로그를 사용해 로그 수집 시스템에서 traceId 같은 필드로 바로 검색할 수 있게 한다.",
    ],
    qa: [
      {
        q: "MDC란 무엇이고 왜 쓰나요?",
        a: "현재 요청을 처리하는 스레드 전용 저장소에 키-값을 담아 두고, 로그를 찍을 때마다 자동으로 함께 출력해 주는 기능입니다. 요청마다 고유한 traceId를 넣어 두면 동시에 수백 개의 요청이 처리되어 로그가 뒤섞여도 특정 요청의 로그만 한눈에 모아 볼 수 있습니다. 스레드는 재사용되므로 요청이 끝나면 finally에서 반드시 clear()로 정리해야 합니다.",
      },
    ],
    related: ["@Async와 스케줄링", "필터 vs 인터셉터", "외부 API 호출(RestClient)"],
  },

  "외부 API 호출(RestClient)": {
    summary: "우리 서버가 결제사, 지도, 다른 사내 서비스 등 외부 서버에 HTTP 요청을 보낼 때 쓰는 도구다. RestClient(Spring 6.1+)는 예전 RestTemplate을 대체하는 최신 동기 HTTP 클라이언트로, 기본 주소·헤더·시간 제한·에러 처리를 한곳에 깔끔하게 설정해 쓸 수 있다.",
    level: "중급",
    tags: ["Spring", "HTTP", "외부 연동"],
    updated: "2026-12-10",
    analogy:
      "자주 연락하는 거래처 전용 단축 다이얼 전화기를 세팅해 두는 것과 같다. 기본 전화번호(baseUrl), 인사말과 신분증(공통 헤더), '3초 안에 안 받으면 끊기'(타임아웃), '연결 안 될 때 행동 요령'(오류 처리)을 미리 저장해 두면 전화를 걸 때마다 똑같은 준비를 반복하지 않아도 된다.",
    why: "결제, 지도, 알림처럼 외부 API 호출은 거의 모든 서비스에 들어간다. 이때 기다리는 시간 제한(타임아웃) 없이 호출하면 상대 서버가 느려졌을 때 우리 서버의 일꾼(스레드)들까지 마냥 기다리다 전부 멈춰 버린다. 외부에서 오류 응답이 왔을 때 일관된 우리 서비스 예외로 바꾸는 처리도 필수다.",
    flow: [
      { title: "1. 클라이언트 설정 만들기", desc: "RestClient.Builder로 기본 URL, 공통 헤더, 타임아웃 설정을 묶어 빈으로 등록한다." },
      { title: "2. 요청 보내기", desc: "client.get().uri(\"/users/{id}\", id).retrieve()처럼 읽히는 순서대로 호출 코드를 작성한다." },
      { title: "3. 응답을 자바 객체로 변환", desc: "body(User.class)로 받은 JSON 데이터를 자바 객체로 바꾼다. 4xx/5xx 에러 응답이면 기본적으로 예외를 던진다." },
      { title: "4. 맞춤형 에러 처리", desc: "defaultStatusHandler나 onStatus로 상태 코드별 외부 오류를 우리 서비스 업무 예외(예: 결제 거절)로 바꾼다." },
    ],
    flowNote:
      "시간 제한(타임아웃)은 두 가지를 모두 꼭 정해야 한다. ① 연결 타임아웃(상대 서버와 연결하는 데 걸리는 제한 시간)과 ② 읽기 타임아웃(연결 후 실제 응답이 올 때까지 기다리는 제한 시간)이다. 기본값이 무제한인 경우가 많아 안 정하면 서버가 멈출 수 있다.",
    concepts: [
      { term: "RestClient", desc: "Spring 6.1+에 추가된 최신 동기식 HTTP 호출 도구다. 물 흐르듯 이어 쓰는(플루언트 API) 방식이라 읽기 쉽다." },
      { term: "RestTemplate", desc: "예전부터 쓰던 동기 HTTP 클라이언트다. 새 기능 추가가 멈춘 유지보수 상태라 새 코드에는 RestClient를 쓴다." },
      { term: "WebClient", desc: "응답을 기다리는 동안 스레드가 멈추지 않고 다른 일을 처리하는 논블로킹(비동기) 클라이언트다. WebFlux 앱이나 스트리밍에 쓴다." },
      { term: "@HttpExchange", desc: "자바 인터페이스에 주소와 방식만 어노테이션으로 적어 두면 Spring이 실제 HTTP 호출 구현체를 자동으로 만들어 주는 방식이다." },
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
      "모든 외부 호출에 연결·읽기 타임아웃을 설정한다. 상대 서버가 느려져도 우리 서버까지 함께 멈추지 않게 막는 기본 방어선이다.",
      "RestClient.Builder는 Spring Boot가 주입해 주는 것을 받아 쓴다. 그래야 JSON 변환 규칙과 관측 기능(지표, traceId 전파)이 자동으로 연결된다.",
      "외부 API(결제, 지도, 알림 등)별로 클라이언트 빈을 따로 만들어 각자 알맞은 타임아웃과 오류 처리를 둔다.",
      "DB 트랜잭션(@Transactional) 안에서 외부 API를 호출하지 않는다. 외부 응답을 기다리는 동안 귀한 DB 연결(커넥션)을 붙잡고 놓아주지 않아 DB까지 마비될 수 있다.",
    ],
    qa: [
      {
        q: "RestTemplate, WebClient, RestClient의 차이는?",
        a: "RestTemplate은 오래된 동기 클라이언트로 지금은 새 기능이 추가되지 않는 유지보수 모드입니다. WebClient는 요청을 보낸 뒤 기다리지 않고 스레드를 효율적으로 쓰는 논블로킹(비동기) 방식이라 리액티브 앱에 적합합니다. RestClient는 Spring 6.1에 새로 추가된 동기 클라이언트로 WebClient처럼 깔끔한 문법을 쓰면서도 일반 MVC 앱에서 다루기 쉬워 새 코드에 권장됩니다.",
      },
    ],
    related: ["타임아웃·재시도·서킷 브레이커", "프로파일과 설정 바인딩", "커스텀 예외 설계", "로깅과 MDC"],
  },

  "타임아웃·재시도·서킷 브레이커": {
    summary: "외부 시스템의 장애가 우리 서비스 전체로 번지지 않게 막아 주는 세 가지 안전장치다. 타임아웃은 기다리는 시간을 제한하고, 재시도는 잠깐의 오류를 다시 시도하며, 서킷 브레이커는 계속 실패하는 서버로의 호출을 잠시 끊어 빠르게 대체 응답을 돌려준다.",
    level: "심화",
    tags: ["Spring", "장애 대응", "Resilience4j"],
    updated: "2026-12-10",
    analogy:
      "집의 전기 차단기(두꺼비집)와 같다. 특정 콘센트에서 계속 합선(외부 API 장애)이 나면 차단기가 뚝 내려가(Open) 그 회로를 끊어서 집 전체(우리 서비스)가 타지 않게 보호한다. 잠시 뒤 조심스럽게 다시 올려 보고(Half-Open) 괜찮아졌으면 정상 연결한다(Closed).",
    why: "예를 들어 외부 추천 API 서버가 고장 나서 응답을 30초씩 안 준다고 해 보자. 우리 서버의 요청 일꾼(스레드)들이 전부 그 응답만 기다리다 바닥나면, 결국 다른 멀쩡한 주문·로그인 기능까지 함께 마비된다(연쇄 장애). 외부 연동이 많은 서비스라면 반드시 갖춰야 할 방어 패턴이다.",
    flow: [
      { title: "1. 타임아웃 (기다림 제한)", desc: "모든 외부 호출에 연결·읽기 시간 제한을 두어 마냥 기다리지 않게 막는다." },
      { title: "2. 재시도 (잠깐의 오류 복구)", desc: "순간적인 네트워크 끊김이나 503(일시 과부하) 에러는 대기 간격을 조금씩 늘리며(지수 백오프 + 지터) 2~3번만 다시 시도한다." },
      { title: "3. 서킷 Closed (평소 정상)", desc: "평소에는 호출을 정상적으로 보내면서 최근 요청 중 실패율이 몇 %인지 기록한다." },
      { title: "4. 서킷 Open (고장 시 차단)", desc: "실패율이 기준치(예: 50%)를 넘으면 일정 시간 동안 외부 호출을 보내지 않고 즉시 실패시키거나 대체 응답(Fallback)을 준다." },
      { title: "5. Half-Open → Closed (복구 확인)", desc: "대기 시간이 지나면 몇 건만 시험 호출을 보내 성공하면 정상(Closed)으로, 또 실패하면 다시 차단(Open)으로 돌린다." },
    ],
    flowNote:
      "가장 중요한 주의점: 재시도는 '여러 번 실행해도 결과가 같은 요청(멱등한 요청)'에만 해야 한다. 단순 조회는 괜찮지만, 결제 승인 요청을 타임아웃 났다고 재시도하면 이중 결제가 된다. 이런 요청엔 중복 방지 키(멱등 키)를 보내거나 재시도하지 않는다.",
    concepts: [
      { term: "지수 백오프 + 지터", desc: "재시도 간격을 1초, 2초, 4초처럼 늘리고 약간의 무작위 시간(지터)을 섞어 모든 클라이언트가 동시에 재시도를 퍼붓는 현상을 막는 기법이다." },
      { term: "서킷 브레이커 상태", desc: "Closed(닫힘=정상 통과), Open(열림=호출 차단), Half-Open(반열림=복구 여부 시험) 세 가지 상태로 바뀐다." },
      { term: "Fallback", desc: "외부 호출이 실패하거나 차단됐을 때 에러 화면 대신 보여 주는 안전한 대체 응답이다(예: 맞춤 추천 대신 인기 상품 목록)." },
      { term: "Bulkhead", desc: "배의 격실처럼 외부 시스템별로 동시에 보낼 수 있는 요청 수에 상한을 두어, 한 곳이 느려져도 다른 기능의 자원까지 빼앗지 않게 막는 격리 기법이다." },
      { term: "Resilience4j", desc: "Spring에서 서킷 브레이커, 재시도, 시간 제한, 격리(Bulkhead)를 어노테이션과 설정만으로 쉽게 붙일 수 있게 해 주는 대표적인 장애 대응 라이브러리다." },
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
      "타임아웃 없는 외부 호출은 장애의 씨앗이다. 가장 먼저, 빠짐없이 설정한다.",
      "재시도는 일시적 오류(연결 실패, 타임아웃, 503)에만, 그리고 여러 번 실행해도 안전(멱등)한 요청에만 적용한다. 400(잘못된 요청) 같은 오류는 다시 보내도 똑같이 실패한다.",
      "'재시도 횟수 × 타임아웃'이 사용자가 기다릴 수 있는 전체 응답 시간 안에 들어가는지 꼭 계산해 본다.",
      "서킷 브레이커가 Open 상태로 바뀌면 운영자가 바로 알 수 있게 지표와 알림을 연결한다(Actuator와 Micrometer로 자동 제공됨).",
    ],
    qa: [
      {
        q: "서킷 브레이커 패턴을 설명해 주세요.",
        a: "외부 호출의 실패율을 지켜보다가 임계치를 넘으면 차단기를 내려(Open) 일정 시간 동안 요청을 보내지 않고 곧바로 실패 처리나 대체 응답(Fallback)을 돌려줍니다. 시간이 조금 지난 뒤 Half-Open 상태에서 몇 건만 시험 호출해 보고 성공하면 정상(Closed)으로 복구합니다. 덕분에 이미 고장 난 외부 서비스에 요청이 계속 쌓여 우리 서버까지 같이 마비되는 연쇄 장애를 막습니다.",
      },
      {
        q: "재시도를 설계할 때 주의할 점은?",
        a: "여러 번 실행해도 부작용이 없는 멱등한 요청에만 적용해야 이중 결제 같은 사고를 막을 수 있습니다. 또 일시적 오류만 골라 재시도하고, 지수 백오프와 무작위 지연(지터)으로 재시도 폭주를 막아야 합니다. 전체 재시도 시간이 상위 타임아웃을 넘지 않게 계산하고, 서킷 브레이커와 함께 써서 죽은 서버에 재시도가 쌓이지 않게 합니다.",
      },
    ],
    related: ["외부 API 호출(RestClient)", "프록시 방식", "@Async와 스케줄링"],
  },

  "API 문서화(Swagger·REST Docs)": {
    summary: "API 문서는 백엔드 서버가 어떤 주소로 어떤 데이터를 받고 돌려주는지 정리해 둔 사용 설명서다. springdoc-openapi(Swagger)는 코드에서 문서를 자동 생성해 편하고, Spring REST Docs는 실제 테스트를 통과한 요청·응답으로만 문서를 만들어 정확성이 보장된다.",
    level: "기초",
    tags: ["Spring", "문서화", "협업"],
    updated: "2026-12-10",
    analogy:
      "Swagger는 가게 앞 자동 전자 메뉴판이다. 주방 코드만 바꾸면 메뉴판이 바로 바뀌고 손님이 화면에서 눌러 맛보기(Try it out)도 해 볼 수 있다. 반면 REST Docs는 '실제로 요리를 만들어 시식 테스트까지 통과한 사진'으로만 메뉴판을 만든다. 사진이 없으면 메뉴에 올라갈 수 없으니 거짓 메뉴가 없다.",
    why: "프론트엔드, 모바일 앱, 다른 팀이 우리 API를 쓰려면 정확한 사용 설명서가 필요하다. 문서를 손으로 따로 적어 두면 코드를 고칠 때마다 업데이트를 놓쳐 금방 실제 동작과 어긋난다. 코드나 테스트에서 문서를 자동으로 뽑아내면 항상 최신 상태를 유지할 수 있다.",
    flow: [
      { title: "1. Swagger: 라이브러리 추가", desc: "springdoc-openapi-starter-webmvc-ui 의존성을 넣기만 하면 컨트롤러를 분석해 /swagger-ui.html 웹 페이지가 생긴다." },
      { title: "2. Swagger: 설명·예시 보강", desc: "@Operation, @Schema 같은 어노테이션을 달아 각 항목이 무슨 뜻인지, 예시 값은 무엇인지 덧붙인다." },
      { title: "3. REST Docs: 테스트로 검증", desc: "MockMvc(가짜 웹 요청 테스트 도구) 테스트에서 요청·응답 필드를 하나씩 기술한다. 설명하지 않은 필드가 응답에 있으면 테스트 자체가 실패한다." },
      { title: "4. REST Docs: 문서 조립", desc: "테스트가 통과할 때 만들어진 문서 조각(스니펫)들을 Asciidoctor 도구가 깔끔한 HTML 문서로 합친다." },
    ],
    flowNote:
      "두 방식의 장점만 섞을 수도 있다. restdocs-api-spec 같은 도구를 쓰면 REST Docs 테스트로 정확성을 보장하면서, 결과물은 Swagger UI 화면으로 예쁘게 띄워 줄 수 있다.",
    concepts: [
      { term: "OpenAPI", desc: "REST API의 주소와 요청·응답 모양을 약속된 표준 규격(YAML/JSON)으로 적는 규칙이다. Swagger UI가 이를 읽어 화면을 그려 준다." },
      { term: "springdoc-openapi", desc: "Spring Boot 3 코드를 읽어 자동으로 OpenAPI 문서와 Swagger UI 화면을 만들어 주는 라이브러리다." },
      { term: "Spring REST Docs", desc: "테스트 코드를 통과해야만 문서가 만들어지는 도구다. 실제 코드와 문서 내용이 어긋날 수 없다는 점이 강점이다." },
      { term: "운영 노출 주의", desc: "실제 서비스 중인 운영 서버에 Swagger 화면을 열어 두면 외부 공격자에게 우리 API 목록을 다 공개하는 셈이 된다. 운영에서는 끄거나 인증 뒤에 숨긴다." },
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
      "작은 팀에서 빠르게 개발할 때는 Swagger로 시작하고, 외부에 공개하거나 스펙 정확성이 매우 중요한 API는 REST Docs를 고려한다.",
      "성공 응답 모양뿐만 아니라 실패 시 에러 코드 목록과 인증 방법(헤더에 토큰 넣는 법 등)도 문서에 함께 담아야 협업하기 좋다.",
      "운영 환경(prod)에서는 보안을 위해 Swagger UI와 API 문서 주소를 반드시 끄거나 접근 인증을 건다.",
    ],
    qa: [
      {
        q: "Swagger와 Spring REST Docs의 차이는?",
        a: "Swagger(springdoc)는 컨트롤러 코드와 어노테이션을 분석해 문서를 자동 생성하고 브라우저에서 바로 호출해 볼 수 있어 아주 편리합니다. 하지만 프로덕션 코드에 문서용 어노테이션이 섞이고 실제 응답과 어긋날 수 있습니다. 반면 Spring REST Docs는 테스트를 통과한 실제 요청과 응답으로만 문서를 만들기 때문에 정확성이 보장되지만 테스트 작성 비용이 더 듭니다.",
      },
    ],
    related: ["응답 포맷", "요청 검증", "Spring 테스트 슬라이스"],
  },
};
