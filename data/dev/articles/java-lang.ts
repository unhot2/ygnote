import type { Article } from "../types";

/** Java 탭: Java 시작하기 나머지와 언어 기초 */
export const JAVA_LANG_ARTICLES: Record<string, Article> = {
  "JDK 배포판 고르기": {
    summary: "Java는 OpenJDK라는 하나의 소스에서 여러 회사가 빌드한 배포판(Temurin, Corretto, Zulu, Oracle JDK 등)으로 나온다. 기능은 거의 같고, 라이선스와 업데이트 지원 기간이 다르다.",
    level: "기초",
    tags: ["JDK", "설치"],
    updated: "2026-12-10",
    analogy:
      "같은 레시피(OpenJDK 소스)로 여러 빵집이 빵을 굽는 것과 같다. 맛(기능)은 거의 같지만, 어느 빵집은 무료로 오래 A/S를 해 주고(Temurin, Corretto), 어느 빵집은 회사 규모에 따라 돈을 받는다(Oracle JDK 일부 버전).",
    why: "회사 서버에 아무 JDK나 깔았다가 라이선스 비용 문제가 생기거나, 보안 패치가 끊긴 버전을 계속 쓰는 경우가 있다. 어떤 배포판을 고르고 언제 업데이트할지는 팀 표준으로 정해야 한다.",
    flow: [
      { title: "OpenJDK 소스", desc: "Oracle과 커뮤니티가 함께 만드는 공식 오픈소스 코드. 6개월마다 새 버전이 나온다." },
      { title: "벤더 빌드", desc: "Eclipse Adoptium(Temurin), Amazon(Corretto), Azul(Zulu), Microsoft 등이 소스를 빌드하고 테스트(TCK)한다." },
      { title: "LTS 지원", desc: "각 벤더가 LTS 버전(17, 21, 25 등)에 보안 패치를 수년간 제공한다. 지원 기간은 벤더마다 다르다." },
      { title: "선택과 설치", desc: "팀 표준 배포판과 LTS 버전을 정하고 SDKMAN, 패키지 관리자, Docker 이미지로 맞춰 설치한다." },
    ],
    flowNote:
      "특별한 이유가 없다면 무료이고 지원이 긴 Eclipse Temurin이나 AWS에서 돌린다면 Amazon Corretto를 고르면 된다. 중요한 건 배포판보다 \"최신 LTS + 분기별 패치 업데이트\"를 지키는 것이다.",
    concepts: [
      { term: "OpenJDK", desc: "Java SE의 공식 오픈소스 구현. 모든 주요 배포판의 바탕이다." },
      { term: "TCK", desc: "Java 표준을 제대로 지키는지 검사하는 호환성 테스트. 통과한 배포판은 서로 호환된다." },
      { term: "분기별 패치", desc: "1, 4, 7, 10월에 보안 업데이트(예: 21.0.5)가 나온다. 같은 LTS 안에서 패치 버전을 올리는 것은 안전하다." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# SDKMAN으로 설치하고 프로젝트마다 버전 바꾸기
$ sdk list java | grep tem          # Temurin 목록
$ sdk install java 21.0.5-tem       # 설치
$ sdk use java 21.0.5-tem           # 현재 셸에서 사용
$ java -version
openjdk version "21.0.5" 2024-10-15 LTS
OpenJDK Runtime Environment Temurin-21.0.5+11 (build 21.0.5+11-LTS)

# Docker에서는 공식 이미지로 고정
# FROM eclipse-temurin:21-jre`,
      },
      {
        file: "build.gradle.kts",
        lang: "Gradle",
        code: `java {
    toolchain {
        languageVersion = JavaLanguageVersion.of(21)   // PC에 무엇이 깔려 있든 Java 21로 빌드
    }
}`,
      },
    ],
    points: [
      "팀 전체가 같은 배포판, 같은 메이저 버전을 쓰도록 Gradle toolchain이나 .sdkmanrc로 고정한다.",
      "Oracle JDK는 버전과 시기에 따라 라이선스 조건이 달라졌다. 회사에서 쓰기 전에 조건을 확인하고, 잘 모르겠으면 OpenJDK 배포판을 쓴다.",
      "운영 서버에는 JDK 전체 대신 JRE 이미지(예: eclipse-temurin:21-jre)를 쓰면 이미지가 작아진다.",
    ],
    qa: [
      {
        q: "OpenJDK와 Oracle JDK의 차이는?",
        a: "둘 다 같은 OpenJDK 소스에서 나와 기능은 거의 같습니다. 차이는 라이선스와 지원 정책입니다. Oracle JDK는 상업 지원이 있고 버전에 따라 유료 조건이 붙을 수 있으며, Temurin이나 Corretto 같은 OpenJDK 배포판은 무료로 LTS 패치를 제공합니다.",
      },
    ],
    related: ["JDK·JRE·JVM 차이", "Java 버전과 LTS", "Gradle과 Maven"],
  },

  "main 메서드와 패키지": {
    summary: "Java 프로그램은 main 메서드에서 시작하고, 클래스는 패키지라는 폴더 같은 이름 공간으로 묶는다. 패키지 이름은 폴더 구조와 일치해야 한다.",
    level: "기초",
    tags: ["기초", "프로젝트 구조"],
    updated: "2026-12-10",
    analogy:
      "패키지는 회사의 부서, 클래스는 직원이다. 같은 이름의 직원(Order 클래스)이 여러 부서에 있어도 \"주문팀의 Order\", \"배송팀의 Order\"처럼 부서명을 붙이면 구분된다. main 메서드는 회사의 정문으로, 모든 일이 여기서 시작된다.",
    why: "처음 프로젝트를 만들면 \"클래스를 찾을 수 없음\", \"패키지 선언이 폴더와 다름\" 같은 오류를 자주 만난다. Spring Boot가 어떤 클래스를 스캔하는지도 패키지 구조로 정해지므로, 패키지를 어떻게 나누는지가 곧 프로젝트 구조다.",
    flow: [
      { title: "java 명령 실행", desc: "java com.yg.App 처럼 실행할 클래스의 전체 이름(패키지 포함)을 넘긴다." },
      { title: "클래스 로딩", desc: "JVM이 클래스패스에서 com/yg/App.class 파일을 찾아 메모리에 올린다." },
      { title: "main 찾기", desc: "public static void main(String[] args)를 찾는다. static이라 객체를 만들지 않고 바로 부를 수 있다." },
      { title: "프로그램 실행", desc: "main 안의 코드가 실행되고, main이 끝나고 다른 일반 스레드가 없으면 JVM이 종료된다." },
    ],
    flowNote:
      "Java 25부터는 public static과 String[] args 없이 void main()만 써도 되는 간결한 형태(인스턴스 main 메서드)가 정식 기능이 됐다. 학습용 짧은 코드에 편리하고, 실무 애플리케이션은 기존 형태를 그대로 써도 된다.",
    concepts: [
      { term: "패키지", desc: "클래스를 묶는 이름 공간. 보통 회사 도메인을 거꾸로 쓴다(com.yg.order). 폴더 구조와 같아야 한다." },
      { term: "import", desc: "다른 패키지의 클래스를 짧은 이름으로 쓰겠다는 선언. java.lang 패키지(String 등)는 자동으로 import된다." },
      { term: "FQCN", desc: "패키지를 포함한 전체 클래스 이름(com.yg.order.Order). 같은 이름의 클래스를 구분하는 진짜 이름이다." },
      { term: "args", desc: "실행할 때 넘긴 인자 배열. java App hello world면 args[0]은 hello다." },
    ],
    code: [
      {
        file: "src/main/java/com/yg/order/OrderApp.java",
        lang: "Java 21",
        code: `package com.yg.order;                 // 폴더 com/yg/order 와 일치해야 한다

import java.time.LocalDate;           // 다른 패키지 클래스 사용 선언
import java.util.List;

public class OrderApp {

    public static void main(String[] args) {          // 프로그램 시작점
        String name = args.length > 0 ? args[0] : "손님";
        List<String> items = List.of("키보드", "마우스");
        System.out.println(LocalDate.now() + " " + name + "님 주문: " + items);
    }
}

// $ javac -d out src/main/java/com/yg/order/OrderApp.java
// $ java -cp out com.yg.order.OrderApp 윤규
// 2026-12-10 윤규님 주문: [키보드, 마우스]`,
      },
      {
        file: "패키지 구조 예시",
        lang: "Text",
        code: `com.yg.shop
 ├─ ShopApplication.java      ← @SpringBootApplication (여기 아래 패키지만 스캔됨)
 ├─ order                     ← 기능(도메인)별로 나누기: 관련 코드가 한곳에 모인다
 │   ├─ OrderController.java
 │   ├─ OrderService.java
 │   └─ OrderRepository.java
 └─ member
     ├─ MemberController.java
     └─ MemberService.java`,
      },
    ],
    points: [
      "Spring Boot는 @SpringBootApplication이 있는 클래스의 패키지와 그 하위만 컴포넌트 스캔한다. 메인 클래스는 최상위 패키지에 둔다.",
      "패키지는 controller, service처럼 계층별보다 order, member처럼 기능별로 나누는 편이 규모가 커져도 찾기 쉽다.",
      "와일드카드 import(java.util.*)보다 필요한 클래스만 import하면 어떤 클래스를 쓰는지 바로 보인다. IDE 설정으로 자동 정리한다.",
    ],
    qa: [
      {
        q: "main 메서드가 static인 이유는?",
        a: "JVM이 프로그램을 시작할 때는 아직 어떤 객체도 없기 때문에, 객체를 만들지 않고 클래스 이름만으로 호출할 수 있어야 합니다. 그래서 static으로 선언합니다.",
      },
    ],
    related: ["Java 코드 실행 과정", "클래스패스와 모듈", "접근 제어자"],
  },

  "Gradle과 Maven": {
    summary: "Gradle과 Maven은 라이브러리 다운로드, 컴파일, 테스트, 패키징(jar)을 자동으로 해 주는 빌드 도구다. Maven은 XML로 정해진 규칙을 따르고, Gradle은 코드(Kotlin/Groovy)로 유연하게 설정한다.",
    level: "기초",
    tags: ["빌드", "Gradle", "Maven"],
    updated: "2026-12-10",
    analogy:
      "요리할 때 장보기(의존성 다운로드), 손질(컴파일), 맛보기(테스트), 포장(jar)을 대신해 주는 주방 보조다. Maven은 정해진 순서표대로만 일하는 성실한 보조, Gradle은 \"이번엔 이렇게 해 줘\"라고 말로 지시할 수 있는 융통성 있는 보조다.",
    why: "Java 프로젝트는 수십 개의 라이브러리를 쓰고, 그 라이브러리가 또 다른 라이브러리를 쓴다. 이걸 손으로 관리하면 버전 충돌로 지옥이 된다. 빌드 도구를 이해해야 의존성 충돌, 빌드 속도, CI 설정 문제를 해결할 수 있다.",
    flow: [
      { title: "의존성 선언", desc: "build.gradle.kts나 pom.xml에 필요한 라이브러리 이름과 버전을 적는다." },
      { title: "다운로드", desc: "Maven Central 같은 저장소에서 라이브러리와 그 하위 의존성까지 받아 로컬 캐시(~/.gradle, ~/.m2)에 둔다." },
      { title: "컴파일·테스트", desc: "src/main/java를 컴파일하고 src/test/java의 테스트를 실행한다." },
      { title: "패키징", desc: "결과물을 jar로 묶는다. Spring Boot 플러그인은 실행 가능한 fat jar를 만든다." },
    ],
    flowNote:
      "Gradle은 바뀐 부분만 다시 빌드하는 증분 빌드와 빌드 캐시, 데몬 덕분에 큰 프로젝트에서 보통 더 빠르다. Spring Initializr의 기본값도 Gradle이다.",
    concepts: [
      { term: "의존성 스코프", desc: "Gradle의 implementation(컴파일·실행), runtimeOnly(실행만), testImplementation(테스트만), compileOnly(컴파일만, 예: Lombok)." },
      { term: "전이 의존성", desc: "내가 추가한 라이브러리가 필요로 하는 다른 라이브러리. 자동으로 따라온다." },
      { term: "BOM", desc: "여러 라이브러리의 호환 버전을 한 번에 맞춰 주는 목록. Spring Boot가 제공해서 버전을 생략할 수 있다." },
      { term: "Wrapper", desc: "gradlew, mvnw 스크립트. 프로젝트에 정해진 버전의 빌드 도구를 자동으로 받아 쓰므로 누구나 같은 환경에서 빌드한다." },
    ],
    code: [
      {
        file: "build.gradle.kts",
        lang: "Gradle (Kotlin DSL)",
        code: `plugins {
    java
    id("org.springframework.boot") version "3.5.0"
    id("io.spring.dependency-management") version "1.1.7"   // BOM 적용 → 버전 생략 가능
}

java { toolchain { languageVersion = JavaLanguageVersion.of(21) } }

repositories { mavenCentral() }

dependencies {
    implementation("org.springframework.boot:spring-boot-starter-web")
    implementation("org.springframework.boot:spring-boot-starter-data-jpa")
    runtimeOnly("com.mysql:mysql-connector-j")
    compileOnly("org.projectlombok:lombok")
    annotationProcessor("org.projectlombok:lombok")
    testImplementation("org.springframework.boot:spring-boot-starter-test")
}

tasks.test { useJUnitPlatform() }`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `$ ./gradlew build              # 컴파일 + 테스트 + jar 생성 (build/libs/)
$ ./gradlew bootRun            # 바로 실행
$ ./gradlew dependencies --configuration runtimeClasspath | grep jackson
# 어떤 라이브러리가 어떤 버전의 jackson을 끌고 오는지 트리로 확인 (버전 충돌 추적)

# Maven이라면
$ ./mvnw package
$ ./mvnw dependency:tree`,
      },
    ],
    points: [
      "항상 ./gradlew(Wrapper)로 빌드한다. PC에 설치된 gradle 명령은 버전이 달라 결과가 다를 수 있다.",
      "같은 라이브러리의 버전이 여러 개 끌려오면 Gradle은 가장 높은 버전을, Maven은 트리에서 가장 가까운 버전을 고른다. 문제가 생기면 dependencies 명령으로 트리를 확인한다.",
      "Spring Boot 프로젝트에서는 starter와 BOM을 쓰고, 개별 라이브러리 버전은 꼭 필요할 때만 직접 지정한다.",
    ],
    qa: [
      {
        q: "Gradle과 Maven의 차이는?",
        a: "Maven은 XML 기반으로 정해진 생명주기와 규칙을 따라 단순하고 예측하기 쉽습니다. Gradle은 Groovy나 Kotlin 코드로 빌드를 작성해 유연하고, 증분 빌드와 빌드 캐시로 보통 더 빠릅니다. 대형 프로젝트나 멀티 모듈에서는 Gradle을 많이 씁니다.",
      },
      {
        q: "implementation과 api의 차이는?",
        a: "java-library 플러그인에서 api로 선언한 의존성은 내 모듈을 쓰는 다른 모듈에도 노출되고, implementation은 내 모듈 안에서만 보입니다. implementation을 기본으로 쓰면 불필요한 재컴파일이 줄어듭니다.",
      },
    ],
    related: ["JDK 배포판 고르기", "클래스패스와 모듈", "main 메서드와 패키지"],
  },

  "클래스패스와 모듈": {
    summary: "클래스패스는 JVM이 클래스 파일과 jar를 찾는 경로 목록이다. Java 9의 모듈 시스템(JPMS)은 여기에 \"어떤 패키지를 공개하고 무엇에 의존하는지\"를 명시하는 경계를 더했다.",
    level: "중급",
    tags: ["JVM", "빌드"],
    updated: "2026-12-10",
    analogy:
      "클래스패스는 \"책을 찾을 때 둘러볼 책장 목록\"이다. 목록에 없는 책장에 있는 책은 없는 것과 같다. 모듈은 각 책장에 \"이 칸만 빌려 갈 수 있음\"이라는 안내판을 붙인 것이다.",
    why: "ClassNotFoundException, NoClassDefFoundError, NoSuchMethodError는 대부분 클래스패스 문제다. 같은 라이브러리의 다른 버전이 클래스패스에 함께 있으면 먼저 발견된 것이 쓰여 이상한 오류가 난다. 오류 메시지를 읽고 원인을 찾으려면 클래스패스를 알아야 한다.",
    flow: [
      { title: "클래스 필요", desc: "코드가 new ObjectMapper()를 만나면 JVM은 com.fasterxml.jackson.databind.ObjectMapper 클래스를 찾는다." },
      { title: "클래스패스 순회", desc: "-cp에 적힌 폴더와 jar를 앞에서부터 차례로 뒤진다." },
      { title: "처음 찾은 것 사용", desc: "같은 이름의 클래스가 여러 jar에 있으면 먼저 찾은 것을 쓴다. 버전 충돌의 원인이 된다." },
      { title: "없으면 오류", desc: "끝까지 없으면 ClassNotFoundException(동적 로딩) 또는 NoClassDefFoundError(컴파일 땐 있었는데 실행 땐 없음)." },
    ],
    flowNote:
      "Gradle과 Spring Boot가 클래스패스를 자동으로 만들어 주기 때문에 평소엔 의식하지 않는다. 문제가 생겼을 때 ./gradlew dependencies로 어떤 jar가 들어가는지 확인하는 것이 출발점이다.",
    concepts: [
      { term: "클래스패스(-cp)", desc: "JVM과 javac가 클래스를 찾는 폴더·jar 목록. 운영체제에 따라 :(리눅스) 또는 ;(윈도우)로 구분한다." },
      { term: "fat jar", desc: "Spring Boot가 만드는 jar. 내 코드와 모든 의존성 jar를 BOOT-INF/lib에 함께 담아 java -jar 하나로 실행된다." },
      { term: "module-info.java", desc: "모듈 이름, requires(의존 모듈), exports(공개 패키지)를 적는 파일. 공개하지 않은 패키지는 밖에서 접근할 수 없다." },
      { term: "NoSuchMethodError", desc: "컴파일할 때와 다른 버전의 라이브러리가 실행 시 로딩돼 메서드가 없을 때 난다. 버전 충돌 신호다." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# 클래스패스 직접 지정해서 실행
$ java -cp "out:libs/jackson-databind-2.18.2.jar:libs/jackson-core-2.18.2.jar" com.yg.App

# Spring Boot fat jar 안 들여다보기
$ jar tf build/libs/shop-0.0.1.jar | head
META-INF/MANIFEST.MF
BOOT-INF/classes/com/yg/shop/ShopApplication.class
BOOT-INF/lib/spring-core-6.2.7.jar
BOOT-INF/lib/jackson-databind-2.19.0.jar
...

# NoSuchMethodError가 나면: 어떤 버전이 실제로 들어갔는지 확인
$ ./gradlew dependencyInsight --dependency jackson-databind`,
      },
      {
        file: "module-info.java",
        lang: "Java 21",
        code: `module com.yg.payment {
    requires java.net.http;          // 이 모듈이 쓰는 다른 모듈
    exports com.yg.payment.api;      // 이 패키지만 밖에 공개
    // com.yg.payment.internal 은 공개 안 함 → 다른 모듈이 import해도 컴파일 오류
}`,
      },
    ],
    points: [
      "대부분의 Spring Boot 애플리케이션은 모듈(module-info) 없이 클래스패스로 동작한다. 모듈 시스템은 라이브러리 작성이나 jlink로 작은 런타임을 만들 때 주로 쓴다.",
      "NoSuchMethodError, NoClassDefFoundError는 코드 버그보다 의존성 버전 충돌일 가능성이 높다. 의존성 트리부터 확인한다.",
      "Java 16부터 JDK 내부 API(sun.misc 등)는 강하게 캡슐화되어 리플렉션 접근이 막힌다. 오래된 라이브러리가 이 때문에 실패하면 라이브러리를 올린다.",
    ],
    qa: [
      {
        q: "ClassNotFoundException과 NoClassDefFoundError의 차이는?",
        a: "ClassNotFoundException은 Class.forName처럼 실행 중에 이름으로 클래스를 찾았는데 클래스패스에 없을 때 나는 예외입니다. NoClassDefFoundError는 컴파일 때는 있었던 클래스가 실행 시점에 없거나 초기화에 실패했을 때 나는 에러입니다.",
      },
    ],
    related: ["클래스 로더", "Gradle과 Maven", "Java 코드 실행 과정"],
  },

  "자료형과 형변환": {
    summary: "Java의 값은 정수, 실수, 문자, 논리 같은 자료형을 가지며, 작은 타입에서 큰 타입으로는 자동으로, 큰 타입에서 작은 타입으로는 명시적으로 변환한다. 이때 값이 잘리거나 넘칠 수 있다.",
    level: "기초",
    tags: ["기초", "타입"],
    updated: "2026-12-10",
    analogy:
      "작은 컵(int)의 물을 큰 컵(long)에 붓는 건 문제없지만, 큰 컵의 물을 작은 컵에 부으면 넘친다. Java는 큰 컵 → 작은 컵 이동을 할 때 \"넘쳐도 책임지겠다\"는 표시(캐스팅)를 요구한다.",
    why: "금액 계산에서 double을 써서 0.1 + 0.2가 0.30000000000000004가 되거나, int 범위를 넘어 음수가 되는 버그는 실제 결제·정산 사고로 이어진다. 어떤 값에 어떤 타입을 써야 하는지가 정확한 계산의 기본이다.",
    flow: [
      { title: "타입 선택", desc: "정수는 int(약 ±21억), 더 크면 long. 실수는 double. 돈은 BigDecimal 또는 원 단위 long." },
      { title: "자동 변환(확대)", desc: "byte → short → int → long → float → double 방향은 자동으로 변환된다." },
      { title: "명시적 변환(축소)", desc: "(int) 3.9처럼 캐스팅하면 소수점이 버려져 3이 된다. 범위를 넘으면 비트가 잘려 엉뚱한 값이 된다." },
      { title: "연산 시 승격", desc: "int와 long을 더하면 결과는 long, int끼리 나누면 결과도 int라 소수점이 사라진다." },
    ],
    flowNote:
      "int끼리의 연산 결과가 범위를 넘으면 예외 없이 조용히 음수로 돌아간다(오버플로). 큰 값을 다룰 가능성이 있으면 처음부터 long을 쓰거나 Math.addExact처럼 넘치면 예외를 던지는 메서드를 쓴다.",
    concepts: [
      { term: "기본 자료형 8개", desc: "byte, short, int, long(정수), float, double(실수), char(문자), boolean(논리)." },
      { term: "오버플로", desc: "타입이 담을 수 있는 범위를 넘어 값이 반대쪽 끝으로 돌아가는 현상. Integer.MAX_VALUE + 1은 음수다." },
      { term: "부동소수점 오차", desc: "double은 2진수로 소수를 표현해서 0.1을 정확히 담지 못한다. 돈 계산에 쓰면 안 된다." },
      { term: "BigDecimal", desc: "10진수로 정확하게 계산하는 클래스. 금액, 환율, 세금 계산에 쓴다." },
    ],
    code: [
      {
        file: "TypeDemo.java",
        lang: "Java 21",
        code: `int a = 7, b = 2;
System.out.println(a / b);             // 3     ← int끼리 나눠 소수점 버림
System.out.println((double) a / b);    // 3.5   ← 하나를 double로 바꾸면 실수 나눗셈

int max = Integer.MAX_VALUE;           // 2147483647
System.out.println(max + 1);           // -2147483648  ← 조용한 오버플로
System.out.println(Math.addExact(max, 1));  // ArithmeticException: integer overflow

long total = 100_000 * 100_000;        // ❌ int끼리 곱한 뒤 long에 담음 → 이미 넘친 값 1410065408
long ok    = 100_000L * 100_000;       // ✅ 10000000000

System.out.println(0.1 + 0.2);         // 0.30000000000000004
System.out.println(new BigDecimal("0.1").add(new BigDecimal("0.2")));  // 0.3

System.out.println((int) 3.99);        // 3   (반올림 아님, 버림)
System.out.println(Math.round(3.5));   // 4`,
      },
    ],
    points: [
      "돈은 double이 아니라 BigDecimal(문자열 생성자 new BigDecimal(\"0.1\") 사용) 또는 원 단위 long으로 다룬다.",
      "BigDecimal 비교는 equals가 아니라 compareTo를 쓴다. equals는 2.0과 2.00을 다르다고 본다.",
      "숫자 리터럴이 길면 1_000_000처럼 밑줄로 자리를 구분하면 읽기 쉽다.",
      "DB의 BIGINT는 Java long, DECIMAL은 BigDecimal로 매핑한다. ID를 int로 잡으면 21억 건에서 장애가 난다.",
    ],
    qa: [
      {
        q: "돈 계산에 double을 쓰면 안 되는 이유는?",
        a: "double은 2진 부동소수점이라 0.1 같은 10진 소수를 정확히 표현하지 못해 계산 오차가 누적됩니다. 금액은 BigDecimal이나 최소 단위(원, 센트)의 정수 long으로 계산해야 합니다.",
      },
    ],
    related: ["기본형 vs 참조형", "래퍼 클래스와 오토박싱", "연산자와 제어문"],
  },

  "기본형 vs 참조형": {
    summary: "기본형(int, double 등)은 변수에 값 자체를 담고, 참조형(객체, 배열, String 등)은 변수에 객체가 있는 위치(참조)를 담는다. 그래서 복사, 비교, null 처리가 다르게 동작한다.",
    level: "기초",
    tags: ["기초", "메모리"],
    updated: "2026-12-10",
    analogy:
      "기본형은 지갑 속 현금이다. 친구에게 복사해 주면 각자 따로 가진다. 참조형은 집 주소가 적힌 쪽지다. 쪽지를 복사해 줘도 가리키는 집은 하나라서, 친구가 그 집 벽을 칠하면 내 쪽지로 찾아간 집 벽도 바뀌어 있다.",
    why: "\"메서드에 리스트를 넘겼더니 원본이 바뀌었다\", \"== 로 문자열을 비교했더니 false다\", \"NullPointerException이 난다\" 같은 초급 버그의 대부분이 이 차이를 몰라서 생긴다. Java가 항상 값에 의한 전달(call by value)이라는 면접 질문도 여기서 나온다.",
    flow: [
      { title: "기본형 선언", desc: "int x = 10이면 Stack의 변수 칸에 10이 직접 들어간다." },
      { title: "참조형 선언", desc: "User u = new User()면 객체는 Heap에 만들어지고, 변수 u에는 그 주소가 들어간다." },
      { title: "대입·전달", desc: "다른 변수에 대입하거나 메서드에 넘기면 변수 안의 값을 복사한다. 참조형은 주소가 복사된다." },
      { title: "결과", desc: "기본형 복사본을 바꿔도 원본은 그대로. 참조형은 같은 객체를 가리키므로 객체 내용 변경이 양쪽에 보인다." },
    ],
    flowNote:
      "Java는 언제나 값을 복사해서 전달한다. 참조형은 \"주소라는 값\"이 복사될 뿐이다. 그래서 메서드 안에서 객체 내용을 바꾸면 밖에도 보이지만, 매개변수에 새 객체를 대입해도 밖의 변수는 바뀌지 않는다.",
    concepts: [
      { term: "기본형", desc: "8가지(byte, short, int, long, float, double, char, boolean). null이 될 수 없고 기본값이 있다(0, false)." },
      { term: "참조형", desc: "클래스, 인터페이스, 배열, enum, record 등 기본형이 아닌 모든 타입. null이 될 수 있다." },
      { term: "== vs equals", desc: "==는 기본형이면 값을, 참조형이면 같은 객체인지(주소)를 비교한다. 내용 비교는 equals를 쓴다." },
      { term: "NullPointerException", desc: "참조형 변수가 아무 객체도 가리키지 않는데(null) 메서드나 필드에 접근할 때 난다." },
    ],
    code: [
      {
        file: "ValueVsReference.java",
        lang: "Java 21",
        code: `static void change(int n, List<String> list) {
    n = 100;                  // 복사본만 바뀜
    list.add("C");            // 같은 객체를 가리키므로 원본에 반영
    list = new ArrayList<>(); // 매개변수가 새 객체를 가리킬 뿐, 밖의 변수는 그대로
    list.add("Z");
}

public static void main(String[] args) {
    int num = 1;
    List<String> names = new ArrayList<>(List.of("A", "B"));
    change(num, names);
    System.out.println(num);    // 1
    System.out.println(names);  // [A, B, C]

    String s1 = new String("hi");
    String s2 = new String("hi");
    System.out.println(s1 == s2);       // false  ← 서로 다른 객체
    System.out.println(s1.equals(s2));  // true   ← 내용이 같다
}`,
      },
    ],
    points: [
      "객체와 문자열 비교는 항상 equals로 한다. null일 수 있으면 Objects.equals(a, b)를 쓴다.",
      "메서드에 넘긴 컬렉션을 바꾸고 싶지 않으면 List.copyOf나 불변 컬렉션으로 넘긴다.",
      "엔티티나 DTO의 숫자 필드가 DB에서 null일 수 있다면 int 대신 Integer를 써야 한다. int는 null을 담을 수 없어 0으로 잘못 해석된다.",
    ],
    qa: [
      {
        q: "Java는 Call by Value인가요, Call by Reference인가요?",
        a: "항상 Call by Value입니다. 참조형도 객체의 주소값이 복사되어 전달됩니다. 그래서 메서드 안에서 객체의 내용을 바꾸면 원본에 반영되지만, 매개변수에 다른 객체를 대입해도 호출한 쪽 변수는 바뀌지 않습니다.",
      },
    ],
    related: ["Heap과 Stack", "래퍼 클래스와 오토박싱", "String과 StringBuilder", "Object 클래스 메서드"],
  },

  "래퍼 클래스와 오토박싱": {
    summary: "래퍼 클래스(Integer, Long 등)는 기본형 값을 객체로 감싼 것이다. 컬렉션과 제네릭은 객체만 담을 수 있어서 필요하고, Java가 자동으로 감싸고(오토박싱) 꺼내 준다(언박싱).",
    level: "기초",
    tags: ["기초", "타입"],
    updated: "2026-12-10",
    analogy:
      "택배 상자(래퍼)에 물건(기본형 값)을 넣는 것이다. 택배 시스템(컬렉션)은 상자만 받으니 물건을 상자에 넣어야 한다. Java는 이 포장과 개봉을 자동으로 해 주는데, 빈 상자(null)를 열려고 하면 사고(NPE)가 난다.",
    why: "Integer 비교를 ==로 했다가 127까지는 맞고 128부터 틀리는 유명한 버그, 언박싱 중 NullPointerException, 반복문 안 박싱으로 인한 성능 저하가 실무에서 자주 나온다.",
    flow: [
      { title: "기본형 값", desc: "int n = 5는 값 그 자체다." },
      { title: "오토박싱", desc: "list.add(n)처럼 객체가 필요한 곳에 넣으면 컴파일러가 Integer.valueOf(5)로 바꿔 준다." },
      { title: "캐시 확인", desc: "Integer.valueOf는 -128~127 사이 값은 미리 만들어 둔 객체를 재사용하고, 그 밖은 새 객체를 만든다." },
      { title: "언박싱", desc: "int x = list.get(0)이면 intValue()가 호출된다. 값이 null이면 NullPointerException." },
    ],
    flowNote:
      "캐시 때문에 Integer a = 127, b = 127이면 a == b가 true지만, 128이면 서로 다른 객체라 false가 된다. 래퍼 클래스는 반드시 equals로 비교한다.",
    concepts: [
      { term: "래퍼 클래스", desc: "Byte, Short, Integer, Long, Float, Double, Character, Boolean. 불변 객체다." },
      { term: "오토박싱/언박싱", desc: "컴파일러가 기본형 ↔ 래퍼를 자동으로 변환해 주는 기능(Java 5부터)." },
      { term: "Integer 캐시", desc: "-128~127 범위의 Integer 객체를 미리 만들어 재사용한다. == 비교 버그의 원인." },
      { term: "기본형 특화 스트림", desc: "IntStream, LongStream은 박싱 없이 숫자를 다뤄 성능이 좋다." },
    ],
    code: [
      {
        file: "BoxingDemo.java",
        lang: "Java 21",
        code: `Integer a = 127, b = 127;
Integer c = 128, d = 128;
System.out.println(a == b);       // true   ← 캐시된 같은 객체
System.out.println(c == d);       // false  ← 서로 다른 객체
System.out.println(c.equals(d));  // true   ✅ 항상 equals

Map<String, Integer> stock = new HashMap<>();
int count = stock.get("키보드");   // ❌ NullPointerException (null 언박싱)
int safe  = stock.getOrDefault("키보드", 0);   // ✅

// ❌ 반복마다 박싱: Long 객체 수백만 개 생성
Long sum = 0L;
for (long i = 0; i < 1_000_000; i++) sum += i;

// ✅ 기본형으로 계산
long fast = 0L;
for (long i = 0; i < 1_000_000; i++) fast += i;
long stream = LongStream.range(0, 1_000_000).sum();  // 박싱 없는 스트림`,
      },
    ],
    points: [
      "래퍼 클래스는 ==가 아니라 equals로 비교한다. 정적 분석 도구(SonarLint 등)가 경고해 준다.",
      "null이 의미 있는 값(\"값 없음\")이면 래퍼, 항상 값이 있으면 기본형을 쓴다. JPA 엔티티의 ID는 저장 전 null이어야 하므로 Long을 쓴다.",
      "Map.get 결과를 바로 기본형에 담지 말고 getOrDefault나 null 체크를 한다.",
      "대량 계산에서는 List<Integer> 대신 int[]나 IntStream을 쓰면 메모리와 속도가 크게 좋아진다.",
    ],
    qa: [
      {
        q: "Integer를 ==로 비교하면 왜 문제가 되나요?",
        a: "==는 객체 주소를 비교합니다. Integer.valueOf는 -128~127 범위만 캐시된 같은 객체를 돌려주므로, 그 범위 안에서는 우연히 true가 나오고 밖에서는 false가 나옵니다. 값 비교는 equals로 해야 합니다.",
      },
    ],
    related: ["기본형 vs 참조형", "자료형과 형변환", "제네릭"],
  },

  "String과 StringBuilder": {
    summary: "String은 한 번 만들면 바뀌지 않는 불변 객체라 안전하게 공유할 수 있다. 문자열을 반복해서 이어 붙일 때는 매번 새 객체가 생기므로 가변 객체인 StringBuilder를 쓴다.",
    level: "기초",
    tags: ["기초", "문자열"],
    updated: "2026-12-10",
    analogy:
      "String은 인쇄된 종이다. 글자를 하나 추가하려면 새 종이에 처음부터 다시 인쇄해야 한다. StringBuilder는 화이트보드라서 그 위에 계속 덧쓰고, 다 쓴 뒤 한 번 인쇄(toString)한다.",
    why: "반복문에서 + 로 문자열을 수만 번 이어 붙이면 객체가 수만 개 생겨 느려진다. 또 String이 불변이라서 HashMap의 key, 스레드 간 공유, 보안(경로, 비밀번호 검증)에 안전하게 쓸 수 있다. 면접에서 \"String은 왜 불변인가\"는 단골 질문이다.",
    flow: [
      { title: "리터럴 생성", desc: "String s = \"hi\"는 String Pool(Heap 안의 공유 공간)에 저장되고, 같은 리터럴은 같은 객체를 재사용한다." },
      { title: "변경 시도", desc: "s.concat(\"!\")나 s + \"!\"는 원본을 바꾸지 않고 새 String 객체를 돌려준다." },
      { title: "반복 연결", desc: "반복문 안에서 result += x를 하면 매번 새 객체가 생기고 이전 것은 쓰레기가 된다." },
      { title: "StringBuilder", desc: "내부 버퍼에 계속 덧붙이고, 마지막에 toString()으로 String을 한 번만 만든다." },
    ],
    flowNote:
      "한 줄 안의 \"a\" + b + \"c\" 같은 단순 연결은 컴파일러가 최적화해 주므로 그대로 써도 된다. 문제는 반복문 안에서 누적할 때다.",
    concepts: [
      { term: "불변(immutable)", desc: "생성 후 내용이 바뀌지 않는 성질. 그래서 해시값을 캐시할 수 있고 여러 스레드가 동기화 없이 공유할 수 있다." },
      { term: "String Pool", desc: "문자열 리터럴을 모아 두고 재사용하는 공간. new String(\"hi\")는 풀을 쓰지 않고 새 객체를 만든다." },
      { term: "StringBuilder", desc: "가변 문자열. 동기화가 없어 빠르다. 단일 스레드에서 쓴다." },
      { term: "StringBuffer", desc: "StringBuilder와 같지만 메서드가 synchronized라 느리다. 요즘은 거의 쓰지 않는다." },
    ],
    code: [
      {
        file: "StringDemo.java",
        lang: "Java 21",
        code: `String s = "hello";
s.toUpperCase();                 // ❌ 결과를 버림, s는 그대로
System.out.println(s);           // hello
s = s.toUpperCase();             // ✅ 새 객체를 다시 대입
System.out.println(s);           // HELLO

// ❌ 반복 연결: 객체 1만 개 생성
String bad = "";
for (int i = 0; i < 10_000; i++) bad += i + ",";

// ✅ StringBuilder
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 10_000; i++) sb.append(i).append(',');
String good = sb.toString();

// ✅ 구분자로 합치기는 join이나 Collectors.joining이 더 간단
String csv = String.join(",", List.of("a", "b", "c"));        // a,b,c

// 자주 쓰는 API (Java 11+)
"  hi ".strip();          // "hi"     (유니코드 공백까지 제거)
"".isBlank();             // true
"ab".repeat(3);           // "ababab"
"a\\nb".lines().count();   // 2`,
      },
    ],
    points: [
      "반복문 안에서 문자열을 누적할 때만 StringBuilder를 쓴다. 한 줄짜리 연결은 + 가 더 읽기 쉽다.",
      "문자열 비교는 equals, 대소문자 무시는 equalsIgnoreCase. 상수를 앞에 두면(\"Y\".equals(input)) null에도 안전하다.",
      "여러 줄 문자열(SQL, JSON)은 텍스트 블록(\"\"\" ... \"\"\", Java 15+)을 쓰면 이스케이프 없이 깔끔하다.",
      "비밀번호처럼 민감한 값은 String 대신 char[]로 받아 쓰고 지우는 것이 권장된다. String은 불변이라 메모리에서 지울 수 없다.",
    ],
    qa: [
      {
        q: "String이 불변인 이유는?",
        a: "String Pool에서 같은 객체를 여러 곳이 공유해도 안전하고, hashCode를 한 번 계산해 캐시할 수 있어 HashMap 키로 효율적이며, 여러 스레드가 동기화 없이 써도 안전하고, 파일 경로나 URL 같은 값이 검증 후 바뀌는 보안 문제를 막을 수 있기 때문입니다.",
      },
      {
        q: "StringBuilder와 StringBuffer의 차이는?",
        a: "둘 다 가변 문자열이지만 StringBuffer는 메서드가 synchronized라 스레드에 안전한 대신 느리고, StringBuilder는 동기화가 없어 빠릅니다. 대부분 지역 변수로 쓰므로 StringBuilder를 씁니다.",
      },
    ],
    related: ["불변 객체", "기본형 vs 참조형", "Object 클래스 메서드"],
  },

  "연산자와 제어문": {
    summary: "연산자로 값을 계산·비교하고, if, switch, for, while 같은 제어문으로 실행 흐름을 정한다. 최신 Java의 switch 식과 향상된 for 문을 쓰면 더 짧고 안전하게 쓸 수 있다.",
    level: "기초",
    tags: ["기초", "문법"],
    updated: "2026-12-10",
    analogy:
      "제어문은 길 안내다. if는 갈림길(조건에 따라 왼쪽·오른쪽), switch는 여러 갈래의 교차로(값에 따라 목적지 선택), for와 while은 회전 교차로(조건이 맞는 동안 계속 돈다)다.",
    why: "조건이 복잡해지면 if-else가 깊게 중첩돼 읽기 어렵고, switch에 break를 빼먹어 다음 case까지 실행되는 버그가 생긴다. 최신 문법과 조기 반환을 익히면 같은 로직을 훨씬 읽기 쉽게 쓸 수 있다.",
    flow: [
      { title: "조건 평가", desc: "&&, ||는 단락 평가를 한다. 왼쪽만으로 결과가 정해지면 오른쪽은 실행하지 않는다." },
      { title: "분기", desc: "if / else if / else 또는 switch로 경로를 고른다." },
      { title: "반복", desc: "for(횟수가 정해진 반복), 향상된 for(컬렉션 순회), while(조건이 참인 동안)." },
      { title: "흐름 제어", desc: "break(반복 종료), continue(다음 반복으로), return(메서드 종료)." },
    ],
    flowNote:
      "단락 평가 덕분에 if (user != null && user.isActive())처럼 null 체크를 먼저 쓰면 안전하다. 순서를 바꾸면 NPE가 난다.",
    concepts: [
      { term: "단락 평가", desc: "&&는 왼쪽이 false면, ||는 왼쪽이 true면 오른쪽을 평가하지 않는다." },
      { term: "switch 식", desc: "Java 14+. case X -> 값 형태로 쓰고 결과를 바로 변수에 담는다. break가 필요 없고 빠진 경우를 컴파일러가 잡아 준다." },
      { term: "향상된 for", desc: "for (String s : list). 인덱스가 필요 없을 때 쓴다. 순회 중 remove하면 ConcurrentModificationException." },
      { term: "조기 반환", desc: "예외 상황을 먼저 return해서 중첩을 줄이는 기법(가드 절)." },
    ],
    code: [
      {
        file: "ControlFlow.java",
        lang: "Java 21",
        code: `enum Grade { VIP, GOLD, NORMAL }

// ❌ 예전 switch: break 누락 시 다음 case까지 실행(fall-through)
int discountOld(Grade g) {
    int rate;
    switch (g) {
        case VIP:  rate = 20; break;
        case GOLD: rate = 10; break;
        default:   rate = 0;
    }
    return rate;
}

// ✅ switch 식: 짧고, enum 값을 빠뜨리면 컴파일 오류
int discount(Grade g) {
    return switch (g) {
        case VIP -> 20;
        case GOLD -> 10;
        case NORMAL -> 0;
    };
}

// ❌ 깊은 중첩
void order(User u, Cart c) {
    if (u != null) {
        if (u.isActive()) {
            if (!c.isEmpty()) { /* 주문 */ }
        }
    }
}

// ✅ 가드 절(조기 반환)
void orderClean(User u, Cart c) {
    if (u == null || !u.isActive()) return;
    if (c.isEmpty()) throw new IllegalStateException("장바구니가 비었습니다");
    /* 주문 */
}

// 순회 중 삭제는 removeIf로
list.removeIf(item -> item.isExpired());`,
      },
    ],
    points: [
      "새 코드에서는 switch 문 대신 switch 식(->)을 쓴다. Java 21부터는 타입 패턴(case Circle c ->)도 쓸 수 있다.",
      "중첩 if가 3단계를 넘으면 가드 절이나 메서드 추출로 펼친다.",
      "반복문 안에서 컬렉션을 수정해야 하면 removeIf, Iterator.remove, 또는 새 컬렉션을 만드는 방식을 쓴다.",
      "&, |는 단락 평가를 하지 않는 비트 연산자다. 조건문에서는 &&, ||를 쓴다.",
    ],
    qa: [
      {
        q: "&&와 &의 차이는?",
        a: "&&는 논리 연산자로 단락 평가를 해서 왼쪽이 false면 오른쪽을 실행하지 않습니다. &는 비트 연산자로 boolean에 써도 양쪽을 모두 평가합니다. 조건문에서는 &&를 써야 null 체크 같은 패턴이 안전합니다.",
      },
    ],
    related: ["enum", "record와 sealed", "배열"],
  },

  "배열": {
    summary: "배열은 같은 타입의 값을 정해진 크기만큼 연속으로 저장하는 자료구조다. 인덱스로 O(1)에 접근하지만 크기를 바꿀 수 없어서, 실무에서는 대부분 ArrayList 같은 컬렉션을 쓴다.",
    level: "기초",
    tags: ["기초", "자료구조"],
    updated: "2026-12-10",
    analogy:
      "번호가 매겨진 기차 칸이다. 3번 칸으로 바로 갈 수 있지만(인덱스 접근), 기차 길이는 출발 후 바꿀 수 없다. 칸을 더 붙이려면 더 긴 기차를 새로 만들어 승객을 옮겨 태워야 한다. ArrayList가 내부에서 하는 일이 바로 이것이다.",
    why: "ArrayList, HashMap 같은 컬렉션도 내부는 배열이다. 배열을 이해하면 컬렉션의 성능 특성(인덱스 접근은 빠르고 중간 삽입은 느림)을 이해할 수 있다. 알고리즘 문제와 성능이 중요한 코드에서는 배열을 직접 쓰기도 한다.",
    flow: [
      { title: "생성", desc: "new int[5]로 길이 5의 배열이 Heap에 연속된 공간으로 만들어진다. 기본값(0, null)으로 채워진다." },
      { title: "인덱스 접근", desc: "arr[2]는 시작 주소 + 2 × 원소 크기로 바로 계산해 접근한다. 그래서 O(1)이다." },
      { title: "범위 검사", desc: "0~length-1 밖을 접근하면 ArrayIndexOutOfBoundsException이 난다." },
      { title: "크기 확장", desc: "늘릴 수 없으므로 더 큰 배열을 만들어 Arrays.copyOf로 복사한다." },
    ],
    flowNote:
      "ArrayList는 내부 배열이 꽉 차면 약 1.5배 큰 배열을 새로 만들어 복사한다. 넣을 개수를 알면 new ArrayList<>(예상 개수)로 복사를 줄일 수 있다.",
    concepts: [
      { term: "length", desc: "배열 길이. 메서드가 아니라 필드라서 괄호 없이 arr.length로 쓴다." },
      { term: "다차원 배열", desc: "int[][]는 배열의 배열이다. 행마다 길이가 다를 수 있다." },
      { term: "Arrays 유틸리티", desc: "sort, binarySearch, fill, copyOf, equals, toString, asList 등." },
      { term: "배열 vs List", desc: "배열은 고정 크기·기본형 저장 가능, List는 가변 크기·객체만 저장·풍부한 API." },
    ],
    code: [
      {
        file: "ArrayDemo.java",
        lang: "Java 21",
        code: `int[] scores = {90, 75, 88};
System.out.println(scores);                    // [I@1b6d3586  ← 주소 문자열
System.out.println(Arrays.toString(scores));   // [90, 75, 88] ✅

Arrays.sort(scores);                           // [75, 88, 90]
int[] bigger = Arrays.copyOf(scores, 5);       // [75, 88, 90, 0, 0]

int[] a = {1, 2}, b = {1, 2};
System.out.println(a == b);                    // false
System.out.println(Arrays.equals(a, b));       // true

// 배열 ↔ List
List<String> fixed = Arrays.asList("a", "b");  // 크기 고정, add 시 UnsupportedOperationException
List<String> list  = new ArrayList<>(List.of("a", "b"));  // ✅ 자유롭게 수정
String[] back = list.toArray(String[]::new);

// 2차원 배열
int[][] grid = new int[3][4];                  // 3행 4열
grid[1][2] = 7;
System.out.println(Arrays.deepToString(grid)); // [[0,0,0,0],[0,0,7,0],[0,0,0,0]]`,
      },
    ],
    points: [
      "일반 비즈니스 코드에서는 배열보다 List를 쓴다. 크기 변경, 불변 처리, 스트림 등 편의 기능이 많다.",
      "배열 출력은 Arrays.toString, 비교는 Arrays.equals를 쓴다. 배열의 toString과 equals는 Object 기본 구현이다.",
      "Arrays.asList는 원본 배열과 연결된 고정 크기 리스트다. 수정이 필요하면 new ArrayList<>(...)로 감싼다.",
      "알고리즘 문제나 대량 숫자 처리처럼 성능이 중요하면 int[]가 List<Integer>보다 메모리를 몇 배 적게 쓴다.",
    ],
    qa: [
      {
        q: "배열과 ArrayList의 차이는?",
        a: "배열은 크기가 고정되고 기본형도 저장할 수 있으며 length 필드로 길이를 얻습니다. ArrayList는 내부 배열을 자동으로 늘려 크기가 가변이고, 객체만 저장하며, add, remove, contains 같은 메서드를 제공합니다.",
      },
    ],
    related: ["List·Set·Map 비교", "자료형과 형변환", "제네릭"],
  },
};
