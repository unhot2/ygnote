import type { Article } from "../types";

/** Infra 탭: 네트워크 기초 */
export const INFRA_NETWORK_ARTICLES: Record<string, Article> = {
  "IP와 포트": {
    summary: "IP 주소는 인터넷에서 내 컴퓨터나 서버를 찾아가는 '집 주소'이고, 포트는 그 컴퓨터 안에서 실행 중인 여러 프로그램 중 정확히 어떤 프로그램에 연결할지 고르는 '방 번호'예요. 이 두 가지가 합쳐져야 원하는 서버의 원하는 프로그램까지 정확히 찾아갈 수 있어요.",
    level: "기초",
    tags: ["네트워크", "기초"],
    updated: "2026-12-10",
    analogy: "IP는 아파트 도로명 주소, 포트는 '몇 동 몇 호'와 같아요. 택배 기사가 주소만 보고 건물 앞에 도착해도 호수를 모르면 누구에게 전달할지 모르듯, 데이터도 IP로 서버 컴퓨터를 찾은 뒤 포트 번호를 보고 웹 서버(80번)나 데이터베이스(5432번) 같은 프로그램에 들어갑니다.",
    why: "개발하다 보면 \"서버를 켰는데 접속이 안 돼요\"라는 상황을 정말 자주 만나요. 대부분은 서버가 내 컴퓨터 내부 전용 주소(127.0.0.1)만 열어 두었거나, 방화벽에서 해당 포트 번호를 막아 두었거나, 다른 프로그램이 이미 그 포트를 쓰고 있어서 생기는 문제예요.",
    flow: [
      { title: "1. 도메인을 숫자 주소(IP)로 바꾸기", desc: "주소창에 입력한 사이트 이름을 인터넷 주소록(DNS)에 물어봐서 실제 서버의 IP 주소를 알아내요." },
      { title: "2. 길 찾아가기(라우팅)", desc: "같은 집이나 회사 안의 기기면 바로 전달하고, 멀리 있는 서버면 공유기(게이트웨이)를 거쳐 인터넷으로 나갑니다." },
      { title: "3. 공유기의 주소 바꿔치기(NAT)", desc: "집이나 회사 안에서 쓰는 사설 IP(192.168.x.x 등)는 밖에서 못 쓰기 때문에, 공유기가 인터넷용 공인 IP로 바꿔서 내보내요." },
      { title: "4. 포트 번호 보고 프로그램에 전달", desc: "목적지 서버에 도착하면 운영체제가 포트 번호(예: 8080)를 확인해 그 번호를 기다리고 있는 프로그램에 데이터를 넘겨줍니다." },
      { title: "5. 내 컴퓨터의 임시 포트로 답장 받기", desc: "서버가 응답을 보낼 때는 내 컴퓨터가 요청할 때 잠깐 열어 둔 임시 포트(49152번 이후 번호)로 다시 돌아와요." },
    ],
    flowNote: "서버 프로그램을 127.0.0.1(내 컴퓨터 자신)에 묶어 두면 내 컴퓨터 안에서만 접속할 수 있어요. 다른 기기나 도커(Docker) 밖에서 접속하게 하려면 '모든 네트워크 문을 연다'는 뜻의 0.0.0.0으로 설정해야 해요.",
    concepts: [
      { term: "IPv4 / IPv6", desc: "IP 주소의 버전이에요. 숫자가 4칸인 IPv4(예: 192.168.0.1)는 약 43억 개라 부족해져서, 훨씬 많이 만들 수 있는 IPv6가 함께 쓰여요." },
      { term: "사설 IP (내부 전용 주소)", desc: "집, 회사, 클라우드 내부망처럼 닫힌 공간에서만 쓰는 IP(10.x.x.x, 192.168.x.x 등)예요. 인터넷에서 이 주소로 바로 찾아올 수는 없어요." },
      { term: "CIDR (네트워크 범위 표기)", desc: "10.0.0.0/16처럼 IP 주소 묶음의 크기를 적는 방식이에요. 뒤의 숫자가 작을수록 사용할 수 있는 IP 개수가 넓어져요." },
      { term: "잘 알려진 포트 (Well-known 포트)", desc: "22번은 원격 접속(SSH), 80번은 일반 웹(HTTP), 443번은 보안 웹(HTTPS), 3306번은 MySQL처럼 다 같이 쓰기로 약속한 기본 포트 번호예요." },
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
      "\"Address already in use(이미 사용 중인 주소)\" 에러가 나면 ss나 lsof 명령어로 어떤 프로그램이 그 포트를 차지하고 있는지 찾아 종료하면 돼요.",
      "외부에서 서버 접속이 안 될 때는 ① 서버가 0.0.0.0으로 열려 있는지 ② 방화벽·클라우드 보안그룹에서 포트를 허용했는지 ③ 올바른 IP로 가는지 순서대로 확인하세요.",
      "리눅스에서는 1024번보다 작은 포트(80, 443 등)를 열 때 관리자(root) 권한이 필요해요. 그래서 앱은 8080 포트로 띄우고 앞단의 웹 서버(Nginx 등)가 80/443 포트로 받아 넘겨주는 방식을 많이 써요.",
    ],
    qa: [
      { q: "공인 IP와 사설 IP는 왜 나누어 쓰나요?", a: "전 세계 인터넷 기기에 모두 고유한 공인 IP를 주기에는 IPv4 주소 개수가 부족하고, 내부 서버를 외부에 바로 노출하면 보안에도 위험하기 때문이에요. 그래서 집이나 회사 내부에서는 사설 IP를 자유롭게 나눠 쓰고, 인터넷으로 나갈 때만 공유기(NAT 장비)가 대표 공인 IP로 바꿔서 통신합니다." },
    ],
    related: ["TCP vs UDP", "DNS", "VPC와 보안그룹"],
  },

  "URL 입력부터 화면까지": {
    summary: "브라우저 주소창에 주소를 치고 엔터를 누르면, 서버의 숫자 주소를 찾고(DNS) → 연결 통로를 뚫고(TCP) → 암호를 맞춘 뒤(TLS) → 화면 데이터를 요청해 받아서(HTTP) → 화면에 그리는 순서로 진행돼요. 사이트가 느릴 때 어느 구간이 문제인지 쪼개서 파악하는 기본 지도 역할을 합니다.",
    level: "기초",
    tags: ["네트워크", "HTTP", "면접"],
    updated: "2026-12-10",
    analogy: "맛집에 전화로 배달을 시키는 과정과 똑같아요. 먼저 전화번호부에서 가게 번호를 찾고(DNS) → 전화를 걸어 연결한 다음(TCP) → 단골 확인 암호를 맞히고(TLS) → 메뉴를 주문하면(HTTP 요청) → 주방에서 요리해(서버 처리) 배달해 주고(응답) → 우리가 식탁에 접시를 예쁘게 차리는 것(브라우저 렌더링)이에요.",
    why: "\"우리 사이트가 너무 느려요\"라는 말을 들었을 때, 원인이 인터넷 연결인지 서버 계산인지 화면 그리기인지 모르면 엉뚱한 곳을 고치게 돼요. 이 흐름을 알고 있으면 'DNS가 느린가? 서버 응답이 느린가? 이미지가 큰가?'처럼 구간별로 정확히 범인을 찾을 수 있어요.",
    flow: [
      { title: "1. 주소 쪼개서 읽기 (URL 해석)", desc: "입력한 주소를 통신 방식(https), 사이트 이름(도메인), 세부 경로(/login 등)로 나누어 확인해요." },
      { title: "2. 서버 IP 주소 찾기 (DNS 조회)", desc: "브라우저와 컴퓨터에 저장된 기억(캐시)을 먼저 뒤져보고, 없으면 인터넷 주소록(DNS)에 물어 IP 주소를 받아와요." },
      { title: "3. 서버와 연결 통로 열기 (TCP 연결)", desc: "서버와 3번 인사(3-way handshake)를 주고받으며 데이터가 빠짐없이 오갈 수 있는 연결 통로를 만들어요." },
      { title: "4. 비밀 대화 암호 맞추기 (TLS 핸드셰이크)", desc: "HTTPS 사이트라면 가짜 서버가 아닌지 인증서를 확인하고, 둘만 아는 암호 키를 정해요." },
      { title: "5. 페이지 요청하고 데이터 받기 (HTTP)", desc: "드디어 웹페이지(HTML)를 달라고 요청을 보내고, 서버가 처리해 돌려준 응답을 받아요." },
      { title: "6. 화면에 그려서 보여 주기 (렌더링)", desc: "받은 HTML과 CSS를 해석해 화면 배치를 계산하고 색칠해요. 중간에 필요한 자바스크립트나 이미지도 추가로 받아옵니다." },
    ],
    flowNote: "크롬 개발자 도구(F12)의 Network 탭 → Timing 항목을 누르면, 주소 찾기(DNS), 연결(Initial connection), 암호 확인(SSL), 서버 대기(TTFB), 다운로드 시간 중 어디서 오래 걸렸는지 막대그래프로 한눈에 볼 수 있어요.",
    concepts: [
      { term: "RTT (왕복 시간)", desc: "내 컴퓨터에서 서버까지 신호가 갔다가 다시 돌아오는 데 걸리는 시간이에요. 인사를 여러 번 주고받을수록 첫 화면이 늦게 뜹니다." },
      { term: "Keep-Alive (연결 재사용)", desc: "한 번 열어 둔 TCP 연결을 바로 끊지 않고 재사용해서, 매번 다시 연결하고 암호 맞추는 시간을 아끼는 기능이에요." },
      { term: "TTFB (첫 바이트까지 시간)", desc: "요청을 보낸 뒤 서버로부터 응답 데이터의 첫 조각이 도착하기까지 걸린 시간이에요. 이 시간이 길면 백엔드나 DB가 느린 거예요." },
      { term: "HSTS (HTTPS 강제 정책)", desc: "사용자가 실수로 보안이 없는 http로 접속해도 브라우저가 알아서 안전한 https로 바꿔서 접속하게 만드는 규칙이에요." },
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
      "면접이나 학습 때는 단계 이름만 외우지 말고, '어디서 기존 기록(캐시)을 재사용해서 속도를 줄이는지' 함께 연결해 두면 좋아요.",
      "페이지가 느릴 때는 추측하지 말고 크롬 개발자 도구 Timing이나 curl 명령어로 어느 구간에서 시간이 깎이는지 먼저 측정하세요.",
      "Keep-Alive, HTTP/2·3, CDN 같은 기술들은 모두 이 앞단(연결하고 데이터를 받아오는 단계)의 기다리는 시간을 줄이기 위해 쓰입니다.",
    ],
    qa: [
      { q: "브라우저에 www.google.com을 입력하면 화면이 뜨기까지 어떤 일이 일어나나요?", a: "먼저 브라우저가 주소에 오타가 없는지 해석한 뒤, 저장해 둔 IP가 없으면 DNS 서버에 물어 구글의 IP 주소를 찾습니다. 그 주소로 TCP 연결과 TLS 보안 암호 확인을 마친 다음 웹페이지를 요청(HTTP)합니다. 서버가 보내준 HTML을 브라우저가 읽고, 필요한 CSS·JS·이미지를 추가로 받아 화면 구조를 계산한 뒤 최종적으로 화면에 그려 줍니다." },
    ],
    related: ["DNS", "HTTPS와 TLS", "TCP vs UDP"],
  },

  "OSI 7계층": {
    summary: "네트워크 통신이 이루어지는 복잡한 과정을 물리적인 선(1계층)부터 사용자 화면의 앱(7계층)까지 7단계로 나누어 정리한 약속이에요. 실제로 개발할 때는 IP 주소를 다루는 3계층, 포트와 연결을 다루는 4계층, HTTP 데이터를 다루는 7계층 구분을 가장 많이 씁니다.",
    level: "기초",
    tags: ["네트워크", "면접"],
    updated: "2026-12-10",
    analogy: "편지를 보내는 과정과 비슷해요. 편지 내용을 쓰고(7계층), 외국어면 번역하고(6계층), 등기로 보낼지 일반으로 보낼지 정한 뒤(4계층), 봉투에 받는 사람 주소를 적고(3계층), 동네 우체국을 거쳐(2계층) 실제 도로 위 트럭(1계층)으로 달리는 거예요. 트럭 기사는 편지 내용을 몰라도 주소만 보고 배달할 수 있죠.",
    why: "인프라 문서를 보면 \"L4 로드밸런서\", \"L7 라우팅\" 같은 말이 빠지지 않고 나와요. 장애가 났을 때도 \"아예 서버 연결 자체가 안 되는 건지(3·4계층), 연결은 되는데 500 에러가 나는 건지(7계층)\" 단계별로 원인을 좁혀 나가려면 이 구분을 알아야 해요.",
    flow: [
      { title: "7계층 응용 (Application)", desc: "HTTP, DNS처럼 우리가 직접 쓰는 웹·앱 서비스가 이해하는 데이터 단계예요." },
      { title: "6계층 표현 / 5계층 세션", desc: "데이터를 암호화·압축하거나 대화 연결을 관리하는 단계예요. 실제 인터넷(TCP/IP 모델)에서는 7계층에 합쳐서 봐요." },
      { title: "4계층 전송 (Transport)", desc: "TCP나 UDP를 사용해 포트 번호를 붙이고, 데이터가 빠짐없이 순서대로 가도록 관리해요." },
      { title: "3계층 네트워크 (Network)", desc: "출발지·목적지 IP 주소를 붙이고, 어느 길(라우터)을 타야 목적지까지 갈지 정해요." },
      { title: "2계층 데이터링크 / 1계층 물리", desc: "같은 네트워크 안에서 기기 고유 번호(MAC 주소)로 전달하고(2계층), 랜선 전기 신호나 와이파이 전파로 보냅니다(1계층)." },
    ],
    flowNote: "데이터를 보낼 때는 위층(7계층)에서 아래층(1계층)으로 내려가며 각 층의 안내 스티커(헤더)를 하나씩 붙이고(캡슐화), 받는 쪽에서는 아래에서 위로 올라가며 스티커를 하나씩 떼어 내면서(역캡슐화) 원래 데이터를 꺼냅니다.",
    concepts: [
      { term: "캡슐화 (포장하기)", desc: "원래 데이터에 TCP 정보, IP 주소, 이더넷 정보를 층마다 겉봉투처럼 덧씌워 보내는 과정이에요." },
      { term: "L4 로드밸런서", desc: "IP 주소와 포트 번호(4계층)만 보고 트래픽을 여러 서버에 나눠 줘요. 데이터 내용을 까보지 않아 아주 빠릅니다." },
      { term: "L7 로드밸런서", desc: "URL 경로(/api, /images)나 HTTP 헤더(7계층)까지 읽어서 똑똑하게 서버를 골라 보내 줘요." },
      { term: "TCP/IP 4계층 모델", desc: "이론용 7계층을 실제 인터넷 동작에 맞게 응용·전송·인터넷·네트워크 접근 4단계로 단순화한 모델이에요." },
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
      "실무에서는 7개를 다 달달 외우기보다 L3(IP), L4(TCP/UDP·포트), L7(HTTP) 세 가지만 확실히 구분해도 충분해요.",
      "서버에 ping(3계층)이 안 간다고 무조건 서버가 죽은 건 아니에요. 보안상 ping 응답만 막아 둔 경우가 많아서 포트 확인(nc)이나 HTTP 요청(curl)으로 확인해야 해요.",
      "단순히 빠른 분산이 필요하면 L4 로드밸런서를, 경로별로 다른 서버로 보내거나 보안 검사를 하려면 L7 로드밸런서를 선택해요.",
    ],
    qa: [
      { q: "L4 로드밸런서와 L7 로드밸런서는 어떻게 다른가요?", a: "L4 로드밸런서는 4계층 정보인 IP와 포트만 보고 요청을 여러 서버에 분배하기 때문에 속도가 빠르고 어떤 프로토콜이든 처리할 수 있어요. 반면 L7 로드밸런서는 7계층인 HTTP 주소(/api 등)나 쿠키·헤더 내용까지 들여다보고 분배하므로 경로별 라우팅이나 HTTPS 인증서 처리 같은 세밀한 기능을 제공할 수 있습니다." },
    ],
    related: ["TCP vs UDP", "로드밸런싱", "IP와 포트"],
  },

  "TCP vs UDP": {
    summary: "TCP는 상대방과 연결을 먼저 확인하고 데이터가 빠지거나 순서가 꼬이면 다시 보내 주는 '꼼꼼하고 믿을 수 있는' 방식이고, UDP는 연결 확인 없이 일단 빠르게 쏘고 보는 '가볍고 빠른' 방식이에요. 웹사이트나 DB 통신은 TCP, 실시간 통화·온라인 게임·영상 스트리밍은 UDP를 많이 써요.",
    level: "기초",
    tags: ["네트워크", "TCP", "면접"],
    updated: "2026-12-10",
    analogy: "TCP는 '등기 우편'과 같아요. 상대가 집에 있는지 확인한 뒤 보내고, 받았는지 서명(ACK)을 받고, 중간에 잃어버리면 다시 보내 줍니다. 반면 UDP는 '길거리 전단지'나 '라디오 방송'이에요. 확인 절차 없이 바로 쏴서 엄청 빠르지만, 몇 장이 바람에 날아가도 다시 보내 주지는 않아요.",
    why: "TCP는 안전하지만 3번 인사하는 시간과 재전송 기다리는 시간 때문에 느려질 수 있어요. 반대로 중요한 결제 데이터를 UDP로 보내면 중간에 유실돼도 알 수 없죠. 서비스 성격에 맞는 선택과, 서버에서 TCP 연결이 너무 많이 쌓여 터지는 현상(TIME_WAIT)을 막기 위해 꼭 알아야 해요.",
    flow: [
      { title: "1. TCP 연결 맺기 (3-way handshake)", desc: "클라이언트(SYN: 연결해도 될까요?) → 서버(SYN-ACK: 좋아요, 준비됐어요) → 클라이언트(ACK: 알겠어요, 보냅니다!) 3번 인사 후 연결돼요." },
      { title: "2. TCP 데이터 주고받기", desc: "조각마다 번호표를 붙여 순서를 맞추고, 받았다는 확인(ACK)이 안 오면 잃어버린 줄 알고 다시 보냅니다." },
      { title: "3. TCP 속도 조절 (흐름·혼잡 제어)", desc: "받는 쪽이 처리 못 할 정도로 빠르면 속도를 줄이고, 인터넷 길이 막혀도 전송량을 자동으로 낮춰요." },
      { title: "4. TCP 연결 끊기 (4-way handshake)", desc: "다 보냈으면 FIN/ACK 인사를 나누고 연결을 닫아요. 혹시 늦게 도착할 잔여 패킷을 대비해 잠깐 대기 상태(TIME_WAIT)를 거칩니다." },
      { title: "5. UDP 전송", desc: "연결 인사도 없고 재전송도 없이 데이터를 한 번에 바로 보냅니다. 순서 보장이 필요하면 앱이 직접 처리해요." },
    ],
    flowNote: "최신 웹 규격인 HTTP/3(QUIC)는 빠른 UDP를 바닥에 깔고, 그 위에 꼭 필요한 신뢰성과 암호화 기능만 직접 구현해서 TCP의 느린 연결 대기 문제를 해결했어요.",
    concepts: [
      { term: "3-way handshake (연결 인사)", desc: "데이터를 보내기 전에 양쪽이 서로 통신할 준비가 되었는지 3단계로 확인하는 과정이에요." },
      { term: "흐름 제어 (Flow Control)", desc: "받는 쪽 컴퓨터가 소화할 수 있는 속도에 맞춰 보내는 쪽이 속도를 조절하는 기능이에요." },
      { term: "혼잡 제어 (Congestion Control)", desc: "중간 네트워크 도로가 막히면 보내는 양을 줄여서 전체 인터넷이 마비되지 않게 하는 기능이에요." },
      { term: "TIME_WAIT 상태", desc: "연결을 먼저 끊은 쪽이 '혹시 길에 남아 늦게 오는 데이터'를 잘못 받지 않으려고 잠깐 기다리는 상태예요." },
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
      "HTTP 요청을 보낼 때마다 매번 새 TCP 연결을 맺고 끊으면 TIME_WAIT 연결이 쌓여 서버 포트가 부족해질 수 있어요. Keep-Alive나 커넥션 풀(연결 재사용 창고)을 꼭 쓰세요.",
      "데이터 하나라도 빠지면 안 되는 로그인·결제·파일 전송은 TCP, 0.1초 지연이 더 치명적인 화상회의·게임은 UDP가 어울려요.",
      "TCP는 데이터가 줄줄이 물줄기(바이트 스트림)처럼 흘러오기 때문에, 프로그램이 '여기서부터 여기까지가 한 메시지'라고 길이 표시나 줄바꿈 등으로 구분해 줘야 해요.",
    ],
    qa: [
      { q: "TCP가 연결을 맺고(3-way) 끊을 때(4-way) 왜 단계 수가 다른가요?", a: "연결할 때는 서버가 '나도 준비됐어(SYN)'와 '네 요청 확인했어(ACK)'를 한 번에 묶어 보낼 수 있어서 3단계(SYN → SYN-ACK → ACK)면 됩니다. 반면 끊을 때는 한쪽이 다 보냈다고(FIN) 해도 반대쪽이 아직 보낼 데이터가 남아 있을 수 있어서, 먼저 확인(ACK)을 보낸 뒤 자기 데이터를 다 보내고 따로 종료 신호(FIN)를 보내기 때문에 4단계가 됩니다." },
    ],
    related: ["OSI 7계층", "HTTP 버전별 차이", "WebSocket과 실시간 통신"],
  },

  "HTTP 메서드와 상태 코드": {
    summary: "HTTP 메서드는 '이 요청으로 무엇을 하고 싶은지'(조회 GET, 생성 POST, 전체 수정 PUT, 일부 수정 PATCH, 삭제 DELETE)를 알리는 동사이고, 상태 코드는 서버가 처리한 결과(2xx 성공, 4xx 요청 오류, 5xx 서버 오류)를 세 자리 숫자로 알려 주는 성적표예요.",
    level: "기초",
    tags: ["HTTP", "REST", "면접"],
    updated: "2026-12-10",
    analogy: "동사무소 창구에서 민원 서류를 내는 것과 같아요. 메서드는 '등본 발급(GET), 신규 신고(POST), 주소 변경(PATCH), 등록 말소(DELETE)' 같은 업무 종류이고, 상태 코드는 직원이 찍어 주는 결과 도장이에요. 200(처리 완료), 400(서류 작성 실수), 401(신분증 안 가져옴), 403(대리인 권한 없음), 500(전산실 고장)처럼 번호만 봐도 무슨 일인지 바로 알 수 있어요.",
    why: "실패했을 때도 무조건 200 성공 코드로 내려주고 본문 글씨로만 '실패'라고 적으면, 브라우저나 모니터링 도구가 에러인 줄 모르고 정상으로 착각해요. 또 여러 번 눌러도 안전한 요청(멱등성)인지 구분하지 않으면 결제 버튼 두 번 클릭에 두 번 결제되는 사고가 납니다.",
    flow: [
      { title: "1. 목적에 맞는 메서드 고르기", desc: "데이터를 보기만 할 땐 GET, 새로 만들 땐 POST, 통째로 바꿀 땐 PUT, 일부만 고칠 땐 PATCH, 지울 땐 DELETE를 선택해요." },
      { title: "2. 서버로 요청 보내기", desc: "선택한 메서드와 주소(/api/orders), 추가 정보(헤더), 보낼 데이터(본문)를 묶어 서버에 보냅니다." },
      { title: "3. 서버에서 검사 및 처리", desc: "로그인 여부, 권한, 입력값 오류가 없는지 검사한 뒤 실제 작업을 처리해요." },
      { title: "4. 결과에 맞는 상태 코드 돌려주기", desc: "성공이면 200/201, 클라이언트 입력 실수면 400대, 서버 프로그램 에러면 500대 코드로 응답해요." },
      { title: "5. 클라이언트가 코드 보고 후속 행동", desc: "401이면 로그인 화면으로 보내고, 503이면 잠시 후 다시 시도하는 식으로 코드에 따라 대응해요." },
    ],
    flowNote: "'안전하다(Safe)'는 서버 데이터를 건드리지 않는다는 뜻(GET 등)이고, '멱등하다(Idempotent)'는 똑같은 요청을 1번 보내나 10번 보내나 서버 상태가 똑같다는 뜻이에요(GET, PUT, DELETE). POST는 보낼 때마다 새 글이나 주문이 생기므로 멱등하지 않아요.",
    concepts: [
      { term: "200 OK / 201 Created", desc: "200은 일반 성공, 201은 회원가입이나 주문처럼 무언가 새로 만들어졌을 때 쓰는 성공 코드예요." },
      { term: "401 vs 403", desc: "401은 '로그인 안 하셨네요(누구세요?)', 403은 '로그인은 했는데 이 메뉴를 볼 권한이 없어요'라는 뜻이에요." },
      { term: "404 / 409 / 422", desc: "404는 찾는 주소나 데이터가 없을 때, 409는 이미 가입된 이메일처럼 상태가 충돌할 때, 422는 형식은 맞지만 규칙 검사에 떨어졌을 때 씁니다." },
      { term: "500 / 502 / 504", desc: "500은 백엔드 코드 오류, 502는 앞단 프록시(Nginx)가 뒤의 앱 서버에 연결하지 못했을 때, 504는 뒤의 서버가 너무 오래 답을 안 줬을 때 발생해요." },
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
      "에러가 났을 때 200 OK로 감싸서 보내지 마세요. 4xx/5xx 코드를 정확히 줘야 에러 모니터링 알람과 재시도 기능이 제대로 작동해요.",
      "결제나 주문 생성(POST)처럼 네트워크가 끊겨서 다시 요청할 수 있는 API는 고유한 요청 번호(Idempotency-Key)를 받아서 중복 결제를 막아야 해요.",
      "4xx는 '요청을 보낸 쪽(프론트/사용자)이 고쳐야 하는 오류', 5xx는 '서버 개발자가 고쳐야 하는 오류'라는 기준을 세워 두면 문제 해결이 빨라져요.",
    ],
    qa: [
      { q: "수정할 때 쓰는 PUT과 PATCH는 무엇이 다른가요?", a: "PUT은 해당 데이터 전체를 새 내용으로 통째로 갈아 끼우는 방식이고, PATCH는 닉네임이나 주소처럼 바꾸고 싶은 일부 항목만 수정하는 방식이에요. 그래서 PUT은 일부 항목을 빼고 보내면 그 항목이 비워지거나 덮어씌워질 수 있고, PATCH는 보낸 항목만 바뀝니다." },
    ],
    related: ["REST vs gRPC vs GraphQL", "HTTP 버전별 차이", "멱등성"],
  },

  "HTTP 버전별 차이": {
    summary: "HTTP/1.1은 한 번에 요청 하나씩 차례대로 처리해 앞 요청이 늦으면 뒤도 기다려야 했고, HTTP/2는 한 연결 안에서 여러 요청을 동시에 섞어 보내 속도를 크게 높였어요. HTTP/3는 한 발 더 나아가 TCP 대신 UDP 기반의 QUIC을 써서 패킷 하나가 유실돼도 다른 요청이 멈추지 않게 만든 최신 버전이에요.",
    level: "중급",
    tags: ["HTTP", "네트워크", "성능"],
    updated: "2026-12-10",
    analogy: "HTTP/1.1은 '1차선 톨게이트'예요. 앞차가 카드를 못 찾아 멈추면 뒤차도 전부 기다려야 해서 브라우저가 차선을 6개씩 뚫어서 버텼죠. HTTP/2는 '한 도로에 여러 차선을 그은 것'이지만 도로 바닥(TCP)에 구멍이 나면 모든 차선이 같이 멈춰요. HTTP/3는 차선마다 아예 독립된 작은 도로를 깔아서, 한 차선에 문제가 생겨도 옆 차선은 쌩쌩 달립니다.",
    why: "요즘 웹페이지 하나를 열면 HTML, CSS, 자바스크립트, 이미지 수십 개를 동시에 받아와야 해요. HTTP 버전에 따라 로딩 속도가 크게 달라지고, HTTP/2 이후로는 옛날처럼 이미지를 억지로 한 장에 합치거나 파일을 무조건 하나로 뭉치는 최적화가 오히려 불필요하거나 손해가 되기도 해요.",
    flow: [
      { title: "HTTP/1.1 (차례대로 대기)", desc: "연결을 재사용하긴 하지만 한 연결에서는 요청-응답이 순서대로 끝나야 다음 요청을 보낼 수 있어 병목(HOL 블로킹)이 생겨요." },
      { title: "HTTP/2 (한 줄에서 동시 처리)", desc: "데이터를 작은 조각(프레임)으로 쪼개서 한 연결 안에 여러 요청과 응답을 섞어 동시에 주고받아요(멀티플렉싱). 중복 헤더도 압축해요." },
      { title: "HTTP/2의 남은 약점 (TCP 병목)", desc: "여전히 TCP를 쓰기 때문에 네트워크에서 조각 하나만 빠져도 TCP가 순서를 맞출 때까지 모든 요청이 함께 대기해요." },
      { title: "HTTP/3 (UDP 기반 QUIC)", desc: "TCP를 버리고 UDP 기반의 QUIC을 사용해 요청(스트림)별로 독립적으로 전송하고, 암호화(TLS 1.3)도 합쳐서 첫 연결 속도까지 줄였어요." },
      { title: "와이파이 ↔ LTE 전환 유지", desc: "HTTP/3는 IP 주소가 아니라 고유 연결 ID로 상대를 알아봐서, 스마트폰이 와이파이에서 모바일 데이터로 바뀌어도 연결이 끊기지 않아요." },
    ],
    flowNote: "HTTP/2와 HTTP/3는 사실상 HTTPS(암호화 연결) 환경에서만 동작해요. 반대로 회사 내부 서버끼리 통신할 때는 아직 HTTP/1.1이나 HTTP/2 기반의 gRPC를 많이 씁니다.",
    concepts: [
      { term: "HOL 블로킹 (앞차 막힘 현상)", desc: "앞선 요청이나 패킷 하나가 늦어지거나 유실되면서 뒤에 줄 서 있던 모든 데이터까지 덩달아 멈추는 현상이에요." },
      { term: "멀티플렉싱 (동시 섞어 보내기)", desc: "하나의 연결 통로 안에서 여러 파일 요청과 응답 조각을 번호표를 붙여 섞어서 동시에 처리하는 기술이에요." },
      { term: "HPACK / QPACK (헤더 압축)", desc: "매 요청마다 똑같이 반복되는 쿠키나 브라우저 정보(헤더)를 압축해 전송량을 줄여 주는 방식이에요." },
      { term: "ALPN / Alt-Svc", desc: "브라우저와 서버가 만났을 때 'HTTP/2 쓸 수 있어요?', 'HTTP/3도 지원하니 다음엔 3으로 오세요'라고 버전을 합의하는 신호예요." },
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
      "HTTP/2 이상을 쓰면 작은 자바스크립트·CSS 파일 여러 개를 동시에 받아도 부담이 적으니, 억지로 파일 하나에 다 합치지 않아도 돼요.",
      "지하철이나 이동 중처럼 패킷 손실이 잦은 모바일 환경에서는 HTTP/3의 체감 속도 개선 효과가 특히 커요.",
      "HTTP/2·3는 보통 백엔드 앱 코드보다 앞단의 CDN(Cloudflare 등)이나 Nginx·로드밸런서 설정에서 켜는 경우가 많아요.",
    ],
    qa: [
      { q: "HTTP/2가 빨라졌는데 왜 HTTP/3이 또 나왔나요?", a: "HTTP/2는 하나의 TCP 연결 위에서 여러 요청을 동시에 보내도록 개선했지만, TCP 자체의 특성 때문에 네트워크에서 패킷 하나만 유실돼도 그 연결을 쓰는 모든 요청이 복구될 때까지 함께 멈추는 문제(TCP HOL 블로킹)가 남아 있었어요. HTTP/3는 UDP 기반 QUIC으로 전환해 요청마다 독립된 흐름을 만들어 이 병목을 없애고 연결 수립 속도도 높였습니다." },
    ],
    related: ["TCP vs UDP", "HTTPS와 TLS", "CDN"],
  },

  "HTTPS와 TLS": {
    summary: "HTTPS는 우리가 주고받는 웹 데이터(HTTP)를 남이 훔쳐보거나 고치지 못하게 TLS라는 자물쇠로 잠가서 보내는 보안 통신이에요. 처음 만날 때 서버 인증서로 '진짜 사이트인지' 확인하고 둘만 아는 암호 키를 만든 뒤(비대칭 키), 실제 대화는 빠른 암호(대칭 키)로 주고받습니다.",
    level: "중급",
    tags: ["보안", "TLS", "면접"],
    updated: "2026-12-10",
    analogy: "비밀 거래를 하는 상황과 같아요. 먼저 상대가 믿을 만한 사람인지 나라(인증 기관 CA)가 찍어 준 신분증(SSL/TLS 인증서)으로 확인해요. 신분 확인이 끝나면 둘만 아는 암호표(세션 키)를 안전하게 정하고, 그다음부터는 그 암호표를 이용해 빠르게 비밀 대화를 나눕니다.",
    why: "암호화되지 않은 일반 HTTP는 카페 와이파이나 인터넷 회선 중간에서 누군가 로그인 비밀번호, 쿠키, 카드 정보를 그대로 훔쳐보거나 화면을 바꿔치기할 수 있어요. 요즘 브라우저는 HTTP 사이트에 '안전하지 않음' 경고를 띄우고, 로그인·위치정보·결제 같은 최신 기능도 HTTPS가 아니면 막아 버려요.",
    flow: [
      { title: "1. 클라이언트 인사 (ClientHello)", desc: "브라우저가 서버에 '내가 지원하는 암호 방식 목록은 이거고, 접속하려는 도메인(SNI)은 example.com이야'라고 인사를 건네요." },
      { title: "2. 서버 인사와 인증서 전달 (ServerHello)", desc: "서버가 고른 암호 방식을 알려 주고, 자신의 신분증인 인증서 묶음(인증서 체인)을 브라우저에 보냅니다." },
      { title: "3. 진짜 서버인지 신분증 검사", desc: "브라우저가 내장된 믿을 만한 기관(CA) 도장이 맞는지, 도메인 이름과 유효기간이 맞는지 확인해요." },
      { title: "4. 둘만의 비밀 암호 키 만들기", desc: "양쪽이 수학적 계산(ECDHE)을 통해 네트워크에 비밀번호를 직접 흘리지 않고도 똑같은 대칭 세션 키를 각각 만들어 내요." },
      { title: "5. 암호화해서 안전하게 통신", desc: "이제부터 오가는 모든 HTML, API 데이터, 쿠키는 방금 만든 대칭 키로 잠가서 빠르고 안전하게 주고받습니다." },
    ],
    flowNote: "왜 암호 방식을 두 가지나 섞어 쓸까요? 공개키·개인키 방식(비대칭 키)은 안전하게 신분 확인하고 키를 나누기 좋지만 계산이 느리고, 대칭 키 방식은 계산이 엄청나게 빨라서 실제 데이터 전송에 쓰기 때문이에요.",
    concepts: [
      { term: "인증서 체인 (신분증 보증서)", desc: "서버 인증서가 진짜인지 보증해 주는 중간 인증 기관(CA) → 최상위 루트 CA까지의 연결 고리예요. 루트 CA는 브라우저나 OS에 미리 심어져 있어요." },
      { term: "SNI (접속 도메인 알림)", desc: "한 서버 IP에 여러 도메인이 같이 올라가 있을 때, 서버가 '어느 도메인용 인증서를 꺼내 줄지' 미리 알 수 있게 도메인 이름을 알려 주는 기능이에요." },
      { term: "전방 비밀성 (PFS)", desc: "대화할 때마다 일회용 임시 키를 만들어서, 나중에 서버의 마스터 개인키가 유출되더라도 과거에 녹음된 통신 내용은 절대 풀 수 없게 하는 안전장치예요." },
      { term: "TLS 종료 (SSL 오프로딩)", desc: "앞단 로드밸런서나 Nginx가 대신 HTTPS 암호를 풀고, 안전한 내부망 안의 백엔드 서버에는 가벼운 HTTP로 넘겨주는 방식이에요." },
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
      "실무에서 가장 흔한 장애 중 하나가 '인증서 유효기간 만료'예요. Let's Encrypt 자동 갱신과 만료 며칠 전 알림을 꼭 설정해 두세요.",
      "오래된 TLS 1.0과 1.1 버전은 보안 취약점이 있어 끄고, TLS 1.2와 1.3만 허용하는 것이 표준이에요.",
      "HSTS 헤더를 설정해 두면 사용자가 http://로 들어와도 브라우저가 즉시 https://로 바꿔 접속하게 강제할 수 있어요.",
    ],
    qa: [
      { q: "HTTPS에서는 왜 대칭키와 비대칭키를 함께 사용하나요?", a: "비대칭키(공개키·개인키)는 사전에 키를 만나서 공유하지 않아도 서버 신원을 증명하고 안전하게 키를 합의할 수 있지만 연산 속도가 느려 대용량 웹 데이터를 처리하기엔 부담이 큽니다. 반면 대칭키는 암복호화가 매우 빠르지만 처음에 키를 안전하게 전달하기 어렵습니다. 그래서 처음 인사 단계(핸드셰이크)에서는 비대칭키로 신원을 확인하고 세션 키를 합의한 뒤, 실제 데이터 통신은 빠른 대칭키로 처리해 보안과 성능을 모두 챙깁니다." },
    ],
    related: ["URL 입력부터 화면까지", "HTTP 버전별 차이", "프록시와 리버스 프록시(Nginx)"],
  },

  DNS: {
    summary: "DNS는 사람이 읽기 쉬운 도메인 이름(예: example.com)을 컴퓨터가 실제로 찾아가는 IP 주소(예: 93.184.216.34)로 바꿔 주는 인터넷의 주소록이에요. 한 번 찾아온 주소는 효율을 위해 정해진 시간(TTL) 동안 여러 곳에 임시 저장(캐시)해 둡니다.",
    level: "기초",
    tags: ["네트워크", "DNS"],
    updated: "2026-12-10",
    analogy: "114 전화번호 안내와 같아요. '강남구 역삼동 ○○식당 번호 알려 주세요'라고 물으면, 전국 안내소(루트)가 '서울 담당(TLD)에 물어봐', 서울 담당이 '강남구 담당(권한 서버)에 물어봐'라고 연결해 주고 마침내 번호를 얻어요. 한 번 알아낸 번호는 수첩에 적어 두고(캐시) 한동안은 114에 다시 전화하지 않죠.",
    why: "\"서버를 새 IP로 바꿨는데 왜 어떤 사람은 아직도 옛날 서버로 접속되죠?\" 같은 문제는 거의 다 DNS 캐시 유지 시간(TTL) 때문이에요. 서버 이전, 무중단 전환, CDN 연결 모두 DNS 설정에서 시작되므로 레코드 종류와 TTL 개념을 꼭 알아야 해요.",
    flow: [
      { title: "1. 내 컴퓨터 기억 먼저 확인", desc: "브라우저가 최근에 방문한 기록이나 내 컴퓨터(OS, hosts 파일)에 해당 도메인의 IP가 저장되어 있는지 먼저 봐요." },
      { title: "2. 동네 안내소(재귀 리졸버)에 묻기", desc: "내 컴퓨터에 없으면 통신사나 구글(8.8.8.8), 클라우드플레어(1.1.1.1) 같은 DNS 리졸버에게 IP를 찾아달라고 부탁해요." },
      { title: "3. 최상위 루트 서버에 묻기", desc: "리졸버도 모르면 인터넷 최고 안내소(루트 서버)에 물어보고, '.com을 관리하는 서버 주소'를 안내받아요." },
      { title: "4. .com 담당(TLD) 서버에 묻기", desc: ".com 관리 서버에 다시 물어 'example.com을 직접 관리하는 네임서버 주소'를 받아옵니다." },
      { title: "5. 최종 권한 네임서버에서 IP 받기", desc: "드디어 해당 도메인의 진짜 담당 서버에서 IP 주소(A 레코드)를 받아오고, 각 단계마다 TTL 시간 동안 저장해 둬요." },
    ],
    flowNote: "서버 IP를 옮겨야 할 때는 작업 며칠 전에 TTL 시간을 미리 짧게(예: 3600초 → 60초) 줄여 두세요. 그래야 당일에 주소를 바꿨을 때 모든 사용자에게 새 IP가 빠르게 퍼집니다.",
    concepts: [
      { term: "A / AAAA 레코드", desc: "도메인을 숫자 IP 주소로 연결하는 가장 기본 설정이에요. A는 IPv4, AAAA는 IPv6 주소에 씁니다." },
      { term: "CNAME 레코드 (별칭)", desc: "도메인을 IP 대신 '다른 도메인 주소'로 연결해요. IP가 자주 바뀌는 클라우드 로드밸런서나 CDN을 붙일 때 유용해요." },
      { term: "MX / TXT / NS", desc: "MX는 이메일 서버 주소, TXT는 도메인 소유권 인증이나 스팸 방지 메모, NS는 이 도메인을 관리하는 네임서버 정보예요." },
      { term: "TTL (캐시 유통기한)", desc: "알아낸 IP 주소를 몇 초 동안 기억해 둘지 정하는 값이에요. 길면 빠르고 DNS 부하가 줄고, 짧으면 IP 변경이 빨리 반영돼요." },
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
      "\"내 컴퓨터에서만 옛날 사이트가 떠요\"라면 DNS 캐시가 아직 안 지워진 거예요. 브라우저·OS 캐시를 비우거나 시크릿 창·모바일 데이터로 확인해 보세요.",
      "클라우드 환경에서는 IP가 바뀔 수 있으므로 서비스 도메인을 고정 IP(A)보다 로드밸런서·CDN 도메인(CNAME/ALIAS)에 연결하는 경우가 많아요.",
      "자바(JVM) 환경은 한 번 찾은 DNS IP를 오래 기억하는 성질이 있어, 서버가 자동으로 늘고 줄어드는 환경이라면 캐시 시간을 짧게 설정해야 장애가 안 나요.",
    ],
    qa: [
      { q: "도메인 주소가 IP로 바뀌는 DNS 조회 과정을 설명해 주세요.", a: "먼저 브라우저와 내 컴퓨터(OS)에 저장된 캐시를 확인하고, 없으면 통신사나 8.8.8.8 같은 재귀 리졸버에 물어봅니다. 리졸버는 캐시에 답이 없을 경우 루트 네임서버 → .com 같은 최상위 도메인(TLD) 서버 → 해당 도메인의 권한 네임서버 순서로 물어 실제 IP를 알아낸 뒤, 설정된 TTL 시간 동안 캐시하고 사용자에게 돌려줍니다." },
    ],
    related: ["URL 입력부터 화면까지", "CDN", "Service와 Ingress"],
  },

  CORS: {
    summary: "CORS는 내 웹사이트(예: localhost:3000)에서 실행 중인 자바스크립트가 주소가 다른 서버(예: localhost:8080)로 API 요청을 보낼 때, 그 서버가 '이 사이트에는 내 데이터를 보여 줘도 돼!'라고 허락 표시(응답 헤더)를 해 준 경우에만 브라우저가 결과를 읽게 해 주는 보안 규칙이에요.",
    level: "기초",
    tags: ["웹", "보안", "HTTP"],
    updated: "2026-12-10",
    analogy: "아파트 경비원(브라우저)을 떠올리면 쉬워요. 옆 동 손님(다른 출처의 웹사이트)이 우리 동 택배함(API 서버)에서 물건을 꺼내 가려고 할 때, 경비원이 집주인(백엔드 서버)에게 '이 손님에게 줘도 되나요?'라고 먼저 물어보는 거예요. 집주인이 허락 명단(Allow-Origin)에 적어 놓았으면 건네주고, 없으면 '허락 안 됐어요'라며 막아 버립니다. 경비원이 없는 서버 간 통신이나 Postman·curl에서는 이 검사가 없어요.",
    why: "프론트엔드(3000번 포트)와 백엔드(8080번 포트)를 따로 띄워 개발하자마자 가장 먼저 만나는 빨간 에러예요. 원인을 모르고 아무 곳이나 다 허용('*')해 버리면 로그인 쿠키를 함께 보낼 수 없게 막히거나, 악성 사이트에서 내 사이트 API를 몰래 호출하는 보안 구멍이 생겨요.",
    flow: [
      { title: "1. 출처(Origin)가 같은지 비교", desc: "현재 보고 있는 페이지 주소(프로토콜+도메인+포트)와 API 요청 주소가 하나라도 다르면 브라우저가 CORS 검사를 시작해요." },
      { title: "2. 단순 요청은 바로 전송", desc: "평범한 GET이나 기본 POST 요청이면 일단 서버로 요청을 보내고, 돌아온 응답 헤더에 허락 표시가 있는지 확인해요." },
      { title: "3. 까다로운 요청은 사전 문의 (Preflight)", desc: "PUT·DELETE 메서드나 JSON 데이터(Content-Type: application/json), 로그인 토큰 헤더를 보낼 땐 브라우저가 먼저 OPTIONS 요청으로 '보내도 될까요?' 하고 떠봅니다." },
      { title: "4. 서버의 허락 헤더 응답", desc: "백엔드 서버가 응답 헤더에 허용할 사이트 주소(Allow-Origin), 허용 메서드, 허용 헤더 등을 담아서 돌려줘요." },
      { title: "5. 브라우저가 최종 통과 또는 차단", desc: "허락 목록에 내 사이트가 있으면 자바스크립트에 데이터를 넘겨주고, 없으면 콘솔에 빨간 CORS 에러를 띄우며 응답을 숨겨요." },
    ],
    flowNote: "CORS 에러가 났다고 해서 요청 자체가 서버에 안 간 것은 아닐 수 있어요! 실제로는 서버가 요청을 받아 DB까지 처리하고 응답을 보냈는데, 마지막에 브라우저가 '허락 헤더가 없네?' 하며 자바스크립트에게 결과를 안 보여 주는 경우가 많아요.",
    concepts: [
      { term: "출처 (Origin)", desc: "'통신 방식(http/https) + 도메인 + 포트 번호' 세 가지를 합친 거예요. http와 https가 다르거나, 3000번과 8080번 포트만 달라도 서로 다른 출처예요." },
      { term: "사전 요청 (Preflight / OPTIONS)", desc: "서버 데이터를 바꿀 위험이 있는 요청을 보내기 전에, 브라우저가 OPTIONS 메서드로 먼저 허락 여부를 확인하는 예비 요청이에요." },
      { term: "인증 정보 포함 (Credentials)", desc: "쿠키나 인증 정보를 실어 보내려면 서버 설정에서 허용 출처에 '*' 대신 정확한 사이트 주소를 적고 Allow-Credentials를 true로 켜야 해요." },
      { term: "개발 서버 프록시 우회", desc: "개발 중엔 Vite나 Next.js의 프록시 설정으로 브라우저가 백엔드와 같은 주소인 것처럼 속여 CORS 에러를 피할 수도 있어요." },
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
      "CORS는 백엔드 서버를 해킹으로부터 지키는 기능이 아니라, 브라우저를 쓰는 사용자가 이상한 사이트에 의해 피해를 입지 않도록 브라우저가 막아 주는 안전장치예요. 서버 보안 인증은 별도로 해야 해요.",
      "Spring Security를 함께 쓴다면 일반 웹 설정뿐 아니라 Security 설정 안에서도 cors()를 켜야 사전 요청(OPTIONS)이 401 인증 에러로 막히지 않아요.",
      "운영 환경에서는 프론트와 백엔드를 같은 도메인 아래 경로(예: example.com과 example.com/api)로 묶으면 아예 다른 출처가 아니어서 CORS 고민 자체가 사라져요.",
    ],
    qa: [
      { q: "CORS 에러가 날 때 브라우저가 먼저 보내는 Preflight(OPTIONS) 요청은 왜 필요한가요?", a: "PUT이나 DELETE, 혹은 JSON 본문처럼 서버의 데이터를 변경할 수 있는 요청을 허락도 없이 바로 보냈다가 사고가 나는 것을 막기 위해서예요. 그래서 브라우저는 본 요청을 보내기 전에 가벼운 OPTIONS 요청을 먼저 보내 서버가 이 출처와 메서드를 허용하는지 확인한 뒤 안전할 때만 실제 요청을 보냅니다." },
    ],
    related: ["쿠키·세션·토큰", "프록시와 리버스 프록시(Nginx)", "HTTP 메서드와 상태 코드"],
  },

  "쿠키·세션·토큰": {
    summary: "HTTP 통신은 이전 요청을 기억하지 못하기 때문에(무상태), 로그인 뒤에도 '내가 누구인지' 매번 증명해야 해요. 쿠키는 브라우저가 요청마다 자동으로 붙여 보내는 작은 쪽지이고, 세션은 서버 쪽 장부에 로그인 정보를 적어 두고 번호표만 쿠키로 주는 방식, 토큰(JWT)은 서버의 도장이 찍힌 신분증을 클라이언트가 직접 들고 다니는 방식이에요.",
    level: "기초",
    tags: ["인증", "보안", "웹"],
    updated: "2026-12-10",
    analogy: "세션은 '호텔 카드키'와 같아요. 카드에는 방 번호(세션 ID)만 적혀 있고, 손님 이름과 체크아웃 정보는 호텔 프런트(서버 저장소) 컴퓨터에 있어요. 분실하면 프런트에서 바로 키를 정지시킬 수 있죠. 반면 JWT 토큰은 '위조 방지 도장이 찍힌 여권'이에요. 내 이름과 만료일이 여권 안에 다 적혀 있어 어느 지점에서도 바로 확인해 주지만, 유효기간이 남았는데 뺏기면 즉시 취소하기가 까다로워요.",
    why: "로그인을 구현할 때 '세션이 좋을까, JWT가 좋을까?'는 서버가 여러 대로 늘어날 때의 관리 비용, 해킹당했을 때 즉시 로그아웃 시킬 수 있는지 여부와 직결돼요. 각 방식의 차이를 모르면 보안 설정이나 다중 서버 확장 단계에서 큰 문제가 생깁니다.",
    flow: [
      { title: "1. 아이디·비밀번호로 로그인", desc: "사용자가 로그인 요청을 보내고 서버가 본인 확인을 마쳐요." },
      { title: "2. 세션 방식: 서버에 저장하고 번호표 주기", desc: "서버(또는 Redis)에 사용자 정보를 저장해 두고, 그 열쇠 번호(세션 ID)만 Set-Cookie 헤더로 브라우저에 내려줘요." },
      { title: "3. 토큰 방식(JWT): 서명된 신분증 발급", desc: "서버가 사용자 ID와 만료 시간을 적어 비밀 도장(서명)을 찍은 긴 문자열(JWT)을 만들어 클라이언트에 줍니다." },
      { title: "4. 다음 요청마다 증명서 함께 보내기", desc: "쿠키는 브라우저가 알아서 매 요청에 실어 보내고, 헤더 방식 JWT는 프론트엔드가 Authorization: Bearer 헤더에 붙여 보내요." },
      { title: "5. 서버에서 신원 확인", desc: "세션은 저장소에서 번호를 찾아보고, JWT는 서버가 도장이 진짜인지와 만료 시간만 계산해 바로 통과시켜요." },
    ],
    flowNote: "많이 헷갈리는 점인데, 쿠키는 '데이터를 담아 나르는 그릇(전달 수단)'이고 세션과 JWT는 '로그인 상태를 어디에 저장할지 정하는 방식'이에요. 그래서 JWT 토큰도 보안이 좋은 HttpOnly 쿠키에 담아서 보낼 수 있어요.",
    concepts: [
      { term: "쿠키 보안 옵션", desc: "HttpOnly(자바스크립트로 훔쳐보기 금지), Secure(HTTPS에서만 전송), SameSite(다른 사이트에서 몰래 요청 금지) 옵션을 꼭 챙겨야 해요." },
      { term: "공유 세션 저장소 (Redis)", desc: "서버가 2대 이상으로 늘어나면 1번 서버에서 로그인한 사용자가 2번 서버로 갔을 때도 알아볼 수 있게 Redis 같은 중앙 저장소에 세션을 모아 둬요." },
      { term: "JWT 구조 (단, 암호화 아님!)", desc: "머리.내용.서명 세 부분으로 나뉘어요. '내용(Payload)'은 암호화된 게 아니라 누구나 글자로 풀어 볼 수 있는 인코딩이라 비밀번호를 절대 넣으면 안 돼요." },
      { term: "Access / Refresh 토큰", desc: "자주 쓰는 출입증(Access Token)은 탈취 위험을 줄이려 15~30분으로 짧게 주고, 만료되면 서버에 저장해 둔 재발급용 열쇠(Refresh Token)로 새로 받아오게 해요." },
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
      "JWT의 내용(Payload)은 누구나 디코딩해서 읽어 볼 수 있어요. 주민번호, 비밀번호 같은 민감한 정보는 절대 담지 마세요.",
      "JWT를 쓰면서 강제 로그아웃이나 탈취 차단이 필요하면 Access Token 수명을 짧게 두고, Refresh Token을 서버 DB/Redis에 저장해 삭제할 수 있게 설계해요.",
      "쿠키에 로그인 정보를 담을 때는 XSS(스크립트 탈취)를 막는 HttpOnly와 CSRF(가짜 요청 위조)를 막는 SameSite 설정이 필수예요.",
    ],
    qa: [
      { q: "세션 방식과 JWT 토큰 방식 중 언제 무엇을 쓰는 게 좋나요?", a: "세션 방식은 서버가 로그인 상태를 직접 쥐고 있어 문제 시 즉시 로그아웃(강제 만료) 시키기가 아주 쉽지만, 서버가 여러 대일 때 Redis 같은 공유 저장소가 필요해요. JWT는 서버가 상태를 저장하지 않아 서버를 늘리기 쉽고 모바일·여러 서비스 간 인증에 편하지만, 한 번 발급하면 만료 전까지 막기가 어려워 짧은 유효기간과 Refresh Token 관리가 함께 필요합니다." },
    ],
    related: ["CORS", "Redis 캐시 전략", "HTTPS와 TLS"],
  },

  "프록시와 리버스 프록시(Nginx)": {
    summary: "프록시는 중간에서 대신 요청을 전달해 주는 대리인이에요. 사용자 쪽에서 대신 바깥으로 나가 주는 게 '포워드 프록시'이고, 서버 문 앞에서 외부 요청을 받아 뒤쪽의 여러 백엔드 서버로 알맞게 연결해 주는 게 '리버스 프록시(예: Nginx)'예요.",
    level: "중급",
    tags: ["Nginx", "네트워크", "인프라"],
    updated: "2026-12-10",
    analogy: "포워드 프록시는 사내 직원을 대신해 외부 업체에 전화를 걸어 주는 '개인 비서'(외부에서는 직원이 누군지 모름)이고, 리버스 프록시는 회사 대표 번호를 받는 '안내 데스크 교환원'이에요. 외부 손님은 안내 데스크 번호만 알면 되고, 교환원이 문의 내용에 따라 영업팀이나 개발팀 내선 번호로 딱 연결해 줍니다.",
    why: "Spring Boot 같은 백엔드 서버 하나만 외부에 그대로 열어 두면, HTTPS 인증서 적용, 이미지 같은 정적 파일 전송, 서버를 여러 대로 늘려 부하 나누기, 무중단 배포를 모두 직접 챙겨야 해서 너무 번거로워요. 앞단에 Nginx 같은 리버스 프록시를 두면 이 귀찮은 앞단 작업을 한 곳에서 깔끔하게 처리할 수 있어요.",
    flow: [
      { title: "1. 앞단에서 HTTPS 암호 풀기", desc: "외부에서 들어온 HTTPS 암호화 요청을 Nginx(443 포트)가 먼저 받아서 암호를 풀어요(TLS 종료)." },
      { title: "2. 주소 보고 어디로 보낼지 결정", desc: "요청 주소가 /api로 시작하면 백엔드 서버로, /static 같은 이미지·파일이면 폴더에서 직접 꺼내 주도록 갈래를 나눠요." },
      { title: "3. 뒤쪽 서버 여러 대 중 하나 고르기", desc: "백엔드 서버가 여러 대(upstream)라면 순서대로 돌리거나(라운드 로빈), 현재 일이 가장 적은 서버(least_conn)를 골라 전달해요." },
      { title: "4. 원래 손님 정보 메모 붙여 주기", desc: "백엔드 입장에서는 Nginx가 보낸 것처럼 보이므로, '원래 접속한 사용자 IP와 프로토콜'을 X-Forwarded-* 헤더에 적어 같이 넘겨줘요." },
      { title: "5. 압축해서 빠르게 응답 돌려주기", desc: "백엔드에서 받은 응답을 가볍게 압축(gzip)하고 캐시 규칙을 붙여 사용자에게 돌려줍니다." },
    ],
    flowNote: "프록시를 거치면 백엔드 앱에서는 접속자 IP가 모두 프록시 IP(127.0.0.1 등)로 보일 수 있어요. Spring Boot에서는 server.forward-headers-strategy=framework 옵션을 켜야 Nginx가 붙여 준 X-Forwarded-For 헤더에서 진짜 사용자 IP를 읽을 수 있어요.",
    concepts: [
      { term: "TLS 종료 (암호 해독 대행)", desc: "앞단의 Nginx가 HTTPS 암호를 풀고, 뒤의 안전한 내부 서버에는 일반 HTTP로 전달해 백엔드 부담을 덜어 주는 기능이에요." },
      { term: "upstream (뒷단 서버 목록)", desc: "Nginx 뒤에서 실제로 일하는 백엔드 서버들의 주소와 분산 규칙을 묶어 정의한 그룹이에요." },
      { term: "X-Forwarded-* 헤더", desc: "중간 대리인(프록시)을 거치면서 가려진 '진짜 사용자 IP'와 '원래 접속 방식(https)'을 뒤쪽 서버에 알려 주는 꼬리표예요." },
      { term: "proxy_read_timeout", desc: "Nginx가 뒤쪽 백엔드 서버의 답을 기다려 주는 최대 시간이에요. 이 시간을 넘기면 504 Gateway Timeout 에러가 납니다." },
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
      "운영 중 502 에러가 뜨면 '뒤쪽 백엔드 앱이 꺼졌거나 연결이 안 됨', 504 에러가 뜨면 '백엔드가 응답을 너무 오래 끄는 중(타임아웃)'이라는 신호예요.",
      "실시간 채팅(WebSocket)을 Nginx 뒤에서 쓰려면 연결을 업그레이드한다는 Upgrade와 Connection 헤더를 따로 넘겨주는 설정이 필요해요.",
      "Nginx 설정 파일을 고쳤을 때는 nginx -t로 오타가 없는지 먼저 검사한 뒤, nginx -s reload로 서비스 중단 없이 설정을 반영하세요.",
    ],
    qa: [
      { q: "포워드 프록시와 리버스 프록시의 결정적인 차이는 무엇인가요?", a: "누구의 편에서 누구를 숨겨 주느냐의 차이예요. 포워드 프록시는 클라이언트(사용자) 앞에 놓여 사용자를 대신해 외부 인터넷에 요청을 보내며, 사내 보안·캐시·접속 제한 등에 쓰입니다. 반대로 리버스 프록시는 서버 앞에 놓여 외부 요청을 받아 내부 서버들로 전달하며, 로드밸런싱·HTTPS 처리·실제 서버 IP 숨기기에 쓰입니다." },
    ],
    related: ["로드밸런싱", "HTTPS와 TLS", "ALB"],
  },

  CDN: {
    summary: "CDN은 전 세계 여러 지역에 작은 분점 서버(엣지 서버)를 두고 이미지·영상·자바스크립트 같은 파일을 미리 복사해 두었다가, 사용자와 가장 물리적으로 가까운 곳에서 바로 보내 주는 네트워크 서비스예요. 로딩 속도는 빨라지고 우리 원본 서버의 부담은 확 줄어듭니다.",
    level: "기초",
    tags: ["CDN", "성능", "캐시"],
    updated: "2026-12-10",
    analogy: "서울에만 있는 본사 물류창고 하나에서 제주도·부산·미국까지 매번 택배를 보내면 며칠씩 걸리고 본사도 마비되겠죠. 대신 지역마다 편의점 물류 거점(엣지 서버)을 세워 두고 잘 팔리는 물건을 미리 채워 두면 동네에서 바로 당일 배송할 수 있어요. 거점에 없는 물건만 본사에서 한 번 가져와 채워 두면 됩니다.",
    why: "서울에 있는 서버에서 미국이나 유럽 사용자에게 큰 이미지와 JS 파일을 보내면 물리적인 거리 때문에 왕복 지연만 0.2초 이상 걸려요. CDN을 앞단에 붙이면 정적 파일 트래픽의 80~90% 이상을 엣지 서버가 대신 막아 주어, 서버 비용을 아끼고 갑작스러운 접속 폭주나 DDoS 공격도 방어할 수 있어요.",
    flow: [
      { title: "1. 가장 가까운 거점 연결 (DNS)", desc: "사용자가 사이트에 접속하면 DNS가 판단해 사용자 위치에서 가장 가까운 CDN 엣지 서버의 IP를 안내해 줘요." },
      { title: "2. 엣지 서버에 파일이 있는지 확인", desc: "엣지 서버가 요청된 주소(URL)를 열쇠 삼아 자기 창고(캐시)에 저장해 둔 파일이 있는지 뒤져봅니다." },
      { title: "3. 있으면 바로 전송 (Cache HIT)", desc: "창고에 파일이 있고 유효기간도 남았으면, 우리 원본 서버까지 가지 않고 엣지가 0.01초 만에 바로 응답해요." },
      { title: "4. 없으면 원본에서 가져오기 (Cache MISS)", desc: "창고에 파일이 없으면 딱 한 번 우리 원본 서버(오리진)에 달라고 해서 사용자에게 전달하고, 동시에 자기 창고에도 저장해 둡니다." },
      { title: "5. 새 버전 배포 시 캐시 비우기", desc: "설정한 보관 시간(max-age)이 끝나거나, 개발자가 강제로 캐시 삭제(무효화)를 누르면 다시 원본에서 새 파일을 받아옵니다." },
    ],
    flowNote: "파일을 수정해 새로 배포했는데도 사용자에게 옛날 파일이 보인다면 캐시 때문이에요. 파일 이름 뒤에 내용 해시값(예: app.3f9a1c.js)을 붙이고 1년 영구 캐시를 걸어 두면, 파일이 바뀔 때마다 이름 자체가 달라져서 즉시 새 파일이 적용됩니다.",
    concepts: [
      { term: "엣지(Edge) / 오리진(Origin)", desc: "엣지는 사용자 코앞에 있는 CDN 거점 서버이고, 오리진은 우리가 직접 운영하는 진짜 원본 서버나 S3 저장소를 말해요." },
      { term: "Cache-Control 헤더", desc: "'이 파일은 몇 초 동안 캐시해도 되는지(max-age)', 'CDN 같은 공용 캐시에 저장해도 되는지(public vs private)' 정하는 규칙이에요." },
      { term: "캐시 키 (Cache Key)", desc: "CDN이 같은 파일인지 구별하는 기준(보통 URL + 쿼리)이에요. 의미 없는 쿼리 파라미터가 붙으면 같은 파일도 다른 걸로 착각해 효율이 떨어져요." },
      { term: "캐시 무효화 (Invalidation)", desc: "보관 기간이 남았더라도 급하게 파일을 바꿔야 할 때 CDN에 저장된 옛날 파일을 강제로 지우는 작업이에요." },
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
      "내 마이페이지 정보처럼 개인별 맞춤 데이터나 쿠키가 들어가는 응답은 다른 사람에게 노출되면 안 되므로 절대 CDN에 저장되지 않게 Cache-Control: private, no-store를 명시하세요.",
      "자바스크립트·CSS·이미지처럼 해시 이름이 붙는 파일은 길게(1년) 캐시하고, 진입점인 index.html은 매번 새 버전인지 확인(no-cache)하게 두는 게 정석이에요.",
      "CDN 관리자 화면에서 캐시 적중률(HIT율)이 너무 낮다면 불필요한 쿼리나 헤더 때문에 캐시가 자꾸 빗나가는(MISS) 건 아닌지 점검해 보세요.",
    ],
    qa: [
      { q: "CDN에 캐시가 남아 있을 때, 새 배포 버전을 사용자에게 바로 적용하려면 어떻게 해야 하나요?", a: "가장 좋은 방법은 이미지나 JS 파일 이름에 해시값(예: main.a1b2c.js)을 포함해 배포할 때마다 파일 이름 자체가 바뀌게 하는 거예요. 그러면 옛 캐시를 지우지 않아도 새 URL로 즉시 받아옵니다. index.html처럼 이름이 고정된 파일은 캐시 시간을 짧게 두거나 매번 확인(no-cache)하게 설정하고, 꼭 필요할 때만 CDN의 무효화(Invalidation) 기능으로 캐시를 삭제합니다." },
    ],
    related: ["CloudFront", "캐시 계층", "DNS"],
  },

  "REST vs gRPC vs GraphQL": {
    summary: "프론트엔드와 백엔드, 또는 서버끼리 데이터를 주고받는 3가지 대표 스타일이에요. REST는 정해진 주소와 HTTP 메서드를 쓰는 가장 보편적인 방식, GraphQL은 프론트가 원하는 항목만 골라 달라고 요청하는 방식, gRPC는 사람 대신 서버끼리 아주 빠르고 정확하게 통신할 때 쓰는 방식이에요.",
    level: "중급",
    tags: ["API", "gRPC", "GraphQL"],
    updated: "2026-12-10",
    analogy: "식당 주문 방식에 비유하면 딱 맞아요. REST는 '정해진 세트 메뉴판'이라 김치찌개 세트를 시키면 원치 않는 반찬까지 다 나옵니다. GraphQL은 '뷔페 접시'라서 내가 먹고 싶은 반찬만 딱 골라 한 접시에 담아 올 수 있죠. gRPC는 '주방 내부 전용 고속 무전기'처럼 손님(브라우저)이 쓰긴 어렵지만 직원(서버)끼리는 눈빛만 봐도 빛의 속도로 주문을 주고받습니다.",
    why: "REST API만 쓰다 보면 모바일 화면과 웹 화면이 요구하는 데이터가 달라서 불필요한 데이터까지 다 받아오거나(Over-fetching), 한 화면을 그리기 위해 API를 4~5번씩 호출해야 하는(Under-fetching) 불편함이 생겨요. 또 내부 마이크로서비스끼리 대량으로 통신할 땐 글자 기반 JSON이 느려져서 상황에 맞는 도구를 고를 줄 알아야 해요.",
    flow: [
      { title: "REST (리소스 중심)", desc: "GET /users/1, GET /users/1/orders처럼 데이터 종류마다 주소를 정해 두고 JSON으로 주고받아요." },
      { title: "GraphQL (원하는 필드만 요청)", desc: "POST /graphql 하나로 요청을 보내되, '사용자 이름이랑 최근 주문 3개 금액만 줘'라고 쿼리에 적어서 한 번에 받아요." },
      { title: "gRPC (계약 파일로 고속 통신)", desc: ".proto라는 설계 파일에 주고받을 데이터 형식을 미리 정해 코드를 자동 생성하고, 압축된 이진(바이너리) 데이터로 통신해요." },
      { title: "상황별 선택 기준", desc: "외부 공개 여부, 브라우저 직접 지원, 속도, 캐시 활용성을 비교해 알맞은 방식을 고릅니다." },
    ],
    flowNote: "gRPC는 웹 브라우저에서 바로 부르기 까다로워서 중간 변환기(gRPC-Web)가 필요해요. GraphQL은 주소가 하나라 일반 HTTP 캐시를 쓰기 어렵고, 중첩 요청으로 DB 쿼리가 폭증하는 N+1 문제를 막는 장치(DataLoader)를 챙겨야 해요.",
    concepts: [
      { term: "Over / Under-fetching", desc: "필요 없는 데이터까지 한꺼번에 너무 많이 받아오거나(Over), 반대로 데이터가 모자라 API를 여러 번 쪼개 불러야 하는(Under) 현상이에요." },
      { term: "Protocol Buffers (Protobuf)", desc: "gRPC가 쓰는 데이터 포장 방식이에요. 사람이 읽는 글자(JSON) 대신 컴퓨터가 바로 읽는 0과 1의 바이너리로 압축해 크기가 작고 파싱이 엄청 빨라요." },
      { term: "스트리밍 (Streaming)", desc: "요청 하나에 응답 하나가 아니라, 한 번 연결해서 물 흐르듯 데이터를 실시간으로 계속 주고받을 수 있는 gRPC의 강점이에요." },
      { term: "스키마 (명세서)", desc: "주고받을 데이터의 약속이에요. REST는 OpenAPI(Swagger), GraphQL은 SDL, gRPC는 .proto 파일을 주로 써요." },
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
      "프로젝트 전체를 하나로 통일할 필요는 없어요. 외부 고객·웹앱과 만나는 입구는 누구나 쓰기 편한 REST로 두고, 내부 서버끼리 통신하는 구간만 빠른 gRPC를 쓰는 조합이 아주 흔해요.",
      "GraphQL을 열 때는 악의적으로 10단계씩 깊게 파고드는 쿼리를 보내 서버가 멈추지 않도록 쿼리 깊이·비용 제한을 두세요.",
      "gRPC를 여러 팀이 함께 쓴다면 약속 파일(.proto)을 공용 저장소에서 관리해야 서버와 클라이언트 버전이 어긋나지 않아요.",
    ],
    qa: [
      { q: "내부 서버 간 통신에서 gRPC가 REST(JSON)보다 빠른 이유는 무엇인가요?", a: "크게 두 가지 이유 때문이에요. 첫째, 사람 눈으로 읽는 텍스트 JSON 대신 바이너리로 압축하는 Protocol Buffers를 써서 데이터 크기가 훨씬 작고 변환 속도가 빨라요. 둘째, HTTP/2 위에서 동작해 하나의 연결로 여러 요청을 동시에 섞어 보내고 헤더까지 압축해 전송 지연이 적습니다." },
    ],
    related: ["HTTP 메서드와 상태 코드", "HTTP 버전별 차이", "MSA vs 모놀리식"],
  },

  "WebSocket과 실시간 통신": {
    summary: "일반적인 HTTP는 클라이언트가 먼저 물어야만 서버가 답해 줘요. 반면 알림이나 채팅처럼 서버에서 새 소식이 생기자마자 화면에 바로 띄우려면, 주기적으로 물어보는 '폴링', 서버가 한 방향으로 쭉 밀어 주는 'SSE', 양쪽이 실시간으로 끊김 없이 대화하는 'WebSocket' 같은 기술이 필요해요.",
    level: "중급",
    tags: ["WebSocket", "SSE", "실시간"],
    updated: "2026-12-10",
    analogy: "폴링은 '택배 왔어요?' 하고 5분마다 전화로 물어보는 귀찮은 방식이에요. SSE는 택배가 출발하거나 도착할 때마다 택배사가 알아서 '카톡 알림'을 보내 주는 단방향 알림이고, WebSocket은 한 번 전화를 걸면 끊지 않고 두 사람이 실시간으로 수다를 떠는 '음성 통화'와 같아요.",
    why: "단순히 실시간 알림 배지 하나만 띄우면 되는데도 무조건 무거운 WebSocket을 도입하면 서버 연결 유지와 다중 서버 동기화 때문에 고생할 수 있어요. 반대로 채팅처럼 서로 계속 메시지를 보내야 하는 기능에 폴링을 쓰면 서버가 빈 요청에 시달려 과부하가 걸립니다.",
    flow: [
      { title: "1. HTTP에서 WebSocket으로 변신 요청", desc: "처음엔 평범한 HTTP 요청으로 시작하면서 헤더에 '실시간 통화(Upgrade: websocket)로 바꿀래요'라고 적고, 서버가 101 코드로 수락해요." },
      { title: "2. 끊지 않고 양방향으로 대화", desc: "한 번 연결이 바뀌면 같은 통로로 클라이언트와 서버가 언제든 먼저 메시지를 던질 수 있어요." },
      { title: "3. 살아 있는지 안부 묻기 (하트비트)", desc: "아무 말 없이 가만히 있으면 중간 장비가 연결이 죽은 줄 알고 끊어 버리므로, 주기적으로 ping/pong 신호를 주고받아요." },
      { title: "4. 서버가 여러 대일 때 전달하기", desc: "철수는 1번 서버에, 영희는 2번 서버에 붙어 있다면 중간에 Redis Pub/Sub이나 Kafka 같은 방송망을 둬서 서로 메시지를 전달해요." },
      { title: "5. 끊기면 간격 늘리며 재연결", desc: "네트워크가 잠깐 끊기면 재연결 시도 간격을 1초 → 2초 → 4초로 늘려(지수 백오프) 서버가 재접속 요청으로 터지는 걸 막아요." },
    ],
    flowNote: "WebSocket이나 SSE 연결은 특정 서버 메모리에 붙어 있어요. 그래서 서버를 2대 이상으로 늘리면 A 서버에 붙은 사용자에게 B 서버가 알림을 직접 못 보내므로, 서버들끼리 소식을 전달해 주는 메시지 브로커(Redis Pub/Sub 등)가 꼭 필요해집니다.",
    concepts: [
      { term: "SSE (Server-Sent Events)", desc: "일반 HTTP 연결을 유지한 채 서버가 클라이언트 쪽으로만 데이터를 한 줄씩 흘려보내는 방식이에요. 끊기면 브라우저가 알아서 다시 연결해 줘서 정말 편해요." },
      { term: "STOMP", desc: "WebSocket은 순수 통화선만 제공해서, 채팅방 구독·발행 같은 규칙을 쉽게 짜려고 그 위에 얹어 쓰는 메시징 약속(Spring에서 많이 사용)이에요." },
      { term: "스티키 세션 (Sticky Session)", desc: "연결이 유지되는 동안 같은 사용자가 항상 처음 연결된 그 서버로만 가게 로드밸런서에 고정해 두는 설정이에요." },
      { term: "지수 백오프 (Exponential Backoff)", desc: "연결이 끊겼을 때 모두 동시에 0.1초마다 재접속해 서버를 마비시키지 않도록, 재시도 대기 시간을 2배씩 늘려 가며 다시 붙는 방식이에요." },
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
      "채팅이나 동시 편집처럼 '클라이언트도 서버로 계속 빠르게 보내야 하는 경우'가 아니라, 알림·주식 시세·AI 답변 스트리밍처럼 '서버가 보내 주기만 하면 되는 경우'엔 훨씬 단순한 SSE부터 검토하세요.",
      "서버를 여러 대 운영한다면 처음부터 Redis Pub/Sub 등을 붙여 모든 서버가 이벤트를 공유하게 설계해야 반쪽짜리 알림이 되지 않아요.",
      "앞단 Nginx나 로드밸런서가 아무 통신 없는 연결을 보통 60초 만에 끊어 버리므로, 하트비트 전송이나 타임아웃 시간 늘리기(proxy_read_timeout)를 꼭 확인하세요.",
    ],
    qa: [
      { q: "WebSocket과 SSE의 차이는 무엇이고 언제 어떤 걸 선택하나요?", a: "WebSocket은 한 번 연결하면 클라이언트와 서버가 동시에 양방향으로 메시지를 주고받을 수 있어 채팅, 실시간 게임, 공동 문서 편집에 적합해요. 반면 SSE는 일반 HTTP 위에서 서버가 클라이언트로만 일방적으로 이벤트를 밀어 보내는 방식이라 양방향 통신은 안 되지만, 구현이 훨씬 간단하고 연결이 끊겼을 때 브라우저가 자동 재연결까지 지원해 실시간 알림이나 진행률 표시, AI 응답 스트리밍에 더 잘 어울립니다." },
    ],
    related: ["채팅 시스템", "TCP vs UDP", "프록시와 리버스 프록시(Nginx)"],
  },
};
