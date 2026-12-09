import type { Article } from "../types";

/** Infra 탭: 면접에 자주 나오는 DB·캐시·메시지 큐 주제 */
export const INFRA_INTERVIEW_ARTICLES: Record<string, Article> = {
  "인덱스": {
    summary: "인덱스는 테이블의 특정 컬럼을 정렬해 둔 별도 자료구조(주로 B+Tree)로, 전체를 훑지 않고 원하는 행을 빠르게 찾게 해 준다. 대신 쓰기가 느려지고 공간을 더 쓴다.",
    level: "중급",
    tags: ["DB", "MySQL", "성능"],
    updated: "2026-12-10",
    analogy:
      "두꺼운 책 뒤쪽의 \"찾아보기\"다. \"트랜잭션\"이라는 단어를 찾을 때 1쪽부터 다 넘기지 않고, 가나다순으로 정리된 찾아보기에서 쪽 번호를 확인한 뒤 바로 펼친다. 대신 책 내용이 바뀔 때마다 찾아보기도 고쳐야 한다.",
    why: "느린 API의 원인을 따라가면 대부분 인덱스를 못 타는 쿼리가 나온다. 데이터가 100건일 때는 차이가 없다가 1,000만 건이 되면 0.01초와 10초의 차이가 된다. 어떤 컬럼에, 어떤 순서로 인덱스를 거는지가 백엔드 성능의 기본이다.",
    flow: [
      { title: "쿼리 도착", desc: "WHERE email = 'a@b.com'. 옵티마이저가 email 인덱스를 쓸지, 테이블 전체를 읽을지 비용을 계산한다." },
      { title: "루트 → 브랜치", desc: "B+Tree의 루트에서 시작해 값의 범위를 비교하며 아래로 내려간다. 수천만 건이어도 보통 3~4단계면 끝난다." },
      { title: "리프 노드", desc: "정렬된 리프에서 값을 찾는다. 보조 인덱스의 리프에는 해당 행의 기본 키(PK)가 들어 있다." },
      { title: "테이블 조회", desc: "찾은 PK로 클러스터드 인덱스(실제 데이터)를 다시 찾아 나머지 컬럼을 읽는다. 필요한 컬럼이 모두 인덱스에 있으면 이 단계를 건너뛴다(커버링 인덱스)." },
    ],
    flowNote:
      "B+Tree의 리프 노드는 서로 연결돼 있어서 BETWEEN, >, ORDER BY 같은 범위 조회도 리프를 옆으로 따라가며 빠르게 처리한다. 해시 인덱스가 범위 조회에 약한 것과 대비된다.",
    concepts: [
      { term: "B+Tree", desc: "모든 데이터를 정렬된 리프에 두고, 위쪽 노드는 길잡이 역할만 하는 균형 트리. 디스크 페이지 단위로 읽기 좋다." },
      { term: "클러스터드 인덱스", desc: "InnoDB에서는 PK 순서대로 실제 행이 저장된다. 테이블마다 하나뿐이다." },
      { term: "보조 인덱스", desc: "PK 외 컬럼에 만든 인덱스. 리프에 PK를 들고 있어, 다른 컬럼이 필요하면 PK로 한 번 더 찾는다." },
      { term: "복합 인덱스", desc: "여러 컬럼을 묶은 인덱스. (a, b) 인덱스는 a로 먼저 정렬되고 a가 같을 때 b로 정렬된다. 그래서 a 없이 b만으로는 잘 못 쓴다." },
      { term: "카디널리티", desc: "값의 다양성. 성별처럼 값이 몇 개 없는 컬럼은 인덱스 효과가 작다." },
    ],
    code: [
      {
        file: "index.sql",
        lang: "MySQL 8",
        code: `CREATE TABLE orders (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,   -- 클러스터드 인덱스
  member_id   BIGINT NOT NULL,
  status      VARCHAR(20) NOT NULL,
  created_at  DATETIME NOT NULL
);

-- 자주 쓰는 조회: 특정 회원의 주문을 최신순으로
CREATE INDEX idx_orders_member_created ON orders (member_id, created_at);

EXPLAIN SELECT id, created_at FROM orders
WHERE member_id = 42 ORDER BY created_at DESC LIMIT 20;
-- type: ref   key: idx_orders_member_created   Extra: Backward index scan; Using index
--  ↑ 인덱스 사용   ↑ 정렬도 인덱스 순서로 해결       ↑ 커버링 인덱스(테이블 안 읽음)`,
      },
      {
        file: "index-miss.sql",
        lang: "MySQL 8",
        code: `-- ❌ 인덱스를 못 타는 대표 패턴
SELECT * FROM orders WHERE created_at >= '2026-01-01';     -- 복합 인덱스 첫 컬럼(member_id)이 없음
SELECT * FROM orders WHERE DATE(created_at) = '2026-12-10'; -- 컬럼에 함수를 씌움
SELECT * FROM member WHERE name LIKE '%윤규';                -- 앞이 %인 LIKE
SELECT * FROM member WHERE phone = 01012345678;             -- 문자열 컬럼에 숫자 비교(형변환)

-- ✅ 고친 예
SELECT * FROM orders
WHERE created_at >= '2026-12-10' AND created_at < '2026-12-11';  -- 범위 조건으로 바꾸기
SELECT * FROM member WHERE phone = '01012345678';              -- 타입 맞추기`,
      },
    ],
    points: [
      "인덱스는 WHERE, JOIN, ORDER BY에 자주 쓰는 컬럼에 건다. 쿼리를 먼저 보고 인덱스를 설계한다.",
      "복합 인덱스는 등호(=) 조건 컬럼을 앞에, 범위 조건 컬럼을 뒤에 둔다. 범위 조건 뒤의 컬럼은 정렬 효과를 잃는다.",
      "인덱스가 많을수록 INSERT, UPDATE, DELETE가 느려지고 저장 공간이 늘어난다. 쓰지 않는 인덱스는 지운다.",
      "조회 결과가 테이블의 큰 비율(대략 20~30% 이상)이면 옵티마이저는 인덱스보다 전체 스캔을 고른다. 이건 정상이다.",
      "튜닝은 추측 대신 EXPLAIN(필요하면 EXPLAIN ANALYZE)으로 실제 실행 계획을 확인하고 시작한다.",
    ],
    qa: [
      {
        q: "인덱스는 왜 B+Tree를 쓰나요?",
        a: "B+Tree는 균형 트리라 데이터가 많아도 탐색 깊이가 낮고, 노드 하나를 디스크 페이지에 맞춰 한 번에 읽을 수 있습니다. 데이터는 정렬된 리프에만 있고 리프끼리 연결돼 있어 범위 조회와 정렬에도 유리합니다. 해시는 등호 조회는 빠르지만 범위 조회를 못 합니다.",
      },
      {
        q: "복합 인덱스 (a, b)가 있을 때 WHERE b = ?는 인덱스를 타나요?",
        a: "일반적으로 효율적으로 타지 못합니다. 인덱스가 a 순서로 먼저 정렬돼 있어 b만으로는 위치를 좁힐 수 없기 때문입니다. MySQL 8의 Skip Scan처럼 a의 값 종류가 적을 때 일부 활용하는 경우는 있습니다.",
      },
      {
        q: "커버링 인덱스란?",
        a: "쿼리에 필요한 모든 컬럼이 인덱스에 포함돼 있어, 테이블(클러스터드 인덱스)을 다시 읽지 않고 인덱스만으로 결과를 만드는 경우입니다. EXPLAIN의 Extra에 Using index로 표시됩니다.",
      },
    ],
    related: ["실행 계획", "트랜잭션과 격리 수준", "읽기 복제와 샤딩", "정규화"],
  },

  "Redis 캐시 전략": {
    summary: "자주 읽고 잘 바뀌지 않는 데이터를 Redis(메모리)에 두어 DB 부하와 응답 시간을 줄이는 방법. 언제 캐시에 넣고, 언제 지우고, 동시에 몰릴 때 어떻게 막을지가 핵심이다.",
    level: "중급",
    tags: ["Redis", "캐시", "성능"],
    updated: "2026-12-10",
    analogy:
      "자주 찾는 서류를 책상 서랍(Redis)에 복사해 두고, 없을 때만 창고(DB)에 간다. 서랍은 가깝고 빠르지만 작고, 원본이 바뀌면 복사본이 낡는다. 그래서 \"언제 복사본을 버릴지\"가 캐시 설계의 대부분이다.",
    why: "상품 상세, 인기 게시글, 설정값처럼 같은 데이터를 수천 번 읽는 API는 캐시 하나로 DB 부하를 몇 분의 일로 줄일 수 있다. 하지만 잘못 쓰면 오래된 데이터를 보여 주거나, 캐시가 한꺼번에 만료될 때 DB가 무너진다.",
    flow: [
      { title: "캐시 조회", desc: "요청이 오면 먼저 Redis에서 product:42 키를 찾는다." },
      { title: "Hit", desc: "있으면 바로 돌려준다. 보통 1ms 안팎이다." },
      { title: "Miss → DB 조회", desc: "없으면 DB에서 읽는다." },
      { title: "캐시 저장", desc: "읽은 값을 TTL(예: 10분)과 함께 Redis에 넣고 응답한다. 다음 요청부터는 Hit." },
      { title: "변경 시 삭제", desc: "상품이 수정되면 DB를 먼저 바꾸고 캐시 키를 지운다. 다음 조회 때 새 값이 채워진다." },
    ],
    flowNote:
      "이 흐름이 가장 많이 쓰는 Cache-Aside(Lazy Loading) 전략이다. 애플리케이션이 캐시와 DB를 직접 오가며, Redis가 죽어도 DB로 동작할 수 있다는 장점이 있다.",
    concepts: [
      { term: "Cache-Aside", desc: "읽을 때 캐시를 먼저 보고 없으면 DB에서 읽어 채운다. 가장 일반적인 읽기 전략." },
      { term: "Write-Through", desc: "쓸 때 캐시와 DB를 함께 갱신한다. 캐시가 항상 최신이지만 쓰기가 느려진다." },
      { term: "Write-Behind", desc: "캐시에만 먼저 쓰고 DB에는 나중에 모아서 반영한다. 쓰기가 빠르지만 장애 시 유실 위험이 있다." },
      { term: "TTL", desc: "키의 유효 시간. 무효화를 빼먹어도 결국 새 값으로 바뀌게 해 주는 안전장치다." },
      { term: "캐시 스탬피드", desc: "인기 키가 만료되는 순간 수많은 요청이 동시에 DB로 몰리는 현상. 락, 미리 갱신, TTL 분산으로 막는다." },
    ],
    code: [
      {
        file: "ProductService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository repo;

    // Cache-Aside를 어노테이션으로: 키 "product::42"로 조회, 없으면 메서드 실행 후 저장
    @Cacheable(cacheNames = "product", key = "#id")
    public ProductDto get(Long id) {
        return ProductDto.from(repo.findById(id).orElseThrow());
    }

    // 수정 후 캐시 삭제 (갱신보다 삭제가 안전: 동시 수정 시 오래된 값으로 덮어쓰는 문제를 줄인다)
    @CacheEvict(cacheNames = "product", key = "#id")
    @Transactional
    public void update(Long id, ProductUpdate req) {
        repo.findById(id).orElseThrow().apply(req);
    }
}`,
      },
      {
        file: "CacheConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    RedisCacheManager cacheManager(RedisConnectionFactory cf) {
        RedisCacheConfiguration base = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(10))                       // 기본 TTL
            .disableCachingNullValues()
            .serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new GenericJackson2JsonRedisSerializer())); // JSON으로 저장

        return RedisCacheManager.builder(cf)
            .cacheDefaults(base)
            .withCacheConfiguration("product", base.entryTtl(Duration.ofMinutes(30)))
            .build();
    }
}

// redis-cli 확인
// > GET "product::42"
// "{\\"@class\\":\\"com.yg.ProductDto\\",\\"id\\":42,\\"name\\":\\"키보드\\"}"
// > TTL "product::42"
// (integer) 1793`,
      },
    ],
    points: [
      "캐시에 넣기 좋은 데이터는 읽기가 많고, 변경이 드물고, 조금 늦게 반영돼도 괜찮은 데이터다. 잔액, 재고처럼 정확해야 하는 값은 캐시를 원본처럼 쓰지 않는다.",
      "모든 키에 TTL을 건다. 무효화 로직에 버그가 있어도 피해가 TTL 안으로 제한된다.",
      "같은 시각에 대량으로 캐시를 채우면 같은 시각에 만료된다. TTL에 무작위 값(지터)을 더해 만료를 흩뜨린다.",
      "없는 ID를 반복 조회하면 매번 DB로 간다(캐시 관통). 짧은 TTL로 \"없음\"을 캐시하거나 입력을 검증한다.",
      "Redis는 장애가 날 수 있는 외부 의존성이다. 연결 타임아웃을 짧게 두고, 실패하면 DB로 조회하도록 해서 캐시 장애가 서비스 장애가 되지 않게 한다.",
    ],
    qa: [
      {
        q: "캐시 전략에는 어떤 것들이 있나요?",
        a: "읽기는 Cache-Aside가 가장 일반적이고, 쓰기는 캐시와 DB를 함께 갱신하는 Write-Through, 캐시에 먼저 쓰고 나중에 DB에 반영하는 Write-Behind, DB만 갱신하고 캐시는 삭제하는 방식이 있습니다. 일관성, 쓰기 성능, 장애 시 유실 위험을 보고 고릅니다.",
      },
      {
        q: "DB와 캐시의 데이터 불일치는 어떻게 줄이나요?",
        a: "DB를 먼저 갱신하고 캐시는 갱신 대신 삭제해 다음 조회 때 새로 채우게 합니다. 모든 키에 TTL을 두고, 중요한 데이터는 변경 이벤트로 캐시를 무효화합니다. 완전한 일관성이 필요하면 그 데이터는 캐시하지 않는 것이 맞습니다.",
      },
      {
        q: "캐시 스탬피드는 어떻게 막나요?",
        a: "만료 시 하나의 요청만 DB에서 읽도록 분산 락을 걸거나, 만료 전에 백그라운드에서 미리 갱신하거나, TTL에 지터를 넣어 동시 만료를 피합니다.",
      },
    ],
    related: ["Redis 자료구조", "캐시 계층", "Redis 분산 락", "수평 확장"],
  },

  "Ack와 메시지 유실 방지": {
    summary: "RabbitMQ에서 메시지가 사라지지 않게 하려면 세 구간을 모두 지켜야 한다. 보내는 쪽은 Publisher Confirm, 브로커는 내구성 있는 큐와 영속 메시지, 받는 쪽은 처리 후 Ack다.",
    level: "중급",
    tags: ["RabbitMQ", "메시지 큐", "신뢰성"],
    updated: "2026-12-10",
    analogy:
      "등기 우편을 생각하자. 보내는 사람은 우체국 접수증(Publisher Confirm)을 받아야 안심하고, 우체국은 편지를 금고(디스크)에 보관하며, 받는 사람은 편지를 읽고 나서 수령 서명(Ack)을 한다. 서명 전에 받는 사람이 쓰러지면 우체국은 편지를 다시 배달한다.",
    why: "주문 완료 메시지 하나가 사라지면 결제는 됐는데 배송이 안 되는 사고가 난다. 기본 설정만으로는 브로커 재시작이나 컨슈머 장애 때 메시지가 유실될 수 있어서, 메시지 큐를 쓰는 공고에서는 \"유실을 어떻게 막았나\"를 거의 항상 묻는다.",
    flow: [
      { title: "발행", desc: "프로듀서가 메시지를 Exchange로 보낸다. 영속 메시지(deliveryMode=2)로 표시한다." },
      { title: "Publisher Confirm", desc: "브로커가 메시지를 큐에 안전하게 넣으면 ack를, 실패하면 nack를 프로듀서에 돌려준다. 라우팅할 큐가 없으면 Return으로 알린다." },
      { title: "큐에 보관", desc: "durable 큐(권장: Quorum Queue)는 디스크에 쓰고 여러 노드에 복제해 브로커가 재시작돼도 남는다." },
      { title: "전달과 처리", desc: "컨슈머가 메시지를 받아 비즈니스 로직을 수행한다. 이때까지 메시지는 Unacked 상태로 브로커에 남아 있다." },
      { title: "Consumer Ack", desc: "처리가 끝나면 ack를 보내야 브로커가 지운다. 실패하면 nack로 재시도 또는 DLQ로 보낸다. ack 없이 연결이 끊기면 다른 컨슈머에게 다시 전달된다." },
    ],
    flowNote:
      "유실을 막으면 대신 중복이 생긴다. 처리는 끝났는데 ack 직전에 컨슈머가 죽으면 같은 메시지가 다시 온다. 그래서 RabbitMQ의 보장은 \"최소 한 번(at-least-once)\"이고, 컨슈머는 반드시 멱등하게 만들어야 한다.",
    concepts: [
      { term: "Publisher Confirm", desc: "브로커가 메시지를 받았는지 프로듀서에게 비동기로 알려 주는 기능. 끄면 보낸 메시지의 행방을 알 수 없다." },
      { term: "Mandatory / Return", desc: "Exchange가 메시지를 어떤 큐에도 보내지 못했을 때 버리지 않고 프로듀서에게 돌려보내게 하는 옵션." },
      { term: "durable 큐 + persistent 메시지", desc: "둘 다 있어야 브로커 재시작 후에도 메시지가 남는다. 하나만으로는 부족하다." },
      { term: "Consumer Ack", desc: "컨슈머가 처리 완료를 알리는 신호. autoAck(전달 즉시 삭제)를 쓰면 처리 중 장애 시 유실된다." },
      { term: "DLQ", desc: "계속 실패하는 메시지를 따로 모아 두는 큐. 무한 재시도로 큐가 막히는 것을 막는다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "Spring AMQP",
        code: `spring:
  rabbitmq:
    publisher-confirm-type: correlated   # ① 브로커 수신 확인(ack/nack) 콜백 받기
    publisher-returns: true              # ② 라우팅 실패 메시지 돌려받기
    template:
      mandatory: true
    listener:
      simple:
        acknowledge-mode: auto           # ③ 리스너가 정상 종료하면 ack, 예외면 nack
        default-requeue-rejected: false  #    실패 메시지는 다시 큐에 넣지 않고 DLQ로
        retry:
          enabled: true                  #    DLQ로 보내기 전 애플리케이션에서 3번 재시도
          max-attempts: 3
          initial-interval: 1000ms`,
      },
      {
        file: "OrderMessaging.java",
        lang: "Spring AMQP",
        code: `@Configuration
class QueueConfig {
    @Bean Queue orderQueue() {
        return QueueBuilder.durable("order.created")          // 디스크에 보관
            .quorum()                                          // 여러 노드에 복제
            .deadLetterExchange("order.dlx")                  // 실패 시 DLQ로
            .build();
    }
}

@Component
@RequiredArgsConstructor
class OrderPublisher {
    private final RabbitTemplate rabbit;

    void publish(OrderCreated event) {
        CorrelationData cd = new CorrelationData(event.orderId().toString());
        rabbit.convertAndSend("order.exchange", "order.created", event, cd); // 기본이 persistent
        cd.getFuture().thenAccept(confirm -> {
            if (!confirm.isAck()) {
                log.error("브로커 수신 실패, 재발행 필요: {}", confirm.getReason());
            }
        });
    }
}

@Component
@RequiredArgsConstructor
class ShippingConsumer {
    private final ProcessedMessageRepository processed;

    @RabbitListener(queues = "order.created")
    @Transactional
    public void handle(OrderCreated event) {
        if (processed.existsById(event.orderId())) return;   // 중복 수신 대비(멱등성)
        shippingService.prepare(event.orderId());
        processed.save(new ProcessedMessage(event.orderId()));
    }   // 정상 종료 → ack, 예외 → 재시도 후 DLQ
}`,
      },
    ],
    points: [
      "유실 방지는 세 구간(프로듀서 → 브로커, 브로커 저장, 브로커 → 컨슈머)을 모두 챙겨야 완성된다. 하나라도 빠지면 그 구간에서 유실된다.",
      "DB 저장과 메시지 발행을 같이 해야 하면, 트랜잭션 커밋 후 발행이 실패하는 틈이 생긴다. Outbox 패턴으로 같은 DB 트랜잭션에 이벤트를 기록하고 따로 발행한다.",
      "requeue=true로 무한 재시도하면 같은 메시지가 큐 앞에서 계속 실패하며 다른 메시지까지 막는다. 재시도 횟수를 제한하고 DLQ로 보낸다.",
      "컨슈머는 같은 메시지를 두 번 받아도 결과가 같도록 메시지 ID나 업무 키로 중복을 걸러 낸다.",
      "Prefetch를 너무 크게 잡으면 한 컨슈머가 Unacked 메시지를 잔뜩 쥐고 있다가 죽을 때 한꺼번에 재전달된다.",
    ],
    qa: [
      {
        q: "RabbitMQ에서 메시지 유실을 어떻게 방지하나요?",
        a: "프로듀서는 Publisher Confirm과 Return으로 브로커 수신과 라우팅 성공을 확인하고, 브로커는 durable(가능하면 Quorum) 큐와 persistent 메시지로 디스크에 보관하며, 컨슈머는 autoAck를 끄고 처리 완료 후 ack를 보냅니다. 실패 메시지는 재시도 후 DLQ로 보냅니다.",
      },
      {
        q: "Ack를 쓰면 중복 메시지가 생기지 않나요?",
        a: "생길 수 있습니다. 처리 후 ack 전에 컨슈머가 죽으면 같은 메시지가 재전달됩니다. 그래서 RabbitMQ는 at-least-once를 보장하고, 컨슈머를 처리 이력 테이블이나 유니크 키로 멱등하게 만들어 중복을 무해하게 합니다.",
      },
      {
        q: "autoAck와 manual ack의 차이는?",
        a: "autoAck는 메시지를 컨슈머에 보내는 즉시 브로커에서 삭제해 처리 중 장애가 나면 유실됩니다. manual ack는 컨슈머가 처리를 끝내고 ack를 보낼 때 삭제하므로 장애 시 재전달됩니다. Spring AMQP의 AUTO 모드는 리스너가 정상 종료하면 컨테이너가 ack하는 방식이라 manual 쪽에 가깝습니다.",
      },
    ],
    related: ["RabbitMQ 구조와 동작", "Dead Letter Queue와 재시도", "멱등성", "Outbox 패턴", "Prefetch와 작업 분배"],
  },
};
