import type { Article } from "../types";

/** Infra 탭: 네트워크 기초 */
export const INFRA_NETWORK_ARTICLES: Record<string, Article> = {
  "IP와 포트": {
    summary: "IP 주소는 네트워크에서 컴퓨터(호스트)를 찾는 주소이고, 포트는 그 컴퓨터 안에서 어떤 프로그램(프로세스)에게 전달할지 정하는 번호다. IP:포트 조합(소켓 주소)으로 통신 상대가 정확히 정해진다.",
    level: "기초",
    tags: ["네트워크", "기초"],
    updated: "2026-12-10",
    analogy: "IP는 아파트 주소, 포트는 호수다. 택배(패킷)는 주소로 건물을 찾고, 호수로 받을 사람(프로그램)을 찾는다. 80호는 웹 서버, 5432호는 PostgreSQL처럼 관례적으로 정해진 호수가 있다.",
    why: "\"서버는 떴는데 접속이 안 돼요\"의 대부분은 IP(어느 인터페이스에 바인딩했나), 포트(열려 있나, 이미 쓰고 있나), 방화벽 문제다. 공인/사설 IP와 NAT를 알아야 Docker, 클라우드 보안그룹 설정도 이해된다.",
    flow: [
      { title: "목적지 IP 결정", desc: "DNS로 도메인 → IP." },
      { title: "라우팅", desc: "같은 네트워크면 직접, 아니면 게이트웨이(공유기)로." },
      { title: "NAT", desc: "사설 IP(192.168.x.x)는 공유기가 공인 IP로 바꿔 내보낸다." },
      { title: "포트로 전달", desc: "서버 OS가 목적지 포트를 LISTEN 중인 프로세스에 넘긴다." },
      { title: "응답", desc: "클라이언트의 임시 포트(49152~)로 돌아온다." },
    ],
    flowNote: "서버가 127.0.0.1에 바인딩하면 같은 컴퓨터에서만 접속된다. 외부(또는 Docker 밖)에서 접속하려면 0.0.0.0에 바인딩해야 한다.",
    concepts: [
      { term: "IPv4 / IPv6", desc: "32비트(약 43억 개) / 128비트 주소." },
      { term: "사설 IP", desc: "10.0.0.0/8, 172.16.0.0/12, 192.168.0.0/16. 인터넷에서 직접 접근 불가." },
      { term: "CIDR", desc: "10.0.0.0/16처럼 네트워크 범위 표기. /16은 앞 16비트 고정." },
      { term: "Well-known 포트", desc: "22 SSH, 80 HTTP, 443 HTTPS, 3306 MySQL, 6379 Redis." },
    ],
    code: [
      {
        file: "ports.sh",
        lang: "Shell",
        code: `# 내 IP 확인
ip addr            # 리눅스 (또는 ifconfig)
curl ifconfig.me   # 공인 IP

# 어떤 프로세스가 어떤 포트를 쓰는지
sudo ss -tlnp                  # t=TCP l=LISTEN n=숫자 p=프로세스
sudo lsof -i :8080             # 8080 포트 사용 중인 프로세스

# 원격 포트가 열려 있는지
nc -zv db.internal 5432        # 성공: succeeded
curl -v telnet://redis:6379

# Spring Boot: 모든 인터페이스에 바인딩
# server.address=0.0.0.0
# server.port=8080`,
      },
    ],
    points: [
      "\"Address already in use\"면 ss/lsof로 포트를 쓰는 프로세스를 찾는다.",
      "외부 접속이 안 되면 바인딩 주소(127.0.0.1 vs 0.0.0.0) → 방화벽/보안그룹 → 라우팅 순으로 본다.",
      "1024 미만 포트는 리눅스에서 root 권한이 필요하다. 앱은 8080 등으로 띄우고 앞단 프록시가 80/443을 받는다.",
    ],
    qa: [
      { q: "공인 IP와 사설 IP의 차이는?", a: "공인 IP는 인터넷에서 유일하게 식별되는 주소이고, 사설 IP는 내부 네트워크에서만 쓰는 주소 대역입니다. 사설 IP 장비가 인터넷에 나갈 때는 NAT 장비가 공인 IP로 변환해 주며, 외부에서 사설 IP로 직접 접근할 수는 없습니다." },
    ],
    related: ["TCP vs UDP", "DNS", "VPC와 보안그룹"],
  },

  "URL 입력부터 화면까지": {
    summary: "브라우저에 URL을 입력하면 DNS 조회 → TCP 연결 → TLS 핸드셰이크 → HTTP 요청 → 서버 처리 → 응답 → 브라우저 렌더링 순서로 화면이 나온다. 면접 단골 질문이자 성능 문제를 단계별로 나눠 보는 기본 틀이다.",
    level: "기초",
    tags: ["네트워크", "HTTP", "면접"],
    updated: "2026-12-10",
    analogy: "식당 예약과 같다. 식당 이름으로 주소 찾기(DNS) → 전화 연결(TCP) → 본인 확인 암호 교환(TLS) → 주문(HTTP 요청) → 주방 조리(서버 처리) → 음식 받기(응답) → 상 차리기(렌더링).",
    why: "\"사이트가 느려요\"는 이 중 어느 단계 문제인지에 따라 해법이 완전히 다르다. DNS가 느리면 DNS 설정, TLS가 느리면 인증서·HTTP/2·3, 서버 처리가 느리면 백엔드, 렌더링이 느리면 프론트엔드를 봐야 한다.",
    flow: [
      { title: "URL 해석", desc: "스킴(https), 호스트, 경로 분리. HSTS면 http를 https로." },
      { title: "DNS 조회", desc: "브라우저 캐시 → OS 캐시 → 리졸버 → 루트·TLD·권한 서버." },
      { title: "TCP 연결", desc: "3-way handshake (SYN, SYN-ACK, ACK)." },
      { title: "TLS 핸드셰이크", desc: "인증서 검증, 세션 키 합의 (TLS 1.3은 1-RTT)." },
      { title: "HTTP 요청·응답", desc: "로드밸런서 → 웹 서버 → 애플리케이션 → DB 거쳐 HTML 응답." },
      { title: "렌더링", desc: "HTML·CSS 파싱 → 렌더 트리 → 레이아웃 → 페인트, 추가 리소스 요청." },
    ],
    flowNote: "Chrome DevTools Network 탭의 Timing에서 DNS Lookup, Initial connection, SSL, Waiting(TTFB), Content Download로 단계별 시간을 볼 수 있다.",
    concepts: [
      { term: "RTT", desc: "왕복 시간. 핸드셰이크 횟수가 지연을 좌우한다." },
      { term: "Keep-Alive", desc: "TCP 연결을 재사용해 핸드셰이크 반복을 피함." },
      { term: "TTFB", desc: "요청 후 첫 바이트를 받기까지 시간(서버 처리 포함)." },
      { term: "HSTS", desc: "이 도메인은 항상 HTTPS로만 접속하라는 정책." },
    ],
    code: [
      {
        file: "timing.sh",
        lang: "Shell",
        code: `# curl로 단계별 시간 측정
curl -o /dev/null -s -w '
DNS 조회:      %{time_namelookup}s
TCP 연결:      %{time_connect}s
TLS 완료:      %{time_appconnect}s
첫 바이트(TTFB): %{time_starttransfer}s
전체:          %{time_total}s
' https://example.com

# DNS만 확인
dig +short example.com

# TLS 인증서 확인
openssl s_client -connect example.com:443 -servername example.com </dev/null | openssl x509 -noout -dates -subject`,
      },
    ],
    points: [
      "면접에서는 단계 이름만 나열하지 말고 각 단계에서 일어나는 일과 캐시를 함께 설명한다.",
      "느릴 때는 curl -w나 DevTools Timing으로 어느 단계인지 먼저 확인한다.",
      "HTTP/2·3, Keep-Alive, CDN은 앞단계(연결) 비용을 줄이는 기술이다.",
    ],
    qa: [
      { q: "브라우저에 www.google.com을 입력하면 일어나는 일은?", a: "브라우저가 URL을 해석하고 캐시를 확인한 뒤, DNS로 도메인의 IP를 찾습니다. 그 IP로 TCP 3-way handshake와 TLS 핸드셰이크를 거쳐 보안 연결을 맺고 HTTP 요청을 보냅니다. 서버가 로드밸런서와 애플리케이션을 거쳐 응답한 HTML을 브라우저가 파싱해 DOM·CSSOM을 만들고 레이아웃과 페인트를 거쳐 화면에 표시하며, 필요한 CSS·JS·이미지를 추가로 요청합니다." },
    ],
    related: ["DNS", "HTTPS와 TLS", "TCP vs UDP"],
  },

  "OSI 7계층": {
    summary: "OSI 7계층은 네트워크 통신을 물리·데이터링크·네트워크·전송·세션·표현·응용 7단계로 나눈 참조 모델이다. 실무에서는 4계층(TCP/UDP)과 7계층(HTTP) 구분이 가장 중요하며, 실제 인터넷은 4단계 TCP/IP 모델로 동작한다.",
    level: "기초",
    tags: ["네트워크", "면접"],
    updated: "2026-12-10",
    analogy: "국제 우편 시스템이다. 편지 내용 작성(응용), 번역(표현), 대화 관리(세션), 등기 여부(전송), 국가 간 주소 경로(네트워크), 동네 집배원(데이터링크), 도로와 트럭(물리). 각 층은 자기 일만 하고 위아래 층과만 대화한다.",
    why: "\"L4 로드밸런서\", \"L7 라우팅\", \"3계층 스위치\" 같은 용어는 이 모델을 기준으로 한다. 장애가 났을 때 \"연결 자체가 안 되나(L3/L4), 연결은 되는데 응답이 이상한가(L7)\"로 범위를 좁히는 사고 틀이 된다.",
    flow: [
      { title: "L7 응용", desc: "HTTP, DNS, SMTP. 사용자 데이터의 의미." },
      { title: "L6 표현 / L5 세션", desc: "암호화·인코딩, 연결 세션 관리. TCP/IP에선 응용 계층에 합쳐짐." },
      { title: "L4 전송", desc: "TCP/UDP, 포트 번호. 신뢰성·흐름 제어." },
      { title: "L3 네트워크", desc: "IP, 라우팅. 출발지·목적지 IP." },
      { title: "L2 데이터링크 / L1 물리", desc: "MAC 주소, 이더넷 프레임 / 전기·광 신호." },
    ],
    flowNote: "보낼 때는 위에서 아래로 헤더를 붙이고(캡슐화), 받을 때는 아래에서 위로 벗긴다(역캡슐화).",
    concepts: [
      { term: "캡슐화", desc: "데이터 → 세그먼트(L4) → 패킷(L3) → 프레임(L2)." },
      { term: "L4 로드밸런서", desc: "IP·포트만 보고 분배. 빠름(AWS NLB)." },
      { term: "L7 로드밸런서", desc: "URL·헤더·쿠키를 보고 분배(AWS ALB, Nginx)." },
      { term: "TCP/IP 4계층", desc: "응용 · 전송 · 인터넷 · 네트워크 접근." },
    ],
    code: [
      {
        file: "layers.sh",
        lang: "Shell",
        code: `# 계층별로 장애 범위 좁히기
ip link                          # L1/L2: 인터페이스가 UP인가
ping 10.0.1.20                   # L3: IP 도달 가능한가 (ICMP)
traceroute api.example.com       # L3: 어느 홉에서 막히나
nc -zv 10.0.1.20 8080            # L4: TCP 포트가 열려 있나
curl -v http://10.0.1.20:8080/health   # L7: HTTP 응답이 정상인가

# 패킷 레벨로 보기
sudo tcpdump -i eth0 -nn port 8080 -c 20`,
      },
    ],
    points: [
      "실무에서 외울 것은 L3(IP), L4(TCP/UDP·포트), L7(HTTP) 세 가지다.",
      "ping이 안 돼도 서비스가 정상일 수 있다(ICMP 차단). 포트·HTTP로 확인한다.",
      "로드밸런서 선택 시 경로 기반 라우팅이 필요하면 L7, 초고성능·TCP 그대로면 L4.",
    ],
    qa: [
      { q: "L4와 L7 로드밸런서의 차이는?", a: "L4 로드밸런서는 IP와 포트 정보만으로 트래픽을 분산해 빠르고 프로토콜에 무관합니다. L7 로드밸런서는 HTTP 헤더, URL 경로, 쿠키 등 애플리케이션 데이터를 보고 분산할 수 있어 경로 기반 라우팅, SSL 종료, 세션 고정 같은 기능을 제공하지만 처리 비용이 더 큽니다." },
    ],
    related: ["TCP vs UDP", "로드밸런싱", "IP와 포트"],
  },

  "TCP vs UDP": {
    summary: "TCP는 연결을 맺고 순서·도착을 보장하며 손실 시 재전송하는 신뢰성 있는 프로토콜이고, UDP는 연결 없이 데이터그램을 바로 보내는 빠르고 가벼운 프로토콜이다. 웹·DB는 TCP, 실시간 음성·게임·DNS·QUIC(HTTP/3)는 UDP를 쓴다.",
    level: "기초",
    tags: ["네트워크", "TCP", "면접"],
    updated: "2026-12-10",
    analogy: "TCP는 등기 우편이다. 받았다는 확인(ACK)을 받고, 분실되면 다시 보내고, 번호 순서대로 정리해 준다. UDP는 전단지 뿌리기다. 빠르고 싸지만 누가 받았는지, 순서가 맞는지는 신경 쓰지 않는다.",
    why: "TCP의 신뢰성은 공짜가 아니다. 연결 수립 지연, 재전송 대기(Head-of-Line blocking)가 실시간 서비스에는 독이 된다. 반대로 UDP로 파일을 보내면 깨진 파일을 받는다. 서비스 특성에 맞는 선택과, TCP 연결 관리(Keep-Alive, TIME_WAIT) 이해가 필요하다.",
    flow: [
      { title: "연결 수립(TCP)", desc: "3-way handshake: SYN → SYN-ACK → ACK." },
      { title: "데이터 전송", desc: "시퀀스 번호로 순서 보장, ACK로 수신 확인, 손실 시 재전송." },
      { title: "흐름·혼잡 제어", desc: "수신자 버퍼(윈도우)와 네트워크 상황에 맞춰 속도 조절." },
      { title: "연결 종료", desc: "4-way handshake: FIN → ACK → FIN → ACK, 이후 TIME_WAIT." },
      { title: "UDP", desc: "핸드셰이크 없이 바로 전송. 순서·재전송은 앱이 필요하면 직접." },
    ],
    flowNote: "QUIC(HTTP/3)는 UDP 위에서 신뢰성·암호화를 직접 구현해 TCP의 연결 지연과 HOL 블로킹을 줄였다.",
    concepts: [
      { term: "3-way handshake", desc: "양쪽이 보낼 준비와 시퀀스 번호를 교환." },
      { term: "흐름 제어", desc: "수신자가 처리할 수 있는 만큼만(슬라이딩 윈도우)." },
      { term: "혼잡 제어", desc: "네트워크 혼잡을 감지해 전송량 조절(slow start 등)." },
      { term: "TIME_WAIT", desc: "종료 후 지연 패킷 처리를 위해 잠시 소켓 유지." },
    ],
    code: [
      {
        file: "tcp.sh",
        lang: "Shell",
        code: `# TCP 연결 상태 요약
ss -s
ss -tan state time-wait | wc -l      # TIME_WAIT 개수
ss -tan state established '( dport = :5432 )'   # DB 연결 수

# 핸드셰이크 패킷 보기
sudo tcpdump -i any -nn 'tcp[tcpflags] & (tcp-syn|tcp-fin) != 0 and port 443'

# UDP 예: DNS 질의는 UDP 53
dig @8.8.8.8 example.com

# TIME_WAIT 폭증 → 연결 재사용이 안 되는 신호
# 해결: HTTP Keep-Alive, 커넥션 풀(HikariCP, RestClient pool) 사용`,
      },
    ],
    points: [
      "짧은 HTTP 요청마다 새 연결을 맺으면 TIME_WAIT가 쌓이고 포트가 고갈된다. 커넥션 풀을 쓴다.",
      "실시간성이 신뢰성보다 중요하면 UDP(또는 WebRTC·QUIC).",
      "TCP는 바이트 스트림이라 메시지 경계가 없다. 앱 프로토콜에서 길이나 구분자로 나눈다.",
    ],
    qa: [
      { q: "TCP의 3-way handshake와 4-way handshake를 설명해 주세요.", a: "연결 시 클라이언트가 SYN을 보내고 서버가 SYN-ACK로 응답하면 클라이언트가 ACK를 보내 연결이 수립됩니다. 종료 시에는 한쪽이 FIN을 보내고 상대가 ACK한 뒤, 상대도 남은 데이터를 다 보내면 FIN을 보내고 ACK를 받아 종료합니다. 먼저 종료한 쪽은 지연 패킷 처리를 위해 TIME_WAIT 상태를 잠시 유지합니다." },
    ],
    related: ["OSI 7계층", "HTTP 버전별 차이", "WebSocket과 실시간 통신"],
  },

  "HTTP 메서드와 상태 코드": {
    summary: "HTTP 메서드는 요청의 의도(GET 조회, POST 생성, PUT 전체 교체, PATCH 부분 수정, DELETE 삭제)를, 상태 코드는 결과(2xx 성공, 3xx 리다이렉트, 4xx 클라이언트 오류, 5xx 서버 오류)를 나타낸다. 안전성과 멱등성을 알아야 재시도·캐시 설계를 할 수 있다.",
    level: "기초",
    tags: ["HTTP", "REST", "면접"],
    updated: "2026-12-10",
    analogy: "메서드는 민원 창구의 업무 종류(조회, 신청, 변경, 취소), 상태 코드는 처리 결과 도장이다. 200 처리 완료, 201 신규 등록, 400 서류 미비, 401 신분증 없음, 403 권한 없음, 404 해당 없음, 500 내부 사정으로 처리 불가.",
    why: "모든 응답을 200으로 주고 본문에 에러를 담으면 모니터링, 캐시, 클라이언트 재시도 로직이 제대로 동작하지 않는다. 멱등하지 않은 POST를 무심코 재시도하면 주문이 두 번 생긴다.",
    flow: [
      { title: "의도 선택", desc: "조회는 GET, 생성은 POST, 교체 PUT, 부분 수정 PATCH, 삭제 DELETE." },
      { title: "요청", desc: "메서드 + 경로 + 헤더 + (본문)." },
      { title: "서버 처리", desc: "검증·인증·권한·비즈니스 로직." },
      { title: "상태 코드 선택", desc: "결과에 맞는 코드 + 에러면 표준 형식 본문(ProblemDetail)." },
      { title: "클라이언트 처리", desc: "코드로 분기: 401 재로그인, 429 대기 후 재시도, 5xx 재시도." },
    ],
    flowNote: "안전(Safe): 서버 상태를 바꾸지 않음(GET, HEAD). 멱등(Idempotent): 여러 번 호출해도 결과가 같음(GET, PUT, DELETE). POST와 PATCH는 멱등이 보장되지 않는다.",
    concepts: [
      { term: "201 Created", desc: "생성 성공. Location 헤더에 새 리소스 경로." },
      { term: "401 vs 403", desc: "401 인증 안 됨(누구세요?), 403 인증됐지만 권한 없음." },
      { term: "409 / 422", desc: "409 상태 충돌(중복), 422 형식은 맞지만 검증 실패." },
      { term: "502 / 503 / 504", desc: "게이트웨이 뒤 서버 오류 / 일시 불가 / 뒤 서버 응답 시간 초과." },
    ],
    code: [
      {
        file: "OrderController.java",
        lang: "Spring Boot 3",
        code: `@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
class OrderController {
    private final OrderService service;

    @GetMapping("/{id}")                                  // 200 / 404
    OrderResponse get(@PathVariable Long id) { return service.get(id); }

    @PostMapping                                          // 201 + Location
    ResponseEntity<OrderResponse> create(@Valid @RequestBody CreateOrder req,
                                         @RequestHeader("Idempotency-Key") String key) {
        OrderResponse res = service.create(req, key);     // 같은 key 재요청은 같은 결과
        return ResponseEntity.created(URI.create("/api/orders/" + res.id())).body(res);
    }

    @PatchMapping("/{id}")                                // 200
    OrderResponse changeAddress(@PathVariable Long id, @RequestBody ChangeAddress req) {
        return service.changeAddress(id, req);
    }

    @DeleteMapping("/{id}")                               // 204 (이미 없어도 204 → 멱등)
    @ResponseStatus(HttpStatus.NO_CONTENT)
    void cancel(@PathVariable Long id) { service.cancel(id); }
}

// 예외 → 상태 코드 (RFC 9457 ProblemDetail)
@ExceptionHandler(OrderNotFoundException.class)
ProblemDetail notFound(OrderNotFoundException e) {
    return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
}`,
      },
    ],
    points: [
      "에러를 200으로 감싸지 않는다. 상태 코드가 모니터링·재시도의 기준이다.",
      "POST 재시도가 필요한 결제·주문은 Idempotency-Key로 멱등하게 만든다.",
      "5xx는 서버 책임, 4xx는 클라이언트가 요청을 고쳐야 한다는 신호다.",
    ],
    qa: [
      { q: "PUT과 PATCH의 차이는?", a: "PUT은 리소스 전체를 요청 본문으로 교체하며 같은 요청을 여러 번 보내도 결과가 같아 멱등합니다. PATCH는 리소스의 일부만 수정하며, 증가 연산처럼 구현에 따라 멱등하지 않을 수 있습니다." },
    ],
    related: ["REST vs gRPC vs GraphQL", "HTTP 버전별 차이", "멱등성"],
  },

  "HTTP 버전별 차이": {
    summary: "HTTP/1.1은 텍스트 기반에 연결당 한 번에 한 요청이라 HOL 블로킹이 있고, HTTP/2는 하나의 TCP 연결에서 바이너리 프레임으로 여러 요청을 동시에(멀티플렉싱) 보낸다. HTTP/3는 TCP 대신 UDP 기반 QUIC을 써서 패킷 손실 시에도 다른 스트림이 막히지 않고 연결도 더 빨리 맺는다.",
    level: "중급",
    tags: ["HTTP", "네트워크", "성능"],
    updated: "2026-12-10",
    analogy: "HTTP/1.1은 1차선 도로라 앞차가 멈추면 뒤차도 멈춘다(브라우저는 도로를 6개 깔아 버텼다). HTTP/2는 한 도로에 여러 차선을 그었지만 도로 자체(TCP)가 공사로 막히면 모든 차선이 멈춘다. HTTP/3는 차선마다 독립된 도로라 한 곳이 막혀도 나머지는 달린다.",
    why: "리소스 수십 개를 받는 현대 웹에서 프로토콜 버전은 로딩 속도에 직결된다. 또 HTTP/2 이후로는 \"파일 합치기(번들 하나), 도메인 샤딩\" 같은 옛 최적화가 오히려 손해일 수 있다.",
    flow: [
      { title: "HTTP/1.1", desc: "Keep-Alive로 연결 재사용, 하지만 요청-응답 순서대로(HOL)." },
      { title: "HTTP/2", desc: "바이너리 프레이밍, 스트림 멀티플렉싱, HPACK 헤더 압축." },
      { title: "TCP의 한계", desc: "패킷 하나 손실 → TCP가 순서 맞출 때까지 모든 스트림 대기." },
      { title: "HTTP/3 (QUIC)", desc: "UDP 위 스트림별 독립 전송, TLS 1.3 내장, 0-RTT 재연결." },
      { title: "연결 이동", desc: "Connection ID로 Wi-Fi ↔ LTE 전환 시에도 연결 유지." },
    ],
    flowNote: "HTTP/2·3는 사실상 HTTPS에서만 쓴다. 서버 간 내부 통신은 아직 HTTP/1.1이나 HTTP/2(gRPC)가 많다.",
    concepts: [
      { term: "HOL 블로킹", desc: "앞 요청이 막히면 뒤 요청도 대기하는 현상." },
      { term: "멀티플렉싱", desc: "한 연결에서 여러 요청·응답을 섞어 동시에." },
      { term: "HPACK / QPACK", desc: "반복되는 헤더를 압축하는 방식." },
      { term: "ALPN / Alt-Svc", desc: "TLS 협상으로 h2 선택 / 응답 헤더로 h3 가능 광고." },
    ],
    code: [
      {
        file: "http-versions.sh",
        lang: "Shell",
        code: `# 어떤 버전으로 통신하나
curl -sI --http2 https://example.com -o /dev/null -w '%{http_version}\\n'   # 2
curl -sI --http3 https://cloudflare.com -o /dev/null -w '%{http_version}\\n' # 3 (curl이 지원해야 함)

# Nginx에서 HTTP/2·3 켜기
# server {
#   listen 443 ssl;
#   listen 443 quic reuseport;
#   http2 on;
#   http3 on;
#   add_header Alt-Svc 'h3=":443"; ma=86400';
#   ssl_protocols TLSv1.2 TLSv1.3;
# }

# Spring Boot (내장 Tomcat) HTTP/2
# server.http2.enabled=true   (TLS 설정 필요)`,
      },
    ],
    points: [
      "HTTP/2 이상이면 작은 파일 여러 개도 부담이 적다. 무조건 하나로 합칠 필요가 없다.",
      "모바일·불안정한 네트워크에서 HTTP/3 효과가 크다.",
      "CDN·로드밸런서에서 켜는 경우가 많으니 앞단 설정을 먼저 확인한다.",
    ],
    qa: [
      { q: "HTTP/2와 HTTP/3의 가장 큰 차이는?", a: "HTTP/2는 TCP 위에서 멀티플렉싱을 하지만 TCP 패킷 손실 시 모든 스트림이 함께 멈추는 HOL 블로킹이 남습니다. HTTP/3는 UDP 기반 QUIC을 사용해 스트림별로 독립적으로 전송하므로 한 스트림의 손실이 다른 스트림을 막지 않고, TLS 1.3을 통합해 연결 수립도 더 빠릅니다." },
    ],
    related: ["TCP vs UDP", "HTTPS와 TLS", "CDN"],
  },

  "HTTPS와 TLS": {
    summary: "HTTPS는 HTTP를 TLS로 암호화한 것이다. TLS 핸드셰이크에서 서버 인증서로 \"진짜 그 서버인지\" 확인하고, 비대칭 키 교환으로 대칭 세션 키를 합의한 뒤, 이후 데이터는 빠른 대칭키로 암호화한다. TLS 1.3은 핸드셰이크를 1-RTT로 줄였다.",
    level: "중급",
    tags: ["보안", "TLS", "면접"],
    updated: "2026-12-10",
    analogy: "처음 만난 사람과 비밀 대화를 하려면, 먼저 공증된 신분증(인증서)을 확인하고, 둘만 아는 암호표(세션 키)를 안전하게 정한 다음, 그 암호표로 대화한다. 신분증은 정부(CA)가 도장을 찍어 줘야 믿을 수 있다.",
    why: "HTTP는 와이파이 공유기, ISP 누구든 내용을 보고 바꿀 수 있다. HTTPS 없이는 로그인 쿠키 탈취, 페이지 변조가 가능하고, 브라우저는 \"주의 요함\"을 띄우며 HTTP/2·Service Worker 등도 막는다.",
    flow: [
      { title: "ClientHello", desc: "지원 암호 스위트, 키 공유값(TLS 1.3), SNI(접속 도메인)." },
      { title: "ServerHello + 인증서", desc: "선택한 스위트, 키 공유값, 인증서 체인 전송." },
      { title: "인증서 검증", desc: "브라우저가 CA 서명·도메인·유효기간·폐기 여부 확인." },
      { title: "세션 키 생성", desc: "(EC)DHE로 양쪽이 같은 대칭 키를 계산. 키 자체는 전송 안 함." },
      { title: "암호화 통신", desc: "AES-GCM/ChaCha20 같은 대칭 암호로 HTTP 데이터 송수신." },
    ],
    flowNote: "비대칭 키는 인증과 키 교환에만, 실제 데이터는 대칭 키로 암호화한다. 비대칭 암호는 느리기 때문이다.",
    concepts: [
      { term: "인증서 체인", desc: "서버 인증서 → 중간 CA → 루트 CA(브라우저에 내장)." },
      { term: "SNI", desc: "한 IP에 여러 도메인이 있을 때 어느 인증서를 줄지 알리는 확장." },
      { term: "전방 비밀성(PFS)", desc: "서버 개인키가 유출돼도 과거 통신은 해독 불가(ECDHE)." },
      { term: "TLS 종료", desc: "로드밸런서·Nginx에서 복호화하고 내부는 HTTP로." },
    ],
    code: [
      {
        file: "tls.sh",
        lang: "Shell",
        code: `# 인증서 정보·만료일 확인
echo | openssl s_client -connect api.example.com:443 -servername api.example.com 2>/dev/null \\
  | openssl x509 -noout -subject -issuer -dates

# 협상된 TLS 버전·암호
curl -sv https://api.example.com -o /dev/null 2>&1 | grep -E "SSL connection|ALPN"

# Let's Encrypt 무료 인증서 발급 (Nginx)
sudo certbot --nginx -d example.com -d www.example.com
sudo certbot renew --dry-run          # 자동 갱신 테스트

# Nginx 권장 설정 일부
# ssl_protocols TLSv1.2 TLSv1.3;
# add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;`,
      },
    ],
    points: [
      "인증서 만료는 흔한 장애 원인이다. 자동 갱신과 만료 알림을 둔다.",
      "TLS 1.0/1.1은 끄고 1.2·1.3만 허용한다.",
      "HSTS로 사용자가 http로 접속해도 https로 강제한다.",
    ],
    qa: [
      { q: "HTTPS에서 대칭키와 비대칭키는 각각 어디에 쓰이나요?", a: "비대칭키(공개키·개인키)는 서버 인증서로 서버 신원을 증명하고 세션 키를 안전하게 합의하는 핸드셰이크에 쓰입니다. 실제 데이터 암호화는 계산이 빠른 대칭키(세션 키)로 합니다. TLS 1.3에서는 ECDHE로 양쪽이 같은 세션 키를 계산해 전방 비밀성을 보장합니다." },
    ],
    related: ["URL 입력부터 화면까지", "HTTP 버전별 차이", "프록시와 리버스 프록시(Nginx)"],
  },

  DNS: {
    summary: "DNS는 example.com 같은 도메인 이름을 IP 주소로 바꿔 주는 분산 전화번호부다. 리졸버가 루트 → TLD(.com) → 권한 네임서버 순으로 물어 답을 찾고, 결과는 TTL 동안 여러 계층에 캐시된다.",
    level: "기초",
    tags: ["네트워크", "DNS"],
    updated: "2026-12-10",
    analogy: "114 안내 서비스의 계층 구조다. \"서울시 강남구 ○○식당 번호요\" → 전국 안내(루트)가 \"서울 안내로\" → 서울 안내(TLD)가 \"강남구 안내로\" → 강남구 안내(권한 서버)가 번호를 알려 준다. 한 번 들은 번호는 메모(캐시)해 두고 한동안 다시 묻지 않는다.",
    why: "배포 후 \"새 서버로 안 바뀌어요\"는 대부분 DNS 캐시(TTL) 때문이다. 서버 이전, 장애 시 페일오버, CDN·로드밸런서 연결이 모두 DNS 레코드 설정이라 레코드 종류와 TTL을 알아야 한다.",
    flow: [
      { title: "로컬 캐시", desc: "브라우저 → OS(/etc/hosts 포함) 캐시 확인." },
      { title: "재귀 리졸버", desc: "ISP·8.8.8.8 같은 리졸버에 질의, 리졸버 캐시 확인." },
      { title: "루트 서버", desc: "\".com은 이 TLD 서버에 물어봐\"." },
      { title: "TLD 서버", desc: "\"example.com은 이 네임서버(NS)가 담당\"." },
      { title: "권한 네임서버", desc: "A 레코드로 IP 응답 → 각 계층에 TTL 동안 캐시." },
    ],
    flowNote: "도메인을 이전하기 전에 TTL을 미리 짧게(예: 60초) 낮춰 두면 전환이 빠르다.",
    concepts: [
      { term: "A / AAAA", desc: "도메인 → IPv4 / IPv6." },
      { term: "CNAME", desc: "도메인 → 다른 도메인 별칭. 루트 도메인에는 못 씀(ALIAS/ANAME 대체)." },
      { term: "MX / TXT / NS", desc: "메일 서버 / 인증·SPF 등 텍스트 / 네임서버 위임." },
      { term: "TTL", desc: "캐시 유지 시간(초)." },
    ],
    code: [
      {
        file: "dns.sh",
        lang: "Shell",
        code: `dig example.com                  # A 레코드 + TTL
dig +short example.com AAAA
dig www.example.com CNAME
dig example.com MX
dig +trace example.com           # 루트부터 단계별 질의 과정

# 특정 리졸버에게 묻기 (캐시 차이 비교)
dig @8.8.8.8 example.com +short
dig @1.1.1.1 example.com +short

# 로컬 캐시 비우기 (macOS)
sudo dscacheutil -flushcache; sudo killall -HUP mDNSResponder

# 쿠버네티스 내부 DNS
# my-svc.my-namespace.svc.cluster.local → Service ClusterIP`,
      },
    ],
    points: [
      "\"내 컴퓨터만 옛 서버로 가요\"면 로컬·리졸버 캐시를 의심한다.",
      "서비스 도메인은 로드밸런서·CDN에 CNAME(또는 ALIAS)으로 연결한다.",
      "JVM은 DNS 결과를 캐시한다(networkaddress.cache.ttl). 오토스케일 환경에서는 너무 길지 않게.",
    ],
    qa: [
      { q: "DNS 조회 과정을 설명해 주세요.", a: "브라우저와 OS 캐시를 먼저 확인하고 없으면 재귀 리졸버에 질의합니다. 리졸버는 캐시에 없으면 루트 네임서버, TLD 네임서버, 해당 도메인의 권한 네임서버 순으로 반복 질의해 IP를 얻고, 결과를 TTL 동안 캐시한 뒤 클라이언트에 돌려줍니다." },
    ],
    related: ["URL 입력부터 화면까지", "CDN", "Service와 Ingress"],
  },

  CORS: {
    summary: "CORS는 브라우저가 다른 출처(프로토콜+도메인+포트)의 API를 호출할 때, 서버가 Access-Control-Allow-Origin 같은 응답 헤더로 허락한 경우에만 결과를 읽게 하는 브라우저 보안 정책이다. 서버 간 호출이나 curl에는 적용되지 않는다.",
    level: "기초",
    tags: ["웹", "보안", "HTTP"],
    updated: "2026-12-10",
    analogy: "아파트 경비원(브라우저)이 외부 방문객(다른 출처의 스크립트)에게 택배를 내주기 전에, 받는 집(서버)에 \"이 사람에게 줘도 되나요?\"라고 확인하는 것이다. 집주인이 허락 명단(Allow-Origin)에 올려 둬야 내준다. 경비원이 없는 곳(서버 간 통신)에는 이 절차가 없다.",
    why: "프론트(localhost:3000)와 백엔드(localhost:8080)를 따로 띄우는 순간 만나는 첫 오류다. 원인을 모르고 와일드카드(*)로 다 열면 쿠키 인증과 함께 쓸 수 없고, 보안 구멍이 생긴다.",
    flow: [
      { title: "출처 비교", desc: "페이지 출처와 요청 URL 출처가 다르면 CORS 대상." },
      { title: "단순 요청", desc: "GET/POST + 기본 헤더면 바로 요청, 응답 헤더로 판단." },
      { title: "Preflight", desc: "PUT/DELETE, Content-Type: application/json, 커스텀 헤더면 OPTIONS 먼저." },
      { title: "서버 응답", desc: "Allow-Origin, Allow-Methods, Allow-Headers, Allow-Credentials." },
      { title: "브라우저 판단", desc: "허용되면 실제 요청·응답 노출, 아니면 콘솔 CORS 에러." },
    ],
    flowNote: "CORS 에러가 나도 요청 자체는 서버에 도착했을 수 있다. 브라우저가 응답을 JS에 보여 주지 않을 뿐이다.",
    concepts: [
      { term: "출처(Origin)", desc: "scheme + host + port. http와 https, 포트가 다르면 다른 출처." },
      { term: "Preflight", desc: "OPTIONS 요청으로 미리 허락을 묻는 과정. Max-Age로 캐시." },
      { term: "credentials", desc: "쿠키 포함 요청은 Allow-Origin에 * 불가, 정확한 출처 + Allow-Credentials: true." },
      { term: "프록시 우회", desc: "개발 중 Vite/Next 프록시로 같은 출처처럼 보이게." },
    ],
    code: [
      {
        file: "CorsConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
class CorsConfig {
    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(List.of("https://ygnote.dev", "http://localhost:3000")); // * 금지 (쿠키 사용 시)
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE"));
        c.setAllowedHeaders(List.of("Content-Type", "Authorization", "X-Requested-With"));
        c.setAllowCredentials(true);
        c.setMaxAge(3600L);                          // preflight 1시간 캐시
        UrlBasedCorsConfigurationSource src = new UrlBasedCorsConfigurationSource();
        src.registerCorsConfiguration("/api/**", c);
        return src;
    }
}

// Spring Security를 쓰면 필터 체인에서도 켜야 한다
// http.cors(Customizer.withDefaults());

// 프론트: 쿠키 포함
// fetch("https://api.ygnote.dev/me", { credentials: "include" })`,
      },
    ],
    points: [
      "CORS는 서버를 보호하는 장치가 아니라 브라우저 사용자를 보호하는 장치다. 서버 인증은 별도로 한다.",
      "Spring Security를 쓰면 Security 설정에서도 cors()를 켜야 preflight가 401로 막히지 않는다.",
      "가능하면 같은 도메인 아래 경로(/api)로 프록시해 CORS 자체를 없애는 구성이 단순하다.",
    ],
    qa: [
      { q: "CORS preflight 요청이란?", a: "브라우저가 PUT·DELETE 같은 메서드나 application/json 같은 Content-Type, 커스텀 헤더를 쓰는 교차 출처 요청을 보내기 전에, OPTIONS 메서드로 서버에 허용 여부를 먼저 묻는 요청입니다. 서버가 허용 출처·메서드·헤더를 응답하면 실제 요청을 보내며, Max-Age로 결과를 캐시할 수 있습니다." },
    ],
    related: ["쿠키·세션·토큰", "프록시와 리버스 프록시(Nginx)", "HTTP 메서드와 상태 코드"],
  },

  "쿠키·세션·토큰": {
    summary: "HTTP는 상태가 없어서 로그인 상태를 유지하려면 요청마다 \"누구인지\" 알려 줘야 한다. 쿠키는 브라우저가 자동으로 보내는 저장소, 세션은 서버가 사용자 정보를 저장하고 ID만 쿠키로 주는 방식, 토큰(JWT)은 사용자 정보를 서명해 클라이언트가 들고 다니는 방식이다.",
    level: "기초",
    tags: ["인증", "보안", "웹"],
    updated: "2026-12-10",
    analogy: "세션은 호텔 카드키다. 카드에는 번호만 있고, 누가 몇 호인지는 프런트(서버) 장부에 있다. 장부에서 지우면 즉시 무효. JWT는 여권이다. 정보와 위조 방지 도장(서명)이 여권 자체에 있어 어디서든 확인 가능하지만, 유효기간 전에 무효화하기 어렵다.",
    why: "인증 방식은 확장성(서버 여러 대), 보안(탈취 시 대응), 구현 복잡도의 트레이드오프다. 무조건 JWT를 쓰면 로그아웃·강제 만료가 어려워지고, 세션은 서버 여러 대에서 공유 저장소가 필요하다.",
    flow: [
      { title: "로그인", desc: "아이디·비밀번호 검증." },
      { title: "세션 방식", desc: "서버가 세션 저장(Redis 등) → 세션 ID를 Set-Cookie." },
      { title: "토큰 방식", desc: "서버가 JWT 서명 발급 → 쿠키 또는 Authorization 헤더로 전달." },
      { title: "요청", desc: "쿠키 자동 전송 / Bearer 토큰 헤더." },
      { title: "검증", desc: "세션: 저장소 조회. JWT: 서명·만료 검증(저장소 조회 없음)." },
    ],
    flowNote: "쿠키는 \"전달 수단\", 세션·JWT는 \"인증 상태를 어디에 두느냐\"의 문제다. JWT도 HttpOnly 쿠키에 담아 보낼 수 있다.",
    concepts: [
      { term: "쿠키 속성", desc: "HttpOnly(JS 접근 차단), Secure(HTTPS만), SameSite(CSRF 완화), Max-Age." },
      { term: "세션 저장소", desc: "서버 여러 대면 Redis 등으로 공유(Spring Session)." },
      { term: "JWT 구조", desc: "header.payload.signature. payload는 암호화가 아니라 Base64 인코딩." },
      { term: "Refresh Token", desc: "짧은 액세스 토큰을 재발급하는 긴 토큰. 서버에 저장해 폐기 가능하게." },
    ],
    code: [
      {
        file: "auth-compare.txt",
        lang: "Text",
        code: `# 세션 방식 응답
HTTP/1.1 200 OK
Set-Cookie: SESSION=8f3a...; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=1800

# 이후 요청 (브라우저가 자동 첨부)
GET /api/me
Cookie: SESSION=8f3a...
→ 서버: Redis에서 SESSION=8f3a 조회 → userId=42

# JWT 방식
Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiI0MiIsInJvbGUiOiJVU0VSIiwiZXhwIjoxNzk...
→ 서버: 서명 검증 + exp 확인 → sub=42 (DB/Redis 조회 없음)

# 비교
            세션                      JWT
상태 저장   서버(Redis)                클라이언트
즉시 폐기   쉬움 (삭제)               어려움 (만료까지 유효 → 블랙리스트 필요)
확장성      공유 저장소 필요           서버 무상태
크기        작은 ID                  큼 (클레임 포함)
적합        일반 웹 서비스            서비스 간 인증, 모바일, MSA`,
      },
    ],
    points: [
      "JWT payload에는 비밀번호·개인정보를 넣지 않는다(누구나 디코딩 가능).",
      "액세스 토큰은 짧게(수 분~1시간), 리프레시 토큰은 서버에 저장해 폐기 가능하게.",
      "쿠키 기반이면 SameSite와 CSRF 토큰으로 CSRF를 막는다.",
    ],
    qa: [
      { q: "세션 기반 인증과 JWT 기반 인증의 장단점은?", a: "세션은 서버가 상태를 저장해 즉시 로그아웃·강제 만료가 쉽지만, 서버가 여러 대면 Redis 같은 공유 저장소가 필요합니다. JWT는 서버가 상태를 저장하지 않아 확장이 쉽고 서비스 간 전달이 편하지만, 발급 후 만료 전까지 무효화가 어려워 짧은 만료와 리프레시 토큰, 블랙리스트를 함께 설계해야 합니다." },
    ],
    related: ["CORS", "Redis 캐시 전략", "HTTPS와 TLS"],
  },

  "프록시와 리버스 프록시(Nginx)": {
    summary: "포워드 프록시는 클라이언트 앞에서 클라이언트를 대신해 외부로 요청하고, 리버스 프록시는 서버 앞에서 외부 요청을 받아 뒤의 서버로 전달한다. Nginx는 대표적인 리버스 프록시로 TLS 종료, 로드밸런싱, 정적 파일 제공, 캐시, 요청 제한을 맡는다.",
    level: "중급",
    tags: ["Nginx", "네트워크", "인프라"],
    updated: "2026-12-10",
    analogy: "포워드 프록시는 회사 직원 대신 외부에 전화를 걸어 주는 비서(직원 정체를 숨김), 리버스 프록시는 회사 대표 번호의 교환원이다. 외부인은 교환원만 알고, 교환원이 담당 부서(서버)로 연결해 준다.",
    why: "Spring Boot 앱을 80/443 포트로 직접 노출하면 TLS 설정, 정적 파일, 무중단 배포, 여러 앱 라우팅을 앱마다 처리해야 한다. 앞에 Nginx를 두면 이 공통 관심사를 한곳에서 처리하고 앱은 비즈니스 로직에 집중한다.",
    flow: [
      { title: "요청 수신", desc: "Nginx가 443에서 TLS 복호화(TLS 종료)." },
      { title: "라우팅", desc: "server_name, location 경로로 대상 결정(/api → 백엔드, / → 프론트)." },
      { title: "업스트림 선택", desc: "upstream 그룹에서 라운드로빈·least_conn 등으로 서버 선택." },
      { title: "헤더 추가", desc: "X-Forwarded-For, X-Forwarded-Proto, Host 전달." },
      { title: "응답 전달", desc: "gzip 압축, 캐시 헤더 적용 후 클라이언트로." },
    ],
    flowNote: "앱은 원래 클라이언트 IP를 X-Forwarded-For로 알게 된다. Spring은 server.forward-headers-strategy=framework 설정으로 이를 반영한다.",
    concepts: [
      { term: "TLS 종료", desc: "프록시에서 HTTPS를 풀고 내부는 HTTP." },
      { term: "upstream", desc: "뒤쪽 서버 그룹과 분산 방식." },
      { term: "X-Forwarded-*", desc: "원래 클라이언트 IP·프로토콜 정보를 전달하는 헤더." },
      { term: "proxy_read_timeout", desc: "백엔드 응답 대기 시간. 초과 시 504." },
    ],
    code: [
      {
        file: "nginx.conf",
        lang: "Config",
        code: `upstream api_servers {
    least_conn;
    server 10.0.1.11:8080 max_fails=3 fail_timeout=10s;
    server 10.0.1.12:8080 max_fails=3 fail_timeout=10s;
    keepalive 32;                       # 백엔드 연결 재사용
}

server {
    listen 443 ssl;
    http2 on;
    server_name ygnote.dev;
    ssl_certificate     /etc/letsencrypt/live/ygnote.dev/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/ygnote.dev/privkey.pem;

    location /api/ {
        proxy_pass http://api_servers;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_read_timeout 30s;
    }

    location /static/ {
        root /var/www;
        expires 30d;                    # 정적 파일 직접 제공 + 캐시
    }
}

server { listen 80; server_name ygnote.dev; return 301 https://$host$request_uri; }`,
      },
    ],
    points: [
      "502는 백엔드 연결 실패(앱 다운), 504는 백엔드 응답 시간 초과다. 로그에서 upstream 메시지를 본다.",
      "WebSocket을 프록시할 때는 Upgrade·Connection 헤더를 넘겨야 한다.",
      "설정 변경은 nginx -t로 문법 확인 후 nginx -s reload(무중단).",
    ],
    qa: [
      { q: "포워드 프록시와 리버스 프록시의 차이는?", a: "포워드 프록시는 클라이언트 쪽에 위치해 클라이언트를 대신해 외부 서버에 요청하며, 캐시나 접근 제어, 클라이언트 신원 은닉에 씁니다. 리버스 프록시는 서버 쪽에 위치해 외부 요청을 받아 내부 서버로 전달하며, 로드밸런싱, TLS 종료, 캐시, 서버 구조 은닉에 씁니다." },
    ],
    related: ["로드밸런싱", "HTTPS와 TLS", "ALB"],
  },

  CDN: {
    summary: "CDN은 전 세계에 흩어진 엣지 서버에 콘텐츠를 캐시해 두고, 사용자와 가장 가까운 엣지에서 응답하게 하는 네트워크다. 정적 파일(이미지·JS·CSS) 전송을 빠르게 하고 원본 서버 부하를 줄이며, DDoS 방어와 TLS 종료도 맡는다.",
    level: "기초",
    tags: ["CDN", "성능", "캐시"],
    updated: "2026-12-10",
    analogy: "본사 창고(원본 서버) 하나에서 전국 배송하는 대신 지역마다 물류센터(엣지)를 두는 것이다. 자주 팔리는 물건은 지역 센터에 미리 쌓아 두고 당일 배송한다. 센터에 없으면 본사에서 가져와 쌓아 둔다.",
    why: "서울 서버에서 미국 사용자에게 이미지를 주면 왕복 지연이 200ms 이상이다. CDN은 거리를 줄여 LCP를 개선하고, 트래픽 대부분을 엣지가 처리해 원본 서버 비용과 장애 위험을 줄인다.",
    flow: [
      { title: "DNS", desc: "도메인이 CDN으로 CNAME → 가장 가까운 엣지 IP로 응답." },
      { title: "엣지 캐시 확인", desc: "캐시 키(URL 등)로 저장된 응답이 있는지." },
      { title: "HIT", desc: "있고 신선하면 엣지에서 바로 응답." },
      { title: "MISS", desc: "없으면 원본(오리진)에 요청 → 응답을 캐시 후 전달." },
      { title: "만료·무효화", desc: "Cache-Control max-age 만료 또는 수동 무효화(invalidation)." },
    ],
    flowNote: "파일 이름에 해시를 넣으면(app.3f9a.js) 영구 캐시(max-age=1년, immutable)를 걸고, 배포 시 새 이름으로 자연스럽게 교체된다.",
    concepts: [
      { term: "엣지 / 오리진", desc: "사용자 가까운 캐시 서버 / 원본 서버." },
      { term: "Cache-Control", desc: "public, max-age, s-maxage(CDN용), no-store." },
      { term: "캐시 키", desc: "URL·쿼리·헤더 조합. 불필요한 쿼리는 빼야 HIT율 상승." },
      { term: "무효화", desc: "배포 후 특정 경로 캐시 삭제. 비용·시간이 드므로 해시 파일명이 우선." },
    ],
    code: [
      {
        file: "cache-headers.txt",
        lang: "Text",
        code: `# 해시가 붙은 정적 파일: 영구 캐시
/_next/static/chunks/app-3f9a1c.js
Cache-Control: public, max-age=31536000, immutable

# HTML: 항상 재검증 (새 배포 반영)
/index.html
Cache-Control: no-cache                    # 캐시는 하되 매번 ETag로 확인

# API 응답을 CDN에서만 60초 캐시
/api/products
Cache-Control: public, s-maxage=60, stale-while-revalidate=300

# 개인 데이터: 절대 공유 캐시 금지
/api/me
Cache-Control: private, no-store

# 확인
curl -sI https://cdn.example.com/logo.png | grep -iE "cache-control|age|x-cache|cf-cache-status"
# X-Cache: Hit from cloudfront / cf-cache-status: HIT`,
      },
    ],
    points: [
      "개인화된 응답(쿠키 기반)은 CDN에 캐시되지 않게 private/no-store를 명시한다.",
      "정적 파일은 해시 파일명 + 긴 max-age, HTML은 no-cache.",
      "HIT율과 오리진 요청 수를 모니터링해 캐시 키·TTL을 조정한다.",
    ],
    qa: [
      { q: "CDN 캐시를 배포 후 즉시 갱신하려면?", a: "정적 파일은 파일명에 콘텐츠 해시를 넣어 배포마다 새 URL을 쓰게 하면 무효화 없이 즉시 반영됩니다. HTML처럼 고정 URL은 짧은 TTL이나 no-cache로 재검증하게 하고, 꼭 필요할 때만 CDN의 무효화(invalidation) 기능으로 해당 경로를 삭제합니다." },
    ],
    related: ["CloudFront", "캐시 계층", "DNS"],
  },

  "REST vs gRPC vs GraphQL": {
    summary: "REST는 리소스 URL과 HTTP 메서드로 통신하는 가장 보편적인 방식, gRPC는 Protocol Buffers와 HTTP/2로 빠르고 타입이 강한 서비스 간 통신, GraphQL은 클라이언트가 필요한 필드만 쿼리로 요청하는 방식이다. 외부 공개 API는 REST, 내부 MSA는 gRPC, 화면마다 데이터가 다른 프론트엔드는 GraphQL이 흔한 선택이다.",
    level: "중급",
    tags: ["API", "gRPC", "GraphQL"],
    updated: "2026-12-10",
    analogy: "REST는 정해진 메뉴판에서 고르는 식당(세트 구성 고정), GraphQL은 뷔페(원하는 것만 담기), gRPC는 주방끼리 쓰는 전용 주문 단말기(사람이 읽기는 어렵지만 빠르고 정확)다.",
    why: "REST는 화면에 따라 과다/과소 조회(over/under-fetching)가 생기고, 서비스 간 대량 호출에서는 JSON 직렬화 비용이 크다. 각 방식의 강점을 알아야 API 경계마다 맞는 도구를 고른다.",
    flow: [
      { title: "REST", desc: "GET /users/1, GET /users/1/orders — 리소스마다 엔드포인트." },
      { title: "GraphQL", desc: "POST /graphql { user(id:1) { name orders { id } } } — 한 번에 필요한 만큼." },
      { title: "gRPC", desc: ".proto로 서비스·메시지 정의 → 코드 생성 → 바이너리로 호출." },
      { title: "비교 축", desc: "성능, 타입 안정성, 캐시, 브라우저 지원, 학습 비용." },
    ],
    flowNote: "gRPC는 브라우저에서 직접 쓰기 어렵다(gRPC-Web 프록시 필요). GraphQL은 HTTP 캐시 활용이 어렵고 N+1 쿼리 방지(DataLoader)가 필요하다.",
    concepts: [
      { term: "over/under-fetching", desc: "필요 이상 받거나, 부족해서 여러 번 호출." },
      { term: "Protocol Buffers", desc: "스키마 기반 바이너리 직렬화. JSON보다 작고 빠름." },
      { term: "스트리밍", desc: "gRPC는 서버·클라이언트·양방향 스트리밍 지원." },
      { term: "스키마", desc: "REST는 OpenAPI, GraphQL은 SDL, gRPC는 .proto." },
    ],
    code: [
      {
        file: "order.proto",
        lang: "Text",
        code: `// gRPC: 서비스 계약
syntax = "proto3";
package order.v1;

service OrderService {
  rpc GetOrder (GetOrderRequest) returns (Order);
  rpc WatchStatus (GetOrderRequest) returns (stream OrderStatus);   // 서버 스트리밍
}
message GetOrderRequest { int64 id = 1; }
message Order { int64 id = 1; string status = 2; int64 amount = 3; }
message OrderStatus { string status = 1; }

# GraphQL: 클라이언트가 고르는 필드
query {
  user(id: 1) {
    name
    orders(last: 3) { id amount }
  }
}

# REST: 같은 화면을 위해 여러 번 호출
GET /api/users/1
GET /api/users/1/orders?limit=3

# 선택 가이드
# 외부 공개·캐시·단순 CRUD      → REST (+ OpenAPI)
# 내부 서비스 간 고성능·스트리밍  → gRPC
# 다양한 화면이 한 백엔드를 공유   → GraphQL (BFF)`,
      },
    ],
    points: [
      "하나만 고를 필요는 없다. 외부는 REST, 내부는 gRPC처럼 경계별로 섞는다.",
      "GraphQL은 쿼리 깊이·비용 제한을 두지 않으면 서버를 과부하시킬 수 있다.",
      "gRPC는 .proto를 별도 저장소로 관리해 여러 서비스가 계약을 공유한다.",
    ],
    qa: [
      { q: "gRPC가 REST보다 빠른 이유는?", a: "JSON 대신 바이너리 직렬화인 Protocol Buffers를 써서 메시지가 작고 파싱이 빠르며, HTTP/2 위에서 하나의 연결로 멀티플렉싱과 헤더 압축을 활용하기 때문입니다. 스키마로 클라이언트 코드를 생성해 타입 안정성도 높습니다." },
    ],
    related: ["HTTP 메서드와 상태 코드", "HTTP 버전별 차이", "MSA vs 모놀리식"],
  },

  "WebSocket과 실시간 통신": {
    summary: "실시간 통신은 폴링(주기적 요청), 롱 폴링, SSE(서버 → 클라이언트 단방향 스트림), WebSocket(양방향 지속 연결)으로 구현한다. 채팅·협업 편집처럼 양방향이면 WebSocket, 알림·진행률·AI 응답 스트리밍처럼 서버 푸시만 필요하면 SSE가 단순하다.",
    level: "중급",
    tags: ["WebSocket", "SSE", "실시간"],
    updated: "2026-12-10",
    analogy: "폴링은 \"택배 왔어요?\"라고 5분마다 전화하는 것, SSE는 택배사가 도착할 때마다 문자를 보내 주는 것, WebSocket은 서로 전화를 끊지 않고 계속 통화하는 것이다.",
    why: "HTTP는 클라이언트가 물어야 서버가 답하는 구조라, 서버에서 생긴 이벤트를 즉시 보내기 어렵다. 잘못 고르면 폴링으로 서버가 과부하되거나, 필요 없는 WebSocket 인프라(스티키 세션, 메시지 브로커)를 떠안게 된다.",
    flow: [
      { title: "핸드셰이크", desc: "HTTP GET + Upgrade: websocket → 101 Switching Protocols." },
      { title: "지속 연결", desc: "같은 TCP 연결로 양방향 프레임 송수신." },
      { title: "하트비트", desc: "ping/pong으로 연결 유지·끊김 감지." },
      { title: "서버 확장", desc: "서버 여러 대면 Redis Pub/Sub·Kafka로 메시지 브로드캐스트." },
      { title: "재연결", desc: "끊기면 클라이언트가 지수 백오프로 재연결, 놓친 메시지 보충." },
    ],
    flowNote: "WebSocket 연결은 특정 서버에 붙어 있다. 서버 A에 연결된 사용자에게 서버 B에서 생긴 메시지를 보내려면 서버 간 메시지 브로커가 필요하다.",
    concepts: [
      { term: "SSE", desc: "text/event-stream. 자동 재연결·이벤트 ID 지원, HTTP 그대로." },
      { term: "STOMP", desc: "WebSocket 위 메시징 프로토콜. Spring에서 구독·목적지 라우팅." },
      { term: "스티키 세션", desc: "로드밸런서가 같은 클라이언트를 같은 서버로 보내는 설정." },
      { term: "백오프", desc: "재연결 간격을 점점 늘려 서버 폭주 방지." },
    ],
    code: [
      {
        file: "NotificationController.java",
        lang: "Spring Boot 3",
        code: `// SSE: 서버 → 클라이언트 알림
@RestController
class NotificationController {
    private final Map<Long, SseEmitter> emitters = new ConcurrentHashMap<>();

    @GetMapping(value = "/api/notifications/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    SseEmitter subscribe(@AuthenticationPrincipal UserPrincipal user) {
        SseEmitter emitter = new SseEmitter(30 * 60_000L);
        emitters.put(user.id(), emitter);
        emitter.onCompletion(() -> emitters.remove(user.id()));
        emitter.onTimeout(() -> emitters.remove(user.id()));
        return emitter;
    }

    // 다른 서버에서 발생한 이벤트도 받으려면 Redis Pub/Sub 리스너에서 호출
    void push(long userId, String message) throws IOException {
        SseEmitter e = emitters.get(userId);
        if (e != null) e.send(SseEmitter.event().name("notice").data(message));
    }
}

// 브라우저
// const es = new EventSource("/api/notifications/stream", { withCredentials: true });
// es.addEventListener("notice", e => toast(e.data));   // 끊기면 자동 재연결

// Nginx에서 WebSocket 프록시
// proxy_http_version 1.1;
// proxy_set_header Upgrade $http_upgrade;
// proxy_set_header Connection "upgrade";
// proxy_read_timeout 3600s;`,
      },
    ],
    points: [
      "서버 → 클라이언트 단방향이면 SSE부터 검토한다. HTTP 인프라를 그대로 쓴다.",
      "서버가 여러 대면 Redis Pub/Sub, Kafka 등으로 이벤트를 모든 인스턴스에 전파한다.",
      "프록시·로드밸런서의 idle timeout이 연결을 끊지 않게 하트비트를 보낸다.",
    ],
    qa: [
      { q: "WebSocket과 SSE의 차이와 선택 기준은?", a: "WebSocket은 하나의 연결로 클라이언트와 서버가 양방향으로 메시지를 주고받고, SSE는 HTTP 위에서 서버가 클라이언트로만 이벤트를 스트리밍합니다. 채팅처럼 양방향 실시간이 필요하면 WebSocket, 알림이나 진행률처럼 서버 푸시만 필요하면 자동 재연결을 지원하고 기존 HTTP 인프라를 그대로 쓰는 SSE가 간단합니다." },
    ],
    related: ["채팅 시스템", "TCP vs UDP", "프록시와 리버스 프록시(Nginx)"],
  },
};
