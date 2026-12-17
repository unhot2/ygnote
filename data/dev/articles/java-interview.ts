import type { Article } from "../types";

/** Java 탭: 면접에 자주 나오는 Spring·JPA·JVM 주제 */
export const JAVA_INTERVIEW_ARTICLES: Record<string, Article> = {
  "@Transactional 동작 원리": {
    summary: "@Transactional은 메서드에 붙여 두기만 하면, 스프링이 메서드 시작 전에 DB(데이터베이스) 작업 묶음(트랜잭션)을 열고 정상으로 끝나면 저장(커밋), 중간에 에러가 나면 없던 일로 되돌리는(롤백) 안전장치를 자동으로 걸어 주는 기능이에요.",
    level: "중급",
    tags: ["Spring", "AOP", "트랜잭션"],
    updated: "2026-12-10",
    analogy:
      "은행의 VIP 전담 창구 직원(프록시)을 떠올리면 쉬워요. 손님(컨트롤러)이 송금을 부탁하면 먼저 대리인이 접수를 받고, 금고 장부를 펼친 뒤(트랜잭션 시작) 실제 업무 담당자(진짜 서비스 객체)에게 일을 넘겨요. 담당자가 문제없이 일을 끝내면 대리인이 장부에 확정 도장을 쾅 찍고(커밋), 도중에 사고가 나면 아까 적던 걸 전부 백지로 되돌려요(롤백). 그런데 담당자끼리 복도에서 직접 일을 주고받으면(같은 클래스 내부 호출) 창구 직원을 안 거치니까 장부 처리가 통째로 빠지게 돼요.",
    why: "\"@Transactional을 붙였는데 왜 DB 반영이 취소(롤백)가 안 되죠?\"는 초보자와 실무자 모두 가장 자주 겪는 당황스러운 문제예요. 원인의 대부분은 스프링이 세워 둔 대리인(프록시)을 거치지 않고 직접 호출했거나(같은 클래스 내부 호출, private 메서드), 자바의 특정 예외(체크 예외)는 기본적으로 되돌리지 않는다는 규칙을 몰라서 생겨요. 동작 원리만 알면 이런 버그를 몇 초 만에 찾아낼 수 있어요.",
    flow: [
      { title: "1. 대리인(프록시) 세우기", desc: "프로그램이 켜질 때 스프링이 @Transactional이 붙은 객체를 감싼 대리 객체(프록시, 보통 원래 클래스를 상속해 만든 CGLIB 가짜 객체)를 대신 등록해 둬요." },
      { title: "2. 호출 가로채기", desc: "외부(예: 컨트롤러)에서 orderService.order()를 부르면 진짜 객체가 아니라 대리인(프록시)이 먼저 받고, 안의 TransactionInterceptor(트랜잭션 처리 담당자)가 일을 시작해요." },
      { title: "3. 트랜잭션 열고 연결 공유하기", desc: "트랜잭션 관리자(PlatformTransactionManager)가 DB 연결 통로(커넥션)를 하나 빌려 자동 저장(autoCommit)을 꺼요. 그리고 이 통로를 현재 일하는 작업자(스레드) 전용 사물함(ThreadLocal)에 넣어 두어 같은 흐름의 DB 작업들이 모두 같은 통로를 쓰게 해요." },
      { title: "4. 진짜 메서드 실행", desc: "이제 진짜 OrderService.order()가 실행돼요. 재고를 깎고 주문을 저장하는 여러 SQL(DB 명령문)이 모두 방금 연 한 장의 장부 안에서 처리돼요." },
      { title: "5. 확정(커밋) 또는 되돌리기(롤백)", desc: "메서드가 에러 없이 끝나면 DB에 최종 반영(커밋)하고, 실행 중 예기치 않은 에러(RuntimeException 등)가 밖으로 튀어나오면 전부 취소(롤백)한 뒤 DB 연결 통로를 반납해요." },
    ],
    flowNote:
      "가장 중요한 핵심은 '반드시 외부에서 대리인(프록시)을 거쳐 불러야만' 트랜잭션이 켜진다는 점이에요! 같은 클래스 안에서 this.earn()처럼 자기 자신의 메서드를 부르면 대리인을 건너뛰고 진짜 객체끼리 바로 대화하는 셈이라 @Transactional이 감쪽같이 무시돼요.",
    concepts: [
      { term: "프록시 (Proxy)", desc: "진짜 객체 대신 앞단에서 요청을 받아 앞뒤로 부가 기능(트랜잭션 시작·커밋·롤백)을 끼워 넣어 주는 대리 객체예요. Spring Boot는 기본적으로 클래스를 상속해 대리 객체를 만드는 CGLIB 방식을 써요." },
      { term: "AOP (관점 지향 프로그래밍)", desc: "로깅이나 트랜잭션처럼 여러 곳에 반복해서 들어가는 공통 기능을 핵심 비즈니스 코드 밖으로 분리해, 실행 시점에 자동으로 앞뒤에 붙여 주는 기술이에요." },
      { term: "트랜잭션 동기화 (ThreadLocal)", desc: "처음 연 DB 연결 통로를 현재 스레드(일하는 흐름) 전용 보관함인 ThreadLocal에 넣어 두어, 서비스와 리포지토리가 같은 DB 연결을 공유하게 만드는 장치예요." },
      { term: "롤백 규칙 (Checked vs Unchecked 예외)", desc: "스프링은 기본적으로 RuntimeException이나 Error(실행 중 터지는 예기치 못한 에러)가 날 때만 롤백하고, IOException처럼 코드로 대비해야 하는 Checked 예외는 롤백하지 않고 커밋해요. 필요하면 rollbackFor 옵션으로 바꿀 수 있어요." },
      { term: "readOnly = true 옵션", desc: "데이터를 수정하지 않고 조회만 할 때 붙이는 옵션이에요. JPA(자바 객체를 DB와 연결해 주는 도구)가 '바뀐 게 있나?' 감시하는 작업을 건너뛰어 메모리와 속도를 아낄 수 있고, 읽기 전용 DB로 트래픽을 나누는 데도 쓰여요." },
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
      "같은 클래스 안에서 내 다른 메서드를 부르는 '자기 호출(this.method)'에는 @Transactional이 적용되지 않아요. 별도 클래스(빈)로 분리해서 주입받아 부르는 게 가장 깔끔해요.",
      "private 메서드는 대리인(프록시)이 물려받아 덮어쓸 수 없어서 @Transactional이 안 먹혀요. 반드시 public 메서드에 붙이는 것을 원칙으로 하세요.",
      "메서드 안에서 try-catch로 에러를 잡아먹고 아무 일 없는 듯 끝내면 대리인은 '성공했구나!' 하고 커밋해 버려요. 롤백이 필요하면 에러를 다시 밖으로 던져야 해요.",
      "트랜잭션 안에서 외부 결제 API 호출이나 파일 업로드처럼 오래 걸리는 일을 하면, 그 시간 동안 귀한 DB 연결 통로를 꽉 잡고 놓아주지 않아 서버 전체가 마비될 수 있어요. DB 작업만 짧게 묶어 쓰세요.",
      "@Async(비동기 실행)나 새 스레드에서 실행되는 코드는 작업자 사물함(ThreadLocal)이 달라서 원래 트랜잭션이 이어지지 않아요.",
    ],
    qa: [
      {
        q: "@Transactional은 어떤 원리로 동작하나요?",
        a: "스프링이 AOP(공통 기능 자동 삽입) 기술을 이용해 실제 서비스 객체를 감싼 대리 객체(프록시)를 먼저 세워 둡니다. 외부에서 메서드를 부르면 대리인이 먼저 받아서 DB 연결을 열고 자동 저장을 끈 뒤 진짜 메서드를 실행합니다. 메서드가 무사히 끝나면 커밋하고, RuntimeException 같은 예외가 밖으로 나오면 전부 롤백합니다.",
      },
      {
        q: "@Transactional을 붙였는데도 동작하지 않는 경우는 언제인가요?",
        a: "가장 흔한 건 같은 클래스 안에서 자기 메서드를 직접 부른 경우(자기 호출)입니다. 프록시를 거치지 않기 때문이죠. 그 외에도 private 메서드에 붙였거나, 스프링이 관리하는 빈(Bean)이 아니거나, Checked 예외가 발생했는데 rollbackFor 설정을 안 했거나, try-catch로 예외를 삼켜 버린 경우에 동작하지 않습니다.",
      },
      {
        q: "조회 메서드에 readOnly = true를 붙이면 왜 좋은가요?",
        a: "JPA가 변경 사항을 감시하기 위해 원본 복사본(스냅샷)을 저장하고 비교하는 무거운 작업을 생략해 주기 때문에 메모리와 CPU를 아낄 수 있습니다. 또한 읽기 전용 DB 복제본으로 요청을 자동 분산시키는 기준표로도 활용할 수 있습니다.",
      },
    ],
    related: ["프록시 방식", "자기 호출 문제", "전파 속성", "격리 수준", "영속성 컨텍스트"],
  },

  "영속성 컨텍스트": {
    summary: "영속성 컨텍스트는 JPA(자바 객체를 DB 테이블과 자동으로 연결해 주는 기술)가 DB에서 꺼내온 데이터를 트랜잭션 동안 임시로 보관하고 관리하는 '메모리 작업 공간'이에요. 같은 데이터를 여러 번 찾아도 DB에 한 번만 물어보고, 바뀐 내용만 모았다가 마지막에 한꺼번에 DB에 저장해 줘요.",
    level: "중급",
    tags: ["JPA", "Hibernate"],
    updated: "2026-12-10",
    analogy:
      "DB를 '도서관 서고', 영속성 컨텍스트를 '내 책상'이라고 생각하면 딱 맞아요. 처음 책을 빌리면 책상 위에 올려 두고(1차 캐시) 처음 상태를 사진 찍어 둬요(스냅샷). 같은 책이 또 필요하면 도서관까지 다시 걸어가지 않고 책상에서 바로 집어 들면 되죠. 책에 메모를 수정하더라도 한 글자 고칠 때마다 도서관에 뛰어가지 않고, 집에 갈 때(커밋) 사진과 비교해 바뀐 부분만 묶어서 한 번에 반납해요.",
    why: "JPA를 처음 쓰면 'save()를 안 불렀는데 왜 DB에 UPDATE가 나가지?', 'findById()를 두 번 불렀는데 왜 SQL이 한 번만 나가지?', '왜 LazyInitializationException이라는 에러가 나지?' 같은 의문이 생겨요. 이 모든 현상이 바로 영속성 컨텍스트라는 책상 위에서 일어나는 일이기 때문에, 원리를 이해하면 JPA를 마법이 아닌 예측 가능한 도구로 다룰 수 있어요.",
    flow: [
      { title: "1. 빈 책상 준비 (트랜잭션 시작)", desc: "@Transactional이 시작되면 JPA의 관리자인 EntityManager와 함께 나만의 빈 작업 공간(영속성 컨텍스트)이 만들어져요." },
      { title: "2. 조회 후 책상에 올리기 (1차 캐시)", desc: "findById(1L)로 회원을 찾으면 먼저 책상(1차 캐시)을 뒤져 보고, 없을 때만 DB에 SELECT를 날려 데이터를 가져와요. 이때 처음 상태 복사본(스냅샷)도 몰래 저장해 둬요." },
      { title: "3. 책상 위에서 객체 수정", desc: "member.changeName('새이름')처럼 자바 객체의 값만 바꿔요. 이 순간에는 아직 DB에 UPDATE 쿼리가 나가지 않아요." },
      { title: "4. 바뀐 것 찾아서 보내기 (플러시 & 더티 체킹)", desc: "메서드가 끝나 커밋하기 직전에, 처음 찍어 둔 스냅샷과 현재 객체를 비교해(더티 체킹) 바뀐 게 있으면 자동으로 UPDATE SQL을 만들어 모아 둔 SQL들과 함께 DB로 보내요." },
      { title: "5. 도장 찍고 책상 치우기 (커밋과 종료)", desc: "DB에 최종 확정(커밋)이 끝나면 작업 공간도 함께 닫혀요. 이후 이 객체는 관리 대상에서 빠진 '준영속' 상태가 돼서 추가 데이터를 DB에서 불러올 수 없어요." },
    ],
    flowNote:
      "커밋할 때뿐만 아니라 JPQL(자바 객체 이름으로 DB를 조회하는 쿼리)을 실행하기 직전에도 자동으로 플러시가 일어나요. 아직 DB에 안 보낸 새 글이 책상에만 있다면, 목록 조회 결과에 그 글이 빠지는 황당한 일이 생기기 때문이에요.",
    concepts: [
      { term: "1차 캐시", desc: "영속성 컨텍스트 내부에 있는 작은 보관함이에요(ID → 객체 형태). 같은 트랜잭션 안에서 같은 ID를 다시 찾으면 DB를 거치지 않고 똑같은 자바 객체를 바로 꺼내 줘요." },
      { term: "엔티티의 4가지 상태", desc: "new로 막 만든 '비영속', 책상에 올라가 관리받는 '영속', 트랜잭션이 끝나 관리에서 빠진 '준영속', 지우기로 표시한 '삭제' 상태로 나뉘어요." },
      { term: "쓰기 지연 (SQL 모아 보내기)", desc: "save()를 할 때마다 바로 DB에 INSERT를 쏘지 않고 메모장에 적어 두었다가, 플러시 시점에 한꺼번에 보내 통신 횟수를 줄이는 기능이에요." },
      { term: "더티 체킹 (변경 감지)", desc: "플러시 때 스냅샷(원본)과 현재 객체 값을 비교해 바뀐 항목만 자동으로 UPDATE해 주는 똑똑한 기능이에요. 그래서 수정할 때는 save()를 또 부를 필요가 없어요." },
      { term: "플러시 (Flush)", desc: "작업 공간에 쌓인 변경 내용을 실제 SQL로 만들어 DB에 전달하는 동작이에요. 최종 확정(커밋)은 아니어서, 뒤에 에러가 나면 다 취소될 수 있어요." },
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
      "데이터를 수정할 땐 먼저 DB에서 찾아온 뒤 객체 값만 바꾸면 돼요. 이때 무작정 setName() 같은 세터(Setter)를 쓰기보다 changeName()처럼 의도가 드러나는 메서드를 만들면 코드가 훨씬 읽기 쉬워요.",
      "1차 캐시는 딱 한 번의 요청(트랜잭션)이 끝날 때까지만 유지돼요. 모든 사용자가 공유하는 서버 전체 캐시가 필요하면 Redis 같은 외부 캐시 도구를 써야 해요.",
      "만 건 이상의 데이터를 한꺼번에 처리하면 책상(1차 캐시)에 객체가 끝없이 쌓여 메모리가 터질 수 있어요. 일정 개수마다 flush()로 보내고 clear()로 책상을 비워 주세요.",
      "여러 줄을 한 번에 바꾸는 벌크 UPDATE 쿼리는 책상을 거치지 않고 DB에 바로 명령을 내려요. 그래서 책상에 남아 있는 옛날 데이터와 DB 값이 달라지니 실행 후 꼭 책상을 비워(@Modifying(clearAutomatically = true)) 주세요.",
    ],
    qa: [
      {
        q: "영속성 컨텍스트를 쓰면 어떤 점이 좋은가요?",
        a: "첫째, 1차 캐시 덕분에 같은 트랜잭션 안에서 똑같은 데이터를 여러 번 조회해도 DB에 한 번만 물어봅니다. 둘째, 쓰기 지연으로 SQL을 모아 한꺼번에 보내고, 셋째, 더티 체킹으로 객체 값만 바꿔도 자동으로 UPDATE를 만들어 줍니다. 넷째, 연관된 데이터를 필요할 때만 가져오는 지연 로딩도 이 공간이 있어서 가능합니다.",
      },
      {
        q: "플러시(Flush)와 커밋(Commit)은 어떻게 다른가요?",
        a: "플러시는 책상(영속성 컨텍스트)에 모아 둔 변경 사항을 SQL로 바꿔 DB에 전송까지만 하는 작업이고, 커밋은 그 작업을 진짜로 확정 짓고 도장을 찍는 것입니다. 그래서 플러시로 SQL을 DB에 보냈더라도 커밋 전에 에러가 나서 롤백되면 DB의 변경 사항은 모두 원래대로 취소됩니다.",
      },
    ],
    related: ["더티 체킹", "지연 로딩", "OSIV", "N+1 문제", "@Transactional 동작 원리"],
  },

  "N+1 문제": {
    summary: "N+1 문제는 목록을 1번 조회했을 뿐인데, 각 항목에 딸려 있는 연관 데이터(예: 주문마다의 회원 정보)를 꺼내오려고 DB에 N번이나 추가 조회 쿼리가 날아가는 성능 문제예요. 페치 조인(한 번에 묶어 조회)이나 배치 사이즈(IN 절로 묶어 조회)로 해결할 수 있어요.",
    level: "중급",
    tags: ["JPA", "성능"],
    updated: "2026-12-10",
    analogy:
      "반 학생 30명의 명단(쿼리 1번)을 받은 뒤, 각 학생의 부모님 연락처를 알아내려고 교무실에 30번이나 따로 전화(쿼리 N번)를 거는 상황을 떠올려 보세요. 엄청나게 비효율적이죠? 처음부터 '학생 명단 줄 때 부모님 연락처도 같이 주세요'(페치 조인)라고 하거나, '여기 30명 부모님 연락처를 한 번에 묶어서 알려 주세요'(배치 조회)라고 요청하면 1~2번 만에 끝나요.",
    why: "내 컴퓨터(로컬)에서는 테스트 데이터가 3~5개뿐이라 쿼리가 여러 번 나가도 눈치채기 어려워요. 그러다 실제 서비스에 배포해서 주문이 500건쯤 쌓이면, 화면 하나 열 때마다 DB에 쿼리가 501번씩 날아가 서버가 뚝뚝 끊기는 대형 장애로 이어져요. JPA를 쓰는 프로젝트에서 가장 흔한 성능 문제 1순위예요.",
    flow: [
      { title: "1. 목록 1번 조회 (1)", desc: "SELECT * FROM orders로 주문 100건을 가져와요. 이때 각 주문에 연결된 회원(member)은 당장 필요 없으면 안 가져오도록(지연 로딩) 가짜 빈 껍데기(프록시)만 끼워 둬요." },
      { title: "2. 반복문에서 연관 데이터 접근", desc: "화면에 주문자 이름을 보여 주려고 반복문에서 order.getMember().getName()을 부르는 순간, 빈 껍데기가 '어, 진짜 이름이 필요하네!' 하고 깨어나요." },
      { title: "3. 꼬리에 꼬리를 무는 추가 쿼리 (N)", desc: "주문 1건마다 SELECT * FROM member WHERE id = ? 쿼리가 실행돼요. 100명이 다 다른 회원이면 1번 조회 뒤에 100번(N)의 추가 조회가 터져 총 101번이 나가요." },
      { title: "4. 해결: 처음부터 같이 또는 묶어서 가져오기", desc: "페치 조인이나 @EntityGraph로 SQL JOIN을 걸어 1번에 다 가져오거나, 배치 사이즈 설정으로 IN (?, ?, ...) 쿼리 1~2번으로 묶어 줄여요." },
    ],
    flowNote:
      "'지연 로딩(LAZY) 대신 즉시 로딩(EAGER)으로 바꾸면 알아서 한 번에 가져오지 않을까?' 하고 생각하기 쉽지만 절대 안 돼요! JPA는 일단 주문(orders)만 가져오는 쿼리를 먼저 실행한 뒤, EAGER 설정을 뒤늦게 보고 회원을 1건씩 따로 또 조회하기 때문에 N+1 문제가 똑같이 발생해요. 항상 LAZY를 기본으로 쓰고 필요한 곳에서만 묶어 가져와야 해요.",
    concepts: [
      { term: "지연 로딩 (LAZY)", desc: "연관된 데이터를 처음엔 안 가져오고 대리 객체(빈 껍데기)만 채워 두었다가, 실제로 그 필드를 쓸 때 DB에서 조회해 오는 방식이에요." },
      { term: "페치 조인 (Fetch Join)", desc: "JPQL 쿼리에 join fetch를 적어, SQL의 JOIN으로 연관 데이터까지 처음부터 한 번에 싹 긁어와 영속성 컨텍스트에 채우는 방법이에요." },
      { term: "@EntityGraph", desc: "복잡한 쿼리 문자열을 직접 쓰지 않고, 메서드 위에 어노테이션으로 'member도 같이 가져와 줘'라고 이름만 적어 한 번에 조회하게 해 주는 간편한 기능이에요." },
      { term: "배치 사이즈 (Batch Size)", desc: "hibernate.default_batch_fetch_size 옵션이에요. 빈 껍데기를 채울 때 1개씩 조회하지 않고 설정한 개수(예: 100개)씩 모아서 WHERE id IN (?, ?, ...) 쿼리로 한 방에 조회해요." },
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
      "주문 1건에 회원 1명처럼 1개로 짝지어지는 관계(ToOne: 다대일, 일대일)는 행 개수가 늘어나지 않으므로 페치 조인으로 마음껏 함께 가져와도 안전해요.",
      "주문 1건에 상품 여러 개처럼 목록(ToMany: 일대다)을 페치 조인하면 주문 줄이 상품 개수만큼 뻥튀기돼서, 페이지 나누기(페이징)가 DB가 아닌 자바 메모리 안에서 일어나 엄청난 메모리 낭비(경고 HHH90003004)가 생겨요. 목록(컬렉션)은 배치 사이즈로 해결하는 게 안전해요.",
      "목록(컬렉션) 두 개 이상을 동시에 페치 조인하면 JPA가 데이터를 어떻게 조립할지 헷갈려서 MultipleBagFetchException 에러를 내며 멈춰요. 하나만 페치 조인하고 나머지는 배치 사이즈에 맡기세요.",
      "개발할 때는 로그 설정(org.hibernate.SQL=debug 등)을 켜 두고, API 한 번 불렀을 때 실제로 쿼리가 몇 번 나가는지 눈으로 직접 확인하는 습관을 들이면 N+1을 바로 잡을 수 있어요.",
    ],
    qa: [
      {
        q: "N+1 문제란 무엇이고 어떻게 해결하나요?",
        a: "한 번의 조회로 N개의 데이터를 가져온 뒤, 각 데이터에 연결된 또 다른 데이터를 꺼내오느라 N번의 추가 쿼리가 더 나가는 문제입니다. 해결책은 크게 두 가지입니다. SQL JOIN으로 한 번에 다 가져오는 '페치 조인(또는 @EntityGraph)'을 쓰거나, default_batch_fetch_size를 설정해 IN 쿼리로 한꺼번에 묶어 조회하도록 바꾸면 됩니다.",
      },
      {
        q: "모든 연관관계를 즉시 로딩(EAGER)으로 바꾸면 N+1이 해결되지 않나요?",
        a: "해결되지 않습니다. JPA가 JPQL을 실행할 땐 일단 메인 테이블만 먼저 조회한 다음, EAGER 설정을 보고 연관 데이터를 1건씩 추가로 가져오기 때문에 여전히 N+1이 발생합니다. 게다가 연관 데이터가 필요 없는 화면에서도 무조건 끌고 와서 더 느려지므로, 항상 LAZY를 기본으로 두고 필요한 곳만 페치 조인해야 합니다.",
      },
      {
        q: "일대다(1:N) 컬렉션을 페치 조인하면서 페이징(페이지 나누기)을 같이 쓰면 왜 위험한가요?",
        a: "예를 들어 주문 1건에 상품이 3개 있으면 JOIN 결과는 3줄로 늘어납니다. DB 입장에서 '주문 10건만 잘라 줘(LIMIT 10)'를 정확히 계산할 수 없기 때문에, JPA 구현체(Hibernate)가 DB의 모든 데이터를 통째로 메모리에 올려놓고 자바에서 직접 페이징을 처리합니다. 데이터가 많으면 서버 메모리가 부족해져 뻗을 수 있으므로, 컬렉션은 페치 조인 대신 배치 사이즈로 조회해야 합니다.",
      },
    ],
    related: ["페치 조인", "지연 로딩", "영속성 컨텍스트", "연관관계 매핑"],
  },

  "격리 수준": {
    summary: "격리 수준은 여러 사용자가 동시에 DB를 읽고 수정할 때, '남이 작업 중인 내용을 내 작업 화면에 어디까지 보여 줄 것인가'를 정하는 4단계 규칙이에요. 엄격할수록 데이터 사고는 안 나지만, 서로 기다리느라 속도가 느려져요.",
    level: "중급",
    tags: ["트랜잭션", "DB", "동시성"],
    updated: "2026-12-10",
    analogy:
      "구글 공유 문서를 여러 사람이 동시에 열어 두고 편집하는 장면을 떠올려 보세요. 1단계(READ UNCOMMITTED)는 남이 아직 '저장'도 안 하고 치고 있는 오타 글자까지 내 화면에 실시간으로 보이는 거예요. 2단계(READ COMMITTED)는 남이 '저장(커밋)' 버튼을 누른 글만 내 화면에 반영되는 거고요. 3단계(REPEATABLE READ)는 내가 문서를 처음 연 순간의 복사본을 끝까지 유지해서 남이 고쳐도 내 화면 숫자가 안 흔들리게 하는 방식, 4단계(SERIALIZABLE)는 아예 한 번에 한 명씩 줄 서서 차례대로 편집하게 잠가 버리는 방식이에요.",
    why: "쇼핑몰 재고 깎기, 선착순 쿠폰 발급, 좌석 예매처럼 여러 사람이 동시에 같은 데이터를 건드리는 기능을 만들 때 격리 수준을 모르면 '재고가 0개인데 두 명 다 결제되는' 황당한 버그가 생겨요. 게다가 MySQL과 PostgreSQL은 기본으로 쓰는 격리 수준이 달라서, DB를 바꾸면 똑같은 코드가 다르게 동작할 수 있어요.",
    flow: [
      { title: "1. READ UNCOMMITTED (커밋 전에도 읽기)", desc: "남이 아직 확정(커밋)하지 않고 임시로 고친 값까지 다 읽어요. 남이 작업하다 취소(롤백)하면 존재한 적도 없는 유령 값을 보고 계산하게 되는 문제(Dirty Read)가 생겨서 실무에선 거의 안 써요." },
      { title: "2. READ COMMITTED (커밋된 것만 읽기)", desc: "남이 저장(커밋) 완료한 값만 읽어요. 다만 내가 같은 값을 두 번 읽는 사이에 다른 사람이 값을 고쳐 저장해 버리면 앞과 뒤의 값이 달라지는 현상(Non-Repeatable Read)이 생겨요. PostgreSQL과 Oracle의 기본값이에요." },
      { title: "3. REPEATABLE READ (내 시작 시점 고정)", desc: "내 작업(트랜잭션)을 시작한 순간의 데이터 사진(스냅샷, MVCC)을 계속 바라보기 때문에, 작업 도중 남이 고쳐도 내가 읽는 값은 항상 똑같아요. MySQL(InnoDB)의 기본값이에요." },
      { title: "4. SERIALIZABLE (무조건 한 줄로 세우기)", desc: "동시에 들어와도 한 명씩 순서대로 처리한 것과 똑같은 결과를 보장해요. 가장 안전하지만 모두가 자물쇠(락)가 풀리길 기다려야 해서 서버가 아주 느려져요." },
    ],
    flowNote:
      "원래 표준 규칙에서는 3단계(REPEATABLE READ)에서도 아까 없던 새 줄이 갑자기 나타나는 'Phantom Read(유령 읽기)'가 생길 수 있지만, MySQL(InnoDB)은 스냅샷 기술(MVCC)과 빈틈까지 막아 주는 잠금(갭 락) 덕분에 대부분 막아 줘요. 하지만 두 사람이 동시에 같은 재고를 읽고 덮어쓰는 'Lost Update(수정 증발)'는 격리 수준만으로 못 막는 경우가 많아 별도 잠금이나 원자적 UPDATE를 써야 해요.",
    concepts: [
      { term: "Dirty Read (더티 리드)", desc: "다른 사람이 아직 확정(커밋)하지 않은 수정 중인 값을 읽었다가, 그 사람이 취소(롤백)해 버려 잘못된 데이터로 처리하는 사고예요." },
      { term: "Non-Repeatable Read (반복 읽기 불일치)", desc: "한 작업 안에서 똑같은 행을 두 번 조회했는데, 그사이에 다른 사람이 수정·저장하는 바람에 처음과 나중의 값이 다르게 나오는 현상이에요." },
      { term: "Phantom Read (유령 읽기)", desc: "한 작업 안에서 같은 조건(예: 20세 이상 회원)으로 두 번 조회했는데, 그사이에 다른 사람이 새 회원을 추가해 아까 없던 줄이 갑자기 튀어나오는 현상이에요." },
      { term: "MVCC (다중 버전 동시성 제어)", desc: "데이터의 옛날 버전과 새 버전을 같이 보관해 두는 기술이에요. 덕분에 누군가 데이터를 고치는 동안에도 다른 사람은 기다리지 않고 자기 시작 시점의 버전을 편하게 읽을 수 있어요." },
      { term: "Lost Update (갱신 손실)", desc: "두 사람이 동시에 재고 10개를 읽고 각각 1개씩 빼서 '9개'로 저장해 버리면, 2개가 줄어야 하는데 1개만 줄고 한쪽 변경이 날아가는 문제예요. DB 자물쇠(락)나 'stock = stock - 1' 같은 원자적 쿼리로 막아요." },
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
      "대부분의 서비스는 DB가 정해 둔 기본 격리 수준을 그대로 두고, 재고나 포인트처럼 동시 충돌이 꼭 막아야 하는 곳만 락(잠금)이나 원자적 UPDATE 쿼리로 해결해요.",
      "문제를 쉽게 없애겠다고 격리 수준을 무작정 SERIALIZABLE로 올리는 건 최후의 수단이에요. 서로 자물쇠가 풀리길 기다리다 영원히 멈추는 데드락(교착 상태)과 실패가 급격히 늘어나요.",
      "MySQL의 REPEATABLE READ에서 그냥 SELECT는 내 시작 시점 사진(스냅샷)을 읽지만, 잠금을 거는 SELECT ... FOR UPDATE나 UPDATE는 방금 저장된 최신 값을 기준으로 동작해요. 읽기와 수정이 서로 다른 시점 값을 볼 수 있다는 점을 주의하세요.",
      "트랜잭션을 너무 오래 열어 두면 옛날 버전 사진(undo 로그)을 계속 보관하느라 DB 용량과 성능이 크게 떨어져요.",
    ],
    qa: [
      {
        q: "트랜잭션 격리 수준 4가지와 각 단계에서 생기는 문제를 쉽게 설명해 주세요.",
        a: "낮은 순서대로 READ UNCOMMITTED는 저장도 안 된 남의 데이터를 읽는 Dirty Read가 생깁니다. READ COMMITTED는 그건 막지만 같은 행을 두 번 읽을 때 값이 달라지는 Non-Repeatable Read가 생깁니다. REPEATABLE READ는 시작 시점을 고정해 값 변경은 막지만 조건에 맞는 새 줄이 나타나는 Phantom Read가 생길 수 있습니다. 마지막 SERIALIZABLE은 모든 문제를 막지만 한 줄로 줄 세워 처리하므로 성능이 가장 떨어집니다.",
      },
      {
        q: "MySQL은 기본값이 REPEATABLE READ인데 Phantom Read가 생기나요?",
        a: "대부분 생기지 않습니다. 일반 SELECT는 작업 시작 시점의 스냅샷을 읽기 때문에 중간에 추가된 새 줄이 보이지 않고, 데이터를 잠그며 읽을 때는 해당 데이터뿐 아니라 그 앞뒤 빈틈까지 함께 잠그는 '넥스트 키 락(레코드 락 + 갭 락)'으로 새 줄이 끼어드는 걸 막아 주기 때문입니다. 다만 스냅샷 읽기와 잠금 읽기를 한 트랜잭션에 섞어 쓰면 결과가 달라 보일 수 있습니다.",
      },
    ],
    related: ["낙관적 락과 비관적 락", "전파 속성", "@Transactional 동작 원리"],
  },

  "GC 기본 원리": {
    summary: "GC(Garbage Collection, 가비지 컬렉션)는 프로그램이 new로 만들어 둔 객체(데이터) 중에서 더 이상 아무도 쓰지 않는 것들을 자바(JVM)가 알아서 찾아 메모리를 치워 주는 '자동 청소부'예요. 대부분의 객체는 금방 쓰이고 버려지기 때문에, 새 객체 공간(Young)과 오래된 객체 공간(Old)을 나눠 효율적으로 청소해요.",
    level: "중급",
    tags: ["JVM", "GC", "메모리"],
    updated: "2026-12-10",
    analogy:
      "바쁜 사무실의 청소부를 떠올리면 쉬워요. 청소부는 '누군가 지금 쓰고 있는 물건'과 연결된 것만 남기고 나머지는 전부 버려요. 이때 한 번 쓰고 버릴 일회용 종이컵(새 객체)은 입구 쓰레기통(Young 영역)에 모아 두고 자주 비우고, 오랫동안 계속 쓰는 책상이나 서류함(오래 살아남은 객체)은 큰 창고(Old 영역)로 옮겨서 가끔씩만 대청소를 해요. 다만 청소기가 지나가는 잠깐 동안은 다 같이 발을 멈춰야 하는데, 이게 바로 'Stop-the-World(잠시 멈춤)'예요.",
    why: "평소엔 잘 돌던 서버가 가끔씩 몇 초간 뚝 멈춘다거나, 메모리 사용량이 계속 치솟다가 결국 OutOfMemoryError(메모리 부족 에러)를 내며 서버가 죽는 일은 모두 GC와 관련이 있어요. 자바가 메모리를 알아서 치워 준다고 해서 완전히 신경을 끄면 안 되는 이유예요.",
    flow: [
      { title: "1. 입구(Eden)에 새 객체 쌓기", desc: "코드에서 new로 객체를 만들면 먼저 Young 영역 안의 Eden이라는 입구 공간에 차곡차곡 놓여요. 빈자리 끝에만 바로 올리면 되니까 속도가 아주 빨라요." },
      { title: "2. 소규모 청소 (Minor GC)", desc: "Eden이 꽉 차면 청소가 시작돼요. 진짜 사용 중인 객체(GC Root에서 닿는 객체)만 옆의 Survivor 공간으로 대피시키고, Eden은 통째로 싹 비워 버려요." },
      { title: "3. 살아남은 객체의 승격 (Old 이동)", desc: "Survivor 공간을 오가며 여러 번의 청소를 버틴 오래된 객체는 '이건 계속 쓰는 거구나' 판단해 큰 창고인 Old 영역으로 옮겨요." },
      { title: "4. 대규모 청소 (Major / Full GC)", desc: "Old 영역까지 꽉 차면 창고 전체를 크게 치워야 해요. 치울 게 많아서 시간이 오래 걸리고 프로그램도 길게 멈추므로, 이 대청소가 자주 안 일어나게 하는 게 튜닝의 핵심이에요." },
    ],
    flowNote:
      "GC가 '아직 살아 있다'고 판단하는 기준은 몇 군데서 가리키는지 숫자를 세는 게 아니라, 출발점(GC Root: 현재 실행 중인 메서드의 지역 변수, static 변수, 살아 있는 스레드 등)에서 줄(참조)을 따라갔을 때 닿을 수 있는지(도달 가능성)예요. 그래서 서로끼리만 맞잡고 있는 객체들도 출발점과의 연결만 끊기면 알아서 싹 치워져요.",
    concepts: [
      { term: "GC Root (탐색 출발점)", desc: "지금 당장 살아 있다고 확신할 수 있는 출발점이에요. 실행 중인 스레드, 스택의 지역 변수, static(공용) 변수 등이 해당돼요. 여기서 선을 따라가 닿지 않으면 전부 쓰레기예요." },
      { term: "Mark & Sweep & Compact", desc: "청소 3단계예요. 살아 있는 객체에 스티커를 붙이고(Mark), 스티커 없는 쓰레기를 치운 뒤(Sweep), 중간중간 생긴 빈틈을 없애려 남은 객체를 한쪽으로 가지런히 모아요(Compact)." },
      { term: "Stop-the-World (일시 정지)", desc: "청소부가 메모리 주소를 정리하는 동안 물건이 바뀌면 꼬이니까, 애플리케이션의 모든 작업 스레드를 잠깐 멈추는 현상이에요. 이 시간이 짧을수록 서비스가 쾌적해요." },
      { term: "약한 세대 가설", desc: "'대부분의 객체는 만들어지자마자 금방 쓸모없어진다'는 경험 법칙이에요. 그래서 작은 Young 영역을 자주, 빠르게 털어내는 구조를 만들었어요." },
      { term: "G1 GC / ZGC", desc: "G1은 Java 9부터 기본 청소기로, 큰 메모리를 작은 구역으로 쪼개 목표 시간 안에 효율적으로 치워요. ZGC는 프로그램과 거의 동시에 청소해 멈춤 시간을 0.001초(1ms) 안팎으로 줄여 주는 최신 방식이에요." },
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
      "GC는 '누군가 아직 붙잡고 있는(참조하는) 객체'는 절대 치우지 않아요. 자바에서 메모리 누수가 나는 이유는 대부분 static 리스트나 Map에 데이터를 넣기만 하고 다 쓴 뒤 빼지(remove) 않았기 때문이에요.",
      "코드에서 직접 System.gc()를 부르는 건 금물이에요! 강제로 전체 대청소(Full GC)를 유발해 서비스가 몇 초간 멈출 수 있어요.",
      "도커(Docker) 같은 컨테이너 환경에서는 고정 크기(-Xmx) 대신 -XX:MaxRAMPercentage=75처럼 전체 메모리의 비율로 설정하면 컨테이너 스펙이 바뀔 때 자동으로 맞춰져 편리해요.",
      "대부분의 일반 서비스는 기본 청소기인 G1으로 충분해요. 메모리가 수십 GB로 아주 큰데 멈춤 시간마저 0.001초 이하로 줄여야 한다면 ZGC(Java 21+ 세대별 ZGC)를 고려해 보세요.",
    ],
    qa: [
      {
        q: "GC는 어떤 객체가 쓰레기인지 어떻게 알아내나요?",
        a: "스레드, 지역 변수, static 변수 같은 출발점(GC Root)에서 시작해 객체들이 가리키는 줄(참조)을 끝까지 따라갑니다. 이때 줄이 닿는 객체만 '살아 있음'으로 표시하고, 닿지 않는 나머지를 전부 버립니다. 단순히 몇 번 참조됐는지 숫자를 세는 방식이 아니기 때문에, 자기들끼리 서로를 가리키는 순환 구조라도 출발점에서만 끊어지면 깔끔하게 회수됩니다.",
      },
      {
        q: "메모리를 그냥 하나로 쓰지 않고 왜 굳이 Young 영역과 Old 영역으로 나누나요?",
        a: "프로그램에서 만드는 대부분의 객체는 잠깐 쓰이고 바로 버려진다는 특징(약한 세대 가설) 때문입니다. 금방 버려질 새 객체들을 작은 Young 영역에 모아 두고 자주, 빠르게 털어내면 매번 거대한 전체 메모리를 다 뒤지는 비싼 대청소(Full GC) 횟수를 크게 줄일 수 있습니다.",
      },
      {
        q: "Stop-the-World(일시 정지)란 무엇인가요?",
        a: "GC가 안 쓰는 객체를 치우고 남은 객체를 정리하는 동안, 프로그램이 실행되면서 메모리 상태를 바꾸면 사고가 날 수 있어 모든 애플리케이션 스레드를 잠깐 멈추는 현상입니다. 이 시간 동안은 사용자 요청도 멈추므로, G1이나 ZGC 같은 최신 GC들은 청소 작업을 잘게 쪼개거나 프로그램과 동시에 실행해 멈춤 시간을 최대한 줄입니다.",
      },
    ],
    related: ["Heap과 Stack", "G1과 ZGC", "GC 로그 읽기", "메모리 누수 진단", "주요 JVM 옵션"],
  },

  "HashMap 내부 동작": {
    summary: "HashMap은 이름표(Key)와 내용물(Value)을 짝지어 저장했다가, 이름표만 주면 데이터가 아무리 많아도 거의 한 번 만에(평균 O(1)) 값을 꺼내 주는 자바의 대표 자료구조예요. 내부적으로는 이름표 숫자를 계산해 배열 칸(버킷)에 넣고, 같은 칸에 겹쳐 들어가면 줄줄이 잇거나 나무(트리) 구조로 정리해 빠르게 찾아요.",
    level: "중급",
    tags: ["컬렉션", "자료구조"],
    updated: "2026-12-10",
    analogy:
      "0번부터 15번까지 번호가 붙은 사물함 16칸을 떠올리면 이해가 바로 돼요. 이름표(key)를 특별한 계산기(hashCode)에 넣으면 '3번 사물함'처럼 번호가 바로 나오고, 거기에 짐(value)을 넣어요. 나중에 찾을 때도 똑같은 계산기로 3번을 구해 한 번에 열어 보죠. 만약 우연히 다른 사람도 3번이 나와서 한 사물함에 짐이 두 개 들어가면(해시 충돌), 사물함 안에서 이름표(equals)를 하나씩 대조해 내 짐을 찾아요. 사물함이 너무 꽉 차면 32칸짜리 새 사물함으로 이사해 여유 공간을 만들어요(리사이즈).",
    why: "자바 면접에서 'equals()만 고치고 hashCode()를 안 고치면 왜 안 되나요?', '여러 스레드가 동시에 HashMap을 쓰면 왜 안 되나요?'는 단골 질문이에요. 실제 개발에서도 내가 만든 클래스를 HashMap의 key로 썼다가 방금 넣은 값이 안 찾아지는(null이 나오는) 당황스러운 버그를 자주 겪기 때문에 내부 원리를 꼭 알아야 해요.",
    flow: [
      { title: "1. 이름표를 숫자로 바꾸기 (hash 계산)", desc: "key.hashCode()로 숫자를 뽑은 뒤, 골고루 퍼지게 비트를 한 번 더 섞어 줘요(h ^ (h >>> 16)). 특정 칸에만 몰리는 걸 막기 위해서예요." },
      { title: "2. 사물함 번호 정하기 (버킷 위치)", desc: "계산된 숫자로 몇 번 칸에 넣을지 정해요(hash & (배열 길이 - 1)). 사물함 길이가 항상 2의 거듭제곱(16, 32, 64...)이라 나눗셈보다 훨씬 빠른 비트 연산을 써요." },
      { title: "3. 칸에 넣기 & 겹침 처리 (해시 충돌)", desc: "그 칸이 비어 있으면 바로 넣어요. 이미 다른 값이 있으면 equals()로 같은 이름표인지 확인해, 같으면 값을 덮어쓰고 다르면 뒤로 줄줄이 기차처럼(연결 리스트) 매달아요." },
      { title: "4. 너무 길어지면 나무 구조로 바꾸기 (트리화)", desc: "한 사물함에 8개 넘게 매달리고 전체 칸도 64개 이상이면, 일렬로 찾는 대신 절반씩 빠르게 찾는 '레드-블랙 트리' 구조로 변신시켜 속도를 지켜 줘요." },
      { title: "5. 75% 차면 2배 확장 (리사이즈)", desc: "전체 데이터가 사물함 칸 수의 75%(load factor 0.75)를 넘으면, 칸이 너무 비좁아지기 전에 사물함을 2배로 늘리고 모든 데이터를 새 번호로 다시 배치해요." },
    ],
    flowNote:
      "사물함을 2배로 늘려 이사하는 과정(리사이즈)은 모든 데이터를 새 위치로 옮겨야 해서 꽤 무거운 작업이에요. 처음부터 몇 개쯤 넣을지 대충 안다면 HashMap.newHashMap(예상개수)처럼 넉넉하게 만들어 두면 중간 이사를 피해 더 빨라져요.",
    concepts: [
      { term: "버킷 (Bucket)", desc: "HashMap 내부 배열의 한 칸(사물함 한 칸)을 부르는 이름이에요. 처음 생성하면 기본 16칸으로 시작해요." },
      { term: "해시 충돌 (Collision)", desc: "서로 다른 key인데도 계산 결과가 같아 같은 사물함 번호로 배정되는 현상이에요. 완전히 피할 수 없어서 같은 칸 안에 줄줄이 연결하거나 트리로 정리해 해결해요." },
      { term: "적재율 (load factor, 0.75)", desc: "사물함이 얼마나 차면 2배로 늘릴지 정하는 기준 비율이에요. 기본값 0.75는 메모리 낭비와 충돌 확률 사이에서 가장 균형 잡힌 값이에요." },
      { term: "equals와 hashCode 규칙", desc: "equals()로 '둘은 같은 key다'라고 했으면, 두 객체의 hashCode() 숫자도 반드시 같아야 해요. 이 규칙을 어기면 같은 key인데도 다른 사물함을 열어 보게 돼요." },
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
      "직접 만든 클래스를 HashMap의 key로 쓸 때 equals()를 고쳤다면 hashCode()도 무조건 같이 고쳐 주세요. Java의 record 키워드를 쓰거나 개발 도구(IDE)의 자동 생성 기능을 쓰면 실수를 막을 수 있어요.",
      "HashMap의 key로는 String, Integer, record처럼 한 번 만들면 내부 값이 절대 바뀌지 않는(불변) 객체를 써야 해요. Map에 넣고 나서 key의 값을 바꿔 버리면 hashCode가 달라져 영영 못 꺼내는 유령 데이터가 돼요.",
      "여러 작업(스레드)이 동시에 하나의 HashMap에 값을 넣고 빼면 데이터가 사라지거나 내부 구조가 망가질 수 있어요. 여러 스레드가 함께 써야 할 땐 꼭 ConcurrentHashMap을 쓰세요.",
      "데이터를 넣은 순서를 기억하고 싶으면 LinkedHashMap을, 이름표 순서대로 정렬해서 꺼내고 싶으면 TreeMap을 골라 쓰면 돼요.",
    ],
    qa: [
      {
        q: "HashMap이 값을 저장하고 찾는 원리를 쉽게 설명해 주세요.",
        a: "먼저 key의 hashCode() 값을 섞어서 어느 사물함 칸(버킷)에 들어갈지 정합니다. 그 칸에 다른 데이터가 겹쳐 들어오면(충돌) 줄줄이 연결 리스트로 이어 붙이고 equals()로 진짜 같은 key인지 확인합니다. 한 칸에 8개 넘게 쌓이고 전체 칸도 64개 이상이면 레드-블랙 트리 구조로 바꿔 빠르게 찾도록 유지하며, 전체가 75% 차면 배열을 2배로 늘려 다시 배치합니다.",
      },
      {
        q: "equals()와 hashCode()를 왜 꼭 함께 재정의해야 하나요?",
        a: "HashMap은 값을 찾을 때 먼저 hashCode()로 '몇 번 사물함인지'부터 찾아간 뒤, 그 사물함 안에서 equals()로 같은 key인지 비교하기 때문입니다. equals()만 고치고 hashCode()를 안 고치면, 내용은 똑같은 객체인데도 사물함 번호가 다르게 계산되어 다른 칸을 뒤지게 되므로 값을 찾을 수 없게 됩니다.",
      },
      {
        q: "HashMap 대신 ConcurrentHashMap은 언제, 왜 쓰나요?",
        a: "일반 HashMap은 동시 접근을 막아 주지 않아 여러 스레드가 동시에 수정하면 값이 유실될 수 있습니다. ConcurrentHashMap은 전체를 다 잠그지 않고 데이터가 들어갈 특정 사물함 칸(버킷)만 짧게 잠그며(값이 안 바뀌었을 때만 수정하는 CAS 기법과 synchronized 활용), 읽을 때는 잠금 없이 처리해서 여러 스레드가 동시에 써도 안전하고 속도도 아주 빠릅니다. 단, null은 key나 value로 넣을 수 없습니다.",
      },
    ],
    related: ["equals와 hashCode", "List·Set·Map 비교", "ConcurrentHashMap", "불변 객체"],
  },
};
