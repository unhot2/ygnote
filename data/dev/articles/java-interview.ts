import type { Article } from "../types";

/** Java 탭: 면접에 자주 나오는 Spring·JPA·JVM 주제 */
export const JAVA_INTERVIEW_ARTICLES: Record<string, Article> = {
  "@Transactional 동작 원리": {
    summary: "@Transactional은 Spring이 빈 앞에 프록시를 세워, 메서드 호출 전에 트랜잭션을 열고 끝나면 커밋하거나 예외가 나면 롤백해 주는 기능이다.",
    level: "중급",
    tags: ["Spring", "AOP", "트랜잭션"],
    updated: "2026-12-10",
    analogy:
      "은행 창구 직원(프록시)이 손님(호출)을 대신 받아 준다. 직원이 먼저 장부를 펴고(트랜잭션 시작), 실제 업무 담당자(진짜 서비스)에게 일을 넘긴 뒤, 문제없이 끝나면 장부에 도장을 찍고(커밋), 사고가 나면 장부를 원래대로 되돌린다(롤백). 담당자끼리 직접 일을 주고받으면 창구 직원을 거치지 않으니 장부 처리가 빠진다. 이게 자기 호출 문제다.",
    why: "\"@Transactional을 붙였는데 롤백이 안 돼요\"는 실무에서 가장 흔한 질문 중 하나다. 원인은 거의 항상 프록시를 거치지 않았거나(자기 호출, private 메서드), 롤백 규칙(체크 예외)을 몰랐기 때문이다. 원리를 알면 이런 문제를 바로 찾는다.",
    flow: [
      { title: "프록시 생성", desc: "애플리케이션이 뜰 때 Spring이 @Transactional이 있는 빈을 감싼 프록시(CGLIB 하위 클래스)를 만들어 대신 등록한다." },
      { title: "호출 가로채기", desc: "컨트롤러가 orderService.order()를 부르면 실제로는 프록시가 먼저 받는다. TransactionInterceptor가 동작한다." },
      { title: "트랜잭션 시작", desc: "PlatformTransactionManager가 커넥션을 얻고 autoCommit을 끈다. 이 커넥션은 현재 스레드에 묶여(ThreadLocal) 같은 스레드의 Repository가 함께 쓴다." },
      { title: "실제 메서드 실행", desc: "진짜 OrderService.order()가 실행되며 여러 쿼리가 같은 커넥션, 같은 트랜잭션 안에서 실행된다." },
      { title: "커밋 또는 롤백", desc: "정상 종료면 커밋, RuntimeException이나 Error가 밖으로 던져지면 롤백한다. 그다음 커넥션을 풀에 돌려준다." },
    ],
    flowNote:
      "핵심은 \"프록시를 거쳐야만\" 트랜잭션이 걸린다는 점이다. 같은 클래스 안에서 this.method()로 부르면 프록시를 지나지 않으므로 그 메서드의 @Transactional은 무시된다.",
    concepts: [
      { term: "프록시", desc: "진짜 객체 대신 호출을 받아 앞뒤에 부가 기능을 끼워 넣는 대리 객체. Spring Boot는 기본으로 CGLIB 클래스 기반 프록시를 쓴다." },
      { term: "TransactionInterceptor", desc: "프록시 안에서 트랜잭션 시작·커밋·롤백을 실제로 처리하는 AOP 어드바이스." },
      { term: "PlatformTransactionManager", desc: "JPA, JDBC 등 기술마다 다른 트랜잭션 처리를 같은 방식으로 다루게 해 주는 인터페이스. JPA는 JpaTransactionManager." },
      { term: "트랜잭션 동기화", desc: "시작한 커넥션을 ThreadLocal에 보관해서, 같은 스레드의 모든 DB 작업이 같은 커넥션을 쓰게 하는 장치." },
      { term: "롤백 규칙", desc: "기본은 Unchecked 예외(RuntimeException, Error)만 롤백한다. Checked 예외는 커밋된다. rollbackFor로 바꿀 수 있다." },
    ],
    code: [
      {
        file: "OrderService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final StockRepository stockRepository;

    @Transactional                                   // 프록시가 이 메서드 앞뒤를 감싼다
    public Long order(Long productId, int qty) {
        Stock stock = stockRepository.findByProductId(productId).orElseThrow();
        stock.decrease(qty);                         // 재고 부족이면 IllegalStateException → 롤백
        Order order = orderRepository.save(new Order(productId, qty));
        return order.getId();                        // 정상 종료 → 커밋
    }

    @Transactional(rollbackFor = Exception.class)    // 체크 예외도 롤백하고 싶을 때
    public void importFile(Path path) throws IOException { /* ... */ }

    @Transactional(readOnly = true)                  // 조회 전용: 더티 체킹 생략, 읽기 복제본 라우팅에 활용
    public OrderDto find(Long id) { /* ... */ return null; }
}`,
      },
      {
        file: "SelfInvocation.java",
        lang: "Spring Boot 3",
        code: `@Service
public class PointService {

    public void earnAll(List<Long> userIds) {
        for (Long id : userIds) {
            earn(id);           // ❌ this.earn() 호출: 프록시를 거치지 않아 트랜잭션이 안 걸린다
        }
    }

    @Transactional
    public void earn(Long userId) { /* ... */ }
}

// ✅ 해결 1: 트랜잭션 메서드를 다른 빈(PointEarner)으로 분리해서 주입받아 호출
// ✅ 해결 2: 바깥 메서드(earnAll)에 @Transactional을 붙여 전체를 한 트랜잭션으로 처리`,
      },
    ],
    points: [
      "같은 클래스 안의 메서드 호출(자기 호출)에는 @Transactional이 적용되지 않는다. 다른 빈으로 분리하는 게 가장 깔끔하다.",
      "private 메서드는 프록시가 오버라이드할 수 없어 적용되지 않는다. public 메서드에 붙이는 것을 원칙으로 한다.",
      "try-catch로 예외를 삼키면 프록시는 정상 종료로 보고 커밋한다. 롤백하려면 예외를 다시 던지거나 setRollbackOnly를 쓴다.",
      "트랜잭션 안에서 외부 API 호출, 파일 업로드처럼 오래 걸리는 일을 하면 그동안 DB 커넥션을 붙잡고 있어 커넥션 풀이 고갈된다. 트랜잭션 범위는 짧게 잡는다.",
      "@Async 메서드나 새 스레드에서는 ThreadLocal이 달라 호출한 쪽의 트랜잭션이 이어지지 않는다.",
    ],
    qa: [
      {
        q: "@Transactional은 어떻게 동작하나요?",
        a: "Spring AOP가 대상 빈을 프록시로 감싸고, 메서드 호출 시 TransactionInterceptor가 PlatformTransactionManager로 트랜잭션을 시작합니다. 커넥션은 ThreadLocal로 현재 스레드에 묶여 같은 트랜잭션 안의 쿼리가 함께 쓰고, 메서드가 정상 종료되면 커밋, RuntimeException이 발생하면 롤백합니다.",
      },
      {
        q: "@Transactional이 동작하지 않는 경우는?",
        a: "같은 클래스 내부에서 호출하는 자기 호출, private 메서드, 빈으로 등록되지 않은 객체, 체크 예외가 발생한 경우(기본 규칙상 커밋), 예외를 catch로 삼킨 경우입니다. 대부분 프록시를 거치지 않았거나 롤백 규칙 때문입니다.",
      },
      {
        q: "readOnly = true는 어떤 효과가 있나요?",
        a: "JPA에서는 플러시 모드를 MANUAL로 바꿔 더티 체킹과 스냅샷 비교를 생략하므로 메모리와 CPU를 아낄 수 있습니다. DB 드라이버나 라우팅 설정에 따라 읽기 전용 복제본으로 보내는 기준으로도 씁니다.",
      },
    ],
    related: ["프록시 방식", "자기 호출 문제", "전파 속성", "격리 수준", "영속성 컨텍스트"],
  },

  "영속성 컨텍스트": {
    summary: "영속성 컨텍스트는 JPA가 트랜잭션 동안 엔티티를 보관하는 1차 캐시 겸 작업 공간이다. 같은 엔티티를 한 번만 조회하고, 변경 사항을 모았다가 커밋 때 한 번에 DB에 반영한다.",
    level: "중급",
    tags: ["JPA", "Hibernate"],
    updated: "2026-12-10",
    analogy:
      "DB를 도서관, 영속성 컨텍스트를 내 책상이라고 생각하자. 처음 책을 빌리면 책상에 올려 두고(1차 캐시), 다시 필요하면 도서관에 가지 않고 책상에서 꺼낸다. 책에 메모를 하면 바로 도서관에 알리지 않고, 퇴근할 때(커밋) 바뀐 내용을 한꺼번에 반납한다.",
    why: "save()를 안 불렀는데 UPDATE가 나가는 이유, 같은 ID로 두 번 조회해도 쿼리가 한 번만 나가는 이유, LazyInitializationException이 나는 이유가 모두 영속성 컨텍스트로 설명된다. JPA를 \"마법\"이 아니라 예측 가능한 도구로 쓰려면 꼭 알아야 한다.",
    flow: [
      { title: "트랜잭션 시작", desc: "EntityManager와 함께 빈 영속성 컨텍스트가 생긴다. Spring에서는 보통 트랜잭션 하나에 하나다." },
      { title: "조회 → 1차 캐시", desc: "find(1L)이면 먼저 1차 캐시를 보고, 없으면 SELECT 후 엔티티와 처음 상태(스냅샷)를 함께 저장한다." },
      { title: "엔티티 수정", desc: "member.setName(\"새이름\")처럼 자바 객체만 바꾼다. 이 시점엔 쿼리가 나가지 않는다." },
      { title: "플러시", desc: "커밋 직전에 스냅샷과 현재 값을 비교(더티 체킹)해 바뀐 엔티티만 UPDATE를 만들어 쓰기 지연 저장소의 SQL과 함께 DB로 보낸다." },
      { title: "커밋과 종료", desc: "DB 커밋 후 영속성 컨텍스트가 닫힌다. 이후 엔티티는 준영속 상태라 지연 로딩이 불가능하다." },
    ],
    flowNote:
      "JPQL 쿼리를 실행하기 직전에도 자동으로 플러시가 일어난다. 쿼리가 DB를 직접 보기 때문에, 아직 반영되지 않은 변경 사항을 먼저 보내 결과가 어긋나지 않게 하기 위해서다.",
    concepts: [
      { term: "1차 캐시", desc: "영속성 컨텍스트 안의 Map(@Id → 엔티티). 같은 트랜잭션 안에서 같은 ID 조회는 쿼리 없이 같은 객체를 돌려준다(동일성 보장)." },
      { term: "엔티티 상태", desc: "비영속(new만 한 상태), 영속(컨텍스트가 관리), 준영속(관리에서 빠짐, detach·종료 후), 삭제(remove)." },
      { term: "쓰기 지연", desc: "persist한 INSERT를 바로 보내지 않고 모아 두었다가 플러시 때 보낸다. 배치 INSERT 설정과 함께 쓰면 성능이 좋아진다." },
      { term: "더티 체킹", desc: "플러시 때 스냅샷과 현재 값을 비교해 자동으로 UPDATE를 만드는 기능. 그래서 수정에는 save()가 필요 없다." },
      { term: "플러시", desc: "영속성 컨텍스트의 변경 내용을 DB에 SQL로 보내는 일. 커밋은 아니다. 커밋 직전, JPQL 실행 직전, flush() 호출 때 일어난다." },
    ],
    code: [
      {
        file: "MemberService.java",
        lang: "Spring Data JPA",
        code: `@Transactional
public void rename(Long id, String newName) {
    Member a = memberRepository.findById(id).orElseThrow();  // SELECT 1번, 1차 캐시에 저장
    Member b = memberRepository.findById(id).orElseThrow();  // 쿼리 없음, 1차 캐시에서 꺼냄

    System.out.println(a == b);                              // true (같은 객체 보장)

    a.changeName(newName);                                   // 객체만 바뀜, 아직 쿼리 없음
    // memberRepository.save(a);  ← 필요 없다
}   // 메서드 끝 → 플러시: 스냅샷과 비교 → UPDATE member SET name=? WHERE id=? → 커밋

// 실행 로그
// select m1_0.id, m1_0.name from member m1_0 where m1_0.id=?
// true
// update member set name=? where id=?`,
      },
      {
        file: "LazyProblem.java",
        lang: "Spring Data JPA",
        code: `// 트랜잭션 없는 곳(예: OSIV를 끈 컨트롤러)에서
Order order = orderService.findOrder(1L);   // 서비스의 트랜잭션은 이미 종료 → order는 준영속
order.getMember().getName();               // ❌ LazyInitializationException
                                           // 프록시를 초기화할 영속성 컨텍스트가 없다

// ✅ 해결: 서비스 안에서 필요한 연관 데이터를 페치 조인으로 함께 조회해 DTO로 변환해서 반환`,
      },
    ],
    points: [
      "수정은 조회 후 값만 바꾸면 된다. 엔티티에 setter 대신 changeName처럼 의미 있는 메서드를 두면 의도가 드러난다.",
      "1차 캐시는 트랜잭션 범위라 서버 전체 캐시가 아니다. 요청 간 캐싱이 필요하면 Redis 같은 별도 캐시를 쓴다.",
      "대량 데이터를 한 트랜잭션에서 처리하면 1차 캐시에 엔티티가 계속 쌓여 메모리가 부족해진다. 일정 단위로 flush()와 clear()를 호출한다.",
      "벌크 UPDATE 쿼리는 영속성 컨텍스트를 거치지 않는다. 실행 후 1차 캐시의 값이 DB와 달라지므로 clear()가 필요하다(@Modifying(clearAutomatically = true)).",
    ],
    qa: [
      {
        q: "영속성 컨텍스트의 장점은 무엇인가요?",
        a: "1차 캐시로 같은 트랜잭션 안의 반복 조회를 줄이고 엔티티 동일성을 보장합니다. 쓰기 지연으로 SQL을 모아 보내고, 더티 체킹으로 변경 사항을 자동 반영하며, 지연 로딩을 가능하게 합니다.",
      },
      {
        q: "플러시와 커밋의 차이는?",
        a: "플러시는 영속성 컨텍스트의 변경 내용을 SQL로 DB에 보내는 것이고, 커밋은 그 트랜잭션을 확정하는 것입니다. 플러시 후에도 롤백하면 반영된 SQL이 모두 취소됩니다.",
      },
    ],
    related: ["더티 체킹", "지연 로딩", "OSIV", "N+1 문제", "@Transactional 동작 원리"],
  },

  "N+1 문제": {
    summary: "목록 1번을 조회했는데, 각 항목의 연관 엔티티를 가져오려고 쿼리가 N번 더 나가는 문제. 페치 조인, @EntityGraph, 배치 사이즈로 해결한다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "반 학생 30명의 명단(쿼리 1번)을 받은 뒤, 각 학생의 부모님 연락처를 알아내려고 교무실에 30번 따로 전화(쿼리 N번)하는 상황이다. 처음부터 \"학생과 부모님 연락처를 같이 주세요\"(페치 조인)라고 하거나, \"이 30명 부모님 연락처를 한 번에 주세요\"(배치 조회)라고 하면 된다.",
    why: "로컬에서는 데이터가 적어 티가 안 나다가, 운영에서 목록 화면 하나가 쿼리 수백 개를 날려 DB를 느리게 만든다. JPA를 쓰는 팀의 성능 문제 1순위이자 면접 단골 질문이다.",
    flow: [
      { title: "목록 조회 (1)", desc: "SELECT * FROM orders → 주문 100건. 연관된 member는 지연 로딩이라 프록시(빈 껍데기)로 채워진다." },
      { title: "반복문에서 접근", desc: "for 문에서 order.getMember().getName()을 부르는 순간 프록시가 초기화된다." },
      { title: "추가 쿼리 (N)", desc: "주문마다 SELECT * FROM member WHERE id=?가 실행된다. 회원이 모두 다르면 100번." },
      { title: "해결: 함께 조회", desc: "페치 조인이나 @EntityGraph로 JOIN해 쿼리 1번, 또는 배치 사이즈로 IN 쿼리 몇 번으로 줄인다." },
    ],
    flowNote:
      "즉시 로딩(EAGER)으로 바꾼다고 해결되지 않는다. JPQL은 먼저 orders만 조회한 다음, EAGER 설정을 보고 member를 하나씩 또 조회하므로 똑같이 N+1이 난다. 기본은 LAZY로 두고 필요한 곳에서만 함께 가져온다.",
    concepts: [
      { term: "지연 로딩(LAZY)", desc: "연관 엔티티를 실제로 쓸 때 조회한다. 그 전까지는 프록시 객체가 자리를 채운다." },
      { term: "페치 조인", desc: "JPQL의 join fetch. 연관 엔티티를 SQL JOIN으로 한 번에 가져와 영속성 컨텍스트에 채운다." },
      { term: "@EntityGraph", desc: "메서드에 어노테이션으로 함께 가져올 연관 필드를 지정하는 방법. 내부적으로 LEFT OUTER JOIN을 쓴다." },
      { term: "배치 사이즈", desc: "hibernate.default_batch_fetch_size. 프록시를 초기화할 때 같은 종류를 모아 WHERE id IN (?, ?, ...)으로 한 번에 조회한다." },
    ],
    code: [
      {
        file: "OrderRepository.java",
        lang: "Spring Data JPA",
        code: `public interface OrderRepository extends JpaRepository<Order, Long> {

    // ❌ 기본 조회: 주문 1번 + 회원 N번
    List<Order> findAll();

    // ✅ 해결 1: 페치 조인 (쿼리 1번)
    @Query("select o from Order o join fetch o.member")
    List<Order> findAllWithMember();

    // ✅ 해결 2: EntityGraph (쿼리 1번, LEFT JOIN)
    @EntityGraph(attributePaths = {"member"})
    List<Order> findByStatus(OrderStatus status);
}`,
      },
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  jpa:
    properties:
      hibernate:
        default_batch_fetch_size: 100   # ✅ 해결 3: 지연 로딩을 IN 쿼리로 묶기

# 실행 로그 (주문 100건, 배치 사이즈 100)
# select ... from orders
# select ... from member where id in (?, ?, ?, ... )   ← N번이 1번으로`,
      },
    ],
    points: [
      "ToOne(다대일, 일대일) 관계는 페치 조인으로 마음껏 가져와도 된다. 행 수가 늘지 않는다.",
      "ToMany(일대다) 컬렉션을 페치 조인하면 행이 부풀어서 페이징이 DB가 아닌 메모리에서 일어난다(경고 HHH90003004). 컬렉션은 배치 사이즈로 해결하는 것이 안전하다.",
      "컬렉션 두 개 이상을 동시에 페치 조인하면 MultipleBagFetchException이 난다. 하나만 페치 조인하고 나머지는 배치 사이즈에 맡긴다.",
      "개발 중에는 spring.jpa.show-sql 대신 로그 레벨 org.hibernate.SQL=debug로 쿼리 수를 꼭 확인하는 습관을 들인다.",
    ],
    qa: [
      {
        q: "N+1 문제란 무엇이고 어떻게 해결하나요?",
        a: "1번의 조회로 N개의 엔티티를 가져온 뒤, 각 엔티티의 연관 데이터를 조회하느라 N번의 추가 쿼리가 발생하는 문제입니다. 페치 조인이나 @EntityGraph로 함께 조회하거나, default_batch_fetch_size로 IN 쿼리로 묶어 해결합니다.",
      },
      {
        q: "EAGER로 바꾸면 해결되지 않나요?",
        a: "아닙니다. JPQL은 작성된 쿼리를 그대로 실행한 뒤 EAGER 연관을 별도 쿼리로 채우기 때문에 여전히 N+1이 발생하고, 필요 없는 곳에서도 항상 조인하게 됩니다. 기본은 LAZY로 두고 필요한 곳에서 페치 조인합니다.",
      },
      {
        q: "컬렉션 페치 조인과 페이징을 같이 쓰면 어떻게 되나요?",
        a: "일대다 조인으로 행 수가 늘어나 DB 수준 페이징이 불가능하므로, Hibernate가 전체 데이터를 메모리에 올린 뒤 페이징합니다. 데이터가 많으면 메모리 부족이 날 수 있어, ToOne만 페치 조인하고 컬렉션은 배치 사이즈로 가져옵니다.",
      },
    ],
    related: ["페치 조인", "지연 로딩", "영속성 컨텍스트", "연관관계 매핑"],
  },

  "격리 수준": {
    summary: "격리 수준은 동시에 실행되는 트랜잭션끼리 서로의 변경을 어디까지 볼 수 있는지 정하는 규칙이다. 높을수록 안전하지만 동시 처리 성능은 떨어진다.",
    level: "중급",
    tags: ["트랜잭션", "DB", "동시성"],
    updated: "2026-12-10",
    analogy:
      "공유 문서를 여러 사람이 동시에 편집하는 상황이다. READ UNCOMMITTED는 남이 타이핑 중인 글자까지 실시간으로 보이는 것, READ COMMITTED는 남이 \"저장\"한 것만 보이는 것, REPEATABLE READ는 내가 문서를 연 순간의 사본을 끝까지 보는 것, SERIALIZABLE은 한 번에 한 명씩만 편집하는 것이다.",
    why: "재고 차감, 포인트 적립, 좌석 예약처럼 동시에 같은 데이터를 건드리는 기능은 격리 수준을 모르면 데이터가 조용히 틀어진다. 또 MySQL과 PostgreSQL의 기본값이 달라서, DB를 바꾸면 같은 코드가 다르게 동작할 수 있다.",
    flow: [
      { title: "READ UNCOMMITTED", desc: "커밋 안 된 값도 읽는다. Dirty Read가 생긴다. 실무에서는 거의 쓰지 않는다." },
      { title: "READ COMMITTED", desc: "커밋된 값만 읽는다. 하지만 같은 행을 두 번 읽는 사이 다른 트랜잭션이 커밋하면 값이 바뀐다(Non-Repeatable Read). PostgreSQL, Oracle 기본값." },
      { title: "REPEATABLE READ", desc: "트랜잭션 시작 시점의 스냅샷(MVCC)을 계속 읽어 같은 행은 항상 같은 값이다. MySQL InnoDB 기본값." },
      { title: "SERIALIZABLE", desc: "트랜잭션이 한 줄로 실행된 것과 같은 결과를 보장한다. 가장 안전하지만 락 대기와 충돌이 늘어난다." },
    ],
    flowNote:
      "표준에서 REPEATABLE READ는 Phantom Read(없던 행이 새로 보임)를 허용하지만, MySQL InnoDB는 MVCC와 갭 락으로 대부분 막는다. 반대로 스냅샷만 읽고 쓰는 경우(Lost Update)는 격리 수준만으로 막지 못할 수 있어, 락을 함께 쓴다.",
    concepts: [
      { term: "Dirty Read", desc: "다른 트랜잭션이 아직 커밋하지 않은 값을 읽는 것. 그 트랜잭션이 롤백하면 존재한 적 없는 값을 본 셈이다." },
      { term: "Non-Repeatable Read", desc: "같은 행을 두 번 읽었는데 그 사이 다른 트랜잭션의 커밋 때문에 값이 달라지는 것." },
      { term: "Phantom Read", desc: "같은 조건으로 두 번 조회했는데 다른 트랜잭션이 넣은 행이 새로 나타나는 것." },
      { term: "MVCC", desc: "행의 여러 버전을 보관해 읽기가 쓰기를 기다리지 않게 하는 방식. 각 트랜잭션은 자기 시점의 버전을 읽는다." },
      { term: "Lost Update", desc: "두 트랜잭션이 같은 값을 읽고 각자 계산해 덮어써서 한쪽 변경이 사라지는 것. 락이나 원자적 UPDATE로 막는다." },
    ],
    code: [
      {
        file: "isolation.sql",
        lang: "MySQL 8",
        code: `-- 세션 A                                    -- 세션 B
START TRANSACTION;
SELECT stock FROM product WHERE id = 1;     -- 10
                                            START TRANSACTION;
                                            UPDATE product SET stock = 9 WHERE id = 1;
                                            COMMIT;
SELECT stock FROM product WHERE id = 1;
-- REPEATABLE READ(MySQL 기본): 10  ← 시작 시점 스냅샷
-- READ COMMITTED(PostgreSQL 기본): 9  ← 커밋된 최신 값
COMMIT;`,
      },
      {
        file: "StockService.java",
        lang: "Spring Boot 3",
        code: `@Transactional(isolation = Isolation.READ_COMMITTED)   // 메서드별로 지정 가능 (보통은 DB 기본값 사용)
public void decrease(Long productId, int qty) {
    // ❌ 읽고 → 계산 → 쓰기: 두 요청이 동시에 오면 Lost Update
    // Product p = repo.findById(productId).orElseThrow();
    // p.setStock(p.getStock() - qty);

    // ✅ 원자적 UPDATE: DB가 행 락을 잡고 순서대로 처리
    int updated = repo.decreaseStock(productId, qty);
    if (updated == 0) throw new IllegalStateException("재고 부족");
}

// @Modifying
// @Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.stock >= :qty")
// int decreaseStock(@Param("id") Long id, @Param("qty") int qty);`,
      },
    ],
    points: [
      "대부분의 서비스는 DB 기본 격리 수준을 그대로 쓰고, 동시성 문제가 있는 지점만 락(비관적·낙관적)이나 원자적 쿼리로 해결한다.",
      "격리 수준을 SERIALIZABLE로 올리는 것은 마지막 수단이다. 데드락과 재시도가 크게 늘어난다.",
      "MySQL의 REPEATABLE READ에서 일반 SELECT는 스냅샷을 읽지만, SELECT ... FOR UPDATE나 UPDATE는 최신 커밋 값을 기준으로 동작한다. 읽기와 쓰기가 보는 값이 다를 수 있다는 점을 기억한다.",
      "긴 트랜잭션은 오래된 스냅샷(undo 로그)을 붙잡아 DB 전체 성능을 떨어뜨린다.",
    ],
    qa: [
      {
        q: "트랜잭션 격리 수준 4가지와 각각의 문제를 설명해 주세요.",
        a: "READ UNCOMMITTED는 Dirty Read, READ COMMITTED는 Non-Repeatable Read, REPEATABLE READ는 Phantom Read가 발생할 수 있고, SERIALIZABLE은 모두 막지만 동시성이 가장 낮습니다. MySQL InnoDB는 REPEATABLE READ, PostgreSQL과 Oracle은 READ COMMITTED가 기본입니다.",
      },
      {
        q: "MySQL은 REPEATABLE READ인데 Phantom Read가 생기나요?",
        a: "일반 SELECT는 MVCC 스냅샷을 읽으므로 새 행이 보이지 않고, 잠금 읽기는 넥스트 키 락(레코드 락 + 갭 락)으로 범위에 삽입을 막아 대부분 방지됩니다. 다만 스냅샷 읽기와 잠금 읽기를 섞으면 결과가 달라 보일 수 있습니다.",
      },
    ],
    related: ["낙관적 락과 비관적 락", "전파 속성", "@Transactional 동작 원리"],
  },

  "GC 기본 원리": {
    summary: "GC(가비지 컬렉션)는 Heap에서 더 이상 아무도 참조하지 않는 객체를 찾아 메모리를 자동으로 회수하는 JVM 기능이다. 대부분 객체는 금방 죽는다는 가정으로 Young과 Old 영역을 나눠 관리한다.",
    level: "중급",
    tags: ["JVM", "GC", "메모리"],
    updated: "2026-12-10",
    analogy:
      "사무실 청소부를 떠올리자. 청소부는 \"누군가 아직 쓰는 물건\"과 연결된 것만 남기고 나머지는 버린다. 금방 버려지는 일회용 컵(새 객체)은 입구 쓰레기통(Young)에서 자주 비우고, 오래 쓰는 가구(오래 살아남은 객체)는 창고(Old)로 옮겨 가끔만 정리한다. 청소하는 동안 잠깐 모두 멈춰야 하는 순간이 있는데 그게 Stop-the-World다.",
    why: "응답이 가끔 몇 초씩 멈추는 현상, OutOfMemoryError, 메모리 사용량이 계속 오르는 누수는 모두 GC를 이해해야 원인을 읽을 수 있다. 컨테이너 메모리 설정과 GC 선택도 결국 이 원리 위에서 결정한다.",
    flow: [
      { title: "Eden에 생성", desc: "new로 만든 객체는 Young 영역의 Eden에 쌓인다. 할당은 포인터만 옮기면 돼서 매우 빠르다." },
      { title: "Minor GC", desc: "Eden이 차면 GC Root에서 닿는 살아 있는 객체만 Survivor 영역으로 복사하고 Eden은 통째로 비운다." },
      { title: "나이 먹기", desc: "Survivor 사이를 오갈 때마다 나이가 1씩 늘어난다. 기준(age threshold)을 넘으면 Old 영역으로 승격된다." },
      { title: "Major/Full GC", desc: "Old가 차면 더 큰 범위를 정리한다. 오래 걸리고 멈춤이 길어서, 이걸 줄이는 것이 튜닝의 핵심이다." },
    ],
    flowNote:
      "\"살아 있다\"의 기준은 참조 횟수가 아니라 GC Root(스택의 지역 변수, static 필드, 실행 중인 스레드 등)에서 참조를 따라 닿을 수 있는지(Reachability)다. 그래서 서로만 참조하는 순환 객체도 Root에서 끊기면 회수된다.",
    concepts: [
      { term: "GC Root", desc: "탐색의 출발점. 스레드 Stack의 지역 변수, static 변수, JNI 참조 등. 여기서 닿지 않으면 쓰레기다." },
      { term: "Mark & Sweep & Compact", desc: "살아 있는 객체 표시(Mark), 나머지 회수(Sweep), 빈틈을 없애려 객체를 모으는 정리(Compact)." },
      { term: "Stop-the-World", desc: "GC 일부 단계에서 애플리케이션 스레드를 모두 멈추는 것. 짧을수록 좋다." },
      { term: "약한 세대 가설", desc: "대부분의 객체는 금방 쓸모없어진다는 관찰. Young을 자주, 작게 청소하는 이유다." },
      { term: "G1 / ZGC", desc: "G1은 Java 9부터 기본 GC로, Heap을 영역(Region)으로 나눠 목표 멈춤 시간을 맞춘다. ZGC는 대부분 작업을 동시에 수행해 멈춤을 1ms 안팎으로 줄인다." },
    ],
    code: [
      {
        file: "GcDemo.java",
        lang: "Java 21",
        code: `public class GcDemo {
    static final List<byte[]> cache = new ArrayList<>();   // static → GC Root에서 닿음

    public static void main(String[] args) {
        for (int i = 0; i < 1_000; i++) {
            byte[] temp = new byte[1024 * 1024];   // 1MB, 반복이 끝나면 참조가 사라져 Minor GC에서 회수
            if (i % 100 == 0) {
                cache.add(temp);                   // cache에 넣은 것만 살아남아 결국 Old로 승격
            }
        }
    }
}

// 실행: java -Xmx256m -Xlog:gc GcDemo
// [0.012s][info][gc] Using G1
// [0.085s][info][gc] GC(0) Pause Young (Normal) (G1 Evacuation Pause) 24M->2M(256M) 1.9ms
// [0.101s][info][gc] GC(1) Pause Young (Normal) (G1 Evacuation Pause) 26M->3M(256M) 1.2ms
//                         ↑ 젊은 영역 청소       ↑ 청소 전→후 사용량(전체)   ↑ 멈춘 시간`,
      },
      {
        file: "Leak.java",
        lang: "Java 21",
        code: `// GC가 있어도 생기는 메모리 누수: 참조가 계속 남아 있는 경우
public class SessionStore {
    private static final Map<String, UserSession> SESSIONS = new HashMap<>();

    public void login(String id, UserSession s) { SESSIONS.put(id, s); }
    // ❌ logout에서 remove를 빼먹으면 static Map이 계속 참조 → 영원히 회수 안 됨
}

// ✅ 해결: 만료 정책이 있는 캐시(Caffeine), 사용 후 remove, 또는 외부 저장소(Redis)`,
      },
    ],
    points: [
      "GC는 \"참조가 남아 있는 객체\"는 절대 회수하지 않는다. 자바의 메모리 누수는 대부분 static 컬렉션, 캐시, 리스너 등록 해제 누락처럼 참조가 끊기지 않는 경우다.",
      "System.gc()는 힌트일 뿐이고 Full GC를 유발할 수 있어 서비스 코드에서 호출하지 않는다.",
      "컨테이너에서는 -Xmx 대신 -XX:MaxRAMPercentage=75처럼 비율로 Heap을 잡으면 메모리 제한에 맞춰 자동으로 조정된다.",
      "대부분의 서비스는 기본값 G1으로 충분하다. 큰 Heap에서 멈춤 시간이 문제면 ZGC(Java 21+ 세대별 ZGC)를 검토한다.",
    ],
    qa: [
      {
        q: "GC가 어떤 객체를 회수하는지 어떻게 판단하나요?",
        a: "GC Root(스택의 지역 변수, static 필드, 활성 스레드 등)에서 참조를 따라가 닿을 수 있는 객체를 살아 있다고 표시하고, 닿지 않는 객체를 회수합니다. 참조 카운팅이 아니라 도달 가능성으로 판단하므로 순환 참조도 회수됩니다.",
      },
      {
        q: "Young 영역과 Old 영역을 나누는 이유는?",
        a: "대부분의 객체가 금방 죽는다는 약한 세대 가설 때문입니다. 새 객체를 작은 Young 영역에 모아 자주, 빠르게 정리하고, 오래 살아남은 객체만 Old로 옮겨 비싼 전체 GC 빈도를 줄입니다.",
      },
      {
        q: "Stop-the-World란?",
        a: "GC 수행 중 애플리케이션 스레드를 모두 멈추는 것입니다. 이 시간 동안 요청 처리가 멈추므로, G1이나 ZGC는 작업을 잘게 나누거나 애플리케이션과 동시에 수행해 이 시간을 줄입니다.",
      },
    ],
    related: ["Heap과 Stack", "G1과 ZGC", "GC 로그 읽기", "메모리 누수 진단", "주요 JVM 옵션"],
  },

  "HashMap 내부 동작": {
    summary: "HashMap은 key의 hashCode로 배열 칸(버킷)을 정하고, 같은 칸에 여러 개가 들어오면 연결 리스트로, 많아지면 트리로 저장한다. 평균 O(1)로 넣고 찾는다.",
    level: "중급",
    tags: ["컬렉션", "자료구조"],
    updated: "2026-12-10",
    analogy:
      "번호가 붙은 사물함 16칸을 생각하자. 이름(key)을 공식(hashCode)에 넣어 사물함 번호를 계산하고 거기에 짐을 넣는다. 찾을 때도 같은 공식으로 번호를 계산해 바로 연다. 두 사람의 번호가 같으면 한 사물함에 짐을 줄줄이 넣고(충돌), 이름표(equals)로 구분한다. 사물함이 너무 차면 두 배로 큰 사물함으로 이사한다(리사이즈).",
    why: "\"equals만 재정의하고 hashCode를 안 하면 왜 안 되나요?\" \"HashMap은 왜 스레드에 안전하지 않나요?\" 같은 질문은 내부 구조를 알아야 답할 수 있다. 실무에서도 key 객체를 잘못 설계하면 값이 사라진 것처럼 보이는 버그가 생긴다.",
    flow: [
      { title: "hash 계산", desc: "key.hashCode()를 구한 뒤 상위 16비트를 하위와 섞는다(h ^ (h >>> 16)). 작은 배열에서도 고르게 퍼지게 하기 위해서다." },
      { title: "버킷 위치", desc: "index = hash & (배열 길이 - 1). 길이가 항상 2의 거듭제곱이라 나머지 연산 대신 비트 연산을 쓴다." },
      { title: "충돌 처리", desc: "칸이 비었으면 바로 저장. 이미 있으면 equals로 같은 key인지 확인해 같으면 값 교체, 다르면 리스트 끝에 붙인다." },
      { title: "트리화", desc: "한 칸의 노드가 8개를 넘고 배열 길이가 64 이상이면 레드-블랙 트리로 바꿔 최악 탐색을 O(log n)으로 줄인다." },
      { title: "리사이즈", desc: "개수가 용량 × 0.75(load factor)를 넘으면 배열을 2배로 늘리고 모든 노드를 새 위치로 옮긴다." },
    ],
    flowNote:
      "리사이즈는 전체 재배치라 비용이 크다. 넣을 개수를 미리 알면 초기 용량을 넉넉히 잡거나 Java 19+의 HashMap.newHashMap(expectedSize)를 쓰면 리사이즈를 피할 수 있다.",
    concepts: [
      { term: "버킷", desc: "내부 배열(Node[] table)의 한 칸. 기본 용량은 16이다." },
      { term: "해시 충돌", desc: "서로 다른 key가 같은 버킷에 배정되는 것. 피할 수 없으므로 체이닝(리스트·트리)으로 처리한다." },
      { term: "load factor", desc: "얼마나 차면 늘릴지 정하는 비율. 기본 0.75는 공간과 충돌 확률의 절충값이다." },
      { term: "equals와 hashCode 규약", desc: "equals가 true인 두 객체는 hashCode도 같아야 한다. 어기면 같은 key를 다른 버킷에서 찾게 된다." },
    ],
    code: [
      {
        file: "BadKey.java",
        lang: "Java 21",
        code: `class Point {
    int x, y;
    Point(int x, int y) { this.x = x; this.y = y; }

    @Override public boolean equals(Object o) {
        return o instanceof Point p && p.x == x && p.y == y;
    }
    // ❌ hashCode를 재정의하지 않음 → 객체마다 다른 hashCode
}

Map<Point, String> map = new HashMap<>();
map.put(new Point(1, 2), "A");
System.out.println(map.get(new Point(1, 2)));   // null  ← 다른 버킷을 찾아봄

// ✅ 해결: record는 equals·hashCode를 자동으로 올바르게 만든다
record SafePoint(int x, int y) {}
Map<SafePoint, String> ok = new HashMap<>();
ok.put(new SafePoint(1, 2), "A");
System.out.println(ok.get(new SafePoint(1, 2))); // A`,
      },
      {
        file: "MutableKey.java",
        lang: "Java 21",
        code: `List<Integer> key = new ArrayList<>(List.of(1));
Map<List<Integer>, String> map = new HashMap<>();
map.put(key, "값");

key.add(2);                              // ❌ 넣은 뒤 key를 바꾸면 hashCode가 달라짐
System.out.println(map.get(key));        // null: 새 hash로 다른 버킷을 찾는다
System.out.println(map.size());          // 1: 값은 그대로 남아 있지만 꺼낼 수 없다

// 원칙: HashMap의 key는 불변 객체(String, Integer, record 등)로 쓴다`,
      },
    ],
    points: [
      "equals를 재정의하면 hashCode도 반드시 함께 재정의한다. IDE 생성 기능이나 record를 쓰면 실수가 없다.",
      "key는 불변 객체로 쓴다. 넣은 뒤 key의 상태가 바뀌면 그 값은 꺼낼 수 없는 채로 메모리에 남는다.",
      "HashMap은 동기화가 없어 여러 스레드가 동시에 쓰면 값이 유실되거나 구조가 깨진다. 공유하려면 ConcurrentHashMap을 쓴다.",
      "순서가 필요하면 LinkedHashMap(넣은 순서), 정렬이 필요하면 TreeMap(O(log n))을 쓴다.",
    ],
    qa: [
      {
        q: "HashMap의 동작 원리를 설명해 주세요.",
        a: "key의 hashCode를 보조 해시로 섞은 뒤 배열 길이와 AND 연산해 버킷을 정합니다. 충돌이 나면 연결 리스트로 이어 붙이고 equals로 같은 key를 찾습니다. 한 버킷이 8개를 넘고 배열이 64 이상이면 레드-블랙 트리로 바뀌고, 개수가 용량 × 0.75를 넘으면 배열을 2배로 늘려 재배치합니다.",
      },
      {
        q: "equals와 hashCode를 함께 재정의해야 하는 이유는?",
        a: "HashMap은 hashCode로 버킷을 먼저 찾고, 그 안에서 equals로 비교합니다. equals만 재정의하면 논리적으로 같은 두 객체가 다른 hashCode로 다른 버킷에 들어가 찾을 수 없게 됩니다.",
      },
      {
        q: "HashMap과 ConcurrentHashMap의 차이는?",
        a: "HashMap은 스레드에 안전하지 않습니다. ConcurrentHashMap은 버킷 단위 CAS와 synchronized로 쓰기를 동기화하고 읽기는 락 없이 처리해, 여러 스레드가 동시에 써도 안전하면서 Hashtable보다 훨씬 빠릅니다. null key와 value는 허용하지 않습니다.",
      },
    ],
    related: ["equals와 hashCode", "List·Set·Map 비교", "ConcurrentHashMap", "불변 객체"],
  },
};
