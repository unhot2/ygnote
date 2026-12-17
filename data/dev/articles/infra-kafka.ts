import type { Article } from "../types";

/** Infra 탭: Kafka */
export const INFRA_KAFKA_ARTICLES: Record<string, Article> = {
  "토픽과 파티션": {
    summary: "토픽은 메시지를 주제별로 나누는 폴더 이름이고, 파티션은 그 폴더 안에 실제로 데이터가 차곡차곡 쌓이는 칸입니다. 파티션 여러 개로 나누어 두면 여러 서버가 동시에 쓰고 읽을 수 있어 속도가 빨라집니다.",
    level: "기초",
    tags: ["Kafka", "토픽", "파티션"],
    updated: "2026-12-10",
    analogy: "토픽은 식당의 \"주문 접수함\"이고, 파티션은 그 안에 놓인 여러 개의 \"주문서 바구니\"와 같습니다. 주문이 들어올 때마다 바구니 맨 뒤에 순서대로 꽂고 번호표(오프셋)를 붙입니다. 바구니가 3개면 요리사 3명이 각자 바구니 하나씩 맡아 동시에 요리할 수 있습니다.",
    why: "주문서 바구니(파티션)가 딱 1개뿐이라면 아무리 요리사(읽는 서버)를 10명으로 늘려도 한 번에 한 명만 꺼내 볼 수 있어 처리가 밀립니다. 반대로 바구니를 여러 개로 나누면 한 번에 여러 명이 처리해서 빨라지지만, 서로 다른 바구니에 담긴 주문끼리는 어떤 게 먼저 왔는지 순서를 보장할 수 없게 됩니다. 그래서 속도가 얼마나 필요한지, 어떤 단위로 순서가 지켜져야 하는지를 따져서 파티션 개수를 정해야 합니다.",
    flow: [
      { title: "토픽 만들기", desc: "데이터 주제 이름(토픽)과 데이터를 몇 칸으로 나눌지(파티션 수), 몇 군데에 복사해 둘지(복제 수)를 정합니다." },
      { title: "칸 고르기", desc: "메시지를 보내는 쪽(프로듀서)이 메시지 키(구분값)를 보고 몇 번 파티션에 넣을지 결정합니다. 키가 없으면 알아서 고르게 나누어 담습니다." },
      { title: "맨 뒤에 쌓기", desc: "골라진 파티션의 맨 끝에 메시지를 이어 붙이고, 0번부터 1씩 커지는 번호표(오프셋)를 매깁니다." },
      { title: "나눠서 읽기", desc: "메시지를 읽는 서버들(컨슈머 그룹)이 파티션을 하나씩 나누어 맡아 동시에 처리합니다." },
      { title: "지우지 않고 보관", desc: "누군가 읽었다고 바로 버리지 않고, 정해진 보관 기간(retention, 기본 7일) 동안 디스크에 그대로 남겨 둡니다." },
    ],
    flowNote: "파티션 개수는 나중에 늘릴 수는 있어도 한 번 늘리면 다시 줄일 수 없습니다. 또 중간에 개수를 바꾸면 같은 키라도 들어가는 파티션 번호가 달라져 잠시 순서가 꼬일 수 있으므로, 처음 만들 때 앞으로 늘어날 양까지 생각해서 넉넉히 정하는 편이 좋습니다.",
    concepts: [
      { term: "오프셋 (Offset)", desc: "파티션 안에서 메시지가 몇 번째인지 나타내는 번호표입니다. 0번부터 시작해 새 메시지가 들어올 때마다 1씩 올라갑니다." },
      { term: "세그먼트 (Segment)", desc: "파티션 파일이 너무 커지지 않게 일정 크기마다 쪼개서 저장하는 파일 조각입니다. 보관 기간이 지나면 가장 오래된 조각 파일부터 통째로 지웁니다." },
      { term: "보관 정책 (retention)", desc: "메시지를 얼마나 오래(retention.ms), 또는 얼마나 큰 용량까지(retention.bytes) 버리지 않고 남길지 정하는 기준입니다." },
      { term: "로그 압축 (Log Compaction)", desc: "오래된 메시지를 시간 기준으로 지우지 않고, 같은 키(예: 회원 ID)를 가진 값 중 가장 최신 값 하나만 남기고 옛날 기록을 정리하는 보관 방식입니다." },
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
      "메시지 순서는 \"같은 파티션 안\"에서만 보장됩니다. 여러 파티션에 흩어진 메시지끼리는 전체 순서가 보장되지 않습니다.",
      "한 팀(컨슈머 그룹)에서 동시에 일할 수 있는 최대 서버 수는 파티션 개수와 같습니다. 파티션이 6개인데 서버를 8대 띄우면 2대는 일감이 없어 놀게 됩니다.",
      "파티션은 줄일 수 없고, 늘리면 키가 배정되는 칸이 바뀔 수 있으므로 예상 트래픽을 계산해 처음부터 알맞게 잡아야 합니다.",
      "Kafka는 누군가 읽어도 데이터를 지우지 않기 때문에, 결제 팀·알림 팀·통계 팀이 같은 토픽 데이터를 각자 처음부터 독립적으로 읽어 갈 수 있습니다.",
    ],
    qa: [
      { q: "파티션 수는 몇 개로 정하는 게 좋나요?", a: "목표로 하는 초당 처리량을 서버 1대가 처리할 수 있는 양으로 나누어 최소 개수를 구하고, 앞으로 트래픽이 늘어날 것을 대비해 조금 여유 있게 잡습니다. 다만 파티션을 수천 개씩 너무 많이 만들면 서버가 열어야 하는 파일이 많아지고 장애 복구 시간도 길어지므로 필요한 만큼만 두는 것이 좋습니다." },
      { q: "파티션이 너무 많으면 왜 안 좋나요?", a: "파티션 하나마다 디스크 파일과 메모리를 조금씩 차지합니다. 만약 서버 한 대가 고장 나면 남은 서버들이 새 대장(리더)을 뽑아야 하는데, 파티션이 너무 많으면 이 복구 작업과 서버 간 작업 재분배 시간이 길어집니다." },
    ],
    related: ["Kafka 구조와 동작", "메시지 키와 파티셔너", "컨슈머 그룹과 리밸런싱"],
  },

  "브로커와 복제": {
    summary: "브로커는 Kafka 메시지를 실제로 저장하고 주고받는 서버 한 대를 뜻합니다. 데이터가 날아가지 않게 파티션마다 대장(리더) 복사본과 예비(팔로워) 복사본을 여러 브로커에 나누어 두어, 서버 한 대가 꺼져도 서비스가 멈추지 않게 합니다.",
    level: "중급",
    tags: ["Kafka", "복제", "고가용성", "ISR"],
    updated: "2026-12-10",
    analogy: "중요한 회사 장부 원본(리더)을 직원 A가 관리하고, 직원 B와 C는 A의 장부를 실시간으로 베껴 적어 두는 것(팔로워)과 같습니다. 직원 A가 갑자기 쓰러지더라도 가장 최신 내용까지 똑같이 베껴 둔 B나 C가 곧바로 원본 담당자가 되어 업무가 끊기지 않습니다.",
    why: "서버는 디스크 고장이나 프로그램 배포, 네트워크 끊김 때문에 언제든 꺼질 수 있습니다. 데이터를 서버 한 대에만 저장해 두면 그 서버가 고장 나는 순간 데이터가 사라지거나 읽고 쓸 수 없게 됩니다. 그래서 몇 개의 복사본을 둘지, 몇 군데에 복사가 끝나야 저장 성공으로 칠지 미리 정해 두어야 안전합니다.",
    flow: [
      { title: "대장에게 쓰기", desc: "메시지를 보내는 쪽(프로듀서)은 항상 해당 파티션의 대장(리더) 브로커에게만 데이터를 보냅니다." },
      { title: "예비 본으로 복사", desc: "다른 브로커에 있는 예비(팔로워)들이 대장에게서 새 메시지를 계속 가져와 자기 디스크에 똑같이 저장합니다." },
      { title: "동기화 목록 유지", desc: "정해진 시간(replica.lag.time.max.ms) 안에 대장을 잘 따라오고 있는 복사본들만 \"정상 동기화 목록(ISR)\"에 남습니다." },
      { title: "읽기 가능 확정", desc: "정상 동기화 목록에 있는 복사본들이 모두 저장을 마쳐야 완전히 저장된 것(커밋)으로 인정하고, 읽는 쪽(컨슈머)에게 보여 줍니다." },
      { title: "고장 시 교대", desc: "대장 브로커가 죽으면, 관리 노드(컨트롤러)가 정상 동기화 목록 중 하나를 새 대장으로 즉시 임명합니다." },
    ],
    flowNote: "예전 Kafka는 서버 목록과 대장 선출을 ZooKeeper라는 별도 프로그램에 맡겼지만, Kafka 4.x 버전부터는 ZooKeeper가 완전히 사라지고 Kafka 자체의 컨트롤러들이 투표 방식(KRaft)으로 직접 관리합니다.",
    concepts: [
      { term: "복제 계수 (Replication Factor)", desc: "파티션 하나를 몇 대의 브로커에 복사해 둘지 정하는 숫자입니다. 실무에서는 보통 3(원본 1 + 예비 2)을 많이 씁니다." },
      { term: "ISR (In-Sync Replicas)", desc: "대장(리더)의 데이터를 빠짐없이 잘 따라가고 있는 건강한 복사본들의 모임입니다." },
      { term: "min.insync.replicas", desc: "메시지 저장을 성공으로 인정하려면 최소한 몇 개의 복사본이 살아 있어야 하는지 정하는 안전 기준입니다. 복제 수가 3이면 보통 2로 설정합니다." },
      { term: "Unclean Leader Election", desc: "동기화가 덜 되어 데이터가 빠진 예비 복사본이라도 일단 대장으로 세울지 정하는 설정입니다. 서비스 중단은 막을 수 있지만 데이터가 사라질 수 있어 보통 꺼 둡니다(false)." },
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
      "복제 계수 3, 최소 동기화 수(min.insync.replicas) 2, 모든 복제 확인(acks=all) 조합이 데이터 유실을 막는 가장 기본적인 실무 공식입니다.",
      "파티션마다 대장 역할을 하는 브로커를 서로 다르게 흩어 놓기 때문에, 한 서버에 요청이 몰리지 않고 여러 브로커가 일을 나누어 처리합니다.",
      "메시지를 읽는 쪽(컨슈머)은 아직 복사가 덜 끝난 메시지는 보지 않고, 정상 동기화 목록 전체에 안전하게 복제된 위치(High Watermark)까지만 읽습니다.",
      "데이터가 사라져도 괜찮은 특수 상황이 아니라면, 뒤처진 복사본을 대장으로 뽑는 설정(unclean.leader.election.enable)은 반드시 꺼 두어야(false) 합니다.",
    ],
    qa: [
      { q: "복제본이 3개인데 최소 동기화 수(min.insync.replicas)를 3으로 하면 더 안전한 것 아닌가요?", a: "모두 저장되어야 통과하므로 엄격해 보이지만, 브로커 3대 중 1대만 점검으로 잠깐 꺼도 전체 쓰기가 전부 실패하게 됩니다. 2로 두면 서버 1대를 재시작하는 동안에도 최소 2군데에 안전하게 저장하면서 서비스가 멈추지 않습니다." },
      { q: "대장이 아니라 예비(팔로워) 브로커에서 데이터를 읽을 수는 없나요?", a: "기본적으로는 항상 대장에게서만 읽습니다. 다만 데이터센터가 여러 지역에 나뉘어 있을 때 네트워크 비용을 줄이기 위해, 같은 지역에 있는 가까운 팔로워에서 읽도록 설정하는 기능도 지원합니다." },
    ],
    related: ["토픽과 파티션", "acks와 재시도", "클러스터와 Quorum Queue"],
  },

  "acks와 재시도": {
    summary: "acks는 메시지를 보낸 쪽(프로듀서)이 \"몇 군데에 저장됐는지 확인받고 다음으로 넘어갈지\" 정하는 안전 단계입니다. 여기에 재시도와 중복 방지 기능(멱등성)을 함께 켜 두면, 네트워크가 잠깐 흔들려도 메시지가 사라지거나 두 번 저장되는 일을 막을 수 있습니다.",
    level: "중급",
    tags: ["Kafka", "프로듀서", "acks", "신뢰성"],
    updated: "2026-12-10",
    analogy: "택배나 등기우편을 보낼 때의 선택과 같습니다. 우체통에 툭 넣고 끝내기(acks=0), 동네 우체국 접수증만 받기(acks=1), 본사와 지점 모두 보관 완료 확인 문자까지 받기(acks=all) 중 고르는 것입니다. 확인을 꼼꼼히 받을수록 조금 느려지지만 분실 걱정이 없습니다.",
    why: "대장 브로커 1곳만 확인하는 설정(acks=1)을 쓰면, 다른 서버에 복사되기 전에 대장이 갑자기 꺼졌을 때 \"보내기 성공\" 응답을 받았던 메시지가 통째로 날아갑니다. 반대로 실패했을 때 재시도만 켜 두면, 브로커는 이미 저장했는데 \"성공했다\"는 응답만 중간에 끊긴 경우 같은 메시지가 두 번 쌓일 수 있습니다. 결제나 주문 데이터라면 유실과 중복을 모두 막아야 합니다.",
    flow: [
      { title: "보내기 준비", desc: "프로듀서가 보낼 메시지를 바로 쏘지 않고 메모리 버퍼에 잠시 모아 묶음(배치)으로 만듭니다." },
      { title: "대장에게 전송", desc: "만든 메시지 묶음을 해당 파티션의 대장 브로커에게 보냅니다." },
      { title: "복사 기다리기", desc: "acks=all 설정이라면 대장이 다른 건강한 예비 브로커들에게 복사를 마칠 때까지 성공 응답을 기다립니다." },
      { title: "응답 확인 또는 재시도", desc: "저장이 끝나면 결과를 알려 주고, 네트워크 오류 같은 일시적인 문제가 생기면 제한 시간(delivery.timeout.ms) 안에서 자동으로 다시 보냅니다." },
      { title: "중복 걸러내기", desc: "중복 방지 기능(멱등 프로듀서)이 켜져 있으면, 브로커가 보낸 쪽의 고유 번호(PID)와 순번을 보고 이미 받은 메시지는 한 번만 저장합니다." },
    ],
    flowNote: "재시도를 여러 번 하는 동안 뒤에 보낸 메시지가 먼저 도착해 순서가 뒤바뀌지 않으려면 중복 방지 기능(enable.idempotence)을 켜야 합니다. Kafka 3.0 이후부터는 acks=all과 중복 방지 기능이 기본으로 켜져 있습니다.",
    concepts: [
      { term: "acks=0", desc: "서버가 받았는지 아예 확인하지 않고 던지기만 합니다. 가장 빠르지만 중간에 사라져도 알 방법이 없습니다." },
      { term: "acks=1", desc: "대장 브로커가 저장한 것만 확인합니다. 복제 전에 대장이 죽으면 데이터가 사라질 수 있습니다." },
      { term: "acks=all (또는 -1)", desc: "대장뿐 아니라 정상 동기화 목록(ISR)에 있는 복사본들까지 모두 저장했는지 확인합니다. 가장 안전합니다." },
      { term: "delivery.timeout.ms", desc: "보내기를 시작한 뒤 성공이나 최종 실패가 결정될 때까지 기다려 주는 전체 제한 시간입니다(기본 2분)." },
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
      "결제, 주문처럼 단 한 건도 잃어버리면 안 되는 데이터는 acks=all, 최소 동기화 수 2, 중복 방지(enable.idempotence=true)를 함께 씁니다.",
      "중복 방지 프로듀서는 \"네트워크 오류로 인한 재시도 중복\"만 막아 줍니다. 우리 코드에서 실수로 send()를 두 번 호출한 것까지 막아 주지는 않습니다.",
      "send()는 백그라운드에서 비동기로 동작하므로, 결과가 실패로 끝났을 때 로그를 남기거나 따로 보관하는 콜백 처리를 꼭 작성해야 합니다.",
      "접속 로그처럼 몇 건 빠져도 서비스에 큰 문제가 없고 속도가 훨씬 중요하다면 acks=1로 타협할 수 있습니다.",
    ],
    qa: [
      { q: "acks=all로 설정하면 속도가 아주 많이 느려지나요?", a: "다른 브로커 복제까지 기다리므로 건당 몇 밀리초(ms) 정도 지연이 늘어납니다. 하지만 메시지를 묶어서 압축해 보내면 전체 처리량은 충분히 빠르게 나오기 때문에, 실무에서는 대부분 안전한 acks=all을 기본으로 사용합니다." },
      { q: "프로듀서 서버를 껐다 켠 뒤에 같은 메시지를 또 보내면 중복이 막아지나요?", a: "아니요. 기본 중복 방지 기능은 프로듀서가 실행 중인 한 세션 안에서만 번호를 기억합니다. 서버를 재시작해서 새 세션이 열렸거나 코드가 두 번 발행한 경우에는, 읽는 쪽(컨슈머)에서 주문 번호 같은 고유 ID로 이미 처리한 건지 한 번 더 걸러 주어야 합니다." },
    ],
    related: ["브로커와 복제", "배치와 압축", "전달 보장"],
  },

  "메시지 키와 파티셔너": {
    summary: "메시지를 보낼 때 키(Key)를 함께 넣으면, Kafka는 그 키를 계산해 항상 똑같은 파티션으로 보냅니다. 덕분에 같은 주문이나 같은 사용자의 이벤트가 한 줄로 순서대로 쌓이고, 키를 비워 두면 여러 파티션에 고르게 나누어 담습니다.",
    level: "중급",
    tags: ["Kafka", "프로듀서", "파티셔너", "순서"],
    updated: "2026-12-10",
    analogy: "은행 창구에서 계좌번호 끝자리를 보고 창구를 배정하는 것과 같습니다. 내 계좌 거래(입금 → 출금)는 항상 3번 창구에서만 처리되니 순서가 뒤바뀌지 않으면서도, 다른 사람 거래는 1번, 2번 창구에서 동시에 처리할 수 있습니다.",
    why: "\"주문 완료 → 결제 완료 → 배송 시작\" 이벤트가 제각각 다른 파티션에 들어가면, 배송 처리 서버가 주문 완료보다 배송 시작을 먼저 읽어 버릴 수 있습니다. 주문 번호를 키로 주면 같은 주문의 이벤트는 무조건 같은 파티션에 순서대로 쌓입니다. 반대로 특정 키에만 트래픽이 너무 몰리면 한 파티션만 과부하가 걸리는 문제가 생깁니다.",
    flow: [
      { title: "키 넣기", desc: "메시지를 보낼 때 순서가 지켜져야 할 기준값(예: 주문 ID)을 키로 함께 전달합니다." },
      { title: "파티션 계산", desc: "파티셔너가 키 값을 숫자로 바꾸는 해시 계산(murmur2)을 한 뒤 파티션 수로 나눈 나머지로 칸을 고릅니다." },
      { title: "키가 없을 때", desc: "키를 비워 두면(null) 한 묶음(배치)이 찰 때까지 같은 파티션에 모았다가 다음 파티션으로 돌아가며 고르게 보냅니다(스티키 방식)." },
      { title: "직접 규칙 만들기", desc: "특수한 규칙이 필요하면 Partitioner 인터페이스를 직접 구현해 원하는 파티션 번호를 지정할 수 있습니다." },
    ],
    flowNote: "파티션 번호를 계산할 때 전체 파티션 수로 나누기 때문에, 중간에 토픽의 파티션 개수를 늘리면 같은 키라도 다른 파티션으로 갈 수 있습니다. 따라서 파티션 수를 늘리는 순간에는 기존 메시지와 새 메시지의 순서가 잠깐 어긋날 수 있음을 알고 있어야 합니다.",
    concepts: [
      { term: "메시지 키 (Message Key)", desc: "어느 파티션에 들어갈지 결정하고 로그 압축의 기준이 되는 값입니다. 보통 순서를 지키고 싶은 대상의 ID를 씁니다." },
      { term: "스티키 파티셔너 (Sticky Partitioner)", desc: "키가 없을 때 매번 다른 파티션에 흩뿌리지 않고, 한 번에 모아서 보낼 묶음이 찰 때까지 한 파티션에 붙여 보내 성능을 높이는 기본 방식입니다." },
      { term: "핫 파티션 (Hot Partition)", desc: "특정 키에만 메시지가 폭주해서 여러 파티션 중 한두 개만 바쁘고 밀리는 현상입니다." },
      { term: "키 카디널리티 (Key Cardinality)", desc: "키로 쓰는 값의 종류가 얼마나 다양한지를 뜻합니다. 예를 들어 \"성공/실패\"처럼 종류가 2개뿐이면 파티션이 10개여도 2개만 쓰게 됩니다." },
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
      "메시지 키는 \"어떤 단위로 순서를 지켜야 하는가\"를 기준으로 정합니다. 보통 주문 ID, 사용자 ID, 계좌 ID를 많이 씁니다.",
      "키 값의 종류가 파티션 개수보다 훨씬 많아야 모든 파티션이 골고루 일을 나눕니다.",
      "대형 고객사 한 곳 때문에 핫 파티션이 생긴다면 키 뒤에 랜덤 숫자나 하위 ID를 붙여 분산하거나 전용 파티션을 줍니다. 단, 이 경우 그 키의 전체 순서는 포기해야 합니다.",
      "순서가 전혀 상관없는 접속 로그 같은 데이터는 키를 null로 비워 두어야 가장 효율적으로 분산됩니다.",
    ],
    qa: [
      { q: "메시지 키를 주면 읽는 쪽(컨슈머)에서도 무조건 순서대로 처리되나요?", a: "파티션 하나는 한 팀 안에서 오직 한 컨슈머만 읽으므로 기본적으로 순서대로 들어옵니다. 다만 컨슈머 코드 내부에서 여러 스레드 풀로 작업을 넘겨 동시에 처리해 버리면 순서가 뒤섞이므로, 내부에서 병렬 처리할 때도 키 단위로 같은 스레드에 배정해야 합니다." },
      { q: "분명 같은 키를 보냈는데 다른 파티션에 들어간 것 같아요.", a: "그 사이에 토픽의 파티션 개수를 늘렸거나, 서로 다른 서비스(예: Java와 Python/Go)에서 서로 다른 직렬화나 해시 규칙을 쓰고 있을 가능성이 높습니다. 모든 프로듀서가 같은 직렬화 방식과 해시 알고리즘(murmur2)을 쓰는지 확인해 보세요." },
    ],
    related: ["토픽과 파티션", "순서 보장 전략", "배치와 압축"],
  },

  "배치와 압축": {
    summary: "Kafka는 메시지를 하나 생길 때마다 바로 보내지 않고, 파티션별로 잠시 모아 한 묶음(배치)으로 만든 뒤 압축해서 한꺼번에 보냅니다. 모으는 크기(batch.size), 기다리는 시간(linger.ms), 압축 방식(compression.type)을 조절하면 속도와 비용을 크게 아낄 수 있습니다.",
    level: "중급",
    tags: ["Kafka", "프로듀서", "성능", "압축"],
    updated: "2026-12-10",
    analogy: "택배 기사가 물건 1개 들어올 때마다 트럭을 몰고 출발하지 않고, 같은 동네로 가는 상자들이 어느 정도 모이거나 출발 시간이 될 때까지 기다렸다가 진공 포장(압축)해서 트럭 한 대에 싣고 가는 것과 같습니다. 출발이 몇 분 늦어져도 운송 횟수와 기름값이 확 줄어듭니다.",
    why: "메시지를 건마다 네트워크로 보내면 왕복 통신 횟수가 폭증하고, 메시지마다 붙는 부가 정보(헤더) 때문에 네트워크와 디스크를 낭비하게 됩니다. 여러 개를 한 묶음으로 묶으면 한 번에 보낼 수 있을 뿐 아니라, 비슷한 글자가 반복되는 JSON 데이터 등을 함께 압축할 때 압축 효율이 몇 배로 좋아집니다.",
    flow: [
      { title: "버퍼에 모으기", desc: "send()로 보낸 메시지는 바로 날아가지 않고 프로듀서 내부 버퍼(RecordAccumulator)에 파티션별로 차곡차곡 쌓입니다." },
      { title: "출발 조건 확인", desc: "모인 크기가 batch.size만큼 가득 차거나, 기다린 시간이 linger.ms를 넘으면 보낼 준비를 마칩니다." },
      { title: "압축하기", desc: "준비된 메시지 묶음을 설정한 방식(lz4, zstd 등)으로 한 번에 꾹 눌러 압축합니다." },
      { title: "한 번에 전송", desc: "전송 담당 스레드(Sender)가 같은 브로커로 가는 묶음들을 모아 네트워크 요청 한 번에 실어 보냅니다." },
      { title: "그대로 저장 후 해제", desc: "브로커는 보통 압축을 풀지 않고 그대로 디스크에 저장했다가, 읽는 쪽(컨슈머)이 가져갈 때 압축을 풉니다." },
    ],
    flowNote: "과거에는 기다리는 시간(linger.ms) 기본값이 0ms여서 모으지 않고 바로 보냈지만, Kafka 4.0부터는 기본값이 5ms로 바뀌었습니다. 아주 짧은 시간만 기다려도 묶음 전송과 압축 효과가 커져서 전체 효율이 훨씬 좋기 때문입니다.",
    concepts: [
      { term: "batch.size", desc: "파티션 하나에 대해 한 묶음(배치)으로 모을 최대 바이트 크기입니다(기본 16KB)." },
      { term: "linger.ms", desc: "배치가 다 차지 않았더라도 출발시키기 전에 얼마나 더 기다릴지 정하는 시간(밀리초)입니다." },
      { term: "compression.type", desc: "압축 알고리즘 선택(none, gzip, snappy, lz4, zstd)입니다. 속도와 압축률 균형이 좋은 lz4나 zstd를 가장 많이 씁니다." },
      { term: "buffer.memory", desc: "프로듀서가 전송 대기 중인 메시지를 담아 두는 전체 메모리 한도입니다. 꽉 차면 send() 호출이 max.block.ms 동안 멈춰 기다립니다." },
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
      "초당 처리량을 높이고 싶다면 linger.ms와 batch.size를 키우고, 건당 응답 속도가 최우선이라면 작게 줄입니다.",
      "압축은 묶음(배치) 단위로 이루어지므로, 한 번에 모이는 메시지 개수가 많을수록 압축률이 훨씬 좋아집니다.",
      "브로커 설정의 압축 방식을 producer로 두면, 브로커가 중간에 압축을 풀고 다시 압축하느라 CPU를 낭비하지 않습니다.",
      "브로커가 느려지거나 끊겨서 buffer.memory가 가득 차면, 메시지를 보내려는 웹 서버 스레드까지 max.block.ms만큼 멈출 수 있으므로 적절한 타임아웃을 정해야 합니다.",
    ],
    qa: [
      { q: "압축 방식은 어떤 걸 고르는 게 좋나요?", a: "CPU 여유가 있고 저장 공간과 네트워크 비용을 최대한 줄이고 싶다면 zstd를, CPU를 적게 쓰면서 빠른 속도가 중요하다면 lz4를 추천합니다. gzip은 압축은 잘 되지만 CPU를 많이 쓰고 느려서 최근에는 덜 씁니다." },
      { q: "linger.ms를 20ms로 늘리면 모든 메시지가 무조건 20ms씩 늦어지나요?", a: "항상 20ms를 기다리는 것은 아닙니다. 트래픽이 많을 때는 20ms가 되기 전에 batch.size가 먼저 차서 즉시 출발합니다. 트래픽이 한산할 때만 최대 20ms 기다리므로, 0.02초 지연이 문제없는 이벤트라면 켜 두는 편이 훨씬 유리합니다." },
    ],
    related: ["acks와 재시도", "메시지 키와 파티셔너", "컨슈머 랙 모니터링"],
  },

  "컨슈머 그룹과 리밸런싱": {
    summary: "컨슈머 그룹은 같은 팀 이름(group.id)을 가진 읽는 서버들이 모여서 토픽의 파티션을 나누어 일하는 방식입니다. 팀에 새 서버가 들어오거나 기존 서버가 꺼지면 파티션을 다시 배분하는데, 이 과정을 리밸런싱이라고 합니다.",
    level: "중급",
    tags: ["Kafka", "컨슈머", "리밸런싱"],
    updated: "2026-12-10",
    analogy: "택배 분류장에서 레일(파티션) 6개를 직원(컨슈머) 2명이 3개씩 나누어 맡아 처리하는 모습과 같습니다. 직원이 1명 더 출근하거나 갑자기 조퇴하면 반장(브로커 코디네이터)이 \"자, 지금부터 다시 2개씩 나누어 맡으세요\"라고 배정을 바꿉니다.",
    why: "리밸런싱이 일어나는 동안에는 담당자가 바뀌기 때문에 메시지 처리가 잠시 멈추고, 직전에 처리했지만 아직 \"여기까지 읽었다\"고 보고(커밋)하지 못한 메시지는 새 담당자가 중복으로 다시 처리하게 됩니다. 만약 서버가 느려서 죽은 걸로 오해받아 리밸런싱이 계속 반복되면 서비스가 사실상 마비될 수 있습니다.",
    flow: [
      { title: "팀 합류", desc: "컨슈머가 시작되면서 자신의 팀 이름(group.id)을 들고 담당 브로커(그룹 코디네이터)에게 등록합니다." },
      { title: "파티션 분배", desc: "팀원들에게 파티션을 나누어 줍니다. 같은 팀 안에서는 한 파티션을 딱 한 명의 컨슈머만 맡습니다." },
      { title: "생존 신고", desc: "컨슈머는 백그라운드에서 주기적으로 \"나 살아 있어요\" 신호(하트비트)를 보냅니다." },
      { title: "변화 감지", desc: "새 서버가 추가되거나 꺼졌을 때, 또는 처리가 너무 오래 걸려 다음 poll() 호출이 늦어지면(max.poll.interval.ms 초과) 리밸런싱이 시작됩니다." },
      { title: "다시 나눠 맡기", desc: "파티션 담당이 바뀌고, 새로 맡은 컨슈머는 마지막으로 기록된 오프셋 위치부터 이어서 읽습니다." },
    ],
    flowNote: "예전 방식은 한 명만 바뀌어도 모든 컨슈머가 하던 일을 멈추고 처음부터 다시 배정(Stop-the-world)받았습니다. 최신 협력적(Cooperative) 방식이나 Kafka 4.0의 새 프로토콜(KIP-848)은 옮겨야 할 파티션만 조용히 넘겨주므로 전체가 멈추는 현상이 거의 없습니다.",
    concepts: [
      { term: "그룹 코디네이터 (Group Coordinator)", desc: "컨슈머 그룹의 팀원 명단과 어디까지 읽었는지(오프셋)를 관리해 주는 브로커입니다." },
      { term: "max.poll.interval.ms", desc: "메시지를 한 번 가져온 뒤 다음 메시지를 가져올 때까지 허용되는 최대 작업 시간(기본 5분)입니다. 이 시간을 넘기면 일이 뻗었다고 보고 팀에서 내쫓습니다." },
      { term: "session.timeout.ms", desc: "생존 신호(하트비트)가 이 시간 동안 끊기면 컨슈머 서버가 죽은 것으로 판단합니다." },
      { term: "고정 멤버십 (Static Membership)", desc: "서버마다 고정된 이름표(group.instance.id)를 달아 두어, 잠깐 재시작하더라도 새 직원이 온 걸로 착각해 리밸런싱하지 않게 하는 기능입니다." },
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
      "한 컨슈머 그룹 안에서 동시에 일할 수 있는 최대 서버 수는 토픽의 파티션 수와 같습니다.",
      "DB나 외부 API가 느려져서 메시지 한 묶음을 처리하는 데 5분(max.poll.interval.ms)을 넘기면 정상 서버도 쫓겨나 무한 리밸런싱에 빠집니다. 한 번에 가져오는 개수(max.poll.records)를 줄이거나 처리를 빠르게 해야 합니다.",
      "배포할 때 서버가 꺼졌다 켜지면서 생기는 불필요한 리밸런싱을 줄이려면 고정 멤버십(group.instance.id)과 협력적 리밸런싱(또는 KIP-848)을 활용합니다.",
      "리밸런싱 직전에 처리 완료했지만 커밋 직전이었던 메시지는 다른 컨슈머가 다시 읽게 되므로, 같은 메시지가 두 번 와도 문제없게(멱등하게) 코드를 짜야 합니다.",
    ],
    qa: [
      { q: "서버는 멀쩡한데 로그를 보면 리밸런싱이 계속 반복돼요. 왜 그런가요?", a: "가장 흔한 이유는 한 번에 가져온 메시지 묶음(max.poll.records)을 다 처리하는 데 걸리는 시간이 max.poll.interval.ms(기본 5분)를 넘겼기 때문입니다. 외부 API 응답이 느려졌거나, 한 번에 너무 많은 양을 가져오도록 설정했는지 확인해 보세요." },
      { q: "Kafka 4.x의 새 컨슈머 그룹 프로토콜(KIP-848)은 무엇이 좋은가요?", a: "예전에는 팀원 중 한 명이 대표로 배정표를 짜서 모두에게 돌리는 동안 전체가 멈춰 기다려야 했습니다. 새 프로토콜(group.protocol=consumer)에서는 브로커가 직접 계산해 필요한 파티션만 점진적으로 옮겨 주므로, 서버가 수백 대여도 리밸런싱이 매우 빠르고 중단이 없습니다." },
    ],
    related: ["큐 vs Pub/Sub", "오프셋과 커밋", "컨슈머 랙 모니터링"],
  },

  "오프셋과 커밋": {
    summary: "오프셋은 파티션 안에서 메시지의 순서 번호이고, 커밋은 컨슈머 그룹이 \"나는 여기까지 처리를 마쳤다\"고 도장을 찍어 기록하는 행동입니다. 서버가 재시작되면 마지막으로 도장을 찍어 둔 위치부터 다시 읽어 이어서 처리합니다.",
    level: "중급",
    tags: ["Kafka", "컨슈머", "오프셋"],
    updated: "2026-12-10",
    analogy: "두꺼운 책에 꽂아 두는 \"책갈피\"와 같습니다. 오늘 몇 페이지까지 읽었는지 책갈피를 옮겨 두면 내일 다시 폈을 때 그곳부터 읽을 수 있습니다. 반대로 책갈피를 읽지도 않은 뒷페이지에 미리 꽂아 두면 중간 내용을 놓치고(유실), 다 읽고도 책갈피를 안 옮기면 읽었던 페이지를 또 읽게(중복) 됩니다.",
    why: "메시지를 처리하기도 전에 먼저 커밋해 버리면, 처리하는 도중에 서버가 꺼졌을 때 그 메시지는 영영 처리되지 않고 사라집니다(유실). 반대로 다 처리한 뒤에 커밋하려는데 커밋하기 직전에 서버가 죽으면, 재시작 후 같은 메시지를 또 처리합니다(중복). 커밋을 언제 할지 직접 정해야 원하는 안전 수준을 맞출 수 있습니다.",
    flow: [
      { title: "메시지 가져오기 (poll)", desc: "컨슈머가 마지막으로 기록된 오프셋 번호부터 새 메시지 묶음을 가져옵니다." },
      { title: "비즈니스 로직 처리", desc: "가져온 메시지를 DB에 저장하거나 포인트를 적립하는 등 실제 작업을 합니다." },
      { title: "위치 기록 (커밋)", desc: "처리가 끝난 마지막 메시지 번호에 1을 더한 값(\"다음에 읽을 번호\")을 Kafka 내부 토픽(__consumer_offsets)에 저장합니다." },
      { title: "재시작 시 복구", desc: "컨슈머가 꺼졌다 켜지거나 리밸런싱이 일어나면, 저장된 책갈피 위치부터 다시 읽습니다." },
      { title: "처음 시작할 때", desc: "아직 커밋된 기록이 하나도 없는 새 그룹이라면 auto.offset.reset 설정에 따라 맨 처음(earliest)부터 읽을지, 지금 이후(latest)부터 읽을지 결정합니다." },
    ],
    flowNote: "커밋할 때 저장하는 숫자는 \"방금 처리한 번호\"가 아니라 \"다음에 읽을 번호(마지막 오프셋 + 1)\"입니다. 예를 들어 10번까지 다 처리했으면 11번을 커밋합니다. Spring Kafka를 쓰면 이 계산을 알아서 해 줍니다.",
    concepts: [
      { term: "enable.auto.commit", desc: "백그라운드에서 몇 초마다 자동으로 현재 가져온 위치를 커밋하는 옵션입니다. Spring Kafka에서는 안전을 위해 기본적으로 끄고 프레임워크가 처리 완료 후 커밋하게 합니다." },
      { term: "AckMode", desc: "Spring Kafka에서 커밋하는 타이밍을 정하는 옵션입니다. 한 묶음마다(BATCH), 건마다(RECORD), 코드에서 직접 호출(MANUAL) 등을 고릅니다." },
      { term: "auto.offset.reset", desc: "이 그룹의 커밋 기록이 전혀 없거나 오래돼서 지워졌을 때 어디서부터 읽을지 정합니다. earliest는 맨 앞부터, latest는 지금 막 들어오는 메시지부터 읽습니다." },
      { term: "오프셋 리셋 (Offset Reset)", desc: "버그를 고친 뒤 과거 특정 날짜나 번호로 책갈피를 되돌려 메시지를 처음부터 다시 처리하게 만드는 운영 작업입니다." },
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
      "작업을 다 끝낸 뒤에 커밋하면 메시지가 빠지는 일은 없지만 가끔 중복될 수 있고(at-least-once), 작업 전에 커밋하면 중복은 없지만 작업 중 죽었을 때 유실될 수 있습니다(at-most-once).",
      "실무에서는 대부분 \"처리 완료 후 커밋 + 중복이 와도 문제없게 만들기(멱등성)\" 조합을 사용합니다.",
      "커밋 기록은 컨슈머 그룹이 아무 활동 없이 오래 비어 있으면(기본 7일, offsets.retention.minutes) 삭제되므로, 오랜만에 그룹을 켜면 auto.offset.reset 규칙을 따르게 됩니다.",
      "장애나 버그 때문에 과거 데이터를 다시 돌려야 할 때, 오프셋 리셋 명령 한 줄로 원하는 시각부터 재처리할 수 있는 것이 Kafka의 강력한 장점입니다.",
    ],
    qa: [
      { q: "auto.offset.reset을 latest로 두면 어떤 위험이 있나요?", a: "새로운 컨슈머 그룹을 처음 띄웠을 때, 서버가 뜨기 전에 이미 토픽에 쌓여 있던 메시지를 전부 건너뛰고 그 이후 메시지부터 읽게 됩니다. 놓치면 안 되는 중요한 이벤트라면 earliest로 설정해 두는 것이 안전합니다." },
      { q: "메시지 10개를 묶음으로 읽다가 6번째에서 에러가 나면 1~5번은 어떻게 되나요?", a: "Spring Kafka의 기본 에러 핸들러(DefaultErrorHandler)는 성공한 1~5번까지만 먼저 커밋해 두고, 실패한 6번부터 다시 시도합니다. 여러 번 재시도해도 계속 실패하면 에러 전용 토픽(DLT)으로 빼낸 뒤 다음 메시지로 넘어갑니다." },
    ],
    related: ["전달 보장", "컨슈머 그룹과 리밸런싱", "멱등성"],
  },

  "전달 보장": {
    summary: "메시지가 목적지까지 몇 번 전달되는지 보장하는 수준을 뜻하며, 최대 한 번(유실 가능), 최소 한 번(중복 가능), 정확히 한 번(유실·중복 없음) 세 가지가 있습니다. Kafka는 내부 처리에 대해 \"정확히 한 번\"을 지원하지만, 외부 DB까지 연결될 때는 중복을 걸러내는 코드가 여전히 필요합니다.",
    level: "심화",
    tags: ["Kafka", "Exactly-once", "트랜잭션", "신뢰성"],
    updated: "2026-12-10",
    analogy: "택배 배송 약속과 같습니다. \"한 번만 보내고 말기(분실될 수 있음)\", \"받았다고 할 때까지 계속 보내기(같은 택배가 2개 올 수 있음)\", \"분실도 중복도 없이 딱 1번만 도착\". 마지막이 가장 이상적이지만, 받는 집 현관에서도 송장 번호를 대조해 이미 받은 택배는 돌려보내는 확인 절차가 있어야 완성됩니다.",
    why: "\"Kafka가 정확히 한 번(exactly-once)을 지원한다\"는 말만 믿고 컨슈머 코드에서 DB를 수정하거나 결제 API를 호출하면, 장애 상황에서 돈이 두 번 빠져나가는 사고가 날 수 있습니다. Kafka의 트랜잭션은 Kafka 토픽과 오프셋 안에서만 보장되기 때문에, 어느 구간까지 안전이 보장되는지 정확히 알아야 사고를 막을 수 있습니다.",
    flow: [
      { title: "보내는 구간 (프로듀서 → 브로커)", desc: "acks=all과 중복 방지 프로듀서(enable.idempotence)를 켜서 네트워크 재시도로 인한 유실과 중복 없이 저장합니다." },
      { title: "읽는 구간 (브로커 → 컨슈머)", desc: "비즈니스 로직을 먼저 처리한 뒤에 오프셋을 커밋하면 최소 한 번(at-least-once) 보장이 됩니다." },
      { title: "Kafka 내부 트랜잭션 (정확히 한 번)", desc: "\"A 토픽에서 읽고 → 가공해서 B 토픽에 쓰고 → 오프셋 커밋\"을 하나의 트랜잭션으로 묶으면 Kafka 안에서는 정확히 한 번만 반영됩니다." },
      { title: "외부 DB·API 연동", desc: "DB 저장이나 외부 API 호출은 Kafka 트랜잭션 밖의 일이므로, 이벤트 ID를 저장하는 유니크 키나 Outbox 패턴으로 중복을 막습니다." },
    ],
    flowNote: "트랜잭션으로 쓴 메시지를 읽는 컨슈머는 반드시 isolation.level=read_committed로 설정해야 실패해서 취소(롤백)된 메시지를 건너뛰고 정상 완료된 메시지만 읽습니다. 기본값(read_uncommitted)에서는 취소된 메시지도 그대로 읽어 버립니다.",
    concepts: [
      { term: "최대 한 번 (at-most-once)", desc: "메시지를 읽자마자 커밋하고 처리합니다. 빠르지만 처리 도중 서버가 죽으면 메시지가 사라집니다. 유실돼도 괜찮은 단순 로그에 씁니다." },
      { term: "최소 한 번 (at-least-once)", desc: "처리를 다 끝낸 뒤 커밋합니다. 메시지가 사라지지는 않지만, 커밋 직전에 죽으면 한 번 더 처리될 수 있습니다. 실무에서 가장 많이 씁니다." },
      { term: "정확히 한 번 (exactly-once)", desc: "Kafka 트랜잭션으로 토픽 읽기·쓰기·오프셋 커밋을 하나로 묶어 실패 시 통째로 되돌리는 방식입니다." },
      { term: "transactional.id", desc: "트랜잭션 프로듀서에게 주는 고유한 이름표입니다. 서버가 재시작됐을 때 이전에 미완성으로 남은 트랜잭션을 정리하는 데 씁니다." },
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
      "Kafka가 자체적으로 제공하는 \"정확히 한 번\" 보장은 Kafka 토픽에서 읽어서 다른 Kafka 토픽에 쓰는 구간까지만 적용됩니다.",
      "실제 서비스처럼 외부 DB를 쓰거나 API를 호출한다면 \"최소 한 번(at-least-once) + 중복이 와도 결과는 똑같게 처리(멱등성)\"하는 것이 가장 현실적이고 확실한 정답입니다.",
      "트랜잭션으로 발행된 토픽을 읽을 때는 컨슈머 설정에 read_committed를 꼭 넣어야 취소된 데이터를 읽지 않습니다.",
      "트랜잭션은 데이터를 묶고 확인하는 과정이 추가되어 속도가 느려지고 브로커 부담이 커지므로, 정말 필요한 파이프라인에만 사용합니다.",
    ],
    qa: [
      { q: "정확히 한 번(exactly-once) 설정을 켜면 컨슈머에서 중복 체크 로직을 아예 안 짜도 되나요?", a: "결과를 다른 Kafka 토픽에 넣는 스트림 작업만 한다면 괜찮습니다. 하지만 DB에 INSERT 하거나 알림톡을 보내거나 결제를 호출한다면 그 작업은 Kafka가 취소해 줄 수 없기 때문에, 여전히 처리 이력 테이블 등으로 중복을 막아야 합니다." },
      { q: "Kafka Streams라는 도구를 쓸 때는 어떻게 설정하나요?", a: "설정에서 processing.guarantee를 exactly_once_v2로 지정하면, 개발자가 직접 트랜잭션 코드를 짜지 않아도 Kafka Streams가 내부적으로 읽기·가공·상태 저장·커밋을 모두 한 번에 안전하게 묶어 줍니다." },
    ],
    related: ["acks와 재시도", "오프셋과 커밋", "멱등성", "Outbox 패턴"],
  },

  "Spring Kafka 연동": {
    summary: "Spring Kafka는 Spring Boot 환경에서 Kafka를 아주 쉽게 쓰게 해 주는 도구입니다. 메시지를 보낼 때는 KafkaTemplate, 받을 때는 @KafkaListener 애너테이션을 쓰며 직렬화, 동시 처리, 에러 재시도까지 간단한 설정으로 처리할 수 있습니다.",
    level: "중급",
    tags: ["Kafka", "Spring", "Spring Kafka"],
    updated: "2026-12-10",
    analogy: "순수 Kafka 라이브러리가 자동차의 엔진 부품이라면, Spring Kafka는 핸들과 계기판, 에어백까지 다 조립된 완성차 운전석과 같습니다. 복잡한 내부 통신 루프를 직접 짜지 않아도 안전한 기본 장치들을 설정만으로 바로 사용할 수 있습니다.",
    why: "기본 KafkaConsumer 클래스를 생으로 쓰면 무한 반복문(poll 루프)을 직접 돌리고, 멀티스레드 충돌을 피해 코드를 짜고, 예외가 났을 때 커밋과 재시도를 일일이 구현해야 합니다. 서비스마다 코드가 제각각이 되고 실수하기도 쉽기 때문에, Spring Kafka가 이를 표준 리스너 구조로 대신 관리해 줍니다.",
    flow: [
      { title: "기본 설정", desc: "application.yml에 Kafka 서버 주소, 데이터를 JSON/문자로 바꾸는 규칙(직렬화기), 컨슈머 그룹 이름을 적습니다." },
      { title: "메시지 보내기", desc: "KafkaTemplate.send()를 호출해 토픽과 키, 데이터를 보냅니다. 비동기 결과(CompletableFuture)로 성공 여부를 확인할 수 있습니다." },
      { title: "메시지 받기", desc: "메서드 위에 @KafkaListener를 붙이면 Spring이 알아서 백그라운드에서 계속 메시지를 꺼내 메서드를 실행해 줍니다." },
      { title: "여러 스레드로 읽기", desc: "concurrency 설정을 3으로 주면 컨슈머 스레드 3개가 동시에 떠서 파티션을 나누어 빠르게 처리합니다." },
      { title: "실패 시 재시도와 격리", desc: "처리 중 에러가 나면 DefaultErrorHandler가 몇 번 다시 시도해 보고, 끝내 안 되면 실패 전용 토픽(DLT, Dead Letter Topic)으로 옮겨 둡니다." },
    ],
    flowNote: "@RetryableTopic 애너테이션을 쓰면 -retry-0, -retry-1 같은 재시도용 토픽을 자동으로 만들어 줍니다. 실패한 메시지가 뒤따라오는 정상 메시지의 처리를 가로막지 않고 비켜서 재시도하게 할 때 유용합니다.",
    concepts: [
      { term: "KafkaTemplate", desc: "Spring에서 Kafka로 메시지를 발행할 때 쓰는 핵심 클래스입니다. RestTemplate이나 JdbcTemplate처럼 쓰기 편하게 만들어져 있습니다." },
      { term: "@KafkaListener", desc: "특정 토픽의 메시지를 받아 처리할 메서드에 붙이는 애너테이션입니다. 메시지 본문뿐 아니라 파티션 번호나 오프셋 같은 정보도 함께 받을 수 있습니다." },
      { term: "DefaultErrorHandler", desc: "리스너 메서드에서 예외가 터졌을 때 잠시 기다렸다가 다시 시도하고, 그래도 안 되면 실패 토픽(DLT)으로 보내는 안전장치입니다." },
      { term: "@RetryableTopic", desc: "실패한 메시지를 별도의 재시도 토픽으로 넘겨 나중에 다시 처리하게 해 주는 논블로킹 재시도 기능입니다." },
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
      "깨진 JSON처럼 변환 자체가 불가능한 메시지가 들어왔을 때 무한 에러 루프에 빠지지 않으려면, 역직렬화기를 ErrorHandlingDeserializer로 한 번 감싸야 합니다.",
      "JsonDeserializer를 쓸 때는 신뢰할 수 있는 패키지 경로(trusted.packages)를 좁게 지정해 악의적인 클래스가 생성되는 보안 위험을 막아야 합니다.",
      "동시성 스레드 수(concurrency)는 토픽의 파티션 수 이하로 맞추는 것이 좋습니다. 파티션보다 스레드가 많아도 남는 스레드는 일할 파티션이 없어 놀게 됩니다.",
      "재시도 동안 뒤에 온 메시지를 멈춰 세우고 순서를 지킬지(DefaultErrorHandler), 실패한 건만 옆으로 빼두고 뒤 메시지부터 먼저 처리할지(@RetryableTopic)는 서비스의 순서 중요도에 따라 고릅니다.",
    ],
    qa: [
      { q: "@RetryableTopic을 사용하면 메시지 순서가 바뀔 수 있나요?", a: "네, 바뀝니다. 에러가 난 메시지는 재시도 토픽으로 빠져서 나중에 다시 실행되고, 같은 키의 다음 메시지가 먼저 처리되어 버립니다. 같은 주문처럼 엄격한 순서가 필요하면 블로킹 방식(DefaultErrorHandler)을 쓰고, 순서보다 전체 막힘 방지가 중요하면 @RetryableTopic을 씁니다." },
      { q: "개발할 때 테스트 코드는 어떻게 작성하나요?", a: "간단한 단위 테스트는 spring-kafka-test의 @EmbeddedKafka로 메모리 안에 미니 Kafka를 띄워 테스트할 수 있고, 실제 운영 환경과 똑같이 검증하고 싶다면 Testcontainers의 KafkaContainer로 실제 Docker Kafka를 띄워 테스트하는 것을 권장합니다." },
    ],
    related: ["오프셋과 커밋", "Dead Letter Queue와 재시도", "Spring AMQP 연동"],
  },

  "순서 보장 전략": {
    summary: "Kafka는 같은 파티션 안에서만 순서를 지켜 줍니다. 따라서 순서를 지켜야 하는 기준(예: 주문 ID)을 메시지 키로 정해 같은 파티션에 넣고, 보내는 쪽과 받는 쪽 모두에서 순서가 꼬이지 않게 설정한 뒤, 마지막으로 버전 번호 등으로 한 번 더 확인해야 안전합니다.",
    level: "심화",
    tags: ["Kafka", "순서", "설계"],
    updated: "2026-12-10",
    analogy: "은행에서 한 사람의 입출금 거래는 반드시 지정된 한 창구에서만 순서대로 처리해야 잔액이 맞습니다. 창구를 여러 개 열더라도 \"같은 계좌번호는 무조건 같은 창구로\"라는 규칙만 지키면 전체 은행 속도는 높이면서도 각 계좌의 거래 순서는 완벽히 지킬 수 있습니다.",
    why: "\"주문 생성 → 결제 완료 → 결제 취소\" 순서로 일어났는데 컨슈머가 \"결제 취소\"를 먼저 처리하고 나중에 \"결제 완료\"를 덮어써 버리면, 취소된 주문이 결제 완료로 잘못 남게 됩니다. 그렇다고 전체 순서를 맞추자고 파티션을 1개만 두면 처리 속도가 너무 느려집니다. 따라서 \"어느 단위까지 순서가 필요한지\" 좁혀서 설계하는 전략이 필요합니다.",
    flow: [
      { title: "순서 기준 정하기", desc: "토픽 전체의 순서가 아니라 \"같은 주문\", \"같은 회원\"처럼 실제로 순서가 중요한 최소 단위를 정합니다." },
      { title: "키로 묶기", desc: "그 단위의 ID(예: orderId)를 메시지 키로 넣어서 같은 대상의 메시지는 항상 같은 파티션에 모이게 합니다." },
      { title: "보내는 쪽 잠그기", desc: "프로듀서에서 중복 방지(멱등성)를 켜서, 네트워크 재시도를 하다가 앞뒤 메시지 순서가 뒤집히는 일을 막습니다." },
      { title: "받는 쪽 순서 유지", desc: "컨슈머가 파티션 하나를 한 스레드로 순서대로 처리하거나, 여러 스레드로 나눌 때도 같은 키는 같은 스레드가 맡게 합니다." },
      { title: "버전·상태로 방어", desc: "혹시라도 오래된 메시지가 늦게 도착할 경우를 대비해, 이벤트마다 버전 번호를 매겨 현재 버전보다 옛날 메시지는 무시합니다." },
    ],
    flowNote: "컨슈머의 동시 처리 개수를 파티션 수보다 더 크게 늘리면서도 키별 순서를 지키고 싶다면, 키 단위로 작업을 분배해 주는 Confluent Parallel Consumer 같은 도구를 도입하는 방법도 있습니다.",
    concepts: [
      { term: "파티션 단위 순서", desc: "Kafka가 기본적으로 보장하는 순서 범위입니다. 같은 파티션에 들어간 순서대로만 읽힙니다." },
      { term: "키 기반 병렬 처리", desc: "메시지를 여러 스레드로 나누어 빠르게 처리하되, 같은 키(주문 ID 등)를 가진 메시지는 반드시 같은 스레드로 보내 순서를 지키는 기법입니다." },
      { term: "이벤트 버전 (Event Version)", desc: "데이터가 바뀔 때마다 1씩 올리는 순번입니다. 현재 DB에 저장된 버전보다 낮은 번호의 이벤트가 늦게 오면 버립니다." },
      { term: "상태 머신 검증", desc: "\"결제 완료 → 배송 중\"은 허용하지만 \"취소 완료 → 결제 완료\"처럼 말이 안 되는 상태 변경은 에러로 막는 방어 로직입니다." },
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
      "모든 메시지의 전체 순서를 맞추려 하지 말고, 같은 주문·같은 계좌처럼 꼭 필요한 단위(엔티티)의 순서만 맞추도록 설계하세요.",
      "그 단위의 ID를 메시지 키로 지정하고, 프로듀서의 중복 방지(enable.idempotence)를 반드시 켜야 합니다.",
      "컨슈머가 메시지를 받자마자 무작정 비동기 스레드 풀로 던져 버리면 파티션에서 순서대로 읽었어도 처리 순서가 깨집니다.",
      "재처리나 파티션 증설 등으로 순서가 살짝 어긋날 가능성에 대비해, DB를 업데이트할 때 버전 번호 비교와 상태 검증을 함께 넣으면 훨씬 단단해집니다.",
    ],
    qa: [
      { q: "논블로킹 재시도(@RetryableTopic)를 쓰면 같은 키의 순서도 깨지나요?", a: "네, 깨집니다. 실패한 메시지가 재시도 토픽으로 빠진 사이, 같은 주문 ID를 가진 다음 메시지가 정상 처리되어 먼저 반영될 수 있습니다. 순서가 생명인 데이터라면 블로킹 재시도를 쓰거나, 실패한 키의 후속 메시지를 함께 보류해야 합니다." },
      { q: "마음 편하게 파티션을 1개만 만들면 순서 문제가 다 해결되지 않나요?", a: "순서는 완벽히 지켜지지만, 컨슈머 서버를 10대 띄워도 오직 1대만 일할 수 있어 처리 속도가 1대 속도로 묶이고 장애 시 대응도 어렵습니다. 금융 원장처럼 전체 순서가 절대적으로 필요한 예외가 아니라면 피해야 합니다." },
    ],
    related: ["메시지 키와 파티셔너", "컨슈머 그룹과 리밸런싱", "멱등성"],
  },

  "컨슈머 랙 모니터링": {
    summary: "컨슈머 랙(Consumer Lag)은 파티션에 새로 쌓인 메시지 끝번호와 컨슈머가 지금까지 처리 완료한 번호의 차이, 즉 \"아직 처리 못 하고 밀려 있는 메시지 개수\"를 뜻합니다. 랙이 계속 커진다면 읽는 속도가 들어오는 속도를 못 따라가고 있다는 신호이므로 운영 시 가장 먼저 확인하는 지표입니다.",
    level: "중급",
    tags: ["Kafka", "모니터링", "운영"],
    updated: "2026-12-10",
    analogy: "식당 주방에 꽂혀 있는 \"아직 못 만든 주문서 수\"와 같습니다. 점심시간에 주문서가 잠깐 10장 쌓였다가 금방 줄어드는 건 정상이지만, 주문서가 100장, 200장 끝없이 쌓이기만 한다면 요리사(컨슈머)를 더 부르거나 요리 과정을 줄여야 합니다.",
    why: "컨슈머 서버가 죽지 않고 멀쩡히 살아 있어도, DB가 느려지거나 트래픽이 몰리면 처리가 밀려 랙이 쌓입니다. 에러 로그가 한 줄도 안 남는데 알림톡이 몇 시간 뒤에 도착하는 장애는 대부분 이 랙 때문입니다. 평소에 랙을 그래프로 보고 알람을 걸어 두어야 사용자가 불편을 겪기 전에 대처할 수 있습니다.",
    flow: [
      { title: "지표 수집", desc: "Kafka 명령어 도구나 kafka-exporter, 컨슈머 자체 지표로 파티션별 밀린 개수(랙)를 수집합니다." },
      { title: "그래프로 보기", desc: "Prometheus와 Grafana 같은 대시보드에 그룹별·파티션별 랙 변화를 실시간 그래프로 띄워 둡니다." },
      { title: "알람 설정", desc: "\"밀린 메시지가 1만 건 넘은 상태가 10분 이상 계속될 때\"처럼 위험 기준을 정해 슬랙 등으로 알람을 보냅니다." },
      { title: "원인 찾기", desc: "특정 파티션 1개만 밀렸다면 특정 키에 몰린 것(핫 파티션)이고, 전체가 다 밀렸다면 컨슈머 처리 속도가 부족하거나 리밸런싱이 반복되는 중입니다." },
      { title: "해결하기", desc: "컨슈머 서버 대수를 늘리거나(파티션 수 한도 내), 느린 DB 쿼리를 고치고, 한 번에 묶어서 처리하도록 개선합니다." },
    ],
    flowNote: "단순히 \"몇 건 밀렸다\"는 개수보다 \"몇 분 치가 밀렸다\"는 시간으로 보는 것이 훨씬 정확합니다. 1만 건이 어떤 토픽에서는 1초 분량이고, 다른 토픽에서는 1시간 분량일 수 있기 때문입니다.",
    concepts: [
      { term: "Log End Offset (LEO)", desc: "파티션에 가장 마지막으로 들어온 메시지 바로 다음 번호입니다." },
      { term: "Committed Offset", desc: "컨슈머 그룹이 \"여기까지 처리 끝\" 하고 기록해 둔 번호입니다." },
      { term: "Lag (랙)", desc: "Log End Offset에서 Committed Offset을 뺀 값, 즉 아직 처리되지 않고 대기 중인 메시지 수입니다." },
      { term: "KEDA", desc: "Kubernetes 환경에서 Kafka 랙 수치를 보고 자동으로 컨슈머 서버(Pod) 개수를 늘렸다가 줄여 주는 자동 확장 도구입니다." },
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
      "랙 숫자 그 자체보다 \"시간이 지날수록 랙이 계속 커지는 추세인지, 아니면 금방 0으로 돌아오는지\"가 중요합니다.",
      "파티션 여러 개 중 특정 파티션 한두 개만 랙이 크다면 키 설계 문제(핫 파티션)를, 모든 파티션이 같이 커진다면 전체 처리 성능 부족을 의심합니다.",
      "컨슈머 서버를 늘려도 토픽의 파티션 수까지만 효과가 있습니다. 서버가 이미 파티션 수만큼 있다면 파티션을 늘리거나 처리 코드를 빠르게 고쳐야 합니다.",
      "KEDA 같은 도구를 붙이면 이벤트가 몰리는 시간대에만 컨슈머 서버를 자동으로 늘려 비용과 지연을 모두 잡을 수 있습니다.",
    ],
    qa: [
      { q: "평소 0이던 랙이 갑자기 수십만 건으로 치솟았어요. 무엇부터 봐야 하나요?", a: "주로 세 가지 원인 중 하나입니다. ① 메시지를 보내는 쪽 트래픽이 갑자기 폭증했거나, ② 컨슈머가 부르는 DB·외부 API가 느려졌거나, ③ 리밸런싱이 계속 일어나 처리가 멈춘 경우입니다. 발행량 그래프, 처리 시간, 리밸런싱 로그를 같은 시간대로 나란히 놓고 비교하면 바로 원인이 보입니다." },
      { q: "랙이 너무 오래 밀려서 메시지 보관 기간(retention)을 넘겨 버리면 어떻게 되나요?", a: "컨슈머가 아직 읽기도 전에 오래된 메시지가 디스크에서 삭제되어 영영 데이터를 잃게 됩니다. 이때 컨슈머는 \"찾는 번호가 지워졌다(OffsetOutOfRange)\"는 에러를 만나고 auto.offset.reset 설정대로 건너뛰게 되므로, 랙 알람 기준은 보관 기간보다 훨씬 짧게 잡아야 합니다." },
    ],
    related: ["컨슈머 그룹과 리밸런싱", "백프레셔", "메트릭", "HPA 오토스케일링"],
  },

  "RabbitMQ vs Kafka": {
    summary: "RabbitMQ는 중간 우체국처럼 메시지를 받아 알맞은 곳으로 배달하고, 상대가 받으면 바로 지우는 전통적인 메시지 브로커입니다. 반면 Kafka는 모든 이벤트를 기록 보관소에 차곡차곡 저장해 두고 여러 서비스가 각자 원하는 시점부터 꺼내 읽는 분산 이벤트 플랫폼입니다.",
    level: "중급",
    tags: ["Kafka", "RabbitMQ", "비교", "면접"],
    updated: "2026-12-10",
    analogy: "RabbitMQ는 \"우체국 택배\"입니다. 보낸 주소와 규칙을 보고 알맞은 집(큐)으로 정확히 배달해 주며, 수취인이 받으면 배송은 끝납니다. Kafka는 \"신문사 도서관\"입니다. 발행된 모든 신문을 날짜순으로 며칠간 보관해 두고, 구독자들은 각자 자신이 어디까지 읽었는지 기억했다가 다음 호를 찾아 읽으며 지나간 신문도 다시 볼 수 있습니다.",
    why: "둘 다 흔히 \"메시지 큐\"라고 부르지만 만들어진 목적과 구조가 완전히 다릅니다. 이메일 몇 천 통 보내는 단순 작업 큐에 Kafka를 도입하면 운영 부담이 너무 크고, 반대로 하루 수억 건씩 쏟아지는 클릭 로그나 여러 팀이 재처리해야 하는 주문 이벤트에 RabbitMQ를 쓰면 용량과 보관 기능의 한계에 부딪힙니다.",
    flow: [
      { title: "전달 방식", desc: "RabbitMQ는 브로커가 컨슈머에게 직접 밀어 주고(Push), Kafka는 컨슈머가 원할 때 직접 끌어옵니다(Pull)." },
      { title: "메시지 보관", desc: "RabbitMQ는 처리 완료(Ack)를 받으면 큐에서 지우지만, Kafka는 설정된 기간 동안 지우지 않고 남겨 여러 팀이 몇 번이고 다시 읽을 수 있습니다." },
      { title: "라우팅 기능", desc: "RabbitMQ는 Exchange 규칙으로 조건에 따라 정교하게 분류해 보내지만, Kafka는 토픽과 키로 단순하게 나눕니다." },
      { title: "처리량과 확장", desc: "RabbitMQ는 초당 수만 건 수준에 강하고, Kafka는 파티션 수평 확장을 통해 초당 수십만~수백만 건의 대용량 스트림을 거뜬히 처리합니다." },
      { title: "순서와 용도", desc: "RabbitMQ는 작업 분배, 우선순위 처리, 지연 발송에 강하고, Kafka는 이벤트 기반 아키텍처, 대용량 로그 수집, 재처리에 강합니다." },
    ],
    flowNote: "최근에는 두 도구의 경계도 조금씩 가까워지고 있습니다. RabbitMQ는 로그형 보관이 되는 Streams 기능을 추가했고, Kafka 4.x에서는 파티션 수보다 많은 컨슈머가 작업 큐처럼 나눠 처리할 수 있는 Share Group 기능을 도입하고 있습니다.",
    concepts: [
      { term: "Smart Broker / Dumb Consumer", desc: "RabbitMQ의 철학입니다. 브로커가 어디로 보낼지 라우팅하고 누가 받았는지 상태까지 똑똑하게 다 관리합니다." },
      { term: "Dumb Broker / Smart Consumer", desc: "Kafka의 철학입니다. 브로커는 데이터를 빠르게 쓰고 읽히는 일에만 집중하고, 어디까지 읽었는지는 컨슈머가 각자 오프셋으로 관리합니다." },
      { term: "재처리 (Replay)", desc: "이미 처리했던 과거 메시지를 오프셋만 되돌려 다시 처음부터 읽어 내는 Kafka만의 핵심 강점입니다." },
      { term: "Share Group", desc: "Kafka 4.x에 도입된 큐 모델 기능으로, 파티션 개수 제한 없이 여러 컨슈머가 메시지 한 건씩 나누어 작업 큐처럼 처리할 수 있게 해 줍니다." },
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
      "RabbitMQ는 \"일감 분배와 유연한 라우팅\"이 핵심이고, Kafka는 \"대용량 이벤트 저장과 여러 곳에서의 재사용·재처리\"가 핵심입니다.",
      "하나의 주문 이벤트를 포인트·정산·통계 팀이 각자 독립적으로 써야 하거나 과거 데이터를 다시 돌려야 한다면 Kafka가 맞습니다.",
      "이메일 발송이나 이미지 변환처럼 한 번 처리하고 끝나는 작업 큐이면서 메시지 우선순위나 지연 발송이 필요하다면 RabbitMQ가 훨씬 간편합니다.",
      "실무에서는 둘 중 하나만 고집하지 않고, 도메인 이벤트 전파에는 Kafka를, 내부 비동기 작업 큐에는 RabbitMQ(또는 SQS)를 함께 쓰기도 합니다.",
    ],
    qa: [
      { q: "면접에서 \"왜 RabbitMQ 대신 Kafka를 선택했나요?\"라고 물으면 어떻게 답하나요?", a: "\"트래픽이 커서요\"라고 막연하게 답하기보다 요구사항에 맞춰 설명하세요. 예를 들어 \"주문 완료 이벤트를 포인트, 정산, 알림 세 서비스가 각자 다른 속도로 소비해야 했고, 장애 복구 시 과거 시점부터 데이터를 재처리해야 했기 때문에 보관과 오프셋 리셋이 가능한 Kafka를 선택했습니다\"라고 말하면 명확합니다." },
      { q: "Redis Streams나 AWS SQS 같은 대안과 비교하면 어떤가요?", a: "Redis Streams는 가볍고 빠르지만 메모리(RAM) 기반이라 대용량 데이터를 며칠씩 보관하기엔 비용이 큽니다. AWS SQS는 서버 관리가 필요 없는 완전 관리형이라 편리하지만 과거 데이터 재처리나 엄격한 순서·초고성능 스트리밍에는 제약이 있습니다. 데이터 양과 팀의 운영 여력에 따라 선택합니다." },
    ],
    related: ["RabbitMQ 구조와 동작", "Kafka 구조와 동작", "큐 vs Pub/Sub"],
  },

  "Kafka Connect와 Streams": {
    summary: "Kafka Connect는 DB나 S3 같은 외부 시스템과 Kafka 사이의 데이터를 복잡한 코드 없이 설정만으로 자동으로 옮겨 주는 연결 도구입니다. Kafka Streams는 토픽에 들어오는 데이터를 실시간으로 걸러 내거나 합산해 새로운 토픽으로 내보내는 Java용 데이터 가공 라이브러리입니다.",
    level: "심화",
    tags: ["Kafka", "Kafka Connect", "Kafka Streams", "CDC"],
    updated: "2026-12-10",
    analogy: "Kafka Connect는 상하수도 \"배관\"입니다. 정수장(DB)에서 물탱크(Kafka)로, 다시 물탱크에서 각 가정(검색엔진, 파일 저장소)으로 물을 실어 나릅니다. 반면 Kafka Streams는 중간에 끼우는 \"정수 필터\"로, 흘러가는 물을 실시간으로 걸러 내고 섞어서 새로운 물줄기로 내보냅니다.",
    why: "DB에서 바뀐 데이터를 Kafka로 보내거나 Kafka 데이터를 S3에 저장하는 프로그램을 매번 직접 짜면, 서버가 꺼졌을 때 어디까지 옮겼는지 기억하고 복구하는 코드를 매번 새로 만들어야 합니다. 또 \"최근 5분간 상품별 매출 합계\" 같은 실시간 집계도 직접 구현하면 까다롭습니다. Connect와 Streams는 이 반복 작업을 검증된 도구로 깔끔하게 해결해 줍니다.",
    flow: [
      { title: "데이터 가져오기 (Source Connector)", desc: "Debezium 같은 Source 커넥터가 DB의 변경 로그(binlog)를 감시하다가 데이터가 바뀌면 바로 Kafka 토픽으로 보냅니다." },
      { title: "실시간 가공 (Streams)", desc: "Kafka Streams 앱이 토픽을 읽어 필요한 이벤트만 걸러 내거나 시간 단위(예: 5분)로 합산합니다." },
      { title: "결과 저장 및 복구", desc: "계산 결과는 새 토픽에 내보내고, 중간 계산 상태는 내부 저장소(RocksDB)와 복구용 토픽에 안전하게 저장합니다." },
      { title: "외부로 내보내기 (Sink Connector)", desc: "Sink 커넥터가 완성된 토픽의 데이터를 Elasticsearch(검색엔진)나 S3(저장소) 같은 외부 시스템으로 자동으로 적재합니다." },
    ],
    flowNote: "Kafka Connect는 별도의 Connect 서버를 띄워 설정 JSON만 넘겨주면 알아서 돌아갑니다. 반면 Kafka Streams는 별도 클러스터를 만들 필요 없이 기존 Spring Boot 애플리케이션에 라이브러리로 붙여서 실행하면 됩니다.",
    concepts: [
      { term: "Source / Sink 커넥터", desc: "외부 시스템에서 Kafka로 데이터를 끌어오는 것이 Source, Kafka에서 외부 시스템으로 내보내는 것이 Sink 커넥터입니다." },
      { term: "Debezium", desc: "DB에 쿼리를 날려 긁어 오지 않고, DB 내부의 변경 기록(트랜잭션 로그)을 읽어 실시간 이벤트로 바꾸어 주는 대표적인 CDC(변경 데이터 캡처) 도구입니다." },
      { term: "KStream / KTable", desc: "KStream은 끊임없이 흘러오는 모든 이벤트 줄기(예: 결제 내역 전체)이고, KTable은 키별 최신 상태만 덮어써서 유지하는 표(예: 회원별 현재 포인트)입니다." },
      { term: "윈도우 집계 (Windowing)", desc: "\"최근 5분간\", \"매 정각마다 1시간씩\"처럼 시간 구간(창문)을 나누어 데이터를 합산하거나 통계를 내는 기능입니다." },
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
      "외부 시스템(DB, S3 등)과 데이터를 주고받을 때는 직접 컨슈머·프로듀서를 짜기 전에 먼저 Kafka Connect에 검증된 커넥터가 있는지 찾아보는 것이 좋습니다.",
      "Debezium CDC와 Outbox 테이블 패턴을 함께 쓰면, DB를 직접 주기적으로 조회(폴링)하지 않고도 안전하게 이벤트를 발행할 수 있습니다.",
      "Kafka Streams는 중간 계산 상태를 RocksDB와 Kafka 토픽에 백업하므로, 앱 서버가 죽었다 살아나도 직전 계산 상태를 그대로 복원해 이어서 집계합니다.",
      "여러 데이터 소스를 합치거나 복잡한 SQL 기반의 초대규모 스트림 분석이 필요하다면 Apache Flink 같은 전용 엔진을 고려합니다.",
    ],
    qa: [
      { q: "Kafka Streams와 Apache Flink 중 무엇을 써야 하나요?", a: "데이터가 이미 Kafka 토픽 안에 있고 Java/Spring 서비스에 가볍게 붙여 실시간 필터링이나 집계를 하고 싶다면 별도 클러스터가 필요 없는 Kafka Streams가 훨씬 간단합니다. 반대로 여러 종류의 소스를 섞거나 아주 큰 규모의 복잡한 시간 처리·SQL 분석이 필요하다면 Flink가 더 강력합니다." },
      { q: "Connect 커넥터가 중간에 멈추면 그사이 변경된 DB 데이터는 사라지나요?", a: "Debezium 같은 Source 커넥터는 자신이 DB 변경 로그를 어디까지 읽었는지 Kafka 내부 토픽에 계속 저장해 둡니다. 따라서 잠깐 멈췄다 켜져도 그 위치부터 이어서 읽습니다. 다만 DB가 옛날 변경 로그(binlog)를 지워 버릴 만큼 아주 오래 꺼져 있었다면 처음부터 다시 전체 데이터를 스냅샷 떠야 하므로 커넥터 상태를 꼭 모니터링해야 합니다." },
    ],
    related: ["Outbox 패턴", "대용량 배치 처리", "Elasticsearch 기초"],
  },
};
