import type { Article } from "../types";

/** Java 탭: Java 시작하기 나머지와 언어 기초 */
export const JAVA_LANG_ARTICLES: Record<string, Article> = {
  "JDK 배포판 고르기": {
    summary: "자바를 개발하려면 코드를 번역하고 실행해 주는 프로그램 묶음(JDK)을 설치해야 합니다. 모두 같은 자바 공식 설계도(OpenJDK)로 만들지만, 어느 회사가 포장해 배포하느냐에 따라 무료 여부와 보안 업데이트 지원 기간이 다릅니다.",
    level: "기초",
    tags: ["JDK", "설치"],
    updated: "2026-12-10",
    analogy:
      "같은 밀가루 레시피(OpenJDK)로 여러 빵집이 빵을 굽는 것과 같습니다. 어느 빵집 빵을 사도 맛과 모양(자바 기능)은 똑같지만, 어떤 빵집은 몇 년 동안 무료로 신선한 빵(보안 패치)을 챙겨 주고(Temurin, Corretto), 어떤 빵집은 회사에서 쓰려면 유료 회원권을 요구합니다(Oracle JDK 일부 버전).",
    why: "인터넷에서 아무 자바나 내려받아 서버에 깔았다가 나중에 회사 라이선스 비용 문제가 생기거나, 보안 업데이트가 끊긴 옛날 버전을 그대로 방치해 해킹 위험에 노출되는 일이 자주 생깁니다. 시작할 때 팀 모두가 무료이고 안전한 배포판 하나를 딱 정해 맞추는 것이 중요합니다.",
    flow: [
      { title: "공식 설계도 공개(OpenJDK)", desc: "오라클(Oracle)과 전 세계 개발자들이 함께 자바 공식 소스 코드를 만듭니다. 6개월마다 새 버전이 나옵니다." },
      { title: "회사별 조립과 검사", desc: "Eclipse Adoptium(Temurin), Amazon(Corretto) 같은 회사들이 공식 코드를 실행 프로그램으로 만들고, 자바 규칙 검사(TCK)를 통과시켜 호환성을 확인합니다." },
      { title: "장기 지원(LTS) 제공", desc: "6개월마다 나오는 버전 중 17, 21, 25처럼 오래 쓰기로 약속한 버전에만 몇 년간 무료 보안 패치를 제공합니다." },
      { title: "팀 표준 맞춰 설치", desc: "팀에서 정한 배포판과 LTS(장기 지원) 버전을 SDKMAN, 패키지 관리자, Docker 이미지 등으로 통일해 설치합니다." },
    ],
    flowNote:
      "특별한 이유가 없다면 무료이고 지원이 긴 Eclipse Temurin(이클립스 테무린)이나, AWS(아마존 웹 서비스) 서버를 쓴다면 Amazon Corretto(아마존 코레토)를 고르면 됩니다. 배포판 이름보다 더 중요한 건 '최신 LTS 버전 + 정기 보안 패치'를 꾸준히 챙기는 것입니다.",
    concepts: [
      { term: "OpenJDK", desc: "자바(Java SE)의 공식 오픈소스 설계도입니다. 우리가 쓰는 거의 모든 주요 자바 배포판이 이 코드를 바탕으로 만들어집니다." },
      { term: "TCK (자바 호환성 테스트)", desc: "각 회사가 만든 자바가 공식 표준을 제대로 지키는지 검사하는 시험입니다. 이 시험을 통과한 배포판끼리는 코드가 똑같이 돌아갑니다." },
      { term: "LTS (장기 지원 버전)", desc: "보안 업데이트를 수년간 길게 챙겨 주는 안정적인 버전(예: 17, 21, 25)입니다. 회사 실무에서는 보통 LTS 버전만 씁니다." },
      { term: "분기별 패치", desc: "1월, 4월, 7월, 10월마다 나오는 보안 업데이트(예: 21.0.5)입니다. 기능은 바꾸지 않고 보안 구멍만 막아 주므로 안심하고 버전을 올려도 됩니다." },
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
      "팀원마다 다른 자바 버전을 쓰면 '내 컴퓨터에선 되는데 서버에선 안 돼요' 같은 문제가 생깁니다. Gradle toolchain 설정이나 .sdkmanrc 파일로 버전을 하나로 고정하세요.",
      "Oracle JDK는 버전과 시기에 따라 유료 라이선스 조건이 다릅니다. 회사에서 쓰기 전에 조건을 꼭 확인하거나, 헷갈리면 무료인 OpenJDK 기반 배포판을 쓰세요.",
      "개발할 때는 개발 도구가 다 들어 있는 JDK를 쓰지만, 실제 서비스 서버에 올릴 때는 실행 기능만 있는 JRE(자바 실행 환경) 이미지(예: eclipse-temurin:21-jre)를 쓰면 용량이 훨씬 작아집니다.",
    ],
    qa: [
      {
        q: "OpenJDK와 Oracle JDK의 차이는 무엇인가요?",
        a: "둘 다 같은 OpenJDK 공식 소스에서 나오기 때문에 자바 문법이나 실행 기능은 거의 똑같습니다. 가장 큰 차이는 라이선스(가격)와 지원 정책입니다. Oracle JDK는 상업용 유료 지원이 포함되거나 버전에 따라 요금 조건이 붙을 수 있고, Temurin이나 Corretto 같은 OpenJDK 배포판은 무료로 보안 업데이트를 제공해 실무에서 널리 쓰입니다.",
      },
    ],
    related: ["JDK·JRE·JVM 차이", "Java 버전과 LTS", "Gradle과 Maven"],
  },

  "main 메서드와 패키지": {
    summary: "자바 프로그램은 항상 main(메인)이라는 이름의 입구에서 출발합니다. 그리고 수많은 코드 파일이 헷갈리지 않게 폴더처럼 묶어 정리해 주는 이름표가 패키지(package)입니다.",
    level: "기초",
    tags: ["기초", "프로젝트 구조"],
    updated: "2026-12-10",
    analogy:
      "패키지는 회사의 '부서', 클래스는 '직원'입니다. 주문팀에도 '김철수', 배송팀에도 '김철수'가 있어도 '주문팀 김철수', '배송팀 김철수'라고 부르면 헷갈리지 않죠. 그리고 main 메서드는 회사의 '정문'이라서, 모든 작업이 항상 이 정문을 통과하며 시작됩니다.",
    why: "자바를 처음 배울 때 파일은 분명 있는데 '클래스를 찾을 수 없음'이나 '패키지 선언이 폴더 위치와 다름' 같은 오류를 정말 자주 만납니다. 게다가 스프링 부트(Spring Boot)가 어떤 코드를 자동으로 찾아 실행할지도 이 패키지 구조로 결정되므로 처음부터 제대로 잡아야 합니다.",
    flow: [
      { title: "java 명령 실행", desc: "java com.yg.App처럼 실행할 클래스의 패키지 이름까지 포함한 전체 이름을 넘깁니다." },
      { title: "클래스 불러오기", desc: "JVM(자바 가상 머신, 실행 엔진)이 지정된 경로에서 com/yg/App.class 파일을 찾아 메모리에 올립니다." },
      { title: "입구(main) 찾기", desc: "파일 안에서 public static void main(String[] args)라는 약속된 시작 메서드를 찾습니다. static(공용)이라서 객체를 미리 만들지 않아도 바로 부를 수 있습니다." },
      { title: "프로그램 실행", desc: "main 안의 코드가 위에서 아래로 실행되고, 할 일이 모두 끝나면 프로그램이 종료됩니다." },
    ],
    flowNote:
      "Java 25부터는 입문자가 쉽게 배울 수 있도록 앞의 public static과 String[] args를 빼고 void main()만 짧게 써도 실행되는 방식이 정식 기능이 됐습니다. 간단한 연습 코드에서는 편하지만, 실무 프로젝트에서는 기존 형태를 그대로 많이 씁니다.",
    concepts: [
      { term: "패키지 (package)", desc: "비슷한 클래스를 묶는 폴더 겸 이름 공간입니다. 보통 회사 인터넷 주소를 거꾸로 써서(com.yg.order) 남과 겹치지 않게 짓고, 실제 폴더 구조와 똑같이 맞춰야 합니다." },
      { term: "import (불러오기)", desc: "다른 패키지에 있는 클래스를 긴 패키지명 없이 짧은 이름으로 편하게 쓰겠다고 선언하는 줄입니다. String처럼 자주 쓰는 기본 클래스(java.lang 패키지)는 자동으로 불러와집니다." },
      { term: "FQCN (전체 클래스 이름)", desc: "패키지 이름까지 모두 붙인 진짜 이름(예: com.yg.order.Order)입니다. 파일 이름이 같아도 패키지가 다르면 자바가 이 이름으로 정확히 구분합니다." },
      { term: "args (실행 인자)", desc: "프로그램을 켤 때 바깥에서 넘겨주는 문자열 목록입니다. 예를 들어 `java App hello world`로 실행하면 `args[0]`에 \"hello\"가 들어옵니다." },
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
      "Spring Boot는 @SpringBootApplication이 붙은 시작 파일의 패키지와 그 아래 폴더만 자동으로 찾아 등록(컴포넌트 스캔)합니다. 따라서 시작 파일은 가장 위쪽 패키지에 두어야 합니다.",
      "파일이 많아질 때는 controller, service처럼 기술 역할별로 나누기보다 order(주문), member(회원)처럼 기능별로 폴더를 나누는 편이 규모가 커져도 관련 코드를 찾기 쉽습니다.",
      "import 할 때 `java.util.*`처럼 전부 다 가져오는 것보다 필요한 클래스 이름만 하나씩 적는 편이 이 코드가 무엇을 쓰는지 파악하기 좋습니다. 개발 도구(IDE)의 자동 정리 단축키를 쓰면 편합니다.",
    ],
    qa: [
      {
        q: "main 메서드에 꼭 static을 붙여야 하는 이유는 무엇인가요?",
        a: "자바에서 일반 메서드는 먼저 new 키워드로 실물(객체)을 만든 뒤에야 호출할 수 있습니다. 하지만 프로그램이 막 시작되는 순간에는 아직 아무 객체도 만들어져 있지 않습니다. 그래서 객체를 만들지 않고도 자바가 곧바로 찾아 실행할 수 있도록 공용 표시인 static으로 선언합니다.",
      },
    ],
    related: ["Java 코드 실행 과정", "클래스패스와 모듈", "접근 제어자"],
  },

  "Gradle과 Maven": {
    summary: "Gradle(그래들)과 Maven(메이븐)은 남이 만든 편리한 기능(라이브러리)을 인터넷에서 자동으로 받아 오고, 내 코드를 번역(컴파일)·검사(테스트)·포장(jar)까지 해 주는 자동화 빌드 도구입니다. Maven은 정해진 양식(XML)을 따르고, Gradle은 코드(Kotlin/Groovy)로 적어 더 유연하고 빠릅니다.",
    level: "기초",
    tags: ["빌드", "Gradle", "Maven"],
    updated: "2026-12-10",
    analogy:
      "요리할 때 장보기(라이브러리 다운로드), 재료 손질(코드 번역), 맛보기(테스트), 도시락 포장(실행 파일 만들기)을 대신 해 주는 주방 보조입니다. Maven은 정해진 순서표대로만 꼼꼼히 일하는 성실한 보조, Gradle은 '이번엔 이 부분만 빨리 해 줘'라고 유연하게 지시할 수 있는 똑똑한 보조입니다.",
    why: "실무 자바 프로젝트는 수십 개의 외부 라이브러리를 가져다 쓰는데, 그 라이브러리가 또 다른 라이브러리를 필요로 합니다. 이걸 사람이 직접 다운로드해 버전을 맞추면 금방 버전 충돌로 엉망이 됩니다. 빌드 도구를 알면 라이브러리 추가, 버전 충돌 해결, 자동 배포(CI) 설정까지 수월해집니다.",
    flow: [
      { title: "필요한 도구 적기", desc: "build.gradle.kts(Gradle)나 pom.xml(Maven) 파일에 내가 쓰고 싶은 라이브러리 이름과 버전을 적어 둡니다." },
      { title: "자동 다운로드", desc: "Maven Central 같은 공용 저장소에서 해당 라이브러리와 그 하위 부속품까지 한꺼번에 내려받아 내 PC 캐시 폴더(~/.gradle, ~/.m2)에 저장합니다." },
      { title: "코드 번역과 테스트", desc: "src/main/java 폴더의 코드를 컴퓨터가 읽을 수 있게 번역(컴파일)하고, src/test/java의 테스트 코드를 돌려 이상이 없는지 검사합니다." },
      { title: "실행 파일(jar) 포장", desc: "결과물을 jar 파일로 묶습니다. Spring Boot는 실행에 필요한 모든 걸 한 번에 담은 통합 파일(fat jar)을 만들어 줍니다." },
    ],
    flowNote:
      "Gradle은 바뀐 코드만 골라 다시 빌드하는 기능(증분 빌드)과 캐시 덕분에 프로젝트가 클수록 Maven보다 보통 더 빠릅니다. 요즘 Spring Initializr에서 새 프로젝트를 만들 때도 Gradle이 기본값입니다.",
    concepts: [
      { term: "의존성 범위(스코프)", desc: "라이브러리를 언제 쓸지 정하는 꼬리표입니다. implementation(개발·실행 모두), runtimeOnly(실행할 때만), testImplementation(테스트할 때만), compileOnly(번역할 때만, 예: Lombok)가 있습니다." },
      { term: "전이 의존성 (연쇄 다운로드)", desc: "내가 추가한 라이브러리 A를 돌리기 위해 꼭 필요한 다른 라이브러리 B, C까지 자동으로 같이 내려오는 기능입니다." },
      { term: "BOM (호환 버전 목록표)", desc: "여러 라이브러리의 서로 잘 맞는 버전을 한 번에 짝지어 둔 목록표입니다. Spring Boot가 이 목록표를 제공하므로 우리가 개별 버전을 일일이 적지 않아도 됩니다." },
      { term: "Wrapper (래퍼, gradlew/mvnw)", desc: "프로젝트 안에 약속된 버전의 빌드 도구를 자동으로 받아 실행해 주는 파일입니다. 덕분에 누가 어느 PC에서 빌드해도 똑같은 결과가 나옵니다." },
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
      "항상 내 컴퓨터에 깔린 gradle 명령 대신 프로젝트 안의 ./gradlew(Wrapper)로 빌드하세요. PC마다 설치된 빌드 도구 버전이 달라 오류가 생기는 걸 막아 줍니다.",
      "같은 라이브러리의 여러 버전이 겹쳐 끌려오면 Gradle은 가장 높은 버전을, Maven은 설정 트리에서 가장 가까운 버전을 고릅니다. 충돌이 의심되면 dependencies 명령어로 연결 목록(트리)을 확인하세요.",
      "Spring Boot 프로젝트에서는 공식 starter와 BOM(호환 버전 표)을 믿고 쓰고, 개별 라이브러리 버전은 꼭 필요할 때만 직접 적어 주세요.",
    ],
    qa: [
      {
        q: "Gradle과 Maven의 차이는 무엇인가요?",
        a: "Maven은 XML 양식으로 정해진 규칙과 순서를 따르기 때문에 구조가 단순하고 예측하기 쉽습니다. 반면 Gradle은 Groovy나 Kotlin 코드로 작성해 원하는 대로 유연하게 다룰 수 있고, 변경된 부분만 다시 빌드하고 캐시를 써서 보통 속도가 더 빠릅니다. 요즘은 규모가 큰 프로젝트나 실무에서 Gradle을 많이 씁니다.",
      },
      {
        q: "implementation과 api의 차이는 무엇인가요?",
        a: "프로젝트를 여러 모듈로 나눌 때 쓰는 구분입니다. api로 선언한 라이브러리는 내 모듈을 가져다 쓰는 다른 모듈에도 그대로 보이지만, implementation은 내 모듈 내부에서만 씁니다. 평소에는 불필요한 재번역을 줄여 주는 implementation을 기본으로 쓰면 됩니다.",
      },
    ],
    related: ["JDK 배포판 고르기", "클래스패스와 모듈", "main 메서드와 패키지"],
  },

  "클래스패스와 모듈": {
    summary: "클래스패스(Classpath)는 자바 실행기가 코드 파일과 라이브러리(jar)를 찾아다니는 경로 목록입니다. 자바 9에서 추가된 모듈 시스템(JPMS)은 여기에 '어떤 패키지만 바깥에 공개하고, 무엇을 가져다 쓰는지'를 적는 울타리를 더한 기능입니다.",
    level: "중급",
    tags: ["JVM", "빌드"],
    updated: "2026-12-10",
    analogy:
      "클래스패스는 도서관에서 '책을 찾을 때 둘러볼 책장 번호 목록'과 같습니다. 목록에 없는 책장에 꽂힌 책은 아무리 도서관에 있어도 못 찾습니다. 모듈은 각 책장에 '이 칸의 책만 빌려 갈 수 있고, 뒤쪽 칸은 직원 전용입니다'라는 안내판을 붙인 것입니다.",
    why: "코드를 짤 땐 문제없었는데 막상 실행하면 ClassNotFoundException, NoClassDefFoundError, NoSuchMethodError 같은 에러가 뜰 때가 있습니다. 대부분 클래스패스에 필요한 파일이 빠졌거나, 같은 라이브러리의 옛날 버전과 새 버전이 함께 들어가 먼저 발견된 것이 쓰이면서 생기는 문제입니다. 원인을 찾으려면 클래스패스를 알아야 합니다.",
    flow: [
      { title: "클래스 필요", desc: "코드가 new ObjectMapper()를 만나면 JVM(자바 실행기)이 해당 클래스 설계도를 찾기 시작합니다." },
      { title: "클래스패스 순서대로 탐색", desc: "실행 옵션(-cp)이나 빌드 도구가 잡아 준 폴더와 jar 파일들을 맨 앞부터 차례대로 뒤집니다." },
      { title: "처음 찾은 것 사용", desc: "똑같은 이름의 클래스가 여러 jar에 들어 있으면 맨 먼저 찾은 것을 씁니다. 이게 바로 버전 충돌의 원인입니다." },
      { title: "끝까지 없으면 오류", desc: "끝까지 찾지 못하면 실행 중 동적 탐색 실패(ClassNotFoundException) 또는 컴파일 땐 있었는데 실행 땐 없음(NoClassDefFoundError) 오류가 납니다." },
    ],
    flowNote:
      "평소에는 Gradle과 Spring Boot가 클래스패스를 자동으로 다 만들어 주기 때문에 직접 적을 일이 없습니다. 문제가 생겼을 때 ./gradlew dependencies나 dependencyInsight 명령어로 실제로 어떤 버전의 jar 파일이 들어갔는지 확인하는 것이 해결의 출발점입니다.",
    concepts: [
      { term: "클래스패스 (-cp)", desc: "JVM과 컴파일러(javac)가 클래스를 찾는 폴더·jar 파일 목록입니다. 맥/리눅스는 콜론(:), 윈도우는 세미콜론(;)으로 구분합니다." },
      { term: "fat jar (통합 실행 파일)", desc: "Spring Boot가 만드는 jar 파일입니다. 내 코드와 모든 외부 라이브러리 jar를 BOOT-INF/lib 안에 몽땅 담아 `java -jar` 한 번으로 실행되게 만듭니다." },
      { term: "module-info.java", desc: "모듈 이름, 필요한 다른 모듈(requires), 밖에 공개할 패키지(exports)를 적는 파일입니다. 공개하지 않은 패키지는 다른 모듈에서 불러다 쓸 수 없습니다." },
      { term: "NoSuchMethodError", desc: "코드를 번역할 때 쓰던 버전과 다른 버전의 라이브러리가 실행할 때 불러와져 있어야 할 메서드가 없을 때 나는 오류입니다. 대표적인 버전 충돌 신호입니다." },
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
      "대부분의 Spring Boot 웹 애플리케이션은 모듈(module-info) 없이 기존 클래스패스 방식으로 동작합니다. 모듈 시스템은 공용 라이브러리를 만들거나 jlink로 용량이 아주 작은 자바 실행 환경을 만들 때 주로 씁니다.",
      "NoSuchMethodError나 NoClassDefFoundError가 나면 내 코드 오타보다 라이브러리 버전 충돌일 가능성이 높습니다. 의존성 목록부터 확인하세요.",
      "Java 16부터는 자바 내부의 비공개 기능(sun.misc 등)에 함부로 접근하지 못하게 막혔습니다. 오래된 라이브러리가 이 때문에 실패하면 라이브러리 버전을 최신으로 올려야 합니다.",
    ],
    qa: [
      {
        q: "ClassNotFoundException과 NoClassDefFoundError의 차이는 무엇인가요?",
        a: "ClassNotFoundException은 프로그램 실행 중에 Class.forName처럼 이름으로 클래스를 직접 찾으려 했는데 클래스패스에 없을 때 나는 예외입니다. 반면 NoClassDefFoundError는 코드를 번역(컴파일)할 때는 멀쩡히 있었던 클래스가 막상 실행 시점에 빠져 있거나 초기화 중 실패했을 때 나는 에러입니다.",
      },
    ],
    related: ["클래스 로더", "Gradle과 Maven", "Java 코드 실행 과정"],
  },

  "자료형과 형변환": {
    summary: "자바의 모든 값은 정수, 실수, 글자, 참/거짓 같은 자료형(그릇의 종류와 크기)을 가집니다. 작은 그릇의 값을 큰 그릇으로 옮기는 건 자동이지만, 큰 그릇의 값을 작은 그릇에 넣을 때는 값이 잘리거나 넘칠 수 있어 직접 표시(형변환)를 해 주어야 합니다.",
    level: "기초",
    tags: ["기초", "타입"],
    updated: "2026-12-10",
    analogy:
      "작은 종이컵(int)의 물을 큰 생수병(long)에 붓는 건 흘릴 일이 없어 그냥 부어도 되지만, 큰 생수병의 물을 작은 종이컵에 부으면 물이 넘칩니다. 그래서 자바는 큰 타입에서 작은 타입으로 옮길 때 '값이 잘려도 내가 책임질게'라는 확인 표시((int) 같은 캐스팅)를 꼭 적게 합니다.",
    why: "금액 계산에 double을 썼다가 0.1 + 0.2가 0.30000000000000004가 되어 정산 금액이 틀어지거나, 약 21억이 넘는 큰 숫자를 int에 넣었다가 갑자기 마이너스(-) 숫자로 바뀌는 버그는 실제 결제·정산 사고로 이어집니다. 어떤 데이터에 어떤 타입을 써야 하는지 아는 것이 정확한 프로그램의 기초입니다.",
    flow: [
      { title: "알맞은 타입 고르기", desc: "보통 정수는 int(약 ±21억), 더 큰 수는 long, 일반 소수는 double, 돈 계산은 오차 없는 BigDecimal이나 원 단위 long을 씁니다." },
      { title: "자동 변환 (작은 쪽 → 큰 쪽)", desc: "byte → short → int → long → float → double 방향처럼 더 넓은 그릇으로 옮길 때는 자바가 자동으로 바꿔 줍니다." },
      { title: "명시적 변환 (큰 쪽 → 작은 쪽)", desc: "(int) 3.9처럼 괄호로 타입을 적어 강제로 바꾸면 소수점 아래가 반올림 없이 그대로 버려져 3이 됩니다. 범위를 넘으면 엉뚱한 값이 됩니다." },
      { title: "연산할 때 타입 확장", desc: "int와 long을 더하면 큰 쪽인 long이 되고, int끼리 나누면 결과도 int가 되어 소수점이 사라집니다." },
    ],
    flowNote:
      "int끼리 계산한 결과가 한계(약 21억)를 넘어가도 자바는 에러를 내지 않고 조용히 마이너스(-) 쪽으로 돌아가 버립니다(오버플로). 큰 수를 다룰 것 같으면 처음부터 long을 쓰거나, 넘칠 때 에러를 내 주는 Math.addExact()를 쓰는 편이 안전합니다.",
    concepts: [
      { term: "기본 자료형 8개", desc: "byte, short, int, long(정수 4종), float, double(실수 2종), char(문자 1글자), boolean(참/거짓 논리)." },
      { term: "오버플로 (Overflow)", desc: "그릇이 담을 수 있는 최대치를 넘어서 숫자가 반대편 끝(음수)으로 돌아가 버리는 현상입니다. Integer.MAX_VALUE + 1은 음수가 됩니다." },
      { term: "부동소수점 오차", desc: "double은 컴퓨터가 2진수로 소수를 저장하기 때문에 0.1 같은 10진 소수를 완벽히 담지 못하고 미세한 오차가 남습니다. 돈 계산에는 쓰면 안 됩니다." },
      { term: "BigDecimal", desc: "오차 없이 10진수 그대로 정확하게 계산해 주는 클래스입니다. 결제 금액, 환율, 세금 계산에 꼭 씁니다." },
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
      "돈 계산에는 double 대신 new BigDecimal(\"0.1\")처럼 문자열을 넣어 만든 BigDecimal이나, 원 단위의 정수 long을 쓰세요.",
      "BigDecimal 두 개를 비교할 때는 equals가 아니라 compareTo를 쓰세요. equals는 2.0과 2.00을 자릿수가 다르다며 서로 다른 값으로 봅니다.",
      "큰 숫자를 적을 때는 1_000_000처럼 밑줄(_)로 세 자리씩 띄어 적으면 읽기가 훨씬 편합니다.",
      "데이터베이스(DB)의 BIGINT는 Java long, DECIMAL은 BigDecimal과 짝을 맞춥니다. 주문 번호나 회원 ID를 int로 잡으면 21억 건이 넘어갈 때 큰 장애가 납니다.",
    ],
    qa: [
      {
        q: "돈 계산에 double을 쓰면 안 되는 이유는 무엇인가요?",
        a: "double은 속도를 위해 2진 부동소수점 방식을 쓰기 때문에 0.1 같은 10진 소수를 정확히 표현하지 못하고 아주 작은 오차가 쌓입니다. 금액 계산에 쓰면 1원 단위 오차가 생기므로 반드시 정확한 BigDecimal이나 최소 단위(원, 센트)의 정수 long으로 계산해야 합니다.",
      },
    ],
    related: ["기본형 vs 참조형", "래퍼 클래스와 오토박싱", "연산자와 제어문"],
  },

  "기본형 vs 참조형": {
    summary: "기본형(int, double 등)은 변수 안에 값 자체를 직접 담고, 참조형(객체, 배열, String 등)은 변수 안에 실제 객체가 놓인 위치(메모리 주소)를 적어서 담습니다. 이 차이 때문에 복사, 비교(== vs equals), 빈 값(null) 처리 방식이 전혀 다릅니다.",
    level: "기초",
    tags: ["기초", "메모리"],
    updated: "2026-12-10",
    analogy:
      "기본형은 지갑 속 현금입니다. 친구에게 똑같이 만 원을 복사해 줘도 각자 따로 쓰는 돈이라 친구가 써도 내 지갑 돈은 그대로입니다. 반면 참조형은 집 주소가 적힌 쪽지입니다. 쪽지를 복사해 줘도 가리키는 집은 똑같이 하나라서, 친구가 그 집에 가서 벽지를 칠하면 내가 쪽지를 보고 찾아간 집 벽지도 바뀌어 있습니다.",
    why: "'메서드에 리스트를 잠깐 넘겼더니 원본 리스트까지 바뀌었다', '== 로 문자열을 비교했더니 false가 나온다', 'NullPointerException 에러가 난다' 같은 입문자 단골 버그의 대부분이 이 차이를 몰라서 생깁니다. 면접에서 '자바는 Call by Value(값 전달)인가요?'를 묻는 이유도 바로 여기에 있습니다.",
    flow: [
      { title: "기본형 선언", desc: "int x = 10이라고 쓰면 작업 공간(Stack)의 변수 칸에 숫자 10이 직접 들어갑니다." },
      { title: "참조형 선언", desc: "User u = new User()라고 쓰면 실물 객체는 큰 창고(Heap)에 만들어지고, 변수 u에는 그 창고 주소(번호표)만 들어갑니다." },
      { title: "대입과 메서드 전달", desc: "다른 변수에 대입하거나 메서드에 넘길 때는 변수 칸 안에 든 내용을 복사합니다. 참조형은 '주소'가 복사됩니다." },
      { title: "변경 결과", desc: "기본형 복사본을 바꿔도 원본은 그대로입니다. 반면 참조형은 같은 객체를 가리키므로 객체 안의 데이터를 바꾸면 양쪽 다 바뀐 걸로 보입니다." },
    ],
    flowNote:
      "자바는 언제나 변수 안의 값을 복사해 전달합니다(Call by Value). 참조형도 '객체 주소라는 값'이 복사될 뿐입니다. 그래서 메서드 안에서 `list.add()`처럼 객체 내부를 고치면 바깥에도 보이지만, 매개변수에 `list = new ArrayList<>()`처럼 아예 새 객체를 연결해도 바깥쪽 변수는 바뀌지 않습니다.",
    concepts: [
      { term: "기본형 (Primitive)", desc: "8가지(byte, short, int, long, float, double, char, boolean). 값 자체이므로 null(빈 값)이 될 수 없고 기본값(0, false)이 있습니다." },
      { term: "참조형 (Reference)", desc: "클래스, 인터페이스, 배열, enum, record 등 기본형 8가지를 제외한 모든 타입입니다. 가리키는 객체가 없다는 뜻의 null이 될 수 있습니다." },
      { term: "== vs equals", desc: "==는 변수 칸 안의 값을 비교하므로 기본형이면 값을, 참조형이면 같은 객체(같은 주소)인지 비교합니다. 글자나 객체 '내용' 비교는 항상 equals를 씁니다." },
      { term: "NullPointerException (NPE)", desc: "참조형 변수가 아무 객체도 가리키지 않는 상태(null)인데 거기에 대고 메서드나 필드를 호출하려 할 때 터지는 에러입니다." },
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
      "객체와 문자열의 내용을 비교할 때는 항상 equals로 하세요. 변수가 null일 수도 있다면 Objects.equals(a, b)를 쓰면 에러 없이 안전하게 비교합니다.",
      "메서드에 넘긴 리스트를 상대가 마음대로 수정하지 못하게 하려면 List.copyOf()로 복사하거나 수정 불가(불변) 리스트로 넘기세요.",
      "DB에서 가져온 숫자 값이 '아직 입력 안 됨(null)'일 수 있다면 int 대신 Integer를 써야 합니다. int는 null을 담지 못해 0으로 잘못 처리됩니다.",
    ],
    qa: [
      {
        q: "Java는 Call by Value(값 전달)인가요, Call by Reference(참조 전달)인가요?",
        a: "항상 Call by Value입니다. 참조형 객체라도 객체의 '주소값'이 복사되어 전달됩니다. 그래서 메서드 안에서 객체 내부의 데이터는 바꿀 수 있지만, 매개변수에 아예 다른 새 객체를 대입해도 호출한 쪽의 원래 변수는 바뀌지 않습니다.",
      },
    ],
    related: ["Heap과 Stack", "래퍼 클래스와 오토박싱", "String과 StringBuilder", "Object 클래스 메서드"],
  },

  "래퍼 클래스와 오토박싱": {
    summary: "래퍼 클래스(Integer, Long 등)는 int나 long 같은 기본형 숫자를 객체라는 상자로 한 번 감싼 것입니다. 리스트(List)나 맵(Map) 같은 컬렉션은 객체만 담을 수 있어서 꼭 필요하며, 자바가 알아서 상자에 넣고(오토박싱) 꺼내 줍니다(언박싱).",
    level: "기초",
    tags: ["기초", "타입"],
    updated: "2026-12-10",
    analogy:
      "택배 상자(래퍼 클래스)에 물건(기본형 값)을 넣는 것과 같습니다. 택배 시스템(컬렉션)은 상자에 담긴 것만 받아 주니 낱개 물건을 상자에 꼭 넣어야 합니다. 자바는 우리가 낱개로 주면 알아서 포장하고 꺼내 주는데, 만약 빈 상자(null)를 열려고 하면 사고(NullPointerException)가 터집니다.",
    why: "Integer를 ==로 비교했다가 127까지는 맞는데 128부터 틀리는 유명한 버그, 빈 상자(null)를 언박싱하다 터지는 NullPointerException, 그리고 반복문 안에서 몰래 계속 포장·개봉이 일어나 프로그램이 느려지는 문제를 실무에서 자주 만납니다.",
    flow: [
      { title: "기본형 값 준비", desc: "int n = 5는 상자 없는 순수한 숫자 값입니다." },
      { title: "오토박싱 (자동 포장)", desc: "list.add(n)처럼 객체가 필요한 자리에 숫자를 넣으면 컴파일러가 알아서 Integer.valueOf(5)로 포장해 줍니다." },
      { title: "캐시(미리 만든 상자) 확인", desc: "Integer.valueOf는 -128~127 사이 숫자는 미리 만들어 둔 상자를 재사용하고, 그 밖의 숫자는 매번 새 상자를 만듭니다." },
      { title: "언박싱 (자동 개봉)", desc: "int x = list.get(0)처럼 다시 기본형 변수에 담으면 상자에서 값을 꺼내 줍니다. 상자가 null(빈 값)이면 에러가 납니다." },
    ],
    flowNote:
      "자바의 캐시(재사용) 기능 때문에 Integer a = 127, b = 127이면 a == b가 참(true)이지만, 128을 넣으면 서로 다른 상자라 거짓(false)이 됩니다. 따라서 래퍼 클래스는 반드시 equals로 비교해야 합니다.",
    concepts: [
      { term: "래퍼 클래스 (Wrapper)", desc: "Byte, Short, Integer, Long, Float, Double, Character, Boolean 8가지. 한 번 만들면 값이 안 바뀌는 불변 객체이며 null을 담을 수 있습니다." },
      { term: "오토박싱 / 언박싱", desc: "개발자가 직접 변환 코드를 쓰지 않아도 컴파일러가 기본형 ↔ 래퍼 객체 사이를 자동으로 포장하고 꺼내 주는 기능입니다." },
      { term: "Integer 캐시 (-128~127)", desc: "메모리를 아끼기 위해 -128~127 범위의 Integer 상자를 미리 만들어 돌려쓰는 기능입니다. == 비교 시 127과 128의 결과가 달라지는 원인입니다." },
      { term: "기본형 특화 스트림", desc: "IntStream, LongStream 등은 상자에 넣는 과정(박싱) 없이 숫자를 바로 계산해 성능이 훨씬 좋습니다." },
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
      "래퍼 클래스는 절대 ==로 비교하지 말고 항상 equals(또는 Objects.equals)로 비교하세요.",
      "'값이 아직 없음(null)'을 구분해야 하면 래퍼 클래스(예: JPA DB 저장 전의 Long ID)를 쓰고, 항상 값이 있고 계산이 많다면 가벼운 기본형(long)을 쓰세요.",
      "Map.get() 결과를 바로 기본형 변수에 담으면 찾는 키가 없을 때 null을 뜯으려다 에러가 납니다. getOrDefault(\"키\", 0)나 null 체크를 먼저 하세요.",
      "수십만 번 더하는 큰 계산에서는 List<Integer> 대신 int[] 배열이나 IntStream을 쓰면 메모리도 아끼고 속도도 크게 빨라집니다.",
    ],
    qa: [
      {
        q: "Integer를 ==로 비교하면 왜 127은 true인데 128은 false가 되나요?",
        a: "==는 안의 숫자가 아니라 '같은 객체(메모리 주소)인지'를 비교합니다. Integer.valueOf는 -128~127 범위의 숫자만 미리 만들어 둔 같은 상자를 돌려주고, 그 바깥 숫자는 매번 새 상자를 만듭니다. 그래서 128은 숫자는 같아도 서로 다른 상자라 false가 나오므로 항상 equals()로 비교해야 합니다.",
      },
    ],
    related: ["기본형 vs 참조형", "자료형과 형변환", "제네릭"],
  },

  "String과 StringBuilder": {
    summary: "String은 한 번 만들면 글자를 절대 고칠 수 없는 불변 객체라서 여러 곳에서 안심하고 공유할 수 있습니다. 대신 반복문에서 글자를 여러 번 이어 붙일 때는 매번 새 문자열을 만들면 느려지므로, 고쳐 쓸 수 있는 StringBuilder(스트링빌더)를 씁니다.",
    level: "기초",
    tags: ["기초", "문자열"],
    updated: "2026-12-10",
    analogy:
      "String은 볼펜으로 인쇄된 종이입니다. 글자 하나를 추가하려면 그 종이에 덧붙이는 게 아니라 아예 새 종이에 처음부터 다시 인쇄해야 합니다. 반면 StringBuilder는 화이트보드라서 그 위에 자유롭게 지우고 덧붙여 쓴 뒤, 다 끝나면 마지막에 종이 한 장(toString)으로 인쇄해 내는 것입니다.",
    why: "반복문 안에서 + 로 문자열을 수만 번 이어 붙이면 버려질 중간 객체가 수만 개 생겨 프로그램이 느려집니다. 반대로 String이 절대 바뀌지 않는 성질 덕분에 HashMap의 열쇠(Key), 여러 스레드 간 공유, 파일 경로나 비밀번호 검사에서도 안전하게 쓸 수 있습니다.",
    flow: [
      { title: "문자열 만들기 (String Pool)", desc: "String s = \"hi\"처럼 따옴표로 만들면 공용 창고(String Pool)에 저장되고, 같은 글자가 필요할 때 새로 안 만들고 같은 객체를 재사용합니다." },
      { title: "바꾸면 새 객체 탄생", desc: "s.concat(\"!\")나 s + \"!\"를 실행해도 원본 s는 그대로이고, 바뀐 내용의 새로운 String 객체를 돌려줍니다." },
      { title: "반복문 연결의 문제", desc: "반복문 안에서 result += x를 하면 매 바퀴마다 길어진 새 String을 만들고 이전 것은 쓰레기가 됩니다." },
      { title: "StringBuilder로 해결", desc: "내부 공간에 글자를 차곡차곡 덧붙인 뒤, 마지막에 toString()으로 String을 딱 한 번만 만들어 냅니다." },
    ],
    flowNote:
      "반복문이 아니라 한 줄에서 \"a\" + b + \"c\"처럼 단순하게 이어 붙이는 코드는 자바 컴파일러가 알아서 빠르게 최적화해 주므로 그대로 `+`를 써도 됩니다. 문제가 되는 건 주로 반복문 안에서 누적할 때입니다.",
    concepts: [
      { term: "불변 (Immutable)", desc: "한 번 만든 뒤 내용이 절대 바뀌지 않는 성질입니다. 덕분에 해시값을 미리 저장해 둘 수 있고, 여러 작업(스레드)이 잠금 없이 함께 읽어도 안전합니다." },
      { term: "String Pool (문자열 풀)", desc: "따옴표로 만든 문자열을 모아 두고 재사용하는 공용 공간입니다. (반면 new String(\"hi\")은 이 풀을 쓰지 않고 굳이 새 객체를 만듭니다.)" },
      { term: "StringBuilder", desc: "내용을 계속 수정·추가할 수 있는 가변 문자열입니다. 동시 접근 잠금이 없어 속도가 빠르며 보통 메서드 안에서 혼자 씁니다." },
      { term: "StringBuffer", desc: "StringBuilder와 기능은 같지만 동시 접근을 막는 잠금 장치(synchronized)가 걸려 있어 느립니다. 요즘은 거의 쓰지 않습니다." },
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
      "반복문 안에서 문자열을 이어 붙일 때만 StringBuilder를 쓰세요. 한 줄짜리 연결은 + 를 쓰는 게 훨씬 읽기 쉽습니다.",
      "문자열 비교는 equals, 대소문자 구분 없이 비교는 equalsIgnoreCase를 씁니다. \"Y\".equals(input)처럼 정해진 글자를 앞에 두면 input이 null이어도 에러가 안 납니다.",
      "SQL이나 JSON처럼 여러 줄짜리 긴 글자를 적을 때는 큰따옴표 3개(\"\"\" ... \"\"\")를 쓰는 텍스트 블록(Java 15+)을 쓰면 줄바꿈 기호 없이 깔끔합니다.",
      "비밀번호처럼 민감한 정보는 String 대신 char[] 배열로 받아 쓰고 바로 지우는 것이 좋습니다. String은 불변이라 메모리에서 지울 수 없기 때문입니다.",
    ],
    qa: [
      {
        q: "String은 왜 바꿀 수 없게(불변으로) 만들었나요?",
        a: "첫째, String Pool에서 똑같은 글자를 여러 곳이 함께 써도 누가 몰래 내용을 바꿔 버릴 위험이 없습니다. 둘째, hashCode를 한 번만 계산해 저장해 두면 되니 HashMap의 키로 쓰기 매우 빠릅니다. 셋째, 여러 스레드가 동시에 읽어도 안전하고, 파일 경로나 URL이 검사 후 몰래 바뀌는 보안 사고도 막을 수 있습니다.",
      },
      {
        q: "StringBuilder와 StringBuffer의 차이는 무엇인가요?",
        a: "둘 다 글자를 고쳐 쓸 수 있지만, StringBuffer는 여러 스레드가 동시에 건드려도 꼬이지 않게 잠금 장치(synchronized)가 있어 느리고, StringBuilder는 잠금이 없어 빠릅니다. 대부분 메서드 안에서 혼자 쓰고 버리므로 StringBuilder를 씁니다.",
      },
    ],
    related: ["불변 객체", "기본형 vs 참조형", "Object 클래스 메서드"],
  },

  "연산자와 제어문": {
    summary: "연산자로 값을 계산하거나 비교하고, if·switch·for·while 같은 제어문으로 코드가 흘러가는 방향과 반복 횟수를 정합니다. 최신 자바의 화살표 switch 식과 조기 반환을 쓰면 복잡한 코드도 훨씬 짧고 안전하게 짤 수 있습니다.",
    level: "기초",
    tags: ["기초", "문법"],
    updated: "2026-12-10",
    analogy:
      "제어문은 자동차 내비게이션의 길 안내입니다. if는 갈림길(조건에 따라 왼쪽 또는 오른쪽), switch는 출구가 여러 개인 오거리(값에 따라 딱 맞는 출구 선택), for와 while은 정해진 바퀴 수나 조건을 채울 때까지 도는 회전 교차로입니다.",
    why: "조건이 많아질수록 if-else가 여러 겹으로 깊게 들어가 읽기 힘들어지고, 예전 switch 문에서는 break를 한 줄 깜빡해서 다음 case까지 실행되어 버리는 버그가 잘 생깁니다. 최신 문법과 일찍 끝내기(조기 반환)를 익히면 같은 로직도 한눈에 읽히게 쓸 수 있습니다.",
    flow: [
      { title: "조건 검사 (단락 평가)", desc: "&&와 ||는 왼쪽 조건만으로 이미 답이 결정되면 오른쪽 조건은 아예 실행하지 않고 건너뜁니다." },
      { title: "길 고르기 (if / switch)", desc: "참/거짓에 따라 나눌 땐 if/else를, 정해진 몇 가지 값 중 하나를 고를 땐 switch를 씁니다." },
      { title: "반복하기 (for / while)", desc: "횟수가 정해져 있으면 일반 for, 목록을 하나씩 꺼낼 땐 향상된 for, 조건이 참인 동안 계속 돌 땐 while을 씁니다." },
      { title: "흐름 빠져나오기", desc: "break(반복 끝내기), continue(이번 바퀴 건너뛰기), return(메서드 즉시 종료)으로 흐름을 조절합니다." },
    ],
    flowNote:
      "단락 평가 덕분에 `if (user != null && user.isActive())`처럼 null 검사를 왼쪽에 먼저 적으면, user가 비어 있을 때 오른쪽 `user.isActive()`를 실행하지 않아 안전합니다. 순서를 반대로 적으면 에러(NPE)가 납니다.",
    concepts: [
      { term: "단락 평가 (Short-circuit)", desc: "&&는 왼쪽이 false면, ||는 왼쪽이 true면 결과가 이미 정해졌으므로 오른쪽 식을 아예 실행하지 않는 규칙입니다." },
      { term: "switch 식 (Java 14+)", desc: "`case X -> 값` 형태로 쓰고 결과를 바로 변수에 담는 최신 문법입니다. break가 필요 없고, 빠뜨린 경우가 있으면 컴파일러가 잡아 줍니다." },
      { term: "향상된 for문", desc: "`for (String s : list)` 형태로 번호(인덱스) 없이 목록을 편하게 훑을 때 씁니다. 도는 도중에 원본 목록에서 요소를 지우면 에러(ConcurrentModificationException)가 납니다." },
      { term: "조기 반환 (가드 절)", desc: "안 되는 예외 조건을 메서드 앞부분에서 먼저 return으로 쳐내서, 안쪽 들여쓰기 중첩을 없애는 작성법입니다." },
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
      "새 코드를 짤 때는 옛날 switch 문 대신 화살표(->)를 쓰는 switch 식을 쓰세요. Java 21부터는 타입 확인(case Circle c ->)도 함께 쓸 수 있습니다.",
      "if 문이 3겹 이상 깊어지면 가드 절(조기 반환)로 먼저 끝내거나 별도 메서드로 분리해 읽기 쉽게 펴 주세요.",
      "반복문을 돌면서 목록에서 항목을 삭제해야 한다면 for-each 안에서 지우지 말고 removeIf, Iterator.remove, 또는 새 목록을 만드는 방식을 쓰세요.",
      "&와 | 하나짜리는 단락 평가를 하지 않는 비트 연산자입니다. 일반 조건문에서는 항상 두 개짜리인 &&, ||를 쓰세요.",
    ],
    qa: [
      {
        q: "&&와 &의 차이는 무엇인가요?",
        a: "&&는 논리 연산자로 왼쪽이 거짓이면 오른쪽은 아예 실행하지 않습니다(단락 평가). 반면 &는 비트 연산자라서 boolean에 써도 양쪽을 모두 실행합니다. 조건문에서 &&를 써야 null 체크를 앞에 두는 안전한 패턴이 제대로 동작합니다.",
      },
    ],
    related: ["enum", "record와 sealed", "배열"],
  },

  "배열": {
    summary: "배열은 똑같은 타입의 값 여러 개를 정해진 칸 수만큼 나란히 붙여 저장하는 자료구조입니다. 칸 번호(인덱스)로 데이터를 단번에 꺼내 오지만 한 번 정한 크기를 바꿀 수 없어서, 실무에서는 크기가 자유롭게 늘어나는 ArrayList 같은 리스트를 훨씬 많이 씁니다.",
    level: "기초",
    tags: ["기초", "자료구조"],
    updated: "2026-12-10",
    analogy:
      "번호가 매겨진 기차 객실과 같습니다. 3번 칸으로 바로 가라면 한 번에 갈 수 있지만(인덱스 접근), 한 번 출발한 기차의 칸 수는 중간에 늘릴 수 없습니다. 칸을 더 붙이려면 아예 더 긴 새 기차를 가져와 승객을 전부 옮겨 태워야 하는데, 자바의 ArrayList가 속으로 하는 일이 바로 이 이사 작업입니다.",
    why: "실무에서 자주 쓰는 ArrayList나 HashMap도 속을 열어 보면 결국 배열로 만들어져 있습니다. 배열의 성질을 알아야 컬렉션의 장단점(번호로 찾기는 빠르고 중간 끼워 넣기는 느림)을 이해할 수 있고, 대량의 숫자를 다룰 때 메모리를 아낄 수 있습니다.",
    flow: [
      { title: "연속된 칸 생성", desc: "new int[5]를 실행하면 메모리(Heap)에 숫자 5개가 들어갈 나란한 공간이 만들어지고 기본값(0 또는 null)으로 채워집니다." },
      { title: "번호(인덱스)로 바로 접근", desc: "arr[2]는 '시작 위치 + 2칸 뒤'로 주소를 바로 계산해 꺼냅니다. 그래서 데이터가 아무리 많아도 항상 일정한 속도(O(1))로 빠릅니다." },
      { title: "범위 검사", desc: "번호는 0부터 시작하므로 0~(길이-1) 밖의 번호를 부르면 ArrayIndexOutOfBoundsException 에러가 납니다." },
      { title: "크기 늘리기 (새 배열 복사)", desc: "기존 배열은 늘릴 수 없으므로 더 큰 새 배열을 만들어 Arrays.copyOf()로 값들을 옮겨 담습니다." },
    ],
    flowNote:
      "ArrayList는 내부에 숨긴 배열이 꽉 차면 약 1.5배 큰 새 배열을 만들어 데이터를 복사해 옮깁니다. 처음부터 몇 개쯤 넣을지 안다면 `new ArrayList<>(예상 개수)`처럼 크기를 미리 넉넉히 지정해 불필요한 복사 작업을 줄일 수 있습니다.",
    concepts: [
      { term: "length (배열 길이)", desc: "배열이 몇 칸인지 알려 주는 값입니다. 메서드가 아니라 필드(속성)라서 `list.size()`와 달리 괄호 없이 `arr.length`로 씁니다." },
      { term: "다차원 배열 (2차원 등)", desc: "int[][]는 배열 안에 배열을 넣은 표 모양입니다. 필요하면 줄(행)마다 칸 길이를 다르게 만들 수도 있습니다." },
      { term: "Arrays 유틸리티", desc: "배열을 정렬(sort), 탐색(binarySearch), 채우기(fill), 복사(copyOf), 비교(equals), 문자열 출력(toString)할 때 쓰는 도우미 클래스입니다." },
      { term: "배열 vs List", desc: "배열은 크기가 고정되고 int 같은 기본형도 바로 넣을 수 있습니다. 반면 List(ArrayList)는 크기가 자유롭게 늘어나고 편리한 메서드가 많지만 객체만 담습니다." },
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
      "일반적인 비즈니스 코드에서는 배열보다 List를 쓰세요. 크기 변경, 수정 금지(불변) 처리, 스트림 활용 등 편리한 기능이 훨씬 많습니다.",
      "배열 내용을 출력할 때는 Arrays.toString(), 비교할 때는 Arrays.equals()를 쓰세요. 그냥 출력하거나 ==로 비교하면 내용물이 아니라 주소값만 봅니다.",
      "Arrays.asList()로 만든 리스트는 크기가 고정되어 있어서 add()를 하면 에러가 납니다. 수정이 필요하면 `new ArrayList<>(...)`로 감싸서 만드세요.",
      "코딩 테스트나 대량의 숫자를 계산하는 성능이 중요한 곳에서는 `int[]` 배열이 `List<Integer>`보다 메모리를 몇 배나 덜 씁니다.",
    ],
    qa: [
      {
        q: "배열과 ArrayList의 차이는 무엇인가요?",
        a: "배열은 처음 정한 크기가 고정되고 int 같은 기본형도 바로 담을 수 있으며 length 속성으로 길이를 확인합니다. 반면 ArrayList는 안의 배열을 알아서 늘려 주어 크기가 자유롭고, 객체만 담을 수 있으며, add·remove·contains처럼 쓰기 편한 다양한 기능을 제공합니다.",
      },
    ],
    related: ["List·Set·Map 비교", "자료형과 형변환", "제네릭"],
  },
};
