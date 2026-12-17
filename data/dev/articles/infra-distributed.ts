import type { Article } from "../types";

/** Infra 탭: 대용량·분산 처리 */
export const INFRA_DISTRIBUTED_ARTICLES: Record<string, Article> = {
  "동기 vs 비동기 처리": {
    summary: "동기는 앞의 일이 끝날 때까지 기다렸다가 다음 일을 하는 방식이고, 비동기는 급한 일만 먼저 끝내고 시간이 걸리는 일은 다른 곳에 맡겨 둔 뒤 바로 응답하는 방식이다.",
    level: "기초",
    tags: ["비동기", "메시지 큐", "아키텍처"],
    updated: "2026-12-10",
    analogy: "카페에서 커피를 주문할 때, 동기는 카운터 앞에 서서 아메리카노가 나올 때까지 꼼짝 않고 기다리는 것이다. 비동기는 진동벨을 받아 자리에 앉아 다른 일을 하다가, 벨이 울리면 음료를 가지러 가는 것이다.",
    why: "사용자가 '주문하기' 버튼을 눌렀을 때 서버가 결제, 재고 확인, 안내 메일 발송, 알림톡, 통계 기록을 하나씩 순서대로 기다리며 처리하면 응답이 한없이 느려진다. 심지어 메일 서버가 잠깐 고장 나기만 해도 주문 전체가 실패해 버린다. 당장 결과가 필요한 일만 기다리고 나머지는 뒤에서 따로 처리해야 서비스가 빠르고 안전해진다.",
    flow: [
      { title: "요청 받기", desc: "사용자가 주문하기 버튼을 눌러 서버에 요청을 보낸다." },
      { title: "꼭 필요한 일만 기다리기", desc: "결제 승인과 주문 내역 저장처럼 지금 당장 성공 여부를 확인해야 하는 일만 기다리며 처리한다." },
      { title: "나머지 일 맡기기", desc: "안내 메일이나 알림 발송은 작업 대기열(메시지 큐)에 넣어 두고 기다리지 않는다." },
      { title: "바로 응답하기", desc: "사용자에게는 '주문이 완료되었습니다' 화면을 즉시 보여 준다." },
      { title: "뒤에서 천천히 처리하기", desc: "별도 일꾼 서버(컨슈머)가 대기열에서 일을 꺼내 자기 속도에 맞춰 메일과 알림을 보낸다." },
    ],
    flowNote: "어떤 일을 뒤로 뺄지 정하는 기준은 간단하다. '이 일이 실패했을 때 주문 자체를 취소해야 하나요?' 아니라면 비동기로 빼도 된다. 다만 안내 메일이 몇 초 늦게 갈 수 있다는 점(시간이 조금 지난 뒤 모든 정보가 맞춰지는 상태)은 감안해야 한다.",
    concepts: [
      { term: "블로킹(Blocking)", desc: "일을 시켜 놓고 결과가 나올 때까지 손 놓고 멈춰 기다리는 상태다." },
      { term: "논블로킹(Non-blocking)", desc: "일을 맡기자마자 바로 다음 일을 하러 돌아갈 수 있는 상태다. 보통 비동기와 함께 쓰인다." },
      { term: "결과적 일관성(Eventual Consistency)", desc: "당장은 화면마다 정보가 조금 어긋나 보일 수 있지만, 몇 초 뒤 후속 작업이 끝나면 결국 모든 데이터가 똑같이 맞춰지는 성질이다." },
      { term: "장애 전파", desc: "한 기능이 고장 나거나 느려졌을 때, 그걸 기다리던 다른 기능까지 줄줄이 멈춰 버리는 현상이다." },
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
      "사용자에게 당장 결과를 보여 줘야 하는 일(결제, 주문 저장 등)만 동기로 처리하고 나머지는 비동기로 분리한다.",
      "비동기를 쓰면 응답 속도가 빨라지고 한쪽 고장이 전체 서비스 장애로 번지는 것을 막을 수 있다.",
      "서버 한 대 안에서 가볍게 나눌 때는 @Async(백그라운드 스레드 실행)를 쓰고, 서버 여러 대가 안전하게 나눠 일할 때는 메시지 큐를 쓴다.",
      "다른 서버의 응답을 기다리는 동기 요청에는 반드시 제한 시간(타임아웃)을 걸어야, 응답을 기다리다 서버 자원이 바닥나는 일을 막을 수 있다.",
    ],
    qa: [
      { q: "비동기로 넘긴 작업이 실패하면 어떻게 알 수 있나요?", a: "사용자에게 바로 에러를 띄울 수는 없으므로, 서버가 자동으로 몇 번 다시 시도해 보고 그래도 안 되면 실패 전용 보관함(DLQ)에 모아 둡니다. 개발자에게 알림을 보내 원인을 고치거나, 사용자에게는 나중에 푸시 알림으로 결과를 알려 줍니다." },
      { q: "메시지 큐 없이 스프링의 @Async만 쓰면 안 되나요?", a: "@Async는 현재 실행 중인 프로그램 메모리 안에서만 작동합니다. 처리 도중 서버가 꺼지거나 재시작되면 대기하던 작업이 흔적도 없이 사라집니다. 주문 알림처럼 잃어버리면 안 되는 일은 서버가 꺼져도 데이터가 남는 메시지 큐에 맡겨야 합니다." },
    ],
    related: ["메시지 큐가 필요한 이유", "큐 vs Pub/Sub", "Outbox 패턴"],
  },

  "메시지 큐가 필요한 이유": {
    summary: "메시지 큐는 일을 시키는 서버(프로듀서)와 일을 처리하는 서버(컨슈머) 사이에 할 일을 안전하게 보관해 주는 중간 대기실이다. 두 서버가 서로를 직접 기다리지 않게 해 주고, 요청이 한꺼번에 몰려도 차근차근 처리하게 돕는다.",
    level: "기초",
    tags: ["메시지 큐", "RabbitMQ", "Kafka"],
    updated: "2026-12-10",
    analogy: "동네 우체통과 같다. 편지를 보내는 사람은 받는 사람이 지금 집에 있는지 몰라도 우체통에 편지를 넣고 바로 갈 길을 갈 수 있다. 받는 사람은 자기 시간에 맞춰 우체통에서 편지를 꺼내 읽는다. 편지가 한꺼번에 수백 통 몰려도 우체통에 안전하게 쌓여 있을 뿐 사라지지 않는다.",
    why: "주문 서버가 메일 서버를 직접 호출해 연결하면, 메일 서버가 느려질 때 주문 서버도 같이 느려지고 메일 서버가 죽으면 주문까지 실패한다. 또 할인 이벤트로 갑자기 접속자가 10배 몰리면 메일 서버가 버티지 못하고 뻗어 버린다. 중간에 메시지 큐를 두면 주문 서버는 큐에 할 일을 넣기만 하고 끝내고, 메일 서버는 자기가 감당할 수 있는 속도로 하나씩 꺼내 처리할 수 있다.",
    flow: [
      { title: "할 일 넣기(발행)", desc: "주문 서버(프로듀서)가 메시지 큐에 '주문 알림 보내기' 메시지를 넣고 바로 자기 일을 계속한다." },
      { title: "안전하게 보관하기", desc: "중간 관리 서버(브로커)가 메시지를 메모리나 디스크에 저장해 둔다." },
      { title: "꺼내서 처리하기(소비)", desc: "메일 서버(컨슈머)가 자기 속도에 맞춰 큐에서 메시지를 하나씩 꺼내 처리한다." },
      { title: "완료 확인(Ack, 수신 확인)", desc: "일을 무사히 끝내면 '잘 처리했어요'라는 확인 신호(Ack)를 보내고, 그제야 큐에서 메시지를 지운다." },
      { title: "실패 시 다시 처리하기", desc: "일하던 중 에러가 나거나 서버가 꺼지면 메시지는 지워지지 않고 다시 전달되거나 실패 보관함(DLQ)으로 옮겨진다." },
    ],
    flowNote: "메시지 큐를 쓰는 이유는 크게 네 가지다. 서로를 직접 몰라도 되게 분리해 주고(결합도 감소), 갑자기 몰린 요청을 담아 두며(완충 역할), 사용자를 기다리게 하지 않고(빠른 응답), 실패해도 다시 시도해 일의 유실을 막아 준다.",
    concepts: [
      { term: "프로듀서(Producer)", desc: "할 일이나 알림 메시지를 만들어 메시지 큐로 보내는 쪽(발신자)이다." },
      { term: "컨슈머(Consumer)", desc: "메시지 큐에서 메시지를 꺼내 실제 작업을 처리하는 쪽(수신자)이다." },
      { term: "브로커(Broker)", desc: "프로듀서와 컨슈머 사이에서 메시지를 보관하고 안전하게 전달해 주는 중개 서버다. RabbitMQ, Kafka, AWS SQS 등이 대표적이다." },
      { term: "로드 레벨링(Load Leveling, 부하 평준화)", desc: "한순간에 폭주한 요청을 큐에 차곡차곡 쌓아 두고, 처리 서버가 감당 가능한 일정 속도로 꺼내 쓰게 만들어 서버 과부하를 막는 방식이다." },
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
      "메시지 큐를 사이에 두면 한쪽 서버가 멈춰도 다른 쪽 서버까지 연쇄적으로 고장 나는 일을 막을 수 있다.",
      "이벤트처럼 트래픽이 순간 폭주할 때 큐가 완충 역할을 해 서버가 버틸 시간을 벌어 준다.",
      "일꾼 서버가 일을 완전히 끝내고 확인 신호(Ack)를 보내야 메시지가 삭제되므로 중간에 서버가 꺼져도 일이 사라지지 않는다.",
      "대신 운영해야 할 서버가 하나 늘어나고, 메시지가 중복으로 오거나 순서가 살짝 바뀔 수 있다는 점에 대비해야 한다.",
    ],
    qa: [
      { q: "메시지 큐를 도입하면 무조건 좋은 건가요? 단점은 없나요?", a: "중간에 브로커라는 서버를 따로 띄우고 관리해야 해서 구조가 복잡해집니다. 또 처리 흐름이 여러 서버에 흩어지기 때문에 문제가 생겼을 때 어디서 막혔는지 추적하기 어려워집니다. 같은 메시지가 두 번 올 수도 있어서 중복 처리 방지(멱등성)도 신경 써야 합니다." },
      { q: "굳이 메시지 큐를 안 쓰고 일반 DB 테이블에 할 일을 저장해 두면 안 되나요?", a: "할 일이 하루에 몇백 건 수준으로 적다면 DB 테이블로도 충분히 흉내 낼 수 있습니다. 하지만 양이 많아지면 일꾼 서버 여러 대가 계속 DB에 '새 일 있나요?' 하고 물어보는 부담이 커지고, 서로 같은 줄을 가져가지 않게 잠금 처리까지 직접 짜야 해서 전용 메시지 큐를 쓰는 것이 훨씬 편하고 빠릅니다." },
    ],
    related: ["동기 vs 비동기 처리", "큐 vs Pub/Sub", "RabbitMQ 구조와 동작", "Kafka 구조와 동작"],
  },

  "큐 vs Pub/Sub": {
    summary: "큐(1:1 작업 분배)는 메시지 하나를 여러 일꾼 중 딱 한 명만 가져가 처리하는 방식이고, Pub/Sub(발행-구독)은 메시지 하나를 구독 중인 모든 서비스가 각자 복사본으로 받아 가는 방식이다.",
    level: "기초",
    tags: ["메시지 큐", "Pub/Sub", "아키텍처"],
    updated: "2026-12-10",
    analogy: "큐는 은행의 대기 번호표와 같다. 손님 한 명의 업무는 여러 창구 중 딱 한 곳에서만 처리된다. 반면 Pub/Sub은 라디오 방송과 같다. 방송국에서 한 번 말하면 라디오를 켜 놓은 모든 청취자가 각자 똑같은 내용을 동시에 듣는다.",
    why: "예를 들어 '주문이 들어왔다'는 소식을 메일 서버, 포인트 서버, 통계 서버 세 곳이 모두 받아야 하는데 하나의 큐에만 넣으면 셋 중 먼저 집어 간 한 곳만 소식을 받는다. 반대로 이미지 크기 줄이기 작업 1,000개를 일꾼 서버 10대가 나눠서 빨리 끝내야 하는데 Pub/Sub으로 보내면 10대가 똑같은 이미지 1,000개를 10번 중복 작업하게 된다. 목적에 맞지 않는 방식을 고르면 일이 빠지거나 쓸데없이 중복된다.",
    flow: [
      { title: "큐 방식 (작업 나눠 하기)", desc: "보내는 쪽이 큐 하나에 작업을 넣으면, 여러 일꾼(컨슈머)이 경쟁하듯 하나씩 가져가 중복 없이 나눠 처리한다." },
      { title: "Pub/Sub 방식 (소식 전파하기)", desc: "보내는 쪽이 방송 채널(Topic 또는 Exchange)에 소식을 올리면, 이를 구독하는 서비스마다 각자의 큐로 메시지가 복사되어 전달된다." },
      { title: "실무에서 섞어 쓰기", desc: "서비스 종류별로는 Pub/Sub으로 똑같이 소식을 받고, 같은 서비스 안에 있는 여러 대의 서버끼리는 큐 방식으로 일을 나눠 처리한다." },
    ],
    flowNote: "실제 서비스에서는 이 두 가지를 함께 쓰는 경우가 대부분이다. 예를 들어 '주문 완료' 소식은 메일·포인트·통계 서비스에 각각 복사해 주고(Pub/Sub), 메일 서비스 서버가 3대라면 그 3대가 자기들 몫의 메일 작업을 하나씩 나눠 맡는다(큐).",
    concepts: [
      { term: "Point-to-Point(1:1 큐 모델)", desc: "메시지 하나를 여러 일꾼 중 단 한 곳만 가져가 처리하는 방식이다." },
      { term: "Competing Consumers(경쟁 소비자 패턴)", desc: "여러 대의 일꾼 서버가 같은 큐를 바라보며 메시지를 서로 나눠 가져가 처리 속도를 높이는 방식이다." },
      { term: "Fan-out(팬아웃)", desc: "하나의 메시지를 여러 목적지 큐로 똑같이 복사해서 뿌려 주는 동작이다." },
      { term: "컨슈머 그룹(Consumer Group)", desc: "Kafka에서 쓰는 개념으로, 같은 그룹 안의 서버들은 일을 나눠 받고(큐처럼), 다른 그룹끼리는 각각 전체 메시지를 따로 받는다(Pub/Sub처럼)." },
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
      "일감 나눠 주기(이미지 변환, 메일 발송 등)에는 큐를 쓰고, 사건 소식 널리 알리기(주문 완료, 회원 가입 등)에는 Pub/Sub을 쓴다.",
      "Pub/Sub은 메시지를 보낼 때 듣고 있는 구독자가 아무도 없으면 메시지가 그대로 허공에 사라질 수 있으므로 미리 큐를 연결해 두어야 한다.",
      "서비스끼리는 Pub/Sub으로 연결하고, 같은 서비스의 서버 여러 대끼리는 큐로 일을 나누는 구조가 가장 흔하다.",
      "Kafka는 컨슈머 그룹 이름만 다르게 주느냐 같게 주느냐로 이 두 가지 방식을 모두 손쉽게 구현한다.",
    ],
    qa: [
      { q: "Redis의 Pub/Sub 기능을 메시지 큐 대신 써도 되나요?", a: "Redis Pub/Sub은 메시지를 어딘가에 저장해 두지 않고 그 순간 연결된 쪽에만 바로 쏴 줍니다. 받는 서버가 잠깐 꺼져 있거나 네트워크가 끊기면 그사이 메시지는 영영 사라집니다. 놓쳐도 상관없는 실시간 채팅 알림 정도에만 쓰고, 중요한 작업은 RabbitMQ, Kafka, Redis Streams 같은 저장 기능이 있는 도구를 써야 합니다." },
      { q: "RabbitMQ에서 하나의 메시지를 메일 서버와 포인트 서버가 둘 다 받게 하려면 어떻게 하나요?", a: "fanout이나 topic 타입의 중개소(Exchange)를 만들고, 메일 서버용 큐와 포인트 서버용 큐를 각각 따로 만들어 연결해 두면 됩니다. 큐가 두 개이므로 메시지도 두 개로 복사되어 각자 받아 갈 수 있습니다." },
    ],
    related: ["메시지 큐가 필요한 이유", "Exchange 종류", "컨슈머 그룹과 리밸런싱"],
  },

  "Exchange 종류": {
    summary: "RabbitMQ에서는 보내는 쪽이 큐에 직접 메시지를 넣지 않고 먼저 Exchange(우편 분류함)로 보낸다. Exchange는 메시지에 붙은 주소 이름표(라우팅 키)를 보고 어떤 큐로 보낼지 결정하며, 분류 방식에 따라 direct, topic, fanout, headers 네 가지가 있다.",
    level: "중급",
    tags: ["RabbitMQ", "Exchange", "라우팅"],
    updated: "2026-12-10",
    analogy: "Exchange는 우체국의 우편 분류 센터다. direct는 '서울시 강남구 역삼동 1번지'처럼 주소가 글자 하나 안 틀리고 똑같은 집에만 넣는 방식이고, topic은 '서울시 * 구 전체'처럼 규칙에 맞는 구역에 골라 넣는 방식이며, fanout은 동네 모든 집 우편함에 똑같은 전단지를 다 넣는 방식이다.",
    why: "만약 보내는 서버 코드 안에 '이 메시지는 mail_queue와 point_queue에 넣어라'라고 큐 이름을 직접 박아 두면, 나중에 통계 큐를 하나 더 추가할 때마다 보내는 서버 코드를 수정하고 다시 배포해야 한다. 중간에 Exchange를 두면 보내는 서버는 '주문 완료(order.created) 소식입니다'라고 Exchange에 던지기만 하면 되고, 새 큐를 붙이는 건 설정만 바꾸면 된다.",
    flow: [
      { title: "소식 보내기(발행)", desc: "프로듀서가 특정 Exchange에 라우팅 키(분류용 이름표)를 달아 메시지를 보낸다." },
      { title: "규칙 확인하기(바인딩 매칭)", desc: "Exchange는 자기에게 연결(바인딩)된 큐들의 조건과 메시지의 라우팅 키를 비교한다." },
      { title: "알맞은 큐에 복사하기", desc: "조건이 딱 맞는 모든 큐에 메시지를 복사해 넣는다." },
      { title: "갈 곳 없는 메시지 처리", desc: "조건에 맞는 큐가 하나도 없으면 메시지는 그냥 버려진다. 이를 막으려면 별도 설정(mandatory 플래그나 대체 Exchange)으로 따로 받아 내야 한다." },
    ],
    flowNote: "Exchange 이름을 비워 두고 메시지를 보내면 RabbitMQ가 기본으로 만들어 두는 direct Exchange가 쓰인다. 이때는 라우팅 키에 적은 이름과 똑같은 이름의 큐로 메시지가 곧바로 들어간다.",
    concepts: [
      { term: "direct", desc: "메시지의 라우팅 키와 큐에 걸어 둔 키가 글자 하나 틀리지 않고 똑같을 때만 전달한다." },
      { term: "topic", desc: "점(.)으로 나눈 단어를 패턴으로 비교해 전달한다. *는 단어 딱 하나를 대신하고, #은 단어 0개 이상(없어도 되고 여러 개여도 됨)을 뜻한다." },
      { term: "fanout", desc: "라우팅 키가 뭐든 신경 쓰지 않고 연결된 모든 큐에 똑같이 복사해서 보낸다." },
      { term: "headers", desc: "라우팅 키 대신 메시지의 부가 정보(헤더)에 담긴 키-값 조건을 보고 분류한다." },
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
      "보내는 서버는 큐가 어디에 몇 개 있는지 알 필요 없이 Exchange 이름과 라우팅 키만 알면 된다.",
      "딱 정해진 1곳에 보낼 때는 direct, 주제별로 골라 받으려면 topic, 모두에게 뿌릴 때는 fanout을 쓴다.",
      "topic 패턴에서 *은 정확히 한 단어(logs.*.error), #은 0개 이상의 여러 단어(logs.order.#)를 뜻한다는 점을 헷갈리지 말아야 한다.",
      "연결된 큐가 하나도 없으면 메시지가 조용히 사라지므로, 혹시 놓칠까 걱정되는 중요한 메시지는 대체 Exchange(Alternate Exchange)로 모아 두는 것이 안전하다.",
    ],
    qa: [
      { q: "topic Exchange 하나만 있으면 direct나 fanout 기능을 다 대신할 수 있지 않나요?", a: "맞습니다. 별표(*)나 샵(#) 없이 글자를 그대로 적으면 direct처럼 되고, # 하나만 걸어 두면 fanout처럼 모두에게 갑니다. 다만 fanout은 글자 비교 계산을 아예 안 하므로 속도가 살짝 더 빠르고, '이건 전체 방송용이다'라는 의도가 코드에 분명히 드러나는 장점이 있습니다." },
      { q: "headers Exchange는 실무에서 자주 쓰나요?", a: "거의 쓰지 않습니다. '지역이 서울이면서 VIP 등급인 경우'처럼 여러 조건을 한꺼번에 따져야 할 때 쓸 수 있지만, 대부분은 topic의 점(.) 구분자(예: order.seoul.vip)로 깔끔하게 해결되기 때문입니다." },
    ],
    related: ["RabbitMQ 구조와 동작", "큐 vs Pub/Sub", "Spring AMQP 연동"],
  },

  "Prefetch와 작업 분배": {
    summary: "Prefetch(미리 가져오기 개수)는 일꾼 서버(컨슈머)가 아직 끝내지 못한 일을 한 번에 최대 몇 개까지 미리 받아 들고 있을 수 있는지 정하는 제한 값이다. 이 값을 너무 크게 잡으면 일처리가 느린 일꾼에게 일이 몰려 다른 일꾼이 놀고, 너무 작게 잡으면 메시지를 주고받는 통신 대기 시간 때문에 속도가 느려진다.",
    level: "중급",
    tags: ["RabbitMQ", "Prefetch", "성능"],
    updated: "2026-12-10",
    analogy: "주방에서 요리사들에게 주문서를 나눠 주는 상황과 같다. 한 요리사가 손에 들고 있을 수 있는 주문서 최대 개수를 정해 두는 것이다. 제한이 없으면 첫 번째 요리사가 쌓인 주문서 100장을 한꺼번에 다 집어 가 버려서, 나머지 요리사들은 손가락만 빨고 놀게 된다.",
    why: "RabbitMQ는 기본적으로 여러 일꾼에게 순서대로(1번, 2번, 3번...) 메시지를 미리 밀어 넣어 준다. 만약 이미지 변환처럼 어떤 건 0.1초, 어떤 건 10초 걸리는 일에서 Prefetch 제한을 너무 크게 두면, 운 나쁘게 10초짜리 일을 여러 개 받은 느린 일꾼 앞에 수백 개의 메시지가 쌓이고 다른 빠른 일꾼들은 놀게 된다. 게다가 그 일꾼 서버가 갑자기 꺼지면 손에 들고 있던 수백 개의 미완료 작업이 한꺼번에 다시 큐로 쏟아져 혼란이 커진다.",
    flow: [
      { title: "개수 약속하기(basic.qos)", desc: "일꾼 서버가 연결할 때 '나는 한 번에 최대 N개까지만 미리 받을게요'라고 브로커에 알린다." },
      { title: "제한선까지 전달하기", desc: "브로커는 아직 완료 확인(Ack)이 안 된 메시지가 N개에 닿을 때까지만 보낸다." },
      { title: "처리 후 완료 알리기", desc: "일꾼 서버가 작업 하나를 끝내고 완료 신호(Ack)를 보내면 손에 든 개수에 빈자리 1개가 생긴다." },
      { title: "공평하게 다음 일 받기", desc: "브로커는 빈자리가 생긴 쪽에만 다음 메시지를 보낸다. 자연스럽게 일을 빨리 끝낸 한가한 일꾼이 더 많은 일을 받아 가게 된다." },
    ],
    flowNote: "스프링(Spring AMQP)에서는 이 값이 기본 250개로 꽤 크게 설정되어 있다. 영상·이미지 처리처럼 시간이 오래 걸리고 들쑥날쑥한 작업은 1~10개로 작게 줄이고, 단순 알림처럼 아주 짧고 고른 작업은 100~300개 정도로 두고 테스트하며 맞춘다.",
    concepts: [
      { term: "prefetch count(미리 가져오기 제한)", desc: "완료 확인(Ack)을 보내기 전에 일꾼 서버가 동시에 받아 둘 수 있는 최대 메시지 수다." },
      { term: "Fair Dispatch(공평한 분배)", desc: "Prefetch를 작게(예: 1) 설정해 바쁜 일꾼에게는 그만 보내고, 일을 먼저 끝내 한가해진 일꾼에게 다음 일을 보내는 방식이다." },
      { term: "concurrency(동시 실행 수)", desc: "스프링 리스너가 메시지 처리를 위해 동시에 띄워 두는 일꾼 스레드 개수다." },
      { term: "unacked(미확인 메시지)", desc: "일꾼 서버에게 이미 전달됐지만 아직 처리 완료 신호(Ack)가 돌아오지 않은 상태의 메시지다." },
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
      "Prefetch는 '완료 보고 전에 미리 손에 쥐고 있을 수 있는 메시지 개수'를 뜻한다.",
      "작업마다 걸리는 시간 차이가 크다면 값을 작게(1~10), 모두 순식간에 끝나는 짧은 작업이라면 값을 크게(100 이상) 잡는다.",
      "일꾼 서버가 고장 나면 손에 쥐고 있던 unacked 메시지가 전부 다시 큐로 돌아가므로, Prefetch가 클수록 장애 시 재처리 부담도 커진다.",
      "전체 처리 속도는 결국 일꾼 스레드 수와 개당 처리 시간에 달려 있으므로, Prefetch만 키운다고 무조건 빨라지지는 않는다.",
    ],
    qa: [
      { q: "그냥 무조건 Prefetch를 1로 두면 제일 공평하고 좋은 것 아닌가요?", a: "가장 공평하긴 하지만, 메시지 1개를 끝낼 때마다 '끝났습니다(Ack)' 신호를 보내고 다음 메시지를 새로 받아 오는 네트워크 왕복 기다림이 매번 발생합니다. 1ms 만에 끝나는 아주 가벼운 작업이라면 일하는 시간보다 메시지 주고받는 대기 시간이 더 길어져 전체 속도가 뚝 떨어집니다." },
      { q: "완료 확인을 자동으로 바로 해 버리는(autoAck) 모드에서도 Prefetch가 동작하나요?", a: "RabbitMQ 자체의 '보내자마자 바로 완료 처리(no-ack)' 모드에서는 미확인(unacked) 상태 자체가 없으므로 Prefetch가 무시되어 메시지가 한꺼번에 쏟아질 수 있습니다. 참고로 스프링의 acknowledge-mode: auto는 이름이 비슷하지만 실제로는 메서드가 에러 없이 끝나면 스프링이 대신 Ack를 보내 주는 방식이라 Prefetch가 정상 작동합니다." },
    ],
    related: ["Ack와 메시지 유실 방지", "Spring AMQP 연동", "백프레셔"],
  },

  "Dead Letter Queue와 재시도": {
    summary: "Dead Letter Queue(DLQ, 실패 메시지 보관함)는 아무리 처리하려 해도 계속 실패하거나 유효 기간이 지난 메시지를 따로 격리해 모아 두는 큐다. 적당한 횟수의 재시도와 함께 쓰면, 잠깐 생긴 네트워크 오류는 다시 시도해서 살리고 영구적인 불량 데이터는 DLQ로 빼내 정상 메시지들이 막히지 않게 해 준다.",
    level: "중급",
    tags: ["RabbitMQ", "DLQ", "재시도", "장애 대응"],
    updated: "2026-12-10",
    analogy: "택배 회사의 '반송·보류 보관함'과 같다. 주소가 아예 틀려서 배달할 수 없는 택배를 계속 배달 트럭에 다시 실어 보내면, 그 택배 때문에 다른 정상 택배 배달까지 끝없이 밀린다. 2~3번 시도해도 안 되는 택배는 반송 보관함에 따로 빼 두고, 나중에 직원이 주소를 확인해 처리하는 식이다.",
    why: "메시지 처리에 실패했을 때 곧바로 큐 맨 앞으로 되돌려 보내기(requeue)만 하면, 절대 성공할 수 없는 불량 메시지(Poison Message) 하나 때문에 '꺼내기 → 실패 → 되돌리기'를 1초에 수백 번씩 무한 반복하게 된다. CPU는 100%로 치솟고 뒤에 줄 선 정상 메시지들은 영영 처리되지 못한다. 따라서 몇 번만 재시도한 뒤 실패 보관함으로 치워 버리는 안전장치가 꼭 필요하다.",
    flow: [
      { title: "처리 실패", desc: "일꾼 서버가 메시지를 처리하다 에러를 만난다." },
      { title: "잠시 기다렸다 재시도", desc: "일시적인 네트워크 끊김일 수 있으므로 간격을 조금씩 늘려 가며(예: 1초, 2초, 4초) 몇 번 다시 시도한다." },
      { title: "포기하고 거절하기", desc: "최대 시도 횟수를 넘겨도 안 되면 '더 이상 다시 넣지 말라(requeue=false)'는 뜻으로 거절한다." },
      { title: "실패 전담 우체국(DLX)으로 이동", desc: "큐에 미리 연결해 둔 Dead Letter Exchange(DLX)가 거절된 메시지를 받아 간다." },
      { title: "DLQ에 쌓고 알림 받기", desc: "DLX가 실패 전용 큐(DLQ)에 메시지를 저장한다. 운영자는 알림을 받고 원인을 고친 뒤 메시지를 다시 정상 큐로 보내 재처리한다." },
    ],
    flowNote: "메시지가 실패 보관함(DLQ)으로 가는 경우는 보통 세 가지다. 일꾼 서버가 다시 넣지 말라고 거절했을 때(requeue=false), 메시지에 정해 둔 유효 시간(TTL)이 지났을 때, 큐에 정해 둔 최대 보관 개수가 꽉 차서 밀려났을 때다.",
    concepts: [
      { term: "DLX(Dead Letter Exchange)", desc: "처리에 실패해 버려진(Dead Letter) 메시지를 받아 실패 전용 큐(DLQ)로 넘겨주는 중개소다." },
      { term: "Poison Message(독약 메시지)", desc: "데이터 형식 오류처럼 코드나 데이터를 고치지 않는 한 백 번을 다시 시도해도 무조건 실패하는 메시지다." },
      { term: "지수 백오프(Exponential Backoff)", desc: "실패 후 다시 시도할 때까지 기다리는 시간을 1초 → 2초 → 4초처럼 배수로 늘려 상대 서버에 부담을 덜 주는 방법이다." },
      { term: "x-death 헤더", desc: "메시지가 실패 보관함으로 넘어갈 때 '언제, 어떤 큐에서, 왜 몇 번 실패했는지' 자동으로 붙는 꼬리표 정보다." },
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
      "실패한 메시지를 무조건 큐에 다시 집어넣으면(requeue=true) 무한 루프에 빠져 서비스 전체가 마비될 수 있다.",
      "잠깐의 접속 오류는 몇 번 재시도해 복구하고, 잘못된 값처럼 고쳐질 리 없는 오류는 즉시 DLQ로 치운다.",
      "스프링의 기본 retry는 일꾼 스레드가 잠자며 기다리는 방식이므로, 몇 분씩 기다려야 한다면 스레드를 붙잡지 않는 대기용 큐(TTL 큐)를 따로 쓰는 게 좋다.",
      "DLQ에 메시지가 쌓이면 즉시 슬랙이나 메일로 알림이 오게 설정해 두어야 조용히 누락되는 일을 막는다.",
    ],
    qa: [
      { q: "재시도 간격을 1분, 10분처럼 길게 주고 싶으면 어떻게 하나요?", a: "일꾼 서버 안에서 Thread.sleep처럼 오래 기다리면 그동안 다른 정상 일을 전혀 못 합니다. 대신 유효 시간(TTL)이 1분인 '대기 전용 큐'를 하나 만들고, 시간이 다 돼서 만료되면 원래 큐로 되돌아가도록 DLX를 연결해 두면 일꾼 서버를 쉬게 하면서도 지연 재시도를 구현할 수 있습니다." },
      { q: "DLQ에 쌓인 메시지는 나중에 어떻게 복구하나요?", a: "먼저 메시지 내용과 x-death 헤더, 서버 로그를 보고 왜 실패했는지 원인을 찾습니다. 버그를 고치거나 데이터를 수정한 뒤, RabbitMQ 관리 화면의 Shovel 플러그인이나 간단한 복구 스크립트로 DLQ의 메시지들을 원래 Exchange에 다시 흘려보내면 됩니다." },
    ],
    related: ["Ack와 메시지 유실 방지", "멱등성", "Spring AMQP 연동"],
  },

  "Spring AMQP 연동": {
    summary: "Spring AMQP(spring-boot-starter-amqp)는 스프링 부트에서 RabbitMQ를 아주 쉽게 쓸 수 있게 해 주는 공식 도구다. 메시지 보내기는 RabbitTemplate, 받기는 @RabbitListener 애너테이션으로 간단히 작성하고, 필요한 큐와 연결 규칙도 자바 설정(Bean)으로 선언하면 알아서 만들어 준다.",
    level: "중급",
    tags: ["RabbitMQ", "Spring", "Spring AMQP"],
    updated: "2026-12-10",
    analogy: "RabbitMQ 기본 도구를 직접 다루는 것이 클러치와 기어를 일일이 조작하는 수동 자동차라면, Spring AMQP는 자동 변속기 자동차다. 연결이 끊어졌을 때 다시 붙고, 자바 객체를 JSON 글자로 바꾸고, 스레드를 관리하는 복잡한 일을 뒤에서 알아서 해 준다.",
    why: "RabbitMQ의 순정 Java 라이브러리를 그대로 쓰면 연결과 채널을 직접 열고 닫아야 하고, 서버 재시작 시 재연결 코드, 자바 객체 ↔ JSON 변환, 여러 스레드 관리, 완료 확인(Ack) 호출까지 매번 직접 짜야 한다. Spring AMQP를 쓰면 이런 반복 작업 없이 '무엇을 보내고 받을지' 핵심 로직에만 집중할 수 있다.",
    flow: [
      { title: "라이브러리 추가 및 접속 설정", desc: "spring-boot-starter-amqp를 넣고 application.yml에 RabbitMQ 주소와 계정을 적는다." },
      { title: "큐와 규칙 선언(토폴로지)", desc: "사용할 Queue, Exchange, Binding을 스프링 빈(@Bean)으로 등록하면 앱이 켜질 때 RabbitAdmin이 RabbitMQ 서버에 자동으로 만들어 준다." },
      { title: "JSON 변환기 끼우기", desc: "자바 객체를 사람이 읽을 수 있는 JSON 형식으로 바꾸어 주고받도록 Jackson2JsonMessageConverter를 등록한다." },
      { title: "메시지 보내기", desc: "RabbitTemplate.convertAndSend(...) 한 줄로 Exchange와 라우팅 키를 지정해 보낸다." },
      { title: "메시지 받기", desc: "메서드 위에 @RabbitListener(queues = '...')를 붙여 두면 새 메시지가 올 때마다 알아서 실행된다." },
    ],
    flowNote: "보낸 메시지가 중간에 사라지지 않았는지 확인하려면 두 가지를 켜 두어야 한다. 브로커 서버까지 무사히 도착했는지 확인하는 Publisher Confirms와, 알맞은 큐를 찾지 못해 튕겨 나오진 않았는지 알려 주는 Publisher Returns다.",
    concepts: [
      { term: "RabbitTemplate", desc: "메시지를 보낼 때 가장 많이 쓰는 스프링 도구다(JDBC의 JdbcTemplate과 비슷한 역할)." },
      { term: "@RabbitListener", desc: "일반 메서드에 붙이면 해당 큐를 감시하며 메시지가 들어올 때마다 자동으로 실행되게 해 주는 표시다." },
      { term: "RabbitAdmin", desc: "스프링 코드에 선언해 둔 큐, Exchange, 바인딩 정보를 읽어 RabbitMQ 서버에 자동으로 생성해 주는 관리자다." },
      { term: "Publisher Confirms(발행 확인)", desc: "내가 보낸 메시지를 RabbitMQ 브로커가 안전하게 디스크나 메모리에 받았는지 확인 답장을 보내 주는 기능이다." },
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
      "큐, Exchange, 바인딩을 스프링 @Bean으로 선언해 두면 개발자마다 일일이 관리 화면에서 손으로 만들지 않아도 앱 실행 시 자동 생성된다.",
      "JSON 변환기(Jackson2JsonMessageConverter)를 꼭 등록해야 파이썬이나 Node.js 같은 다른 언어 서버와도 문제없이 데이터를 주고받을 수 있다.",
      "publisher-confirm-type과 publisher-returns 옵션을 켜 두어야 메시지가 브로커나 큐에 들어가지 못하고 사라졌을 때 로그로 알아챌 수 있다.",
      "@RabbitListener 안에서 발생한 예외를 try-catch로 삼켜 버리면 스프링이 '정상 처리됐다'고 착각해 Ack를 보내 버리므로, 실패 처리가 필요하면 예외를 밖으로 던져야 한다.",
    ],
    qa: [
      { q: "DB에 주문을 저장하는 것과 RabbitMQ에 메시지를 보내는 것을 하나의 트랜잭션으로 묶을 수 있나요?", a: "안타깝게도 DB 트랜잭션과 RabbitMQ 메시지 발행을 하나로 100% 묶을 수는 없습니다. DB는 저장됐는데 메시지 보내기 직전에 에러가 날 수도 있고, 메시지는 갔는데 DB가 취소(롤백)될 수도 있습니다. 절대 유실되면 안 되는 이벤트는 DB에 먼저 이벤트 기록을 함께 저장해 두는 Outbox 패턴을 써야 합니다." },
      { q: "Spring Cloud Stream과는 무엇이 다른가요?", a: "Spring AMQP는 RabbitMQ에 딱 맞춰진 도구라 RabbitMQ의 세부 기능(Exchange, Routing Key 등)을 세밀하게 다루기 좋습니다. 반면 Spring Cloud Stream은 중간에 추상화 막을 한 겹 더 두어 나중에 RabbitMQ에서 Kafka로 갈아타더라도 비즈니스 코드를 거의 고치지 않게 해 줍니다. 브로커를 바꿀 일이 없다면 Spring AMQP가 훨씬 직관적입니다." },
    ],
    related: ["Exchange 종류", "Dead Letter Queue와 재시도", "Outbox 패턴"],
  },

  "클러스터와 Quorum Queue": {
    summary: "RabbitMQ 클러스터는 서버 여러 대를 하나로 묶어 운영하는 구성이고, Quorum Queue는 그중 여러 서버에 데이터를 똑같이 복제해 두어 서버 한두 대가 고장 나도 메시지가 절대 사라지지 않게 지켜 주는 안전한 큐다. (참고로 RabbitMQ 4버전부터는 예전 방식의 미러링 큐가 완전히 사라지고 Quorum Queue가 표준이 되었다.)",
    level: "심화",
    tags: ["RabbitMQ", "클러스터", "고가용성"],
    updated: "2026-12-10",
    analogy: "중요한 회계 장부를 본점 한 곳에만 두지 않고 지점 3곳에 똑같이 복사해 두는 것과 같다. 새 거래를 적을 때는 3곳 중 과반(2곳 이상)이 '적었어요!' 하고 확인해야 거래를 확정한다. 나중에 한 지점에 불이 나도 나머지 두 곳에 장부가 그대로 남아 있어 안전하다.",
    why: "RabbitMQ 서버를 3대로 묶어 클러스터를 만들어도, 기본(클래식) 큐를 쓰면 실제 메시지는 3대 중 딱 1대 서버에만 저장된다. 나머지 서버들은 '그 큐는 1번 서버에 있어'라는 안내 정보만 공유할 뿐이다. 만약 1번 서버가 고장 나면 복구될 때까지 그 큐를 못 쓰거나 데이터가 날아간다. 결제나 주문처럼 한 건도 잃으면 안 되는 작업에는 여러 서버에 복제되는 Quorum Queue가 필요하다.",
    flow: [
      { title: "홀수 대로 묶기", desc: "보통 3대 또는 5대처럼 과반수 투표를 할 수 있는 홀수 개의 서버로 클러스터를 구성한다." },
      { title: "복제 큐 선언하기", desc: "큐를 만들 때 타입을 quorum으로 지정하면 대장(리더) 1개와 부하(팔로워) 여러 개가 서버들에 나뉘어 생성된다." },
      { title: "과반수 확인 후 저장", desc: "메시지가 들어오면 리더가 팔로워들에게 복사본을 보내고, 과반수가 디스크에 잘 적었다고 답하면 보내는 쪽에 성공 확인(Confirm)을 준다." },
      { title: "장애 시 새 리더 뽑기", desc: "리더 서버가 갑자기 죽으면 남은 팔로워 서버들이 투표를 통해 새 리더를 뽑아 끊김 없이 일을 이어간다." },
      { title: "고장 났던 서버 복귀", desc: "죽었던 서버가 다시 켜지면 그동안 놓친 메시지를 새 리더에게 받아 따라잡은 뒤 다시 팔로워로 합류한다." },
    ],
    flowNote: "3대 구성은 1대 고장까지, 5대 구성은 2대 고장까지 끄떡없이 버틴다. 반대로 과반수 이상이 동시에 죽으면 엉뚱한 데이터가 섞이는 것을 막기 위해 큐가 스스로 쓰기를 멈춰 데이터 안전을 지킨다.",
    concepts: [
      { term: "Quorum Queue", desc: "여러 서버가 과반수 합의(Raft)를 통해 메시지를 안전하게 복제해 두는 고신뢰성 큐다." },
      { term: "Raft(래프트) 합의 알고리즘", desc: "여러 서버가 모여 누가 대장(리더)을 할지 투표를 하고, 모든 서버의 기록을 똑같이 맞추는 대표적인 분산 합의 방식이다." },
      { term: "delivery-limit", desc: "같은 메시지가 실패해서 다시 전달될 수 있는 최대 횟수다. 이 횟수를 넘기면 불량 메시지로 보고 자동으로 DLQ로 보낸다(RabbitMQ 4.0부터 기본값 20회)." },
      { term: "Stream", desc: "Kafka처럼 메시지를 지우지 않고 시간순 로그로 쌓아 두어 여러 소비자가 몇 번이고 다시 읽을 수 있게 만든 RabbitMQ의 또 다른 큐 유형이다." },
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
      "클러스터를 구성했다고 해서 기본 큐의 데이터까지 자동으로 복사되는 것은 아니므로, 중요한 큐는 반드시 Quorum Queue로 만들어야 한다.",
      "서버 대수는 과반수 판단이 가능한 홀수(3대, 5대)로 맞춘다. 4대는 3대와 마찬가지로 1대 고장까지만 버틸 수 있어 낭비다.",
      "모든 복제와 디스크 저장을 꼼꼼히 확인하므로 기본 큐보다 아주 약간 느릴 수 있지만 데이터가 매우 안전하다.",
      "잠깐 사라져도 괜찮은 실시간 알림 같은 가벼운 메시지는 기존 클래식 큐를 써서 디스크와 네트워크 자원을 아끼는 것이 좋다.",
    ],
    qa: [
      { q: "예전에 쓰던 클래식 미러링 큐(Classic Mirrored Queue)와는 무엇이 다른가요?", a: "예전 미러링 큐는 네트워크가 잠깐 끊겼다가 붙을 때 데이터가 꼬이거나 사라지는 버그가 잦았고 동기화 속도도 느렸습니다. Quorum Queue는 수학적으로 검증된 Raft 합의 알고리즘을 써서 훨씬 튼튼하고 빠릅니다. 그래서 RabbitMQ 3.x에서 폐기 예고된 뒤 4.0 버전부터는 미러링 큐가 아예 제거되었습니다." },
      { q: "클라이언트(스프링 앱)는 3대 중 어느 서버에 접속해야 하나요?", a: "3대 중 아무 서버에나 접속해도 내부적으로 리더 서버로 연결해 줍니다. 실무에서는 로드밸런서 주소를 연결하거나 스프링 설정(spring.rabbitmq.addresses)에 3대 주소를 쉼표로 모두 적어 두어, 한 대가 꺼져도 자동으로 다른 살아 있는 서버로 붙게 합니다." },
    ],
    related: ["RabbitMQ 구조와 동작", "Dead Letter Queue와 재시도", "브로커와 복제"],
  },

  "멱등성": {
    summary: "멱등성(Idempotency)은 같은 요청이나 메시지를 실수로 여러 번 보내고 처리하더라도, 최종 결과는 딱 한 번 처리한 것과 똑같이 유지되는 성질이다. 네트워크 오류나 재시도로 인해 중복 전달이 흔한 분산 환경에서는 서버와 컨슈머를 멱등하게 만드는 것이 필수다.",
    level: "중급",
    tags: ["분산 시스템", "멱등성", "메시지 큐"],
    updated: "2026-12-10",
    analogy: "엘리베이터 호출 버튼과 같다. 급한 마음에 버튼을 1번 누르든 10번 연달아 누르든 엘리베이터는 한 번만 온다. 반대로 음료 자판기 버튼은 누를 때마다 음료가 계속 나오고 돈도 빠지므로 멱등하지 않다.",
    why: "대부분의 메시지 큐는 메시지를 '최소 한 번(at-least-once)' 전달한다. 예를 들어 일꾼 서버가 포인트 1,000점을 적립하고 나서 큐에 '잘 끝냈어요(Ack)' 신호를 보내기 직전에 서버가 꺼지면, 큐는 실패한 줄 알고 같은 메시지를 또 보낸다. 결제 API도 사용자가 응답이 느리다고 결제 버튼을 두 번 누르거나 앱이 자동 재시도를 하면 같은 요청이 두 번 들어온다. 멱등성이 없으면 포인트 이중 지급, 중복 결제 같은 대형 사고가 터진다.",
    flow: [
      { title: "고유 번호표 달기", desc: "요청이나 메시지마다 세상에서 하나뿐인 고유 ID(Idempotency-Key, eventId)를 붙여서 보낸다." },
      { title: "이미 처리했는지 확인하기", desc: "일꾼 서버나 API는 작업을 시작하기 전에 이 고유 ID가 이미 처리된 적 있는지 먼저 확인한다." },
      { title: "작업과 기록을 한 번에 묶기", desc: "처음 보는 ID라면 실제 작업(예: 포인트 적립)과 '이 ID 처리 완료' 기록을 하나의 DB 트랜잭션으로 함께 저장한다." },
      { title: "중복이면 건너뛰기", desc: "이미 처리한 ID라면 실제 작업은 실행하지 않고, 예전에 저장해 둔 결과를 돌려주거나 조용히 완료 확인(Ack)만 보낸다." },
    ],
    flowNote: "'먼저 SELECT로 있는지 찾아보고 없으면 INSERT 하자'라고 짜면, 0.001초 차이로 동시에 들어온 두 요청이 둘 다 '없다'고 판단해 두 번 실행될 수 있다. 아예 DB 테이블의 기본 키(Primary Key)나 유니크 제약으로 걸어 두고 바로 INSERT를 시도해 DB가 중복을 막아 주게 만드는 것이 가장 안전하다.",
    concepts: [
      { term: "Idempotency-Key(멱등성 키)", desc: "클라이언트가 요청마다 UUID 같은 고유 값을 만들어 HTTP 헤더에 담아 보내는 중복 방지용 번호표다." },
      { term: "at-least-once(최소 한 번 전달)", desc: "메시지가 유실되지는 않지만, 장애 상황에 따라 같은 메시지가 두 번 이상 전달될 수 있는 보장 수준이다." },
      { term: "자연 멱등", desc: "상태 = '결제완료'처럼 값을 덮어쓰기만 하는 연산은 몇 번을 반복해도 결과가 같아 원래부터 멱등하다." },
      { term: "처리 이력 테이블", desc: "이미 처리한 메시지 ID를 중복 불가(유니크) 키로 저장해 두어 중복 실행을 거르는 DB 테이블이다." },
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
      "분산 시스템에서는 같은 요청이 여러 번 들어오는 일을 예외가 아니라 일상적인 상황으로 보고 설계해야 한다.",
      "'있는지 조회 후 저장' 방식은 동시 요청에 뚫릴 수 있으므로 DB의 유니크 제약 조건을 활용해 중복 저장을 막는다.",
      "처리 이력 남기기와 실제 데이터 변경(포인트 적립 등)은 반드시 같은 DB 트랜잭션 안에 묶어야 한쪽만 성공하는 사고가 없다.",
      "point = point + 100처럼 기존 값에 더하거나 빼는 연산은 두 번 실행되면 값이 망가지므로 반드시 고유 키 기반의 중복 제거가 필요하다.",
    ],
    qa: [
      { q: "HTTP 메서드 중에서 원래부터 멱등한 것들은 무엇인가요?", a: "GET(조회), PUT(전체 덮어쓰기), DELETE(삭제) 등은 여러 번 실행해도 서버 상태가 한 번 실행한 것과 같도록 설계하는 것이 표준입니다. 반면 POST(생성·결제)나 PATCH는 누를 때마다 새로 생길 수 있어 멱등하지 않으므로 Idempotency-Key를 따로 받아 처리합니다." },
      { q: "처리 이력 테이블에 데이터가 매일 쌓여 너무 커지면 어떻게 하나요?", a: "메시지 재전달이나 재시도가 일어날 수 있는 기간(예: 7일 또는 30일)이 지난 오래된 이력은 주기적으로 배치 작업으로 지워 줍니다. Redis에 만료 시간(TTL)을 걸어 저장하는 방법도 있지만, DB 작업과 하나의 트랜잭션으로 묶이지 않는다는 점에 주의해야 합니다." },
    ],
    related: ["전달 보장", "Outbox 패턴", "Dead Letter Queue와 재시도"],
  },

  "Outbox 패턴": {
    summary: "Outbox(발송 대기함) 패턴은 주문을 저장하는 DB 작업과 '주문 완료' 이벤트를 발행할 기록을 하나의 DB 트랜잭션으로 묶어 outbox 테이블에 함께 저장한 뒤, 별도의 전달 프로그램(릴레이)이 그 테이블을 읽어 메시지 큐로 보내는 방식이다. DB 저장은 됐는데 메시지가 안 나가거나, 메시지는 나갔는데 DB가 취소되는 불일치 사고를 막아 준다.",
    level: "심화",
    tags: ["분산 시스템", "Outbox", "이벤트", "트랜잭션"],
    updated: "2026-12-10",
    analogy: "회사에서 중요한 공문을 보낼 때 직원이 직접 우체국까지 뛰어가는 대신, 결재 서류를 작성하면서 동시에 사내 '발송함(Outbox)' 바구니에 공문 사본을 넣어 두는 것과 같다. 결재가 취소되면 바구니에도 안 들어가고, 결재가 통과되면 반드시 바구니에 들어간다. 이후 우편 담당 직원이 바구니를 비우며 확실히 우체국으로 발송한다.",
    why: "'1. DB에 주문 저장 → 2. 메시지 큐에 발행' 순서로 코드를 짜면 두 가지 치명적인 문제가 생긴다. 첫째, DB 저장은 성공했는데 메시지 큐로 보내기 직전 서버가 꺼지거나 네트워크가 끊기면 주문은 됐는데 알림·포인트 메시지는 영영 사라진다. 둘째, 반대로 메시지를 먼저 보냈는데 DB 저장이 실패해 롤백되면 존재하지도 않는 주문의 알림이 사방으로 퍼진다. DB와 메시지 큐는 하나의 트랜잭션으로 묶을 수 없기 때문에 생기는 문제(이중 쓰기 문제)다.",
    flow: [
      { title: "한 트랜잭션에 함께 저장", desc: "주문 테이블에 주문을 넣으면서 동시에 같은 DB 안의 outbox_event 테이블에도 보낼 이벤트 내용을 저장하고 커밋한다." },
      { title: "전달자(릴레이)가 읽기", desc: "별도의 스케줄러나 DB 변경 감지 도구(CDC)가 outbox_event 테이블에서 아직 발송 안 된 줄을 찾아 읽는다." },
      { title: "메시지 큐에 발행하기", desc: "읽은 이벤트를 Kafka나 RabbitMQ 같은 메시지 브로커로 전송한다." },
      { title: "발송 완료 표시", desc: "브로커가 잘 받았다고 확인하면 outbox_event 행을 완료 상태로 바꾸거나 삭제한다." },
      { title: "받는 쪽에서 중복 거르기", desc: "전달자가 재시도하다가 같은 이벤트를 두 번 보낼 수도 있으므로, 받는 쪽(컨슈머)은 이벤트 ID로 중복을 한 번 더 걸러 준다." },
    ],
    flowNote: "Outbox 패턴은 이벤트가 중간에 증발하지 않고 '최소 한 번은 반드시 발행된다'는 것을 보장한다. 단, 네트워크 지연 등으로 똑같은 이벤트가 두 번 발행될 여지는 있으므로 받는 쪽의 중복 방지(멱등성)와 짝으로 써야 완벽하다.",
    concepts: [
      { term: "이중 쓰기 문제(Dual Write)", desc: "DB와 메시지 브로커처럼 서로 다른 두 저장소에 데이터를 쓸 때, 둘 다 성공하거나 둘 다 실패하게 하나로 묶을 수 없어 데이터가 어긋나는 문제다." },
      { term: "Message Relay(메시지 릴레이)", desc: "outbox 테이블에 쌓인 이벤트를 주기적으로 읽어 메시지 브로커로 옮겨 주는 전달 프로그램이다." },
      { term: "CDC(Change Data Capture, 변경 데이터 캡처)", desc: "DB를 주기적으로 조회(폴링)하지 않고, DB가 스스로 남기는 변경 기록(binlog 등)을 실시간으로 읽어 이벤트로 바꿔 내보내는 기술이다." },
      { term: "Debezium(디비지움)", desc: "MySQL이나 PostgreSQL 등의 DB 변경 기록을 읽어 Kafka로 바로 쏴 주는 대표적인 오픈소스 CDC 도구다." },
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
      "비즈니스 데이터와 발송할 이벤트를 같은 DB 트랜잭션에 저장해 'DB는 저장됐는데 메시지가 유실되는 문제'를 원천 차단한다.",
      "릴레이는 일정 간격으로 테이블을 조회하는 폴링 방식(구현이 쉬움)과 DB 로그를 읽는 CDC 방식(속도가 빠르고 DB 부담이 적음) 중 상황에 맞게 고른다.",
      "릴레이가 장애 복구 과정에서 같은 이벤트를 중복 발행할 수 있으므로 컨슈머는 반드시 멱등하게 만든다.",
      "서버가 여러 대일 때 모든 서버가 동시에 outbox 테이블을 읽어 중복 발행하지 않도록 DB 잠금(SKIP LOCKED)이나 한 대만 실행하는 장치를 둔다.",
    ],
    qa: [
      { q: "스프링의 @TransactionalEventListener(AFTER_COMMIT)로 DB 커밋 직후에 메시지를 보내면 안 되나요?", a: "커밋이 끝난 뒤에 실행되므로 'DB가 롤백됐는데 메시지가 나가는' 문제는 막을 수 있습니다. 하지만 DB 커밋에 성공한 바로 그 찰나에 서버 전원이 나가거나 브로커 연결이 끊어지면 메시지는 날아가고 다시 보낼 방법도 없습니다. 절대 잃어버리면 안 되는 핵심 이벤트라면 Outbox 패턴을 써야 합니다." },
      { q: "outbox 테이블에 데이터가 계속 쌓이면 느려지지 않나요? 언제 지우나요?", a: "발송 완료된 행은 감사나 문제 추적용으로 며칠만 보관한 뒤 배치 작업으로 주기적으로 삭제합니다. 만약 DB 변경 로그를 읽는 CDC(Debezium) 방식을 쓴다면, DB에 저장한 직후 바로 삭제하거나 하루 치만 남겨도 로그 기록에는 다 남기 때문에 테이블 크기를 아주 작게 유지할 수 있습니다." },
    ],
    related: ["멱등성", "Saga 패턴", "Spring Kafka 연동"],
  },

  "Saga 패턴": {
    summary: "Saga(사가) 패턴은 여러 마이크로서비스에 걸쳐 일어나는 긴 작업 흐름을 각 서비스의 작은 로컬 트랜잭션들의 연속으로 나누어 처리하고, 중간 단계에서 실패하면 앞서 성공했던 단계들을 취소 작업(보상 트랜잭션)으로 하나씩 되돌리는 방식이다.",
    level: "심화",
    tags: ["분산 시스템", "Saga", "MSA", "트랜잭션"],
    updated: "2026-12-10",
    analogy: "해외여행 패키지를 직접 예약하는 상황과 같다. 항공권, 호텔, 렌터카를 각각 다른 사이트에서 차례로 예약하다가 마지막 렌터카 예약이 매진으로 실패했다면, 이미 결제해 둔 호텔과 항공권을 각각 들어가서 취소 수수료 절차에 따라 취소해야 한다. 세 사이트를 한 번에 묶어 결제 취소할 수 없으니, 실패했을 때의 취소 순서를 미리 정해 두는 것이다.",
    why: "서비스가 하나일 때는 DB 트랜잭션 하나로 '주문 저장 + 재고 차감 + 결제' 중 하나라도 실패하면 전부 자동 취소(롤백)할 수 있다. 하지만 MSA처럼 주문·재고·결제 서비스가 각자 따로 DB를 쓰면 하나의 트랜잭션으로 묶을 수가 없다. 그렇다고 예전 방식(2단계 커밋, 2PC)으로 모든 DB를 꽉 잠그고 기다리면 속도가 너무 느리고 한 서버만 고장 나도 전체가 멈춘다. 그래서 일단 각자 처리하고, 실패 시 거꾸로 취소 작업을 돌리는 Saga 패턴을 쓴다.",
    flow: [
      { title: "주문 임시 생성", desc: "주문 서비스가 주문을 '진행 중(PENDING)' 상태로 저장하고 다음 단계로 넘긴다." },
      { title: "재고 확보", desc: "재고 서비스가 상품 재고를 먼저 깎아 예약해 둔다." },
      { title: "결제 시도", desc: "결제 서비스가 카드 결제를 승인 요청한다." },
      { title: "실패하면 거꾸로 되돌리기(보상)", desc: "결제가 실패하면 방금 확보했던 재고를 다시 늘려 복구하고(release), 주문도 '취소(CANCELLED)' 상태로 바꾼다." },
      { title: "모두 성공하면 확정", desc: "결제까지 무사히 끝나면 주문을 최종 '승인(APPROVED)' 상태로 확정한다." },
    ],
    flowNote: "Saga가 진행되는 도중에는 다른 사람이 볼 때 주문이 '아직 진행 중(PENDING)' 상태로 보일 수 있다(완전한 격리성이 없음). 따라서 상태 값을 명확히 구분해 '아직 확정 전이라 함부로 취소나 배송을 못 하게' 막아 두는 설계가 중요하다.",
    concepts: [
      { term: "코레오그래피(Choreography)", desc: "중앙 지휘자 없이, 각 서비스가 이벤트를 주고받으며 알아서 자기 다음 단계나 취소 작업을 이어 가는 방식이다(댄서들이 서로 신호를 맞춰 추는 것과 비슷하다)." },
      { term: "오케스트레이션(Orchestration)", desc: "오케스트라 지휘자처럼 중앙 관리자(오케스트레이터)가 각 서비스에게 '재고 빼', '결제해', '실패했으니 재고 돌려놔'라고 순서대로 명령을 내리는 방식이다." },
      { term: "보상 트랜잭션(Compensating Transaction)", desc: "이미 DB에 커밋되어 버린 작업 결과를 없던 일과 비슷한 상태로 되돌리기 위해 새로 실행하는 반대 작업이다(예: 결제 취소, 재고 복구)." },
      { term: "피벗 트랜잭션(Pivot Transaction)", desc: "이 단계만 통과하면 더 이상 뒤로 돌아가지 않고 끝까지 직진하게 되는 핵심 분기점이다(보통 실제 카드 결제 승인 단계가 이에 해당한다)." },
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
      "MSA처럼 DB가 서비스마다 나뉘어 있을 때 각자의 로컬 트랜잭션과 보상(취소) 작업의 조합으로 전체 데이터 정합성을 맞춘다.",
      "참여하는 서비스가 2~3개로 단순하면 코레오그래피가 가볍고, 단계가 복잡하고 실패 분기가 많다면 한눈에 흐름을 관리할 수 있는 오케스트레이션이 유리하다.",
      "되돌리는 보상 작업(재고 복구 등) 역시 네트워크 오류로 실패할 수 있으므로 여러 번 재시도해도 안전하게(멱등하게) 만들어야 한다.",
      "발송된 이메일이나 문자처럼 한 번 나가면 절대 되돌릴 수 없는 작업은 모든 단계가 성공한 맨 마지막에 배치한다.",
    ],
    qa: [
      { q: "보상 트랜잭션이 일반 DB의 '롤백(Rollback)'과 어떻게 다른가요?", a: "DB 롤백은 아직 최종 저장(커밋)하기 전에 메모리에서 없던 일로 지워 버리는 것입니다. 반면 보상 트랜잭션은 이미 저장이 끝난 결과를 상쇄하기 위해 '취소 내역'이라는 새로운 작업을 하나 더 실행해 저장하는 것입니다. 예를 들어 결제 기록을 DB에서 지우는 게 아니라 '결제 취소' 기록을 새로 남기는 식입니다." },
      { q: "오케스트레이션 방식에서 지휘자(오케스트레이터) 서버가 죽으면 전체 흐름이 꼬이지 않나요?", a: "그래서 지휘자 서버는 현재 몇 단계까지 성공했는지 진행 상태를 DB에 꼬박꼬박 저장해 둡니다. 서버가 꺼졌다가 다시 켜져도 DB를 보고 중단된 지점부터 이어서 지시할 수 있습니다. 실무에서는 Temporal이나 Camunda 같은 워크플로 엔진을 써서 이 상태 관리를 안전하게 맡기기도 합니다." },
    ],
    related: ["Outbox 패턴", "멱등성", "MSA vs 모놀리식"],
  },

  "Redis 분산 락": {
    summary: "분산 락(Distributed Lock)은 서버가 여러 대일 때 여러 서버가 동시에 같은 데이터(예: 선착순 쿠폰, 재고)를 수정하며 값이 꼬이는 것을 막기 위해 쓰는 공용 자물쇠다. Redis의 SET NX PX(없을 때만 만료 시간과 함께 저장) 명령으로 잠금을 걸고, 내가 건 잠금이 맞을 때만 지우는 Lua 스크립트로 안전하게 푼다. 자바에서는 주로 Redisson 라이브러리를 쓴다.",
    level: "심화",
    tags: ["Redis", "분산 락", "동시성"],
    updated: "2026-12-10",
    analogy: "여러 팀이 함께 쓰는 공용 회의실의 열쇠가 단 하나뿐인 것과 같다. 열쇠를 먼저 집은 사람만 회의실에 들어가 일할 수 있고, 다른 사람은 열쇠가 돌아올 때까지 기다린다. 단, 열쇠를 든 사람이 실수로 열쇠를 주머니에 넣고 퇴근해 버려도 회의실이 영원히 잠기지 않도록, 일정 시간(TTL)이 지나면 열쇠가 자동으로 관리실로 회수되도록 만든 장치다.",
    why: "자바의 synchronized나 ReentrantLock은 서버 1대 안에서만 통하는 자물쇠다. 서버를 3대로 늘리면 1번 서버의 자물쇠는 2번 서버를 막지 못한다. 선착순 100명 쿠폰 발급이나 마지막 남은 상품 1개 결제처럼 여러 서버가 동시에 같은 재고를 건드릴 때는 모든 서버가 함께 바라보는 공용 공간(Redis)에 자물쇠를 두어야 중복 발급이나 마이너스 재고를 막을 수 있다.",
    flow: [
      { title: "자물쇠 잠그기 시도", desc: "Redis에 SET lock:coupon:1 {고유값} NX PX 3000 명령을 보낸다. 키가 아직 없을 때만(NX) 3초 뒤 자동 삭제되도록(PX 3000) 저장하며, 나만 알 수 있는 고유 번호를 값으로 넣어 둔다." },
      { title: "이미 잠겨 있으면 기다리기", desc: "다른 서버가 먼저 잡았다면 잠깐 쉬었다가 다시 물어보거나, Redisson처럼 잠금이 풀릴 때 알려 주는 알림(Pub/Sub)을 기다린다." },
      { title: "중요한 일 혼자 처리하기", desc: "자물쇠를 잡은 서버 딱 한 대만 재고 확인 및 차감 같은 작업을 안전하게 실행한다." },
      { title: "내 자물쇠인지 확인하고 풀기", desc: "작업이 끝나면 값이 내 고유 번호와 일치할 때만 키를 삭제(DEL)한다. 중간에 다른 서버가 끼어들지 못하도록 Lua 스크립트로 확인과 삭제를 한 번에 처리한다." },
      { title: "시간 초과 시 자동 해제", desc: "만약 서버가 갑자기 꺼져 열쇠를 못 풀고 죽더라도 3초(TTL)가 지나면 Redis가 알아서 키를 지워 다른 서버들이 계속 일할 수 있게 해 준다." },
    ],
    flowNote: "만약 작업이 예상보다 오래 걸려서 3초(TTL)를 넘겨 버리면, 작업이 끝나기도 전에 자물쇠가 풀려 다른 서버가 들어오는 위험이 생긴다. Redisson의 Watchdog(감시견) 기능은 만료 시간을 직접 지정하지 않으면 작업이 끝날 때까지 자동으로 잠금 시간을 연장해 주어 이 문제를 줄여 준다.",
    concepts: [
      { term: "SET NX PX", desc: "키가 없을 때만(NX) 밀리초 단위의 유효 시간(PX)을 붙여 한 번에 저장하는 Redis 명령어다." },
      { term: "Redisson", desc: "Redis를 이용해 분산 락이나 대기열 등을 자바에서 아주 편하고 안전하게 쓰게 해 주는 라이브러리다." },
      { term: "Watchdog(워치독)", desc: "잠금을 잡은 스레드가 살아 있는 동안 일정 주기마다 만료 시간을 자동으로 연장해 주는 Redisson의 안전 기능이다." },
      { term: "Fencing Token(펜싱 토큰)", desc: "잠금을 잡을 때마다 1, 2, 3처럼 점점 커지는 번호표를 함께 발급해, 뒤늦게 깨어난 옛날 잠금 소유자가 데이터를 덮어쓰려 할 때 DB가 번호표를 보고 거부하게 만드는 고급 기법이다." },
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
      "잠금을 걸 때는 반드시 SET NX PX 한 줄로 '확인+저장+만료시간'을 한 번에 처리해야 한다. 따로 실행하다 그사이에 서버가 죽으면 영원히 잠길 수 있다.",
      "잠금을 풀 때는 꼭 내가 걸었던 고유 번호인지 확인하고 지워야 한다. 작업이 길어져 내 잠금이 이미 만료된 뒤 남의 잠금을 대신 풀어 버리는 사고를 막기 위해서다.",
      "DB 트랜잭션 안에서 잠금을 풀면 커밋되기 전의 옛날 데이터를 다른 서버가 읽을 수 있으므로, 반드시 잠금 획득 → 트랜잭션 시작 → 커밋 완료 → 잠금 해제 순서를 지켜야 한다.",
      "Redis 서버 자체가 고장 나면 잠금 정보도 날아갈 수 있으므로, 돈과 관련된 극도로 중요한 데이터는 DB의 유니크 제약이나 DB 락을 최후의 방어선으로 함께 둔다.",
    ],
    qa: [
      { q: "DB의 비관적 락(SELECT FOR UPDATE)을 쓰면 Redis 없이도 해결되지 않나요?", a: "DB 락은 추가 서버 없이 트랜잭션과 딱 맞게 동작해서 매우 정확합니다. 하지만 잠금을 기다리는 요청들이 DB 커넥션을 꽉 붙잡고 대기하기 때문에, 선착순 이벤트처럼 트래픽이 몰리면 DB가 먼저 뻗어 버립니다. Redis 분산 락은 앞단에서 DB에 들어갈 줄을 세워 주므로 DB 부하를 크게 줄일 수 있습니다." },
      { q: "Redis 여러 대를 쓰는 Redlock 알고리즘을 꼭 써야 하나요?", a: "Redlock은 독립된 Redis 서버 여러 대 중 과반수에서 잠금을 잡는 방식이지만, 서버 간 시간 오차나 자바의 GC 멈춤 현상 때문에 완벽한지 논란이 있습니다. 일반적인 서비스에서는 복제 구성이 된 Redis에서 락을 쓰되, DB 제약 조건이나 멱등성 체크를 함께 걸어 두는 편이 훨씬 실용적입니다." },
    ],
    related: ["Redis 자료구조", "멱등성", "트랜잭션과 격리 수준"],
  },

  "백프레셔": {
    summary: "백프레셔(Backpressure, 배압)는 일하는 쪽이 소화할 수 있는 속도에 맞춰 일감을 보내는 쪽의 속도를 조절하는 흐름 제어 방식이다. 이 조절 장치가 없으면 빠르게 들어오는 대량의 데이터가 느린 처리 서버의 메모리에 끝없이 쌓이다가 결국 메모리 부족(OOM)으로 서버가 뻗어 버린다.",
    level: "심화",
    tags: ["분산 시스템", "백프레셔", "성능", "Reactive"],
    updated: "2026-12-10",
    analogy: "공장의 컨베이어 벨트 끝에서 상자를 포장하는 직원이 손이 모자라 '잠깐, 박스 너무 빨리 와요! 속도 좀 줄여요!' 하고 외치면 앞쪽 기계가 속도를 늦추는 것과 같다. 외칠 수단이 없으면 상자가 계속 밀려와 바닥에 쏟아지고 작업장이 마비된다.",
    why: "앞단에서는 1초에 10,000건씩 일을 만들어 보내는데, DB 저장이나 외부 API 호출 때문에 뒷단은 1초에 1,000건밖에 못 처리한다면, 매초 9,000건의 밀린 일이 메모리 대기열에 쌓인다. 제한 없이 쌓아 두면 몇 분 안에 메모리가 터져 서버가 죽고(OOM, Out of Memory), 반대로 무작정 버리면 중요한 주문 데이터가 날아간다. 따라서 속도를 늦추거나 대기열 크기를 제한하는 기준이 필요하다.",
    flow: [
      { title: "속도 차이 발생", desc: "갑자기 접속자가 몰리거나 DB가 느려져 소비 속도가 생산 속도를 따라가지 못한다." },
      { title: "신호 보내기", desc: "일하는 쪽이 '나는 지금 N개만 더 받을게(request(n))'라고 말하거나, 대기열이 꽉 차서 더 못 받는다는 신호가 앞단에 전달된다." },
      { title: "보내는 속도 늦추기", desc: "일감을 보내는 쪽이 속도를 줄이거나 잠시 멈추고 기다린다(필요할 때만 당겨 가는 Pull 방식)." },
      { title: "그래도 넘치면 정해진 규칙대로 처리", desc: "도저히 못 감당할 만큼 넘치면 정해 둔 정책(잠시 대기, 오래된 것 버리기, 에러 응답으로 거절하기) 중 하나를 택해 서버가 죽는 것을 막는다." },
    ],
    flowNote: "메시지 큐 자체가 거대한 완충 지대 역할을 하지만 큐의 저장 공간도 무한하지는 않다. 큐의 최대 길이 제한, 앞서 배운 Prefetch, 그리고 컨슈머가 얼마나 밀려 있는지(랙) 감시하는 것 모두가 시스템 전체의 백프레셔 장치다.",
    concepts: [
      { term: "Push vs Pull", desc: "Push는 주는 쪽이 받는 쪽 사정을 안 보고 밀어 넣는 방식이고, Pull은 받는 쪽이 준비될 때마다 직접 가져가는 방식이다. Pull 방식이 백프레셔 제어에 훨씬 유리하다." },
      { term: "request(n)", desc: "Reactive Streams(리액티브 프로그래밍)에서 받는 쪽이 '내가 처리할 수 있는 N개만 보내 달라'고 요청하는 신호다." },
      { term: "Bounded Queue(크기 제한 큐)", desc: "담을 수 있는 최대 개수를 정해 둔 대기열이다. 꽉 차면 더 넣으려는 쪽을 기다리게 하거나 거절한다." },
      { term: "Load Shedding(부하 덜어내기)", desc: "서버가 완전히 무너지는 것을 막기 위해 감당량을 넘어선 요청 일부를 의도적으로 거절(429, 503 에러)해 나머지 정상 요청이라도 살리는 전략이다." },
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
      "크기가 무한대인 대기열(Unbounded Queue)은 에러를 잠깐 뒤로 미룰 뿐, 결국 메모리를 다 써서 서버를 죽이므로 대기열 크기는 항상 제한해야 한다.",
      "Kafka의 poll이나 RabbitMQ의 prefetch처럼 받는 쪽이 직접 당겨 오는 Pull 방식이 과부하를 막기에 좋다.",
      "대기열이 꽉 찼을 때 기다릴지, 버릴지, 거절할지는 데이터의 중요도에 따라 미리 명확히 정해 둔다.",
      "스레드 풀 크기, DB 커넥션 풀 크기, 비동기 동시 실행 수 제한도 모두 서버가 감당할 만큼만 일하게 만드는 백프레셔 장치다.",
    ],
    qa: [
      { q: "Kafka에서는 백프레셔가 어떻게 작동하나요?", a: "Kafka의 컨슈머(받는 쪽)는 브로커가 밀어 주는 게 아니라, 자기가 처리가 끝나면 직접 poll()을 호출해 다음 데이터를 가져가는 Pull 방식입니다. 그래서 처리가 느려져도 컨슈머 메모리가 터지지 않고 브로커에 안전하게 대기(컨슈머 랙 증가)할 뿐입니다. 운영자는 이 대기량을 보며 일꾼 서버를 더 늘려 주면 됩니다." },
      { q: "일반 웹 API 서버에서는 백프레셔를 어떻게 적용하나요?", a: "들어오는 요청 수를 제한하는 Rate Limiting이나 동시 접속 수 제한을 걸어 감당할 수 있는 요청만 받습니다. 한도를 넘긴 요청에는 '지금 요청이 너무 많으니 잠시 뒤에 다시 시도하라'는 뜻의 429 Too Many Requests나 503 Service Unavailable 응답과 함께 대기 시간(Retry-After)을 돌려줍니다." },
    ],
    related: ["Prefetch와 작업 분배", "Rate Limiting", "컨슈머 랙 모니터링"],
  },

  "수평 확장": {
    summary: "수평 확장(Scale-out)은 서버 1대의 성능을 비싸게 올리는 대신, 똑같은 서버를 여러 대로 늘려 전체 처리량을 키우는 방법이다. 이를 위해서는 서버가 자기 메모리 안에 사용자 상태(로그인 정보 등)를 들고 있지 않아야(Stateless) 하며, 앞단의 로드밸런서가 들어오는 요청을 여러 서버에 고르게 나눠 주어야 한다.",
    level: "중급",
    tags: ["확장성", "Scale-out", "아키텍처"],
    updated: "2026-12-10",
    analogy: "마트에 손님이 너무 많아 계산대 줄이 길어졌을 때, 한 계산원이 두 손으로 미친 듯이 빨리 찍게 만드는 것(수직 확장) 대신, 똑같은 계산대를 2개, 3개로 늘려 여는 것(수평 확장)과 같다. 단, 모든 계산대가 똑같은 중앙 포스기(공유 DB/Redis)에 연결되어 있어야 손님이 어느 줄에 서든 똑같이 계산하고 포인트를 적립할 수 있다.",
    why: "서버 1대의 CPU와 메모리를 업그레이드하는 수직 확장(Scale-up)은 하드웨어 한계가 금방 오고 비용이 기하급수적으로 비싸진다. 게다가 그 1대가 고장 나면 서비스 전체가 멈춘다. 반면 수평 확장은 적당한 사양의 서버를 필요할 때 여러 대 붙였다가 한가할 때 줄일 수 있고, 1대가 죽어도 나머지 서버들이 버텨 주므로 훨씬 유연하고 안정적이다.",
    flow: [
      { title: "서버에서 상태 떼어 내기(Stateless)", desc: "로그인 세션은 Redis로, 업로드 파일은 S3(클라우드 저장소)로, 데이터는 공용 DB로 옮겨 어느 서버로 접속해도 똑같이 동작하게 만든다." },
      { title: "교통정리 장치(로드밸런서) 두기", desc: "앞단에 로드밸런서(AWS ALB, Nginx 등)를 두어 사용자 요청을 여러 서버에 골고루 나눠 보낸다." },
      { title: "서버 대수 늘리기", desc: "똑같은 프로그램 이미지로 서버를 여러 대 띄운다. 트래픽이 늘면 자동으로 서버를 추가(오토스케일링)하게 설정할 수도 있다." },
      { title: "다음 병목 지점 확인하기", desc: "앱 서버를 10대로 늘리면 이제 그 모든 요청이 몰리는 DB가 느려지기 시작한다. 그때는 캐시나 DB 읽기 전용 복제본을 붙여 데이터 쪽도 함께 확장한다." },
    ],
    flowNote: "앱 서버는 상태만 빼면 몇 대든 쉽게 늘릴 수 있지만, 데이터를 저장하는 DB는 여러 대로 쪼개기 훨씬 어렵다. 그래서 보통 '앱 서버는 수평으로 쉽게 늘리고, DB 부하는 앞단에 캐시를 두거나 읽기 전용 DB를 늘려 덜어 준다'는 전략을 쓴다.",
    concepts: [
      { term: "Stateless(무상태성)", desc: "사용자가 이전에 뭘 했는지(로그인 상태 등)를 개별 서버 메모리에 기억해 두지 않고, 외부 공용 저장소(Redis, DB)나 토큰(JWT)을 통해 매 요청마다 확인하는 설계다." },
      { term: "Sticky Session(고정 세션)", desc: "한 번 접속한 사용자를 계속 같은 서버로만 보내 주는 기능이다. 서버 메모리에 세션을 둘 때 임시로 쓸 수 있지만, 그 서버가 죽으면 로그인이 풀리고 부하 분산도 나빠져 수평 확장에서는 피하는 편이 좋다." },
      { term: "오토스케일링(Auto Scaling)", desc: "CPU 사용량이나 접속자 수에 따라 클라우드가 알아서 서버 대수를 늘렸다 줄였다 해 주는 기능이다." },
      { term: "공유 자원 병목", desc: "앱 서버를 아무리 늘려도 결국 모두가 함께 쓰는 DB 커넥션 수나 외부 API 호출 한도에 걸려 전체 속도가 더 이상 오르지 않는 현상이다." },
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
      "수평 확장을 하려면 개별 서버 안에만 남는 데이터(메모리 세션, 로컬 디스크 파일, 로컬 캐시 등)부터 전부 외부 공용 저장소로 빼내야 한다.",
      "@Scheduled 같은 정기 배치 작업이 서버 여러 대에서 동시에 중복 실행되지 않도록 잠금(ShedLock 등)을 걸거나 별도 배치 서버로 분리해야 한다.",
      "앱 서버를 10대로 늘리면 각 서버가 여는 DB 연결(커넥션 풀)도 10배로 늘어나므로, '서버 수 × 커넥션 풀 크기'가 DB 최대 허용량을 넘지 않는지 꼭 계산해야 한다.",
      "서버가 여러 대면 한 대가 꺼지더라도 서비스가 계속 돌아가므로 안정성(고가용성)도 자연스럽게 올라간다.",
    ],
    qa: [
      { q: "서버 대수를 2배로 늘리면 처리량도 정확히 2배가 되나요?", a: "각 서버가 서로 부딪히지 않고 혼자 일할 수 있을 때만 그렇습니다. 실제로는 모든 서버가 결국 하나의 DB나 Redis, 외부 결제 API 등을 함께 쓰기 때문에 어느 순간부터는 서버를 더 늘려도 DB 앞에서 줄만 길어지고 속도는 오르지 않습니다. 부하 테스트로 어디가 막히는지 찾아 그곳을 넓혀야 합니다." },
      { q: "서버가 5대일 때 매일 자정에 도는 @Scheduled 정산 작업은 어떻게 하나요?", a: "아무 설정 없이 두면 5대 서버에서 자정에 똑같은 정산 작업이 5번 동시에 돌아 큰 사고가 납니다. ShedLock 같은 라이브러리로 DB나 Redis에 락을 걸어 딱 한 대만 실행되게 하거나, 아예 배치 전용 서버나 쿠버네티스 CronJob으로 분리해서 돌립니다." },
    ],
    related: ["수직 vs 수평 확장", "로드밸런싱", "캐시 계층", "HPA 오토스케일링"],
  },

  "캐시 계층": {
    summary: "캐시 계층(Cache Hierarchy)은 자주 찾는 데이터를 브라우저, CDN(콘텐츠 전송 네트워크), 앱 메모리(로컬 캐시), 공용 캐시(Redis) 등 여러 단계에 미리 복사해 두어, 매번 느린 DB까지 가지 않고 가장 가까운 곳에서 즉시 답을 돌려주는 구조다. 사용자와 가까울수록 훨씬 빠르지만, 원본이 바뀌었을 때 옛날 값을 지우기는 더 까다롭다.",
    level: "중급",
    tags: ["캐시", "Redis", "성능", "CDN"],
    updated: "2026-12-10",
    analogy: "공부할 때 필요한 책을 찾는 과정과 같다. 제일 먼저 내 책상 위(로컬 캐시)를 보고, 없으면 방 안 책장(Redis)에서 찾고, 거기도 없으면 학교 도서관(DB)에 가고, 아예 없으면 국립 도서관(외부 API)까지 가는 것이다. 매일 보는 핵심 참고서일수록 내 손이 바로 닿는 책상 위에 둔다.",
    why: "서비스 트래픽의 80~90%는 데이터를 고치는 쓰기가 아니라 조회하는 읽기 요청이고, 그중 대부분은 인기 상품이나 공지사항처럼 똑같은 데이터를 계속 반복해서 읽는다. 모든 읽기 요청이 매번 디스크에 있는 DB까지 내려가면 DB가 가장 먼저 과부하로 무너진다. 중간 단계마다 캐시를 두면 DB로 가는 요청을 크게 줄여 주고 응답 속도도 수십 배 빨라진다.",
    flow: [
      { title: "브라우저 캐시", desc: "사용자의 웹 브라우저에 이미지나 스타일 파일을 저장해 두어 같은 파일은 서버에 다시 묻지도 않게 한다." },
      { title: "CDN(외부 거점 서버)", desc: "사용자 집 근처의 전 세계 캐시 서버가 이미지, JS 파일, 변하지 않는 API 응답을 대신 내려준다." },
      { title: "로컬 캐시(L1)", desc: "애플리케이션 서버 메모리(예: Caffeine) 안에 카테고리 목록처럼 아주 작고 자주 읽는 데이터를 둔다. 네트워크 통신조차 없어 가장 빠르다." },
      { title: "분산 캐시(L2, Redis)", desc: "여러 앱 서버가 똑같이 맞춰 봐야 하는 상품 정보, 로그인 세션 등을 Redis에 저장한다." },
      { title: "원본 DB", desc: "위 캐시 계층에 데이터가 없을 때만(캐시 미스) 마지막으로 DB에서 읽어 오고, 가져온 결과를 위 캐시들에 채워 둔다." },
    ],
    flowNote: "캐시 단계가 여러 겹일수록 원본 데이터가 수정됐을 때 어디까지 지워 줘야 할지 관리하기가 어렵다. 그래서 데이터 성격마다 수정 시 즉시 지울지, 아니면 짧은 만료 시간(TTL)만 걸어 두고 알아서 새 값으로 바뀌게 둘지 전략을 정해 두어야 한다.",
    concepts: [
      { term: "Hit Ratio(캐시 적중률)", desc: "전체 조회 요청 중에서 DB까지 가지 않고 캐시에서 바로 답을 찾아낸 비율이다. 높을수록 캐시가 제 역할을 잘하고 있다는 뜻이다." },
      { term: "Cache Stampede(캐시 스탬피드)", desc: "아주 인기 있는 캐시 데이터의 유효 시간이 만료되는 바로 그 순간, 수천 개의 요청이 동시에 '캐시가 없네!' 하고 DB로 한꺼번에 몰려 DB가 마비되는 현상이다." },
      { term: "2단계 캐시(L1 + L2)", desc: "1차로 내 서버 메모리(로컬 캐시)를 뒤지고, 없으면 2차로 Redis를 조회해 Redis와 통신하는 시간마저 줄이는 구성이다." },
      { term: "TTL Jitter(만료 시간 흩뿌리기)", desc: "수많은 캐시 키가 정확히 같은 시각에 한꺼번에 만료되어 DB로 몰리지 않도록 만료 시간에 약간의 무작위 시간(예: 10분 ± 몇 초)을 섞어 주는 기법이다." },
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
      "사용자와 가까운 캐시일수록 속도는 빛처럼 빠르지만, 서버가 원격으로 강제 삭제하기가 어렵다(예: 이미 사용자 브라우저에 저장된 파일).",
      "로컬 캐시는 서버 대수마다 서로 다른 값을 들고 있을 수 있으므로, 카테고리 목록처럼 거의 안 바뀌거나 몇십 초 늦게 반영되어도 괜찮은 데이터에만 쓴다.",
      "인기 캐시가 만료되는 순간 DB로 요청이 몰리는 현상(Cache Stampede)을 막기 위해 sync = true 잠금이나 만료 시간 흩뿌리기, 미리 갱신하기를 적용한다.",
      "캐시를 도입한 뒤에는 적중률(Hit Ratio)과 메모리 부족으로 밀려나는 데이터(eviction) 수를 모니터링해 효과를 확인한다.",
    ],
    qa: [
      { q: "로컬 캐시와 Redis 캐시 중 어떤 것을 쓰는 게 좋나요?", a: "카테고리나 공통 설정처럼 양이 작고 거의 바뀌지 않으며, 서버별로 몇 초 정도 차이가 나도 괜찮은 데이터는 로컬 캐시가 가장 빠르고 좋습니다. 반면 상품 가격이나 재고처럼 여러 서버가 항상 같은 값을 보여 줘야 하는 데이터는 Redis에 둡니다. 둘을 1차(로컬)·2차(Redis)로 함께 묶어 쓰기도 합니다." },
      { q: "캐시와 DB의 데이터가 잠시 다르게 보일 때는 어떻게 하나요?", a: "모든 캐시를 완벽하게 실시간 동기화하기는 어렵습니다. 보통 DB를 수정할 때 해당 캐시를 바로 지워 주고(evict), 혹시 삭제에 실패하더라도 오래 틀리지 않도록 짧은 만료 시간(TTL)을 함께 걸어 둡니다. 결제 잔액처럼 단 1초도 틀리면 안 되는 데이터는 아예 캐시하지 않고 DB에서 직접 읽는 것이 원칙입니다." },
    ],
    related: ["Redis 캐시 전략", "CDN", "수평 확장"],
  },

  "Rate Limiting": {
    summary: "Rate Limiting(요청률 제한)은 1분이나 1초 같은 일정 시간 동안 사용자나 IP가 보낼 수 있는 요청 횟수를 제한해 서버가 과부하나 악의적 공격에 무너지지 않게 지키는 안전장치다. 초과된 요청에는 '요청이 너무 많습니다'라는 뜻의 429 Too Many Requests 에러를 돌려준다.",
    level: "중급",
    tags: ["Rate Limiting", "트래픽", "보안", "Redis"],
    updated: "2026-12-10",
    analogy: "놀이공원의 입장 게이트와 같다. 안에 있는 놀이기구(서버)가 한꺼번에 감당할 수 있는 인원이 정해져 있으므로, 게이트에서 1분에 100명씩만 들여보내고 그 이상 몰리면 줄을 서서 기다리거나 다음 시간에 오라고 안내한다.",
    why: "해커의 비밀번호 무차별 대입 시도, 크롤러의 무자비한 페이지 긁어가기, 혹은 모바일 앱 버그로 인한 무한 재시도가 터지면 정상적인 사용자까지 느려져 피해를 본다. 특히 문자 발송이나 외부 유료 AI API처럼 호출할 때마다 돈이 나가는 기능은 제한을 걸지 않으면 하루아침에 요금 폭탄을 맞을 수 있다.",
    flow: [
      { title: "누구인지 식별하기", desc: "들어온 요청에서 제한 기준이 될 대상(로그인한 사용자 ID, 접속 IP, API 키 등)을 확인한다." },
      { title: "남은 허용량 세기", desc: "정해진 규칙(알고리즘)에 따라 이 사용자가 지금 요청을 더 보낼 수 있는지 횟수를 확인한다. (서버가 여러 대라면 Redis에 횟수를 저장해 함께 센다.)" },
      { title: "통과시키기", desc: "한도 안에 있으면 횟수를 1 올리고 정상적으로 처리한다." },
      { title: "초과 시 거절하기", desc: "한도를 넘겼다면 실제 로직을 실행하지 않고 바로 429 상태 코드와 '몇 초 뒤에 다시 오라(Retry-After)'는 안내를 보낸다." },
      { title: "남은 횟수 알려 주기", desc: "응답 헤더에 전체 한도와 남은 횟수를 함께 실어 보내 클라이언트가 속도를 스스로 조절할 수 있게 돕는다." },
    ],
    flowNote: "실무에서는 요청 제한을 한 곳에만 두지 않는다. 맨 앞단(CDN이나 방화벽)에서는 IP 기준으로 거칠게 악성 트래픽을 막고, API 게이트웨이에서는 API 키별로, 애플리케이션 안에서는 '비밀번호 찾기는 하루 5회'처럼 기능별로 세밀하게 제한을 건다.",
    concepts: [
      { term: "토큰 버킷(Token Bucket)", desc: "바구니에 일정 속도로 토큰이 차곡차곡 쌓이고 요청이 올 때마다 토큰을 하나씩 꺼내 쓰는 방식이다. 바구니 크기만큼은 순간적으로 몰리는 요청도 부드럽게 허용해 준다." },
      { term: "리키 버킷(Leaky Bucket)", desc: "구멍 난 물통처럼 요청이 아무리 한꺼번에 쏟아져도 물통에 담아 두었다가 바닥 구멍으로 일정한 속도로만 흘려보내는 방식이다." },
      { term: "고정 윈도우(Fixed Window)", desc: "'12시 00분~01분'처럼 정해진 시간 칸마다 카운트를 0으로 초기화해 세는 단순한 방식이다. 다만 칸이 바뀌는 경계(예: 00분 59초와 01분 01초)에 요청이 몰리면 순간적으로 허용량의 2배가 들어올 수 있다." },
      { term: "슬라이딩 윈도우(Sliding Window)", desc: "딱딱 끊긴 시간 칸 대신 '지금으로부터 최근 60초 동안'을 계속 이동하며 세어서 경계에 요청이 몰리는 약점을 보완한 방식이다." },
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
      "서버가 여러 대라면 각 서버 메모리에 횟수를 세면 소용이 없으므로(서버 5대면 5배로 통과됨), Redis처럼 모든 서버가 공유하는 곳에 횟수를 기록해야 한다.",
      "순간 몰림을 어느 정도 허용해도 되는 일반 API는 토큰 버킷이 좋고, 아주 단순하게 막아도 된다면 고정 윈도우가 구현하기 쉽다.",
      "제한에 걸렸을 때는 429 상태 코드와 Retry-After(재시도 가능 시간) 헤더를 꼭 돌려주어 정상 앱이 바보처럼 계속 재시도하지 않게 만든다.",
      "로그인 시도, 인증 문자 발송, 유료 외부 API 연동처럼 보안과 비용에 민감한 기능에는 특히 더 촘촘한 제한을 걸어 둔다.",
    ],
    qa: [
      { q: "요청 횟수를 세어 주는 Redis 서버가 갑자기 고장 나면 API 전체가 멈추나요?", a: "장애 시 어떻게 동작할지 정책을 미리 정해 둡니다. 일반 조회 API처럼 서비스가 계속 돌아가는 게 더 중요하면 '제한 없이 일단 통과시키기(fail-open)'를 택하고, 로그인이나 결제처럼 공격당하면 큰일 나는 곳은 '일단 거절(fail-closed)'하거나 각 서버 내부의 임시 카운터로 전환합니다." },
      { q: "스프링에서 이 기능을 직접 다 구현하지 않고 쓸 만한 라이브러리가 있나요?", a: "자바/스프링에서는 토큰 버킷 알고리즘을 깔끔하게 구현한 Bucket4j 라이브러리를 가장 많이 쓰며 Redis와도 잘 연동됩니다. 만약 앞단에 Spring Cloud Gateway를 쓰고 있다면 설정 몇 줄만으로 Redis 기반의 RequestRateLimiter를 바로 붙일 수 있습니다." },
    ],
    related: ["백프레셔", "Redis 자료구조", "로드밸런싱"],
  },

  "대용량 배치 처리": {
    summary: "대용량 배치 처리는 수백만~수억 건에 달하는 방대한 데이터를 정해진 시간(예: 매일 새벽 정산) 안에 서버가 멈추지 않게 안정적으로 처리하는 일괄 작업이다. 한꺼번에 메모리에 다 올리지 않고 작은 묶음(청크) 단위로 끊어 읽고 쓰며, 중간에 실패해도 처음부터 다시 하지 않고 멈춘 지점부터 이어서 실행하는 것이 핵심이다. 자바 진영에서는 Spring Batch를 표준으로 쓴다.",
    level: "심화",
    tags: ["배치", "Spring Batch", "대용량", "성능"],
    updated: "2026-12-10",
    analogy: "큰 집의 이삿짐을 옮기는 것과 같다. 집 안의 짐을 한 손에 다 들어 올릴 수는 없으니 박스(청크) 단위로 나누어 옮기고, '거실 5번 박스까지 옮김'처럼 체크리스트에 기록해 둔다. 혹시 옮기다가 비가 와서 중단되더라도, 다음 날 체크리스트를 보고 6번 박스부터 이어서 옮기면 된다.",
    why: "만약 하루 주문 데이터 1,000만 건을 findAll()로 한 번에 조회하면 서버 메모리가 순식간에 꽉 차서 죽는다(OOM, Out of Memory). 또 1,000만 건을 하나의 트랜잭션으로 묶어 수정하면 DB 잠금이 너무 오래 걸려 일반 사용자들의 주문까지 멈춘다. 게다가 900만 건째에서 에러가 나서 처음부터 다시 돌려야 한다면 밤새 작업해도 끝내지 못한다. 그래서 조금씩 끊어 저장하고 진행 위치를 기록하는 전용 구조가 필요하다.",
    flow: [
      { title: "조금씩 읽기(Reader)", desc: "커서(Cursor)나 마지막 ID 기준 페이징을 써서 메모리가 터지지 않게 데이터를 조금씩 읽어 온다." },
      { title: "가공하고 거르기(Processor)", desc: "읽어 온 데이터를 한 건씩 정산 형태로 바꾸거나 조건에 맞지 않으면 걸러 낸다." },
      { title: "묶어서 한 번에 쓰기(Writer)", desc: "정해진 묶음 크기(청크, 예: 1,000건)가 모이면 DB에 한 번에 모아 넣고(Bulk Insert) 저장 확정(커밋)을 한다." },
      { title: "진행 상태 기록하기", desc: "JobRepository라는 관리 테이블에 몇 번째 묶음까지 성공했는지 꼼꼼히 적어 둔다." },
      { title: "이어서 하기와 나눠서 하기", desc: "중간에 실패하면 기록을 보고 마지막 성공 지점 다음부터 다시 시작하고, 데이터가 너무 많으면 범위를 쪼개 여러 스레드가 동시에 처리(파티셔닝)한다." },
    ],
    flowNote: "데이터를 끊어 읽을 때 OFFSET 1000000 같은 전통적인 페이지 번호 방식을 쓰면 뒤로 갈수록 DB가 앞의 100만 건을 다 세고 버려야 해서 엄청나게 느려진다. 대신 '방금 읽은 마지막 번호보다 큰 것(WHERE id > :lastId)'으로 조회하는 키셋(No-Offset) 방식이나 DB 커서를 써야 끝까지 빠르다.",
    concepts: [
      { term: "Chunk(청크)", desc: "데이터를 몇 건씩 묶어서 읽고 가공한 뒤, 한 번의 트랜잭션으로 DB에 저장할지 정하는 작업 묶음 단위다." },
      { term: "JobRepository", desc: "배치 작업이 언제 시작됐고 몇 건을 성공·실패했는지 DB에 기록해 두어, 실패 시 중단 지점부터 재시작할 수 있게 해 주는 관리 저장소다." },
      { term: "Skip / Retry(건너뛰기 / 재시도)", desc: "100만 건 중 1건의 잘못된 데이터 때문에 전체 배치가 멈추지 않도록, 특정 오류는 기록만 남기고 건너뛰거나(skip) 일시적 오류는 몇 번 다시 시도(retry)하는 안전 규칙이다." },
      { term: "Partitioning(파티셔닝)", desc: "1,000만 건의 데이터를 ID 범위나 날짜별로 10조각으로 나누어 여러 스레드나 서버가 동시에 달려들어 시간을 단축하는 방법이다." },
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
      "수백만 건을 한 번에 리스트로 불러오면 메모리가 터지므로 반드시 커서나 No-Offset 방식으로 조금씩 읽어 온다.",
      "청크(묶음) 크기는 보통 100~1,000건 사이에서 시작해, 한 번 커밋하는 데 걸리는 시간과 메모리 사용량을 보며 조절한다.",
      "DB에 저장할 때는 1건씩 1,000번 쿼리를 날리지 말고 한 번에 묶어 넣기(Bulk Insert)를 쓴다. MySQL에서는 접속 주소에 rewriteBatchedStatements=true 옵션을 넣어야 진짜로 한 번에 묶여 속도가 수십 배 빨라진다.",
      "JobRepository 덕분에 실패한 지점부터 다시 실행할 수 있지만, 같은 날짜 배치를 실수로 두 번 돌려도 금액이 두 배로 정산되지 않게 멱등하게 짜야 한다.",
    ],
    qa: [
      { q: "대용량 배치를 돌리는 동안 실제 서비스 중인 운영 DB가 느려지지 않게 하려면 어떻게 하나요?", a: "데이터를 읽어 오는 작업은 읽기 전용 복제 DB(Replica)에서 하고, 사용자가 거의 없는 새벽 시간대에 실행하며, 동시 실행 스레드 수를 너무 높이지 않습니다. 아주 큰 수정이나 삭제를 할 때는 한 번에 수백만 건을 바꾸지 말고 ID 범위를 1,000건씩 끊어 잠깐씩 쉬며 나누어 처리합니다." },
      { q: "배치 처리 대신 실시간 스트리밍 처리(Kafka Streams 등)를 써야 할 때는 언제인가요?", a: "이상 거래 탐지나 실시간 인기 순위처럼 데이터가 들어오자마자 1초 안에 결과가 나와야 할 때는 스트리밍 처리가 맞습니다. 반대로 하루 한 번 정산이나 월말 청구서처럼 기준 시점이 딱 정해져 있고, 틀렸을 때 전체를 다시 계산하거나 검증하는 게 중요하다면 배치가 훨씬 단순하고 안전합니다." },
    ],
    related: ["실행 계획", "읽기 복제와 샤딩", "Kafka Connect와 Streams"],
  },
};
