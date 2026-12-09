import type { Article } from "../types";

/** Java 탭: 테스트와 품질 */
export const JAVA_TEST_ARTICLES: Record<string, Article> = {
  "JUnit 5": {
    summary: "JUnit 5는 Java 표준 테스트 프레임워크다. @Test로 테스트를 만들고, given-when-then 구조로 작성하며, AssertJ로 읽기 쉬운 검증을 한다. 파라미터 테스트, 중첩 테스트로 경우의 수를 체계적으로 다룬다.",
    level: "기초",
    tags: ["테스트", "JUnit"],
    updated: "2026-12-10",
    analogy:
      "자동차 출고 전 점검표다. \"브레이크를 밟으면(when) 정지 거리가 40m 이내여야 한다(then)\" 같은 항목을 기계가 매번 자동으로 확인해 준다. 차를 고칠 때마다 점검표 전체를 다시 돌려 다른 곳이 망가지지 않았는지 본다.",
    why: "테스트가 없으면 코드를 고칠 때마다 손으로 확인해야 하고, 결국 고치기를 두려워하게 된다. 좋은 테스트는 리팩터링의 안전망이자, 코드가 어떻게 동작해야 하는지 보여 주는 살아 있는 문서다.",
    flow: [
      { title: "given", desc: "테스트에 필요한 상태와 입력을 준비한다." },
      { title: "when", desc: "검증할 동작을 딱 한 번 실행한다." },
      { title: "then", desc: "결과값, 상태 변화, 예외를 검증한다." },
      { title: "독립 실행", desc: "각 테스트는 새 인스턴스로 실행되며 실행 순서에 의존하지 않아야 한다." },
    ],
    flowNote:
      "JUnit은 테스트 메서드마다 테스트 클래스 인스턴스를 새로 만든다. 그래서 필드 상태가 다른 테스트로 새지 않는다. 공유 상태(static, DB 데이터)만 조심하면 된다.",
    concepts: [
      { term: "@Test / @DisplayName", desc: "테스트 메서드 표시 / 읽기 좋은 이름. 메서드 이름을 한글로 써도 된다." },
      { term: "@BeforeEach / @AfterEach", desc: "각 테스트 전후 준비·정리." },
      { term: "@ParameterizedTest", desc: "여러 입력값으로 같은 테스트를 반복. @CsvSource, @ValueSource, @MethodSource." },
      { term: "@Nested", desc: "관련 테스트를 상황별로 묶어 계층적으로 표현." },
      { term: "AssertJ", desc: "assertThat(actual).isEqualTo(expected)처럼 읽기 쉬운 검증 라이브러리. Spring Boot에 포함." },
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
      "테스트 이름은 \"무엇을 하면 어떻게 된다\"를 문장으로 쓴다. 실패했을 때 이름만 보고도 무엇이 깨졌는지 알 수 있어야 한다.",
      "하나의 테스트는 하나의 동작을 검증한다. when이 여러 번이면 테스트를 나눈다.",
      "경계값(0, 최대, 기준 직전·직후)을 파라미터 테스트로 빠짐없이 다룬다.",
      "도메인 로직을 엔티티·값 객체에 두면 Spring 없이 빠른 단위 테스트로 대부분을 검증할 수 있다.",
    ],
    qa: [
      {
        q: "좋은 단위 테스트의 조건은?",
        a: "빠르고(Fast), 서로 독립적이며(Independent), 언제 실행해도 같은 결과가 나오고(Repeatable), 스스로 성공·실패를 판단하며(Self-validating), 적시에 작성된(Timely) FIRST 원칙을 따릅니다. 또 구현이 아닌 동작을 검증해 리팩터링에도 깨지지 않아야 합니다.",
      },
    ],
    related: ["Mockito", "Spring 테스트 슬라이스", "리팩터링 기법"],
  },

  "Mockito": {
    summary: "Mockito는 테스트에서 실제 의존 객체 대신 가짜 객체(목)를 만들어, 원하는 값을 돌려주게 하고(stub) 호출 여부를 검증(verify)하게 해 주는 라이브러리다. 외부 API, 메일 발송처럼 느리거나 통제하기 어려운 의존성을 대체할 때 쓴다.",
    level: "중급",
    tags: ["테스트", "Mockito"],
    updated: "2026-12-10",
    analogy:
      "영화 촬영의 스턴트 대역이다. 위험하거나 비싼 장면(결제 API 호출)에 진짜 배우 대신 대역(목)을 세우고, \"이 장면에서 넘어져라\"라고 대본(stub)을 준다. 촬영 후 \"정말 한 번 넘어졌는지\" 확인한다(verify).",
    why: "서비스 테스트를 할 때마다 진짜 결제 API를 호출하거나 메일을 보낼 수는 없다. 목을 쓰면 외부 시스템 없이 빠르게, 실패 상황(타임아웃, 거절)까지 마음대로 재현할 수 있다. 다만 과하게 쓰면 구현 세부에 묶인 깨지기 쉬운 테스트가 된다.",
    flow: [
      { title: "목 생성", desc: "@Mock이나 mock(PaymentClient.class)로 가짜 객체를 만든다. 모든 메서드는 기본값(null, 0, 빈 컬렉션)을 반환한다." },
      { title: "stub", desc: "given(client.approve(any())).willReturn(result)로 호출 시 돌려줄 값이나 던질 예외를 정한다." },
      { title: "주입·실행", desc: "@InjectMocks나 생성자로 테스트 대상에 목을 넣고 실행한다." },
      { title: "verify", desc: "then(mailSender).should().send(...)로 호출 여부와 인자를 검증한다." },
    ],
    flowNote:
      "반환값으로 검증할 수 있으면 상태 검증(assertThat)을, 반환값이 없는 부수효과(메일 발송, 이벤트 발행)만 행위 검증(verify)을 쓴다. 모든 호출을 verify하면 내부 구현만 바꿔도 테스트가 깨진다.",
    concepts: [
      { term: "Mock", desc: "모든 메서드가 가짜인 객체. stub한 것만 원하는 값을 낸다." },
      { term: "Spy", desc: "진짜 객체를 감싸 일부 메서드만 바꾸는 객체. 남용하면 설계 문제를 가린다." },
      { term: "ArgumentCaptor", desc: "목에 전달된 인자를 붙잡아 내용을 상세히 검증한다." },
      { term: "BDDMockito", desc: "given/willReturn/then/should 형태로 given-when-then 구조와 맞춘 API." },
      { term: "@MockitoBean", desc: "Spring 테스트 컨텍스트의 빈을 목으로 교체(Spring Boot 3.4+, 예전 @MockBean 대체)." },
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
      "목은 시스템 경계(외부 API, 메일, 메시지 발행, 시간)에 주로 쓴다. 우리 도메인 객체까지 목으로 만들면 테스트가 아무것도 검증하지 못한다.",
      "stub하지 않은 호출이 테스트에 영향을 주면 Mockito strict stubs가 불필요한 stub을 경고한다. 경고를 무시하지 않는다.",
      "Repository는 목 대신 실제 DB(@DataJpaTest, Testcontainers)로 테스트하는 편이 쿼리 오류까지 잡는다.",
      "Spring Boot 3.4부터 @MockBean은 deprecated이고 @MockitoBean을 쓴다.",
    ],
    qa: [
      {
        q: "Mock과 Stub의 차이는?",
        a: "Stub은 정해진 입력에 미리 준비한 값을 돌려주는 것으로 상태 검증을 돕고, Mock은 호출 여부와 인자 같은 상호작용을 기대하고 검증하는 데 초점을 둡니다. Mockito의 mock 객체는 둘 다 할 수 있으며, given으로 stub하고 verify로 행위를 검증합니다.",
      },
    ],
    related: ["JUnit 5", "Spring 테스트 슬라이스", "Testcontainers"],
  },

  "Spring 테스트 슬라이스": {
    summary: "테스트 슬라이스는 애플리케이션 전체가 아니라 필요한 계층만 띄워서 빠르게 테스트하는 기능이다. @WebMvcTest(컨트롤러), @DataJpaTest(JPA 리포지토리)가 대표적이고, 전체 통합은 @SpringBootTest로 한다.",
    level: "중급",
    tags: ["테스트", "Spring Boot"],
    updated: "2026-12-10",
    analogy:
      "자동차 검사에서 엔진만 따로 시험대에 올려 테스트하는 것(@DataJpaTest), 운전석 계기판만 따로 테스트하는 것(@WebMvcTest), 완성차로 도로 주행을 하는 것(@SpringBootTest)과 같다. 부분 시험은 빠르고 원인 찾기가 쉽다.",
    why: "모든 테스트를 @SpringBootTest로 쓰면 테스트마다 전체 컨텍스트를 띄워 느려지고, 실패해도 어느 계층 문제인지 알기 어렵다. 슬라이스를 쓰면 몇 배 빠르게 계층별 책임을 검증할 수 있다.",
    flow: [
      { title: "@WebMvcTest", desc: "컨트롤러, 필터, @ControllerAdvice, JSON 변환만 로딩. 서비스는 @MockitoBean으로 대체. MockMvc로 요청을 보낸다." },
      { title: "@DataJpaTest", desc: "엔티티, 리포지토리, DataSource, JPA만 로딩. 각 테스트는 트랜잭션 안에서 실행되고 끝나면 롤백된다." },
      { title: "@JsonTest / @RestClientTest", desc: "JSON 직렬화 / 외부 HTTP 클라이언트만 테스트." },
      { title: "@SpringBootTest", desc: "전체 애플리케이션 컨텍스트. 여러 계층이 실제로 맞물리는지 확인하는 통합 테스트에 적게 쓴다." },
    ],
    flowNote:
      "Spring은 같은 설정의 테스트 컨텍스트를 캐시해 재사용한다. 테스트마다 @MockitoBean 조합이나 프로파일이 다르면 컨텍스트가 새로 만들어져 느려진다. 통합 테스트용 공통 베이스 클래스로 설정을 통일하면 빨라진다.",
    concepts: [
      { term: "MockMvc", desc: "실제 서버 없이 DispatcherServlet에 요청을 보내 컨트롤러를 테스트하는 도구." },
      { term: "@DataJpaTest 롤백", desc: "기본으로 테스트마다 롤백되어 데이터가 남지 않는다." },
      { term: "@AutoConfigureTestDatabase", desc: "@DataJpaTest는 기본으로 임베디드 DB로 바꾼다. 실제 DB(Testcontainers)를 쓰려면 replace = NONE." },
      { term: "컨텍스트 캐싱", desc: "같은 구성의 테스트는 컨텍스트를 공유한다. 구성 차이를 줄이는 것이 속도의 핵심." },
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
      "테스트 피라미드: 단위 테스트(도메인)를 가장 많이, 슬라이스 테스트를 중간, @SpringBootTest 통합 테스트를 가장 적게.",
      "리포지토리 테스트에서 em.flush(); em.clear()를 하지 않으면 1차 캐시 덕분에 쿼리 문제를 놓친다.",
      "@DataJpaTest의 임베디드 DB(H2)는 MySQL·PostgreSQL과 문법·동작이 다르다. 운영과 같은 DB로 테스트하려면 Testcontainers를 쓴다.",
      "@SpringBootTest에서 @Transactional로 롤백하면 실제 커밋 후 동작(이벤트 리스너 AFTER_COMMIT 등)을 검증하지 못한다는 점을 기억한다.",
    ],
    qa: [
      {
        q: "@SpringBootTest와 @WebMvcTest의 차이는?",
        a: "@SpringBootTest는 애플리케이션 전체 컨텍스트를 띄워 모든 빈이 실제로 연결된 통합 테스트를 하고, @WebMvcTest는 컨트롤러와 MVC 관련 빈만 로딩해 서비스 같은 의존성은 목으로 대체하는 슬라이스 테스트입니다. 슬라이스 테스트가 훨씬 빠르고 실패 원인을 좁히기 쉽습니다.",
      },
    ],
    related: ["JUnit 5", "Mockito", "Testcontainers", "요청 검증"],
  },

  "Testcontainers": {
    summary: "Testcontainers는 테스트를 실행할 때 Docker로 진짜 MySQL, PostgreSQL, Redis, Kafka를 잠깐 띄워 주는 라이브러리다. H2 같은 대체 DB가 아니라 운영과 같은 엔진으로 테스트해 \"테스트는 통과했는데 운영에서 깨지는\" 문제를 줄인다.",
    level: "중급",
    tags: ["테스트", "Docker"],
    updated: "2026-12-10",
    analogy:
      "실전과 똑같은 연습장이다. 모형 자동차(H2)로 연습하면 실제 차(MySQL)를 몰 때 다른 점에 당황한다. Testcontainers는 시험 볼 때마다 진짜 차를 잠깐 빌려 주고, 끝나면 반납(컨테이너 삭제)한다.",
    why: "H2로 테스트하면 MySQL 전용 문법, JSON 컬럼, 락 동작, 대소문자 정렬 차이를 놓친다. 또 \"로컬에 DB를 설치해 두세요\" 같은 준비 없이 누구나, CI에서도 같은 환경으로 테스트할 수 있다.",
    flow: [
      { title: "컨테이너 선언", desc: "테스트 설정에 MySQLContainer 같은 컨테이너를 빈으로 선언한다." },
      { title: "자동 시작", desc: "테스트 컨텍스트가 뜰 때 Docker 이미지를 받아 컨테이너를 시작한다(처음 한 번만 다운로드)." },
      { title: "연결 정보 주입", desc: "@ServiceConnection이 컨테이너의 URL, 사용자, 비밀번호를 spring.datasource에 자동으로 넣는다." },
      { title: "정리", desc: "테스트가 끝나면 컨테이너가 자동으로 삭제된다." },
    ],
    flowNote:
      "컨테이너 시작에는 수 초가 걸린다. 컨테이너를 static으로 하나만 만들어 여러 테스트 클래스가 공유하고, Spring 테스트 컨텍스트 캐싱과 함께 쓰면 전체 테스트 시간을 크게 줄일 수 있다.",
    concepts: [
      { term: "@ServiceConnection", desc: "Spring Boot 3.1+. 컨테이너 연결 정보를 자동으로 설정에 연결한다." },
      { term: "@Testcontainers / @Container", desc: "JUnit 확장. 필드의 컨테이너 생명주기를 관리한다." },
      { term: "재사용 컨테이너", desc: "testcontainers.reuse.enable=true로 로컬 개발 중 컨테이너를 재사용해 시작 시간을 줄인다." },
      { term: "로컬 개발 지원", desc: "Spring Boot의 TestApplication(SpringApplication.from)으로 개발 실행 시에도 컨테이너 DB를 쓸 수 있다." },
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
      "리포지토리와 통합 테스트는 운영과 같은 DB 엔진·버전으로 돌린다. 버전은 이미지 태그로 고정한다.",
      "CI 환경에 Docker가 있어야 한다. GitHub Actions의 ubuntu 러너는 기본 지원한다.",
      "테스트 간 데이터 격리는 롤백(@Transactional)이나 테스트 전 정리(TRUNCATE)로 한다. 컨테이너를 매번 새로 띄우지 않는다.",
      "Kafka, Redis, Elasticsearch, LocalStack(AWS) 등 대부분의 인프라를 같은 방식으로 테스트할 수 있다.",
    ],
    qa: [
      {
        q: "H2 대신 Testcontainers를 쓰는 이유는?",
        a: "H2는 운영 DB와 SQL 문법, 함수, 락과 트랜잭션 동작, 타입 처리가 달라 테스트가 통과해도 운영에서 실패할 수 있습니다. Testcontainers는 Docker로 운영과 같은 DB를 띄워 테스트하므로 실제 동작을 검증할 수 있고, 별도 설치 없이 로컬과 CI에서 같은 환경을 재현합니다.",
      },
    ],
    related: ["Spring 테스트 슬라이스", "Mockito", "JUnit 5"],
  },

  "리팩터링 기법": {
    summary: "리팩터링은 동작은 그대로 두고 코드 구조를 읽기 쉽고 고치기 쉽게 바꾸는 것이다. 테스트로 안전망을 만든 뒤, 메서드 추출, 이름 바꾸기, 조건문을 다형성으로 바꾸기 같은 작은 단계를 반복한다.",
    level: "중급",
    tags: ["품질", "설계"],
    updated: "2026-12-10",
    analogy:
      "이사 없이 방 정리하기다. 가구(기능)는 그대로 두고, 서랍마다 이름표를 붙이고(이름 바꾸기), 뒤섞인 물건을 종류별 상자로 나누고(메서드·클래스 추출), 자주 쓰는 물건을 손 닿는 곳에 둔다. 한 번에 다 뒤엎지 않고 조금씩 정리한다.",
    why: "기능을 계속 덧붙이다 보면 메서드가 수백 줄이 되고, 같은 if-else가 여러 곳에 복사되며, 누구도 건드리기 싫은 코드가 된다. 리팩터링을 일상적으로 하면 새 기능을 넣는 속도가 유지된다.",
    flow: [
      { title: "안전망", desc: "바꿀 코드의 현재 동작을 테스트로 고정한다. 테스트가 없다면 먼저 특성 테스트를 작성한다." },
      { title: "냄새 찾기", desc: "긴 메서드, 중복 코드, 긴 매개변수 목록, 거대한 클래스, 기능 욕심(남의 데이터를 주로 쓰는 메서드)." },
      { title: "작은 단계", desc: "한 번에 한 가지 리팩터링만 하고 테스트를 돌린다. 기능 변경과 섞지 않는다." },
      { title: "커밋", desc: "리팩터링 커밋과 기능 커밋을 분리하면 리뷰와 되돌리기가 쉽다." },
    ],
    flowNote:
      "IDE의 자동 리팩터링(Rename, Extract Method, Inline, Move)을 적극 쓴다. 손으로 고치는 것보다 빠르고 실수가 없다. IntelliJ 기준 Shift+F6, Ctrl/Cmd+Alt+M 같은 단축키를 익혀 두면 좋다.",
    concepts: [
      { term: "메서드 추출", desc: "코드 덩어리에 의미 있는 이름을 붙여 메서드로 뺀다. 주석이 필요한 곳이 후보다." },
      { term: "조건부 로직을 다형성으로", desc: "타입별 switch/if를 인터페이스 구현 클래스로 바꾼다." },
      { term: "매개변수 객체 도입", desc: "자주 함께 다니는 매개변수들을 record로 묶는다." },
      { term: "가드 절", desc: "예외 상황을 먼저 return해 중첩을 줄인다." },
      { term: "보이스카우트 규칙", desc: "코드를 처음 봤을 때보다 조금이라도 깨끗하게 해 두고 떠난다." },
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
      "리팩터링 전에 테스트부터. 테스트 없이 구조를 바꾸면 리팩터링이 아니라 그냥 수정이다.",
      "\"기능 추가\"와 \"리팩터링\"을 한 커밋에 섞지 않는다. 리뷰어가 무엇이 바뀌었는지 알 수 없다.",
      "새 기능을 넣기 어렵다면 먼저 넣기 쉽게 리팩터링하고, 그다음 기능을 넣는다.",
      "완벽한 구조를 한 번에 만들려 하지 않는다. 지금 필요한 만큼, 작게 자주 한다.",
    ],
    qa: [
      {
        q: "리팩터링은 언제, 어떻게 하나요?",
        a: "새 기능을 추가하기 어렵거나 버그를 고치면서 코드를 이해하기 힘들 때, 코드 리뷰에서 냄새가 보일 때 합니다. 먼저 테스트로 현재 동작을 고정하고, 메서드 추출이나 이름 바꾸기 같은 작은 단계를 하나씩 적용하며 매번 테스트를 돌리고, 기능 변경과는 커밋을 분리합니다.",
      },
    ],
    related: ["JUnit 5", "SOLID 원칙", "연산자와 제어문", "enum"],
  },
};
