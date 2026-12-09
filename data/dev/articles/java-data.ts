import type { Article } from "../types";

/** Java 탭: 데이터 접근 (트랜잭션, JPA, 커넥션, 쿼리 도구) */
export const JAVA_DATA_ARTICLES: Record<string, Article> = {
  "전파 속성": {
    summary: "트랜잭션 전파 속성은 이미 트랜잭션이 진행 중일 때 새 @Transactional 메서드가 그 트랜잭션에 참여할지, 새로 시작할지 정한다. 기본값 REQUIRED(참여)와 REQUIRES_NEW(별도 트랜잭션)만 정확히 알아도 대부분 충분하다.",
    level: "중급",
    tags: ["트랜잭션", "Spring"],
    updated: "2026-12-10",
    analogy:
      "회식 계산 방식이다. REQUIRED는 \"이미 누가 법인카드로 계산 중이면 거기에 같이 올린다\". REQUIRES_NEW는 \"이건 내 개인 카드로 따로 계산한다\". 법인카드 결제가 취소(롤백)돼도 개인 카드 결제는 그대로다.",
    why: "\"주문이 실패해도 실패 로그는 남겨야 한다\", \"포인트 적립이 실패해도 주문은 성공해야 한다\" 같은 요구사항은 전파 속성으로 구현한다. 잘못 쓰면 하위 메서드 예외 때문에 전체가 롤백되는 UnexpectedRollbackException을 만난다.",
    flow: [
      { title: "바깥 트랜잭션 시작", desc: "OrderService.order()가 @Transactional(REQUIRED)로 트랜잭션 T1을 연다." },
      { title: "REQUIRED 호출", desc: "다른 빈의 REQUIRED 메서드는 T1에 참여한다. 하나의 물리 트랜잭션, 같은 커넥션." },
      { title: "REQUIRES_NEW 호출", desc: "T1을 잠시 보류하고 새 커넥션으로 T2를 연다. T2는 독립적으로 커밋·롤백된다." },
      { title: "참여 중 예외", desc: "참여한 내부 메서드에서 런타임 예외가 나면 T1 전체에 rollback-only 표시가 붙는다. 바깥에서 예외를 잡아도 커밋 시 UnexpectedRollbackException." },
    ],
    flowNote:
      "REQUIRES_NEW는 커넥션을 하나 더 쓴다. 바깥 트랜잭션이 커넥션을 쥔 상태에서 안쪽이 새 커넥션을 기다리므로, 동시 요청이 많으면 커넥션 풀이 고갈되어 교착 상태가 될 수 있다.",
    concepts: [
      { term: "REQUIRED", desc: "기본값. 있으면 참여, 없으면 새로 시작." },
      { term: "REQUIRES_NEW", desc: "항상 새 트랜잭션. 기존 것은 보류. 독립적인 커밋이 필요한 로그·이력 저장에." },
      { term: "NESTED", desc: "세이브포인트로 부분 롤백. JDBC(DataSourceTransactionManager)에서 지원, JPA에서는 제한적." },
      { term: "SUPPORTS / MANDATORY / NEVER / NOT_SUPPORTED", desc: "있으면 참여·없으면 그냥 / 반드시 있어야 함 / 있으면 예외 / 트랜잭션 없이 실행." },
      { term: "rollback-only", desc: "참여 중 하나라도 롤백 사유가 생기면 전체 트랜잭션에 붙는 표시. 커밋이 불가능해진다." },
    ],
    code: [
      {
        file: "PropagationDemo.java",
        lang: "Spring Boot 3",
        code: `@Service @RequiredArgsConstructor
class OrderService {
    private final PointService pointService;
    private final HistoryService historyService;

    @Transactional
    public void order(OrderRequest req) {
        saveOrder(req);
        historyService.record("주문 시도 " + req.id());     // REQUIRES_NEW: 주문이 롤백돼도 이력은 남음
        try {
            pointService.earn(req.memberId(), 100);          // REQUIRED: 같은 트랜잭션에 참여
        } catch (RuntimeException e) {
            log.warn("포인트 적립 실패, 주문은 계속");          // ❌ 이미 rollback-only → 커밋 시 UnexpectedRollbackException
        }
    }
}

@Service
class HistoryService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void record(String msg) { /* insert */ }
}

// ✅ 포인트 적립 실패를 주문과 분리하려면
@Service
class PointService {
    @Transactional(propagation = Propagation.REQUIRES_NEW)   // 독립 트랜잭션: 실패해도 바깥에 영향 없음
    public void earn(Long memberId, int point) { /* ... */ }
}
// 더 나은 방법: 주문 커밋 후 이벤트(@TransactionalEventListener AFTER_COMMIT)로 적립 처리`,
      },
    ],
    points: [
      "대부분은 기본값 REQUIRED로 충분하다. REQUIRES_NEW는 \"반드시 독립적으로 커밋돼야 하는\" 경우에만 쓴다.",
      "참여한 트랜잭션 안에서 예외를 catch로 삼켜도 이미 롤백 표시가 붙었을 수 있다. 분리하고 싶다면 트랜잭션 자체를 분리한다.",
      "REQUIRES_NEW를 많이 쓰면 커넥션 풀이 두 배로 필요해진다. 풀 크기와 함께 검토한다.",
      "전파 속성도 프록시 기반이라 같은 클래스 내부 호출에는 적용되지 않는다.",
    ],
    qa: [
      {
        q: "REQUIRED와 REQUIRES_NEW의 차이는?",
        a: "REQUIRED는 진행 중인 트랜잭션이 있으면 참여하고 없으면 새로 시작하므로 내부 실패가 전체 롤백으로 이어집니다. REQUIRES_NEW는 기존 트랜잭션을 보류하고 새 커넥션으로 독립 트랜잭션을 시작해, 서로의 커밋·롤백에 영향을 주지 않습니다. 대신 커넥션을 추가로 사용합니다.",
      },
      {
        q: "UnexpectedRollbackException은 왜 발생하나요?",
        a: "REQUIRED로 참여한 내부 메서드에서 런타임 예외가 발생하면 트랜잭션 전체에 rollback-only 표시가 붙습니다. 바깥 메서드가 그 예외를 잡고 정상 종료해 커밋을 시도하면, 이미 롤백만 가능한 상태라 이 예외가 발생합니다.",
      },
    ],
    related: ["@Transactional 동작 원리", "자기 호출 문제", "격리 수준", "커넥션 풀(HikariCP)"],
  },

  "낙관적 락과 비관적 락": {
    summary: "동시에 같은 데이터를 수정할 때, 비관적 락은 \"충돌이 날 것\"이라 보고 읽을 때부터 행을 잠그고(SELECT FOR UPDATE), 낙관적 락은 \"충돌은 드물다\"고 보고 버전 번호로 저장 시점에 충돌을 감지한다.",
    level: "중급",
    tags: ["JPA", "동시성", "DB"],
    updated: "2026-12-10",
    analogy:
      "회의실 예약이다. 비관적 락은 회의실에 들어가면서 문을 잠그는 것이다(다른 사람은 문 앞에서 기다림). 낙관적 락은 문을 열어 두되 화이트보드에 \"버전 3\"이라고 적어 두고, 내가 수정할 때 아직 버전 3이면 반영하고 누가 먼저 바꿨으면(버전 4) 다시 하는 것이다.",
    why: "재고 차감, 좌석 예약, 쿠폰 발급, 게시글 동시 수정에서 Lost Update가 나면 재고가 음수가 되거나 쿠폰이 초과 발급된다. 충돌 빈도와 성능 요구에 따라 맞는 락을 골라야 한다.",
    flow: [
      { title: "비관적: 잠그며 읽기", desc: "SELECT ... FOR UPDATE로 행을 읽는 순간 쓰기 락을 건다. 다른 트랜잭션의 같은 행 수정·잠금 읽기는 대기한다." },
      { title: "비관적: 수정·커밋", desc: "값을 바꾸고 커밋하면 락이 풀리고 대기하던 트랜잭션이 최신 값을 읽는다." },
      { title: "낙관적: 버전과 함께 읽기", desc: "@Version 필드(version = 3)와 함께 평범하게 읽는다. 락 없음." },
      { title: "낙관적: 조건부 수정", desc: "UPDATE ... SET version = 4 WHERE id = ? AND version = 3. 영향받은 행이 0이면 누군가 먼저 수정한 것이므로 OptimisticLockException." },
      { title: "낙관적: 재시도", desc: "애플리케이션이 다시 읽고 다시 시도하거나 사용자에게 알린다." },
    ],
    flowNote:
      "충돌이 잦은 곳(인기 상품 재고)에 낙관적 락을 쓰면 실패와 재시도가 폭증한다. 반대로 충돌이 드문 곳(프로필 수정)에 비관적 락을 쓰면 불필요한 대기가 생긴다.",
    concepts: [
      { term: "@Version", desc: "JPA 낙관적 락 필드. 수정할 때마다 자동으로 1 증가하고 WHERE 조건에 들어간다." },
      { term: "@Lock(PESSIMISTIC_WRITE)", desc: "Spring Data JPA에서 SELECT FOR UPDATE를 생성한다." },
      { term: "락 타임아웃", desc: "비관적 락 대기 시간 제한(jakarta.persistence.lock.timeout). 무한 대기를 막는다." },
      { term: "원자적 UPDATE", desc: "UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0. 단순 차감은 이것만으로 충분하다." },
      { term: "분산 락", desc: "DB가 아닌 Redis 등으로 여러 서버 간 임계 영역을 보호. DB 락으로 부족할 때." },
    ],
    code: [
      {
        file: "StockRepository.java",
        lang: "Spring Data JPA",
        code: `@Entity
class Coupon {
    @Id Long id;
    int remaining;
    @Version Long version;                         // 낙관적 락
    void issue() { if (remaining <= 0) throw new IllegalStateException("소진"); remaining--; }
}

interface StockRepository extends JpaRepository<Stock, Long> {
    // 비관적 락: SELECT ... FOR UPDATE
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name = "jakarta.persistence.lock.timeout", value = "3000"))
    @Query("select s from Stock s where s.productId = :productId")
    Optional<Stock> findForUpdate(@Param("productId") Long productId);

    // 원자적 UPDATE: 가장 단순하고 빠름
    @Modifying
    @Query("update Stock s set s.qty = s.qty - :n where s.productId = :id and s.qty >= :n")
    int decrease(@Param("id") Long id, @Param("n") int n);
}

// 낙관적 락 + 재시도
@Retryable(retryFor = ObjectOptimisticLockingFailureException.class, maxAttempts = 3,
           backoff = @Backoff(delay = 50, random = true))
@Transactional
public void issueCoupon(Long couponId) {
    couponRepository.findById(couponId).orElseThrow().issue();
}   // 커밋 시 UPDATE coupon SET remaining=?, version=4 WHERE id=? AND version=3`,
      },
    ],
    points: [
      "단순한 숫자 증감은 락보다 원자적 UPDATE 한 줄이 가장 빠르고 안전하다.",
      "충돌이 드물고 사용자가 다시 시도할 수 있는 수정(게시글, 프로필)은 낙관적 락, 충돌이 잦고 반드시 순서대로 처리해야 하면 비관적 락.",
      "비관적 락은 항상 타임아웃을 두고, 여러 행을 잠글 때는 같은 순서(PK 순)로 잠가 데드락을 피한다.",
      "@Retryable은 트랜잭션 바깥에서 재시도해야 매번 새 트랜잭션으로 다시 읽는다. 순서를 확인한다.",
    ],
    qa: [
      {
        q: "낙관적 락과 비관적 락의 차이와 선택 기준은?",
        a: "비관적 락은 조회 시점에 DB 락(SELECT FOR UPDATE)을 걸어 다른 트랜잭션의 수정을 막아 충돌 자체를 방지하지만 대기와 데드락 위험이 있습니다. 낙관적 락은 버전 컬럼으로 수정 시점에 충돌을 감지해 락 비용이 없지만 충돌 시 재시도가 필요합니다. 충돌이 잦으면 비관적, 드물면 낙관적 락을 선택합니다.",
      },
    ],
    related: ["격리 수준", "@Transactional 동작 원리", "더티 체킹", "벌크 연산"],
  },

  "더티 체킹": {
    summary: "더티 체킹(변경 감지)은 JPA가 트랜잭션 안에서 조회한 엔티티의 처음 상태(스냅샷)를 기억해 두었다가, 커밋 직전에 바뀐 필드를 찾아 자동으로 UPDATE를 만드는 기능이다. 그래서 수정에는 save()가 필요 없다.",
    level: "기초",
    tags: ["JPA", "Hibernate"],
    updated: "2026-12-10",
    analogy:
      "시험지를 나눠 주기 전에 복사본(스냅샷)을 떠 두고, 걷을 때 원본과 비교해 바뀐 답만 채점표에 옮기는 선생님이다. 학생이 \"고쳤어요\"라고 말하지 않아도(save 호출 없이) 선생님이 알아서 찾아낸다.",
    why: "\"save를 안 불렀는데 왜 UPDATE가 나가지?\", \"엔티티를 바꿨는데 왜 반영이 안 되지?\"의 답이 더티 체킹이다. 트랜잭션 밖에서 바꾸거나, 준영속 엔티티를 바꾸면 반영되지 않는다.",
    flow: [
      { title: "조회", desc: "find로 엔티티를 가져오면 영속성 컨텍스트가 엔티티와 함께 스냅샷(필드 값 복사본)을 저장한다." },
      { title: "변경", desc: "member.changeName(\"새이름\")으로 자바 객체만 바꾼다. 쿼리는 아직 없다." },
      { title: "플러시", desc: "커밋 직전(또는 JPQL 실행 직전) 모든 영속 엔티티를 스냅샷과 비교한다." },
      { title: "UPDATE 생성", desc: "바뀐 엔티티마다 UPDATE를 만들어 실행한다. 기본은 모든 컬럼을 SET한다." },
    ],
    flowNote:
      "Hibernate는 기본적으로 바뀐 필드만이 아니라 모든 컬럼을 UPDATE한다. 같은 SQL을 재사용해 캐시 효율을 높이기 위해서다. 컬럼이 아주 많으면 @DynamicUpdate로 바뀐 컬럼만 보낼 수 있다.",
    concepts: [
      { term: "스냅샷", desc: "엔티티가 영속 상태가 될 때 저장한 원래 값. 비교 기준." },
      { term: "영속 상태", desc: "영속성 컨텍스트가 관리하는 엔티티. 더티 체킹은 영속 엔티티에만 적용된다." },
      { term: "준영속 상태", desc: "트랜잭션이 끝났거나 detach된 엔티티. 바꿔도 반영되지 않는다." },
      { term: "readOnly 트랜잭션", desc: "@Transactional(readOnly = true)는 스냅샷을 만들지 않고 플러시하지 않아 메모리와 CPU를 아낀다." },
    ],
    code: [
      {
        file: "MemberService.java",
        lang: "Spring Data JPA",
        code: `@Transactional
public void changeNickname(Long id, String nickname) {
    Member m = memberRepository.findById(id).orElseThrow();   // 스냅샷 저장
    m.changeNickname(nickname);                               // 객체만 변경
}   // 커밋 직전 비교 → update member set email=?, nickname=?, ... where id=?

// ❌ 트랜잭션 밖에서 변경: 반영 안 됨 (OSIV off 기준)
public void changeOutside(Long id, String nickname) {
    Member m = memberService.find(id);       // 서비스 트랜잭션 종료 → 준영속
    m.changeNickname(nickname);              // 아무 일도 안 일어남
}

// 준영속 엔티티 수정: merge보다 "다시 조회 후 변경"이 안전
@Transactional
public void update(MemberUpdateRequest req) {
    Member m = memberRepository.findById(req.id()).orElseThrow();
    m.changeNickname(req.nickname());        // 요청에 있는 필드만 명시적으로 반영
}
// ⚠️ memberRepository.save(detachedEntity)는 merge: 모든 필드를 덮어써 null로 바뀌는 사고가 날 수 있음

@Entity
@DynamicUpdate                               // 컬럼이 매우 많은 테이블에서만 고려
class Product { /* ... */ }`,
      },
    ],
    points: [
      "수정은 \"조회 → 의미 있는 메서드로 변경\"으로 한다. save()를 수정용으로 쓰지 않는다.",
      "조회만 하는 서비스 메서드에는 readOnly = true를 붙여 스냅샷 비용을 없앤다.",
      "영속성 컨텍스트에 엔티티가 수만 개 쌓이면 플러시 때 비교 비용이 커진다. 대량 처리는 배치 단위로 flush/clear하거나 벌크 연산을 쓴다.",
    ],
    qa: [
      {
        q: "JPA에서 update 메서드 없이 수정이 되는 이유는?",
        a: "영속성 컨텍스트가 엔티티를 조회할 때 스냅샷을 저장해 두고, 플러시 시점에 현재 값과 비교해 변경된 엔티티에 대해 UPDATE 쿼리를 자동으로 생성하기 때문입니다. 이를 더티 체킹이라고 하며 영속 상태 엔티티에만 적용됩니다.",
      },
    ],
    related: ["영속성 컨텍스트", "@Transactional 동작 원리", "벌크 연산", "OSIV"],
  },

  "연관관계 매핑": {
    summary: "JPA 연관관계 매핑은 테이블의 외래 키를 객체 참조로 표현한다. 외래 키를 가진 쪽(@ManyToOne)이 연관관계의 주인이고, 반대쪽(@OneToMany(mappedBy))은 읽기 전용이다. 기본은 단방향 @ManyToOne + LAZY로 시작한다.",
    level: "중급",
    tags: ["JPA", "설계"],
    updated: "2026-12-10",
    analogy:
      "학생과 반의 관계다. 학생 명부에 \"3반\"이라고 적는 칸(외래 키)은 학생 쪽에 있다. 그래서 반을 바꾸려면 학생 명부를 고쳐야 한다(주인). 반 출석부에 학생 이름을 적는 건 보기 편하라고 만든 사본(mappedBy)이라, 거기만 고쳐서는 실제 소속이 바뀌지 않는다.",
    why: "양방향 연관관계에서 주인이 아닌 쪽만 값을 넣어 외래 키가 null로 저장되는 버그, 즉시 로딩으로 인한 N+1, toString 순환 참조, 다대다 매핑의 한계는 실무에서 매우 흔하다. 처음 매핑을 잘 잡으면 이후 성능 문제가 크게 줄어든다.",
    flow: [
      { title: "테이블 확인", desc: "orders.member_id 외래 키가 member.id를 가리킨다. 외래 키는 \"다(N)\" 쪽 테이블에 있다." },
      { title: "주인 매핑", desc: "Order에 @ManyToOne(fetch = LAZY) @JoinColumn(name = \"member_id\") Member member를 둔다. 이 필드가 외래 키를 관리한다." },
      { title: "필요하면 반대편", desc: "Member에서 주문 목록을 자주 탐색해야 할 때만 @OneToMany(mappedBy = \"member\")를 추가한다." },
      { title: "양쪽 값 맞추기", desc: "양방향이면 편의 메서드로 양쪽 객체를 함께 설정해 메모리 상태와 DB 상태를 일치시킨다." },
    ],
    flowNote:
      "@ManyToOne과 @OneToOne의 기본 fetch는 EAGER다. 반드시 LAZY로 바꾼다. @OneToMany와 @ManyToMany는 기본이 LAZY다.",
    concepts: [
      { term: "연관관계의 주인", desc: "외래 키를 실제로 관리하는 쪽. 주인만 외래 키 값을 바꿀 수 있다." },
      { term: "mappedBy", desc: "주인이 아닌 쪽에서 \"주인의 어떤 필드에 매핑되어 있다\"를 알려 주는 속성." },
      { term: "단방향 vs 양방향", desc: "단방향으로 충분하면 양방향을 만들지 않는다. 양방향은 관리할 것이 늘어난다." },
      { term: "@ManyToMany 대신", desc: "중간 테이블에 추가 컬럼(수량, 등록일)이 필요해지므로 연결 엔티티(OrderItem)를 만들어 일대다·다대일로 푼다." },
    ],
    code: [
      {
        file: "Order.java",
        lang: "Spring Data JPA",
        code: `@Entity
@Table(name = "orders")
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class Order {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)                 // ✅ 주인 + LAZY
    @JoinColumn(name = "member_id", nullable = false)
    private Member member;

    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>(); // 주문과 생명주기를 같이하는 자식

    public void addItem(OrderItem item) {              // 양방향 편의 메서드
        items.add(item);
        item.assignOrder(this);
    }
}

@Entity
@Getter
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class OrderItem {                               // 다대다 대신 연결 엔티티
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "order_id") private Order order;
    @ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "product_id") private Product product;
    private int quantity;
    private long price;
    void assignOrder(Order order) { this.order = order; }
}

// ❌ 주인이 아닌 쪽만 설정 → order_id가 null로 저장
order.getItems().add(item);   // item.order는 null`,
      },
    ],
    points: [
      "모든 @ManyToOne, @OneToOne에 fetch = LAZY를 명시한다.",
      "처음엔 단방향 @ManyToOne으로 설계하고, 반대 방향 탐색이 정말 필요할 때만 양방향을 추가한다.",
      "@ManyToMany는 쓰지 않고 연결 엔티티로 푼다.",
      "양방향 엔티티에 Lombok @ToString, @EqualsAndHashCode, @Data를 쓰면 무한 순환이 난다. 연관 필드는 제외한다.",
    ],
    qa: [
      {
        q: "연관관계의 주인이란?",
        a: "양방향 연관관계에서 외래 키를 실제로 관리하는 쪽입니다. 보통 외래 키가 있는 테이블에 매핑된 @ManyToOne 쪽이 주인이며, 반대편은 mappedBy로 읽기 전용임을 표시합니다. 주인 쪽에 값을 설정해야 외래 키가 저장됩니다.",
      },
    ],
    related: ["지연 로딩", "영속성 전이와 고아 객체", "N+1 문제", "페치 조인"],
  },

  "영속성 전이와 고아 객체": {
    summary: "영속성 전이(cascade)는 부모 엔티티를 저장·삭제할 때 자식에게도 같은 작업을 전파하고, 고아 객체 제거(orphanRemoval)는 부모 컬렉션에서 빠진 자식을 자동으로 삭제한다. 부모가 자식의 생명주기를 완전히 소유할 때만 쓴다.",
    level: "중급",
    tags: ["JPA"],
    updated: "2026-12-10",
    analogy:
      "주문서와 주문 상품 줄의 관계다. 주문서를 저장하면 그 안의 상품 줄도 함께 저장되고(cascade), 주문서에서 한 줄을 지우면 그 줄은 더 이상 존재 이유가 없어 버려진다(orphanRemoval). 하지만 \"상품\" 자체는 다른 주문에서도 쓰이므로 주문을 지운다고 상품을 지우면 안 된다.",
    why: "cascade 없이 부모만 저장하면 TransientObjectException이 나고, 반대로 아무 데나 CascadeType.ALL을 붙이면 주문을 지웠는데 회원이나 상품까지 지워지는 사고가 난다. 어디에 붙여야 하는지 기준이 필요하다.",
    flow: [
      { title: "부모 저장", desc: "orderRepository.save(order) 한 번에 cascade = PERSIST면 items도 함께 INSERT된다." },
      { title: "자식 제거", desc: "order.getItems().remove(item) 하면 orphanRemoval = true일 때 커밋 시 해당 OrderItem이 DELETE된다." },
      { title: "부모 삭제", desc: "cascade = REMOVE(또는 ALL)면 부모를 지울 때 자식도 모두 DELETE된다." },
      { title: "주의", desc: "자식을 다른 엔티티도 참조하고 있다면 전이 삭제로 외래 키 오류나 데이터 유실이 생긴다." },
    ],
    flowNote:
      "cascade = ALL + orphanRemoval = true 조합이면 부모가 자식의 생명주기를 완전히 관리한다. DDD의 애그리거트 루트(주문 - 주문 상품)와 같은 관계에 잘 맞는다.",
    concepts: [
      { term: "CascadeType", desc: "PERSIST, MERGE, REMOVE, REFRESH, DETACH, ALL." },
      { term: "orphanRemoval", desc: "부모와의 관계가 끊어진 자식 엔티티를 자동 삭제." },
      { term: "단일 소유자 원칙", desc: "자식을 참조하는 부모가 하나일 때만 cascade를 쓴다." },
      { term: "@ManyToOne에 cascade 금지", desc: "다 쪽에서 하나 쪽(회원, 상품)으로 전이를 걸면 공유 엔티티가 지워질 수 있다." },
    ],
    code: [
      {
        file: "OrderCascade.java",
        lang: "Spring Data JPA",
        code: `@Entity
class Order {
    @OneToMany(mappedBy = "order", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<OrderItem> items = new ArrayList<>();

    public void removeItem(Long itemId) {
        items.removeIf(i -> i.getId().equals(itemId));   // 커밋 시 해당 OrderItem DELETE
    }
}

@Transactional
public Long create(OrderRequest req) {
    Order order = Order.create(member);
    req.items().forEach(i -> order.addItem(OrderItem.of(product(i.productId()), i.qty())));
    return orderRepository.save(order).getId();   // order + items 모두 INSERT
}

// ❌ 공유되는 엔티티로의 전이
@Entity
class OrderItemBad {
    @ManyToOne(cascade = CascadeType.ALL)   // 주문 상품을 지우면 상품(Product)까지 삭제 시도!
    private Product product;
}

// ⚠️ 컬렉션 통째로 교체하면 orphanRemoval과 충돌
order.setItems(new ArrayList<>());          // HibernateException: A collection with cascade="all-delete-orphan" was no longer referenced
order.getItems().clear();                   // ✅ 기존 컬렉션을 비우는 방식으로`,
      },
    ],
    points: [
      "cascade는 부모가 자식을 완전히 소유하는 @OneToMany에만 쓴다. @ManyToOne에는 쓰지 않는다.",
      "orphanRemoval이 있는 컬렉션은 새 리스트로 교체하지 말고 clear(), add(), remove()로 조작한다.",
      "자식이 수천 건이면 부모 삭제 시 DELETE가 수천 번 나간다. 대량 삭제는 벌크 DELETE 쿼리로 처리한다.",
    ],
    qa: [
      {
        q: "cascade와 orphanRemoval의 차이는?",
        a: "cascade는 부모에 대한 저장·삭제 같은 작업을 자식 엔티티에 전파하는 것이고, orphanRemoval은 부모 컬렉션에서 제거되어 관계가 끊긴 자식을 자동으로 삭제하는 것입니다. 둘 다 부모가 자식의 생명주기를 단독으로 소유할 때만 사용해야 합니다.",
      },
    ],
    related: ["연관관계 매핑", "영속성 컨텍스트", "벌크 연산"],
  },

  "페치 조인": {
    summary: "페치 조인(join fetch)은 JPQL에서 연관 엔티티를 SQL JOIN으로 한 번에 가져와 영속성 컨텍스트에 채우는 기능이다. N+1 문제의 가장 대표적인 해결책이지만, 컬렉션 페치 조인은 페이징과 함께 쓸 수 없는 등 제약이 있다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "마트에서 장 볼 때 우유를 사고 집에 왔다가, 다시 가서 빵을 사고, 또 가서 계란을 사는 대신(N+1), 장바구니 목록(페치 조인)을 들고 한 번에 다 사 오는 것이다.",
    why: "목록 화면에서 연관 엔티티를 함께 보여 줄 때 페치 조인을 쓰지 않으면 쿼리가 수백 번 나간다. 반대로 아무 데나 쓰면 데이터 중복, 메모리 페이징, MultipleBagFetchException을 만난다. 언제, 어디까지 쓸지 기준이 필요하다.",
    flow: [
      { title: "일반 조인", desc: "join o.member m은 조건에만 쓰고 SELECT에는 Order만 가져온다. member는 여전히 지연 로딩 프록시." },
      { title: "페치 조인", desc: "join fetch o.member는 SELECT에 Member 컬럼까지 포함해 한 번에 가져오고 실제 객체로 채운다." },
      { title: "ToOne 페치", desc: "다대일·일대일은 행 수가 늘지 않아 여러 개를 마음껏 페치 조인해도 된다." },
      { title: "ToMany 페치", desc: "일대다는 행이 자식 수만큼 늘어난다. Hibernate 6은 중복 부모를 자동으로 제거하지만 페이징은 DB에서 불가능해진다." },
    ],
    flowNote:
      "페이징이 필요한 목록은 \"ToOne은 페치 조인 + ToMany는 default_batch_fetch_size\" 조합이 가장 실용적이다. 쿼리 수가 1 + (컬렉션 종류 수) 정도로 고정된다.",
    concepts: [
      { term: "join fetch", desc: "연관 엔티티를 함께 SELECT하는 JPQL 문법. 별칭(alias)을 주거나 조건을 거는 것은 권장되지 않는다." },
      { term: "@EntityGraph", desc: "어노테이션으로 페치 조인과 같은 효과(LEFT OUTER JOIN)를 낸다." },
      { term: "메모리 페이징 경고", desc: "HHH90003004: firstResult/maxResults specified with collection fetch; applying in memory." },
      { term: "MultipleBagFetchException", desc: "List 타입 컬렉션 두 개 이상을 동시에 페치 조인하면 발생. 하나만 페치하고 나머지는 배치 크기로." },
    ],
    code: [
      {
        file: "OrderQueryRepository.java",
        lang: "Spring Data JPA",
        code: `public interface OrderRepository extends JpaRepository<Order, Long> {

    // ✅ ToOne 여러 개 페치 조인 + 페이징 OK
    @Query(value = "select o from Order o join fetch o.member join fetch o.delivery",
           countQuery = "select count(o) from Order o")
    Page<Order> findPageWithMemberAndDelivery(Pageable pageable);

    // ✅ 단건 상세: 컬렉션 페치 조인 OK (페이징 없음)
    @Query("select o from Order o join fetch o.items i join fetch i.product where o.id = :id")
    Optional<Order> findDetail(@Param("id") Long id);

    // ❌ 컬렉션 페치 조인 + 페이징 → 전체를 메모리에 올린 뒤 자름
    @Query("select o from Order o join fetch o.items")
    Page<Order> findPageWithItems(Pageable pageable);
}

// application.yml
// spring.jpa.properties.hibernate.default_batch_fetch_size: 100
// → 목록 조회 후 order.getItems() 접근 시: select ... from order_item where order_id in (?, ?, ... 100개)`,
      },
    ],
    points: [
      "ToOne 관계는 페치 조인으로, ToMany 컬렉션은 배치 크기로 가져오는 것을 기본 전략으로 삼는다.",
      "페치 조인 대상에 WHERE 조건을 걸어 일부만 가져오면 영속성 컨텍스트의 컬렉션이 불완전해져 위험하다. 필터링이 필요하면 DTO로 직접 조회한다.",
      "화면에 필요한 필드만 쓰고 엔티티 변경이 필요 없다면 DTO 프로젝션(select new ...)이 더 가볍다.",
    ],
    qa: [
      {
        q: "일반 조인과 페치 조인의 차이는?",
        a: "일반 조인은 조인 대상을 조건 등에만 사용하고 SELECT 결과에는 주 엔티티만 포함하므로 연관 엔티티는 여전히 지연 로딩됩니다. 페치 조인은 연관 엔티티의 컬럼까지 함께 조회해 영속성 컨텍스트에 실제 객체로 채우므로 추가 쿼리가 발생하지 않습니다.",
      },
    ],
    related: ["N+1 문제", "지연 로딩", "QueryDSL", "페이징"],
  },

  "지연 로딩": {
    summary: "지연 로딩(LAZY)은 연관 엔티티를 처음엔 가짜 객체(프록시)로 채워 두었다가 실제로 필드에 접근하는 순간 조회하는 방식이다. 필요 없는 데이터를 안 읽어 효율적이지만, 영속성 컨텍스트가 닫힌 뒤 접근하면 LazyInitializationException이 난다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "도서관 대출 예약표다. 책 목록을 받을 때 책 실물(연관 엔티티) 대신 \"예약표(프록시)\"만 받는다. 실제로 읽으려고 예약표를 내밀면 그때 서고에서 책을 꺼내 준다. 도서관 문이 닫힌 뒤(트랜잭션 종료) 예약표를 내밀면 책을 받을 수 없다.",
    why: "모든 연관을 즉시 로딩(EAGER)하면 회원 한 명 조회에 주문, 주문 상품, 상품, 카테고리까지 줄줄이 읽혀 성능이 무너진다. 지연 로딩이 기본이지만, 프록시 동작을 모르면 예외와 N+1을 만나게 된다.",
    flow: [
      { title: "엔티티 조회", desc: "orderRepository.findById(1)은 orders만 SELECT한다. member 필드에는 Member$HibernateProxy가 들어간다." },
      { title: "id 접근", desc: "order.getMember().getId()는 프록시가 이미 id를 알고 있어 쿼리가 나가지 않는다." },
      { title: "다른 필드 접근", desc: "order.getMember().getName()을 부르는 순간 프록시가 초기화되며 SELECT member가 실행된다." },
      { title: "트랜잭션 밖 접근", desc: "영속성 컨텍스트가 닫힌 뒤라면 초기화할 수 없어 LazyInitializationException." },
    ],
    flowNote:
      "프록시는 원본 클래스를 상속한 객체라 getClass()가 다르고 instanceof는 통과한다. equals에서 getClass() 비교를 쓰면 프록시와 원본이 다르다고 판단되는 문제가 생긴다.",
    concepts: [
      { term: "FetchType.LAZY / EAGER", desc: "지연 로딩 / 즉시 로딩. 모든 연관은 LAZY로 두고 필요할 때 페치 조인." },
      { term: "프록시", desc: "실제 엔티티를 대신하는 가짜 객체. 처음 접근할 때 DB를 조회해 초기화된다." },
      { term: "LazyInitializationException", desc: "영속성 컨텍스트 밖에서 초기화되지 않은 프록시에 접근할 때 발생." },
      { term: "Hibernate.initialize", desc: "프록시를 강제로 초기화. 꼭 필요할 때만 쓰고, 보통은 페치 조인이 낫다." },
    ],
    code: [
      {
        file: "LazyDemo.java",
        lang: "Spring Data JPA",
        code: `@Transactional(readOnly = true)
public OrderDto find(Long id) {
    Order order = orderRepository.findById(id).orElseThrow();
    // select o.* from orders o where o.id=?
    Member member = order.getMember();
    System.out.println(member.getClass());        // class Member$HibernateProxy$abc123
    System.out.println(member.getId());           // 쿼리 없음 (프록시가 id 보유)
    System.out.println(member.getName());         // select m.* from member m where m.id=?
    return OrderDto.from(order);                  // ✅ 트랜잭션 안에서 DTO로 변환
}

// ❌ 엔티티를 컨트롤러로 반환 → 직렬화 중 지연 로딩 (OSIV off면 예외)
@GetMapping("/orders/{id}")
Order bad(@PathVariable Long id) { return orderService.findEntity(id); }
// LazyInitializationException: could not initialize proxy [Member#1] - no Session

// ✅ 필요한 연관을 미리 함께 조회
@EntityGraph(attributePaths = {"member", "delivery"})
Optional<Order> findWithMemberById(Long id);`,
      },
    ],
    points: [
      "모든 연관관계를 LAZY로 두고, 화면에 필요한 연관은 페치 조인이나 @EntityGraph로 함께 가져온다.",
      "서비스 계층의 트랜잭션 안에서 DTO로 변환해 반환하면 LazyInitializationException이 생기지 않는다.",
      "LazyInitializationException을 피하려고 EAGER로 바꾸거나 OSIV를 켜는 것은 근본 해결이 아니다.",
    ],
    qa: [
      {
        q: "지연 로딩과 즉시 로딩의 차이와 권장 방식은?",
        a: "지연 로딩은 연관 엔티티를 프록시로 두었다가 실제 사용 시점에 조회하고, 즉시 로딩은 엔티티를 조회할 때 연관 엔티티도 함께 조회합니다. 즉시 로딩은 예상치 못한 쿼리와 N+1을 만들기 쉬워, 모든 연관을 지연 로딩으로 설정하고 필요한 곳에서 페치 조인으로 함께 조회하는 것을 권장합니다.",
      },
    ],
    related: ["N+1 문제", "페치 조인", "OSIV", "영속성 컨텍스트"],
  },

  "OSIV": {
    summary: "OSIV(Open Session In View)는 영속성 컨텍스트를 HTTP 요청이 끝날 때까지 열어 두어 컨트롤러와 뷰에서도 지연 로딩이 되게 하는 설정이다. Spring Boot는 기본으로 켜 두지만, DB 커넥션을 오래 붙잡기 때문에 트래픽이 많은 API 서버에서는 끄는 것을 권장한다.",
    level: "심화",
    tags: ["JPA", "성능", "Spring"],
    updated: "2026-12-10",
    analogy:
      "도서관(영속성 컨텍스트)을 손님이 건물 밖으로 나갈 때까지 열어 두는 것이다. 언제든 책(지연 로딩)을 더 빌릴 수 있어 편하지만, 그동안 사서(DB 커넥션) 한 명이 그 손님에게만 붙어 있어야 한다. 손님이 많아지면 사서가 모자란다.",
    why: "OSIV가 켜져 있으면 컨트롤러에서 외부 API를 호출하는 동안에도 DB 커넥션을 쥐고 있어, 트래픽이 몰리면 커넥션 풀이 고갈된다. 반대로 끄면 LazyInitializationException이 여기저기서 터진다. 기본값의 의미를 알고 의식적으로 선택해야 한다.",
    flow: [
      { title: "OSIV ON: 요청 시작", desc: "인터셉터가 요청 시작 시 영속성 컨텍스트를 만든다. 커넥션은 처음 DB를 쓸 때 얻는다." },
      { title: "ON: 서비스 트랜잭션", desc: "트랜잭션이 끝나도(커밋) 영속성 컨텍스트와 커넥션은 반환되지 않는다." },
      { title: "ON: 컨트롤러·뷰", desc: "지연 로딩이 가능하다(읽기만, 수정은 반영 안 됨). 응답이 끝나야 커넥션이 반환된다." },
      { title: "OSIV OFF", desc: "트랜잭션이 끝나는 순간 영속성 컨텍스트가 닫히고 커넥션이 반환된다. 컨트롤러에서 지연 로딩 불가." },
    ],
    flowNote:
      "Spring Boot는 OSIV가 켜져 있으면 시작 시 \"spring.jpa.open-in-view is enabled by default\" 경고를 출력한다. 의도적으로 선택하라는 신호다.",
    concepts: [
      { term: "spring.jpa.open-in-view", desc: "OSIV 설정. 기본 true." },
      { term: "커넥션 점유 시간", desc: "ON이면 요청 전체, OFF면 트랜잭션 동안만." },
      { term: "Command/Query 분리", desc: "OSIV를 끄면 화면용 조회 로직(QueryService)을 따로 두어 트랜잭션 안에서 DTO로 만든다." },
      { term: "LazyInitializationException", desc: "OSIV OFF 상태에서 트랜잭션 밖 지연 로딩 시 발생." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  jpa:
    open-in-view: false      # API 서버 권장: 트랜잭션이 끝나면 커넥션 즉시 반환`,
      },
      {
        file: "OrderQueryService.java",
        lang: "Spring Boot 3",
        code: `// OSIV OFF에서의 구조: 화면에 필요한 데이터는 트랜잭션 안에서 모두 만든다
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class OrderQueryService {
    private final OrderRepository orderRepository;

    public OrderDetailResponse detail(Long id) {
        Order o = orderRepository.findDetail(id).orElseThrow();   // 페치 조인
        return OrderDetailResponse.from(o);                        // 트랜잭션 안에서 DTO 변환
    }
}

@RestController
@RequiredArgsConstructor
class OrderController {
    private final OrderQueryService query;
    private final ShippingClient shippingClient;

    @GetMapping("/api/orders/{id}")
    OrderPage get(@PathVariable Long id) {
        OrderDetailResponse detail = query.detail(id);          // 여기서 커넥션 반환 완료
        ShippingInfo shipping = shippingClient.track(id);       // 외부 API 2초 동안 커넥션 안 잡음
        return new OrderPage(detail, shipping);
    }
}`,
      },
    ],
    points: [
      "트래픽이 많거나 컨트롤러에서 외부 호출이 있는 API 서버는 OSIV를 끈다.",
      "끄면 지연 로딩이 필요한 코드가 LazyInitializationException으로 드러난다. 조회 전용 서비스에서 페치 조인 + DTO 변환으로 정리한다.",
      "관리자 화면처럼 트래픽이 적고 개발 편의가 중요하면 켜 두는 선택도 가능하다. 다만 의도적으로 결정한다.",
    ],
    qa: [
      {
        q: "OSIV란 무엇이고 끄는 이유는?",
        a: "영속성 컨텍스트를 요청이 끝날 때까지 유지해 컨트롤러나 뷰에서도 지연 로딩을 할 수 있게 하는 기능입니다. 편리하지만 요청 전체 동안 DB 커넥션을 점유해, 컨트롤러에서 외부 API 호출 같은 느린 작업이 있으면 커넥션 풀이 고갈될 수 있습니다. 그래서 트래픽이 많은 서비스는 끄고, 트랜잭션 안에서 필요한 데이터를 DTO로 만들어 반환합니다.",
      },
    ],
    related: ["지연 로딩", "영속성 컨텍스트", "커넥션 풀(HikariCP)", "@Transactional 동작 원리"],
  },

  "벌크 연산": {
    summary: "벌크 연산은 UPDATE·DELETE 쿼리 한 번으로 여러 행을 한꺼번에 바꾸는 것이다. 엔티티를 하나씩 조회해 바꾸는 것보다 훨씬 빠르지만, 영속성 컨텍스트를 거치지 않으므로 실행 후 1차 캐시와 DB가 어긋난다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "직원 1만 명의 연봉을 10% 올릴 때, 한 명씩 불러 계약서를 새로 쓰는 것(더티 체킹)보다 인사 시스템에서 \"전 직원 10% 인상\" 버튼 한 번(벌크 UPDATE)이 빠르다. 다만 각자 들고 있던 옛 계약서 사본(1차 캐시)은 업데이트되지 않는다.",
    why: "만료된 쿠폰 일괄 처리, 휴면 회원 전환, 오래된 로그 삭제 같은 작업을 엔티티 단위로 하면 쿼리가 수만 번 나가고 메모리가 터진다. 벌크 연산과 그 부작용(영속성 컨텍스트 불일치)을 함께 알아야 한다.",
    flow: [
      { title: "벌크 쿼리 실행", desc: "@Modifying @Query(\"update ...\")가 DB에 직접 실행된다. 실행 직전 자동 플러시가 일어난다." },
      { title: "영속성 컨텍스트 우회", desc: "1차 캐시에 있던 엔티티는 바뀌지 않는다. DB와 메모리가 다른 값을 가진다." },
      { title: "불일치 위험", desc: "같은 트랜잭션에서 그 엔티티를 다시 조회하면 1차 캐시의 옛 값이 나온다." },
      { title: "정리", desc: "clearAutomatically = true로 실행 후 영속성 컨텍스트를 비우거나, 벌크 연산을 트랜잭션의 처음에 둔다." },
    ],
    flowNote:
      "대량 INSERT는 IDENTITY 전략(MySQL AUTO_INCREMENT)에서 Hibernate 배치 INSERT가 동작하지 않는다. 수만 건 INSERT는 JdbcTemplate.batchUpdate가 더 빠르다.",
    concepts: [
      { term: "@Modifying", desc: "SELECT가 아닌 변경 쿼리임을 표시. 반환값은 영향받은 행 수." },
      { term: "clearAutomatically", desc: "벌크 연산 후 영속성 컨텍스트를 비운다. 이후 조회는 DB에서 새로 읽는다." },
      { term: "flushAutomatically", desc: "실행 전 플러시. JPQL은 기본으로 자동 플러시(FlushMode.AUTO)된다." },
      { term: "청크 처리", desc: "한 번에 수백만 행을 바꾸면 락과 undo 로그가 커진다. id 범위로 나눠 여러 번 실행한다." },
    ],
    code: [
      {
        file: "CouponRepository.java",
        lang: "Spring Data JPA",
        code: `public interface CouponRepository extends JpaRepository<Coupon, Long> {
    @Modifying(clearAutomatically = true)
    @Query("update Coupon c set c.status = 'EXPIRED' where c.expiresAt < :now and c.status = 'ACTIVE'")
    int expireAll(@Param("now") Instant now);
}

// ❌ 엔티티 단위: 10만 건이면 SELECT 1번 + UPDATE 10만 번 + 엔티티 10만 개 메모리
@Transactional
public void expireSlow() {
    couponRepository.findAllByStatus(ACTIVE).forEach(c -> { if (c.isExpired()) c.expire(); });
}

// ✅ 벌크: UPDATE 1번
@Transactional
public int expire() { return couponRepository.expireAll(Instant.now()); }

// 대량 처리는 청크로 나눠 락 시간을 짧게
public void expireInChunks() {
    long lastId = 0;
    while (true) {
        int n = transactionTemplate.execute(s ->
            jdbcTemplate.update("""
                update coupon set status='EXPIRED'
                where id > ? and id <= ? and expires_at < now() and status='ACTIVE'
                """, lastId, lastId + 10_000));
        lastId += 10_000;
        if (lastId > maxId) break;
    }
}`,
      },
    ],
    points: [
      "벌크 연산 후 같은 트랜잭션에서 엔티티를 다시 쓸 일이 있으면 clearAutomatically = true를 쓴다.",
      "아주 큰 테이블은 id 범위나 LIMIT으로 나눠 여러 트랜잭션으로 처리해 락과 복제 지연을 줄인다.",
      "벌크 연산은 엔티티 콜백(@PreUpdate), 감사 필드(@LastModifiedDate), @Version 증가를 거치지 않는다. 필요하면 쿼리에 직접 넣는다.",
    ],
    qa: [
      {
        q: "벌크 연산 사용 시 주의점은?",
        a: "벌크 연산은 영속성 컨텍스트를 거치지 않고 DB에 직접 실행되므로, 이미 1차 캐시에 있는 엔티티는 변경 전 값을 유지해 불일치가 생깁니다. 벌크 연산을 트랜잭션 처음에 실행하거나, 실행 후 영속성 컨텍스트를 초기화해야 합니다. 또 엔티티 콜백이나 버전 증가가 적용되지 않습니다.",
      },
    ],
    related: ["더티 체킹", "영속성 컨텍스트", "낙관적 락과 비관적 락"],
  },

  "커넥션 풀(HikariCP)": {
    summary: "커넥션 풀은 DB 연결을 미리 몇 개 만들어 두고 빌려 쓰고 돌려주는 방식이다. Spring Boot 기본인 HikariCP는 빠르고 가볍다. 풀 크기는 클수록 좋은 게 아니라 DB가 감당할 수 있는 동시 작업 수에 맞춰야 한다.",
    level: "중급",
    tags: ["DB", "성능", "운영"],
    updated: "2026-12-10",
    analogy:
      "공유 자전거 대여소다. 매번 자전거를 새로 만들면(DB 연결 생성, 수십 ms) 비효율적이니 미리 10대를 두고 빌려 쓴다. 모두 대여 중이면 반납될 때까지 기다리고, 너무 오래 기다리면 포기한다(connectionTimeout). 자전거를 수백 대 두어도 도로(DB)가 좁으면 오히려 막힌다.",
    why: "\"Connection is not available, request timed out after 30000ms\"는 가장 흔한 장애 메시지 중 하나다. 원인은 대부분 풀 크기가 아니라 커넥션을 오래 쥐는 코드(긴 트랜잭션, 트랜잭션 안의 외부 호출, OSIV)다.",
    flow: [
      { title: "풀 생성", desc: "애플리케이션 시작 시 minimumIdle만큼 커넥션을 만든다(기본은 maximumPoolSize와 같음)." },
      { title: "대여", desc: "트랜잭션이 시작되면 풀에서 커넥션을 빌린다. 남은 것이 없으면 connectionTimeout(기본 30초)까지 대기." },
      { title: "사용·반납", desc: "트랜잭션이 끝나면 커넥션을 닫지 않고 풀에 돌려준다." },
      { title: "수명 관리", desc: "maxLifetime(기본 30분)이 지난 커넥션은 교체한다. DB나 방화벽의 연결 끊김보다 짧게 둔다." },
    ],
    flowNote:
      "HikariCP 문서는 풀 크기 출발점으로 \"코어 수 × 2 + 유효 디스크 수\" 정도의 작은 값을 제시한다. 서버가 10대면 DB 입장에서 연결은 풀 크기 × 10이므로, DB의 max_connections도 함께 계산한다.",
    concepts: [
      { term: "maximumPoolSize", desc: "풀의 최대 커넥션 수. 기본 10." },
      { term: "connectionTimeout", desc: "커넥션을 빌리려고 기다리는 최대 시간. 기본 30초 → 사용자 경험상 더 짧게(2~5초) 두기도 한다." },
      { term: "maxLifetime", desc: "커넥션 최대 수명. DB의 wait_timeout보다 몇 초~몇 분 짧게." },
      { term: "leakDetectionThreshold", desc: "커넥션을 이 시간 이상 반납하지 않으면 경고 로그와 스택 트레이스를 남긴다. 누수 추적용." },
      { term: "풀 메트릭", desc: "hikaricp_connections_active, pending, timeout_total. pending이 계속 0보다 크면 병목." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  datasource:
    url: jdbc:mysql://db:3306/shop
    hikari:
      pool-name: shop-pool
      maximum-pool-size: 20
      minimum-idle: 20                    # 고정 크기 풀 권장
      connection-timeout: 3000            # 3초 안에 못 빌리면 실패 (빠른 실패)
      max-lifetime: 1740000               # 29분 (DB wait_timeout 30분보다 짧게)
      leak-detection-threshold: 10000     # 10초 이상 쥐고 있으면 경고`,
      },
      {
        file: "ConnectionHog.java",
        lang: "Spring Boot 3",
        code: `// ❌ 트랜잭션 안에서 외부 API 호출: 3초 동안 커넥션 점유
@Transactional
public void pay(Long orderId) {
    Order order = orderRepository.findById(orderId).orElseThrow();
    PaymentResult r = paymentClient.approve(order);   // 외부 호출 3초
    order.paid(r.txId());
}
// 동시 요청 20개면 풀(20)이 모두 이 대기에 묶여 다른 API까지 타임아웃

// ✅ 트랜잭션을 짧게 나누기
public void payBetter(Long orderId) {
    OrderPayInfo info = orderService.prepare(orderId);       // 짧은 트랜잭션 1
    PaymentResult r = paymentClient.approve(info);           // 트랜잭션 밖
    orderService.complete(orderId, r.txId());                // 짧은 트랜잭션 2
}

// 로그 예: 누수 감지
// WARN  HikariPool - Connection leak detection triggered for com.mysql...@1a2b on thread http-nio-8080-exec-7,
//       stack trace follows ... at com.yg.order.OrderService.pay(OrderService.java:42)`,
      },
    ],
    points: [
      "커넥션 부족이 나면 풀 크기를 늘리기 전에 커넥션을 오래 쥐는 코드부터 찾는다(긴 트랜잭션, 트랜잭션 안 외부 호출, OSIV).",
      "서버 대수 × 풀 크기가 DB의 max_connections를 넘지 않게 한다. 오토스케일링 시 특히 주의한다.",
      "connectionTimeout을 짧게 두어 장애 시 빠르게 실패시키면 요청이 끝없이 쌓이는 것을 막는다.",
      "가상 스레드를 켜면 동시 요청이 크게 늘어 커넥션 풀이 새 병목이 된다. 풀 대기 메트릭을 확인한다.",
    ],
    qa: [
      {
        q: "커넥션 풀을 쓰는 이유와 크기는 어떻게 정하나요?",
        a: "DB 연결 생성은 TCP 연결과 인증 때문에 비싸므로 미리 만들어 재사용해 응답 시간을 줄이고, 동시에 DB에 걸리는 연결 수를 제한해 DB를 보호합니다. 크기는 클수록 좋은 것이 아니라 DB의 CPU와 디스크가 동시에 처리할 수 있는 수준에 맞춰 작게 시작하고, 서버 수를 곱한 총 연결 수와 풀 대기 메트릭을 보며 조정합니다.",
      },
    ],
    related: ["OSIV", "@Transactional 동작 원리", "힙 덤프와 스레드 덤프", "전파 속성"],
  },

  "QueryDSL": {
    summary: "QueryDSL은 JPQL을 문자열 대신 자바 코드로 작성하게 해 주는 라이브러리다. 엔티티로부터 생성된 Q클래스를 쓰기 때문에 오타와 타입 오류를 컴파일 시점에 잡고, 조건이 많은 동적 검색 쿼리를 깔끔하게 만든다.",
    level: "중급",
    tags: ["JPA", "쿼리"],
    updated: "2026-12-10",
    analogy:
      "문자열 JPQL은 손으로 쓴 주문서라 글자를 틀려도 주방(실행 시점)에 가서야 알게 된다. QueryDSL은 키오스크 주문이다. 메뉴판에 없는 것은 아예 누를 수 없고(컴파일 오류), 옵션(동적 조건)을 켜고 끄기도 쉽다.",
    why: "검색 화면은 이름, 상태, 기간, 카테고리 같은 조건이 있을 수도 없을 수도 있다. 문자열로 동적 JPQL을 이어 붙이면 공백 하나 빠져도 실행 중 오류가 나고 읽기 어렵다. 실무 JPA 프로젝트에서 복잡한 조회는 대부분 QueryDSL로 작성한다.",
    flow: [
      { title: "Q클래스 생성", desc: "빌드 시 애노테이션 프로세서가 @Entity마다 QOrder, QMember 같은 클래스를 만든다." },
      { title: "쿼리 작성", desc: "JPAQueryFactory로 select, from, where, join을 메서드 체인으로 쓴다." },
      { title: "동적 조건", desc: "조건 메서드가 null을 반환하면 where에서 무시된다. BooleanExpression을 조합한다." },
      { title: "결과 매핑", desc: "엔티티로 받거나 Projections로 DTO에 바로 담는다." },
    ],
    flowNote:
      "원래 QueryDSL 프로젝트(com.querydsl)는 유지보수가 느려져, 현재는 커뮤니티 포크인 OpenFeign QueryDSL(io.github.openfeign.querydsl)을 쓰는 프로젝트가 늘고 있다. 사용법은 같다.",
    concepts: [
      { term: "Q타입", desc: "엔티티의 메타 모델 클래스. QOrder.order.status 같은 필드 경로를 제공한다." },
      { term: "JPAQueryFactory", desc: "쿼리를 만드는 시작점. EntityManager로 생성해 빈으로 등록한다." },
      { term: "BooleanExpression", desc: "where 조건 조각. and(), or()로 조합하고 null이면 무시된다." },
      { term: "Projections", desc: "constructor, fields, bean 방식으로 DTO에 결과를 매핑한다." },
      { term: "커스텀 리포지토리", desc: "Spring Data 리포지토리에 QueryDSL 구현을 붙이는 패턴(OrderRepositoryCustom + Impl)." },
    ],
    code: [
      {
        file: "OrderSearchRepository.java",
        lang: "QueryDSL",
        code: `public record OrderSearch(String memberName, OrderStatus status, LocalDate from, LocalDate to) {}
public record OrderRow(Long id, String memberName, OrderStatus status, long amount) {}

@Repository
@RequiredArgsConstructor
public class OrderSearchRepository {
    private final JPAQueryFactory query;

    public List<OrderRow> search(OrderSearch cond, Pageable pageable) {
        return query
            .select(Projections.constructor(OrderRow.class,
                    order.id, member.name, order.status, order.amount))
            .from(order)
            .join(order.member, member)
            .where(
                nameContains(cond.memberName()),      // null이면 조건에서 빠짐
                statusEq(cond.status()),
                orderedBetween(cond.from(), cond.to()))
            .orderBy(order.id.desc())
            .offset(pageable.getOffset())
            .limit(pageable.getPageSize())
            .fetch();
    }

    private BooleanExpression nameContains(String name) {
        return StringUtils.hasText(name) ? member.name.contains(name) : null;
    }
    private BooleanExpression statusEq(OrderStatus s) { return s != null ? order.status.eq(s) : null; }
    private BooleanExpression orderedBetween(LocalDate f, LocalDate t) {
        if (f == null || t == null) return null;
        return order.orderedAt.between(f.atStartOfDay(), t.plusDays(1).atStartOfDay());
    }
}

@Configuration
class QuerydslConfig {
    @Bean JPAQueryFactory jpaQueryFactory(EntityManager em) { return new JPAQueryFactory(em); }
}`,
      },
    ],
    points: [
      "단순 조회는 Spring Data 메서드 이름 쿼리, 동적 조건이나 복잡한 조인은 QueryDSL로 역할을 나눈다.",
      "조건 메서드를 재사용 가능한 작은 BooleanExpression으로 만들면 여러 쿼리에서 조합할 수 있다.",
      "화면용 조회는 엔티티 대신 DTO 프로젝션으로 필요한 컬럼만 가져온다.",
      "count 쿼리는 내용 쿼리와 따로 최적화한다(불필요한 조인 제거). PageableExecutionUtils로 필요할 때만 실행한다.",
    ],
    qa: [
      {
        q: "QueryDSL을 쓰는 이유는?",
        a: "JPQL을 문자열이 아닌 자바 코드로 작성해 문법 오류와 타입 오류를 컴파일 시점에 발견할 수 있고, IDE 자동 완성을 활용할 수 있습니다. 특히 null인 조건을 자동으로 무시하는 BooleanExpression 조합으로 동적 쿼리를 깔끔하게 작성할 수 있습니다.",
      },
    ],
    related: ["페치 조인", "MyBatis와 비교", "페이징", "N+1 문제"],
  },

  "MyBatis와 비교": {
    summary: "MyBatis는 SQL을 직접 작성하고 결과를 객체에 매핑하는 SQL 매퍼이고, JPA는 객체를 중심으로 SQL을 자동 생성하는 ORM이다. JPA는 생산성과 도메인 모델링에, MyBatis는 복잡한 SQL과 기존 DB 중심 시스템에 강하다.",
    level: "중급",
    tags: ["JPA", "MyBatis", "설계"],
    updated: "2026-12-10",
    analogy:
      "MyBatis는 수동 변속기 차다. 기어(SQL)를 직접 바꾸니 세밀하게 조종할 수 있지만 운전이 바쁘다. JPA는 자동 변속기 차다. 대부분 상황에서 편하지만, 원리를 모르면 언덕길(복잡한 조회)에서 예상 못한 동작을 한다.",
    why: "국내 SI·금융권은 MyBatis, 스타트업·서비스 회사는 JPA를 많이 쓴다. 두 기술의 철학 차이를 알면 프로젝트에 맞게 고르고, 한 프로젝트에서 함께 쓰는 방식도 설계할 수 있다. 면접에서도 자주 묻는다.",
    flow: [
      { title: "MyBatis", desc: "XML이나 어노테이션에 SQL을 쓰고, 매퍼 인터페이스 메서드와 연결한다. 결과를 resultMap으로 객체에 매핑한다." },
      { title: "JPA", desc: "엔티티와 연관관계를 매핑하면 저장·조회·수정 SQL을 Hibernate가 만든다. 변경 감지로 UPDATE도 자동." },
      { title: "복잡한 조회", desc: "통계, 다중 조인, DB 고유 함수는 MyBatis가 자연스럽다. JPA는 QueryDSL이나 네이티브 쿼리를 쓴다." },
      { title: "함께 쓰기", desc: "명령(저장·수정)은 JPA, 복잡한 조회는 MyBatis나 JdbcTemplate로 나누는 CQRS 형태도 흔하다." },
    ],
    flowNote:
      "같은 트랜잭션에서 JPA로 수정한 뒤 MyBatis로 조회하면, JPA 변경이 아직 플러시되지 않아 옛 값을 읽을 수 있다. 섞어 쓸 때는 조회 전에 flush하거나 역할을 명확히 분리한다.",
    concepts: [
      { term: "SQL 매퍼", desc: "SQL과 객체 사이의 매핑만 담당. SQL은 개발자가 소유." },
      { term: "ORM", desc: "객체와 테이블을 매핑하고 SQL을 생성. 영속성 컨텍스트, 지연 로딩, 변경 감지 제공." },
      { term: "동적 SQL", desc: "MyBatis는 <if>, <where>, <foreach> 태그. JPA는 QueryDSL, Criteria." },
      { term: "학습 곡선", desc: "MyBatis는 SQL만 알면 바로 쓴다. JPA는 영속성 컨텍스트·지연 로딩을 이해해야 함정을 피한다." },
    ],
    code: [
      {
        file: "OrderMapper.xml",
        lang: "MyBatis",
        code: `<!-- OrderMapper.java: List<OrderRow> search(OrderSearch cond); -->
<select id="search" resultType="com.yg.order.OrderRow">
  SELECT o.id, m.name AS memberName, o.status, o.amount
  FROM orders o
  JOIN member m ON m.id = o.member_id
  <where>
    <if test="memberName != null and memberName != ''">
      AND m.name LIKE CONCAT('%', #{memberName}, '%')
    </if>
    <if test="status != null">AND o.status = #{status}</if>
  </where>
  ORDER BY o.id DESC
  LIMIT #{size} OFFSET #{offset}
</select>
<!-- #{}는 PreparedStatement 바인딩(안전), \${}는 문자열 치환(SQL 인젝션 위험) -->`,
      },
      {
        file: "Comparison.java",
        lang: "Java 21",
        code: `// 같은 "주문 상태 변경"
// MyBatis: SQL을 직접 작성
@Update("UPDATE orders SET status = #{status} WHERE id = #{id}")
int updateStatus(@Param("id") Long id, @Param("status") String status);

// JPA: 객체를 바꾸면 SQL 자동 생성 + 도메인 규칙을 객체에
@Transactional
public void cancel(Long id) {
    orderRepository.findById(id).orElseThrow().cancel();   // 배송 후 취소 불가 같은 규칙 포함
}`,
      },
    ],
    points: [
      "도메인 로직이 풍부하고 테이블을 새로 설계하는 서비스는 JPA가 생산성이 높다.",
      "SQL 튜닝이 핵심이거나 DB 중심 레거시 시스템, 복잡한 통계 쿼리가 대부분이면 MyBatis가 맞다.",
      "MyBatis에서 \${}는 SQL 인젝션 위험이 있다. 정렬 컬럼처럼 꼭 필요한 곳은 화이트리스트로 검증한다.",
      "JPA를 쓰더라도 대량 처리나 복잡한 통계는 JdbcTemplate이나 네이티브 쿼리로 내려가는 것을 두려워하지 않는다.",
    ],
    qa: [
      {
        q: "JPA와 MyBatis의 차이와 선택 기준은?",
        a: "MyBatis는 개발자가 작성한 SQL을 객체에 매핑하는 SQL 매퍼로 SQL을 세밀하게 제어할 수 있어 복잡한 조회와 레거시 DB에 유리합니다. JPA는 객체와 테이블을 매핑해 SQL을 자동 생성하는 ORM으로 반복 CRUD를 줄이고 도메인 모델 중심 설계에 유리하지만 학습 곡선이 있습니다. 도메인 복잡도와 SQL 복잡도, 팀 역량을 보고 선택하며 둘을 함께 쓰기도 합니다.",
      },
    ],
    related: ["QueryDSL", "영속성 컨텍스트", "벌크 연산"],
  },
};
