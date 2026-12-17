import type { Article } from "../types";

/** Java LTS 버전별 주요 변화 */
export const JAVA_VERSION_ARTICLES: Record<string, Article> = {
  "Java 버전과 LTS": {
    summary: "Java는 6개월마다 새 버전이 나오지만, 실무에서는 그중 몇 년 동안 보안 업데이트를 오래 챙겨 주는 '장기 지원(LTS)' 버전만 골라 씁니다. 자주 듣는 Java 8, 11, 17, 21, 25가 바로 이 LTS 버전들입니다.",
    level: "기초",
    tags: ["Java 버전", "LTS"],
    updated: "2026-12-10",
    analogy:
      "스마트폰이나 윈도우 업데이트를 떠올리면 쉽습니다. 매달 자잘한 실험 기능이나 작은 업데이트가 나오지만, 회사 공용 컴퓨터에는 몇 년간 안전하게 보안 패치를 받을 수 있는 '공식 안정 버전'만 깔아 두는 것과 같습니다. 그 믿고 오래 쓰는 버전이 바로 LTS입니다.",
    why: "Java를 막 배우고 나면 '왜 9, 10은 안 쓰고 8에서 11, 17로 건너뛰지?'라는 의문이 생깁니다. 채용 공고의 'Java 17 이상', 'Spring Boot 3' 조건이나 옛날 회사 프로젝트가 아직도 Java 8로 돌아가는 이유도 모두 이 버전 규칙 때문이라, 이걸 모르면 내 프로젝트에 어떤 버전을 써야 할지 매번 헷갈리게 됩니다.",
    flow: [
      { title: "실험 기능 먼저 공개", desc: "새 기능은 정식으로 넣기 전에 '미리보기(preview)'나 '실험실(incubator)' 딱지를 붙여 몇 번의 업데이트 동안 다듬습니다." },
      { title: "6개월마다 새 버전 출시", desc: "Java 10(2018년 3월)부터는 매년 3월과 9월, 정확히 6개월마다 새 숫자의 버전이 나옵니다." },
      { title: "2년마다 LTS 지정", desc: "자주 나오는 버전 중 Java 17부터는 2년마다 하나씩(17, 21, 25) 오래 책임지고 관리해 주는 LTS 버전으로 지정됩니다." },
      { title: "보안 패치 기간 차이", desc: "LTS는 여러 배포판에서 수년간 보안 업데이트를 계속 받지만, 그 사이 버전(18, 19, 20 등)은 6개월 뒤 다음 버전이 나오면 바로 지원이 끊깁니다." },
    ],
    flowNote:
      "그래서 대부분의 회사는 6개월마다 서버를 바꾸는 위험을 피하려고 LTS에서 다음 LTS로만 건너뜁니다. 중간 버전에서 완성된 기능들은 다음 LTS에 모두 합쳐져서 들어오기 때문에, LTS만 공부해도 흐름을 다 따라갈 수 있습니다.",
    concepts: [
      { term: "LTS (Long-Term Support, 장기 지원)", desc: "오랫동안 보안 패치와 버그 수정을 보장해 주는 버전입니다. 8(2014), 11(2018), 17(2021), 21(2023), 25(2025)가 LTS이며, 17 이전에는 약 3년 주기였습니다." },
      { term: "Preview(미리보기) 기능", desc: "아직 완전히 확정되지 않은 시범 기능입니다. --enable-preview 옵션을 켜야 쓸 수 있고, 다음 버전에서 바뀌거나 빠질 수 있어 실제 서비스 코드에는 쓰지 않습니다." },
      { term: "JEP (JDK 기능 제안서)", desc: "JDK Enhancement Proposal의 약자로, 'Java에 이런 기능을 새로 넣자'고 공식 제안할 때 붙이는 번호입니다. 'JEP 444: Virtual Threads'처럼 기능을 부를 때 씁니다." },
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
      "Spring Boot(대표 자바 웹 프레임워크) 3버전부터는 Java 17 이상이 꼭 필요합니다. 그래서 옛날 Spring Boot 2 프로젝트를 3으로 올릴 때는 Java 버전을 17 이상으로 바꾸고 패키지 이름(javax → jakarta)도 함께 고쳐야 합니다.",
      "버전을 올릴 때는 보통 다음 LTS로 건너뛰되, 그사이 버전의 변경 안내문(릴리스 노트)에서 '더 이상 안 쓰기로 한 기능(deprecated)'과 '아예 지워진 기능(removed)'이 있는지 먼저 확인해야 오류가 안 납니다.",
      "내 컴퓨터(로컬), 자동 테스트 서버(CI), 실제 서비스 서버(Docker 이미지)의 Java 버전이 다르면 '내 컴에선 됐는데 서버에서 안 돼요' 문제가 생깁니다. 빌드 설정(Gradle toolchain)으로 버전을 하나로 맞춰 두세요.",
    ],
    qa: [
      {
        q: "왜 대부분 숫자 순서대로 쓰지 않고 LTS 버전만 쓰나요?",
        a: "LTS가 아닌 버전은 6개월 뒤 다음 버전이 나오자마자 업데이트가 끊기기 때문입니다. 실제 서비스가 보안 패치를 계속 받으려면 6개월마다 Java를 업그레이드해야 하는데 운영 중인 서버를 그렇게 자주 바꾸는 것은 부담이 큽니다. 반면 LTS는 몇 년간 보안 패치가 나오므로 안심하고 오래 운영할 수 있습니다.",
      },
      {
        q: "지금 새 프로젝트를 시작한다면 어떤 버전을 고르는 게 좋을까요?",
        a: "사용하려는 프레임워크와 라이브러리가 문제없이 지원하는 가장 최신 LTS를 고르면 됩니다. 2025년 9월 이후 기준으로는 21이나 25가 좋은 선택이고, 가상 스레드처럼 필요한 기능과 팀의 서버 운영 환경을 함께 보고 결정합니다.",
      },
    ],
    related: ["Java 8 주요 기능", "Java 17 주요 기능", "Java 21 주요 기능"],
  },

  "Java 8 주요 기능": {
    summary: "Java 8(2014년)은 길고 복잡하게 쓰던 반복문과 임시 코드를 아주 짧고 읽기 쉽게 바꿔 준(람다·Stream) 버전입니다. 오늘날 우리가 보는 거의 모든 자바 코드의 기본 스타일이 여기서 시작됐습니다.",
    level: "기초",
    tags: ["Java 8", "람다", "Stream"],
    updated: "2026-12-10",
    analogy:
      "예전 Java가 요리사에게 '도마를 꺼내고, 당근을 잡고, 1cm씩 썰고, 냄비에 넣어'라고 동작 하나하나를 적는 요리 레시피였다면, Java 8부터는 '당근 썰어서 국 끓여 줘'처럼 내가 원하는 결과만 주문서에 적는 방식(함수형 스타일)을 쓸 수 있게 된 것과 같습니다.",
    why: "아직도 많은 오래된 기업 시스템이 Java 8에서 돌아가고 있고, 무엇보다 Java 8에서 들어온 람다, Stream, Optional이 이후 모든 버전의 기본 문법이 됐습니다. Java 8 문법을 모르면 요즘 Java 코드를 아예 읽을 수 없습니다.",
    flow: [
      { title: "예전의 불편함 (익명 클래스)", desc: "Java 7까지는 정렬 기준 같은 짧은 동작 하나를 넘기려고 해도 이름 없는 클래스(익명 클래스)를 여러 줄로 길게 써야 했습니다." },
      { title: "람다 표현식으로 단축", desc: "(a, b) -> a - b처럼 불필요한 껍데기를 다 빼고 '입력 -> 동작' 핵심만 한 줄로 짧게 넘깁니다." },
      { title: "함수형 인터페이스에 담기", desc: "메서드가 딱 하나뿐인 인터페이스(Function, Predicate 등)를 '함수형 인터페이스'라 부르며, 여기에 람다를 쏙 담아 씁니다." },
      { title: "Stream으로 데이터 가공", desc: "리스트 같은 데이터 묶음을 흘려보내며 filter(거르기), map(바꾸기), collect(모으기)를 이어 붙여 원하는 결과만 깔끔하게 얻습니다." },
    ],
    flowNote:
      "기존에 있던 List 같은 인터페이스에 stream()이나 forEach() 기능을 새로 추가하면 옛날 코드들이 다 깨질 수 있었습니다. 이를 막기 위해 Java 8에서는 인터페이스 안에 기본 코드를 미리 적어 둘 수 있는 'default 메서드' 문법도 함께 추가했습니다.",
    concepts: [
      { term: "람다(Lambda)와 Stream", desc: "복잡한 반복문 대신 filter(거르기), map(바꾸기), reduce(합치기)를 이어서 씁니다. 조립만 해 두었다가 최종 결과(collect 등)를 요청할 때 한 번에 계산됩니다(지연 실행)." },
      { term: "Optional (빈 값 방지 상자)", desc: "값이 없을 수도(null) 있음을 타입으로 미리 드러내 주는 상자입니다. null 체크를 깜빡해서 프로그램이 멈추는 오류(NullPointerException)를 크게 줄여 줍니다." },
      { term: "java.time (새 날짜·시간 도구)", desc: "LocalDate, LocalDateTime, Duration처럼 날짜와 시간을 직관적으로 다루는 도구입니다. 한번 만든 날짜가 실수로 바뀌지 않고 여러 작업이 동시에 써도 안전해서, 문제 많던 옛날 Date와 Calendar를 대체합니다." },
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
      "Java 8부터 클래스 정보를 저장하던 메모리 공간(PermGen)이 사라지고 크기가 자동으로 조절되는 Metaspace로 바뀌었습니다. 오래된 실행 옵션(-XX:MaxPermSize)은 이제 무시됩니다.",
      "Optional은 메서드가 결과를 돌려줄 때('값이 없을 수도 있다'는 표시)만 쓰는 것이 좋습니다. 클래스 필드나 메서드 입력값(파라미터)에까지 쓰면 오히려 코드가 복잡해집니다.",
      "오래 걸리는 작업을 기다리지 않고 이어서 처리하는 비동기 도구(CompletableFuture)도 Java 8에 들어와, 여러 작업을 순서대로 연결(thenApply, thenCombine)하기 쉬워졌습니다.",
    ],
    qa: [
      {
        q: "Stream과 전통적인 for문 중 무엇이 더 빠른가요?",
        a: "단순한 반복 작업은 for문이 조금 더 빠른 경우가 많습니다. Stream을 쓰는 진짜 장점은 속도보다 '무엇을 걸러서 어떻게 바꾸는지' 한눈에 보이는 가독성에 있으며, 데이터가 아주 많고 무거운 계산일 때만 병렬 처리(parallelStream) 속도를 측정해 보고 씁니다.",
      },
      {
        q: "함수형 인터페이스란 정확히 무엇인가요?",
        a: "구현해야 할 메서드가 딱 하나만 들어 있는 인터페이스입니다. 람다식은 바로 이 하나의 메서드를 짧게 채워 넣는 용도로 쓰이며, 위에 @FunctionalInterface를 붙여 두면 실수로 메서드를 두 개 넣었을 때 컴파일러가 미리 막아 줍니다.",
      },
    ],
    related: ["람다와 함수형 인터페이스", "중간·최종 연산", "Java 11 주요 기능"],
  },

  "Java 11 주요 기능": {
    summary: "Java 11(2018년)은 Java 8 다음으로 나온 LTS(장기 지원) 버전으로, 변수 타입을 알아서 맞춰 주는 var와 외부 웹 API를 호출하는 표준 HttpClient, 편리한 문자열·파일 도구들이 기본으로 들어왔습니다.",
    level: "기초",
    tags: ["Java 11", "var", "HttpClient"],
    updated: "2026-12-10",
    analogy:
      "집의 큰 뼈대를 고치는 리모델링(Java 9의 모듈 시스템)을 마친 뒤, 자주 쓰던 공구들을 기본 서랍장에 꽉 채워 넣은 버전입니다. 덕분에 예전에는 외부 라이브러리를 따로 설치해야 했던 문자열·파일·웹 요청 기능을 Java 기본 도구만으로 해결할 수 있게 됐습니다.",
    why: "Java 8 다음으로 가장 많이 쓰인 LTS라 옛날 프로젝트를 업그레이드할 때 첫 목표로 삼던 버전입니다. 동시에 Java 기본 도구함(JDK) 안에 있던 오래된 기능들이 빠져나가면서 업그레이드할 때 '클래스를 찾을 수 없다'는 의존성 오류가 자주 나는 버전이기도 합니다.",
    flow: [
      { title: "Java 9 (2017): 뼈대 정리", desc: "코드를 부품 단위로 나누는 모듈 시스템(JPMS), 코드를 바로 실험해 보는 jshell, List.of 같은 수정 불가 리스트 만들기, 기본 메모리 청소 도구(G1 GC) 변경이 들어왔습니다." },
      { title: "Java 10 (2018): var 등장", desc: "오른쪽 값을 보고 변수 타입을 알아서 추론하는 var 키워드가 생겼고, 도커 같은 컨테이너 환경의 메모리 제한을 잘 인식하도록 개선됐습니다." },
      { title: "Java 11 (2018): 편의 기능 완성", desc: "웹 요청을 보내는 표준 HttpClient, 편리한 문자열 메서드, 한 줄로 파일 읽기·쓰기(Files.readString), 컴파일 없이 자바 파일 하나 바로 실행하기가 추가됐습니다." },
      { title: "오래된 기능 정리", desc: "XML 처리 등에 쓰던 옛날 Java EE 모듈(JAXB, JAX-WS 등)과 CORBA가 JDK에서 빠져, 필요한 사람은 직접 라이브러리를 추가해야 하게 됐습니다." },
    ],
    flowNote:
      "Java 8에서 11로 올릴 때 가장 흔하게 만나는 오류는 javax.xml.bind(JAXB)를 못 찾는다는 에러입니다. JDK 기본 목록에서 빠졌기 때문이므로, 빌드 파일(build.gradle 등)에 필요한 라이브러리를 직접 추가해 주어야 합니다.",
    concepts: [
      { term: "var (지역 변수 타입 추론)", desc: "메서드 안에서 변수를 만들 때 오른쪽 값만 봐도 타입이 분명하면 타입 이름 대신 var라고 짧게 적습니다. 타입이 마음대로 바뀌는 게 아니라 글자만 줄여 주는 것입니다." },
      { term: "HttpClient (표준 웹 요청 도구)", desc: "java.net.http 패키지에 들어온 Java 기본 웹 요청 도구입니다. 예전 방식보다 훨씬 쓰기 편하고 최신 통신 방식(HTTP/2)과 비동기 요청도 지원합니다." },
      { term: "모듈 시스템 (JPMS)", desc: "Java 9에서 도입된 구조로, 패키지를 모듈이라는 큰 블록으로 묶고 공개할 부분만 밖으로 내보냅니다. jlink 도구를 쓰면 내 프로그램에 꼭 필요한 모듈만 담은 가벼운 실행 환경을 만들 수도 있습니다." },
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
      "var는 오른쪽 코드만 봐도 타입이 분명할 때 쓰는 것이 좋습니다. `var result = service.process();`처럼 결과 타입이 한눈에 안 보이면 코드를 읽을 때 오히려 헷갈립니다.",
      "List.of로 만든 리스트는 내용을 고칠 수 없는 불변 리스트라 add()로 값을 넣으려 하면 수정 불가 오류(UnsupportedOperationException)가 나며, null도 넣을 수 없습니다.",
      "Java 11부터 Oracle 회사의 JDK는 실제 서비스에 쓸 때 유료 라이선스 확인이 필요해져, 많은 회사가 무료 OpenJDK 기반 배포판(Temurin, Corretto 등)으로 옮겨 탔습니다.",
    ],
    qa: [
      {
        q: "var를 쓰면 Java도 파이썬처럼 타입이 마음대로 바뀌는 동적 언어가 되나요?",
        a: "아닙니다. 코드를 번역(컴파일)하는 시점에 오른쪽 값을 보고 타입이 딱 고정되며 이후에는 절대 바뀌지 않습니다. 변수 선언할 때 긴 타입 이름을 두 번 적는 수고를 덜어 주는 편의 문법일 뿐입니다.",
      },
      {
        q: "Java 8에서 11로 올릴 때 무엇을 가장 먼저 확인하나요?",
        a: "JDK에서 빠진 옛날 Java EE 모듈(JAXB 등)을 직접 라이브러리로 추가해야 하는지 확인하고, 내부 비공개 API(sun.*) 사용 여부, 빌드 도구와 라이브러리의 Java 11 지원 여부, 기본 GC(메모리 청소 방식)가 G1으로 바뀐 영향 등을 함께 점검합니다.",
      },
    ],
    related: ["Java 8 주요 기능", "Java 17 주요 기능", "Java 버전과 LTS"],
  },

  "Java 17 주요 기능": {
    summary: "Java 17(2021년)은 데이터를 담는 간단한 클래스(record), 상속 종류를 제한하는 sealed, 여러 줄 문자열(텍스트 블록) 등을 정식으로 담은 LTS 버전이자, Spring Boot 3의 최소 요구 버전입니다.",
    level: "중급",
    tags: ["Java 17", "record", "sealed"],
    updated: "2026-12-10",
    analogy:
      "매번 손으로 일일이 그리던 서류 양식을 깔끔한 표준 인쇄 양식으로 바꿔 준 버전입니다. 데이터를 담는 상자(DTO)를 만들 때마다 수십 줄씩 적던 생성자, getter, equals를 `record` 한 줄이 자동으로 대신 써 줍니다.",
    why: "Spring Boot 3가 최소 Java 17 이상을 요구하면서 현재 실무에서 가장 널리 쓰이는 표준 버전이 됐습니다. 채용 공고에 'Java 17 이상'이 자주 적혀 있는 이유도 바로 이 때문이며, 면접에서도 record와 sealed를 자주 물어봅니다.",
    flow: [
      { title: "switch 식 (Java 14)", desc: "case L -> 값 형태로 switch 자체가 결과값을 돌려줍니다. break를 빼먹어서 아래 case까지 실행되는 실수가 사라집니다." },
      { title: "텍스트 블록 (Java 15)", desc: "큰따옴표 세 개(\"\"\")로 여러 줄 문자열(SQL, JSON 등)을 \\n이나 + 기호 없이 보이는 그대로 적습니다." },
      { title: "record·패턴 매칭 (Java 16)", desc: "데이터 전용 클래스를 한 줄로 만들고(record), instanceof로 타입을 확인하면서 동시에 변수로 꺼내 씁니다." },
      { title: "sealed 클래스 (Java 17)", desc: "상속할 수 있는 자식 클래스를 permits로 딱 지정해 두어, 정해진 종류 외에 다른 클래스가 함부로 생기는 걸 막습니다." },
    ],
    flowNote:
      "괄호 안 숫자는 각 기능이 정식으로 완성된 버전입니다. Java 11에서 17로 올리면 이 편리한 문법들을 한꺼번에 쓸 수 있습니다. 다만 Java 17부터는 자바 내부 비공개 영역에 마음대로 접근하는 것을 강하게 막기 때문에(JEP 403), 아주 오래된 라이브러리는 실행 시 오류가 날 수 있습니다.",
    concepts: [
      { term: "record (간단한 데이터 상자)", desc: "값이 바뀌지 않는(불변) 데이터 클래스를 한 줄로 만들어 줍니다. 필드, 생성자, 값 꺼내기, equals, hashCode, toString을 컴파일러가 자동으로 만들어 주어 요청·응답 DTO에 딱 맞습니다." },
      { term: "sealed (제한된 상속)", desc: "이 클래스를 물려받을 수 있는 자식 클래스를 미리 정해 둡니다. 결제 수단(카드·계좌·포인트)이나 주문 상태처럼 종류가 딱 정해진 데이터를 표현할 때 씁니다." },
      { term: "instanceof 패턴 매칭", desc: "if (obj instanceof String s)처럼 타입 검사와 변수 꺼내기(형변환)를 한 줄에 끝냅니다. 번거롭게 괄호로 형변환을 한 번 더 적을 필요가 없습니다." },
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
      "record는 기본 생성자가 없고 안의 값을 바꿀 수 없어서 DB 테이블과 연결하는 JPA 엔티티로는 쓸 수 없습니다. 주로 요청·응답 데이터를 나르는 DTO나 단순 값 객체에 씁니다.",
      "Spring Boot 2에서 3으로 올릴 때는 Java 17 업그레이드와 함께 코드 속 javax.* 패키지 이름을 jakarta.*로 바꾸는 작업도 같이 해야 합니다.",
      "Java 14에 들어온 친절한 오류 메시지(Helpful NPE, 15부터 기본 적용) 덕분에 NullPointerException이 났을 때 정확히 어떤 변수가 null이었는지 에러 로그에 나와 디버깅이 훨씬 편해졌습니다.",
    ],
    qa: [
      {
        q: "record와 Lombok 라이브러리의 @Data는 어떤 차이가 있나요?",
        a: "record는 Java 언어 자체 기능이라 별도 라이브러리가 필요 없고 한 번 만들면 값을 못 바꾸는 불변 객체입니다. 반면 @Data는 Lombok이 값을 바꾸는 setter까지 만들어 주어 가변 객체가 됩니다. 단순 데이터 전달용(불변 DTO)이라면 record가 더 간단하고 안전합니다.",
      },
      {
        q: "sealed 클래스는 언제 쓰면 좋나요?",
        a: "하위 타입의 종류가 몇 가지로 딱 정해져 있고 그 외에 누가 마음대로 새 타입을 추가하지 못하게 막고 싶을 때 씁니다. Java 21의 switch 패턴 매칭과 함께 쓰면 모든 경우를 빠짐없이 처리했는지 컴파일러가 검사까지 해 줍니다.",
      },
    ],
    related: ["record와 sealed", "Java 11 주요 기능", "Java 21 주요 기능"],
  },

  "Java 21 주요 기능": {
    summary: "Java 21(2023년)은 수많은 동시 요청을 가볍게 처리하는 가상 스레드(Virtual Thread)와, 조건 분기를 훨씬 똑똑하게 만드는 switch 패턴 매칭, 순서 있는 컬렉션 메서드를 정식으로 담은 LTS 버전입니다.",
    level: "중급",
    tags: ["Java 21", "Virtual Thread", "패턴 매칭"],
    updated: "2026-12-10",
    analogy:
      "가상 스레드는 식당에서 손님 1명마다 전담 직원을 1명씩 붙이던 방식을, 손님이 음식을 기다리는 동안 직원이 얼른 다른 손님 주문을 받으러 가는 방식으로 바꾼 것과 같습니다. 직원 수(실제 OS 스레드)는 그대로인데 동시에 받을 수 있는 손님(요청 수)이 크게 늘어납니다.",
    why: "요청마다 일꾼(스레드) 하나를 붙잡는 일반 Spring MVC 웹 서버는 DB나 외부 API 응답을 기다리는 동안 일꾼이 놀고 있어서, 동시 처리량이 스레드 풀 크기에 꽉 막혀 있었습니다. 가상 스레드는 기존 코드를 거의 바꾸지 않고도 이 병목을 넘게 해 주어 '대용량 트래픽 처리' 면접 질문에 단골로 등장합니다.",
    flow: [
      { title: "요청마다 가벼운 가상 스레드 생성", desc: "요청이 들어올 때마다 메모리를 아주 적게 쓰는 가벼운 가상 스레드를 수백만 개까지도 부담 없이 하나씩 만듭니다." },
      { title: "실제 일꾼(캐리어)에 올라탐", desc: "가상 스레드가 실제로 코드를 실행할 때는 소수의 진짜 OS 스레드(캐리어 스레드) 위에 잠시 올라타서 실행됩니다." },
      { title: "기다릴 땐 잠깐 내려옴", desc: "DB 응답을 기다리는 시간(I/O 대기)이 오면 캐리어에서 내려와 메모리(Heap)에 잠시 보관되고, 캐리어는 바로 다른 가상 스레드를 실행합니다." },
      { title: "응답이 오면 다시 이어서 실행", desc: "기다리던 결과가 돌아오면 비어 있는 아무 캐리어에 다시 올라타 아까 멈췄던 부분부터 이어서 실행합니다." },
    ],
    flowNote:
      "주의할 점은 무거운 CPU 계산 작업은 빨라지지 않는다는 것입니다. DB나 네트워크를 기다리는 시간이 긴 서버에서 효과가 큽니다. 참고로 Java 21에서는 synchronized(잠금) 블록 안에서 기다리면 캐리어에 묶여 못 내려오는 문제(pinning)가 있었고, 이 문제는 Java 24(JEP 491)에서 완전히 해결됐습니다.",
    concepts: [
      { term: "Virtual Thread (가상 스레드)", desc: "운영체제(OS)가 아니라 Java 가상 머신(JVM)이 관리하는 아주 가벼운 스레드입니다. 기존 Thread와 똑같은 문법으로 쓰며, 스레드 풀에 모아 아껴 쓰지 않고 작업이 생길 때마다 새로 만들어 씁니다." },
      { term: "switch 패턴 매칭 & record 패턴", desc: "switch 안에서 객체 타입별로 분기하면서 동시에 record 안의 값까지 바로 꺼낼 수 있습니다. sealed 클래스와 함께 쓰면 빠진 경우가 있을 때 컴파일러가 에러로 잡아 줍니다." },
      { term: "SequencedCollection (순서 있는 컬렉션)", desc: "List, Deque, LinkedHashSet처럼 순서가 있는 자료구조에 getFirst(), getLast(), reversed() 같은 직관적인 공통 메서드가 추가됐습니다." },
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
      "가상 스레드는 너무 가벼워서 스레드 풀에 모아두고 아껴 쓰지 않습니다. 동시에 실행되는 개수만 제한하고 싶다면(예: 외부 API 호출 수 제한) 스레드 풀 대신 Semaphore(개수 제한 신호등)를 씁니다.",
      "가상 스레드로 웹 서버가 훨씬 많은 요청을 동시에 받게 되면, 그다음에는 DB 연결 개수(DB 커넥션 풀)가 좁은 길목이 되어 새 병목이 될 수 있습니다. DB 커넥션 풀 크기와 DB 부하를 함께 살펴봐야 합니다.",
      "스레드별로 값을 보관하는 ThreadLocal에 큰 객체를 담으면 수만 개의 가상 스레드 수만큼 메모리가 낭비됩니다. 이 문제는 Java 25에서 정식이 된 Scoped Values가 좋은 대안입니다.",
      "Java 21에서는 쓰지 않는 메모리를 세대별로 나누어 치우는 ZGC(Generational ZGC)도 들어와, 아주 큰 메모리(Heap)를 쓰는 서버에서도 잠깐 멈추는 현상 없이 부드럽게 동작합니다.",
    ],
    qa: [
      {
        q: "가상 스레드와 WebFlux 같은 리액티브 프로그래밍 방식은 무엇이 다른가요?",
        a: "둘 다 기다리는 시간 동안 스레드를 붙잡지 않고 놓아 주어 동시 처리량을 높인다는 목표는 같습니다. 다만 리액티브 방식은 Mono, Flux 같은 낯선 비동기 스타일로 코드 전체를 고쳐야 하는 반면, 가상 스레드는 기존의 익숙한 동기식 코드를 그대로 두고도 같은 효과를 얻을 수 있다는 점이 가장 큰 차이입니다.",
      },
      {
        q: "가상 스레드를 켜면 무조건 처리 속도가 빨라지나요?",
        a: "아닙니다. 요청 1개의 응답 시간이 짧아지는 것이 아니라, 기다리는 시간을 활용해 동시에 훨씬 많은 요청을 받아 처리(동시 처리량 증가)할 수 있게 되는 것입니다. 쉬지 않고 계산만 하는 CPU 위주 작업에는 효과가 거의 없습니다.",
      },
    ],
    related: ["Virtual Thread", "Java 17 주요 기능", "Java 25 주요 기능"],
  },

  "Java 25 주요 기능": {
    summary: "Java 25(2025년 9월)는 가장 최신 LTS(장기 지원) 버전으로, 초보자가 class 선언 없이 쉽게 코드를 시작하는 문법(간결한 소스 파일·인스턴스 main)부터 서버 메모리를 아껴 주는 기능(Scoped Values·Compact Object Headers)까지 정식으로 들어왔습니다.",
    level: "중급",
    tags: ["Java 25", "LTS", "최신"],
    updated: "2026-12-10",
    analogy:
      "입문자에게는 어려운 시작 장벽을 확 낮춰 주고(main 한 줄로 바로 시작), 운영자에게는 같은 서버에서 메모리를 덜 쓰도록(객체 이름표 크기 축소) 알뜰하게 다듬어 준 버전입니다.",
    why: "Java 21 이후 2년 동안 다듬어 온 기능들이 한꺼번에 정식 기능으로 모인 최신 LTS입니다. 새 프로젝트의 후보 버전이자, '최근 Java에서 무엇이 달라졌나요?'라는 질문에 답할 때 꼭 알아두면 좋은 최신 변화가 담겨 있습니다.",
    flow: [
      { title: "Java 22 (2024.03)", desc: "안 쓰는 변수를 표시하는 이름 없는 변수 '_', C언어 같은 외부 메모리·함수를 안전하게 부르는 FFM API가 정식이 됐습니다." },
      { title: "Java 23 (2024.09)", desc: "설명 주석을 마크다운(///)으로 편하게 적을 수 있게 됐고, 메모리 청소 도구(ZGC)의 기본 동작이 세대별 방식으로 바뀌었습니다." },
      { title: "Java 24 (2025.03)", desc: "Stream 데이터를 원하는 규칙으로 묶어 내는 Gatherers가 정식이 됐고, 가상 스레드가 synchronized 안에서 멈추던 문제도 해결됐습니다. 빠른 시작을 돕는 AOT 클래스 로딩과 양자 컴퓨터 해킹 대비 암호(양자 내성 암호)도 들어왔습니다." },
      { title: "Java 25 (2025.09 LTS)", desc: "간결한 소스 파일, 모듈 한 번에 import, 생성자 super() 전 코드 작성 허용, 안전한 값 공유(Scoped Values), 객체 머리글 압축(Compact Object Headers)이 정식이 됐습니다." },
    ],
    flowNote:
      "Java 21에서 25로 올리면 위 네 버전에서 완성된 정식 기능을 모두 쓸 수 있습니다. 또한 Java 24에서 오래된 Security Manager 기능이 완전히 비활성화되었고, Java 25에서 32비트(x86) 지원이 빠졌으니 구형 환경이라면 함께 확인하세요.",
    concepts: [
      { term: "간결한 소스 파일 & 인스턴스 main", desc: "class 선언이나 static 없이 void main() { ... }만 적어도 프로그램을 실행할 수 있습니다. 자바 입문자와 짧은 테스트 스크립트에 아주 편합니다." },
      { term: "Scoped Values (범위 한정 값 공유)", desc: "정해진 코드 범위 안에서만 안전하게 값을 꺼내 쓰는 새 방식입니다. 옛날 ThreadLocal보다 가볍고 값을 바꿀 수 없어 가상 스레드와 잘 맞습니다." },
      { term: "Compact Object Headers (객체 헤더 압축)", desc: "객체마다 붙어 있는 기본 정보 꼬리표(헤더) 크기를 줄여 서버 메모리(Heap) 사용량을 낮춰 주는 기능입니다. -XX:+UseCompactObjectHeaders 옵션으로 켭니다." },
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
      "객체 헤더 압축(Compact Object Headers)은 Java 25에서 정식 기능이 됐지만 기본으로는 꺼져 있습니다. 객체를 아주 많이 만드는 서비스라면 옵션을 켜고 메모리와 성능을 측정해 볼 가치가 있습니다.",
      "Java 25에도 아직 시험 중인 미리보기(preview) 기능(Structured Concurrency, Stable Values 등)이 남아 있습니다. 실제 서비스 코드에는 정식으로 확정된 기능만 쓰는 것이 안전합니다.",
      "Java 24부터 가상 스레드가 synchronized 블록 안에서 기다려도 실제 OS 스레드(캐리어)를 붙잡고 있지 않게 됐습니다. Java 21에서 이를 피하려고 억지로 ReentrantLock으로 바꿔 두었던 코드는 다시 단순하게 검토해 볼 수 있습니다.",
      "자주 쓰는 클래스를 미리 준비해 두는 AOT 캐시(Java 24의 JEP 483, Java 25의 JEP 514·515)를 쓰면 서버가 켜지는 시간과 속도가 붙는 예열(워밍업) 시간을 크게 줄일 수 있습니다.",
    ],
    qa: [
      {
        q: "이미 Java 21을 쓰고 있는데 25로 올릴 이유가 있을까요?",
        a: "가상 스레드의 synchronized 병목 해결, 안전한 Scoped Values, 객체 머리글 축소를 통한 서버 메모리 절감, AOT 캐시를 통한 서버 시작 시간 단축처럼 실제 운영에 바로 도움이 되는 개선이 많습니다. 사용 중인 프레임워크와 라이브러리의 Java 25 지원 여부를 확인한 뒤 결정하면 좋습니다.",
      },
      {
        q: "ThreadLocal 대신 Scoped Values를 쓰라고 하는 이유는 무엇인가요?",
        a: "ThreadLocal은 언제든 값을 바꿀 수 있고 작업 후 직접 지워 주지 않으면 값이 남아 있어 메모리 누수나 다른 요청과 값이 섞이는 위험이 큽니다. 반면 Scoped Values는 정해진 범위 안에서만 읽을 수 있고 수정이 불가능해서 훨씬 안전하며, 가상 스레드 수백만 개에서도 가볍게 동작합니다.",
      },
    ],
    related: ["Java 21 주요 기능", "Java 버전과 LTS", "Virtual Thread"],
  },
};
