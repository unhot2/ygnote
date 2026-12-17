import type { Article } from "../types";

/** Java 탭: 데이터 접근 (트랜잭션, JPA, 커넥션, 쿼리 도구) */
export const JAVA_DATA_ARTICLES: Record<string, Article> = {
  "전파 속성": {
    summary: "이미 하나의 DB 작업 묶음(트랜잭션)이 진행 중일 때, 그 안에서 부른 다른 메서드가 기존 묶음에 같이 얹혀 갈지 아니면 완전히 새로운 묶음을 따로 시작할지 정하는 규칙입니다. 기본 설정인 REQUIRED(같이 묶기)와 REQUIRES_NEW(따로 묶기) 두 가지만 제대로 알아도 실무 대부분을 해결할 수 있습니다.",
    level: "중급",
    tags: ["트랜잭션", "Spring"],
    updated: "2026-12-10",
    analogy:
      "회사 회식에서 계산하는 방법과 비슷합니다. REQUIRED는 '부장님이 이미 법인카드로 계산을 열었으니 내 메뉴도 그 영수증에 같이 올린다'는 뜻이라 회식 결제가 취소되면 내 메뉴도 같이 취소됩니다. 반면 REQUIRES_NEW는 '이 음료는 내 개인 카드로 따로 영수증을 끊는다'는 뜻이라서, 법인카드 결제가 취소(롤백)돼도 내 개인 카드 결제는 그대로 남습니다.",
    why: "쇼핑몰에서 '주문이 실패해도 주문 실패 기록은 DB에 꼭 남아야 한다'거나 '포인트 적립에 실패해도 주문 자체는 성공시켜야 한다'는 요구사항이 생길 때 전파 속성이 필요합니다. 이걸 모르고 기본 설정 그대로 쓰면, 안쪽 메서드에서 에러가 났을 때 바깥에서 try-catch로 에러를 잡았는데도 주문 전체가 통째로 취소되는 UnexpectedRollbackException을 만나 당황하게 됩니다.",
    flow: [
      { title: "바깥 작업 시작", desc: "주문 메서드(OrderService.order)가 @Transactional(기본값 REQUIRED)로 첫 번째 작업 묶음(트랜잭션 T1)을 엽니다." },
      { title: "같이 묶이는 호출 (REQUIRED)", desc: "안쪽에서 부른 다른 클래스의 메서드가 REQUIRED면, 새 묶음을 열지 않고 기존 T1에 그대로 합류해 같은 DB 연결(커넥션)을 함께 씁니다." },
      { title: "따로 묶이는 호출 (REQUIRES_NEW)", desc: "안쪽 메서드가 REQUIRES_NEW면, 기존 T1은 잠시 멈춰 두고 새 DB 연결을 하나 더 빌려 완전히 독립된 묶음(T2)을 엽니다. T2는 T1과 상관없이 혼자 저장(커밋)되거나 취소(롤백)됩니다." },
      { title: "합류 중 에러가 났을 때", desc: "REQUIRED로 같이 묶인 안쪽 메서드에서 실행 중 에러(런타임 예외)가 터지면, 이 묶음 전체에 '무조건 취소할 것(rollback-only)'이라는 딱지가 붙습니다. 바깥에서 try-catch로 에러를 덮고 정상 종료하려 해도 결국 UnexpectedRollbackException이 나면서 전체가 취소됩니다." },
    ],
    flowNote:
      "REQUIRES_NEW를 쓰면 바깥 묶음이 DB 연결(커넥션)을 하나 붙잡은 채 안쪽 묶음이 새 연결을 하나 더 요구합니다. 동시에 요청이 많이 몰리면 여분의 DB 연결이 바닥나서 서로 기다리다가 서버가 멈추는(교착 상태) 원인이 될 수 있으니 꼭 필요할 때만 써야 합니다.",
    concepts: [
      { term: "REQUIRED", desc: "기본값입니다. 이미 진행 중인 작업 묶음(트랜잭션)이 있으면 거기에 합류하고, 없으면 새로 시작합니다." },
      { term: "REQUIRES_NEW", desc: "기존 묶음을 잠시 보류하고 항상 새 DB 연결로 독립적인 작업 묶음을 엽니다. 주문 성공 여부와 상관없이 꼭 남아야 하는 로그·이력 저장에 씁니다." },
      { term: "NESTED", desc: "하나의 큰 묶음 안에 중간 저장점(세이브포인트)을 만들어 부분 취소만 가능하게 합니다. 일반 JDBC(자바 표준 DB 접속 방식)에서는 잘 동작하지만 JPA(자바 객체-DB 자동 매핑 도구)에서는 지원이 제한적입니다." },
      { term: "SUPPORTS / MANDATORY / NEVER / NOT_SUPPORTED", desc: "각각 '묶음이 있으면 합류하고 없으면 그냥 실행 / 반드시 묶음이 있어야 함(없으면 에러) / 묶음이 있으면 오히려 에러 / 묶음 없이 실행'을 뜻하는 특수 옵션들입니다." },
      { term: "rollback-only", desc: "같은 작업 묶음에 참여한 코드 중 하나라도 취소 사유(런타임 예외)를 만들면 묶음 전체에 붙는 딱지입니다. 이 딱지가 붙으면 나중에 저장(커밋)할 수 없고 반드시 취소(롤백)됩니다." },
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
      "대부분은 기본값인 REQUIRED로 충분합니다. REQUIRES_NEW는 '바깥 작업이 취소돼도 이건 무조건 저장돼야 해' 같은 경우에만 신중하게 쓰세요.",
      "같이 묶인(REQUIRED) 안쪽 메서드에서 난 에러를 바깥에서 try-catch로 잡아도 이미 취소 딱지(rollback-only)가 붙어 있을 수 있습니다. 실패를 분리하려면 REQUIRES_NEW나 이벤트 방식으로 묶음을 아예 나누어야 합니다.",
      "REQUIRES_NEW가 겹치면 한 요청이 DB 연결을 2개 이상 동시에 잡아먹으므로, 커넥션 풀(미리 만들어 둔 DB 연결 묶음) 크기를 넉넉히 고려해야 합니다.",
      "전파 속성도 스프링 프록시(대리 객체)가 대신 가로채서 처리하는 기능이라, 같은 클래스 안에서 자기 메서드를 직접 호출하면 적용되지 않습니다.",
    ],
    qa: [
      {
        q: "REQUIRED와 REQUIRES_NEW의 가장 큰 차이는 무엇인가요?",
        a: "REQUIRED는 진행 중인 작업 묶음에 같이 들어가기 때문에 안쪽에서 실패하면 바깥 작업까지 한꺼번에 취소됩니다. 반면 REQUIRES_NEW는 새 DB 연결을 빌려 완전히 따로 움직이므로 서로의 성공·실패에 영향을 주지 않습니다. 대신 DB 연결을 하나 더 사용한다는 부담이 있습니다.",
      },
      {
        q: "try-catch로 예외를 잡았는데도 UnexpectedRollbackException이 나는 이유는?",
        a: "REQUIRED로 같이 묶인 안쪽 메서드에서 런타임 예외가 발생하면, 스프링이 그 작업 묶음 전체에 '이미 실패했으니 취소만 가능(rollback-only)'이라는 표시를 남기기 때문입니다. 바깥 메서드가 예외를 삼키고 정상 저장(커밋)을 시도하면 '취소만 가능한 상태인데 저장하려고 한다'며 이 예외가 터집니다.",
      },
    ],
    related: ["@Transactional 동작 원리", "자기 호출 문제", "격리 수준", "커넥션 풀(HikariCP)"],
  },

  "낙관적 락과 비관적 락": {
    summary: "여러 사용자가 동시에 같은 데이터를 고칠 때 데이터가 꼬이지 않게 막는 두 가지 잠금 전략입니다. 비관적 락은 '충돌이 자주 날 것'이라 보고 데이터를 읽는 순간부터 문을 잠그고, 낙관적 락은 '충돌은 가끔 날 것'이라 보고 버전 번호를 확인해 저장할 때 누가 먼저 고쳤는지 잡아냅니다.",
    level: "중급",
    tags: ["JPA", "동시성", "DB"],
    updated: "2026-12-10",
    analogy:
      "회사 공용 회의실 사용법과 같습니다. 비관적 락은 회의실에 들어가자마자 문에 열쇠를 잠그는 방식이라 내가 나올 때까지 다른 사람은 문 앞에서 기다려야 하지만 절대 부딪히지 않습니다. 낙관적 락은 문을 열어 두고 화이트보드에 '버전 3'이라고 적어 두는 방식이라, 내가 일을 마치고 나올 때 여전히 버전 3이면 내 내용으로 덮어쓰고 버전 4로 바꾸지만, 그사이 누가 먼저 버전 4로 고쳐 놨다면 처음부터 다시 작업합니다.",
    why: "선착순 쿠폰 발급이나 인기 상품 재고 차감에서 두 사람이 동시에 '남은 수량 1개'를 읽고 둘 다 1을 빼면, 실제로는 2개가 팔렸는데 재고가 0개나 음수로 잘못 저장되는 문제(갱신 손실)가 생깁니다. 얼마나 자주 부딪히는지와 서버 속도에 따라 알맞은 잠금 방식을 골라야 이런 사고를 막을 수 있습니다.",
    flow: [
      { title: "비관적 락: 잠그면서 읽기", desc: "데이터를 조회할 때 DB에 쓰기 잠금 명령(SELECT ... FOR UPDATE)을 함께 보냅니다. 내 작업이 끝날 때까지 다른 요청은 이 줄을 고치거나 잠금 조회를 할 수 없고 줄 서서 기다립니다." },
      { title: "비관적 락: 수정 후 잠금 해제", desc: "값을 바꾸고 저장(커밋)하면 그제야 잠금이 풀리고, 기다리던 다음 요청이 방금 바뀐 최신 값을 읽어 갑니다." },
      { title: "낙관적 락: 버전 번호와 함께 읽기", desc: "엔티티(DB 테이블과 연결된 자바 객체)에 @Version 번호(예: version = 3)를 붙여 두고, 잠금 없이 평범하게 데이터를 읽어 옵니다." },
      { title: "낙관적 락: 번호 확인하며 수정", desc: "저장할 때 WHERE id = ? AND version = 3 조건을 달아 수정합니다. 다른 사람이 먼저 고쳐서 DB의 번호가 이미 4가 되었다면 수정된 줄이 0개가 되고, JPA가 충돌(OptimisticLockException)을 알려 줍니다." },
      { title: "낙관적 락: 재시도 또는 안내", desc: "충돌 에러를 받으면 최신 데이터를 다시 읽어 처음부터 재시도하거나, 사용자에게 '다른 사람이 먼저 수정했습니다'라고 안내합니다." },
    ],
    flowNote:
      "선착순 이벤트처럼 수천 명이 동시에 한 행을 건드리는 곳에 낙관적 락을 쓰면 실패와 재시도가 끝없이 폭발합니다. 반대로 내 프로필 수정처럼 남과 부딪힐 일이 거의 없는 곳에 비관적 락을 쓰면 굳이 줄을 세워 DB 성능만 떨어뜨립니다.",
    concepts: [
      { term: "@Version", desc: "JPA에서 낙관적 락을 켜기 위해 엔티티에 붙이는 버전 번호 필드입니다. 데이터를 수정할 때마다 자동으로 1씩 올라가고, 수정 조건(WHERE)에 함께 들어갑니다." },
      { term: "@Lock(PESSIMISTIC_WRITE)", desc: "Spring Data JPA에서 조회 메서드 위에 붙여 DB가 SELECT ... FOR UPDATE(쓰기 잠금) 쿼리를 내보내게 합니다." },
      { term: "락 타임아웃", desc: "비관적 락을 걸었을 때 앞사람을 마냥 기다리지 않도록 최대 대기 시간(jakarta.persistence.lock.timeout)을 정해 두는 설정입니다. 서버가 줄줄이 멈추는 걸 막아 줍니다." },
      { term: "원자적 UPDATE", desc: "UPDATE stock SET qty = qty - 1 WHERE id = ? AND qty > 0처럼 DB에 직접 한 줄로 계산까지 맡기는 방식입니다. 단순 수량 증감은 복잡한 락보다 이 한 줄이 가장 빠르고 안전합니다." },
      { term: "분산 락", desc: "서버가 여러 대일 때 DB 잠금 대신 Redis(빠른 메모리 저장소) 등을 이용해 여러 서버가 동시에 같은 자원을 건드리지 못하게 막는 방법입니다." },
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
      "단순하게 재고나 포인트를 1씩 더하고 빼는 작업이라면, 무거운 락을 거는 것보다 조건부 UPDATE 쿼리 한 줄(원자적 UPDATE)을 쓰는 편이 훨씬 빠르고 깔끔합니다.",
      "충돌이 드물고 실패 시 다시 시도하면 되는 기능(게시글·회원정보 수정)은 낙관적 락을, 충돌이 잦고 반드시 차례대로 처리해야 하는 기능(결제·재고)은 비관적 락을 고려하세요.",
      "비관적 락을 쓸 때는 반드시 대기 시간 제한(타임아웃)을 걸고, 여러 줄을 동시에 잠글 때는 항상 기본 키(PK) 순서처럼 똑같은 순서로 잠가야 서로 기다리다 멈추는 데드락(교착 상태)을 피할 수 있습니다.",
      "낙관적 락 충돌 시 자동 재시도(@Retryable)를 붙일 때는 반드시 @Transactional 바깥에서 다시 시도하도록 순서를 잡아야 매번 새로운 DB 상태로 다시 읽어 옵니다.",
    ],
    qa: [
      {
        q: "낙관적 락과 비관적 락 중 무엇을 언제 골라야 하나요?",
        a: "비관적 락은 읽을 때부터 DB 잠금을 걸어 충돌 자체를 원천 봉쇄하지만 다른 요청이 기다려야 하고 데드락(교착 상태) 위험이 있습니다. 낙관적 락은 잠금 없이 빠르게 처리하다가 저장할 때 버전 번호로 충돌을 감지하므로, 충돌 시 재시도 코드가 필요합니다. 따라서 동시 수정이 매우 잦으면 비관적 락, 가끔 겹치는 수준이면 낙관적 락을 고르는 것이 좋습니다.",
      },
    ],
    related: ["격리 수준", "@Transactional 동작 원리", "더티 체킹", "벌크 연산"],
  },

  "더티 체킹": {
    summary: "더티 체킹(변경 감지)은 JPA가 데이터를 읽어 올 때 처음 상태(스냅샷)를 몰래 복사해 두었다가, 작업이 끝나고 저장(커밋)할 때 달라진 부분을 스스로 찾아내 자동으로 UPDATE 쿼리를 날려 주는 기능입니다. 덕분에 자바 객체의 값만 바꾸면 굳이 save()를 다시 부르지 않아도 DB가 수정됩니다.",
    level: "기초",
    tags: ["JPA", "Hibernate"],
    updated: "2026-12-10",
    analogy:
      "시험지를 나눠 주기 전에 원본을 복사(스냅샷)해 두고, 시험이 끝나고 걷은 뒤 복사본과 비교해서 답을 고친 문제만 채점표에 새로 적어 넣는 선생님과 같습니다. 학생이 '저 3번 답 고쳤어요!'라고 일일이 보고(save() 호출)하지 않아도 선생님이 알아서 바뀐 부분을 찾아 반영해 줍니다.",
    why: "JPA를 처음 쓰면 '수정할 때 save()도 안 불렀는데 왜 DB가 바뀌었지?' 반대로 '객체 값을 바꿨는데 왜 DB에 저장이 안 되지?' 하며 헷갈리기 쉽습니다. 트랜잭션(작업 묶음) 안에서 JPA가 관리하는 상태일 때만 동작하고, 트랜잭션 밖으로 나오면 감지가 멈춘다는 걸 알아야 이런 버그를 피할 수 있습니다.",
    flow: [
      { title: "조회와 복사본 저장", desc: "트랜잭션 안에서 findById 등으로 엔티티(DB 테이블과 연결된 객체)를 조회하면, JPA의 작업 공간(영속성 컨텍스트)이 현재 필드 값을 스냅샷으로 저장해 둡니다." },
      { title: "자바 객체 값 변경", desc: "member.changeNickname(\"새이름\")처럼 평범하게 자바 객체의 값만 고칩니다. 이 순간에는 아직 DB에 아무 쿼리도 나가지 않습니다." },
      { title: "변경 내역 비교 (플러시)", desc: "메서드가 끝나고 커밋하기 직전(또는 조회 쿼리를 날리기 직전), JPA가 보관하던 스냅샷과 현재 객체 값을 하나하나 비교합니다." },
      { title: "자동 UPDATE 실행", desc: "값이 달라진 엔티티가 발견되면 JPA가 알아서 UPDATE SQL을 만들어 DB에 보냅니다. 기본 설정에서는 바뀐 칸 하나만이 아니라 모든 칸을 함께 SET해서 보냅니다." },
    ],
    flowNote:
      "하이버네이트(JPA의 대표 구현체)는 필드 하나만 고쳐도 기본적으로 테이블의 모든 컬럼을 포함한 UPDATE 쿼리를 만듭니다. 매번 똑같은 SQL 문장을 만들어 두어야 DB가 쿼리를 캐시해 재사용하기 좋기 때문입니다. 컬럼이 수십 개씩 되는 아주 큰 테이블에서만 @DynamicUpdate로 바뀐 컬럼만 보내도록 바꿀 수 있습니다.",
    concepts: [
      { term: "스냅샷", desc: "엔티티를 DB에서 처음 읽어 왔을 때의 원래 값을 JPA가 메모리에 복사해 둔 기준표입니다." },
      { term: "영속 상태", desc: "트랜잭션 안에서 JPA의 작업 공간(영속성 컨텍스트)이 직접 지켜보고 관리 중인 상태입니다. 더티 체킹은 이 상태의 객체에만 작동합니다." },
      { term: "준영속 상태", desc: "트랜잭션이 끝나서 JPA의 관리를 벗어난 상태입니다. 이때 객체 값을 바꿔도 JPA가 지켜보지 않으므로 DB에 반영되지 않습니다." },
      { term: "readOnly 트랜잭션", desc: "@Transactional(readOnly = true)를 붙이면 JPA가 '어차피 읽기만 할 거구나' 하고 스냅샷을 만들지도, 비교하지도 않아서 메모리와 CPU를 아낄 수 있습니다." },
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
      "데이터를 수정할 때는 save()를 또 부르지 말고, 트랜잭션 안에서 조회한 뒤 changeNickname()처럼 의도가 드러나는 메서드로 값만 바꾸세요.",
      "데이터를 읽기만 하는 조회용 서비스 메서드에는 @Transactional(readOnly = true)를 꼭 붙여 불필요한 스냅샷 생성과 비교 비용을 없애세요.",
      "한 트랜잭션 안에서 엔티티를 수만 개씩 읽어 두면 커밋할 때 전부 스냅샷과 비교하느라 서버가 느려집니다. 대량 작업은 중간중간 비워 주거나 한 번에 처리하는 벌크 연산을 쓰세요.",
    ],
    qa: [
      {
        q: "JPA에서 update나 save 메서드를 안 불렀는데도 DB가 수정되는 이유는 무엇인가요?",
        a: "JPA의 영속성 컨텍스트(엔티티 관리 공간)가 데이터를 조회할 때 원래 값(스냅샷)을 기억해 두었다가, 트랜잭션이 끝나기 직전에 현재 객체와 비교해 바뀐 부분이 있으면 자동으로 UPDATE 쿼리를 생성해 보내기 때문입니다. 이를 더티 체킹이라고 하며, 반드시 트랜잭션 안에서 관리되는 영속 상태의 객체여야 작동합니다.",
      },
    ],
    related: ["영속성 컨텍스트", "@Transactional 동작 원리", "벌크 연산", "OSIV"],
  },

  "연관관계 매핑": {
    summary: "DB 테이블끼리 연결고리(외래 키)로 이어져 있는 관계를 자바 객체의 참조(필드)로 옮겨 적는 작업입니다. 실제 연결고리 값을 가진 쪽(@ManyToOne)이 진짜 주인이 되어 값을 바꾸고, 반대쪽(@OneToMany(mappedBy))은 조회용 거울로만 쓰는 것이 핵심입니다. 처음에는 꼭 필요한 한쪽 방향(@ManyToOne + 지연 로딩)으로만 단순하게 시작하는 게 좋습니다.",
    level: "중급",
    tags: ["JPA", "설계"],
    updated: "2026-12-10",
    analogy:
      "학생과 반의 관계로 생각하면 쉽습니다. 학교 전산에서 '이 학생은 3반 소속'이라는 정보(외래 키)는 학생 카드에 적혀 있습니다. 그래서 학생이 반을 옮기려면 학생 카드를 고쳐야 합니다(연관관계의 주인). 반 출석부에 적힌 학생 명단은 보기 편하라고 만들어 둔 사본(mappedBy)일 뿐이라서, 출석부에 이름만 끼워 넣는다고 실제 전산 소속이 바뀌지는 않습니다.",
    why: "양방향으로 연결해 두고 주인이 아닌 쪽 리스트에만 데이터를 넣었다가 DB에 null이 저장되는 실수, 기본 설정 때문에 연관 데이터를 한꺼번에 다 읽어 서버가 느려지는 문제, 서로를 계속 출력하다가 무한 루프에 빠지는 에러가 실무에서 아주 흔하게 터집니다. 처음 설계할 때 방향과 주인을 잘 정해 두면 이런 문제를 크게 줄일 수 있습니다.",
    flow: [
      { title: "DB 테이블 기준 확인", desc: "orders 테이블에 member_id라는 외래 키(다른 테이블의 ID를 가리키는 칸)가 있다면, 주문 여러 개가 회원 한 명에 속하는 다(N):일(1) 구조입니다. 외래 키는 항상 '다(N)' 쪽에 있습니다." },
      { title: "주인 쪽에 연결하기", desc: "Order 클래스에 @ManyToOne(fetch = LAZY)와 @JoinColumn(name = \"member_id\")를 붙여 Member 필드를 만듭니다. 이제 Order가 실제 member_id를 관리하는 주인입니다." },
      { title: "반대쪽은 꼭 필요할 때만", desc: "Member 쪽에서도 주문 목록을 자주 꺼내 봐야 할 때만 @OneToMany(mappedBy = \"member\")를 추가합니다. 필요 없다면 안 만드는 편이 훨씬 깔끔합니다." },
      { title: "양쪽 상태 맞추기", desc: "양방향으로 만들었다면 addItem() 같은 편의 메서드를 만들어 양쪽 객체에 동시에 값을 넣어 주어야 자바 메모리 안의 데이터와 DB 데이터가 어긋나지 않습니다." },
    ],
    flowNote:
      "@ManyToOne과 @OneToOne은 기본 설정이 즉시 로딩(EAGER, 연관된 걸 무조건 바로 다 읽어 오기)이라서, 반드시 지연 로딩(LAZY, 필요할 때만 읽어 오기)으로 직접 바꿔 적어야 합니다. 반면 @OneToMany와 @ManyToMany는 처음부터 기본이 LAZY입니다.",
    concepts: [
      { term: "연관관계의 주인", desc: "DB 테이블의 외래 키(연결 컬럼)를 실제로 넣고 수정할 권한이 있는 쪽입니다. 주인 필드에 값을 넣어야만 DB에 반영됩니다." },
      { term: "mappedBy", desc: "주인이 아닌 쪽에 붙여서 '나는 거울일 뿐이고, 진짜 주인은 저쪽 클래스의 이 필드야'라고 알려 주는 읽기 전용 표시입니다." },
      { term: "단방향 vs 양방향", desc: "한쪽에서만 참조해도 충분하면 단방향으로 끝내는 게 가장 좋습니다. 양방향은 두 객체 상태를 계속 맞춰 줘야 해서 관리 부담이 큽니다." },
      { term: "@ManyToMany 대신 연결 엔티티", desc: "회원과 상품 같은 다대다 관계는 중간에 수량이나 날짜 같은 정보가 꼭 추가되기 마련이라, OrderItem처럼 중간 연결 클래스를 하나 따로 만들어 일대다·다대일로 풀어내는 게 정석입니다." },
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
      "모든 @ManyToOne과 @OneToOne에는 습관처럼 fetch = FetchType.LAZY를 꼭 붙이세요.",
      "처음부터 양방향으로 다 열어 두지 말고 단방향 @ManyToOne으로 시작한 뒤, 반대쪽 탐색이 꼭 필요할 때만 mappedBy를 추가하세요.",
      "@ManyToMany는 실무에서 쓰기 어렵고 확장성이 떨어지니 중간 엔티티를 만들어 1:N, N:1로 풀어서 설계하세요.",
      "양방향 객체에 Lombok의 @ToString, @EqualsAndHashCode, @Data를 그대로 붙이면 서로를 끝없이 부르다 서버가 멈춥니다(무한 순환 참조). 연관 필드는 꼭 제외하세요.",
    ],
    qa: [
      {
        q: "연관관계의 주인은 왜 정해야 하고, 누구로 정하나요?",
        a: "자바 객체는 서로를 가리키는 참조가 2개지만, DB 테이블은 외래 키 컬럼 1개로 연결을 관리하기 때문입니다. 둘 중 하나가 수정 권한을 가져야 DB가 헷갈리지 않는데, 실제 외래 키 컬럼을 가진 '다(N)' 쪽 테이블의 엔티티(@ManyToOne 쪽)를 주인으로 정하는 것이 규칙입니다. 주인이 아닌 쪽은 mappedBy로 읽기 전용임을 표시합니다.",
      },
    ],
    related: ["지연 로딩", "영속성 전이와 고아 객체", "N+1 문제", "페치 조인"],
  },

  "영속성 전이와 고아 객체": {
    summary: "영속성 전이(cascade)는 부모 객체를 저장하거나 삭제할 때 거기에 매달린 자식 객체도 함께 저장·삭제되게 해 주는 편리한 옵션이고, 고아 객체 제거(orphanRemoval)는 부모의 목록에서 빠진 자식 객체를 DB에서도 자동으로 지워 주는 옵션입니다. 두 기능 모두 부모가 자식의 시작과 끝을 혼자 책임지는 관계일 때만 써야 안전합니다.",
    level: "중급",
    tags: ["JPA"],
    updated: "2026-12-10",
    analogy:
      "쇼핑몰 주문서와 주문 상품 줄의 관계입니다. 주문서를 새로 저장하면 그 안에 적힌 상품 줄들도 같이 저장되고(cascade), 주문서에서 특정 상품 줄 하나를 지우면 그 줄은 혼자서 존재할 의미가 없으니 버려집니다(orphanRemoval). 하지만 '상품' 원본 자체는 다른 고객의 주문에서도 계속 쓰이는 공용 정보이므로, 주문서를 버린다고 상품 자체까지 지우면 큰일이 납니다.",
    why: "cascade 없이 자식 객체까지 함께 저장하려다 '아직 저장 안 된 객체가 섞여 있다(TransientObjectException)'는 에러를 만나거나, 반대로 아무 데나 CascadeType.ALL을 붙였다가 주문 하나 지웠더니 회원이나 상품 데이터까지 통째로 날아가는 대형 사고가 나기도 합니다. 언제 써도 되고 언제 쓰면 안 되는지 기준을 분명히 알아야 합니다.",
    flow: [
      { title: "부모와 함께 저장", desc: "cascade = PERSIST(또는 ALL)가 걸려 있으면 orderRepository.save(order) 한 번만 호출해도 주문 안에 담긴 items까지 자동으로 INSERT됩니다." },
      { title: "목록에서 빼면 자동 삭제", desc: "orphanRemoval = true가 켜져 있으면 order.getItems().remove(item)처럼 리스트에서 빼는 것만으로, 커밋 시점에 해당 줄을 DB에서 DELETE해 줍니다." },
      { title: "부모 삭제 시 함께 삭제", desc: "cascade = REMOVE(또는 ALL)가 있으면 주문을 지울 때 거기에 속한 주문 상품 줄들도 모두 함께 삭제됩니다." },
      { title: "공유 대상이면 사고 발생", desc: "만약 여러 곳에서 함께 쓰는 엔티티(회원, 상품 등)에 삭제 전이를 걸면, 다른 주문이 아직 참조하고 있어 외래 키 에러가 나거나 멀쩡한 공용 데이터가 지워집니다." },
    ],
    flowNote:
      "cascade = CascadeType.ALL과 orphanRemoval = true를 함께 켜 두면, 부모 엔티티 하나를 통해서만 자식을 추가·수정·삭제하며 생명주기를 깔끔하게 관리할 수 있습니다. 주문(Order)과 주문 항목(OrderItem)처럼 완전히 종속된 관계에 딱 맞습니다.",
    concepts: [
      { term: "CascadeType", desc: "부모에게 한 작업(저장 PERSIST, 병합 MERGE, 삭제 REMOVE, 전체 ALL 등)을 자식에게도 똑같이 따라 하게 만드는 옵션입니다." },
      { term: "orphanRemoval", desc: "부모의 리스트(컬렉션)에서 제거되어 주인을 잃은 자식('고아 객체')을 커밋할 때 DB에서 자동으로 DELETE해 주는 기능입니다." },
      { term: "단일 소유자 원칙", desc: "자식을 소유하고 관리하는 부모가 딱 하나뿐일 때만 cascade와 orphanRemoval을 써야 안전합니다." },
      { term: "@ManyToOne에 cascade 금지", desc: "주문 상품에서 상품(Product)이나 회원(Member) 쪽으로 전이를 걸면, 주문 하나를 지울 때 회원이나 상품까지 지우려 드는 위험한 상황이 생깁니다." },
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
      "cascade는 부모가 자식을 100% 소유하는 @OneToMany 쪽에만 제한적으로 쓰세요. @ManyToOne에는 절대 쓰지 마세요.",
      "orphanRemoval = true가 붙은 리스트는 setItems(new ArrayList<>())처럼 통째로 새 리스트로 갈아 끼우면 하이버네이트가 추적을 놓쳐 에러를 냅니다. 반드시 clear(), add(), remove()로 기존 리스트 안의 내용만 바꾸세요.",
      "자식이 수천 건씩 달린 부모를 cascade로 지우면 DELETE 쿼리가 수천 번 따로 나갑니다. 대량 삭제는 한 번에 지우는 벌크 쿼리를 쓰는 게 훨씬 빠릅니다.",
    ],
    qa: [
      {
        q: "cascade = REMOVE와 orphanRemoval = true는 무엇이 다른가요?",
        a: "cascade = REMOVE는 부모 엔티티 자체를 삭제(delete)할 때 자식도 같이 지우는 기능입니다. 반면 orphanRemoval = true는 부모는 살아 있는데 부모의 리스트에서 자식만 뺐을 때 그 자식을 DB에서도 지워 주는 기능입니다. 둘 다 자식의 소유권이 부모 하나뿐일 때만 사용해야 합니다.",
      },
    ],
    related: ["연관관계 매핑", "영속성 컨텍스트", "벌크 연산"],
  },

  "페치 조인": {
    summary: "페치 조인(join fetch)은 연관된 테이블의 데이터까지 한 번의 SQL JOIN 쿼리로 한꺼번에 묶어서 읽어 오는 JPA 문법입니다. 연관 데이터를 하나씩 추가로 조회하느라 쿼리가 수십·수백 번 나가는 N+1 문제를 해결하는 가장 대표적인 방법이지만, 여러 건 목록(컬렉션)을 페치 조인할 때는 페이지 나누기(페이징)를 함께 쓰지 못하는 등의 제약이 있습니다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "마트에 장을 보러 갈 때와 같습니다. 일반 지연 로딩은 우유를 사서 집에 왔다가, 빵이 필요해 다시 가고, 또 계란이 필요해 다시 마트에 가는 식(N+1 문제)으로 여러 번 왕복합니다. 반면 페치 조인은 장보기 메모(필요한 연관 데이터)를 들고 한 번에 우유·빵·계란을 카트에 싹 담아 한 번에 계산하고 돌아오는 것입니다.",
    why: "목록 화면에서 주문과 주문자 이름, 배송지 정보를 함께 보여 주려고 할 때 페치 조인을 쓰지 않으면 주문 100건을 읽은 뒤 회원 정보를 100번 따로 조회하는 참사가 벌어집니다. 반대로 제약 사항을 모르고 아무 목록에나 페치 조인을 쓰면 데이터가 뻥튀기되거나, DB가 아니라 자바 메모리에서 페이지를 자르느라 서버 메모리가 터지는 경고를 만나게 됩니다.",
    flow: [
      { title: "일반 join과의 차이", desc: "JPQL(엔티티 기준 쿼리)에서 그냥 join o.member를 쓰면 검색 조건으로만 쓰고 실제 결과에는 Order만 담아 옵니다. 그래서 member는 여전히 가짜 객체(프록시)로 남아 나중에 또 쿼리가 나갑니다." },
      { title: "join fetch로 한 번에 가져오기", desc: "join fetch o.member라고 쓰면 SELECT 목록에 Member 컬럼까지 다 포함해서 한 번에 가져오고, 영속성 컨텍스트에 진짜 Member 객체까지 채워 줍니다." },
      { title: "일대일·다대일(ToOne) 페치", desc: "주문 하나에 회원 한 명처럼 행 수가 늘어나지 않는 관계는 여러 개를 동시에 페치 조인해도 페이지 나누기(페이징)까지 문제없이 잘 됩니다." },
      { title: "일대다(ToMany) 컬렉션 페치", desc: "주문 하나에 주문 상품 여러 개가 붙는 관계는 조인하면 주문 줄 수가 상품 수만큼 늘어납니다. 그래서 DB에서 정확히 '주문 10개만 자르기'가 불가능해지고, 하이버네이트가 전체 데이터를 메모리에 다 올린 뒤 잘라 버리는 문제가 생깁니다." },
    ],
    flowNote:
      "목록 화면에서 페이지 나누기(페이징)까지 해야 한다면, ToOne(회원·배송지 등) 관계는 join fetch로 한 번에 가져오고, ToMany(주문 상품 목록 등) 컬렉션은 default_batch_fetch_size 설정을 켜서 IN (?, ?, ...) 쿼리로 묶어 가져오는 조합이 가장 실용적입니다.",
    concepts: [
      { term: "join fetch", desc: "연관 엔티티까지 SELECT에 함께 담아 즉시 채워 주는 JPQL 문법입니다. 페치 조인 대상에 별칭(alias)을 주어 조건을 거는 것은 데이터 정합성이 깨질 수 있어 피합니다." },
      { term: "@EntityGraph", desc: "긴 JPQL 문장 없이 어노테이션에 필드 이름만 적어 LEFT OUTER JOIN으로 페치 조인과 같은 효과를 내는 편의 기능입니다." },
      { term: "메모리 페이징 경고", desc: "일대다 컬렉션에 페치 조인과 페이징(Pageable)을 같이 쓰면 HHH90003004(applying in memory) 경고가 뜨며 테이블 전체를 서버 메모리에 올릴 수 있으니 주의해야 합니다." },
      { term: "MultipleBagFetchException", desc: "List 타입의 일대다 컬렉션을 한 쿼리에서 두 개 이상 동시에 페치 조인하려고 하면 나는 에러입니다. 하나만 페치 조인하고 나머지는 배치 사이즈(default_batch_fetch_size)로 푸는 게 정석입니다." },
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
      "실무 기본 공식은 '단건 연관(ToOne)은 페치 조인으로 한 번에, 여러 건 목록(ToMany)은 default_batch_fetch_size로 묶어서 가져오기'로 잡으면 편합니다.",
      "페치 조인 대상에 WHERE 조건을 걸어서 자식 중 일부만 추려 가져오면, 자바 객체의 리스트에도 일부만 담겨 실제 DB와 어긋날 수 있습니다. 일부만 걸러서 보여 줄 화면은 엔티티 대신 DTO(화면 전달용 데이터 객체)로 직접 조회하세요.",
      "값을 수정할 일 없이 단순히 화면에 글자만 뿌리는 조회라면, 무거운 엔티티를 통째로 페치 조인하기보다 필요한 컬럼만 쏙 뽑아 DTO로 받는 편이 훨씬 가볍습니다.",
    ],
    qa: [
      {
        q: "일반 join과 join fetch(페치 조인)는 무엇이 다른가요?",
        a: "일반 join은 검색 조건을 걸거나 정렬하기 위해 테이블을 붙일 뿐, 실제 조회 결과에는 주 엔티티(Order)만 담기므로 연관 엔티티에 접근할 때 추가 쿼리가 나갑니다. 반면 join fetch는 연관 엔티티의 데이터까지 함께 읽어 와서 메모리에 미리 채워 두기 때문에 추가 쿼리가 전혀 나가지 않습니다.",
      },
    ],
    related: ["N+1 문제", "지연 로딩", "QueryDSL", "페이징"],
  },

  "지연 로딩": {
    summary: "지연 로딩(LAZY)은 연관된 객체를 처음부터 DB에서 다 읽어 오지 않고 일단 빈 껍데기(프록시라는 가짜 객체)만 끼워 두었다가, 코드에서 실제로 그 객체의 이름이나 값을 꺼내 쓰는 바로 그 순간 DB를 조회해 채워 넣는 방식입니다. 불필요한 데이터를 안 읽어 빠르지만, 트랜잭션(작업 묶음)이 닫힌 뒤에 꺼내 쓰려고 하면 LazyInitializationException 에러가 납니다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "도서관 예약표와 같습니다. 책 목록을 받아 올 때 무거운 책 실물(연관 엔티티)을 전부 챙겨 오는 대신 '예약표(프록시)' 한 장만 먼저 받아 둡니다. 실제로 그 책을 읽고 싶어서 예약표를 사서에게 내미는 순간 서고에서 책을 꺼내 줍니다. 다만 도서관 문이 닫힌 뒤(트랜잭션 종료 후) 예약표를 내밀면 책을 꺼내 줄 사서가 없어서 에러가 납니다.",
    why: "모든 연관관계를 즉시 로딩(EAGER)으로 두면 주문 한 건만 보고 싶은데 회원, 주문 상품, 상품, 판매자 정보까지 줄줄이 따라 읽혀 DB가 느려지고 예상치 못한 쿼리가 쏟아집니다. 그래서 지연 로딩을 기본으로 쓰지만, 가짜 객체가 언제 DB를 찌르는지 모르면 컨트롤러에서 예외가 터지거나 N+1 문제를 겪게 됩니다.",
    flow: [
      { title: "주 엔티티만 먼저 조회", desc: "orderRepository.findById(1)을 실행하면 DB에서 orders 테이블만 읽어 옵니다. 이때 order.getMember() 안에는 진짜 회원 대신 Member$HibernateProxy라는 가짜 대리 객체가 들어 있습니다." },
      { title: "ID만 확인할 때는 쿼리 없음", desc: "order.getMember().getId()처럼 ID만 물어보면, 외래 키로 이미 ID 값을 알고 있으므로 DB에 가지 않고 바로 답해 줍니다." },
      { title: "실제 필드 접근 시 DB 조회", desc: "order.getMember().getName()처럼 이름 등 다른 값을 꺼내는 순간, 가짜 객체가 '이제 진짜 데이터가 필요하구나' 하고 SELECT * FROM member 쿼리를 날려 속을 채웁니다." },
      { title: "트랜잭션 밖에서 접근 시 에러", desc: "서비스 메서드가 끝나 영속성 컨텍스트(DB 연결 세션)가 닫힌 뒤 컨트롤러 등에서 getName()을 부르면, DB에 물어볼 통로가 막혀 LazyInitializationException이 터집니다." },
    ],
    flowNote:
      "프록시는 원본 엔티티 클래스를 몰래 상속받아 만든 가짜 자식 클래스입니다. 그래서 getClass()로 타입을 똑같이 비교하면 원본과 다르다고 나올 수 있고, instanceof 검사는 정상 통과합니다. 엔티티에 equals를 구현할 때 주의해야 합니다.",
    concepts: [
      { term: "FetchType.LAZY / EAGER", desc: "각각 지연 로딩(필요할 때 조회)과 즉시 로딩(무조건 같이 조회)입니다. 실무에서는 모든 연관관계에 LAZY를 기본으로 붙이고, 한 번에 읽어야 할 곳만 페치 조인을 씁니다." },
      { term: "프록시", desc: "진짜 엔티티를 대신해 자리를 지키고 있는 가짜 대리 객체입니다. 속 내용이 실제로 필요해지는 첫 순간에 DB를 조회해 채워집니다." },
      { term: "LazyInitializationException", desc: "영속성 컨텍스트(트랜잭션)가 이미 닫혔는데 초기화되지 않은 가짜 객체의 값을 꺼내 쓰려 할 때 발생하는 대표적인 예외입니다." },
      { term: "Hibernate.initialize", desc: "가짜 객체를 강제로 미리 초기화해 주는 메서드입니다. 꼭 필요할 때만 쓰고, 보통은 처음부터 페치 조인으로 함께 읽어 오는 게 훨씬 깔끔합니다." },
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
      "모든 연관관계는 무조건 LAZY로 설정하고, 화면에 꼭 함께 나와야 하는 데이터는 페치 조인이나 @EntityGraph로 미리 같이 조회하세요.",
      "서비스 계층의 @Transactional 안에서 엔티티의 필요한 값을 꺼내 DTO(응답용 데이터 객체)로 옮겨 담아 반환하면, 컨트롤러에서 LazyInitializationException이 날 일이 전혀 없습니다.",
      "LazyInitializationException 에러를 피하려고 급하게 EAGER로 바꾸거나 OSIV 설정을 켜는 건 더 큰 성능 문제를 부르는 임시방편일 뿐입니다.",
    ],
    qa: [
      {
        q: "지연 로딩(LAZY)과 즉시 로딩(EAGER) 중 왜 LAZY를 권장하나요?",
        a: "즉시 로딩(EAGER)은 내가 원하지 않을 때도 연관 테이블을 무조건 함께 조회해서 불필요한 조인이나 추가 쿼리(N+1 문제)가 예측 없이 터집니다. 반면 지연 로딩(LAZY)을 기본으로 깔아 두고, 정말 같이 필요한 조회에만 페치 조인을 명시하면 언제 어떤 쿼리가 나가는지 개발자가 완벽히 제어할 수 있습니다.",
      },
    ],
    related: ["N+1 문제", "페치 조인", "OSIV", "영속성 컨텍스트"],
  },

  "OSIV": {
    summary: "OSIV(Open Session In View)는 JPA가 DB와 연결된 작업 공간(영속성 컨텍스트)을 서비스 메서드가 끝날 때 닫지 않고, HTTP 요청이 사용자에게 응답을 다 보낼 때까지 끝까지 열어 두는 기능입니다. 스프링 부트에서는 기본으로 켜져 있어 컨트롤러에서도 지연 로딩이 되어 편하지만, DB 연결(커넥션)을 너무 오래 붙잡고 있기 때문에 트래픽이 많은 API 서버에서는 끄는 것을 권장합니다.",
    level: "심화",
    tags: ["JPA", "성능", "Spring"],
    updated: "2026-12-10",
    analogy:
      "도서관 열람실(영속성 컨텍스트)과 사서(DB 커넥션)의 관계로 생각할 수 있습니다. OSIV가 켜져 있으면 손님이 건물 밖으로 완전히 나갈 때까지 열람실과 전담 사서를 계속 붙잡아 두는 셈입니다. 손님이 언제든 책(지연 로딩)을 한 권 더 달라고 할 수 있어 편하지만, 손님이 건물 안에서 커피를 마시며 쉬는 동안에도 사서 한 명이 묶여 있으니 손님이 몰리면 다른 사람들을 도와줄 사서가 부족해집니다.",
    why: "OSIV가 켜져 있을 때 컨트롤러에서 외부 결제 API나 알림 서버를 호출하며 2~3초를 기다리면, 그동안에도 아무 일 안 하면서 귀중한 DB 연결을 계속 쥐고 있게 됩니다. 그래서 동시 접속자가 조금만 몰려도 커넥션 풀이 바닥나 전체 서버가 마비됩니다. 반대로 무작정 끄면 기존 코드 여기저기서 LazyInitializationException이 터지므로 원리를 알고 구조를 맞추어야 합니다.",
    flow: [
      { title: "OSIV 켜짐: 요청 시작", desc: "웹 요청이 들어오자마자 영속성 컨텍스트가 열리고, 첫 DB 작업이 시작될 때 커넥션 풀에서 DB 연결을 하나 빌립니다." },
      { title: "OSIV 켜짐: 서비스 종료", desc: "서비스의 @Transactional이 끝나고 저장(커밋)을 마쳐도, 영속성 컨텍스트와 DB 연결을 반납하지 않고 그대로 쥐고 있습니다." },
      { title: "OSIV 켜짐: 컨트롤러와 화면", desc: "덕분에 컨트롤러나 화면 템플릿에서 지연 로딩(추가 조회)을 할 수 있습니다(읽기만 가능하며 수정 반영은 안 됨). 모든 응답이 끝나고 나서야 비로소 DB 연결을 돌려줍니다." },
      { title: "OSIV 꺼짐 (open-in-view: false)", desc: "서비스의 @Transactional이 끝나는 즉시 영속성 컨텍스트가 닫히고 DB 연결도 바로 풀에 반납됩니다. 컨트롤러에서는 추가 지연 로딩을 할 수 없습니다." },
    ],
    flowNote:
      "스프링 부트를 실행할 때 'spring.jpa.open-in-view is enabled by default'라는 경고 문구가 뜨는 이유가 바로 이것입니다. '편의상 기본으로 켜 두긴 했는데, 운영 서비스라면 끄는 걸 진지하게 고민해 봐'라는 알림입니다.",
    concepts: [
      { term: "spring.jpa.open-in-view", desc: "OSIV 기능을 켜고 끄는 설정입니다. 기본값은 true(켜짐)이며, API 서버에서는 보통 false로 끕니다." },
      { term: "커넥션 점유 시간", desc: "OSIV가 켜져 있으면 요청 시작부터 응답 끝까지, 꺼져 있으면 오직 서비스 트랜잭션이 도는 짧은 시간 동안만 DB 연결을 빌립니다." },
      { term: "Command / Query 분리", desc: "OSIV를 끄면 화면에 보낼 데이터를 조합하는 조회 전용 서비스(QueryService)를 따로 두고, 그 트랜잭션 안에서 페치 조인과 DTO 변환을 끝내서 반환하는 구조로 짭니다." },
      { term: "LazyInitializationException", desc: "OSIV를 껐을 때, 트랜잭션 바깥(컨트롤러 등)에서 아직 읽지 않은 지연 로딩 필드에 접근하면 만나는 에러입니다." },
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
      "접속자가 많거나 컨트롤러에서 외부 API 호출 같은 오래 걸리는 작업을 하는 서버는 open-in-view: false로 OSIV를 끄는 것이 안전합니다.",
      "OSIV를 끄면 미처 초기화하지 못한 지연 로딩 위치가 LazyInitializationException으로 바로 드러납니다. 이를 조회 전용 서비스 안에서 페치 조인과 DTO(응답용 데이터 객체) 변환으로 정리하면 구조가 훨씬 깔끔해집니다.",
      "사용자가 적은 사내 관리자 페이지처럼 성능보다 개발 편의가 훨씬 중요하다면 켜 두고 쓰는 선택도 가능하지만, 왜 켜 두었는지 알고 결정해야 합니다.",
    ],
    qa: [
      {
        q: "OSIV가 무엇이고 실무 API 서버에서 끄는 이유는 무엇인가요?",
        a: "OSIV는 DB 작업 공간(영속성 컨텍스트)을 HTTP 요청이 끝날 때까지 유지해, 트랜잭션이 끝난 뒤인 컨트롤러나 뷰에서도 지연 로딩을 쓸 수 있게 해 주는 기능입니다. 하지만 DB 작업이 다 끝난 뒤에도 응답이 완료될 때까지 귀한 DB 연결(커넥션)을 반납하지 않고 붙잡고 있기 때문에, 트래픽이 몰릴 때 커넥션 풀이 고갈되는 주원인이 됩니다. 그래서 실무 API 서버에서는 OSIV를 끄고 서비스 계층의 트랜잭션 안에서 필요한 데이터를 모두 DTO로 변환해 반환합니다.",
      },
    ],
    related: ["지연 로딩", "영속성 컨텍스트", "커넥션 풀(HikariCP)", "@Transactional 동작 원리"],
  },

  "벌크 연산": {
    summary: "벌크 연산은 자바 객체(엔티티)를 하나씩 읽어 와서 고치는 대신, UPDATE나 DELETE 쿼리 한 번을 DB에 직접 날려 수천·수만 건의 데이터를 한꺼번에 바꾸는 방법입니다. 속도는 압도적으로 빠르지만 JPA의 작업 공간(1차 캐시)을 건너뛰고 DB만 바꾸기 때문에, 실행 직후 메모리와 DB 값이 서로 달라지는 점에 주의해야 합니다.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "회사 직원 1만 명의 연봉을 일괄 10% 올리는 상황과 같습니다. 직원을 한 명씩 불러서 계약서를 새로 고쳐 쓰는 방식(더티 체킹)은 시간이 너무 오래 걸립니다. 대신 인사 프로그램에서 '전 직원 10% 인상' 버튼 한 번(벌크 연산)을 누르면 1초 만에 끝납니다. 다만 각자 책상 서랍에 넣어 둔 옛 계약서 사본(1차 캐시)까지 자동으로 바뀌진 않으므로, 옛 사본을 버리고 새로 뽑아야 헷갈리지 않습니다.",
    why: "기간이 지난 쿠폰을 한꺼번에 만료 처리하거나, 오래된 로그를 지우거나, 휴면 회원을 일괄 전환할 때 엔티티를 하나씩 꺼내 바꾸면 DB에 쿼리가 수만 번 나가고 서버 메모리도 꽉 차 버립니다. 이런 대량 작업에는 벌크 연산이 필수지만, 실행 후 영속성 컨텍스트(메모리)와 DB가 어긋나는 함정을 모르면 방금 바꾼 값이 코드에 반영되지 않는 버그를 만납니다.",
    flow: [
      { title: "DB에 직접 쿼리 실행", desc: "Spring Data JPA에서 @Modifying과 @Query(\"update ...\")를 붙여 호출하면, 그전까지 메모리에 쌓여 있던 변경 사항을 먼저 DB에 반영(플러시)한 뒤 벌크 쿼리를 바로 날립니다." },
      { title: "1차 캐시 건너뛰기", desc: "벌크 연산은 JPA의 메모리 저장소(1차 캐시)를 거치지 않고 DB 테이블만 직접 수정합니다. 그래서 이미 메모리에 올려 두었던 엔티티는 여전히 옛날 값을 그대로 들고 있습니다." },
      { title: "불일치 버그 발생", desc: "같은 트랜잭션 안에서 방금 벌크로 바꾼 데이터를 다시 findById로 조회하면, JPA가 DB 대신 1차 캐시에 있던 옛 객체를 꺼내 줘서 수정 전 값이 나옵니다." },
      { title: "작업 공간 비우기", desc: "이를 막으려면 clearAutomatically = true 옵션을 켜서 벌크 연산 직후 1차 캐시를 깨끗이 비우거나, 벌크 연산을 트랜잭션의 맨 처음에 실행해야 합니다." },
    ],
    flowNote:
      "참고로 대량 수정·삭제가 아니라 대량 등록(INSERT)을 할 때, MySQL의 자동 증가 번호(AUTO_INCREMENT, IDENTITY 전략)를 쓰면 JPA가 여러 건을 묶어서 한 번에 넣는 배치 INSERT가 작동하지 않습니다. 수만 건을 한 번에 넣어야 할 때는 JdbcTemplate.batchUpdate를 쓰는 편이 훨씬 빠릅니다.",
    concepts: [
      { term: "@Modifying", desc: "Spring Data JPA에서 @Query가 단순 조회(SELECT)가 아니라 데이터를 바꾸는 UPDATE·DELETE 쿼리임을 알려 주는 어노테이션입니다. 반환값으로는 바뀐 행의 개수(int)를 받습니다." },
      { term: "clearAutomatically", desc: "벌크 연산을 실행한 직후 영속성 컨텍스트(1차 캐시)를 자동으로 비워 주는 옵션입니다. 이후 다시 조회하면 DB에서 방금 바뀐 최신 값을 새로 읽어 옵니다." },
      { term: "flushAutomatically", desc: "벌크 쿼리가 나가기 전에 메모리의 대기 중인 변경 사항을 DB에 먼저 내보내는(플러시) 옵션입니다. JPQL은 기본으로 자동 플러시가 일어나지만 명시해 주기도 합니다." },
      { term: "청크 처리", desc: "수백만 건이 넘는 거대한 테이블을 한 번의 벌크 쿼리로 바꾸면 DB가 그 시간 동안 잠기거나 장애가 날 수 있습니다. ID 범위를 1만 건씩 잘게 나누어(청크) 여러 번에 나눠 실행하는 것이 안전합니다." },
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
      "벌크 연산을 실행한 뒤 같은 트랜잭션 안에서 엔티티를 또 조회하거나 써야 한다면 반드시 clearAutomatically = true를 켜서 메모리와 DB가 어긋나지 않게 하세요.",
      "수십만·수백만 건 이상의 아주 큰 테이블은 ID 범위나 LIMIT으로 1만 건씩 나누어 여러 트랜잭션으로 끊어 처리해야 DB 잠금 시간과 부하를 줄일 수 있습니다.",
      "벌크 연산은 엔티티를 거치지 않으므로 @LastModifiedDate(수정일 자동 기록), @PreUpdate, 낙관적 락 @Version 증가 같은 JPA 자동 기능이 작동하지 않습니다. 필요하다면 쿼리 문장 안에 직접 적어야 합니다.",
    ],
    qa: [
      {
        q: "JPA 벌크 연산을 쓸 때 왜 영속성 컨텍스트(1차 캐시)를 비워야 하나요?",
        a: "벌크 연산은 JPA의 1차 캐시를 거치지 않고 DB에 직접 UPDATE나 DELETE SQL을 날려 버립니다. 그래서 DB 값은 바뀌었는데 같은 트랜잭션 안의 자바 메모리(1차 캐시)에는 여전히 수정 전 값이 남아 있는 불일치가 생깁니다. clearAutomatically = true로 캐시를 비워 주어야 다음 조회 때 DB에서 최신 값을 새로 읽어 올 수 있습니다.",
      },
    ],
    related: ["더티 체킹", "영속성 컨텍스트", "낙관적 락과 비관적 락"],
  },

  "커넥션 풀(HikariCP)": {
    summary: "커넥션 풀은 요청이 올 때마다 DB와 새로 연결을 맺고 끊는 대신, 서버를 켤 때 미리 DB 연결(커넥션)을 몇 개 만들어 두고 필요할 때마다 잠깐 빌려 썼다가 반납해 재사용하는 방식입니다. 스프링 부트의 기본 풀인 HikariCP는 매우 가볍고 빠르며, 풀 크기는 무조건 크게 잡는 게 아니라 DB가 동시에 버틸 수 있는 적당한 크기로 맞추는 게 중요합니다.",
    level: "중급",
    tags: ["DB", "성능", "운영"],
    updated: "2026-12-10",
    analogy:
      "동네 공유 자전거 대여소와 같습니다. 손님이 올 때마다 공장에서 자전거를 새로 조립하면(DB 연결 생성은 네트워크 왕복과 인증 때문에 수십 ms가 걸림) 너무 오래 걸리므로, 미리 10~20대를 세워 두고 빌려 줍니다. 자전거가 다 나갔으면 다음 사람이 반납할 때까지 줄 서서 기다리고, 너무 오래 기다리면 포기합니다(connectionTimeout). 그렇다고 좁은 골목길(DB)에 자전거만 수백 대 풀어 놓으면 도로가 꽉 막혀 다 같이 느려집니다.",
    why: "서버 운영 중 가장 흔히 마주치는 장애 로그 중 하나가 'Connection is not available, request timed out after 30000ms'(30초 기다렸는데 남는 DB 연결이 없음)입니다. 보통 풀 크기가 작아서라기보다, DB 연결을 하나 빌린 상태에서 외부 API 호출을 기다리느라 연결을 오래 붙잡고 있는 코드(긴 트랜잭션, OSIV 등) 때문에 벌어집니다.",
    flow: [
      { title: "미리 연결 만들어 두기", desc: "스프링 부트 서버가 시작될 때 HikariCP가 설정된 개수(minimumIdle, 보통 maximumPoolSize와 같게 설정)만큼 DB 연결을 미리 열어 둡니다." },
      { title: "연결 빌리기", desc: "트랜잭션이 시작되면 풀에서 쉬고 있는 연결을 하나 빌립니다. 모두 사용 중이면 최대 대기 시간(connectionTimeout, 기본 30초) 동안 반납되기를 기다립니다." },
      { title: "사용 후 반납", desc: "쿼리 작업과 트랜잭션이 끝나면 연결을 끊지 않고 깨끗하게 풀에 반납해 다음 요청이 바로 쓸 수 있게 합니다." },
      { title: "오래된 연결 교체", desc: "연결이 너무 오래 살아 있으면(maxLifetime, 기본 30분) DB나 방화벽이 몰래 끊어 버릴 수 있으므로, DB의 대기 제한 시간(wait_timeout)보다 조금 짧게 설정해 알아서 새 연결로 갈아 끼웁니다." },
    ],
    flowNote:
      "HikariCP 공식 문서에서는 풀 크기의 출발점으로 '(서버 CPU 코어 수 × 2) + 디스크 수'처럼 생각보다 작은 값을 추천합니다. 웹 서버가 10대라면 DB 입장에서는 '풀 크기 × 10'개의 연결이 동시에 들어오는 셈이므로, DB 서버가 허용하는 최대 연결 수(max_connections)도 꼭 함께 계산해야 합니다.",
    concepts: [
      { term: "maximumPoolSize", desc: "풀에 만들어 둘 최대 DB 연결 개수입니다. 기본값은 10개입니다." },
      { term: "connectionTimeout", desc: "남는 연결이 없을 때 빌릴 때까지 기다리는 최대 시간입니다. 기본 30초는 사용자에게 너무 기니, 장애 시 빠르게 에러를 띄우려고 2~5초로 줄여 쓰기도 합니다." },
      { term: "maxLifetime", desc: "하나의 DB 연결을 최대 몇 분까지 재사용할지 정하는 수명입니다. DB의 wait_timeout보다 몇 초~몇 분 짧게 잡아야 끊어진 연결을 잡는 에러를 막습니다." },
      { term: "leakDetectionThreshold", desc: "빌려 간 연결을 이 시간(밀리초) 이상 반납하지 않으면 '어디서 연결을 안 돌려주고 있다'며 경고 로그와 코드 위치를 찍어 주는 추적 장치입니다." },
      { term: "풀 메트릭", desc: "모니터링 지표에서 현재 사용 중인 수(active), 기다리는 요청 수(pending), 타임아웃 횟수(timeout_total)를 봅니다. pending이 0보다 크고 계속 쌓인다면 병목 신호입니다." },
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
      "DB 연결이 부족하다는 에러가 뜨면 무조건 풀 크기를 늘리기 전에, 트랜잭션 안에서 외부 API를 부르거나 OSIV가 켜져 있어 연결을 오래 쥐고 있는 코드부터 찾아 고치세요.",
      "서버 대수 × 풀 크기가 DB의 max_connections를 넘지 않도록 계산하세요. 트래픽에 따라 서버가 자동으로 늘어나는(오토스케일링) 환경에서는 특히 조심해야 합니다.",
      "connectionTimeout을 3초 정도로 짧게 두면 DB 장애가 났을 때 요청들이 30초씩 줄 서다가 서버 전체가 같이 뻗는 연쇄 장애를 줄일 수 있습니다.",
      "자바 21의 가상 스레드(Virtual Threads)를 켜면 동시에 들어오는 요청 수가 크게 늘어나므로, 상대적으로 작은 DB 커넥션 풀이 새로운 병목이 되지 않는지 대기 지표를 잘 살펴야 합니다.",
    ],
    qa: [
      {
        q: "커넥션 풀을 쓰는 이유와 크기를 무조건 크게 잡으면 안 되는 이유는?",
        a: "DB와 새 TCP(네트워크) 연결을 맺고 로그인 인증을 거치는 과정은 매우 무겁고 오래 걸리기 때문에, 미리 연결을 만들어 두고 재사용하면 응답 속도가 크게 빨라집니다. 반면 풀 크기를 너무 크게 잡으면 DB CPU가 수백 개의 연결을 번갈아 처리하느라(컨텍스트 스위칭) 오히려 전체 속도가 느려집니다. 따라서 DB가 감당할 수 있는 수준에 맞춰 작게 시작하고, 서버 대수를 곱한 총합과 대기 지표를 보며 조절해야 합니다.",
      },
    ],
    related: ["OSIV", "@Transactional 동작 원리", "힙 덤프와 스레드 덤프", "전파 속성"],
  },

  "QueryDSL": {
    summary: "QueryDSL은 DB 조회 문장(JPQL)을 따옴표 안의 긴 문자열로 적는 대신, 자바 메서드 호출 코드로 깔끔하게 작성하게 해 주는 도구입니다. 엔티티를 바탕으로 자동 생성된 Q클래스를 사용하기 때문에, 필드 이름 오타나 타입 실수를 실행해 보기 전(컴파일 시점)에 바로 잡아 주고 검색 조건이 여러 개인 동적 쿼리도 레고 블록처럼 쉽게 조립할 수 있습니다.",
    level: "중급",
    tags: ["JPA", "쿼리"],
    updated: "2026-12-10",
    analogy:
      "수기 주문서와 키오스크 주문의 차이입니다. 문자열로 쿼리를 적는 방식은 종이에 손으로 메뉴를 써서 주방에 넘기는 것이라, 글자를 틀려도 요리를 시작할 때(프로그램 실행 시점)가 되어서야 오류를 알게 됩니다. 반면 QueryDSL은 키오스크 화면에서 버튼을 눌러 주문하는 방식이라 메뉴판에 없는 건 아예 누를 수 없고(컴파일 오류), 추가 옵션(검색 조건)을 뺐다 끼웠다 하기도 훨씬 쉽습니다.",
    why: "쇼핑몰 관리자 검색 화면처럼 이름, 주문 상태, 날짜 범위, 카테고리 등 사용자가 입력한 조건만 골라서 검색해야 하는 경우가 실무에 정말 많습니다. 이걸 문자열 + 연산으로 이어 붙이면 띄어쓰기 하나 빠져도 실행 중에 에러가 터지고 읽기도 괴롭습니다. 그래서 실무 JPA 프로젝트의 복잡한 검색 조회는 대부분 QueryDSL로 작성합니다.",
    flow: [
      { title: "Q클래스 자동 생성", desc: "프로젝트를 빌드할 때 어노테이션 프로세서(코드 자동 생성기)가 @Entity 클래스를 보고 QOrder, QMember 같은 검색 전용 도우미 클래스를 만들어 줍니다." },
      { title: "자바 코드로 쿼리 조립", desc: "JPAQueryFactory를 이용해 .select(), .from(), .where(), .join()을 자동 완성 기능을 받아가며 메서드 체인으로 작성합니다." },
      { title: "동적 조건 넣기", desc: "검색 조건을 판단하는 메서드가 조건이 없을 때 null을 반환하게 만들면, QueryDSL의 .where()가 알아서 null 조건은 무시하고 있는 조건만 AND로 이어 줍니다." },
      { title: "원하는 형태로 결과 받기", desc: "엔티티 통째로 받거나 Projections를 이용해 화면에 꼭 필요한 컬럼만 담은 DTO(데이터 전달 객체)로 바로 변환해 받습니다." },
    ],
    flowNote:
      "원래 QueryDSL 프로젝트(com.querydsl)는 공식 업데이트가 오랫동안 멈춰 있어서, 최근 스프링 부트 3 이상 프로젝트에서는 커뮤니티가 이어받아 유지보수하는 포크 버전인 OpenFeign QueryDSL(io.github.openfeign.querydsl)을 쓰는 경우가 늘고 있습니다. 코드 작성법은 완전히 똑같습니다.",
    concepts: [
      { term: "Q타입 (Q클래스)", desc: "엔티티의 필드 정보를 담아 자동 생성되는 클래스입니다. QOrder.order.status처럼 자바 코드로 컬럼을 안전하게 가리킬 때 씁니다." },
      { term: "JPAQueryFactory", desc: "QueryDSL 쿼리를 시작하는 핵심 객체입니다. EntityManager를 넘겨 스프링 빈(Bean)으로 등록해 두고 주입받아 씁니다." },
      { term: "BooleanExpression", desc: "where 절에 들어가는 조건 조각 하나를 뜻합니다. .and(), .or()로 조합하기 좋고, null을 돌려주면 조건에서 자동으로 빠집니다." },
      { term: "Projections", desc: "조회 결과를 엔티티가 아닌 일반 DTO 클래스나 자바 record에 바로 담아 주는 기능(constructor, fields, bean)입니다." },
      { term: "커스텀 리포지토리", desc: "기본 JpaRepository에 QueryDSL로 짠 복잡한 검색 기능을 자연스럽게 합쳐 쓰는 스프링 데이터 JPA의 확장 패턴(OrderRepositoryCustom + Impl)입니다." },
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
      "단순한 조회는 Spring Data JPA의 메서드 이름 쿼리로 간단히 처리하고, 검색 조건이 동적으로 변하거나 조인이 복잡한 조회는 QueryDSL로 역할을 나누세요.",
      "조건을 만드는 작은 BooleanExpression 메서드로 쪼개 두면 여러 검색 쿼리에서 레고처럼 재사용할 수 있습니다.",
      "데이터를 고칠 일 없는 목록 화면 조회는 엔티티 전체 대신 Projections로 필요한 컬럼만 딱 짚어 DTO(데이터 전달 객체)로 가져오는 편이 가볍고 빠릅니다.",
      "페이지 나누기(Page)에 필요한 전체 개수(count) 쿼리는 굳이 필요 없는 join을 빼고 가볍게 따로 짜며, PageableExecutionUtils를 쓰면 데이터가 한 페이지보다 적을 때 불필요한 count 쿼리를 아예 생략해 줍니다.",
    ],
    qa: [
      {
        q: "문자열 JPQL 대신 QueryDSL을 쓰는 가장 큰 이유는 무엇인가요?",
        a: "문자열 안에 적는 JPQL은 오타가 나도 프로그램을 직접 실행해 해당 기능을 눌러 보기 전까지는 오류를 알기 어렵습니다. 반면 QueryDSL은 자바 코드와 자동 생성된 Q클래스를 쓰므로 오타와 타입 실수를 컴파일 시점에 즉시 잡아 주고, IDE 자동 완성을 쓸 수 있습니다. 특히 null인 조건을 알아서 빼 주는 BooleanExpression 덕분에 조건이 많은 동적 검색 쿼리를 매우 깔끔하게 짤 수 있습니다.",
      },
    ],
    related: ["페치 조인", "MyBatis와 비교", "페이징", "N+1 문제"],
  },

  "MyBatis와 비교": {
    summary: "MyBatis는 개발자가 SQL 문장을 직접 작성하고 그 결과만 자바 객체에 담아 주는 도구(SQL 매퍼)이고, JPA는 자바 객체를 중심으로 설계하면 SQL을 알아서 만들어 주는 도구(ORM)입니다. JPA는 반복적인 기본 작업을 줄이고 객체 중심 설계를 하기 좋고, MyBatis는 복잡한 통계 SQL을 세밀하게 다루거나 기존 DB 구조를 그대로 써야 할 때 강합니다.",
    level: "중급",
    tags: ["JPA", "MyBatis", "설계"],
    updated: "2026-12-10",
    analogy:
      "수동 변속기 자동차와 자동 변속기 자동차의 차이입니다. MyBatis는 수동 변속기라서 기어(SQL)를 운전자가 직접 바꿀 수 있어 원하는 대로 세밀하게 몰 수 있지만 손이 많이 갑니다. JPA는 자동 변속기라서 평소 운전(단순 저장·조회·수정)이 훨씬 편하지만, 내부 원리를 모르고 가파른 언덕길(복잡한 다중 조회)을 달리면 생각지도 못한 문제(N+1 등)를 만날 수 있습니다.",
    why: "국내 금융권이나 공공·SI 프로젝트에서는 MyBatis를 많이 쓰고, 웹 서비스 기업이나 스타트업에서는 JPA를 많이 씁니다. 두 도구가 추구하는 방식이 왜 다른지 알아야 팀 프로젝트나 회사 상황에 맞게 올바른 기술을 고르고, 필요하다면 한 프로젝트 안에서 두 도구의 장점만 섞어 쓰는 구조도 짤 수 있습니다. 면접 단골 질문이기도 합니다.",
    flow: [
      { title: "MyBatis의 동작 방식", desc: "XML 파일이나 어노테이션에 개발자가 직접 SELECT, UPDATE SQL을 적고 자바 인터페이스 메서드와 연결합니다. DB에서 나온 결과는 resultType이나 resultMap 설정을 따라 객체에 채워집니다." },
      { title: "JPA의 동작 방식", desc: "자바 클래스(엔티티)와 DB 테이블을 연결해 두면 기본적인 저장·조회·삭제 SQL을 하이버네이트가 자동으로 만들어 줍니다. 값을 바꾸면 더티 체킹으로 UPDATE까지 자동 실행됩니다." },
      { title: "복잡한 조회에서의 차이", desc: "통계, 여러 단계의 서브쿼리, 특정 DB만의 고유 함수를 써야 할 때는 SQL을 직접 적는 MyBatis가 직관적입니다. JPA는 이런 경우 QueryDSL이나 네이티브 SQL을 함께 써서 해결합니다." },
      { title: "한 프로젝트에 함께 쓰기", desc: "데이터 변경(등록·수정·삭제)은 규칙 검증이 편한 JPA로 처리하고, 아주 복잡한 통계·목록 조회는 MyBatis나 JdbcTemplate으로 처리하는 식으로 역할을 나누어 함께 쓰기도 합니다(CQRS 패턴)." },
    ],
    flowNote:
      "만약 한 트랜잭션 안에서 JPA와 MyBatis를 같이 쓴다면 조심할 점이 있습니다. JPA로 엔티티 값을 바꾼 직후 아직 DB에 날아가지 않은(플러시 전) 상태에서 MyBatis로 바로 조회하면, DB에는 반영되기 전이라 옛날 값을 읽어 올 수 있습니다. 섞어 쓸 때는 조회 전에 flush를 하거나 아예 기능을 분리해야 안전합니다.",
    concepts: [
      { term: "SQL 매퍼", desc: "개발자가 짠 SQL 문장과 자바 객체 사이의 데이터 연결(매핑)만 도와주는 방식입니다. SQL의 모든 주도권은 개발자에게 있습니다." },
      { term: "ORM", desc: "Object-Relational Mapping의 약자로, 객체와 DB 테이블을 짝지어 주고 기본 SQL 생성까지 맡아 주는 기술입니다. 영속성 컨텍스트, 지연 로딩, 변경 감지(더티 체킹) 같은 기능을 제공합니다." },
      { term: "동적 SQL", desc: "조건에 따라 SQL이 달라지는 기능입니다. MyBatis는 XML 안의 <if>, <where>, <foreach> 태그로 작성하고, JPA는 주로 QueryDSL로 작성합니다." },
      { term: "학습 곡선", desc: "MyBatis는 SQL 문법만 알면 바로 실무에 쓸 수 있어 배우기 쉽습니다. JPA는 영속성 컨텍스트와 지연 로딩 원리를 제대로 익히지 않으면 성능 함정에 빠지기 쉽습니다." },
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
      "서비스 규칙(비즈니스 로직)이 복잡하고 테이블 구조를 객체에 맞춰 새로 설계할 수 있는 프로젝트라면 JPA가 개발 생산성이 훨씬 높습니다.",
      "SQL 한 줄 한 줄을 직접 튜닝해야 하거나, 이미 만들어져 오래된 DB(레거시 DB), 복잡한 통계 쿼리가 대부분인 환경에서는 MyBatis가 훨씬 잘 맞습니다.",
      "MyBatis에서 파라미터를 넣을 때 #{} 대신 ${}를 쓰면 문자열이 그대로 합쳐져 SQL 인젝션(악성 SQL 삽입) 해킹에 뚫릴 수 있습니다. 정렬 기준 컬럼처럼 어쩔 수 없이 써야 하는 곳은 허용된 값 목록(화이트리스트)으로 꼭 검사하세요.",
      "JPA를 메인으로 쓰더라도 대량 데이터 처리나 복잡한 통계 쿼리는 무리하게 JPA로 풀지 말고, JdbcTemplate이나 네이티브 쿼리·MyBatis로 내려가서 푸는 유연함이 필요합니다.",
    ],
    qa: [
      {
        q: "JPA와 MyBatis는 어떤 차이가 있고, 무엇을 기준으로 선택하나요?",
        a: "MyBatis는 개발자가 직접 작성한 SQL을 객체에 연결해 주는 SQL 매퍼라서 쿼리를 세밀하게 다듬어야 하는 복잡한 통계나 기존 레거시 DB에 유리합니다. 반면 JPA는 객체와 테이블을 매핑해 반복적인 CRUD(생성·조회·수정·삭제) SQL을 자동으로 만들어 주므로 비즈니스 로직 중심 설계와 빠른 개발에 강하지만 내부 원리를 공부해야 합니다. 서비스의 도메인 복잡도와 SQL 비중, 팀의 숙련도를 보고 선택하며 실무에서는 두 가지를 함께 쓰기도 합니다.",
      },
    ],
    related: ["QueryDSL", "영속성 컨텍스트", "벌크 연산"],
  },
};
