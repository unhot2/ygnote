import type { Article } from "../types";

/** Infra 탭: 대용량·분산 처리 */
export const INFRA_DISTRIBUTED_ARTICLES: Record<string, Article> = {
  "동기 vs 비동기 처리": {
    summary: "동기 처리는 요청한 작업이 끝날 때까지 호출자가 기다리는 방식이고, 비동기 처리는 작업을 맡겨 두고 바로 다음 일을 하다가 결과는 나중에 콜백·이벤트·폴링으로 받는 방식이다. 서버 간 통신에서는 응답 시간, 장애 전파, 결합도에 큰 차이가 생긴다.",
    level: "기초",
    tags: ["비동기", "메시지 큐", "아키텍처"],
    updated: "2026-12-10",
    analogy: "동기는 식당 카운터에서 음식이 나올 때까지 서서 기다리는 것이다. 비동기는 진동벨을 받고 자리에 앉아 있다가, 벨이 울리면 가지러 가는 것이다.",
    why: "주문 API가 결제, 재고, 포인트, 알림, 메일을 모두 동기로 호출하면 응답 시간은 각 호출 시간의 합이 된다. 그중 하나(예: 메일 서버)만 느려져도 주문 전체가 느려지거나 실패한다. 꼭 즉시 결과가 필요한 일만 동기로 두고, 나머지는 비동기로 빼야 빠르고 튼튼한 시스템이 된다.",
    flow: [
      { title: "요청 수신", desc: "사용자가 주문 API를 호출한다." },
      { title: "핵심 작업 동기 처리", desc: "결제 승인과 주문 저장처럼 응답에 반드시 필요한 작업만 기다린다." },
      { title: "부가 작업 위임", desc: "알림·메일·통계는 메시지 큐에 이벤트로 발행하고 기다리지 않는다." },
      { title: "즉시 응답", desc: "사용자에게 \"주문 완료\"를 바로 돌려준다." },
      { title: "후속 처리", desc: "컨슈머가 큐에서 이벤트를 꺼내 각자 속도로 처리한다." },
    ],
    flowNote: "비동기로 빼는 기준은 \"이 작업이 실패해도 사용자 응답을 실패로 만들어야 하는가?\"이다. 아니라면 비동기 후보다. 대신 결과적 일관성(eventual consistency)을 받아들여야 한다.",
    concepts: [
      { term: "블로킹", desc: "호출한 스레드가 결과가 올 때까지 다른 일을 못 하고 멈춰 있는 상태." },
      { term: "논블로킹", desc: "호출 즉시 제어권을 돌려받는 방식. 비동기와 짝을 이루는 경우가 많다." },
      { term: "결과적 일관성", desc: "지금 당장은 어긋나 있어도 시간이 지나면 모든 곳의 데이터가 맞춰지는 모델." },
      { term: "장애 전파", desc: "하나의 서비스 장애가 동기 호출 체인을 타고 호출자까지 번지는 현상." },
    ],
    code: [
      {
        file: "OrderService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class OrderService {
    private final PaymentClient paymentClient;      // 동기: 결과가 꼭 필요
    private final OrderRepository orderRepository;
    private final ApplicationEventPublisher events; // 비동기: 후속 처리

    @Transactional
    public OrderResponse order(OrderRequest req) {
        PaymentResult paid = paymentClient.approve(req.payment()); // 기다린다
        Order order = orderRepository.save(Order.of(req, paid));

        // 메일·알림·통계는 기다리지 않는다
        events.publishEvent(new OrderCreated(order.getId()));
        return OrderResponse.from(order);
    }
}

@Component
class OrderNotificationListener {
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void on(OrderCreated e) {
        // 커밋된 뒤 별도 스레드에서 처리
        // 서버 간이라면 여기서 메시지 큐로 발행한다
    }
}`,
      },
    ],
    points: [
      "응답에 꼭 필요한 작업만 동기로 두고, 나머지는 비동기로 분리한다.",
      "비동기는 응답 시간을 줄이고 장애 전파를 막지만, 결과적 일관성과 재처리 설계가 필요하다.",
      "같은 JVM 안에서는 @Async와 이벤트로, 서버 간에는 메시지 큐로 비동기를 구현한다.",
      "동기 호출에는 반드시 타임아웃을 건다. 타임아웃 없는 동기 호출은 스레드 고갈로 이어진다.",
    ],
    qa: [
      { q: "비동기로 처리하면 실패는 어떻게 알 수 있나요?", a: "호출자가 직접 알 수 없으므로 재시도, Dead Letter Queue, 모니터링 알람으로 실패를 다룬다. 사용자에게 꼭 알려야 하면 상태 조회 API나 푸시 알림으로 결과를 전달한다." },
      { q: "@Async만 쓰면 충분하지 않나요?", a: "@Async는 같은 프로세스 메모리 안에서만 동작한다. 서버가 재시작되면 처리 중이던 작업이 사라진다. 유실되면 안 되는 작업은 메시지 큐처럼 영속성이 있는 곳에 맡겨야 한다." },
    ],
    related: ["메시지 큐가 필요한 이유", "큐 vs Pub/Sub", "Outbox 패턴"],
  },

  "메시지 큐가 필요한 이유": {
    summary: "메시지 큐는 보내는 쪽(프로듀서)과 받는 쪽(컨슈머) 사이에 메시지를 잠시 보관해 주는 중간 저장소다. 서비스 간 결합을 끊고, 트래픽 폭주를 흡수하고, 실패한 작업을 재처리할 수 있게 해 준다.",
    level: "기초",
    tags: ["메시지 큐", "RabbitMQ", "Kafka"],
    updated: "2026-12-10",
    analogy: "우체통과 같다. 보내는 사람은 받는 사람이 집에 있는지 몰라도 편지를 넣고 떠날 수 있다. 받는 사람은 자기가 편할 때 꺼내 읽는다. 편지가 한꺼번에 몰려도 우체통에 쌓여 있을 뿐 사라지지 않는다.",
    why: "서비스 A가 B를 직접 호출하면 B가 죽거나 느릴 때 A도 함께 망가진다. 이벤트 세일처럼 트래픽이 순간적으로 10배가 되면 B가 감당하지 못한다. 메시지 큐를 두면 A는 큐에 넣기만 하고, B는 처리 가능한 속도로 꺼내 가므로 두 서비스가 독립적으로 버틸 수 있다.",
    flow: [
      { title: "발행", desc: "프로듀서가 메시지를 큐에 보내고 곧바로 자기 일을 계속한다." },
      { title: "보관", desc: "브로커가 메시지를 메모리나 디스크에 저장한다." },
      { title: "소비", desc: "컨슈머가 자기 속도에 맞춰 메시지를 가져간다." },
      { title: "확인(Ack)", desc: "처리를 마치면 Ack를 보내고, 브로커는 메시지를 지운다." },
      { title: "재처리", desc: "처리 실패나 컨슈머 장애 시 메시지는 다시 전달되거나 DLQ로 이동한다." },
    ],
    flowNote: "메시지 큐의 핵심 효과는 디커플링(결합 제거), 버퍼링(피크 흡수), 비동기화(응답 단축), 신뢰성(재시도)의 네 가지로 정리된다.",
    concepts: [
      { term: "프로듀서", desc: "메시지를 만들어 브로커로 보내는 쪽." },
      { term: "컨슈머", desc: "브로커에서 메시지를 받아 처리하는 쪽." },
      { term: "브로커", desc: "메시지를 저장하고 전달하는 서버. RabbitMQ, Kafka, SQS 등." },
      { term: "로드 레벨링", desc: "순간 트래픽을 큐에 쌓아 두고 일정 속도로 처리해 부하를 평평하게 만드는 것." },
    ],
    code: [
      {
        file: "before-after.txt",
        lang: "Text",
        code: `[직접 호출]
주문 API ──HTTP──▶ 메일 서버 (느림)
  → 메일 서버가 5초 걸리면 주문 응답도 5초
  → 메일 서버가 죽으면 주문도 500 에러

[메시지 큐]
주문 API ──publish──▶ [order.created 큐] ◀──consume── 메일 서버
  → 주문 응답은 큐에 넣는 시간(수 ms)만 걸림
  → 메일 서버가 죽어도 메시지는 큐에 남아 있다가
    복구 후 순서대로 처리됨
  → 트래픽 폭주 시 큐 길이만 늘어나고 서버는 안전`,
      },
      {
        file: "OrderPublisher.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class OrderPublisher {
    private final RabbitTemplate rabbitTemplate;

    public void publish(Order order) {
        rabbitTemplate.convertAndSend(
            "order.exchange",      // exchange
            "order.created",       // routing key
            new OrderCreated(order.getId(), order.getUserId())
        );
    }
}`,
      },
    ],
    points: [
      "메시지 큐는 서비스 간 결합을 끊어 한쪽 장애가 다른 쪽으로 번지지 않게 한다.",
      "트래픽 피크를 큐에 쌓아 두었다가 컨슈머 처리 속도에 맞춰 소비한다.",
      "Ack 기반으로 처리 완료를 확인하므로 실패한 메시지를 재처리할 수 있다.",
      "대신 운영할 인프라가 늘고, 순서·중복·지연을 고려한 설계가 필요하다.",
    ],
    qa: [
      { q: "메시지 큐를 쓰면 단점은 무엇인가요?", a: "브로커라는 운영 대상이 하나 더 생기고, 메시지 중복·순서 뒤바뀜·지연이 생길 수 있다. 흐름이 비동기라 디버깅과 추적이 어려워진다. 그래서 멱등성 처리와 분산 트레이싱이 함께 필요하다." },
      { q: "DB 테이블을 큐처럼 쓰면 안 되나요?", a: "소량이라면 가능하다. 하지만 폴링 부하, 락 경합, 동시 소비 제어를 직접 구현해야 한다. 처리량이 커지면 전용 브로커가 훨씬 효율적이다." },
    ],
    related: ["동기 vs 비동기 처리", "큐 vs Pub/Sub", "RabbitMQ 구조와 동작", "Kafka 구조와 동작"],
  },

  "큐 vs Pub/Sub": {
    summary: "큐(Point-to-Point)는 메시지 하나를 컨슈머 하나만 처리하는 모델이고, Pub/Sub(발행-구독)은 메시지 하나를 구독한 모든 컨슈머가 각각 받는 모델이다. 작업 분배에는 큐, 이벤트 전파에는 Pub/Sub을 쓴다.",
    level: "기초",
    tags: ["메시지 큐", "Pub/Sub", "아키텍처"],
    updated: "2026-12-10",
    analogy: "큐는 은행 번호표다. 대기 손님 한 명은 창구 한 곳에서만 처리된다. Pub/Sub은 방송이다. 방송 한 번을 라디오를 켠 모든 사람이 각자 듣는다.",
    why: "\"주문 생성\" 이벤트를 메일 서비스, 포인트 서비스, 통계 서비스가 모두 받아야 하는데 큐 하나에 넣으면 셋 중 하나만 메시지를 가져간다. 반대로 이미지 리사이즈 작업 1000개를 워커 10대가 나눠 처리해야 하는데 Pub/Sub으로 보내면 10대가 같은 작업을 10번씩 한다. 모델을 잘못 고르면 누락 또는 중복이 생긴다.",
    flow: [
      { title: "큐 모델", desc: "프로듀서 → 큐 하나 → 여러 컨슈머가 경쟁해 하나씩 가져간다(Competing Consumers)." },
      { title: "Pub/Sub 모델", desc: "프로듀서 → 토픽(Exchange) → 구독자마다 별도 큐로 복제되어 전달된다." },
      { title: "혼합", desc: "서비스별로는 Pub/Sub으로 받고, 같은 서비스의 인스턴스끼리는 큐로 나눠 처리한다." },
    ],
    flowNote: "실무에서는 혼합형이 대부분이다. RabbitMQ는 fanout/topic Exchange에 서비스별 큐를 바인딩하고, Kafka는 컨슈머 그룹 단위로 Pub/Sub, 그룹 안에서는 파티션 분배로 큐처럼 동작한다.",
    concepts: [
      { term: "Point-to-Point", desc: "메시지 하나를 정확히 한 컨슈머가 처리하는 모델." },
      { term: "Competing Consumers", desc: "여러 컨슈머가 같은 큐를 바라보며 메시지를 나눠 처리하는 패턴." },
      { term: "Fan-out", desc: "하나의 메시지를 여러 대상에게 복제해 보내는 것." },
      { term: "컨슈머 그룹", desc: "Kafka에서 같은 그룹은 메시지를 나눠 받고, 다른 그룹은 각각 전체를 받는다." },
    ],
    code: [
      {
        file: "RabbitConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
public class RabbitConfig {
    // Pub/Sub: 주문 이벤트를 여러 서비스로 복제
    @Bean FanoutExchange orderEvents() { return new FanoutExchange("order.events"); }

    @Bean Queue mailQueue()  { return new Queue("order.mail"); }
    @Bean Queue pointQueue() { return new Queue("order.point"); }

    @Bean Binding mailBinding()  { return BindingBuilder.bind(mailQueue()).to(orderEvents()); }
    @Bean Binding pointBinding() { return BindingBuilder.bind(pointQueue()).to(orderEvents()); }
}

// 메일 서비스 인스턴스 3대가 order.mail 큐를 함께 구독하면
// 같은 서비스 안에서는 "큐" 모델로 메시지를 나눠 처리한다.`,
      },
      {
        file: "kafka-groups.txt",
        lang: "Text",
        code: `토픽 order-created (파티션 3개)

group: mail-service   → 인스턴스 3대가 파티션을 1개씩 나눠 소비 (큐처럼)
group: point-service  → 별도로 전체 메시지를 소비            (Pub/Sub처럼)
group: stats-service  → 별도로 전체 메시지를 소비`,
      },
    ],
    points: [
      "큐는 작업 분배, Pub/Sub은 이벤트 전파에 쓴다.",
      "Pub/Sub에 구독자가 없을 때 발행된 메시지는 버려질 수 있다. 큐를 미리 바인딩해 두어야 한다.",
      "서비스 단위는 Pub/Sub, 서비스 내부 인스턴스 단위는 큐로 나누는 혼합형이 일반적이다.",
      "Kafka는 컨슈머 그룹 하나로 두 모델을 모두 표현한다.",
    ],
    qa: [
      { q: "Redis Pub/Sub을 메시지 큐 대신 써도 되나요?", a: "Redis Pub/Sub은 메시지를 저장하지 않아 구독자가 그 순간 연결되어 있지 않으면 메시지를 잃는다. 유실되어도 되는 실시간 알림 정도에만 쓰고, 신뢰성이 필요하면 Redis Streams나 전용 브로커를 쓴다." },
      { q: "같은 메시지를 서비스 두 곳이 받으려면 RabbitMQ에서 어떻게 하나요?", a: "fanout이나 topic Exchange를 만들고 서비스마다 자기 큐를 하나씩 바인딩한다. 큐가 두 개이므로 메시지도 두 벌로 복제된다." },
    ],
    related: ["메시지 큐가 필요한 이유", "Exchange 종류", "컨슈머 그룹과 리밸런싱"],
  },

  "Exchange 종류": {
    summary: "RabbitMQ에서 프로듀서는 큐가 아니라 Exchange로 메시지를 보낸다. Exchange는 라우팅 키와 바인딩 규칙을 보고 어느 큐로 보낼지 정한다. 종류는 direct, topic, fanout, headers 네 가지다.",
    level: "중급",
    tags: ["RabbitMQ", "Exchange", "라우팅"],
    updated: "2026-12-10",
    analogy: "Exchange는 우체국 분류 센터다. direct는 정확한 주소로만 보내고, topic은 \"서울시 * 구\"처럼 패턴으로 묶어 보내고, fanout은 전단지처럼 모든 집에 다 넣는다.",
    why: "프로듀서가 큐 이름을 직접 알면 큐가 바뀔 때마다 프로듀서 코드를 고쳐야 한다. Exchange와 바인딩으로 라우팅을 분리하면, 새 서비스가 생겨도 큐를 하나 더 바인딩하기만 하면 되고 프로듀서는 그대로 둘 수 있다.",
    flow: [
      { title: "발행", desc: "프로듀서가 Exchange 이름과 라우팅 키를 붙여 메시지를 보낸다." },
      { title: "바인딩 매칭", desc: "Exchange는 자신에게 연결된 바인딩 키와 라우팅 키를 비교한다." },
      { title: "큐로 복사", desc: "조건이 맞는 모든 큐에 메시지를 넣는다." },
      { title: "미매칭", desc: "맞는 큐가 없으면 메시지는 버려진다. mandatory 플래그나 Alternate Exchange로 잡을 수 있다." },
    ],
    flowNote: "Exchange 이름을 빈 문자열로 보내면 기본(default) Exchange가 쓰인다. 기본 Exchange는 라우팅 키와 같은 이름의 큐로 바로 보내는 direct Exchange다.",
    concepts: [
      { term: "direct", desc: "라우팅 키와 바인딩 키가 정확히 같을 때만 전달한다." },
      { term: "topic", desc: "점(.)으로 구분된 키를 패턴으로 매칭한다. *는 단어 하나, #은 0개 이상의 단어." },
      { term: "fanout", desc: "라우팅 키를 무시하고 바인딩된 모든 큐로 복제한다." },
      { term: "headers", desc: "라우팅 키 대신 메시지 헤더 값(x-match: all/any)으로 매칭한다." },
    ],
    code: [
      {
        file: "ExchangeConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
public class ExchangeConfig {

    // direct: 정확히 일치
    @Bean DirectExchange paymentExchange() { return new DirectExchange("payment"); }
    @Bean Binding refundBinding(Queue refundQueue) {
        return BindingBuilder.bind(refundQueue).to(paymentExchange()).with("payment.refund");
    }

    // topic: 패턴 매칭
    @Bean TopicExchange logExchange() { return new TopicExchange("logs"); }
    @Bean Binding errorBinding(Queue errorQueue) {
        // logs.order.error, logs.user.error 모두 매칭
        return BindingBuilder.bind(errorQueue).to(logExchange()).with("logs.*.error");
    }
    @Bean Binding allOrderBinding(Queue orderLogQueue) {
        // logs.order 로 시작하는 모든 키
        return BindingBuilder.bind(orderLogQueue).to(logExchange()).with("logs.order.#");
    }

    // fanout: 모두에게
    @Bean FanoutExchange noticeExchange() { return new FanoutExchange("notice"); }
}`,
      },
      {
        file: "routing.txt",
        lang: "Text",
        code: `라우팅 키              logs.*.error   logs.order.#
logs.order.error       ✓              ✓
logs.user.error        ✓              ✗
logs.order.payment.ok  ✗              ✓
logs.order             ✗              ✓   (# 은 0개 단어도 허용)`,
      },
    ],
    points: [
      "프로듀서는 큐가 아니라 Exchange와 라우팅 키만 안다.",
      "단순 1:1 라우팅은 direct, 카테고리별 구독은 topic, 브로드캐스트는 fanout을 쓴다.",
      "topic의 *는 정확히 단어 하나, #은 0개 이상의 단어와 매칭된다.",
      "매칭되는 큐가 없으면 메시지가 조용히 사라지므로 Alternate Exchange로 대비한다.",
    ],
    qa: [
      { q: "topic Exchange 하나로 direct, fanout을 흉내 낼 수 있나요?", a: "그렇다. 와일드카드 없이 바인딩하면 direct처럼, #으로 바인딩하면 fanout처럼 동작한다. 다만 fanout은 매칭 연산이 없어 약간 더 빠르고 의도도 명확하다." },
      { q: "headers Exchange는 언제 쓰나요?", a: "라우팅 조건이 여러 속성의 조합이라 문자열 키로 표현하기 어려울 때 쓴다. 실무에서는 topic으로 충분한 경우가 많아 드물게 쓰인다." },
    ],
    related: ["RabbitMQ 구조와 동작", "큐 vs Pub/Sub", "Spring AMQP 연동"],
  },

  "Prefetch와 작업 분배": {
    summary: "Prefetch(QoS)는 컨슈머가 Ack하지 않은 메시지를 동시에 몇 개까지 받아 둘 수 있는지 정하는 값이다. 너무 크면 한 컨슈머에 일이 몰리고, 너무 작으면 네트워크 왕복 때문에 처리량이 떨어진다.",
    level: "중급",
    tags: ["RabbitMQ", "Prefetch", "성능"],
    updated: "2026-12-10",
    analogy: "주방장이 요리사들에게 주문서를 나눠 주는데, 한 사람이 동시에 들고 있을 수 있는 주문서 수를 정해 두는 것이다. 제한이 없으면 첫 요리사가 주문서를 다 가져가 버리고 다른 요리사는 논다.",
    why: "RabbitMQ는 기본적으로 라운드로빈으로 메시지를 밀어 준다. 처리 시간이 들쑥날쑥한 작업에서 Prefetch를 무제한으로 두면, 느린 컨슈머 앞에 메시지가 잔뜩 쌓이고 빠른 컨슈머는 쉬는 불균형이 생긴다. 또 컨슈머가 죽으면 들고 있던 수천 개 메시지가 한꺼번에 재전달된다.",
    flow: [
      { title: "basic.qos 설정", desc: "컨슈머가 채널에 prefetch count를 알린다." },
      { title: "전달", desc: "브로커는 미확인(unacked) 메시지 수가 prefetch에 닿을 때까지만 보낸다." },
      { title: "처리와 Ack", desc: "컨슈머가 하나를 처리하고 Ack하면 자리가 하나 빈다." },
      { title: "다음 전달", desc: "브로커가 빈 자리만큼 다음 메시지를 보낸다. 빠른 컨슈머가 자연스럽게 더 많이 받는다." },
    ],
    flowNote: "Spring AMQP의 기본 prefetch는 250이다. 처리 시간이 길고 편차가 크면 1~10, 짧고 균일하면 100~300 정도에서 시작해 측정하며 조정한다.",
    concepts: [
      { term: "prefetch count", desc: "Ack 전 컨슈머가 보유할 수 있는 최대 메시지 수." },
      { term: "Fair Dispatch", desc: "prefetch를 낮게 잡아 바쁜 컨슈머에는 덜 보내고 한가한 컨슈머에 더 보내는 분배 방식." },
      { term: "concurrency", desc: "Spring 리스너 컨테이너가 띄우는 컨슈머 스레드 수." },
      { term: "unacked", desc: "전달됐지만 아직 Ack되지 않은 메시지. 관리 화면에서 확인할 수 있다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  rabbitmq:
    listener:
      simple:
        prefetch: 10          # 컨슈머당 미확인 메시지 최대 10개
        concurrency: 4        # 최소 컨슈머 스레드
        max-concurrency: 16   # 부하 시 늘릴 수 있는 최대 스레드
        acknowledge-mode: auto`,
      },
      {
        file: "ImageWorker.java",
        lang: "Spring Boot 3",
        code: `@Component
public class ImageWorker {

    // 처리 시간이 길고 편차가 큰 작업: prefetch를 작게
    @RabbitListener(queues = "image.resize",
                    containerFactory = "slowJobFactory")
    public void resize(ResizeJob job) {
        imageService.resize(job); // 0.5~10초
    }
}

@Bean
SimpleRabbitListenerContainerFactory slowJobFactory(ConnectionFactory cf) {
    var f = new SimpleRabbitListenerContainerFactory();
    f.setConnectionFactory(cf);
    f.setPrefetchCount(1);      // 하나 끝내야 다음 것을 받는다
    f.setConcurrentConsumers(8);
    return f;
}`,
      },
    ],
    points: [
      "prefetch는 \"Ack 전에 들고 있을 수 있는 메시지 수\"다.",
      "처리 시간 편차가 크면 낮게, 작고 균일하면 높게 잡는다.",
      "컨슈머가 죽으면 들고 있던 unacked 메시지가 모두 재전달되므로 prefetch가 크면 재처리량도 커진다.",
      "처리량 = 컨슈머 수 × 스레드 수 × (1 / 처리 시간)이다. prefetch만으로 처리량이 늘지는 않는다.",
    ],
    qa: [
      { q: "prefetch를 1로 하면 항상 좋은가요?", a: "분배는 가장 공평하지만, 메시지마다 Ack와 다음 전달을 기다려야 해 처리 시간이 짧은 작업에서는 네트워크 왕복이 병목이 된다. 짧은 작업은 수십~수백으로 올리는 편이 낫다." },
      { q: "auto-ack 모드에서도 prefetch가 의미가 있나요?", a: "RabbitMQ의 autoAck(no-ack)는 전달 즉시 확인 처리되므로 prefetch가 적용되지 않는다. Spring의 acknowledge-mode: auto는 리스너가 정상 종료되면 Spring이 Ack를 보내는 방식이라 prefetch가 적용된다." },
    ],
    related: ["Ack와 메시지 유실 방지", "Spring AMQP 연동", "백프레셔"],
  },

  "Dead Letter Queue와 재시도": {
    summary: "Dead Letter Queue(DLQ)는 처리에 계속 실패하거나 만료된 메시지를 따로 모아 두는 큐다. 재시도 정책과 함께 쓰면, 일시적 오류는 다시 시도하고 영구적 오류는 DLQ로 격리해 전체 처리를 막지 않는다.",
    level: "중급",
    tags: ["RabbitMQ", "DLQ", "재시도", "장애 대응"],
    updated: "2026-12-10",
    analogy: "택배 반송 보관함이다. 주소가 틀린 택배를 계속 배달 트럭에 다시 실으면 다른 택배 배달까지 막힌다. 몇 번 시도해도 안 되면 반송 보관함에 넣고, 사람이 나중에 확인한다.",
    why: "처리 실패 시 단순히 nack + requeue를 하면 같은 메시지가 큐 맨 앞으로 돌아와 무한 루프를 돈다(poison message). CPU는 100%가 되고 뒤의 정상 메시지는 처리되지 않는다. 재시도 횟수를 제한하고 실패 메시지를 격리해야 시스템이 계속 돈다.",
    flow: [
      { title: "처리 실패", desc: "컨슈머에서 예외가 발생한다." },
      { title: "재시도", desc: "일시적 오류라면 지수 백오프로 몇 번 다시 시도한다." },
      { title: "최종 실패", desc: "최대 횟수를 넘기면 reject(requeue=false)한다." },
      { title: "DLX로 이동", desc: "큐에 설정된 x-dead-letter-exchange로 메시지가 보내진다." },
      { title: "DLQ 적재·분석", desc: "DLQ에 쌓인 메시지를 알람으로 알리고, 원인 수정 후 재발행한다." },
    ],
    flowNote: "메시지가 dead letter가 되는 경우는 세 가지다. 컨슈머가 requeue=false로 거절했을 때, TTL이 만료됐을 때, 큐 길이 제한을 넘었을 때. Quorum Queue에서는 delivery-limit 초과도 포함된다.",
    concepts: [
      { term: "DLX", desc: "Dead Letter Exchange. 죽은 메시지를 받아 DLQ로 라우팅하는 Exchange." },
      { term: "Poison Message", desc: "몇 번을 다시 처리해도 반드시 실패하는 메시지." },
      { term: "지수 백오프", desc: "1초, 2초, 4초처럼 재시도 간격을 점점 늘리는 방식." },
      { term: "x-death 헤더", desc: "메시지가 몇 번, 어떤 이유로 dead letter 됐는지 기록되는 헤더." },
    ],
    code: [
      {
        file: "DlqConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
public class DlqConfig {
    @Bean Queue orderQueue() {
        return QueueBuilder.durable("order.process")
            .deadLetterExchange("order.dlx")
            .deadLetterRoutingKey("order.process.dlq")
            .build();
    }
    @Bean DirectExchange dlx() { return new DirectExchange("order.dlx"); }
    @Bean Queue dlq() { return QueueBuilder.durable("order.process.dlq").build(); }
    @Bean Binding dlqBinding() {
        return BindingBuilder.bind(dlq()).to(dlx()).with("order.process.dlq");
    }
}`,
      },
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  rabbitmq:
    listener:
      simple:
        default-requeue-rejected: false   # 실패 시 무한 requeue 금지
        retry:
          enabled: true
          max-attempts: 4                 # 최초 1회 + 재시도 3회
          initial-interval: 1s
          multiplier: 2.0                 # 1s → 2s → 4s
          max-interval: 10s`,
      },
      {
        file: "OrderConsumer.java",
        lang: "Spring Boot 3",
        code: `@RabbitListener(queues = "order.process")
public void handle(OrderCreated msg) {
    if (msg.amount() < 0) {
        // 재시도해도 소용없는 오류는 바로 DLQ로
        throw new AmqpRejectAndDontRequeueException("invalid amount");
    }
    orderService.process(msg); // 일시 오류면 retry 정책에 따라 재시도
}`,
      },
    ],
    points: [
      "requeue=true로 무한 재시도하면 poison message가 큐 전체를 막는다.",
      "일시적 오류(타임아웃, 락 충돌)는 백오프 재시도, 영구적 오류(검증 실패)는 즉시 DLQ로 보낸다.",
      "Spring retry는 컨슈머 스레드 안에서 대기하므로 대기 시간이 길면 처리량이 떨어진다. 긴 지연 재시도는 TTL 큐로 구현한다.",
      "DLQ 길이에 알람을 걸고, 원인을 고친 뒤 재발행하는 운영 절차를 만들어 둔다.",
    ],
    qa: [
      { q: "재시도 간격을 몇 분 단위로 길게 주려면 어떻게 하나요?", a: "TTL이 설정된 대기 큐(retry queue)를 만들고, 그 큐의 DLX를 원래 Exchange로 지정한다. 실패 메시지를 대기 큐에 넣으면 TTL이 지난 뒤 원래 큐로 돌아온다. 컨슈머 스레드를 붙잡지 않는다." },
      { q: "DLQ에 쌓인 메시지는 어떻게 처리하나요?", a: "x-death 헤더와 로그로 원인을 파악하고, 코드나 데이터를 고친 뒤 Shovel 플러그인이나 관리 스크립트로 원래 Exchange에 재발행한다. 의미 없는 메시지는 기록을 남기고 삭제한다." },
    ],
    related: ["Ack와 메시지 유실 방지", "멱등성", "Spring AMQP 연동"],
  },

  "Spring AMQP 연동": {
    summary: "Spring AMQP(spring-boot-starter-amqp)는 RabbitMQ 연결, 메시지 변환, 리스너 컨테이너, 재시도를 자동 구성해 준다. 발행은 RabbitTemplate, 소비는 @RabbitListener로 처리하고, 큐·Exchange·바인딩은 Bean으로 선언한다.",
    level: "중급",
    tags: ["RabbitMQ", "Spring", "Spring AMQP"],
    updated: "2026-12-10",
    analogy: "RabbitMQ 클라이언트를 직접 쓰는 것이 수동 변속 자동차라면, Spring AMQP는 자동 변속기다. 연결 관리, 채널 재사용, 직렬화 같은 기어 변경을 대신 해 준다.",
    why: "RabbitMQ Java 클라이언트를 그대로 쓰면 커넥션·채널 관리, 재연결, JSON 변환, 스레드 풀, Ack 처리를 모두 직접 구현해야 한다. Spring AMQP는 이를 표준화해 비즈니스 로직에만 집중하게 해 준다.",
    flow: [
      { title: "의존성 추가", desc: "spring-boot-starter-amqp를 추가하고 접속 정보를 설정한다." },
      { title: "토폴로지 선언", desc: "Queue, Exchange, Binding을 Bean으로 등록하면 RabbitAdmin이 시작 시 생성한다." },
      { title: "메시지 변환기", desc: "Jackson2JsonMessageConverter를 등록해 객체를 JSON으로 주고받는다." },
      { title: "발행", desc: "RabbitTemplate.convertAndSend로 Exchange와 라우팅 키를 지정해 보낸다." },
      { title: "소비", desc: "@RabbitListener 메서드가 리스너 컨테이너 스레드에서 호출된다." },
    ],
    flowNote: "발행 신뢰성은 Publisher Confirms(브로커가 받았는지)와 Returns(큐로 라우팅됐는지)로 확인한다. 소비 신뢰성은 acknowledge-mode와 재시도·DLQ 설정으로 확보한다.",
    concepts: [
      { term: "RabbitTemplate", desc: "메시지 발행·동기 수신을 담당하는 템플릿." },
      { term: "@RabbitListener", desc: "메서드를 큐 컨슈머로 등록하는 애너테이션." },
      { term: "RabbitAdmin", desc: "선언된 Queue/Exchange/Binding Bean을 브로커에 자동 생성." },
      { term: "Publisher Confirms", desc: "브로커가 메시지를 안전하게 받았는지 프로듀서에 알려 주는 기능." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  rabbitmq:
    host: localhost
    port: 5672
    username: app
    password: \${RABBIT_PASSWORD}
    publisher-confirm-type: correlated   # 발행 확인
    publisher-returns: true              # 라우팅 실패 반환
    template:
      mandatory: true
    listener:
      simple:
        acknowledge-mode: auto
        prefetch: 20
        default-requeue-rejected: false`,
      },
      {
        file: "AmqpConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
public class AmqpConfig {
    @Bean MessageConverter jsonConverter() {
        return new Jackson2JsonMessageConverter();
    }

    @Bean RabbitTemplate rabbitTemplate(ConnectionFactory cf, MessageConverter conv) {
        RabbitTemplate t = new RabbitTemplate(cf);
        t.setMessageConverter(conv);
        t.setConfirmCallback((corr, ack, cause) -> {
            if (!ack) log.error("발행 실패 id={} cause={}", corr != null ? corr.getId() : null, cause);
        });
        t.setReturnsCallback(r ->
            log.warn("라우팅 실패 key={} reply={}", r.getRoutingKey(), r.getReplyText()));
        return t;
    }
}`,
      },
      {
        file: "OrderMessaging.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class OrderMessaging {
    private final RabbitTemplate rabbitTemplate;

    public void publish(OrderCreated event) {
        rabbitTemplate.convertAndSend("order.events", "order.created", event,
            new CorrelationData(event.orderId().toString()));
    }

    @RabbitListener(queues = "order.mail")
    public void sendMail(OrderCreated event,
                         @Header(AmqpHeaders.DELIVERY_TAG) long tag) {
        mailService.sendOrderMail(event.orderId());
    }
}`,
      },
    ],
    points: [
      "Queue/Exchange/Binding을 Bean으로 선언하면 애플리케이션 시작 시 자동 생성된다.",
      "JSON 변환기를 등록하지 않으면 Java 직렬화가 쓰여 다른 언어와 호환되지 않는다.",
      "Publisher Confirms와 Returns를 켜야 \"보냈는데 사라진\" 메시지를 감지할 수 있다.",
      "리스너에서 예외가 나면 재시도·DLQ 정책을 타므로 예외를 삼키지 말고 던진다.",
    ],
    qa: [
      { q: "DB 트랜잭션과 메시지 발행을 함께 묶을 수 있나요?", a: "RabbitMQ 트랜잭션은 DB와 원자적으로 묶이지 않는다. 커밋 후 발행 실패, 발행 후 롤백이 모두 생길 수 있다. 확실히 하려면 Outbox 패턴으로 이벤트를 DB에 저장한 뒤 별도로 발행한다." },
      { q: "Spring Cloud Stream과는 무엇이 다른가요?", a: "Spring AMQP는 RabbitMQ 전용 API를 직접 쓴다. Spring Cloud Stream은 바인더 추상화 위에서 함수형 모델로 작성해 RabbitMQ와 Kafka를 바꿔 끼울 수 있다. 브로커 고유 기능을 세밀하게 쓰려면 Spring AMQP가 편하다." },
    ],
    related: ["Exchange 종류", "Dead Letter Queue와 재시도", "Outbox 패턴"],
  },

  "클러스터와 Quorum Queue": {
    summary: "RabbitMQ 클러스터는 여러 노드가 메타데이터를 공유하는 구성이다. 큐 데이터를 여러 노드에 복제해 노드 장애에도 메시지를 잃지 않게 하려면 Raft 합의 기반의 Quorum Queue를 쓴다. RabbitMQ 4.x에서 예전 미러링 클래식 큐는 제거되었다.",
    level: "심화",
    tags: ["RabbitMQ", "클러스터", "고가용성"],
    updated: "2026-12-10",
    analogy: "중요한 장부를 세 지점에 똑같이 적어 두고, 과반(2곳 이상)이 \"적었다\"고 확인해야 거래를 확정하는 것과 같다. 한 지점이 불타도 나머지 두 곳에 장부가 남아 있다.",
    why: "클러스터를 구성해도 클래식 큐는 기본적으로 한 노드에만 데이터가 있다. 그 노드가 죽으면 큐도 사용할 수 없고 메시지가 유실될 수 있다. 결제·주문처럼 유실되면 안 되는 메시지는 복제 큐가 필요하다.",
    flow: [
      { title: "클러스터 구성", desc: "보통 3대 또는 5대의 홀수 노드로 클러스터를 만든다." },
      { title: "Quorum Queue 선언", desc: "x-queue-type: quorum으로 큐를 만들면 리더 1개와 팔로워들에 복제된다." },
      { title: "쓰기", desc: "리더가 메시지를 받아 팔로워에 복제하고, 과반이 저장하면 프로듀서에 confirm을 보낸다." },
      { title: "장애", desc: "리더 노드가 죽으면 남은 노드 중 과반 투표로 새 리더를 뽑는다." },
      { title: "복구", desc: "죽었던 노드가 돌아오면 뒤처진 로그를 따라잡아 다시 팔로워가 된다." },
    ],
    flowNote: "3노드는 1대, 5노드는 2대 장애까지 견딘다. 과반을 잃으면 큐는 가용성을 포기하고 쓰기를 멈춘다(일관성 우선).",
    concepts: [
      { term: "Quorum Queue", desc: "Raft로 복제되는 내구성 큐. 데이터 안전이 최우선일 때 쓴다." },
      { term: "Raft", desc: "리더 선출과 로그 복제로 과반 합의를 이루는 분산 합의 알고리즘." },
      { term: "delivery-limit", desc: "같은 메시지의 재전달 횟수 상한. 넘으면 dead letter 처리된다. 4.0부터 기본값 20." },
      { term: "Stream", desc: "Kafka처럼 로그를 보존하고 여러 번 읽을 수 있는 RabbitMQ 큐 유형." },
    ],
    code: [
      {
        file: "QuorumConfig.java",
        lang: "Spring Boot 3",
        code: `@Bean
Queue paymentQueue() {
    return QueueBuilder.durable("payment.process")
        .quorum()                       // x-queue-type: quorum
        .deliveryLimit(5)               // 5번 넘게 재전달되면 DLX로
        .deadLetterExchange("payment.dlx")
        .build();
}`,
      },
      {
        file: "docker-compose.yml",
        lang: "YAML",
        code: `services:
  rabbit1:
    image: rabbitmq:4-management
    hostname: rabbit1
    environment:
      RABBITMQ_ERLANG_COOKIE: "same-secret-cookie"
  rabbit2:
    image: rabbitmq:4-management
    hostname: rabbit2
    environment:
      RABBITMQ_ERLANG_COOKIE: "same-secret-cookie"
  rabbit3:
    image: rabbitmq:4-management
    hostname: rabbit3
    environment:
      RABBITMQ_ERLANG_COOKIE: "same-secret-cookie"
# 각 노드에서 rabbitmqctl join_cluster rabbit@rabbit1 로 합류`,
      },
    ],
    points: [
      "클러스터를 만들어도 클래식 큐 데이터는 복제되지 않는다. 복제가 필요하면 Quorum Queue를 쓴다.",
      "노드는 홀수(3, 5)로 구성한다. 짝수는 장애 허용 수를 늘리지 못한다.",
      "Quorum Queue는 디스크 기반이라 클래식 큐보다 지연이 조금 크지만 안전하다.",
      "유실이 허용되는 임시 메시지(실시간 알림 등)는 클래식 큐로 두어 자원을 아낀다.",
    ],
    qa: [
      { q: "미러링 큐(classic mirrored queue)와 무엇이 다른가요?", a: "미러링 큐는 동기화 과정의 버그와 네트워크 분할 시 데이터 유실 문제가 있었다. Quorum Queue는 검증된 Raft 합의로 일관성을 보장한다. 미러링 큐는 3.x에서 폐기 예정이 되었고 4.0에서 제거되었다." },
      { q: "클라이언트는 어느 노드에 접속해야 하나요?", a: "어느 노드에 접속해도 내부에서 리더로 라우팅된다. 보통 로드밸런서나 클라이언트의 다중 주소 설정(addresses)으로 여러 노드를 등록해 장애 시 자동 재접속하게 한다." },
    ],
    related: ["RabbitMQ 구조와 동작", "Dead Letter Queue와 재시도", "브로커와 복제"],
  },

  "멱등성": {
    summary: "멱등성(Idempotency)은 같은 요청을 여러 번 처리해도 결과가 한 번 처리한 것과 같은 성질이다. 네트워크 재시도와 메시지 중복 전달이 일상인 분산 환경에서는 컨슈머와 API를 멱등하게 만드는 것이 기본이다.",
    level: "중급",
    tags: ["분산 시스템", "멱등성", "메시지 큐"],
    updated: "2026-12-10",
    analogy: "엘리베이터 호출 버튼이다. 한 번 누르든 열 번 누르든 엘리베이터는 한 번만 온다. 반대로 자판기 버튼은 누를 때마다 음료가 나오므로 멱등하지 않다.",
    why: "대부분의 메시지 큐는 \"최소 한 번(at-least-once)\" 전달을 보장한다. 컨슈머가 처리를 마치고 Ack를 보내기 직전에 죽으면 같은 메시지가 다시 온다. 결제 API도 타임아웃 후 클라이언트가 재시도하면 중복 요청이 들어온다. 멱등하지 않으면 이중 결제, 포인트 중복 지급이 발생한다.",
    flow: [
      { title: "고유 키 부여", desc: "요청이나 메시지마다 고유한 ID(Idempotency-Key, eventId)를 붙인다." },
      { title: "처리 이력 확인", desc: "컨슈머는 이 ID를 이미 처리했는지 먼저 확인한다." },
      { title: "처리 + 기록", desc: "처음이라면 비즈니스 로직과 처리 기록을 같은 트랜잭션으로 저장한다." },
      { title: "중복 시 무시", desc: "이미 처리한 ID면 저장된 결과를 반환하거나 그냥 Ack한다." },
    ],
    flowNote: "확인과 기록 사이에 경쟁 조건이 생기지 않도록 \"먼저 조회\"보다 \"유니크 제약으로 insert 시도\"가 안전하다. DB가 중복을 막아 준다.",
    concepts: [
      { term: "Idempotency-Key", desc: "클라이언트가 요청마다 생성해 헤더로 보내는 고유 키. 결제 API에서 흔히 쓴다." },
      { term: "at-least-once", desc: "메시지가 최소 한 번은 전달되지만 중복될 수 있는 보장 수준." },
      { term: "자연 멱등", desc: "상태를 덮어쓰는 연산(SET status = 'PAID')처럼 원래 멱등한 연산." },
      { term: "처리 이력 테이블", desc: "처리한 메시지 ID를 유니크 키로 저장하는 테이블." },
    ],
    code: [
      {
        file: "processed_message.sql",
        lang: "MySQL 8",
        code: `CREATE TABLE processed_message (
    message_id  VARCHAR(64) PRIMARY KEY,   -- 중복이면 insert 실패
    processed_at DATETIME NOT NULL
);`,
      },
      {
        file: "PointConsumer.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class PointConsumer {
    private final ProcessedMessageRepository processed;
    private final PointService pointService;

    @RabbitListener(queues = "order.point")
    @Transactional
    public void on(OrderCreated event) {
        try {
            // 같은 트랜잭션에서 먼저 이력을 넣는다
            processed.saveAndFlush(new ProcessedMessage(event.eventId()));
        } catch (DataIntegrityViolationException dup) {
            log.info("중복 메시지 무시 eventId={}", event.eventId());
            return; // 정상 종료 → Ack
        }
        pointService.earn(event.userId(), event.amount());
    }
}`,
      },
      {
        file: "PaymentController.java",
        lang: "Spring Boot 3",
        code: `@PostMapping("/payments")
public PaymentResponse pay(@RequestHeader("Idempotency-Key") String key,
                           @RequestBody PaymentRequest req) {
    // 같은 키로 이미 처리된 결과가 있으면 그대로 반환
    return idempotencyStore.find(key)
        .orElseGet(() -> idempotencyStore.save(key, paymentService.pay(req)));
}`,
      },
    ],
    points: [
      "분산 환경에서 중복은 예외가 아니라 정상 상황이다. 컨슈머는 항상 멱등하게 만든다.",
      "\"조회 후 insert\" 대신 유니크 제약으로 중복을 막아 경쟁 조건을 없앤다.",
      "처리 이력 기록과 비즈니스 로직은 같은 트랜잭션에 묶는다.",
      "증가 연산(point += 100)은 멱등하지 않으므로 키 기반 중복 제거가 필요하다.",
    ],
    qa: [
      { q: "HTTP 메서드 중 멱등한 것은 무엇인가요?", a: "GET, PUT, DELETE, HEAD, OPTIONS는 명세상 멱등이다. POST와 PATCH는 멱등을 보장하지 않으므로 결제 같은 POST에는 Idempotency-Key를 따로 둔다." },
      { q: "처리 이력 테이블이 계속 커지면 어떻게 하나요?", a: "메시지 재전달이 일어날 수 있는 기간(예: 7일)이 지난 이력은 배치로 지운다. Redis에 TTL과 함께 SETNX로 저장하는 방법도 있지만, DB 트랜잭션과 원자적으로 묶이지 않는다는 점을 고려해야 한다." },
    ],
    related: ["전달 보장", "Outbox 패턴", "Dead Letter Queue와 재시도"],
  },

  "Outbox 패턴": {
    summary: "Outbox 패턴은 비즈니스 데이터와 발행할 이벤트를 같은 DB 트랜잭션으로 outbox 테이블에 저장하고, 별도 릴레이가 그 테이블을 읽어 메시지 브로커로 발행하는 방법이다. DB 커밋과 메시지 발행의 불일치를 없앤다.",
    level: "심화",
    tags: ["분산 시스템", "Outbox", "이벤트", "트랜잭션"],
    updated: "2026-12-10",
    analogy: "회사에서 공문을 바로 우체국에 들고 가지 않고, 먼저 사내 발송함(outbox)에 넣어 두는 것이다. 발송함에 들어간 공문은 담당자가 주기적으로 모아 확실히 발송한다. 발송함에 넣는 일과 결재 기록은 한 번에 처리된다.",
    why: "\"주문 저장 → 메시지 발행\"을 순서대로 하면 두 가지 사고가 난다. 주문은 커밋됐는데 발행 직전 서버가 죽으면 이벤트가 사라진다. 반대로 발행을 먼저 하고 DB가 롤백되면 존재하지 않는 주문의 이벤트가 퍼진다. DB와 브로커는 하나의 트랜잭션으로 묶을 수 없기 때문이다(이중 쓰기 문제).",
    flow: [
      { title: "같은 트랜잭션에 저장", desc: "orders 테이블에 주문을, outbox 테이블에 이벤트를 함께 insert하고 커밋한다." },
      { title: "릴레이가 조회", desc: "폴링 스케줄러나 CDC(Debezium)가 outbox의 미발행 행을 읽는다." },
      { title: "브로커 발행", desc: "이벤트를 Kafka나 RabbitMQ로 발행한다." },
      { title: "발행 완료 표시", desc: "성공하면 행을 발행 완료로 표시하거나 삭제한다." },
      { title: "컨슈머 멱등 처리", desc: "릴레이 재시도로 중복 발행될 수 있으므로 컨슈머는 eventId로 중복을 거른다." },
    ],
    flowNote: "Outbox는 \"최소 한 번 발행\"을 보장한다. 정확히 한 번이 아니므로 컨슈머 쪽 멱등성과 짝으로 써야 완성된다.",
    concepts: [
      { term: "이중 쓰기 문제", desc: "서로 다른 두 저장소에 쓰는 작업을 원자적으로 묶을 수 없는 문제." },
      { term: "Message Relay", desc: "outbox 테이블의 이벤트를 브로커로 옮기는 컴포넌트." },
      { term: "CDC", desc: "Change Data Capture. DB 변경 로그(binlog)를 읽어 이벤트로 바꾸는 기술." },
      { term: "Debezium", desc: "MySQL·PostgreSQL 등의 변경 로그를 Kafka로 보내는 오픈소스 CDC 도구." },
    ],
    code: [
      {
        file: "outbox.sql",
        lang: "MySQL 8",
        code: `CREATE TABLE outbox_event (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_id       CHAR(36)     NOT NULL UNIQUE,
    aggregate_type VARCHAR(50)  NOT NULL,   -- 예: ORDER
    aggregate_id   VARCHAR(50)  NOT NULL,
    event_type     VARCHAR(100) NOT NULL,   -- 예: OrderCreated
    payload        JSON         NOT NULL,
    published      BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at     DATETIME(6)  NOT NULL,
    INDEX idx_unpublished (published, id)
);`,
      },
      {
        file: "OrderService.java",
        lang: "Spring Boot 3",
        code: `@Transactional
public Long order(OrderRequest req) {
    Order order = orderRepository.save(Order.of(req));
    // 같은 트랜잭션: 둘 다 커밋되거나 둘 다 롤백된다
    outboxRepository.save(OutboxEvent.of(
        "ORDER", order.getId().toString(),
        "OrderCreated", toJson(new OrderCreated(order.getId(), order.getAmount()))
    ));
    return order.getId();
}`,
      },
      {
        file: "OutboxRelay.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class OutboxRelay {
    private final OutboxRepository outbox;
    private final KafkaTemplate<String, String> kafka;

    @Scheduled(fixedDelay = 500)
    @Transactional
    public void relay() {
        List<OutboxEvent> events = outbox.findTop100ByPublishedFalseOrderByIdAsc();
        for (OutboxEvent e : events) {
            // 같은 aggregate는 같은 키 → 같은 파티션 → 순서 유지
            kafka.send("order-events", e.getAggregateId(), e.getPayload()).join();
            e.markPublished();
        }
    }
}`,
      },
    ],
    points: [
      "비즈니스 데이터와 이벤트를 한 트랜잭션으로 저장해 \"저장은 됐는데 발행이 안 됨\"을 없앤다.",
      "릴레이는 폴링(구현이 쉬움) 또는 CDC(지연이 짧고 DB 부하가 적음)로 만든다.",
      "릴레이는 재시도 중 중복 발행할 수 있으므로 컨슈머는 반드시 멱등해야 한다.",
      "여러 인스턴스에서 폴링하면 중복 처리되므로 SELECT ... FOR UPDATE SKIP LOCKED나 단일 리더로 막는다.",
    ],
    qa: [
      { q: "@TransactionalEventListener(AFTER_COMMIT)로 발행하면 안 되나요?", a: "커밋 후 발행이므로 롤백된 이벤트가 나가는 문제는 막는다. 하지만 커밋 직후 발행 전에 서버가 죽으면 이벤트는 사라진다. 유실이 허용되지 않으면 Outbox가 필요하다." },
      { q: "outbox 테이블은 언제 지우나요?", a: "발행 완료된 행은 감사·재처리용으로 며칠 보관한 뒤 배치로 지운다. CDC 방식이라면 insert 직후 바로 delete해도 binlog에는 남으므로 테이블을 작게 유지할 수 있다." },
    ],
    related: ["멱등성", "Saga 패턴", "Spring Kafka 연동"],
  },

  "Saga 패턴": {
    summary: "Saga는 여러 서비스에 걸친 긴 트랜잭션을 서비스별 로컬 트랜잭션의 연속으로 나누고, 중간에 실패하면 이미 끝난 단계를 보상 트랜잭션으로 되돌리는 패턴이다. 분산 환경에서 2PC 없이 데이터 정합성을 맞추는 방법이다.",
    level: "심화",
    tags: ["분산 시스템", "Saga", "MSA", "트랜잭션"],
    updated: "2026-12-10",
    analogy: "여행 예약과 같다. 항공권, 호텔, 렌터카를 차례로 예약하다가 렌터카가 실패하면, 이미 한 호텔 예약과 항공권 예약을 각각 취소한다. 한 번에 원자적으로 묶을 수 없으니 취소 절차를 미리 준비해 두는 것이다.",
    why: "MSA에서는 주문, 결제, 재고 서비스가 DB를 각자 갖는다. 하나의 DB 트랜잭션으로 묶을 수 없고, 2PC(2단계 커밋)는 느리고 코디네이터 장애에 취약하며 대부분의 브로커·NoSQL이 지원하지 않는다. 그래서 \"실패하면 되돌린다\"는 보상 방식으로 결과적 일관성을 맞춘다.",
    flow: [
      { title: "주문 생성", desc: "주문 서비스가 주문을 PENDING 상태로 저장하고 이벤트를 발행한다." },
      { title: "재고 차감", desc: "재고 서비스가 재고를 예약하고 성공 이벤트를 발행한다." },
      { title: "결제", desc: "결제 서비스가 결제를 시도한다." },
      { title: "실패 시 보상", desc: "결제가 실패하면 재고 예약 취소 → 주문 취소 순으로 보상 트랜잭션을 실행한다." },
      { title: "성공 시 확정", desc: "모두 성공하면 주문을 APPROVED로 바꾼다." },
    ],
    flowNote: "Saga는 격리성(Isolation)이 없다. 중간 상태(PENDING)가 다른 요청에 보이므로, 상태 값으로 \"확정 전\"임을 표시하고 시맨틱 락처럼 다뤄야 한다.",
    concepts: [
      { term: "코레오그래피", desc: "중앙 조정자 없이 각 서비스가 이벤트를 구독하고 다음 단계를 스스로 진행하는 방식." },
      { term: "오케스트레이션", desc: "Saga 오케스트레이터가 각 서비스에 명령을 보내고 결과에 따라 다음 단계를 지시하는 방식." },
      { term: "보상 트랜잭션", desc: "이미 커밋된 작업의 효과를 의미적으로 되돌리는 작업. 예: 결제 취소, 재고 복원." },
      { term: "피벗 트랜잭션", desc: "이 단계 이후로는 되돌리지 않고 끝까지 진행하는 분기점." },
    ],
    code: [
      {
        file: "saga-flow.txt",
        lang: "Text",
        code: `[코레오그래피]
Order ──OrderCreated──▶ Inventory ──StockReserved──▶ Payment
                                                       │
          ◀──OrderCancelled── Inventory ◀──PaymentFailed┘
                 (보상: 재고 복원)       (보상: 주문 취소)

[오케스트레이션]
            ┌──▶ Inventory: reserve()
Orchestrator├──▶ Payment:   pay()      실패!
            ├──▶ Inventory: release()  (보상)
            └──▶ Order:     cancel()   (보상)`,
      },
      {
        file: "OrderSagaOrchestrator.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class OrderSagaOrchestrator {
    private final InventoryClient inventory;
    private final PaymentClient payment;
    private final OrderRepository orders;

    public void run(Long orderId) {
        Order order = orders.findById(orderId).orElseThrow();
        try {
            inventory.reserve(order.getItems());
        } catch (Exception e) {
            order.cancel("재고 부족");
            orders.save(order);
            return;
        }
        try {
            payment.pay(order.getId(), order.getAmount());
        } catch (Exception e) {
            inventory.release(order.getItems()); // 보상
            order.cancel("결제 실패");             // 보상
            orders.save(order);
            return;
        }
        order.approve();
        orders.save(order);
    }
}
// 실제 운영에서는 단계별 상태를 DB에 저장해
// 오케스트레이터가 재시작돼도 이어서 진행할 수 있게 한다.`,
      },
    ],
    points: [
      "Saga는 로컬 트랜잭션 + 보상 트랜잭션으로 분산 트랜잭션을 대신한다.",
      "서비스가 적고 흐름이 단순하면 코레오그래피, 단계가 많고 복잡하면 오케스트레이션이 관리하기 쉽다.",
      "보상 트랜잭션도 실패할 수 있으므로 재시도 가능하고 멱등하게 만든다.",
      "중간 상태가 외부에 보이므로 PENDING 같은 상태 값으로 확정 여부를 구분한다.",
    ],
    qa: [
      { q: "보상 트랜잭션이 \"롤백\"과 다른 점은 무엇인가요?", a: "롤백은 커밋 전 변경을 없던 일로 만든다. 보상은 이미 커밋된 결과를 새 트랜잭션으로 상쇄한다. 예를 들어 결제 취소는 결제 기록을 지우는 것이 아니라 취소 기록을 새로 남긴다. 메일 발송처럼 되돌릴 수 없는 작업은 Saga의 마지막에 둔다." },
      { q: "오케스트레이터가 단일 장애 지점이 되지 않나요?", a: "상태를 DB에 영속화하고 여러 인스턴스로 띄우면 된다. Temporal, Camunda 같은 워크플로 엔진은 상태 저장과 재시도를 기본으로 제공해 오케스트레이터를 안정적으로 만들 수 있다." },
    ],
    related: ["Outbox 패턴", "멱등성", "MSA vs 모놀리식"],
  },

  "Redis 분산 락": {
    summary: "분산 락은 여러 서버 인스턴스가 같은 자원을 동시에 수정하지 못하게 막는 잠금이다. Redis에서는 SET key value NX PX 명령으로 원자적으로 락을 잡고, 자기 값일 때만 지우는 Lua 스크립트로 해제한다. Java에서는 Redisson을 많이 쓴다.",
    level: "심화",
    tags: ["Redis", "분산 락", "동시성"],
    updated: "2026-12-10",
    analogy: "공용 회의실 열쇠가 하나뿐인 것이다. 열쇠를 가진 사람만 들어갈 수 있고, 일정 시간이 지나면 열쇠가 자동으로 관리실로 돌아온다. 그래야 누가 열쇠를 들고 퇴근해도 회의실이 영원히 잠기지 않는다.",
    why: "synchronized나 ReentrantLock은 한 JVM 안에서만 동작한다. 서버가 3대면 각 서버의 락은 서로를 모른다. 선착순 쿠폰, 재고 차감, 중복 결제 방지처럼 서버 여러 대가 같은 데이터를 다룰 때는 모든 서버가 공유하는 락이 필요하다.",
    flow: [
      { title: "락 획득 시도", desc: "SET lock:coupon:1 {uuid} NX PX 3000 으로 키가 없을 때만 저장한다." },
      { title: "실패 시 대기", desc: "이미 누군가 잡고 있으면 재시도하거나(스핀) Pub/Sub 알림을 기다린다(Redisson)." },
      { title: "임계 구역 실행", desc: "락을 잡은 인스턴스만 재고 차감 같은 작업을 수행한다." },
      { title: "소유자 확인 후 해제", desc: "키 값이 내 uuid일 때만 DEL한다. Lua 스크립트로 원자적으로 처리한다." },
      { title: "TTL 만료", desc: "서버가 죽어 해제하지 못해도 TTL이 지나면 락이 풀린다." },
    ],
    flowNote: "TTL보다 작업이 오래 걸리면 락이 먼저 풀려 다른 인스턴스가 들어온다. Redisson의 Watchdog은 leaseTime을 지정하지 않았을 때 락을 자동으로 연장해 이 문제를 줄여 준다.",
    concepts: [
      { term: "SET NX PX", desc: "키가 없을 때만(NX) 만료 시간(PX, ms)과 함께 저장하는 원자 명령." },
      { term: "Redisson", desc: "Redis 기반 분산 락·자료구조를 제공하는 Java 클라이언트." },
      { term: "Watchdog", desc: "락을 잡은 동안 주기적으로 TTL을 늘려 주는 Redisson 기능." },
      { term: "Fencing Token", desc: "락 획득 시 증가하는 번호를 함께 주어, 오래된 락 소유자의 쓰기를 저장소에서 거부하게 하는 기법." },
    ],
    code: [
      {
        file: "lock.redis",
        lang: "Text",
        code: `# 획득: 키가 없을 때만, 3초 만료
SET lock:coupon:1 "c0ffee-uuid" NX PX 3000

# 해제: 내 값일 때만 삭제 (Lua로 원자 실행)
EVAL "if redis.call('get', KEYS[1]) == ARGV[1] then
        return redis.call('del', KEYS[1])
      else return 0 end" 1 lock:coupon:1 "c0ffee-uuid"`,
      },
      {
        file: "CouponService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class CouponService {
    private final RedissonClient redisson;
    private final CouponIssuer issuer;

    public void issue(Long couponId, Long userId) {
        RLock lock = redisson.getLock("lock:coupon:" + couponId);
        boolean acquired = false;
        try {
            // 최대 2초 대기, leaseTime 생략 → Watchdog이 자동 연장
            acquired = lock.tryLock(2, TimeUnit.SECONDS);
            if (!acquired) throw new IllegalStateException("잠시 후 다시 시도해 주세요");

            issuer.issue(couponId, userId); // 별도 빈의 @Transactional 메서드
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
        } finally {
            if (acquired && lock.isHeldByCurrentThread()) lock.unlock();
        }
    }
}`,
      },
    ],
    points: [
      "락 획득은 SET NX PX 한 명령으로 원자적으로 해야 한다. SETNX 후 EXPIRE는 그 사이에 죽으면 영원히 잠긴다.",
      "해제할 때는 반드시 내 락인지 확인한다. 남의 락을 지우면 동시성 보장이 깨진다.",
      "트랜잭션 커밋 전에 락을 풀면 다른 요청이 커밋 전 데이터를 읽는다. 락 범위가 트랜잭션을 감싸야 한다.",
      "Redis 단일 노드는 장애 시 락이 사라질 수 있다. 정합성이 극도로 중요하면 DB 락이나 fencing token을 함께 쓴다.",
    ],
    qa: [
      { q: "DB 비관적 락(SELECT FOR UPDATE)과 비교하면 어떤가요?", a: "DB 락은 별도 인프라 없이 트랜잭션과 함께 정확히 동작하지만, 락 대기가 DB 커넥션을 점유해 트래픽이 몰리면 DB가 병목이 된다. Redis 락은 DB 부하를 줄이고 여러 자원을 묶는 락에도 쓰기 좋지만, 운영 대상이 늘고 장애 시나리오를 따져야 한다." },
      { q: "Redlock은 꼭 써야 하나요?", a: "Redlock은 독립된 Redis 여러 대 중 과반에서 락을 잡는 알고리즘이다. 시계 오차와 GC 멈춤에 대한 논쟁이 있어 만능은 아니다. 대부분의 서비스는 단일(또는 복제) Redis + 멱등성 + DB 제약 조건 조합으로 충분하다." },
    ],
    related: ["Redis 자료구조", "멱등성", "트랜잭션과 격리 수준"],
  },

  "백프레셔": {
    summary: "백프레셔(Backpressure)는 처리하는 쪽이 감당할 수 있는 만큼만 받도록, 생산 속도를 소비 속도에 맞추는 흐름 제어다. 이게 없으면 빠른 생산자가 느린 소비자의 메모리를 가득 채워 시스템이 무너진다.",
    level: "심화",
    tags: ["분산 시스템", "백프레셔", "성능", "Reactive"],
    updated: "2026-12-10",
    analogy: "컨베이어 벨트 끝의 포장 담당자가 \"잠깐, 천천히!\" 하고 외치면 앞 공정이 속도를 줄이는 것이다. 외칠 방법이 없으면 상자가 바닥에 쏟아진다.",
    why: "초당 1만 건을 생산하는데 소비는 초당 1천 건이면 차이 9천 건이 어딘가에 쌓인다. 무한 버퍼에 쌓으면 OOM으로 죽고, 무작정 버리면 데이터가 사라진다. 속도 차이를 감지하고 생산을 늦추거나, 버퍼를 제한하거나, 의도적으로 버리는 정책을 정해야 한다.",
    flow: [
      { title: "속도 차이 발생", desc: "트래픽 급증이나 하위 시스템 지연으로 소비가 생산을 따라가지 못한다." },
      { title: "신호 전달", desc: "소비자가 \"N개만 더 받겠다\"(request(n))거나 버퍼가 차면 생산자에게 신호가 간다." },
      { title: "생산 조절", desc: "생산자는 속도를 늦추거나 멈춘다(pull 기반)." },
      { title: "넘칠 때 정책", desc: "그래도 넘치면 버퍼링, 최신만 유지, 버리기, 에러 중 하나를 선택한다." },
    ],
    flowNote: "메시지 큐 자체가 거대한 버퍼 역할을 하지만 무한하지 않다. 큐 길이 제한, prefetch, 컨슈머 랙 모니터링이 시스템 차원의 백프레셔 장치다.",
    concepts: [
      { term: "Push vs Pull", desc: "push는 생산자가 밀어 넣고, pull은 소비자가 가져간다. pull이 백프레셔에 유리하다." },
      { term: "request(n)", desc: "Reactive Streams에서 구독자가 받을 개수를 요청하는 신호." },
      { term: "Bounded Queue", desc: "크기가 제한된 큐. 가득 차면 생산자를 막거나 거절한다." },
      { term: "Load Shedding", desc: "과부하 시 일부 요청을 의도적으로 거절해 나머지를 살리는 전략." },
    ],
    code: [
      {
        file: "ReactorBackpressure.java",
        lang: "Spring Boot 3",
        code: `Flux.range(1, 1_000_000)                 // 빠른 생산자
    .onBackpressureBuffer(10_000,          // 버퍼는 1만 개까지만
        dropped -> log.warn("drop {}", dropped),
        BufferOverflowStrategy.DROP_OLDEST)
    .publishOn(Schedulers.boundedElastic(), 256) // 256개씩 요청
    .flatMap(this::saveToDb, 16)           // 동시에 16개만 처리
    .subscribe();`,
      },
      {
        file: "BoundedExecutor.java",
        lang: "Spring Boot 3",
        code: `// 스레드 풀 큐를 제한하고, 넘치면 호출자 스레드가 직접 실행
// → 호출자가 자연스럽게 느려져 생산 속도가 줄어든다
ThreadPoolExecutor executor = new ThreadPoolExecutor(
    8, 8, 0L, TimeUnit.MILLISECONDS,
    new ArrayBlockingQueue<>(1000),                // Bounded
    new ThreadPoolExecutor.CallerRunsPolicy()      // 백프레셔
);`,
      },
    ],
    points: [
      "무한 버퍼는 문제를 늦출 뿐 해결하지 않는다. 버퍼는 항상 제한한다.",
      "pull 기반(prefetch, request(n), Kafka poll)은 소비자가 속도를 정하므로 백프레셔에 유리하다.",
      "넘칠 때의 정책(대기, 버리기, 거절)은 데이터의 중요도에 따라 명시적으로 정한다.",
      "flatMap의 concurrency, 스레드 풀 크기, 커넥션 풀 크기도 모두 백프레셔 장치다.",
    ],
    qa: [
      { q: "Kafka에서 백프레셔는 어떻게 동작하나요?", a: "Kafka 컨슈머는 poll로 직접 가져가는 pull 방식이라 처리 속도만큼만 읽는다. 못 따라가면 컨슈머 랙이 쌓일 뿐 컨슈머가 터지지는 않는다. 대신 랙을 모니터링하고 파티션과 컨슈머를 늘려 대응한다." },
      { q: "HTTP API에서는 백프레셔를 어떻게 구현하나요?", a: "Rate Limiting과 동시 요청 수 제한(벌크헤드)으로 받을 수 있는 만큼만 받고, 넘치면 429나 503을 Retry-After 헤더와 함께 돌려준다. 클라이언트는 지수 백오프로 재시도한다." },
    ],
    related: ["Prefetch와 작업 분배", "Rate Limiting", "컨슈머 랙 모니터링"],
  },

  "수평 확장": {
    summary: "수평 확장(Scale-out)은 서버 대수를 늘려 처리량을 키우는 방법이다. 이를 위해서는 애플리케이션이 상태를 서버 안에 들고 있지 않아야(stateless) 하고, 앞단에 로드밸런서가 요청을 나눠 줘야 한다.",
    level: "중급",
    tags: ["확장성", "Scale-out", "아키텍처"],
    updated: "2026-12-10",
    analogy: "손님이 늘어나서 계산대를 하나 더 여는 것이다. 단, 모든 계산대가 같은 가격표와 같은 재고 시스템을 봐야 한다. 계산대마다 자기 장부를 따로 쓰면 손님이 어느 계산대로 가느냐에 따라 결과가 달라진다.",
    why: "서버 한 대의 사양을 올리는 수직 확장은 한계가 있고 비싸며, 그 서버가 죽으면 서비스 전체가 멈춘다. 수평 확장은 저렴한 서버를 여러 대 두고 필요할 때 더 붙일 수 있으며, 한 대가 죽어도 나머지가 버틴다.",
    flow: [
      { title: "상태 외부화", desc: "세션은 Redis, 파일은 S3, 데이터는 DB로 옮겨 서버를 stateless하게 만든다." },
      { title: "로드밸런서 배치", desc: "ALB나 Nginx가 요청을 여러 인스턴스에 분배한다." },
      { title: "인스턴스 추가", desc: "같은 이미지로 인스턴스를 더 띄운다. 오토스케일링이 지표를 보고 자동으로 늘린다." },
      { title: "병목 이동 확인", desc: "앱 서버를 늘리면 병목이 DB로 옮겨간다. 캐시, 읽기 복제, 샤딩으로 데이터 계층도 확장한다." },
    ],
    flowNote: "앱 서버는 수평 확장이 쉽지만 데이터베이스는 어렵다. 그래서 \"앱은 stateless로 늘리고, 데이터 계층은 캐시와 복제로 부하를 줄인다\"가 일반적인 순서다.",
    concepts: [
      { term: "Stateless", desc: "요청 처리에 필요한 상태를 서버 메모리에 보관하지 않는 설계." },
      { term: "Sticky Session", desc: "같은 사용자를 항상 같은 서버로 보내는 방식. 상태 공유 문제를 피하지만 확장성과 장애 대응이 나빠진다." },
      { term: "오토스케일링", desc: "CPU, 요청 수 같은 지표에 따라 인스턴스 수를 자동 조절." },
      { term: "공유 자원 병목", desc: "앱 서버를 늘려도 DB 커넥션, 외부 API 한도 같은 공유 자원이 한계를 만든다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `# 세션을 Redis로 옮겨 어느 서버로 와도 같은 로그인 상태
spring:
  session:
    store-type: redis   # spring-session-data-redis 의존성
  data:
    redis:
      host: redis.internal
      port: 6379

# DB 커넥션: 인스턴스 수 × pool 크기가 DB max_connections를 넘지 않게
  datasource:
    hikari:
      maximum-pool-size: 20   # 10대 → 200 커넥션`,
      },
      {
        file: "checklist.txt",
        lang: "Text",
        code: `수평 확장 전 체크리스트
[ ] 세션/로그인 상태를 서버 메모리에 두지 않는가? (Redis, JWT)
[ ] 업로드 파일을 로컬 디스크에 저장하지 않는가? (S3)
[ ] @Scheduled 배치가 모든 인스턴스에서 중복 실행되지 않는가? (ShedLock)
[ ] 로컬 캐시 불일치를 허용할 수 있는가? (아니면 Redis 캐시)
[ ] 인스턴스 수 × 커넥션 풀 ≤ DB 최대 커넥션인가?
[ ] 로그를 중앙(ELK, Loki)으로 모으는가?`,
      },
    ],
    points: [
      "수평 확장의 전제 조건은 stateless 애플리케이션이다.",
      "세션, 파일, 스케줄러, 로컬 캐시처럼 서버에 붙은 상태를 먼저 찾아 외부로 뺀다.",
      "앱을 늘리면 병목은 DB로 옮겨간다. 커넥션 수 합계를 반드시 계산한다.",
      "한 대가 죽어도 서비스가 유지되므로 가용성도 함께 올라간다.",
    ],
    qa: [
      { q: "수평 확장하면 처리량이 서버 대수만큼 늘어나나요?", a: "공유 자원이 없을 때만 선형에 가깝다. 실제로는 DB, 캐시, 락, 외부 API가 병목이 되어 어느 지점부터 늘려도 처리량이 오르지 않는다. 부하 테스트로 병목을 찾고 그 계층을 확장해야 한다." },
      { q: "@Scheduled 작업은 서버가 여러 대일 때 어떻게 하나요?", a: "모든 인스턴스에서 동시에 실행되므로 ShedLock처럼 DB나 Redis 락으로 한 대만 실행되게 하거나, 배치 전용 인스턴스·Kubernetes CronJob으로 분리한다." },
    ],
    related: ["수직 vs 수평 확장", "로드밸런싱", "캐시 계층", "HPA 오토스케일링"],
  },

  "캐시 계층": {
    summary: "캐시 계층은 브라우저, CDN, 애플리케이션 로컬 캐시, 분산 캐시(Redis), DB 버퍼 풀처럼 여러 단계에 데이터를 복사해 두어, 느린 원본까지 가지 않고 가까운 곳에서 응답하게 하는 구조다. 위로 갈수록 빠르고 작으며, 무효화가 어렵다.",
    level: "중급",
    tags: ["캐시", "Redis", "성능", "CDN"],
    updated: "2026-12-10",
    analogy: "책을 찾을 때 책상 위(로컬 캐시) → 내 책장(Redis) → 학교 도서관(DB) → 국립 도서관(외부 API) 순으로 찾는 것이다. 자주 보는 책일수록 가까이 둔다.",
    why: "대용량 트래픽의 대부분은 읽기이고, 그중 상당수는 같은 데이터를 반복해서 읽는다. 모든 요청이 DB까지 가면 DB가 가장 먼저 무너진다. 계층별로 캐시를 두면 DB 부하는 줄고 응답 시간은 수십 배 빨라진다.",
    flow: [
      { title: "브라우저 캐시", desc: "Cache-Control 헤더로 정적 파일을 사용자 PC에 저장한다." },
      { title: "CDN", desc: "전 세계 엣지 서버가 이미지·JS·일부 API 응답을 캐시한다." },
      { title: "로컬 캐시", desc: "애플리케이션 메모리(Caffeine)에 아주 자주 읽는 작은 데이터를 둔다. 네트워크 비용 0." },
      { title: "분산 캐시", desc: "Redis에 인스턴스 간 공유할 데이터를 둔다." },
      { title: "DB", desc: "캐시 미스일 때만 원본을 읽고, 결과를 위 계층에 채운다." },
    ],
    flowNote: "캐시 계층이 많을수록 무효화 경로도 많아진다. 데이터가 바뀌었을 때 어느 계층을 언제 지울지, 혹은 TTL로 자연 만료를 기다릴지 데이터마다 정해 둬야 한다.",
    concepts: [
      { term: "Hit Ratio", desc: "전체 조회 중 캐시에서 응답한 비율. 캐시 효과의 핵심 지표." },
      { term: "Cache Stampede", desc: "인기 키가 만료되는 순간 수많은 요청이 동시에 DB로 몰리는 현상." },
      { term: "2단계 캐시", desc: "로컬(L1) + Redis(L2)를 함께 써서 네트워크 비용까지 줄이는 구성." },
      { term: "TTL Jitter", desc: "만료 시간에 무작위 값을 더해 키들이 동시에 만료되지 않게 하는 기법." },
    ],
    code: [
      {
        file: "CacheConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@EnableCaching
public class CacheConfig {
    // L1: 로컬 Caffeine (짧은 TTL, 작은 크기)
    @Bean CacheManager localCacheManager() {
        CaffeineCacheManager m = new CaffeineCacheManager("categories");
        m.setCaffeine(Caffeine.newBuilder()
            .maximumSize(1_000)
            .expireAfterWrite(Duration.ofSeconds(30)));
        return m;
    }

    // L2: Redis (인스턴스 간 공유)
    @Bean @Primary
    CacheManager redisCacheManager(RedisConnectionFactory cf) {
        return RedisCacheManager.builder(cf)
            .cacheDefaults(RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(Duration.ofMinutes(10)))
            .build();
    }
}`,
      },
      {
        file: "ProductService.java",
        lang: "Spring Boot 3",
        code: `@Cacheable(cacheNames = "categories", cacheManager = "localCacheManager")
public List<Category> categories() {        // 거의 안 바뀌는 데이터 → 로컬
    return categoryRepository.findAll();
}

@Cacheable(cacheNames = "product", key = "#id", sync = true) // stampede 방지
public ProductDto product(Long id) {        // 공유 데이터 → Redis
    return ProductDto.from(productRepository.findById(id).orElseThrow());
}

@CacheEvict(cacheNames = "product", key = "#id")
public void update(Long id, ProductUpdate req) { /* ... */ }`,
      },
    ],
    points: [
      "사용자에 가까운 계층일수록 빠르지만 무효화가 어렵다. 브라우저 캐시는 서버에서 지울 수 없다.",
      "로컬 캐시는 인스턴스마다 값이 다를 수 있으므로 잘 바뀌지 않거나 약간 낡아도 되는 데이터에만 쓴다.",
      "인기 키 만료 시 Cache Stampede를 막기 위해 sync, 락, TTL jitter, 미리 갱신을 쓴다.",
      "Hit Ratio, 메모리 사용량, eviction 수를 모니터링해 캐시 효과를 확인한다.",
    ],
    qa: [
      { q: "로컬 캐시와 Redis 캐시 중 무엇을 써야 하나요?", a: "카테고리, 설정값처럼 작고 거의 안 바뀌며 조금 늦게 반영돼도 되는 데이터는 로컬, 상품·사용자처럼 여러 서버가 같은 값을 봐야 하는 데이터는 Redis에 둔다. 둘을 L1/L2로 함께 쓰면 Redis 왕복도 줄일 수 있다." },
      { q: "캐시와 DB의 데이터가 어긋나면 어떻게 하나요?", a: "완벽한 동기화는 어렵다. 쓰기 시 캐시 삭제(Cache-Aside + evict)와 짧은 TTL을 함께 써서 불일치 시간을 제한한다. 결제 금액처럼 절대 어긋나면 안 되는 데이터는 캐시하지 않고 원본을 읽는다." },
    ],
    related: ["Redis 캐시 전략", "CDN", "수평 확장"],
  },

  "Rate Limiting": {
    summary: "Rate Limiting은 일정 시간 동안 받을 수 있는 요청 수를 제한해 서비스를 과부하와 남용에서 보호하는 기법이다. 토큰 버킷, 슬라이딩 윈도우 같은 알고리즘을 쓰고, 여러 서버에서는 Redis로 카운트를 공유한다. 초과 요청에는 429 Too Many Requests를 돌려준다.",
    level: "중급",
    tags: ["Rate Limiting", "트래픽", "보안", "Redis"],
    updated: "2026-12-10",
    analogy: "놀이공원 입장 게이트다. 1분에 100명씩만 들여보내고, 넘치면 줄을 서거나 다음에 오라고 안내한다. 안에 있는 놀이기구(서버)가 감당할 수 있는 인원만 들어간다.",
    why: "봇의 무차별 대입 로그인, 크롤러의 과도한 호출, 클라이언트 버그로 인한 무한 재시도는 정상 사용자까지 피해를 준다. 외부 유료 API를 쓰는 기능은 남용되면 비용이 폭증한다. 사용자·IP·API 키 단위로 한도를 두면 시스템과 비용을 함께 지킬 수 있다.",
    flow: [
      { title: "식별", desc: "요청에서 제한 기준(사용자 ID, IP, API 키, 엔드포인트)을 뽑는다." },
      { title: "카운트 확인", desc: "알고리즘에 따라 현재 남은 허용량을 계산한다." },
      { title: "허용", desc: "남아 있으면 처리하고 허용량을 줄인다." },
      { title: "거절", desc: "초과하면 429와 Retry-After 헤더를 돌려준다." },
      { title: "응답 헤더", desc: "RateLimit-Limit, RateLimit-Remaining 등으로 남은 한도를 알려 준다." },
    ],
    flowNote: "제한은 여러 계층에 둔다. 엣지(CDN/WAF)에서 IP 단위로 거칠게, API 게이트웨이에서 키 단위로, 애플리케이션에서 기능 단위로 세밀하게 막는다.",
    concepts: [
      { term: "토큰 버킷", desc: "일정 속도로 토큰이 채워지고 요청마다 하나씩 쓴다. 버킷 크기만큼 순간 버스트를 허용한다." },
      { term: "리키 버킷", desc: "요청을 큐에 넣고 일정 속도로만 흘려보낸다. 출력이 매끄럽다." },
      { term: "고정 윈도우", desc: "1분 단위로 카운트를 리셋한다. 경계 시점에 2배 요청이 들어올 수 있다." },
      { term: "슬라이딩 윈도우", desc: "최근 N초를 기준으로 세어 경계 문제를 줄인다." },
    ],
    code: [
      {
        file: "rate_limit.lua",
        lang: "Text",
        code: `-- 고정 윈도우 카운터 (Redis Lua, 원자 실행)
-- KEYS[1] = rl:{userId}:{epochMinute}, ARGV[1] = limit, ARGV[2] = window(초)
local current = redis.call('INCR', KEYS[1])
if current == 1 then
  redis.call('EXPIRE', KEYS[1], ARGV[2])
end
if current > tonumber(ARGV[1]) then
  return 0   -- 거절
end
return 1     -- 허용`,
      },
      {
        file: "RateLimitFilter.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class RateLimitFilter extends OncePerRequestFilter {
    private final StringRedisTemplate redis;
    private final RedisScript<Long> rateLimitScript; // 위 Lua 스크립트

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res,
                                    FilterChain chain) throws ServletException, IOException {
        String user = resolveUser(req);
        long minute = Instant.now().getEpochSecond() / 60;
        String key = "rl:" + user + ":" + minute;

        Long ok = redis.execute(rateLimitScript, List.of(key), "100", "60");
        if (ok == null || ok == 0) {
            res.setStatus(429);
            res.setHeader("Retry-After", "60");
            res.getWriter().write("{\\"message\\":\\"요청이 너무 많습니다\\"}");
            return;
        }
        chain.doFilter(req, res);
    }
}`,
      },
    ],
    points: [
      "서버가 여러 대면 로컬 카운터로는 한도를 지킬 수 없다. Redis처럼 공유 저장소에서 원자적으로 센다.",
      "토큰 버킷은 버스트를 허용해 사용자 경험이 좋고, 고정 윈도우는 구현이 가장 단순하다.",
      "초과 시 429와 Retry-After를 주어 클라이언트가 올바르게 재시도하게 한다.",
      "로그인, 인증 코드 발송, 유료 외부 API 호출 기능에는 특히 엄격한 한도를 둔다.",
    ],
    qa: [
      { q: "Rate Limiter 자체(Redis)가 죽으면 어떻게 하나요?", a: "fail-open(제한 없이 통과)과 fail-closed(모두 거절) 중 선택해야 한다. 일반 API는 서비스 가용성을 위해 fail-open, 로그인·결제처럼 남용 위험이 큰 곳은 fail-closed나 로컬 제한기로 대체하는 경우가 많다." },
      { q: "Spring에서 쓸 만한 라이브러리가 있나요?", a: "Bucket4j가 토큰 버킷을 구현하고 Redis·JCache 백엔드를 지원한다. Spring Cloud Gateway를 쓴다면 RequestRateLimiter 필터가 Redis 기반 토큰 버킷을 기본 제공한다." },
    ],
    related: ["백프레셔", "Redis 자료구조", "로드밸런싱"],
  },

  "대용량 배치 처리": {
    summary: "대용량 배치 처리는 수백만~수억 건의 데이터를 정해진 시간 안에 안정적으로 처리하는 작업이다. 핵심은 전체를 한 번에 메모리에 올리지 않고 청크 단위로 읽고 쓰기, 실패 지점부터 재시작하기, 병렬화로 시간을 줄이기다. Java에서는 Spring Batch가 표준이다.",
    level: "심화",
    tags: ["배치", "Spring Batch", "대용량", "성능"],
    updated: "2026-12-10",
    analogy: "이삿짐을 옮길 때 집 전체를 한 번에 들 수는 없으니 상자 단위로 나눠 옮기고, 몇 번째 상자까지 옮겼는지 체크리스트에 적어 두는 것이다. 중간에 비가 와서 멈춰도 다음 날 체크리스트를 보고 이어서 옮긴다.",
    why: "findAll()로 1천만 건을 읽으면 OOM이 난다. 한 트랜잭션으로 처리하면 언두 로그가 폭발하고 락이 오래 잡혀 서비스가 멈춘다. 900만 건째에서 실패했는데 처음부터 다시 돌리면 시간이 두 배가 된다. 청크 처리, 커밋 간격, 재시작 정보가 필요하다.",
    flow: [
      { title: "Reader", desc: "커서나 페이징(키셋 기반)으로 데이터를 조금씩 읽는다." },
      { title: "Processor", desc: "한 건씩 변환·검증하고, 걸러낼 데이터는 null을 반환한다." },
      { title: "Writer", desc: "청크(예: 1000건)가 모이면 bulk insert/update로 한 번에 쓰고 커밋한다." },
      { title: "메타데이터 기록", desc: "JobRepository에 몇 번째 청크까지 성공했는지 저장한다." },
      { title: "재시작·병렬화", desc: "실패 시 마지막 커밋 지점부터 재시작하고, 파티셔닝으로 범위를 나눠 동시에 처리한다." },
    ],
    flowNote: "OFFSET 페이징은 뒤로 갈수록 느려지고, 처리 중 데이터가 바뀌면 누락·중복이 생긴다. id > :lastId 같은 키셋(No-Offset) 방식이나 커서 리더를 쓴다.",
    concepts: [
      { term: "Chunk", desc: "한 트랜잭션으로 묶어 처리하는 건수 단위." },
      { term: "JobRepository", desc: "Job/Step 실행 상태를 DB에 기록해 재시작을 가능하게 하는 저장소." },
      { term: "Skip/Retry", desc: "특정 예외는 건너뛰거나(skip) 몇 번 다시 시도(retry)하는 정책." },
      { term: "Partitioning", desc: "데이터 범위를 나눠 여러 스레드나 서버에서 Step을 병렬 실행하는 방식." },
    ],
    code: [
      {
        file: "SettlementJobConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@RequiredArgsConstructor
public class SettlementJobConfig {
    private final JobRepository jobRepository;
    private final PlatformTransactionManager tx;
    private final DataSource dataSource;

    @Bean Job settlementJob(Step settleStep) {
        return new JobBuilder("settlementJob", jobRepository)
            .start(settleStep)
            .build();
    }

    @Bean Step settleStep() {
        return new StepBuilder("settleStep", jobRepository)
            .<Order, Settlement>chunk(1000, tx)       // 1000건마다 커밋
            .reader(orderReader(null))
            .processor(order -> order.isCancelled() ? null : Settlement.from(order))
            .writer(settlementWriter())
            .faultTolerant()
            .skip(InvalidOrderException.class).skipLimit(100)
            .retry(DeadlockLoserDataAccessException.class).retryLimit(3)
            .build();
    }

    @Bean @StepScope
    JdbcCursorItemReader<Order> orderReader(
            @Value("#{jobParameters['date']}") String date) {
        return new JdbcCursorItemReaderBuilder<Order>()
            .name("orderReader")
            .dataSource(dataSource)
            .fetchSize(1000)
            .sql("SELECT * FROM orders WHERE order_date = ? ORDER BY id")
            .preparedStatementSetter(ps -> ps.setString(1, date))
            .rowMapper(new DataClassRowMapper<>(Order.class))
            .build();
    }

    @Bean JdbcBatchItemWriter<Settlement> settlementWriter() {
        return new JdbcBatchItemWriterBuilder<Settlement>()
            .dataSource(dataSource)
            .sql("INSERT INTO settlement(order_id, amount, fee) VALUES (:orderId, :amount, :fee)")
            .beanMapped()
            .build();
    }
}`,
      },
      {
        file: "jdbc-url.txt",
        lang: "Config",
        code: `# MySQL bulk insert를 진짜 multi-row insert로 바꿔 주는 옵션
jdbc:mysql://db:3306/app?rewriteBatchedStatements=true

# JPA saveAll()은 IDENTITY 전략에서 batch insert가 안 된다
# 대용량 쓰기는 JdbcBatchItemWriter나 JdbcTemplate.batchUpdate를 쓴다`,
      },
    ],
    points: [
      "전체 데이터를 메모리에 올리지 말고 커서나 키셋 페이징으로 조금씩 읽는다.",
      "청크 크기는 보통 100~1000건에서 시작해 커밋 시간과 메모리를 보며 조정한다.",
      "쓰기는 bulk insert로 묶는다. MySQL은 rewriteBatchedStatements=true가 큰 차이를 만든다.",
      "JobRepository 덕분에 실패한 지점부터 재시작할 수 있다. 같은 파라미터 재실행 시 멱등하게 설계한다.",
    ],
    qa: [
      { q: "배치가 운영 DB에 부하를 주지 않게 하려면?", a: "읽기는 복제본(replica)에서 하고, 트래픽이 적은 새벽에 돌리며, 청크 사이에 짧은 쉼을 두거나 병렬도를 제한한다. 큰 UPDATE/DELETE는 한 번에 하지 말고 PK 범위로 나눠 여러 번 커밋한다." },
      { q: "배치 대신 스트리밍 처리를 써야 할 때는 언제인가요?", a: "결과가 실시간에 가깝게 필요하거나(이상 거래 탐지), 데이터가 끊임없이 들어올 때다. 하루 한 번 정산처럼 기준 시점이 명확하고 재처리·검증이 중요하면 배치가 더 단순하고 안전하다." },
    ],
    related: ["실행 계획", "읽기 복제와 샤딩", "Kafka Connect와 Streams"],
  },
};
