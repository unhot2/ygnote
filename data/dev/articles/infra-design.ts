import type { Article } from "../types";

/** Infra 탭: 시스템 설계 */
export const INFRA_DESIGN_ARTICLES: Record<string, Article> = {
  "수직 vs 수평 확장": {
    summary: "수직 확장(Scale-up)은 서버 한 대의 CPU·메모리를 키우는 것이고, 수평 확장(Scale-out)은 서버 대수를 늘리는 것이다. 수직 확장은 간단하지만 한계와 단일 장애점이 있고, 수평 확장은 무한히 늘릴 수 있지만 상태 공유와 분산 문제를 풀어야 한다.",
    level: "기초",
    tags: ["시스템 설계", "확장성", "면접"],
    updated: "2026-12-10",
    analogy: "식당 손님이 늘었을 때 수직 확장은 요리사 한 명을 더 실력 좋은 셰프로 바꾸는 것이고, 수평 확장은 요리사를 여러 명 더 고용하는 것이다. 셰프의 실력에는 한계가 있지만, 여러 명이면 주문서 공유와 역할 분담이 필요하다.",
    why: "시스템 설계 면접의 첫 질문은 거의 항상 \"사용자가 100배 늘면 어떻게 하나요?\"다. 무조건 서버를 늘린다고 답하면 안 되고, 어느 계층을 어떤 방식으로 늘릴지, 그때 생기는 문제(세션, DB, 일관성)를 어떻게 풀지 설명해야 한다.",
    flow: [
      { title: "현재 병목 확인", desc: "CPU, 메모리, DB, 네트워크 중 무엇이 한계인지 지표로 확인한다." },
      { title: "수직 확장 우선 검토", desc: "작은 규모에서는 인스턴스 크기를 올리는 것이 가장 빠르고 단순하다." },
      { title: "앱 서버 수평 확장", desc: "stateless로 만든 뒤 로드밸런서 뒤에 여러 대를 둔다." },
      { title: "데이터 계층 확장", desc: "캐시 → 읽기 복제본 → 샤딩 순으로 DB 부하를 나눈다." },
      { title: "비동기화", desc: "무거운 작업은 메시지 큐로 빼서 워커를 따로 확장한다." },
    ],
    flowNote: "DB는 수직 확장을 먼저 하고, 한계가 오면 수평 확장(샤딩)을 고려하는 것이 일반적이다. 샤딩은 운영 복잡도가 매우 크기 때문이다.",
    concepts: [
      { term: "Scale-up", desc: "더 큰 장비로 교체. 코드 변경 없음. 비용이 비선형으로 증가하고 상한이 있다." },
      { term: "Scale-out", desc: "장비를 추가. 이론상 무한 확장, 장애 내성 확보. 분산 설계가 필요하다." },
      { term: "SPOF", desc: "Single Point of Failure. 하나가 죽으면 전체가 멈추는 지점." },
      { term: "Stateless", desc: "서버가 요청 간 상태를 들고 있지 않아 어느 서버로 가도 같은 결과를 내는 성질." },
    ],
    code: [
      {
        file: "compare.txt",
        lang: "Text",
        code: `                수직 확장 (Scale-up)        수평 확장 (Scale-out)
──────────────  ──────────────────────────  ──────────────────────────
방법            더 큰 인스턴스로 교체         인스턴스 수 증가
코드 변경       거의 없음                    stateless 설계 필요
한계            장비 최대 사양               거의 없음 (공유 자원이 한계)
장애 내성       단일 장애점                  일부 장애에도 서비스 유지
비용 곡선       고사양일수록 급증             대수에 비례
다운타임        교체 시 재시작 필요           무중단 추가/제거 가능
대표 적용       DB 초기 단계, 캐시 서버       웹/API 서버, 워커`,
      },
      {
        file: "evolution.txt",
        lang: "Text",
        code: `단계 1: 서버 1대 (앱 + DB)
단계 2: 앱 / DB 분리, DB 수직 확장
단계 3: 로드밸런서 + 앱 N대 (세션 → Redis)
단계 4: 캐시(Redis), 정적 파일 → S3 + CDN
단계 5: DB 읽기 복제본, 무거운 작업 → 메시지 큐 + 워커
단계 6: 도메인별 서비스 분리, DB 샤딩`,
      },
    ],
    points: [
      "작은 규모에서는 수직 확장이 가장 비용 효율적인 첫 수다.",
      "수평 확장의 전제는 stateless 앱과 외부화된 상태(세션, 파일, 캐시)다.",
      "앱을 늘리면 병목은 DB로 옮겨간다. 데이터 계층 확장 전략을 함께 말한다.",
      "고가용성 측면에서는 규모가 작아도 최소 2대 이상의 수평 구성이 필요하다.",
    ],
    qa: [
      { q: "면접에서 \"트래픽 10배 증가\"에 어떻게 답하나요?", a: "먼저 현재 병목을 확인하겠다고 말하고, 계층별로 답한다. 앱은 stateless 수평 확장과 오토스케일링, 정적 콘텐츠는 CDN, 읽기는 캐시와 복제본, 쓰기 폭주는 큐로 완충, 최종적으로 DB 샤딩을 검토한다는 순서가 자연스럽다." },
      { q: "수평 확장 시 데이터 일관성은 어떻게 하나요?", a: "앱 서버는 상태가 없으니 문제가 없고, 공유 데이터는 DB·Redis 같은 단일 진실 공급원에 둔다. 동시 수정은 DB 락, 낙관적 락, 분산 락으로 제어하고, 캐시·복제본의 지연은 허용 범위를 정해 설계한다." },
    ],
    related: ["수평 확장", "로드밸런싱", "읽기 복제와 샤딩"],
  },

  로드밸런싱: {
    summary: "로드밸런싱은 들어오는 요청을 여러 서버에 나눠 보내 부하를 분산하고, 죽은 서버를 자동으로 제외해 가용성을 높이는 기술이다. L4(TCP)와 L7(HTTP) 로드밸런서가 있고, 라운드로빈, 최소 연결, 해시 등 알고리즘으로 대상을 고른다.",
    level: "중급",
    tags: ["시스템 설계", "로드밸런서", "네트워크"],
    updated: "2026-12-10",
    analogy: "놀이공원 입구의 안내원이다. 줄이 짧은 매표소로 손님을 안내하고(최소 연결), 고장 난 매표소에는 보내지 않는다(헬스체크). VIP 손님은 늘 같은 창구로 보낼 수도 있다(해시).",
    why: "서버를 여러 대 둬도 요청이 한 대에 몰리면 의미가 없다. 서버 한 대가 죽었는데 계속 요청을 보내면 일부 사용자는 에러를 본다. 로드밸런서가 있어야 수평 확장과 무중단 배포, 장애 격리가 가능하다.",
    flow: [
      { title: "요청 수신", desc: "클라이언트는 로드밸런서의 주소(VIP, DNS)로만 접속한다." },
      { title: "대상 선택", desc: "알고리즘에 따라 건강한 서버 중 하나를 고른다." },
      { title: "전달", desc: "L4는 TCP 연결을 그대로, L7은 HTTP 요청을 해석해 경로·헤더 기준으로 전달한다." },
      { title: "헬스체크", desc: "주기적으로 서버 상태를 확인해 실패한 서버를 풀에서 뺀다." },
      { title: "로드밸런서 이중화", desc: "로드밸런서 자체도 여러 대·여러 AZ로 구성해 SPOF를 없앤다." },
    ],
    flowNote: "로드밸런싱은 여러 계층에 있다. DNS(GeoDNS), 글로벌 엣지(CDN), L4/L7 로드밸런서, 서비스 메시·클라이언트 사이드(Spring Cloud LoadBalancer) 순으로 겹겹이 쓰인다.",
    concepts: [
      { term: "Round Robin", desc: "순서대로 돌아가며 분배. 서버 성능이 같고 요청이 균일할 때 적합." },
      { term: "Least Connections", desc: "현재 연결 수가 가장 적은 서버로. 처리 시간이 들쑥날쑥할 때 유리." },
      { term: "Consistent Hashing", desc: "키 해시로 서버를 고르되, 서버 추가·삭제 시 재배치를 최소화하는 방식. 캐시 서버 분산에 쓰인다." },
      { term: "L4 vs L7", desc: "L4는 IP·포트 기반으로 빠르고, L7은 URL·헤더·쿠키를 보고 세밀하게 라우팅한다." },
    ],
    code: [
      {
        file: "nginx.conf",
        lang: "Config",
        code: `upstream api_servers {
    least_conn;                                   # 최소 연결
    server 10.0.10.11:8080 max_fails=3 fail_timeout=10s;
    server 10.0.10.12:8080 max_fails=3 fail_timeout=10s;
    server 10.0.10.13:8080 weight=2;              # 고사양 서버에 2배
    keepalive 64;
}

server {
    listen 443 ssl;
    server_name api.example.com;

    location /api/ {
        proxy_pass http://api_servers;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_next_upstream error timeout http_502 http_503;
    }
}`,
      },
      {
        file: "consistent-hash.txt",
        lang: "Text",
        code: `일반 해시: server = hash(key) % N
  N=3 → 4 로 바꾸면 키의 약 75%가 다른 서버로 이동 → 캐시 대량 미스

Consistent Hashing: 해시 링 위에 서버와 키를 배치, 시계 방향 첫 서버가 담당
  서버 1대 추가 → 약 1/N 키만 이동
  가상 노드(서버당 100~200개 지점)로 분포를 고르게`,
      },
    ],
    points: [
      "헬스체크는 단순히 포트가 열렸는지가 아니라 앱이 요청을 처리할 수 있는지를 확인한다.",
      "로드밸런서도 SPOF가 될 수 있으므로 이중화한다. 클라우드 LB는 기본적으로 다중 AZ다.",
      "sticky session은 편하지만 부하 불균형과 장애 시 세션 유실을 만든다. 상태는 외부로 뺀다.",
      "캐시·샤드처럼 서버가 데이터를 들고 있으면 consistent hashing으로 재배치를 줄인다.",
    ],
    qa: [
      { q: "L4와 L7 로드밸런서는 언제 쓰나요?", a: "HTTP 경로·호스트 기반 라우팅, TLS 종료, 헤더 조작이 필요하면 L7(ALB, Nginx)을 쓴다. 게임 서버나 DB 프록시처럼 TCP/UDP를 그대로 넘기고 초저지연·고정 IP가 필요하면 L4(NLB)를 쓴다." },
      { q: "로드밸런서 없이 DNS 라운드로빈만 쓰면 안 되나요?", a: "DNS는 클라이언트·리졸버가 결과를 캐시하므로 서버가 죽어도 TTL 동안 계속 그 IP로 요청이 간다. 헬스체크 반영이 느리고 분배도 고르지 않다. 지역 단위 분산에는 쓰지만 서버 단위 분산은 로드밸런서가 맡는다." },
    ],
    related: ["ALB", "프록시와 리버스 프록시(Nginx)", "수직 vs 수평 확장"],
  },

  "MSA vs 모놀리식": {
    summary: "모놀리식은 하나의 애플리케이션에 모든 기능을 담아 함께 배포하는 구조이고, MSA(마이크로서비스 아키텍처)는 도메인별로 독립 배포 가능한 작은 서비스로 나누고 각자 DB를 갖는 구조다. MSA는 독립 배포와 확장성을 얻는 대신 분산 시스템의 복잡성을 떠안는다.",
    level: "중급",
    tags: ["시스템 설계", "MSA", "아키텍처", "면접"],
    updated: "2026-12-10",
    analogy: "모놀리식은 대형 마트다. 한 건물에서 모든 것을 팔아 관리가 단순하지만, 리모델링하려면 마트 전체를 닫아야 한다. MSA는 푸드코트다. 가게마다 따로 문을 열고 닫고 메뉴를 바꿀 수 있지만, 주문·결제·청소를 조율하는 일이 늘어난다.",
    why: "\"MSA가 최신이니까\"로 시작하면 팀 5명이 서비스 20개를 운영하다가 배포·디버깅·트랜잭션 문제에 빠진다. 반대로 개발자 100명이 거대한 모놀리스 하나를 함께 고치면 배포가 막히고 충돌이 잦다. 조직 규모, 도메인 경계, 운영 역량에 맞는 선택이 필요하다.",
    flow: [
      { title: "모놀리식으로 시작", desc: "초기에는 하나의 앱으로 빠르게 개발하되, 패키지·모듈을 도메인별로 나눈다(모듈러 모놀리스)." },
      { title: "경계 식별", desc: "변경 빈도, 확장 요구, 팀 구조가 다른 도메인을 찾는다(DDD의 Bounded Context)." },
      { title: "점진적 분리", desc: "Strangler Fig 패턴으로 기능을 하나씩 새 서비스로 옮기고 게이트웨이에서 라우팅한다." },
      { title: "데이터 분리", desc: "서비스마다 DB를 분리하고, 다른 서비스 데이터는 API나 이벤트로 얻는다." },
      { title: "운영 기반", desc: "CI/CD, 중앙 로깅, 분산 트레이싱, 서비스 디스커버리를 갖춘다." },
    ],
    flowNote: "Spring Modulith처럼 모놀리스 안에서 모듈 경계를 검증하고 이벤트로 통신하는 방식은 MSA로 가기 전 단계로도, 그 자체로도 좋은 선택이다.",
    concepts: [
      { term: "모듈러 모놀리스", desc: "배포 단위는 하나지만 내부 모듈 경계가 명확한 구조." },
      { term: "Database per Service", desc: "서비스마다 자체 DB를 갖고 다른 서비스 DB에 직접 접근하지 않는 원칙." },
      { term: "API Gateway", desc: "외부 요청의 단일 진입점. 라우팅, 인증, Rate Limiting을 담당." },
      { term: "Strangler Fig", desc: "레거시를 한 번에 바꾸지 않고 기능 단위로 새 시스템이 감싸며 대체하는 패턴." },
    ],
    code: [
      {
        file: "compare.txt",
        lang: "Text",
        code: `                모놀리식                      MSA
──────────────  ──────────────────────────  ──────────────────────────────
배포            전체를 함께                  서비스별 독립 배포
확장            전체를 복제                  필요한 서비스만 확장
기술 스택       하나로 통일                   서비스별 선택 가능
트랜잭션        로컬 DB 트랜잭션              Saga, 결과적 일관성
장애 영향       한 기능 장애가 전체 전파 가능  격리 가능 (설계 시)
디버깅          스택트레이스 하나             분산 트레이싱 필요
팀 구조         소규모 팀에 유리               여러 독립 팀에 유리
운영 비용       낮음                          높음 (인프라, 모니터링)`,
      },
      {
        file: "package-structure.txt",
        lang: "Text",
        code: `모듈러 모놀리스 예시 (나중에 분리하기 쉬운 구조)
com.ygnote
├── order/        주문  ─ api, domain, infra  (다른 모듈 내부 접근 금지)
├── payment/      결제
├── inventory/    재고
└── shared/       공통 이벤트 타입

모듈 간 통신: 공개 API(인터페이스) 또는 도메인 이벤트
→ 이벤트를 Kafka로 바꾸면 서비스 분리 시 변경이 최소화된다`,
      },
    ],
    points: [
      "작은 팀과 초기 제품은 모놀리스(모듈러 모놀리스)로 시작하는 것이 대체로 유리하다.",
      "MSA의 핵심 가치는 기술이 아니라 팀이 독립적으로 배포할 수 있게 되는 것이다.",
      "서비스 간 DB 공유는 MSA의 장점을 없앤다. 데이터 소유권을 분명히 한다.",
      "MSA로 가려면 CI/CD, 관측(로그·메트릭·트레이스), 장애 격리(타임아웃, 서킷 브레이커)가 먼저 갖춰져야 한다.",
    ],
    qa: [
      { q: "서비스 간 통신은 동기와 비동기 중 무엇을 쓰나요?", a: "즉시 응답이 필요한 조회는 동기(REST, gRPC)로 하되 타임아웃과 서킷 브레이커를 건다. 상태 변경 전파는 이벤트 기반 비동기(Kafka)로 결합도를 낮춘다. 동기 호출 체인이 길어지면 장애 전파와 지연이 커지므로 피한다." },
      { q: "분산 모놀리스란 무엇인가요?", a: "서비스는 나눴지만 서로 강하게 결합되어 함께 배포해야 하고, 하나가 죽으면 전부 죽는 상태다. 모놀리스의 단점과 MSA의 복잡성을 모두 가진 최악의 형태로, 경계를 잘못 나누거나 DB를 공유할 때 생긴다." },
    ],
    related: ["Saga 패턴", "분산 트레이싱", "주문 시스템"],
  },

  "URL 단축 서비스": {
    summary: "URL 단축 서비스는 긴 URL을 짧은 코드(예: ygn.to/aZ3k9Q)로 바꿔 주고, 짧은 URL로 접속하면 원래 URL로 리다이렉트하는 시스템이다. 읽기가 쓰기보다 압도적으로 많고, 고유 키 생성과 빠른 조회가 핵심이라 시스템 설계 면접의 단골 문제다.",
    level: "중급",
    tags: ["시스템 설계", "면접", "Base62", "캐시"],
    updated: "2026-12-10",
    analogy: "도서관 청구기호와 같다. 긴 책 제목 대신 짧은 번호를 붙여 두면, 번호만 말해도 사서가 바로 그 책이 있는 자리로 안내한다. 번호가 겹치지 않게 발급하는 규칙과, 자주 찾는 책을 카운터 가까이 두는 것(캐시)이 중요하다.",
    why: "단순해 보이지만 규모를 키우면 설계 판단이 많이 필요하다. 하루 1억 건 생성이면 키가 언제 고갈되는지, 충돌 없이 어떻게 만드는지, 초당 수만 건 리다이렉트를 어떻게 빠르게 처리하는지, 301과 302 중 무엇을 쓸지(통계 수집 여부) 따져야 한다.",
    flow: [
      { title: "요구사항·규모 추정", desc: "쓰기 1,200/s(일 1억), 읽기:쓰기 = 10:1이면 읽기 12,000/s. 10년 저장이면 3,650억 건." },
      { title: "키 길이 결정", desc: "Base62 7자리 = 62^7 ≈ 3.5조 개로 충분하다." },
      { title: "키 생성", desc: "분산 ID 생성기(Snowflake 등)나 DB 시퀀스 범위 할당으로 고유 숫자를 만들고 Base62로 인코딩한다." },
      { title: "저장", desc: "short_code → long_url을 키-값 형태로 저장한다(RDB 또는 DynamoDB·Cassandra)." },
      { title: "리다이렉트", desc: "GET /{code} → 캐시(Redis) 조회 → 없으면 DB → 301/302 응답." },
    ],
    flowNote: "해시(MD5 앞 7자리) 방식은 충돌 검사와 재시도가 필요하다. 고유 숫자 ID를 Base62로 바꾸는 방식은 충돌이 없지만 순차 ID라 다음 URL을 추측할 수 있으므로, 필요하면 ID를 섞는(셔플) 처리를 더한다.",
    concepts: [
      { term: "Base62", desc: "0-9, a-z, A-Z 62개 문자로 숫자를 표현하는 인코딩. URL에 안전하다." },
      { term: "301 vs 302", desc: "301(영구)은 브라우저가 캐시해 서버 부하가 줄지만 클릭 통계를 못 모은다. 302(임시)는 매번 서버를 거친다." },
      { term: "ID 범위 할당", desc: "각 서버가 ID 블록(예: 1000개)을 미리 받아 로컬에서 발급해 중앙 조회를 줄이는 방식." },
      { term: "읽기 위주 워크로드", desc: "캐시 히트율이 성능을 좌우한다. 인기 링크는 소수에 집중된다." },
    ],
    code: [
      {
        file: "Base62.java",
        lang: "Spring Boot 3",
        code: `public final class Base62 {
    private static final char[] ALPHABET =
        "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".toCharArray();

    public static String encode(long id) {
        if (id == 0) return "0";
        StringBuilder sb = new StringBuilder();
        while (id > 0) {
            sb.append(ALPHABET[(int) (id % 62)]);
            id /= 62;
        }
        return sb.reverse().toString();
    }
}
// encode(125_000_000_000L) → 7자리 코드`,
      },
      {
        file: "RedirectController.java",
        lang: "Spring Boot 3",
        code: `@RestController
@RequiredArgsConstructor
public class RedirectController {
    private final UrlService urlService;

    @PostMapping("/api/urls")
    public Map<String, String> shorten(@RequestBody @Valid ShortenRequest req) {
        long id = idGenerator.nextId();               // Snowflake 등 분산 ID
        String code = Base62.encode(id);
        urlService.save(code, req.longUrl());
        return Map.of("shortUrl", "https://ygn.to/" + code);
    }

    @GetMapping("/{code:[0-9a-zA-Z]{1,10}}")
    public ResponseEntity<Void> redirect(@PathVariable String code) {
        String longUrl = urlService.find(code)        // @Cacheable(Redis) → DB
            .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
        clickPublisher.publish(code);                 // 통계는 비동기로
        return ResponseEntity.status(HttpStatus.FOUND) // 302: 통계 수집
            .location(URI.create(longUrl)).build();
    }
}`,
      },
      {
        file: "architecture.txt",
        lang: "Text",
        code: `Client ─▶ CDN/LB ─▶ API 서버(N대, stateless)
                         │  쓰기: ID 생성 → Base62 → DB
                         │  읽기: Redis(LRU, 인기 링크) → miss 시 DB
                         └─▶ Kafka(click 이벤트) ─▶ 통계 집계 ─▶ 분석 DB

DB: short_code(PK) → long_url, created_at, expires_at
용량: 3,650억 × 약 500B ≈ 180TB → 샤딩 또는 분산 KV 저장소`,
      },
    ],
    points: [
      "규모 추정(QPS, 저장 용량)으로 키 길이와 저장소를 정하는 과정을 보여 준다.",
      "키 생성은 해시+충돌 처리와 고유 ID+Base62 두 방식의 장단점을 비교해 설명한다.",
      "읽기가 많으므로 캐시가 핵심이고, 클릭 통계는 비동기로 분리한다.",
      "악성 URL 차단, 만료 처리, 사용자별 생성 제한(Rate Limiting)도 언급하면 좋다.",
    ],
    qa: [
      { q: "같은 긴 URL을 다시 단축하면 같은 코드를 줘야 하나요?", a: "요구사항에 따라 다르다. 같은 코드를 주려면 long_url에 인덱스(또는 해시 컬럼)를 두고 먼저 조회해야 해 쓰기 비용이 늘어난다. 사용자별 통계가 필요하면 오히려 매번 새 코드를 주는 편이 낫다. 면접에서는 이 트레이드오프를 말하면 된다." },
      { q: "ID 생성기가 단일 장애점이 되지 않나요?", a: "Snowflake처럼 타임스탬프+서버 ID+시퀀스로 각 서버가 독립 생성하면 중앙 의존이 없다. DB 시퀀스를 쓴다면 서버마다 ID 범위를 블록 단위로 미리 받아 두어 DB 장애 시에도 잠시 발급을 이어갈 수 있다." },
    ],
    related: ["캐시 계층", "Redis 캐시 전략", "읽기 복제와 샤딩"],
  },

  "채팅 시스템": {
    summary: "채팅 시스템은 사용자 간 메시지를 실시간으로 주고받는 시스템이다. WebSocket으로 서버와 연결을 유지하고, 여러 채팅 서버 사이에는 Redis Pub/Sub이나 Kafka로 메시지를 중계하며, 메시지는 채팅방·시간 순으로 저장한다. 연결 관리, 순서, 오프라인 사용자 처리가 설계 포인트다.",
    level: "심화",
    tags: ["시스템 설계", "면접", "WebSocket", "실시간"],
    updated: "2026-12-10",
    analogy: "여러 층으로 된 콜센터다. 고객(클라이언트)은 각자 담당 상담원(채팅 서버)과 전화 연결을 유지한다. 다른 층 상담원과 연결된 고객에게 말을 전하려면 사내 방송(Pub/Sub)으로 \"3층 김 고객님께 전달해 주세요\"라고 알린다.",
    why: "HTTP 요청-응답만으로는 서버가 먼저 메시지를 보낼 수 없다. 사용자가 수백만 명이면 채팅 서버도 여러 대가 되고, 보낸 사람과 받는 사람이 다른 서버에 연결되어 있다. 메시지 순서, 읽음 표시, 오프라인 사용자 푸시 알림까지 고려해야 한다.",
    flow: [
      { title: "연결", desc: "클라이언트가 로그인 후 WebSocket으로 채팅 서버에 연결한다. 연결 정보(userId → serverId)를 Redis에 기록한다." },
      { title: "메시지 전송", desc: "A가 메시지를 보내면 서버가 메시지 ID를 부여하고 저장소에 저장한다." },
      { title: "중계", desc: "방(roomId) 채널로 Pub/Sub 발행 → 그 방 참여자가 연결된 모든 서버가 수신한다." },
      { title: "전달", desc: "각 서버가 자기에게 연결된 참여자에게 WebSocket으로 푸시한다." },
      { title: "오프라인 처리", desc: "연결이 없는 사용자에게는 푸시 알림(FCM/APNs)을 보내고, 재접속 시 마지막 읽은 ID 이후 메시지를 동기화한다." },
    ],
    flowNote: "채팅 서버는 연결을 들고 있는 stateful 서버다. 로드밸런서는 WebSocket 업그레이드를 지원해야 하고, 배포 시 연결이 끊기므로 클라이언트는 자동 재연결과 누락 메시지 재조회를 구현해야 한다.",
    concepts: [
      { term: "WebSocket", desc: "하나의 TCP 연결로 양방향 메시지를 주고받는 프로토콜." },
      { term: "Presence", desc: "온라인·오프라인 상태. 하트비트로 갱신하고 TTL로 만료시킨다." },
      { term: "메시지 ID", desc: "방 안에서 정렬 가능한 ID(Snowflake 등). 순서와 동기화 기준이 된다." },
      { term: "Fan-out", desc: "한 메시지를 방 참여자 모두에게 복제 전달하는 것. 대형 방에서는 비용이 크다." },
    ],
    code: [
      {
        file: "architecture.txt",
        lang: "Text",
        code: `Client ──WebSocket──▶ LB(sticky/L4) ──▶ Chat Server 1..N
                                            │  ├─ 연결 맵: Redis  user:{id} → server-3
                                            │  ├─ 중계:    Redis Pub/Sub 또는 Kafka (room 채널)
                                            │  └─ 저장:    메시지 DB (room_id, message_id)
                                            └─▶ 오프라인 → Push 서비스(FCM/APNs)

메시지 테이블 (Cassandra/ScyllaDB 또는 파티셔닝된 RDB)
  PK: (room_id) / 정렬 키: message_id DESC
  → "방의 최근 50개" 조회가 한 파티션 범위 읽기로 끝남`,
      },
      {
        file: "ChatHandler.java",
        lang: "Spring Boot 3",
        code: `@Controller
@RequiredArgsConstructor
public class ChatController {
    private final MessageRepository messages;
    private final RedisTemplate<String, Object> redis;

    // STOMP: 클라이언트가 /app/rooms/{roomId}/send 로 전송
    @MessageMapping("/rooms/{roomId}/send")
    public void send(@DestinationVariable Long roomId,
                     @Payload SendMessage req, Principal principal) {
        ChatMessage msg = ChatMessage.of(idGenerator.nextId(), roomId,
                                         principal.getName(), req.content());
        messages.save(msg);                                   // 1) 저장
        redis.convertAndSend("room:" + roomId, msg);          // 2) 다른 서버로 중계
    }
}

@Component
@RequiredArgsConstructor
class RoomSubscriber implements MessageListener {
    private final SimpMessagingTemplate ws;
    @Override
    public void onMessage(Message message, byte[] pattern) {
        ChatMessage msg = deserialize(message.getBody());
        // 3) 이 서버에 연결된 구독자에게 푸시
        ws.convertAndSend("/topic/rooms/" + msg.roomId(), msg);
    }
}`,
      },
    ],
    points: [
      "실시간 전달은 WebSocket, 서버 간 중계는 Pub/Sub(Redis, Kafka)로 나눠 설명한다.",
      "메시지는 저장 먼저, 전달은 그다음이다. 전달 실패는 재접속 동기화로 복구한다.",
      "순서는 방 단위 메시지 ID로 보장하고, 클라이언트는 ID 기준으로 정렬·중복 제거한다.",
      "대형 단체방은 fan-out 비용이 크므로 읽을 때 가져가는(pull) 방식과 섞는다.",
    ],
    qa: [
      { q: "Redis Pub/Sub과 Kafka 중 무엇으로 중계하나요?", a: "Redis Pub/Sub은 지연이 매우 짧지만 저장하지 않아 서버가 잠시 끊기면 메시지를 놓친다. 메시지는 DB에 이미 저장되어 있으므로 클라이언트 재동기화로 보완할 수 있다. 내구성과 재처리가 중요하거나 규모가 매우 크면 Kafka를 쓴다." },
      { q: "읽음 표시(안 읽은 수)는 어떻게 구현하나요?", a: "사용자·방별로 마지막으로 읽은 메시지 ID를 저장하고, 안 읽은 수 = 방의 최신 ID 이후 메시지 수로 계산한다. 1:1이나 소규모 방은 실시간 갱신하고, 대형 방은 근사치나 지연 갱신으로 비용을 줄인다." },
    ],
    related: ["WebSocket과 실시간 통신", "큐 vs Pub/Sub", "Redis 자료구조"],
  },

  "주문 시스템": {
    summary: "주문 시스템은 장바구니 → 주문 생성 → 재고 확보 → 결제 → 주문 확정 → 배송으로 이어지는 흐름을 다룬다. 핵심 과제는 재고 초과 판매 방지, 결제와 주문 상태의 정합성, 중복 결제 방지, 그리고 트래픽 폭주(한정 판매) 대응이다.",
    level: "심화",
    tags: ["시스템 설계", "면접", "트랜잭션", "MSA"],
    updated: "2026-12-10",
    analogy: "공연 예매와 같다. 좌석을 잠시 잡아 두고(재고 예약), 정해진 시간 안에 결제하면 확정, 못 하면 좌석을 풀어 준다. 같은 좌석이 두 명에게 팔리면 안 되고, 결제 버튼을 두 번 눌러도 한 번만 결제되어야 한다.",
    why: "재고 1개 남은 상품에 100명이 동시에 주문하면 단순한 \"조회 후 차감\"으로는 여러 명에게 팔린다. 결제는 성공했는데 주문 저장이 실패하거나, 네트워크 타임아웃으로 사용자가 재시도해 이중 결제가 되는 일도 흔하다. 돈이 오가는 시스템이라 작은 정합성 문제도 큰 사고가 된다.",
    flow: [
      { title: "주문 생성", desc: "Idempotency-Key와 함께 주문을 PENDING으로 저장한다." },
      { title: "재고 예약", desc: "조건부 UPDATE(stock >= qty)나 Redis 원자 연산으로 재고를 차감·예약한다." },
      { title: "결제", desc: "PG사에 결제를 요청하고, 결과는 동기 응답과 웹훅으로 이중 확인한다." },
      { title: "확정·이벤트", desc: "결제 성공 시 주문을 PAID로 바꾸고 Outbox로 주문 완료 이벤트를 발행한다." },
      { title: "보상", desc: "결제 실패·시간 초과 시 재고 예약을 풀고 주문을 취소한다(Saga)." },
    ],
    flowNote: "한정 판매처럼 순간 트래픽이 큰 경우에는 앞단에 대기열(Redis Sorted Set)을 두고 입장 토큰을 받은 사용자만 주문 단계로 보내 DB를 보호한다.",
    concepts: [
      { term: "Overselling", desc: "실제 재고보다 많이 판매되는 문제. 원자적 차감으로 막는다." },
      { term: "주문 상태 머신", desc: "PENDING → PAID → SHIPPED → DELIVERED, 그리고 CANCELLED 등 허용된 전이만 정의." },
      { term: "결제 대사(Reconciliation)", desc: "PG사 결제 내역과 우리 주문 데이터를 주기적으로 대조해 불일치를 찾는 작업." },
      { term: "대기열", desc: "트래픽 폭주 시 사용자를 줄 세워 처리 가능한 만큼만 입장시키는 장치." },
    ],
    code: [
      {
        file: "StockRepository.java",
        lang: "Spring Data JPA",
        code: `public interface StockRepository extends JpaRepository<Stock, Long> {

    // 조회 후 차감이 아니라 "조건부 UPDATE" 한 번으로 원자적 차감
    @Modifying(clearAutomatically = true)
    @Query("""
        update Stock s
           set s.quantity = s.quantity - :qty
         where s.productId = :productId
           and s.quantity >= :qty
        """)
    int decrease(@Param("productId") Long productId, @Param("qty") int qty);
}

// 사용: 영향받은 행이 0이면 재고 부족
if (stockRepository.decrease(productId, qty) == 0) {
    throw new SoldOutException(productId);
}`,
      },
      {
        file: "OrderFacade.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class OrderFacade {

    public OrderResult place(String idempotencyKey, PlaceOrder cmd) {
        // 1) 같은 키로 이미 처리했다면 그 결과 반환 (이중 클릭·재시도 방지)
        var existing = orderRepository.findByIdempotencyKey(idempotencyKey);
        if (existing.isPresent()) return OrderResult.from(existing.get());

        // 2) 주문 PENDING + 재고 차감 (한 트랜잭션)
        Order order = orderTx.createPendingAndReserve(idempotencyKey, cmd);

        // 3) 결제 (트랜잭션 밖: 외부 호출이 DB 커넥션을 오래 잡지 않게)
        try {
            PaymentResult paid = paymentClient.approve(order.getId(), order.getAmount());
            orderTx.markPaid(order.getId(), paid);   // + Outbox 이벤트 저장
        } catch (PaymentFailedException e) {
            orderTx.cancelAndRelease(order.getId()); // 보상: 재고 복구
            throw e;
        }
        return OrderResult.from(order);
    }
}`,
      },
      {
        file: "architecture.txt",
        lang: "Text",
        code: `[한정 판매 트래픽]
Client ─▶ 대기열(Redis ZSET, 토큰 발급) ─▶ 주문 API
                                           ├─ 재고: Redis DECR 선차감 → DB 조건부 UPDATE
                                           ├─ 결제: PG 승인 + 웹훅 확인
                                           └─ Outbox ─▶ Kafka(order.paid)
                                                         ├─▶ 배송
                                                         ├─▶ 포인트
                                                         └─▶ 알림
야간 배치: PG 결제 내역 ↔ 주문 테이블 대사 → 불일치 알람`,
      },
    ],
    points: [
      "재고 차감은 조건부 UPDATE, 비관적 락, Redis 원자 연산 중 하나로 원자적으로 처리한다.",
      "Idempotency-Key로 중복 주문·중복 결제를 막는다.",
      "외부 결제 호출은 DB 트랜잭션 밖에서 하고, 실패 시 보상 트랜잭션으로 되돌린다.",
      "결제 결과는 웹훅과 대사 배치로 한 번 더 검증한다. 타임아웃은 실패가 아니라 \"모름\"이다.",
    ],
    qa: [
      { q: "결제 요청이 타임아웃 나면 어떻게 하나요?", a: "실패로 단정하면 실제로는 결제됐는데 주문이 취소되는 사고가 난다. 주문을 결제 확인 중 상태로 두고, PG 결제 조회 API나 웹훅으로 최종 결과를 확인한 뒤 확정하거나 취소한다. 대사 배치가 마지막 안전장치다." },
      { q: "재고를 Redis에서 관리하면 DB와 어긋나지 않나요?", a: "어긋날 수 있다. 그래서 Redis는 빠른 선차감(입구 컷) 용도로 쓰고, 최종 진실은 DB 조건부 UPDATE로 확정한다. 주문 실패·취소 시 Redis 재고를 복구하고, 주기적으로 DB 기준으로 Redis 값을 보정한다." },
    ],
    related: ["Saga 패턴", "멱등성", "Outbox 패턴", "Redis 분산 락"],
  },
};
