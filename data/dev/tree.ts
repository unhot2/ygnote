import type { DevTabId, DevTabMeta, RawTree } from "./types";

export const DEV_TABS: DevTabMeta[] = [
  { id: "java", label: "Java", description: "언어 기본부터 JVM, 동시성, Spring, JPA까지" },
  { id: "react", label: "React", description: "렌더링 원리, Hooks, 문제 해결, Next.js까지" },
  { id: "infra", label: "Infra", description: "네트워크, Docker, 메시지 큐, 대용량 분산 처리까지" },
  { id: "ai", label: "AI", description: "LLM 원리, 프롬프트, RAG, 에이전트까지" },
  { id: "cs", label: "CS", description: "운영체제, 자료구조·알고리즘, 디자인 패턴, 웹 보안까지" },
];

/**
 * 탭별 대주제 > 중주제 > 소주제 트리.
 * 소주제 제목은 탭 안에서 겹치지 않아야 한다 (URL 슬러그로 쓰인다).
 */
export const DEV_TREES: Record<DevTabId, RawTree> = {
  java: [
    ["Java 시작하기", [
      ["Java 플랫폼", ["JDK·JRE·JVM 차이", "Java 코드 실행 과정", "JDK 배포판 고르기"]],
      ["버전별 변화", ["Java 버전과 LTS", "Java 8 주요 기능", "Java 11 주요 기능", "Java 17 주요 기능", "Java 21 주요 기능", "Java 25 주요 기능"]],
      ["개발 환경", ["main 메서드와 패키지", "Gradle과 Maven", "클래스패스와 모듈"]],
    ]],
    ["Java 기본", [
      ["언어 기초", ["자료형과 형변환", "기본형 vs 참조형", "래퍼 클래스와 오토박싱", "String과 StringBuilder", "연산자와 제어문", "배열"]],
      ["객체지향", ["클래스와 객체", "접근 제어자", "static과 final", "오버로딩 vs 오버라이딩", "상속과 다형성", "추상클래스 vs 인터페이스", "캡슐화", "불변 객체", "SOLID 원칙"]],
      ["핵심 문법", ["제네릭", "enum", "람다와 함수형 인터페이스", "Optional", "record와 sealed"]],
      ["예외", ["Checked vs Unchecked", "try-with-resources", "커스텀 예외 설계"]],
      ["자주 쓰는 API", ["Object 클래스 메서드", "날짜와 시간 API", "I/O와 NIO", "어노테이션과 리플렉션"]],
    ]],
    ["컬렉션과 스트림", [
      ["컬렉션", ["List·Set·Map 비교", "HashMap 내부 동작", "equals와 hashCode", "Comparable과 Comparator"]],
      ["Stream API", ["중간·최종 연산", "Collectors", "병렬 스트림 주의점"]],
    ]],
    ["JVM", [
      ["개요", ["JVM 전체 구조"]],
      ["메모리 구조", ["Heap과 Stack", "Metaspace", "클래스 로더", "실행 엔진과 JIT"]],
      ["GC", ["GC 기본 원리", "G1과 ZGC", "GC 로그 읽기", "메모리 누수 진단"]],
      ["튜닝", ["힙 덤프와 스레드 덤프", "주요 JVM 옵션"]],
    ]],
    ["동시성", [
      ["기초", ["Thread와 Runnable", "synchronized", "volatile과 메모리 가시성"]],
      ["concurrent 패키지", ["ExecutorService", "CompletableFuture", "ConcurrentHashMap", "Atomic과 Lock"]],
      ["최신", ["Virtual Thread", "Structured Concurrency"]],
    ]],
    ["Spring 핵심", [
      ["IoC/DI", ["빈 생명주기", "빈 스코프", "순환 참조"]],
      ["AOP", ["프록시 방식", "@Transactional 동작 원리", "자기 호출 문제"]],
      ["Spring Boot", ["자동 설정", "프로파일과 설정 바인딩"]],
      ["Spring 실무", ["캐시 적용(@Cacheable)", "@Async와 스케줄링", "로깅과 MDC", "외부 API 호출(RestClient)", "타임아웃·재시도·서킷 브레이커", "API 문서화(Swagger·REST Docs)"]],
    ]],
    ["Spring Web", [
      ["MVC", ["DispatcherServlet 흐름", "필터 vs 인터셉터", "@ControllerAdvice 예외 처리", "요청 검증"]],
      ["REST API 설계", ["응답 포맷", "버전 관리", "페이징"]],
      ["Spring Security", ["인증·인가 흐름", "JWT", "OAuth2"]],
      ["리액티브", ["WebFlux 개요"]],
    ]],
    ["데이터 접근", [
      ["트랜잭션", ["격리 수준", "전파 속성", "낙관적 락과 비관적 락"]],
      ["JPA", ["영속성 컨텍스트", "더티 체킹", "연관관계 매핑", "영속성 전이와 고아 객체", "N+1 문제", "페치 조인", "지연 로딩", "OSIV", "벌크 연산"]],
      ["커넥션", ["커넥션 풀(HikariCP)"]],
      ["쿼리 도구", ["QueryDSL", "MyBatis와 비교"]],
    ]],
    ["테스트와 품질", [
      ["테스트", ["JUnit 5", "Mockito", "Spring 테스트 슬라이스", "Testcontainers"]],
      ["품질", ["리팩터링 기법"]],
    ]],
  ],
  react: [
    ["JS/TS 기초", [
      ["JavaScript", ["var·let·const", "ES6+ 핵심 문법", "스코프와 클로저", "this", "프로토타입", "이벤트 루프", "Promise와 async", "모듈 import·export"]],
      ["TypeScript", ["기본 타입", "제네릭", "유틸리티 타입", "타입 좁히기"]],
    ]],
    ["React 기초", [
      ["개념", ["React란 무엇인가", "JSX 문법", "컴포넌트와 props", "state와 이벤트 처리"]],
      ["화면 그리기", ["조건부 렌더링", "리스트 렌더링", "폼 다루기"]],
      ["웹 기초", ["HTML 시맨틱 태그", "CSS Flexbox와 Grid", "브라우저 저장소"]],
      ["프로젝트 시작", ["npm과 패키지 관리", "Vite로 프로젝트 만들기"]],
    ]],
    ["렌더링 원리", [
      ["렌더링 과정", ["React 렌더링 과정", "Virtual DOM과 Fiber", "재조정과 key"]],
      ["리렌더 조건", ["리렌더가 일어나는 경우", "리렌더와 DOM 변경의 차이"]],
      ["배칭과 스케줄링", ["자동 배칭", "Transition", "Suspense"]],
      ["브라우저 렌더링", ["DOM과 CSSOM", "레이아웃과 페인트", "리플로우를 부르는 코드"]],
    ]],
    ["React 핵심", [
      ["Hooks", ["useState", "useEffect와 의존성 배열", "useRef", "useMemo·useCallback", "커스텀 훅", "훅 규칙"]],
      ["실무 패턴", ["라우팅(React Router)", "에러 바운더리", "폼 라이브러리(react-hook-form)", "프론트엔드 인증 처리"]],
      ["React 19", ["Actions", "use()", "useOptimistic", "React Compiler"]],
    ]],
    ["렌더링 문제 해결", [
      ["불필요한 리렌더", ["Profiler로 원인 찾기", "불필요한 리렌더 해결", "React.memo 제대로 쓰기"]],
      ["흔한 버그", ["무한 렌더 루프", "stale closure", "인덱스 key 문제", "하이드레이션 불일치"]],
      ["무거운 화면", ["가상 스크롤", "지연 로딩", "useDeferredValue", "디바운스"]],
    ]],
    ["상태 관리", [
      ["클라이언트 상태", ["로컬 vs 전역 상태", "Context", "Zustand", "Redux Toolkit"]],
      ["서버 상태", ["TanStack Query", "캐시 무효화", "낙관적 업데이트"]],
    ]],
    ["Next.js", [
      ["App Router", ["라우팅과 레이아웃", "동적 세그먼트"]],
      ["렌더링 전략", ["Server vs Client Component", "SSR·SSG·ISR", "스트리밍"]],
      ["데이터", ["Server Actions", "fetch 캐싱", "미들웨어"]],
    ]],
    ["스타일링과 성능", [
      ["스타일", ["Tailwind CSS", "접근성", "반응형"]],
      ["성능", ["코드 스플리팅", "이미지 최적화", "Web Vitals"]],
    ]],
    ["테스트와 빌드", [
      ["테스트", ["Vitest", "Testing Library", "Playwright"]],
      ["빌드", ["Vite와 Turbopack", "ESLint"]],
    ]],
  ],
  infra: [
    ["네트워크 기초", [
      ["기본", ["IP와 포트", "URL 입력부터 화면까지"]],
      ["프로토콜", ["OSI 7계층", "TCP vs UDP", "HTTP 메서드와 상태 코드", "HTTP 버전별 차이", "HTTPS와 TLS"]],
      ["웹", ["DNS", "CORS", "쿠키·세션·토큰", "프록시와 리버스 프록시(Nginx)", "CDN"]],
      ["API 통신 방식", ["REST vs gRPC vs GraphQL", "WebSocket과 실시간 통신"]],
    ]],
    ["Git과 협업", [
      ["Git", ["Git 기본 흐름", "브랜치 전략", "merge vs rebase", "충돌 해결"]],
    ]],
    ["Linux", [
      ["기본", ["필수 명령어", "권한", "프로세스와 메모리 확인", "셸 스크립트", "systemd와 로그"]],
    ]],
    ["데이터베이스", [
      ["RDB", ["인덱스", "실행 계획", "정규화", "트랜잭션과 격리 수준", "읽기 복제와 샤딩"]],
      ["NoSQL", ["Redis 자료구조", "Redis 캐시 전략", "MongoDB 개요"]],
      ["검색", ["Elasticsearch 기초"]],
    ]],
    ["Docker", [
      ["기본 개념", ["컨테이너 vs 가상머신", "이미지와 레이어", "컨테이너 생명주기", "필수 명령어 모음"]],
      ["Dockerfile", ["Dockerfile 작성", "멀티스테이지 빌드", "레이어 캐시 최적화", ".dockerignore"]],
      ["네트워크와 저장소", ["브리지 네트워크", "포트 매핑", "볼륨과 바인드 마운트"]],
      ["Compose와 운영", ["Compose로 개발 환경 구성", "환경 변수와 시크릿", "헬스체크와 리소스 제한", "이미지 보안 스캔"]],
    ]],
    ["Kubernetes", [
      ["기본", ["Pod와 Deployment", "Service와 Ingress", "ConfigMap과 Secret", "HPA 오토스케일링"]],
    ]],
    ["대용량·분산 처리", [
      ["메시지 큐 기본", ["동기 vs 비동기 처리", "메시지 큐가 필요한 이유", "큐 vs Pub/Sub"]],
      ["RabbitMQ", ["RabbitMQ 구조와 동작", "Exchange 종류", "Ack와 메시지 유실 방지", "Prefetch와 작업 분배", "Dead Letter Queue와 재시도", "Spring AMQP 연동", "클러스터와 Quorum Queue"]],
      ["분산 처리 패턴", ["멱등성", "Outbox 패턴", "Saga 패턴", "Redis 분산 락", "백프레셔"]],
      ["대용량 트래픽", ["수평 확장", "캐시 계층", "Rate Limiting", "대용량 배치 처리"]],
    ]],
    ["Kafka", [
      ["기본 개념", ["Kafka 구조와 동작", "토픽과 파티션", "브로커와 복제"]],
      ["프로듀서", ["acks와 재시도", "메시지 키와 파티셔너", "배치와 압축"]],
      ["컨슈머", ["컨슈머 그룹과 리밸런싱", "오프셋과 커밋", "전달 보장"]],
      ["운영과 활용", ["Spring Kafka 연동", "순서 보장 전략", "컨슈머 랙 모니터링", "RabbitMQ vs Kafka", "Kafka Connect와 Streams"]],
    ]],
    ["클라우드 (AWS)", [
      ["기본 서비스", ["EC2", "VPC와 보안그룹", "S3", "RDS", "IAM", "ALB", "Lambda", "CloudFront"]],
    ]],
    ["CI/CD와 운영", [
      ["파이프라인", ["GitHub Actions", "배포 전략", "Terraform"]],
      ["관측", ["로깅", "메트릭", "분산 트레이싱", "장애 대응", "부하 테스트"]],
    ]],
    ["시스템 설계", [
      ["설계", ["수직 vs 수평 확장", "로드밸런싱", "MSA vs 모놀리식"]],
      ["면접 연습", ["URL 단축 서비스", "채팅 시스템", "주문 시스템"]],
    ]],
  ],
  ai: [
    ["AI/ML 기초", [
      ["개요", ["AI·머신러닝·딥러닝 차이", "머신러닝 개요", "지도·비지도 학습", "신경망과 역전파", "평가 지표"]],
    ]],
    ["LLM 원리", [
      ["구조", ["LLM이란 무엇인가", "토큰과 토크나이저", "트랜스포머와 어텐션", "컨텍스트 윈도우", "샘플링", "임베딩"]],
    ]],
    ["프롬프트 엔지니어링", [
      ["기법", ["시스템 프롬프트", "few-shot", "구조화 출력", "단계별 추론 유도", "프롬프트 인젝션 방어"]],
    ]],
    ["LLM API 활용", [
      ["API", ["API 호출 기초", "스트리밍", "도구 사용", "프롬프트 캐싱", "비용과 토큰 관리", "Spring AI로 LLM 연동"]],
    ]],
    ["RAG", [
      ["개념", ["RAG란 무엇인가", "파인튜닝 vs RAG"]],
      ["검색 파이프라인", ["청킹 전략", "벡터 DB", "리랭킹", "하이브리드 검색"]],
      ["평가", ["RAG 평가 지표"]],
    ]],
    ["AI 에이전트", [
      ["구조", ["에이전트 루프", "MCP", "멀티 에이전트", "메모리", "가드레일"]],
    ]],
    ["AI 개발 도구", [
      ["활용", ["코딩 에이전트 활용", "AI 코드 리뷰", "AI와 협업하는 워크플로"]],
    ]],
    ["운영과 평가", [
      ["운영", ["Evals", "관측과 트레이싱", "보안과 개인정보", "비용 최적화"]],
    ]],
  ],
  cs: [
    ["운영체제", [
      ["프로세스와 스레드", ["프로세스 vs 스레드", "컨텍스트 스위칭", "CPU 스케줄링"]],
      ["동기화", ["임계 영역과 뮤텍스·세마포어", "데드락"]],
      ["메모리", ["가상 메모리와 페이징", "캐시와 지역성"]],
      ["I/O", ["블로킹 vs 논블로킹", "동기 vs 비동기"]],
    ]],
    ["자료구조", [
      ["선형 구조", ["배열 vs 연결 리스트", "스택과 큐"]],
      ["해시와 트리", ["해시 테이블", "이진 탐색 트리", "B-Tree와 B+Tree", "힙과 우선순위 큐"]],
      ["그래프", ["그래프 표현 방법"]],
    ]],
    ["알고리즘", [
      ["기본", ["시간 복잡도와 Big-O", "정렬 알고리즘", "이진 탐색"]],
      ["탐색과 최적화", ["BFS와 DFS", "동적 프로그래밍", "그리디"]],
    ]],
    ["컴퓨터 구조", [
      ["기본", ["CPU와 메모리 계층", "2진수와 문자 인코딩"]],
    ]],
    ["설계와 패턴", [
      ["디자인 패턴", ["싱글톤 패턴", "전략 패턴", "팩토리 패턴", "템플릿 메서드 패턴", "프록시와 데코레이터 패턴", "옵저버 패턴"]],
      ["아키텍처", ["레이어드 아키텍처", "헥사고날 아키텍처", "DDD 기초"]],
      ["코드 품질", ["클린 코드", "테스트 주도 개발(TDD)"]],
    ]],
    ["웹 보안", [
      ["공격과 방어", ["SQL Injection", "XSS", "CSRF", "OWASP Top 10"]],
      ["암호화", ["대칭키와 공개키 암호화", "비밀번호 해싱"]],
    ]],
  ],
};
