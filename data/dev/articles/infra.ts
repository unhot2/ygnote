import type { Article } from "../types";
import { INFRA_INTERVIEW_ARTICLES } from "./infra-interview";
import { INFRA_NETWORK_ARTICLES } from "./infra-network";
import { INFRA_GIT_LINUX_DB_ARTICLES } from "./infra-git-linux-db";
import { INFRA_DOCKER_K8S_ARTICLES } from "./infra-docker-k8s";
import { INFRA_DISTRIBUTED_ARTICLES } from "./infra-distributed";
import { INFRA_KAFKA_ARTICLES } from "./infra-kafka";
import { INFRA_AWS_ARTICLES } from "./infra-aws";
import { INFRA_OPS_ARTICLES } from "./infra-ops";
import { INFRA_DESIGN_ARTICLES } from "./infra-design";

export const INFRA_ARTICLES: Record<string, Article> = {
  ...INFRA_INTERVIEW_ARTICLES,
  ...INFRA_NETWORK_ARTICLES,
  ...INFRA_GIT_LINUX_DB_ARTICLES,
  ...INFRA_DOCKER_K8S_ARTICLES,
  ...INFRA_DISTRIBUTED_ARTICLES,
  ...INFRA_KAFKA_ARTICLES,
  ...INFRA_AWS_ARTICLES,
  ...INFRA_OPS_ARTICLES,
  ...INFRA_DESIGN_ARTICLES,
  "멀티스테이지 빌드": {
    summary: "빌드 단계와 실행 단계를 나눈 Dockerfile로, 최종 이미지에는 실행에 필요한 결과물만 남긴다.",
    level: "중급",
    tags: ["Docker", "배포"],
    updated: "2026-12-09",
    analogy:
      "공장에서 조립 도구는 공장에 남겨 두고 완성품만 상자에 담아 배송하는 것과 같다. 상자(이미지)가 작아지고, 도구를 잃어버릴 위험(보안 노출)도 없다.",
    why: "JDK, 빌드 도구, 소스 코드가 운영 이미지에 남으면 이미지가 커지고 공격 표면이 넓어진다. 단계를 나누면 작고 안전한 이미지를 같은 Dockerfile 하나로 만든다.",
    flow: [
      { title: "의존성 받기", desc: "build.gradle만 먼저 복사해 의존성을 받는다. 이 레이어는 캐시된다." },
      { title: "소스 빌드", desc: "소스를 복사하고 jar를 만든다. 소스만 바뀌면 여기부터 다시 한다." },
      { title: "실행 베이스", desc: "JDK 없이 JRE만 있는 가벼운 이미지에서 새로 시작한다." },
      { title: "결과물만 복사", desc: "COPY --from=build로 jar 하나만 가져와 실행한다." },
    ],
    flowNote: "앞의 두 단계(build)는 최종 이미지에 포함되지 않는다. 최종 이미지에는 JRE와 jar만 남는다.",
    concepts: [
      { term: "FROM ... AS", desc: "단계마다 이름을 붙인다. 각 단계는 독립된 이미지처럼 빌드된다." },
      { term: "COPY --from", desc: "앞 단계의 결과물(jar, dist)만 다음 단계로 가져온다." },
      { term: "레이어 캐시", desc: "의존성 파일을 먼저 복사하면 소스만 바뀐 빌드에서 의존성 설치를 건너뛴다." },
    ],
    code: [
      {
        file: "Dockerfile",
        lang: "Docker",
        code: `# 1단계: 빌드
FROM gradle:8-jdk21 AS build
WORKDIR /app
COPY build.gradle settings.gradle ./
RUN gradle dependencies --no-daemon   # 의존성 캐시 레이어
COPY src ./src
RUN gradle bootJar --no-daemon

# 2단계: 실행
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/build/libs/*.jar app.jar
USER 1000
ENTRYPOINT ["java", "-jar", "app.jar"]`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `docker build -t order-api .            # 이미지 빌드
docker images order-api                 # 크기 확인
docker run -p 8080:8080 order-api       # 호스트 8080 → 컨테이너 8080`,
      },
    ],
    points: [
      "실행 단계에는 JDK 대신 JRE나 distroless 이미지를 쓴다.",
      ".dockerignore로 .git, build, node_modules 폴더를 빌드 컨텍스트에서 뺀다.",
      "컨테이너는 root가 아닌 사용자로 실행한다.",
    ],
    qa: [
      {
        q: "이미지 레이어 캐시는 언제 무효화되나요?",
        a: "해당 명령이나 복사하는 파일이 바뀌면 그 레이어와 이후 레이어가 모두 다시 빌드됩니다. 그래서 자주 바뀌는 소스는 뒤쪽에 복사합니다.",
      },
      {
        q: "CMD와 ENTRYPOINT의 차이는?",
        a: "ENTRYPOINT는 항상 실행되는 명령이고, CMD는 기본 인자라서 docker run 뒤에 준 인자로 덮어쓸 수 있습니다.",
      },
    ],
    related: ["이미지와 레이어", "Dockerfile 작성", "Compose로 개발 환경 구성"],
  },

  "Compose로 개발 환경 구성": {
    summary: "docker-compose.yml 하나로 앱이 쓰는 MySQL, Redis, RabbitMQ, Kafka를 한 번에 띄우고 끈다.",
    level: "기초",
    tags: ["Docker", "Compose", "개발 환경"],
    updated: "2026-12-09",
    analogy:
      "이사할 때 가구 배치도를 한 장 그려 두는 것과 같다. 배치도(compose 파일)만 있으면 어느 집(PC)에서든 똑같이 차려진다.",
    why: "새 팀원이 들어오거나 PC를 바꿀 때 DB 설치, 버전 맞추기, 포트 설정에 반나절을 쓰지 않아도 된다. 메시지 큐처럼 설치가 번거로운 미들웨어도 한 줄로 띄워서 로컬에서 바로 실험하고, 통합 테스트와 장애 재현도 같은 구성으로 할 수 있다.",
    flow: [
      { title: "compose 파일 작성", desc: "서비스마다 이미지, 포트, 환경 변수, 볼륨을 적는다." },
      { title: "docker compose up", desc: "전용 네트워크를 만들고 서비스 컨테이너를 차례로 띄운다." },
      { title: "이름으로 접속", desc: "같은 네트워크 안에서는 mysql:3306처럼 서비스 이름이 곧 주소다." },
      { title: "down과 볼륨", desc: "컨테이너를 지워도 볼륨에 저장된 DB 데이터는 남는다." },
    ],
    flowNote:
      "depends_on에 condition: service_healthy를 걸면 DB가 실제로 요청을 받을 수 있을 때까지 앱 시작을 기다린다. 컨테이너가 켜진 것과 준비된 것은 다르다.",
    concepts: [
      { term: "서비스 이름", desc: "Compose가 만든 네트워크 안에서 서비스 이름이 DNS 이름이 된다. localhost가 아니라 mysql로 접속한다." },
      { term: "볼륨", desc: "컨테이너 밖에 데이터를 저장하는 공간. 컨테이너를 다시 만들어도 데이터가 유지된다." },
      { term: "헬스체크", desc: "컨테이너 안에서 주기적으로 실행하는 확인 명령. 성공해야 healthy 상태가 된다." },
    ],
    code: [
      {
        file: "docker-compose.yml",
        lang: "YAML",
        code: `services:
  mysql:
    image: mysql:8.4
    environment:
      MYSQL_ROOT_PASSWORD: root
      MYSQL_DATABASE: app
    ports: ["3306:3306"]
    volumes: [mysql-data:/var/lib/mysql]   # 데이터는 볼륨에 보관
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost"]
      interval: 5s
      retries: 10

  redis:
    image: redis:7
    ports: ["6379:6379"]

  rabbitmq:
    image: rabbitmq:3-management          # 15672 포트로 관리 화면 제공
    ports: ["5672:5672", "15672:15672"]

  kafka:
    image: apache/kafka:3.9.0             # ZooKeeper 없는 KRaft 단일 노드
    ports: ["9092:9092"]

  app:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_DATASOURCE_URL: jdbc:mysql://mysql:3306/app   # 주소 = 서비스 이름
      SPRING_RABBITMQ_HOST: rabbitmq
    depends_on:
      mysql:
        condition: service_healthy        # MySQL 준비가 끝나면 시작

volumes:
  mysql-data:`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `docker compose up -d          # 백그라운드로 전부 실행
docker compose ps             # 상태와 헬스체크 결과 확인
docker compose logs -f app    # 앱 로그 따라 보기
docker compose down           # 컨테이너·네트워크 삭제 (볼륨은 유지)
docker compose down -v        # 볼륨까지 삭제 (DB 초기화)`,
      },
    ],
    points: [
      "비밀번호 같은 값은 compose 파일에 직접 쓰지 말고 .env 파일로 빼고, .env는 Git에 올리지 않는다.",
      "컨테이너 안의 앱이 Kafka에 붙으려면 Kafka의 advertised.listeners를 서비스 이름(kafka:9092)으로 따로 열어 줘야 한다. 위 예시는 호스트 PC의 앱이 localhost:9092로 붙는 구성이다.",
      "이미지 태그는 latest 대신 버전을 고정해 팀원마다 다른 버전이 뜨는 일을 막는다.",
    ],
    qa: [
      {
        q: "컨테이너 안에서 localhost로 DB에 접속하면 왜 안 되나요?",
        a: "컨테이너마다 네트워크가 분리돼 있어서 localhost는 그 컨테이너 자기 자신을 가리킵니다. 같은 Compose 네트워크의 다른 컨테이너는 서비스 이름으로 접속합니다.",
      },
      {
        q: "depends_on만 쓰면 DB 준비를 기다려 주나요?",
        a: "기본 depends_on은 컨테이너가 시작된 순서만 맞춥니다. DB 프로세스가 요청을 받을 준비가 됐는지는 healthcheck와 condition: service_healthy를 함께 써야 보장됩니다.",
      },
    ],
    related: ["멀티스테이지 빌드", "볼륨과 바인드 마운트", "헬스체크와 리소스 제한"],
  },

  "RabbitMQ 구조와 동작": {
    summary: "RabbitMQ는 Producer가 보낸 메시지를 Exchange가 규칙에 따라 Queue로 나눠 담고, Consumer가 꺼내 처리하는 메시지 브로커다.",
    level: "중급",
    tags: ["메시지 큐", "비동기", "대용량"],
    updated: "2026-12-09",
    analogy:
      "우체국에 비유하면 Producer는 편지를 부치는 사람, Exchange는 주소를 보고 분류하는 직원, Queue는 집집마다 있는 우편함, Consumer는 우편함에서 편지를 꺼내 읽는 사람이다. 보내는 사람은 받는 사람이 집에 있는지 몰라도 편지를 맡기고 바로 돌아간다.",
    why: "주문 완료 뒤 메일 발송, 알림, 포인트 적립처럼 시간이 걸리는 일을 API 요청 안에서 다 처리하면 응답이 느려지고, 메일 서버 하나가 죽으면 주문까지 실패한다. 메시지만 큐에 넣고 바로 응답하면 트래픽이 몰려도 큐가 완충 역할을 하고, Consumer 수만 늘려 처리량을 키울 수 있다. 채용 공고의 \"대용량 트래픽 처리\", \"비동기 메시징 경험\"이 대부분 이 구조를 말한다.",
    flow: [
      { title: "Producer", desc: "주문 서비스가 routing key \"order.created\"를 붙여 메시지를 발행한다." },
      { title: "Exchange", desc: "routing key와 바인딩 규칙을 보고 메시지를 보낼 Queue를 정한다." },
      { title: "Queue", desc: "메시지를 순서대로 보관하고, Consumer가 가져갈 때까지 기다린다." },
      { title: "Consumer", desc: "메시지를 꺼내 처리하고 ack를 보낸다. ack를 받아야 Queue에서 지워진다." },
    ],
    flowNote:
      "같은 Queue에 Consumer를 여러 개 붙이면 메시지를 번갈아 나눠 받는다(작업 분배). 주문이 몰리면 Queue에 잠시 쌓였다가 Consumer들이 차례로 소화하므로, 주문 API는 계속 빠르게 응답한다.",
    concepts: [
      { term: "Exchange 종류", desc: "direct는 routing key가 정확히 같을 때, topic은 order.* 같은 패턴으로, fanout은 연결된 모든 Queue에 복사해서 보낸다." },
      { term: "Ack", desc: "Consumer가 \"처리 끝\"을 알리는 신호. ack 전에 Consumer가 죽으면 메시지는 다른 Consumer에게 다시 전달된다." },
      { term: "Prefetch", desc: "Consumer 하나가 ack 없이 미리 받아 둘 수 있는 메시지 수. 작게 잡으면 느린 Consumer에 일이 몰리지 않는다." },
    ],
    code: [
      {
        file: "OrderMessaging.java",
        lang: "Java · Spring AMQP",
        code: `// 1) 설정: Exchange, Queue, 둘을 잇는 Binding
@Configuration
public class RabbitConfig {
    @Bean TopicExchange orderExchange() { return new TopicExchange("order.exchange"); }
    @Bean Queue mailQueue() { return QueueBuilder.durable("order.mail").build(); }

    @Bean Binding mailBinding() {
        // routing key가 "order.created"인 메시지를 order.mail 큐로 보낸다
        return BindingBuilder.bind(mailQueue()).to(orderExchange()).with("order.created");
    }
}

// 2) Producer: 주문을 저장하고 메시지만 보낸 뒤 바로 응답
@Service
@RequiredArgsConstructor
public class OrderService {
    private final OrderRepository orderRepository;
    private final RabbitTemplate rabbitTemplate;

    public void placeOrder(Order order) {
        orderRepository.save(order);
        rabbitTemplate.convertAndSend("order.exchange", "order.created", order.getId());
    }
}

// 3) Consumer: 큐에서 꺼내 처리. 정상 종료면 자동으로 ack
@Component
@RequiredArgsConstructor
public class MailConsumer {
    private final MailSender mailSender;

    @RabbitListener(queues = "order.mail", concurrency = "3-10")  // Consumer 3~10개로 나눠 처리
    public void handle(Long orderId) {
        mailSender.sendOrderMail(orderId);  // 예외가 나면 재시도 후 Dead Letter Queue로
    }
}`,
      },
    ],
    points: [
      "Queue는 durable, 메시지는 persistent로 만들어야 브로커가 재시작돼도 메시지가 남는다.",
      "같은 메시지가 두 번 올 수 있다고 가정하고 Consumer를 멱등하게 만든다. 처리한 orderId를 기록해 두고 중복이면 건너뛴다.",
      "계속 실패하는 메시지는 재시도 횟수를 정해 Dead Letter Queue로 보낸다. 무한 재시도는 큐 전체를 막는다.",
      "DB 저장은 성공했는데 메시지 발행이 실패하면 둘이 어긋난다. 정확성이 중요하면 Outbox 패턴으로 묶는다.",
    ],
    qa: [
      {
        q: "RabbitMQ와 Kafka는 언제 각각 쓰나요?",
        a: "RabbitMQ는 작업을 여러 Consumer에게 나눠 주고 처리되면 지우는 작업 큐, 복잡한 라우팅에 강합니다. Kafka는 메시지를 로그로 오래 보관하고 여러 소비자 그룹이 각자 다시 읽을 수 있어 대용량 이벤트 스트림, 로그 수집, 이벤트 재처리에 맞습니다.",
      },
      {
        q: "메시지 유실은 어떻게 막나요?",
        a: "세 구간을 모두 막아야 합니다. 보내는 쪽은 Publisher Confirm으로 브로커 수신을 확인하고, 브로커는 durable 큐와 persistent 메시지로 디스크에 남기고, 받는 쪽은 처리를 마친 뒤에 ack를 보냅니다.",
      },
    ],
    related: ["Exchange 종류", "Ack와 메시지 유실 방지", "RabbitMQ vs Kafka"],
  },

  "Kafka 구조와 동작": {
    summary: "Kafka는 메시지를 토픽의 파티션에 순서대로 쌓아 두는 분산 로그이고, 컨슈머는 각자 읽은 위치(오프셋)를 기억하며 필요하면 다시 읽을 수 있다.",
    level: "중급",
    tags: ["Kafka", "이벤트 스트리밍", "대용량"],
    updated: "2026-12-09",
    analogy:
      "Kafka는 기록 보관소다. 기사(메시지)는 꺼내 가도 지워지지 않고 들어온 순서대로 철해진다. 부서(컨슈머 그룹)마다 책갈피(오프셋)를 끼워 두고 자기 속도로 읽으며, 여러 부서가 같은 기사를 읽어도 서로 영향이 없다. 편지를 꺼내 가면 우편함이 비는 RabbitMQ와 가장 크게 다른 점이다.",
    why: "주문, 클릭, 결제 이벤트처럼 초당 수만 건씩 쏟아지는 데이터를 정산, 추천, 검색 색인, 로그 분석 같은 여러 서비스가 각자 가져다 써야 할 때 쓴다. 한 번 쓴 이벤트를 여러 팀이 독립적으로 읽고, 버그로 잘못 처리했으면 오프셋을 되돌려 다시 처리할 수 있다. 채용 공고의 \"대용량 이벤트 처리\", \"실시간 데이터 파이프라인\"은 대부분 Kafka를 말한다.",
    flow: [
      { title: "프로듀서", desc: "메시지 키(예: 주문 ID)를 붙여 토픽으로 보낸다. 같은 키는 항상 같은 파티션으로 간다." },
      { title: "파티션", desc: "추가만 되는 로그. 메시지는 번호(오프셋)를 받고, 보관 기간 동안 디스크에 남는다." },
      { title: "복제", desc: "파티션마다 리더와 팔로워 복제본이 여러 브로커에 있어, 브로커 하나가 죽어도 이어서 동작한다." },
      { title: "컨슈머 그룹", desc: "그룹 안의 컨슈머들이 파티션을 나눠 맡아 읽고, 어디까지 읽었는지 오프셋을 커밋한다." },
    ],
    flowNote:
      "파티션 하나는 한 그룹 안에서 컨슈머 하나만 읽는다. 그래서 파티션 수가 병렬 처리의 상한이다. 순서는 파티션 안에서만 보장되므로, 순서가 중요한 데이터는 같은 키로 보내 같은 파티션에 모은다.",
    concepts: [
      { term: "토픽과 파티션", desc: "토픽은 메시지 종류(order-events), 파티션은 토픽을 나눈 로그 조각. 파티션을 여러 브로커에 흩어 처리량을 늘린다." },
      { term: "오프셋", desc: "파티션 안 메시지의 일련번호. 컨슈머 그룹은 \"어디까지 읽었는지\"를 오프셋으로 저장한다." },
      { term: "컨슈머 그룹", desc: "같은 group-id끼리는 메시지를 나눠 받고, 다른 group-id끼리는 같은 메시지를 각자 전부 받는다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML · Spring Kafka",
        code: `spring:
  kafka:
    bootstrap-servers: localhost:9092
    producer:
      acks: all                      # 모든 동기화 복제본에 기록돼야 성공
      properties:
        enable.idempotence: true     # 재시도해도 중복 기록되지 않게
    consumer:
      group-id: settlement           # 같은 그룹끼리 파티션을 나눠 읽는다
      auto-offset-reset: earliest    # 처음 붙는 그룹은 맨 앞부터 읽는다`,
      },
      {
        file: "OrderEvents.java",
        lang: "Java · Spring Kafka",
        code: `// Producer: 주문 ID를 키로 보내면 같은 주문의 이벤트는 같은 파티션에 순서대로 쌓인다
@Service
@RequiredArgsConstructor
public class OrderEventPublisher {
    private final KafkaTemplate<String, String> kafkaTemplate;

    public void publish(Long orderId, String eventJson) {
        kafkaTemplate.send("order-events", String.valueOf(orderId), eventJson);
    }
}

// Consumer: 정산 서비스. 검색·알림 서비스는 다른 groupId로 같은 토픽을 각자 전부 받는다
@Slf4j
@Component
@RequiredArgsConstructor
public class SettlementConsumer {
    private final SettlementService settlementService;

    @KafkaListener(topics = "order-events", groupId = "settlement", concurrency = "3")
    public void consume(ConsumerRecord<String, String> record) {
        log.info("partition={} offset={} key={}", record.partition(), record.offset(), record.key());
        settlementService.apply(record.value());   // 처리가 끝나면 오프셋이 커밋된다
    }
}

// 실행 로그 예시
// partition=1 offset=1520 key=10021
// partition=1 offset=1521 key=10021   ← 같은 주문은 같은 파티션, 오프셋이 이어진다`,
      },
    ],
    points: [
      "파티션 수는 늘릴 수는 있어도 줄일 수 없고, 늘리면 키와 파티션의 짝이 바뀌어 순서가 깨질 수 있다. 처음에 예상 처리량을 보고 넉넉히 정한다.",
      "기본 전달 보장은 최소 한 번(at-least-once)이라 같은 메시지가 다시 올 수 있다. 컨슈머를 멱등하게 만든다.",
      "한 번 poll한 묶음 처리가 max.poll.interval.ms보다 오래 걸리면 컨슈머가 그룹에서 빠지고 리밸런싱이 일어난다. 무거운 처리는 max.poll.records를 줄인다.",
      "컨슈머 랙(쌓였지만 아직 안 읽은 메시지 수)을 모니터링해 처리가 밀리는지 본다.",
    ],
    qa: [
      {
        q: "컨슈머를 파티션 수보다 많이 띄우면 어떻게 되나요?",
        a: "남는 컨슈머는 파티션을 배정받지 못해 놀게 됩니다. 처리량을 늘리려면 파티션 수도 함께 늘려야 합니다.",
      },
      {
        q: "Kafka는 디스크에 저장하는데 어떻게 빠른가요?",
        a: "디스크에 순차적으로 추가만 하고, 메시지를 묶어 보내고 압축하며, OS 페이지 캐시와 zero-copy 전송을 활용합니다. 랜덤 접근이 거의 없어서 디스크를 써도 처리량이 높습니다.",
      },
      {
        q: "Kafka에서 정확히 한 번 처리는 가능한가요?",
        a: "Kafka 안에서 읽고 쓰는 경우는 멱등 프로듀서와 트랜잭션으로 가능합니다. 하지만 DB나 외부 API까지 포함하면 보장이 끝까지 이어지지 않으므로, 실무에서는 최소 한 번 전달에 멱등한 처리를 조합합니다.",
      },
    ],
    related: ["토픽과 파티션", "컨슈머 그룹과 리밸런싱", "RabbitMQ vs Kafka"],
  },
};
