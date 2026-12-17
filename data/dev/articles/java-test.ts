import type { Article } from "../types";

/** Java 탭: 테스트와 품질 */
export const JAVA_TEST_ARTICLES: Record<string, Article> = {
  "JUnit 5": {
    summary: "JUnit 5는 내가 짠 Java 코드가 제대로 동작하는지 자동으로 검사해 주는 기본 도구예요. '이런 재료를 넣으면(given) → 이 기능을 실행했을 때(when) → 이런 결과가 나와야 한다(then)' 순서로 테스트를 적어 두면, 버튼 한 번으로 수백 개의 검사를 순식간에 돌릴 수 있어요.",
    level: "기초",
    tags: ["테스트", "JUnit"],
    updated: "2026-12-10",
    analogy:
      "자동차 공장의 출고 전 자동 점검표와 같아요. 사람이 매번 차에 타서 브레이크를 밟아 보는 대신, '시속 60km에서 브레이크를 밟으면 40m 안에 멈춰야 한다' 같은 점검 항목을 기계에 등록해 두는 거죠. 부품을 하나 고칠 때마다 이 점검표 전체를 자동으로 돌려서 다른 곳이 망가지지 않았는지 바로 확인할 수 있어요.",
    why: "테스트가 없으면 코드를 조금만 고쳐도 프로그램을 직접 켜서 일일이 버튼을 눌러 확인해야 해요. 확인해야 할 화면이 수십 개가 되면 결국 '건드렸다가 어디가 고장 날지 몰라서' 코드를 고치기 두려워집니다. 자동 테스트를 만들어 두면 마음 놓고 코드를 다듬을 수 있고, 나중에 다른 사람이 봐도 '이 기능이 원래 이렇게 동작하는구나' 하고 바로 이해하는 설명서 역할까지 해 줘요.",
    flow: [
      { title: "1. 상황 준비 (given)", desc: "테스트에 필요한 데이터와 초기 상태를 준비해요. (예: 10,000원짜리 주문 하나 만들기)" },
      { title: "2. 기능 실행 (when)", desc: "검사하고 싶은 기능을 딱 한 번 실행해요. (예: 주문 취소 기능 호출하기)" },
      { title: "3. 결과 확인 (then)", desc: "기대한 결과나 에러가 정확히 나왔는지 확인해요. (예: 주문 상태가 '취소됨'으로 바뀌었는지 확인)" },
      { title: "4. 서로 따로 실행", desc: "각 테스트는 앞 테스트의 영향을 받지 않고 매번 깨끗한 새 상태에서 따로 실행돼요." },
    ],
    flowNote:
      "JUnit은 테스트 메서드를 하나 실행할 때마다 테스트 클래스를 매번 새로 만들어서 실행해요. 덕분에 A 테스트에서 바꾼 값이 B 테스트에 섞이지 않아요. 다만 static(모든 곳에서 공유되는 변수)이나 실제 DB(데이터베이스)처럼 바깥에 공유되는 데이터만 테스트끼리 겹치지 않게 조심하면 돼요.",
    concepts: [
      { term: "@Test / @DisplayName", desc: "'이 메서드가 테스트다'라고 표시하는 이름표(@Test)와, 테스트 결과 화면에 보기 쉬운 한글 제목을 달아 주는 기능(@DisplayName)이에요. 메서드 이름 자체를 한글로 써도 돼요." },
      { term: "@BeforeEach / @AfterEach", desc: "각 테스트가 시작하기 전(@BeforeEach)에 공통으로 준비할 것(예: 장바구니 비우기)과 끝난 뒤(@AfterEach)에 정리할 것을 적어 두는 곳이에요." },
      { term: "@ParameterizedTest", desc: "입력값만 바꿔서 똑같은 테스트를 여러 번 돌리고 싶을 때 써요. 10,000원, 29,999원, 30,000원처럼 여러 값을 표(@CsvSource)나 목록(@ValueSource)으로 넣어 한 번에 검사할 수 있어요." },
      { term: "@Nested", desc: "비슷한 상황의 테스트들을 폴더처럼 안으로 묶어 정리할 때 써요. '쿠폰을 적용하면 → 할인된다 / 최소 금액 미만이면 에러 난다'처럼 계층 구조로 읽기 쉬워져요." },
      { term: "AssertJ", desc: "결과를 확인하는 코드를 영어 문장처럼 읽기 쉽게 써 주는 도구예요. assertThat(내 결과).isEqualTo(기대하는 값)처럼 쓰며 Spring Boot에 기본으로 들어 있어요." },
    ],
    code: [
      {
        file: "OrderTest.java",
        lang: "JUnit 5 + AssertJ",
        code: `class OrderTest {

    @Test
    @DisplayName("배송 전 주문은 취소할 수 있다")
    void cancel_before_shipping() {
        // given
        Order order = Order.create(1L, 10_000);
        // when
        order.cancel();
        // then
        assertThat(order.getStatus()).isEqualTo(OrderStatus.CANCELED);
    }

    @Test
    void 배송_후에는_취소할_수_없다() {
        Order order = Order.create(1L, 10_000);
        order.ship();

        assertThatThrownBy(order::cancel)
            .isInstanceOf(IllegalStateException.class)
            .hasMessageContaining("배송 후 취소 불가");
    }

    @ParameterizedTest(name = "{0}원 주문 → 배송비 {1}원")
    @CsvSource({ "10000, 3000", "29999, 3000", "30000, 0", "100000, 0" })
    void 배송비_계산(long amount, long expectedFee) {
        assertThat(ShippingFee.of(amount)).isEqualTo(expectedFee);
    }

    @Nested
    class 쿠폰을_적용하면 {
        @Test void 할인_금액만큼_줄어든다() { /* ... */ }
        @Test void 최소_주문_금액_미만이면_예외() { /* ... */ }
    }
}`,
      },
    ],
    points: [
      "테스트 이름은 '무엇을 하면 어떻게 된다'처럼 한 문장으로 적으세요. 테스트가 빨간불로 실패했을 때 코드를 안 열어보고 이름만 봐도 뭐가 고장 났는지 바로 알 수 있어요.",
      "테스트 하나에는 기능 하나만 확인하세요. 한 테스트 안에서 실행(when)을 여러 번 하면 나중에 실패했을 때 어느 단계가 문제인지 헷갈려요.",
      "기준이 되는 경계 숫자(0원, 최댓값, 무료배송 기준 바로 앞뒤인 29,999원과 30,000원 등)를 @ParameterizedTest로 빠짐없이 챙겨 보세요.",
      "핵심 계산이나 비즈니스 규칙을 Spring 기능과 분리해 순수 Java 코드로 두면, 서버를 켜지 않고도 1초 만에 빠른 단위 테스트로 대부분을 검증할 수 있어요.",
    ],
    qa: [
      {
        q: "좋은 단위 테스트란 어떤 걸 말하나요?",
        a: "쉽게 말해 '빠르고(Fast), 서로 방해하지 않으며(Independent), 언제 돌려도 결과가 똑같고(Repeatable), 스스로 성공·실패를 판단하며(Self-validating), 제때 작성된(Timely)' 테스트예요(줄여서 FIRST 원칙이라고 불러요). 또 코드 내부가 어떻게 짜였는지가 아니라 '원하는 결과가 나오는지'를 검사해야 나중에 내부 코드를 깔끔하게 정리해도 테스트가 괜히 깨지지 않아요.",
      },
    ],
    related: ["Mockito", "Spring 테스트 슬라이스", "리팩터링 기법"],
  },

  "Mockito": {
    summary: "Mockito는 테스트할 때 진짜 카드 결제나 이메일 발송처럼 느리거나 돈이 드는 부품 대신 '가짜 부품(Mock, 목)'을 끼워 넣어 테스트하게 해 주는 도구예요. 가짜 부품에게 '이 요청이 오면 성공했다고 대답해'라고 시키고(stub), 실제로 그 부품이 호출됐는지 확인(verify)할 수 있어요.",
    level: "중급",
    tags: ["테스트", "Mockito"],
    updated: "2026-12-10",
    analogy:
      "영화 촬영장의 스턴트 대역 배우예요. 위험하거나 비용이 많이 드는 폭발 장면(외부 결제 API 호출)에 진짜 배우 대신 대역(가짜 객체)을 세우고, '여기서 넘어지는 연기를 해 줘'라고 대본(stub)을 미리 주는 거죠. 촬영이 끝나면 '신호에 맞춰 진짜 한 번 넘어졌는지' 확인(verify)합니다.",
    why: "주문 기능을 테스트할 때마다 실제로 카드사에 결제 요청을 보내거나 손님에게 진짜 메일을 보낼 수는 없어요. 또 '결제 서버가 5초 동안 응답이 없을 때' 같은 에러 상황은 진짜 서버로는 마음대로 만들어 내기 어렵죠. 가짜 부품을 쓰면 외부 연결 없이 빠르게 성공·실패·시간 초과 상황을 모두 시험해 볼 수 있어요. 단, 너무 아무거나 가짜로 만들면 코드 내부 구조에만 묶인 깨지기 쉬운 테스트가 되니 꼭 필요한 경계에만 써야 해요.",
    flow: [
      { title: "1. 가짜 부품 만들기 (Mock)", desc: "@Mock 표시나 mock(...)으로 가짜 객체를 만들어요. 따로 시키지 않으면 메서드를 불러도 기본값(null, 0, 빈 리스트)만 조용히 돌려줘요." },
      { title: "2. 대본 정하기 (Stub)", desc: "given(...).willReturn(...)으로 '누가 이 함수를 부르면 이 값을 돌려주거나, 이 에러를 던져라'라고 대본을 짜 줘요." },
      { title: "3. 끼워 넣고 실행", desc: "@InjectMocks나 생성자를 통해 가짜 부품들을 내가 테스트할 대상에 끼워 넣고 기능을 실행해요." },
      { title: "4. 호출 여부 확인 (Verify)", desc: "then(...).should()를 써서 '메일 발송이나 이벤트 발행 함수가 실제로 불렸는지, 정확한 값으로 불렸는지' 확인해요." },
    ],
    flowNote:
      "기능을 실행한 뒤 결과값이나 상태 변화를 확인할 수 있으면 assertThat으로 확인하는 게 가장 좋아요. 이메일 발송이나 이벤트 발행처럼 돌려받는 값 없이 바깥에 신호만 보내는 동작일 때만 '호출됐는지(verify)'를 확인하세요. 내부의 자잘한 함수 호출까지 전부 verify로 묶어 두면, 나중에 코드 순서만 조금 바꿔도 테스트가 다 깨져서 고치기 힘들어져요.",
    concepts: [
      { term: "Mock (목, 가짜 객체)", desc: "모든 메서드가 가짜로 비어 있는 객체예요. 우리가 대본(stub)을 적어 준 메서드만 원하는 값을 돌려줘요." },
      { term: "Spy (스파이, 반쪽짜리 가짜)", desc: "원래 진짜 객체를 쓰면서 딱 몇 개 기능만 가짜로 덮어쓸 때 써요. 하지만 이걸 자주 써야 한다면 코드 구조가 너무 복잡하게 얽혀 있다는 신호일 수 있어요." },
      { term: "ArgumentCaptor (인자 포획기)", desc: "가짜 객체에 어떤 값이 넘어갔는지 중간에 낚아채서 '거래 번호가 제대로 들어갔나?'처럼 속 내용을 자세히 검사할 때 써요." },
      { term: "BDDMockito", desc: "given(준비) → willReturn(대본) → then/should(확인)처럼 given-when-then 흐름에 맞춰 이야기를 읽듯 테스트를 쓸 수 있게 해 주는 API예요." },
      { term: "@MockitoBean", desc: "Spring을 띄워서 테스트할 때, Spring이 관리하는 진짜 부품(빈) 하나만 가짜로 바꿔치기할 때 써요(Spring Boot 3.4부터 예전 @MockBean 대신 사용)." },
    ],
    code: [
      {
        file: "OrderServiceTest.java",
        lang: "JUnit 5 + Mockito",
        code: `@ExtendWith(MockitoExtension.class)
class OrderServiceTest {
    @Mock OrderRepository orderRepository;
    @Mock PaymentClient paymentClient;
    @Mock ApplicationEventPublisher events;
    @InjectMocks OrderService orderService;

    @Test
    void 결제_승인되면_주문이_완료되고_이벤트가_발행된다() {
        Order order = Order.create(1L, 10_000);
        given(orderRepository.findById(1L)).willReturn(Optional.of(order));
        given(paymentClient.approve(any())).willReturn(new PaymentResult("tx-1", true));

        orderService.pay(1L);

        assertThat(order.getStatus()).isEqualTo(OrderStatus.PAID);          // 상태 검증
        ArgumentCaptor<OrderPaid> captor = ArgumentCaptor.forClass(OrderPaid.class);
        then(events).should().publishEvent(captor.capture());              // 행위 검증
        assertThat(captor.getValue().txId()).isEqualTo("tx-1");
    }

    @Test
    void 결제_타임아웃이면_주문은_결제대기로_남는다() {
        given(orderRepository.findById(1L)).willReturn(Optional.of(Order.create(1L, 10_000)));
        given(paymentClient.approve(any())).willThrow(new ResourceAccessException("timeout"));

        assertThatThrownBy(() -> orderService.pay(1L)).isInstanceOf(PaymentUnavailableException.class);
        then(events).shouldHaveNoInteractions();
    }
}`,
      },
    ],
    points: [
      "가짜 객체는 외부 API(결제, 문자), 메일 발송, 현재 시간처럼 우리가 통제하기 어려운 '시스템 바깥 경계'에만 쓰세요. 우리가 직접 만든 핵심 객체까지 가짜로 만들면 아무것도 검사하지 못하는 껍데기 테스트가 돼요.",
      "대본(stub)을 짜 놓았는데 테스트에서 한 번도 안 불리면 Mockito가 '불필요한 대본이 있다(strict stubs)'고 경고를 띄워 줘요. 쓸데없는 코드를 줄이도록 도와주는 기능이니 경고를 무시하지 말고 지워 주세요.",
      "DB 조회(Repository)는 가짜로 속이기보다 실제 DB(또는 @DataJpaTest, Testcontainers)로 테스트하는 편이 SQL 쿼리 오류까지 잡아낼 수 있어 훨씬 안전해요.",
      "Spring Boot 3.4부터는 옛날 @MockBean이 지원 중단 예정(deprecated)이므로 새로운 @MockitoBean을 쓰세요.",
    ],
    qa: [
      {
        q: "Mock(목)과 Stub(스텁)은 같은 건가요, 다른 건가요?",
        a: "목적에 차이가 있어요. 스텁(Stub)은 '이 입력이 들어오면 이 결과를 돌려줘'라고 가짜 응답을 미리 준비해 상태 확인을 돕는 역할이고, 목(Mock)은 거기에 더해 '이 함수가 몇 번, 어떤 값으로 불렸는지' 상호작용을 검증하는 데 초점을 둡니다. Mockito의 mock 객체는 두 가지를 다 할 수 있어서, given으로 스텁을 만들고 then/should(또는 verify)로 호출 여부를 확인합니다.",
      },
    ],
    related: ["JUnit 5", "Spring 테스트 슬라이스", "Testcontainers"],
  },

  "Spring 테스트 슬라이스": {
    summary: "테스트 슬라이스(Slice, 조각)는 프로그램 전체를 다 켜지 않고 내가 확인하고 싶은 부분(웹 요청 처리만, 혹은 DB 저장 부분만)만 떼어내어 빠르게 테스트하는 Spring 기능이에요. 요청 창구만 볼 때는 @WebMvcTest, DB 부분만 볼 때는 @DataJpaTest, 진짜 전체를 합쳐 볼 때는 @SpringBootTest를 써요.",
    level: "중급",
    tags: ["테스트", "Spring Boot"],
    updated: "2026-12-10",
    analogy:
      "자동차를 점검할 때 매번 완성차를 도로에 끌고 나가 시운전(@SpringBootTest)할 필요는 없어요. 엔진만 작업대에 올려 돌려 보고(@DataJpaTest), 운전석 계기판 버튼만 전기를 연결해 확인(@WebMvcTest)하면 훨씬 빠르고 어디가 고장 났는지 단번에 찾을 수 있죠.",
    why: "모든 테스트에 @SpringBootTest를 붙이면 테스트를 돌릴 때마다 서버의 모든 부품(보안, DB, 메일, 웹 설정 등)을 전부 켜느라 시간이 오래 걸려요. 게다가 테스트가 실패해도 어느 층에서 문제가 생겼는지 찾기가 어렵죠. 슬라이스 테스트를 쓰면 필요한 층만 몇 배 빠르게 켜서 내 코드가 맞는지 깔끔하게 확인할 수 있어요.",
    flow: [
      { title: "@WebMvcTest (웹 창구 전용)", desc: "URL 요청을 받고 JSON으로 응답하는 Controller와 필터, 에러 처리(@ControllerAdvice) 주변만 켜요. 실제 Service는 @MockitoBean(가짜)으로 대신 넣고, MockMvc로 가짜 HTTP 요청을 보내 봅니다." },
      { title: "@DataJpaTest (DB 저장 전용)", desc: "DB 테이블(Entity)과 조회 코드(Repository), JPA 설정만 켜요. 테스트가 하나 끝날 때마다 저장했던 데이터를 자동으로 되돌려(롤백) 다음 테스트에 영향이 없게 해요." },
      { title: "@JsonTest / @RestClientTest", desc: "객체가 JSON 글자로 잘 바뀌는지(@JsonTest), 외부 서버에 HTTP 요청을 잘 보내는지(@RestClientTest)만 따로 검사할 때 써요." },
      { title: "@SpringBootTest (전체 통합)", desc: "프로그램의 모든 부품을 실제로 다 켜서 여러 계층이 제대로 맞물려 돌아가는지 최종 확인할 때만 소수로 작성해요." },
    ],
    flowNote:
      "Spring은 똑같은 설정으로 테스트를 여러 번 돌리면 방금 켜 둔 테스트 환경(컨텍스트)을 메모리에 저장(캐시)해 두고 재사용해요. 반대로 테스트 파일마다 @MockitoBean 구성을 조금씩 다르게 바꾸거나 프로파일이 다르면 환경을 매번 새로 켜느라 시간이 오래 걸려요. 통합 테스트용 공통 부모 클래스를 만들어 설정을 통일하면 테스트 속도가 훨씬 빨라져요.",
    concepts: [
      { term: "MockMvc", desc: "실제로 웹 서버를 띄우지 않고도 'POST /api/orders 주소로 이 JSON을 보냈을 때 400 에러가 나나?'처럼 웹 요청·응답을 흉내 내어 검사하는 도구예요." },
      { term: "@DataJpaTest 자동 롤백", desc: "DB에 테스트 데이터를 넣어도 테스트가 끝나면 자동으로 취소(롤백)돼서 DB에 쓰레기 데이터가 남지 않아요." },
      { term: "@AutoConfigureTestDatabase", desc: "@DataJpaTest는 기본적으로 메모리 안의 임시 DB(H2)를 써요. 진짜 MySQL 같은 DB(Testcontainers)를 쓰고 싶으면 replace = NONE 옵션을 줘야 해요." },
      { term: "컨텍스트 캐싱", desc: "Spring이 같은 설정을 쓰는 테스트끼리는 앱 환경을 한 번만 켜고 공유해서 테스트 속도를 높여 주는 기능이에요. 설정 차이를 줄이는 게 속도의 핵심이에요." },
    ],
    code: [
      {
        file: "OrderControllerTest.java",
        lang: "Spring Boot 3.4",
        code: `@WebMvcTest(OrderController.class)
class OrderControllerTest {
    @Autowired MockMvc mvc;
    @MockitoBean OrderService orderService;

    @Test
    void 수량이_0이면_400() throws Exception {
        mvc.perform(post("/api/orders").contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"productId": 1, "quantity": 0}
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.code").value("COMMON_001"))
            .andExpect(jsonPath("$.errors[0].field").value("quantity"));
    }
}`,
      },
      {
        file: "OrderRepositoryTest.java",
        lang: "Spring Boot 3.4",
        code: `@DataJpaTest
class OrderRepositoryTest {
    @Autowired OrderRepository orderRepository;
    @Autowired TestEntityManager em;

    @Test
    void 페치_조인으로_회원까지_한번에_조회한다() {
        Member m = em.persist(new Member("윤규"));
        em.persist(Order.create(m, 10_000));
        em.flush(); em.clear();                              // 1차 캐시 비우고 실제 쿼리 확인

        List<Order> orders = orderRepository.findAllWithMember();

        assertThat(orders).hasSize(1);
        assertThat(Hibernate.isInitialized(orders.get(0).getMember())).isTrue();   // 프록시 아님
    }
}`,
      },
    ],
    points: [
      "테스트 피라미드 비율을 기억하세요. 순수 Java 단위 테스트를 가장 많이, 슬라이스 테스트를 중간만큼, 무거운 전체 통합 테스트(@SpringBootTest)는 꼭 필요한 핵심 흐름에만 가장 적게 두는 게 좋아요.",
      "리포지토리 테스트에서는 데이터를 저장한 뒤 em.flush(); em.clear();로 임시 메모리(1차 캐시)를 비워 줘야 실제로 DB에 SQL이 날아가는지 제대로 확인할 수 있어요.",
      "@DataJpaTest가 기본으로 쓰는 H2 임시 DB는 실제 운영 DB(MySQL, PostgreSQL)와 문법·동작이 달라요. 실제 DB와 똑같이 검사하려면 Testcontainers를 함께 쓰세요.",
      "@SpringBootTest에 @Transactional을 붙이면 테스트가 끝날 때 무조건 취소(롤백)되기 때문에, 'DB 저장이 완전히 끝난 뒤(AFTER_COMMIT)에 실행되는 이벤트 기능'은 검증하지 못한다는 점을 기억하세요.",
    ],
    qa: [
      {
        q: "@SpringBootTest와 @WebMvcTest는 언제 골라 쓰나요?",
        a: "@WebMvcTest는 '잘못된 입력값이 왔을 때 400 에러를 잘 돌려주나?'처럼 웹 요청과 응답 처리(Controller)만 빠르게 확인하고 싶을 때 써요. 서비스 로직은 가짜(@MockitoBean)로 대체하니까 속도가 아주 빠르고 실패 원인을 좁히기 쉽죠. 반면 @SpringBootTest는 컨트롤러부터 서비스, DB까지 모든 부품이 실제로 연결되어 한 번에 잘 동작하는지 최종 점검할 때 씁니다.",
      },
    ],
    related: ["JUnit 5", "Mockito", "Testcontainers", "요청 검증"],
  },

  "Testcontainers": {
    summary: "Testcontainers는 테스트를 실행할 때 Docker(도커, 가상 컨테이너 도구)를 이용해 진짜 MySQL, PostgreSQL, Redis, Kafka 같은 프로그램을 잠깐 자동으로 띄워 주는 도구예요. 테스트용 가짜 DB(H2) 대신 실제 서비스와 똑같은 DB로 검사해서 '내 컴퓨터 테스트는 통과했는데 실제 서버에서 에러 나는' 사고를 막아 줘요.",
    level: "중급",
    tags: ["테스트", "Docker"],
    updated: "2026-12-10",
    analogy:
      "운전면허 실기 시험을 진짜 도로와 똑같은 차로 보는 것과 같아요. 모형 차(H2 임시 DB)로 아무리 연습해도 실제 차(MySQL)를 몰면 감각이 달라 당황하게 되죠. Testcontainers는 시험을 볼 때마다 진짜 차를 잠깐 빌려 왔다가, 시험이 끝나면 깨끗하게 반납(컨테이너 자동 삭제)해 줍니다.",
    why: "보통 테스트에서 많이 쓰는 H2 임시 DB는 편리하지만 실제 MySQL이나 PostgreSQL과 전용 SQL 문법, JSON 컬럼, 데이터 잠금(Lock) 방식, 대소문자 구분이 달라요. 그래서 H2 테스트는 통과했는데 실제 운영 서버에서는 에러가 나곤 합니다. Testcontainers를 쓰면 내 컴퓨터에 DB를 따로 설치하지 않아도, 어느 개발자 컴퓨터나 자동 배포 서버(CI)에서나 똑같은 환경으로 안전하게 테스트할 수 있어요.",
    flow: [
      { title: "1. 필요한 DB 적어 두기", desc: "테스트 설정 파일에 'MySQL 8.4 버전 컨테이너를 쓰겠다'고 선언해 둬요." },
      { title: "2. 테스트 시 자동 실행", desc: "테스트를 돌리면 Docker가 이미지를 내려받아 진짜 DB를 잠깐 띄워 줘요(처음 한 번만 다운로드하고 다음부턴 빨라요)." },
      { title: "3. 주소·비밀번호 자동 연결", desc: "@ServiceConnection을 붙이면 방금 뜬 DB의 주소, 아이디, 비밀번호를 Spring 설정(spring.datasource)에 자동으로 꽂아 줘요." },
      { title: "4. 끝나면 자동 정리", desc: "테스트가 모두 끝나면 띄웠던 DB 컨테이너를 알아서 깨끗이 지워 줘요." },
    ],
    flowNote:
      "진짜 DB 프로그램을 하나 켜는 작업이라 시작하는 데 몇 초 정도 걸려요. 테스트 클래스마다 DB를 새로 띄우면 느려지므로, 컨테이너를 static(공유 변수)으로 한 번만 띄워 여러 테스트 클래스가 같이 쓰고 Spring 테스트 컨텍스트 캐싱과 함께 활용하면 전체 테스트 시간을 크게 아낄 수 있어요.",
    concepts: [
      { term: "@ServiceConnection", desc: "Spring Boot 3.1부터 생긴 편리한 기능이에요. 컨테이너가 뜰 때마다 바뀌는 DB 접속 주소와 비밀번호를 Spring 설정에 자동으로 연결해 줘요." },
      { term: "@Testcontainers / @Container", desc: "JUnit이 테스트를 시작하고 끝낼 때 맞춰서 Docker 컨테이너를 자동으로 켜고 꺼 주는 이름표예요." },
      { term: "재사용 컨테이너 (Reuse)", desc: "testcontainers.reuse.enable=true 설정으로 내 컴퓨터에서 개발할 때 매번 DB를 껐다 켜지 않고 한 번 띄운 컨테이너를 재사용해 기다리는 시간을 줄여 줘요." },
      { term: "로컬 개발 DB로도 활용", desc: "Spring Boot의 TestApplication(SpringApplication.from) 기능을 이용하면 테스트할 때뿐만 아니라 내가 직접 앱을 실행해 개발할 때도 이 컨테이너 DB를 그대로 쓸 수 있어요." },
    ],
    code: [
      {
        file: "TestcontainersConfig.java",
        lang: "Spring Boot 3.4",
        code: `// build.gradle.kts
// testImplementation("org.springframework.boot:spring-boot-testcontainers")
// testImplementation("org.testcontainers:junit-jupiter")
// testImplementation("org.testcontainers:mysql")

@TestConfiguration(proxyBeanMethods = false)
public class TestcontainersConfig {
    @Bean
    @ServiceConnection                                    // spring.datasource.* 자동 설정
    MySQLContainer<?> mysql() {
        return new MySQLContainer<>("mysql:8.4").withReuse(true);
    }

    @Bean
    @ServiceConnection(name = "redis")
    GenericContainer<?> redis() {
        return new GenericContainer<>("redis:7.4").withExposedPorts(6379);
    }
}

@DataJpaTest
@AutoConfigureTestDatabase(replace = AutoConfigureTestDatabase.Replace.NONE)   // H2로 바꾸지 않기
@Import(TestcontainersConfig.class)
class StockRepositoryTest {
    @Autowired StockRepository repository;

    @Test
    void 비관적_락_쿼리가_MySQL에서_동작한다() {
        repository.save(new Stock(1L, 10));
        assertThat(repository.findForUpdate(1L)).isPresent();   // SELECT ... FOR UPDATE
    }
}`,
      },
    ],
    points: [
      "DB 조회나 통합 테스트는 실제 서비스에서 쓰는 DB 종류·버전과 똑같이 맞춰 돌리세요. 버전을 'mysql:8.4'처럼 이미지 태그로 딱 정해 두면 환경 차이로 인한 버그를 막을 수 있어요.",
      "Testcontainers를 돌리려면 테스트가 실행되는 곳에 Docker가 설치되어 있어야 해요. GitHub Actions 같은 자동 배포 환경(ubuntu 러너)에는 이미 들어 있어 바로 쓸 수 있어요.",
      "테스트끼리 데이터가 섞이지 않게 하려면 컨테이너를 매번 껐다 켜는 대신, 테스트가 끝날 때 롤백(@Transactional)하거나 테스트 시작 전에 테이블 데이터만 비우는(TRUNCATE) 게 훨씬 빨라요.",
      "MySQL뿐만 아니라 Redis, Kafka, Elasticsearch, AWS 연습용 도구(LocalStack) 등 거의 모든 인프라 부품을 똑같은 방식으로 띄워 테스트할 수 있어요.",
    ],
    qa: [
      {
        q: "가볍고 빠른 H2 임시 DB 대신 굳이 Testcontainers를 쓰는 이유가 뭔가요?",
        a: "H2는 흉내만 내는 임시 DB라서 실제 운영 DB(MySQL, PostgreSQL 등)와 SQL 문법, 함수, 동시성 잠금(Lock)과 트랜잭션 동작, 데이터 타입 처리가 달라요. 그래서 H2 테스트는 통과했는데 막상 운영 서버에 올리면 에러가 날 수 있죠. Testcontainers는 Docker로 운영과 똑같은 진짜 DB를 잠깐 띄워 검증해 주기 때문에 훨씬 안심할 수 있고, 팀원마다 각자 DB를 설치할 필요 없이 로컬과 CI(자동 테스트 환경)에서 같은 환경을 재현합니다.",
      },
    ],
    related: ["Spring 테스트 슬라이스", "Mockito", "JUnit 5"],
  },

  "리팩터링 기법": {
    summary: "리팩터링(Refactoring)은 프로그램이 하는 일(결과)은 똑같이 유지하면서, 복잡하고 지저분한 코드를 남이 읽고 고치기 쉽게 깔끔히 정리하는 작업이에요. 먼저 테스트로 '기능이 망가지지 않게' 안전망을 쳐 둔 뒤, 긴 함수를 쪼개고 이름을 고치며 조건문을 다듬는 작은 정리를 조금씩 반복하는 게 핵심이에요.",
    level: "중급",
    tags: ["품질", "설계"],
    updated: "2026-12-10",
    analogy:
      "집을 새로 짓거나 이사를 가지 않고 '방 정리'를 하는 것과 같아요. 안에 들어 있는 물건의 용도(프로그램 기능)는 그대로인데, 서랍마다 이름표를 붙이고(이름 바꾸기), 뒤섞인 물건들을 종류별 수납함에 나누어 담고(메서드·클래스 분리), 자주 쓰는 물건을 손 닿는 곳에 두는 작업이죠. 한 번에 방을 다 뒤엎으면 물건을 잃어버리기 쉬우니 한 구역씩 차근차근 정리합니다.",
    why: "기능을 급하게 계속 붙이다 보면 메서드 하나가 수백 줄이 되고, 똑같은 if-else 조건문이 여기저기 복사되어 결국 누구도 건드리기 싫은 코드가 돼요. 새 기능을 하나 넣으려 해도 여기저기 터지기 일쑤죠. 틈틈이 코드를 정리해 두면 나중에 기능을 추가하거나 버그를 고치는 속도가 훨씬 빨라져요.",
    flow: [
      { title: "1. 안전망부터 치기", desc: "바꿀 코드의 현재 동작이 깨지지 않도록 테스트로 먼저 고정해 둬요. 테스트가 없다면 지금 동작을 확인하는 테스트부터 작성해요." },
      { title: "2. 지저분한 곳(코드 냄새) 찾기", desc: "너무 긴 메서드, 여기저기 복붙된 중복 코드, 끝없이 늘어나는 매개변수, 거대한 클래스, 남의 데이터만 꺼내 쓰는 메서드 등을 찾아내요." },
      { title: "3. 한 번에 조금씩 고치기", desc: "함수 하나 빼기, 이름 하나 바꾸기처럼 아주 작은 단계를 하나씩 적용하고 매번 테스트를 돌려 깨진 곳이 없는지 확인해요. 기능 변경과 섞지 않아요." },
      { title: "4. 정리 기록과 기능 기록 분리", desc: "코드 정리(리팩터링)한 커밋과 새 기능을 넣은 커밋을 따로 나누어 저장하면, 나중에 동료가 리뷰하거나 되돌릴 때 훨씬 편해요." },
    ],
    flowNote:
      "코드를 정리할 때는 손으로 일일이 복사·붙여넣기하지 말고 IntelliJ 같은 개발 도구(IDE)의 자동 리팩터링(Rename, Extract Method, Inline, Move)을 적극 쓰세요. 이름 바꾸기(Shift+F6)나 메서드로 뽑아내기(Ctrl/Cmd+Alt+M) 단축키를 익혀 두면 연결된 모든 곳을 실수 없이 순식간에 바꿔 줘요.",
    concepts: [
      { term: "메서드 추출 (Extract Method)", desc: "길게 늘어선 코드 덩어리를 기능 단위로 잘라내어 의미 있는 이름의 메서드로 빼내는 거예요. '이 코드는 뭘 하는 거지?' 하고 주석을 달고 싶어지는 곳이 딱 뽑아낼 자리예요." },
      { term: "조건부 로직을 다형성으로", desc: "회원 등급(VIP, GOLD)마다 switch나 if-else로 나누던 계산을 각 등급(enum이나 구현 클래스)이 스스로 계산을 책임지도록 나누는 기법이에요." },
      { term: "매개변수 객체 도입", desc: "항상 세트로 같이 넘기는 값들(예: 등급과 쿠폰)이 많으면 하나의 묶음(record나 클래스)으로 감싸서 함수 인자를 단순하게 만들어요." },
      { term: "가드 절 (Guard Clause)", desc: "안 되는 조건이나 예외 상황을 함수 맨 앞에서 먼저 검사해 바로 끝내버려서(return), 본문 코드가 if 문 안으로 깊게 들어가지 않게 펴 주는 기법이에요." },
      { term: "보이스카우트 규칙", desc: "'캠핑장을 떠날 때는 처음 왔을 때보다 조금이라도 더 깨끗하게 치우고 떠난다'는 말처럼, 코드를 볼 때마다 처음 봤을 때보다 조금이라도 읽기 좋게 다듬고 떠나는 습관이에요." },
    ],
    code: [
      {
        file: "Before.java",
        lang: "Java 21",
        code: `// ❌ 리팩터링 전: 긴 메서드, 매직 넘버, 타입별 분기
public long calc(Order o, String grade, boolean coupon, long couponAmt) {
    long total = 0;
    for (OrderLine l : o.getLines()) total += l.getPrice() * l.getQty();
    if (grade.equals("VIP")) total = total * 90 / 100;
    else if (grade.equals("GOLD")) total = total * 95 / 100;
    if (coupon && total >= 20000) total -= couponAmt;
    if (total < 30000) total += 3000;
    return total;
}`,
      },
      {
        file: "After.java",
        lang: "Java 21",
        code: `// ✅ 리팩터링 후: 의미 있는 이름, 책임 분리, 다형성
public record Discount(Grade grade, Optional<Coupon> coupon) {}

public long calc(Order order, Discount discount) {
    long subtotal = order.subtotal();                                // 메서드 추출 + 책임 이동
    long afterGrade = discount.grade().apply(subtotal);              // 조건문 → enum 다형성
    long afterCoupon = discount.coupon().map(c -> c.apply(afterGrade)).orElse(afterGrade);
    return afterCoupon + ShippingFee.of(afterCoupon);                // 매직 넘버 → 이름 있는 규칙
}

public enum Grade {
    VIP(10), GOLD(5), NORMAL(0);
    private final int rate;
    Grade(int rate) { this.rate = rate; }
    long apply(long amount) { return amount * (100 - rate) / 100; }
}

public final class ShippingFee {
    private static final long FREE_THRESHOLD = 30_000;
    private static final long FEE = 3_000;
    public static long of(long amount) { return amount >= FREE_THRESHOLD ? 0 : FEE; }
}`,
      },
    ],
    points: [
      "반드시 테스트부터 확인하고 시작하세요. 테스트 없이 구조를 바꾸면 안전한 리팩터링이 아니라 위험한 코드 수정이 돼요.",
      "'새 기능 추가'와 '코드 정리(리팩터링)'를 한 커밋에 섞지 마세요. 두 개가 섞이면 리뷰어가 무엇이 왜 바뀌었는지 파악하기 어려워요.",
      "새 기능을 넣기 너무 벅찬 구조라면, 일단 기능을 넣기 편한 모양으로 먼저 리팩터링한 뒤에 기능을 추가해 보세요.",
      "처음부터 완벽한 구조를 한 번에 만들려 애쓰지 마세요. 지금 당장 필요한 만큼만, 작고 자주 정리하는 게 가장 효과적이에요.",
    ],
    qa: [
      {
        q: "리팩터링은 언제, 어떻게 시작하는 게 좋나요?",
        a: "새 기능을 넣으려는데 코드가 너무 꼬여 있거나, 버그를 찾다가 '이 코드가 대체 무슨 뜻이지?' 하고 이해하기 힘들 때, 코드 리뷰에서 개선점이 보일 때가 딱 적기예요. 시작할 때는 먼저 테스트로 현재 동작을 고정하고, 메서드 추출이나 이름 바꾸기 같은 작은 단계를 하나씩 적용할 때마다 테스트를 돌려 초록불을 확인하세요. 그리고 기능 변경과는 커밋을 꼭 분리하는 것이 좋습니다.",
      },
    ],
    related: ["JUnit 5", "SOLID 원칙", "연산자와 제어문", "enum"],
  },
};
