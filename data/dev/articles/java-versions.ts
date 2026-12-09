import type { Article } from "../types";

/** Java LTS 버전별 주요 변화 */
export const JAVA_VERSION_ARTICLES: Record<string, Article> = {
  "Java 버전과 LTS": {
    summary: "Java는 6개월마다 새 버전이 나오고, 그중 2년마다 하나씩 장기 지원(LTS) 버전이 된다. 실무는 대부분 LTS(8, 11, 17, 21, 25)를 쓴다.",
    level: "기초",
    tags: ["Java 버전", "LTS"],
    updated: "2026-12-10",
    analogy:
      "스마트폰 OS 업데이트와 비슷하다. 자잘한 업데이트는 자주 나오지만, 회사 업무폰에는 오래 보안 패치를 받을 수 있는 버전만 깐다. 그 오래 지원되는 버전이 LTS다.",
    why: "채용 공고의 \"Java 17 이상\", \"Spring Boot 3\" 같은 조건, 레거시 프로젝트의 Java 8 유지보수, 버전 업그레이드 작업이 모두 이 체계를 알아야 이해된다. 면접에서도 \"최근 Java 버전에서 쓰는 기능\"을 자주 묻는다.",
    flow: [
      { title: "미리보기·인큐베이터", desc: "새 기능은 preview나 incubator로 먼저 나와 몇 번의 릴리스 동안 다듬어진다." },
      { title: "6개월 릴리스", desc: "Java 10(2018년 3월)부터 매년 3월과 9월에 새 버전이 나온다." },
      { title: "LTS 지정", desc: "Java 17부터는 2년마다 LTS가 나온다: 17(2021), 21(2023), 25(2025)." },
      { title: "장기 지원", desc: "LTS는 여러 배포판에서 수년간 보안 패치를 받는다. 그 사이 버전은 다음 버전이 나오면 지원이 끝난다." },
    ],
    flowNote:
      "그래서 대부분의 회사는 LTS에서 다음 LTS로 건너뛴다. 중간 버전에서 정식이 된 기능은 다음 LTS에 모여 들어오므로, LTS 글에는 그 사이 버전에서 들어온 기능도 함께 정리한다.",
    concepts: [
      { term: "LTS", desc: "Long-Term Support. 8(2014), 11(2018), 17(2021), 21(2023), 25(2025)이 LTS다. 17 이전에는 3년 주기였다." },
      { term: "Preview 기능", desc: "완성 전 기능. --enable-preview 옵션을 켜야 쓸 수 있고 다음 버전에서 바뀌거나 빠질 수 있어 운영 코드에는 쓰지 않는다." },
      { term: "JEP", desc: "JDK Enhancement Proposal. 새 기능 제안서 번호다. \"JEP 444: Virtual Threads\"처럼 기능을 부를 때 쓴다." },
    ],
    code: [
      {
        file: "build.gradle",
        lang: "Gradle",
        code: `java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)   // 이 프로젝트는 Java 21로 빌드
    }
}

// preview 기능을 실험할 때만 (운영 코드에는 쓰지 않는다)
tasks.withType(JavaCompile).configureEach {
    options.compilerArgs += ["--enable-preview"]
}`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `java -version
# openjdk version "21.0.5" 2024-10-15 LTS   ← LTS 표시

# 여러 버전을 오가며 쓸 때 (SDKMAN)
sdk list java
sdk install java 25-tem
sdk use java 21-tem`,
      },
    ],
    points: [
      "Spring Boot 3.x는 Java 17 이상이 필요하다. Spring Boot 2에서 3으로 올리는 작업은 사실상 Java 17 전환과 javax → jakarta 패키지 변경을 함께 하는 일이다.",
      "버전을 올릴 때는 바로 다음 LTS로 가되, 중간 버전의 릴리스 노트에서 제거(removed)와 폐기(deprecated) 항목을 먼저 확인한다.",
      "로컬, CI, 운영 이미지의 Java 버전을 Gradle toolchain과 Docker 베이스 이미지로 맞춰 둔다.",
    ],
    qa: [
      {
        q: "왜 대부분 LTS 버전을 쓰나요?",
        a: "LTS가 아닌 버전은 6개월 뒤 다음 버전이 나오면 업데이트가 끊겨, 운영 서비스가 보안 패치를 받으려면 6개월마다 업그레이드해야 합니다. LTS는 수년간 패치가 나오므로 안정적으로 운영할 수 있습니다.",
      },
      {
        q: "지금 새 프로젝트를 시작한다면 어떤 버전을 고르겠어요?",
        a: "쓰는 프레임워크와 라이브러리가 지원하는 가장 최신 LTS를 고릅니다. 2025년 9월 이후라면 21이나 25가 후보이고, 가상 스레드처럼 필요한 기능과 팀의 운영 환경을 함께 보고 결정합니다.",
      },
    ],
    related: ["Java 8 주요 기능", "Java 17 주요 기능", "Java 21 주요 기능"],
  },

  "Java 8 주요 기능": {
    summary: "Java 8(2014)은 람다, Stream API, Optional, 새 날짜 API를 들여와 Java 코드 스타일을 크게 바꾼 버전이다.",
    level: "기초",
    tags: ["Java 8", "람다", "Stream"],
    updated: "2026-12-10",
    analogy:
      "예전 Java가 \"어떻게 할지\"를 한 줄씩 지시하는 요리 레시피였다면, Java 8부터는 \"무엇을 원하는지\"만 주문서에 적는 방식(함수형 스타일)을 쓸 수 있게 됐다.",
    why: "아직도 많은 레거시 시스템이 Java 8에서 돌아가고, 람다와 Stream은 이후 모든 버전의 기본 문법이 됐다. Java 8을 모르면 요즘 Java 코드를 읽을 수 없다.",
    flow: [
      { title: "익명 클래스", desc: "Java 7까지는 동작 하나를 넘기려면 익명 클래스를 길게 써야 했다." },
      { title: "람다 표현식", desc: "(a, b) -> a - b처럼 함수를 값처럼 짧게 넘긴다." },
      { title: "함수형 인터페이스", desc: "메서드가 하나뿐인 인터페이스(Function, Predicate 등)에 람다를 담는다." },
      { title: "Stream API", desc: "컬렉션을 filter, map, collect로 이어 \"무엇을 할지\"만 선언한다." },
    ],
    flowNote:
      "람다가 들어오면서 인터페이스에 default 메서드가 생겼다. 덕분에 List 같은 기존 인터페이스에 stream(), forEach() 같은 메서드를 기존 구현을 깨지 않고 추가할 수 있었다.",
    concepts: [
      { term: "람다와 Stream", desc: "반복문 대신 filter, map, reduce를 이어 쓴다. 지연 실행이라 최종 연산이 호출될 때 한 번에 처리된다." },
      { term: "Optional", desc: "값이 없을 수 있음을 타입으로 드러낸다. null 체크를 잊어 생기는 NullPointerException을 줄인다." },
      { term: "java.time", desc: "불변이고 스레드 안전한 새 날짜 API(LocalDate, LocalDateTime, Duration). 오래된 Date, Calendar를 대체한다." },
    ],
    code: [
      {
        file: "Java8Demo.java",
        lang: "Java 8",
        code: `List<String> names = Arrays.asList("윤규", "민지", "Kim", "철수");

// Java 7: 익명 클래스로 정렬
Collections.sort(names, new Comparator<String>() {
    @Override
    public int compare(String a, String b) {
        return a.length() - b.length();
    }
});

// Java 8: 람다 + 메서드 참조
names.sort(Comparator.comparing(String::length));

// Stream: 2글자 이름만 골라 대문자로 바꿔 모으기
List<String> result = names.stream()
        .filter(n -> n.length() == 2)
        .map(String::toUpperCase)
        .collect(Collectors.toList());      // [윤규, 민지, 철수]

// Optional: 없을 수 있는 값
Optional<User> user = userRepository.findById(1L);
String name = user.map(User::getName).orElse("손님");

// java.time
LocalDate payday = LocalDate.of(2026, 12, 25);
long daysLeft = ChronoUnit.DAYS.between(LocalDate.now(), payday);`,
      },
    ],
    points: [
      "Java 8에서 PermGen이 사라지고 Metaspace로 바뀌었다. 오래된 -XX:MaxPermSize 옵션은 무시된다.",
      "Optional은 반환 타입에만 쓴다. 필드나 메서드 파라미터에 쓰면 오히려 코드가 복잡해진다.",
      "CompletableFuture도 Java 8에 들어왔다. 비동기 작업을 thenApply, thenCombine으로 이어 붙일 수 있다.",
    ],
    qa: [
      {
        q: "Stream과 for문 중 무엇이 더 빠른가요?",
        a: "단순한 반복은 for문이 조금 더 빠른 경우가 많습니다. Stream의 장점은 성능보다 가독성과 조합성이고, 데이터가 아주 많고 CPU 작업이 무거울 때만 parallelStream을 측정해 보고 씁니다.",
      },
      {
        q: "함수형 인터페이스란 무엇인가요?",
        a: "추상 메서드가 딱 하나인 인터페이스입니다. 람다는 이 메서드의 구현으로 쓰이며, @FunctionalInterface를 붙이면 컴파일러가 조건을 검사해 줍니다.",
      },
    ],
    related: ["람다와 함수형 인터페이스", "중간·최종 연산", "Java 11 주요 기능"],
  },

  "Java 11 주요 기능": {
    summary: "Java 11(2018)은 Java 9의 모듈 시스템, 10의 var 이후 첫 LTS로, 표준 HttpClient와 편리한 String·Files 메서드가 들어왔다.",
    level: "기초",
    tags: ["Java 11", "var", "HttpClient"],
    updated: "2026-12-10",
    analogy:
      "큰 리모델링(모듈 시스템) 뒤에 생활 편의 시설을 채운 버전이다. 자주 쓰던 도구들이 기본 서랍에 들어와 외부 라이브러리를 덜 찾게 됐다.",
    why: "Java 8 다음으로 많이 쓰인 LTS라 레거시 업그레이드의 첫 목표였다. 동시에 Java EE 모듈이 JDK에서 빠져 업그레이드할 때 의존성 오류가 자주 나는 버전이기도 하다.",
    flow: [
      { title: "Java 9 (2017)", desc: "모듈 시스템(JPMS), jshell, List.of 같은 불변 컬렉션 팩토리, G1 기본 GC." },
      { title: "Java 10 (2018)", desc: "지역 변수 타입 추론 var. 컨테이너 메모리 제한 인식 개선." },
      { title: "Java 11 (2018)", desc: "표준 HttpClient, String 편의 메서드, Files.readString, 파일 하나 바로 실행." },
      { title: "정리와 제거", desc: "JAXB, JAX-WS 등 Java EE 모듈과 CORBA가 JDK에서 빠지고, JavaFX도 따로 배포된다." },
    ],
    flowNote:
      "Java 8에서 11로 올릴 때 가장 흔한 오류는 javax.xml.bind(JAXB)를 못 찾는 것이다. JDK에서 빠졌으므로 필요한 라이브러리를 의존성으로 직접 추가해야 한다.",
    concepts: [
      { term: "var", desc: "지역 변수의 타입을 오른쪽 값으로 추론한다. 타입이 바뀌는 것은 아니고(정적 타입 그대로) 적는 것만 줄인다." },
      { term: "HttpClient", desc: "java.net.http 패키지의 표준 HTTP 클라이언트. HTTP/2와 비동기 요청을 지원한다." },
      { term: "모듈 시스템", desc: "Java 9의 JPMS. 패키지를 모듈로 묶고 공개할 것만 내보낸다. jlink로 필요한 모듈만 담은 런타임을 만들 수 있다." },
    ],
    code: [
      {
        file: "Java11Demo.java",
        lang: "Java 11",
        code: `// var (Java 10): 타입 추론
var users = new ArrayList<User>();          // ArrayList<User>로 추론
var immutable = List.of("a", "b", "c");      // 불변 리스트 (Java 9)

// String 편의 메서드 (Java 11)
"  ".isBlank();                  // true
" hi ".strip();                  // "hi" (유니코드 공백까지 제거)
"ab".repeat(3);                  // "ababab"
"a\\nb\\nc".lines().count();       // 3

// 파일 읽기·쓰기 한 줄로
String text = Files.readString(Path.of("memo.txt"));
Files.writeString(Path.of("out.txt"), text.toUpperCase());

// 표준 HttpClient
HttpClient client = HttpClient.newHttpClient();
HttpRequest request = HttpRequest.newBuilder(URI.create("https://api.github.com")).build();
HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());
System.out.println(response.statusCode());   // 200`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `# Java 11: 컴파일 없이 소스 파일 하나 바로 실행
java Hello.java

# jshell (Java 9): 코드 조각을 바로 실험
jshell> "ab".repeat(3)
$1 ==> "ababab"`,
      },
    ],
    points: [
      "var는 오른쪽만 봐도 타입이 분명할 때 쓴다. var result = service.process()처럼 타입이 안 보이면 오히려 읽기 어렵다.",
      "List.of로 만든 리스트는 불변이라 add를 호출하면 UnsupportedOperationException이 난다. null도 넣을 수 없다.",
      "Java 11부터 Oracle JDK는 운영 사용에 상용 라이선스가 필요해져, 많은 회사가 OpenJDK 기반 배포판(Temurin, Corretto 등)으로 옮겼다.",
    ],
    qa: [
      {
        q: "var를 쓰면 Java가 동적 타입 언어가 되나요?",
        a: "아닙니다. 컴파일 시점에 타입이 정해지고 이후 바뀌지 않습니다. 변수 선언에서 타입 이름을 생략할 수 있게 해 주는 문법일 뿐입니다.",
      },
      {
        q: "Java 8에서 11로 올릴 때 무엇을 확인하나요?",
        a: "JDK에서 빠진 Java EE 모듈(JAXB 등) 의존성 추가, 내부 API(sun.*) 사용 여부, 빌드 도구와 라이브러리의 Java 11 지원, GC 기본값이 G1으로 바뀐 영향, 날짜·문자열 처리 동작 차이를 확인합니다.",
      },
    ],
    related: ["Java 8 주요 기능", "Java 17 주요 기능", "Java 버전과 LTS"],
  },

  "Java 17 주요 기능": {
    summary: "Java 17(2021)은 record, sealed 클래스, 텍스트 블록, switch 식, instanceof 패턴 매칭을 정식으로 담은 LTS이고, Spring Boot 3의 최소 버전이다.",
    level: "중급",
    tags: ["Java 17", "record", "sealed"],
    updated: "2026-12-10",
    analogy:
      "반복해서 쓰던 서류 양식을 표준 양식으로 만들어 준 버전이다. DTO를 만들 때마다 적던 생성자, getter, equals를 record 한 줄이 대신 써 준다.",
    why: "Spring Boot 3가 Java 17 이상을 요구하면서 지금 실무의 기본 버전이 됐다. 채용 공고의 \"Java 17 이상\"이 바로 이 버전이고, 면접에서 record와 sealed를 자주 묻는다.",
    flow: [
      { title: "switch 식 (14)", desc: "case L -> 값 형태로 switch가 값을 돌려준다. break 누락 버그가 사라진다." },
      { title: "텍스트 블록 (15)", desc: "\"\"\"로 여러 줄 문자열(SQL, JSON)을 이스케이프 없이 쓴다." },
      { title: "record·패턴 매칭 (16)", desc: "데이터 클래스를 한 줄로 만들고, instanceof와 동시에 형변환한다." },
      { title: "sealed 클래스 (17)", desc: "상속할 수 있는 클래스를 permits로 정해 모델의 경우의 수를 고정한다." },
    ],
    flowNote:
      "괄호 안 숫자는 정식 기능이 된 버전이다. Java 11에서 17로 올리면 이 기능들을 한꺼번에 쓸 수 있게 된다. Java 17은 JDK 내부 API 접근도 강하게 막아(JEP 403), 오래된 라이브러리가 깨질 수 있다.",
    concepts: [
      { term: "record", desc: "불변 데이터 클래스. 필드, 생성자, 접근자, equals, hashCode, toString을 컴파일러가 만들어 준다. DTO에 잘 맞는다." },
      { term: "sealed", desc: "이 클래스를 상속할 수 있는 하위 클래스를 정해 둔다. 결제 수단, 주문 상태처럼 종류가 정해진 모델에 쓴다." },
      { term: "패턴 매칭", desc: "if (obj instanceof String s)처럼 타입 검사와 형변환을 한 번에 한다." },
    ],
    code: [
      {
        file: "Java17Demo.java",
        lang: "Java 17",
        code: `// record: DTO를 한 줄로
public record OrderResponse(Long id, String status, int amount) {}

// sealed: 결제 수단은 이 세 가지뿐
public sealed interface Payment permits Card, Bank, Point {}
record Card(String number) implements Payment {}
record Bank(String account) implements Payment {}
record Point(int amount) implements Payment {}

// switch 식: 값을 돌려주고, break가 필요 없다
String label = switch (status) {
    case "PAID" -> "결제 완료";
    case "CANCELED", "REFUNDED" -> "취소됨";
    default -> "대기";
};

// instanceof 패턴 매칭
if (payment instanceof Card card) {
    System.out.println(card.number());     // 형변환 없이 바로 사용
}

// 텍스트 블록: 여러 줄 SQL
String sql = """
        SELECT id, status
        FROM orders
        WHERE user_id = ?
        """;`,
      },
    ],
    points: [
      "record는 JPA 엔티티로는 쓸 수 없다(기본 생성자와 변경 가능한 필드가 필요). 요청·응답 DTO와 값 객체에 쓴다.",
      "Spring Boot 2 → 3 전환은 Java 17 업그레이드와 javax.* → jakarta.* 패키지 변경을 함께 해야 한다.",
      "Java 14에 들어온 Helpful NPE(15부터 기본으로 켜짐) 덕분에 NullPointerException 메시지가 어떤 변수가 null이었는지 알려 준다. 로그를 볼 때 활용한다.",
    ],
    qa: [
      {
        q: "record와 Lombok @Data의 차이는?",
        a: "record는 언어 기능이라 별도 라이브러리가 필요 없고 항상 불변입니다. @Data는 setter까지 만들어 가변 객체가 됩니다. 불변 DTO라면 record가 더 간단하고 안전합니다.",
      },
      {
        q: "sealed 클래스는 언제 쓰나요?",
        a: "하위 타입의 종류가 정해져 있고 그 외의 확장을 막고 싶을 때 씁니다. Java 21의 switch 패턴 매칭과 함께 쓰면 모든 경우를 다뤘는지 컴파일러가 검사해 줍니다.",
      },
    ],
    related: ["record와 sealed", "Java 11 주요 기능", "Java 21 주요 기능"],
  },

  "Java 21 주요 기능": {
    summary: "Java 21(2023)은 가상 스레드, switch 패턴 매칭, record 패턴, 순서 있는 컬렉션(SequencedCollection)을 정식으로 담은 LTS다.",
    level: "중급",
    tags: ["Java 21", "Virtual Thread", "패턴 매칭"],
    updated: "2026-12-10",
    analogy:
      "가상 스레드는 식당에서 손님마다 전담 직원을 붙이던 방식을, 손님이 주문을 기다리는 동안 직원이 다른 손님을 받는 방식으로 바꾼 것이다. 직원 수(OS 스레드)는 그대로인데 받을 수 있는 손님(동시 요청)이 크게 늘어난다.",
    why: "요청마다 스레드 하나를 쓰는 Spring MVC 서버는 DB, 외부 API를 기다리는 동안 스레드가 묶여 동시 처리량이 스레드 풀 크기에 막혔다. 가상 스레드는 코드를 거의 바꾸지 않고 이 한계를 넘게 해 줘서 \"대용량 트래픽\" 질문에 자주 등장한다.",
    flow: [
      { title: "요청 도착", desc: "요청마다 가볍고 수백만 개까지 만들 수 있는 가상 스레드가 하나씩 생긴다." },
      { title: "캐리어에 올라탐", desc: "가상 스레드는 소수의 실제 OS 스레드(캐리어) 위에서 실행된다." },
      { title: "I/O 대기 시 내려옴", desc: "DB 응답을 기다리면 캐리어에서 내려와 Heap에 잠시 저장되고, 캐리어는 다른 가상 스레드를 실행한다." },
      { title: "응답 오면 재개", desc: "결과가 오면 아무 캐리어에 다시 올라타 이어서 실행한다." },
    ],
    flowNote:
      "CPU 계산이 많은 작업은 빨라지지 않는다. 기다리는 시간이 긴 I/O 위주 서버에서 효과가 크다. Java 21에서는 synchronized 블록 안에서 기다리면 캐리어에 묶이는(pinning) 문제가 있었고, Java 24(JEP 491)에서 해결됐다.",
    concepts: [
      { term: "Virtual Thread", desc: "JVM이 관리하는 가벼운 스레드. 기존 Thread API와 같은 방식으로 쓰며, 스레드 풀에 넣지 않고 작업마다 새로 만든다." },
      { term: "switch 패턴 매칭", desc: "switch에서 타입별로 분기하고 record의 값을 꺼낼 수 있다. sealed와 함께 쓰면 빠진 경우를 컴파일러가 잡는다." },
      { term: "SequencedCollection", desc: "List, Deque, LinkedHashSet 등에 getFirst(), getLast(), reversed() 같은 공통 메서드가 생겼다." },
    ],
    code: [
      {
        file: "Java21Demo.java",
        lang: "Java 21",
        code: `// 가상 스레드: 작업 1만 개를 동시에 (스레드 풀 크기 고민 없이)
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        executor.submit(() -> {
            Thread.sleep(Duration.ofSeconds(1));   // I/O 대기라고 가정
            return "done";
        });
    }
}   // 약 1초 만에 끝난다 (플랫폼 스레드 200개 풀이라면 약 50초)

// switch 패턴 매칭 + record 패턴 (sealed Payment는 Java 17 글 참고)
String describe(Payment payment) {
    return switch (payment) {
        case Card(String number) -> "카드 " + number.substring(number.length() - 4);
        case Bank(String account) -> "계좌 이체";
        case Point(int amount) when amount > 0 -> "포인트 " + amount;
        case Point p -> "포인트 없음";
    };   // 경우가 빠지면 컴파일 오류
}

// SequencedCollection
List<String> list = List.of("a", "b", "c");
list.getFirst();     // "a"
list.getLast();      // "c"
list.reversed();     // [c, b, a]`,
      },
      {
        file: "application.yml",
        lang: "YAML · Spring Boot 3.2+",
        code: `spring:
  threads:
    virtual:
      enabled: true    # 톰캣 요청 처리와 @Async에 가상 스레드 사용`,
      },
    ],
    points: [
      "가상 스레드는 풀링하지 않는다. 동시 실행 수를 제한해야 하면(외부 API 호출 제한 등) 스레드 풀 대신 Semaphore를 쓴다.",
      "가상 스레드로 동시 요청이 늘면 DB 커넥션 풀이 새 병목이 된다. 커넥션 풀 크기와 DB 부하를 함께 본다.",
      "ThreadLocal에 큰 객체를 담는 코드는 가상 스레드 수만큼 메모리를 쓴다. Java 25에서 정식이 된 Scoped Values가 대안이다.",
      "Java 21에서는 세대별 ZGC(Generational ZGC)도 들어와, 큰 Heap에서도 GC 멈춤을 아주 짧게 유지할 수 있다.",
    ],
    qa: [
      {
        q: "가상 스레드와 WebFlux 같은 리액티브 방식의 차이는?",
        a: "둘 다 I/O 대기 중 스레드를 놓아 동시 처리량을 높입니다. 리액티브는 Mono, Flux로 코드를 비동기 스타일로 바꿔야 하지만, 가상 스레드는 기존의 동기식 코드를 그대로 두고 같은 효과를 얻을 수 있다는 점이 가장 큰 차이입니다.",
      },
      {
        q: "가상 스레드를 쓰면 무조건 빨라지나요?",
        a: "아닙니다. 한 요청의 응답 시간이 줄어드는 게 아니라, 기다리는 동안 다른 요청을 처리해 동시 처리량이 늘어나는 것입니다. CPU 계산 위주의 작업에는 효과가 거의 없습니다.",
      },
    ],
    related: ["Virtual Thread", "Java 17 주요 기능", "Java 25 주요 기능"],
  },

  "Java 25 주요 기능": {
    summary: "Java 25(2025년 9월)는 가장 최신 LTS로, 간결한 소스 파일과 인스턴스 main, 모듈 import, 유연한 생성자 본문, Scoped Values, Compact Object Headers가 정식으로 들어왔다.",
    level: "중급",
    tags: ["Java 25", "LTS", "최신"],
    updated: "2026-12-10",
    analogy:
      "입문자에게는 문턱을 낮추고(main 한 줄로 시작), 운영자에게는 같은 서버에서 메모리를 덜 쓰게(객체 헤더 축소) 해 준 버전이다.",
    why: "Java 21 이후 2년 동안 정식이 된 기능이 한꺼번에 들어온 LTS다. 새 프로젝트의 후보 버전이고, \"최근 Java에서 무엇이 바뀌었나\"라는 면접 질문에 답할 거리를 준다.",
    flow: [
      { title: "Java 22", desc: "이름 없는 변수 _, FFM API(네이티브 메모리·함수 호출) 정식." },
      { title: "Java 23", desc: "Markdown 문서 주석(///), ZGC 기본 모드가 세대별로 변경." },
      { title: "Java 24", desc: "Stream Gatherers, Class-File API 정식, synchronized 고정(pinning) 해결, AOT 클래스 로딩, 양자 내성 암호(ML-KEM, ML-DSA)." },
      { title: "Java 25", desc: "간결한 소스 파일, 모듈 import, 유연한 생성자 본문, Scoped Values, Compact Object Headers." },
    ],
    flowNote:
      "Java 21에서 25로 올리면 위 네 버전의 정식 기능을 모두 쓸 수 있다. Java 24에서 Security Manager가 완전히 비활성화되고, Java 25에서 32비트 x86 지원이 제거된 것도 함께 확인한다.",
    concepts: [
      { term: "간결한 소스 파일", desc: "클래스 선언 없이 void main() { ... }만으로 프로그램을 쓸 수 있다. 입문용과 짧은 스크립트에 좋다." },
      { term: "Scoped Values", desc: "스레드 안에서 값을 안전하게 공유하는 새 방법. ThreadLocal보다 가볍고 불변이라 가상 스레드와 잘 맞는다." },
      { term: "Compact Object Headers", desc: "객체 헤더를 줄여 Heap 사용량을 낮춘다. -XX:+UseCompactObjectHeaders로 켠다." },
    ],
    code: [
      {
        file: "Hello.java",
        lang: "Java 25",
        code: `// 간결한 소스 파일 + 인스턴스 main: 클래스 선언도 static도 필요 없다
void main() {
    IO.println("안녕, Java 25");     // java.lang.IO: 간단한 콘솔 입출력
}

// 실행: java Hello.java`,
      },
      {
        file: "Java25Demo.java",
        lang: "Java 25",
        code: `import module java.base;        // 모듈 import: java.util, java.io 등을 한 번에

// 유연한 생성자 본문: super() 전에 인자를 검증할 수 있다
class Adult extends Person {
    Adult(String name, int age) {
        if (age < 19) throw new IllegalArgumentException("성인만 가능");
        super(name, age);
    }
}

// Scoped Values: 요청 처리 동안만 보이는 값
static final ScopedValue<String> USER_ID = ScopedValue.newInstance();

void handle(Request request) {
    ScopedValue.where(USER_ID, request.userId())
               .run(() -> service.process());   // process 안 어디서든 USER_ID.get()
}

// 이름 없는 변수 _ (Java 22)
for (var _ : List.of(1, 2, 3)) { count++; }
try { parse(text); } catch (NumberFormatException _) { useDefault(); }

// Stream Gatherers (Java 24): 3개씩 묶기
List<List<Integer>> chunks = Stream.of(1, 2, 3, 4, 5, 6, 7)
        .gather(Gatherers.windowFixed(3))
        .toList();     // [[1, 2, 3], [4, 5, 6], [7]]`,
      },
    ],
    points: [
      "Compact Object Headers는 Java 25에서 정식 기능이 됐지만 기본값은 꺼져 있다. 객체가 많은 서비스라면 켜고 메모리와 성능을 측정해 본다.",
      "Java 25에도 아직 preview인 기능(Structured Concurrency, Stable Values, 패턴의 기본형 타입 등)이 있다. 운영 코드에는 정식 기능만 쓴다.",
      "Java 24부터 가상 스레드가 synchronized 안에서 기다려도 캐리어 스레드를 붙잡지 않는다. Java 21에서 ReentrantLock으로 바꿔 두었던 코드는 다시 검토할 수 있다.",
      "AOT 캐시(Java 24의 JEP 483, Java 25의 JEP 514·515)로 시작 시간과 워밍업 시간을 줄일 수 있다.",
    ],
    qa: [
      {
        q: "Java 21에서 25로 올릴 이유가 있나요?",
        a: "가상 스레드의 synchronized 고정 문제 해결, Scoped Values, 객체 헤더 축소로 인한 메모리 절감, AOT 캐시를 통한 시작 시간 단축처럼 운영에 바로 도움이 되는 변화가 있습니다. 쓰는 프레임워크와 라이브러리의 Java 25 지원을 확인한 뒤 결정합니다.",
      },
      {
        q: "ThreadLocal 대신 Scoped Values를 쓰는 이유는?",
        a: "ThreadLocal은 값을 언제든 바꿀 수 있고 직접 지우지 않으면 남아 있어 누수 위험이 있습니다. Scoped Values는 정해진 범위 안에서만 읽을 수 있는 불변 값이라 안전하고, 가상 스레드 수백만 개에서도 가볍게 동작합니다.",
      },
    ],
    related: ["Java 21 주요 기능", "Java 버전과 LTS", "Virtual Thread"],
  },
};
