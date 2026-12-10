import type { Article } from "../types";

/** Infra 탭: Kafka */
export const INFRA_KAFKA_ARTICLES: Record<string, Article> = {
  "토픽과 파티션": {
    summary: "토픽은 메시지를 분류하는 이름이고, 파티션은 토픽을 나눈 실제 저장 단위다. 각 파티션은 순서가 보장되는 append-only 로그이며, 파티션 수만큼 병렬로 쓰고 읽을 수 있다. Kafka 처리량과 순서 보장은 모두 파티션 설계에서 결정된다.",
    level: "기초",
    tags: ["Kafka", "토픽", "파티션"],
    updated: "2026-12-10",
    analogy: "토픽은 \"주문\"이라는 이름의 서류함이고, 파티션은 그 안의 서랍들이다. 서랍마다 서류를 맨 뒤에만 차곡차곡 넣고 번호(오프셋)를 매긴다. 서랍이 여러 개라 여러 직원이 동시에 넣고 꺼낼 수 있다.",
    why: "토픽 하나가 파티션 하나라면 아무리 컨슈머를 늘려도 한 명만 읽을 수 있어 처리량이 묶인다. 반대로 파티션을 나누면 순서는 파티션 안에서만 보장된다. 그래서 \"얼마나 빨리 처리해야 하는가\"와 \"어떤 단위로 순서가 필요한가\"를 보고 파티션 수와 키를 정해야 한다.",
    flow: [
      { title: "토픽 생성", desc: "이름, 파티션 수, 복제 계수를 정해 토픽을 만든다." },
      { title: "파티션 선택", desc: "프로듀서가 메시지 키의 해시로 파티션을 고른다. 키가 없으면 스티키 방식으로 분산한다." },
      { title: "로그에 추가", desc: "선택된 파티션 끝에 메시지를 붙이고 오프셋을 부여한다." },
      { title: "병렬 소비", desc: "컨슈머 그룹의 각 컨슈머가 파티션을 나눠 맡아 읽는다." },
      { title: "보존", desc: "읽어도 지우지 않고 retention 기간(기본 7일) 동안 보관한다." },
    ],
    flowNote: "파티션 수는 늘릴 수는 있어도 줄일 수 없다. 늘리면 키→파티션 매핑이 바뀌어 같은 키의 순서가 일시적으로 깨질 수 있으므로 처음부터 여유 있게 잡는다.",
    concepts: [
      { term: "오프셋", desc: "파티션 안에서 메시지의 순번. 0부터 1씩 증가한다." },
      { term: "세그먼트", desc: "파티션 로그를 일정 크기로 나눈 파일. 오래된 세그먼트부터 삭제된다." },
      { term: "retention", desc: "메시지 보관 기간(retention.ms)이나 크기(retention.bytes) 기준." },
      { term: "Log Compaction", desc: "같은 키의 최신 값만 남기고 오래된 값을 지우는 보존 정책." },
    ],
    code: [
      {
        file: "topic.sh",
        lang: "Shell",
        code: `# 파티션 6개, 복제 3개로 토픽 생성
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --create --topic order-events \\
  --partitions 6 --replication-factor 3 \\
  --config retention.ms=604800000

# 파티션별 리더, 복제본 확인
kafka-topics.sh --bootstrap-server localhost:9092 --describe --topic order-events

# 파티션 수 늘리기 (줄이기는 불가)
kafka-topics.sh --bootstrap-server localhost:9092 \\
  --alter --topic order-events --partitions 12`,
      },
      {
        file: "TopicConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
public class TopicConfig {
    @Bean
    NewTopic orderEvents() {
        return TopicBuilder.name("order-events")
            .partitions(6)
            .replicas(3)
            .config(TopicConfig.RETENTION_MS_CONFIG, String.valueOf(Duration.ofDays(7).toMillis()))
            .build();
    }
}`,
      },
    ],
    points: [
      "순서는 파티션 안에서만 보장된다. 토픽 전체 순서는 보장되지 않는다.",
      "한 컨슈머 그룹의 병렬도 상한은 파티션 수다. 컨슈머가 파티션보다 많으면 남는 컨슈머는 논다.",
      "파티션은 줄일 수 없고, 늘리면 키 매핑이 바뀐다. 목표 처리량 기준으로 여유 있게 정한다.",
      "Kafka는 읽어도 지우지 않으므로 여러 컨슈머 그룹이 같은 데이터를 각자 다시 읽을 수 있다.",
    ],
    qa: [
      { q: "파티션 수는 어떻게 정하나요?", a: "목표 처리량 ÷ 컨슈머 하나의 처리량으로 최소 개수를 구하고, 앞으로의 증가를 고려해 여유를 둔다. 너무 많으면 브로커의 파일 핸들, 리더 선출 시간, 리밸런싱 비용이 늘어나므로 무작정 크게 잡지는 않는다." },
      { q: "파티션이 많으면 왜 문제가 되나요?", a: "파티션마다 파일과 메모리를 쓰고, 브로커 장애 시 리더를 다시 뽑아야 할 파티션도 늘어난다. 컨슈머 리밸런싱 시간도 길어진다. KRaft 모드로 한계가 크게 늘었지만 필요 이상으로 만들 이유는 없다." },
    ],
    related: ["Kafka 구조와 동작", "메시지 키와 파티셔너", "컨슈머 그룹과 리밸런싱"],
  },

  "브로커와 복제": {
    summary: "브로커는 파티션을 저장하고 요청을 처리하는 Kafka 서버다. 각 파티션은 리더 하나와 팔로워 여러 개로 복제되며, 리더와 충분히 동기화된 복제본 집합을 ISR이라 한다. 리더 브로커가 죽으면 ISR 중 하나가 새 리더가 되어 데이터 유실 없이 서비스를 이어간다.",
    level: "중급",
    tags: ["Kafka", "복제", "고가용성", "ISR"],
    updated: "2026-12-10",
    analogy: "중요한 원본 서류(리더)를 담당자 한 명이 관리하고, 다른 두 명(팔로워)이 수시로 복사본을 맞춰 둔다. 담당자가 휴가를 가면 최신 복사본을 가진 사람이 즉시 원본 담당이 된다.",
    why: "브로커는 언젠가 죽는다. 디스크 고장, 배포, 네트워크 단절 모두 흔하다. 복제가 없으면 그 브로커의 파티션 데이터가 사라지거나 쓸 수 없게 된다. 복제 계수, ISR, min.insync.replicas를 이해해야 \"어디까지 죽어도 안전한가\"를 설계할 수 있다.",
    flow: [
      { title: "쓰기", desc: "프로듀서는 항상 파티션 리더에게만 쓴다." },
      { title: "복제", desc: "팔로워들이 리더에게서 메시지를 가져와(fetch) 자기 로그에 쓴다." },
      { title: "ISR 유지", desc: "replica.lag.time.max.ms 안에 따라잡은 팔로워만 ISR에 남는다." },
      { title: "커밋", desc: "ISR 모두가 복제한 메시지만 커밋된 것으로 보고 컨슈머에게 보인다(High Watermark)." },
      { title: "장애 조치", desc: "리더가 죽으면 컨트롤러가 ISR 중 하나를 새 리더로 선출한다." },
    ],
    flowNote: "Kafka 4.x부터 ZooKeeper가 완전히 제거되고 KRaft 모드만 지원한다. 메타데이터와 리더 선출은 컨트롤러 노드들이 Raft로 관리한다.",
    concepts: [
      { term: "Replication Factor", desc: "파티션 복제본 수. 운영 환경에서는 보통 3." },
      { term: "ISR", desc: "In-Sync Replicas. 리더와 충분히 동기화된 복제본 집합." },
      { term: "min.insync.replicas", desc: "acks=all 쓰기가 성공하려면 필요한 최소 ISR 수. RF=3이면 보통 2." },
      { term: "Unclean Leader Election", desc: "ISR 밖의 뒤처진 복제본을 리더로 뽑는 것. 가용성은 오르지만 데이터가 유실될 수 있어 기본값은 false." },
    ],
    code: [
      {
        file: "server.properties",
        lang: "Config",
        code: `# KRaft 모드 브로커 + 컨트롤러 겸용 예시
process.roles=broker,controller
node.id=1
controller.quorum.voters=1@kafka1:9093,2@kafka2:9093,3@kafka3:9093

# 복제 기본값
default.replication.factor=3
min.insync.replicas=2
unclean.leader.election.enable=false
replica.lag.time.max.ms=30000`,
      },
      {
        file: "describe.txt",
        lang: "Text",
        code: `Topic: order-events  Partition: 0  Leader: 1  Replicas: 1,2,3  Isr: 1,2,3
Topic: order-events  Partition: 1  Leader: 2  Replicas: 2,3,1  Isr: 2,3,1
Topic: order-events  Partition: 2  Leader: 3  Replicas: 3,1,2  Isr: 3,1

# Partition 2: 브로커 2가 뒤처져 ISR에서 빠짐
# min.insync.replicas=2 이므로 아직 acks=all 쓰기 가능
# 하나 더 빠지면 NotEnoughReplicas 예외로 쓰기 거절`,
      },
    ],
    points: [
      "RF=3, min.insync.replicas=2, acks=all 조합이 유실 방지의 표준 설정이다.",
      "리더는 파티션마다 다르게 분산되어 브로커들이 부하를 나눠 맡는다.",
      "컨슈머는 High Watermark까지, 즉 ISR 전체에 복제된 메시지만 읽는다.",
      "unclean leader election은 데이터 유실을 감수하는 선택이므로 기본값 false를 유지한다.",
    ],
    qa: [
      { q: "RF=3인데 min.insync.replicas를 3으로 하면 더 안전하지 않나요?", a: "복제는 더 엄격해지지만 브로커 하나만 내려가도 쓰기가 실패한다. 롤링 배포만 해도 장애가 난다. 2로 두면 한 대가 빠져도 쓰기가 계속되면서 최소 두 곳에 저장이 보장된다." },
      { q: "팔로워에서 읽을 수는 없나요?", a: "기본적으로 리더에서만 읽지만, KIP-392 이후 rack 설정과 replica.selector.class로 가까운 팔로워에서 읽을 수 있다. 여러 가용 영역에 걸친 클러스터에서 네트워크 비용을 줄일 때 쓴다." },
    ],
    related: ["토픽과 파티션", "acks와 재시도", "클러스터와 Quorum Queue"],
  },

  "acks와 재시도": {
    summary: "acks는 프로듀서가 \"보냈다\"고 판단하기 위해 몇 개의 복제본 확인을 기다릴지 정하는 설정이다(0, 1, all). 재시도와 멱등 프로듀서(enable.idempotence)를 함께 설정하면 네트워크 오류에도 메시지 유실과 중복을 막을 수 있다. Kafka 3.0부터 기본값은 acks=all, 멱등성 활성화다.",
    level: "중급",
    tags: ["Kafka", "프로듀서", "acks", "신뢰성"],
    updated: "2026-12-10",
    analogy: "등기우편을 보낼 때 \"그냥 우체통에 넣기(0)\", \"우체국 접수 확인 받기(1)\", \"본사와 지점 모두 접수 확인 받기(all)\" 중 무엇을 고르느냐와 같다. 확인을 많이 받을수록 느리지만 안전하다.",
    why: "acks=1이면 리더가 받자마자 성공으로 응답한다. 팔로워에 복제되기 전에 리더가 죽으면 성공했다던 메시지가 사라진다. 재시도를 켜면 유실은 줄지만, 응답만 유실된 경우 같은 메시지가 두 번 저장될 수 있다. 결제·주문 이벤트라면 두 문제를 모두 막아야 한다.",
    flow: [
      { title: "send()", desc: "프로듀서가 메시지를 버퍼에 넣고 배치로 묶는다." },
      { title: "리더에 전송", desc: "배치를 파티션 리더에 보낸다." },
      { title: "복제 대기", desc: "acks=all이면 ISR 전체가 복제할 때까지 리더가 응답을 미룬다." },
      { title: "응답 또는 재시도", desc: "성공하면 콜백이 호출되고, 일시적 오류면 delivery.timeout.ms 안에서 재시도한다." },
      { title: "중복 제거", desc: "멱등 프로듀서는 PID와 시퀀스 번호로 브로커가 중복 저장을 거른다." },
    ],
    flowNote: "재시도 중에 순서가 뒤바뀌지 않으려면 멱등성을 켜야 한다. 멱등성이 켜져 있으면 max.in.flight.requests.per.connection을 5 이하로 두어도 순서가 보장된다.",
    concepts: [
      { term: "acks=0", desc: "응답을 기다리지 않는다. 가장 빠르지만 유실을 알 수 없다." },
      { term: "acks=1", desc: "리더 저장만 확인한다. 리더 장애 시 유실 가능." },
      { term: "acks=all(-1)", desc: "ISR 전체 저장을 확인한다. min.insync.replicas와 함께 동작한다." },
      { term: "delivery.timeout.ms", desc: "send() 후 성공·실패가 확정되기까지의 전체 제한 시간. 기본 2분." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  kafka:
    bootstrap-servers: kafka1:9092,kafka2:9092,kafka3:9092
    producer:
      acks: all
      retries: 2147483647            # 횟수 대신 delivery.timeout으로 제한
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      properties:
        enable.idempotence: true
        max.in.flight.requests.per.connection: 5
        delivery.timeout.ms: 120000
        request.timeout.ms: 30000`,
      },
      {
        file: "OrderEventProducer.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class OrderEventProducer {
    private final KafkaTemplate<String, OrderEvent> kafka;

    public void send(OrderEvent event) {
        kafka.send("order-events", event.orderId().toString(), event)
            .whenComplete((result, ex) -> {
                if (ex != null) {
                    // delivery.timeout 안에 끝내 실패: 알람 + 보관 후 재처리
                    log.error("발행 최종 실패 orderId={}", event.orderId(), ex);
                    return;
                }
                RecordMetadata m = result.getRecordMetadata();
                log.debug("발행 성공 partition={} offset={}", m.partition(), m.offset());
            });
    }
}`,
      },
    ],
    points: [
      "유실이 허용되지 않으면 acks=all + min.insync.replicas=2 + 멱등성 조합을 쓴다.",
      "멱등 프로듀서는 프로듀서 재시도로 인한 중복만 막는다. 애플리케이션이 send를 두 번 호출한 중복은 막지 못한다.",
      "send()는 비동기다. 콜백에서 최종 실패를 반드시 처리한다.",
      "로그·메트릭처럼 일부 유실이 괜찮은 데이터는 acks=1로 처리량을 우선할 수 있다.",
    ],
    qa: [
      { q: "acks=all이면 얼마나 느려지나요?", a: "가장 느린 ISR 복제본을 기다려야 하므로 지연이 수 ms 정도 늘어난다. 하지만 배치와 압축, linger.ms 조정으로 처리량은 충분히 확보할 수 있어 대부분의 서비스는 acks=all을 기본으로 둔다." },
      { q: "애플리케이션 재시작으로 인한 중복은 어떻게 막나요?", a: "멱등 프로듀서는 프로듀서 세션 안에서만 동작한다. 재시작 후 같은 메시지를 다시 보내면 중복이 된다. 트랜잭셔널 프로듀서(transactional.id)를 쓰거나, 컨슈머 쪽에서 이벤트 ID로 멱등 처리한다." },
    ],
    related: ["브로커와 복제", "배치와 압축", "전달 보장"],
  },

  "메시지 키와 파티셔너": {
    summary: "Kafka 프로듀서는 메시지 키를 해시해 파티션을 고른다. 같은 키는 항상 같은 파티션으로 가므로 같은 주문, 같은 사용자의 이벤트 순서가 보장된다. 키가 없으면 스티키 파티셔너가 배치 단위로 파티션을 돌려 가며 고르게 분산한다.",
    level: "중급",
    tags: ["Kafka", "프로듀서", "파티셔너", "순서"],
    updated: "2026-12-10",
    analogy: "은행 창구에서 계좌번호 끝자리로 창구를 정하는 것과 같다. 같은 계좌의 입금과 출금은 늘 같은 창구에서 차례로 처리되니 순서가 꼬이지 않는다.",
    why: "\"주문 생성 → 결제 완료 → 배송 시작\" 이벤트가 서로 다른 파티션으로 가면 컨슈머가 배송 시작을 먼저 처리할 수 있다. 키를 orderId로 주면 같은 주문의 이벤트는 한 파티션에 순서대로 쌓인다. 반대로 키를 잘못 고르면 특정 파티션에만 몰리는 핫 파티션 문제가 생긴다.",
    flow: [
      { title: "키 지정", desc: "프로듀서가 send(topic, key, value)로 키를 넣는다." },
      { title: "해시", desc: "기본 파티셔너가 murmur2(key) % 파티션 수로 파티션을 정한다." },
      { title: "키 없음", desc: "키가 null이면 스티키 방식으로 한 배치가 찰 때까지 같은 파티션에 보내고 다음으로 넘어간다." },
      { title: "커스텀", desc: "필요하면 Partitioner 인터페이스를 구현해 직접 규칙을 만든다." },
    ],
    flowNote: "파티션 수가 바뀌면 hash % N 결과가 바뀐다. 순서가 중요한 토픽은 파티션 수를 늘리는 시점에 잠깐 순서가 깨질 수 있다는 점을 고려한다.",
    concepts: [
      { term: "메시지 키", desc: "파티션 결정과 Log Compaction 기준이 되는 값. 순서를 보장할 단위로 정한다." },
      { term: "스티키 파티셔너", desc: "키가 없을 때 배치 단위로 파티션을 고정해 배치 효율을 높이는 기본 전략." },
      { term: "핫 파티션", desc: "특정 키에 트래픽이 몰려 한 파티션만 과부하가 걸리는 현상." },
      { term: "키 카디널리티", desc: "키 값의 종류 수. 너무 적으면 파티션을 고르게 쓰지 못한다." },
    ],
    code: [
      {
        file: "KeyChoice.java",
        lang: "Spring Boot 3",
        code: `// 같은 주문의 이벤트 순서 보장 → orderId를 키로
kafka.send("order-events", order.getId().toString(), new OrderPaid(order.getId()));

// 순서가 필요 없는 로그 → 키 없이 고르게 분산
kafka.send("access-logs", null, accessLog);

// 나쁜 예: 키 카디널리티가 너무 낮음 → 파티션 2개만 사용됨
kafka.send("order-events", order.isVip() ? "VIP" : "NORMAL", event);`,
      },
      {
        file: "TenantPartitioner.java",
        lang: "Spring Boot 3",
        code: `// 대형 고객사(tenant)는 전용 파티션, 나머지는 해시 분산
public class TenantPartitioner implements Partitioner {
    private static final Set<String> BIG = Set.of("tenant-a", "tenant-b");

    @Override
    public int partition(String topic, Object key, byte[] keyBytes,
                         Object value, byte[] valueBytes, Cluster cluster) {
        int n = cluster.partitionCountForTopic(topic);
        String tenant = (String) key;
        if ("tenant-a".equals(tenant)) return 0;
        if ("tenant-b".equals(tenant)) return 1;
        return 2 + Utils.toPositive(Utils.murmur2(keyBytes)) % (n - 2);
    }

    @Override public void configure(Map<String, ?> configs) {}
    @Override public void close() {}
}`,
      },
    ],
    points: [
      "키는 \"순서를 보장해야 하는 단위\"로 정한다. 보통 주문 ID, 사용자 ID, 계좌 ID다.",
      "키 값의 종류가 파티션 수보다 충분히 많아야 고르게 분산된다.",
      "특정 키에 트래픽이 몰리면 키에 접미사를 붙여 나누거나 전용 파티션을 둔다. 단, 그 키의 순서 보장은 포기해야 한다.",
      "순서가 필요 없으면 키를 null로 두어 스티키 파티셔너의 배치 효율을 얻는다.",
    ],
    qa: [
      { q: "키를 주면 컨슈머에서도 순서가 보장되나요?", a: "파티션 하나는 컨슈머 그룹 안에서 한 컨슈머만 읽으므로 기본적으로 순서대로 처리된다. 다만 컨슈머가 내부에서 멀티스레드로 병렬 처리하면 순서가 깨지므로 키 단위로 스레드를 나눠야 한다." },
      { q: "키가 같은데 다른 파티션에 들어간 것 같아요.", a: "그 사이 파티션 수를 늘렸거나, 프로듀서마다 다른 파티셔너·직렬화 방식을 쓰고 있을 가능성이 크다. 다른 언어 클라이언트는 기본 해시 함수가 다를 수 있으니 murmur2 호환 여부를 확인한다." },
    ],
    related: ["토픽과 파티션", "순서 보장 전략", "배치와 압축"],
  },

  "배치와 압축": {
    summary: "Kafka 프로듀서는 메시지를 하나씩 보내지 않고 파티션별로 모아 배치로 보낸다. batch.size와 linger.ms로 배치 크기와 대기 시간을 조절하고, compression.type으로 배치 전체를 압축한다. 이 세 가지가 처리량과 네트워크·디스크 비용을 크게 좌우한다.",
    level: "중급",
    tags: ["Kafka", "프로듀서", "성능", "압축"],
    updated: "2026-12-10",
    analogy: "택배를 한 개씩 트럭에 실어 보내지 않고, 같은 방향 택배를 상자에 모아(배치) 진공 포장(압축)해서 한 번에 보내는 것이다. 조금 기다리는 대신 트럭 운행 횟수가 크게 준다.",
    why: "메시지를 하나씩 보내면 요청 수가 폭증하고, 요청마다 헤더와 네트워크 왕복 비용이 붙는다. 배치로 묶으면 요청 수가 줄고 압축률도 좋아진다. JSON 이벤트는 압축하면 크기가 몇 분의 일로 줄어 브로커 디스크와 복제 트래픽까지 아낄 수 있다.",
    flow: [
      { title: "누적", desc: "send()된 메시지는 RecordAccumulator에 파티션별로 쌓인다." },
      { title: "전송 조건", desc: "배치가 batch.size에 차거나 linger.ms가 지나면 전송 대상이 된다." },
      { title: "압축", desc: "배치 단위로 compression.type 알고리즘으로 압축한다." },
      { title: "전송", desc: "Sender 스레드가 브로커별로 여러 배치를 묶어 요청 하나로 보낸다." },
      { title: "저장·소비", desc: "브로커는 보통 압축된 그대로 저장하고, 컨슈머가 압축을 푼다." },
    ],
    flowNote: "Kafka 4.0에서 linger.ms 기본값이 0에서 5ms로 바뀌었다. 약간의 지연을 허용해 배치를 키우는 편이 대부분의 환경에서 처리량과 효율이 좋기 때문이다.",
    concepts: [
      { term: "batch.size", desc: "파티션당 배치 최대 바이트. 기본 16KB." },
      { term: "linger.ms", desc: "배치가 덜 찼어도 전송하기 전에 기다리는 최대 시간." },
      { term: "compression.type", desc: "none, gzip, snappy, lz4, zstd. 처리량과 압축률 균형이 좋은 lz4, zstd가 많이 쓰인다." },
      { term: "buffer.memory", desc: "프로듀서 전체 버퍼 크기. 가득 차면 send()가 max.block.ms 동안 블록된다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  kafka:
    producer:
      batch-size: 65536          # 64KB
      compression-type: zstd
      buffer-memory: 67108864    # 64MB
      properties:
        linger.ms: 20            # 최대 20ms 모아서 전송
        max.block.ms: 5000       # 버퍼 꽉 차면 5초까지 대기 후 예외`,
      },
      {
        file: "compare.txt",
        lang: "Text",
        code: `조건: 1KB JSON 이벤트 초당 5만 건

설정                         요청 수/초   네트워크    p99 지연
linger.ms=0, 압축 없음        ~20,000     50 MB/s    2 ms
linger.ms=20, 64KB, zstd      ~800        ~10 MB/s   25 ms

→ 지연이 수십 ms 늘어도 괜찮은 이벤트라면 처리량과 비용이 크게 개선된다
   (수치는 환경에 따라 다르므로 직접 측정해야 한다)`,
      },
    ],
    points: [
      "처리량이 중요하면 linger.ms와 batch.size를 키우고, 지연이 중요하면 줄인다.",
      "압축은 배치 단위라 배치가 클수록 압축률이 좋다.",
      "브로커와 토픽의 compression.type을 producer로 두면 재압축 없이 그대로 저장한다.",
      "buffer.memory가 가득 차면 send()가 블록되므로 브로커 장애 시 애플리케이션 스레드가 멈출 수 있다.",
    ],
    qa: [
      { q: "어떤 압축 알고리즘을 써야 하나요?", a: "CPU 여유가 있고 압축률이 중요하면 zstd, CPU를 아끼고 빠른 속도가 중요하면 lz4가 무난하다. gzip은 압축률은 좋지만 CPU를 많이 쓴다. 실제 데이터로 측정해 고르는 것이 가장 정확하다." },
      { q: "linger.ms를 늘리면 메시지가 늦게 도착하지 않나요?", a: "최대 그만큼 늦어질 수 있다. 하지만 트래픽이 많으면 배치가 금방 차서 linger.ms까지 기다리지 않는다. 트래픽이 적을 때만 지연이 체감되므로 실시간성이 아주 중요한 토픽만 작게 둔다." },
    ],
    related: ["acks와 재시도", "메시지 키와 파티셔너", "컨슈머 랙 모니터링"],
  },

  "컨슈머 그룹과 리밸런싱": {
    summary: "컨슈머 그룹은 같은 group.id를 가진 컨슈머들의 묶음으로, 토픽의 파티션을 나눠 맡아 병렬로 처리한다. 컨슈머가 들어오거나 나가면 파티션을 다시 나누는 리밸런싱이 일어난다. Kafka 4.0부터 브로커가 할당을 주도하는 새 컨슈머 그룹 프로토콜(KIP-848)이 정식 지원된다.",
    level: "중급",
    tags: ["Kafka", "컨슈머", "리밸런싱"],
    updated: "2026-12-10",
    analogy: "택배 분류장에서 레인(파티션)을 직원(컨슈머)에게 나눠 맡기는 것이다. 직원이 한 명 더 출근하거나 퇴근하면 반장(코디네이터)이 레인 배정을 다시 짠다. 예전 방식은 재배정하는 동안 모든 직원이 손을 놓아야 했다.",
    why: "리밸런싱 중에는 파티션 소유권이 바뀌어 처리가 멈추거나, 커밋하지 못한 메시지가 다른 컨슈머에서 다시 처리된다. 배포할 때마다, 처리가 느려 poll이 늦을 때마다 리밸런싱이 반복되면 처리량이 급감하고 중복이 늘어난다.",
    flow: [
      { title: "그룹 참여", desc: "컨슈머가 같은 group.id로 그룹 코디네이터(브로커)에 참여한다." },
      { title: "할당", desc: "파티션이 컨슈머들에게 분배된다. 한 파티션은 그룹 안에서 한 컨슈머만 맡는다." },
      { title: "하트비트", desc: "컨슈머는 주기적으로 살아 있음을 알린다." },
      { title: "변화 감지", desc: "컨슈머 추가·종료, 세션 타임아웃, max.poll.interval.ms 초과, 파티션 증가 시 리밸런싱이 시작된다." },
      { title: "재할당", desc: "파티션 소유권이 이동하고, 새 소유자는 마지막 커밋 오프셋부터 읽는다." },
    ],
    flowNote: "협력적(Cooperative) 리밸런싱이나 KIP-848 프로토콜은 옮겨야 하는 파티션만 이동시켜, 전체가 멈추는 stop-the-world 리밸런싱을 피한다.",
    concepts: [
      { term: "그룹 코디네이터", desc: "그룹 멤버십과 오프셋 커밋을 관리하는 브로커." },
      { term: "max.poll.interval.ms", desc: "poll() 호출 간격의 최대 허용 시간. 넘기면 죽은 것으로 보고 그룹에서 뺀다. 기본 5분." },
      { term: "session.timeout.ms", desc: "하트비트가 이 시간 동안 없으면 컨슈머를 제거한다." },
      { term: "Static Membership", desc: "group.instance.id를 지정해 재시작해도 같은 멤버로 인식시켜 불필요한 리밸런싱을 줄이는 기능." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  kafka:
    consumer:
      group-id: point-service
      auto-offset-reset: earliest
      max-poll-records: 200
      properties:
        # Kafka 4.x 새 프로토콜 (브로커 주도 할당)
        group.protocol: consumer
        # 처리 시간이 긴 작업이면 여유 있게
        max.poll.interval.ms: 300000
        # Kubernetes StatefulSet처럼 이름이 고정이면 Static Membership
        group.instance.id: \${HOSTNAME}`,
      },
      {
        file: "rebalance.txt",
        lang: "Text",
        code: `토픽 파티션 6개, group=point-service

컨슈머 2대:  C1=[P0,P1,P2]  C2=[P3,P4,P5]
C3 추가 →   C1=[P0,P1]     C2=[P3,P4]     C3=[P2,P5]   (협력적: P2,P5만 이동)
C2 종료 →   C1=[P0,P1,P3]  C3=[P2,P5,P4]
컨슈머 7대: 1대는 할당받을 파티션이 없어 대기`,
      },
    ],
    points: [
      "그룹 안의 병렬도 상한은 파티션 수다.",
      "처리 시간이 max.poll.interval.ms를 넘으면 정상 컨슈머도 쫓겨나 리밸런싱이 반복된다. max.poll.records를 줄이거나 처리를 빠르게 한다.",
      "롤링 배포 중 리밸런싱을 줄이려면 Static Membership과 협력적 리밸런싱(또는 KIP-848)을 쓴다.",
      "리밸런싱 직전에 처리했지만 커밋 못 한 메시지는 다시 처리되므로 컨슈머는 멱등해야 한다.",
    ],
    qa: [
      { q: "리밸런싱이 계속 반복되는 원인은 무엇인가요?", a: "가장 흔한 원인은 한 번 poll한 레코드 처리가 max.poll.interval.ms를 넘는 경우다. 외부 API 지연, 큰 max.poll.records, GC 멈춤 등을 확인한다. 로그에서 \"member ... has left the group\"과 poll 간격을 함께 보면 원인을 찾기 쉽다." },
      { q: "새 컨슈머 그룹 프로토콜(KIP-848)은 무엇이 다른가요?", a: "예전에는 그룹 리더 컨슈머가 할당을 계산하고 모두가 동기화 단계를 거쳐야 했다. 새 프로토콜은 브로커가 할당을 계산하고 각 컨슈머에 점진적으로 알려 주므로, 리밸런싱이 빠르고 전체 중단이 없다. group.protocol=consumer로 켠다." },
    ],
    related: ["큐 vs Pub/Sub", "오프셋과 커밋", "컨슈머 랙 모니터링"],
  },

  "오프셋과 커밋": {
    summary: "오프셋은 파티션 안에서 메시지의 위치이고, 커밋은 컨슈머 그룹이 \"여기까지 처리했다\"고 기록하는 일이다. 커밋된 오프셋은 __consumer_offsets 토픽에 저장되며, 재시작이나 리밸런싱 후에는 그 위치부터 다시 읽는다. 커밋 시점이 중복과 유실을 결정한다.",
    level: "중급",
    tags: ["Kafka", "컨슈머", "오프셋"],
    updated: "2026-12-10",
    analogy: "책에 꽂는 책갈피다. 어디까지 읽었는지 책갈피를 옮겨 두면, 다음에 책을 펴도 그 페이지부터 읽는다. 책갈피를 너무 일찍 옮기면 안 읽은 부분을 건너뛰고, 너무 늦게 옮기면 읽은 부분을 다시 읽는다.",
    why: "처리 전에 커밋하고 처리 중 죽으면 그 메시지는 영영 처리되지 않는다(유실). 처리 후에 커밋하는데 커밋 직전에 죽으면 다시 처리된다(중복). 자동 커밋은 주기적으로 커밋하므로 두 상황이 모두 생길 수 있다. 커밋 방식을 이해해야 원하는 전달 보장을 만들 수 있다.",
    flow: [
      { title: "poll", desc: "컨슈머가 마지막 커밋 위치부터 레코드 묶음을 가져온다." },
      { title: "처리", desc: "레코드를 비즈니스 로직으로 처리한다." },
      { title: "커밋", desc: "처리한 마지막 오프셋 + 1을 그룹 코디네이터에 커밋한다." },
      { title: "재시작·리밸런싱", desc: "새 소유자는 커밋된 오프셋부터 읽는다." },
      { title: "커밋이 없을 때", desc: "auto.offset.reset(earliest/latest)에 따라 처음 또는 끝부터 읽는다." },
    ],
    flowNote: "커밋 값은 \"다음에 읽을 오프셋\"이다. 오프셋 10까지 처리했으면 11을 커밋한다. Spring Kafka는 이를 자동으로 계산해 준다.",
    concepts: [
      { term: "enable.auto.commit", desc: "auto.commit.interval.ms마다 poll한 위치를 자동 커밋. Spring Kafka는 기본적으로 끄고 컨테이너가 커밋한다." },
      { term: "AckMode", desc: "Spring Kafka의 커밋 시점. BATCH(기본), RECORD, MANUAL, MANUAL_IMMEDIATE 등." },
      { term: "auto.offset.reset", desc: "커밋된 오프셋이 없거나 만료됐을 때의 시작 위치." },
      { term: "오프셋 리셋", desc: "kafka-consumer-groups.sh로 그룹 오프셋을 특정 시점·위치로 되돌려 재처리하는 작업." },
    ],
    code: [
      {
        file: "ManualAckListener.java",
        lang: "Spring Boot 3",
        code: `// application.yml: spring.kafka.listener.ack-mode: manual
@Component
public class PointListener {

    @KafkaListener(topics = "order-events", groupId = "point-service")
    public void on(ConsumerRecord<String, OrderEvent> record, Acknowledgment ack) {
        pointService.earn(record.value());   // 1) 처리 (멱등)
        ack.acknowledge();                   // 2) 처리 후 커밋
        // 1과 2 사이에 죽으면 → 재시작 후 다시 처리 (at-least-once)
    }
}`,
      },
      {
        file: "reset.sh",
        lang: "Shell",
        code: `# 그룹의 파티션별 현재 오프셋, 끝 오프셋, 랙 확인
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group point-service

# 버그 수정 후 어제 09시부터 다시 처리 (그룹 컨슈머를 모두 멈춘 상태에서)
kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --group point-service --topic order-events \\
  --reset-offsets --to-datetime 2026-12-09T09:00:00.000 --execute`,
      },
    ],
    points: [
      "처리 후 커밋하면 at-least-once, 처리 전 커밋하면 at-most-once다.",
      "대부분은 처리 후 커밋 + 멱등 컨슈머 조합을 쓴다.",
      "커밋된 오프셋은 offsets.retention.minutes(기본 7일) 동안 그룹이 비어 있으면 삭제된다. 오래 멈춘 그룹은 auto.offset.reset을 따른다.",
      "재처리가 필요하면 오프셋 리셋으로 원하는 시점부터 다시 읽을 수 있다. Kafka의 큰 장점이다.",
    ],
    qa: [
      { q: "auto.offset.reset을 latest로 하면 어떤 문제가 있나요?", a: "새 컨슈머 그룹이 처음 시작하거나 커밋이 만료된 경우, 그동안 쌓인 메시지를 건너뛰고 지금부터 읽는다. 놓치면 안 되는 이벤트를 처리하는 그룹이라면 earliest로 두는 편이 안전하다." },
      { q: "배치 리스너에서 일부만 실패하면 어떻게 하나요?", a: "Spring Kafka의 DefaultErrorHandler는 실패한 레코드 이전까지 커밋하고, 실패 레코드부터 다시 시도한다. 재시도 후에도 실패하면 DeadLetterPublishingRecoverer로 DLT 토픽에 보낸다." },
    ],
    related: ["전달 보장", "컨슈머 그룹과 리밸런싱", "멱등성"],
  },

  "전달 보장": {
    summary: "메시지 전달 보장은 at-most-once(최대 한 번, 유실 가능), at-least-once(최소 한 번, 중복 가능), exactly-once(정확히 한 번) 세 단계로 나뉜다. Kafka는 멱등 프로듀서와 트랜잭션으로 Kafka 안에서의 exactly-once를 지원하지만, 외부 DB까지 포함하면 결국 멱등 처리가 필요하다.",
    level: "심화",
    tags: ["Kafka", "Exactly-once", "트랜잭션", "신뢰성"],
    updated: "2026-12-10",
    analogy: "택배 배송 정책과 같다. \"한 번 보내고 끝(분실 가능)\", \"확인될 때까지 계속 보냄(중복 배송 가능)\", \"딱 한 번만 도착\". 마지막이 가장 좋지만, 받는 사람이 같은 송장번호를 확인해 중복 택배를 돌려보내는 장치가 있어야 가능하다.",
    why: "\"Kafka가 exactly-once를 지원한다\"는 말만 믿고 컨슈머에서 DB에 쓰고 외부 API를 호출하면 중복이 생긴다. Kafka 트랜잭션은 Kafka 토픽과 오프셋까지만 원자적으로 묶는다. 어느 구간까지 보장되는지 정확히 알아야 결제·정산 같은 시스템을 안전하게 만들 수 있다.",
    flow: [
      { title: "프로듀서 → 브로커", desc: "acks=all + 멱등 프로듀서로 재시도 중복 없이 저장한다." },
      { title: "브로커 → 컨슈머", desc: "처리 후 커밋하면 at-least-once가 된다." },
      { title: "consume-transform-produce", desc: "읽고 → 가공해 다른 토픽에 쓰고 → 오프셋 커밋을 하나의 Kafka 트랜잭션으로 묶으면 exactly-once가 된다." },
      { title: "외부 시스템", desc: "DB나 외부 API는 Kafka 트랜잭션 밖이므로 멱등 키, 유니크 제약, Outbox로 보장한다." },
    ],
    flowNote: "트랜잭션으로 쓴 메시지를 읽는 쪽은 isolation.level=read_committed로 설정해야 커밋된 메시지만 본다. 기본값 read_uncommitted에서는 중단된 트랜잭션의 메시지도 보인다.",
    concepts: [
      { term: "at-most-once", desc: "처리 전 커밋. 빠르지만 유실 가능. 로그·메트릭에 적합." },
      { term: "at-least-once", desc: "처리 후 커밋. 유실은 없지만 중복 가능. 가장 일반적." },
      { term: "exactly-once(EOS)", desc: "Kafka 트랜잭션으로 읽기·쓰기·오프셋 커밋을 원자적으로 묶는 처리." },
      { term: "transactional.id", desc: "트랜잭셔널 프로듀서의 고정 ID. 재시작 시 이전 트랜잭션을 정리(fencing)하는 데 쓰인다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  kafka:
    producer:
      transaction-id-prefix: settle-tx-   # 트랜잭셔널 프로듀서 활성화
    consumer:
      isolation-level: read_committed      # 커밋된 메시지만 읽기
      enable-auto-commit: false`,
      },
      {
        file: "SettlementProcessor.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class SettlementProcessor {
    private final KafkaTemplate<String, Settlement> kafka;

    // 컨테이너가 Kafka 트랜잭션을 시작하고,
    // 아래 send와 오프셋 커밋을 함께 커밋/롤백한다
    @KafkaListener(topics = "order-paid", groupId = "settlement")
    public void on(OrderPaid event) {
        Settlement s = Settlement.from(event);
        kafka.send("settlement-created", s.orderId().toString(), s);
        // 여기서 예외 → send도 오프셋 커밋도 롤백 → 다시 처리
    }
}

// 주의: 여기서 DB에 insert 했다면 그 부분은 Kafka 트랜잭션에 포함되지 않는다.
// DB까지 정확히 한 번이 필요하면 처리 이력 테이블(유니크 키)로 중복을 거른다.`,
      },
    ],
    points: [
      "Kafka의 exactly-once는 Kafka → Kafka 구간에 한정된다.",
      "외부 DB·API가 끼면 at-least-once + 멱등 처리가 현실적인 정답이다.",
      "트랜잭션을 쓰면 컨슈머는 read_committed로 읽어야 한다.",
      "트랜잭션은 지연과 브로커 부하를 늘리므로 정말 필요한 파이프라인에만 쓴다.",
    ],
    qa: [
      { q: "exactly-once를 쓰면 컨슈머 멱등 처리를 안 해도 되나요?", a: "처리 결과가 Kafka 토픽에만 남는 스트림 처리라면 가능하다. 하지만 DB 저장, 메일 발송, 외부 결제 호출이 있다면 그 부분은 재처리될 수 있으므로 멱등 처리가 여전히 필요하다." },
      { q: "Kafka Streams에서는 어떻게 켜나요?", a: "processing.guarantee=exactly_once_v2로 설정하면 Streams가 트랜잭션과 오프셋 커밋을 자동으로 관리한다. Streams 애플리케이션 내부 상태 저장소까지 일관성이 맞춰진다." },
    ],
    related: ["acks와 재시도", "오프셋과 커밋", "멱등성", "Outbox 패턴"],
  },

  "Spring Kafka 연동": {
    summary: "Spring Kafka는 KafkaTemplate으로 발행하고 @KafkaListener로 소비하는 방식을 제공한다. 직렬화, 동시성, 커밋, 에러 처리, 재시도·DLT까지 설정으로 다룰 수 있어 Spring Boot에서 Kafka를 쓰는 표준 방법이다.",
    level: "중급",
    tags: ["Kafka", "Spring", "Spring Kafka"],
    updated: "2026-12-10",
    analogy: "Kafka 클라이언트가 엔진이라면 Spring Kafka는 운전석이다. 핸들(KafkaTemplate)과 계기판(리스너 컨테이너), 안전장치(에러 핸들러)가 갖춰져 있어 엔진 내부를 몰라도 안전하게 달릴 수 있다.",
    why: "순수 KafkaConsumer는 스레드 안전하지 않아 poll 루프, 스레드 관리, 커밋, 리밸런싱 콜백, 예외 처리를 직접 짜야 한다. 실수하기 쉽고 서비스마다 구현이 달라진다. Spring Kafka는 이를 리스너 컨테이너로 표준화한다.",
    flow: [
      { title: "설정", desc: "spring.kafka.* 프로퍼티로 서버 주소, 직렬화기, 그룹 ID를 정한다." },
      { title: "발행", desc: "KafkaTemplate.send(topic, key, value)는 CompletableFuture를 반환한다." },
      { title: "소비", desc: "@KafkaListener 메서드를 리스너 컨테이너가 poll 루프에서 호출한다." },
      { title: "동시성", desc: "concurrency 값만큼 컨슈머 스레드를 띄워 파티션을 나눠 맡는다." },
      { title: "에러 처리", desc: "DefaultErrorHandler가 백오프 재시도 후 DLT(Dead Letter Topic)로 보낸다." },
    ],
    flowNote: "@RetryableTopic을 쓰면 재시도용 토픽(-retry-0, -retry-1...)을 자동으로 만들어 논블로킹 재시도를 한다. 실패 메시지가 뒤의 메시지를 막지 않는다.",
    concepts: [
      { term: "KafkaTemplate", desc: "메시지를 발행하는 템플릿. 트랜잭션도 지원한다." },
      { term: "@KafkaListener", desc: "메서드를 토픽 컨슈머로 등록. 레코드, 배치, 헤더를 파라미터로 받을 수 있다." },
      { term: "DefaultErrorHandler", desc: "리스너 예외를 받아 백오프 재시도와 복구(DLT 발행)를 수행." },
      { term: "@RetryableTopic", desc: "재시도 토픽과 DLT를 자동 구성하는 논블로킹 재시도 애너테이션." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: org.springframework.kafka.support.serializer.JsonSerializer
      acks: all
    consumer:
      group-id: point-service
      auto-offset-reset: earliest
      key-deserializer: org.apache.kafka.common.serialization.StringDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.value.delegate.class: org.springframework.kafka.support.serializer.JsonDeserializer
        spring.json.trusted.packages: "com.ygnote.event"
    listener:
      concurrency: 3
      ack-mode: record`,
      },
      {
        file: "KafkaErrorConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
public class KafkaErrorConfig {
    @Bean
    DefaultErrorHandler errorHandler(KafkaTemplate<Object, Object> template) {
        // 실패 시 <topic>-dlt 로 발행
        var recoverer = new DeadLetterPublishingRecoverer(template);
        var backoff = new ExponentialBackOffWithMaxRetries(3);
        backoff.setInitialInterval(1_000);
        backoff.setMultiplier(2.0);
        var handler = new DefaultErrorHandler(recoverer, backoff);
        // 재시도해도 소용없는 예외는 바로 DLT로
        handler.addNotRetryableExceptions(IllegalArgumentException.class);
        return handler;
    }
}`,
      },
      {
        file: "PointListener.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class PointListener {
    private final PointService pointService;

    @KafkaListener(topics = "order-events")
    public void on(@Payload OrderEvent event,
                   @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
                   @Header(KafkaHeaders.OFFSET) long offset) {
        log.info("partition={} offset={} orderId={}", partition, offset, event.orderId());
        pointService.earn(event);
    }

    @KafkaListener(topics = "order-events-dlt", groupId = "point-dlt")
    public void dlt(OrderEvent event, @Header(KafkaHeaders.EXCEPTION_MESSAGE) String error) {
        log.error("DLT 적재 orderId={} error={}", event.orderId(), error);
    }
}`,
      },
    ],
    points: [
      "역직렬화 실패는 ErrorHandlingDeserializer로 감싸야 무한 재시도 루프에 빠지지 않는다.",
      "JsonDeserializer는 trusted.packages를 좁게 지정해 임의 클래스 역직렬화를 막는다.",
      "concurrency는 파티션 수 이하로 둔다. 넘는 스레드는 할당받을 파티션이 없다.",
      "재시도는 블로킹(DefaultErrorHandler)과 논블로킹(@RetryableTopic) 중 순서 요구사항에 맞게 고른다.",
    ],
    qa: [
      { q: "@RetryableTopic을 쓰면 순서가 깨지나요?", a: "그렇다. 실패한 메시지는 재시도 토픽으로 빠지고 뒤의 메시지가 먼저 처리된다. 같은 키의 순서가 중요하면 블로킹 재시도(DefaultErrorHandler)를 쓰고, 순서보다 처리량이 중요하면 @RetryableTopic을 쓴다." },
      { q: "테스트는 어떻게 하나요?", a: "spring-kafka-test의 @EmbeddedKafka로 테스트용 브로커를 띄우거나, Testcontainers의 KafkaContainer로 실제 Kafka 이미지를 사용한다. 운영과 같은 동작을 확인하려면 Testcontainers를 권장한다." },
    ],
    related: ["오프셋과 커밋", "Dead Letter Queue와 재시도", "Spring AMQP 연동"],
  },

  "순서 보장 전략": {
    summary: "Kafka는 파티션 안에서만 순서를 보장한다. 따라서 순서가 필요한 단위를 키로 정해 같은 파티션에 넣고, 프로듀서 재시도와 컨슈머 병렬 처리에서 순서가 깨지지 않게 설정해야 한다. 그래도 깨질 수 있는 경우를 대비해 버전·상태 검사로 방어한다.",
    level: "심화",
    tags: ["Kafka", "순서", "설계"],
    updated: "2026-12-10",
    analogy: "한 사람의 은행 거래는 반드시 한 창구에서 순서대로 처리해야 잔액이 맞는다. 창구를 여러 개 열더라도 \"같은 계좌는 같은 창구\" 원칙만 지키면 전체 속도는 올리면서 계좌별 순서는 지킬 수 있다.",
    why: "\"결제 취소\"가 \"결제 완료\"보다 먼저 처리되면 취소된 주문이 결제 완료 상태로 남는다. 토픽 전체 순서를 보장하려고 파티션을 1개로 두면 처리량이 바닥이 된다. 순서가 필요한 범위를 최소화하고, 그 범위 안에서만 확실히 지키는 설계가 필요하다.",
    flow: [
      { title: "순서 단위 정의", desc: "전체 순서가 아니라 \"같은 주문\", \"같은 계좌\"처럼 필요한 범위를 정한다." },
      { title: "키 지정", desc: "그 단위의 ID를 메시지 키로 써서 같은 파티션에 넣는다." },
      { title: "프로듀서 설정", desc: "멱등성을 켜서 재시도 중에도 파티션 내 순서가 바뀌지 않게 한다." },
      { title: "컨슈머 처리", desc: "파티션 하나는 한 스레드가 순서대로 처리하거나, 키 단위로 스레드를 나눈다." },
      { title: "방어 로직", desc: "이벤트에 버전·시퀀스를 넣어 오래된 이벤트가 늦게 와도 무시한다." },
    ],
    flowNote: "컨슈머 쪽 병렬도를 파티션 수 이상으로 늘리고 싶다면 Confluent Parallel Consumer처럼 키 단위 병렬 처리를 지원하는 라이브러리를 쓰는 방법도 있다.",
    concepts: [
      { term: "파티션 단위 순서", desc: "Kafka가 보장하는 유일한 순서. 토픽 전체 순서는 보장하지 않는다." },
      { term: "키 기반 병렬 처리", desc: "같은 키는 같은 스레드, 다른 키는 다른 스레드로 처리해 순서와 병렬성을 함께 얻는 방식." },
      { term: "이벤트 버전", desc: "엔티티의 변경 순번. 현재 버전보다 낮은 이벤트는 버린다." },
      { term: "상태 머신 검증", desc: "허용된 상태 전이(PAID → SHIPPED)만 적용해 잘못된 순서를 막는 방법." },
    ],
    code: [
      {
        file: "OrderEvent.java",
        lang: "Spring Boot 3",
        code: `public record OrderEvent(
    Long orderId,
    long version,          // 주문이 바뀔 때마다 +1
    OrderStatus status,
    Instant occurredAt
) {}

// 발행: 키 = orderId → 같은 주문은 같은 파티션
kafka.send("order-events", event.orderId().toString(), event);`,
      },
      {
        file: "OrderProjection.java",
        lang: "Spring Boot 3",
        code: `@KafkaListener(topics = "order-events", concurrency = "6")
@Transactional
public void on(OrderEvent e) {
    OrderView view = repository.findById(e.orderId())
        .orElseGet(() -> OrderView.empty(e.orderId()));

    // 방어: 늦게 도착한 옛 이벤트는 무시
    if (e.version() <= view.getVersion()) {
        log.info("오래된 이벤트 무시 orderId={} v{} <= v{}",
                 e.orderId(), e.version(), view.getVersion());
        return;
    }
    // 방어: 허용되지 않은 상태 전이 차단
    if (!view.getStatus().canTransitTo(e.status())) {
        throw new IllegalStateException("잘못된 전이 " + view.getStatus() + " → " + e.status());
    }
    view.apply(e);
    repository.save(view);
}`,
      },
    ],
    points: [
      "토픽 전체 순서가 아니라 엔티티 단위 순서만 보장하도록 설계한다.",
      "같은 엔티티 ID를 키로 쓰고, 프로듀서 멱등성을 켠다.",
      "컨슈머가 내부에서 스레드 풀로 넘기면 순서가 깨진다. 키 단위로 처리 스레드를 고정한다.",
      "재처리·파티션 증설 같은 예외 상황을 대비해 버전 검사로 한 번 더 방어한다.",
    ],
    qa: [
      { q: "@RetryableTopic을 쓰면 순서 보장이 되나요?", a: "안 된다. 실패한 메시지는 재시도 토픽으로 빠지고 같은 키의 다음 메시지가 먼저 처리된다. 순서가 중요한 토픽은 블로킹 재시도를 쓰거나, 실패 시 같은 키의 후속 메시지도 함께 보류하는 로직이 필요하다." },
      { q: "파티션을 1개로 하면 간단하지 않나요?", a: "순서는 완벽하지만 컨슈머 하나만 처리할 수 있어 처리량이 한 스레드 속도로 제한되고, 그 컨슈머가 죽으면 전체가 멈춘다. 전체 순서가 정말 필요한 경우(예: 원장 기록)가 아니면 피한다." },
    ],
    related: ["메시지 키와 파티셔너", "컨슈머 그룹과 리밸런싱", "멱등성"],
  },

  "컨슈머 랙 모니터링": {
    summary: "컨슈머 랙(Consumer Lag)은 파티션의 마지막 오프셋과 컨슈머 그룹이 커밋한 오프셋의 차이, 즉 아직 처리하지 못한 메시지 수다. 랙이 계속 늘면 컨슈머가 생산 속도를 따라가지 못한다는 뜻이므로, Kafka 운영에서 가장 먼저 보는 지표다.",
    level: "중급",
    tags: ["Kafka", "모니터링", "운영"],
    updated: "2026-12-10",
    analogy: "식당 주방에 쌓인 주문서 수다. 주문서가 잠깐 쌓였다가 줄어드는 건 정상이지만, 점점 늘기만 한다면 요리사를 더 투입하거나 메뉴를 단순화해야 한다.",
    why: "컨슈머가 죽지 않고 살아 있어도 처리가 느려 랙이 쌓일 수 있다. 에러 로그는 하나도 없는데 알림이 몇 시간씩 늦게 가는 장애는 대부분 랙 문제다. 랙을 지표로 보고 알람을 걸어야 사용자가 알아채기 전에 대응할 수 있다.",
    flow: [
      { title: "수집", desc: "kafka-consumer-groups.sh, 컨슈머 클라이언트 메트릭(records-lag-max), Burrow, kafka-exporter로 랙을 수집한다." },
      { title: "시각화", desc: "Prometheus + Grafana에서 그룹·파티션별 랙 추이를 본다." },
      { title: "알람", desc: "\"랙 > N이 10분 지속\" 또는 \"랙 증가율 > 0이 지속\" 같은 조건으로 알린다." },
      { title: "원인 분석", desc: "특정 파티션만 높은지(핫 파티션), 전체가 높은지(처리 속도 부족), 리밸런싱이 잦은지 확인한다." },
      { title: "대응", desc: "컨슈머·파티션 증설, 처리 로직 최적화, 배치 처리, 외부 의존성 점검을 한다." },
    ],
    flowNote: "랙 \"개수\"보다 \"시간\"으로 보는 편이 직관적이다. 메시지 1만 건이 1초 분량인지 1시간 분량인지는 토픽마다 다르기 때문이다. 일부 도구는 시간 기반 랙을 제공한다.",
    concepts: [
      { term: "Log End Offset", desc: "파티션에 마지막으로 쓰인 메시지 다음 오프셋." },
      { term: "Committed Offset", desc: "컨슈머 그룹이 커밋한 오프셋." },
      { term: "Lag", desc: "Log End Offset - Committed Offset." },
      { term: "KEDA", desc: "Kubernetes에서 Kafka 랙 같은 외부 지표로 Pod를 오토스케일링하는 도구." },
    ],
    code: [
      {
        file: "lag.sh",
        lang: "Shell",
        code: `kafka-consumer-groups.sh --bootstrap-server localhost:9092 \\
  --describe --group point-service

# GROUP          TOPIC         PARTITION  CURRENT-OFFSET  LOG-END-OFFSET  LAG
# point-service  order-events  0          120500          120510          10
# point-service  order-events  1          98000           154000          56000   ← 핫 파티션?
# point-service  order-events  2          130200          130205          5`,
      },
      {
        file: "alert.yml",
        lang: "YAML",
        code: `# Prometheus 알람 규칙 (kafka-exporter 지표)
groups:
  - name: kafka-lag
    rules:
      - alert: KafkaConsumerLagHigh
        expr: sum by (consumergroup, topic) (kafka_consumergroup_lag) > 10000
        for: 10m
        labels:
          severity: warning
        annotations:
          summary: "{{ $labels.consumergroup }} 랙이 10분째 1만 건 초과"`,
      },
      {
        file: "keda-scaledobject.yaml",
        lang: "YAML",
        code: `apiVersion: keda.sh/v1alpha1
kind: ScaledObject
metadata:
  name: point-consumer
spec:
  scaleTargetRef:
    name: point-consumer      # Deployment
  minReplicaCount: 2
  maxReplicaCount: 12         # 파티션 수 이하
  triggers:
    - type: kafka
      metadata:
        bootstrapServers: kafka:9092
        consumerGroup: point-service
        topic: order-events
        lagThreshold: "1000"  # Pod당 처리할 랙 목표`,
      },
    ],
    points: [
      "랙의 절대값보다 추세(계속 늘어나는지)가 중요하다.",
      "특정 파티션만 랙이 높으면 핫 키, 전체가 높으면 처리 능력 부족을 의심한다.",
      "컨슈머 증설은 파티션 수까지만 효과가 있다. 그 이상은 파티션 증설이나 처리 최적화가 필요하다.",
      "KEDA로 랙 기반 오토스케일링을 하면 트래픽 피크에 자동 대응할 수 있다.",
    ],
    qa: [
      { q: "랙이 갑자기 0에서 수십만으로 튀었어요.", a: "보통 세 가지다. 프로듀서 쪽 트래픽 급증, 컨슈머가 의존하는 DB·외부 API 지연, 반복 리밸런싱으로 인한 처리 중단이다. 생산 속도 그래프, 컨슈머 처리 시간, 리밸런싱 로그를 같은 시간축으로 비교한다." },
      { q: "랙이 retention 기간보다 오래 쌓이면 어떻게 되나요?", a: "처리하기 전에 세그먼트가 삭제되어 메시지를 잃는다. 컨슈머는 OffsetOutOfRange가 나고 auto.offset.reset에 따라 이동한다. 랙 알람의 기준을 retention보다 훨씬 짧게 잡아야 하는 이유다." },
    ],
    related: ["컨슈머 그룹과 리밸런싱", "백프레셔", "메트릭", "HPA 오토스케일링"],
  },

  "RabbitMQ vs Kafka": {
    summary: "RabbitMQ는 브로커가 메시지를 라우팅하고 컨슈머에게 밀어 주며, 처리되면 지우는 전통적인 메시지 브로커다. Kafka는 메시지를 디스크 로그에 쌓아 두고 컨슈머가 오프셋으로 끌어가는 분산 이벤트 스트리밍 플랫폼이다. 작업 분배와 복잡한 라우팅에는 RabbitMQ, 대용량 이벤트 스트림과 재처리에는 Kafka가 강하다.",
    level: "중급",
    tags: ["Kafka", "RabbitMQ", "비교", "면접"],
    updated: "2026-12-10",
    analogy: "RabbitMQ는 우체국이다. 주소를 보고 정확한 집에 배달하고, 받으면 끝이다. Kafka는 신문 아카이브다. 모든 기사를 날짜순으로 보관하고, 구독자는 각자 원하는 날짜부터 읽으며, 과거 기사도 다시 볼 수 있다.",
    why: "둘 다 \"메시지 큐\"로 불리지만 설계 철학이 다르다. 이메일 발송 작업 큐에 Kafka를 쓰면 파티션·오프셋 관리가 과하고, 하루 수억 건 클릭 로그에 RabbitMQ를 쓰면 처리량과 보관이 부족하다. 면접에서도 \"왜 이걸 골랐는가\"를 자주 묻는다.",
    flow: [
      { title: "모델", desc: "RabbitMQ: Exchange → Queue → Push. Kafka: Topic → Partition 로그 → Pull." },
      { title: "보관", desc: "RabbitMQ: Ack되면 삭제. Kafka: retention 기간 동안 보관, 여러 번 읽기 가능." },
      { title: "순서", desc: "RabbitMQ: 큐 단위(단일 컨슈머일 때). Kafka: 파티션 단위." },
      { title: "확장", desc: "RabbitMQ: 큐 단위 확장, 수만 msg/s 수준. Kafka: 파티션 단위 수평 확장, 수백만 msg/s 수준." },
      { title: "라우팅", desc: "RabbitMQ: Exchange로 유연한 라우팅, 우선순위, 지연 메시지. Kafka: 토픽·키 기반으로 단순." },
    ],
    flowNote: "경계는 흐려지고 있다. RabbitMQ는 Streams로 로그형 보관을, Kafka 4.x는 Share Group(KIP-932, Queues for Kafka)으로 메시지 단위 Ack 큐 모델을 도입하고 있다.",
    concepts: [
      { term: "Smart Broker / Dumb Consumer", desc: "RabbitMQ 방식. 브로커가 라우팅과 전달 상태를 관리한다." },
      { term: "Dumb Broker / Smart Consumer", desc: "Kafka 방식. 브로커는 로그만 저장하고 컨슈머가 위치를 관리한다." },
      { term: "재처리(Replay)", desc: "과거 메시지를 다시 읽는 기능. Kafka의 핵심 장점." },
      { term: "Share Group", desc: "Kafka 4.x의 큐 시맨틱 기능. 파티션 수보다 많은 컨슈머가 메시지 단위로 나눠 처리." },
    ],
    code: [
      {
        file: "compare.txt",
        lang: "Text",
        code: `                 RabbitMQ                     Kafka
──────────────── ──────────────────────────── ────────────────────────────
전달 방식        Push (prefetch)              Pull (poll)
메시지 보관      소비 후 삭제                 기간·크기 기준 보관
재처리           어려움 (DLQ 재발행 정도)      오프셋 리셋으로 쉬움
라우팅           direct/topic/fanout/headers  토픽 + 키
순서             큐 단위                      파티션 단위
처리량           중간 (수만/s)                매우 높음 (수십만~수백만/s)
지연             매우 낮음                    낮음 (배치 설정에 따라)
우선순위·지연    지원                          기본 미지원
대표 용도        작업 큐, RPC, 알림 발송       이벤트 스트림, 로그, CDC, 분석`,
      },
      {
        file: "choice.txt",
        lang: "Text",
        code: `이럴 땐 RabbitMQ
- 이미지 변환, 메일 발송처럼 "작업을 나눠 처리"하는 큐
- 라우팅 규칙이 복잡하거나, 우선순위·지연 메시지가 필요
- 메시지량이 많지 않고 운영 인력이 적음

이럴 땐 Kafka
- 하나의 이벤트를 여러 서비스가 각자 소비 (주문 이벤트 → 포인트, 정산, 분석)
- 대용량 로그·클릭 스트림, CDC 파이프라인
- 장애 후 과거 시점부터 재처리가 필요`,
      },
    ],
    points: [
      "RabbitMQ는 메시지 전달 중심, Kafka는 이벤트 저장과 스트리밍 중심이다.",
      "재처리와 다수 컨슈머 그룹이 필요하면 Kafka, 유연한 라우팅과 작업 분배는 RabbitMQ가 유리하다.",
      "Kafka는 처리량이 크지만 파티션 설계, 랙 관리 등 운영 난이도가 높다.",
      "둘을 함께 쓰는 회사도 많다. 도메인 이벤트는 Kafka, 작업 큐는 RabbitMQ로 나눈다.",
    ],
    qa: [
      { q: "면접에서 \"왜 Kafka를 썼나요?\"라고 물으면?", a: "사용 사례에서 근거를 댄다. 예를 들어 \"주문 이벤트를 포인트·정산·분석 세 서비스가 각자 소비해야 했고, 정산 버그 수정 후 과거 데이터를 재처리할 필요가 있어 보관과 오프셋 리셋이 되는 Kafka를 골랐다\"처럼 기능 요구사항과 연결한다." },
      { q: "Redis Streams나 SQS는 어떤가요?", a: "Redis Streams는 가볍고 컨슈머 그룹을 지원하지만 메모리 기반이라 대용량 장기 보관에는 부적합하다. SQS는 완전 관리형 큐라 운영 부담이 없지만 재처리·순서(FIFO 큐 제외)가 제한적이다. 규모와 운영 여력에 맞춰 고른다." },
    ],
    related: ["RabbitMQ 구조와 동작", "Kafka 구조와 동작", "큐 vs Pub/Sub"],
  },

  "Kafka Connect와 Streams": {
    summary: "Kafka Connect는 DB, S3, Elasticsearch 같은 외부 시스템과 Kafka 사이 데이터를 코드 없이 설정만으로 옮기는 프레임워크다. Kafka Streams는 토픽을 읽어 필터·집계·조인한 결과를 다시 토픽에 쓰는 스트림 처리 Java 라이브러리다. Connect는 데이터 이동, Streams는 데이터 가공을 맡는다.",
    level: "심화",
    tags: ["Kafka", "Kafka Connect", "Kafka Streams", "CDC"],
    updated: "2026-12-10",
    analogy: "Connect는 상하수도 배관이다. 정수장(DB)에서 물탱크(Kafka)로, 물탱크에서 각 가정(검색엔진, 데이터 레이크)으로 물을 옮긴다. Streams는 정수 필터다. 지나가는 물을 걸러 내고 섞어서 새 물줄기로 내보낸다.",
    why: "DB 변경을 Kafka로 보내거나 Kafka 데이터를 S3에 저장하는 코드를 서비스마다 직접 짜면, 장애 복구, 오프셋 관리, 스키마 변경 대응을 매번 새로 만들어야 한다. 실시간 집계(최근 5분 매출)도 직접 구현하면 상태 관리와 장애 복구가 어렵다. Connect와 Streams는 이 반복 작업을 검증된 프레임워크로 대체한다.",
    flow: [
      { title: "Source Connector", desc: "Debezium MySQL 커넥터가 binlog를 읽어 테이블 변경을 토픽으로 보낸다." },
      { title: "Streams 처리", desc: "Streams 앱이 주문 토픽을 읽어 상품별 5분 매출을 집계한다." },
      { title: "결과 토픽", desc: "집계 결과를 새 토픽에 쓴다. 상태는 RocksDB와 changelog 토픽에 저장된다." },
      { title: "Sink Connector", desc: "Elasticsearch·S3 Sink 커넥터가 결과 토픽을 외부 저장소로 옮긴다." },
    ],
    flowNote: "Connect는 별도 워커 클러스터에서 REST API로 커넥터를 관리한다. Streams는 별도 클러스터 없이 일반 Spring Boot 앱 안에서 라이브러리로 동작하고, 인스턴스를 늘리면 파티션 단위로 자동 분산된다.",
    concepts: [
      { term: "Source / Sink", desc: "외부 → Kafka는 Source, Kafka → 외부는 Sink 커넥터." },
      { term: "Debezium", desc: "DB 변경 로그를 읽어 이벤트로 바꾸는 대표적인 CDC Source 커넥터." },
      { term: "KStream / KTable", desc: "KStream은 이벤트의 흐름, KTable은 키별 최신 상태를 나타내는 Streams 추상화." },
      { term: "윈도우 집계", desc: "Tumbling, Hopping, Session 윈도우로 시간 구간별 집계를 한다." },
    ],
    code: [
      {
        file: "debezium-mysql.json",
        lang: "JSON",
        code: `{
  "name": "orders-cdc",
  "config": {
    "connector.class": "io.debezium.connector.mysql.MySqlConnector",
    "database.hostname": "mysql",
    "database.port": "3306",
    "database.user": "debezium",
    "database.password": "\${file:/secrets/db.properties:password}",
    "database.server.id": "5400",
    "topic.prefix": "shop",
    "table.include.list": "shop.orders,shop.outbox_event",
    "schema.history.internal.kafka.bootstrap.servers": "kafka:9092",
    "schema.history.internal.kafka.topic": "schema-history.shop"
  }
}`,
      },
      {
        file: "connect.sh",
        lang: "Shell",
        code: `# 커넥터 등록
curl -X POST -H "Content-Type: application/json" \\
  --data @debezium-mysql.json http://connect:8083/connectors

# 상태 확인
curl http://connect:8083/connectors/orders-cdc/status`,
      },
      {
        file: "SalesTopology.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@EnableKafkaStreams
public class SalesTopology {

    @Bean
    KStream<String, OrderPaid> salesStream(StreamsBuilder builder) {
        KStream<String, OrderPaid> paid = builder.stream("order-paid");

        paid.groupBy((orderId, e) -> e.productId())                 // 상품별로 재분배
            .windowedBy(TimeWindows.ofSizeWithNoGrace(Duration.ofMinutes(5)))
            .aggregate(() -> 0L,
                       (productId, e, sum) -> sum + e.amount(),
                       Materialized.with(Serdes.String(), Serdes.Long()))
            .toStream()
            .map((windowed, sum) -> KeyValue.pair(windowed.key(), sum))
            .to("product-sales-5m", Produced.with(Serdes.String(), Serdes.Long()));

        return paid;
    }
}`,
      },
    ],
    points: [
      "Connect는 외부 시스템 연동, Streams는 토픽 간 실시간 가공에 쓴다.",
      "Debezium CDC와 Outbox 테이블을 조합하면 폴링 없이 이벤트를 발행할 수 있다.",
      "Streams는 상태를 RocksDB와 changelog 토픽에 저장해 인스턴스가 죽어도 상태를 복원한다.",
      "복잡한 SQL 기반 스트림 처리나 대규모 배치·스트림 통합에는 Apache Flink도 많이 쓰인다.",
    ],
    qa: [
      { q: "Kafka Streams와 Flink는 어떻게 고르나요?", a: "Kafka 토픽끼리의 가공이고 Java 서비스에 붙여 가볍게 운영하고 싶다면 Streams가 간단하다. 여러 소스를 다루거나, 대규모 상태·이벤트 시간 처리·SQL이 필요하면 별도 클러스터를 운영하더라도 Flink가 강력하다." },
      { q: "Connect 커넥터가 실패하면 데이터가 사라지나요?", a: "Source 커넥터는 자신이 읽은 위치(binlog 위치 등)를 오프셋 토픽에 저장하므로 재시작 시 이어서 읽는다. 다만 DB의 binlog 보관 기간보다 오래 멈춰 있으면 위치를 잃어 스냅샷을 다시 떠야 한다. 커넥터 상태를 모니터링해야 하는 이유다." },
    ],
    related: ["Outbox 패턴", "대용량 배치 처리", "Elasticsearch 기초"],
  },
};
