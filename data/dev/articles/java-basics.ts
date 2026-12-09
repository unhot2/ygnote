import type { Article } from "../types";

/** Java 시작하기: 플랫폼 구성과 실행 원리 */
export const JAVA_BASICS_ARTICLES: Record<string, Article> = {
  "JDK·JRE·JVM 차이": {
    summary: "JVM은 바이트코드를 실행하는 가상 컴퓨터, JRE는 JVM과 실행에 필요한 라이브러리 묶음, JDK는 JRE에 컴파일러 같은 개발 도구까지 더한 개발 키트다.",
    level: "기초",
    tags: ["JVM", "JDK", "JRE"],
    updated: "2026-12-10",
    analogy:
      "게임에 비유하면 JVM은 게임기 본체, JRE는 게임기와 기본 소프트웨어를 담은 \"플레이용 세트\", JDK는 거기에 게임을 직접 만드는 개발 장비까지 들어 있는 \"개발자용 세트\"다. 게임을 하기만 하면 JRE로 충분하지만, 만들려면 JDK가 필요하다.",
    why: "\"Java 설치\"라고 할 때 무엇을 깔아야 하는지, 서버 Docker 이미지에 JDK와 JRE 중 무엇을 넣어야 하는지, \"Java는 어디서나 실행된다\"는 말이 왜 가능한지가 모두 이 세 가지의 관계에서 나온다. 면접 첫 질문으로도 자주 나온다.",
    flow: [
      { title: "JDK로 작성·컴파일", desc: "개발자는 JDK의 javac로 .java 소스를 .class 바이트코드로 바꾼다." },
      { title: "JRE가 실행 환경 제공", desc: "실행에 필요한 표준 라이브러리(java.lang, java.util 등)와 JVM을 묶어 제공한다." },
      { title: "JVM이 바이트코드 실행", desc: "바이트코드를 읽어 지금 컴퓨터(Windows, Linux, Mac)의 기계어로 바꿔 실행한다." },
      { title: "어디서나 같은 결과", desc: "OS마다 맞는 JVM만 있으면 같은 .class 파일이 그대로 실행된다." },
    ],
    flowNote:
      "포함 관계로 보면 JDK ⊃ JRE ⊃ JVM이다. \"한 번 작성하면 어디서나 실행된다(Write Once, Run Anywhere)\"는 말은 OS마다 다른 JVM이 그 차이를 대신 흡수하기 때문에 가능하다.",
    concepts: [
      { term: "JVM (Java Virtual Machine)", desc: "바이트코드를 실행하는 가상 컴퓨터. 클래스 로딩, 메모리 관리, GC, JIT 컴파일을 맡는다. OS마다 구현이 따로 있다." },
      { term: "JRE (Java Runtime Environment)", desc: "JVM + 표준 클래스 라이브러리. 이미 만들어진 Java 프로그램을 실행만 할 때 필요한 최소 구성이다." },
      { term: "JDK (Java Development Kit)", desc: "JRE + 개발 도구(javac 컴파일러, jar, javadoc, jshell, jcmd, jlink 등). 개발과 빌드에는 JDK가 필요하다." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# 설치된 Java 확인
java -version      # 실행 환경(JVM) 버전
javac -version     # 컴파일러가 있으면 JDK가 설치된 것

# JDK에 들어 있는 도구들
javac Hello.java   # 컴파일: Hello.java → Hello.class (바이트코드)
java Hello         # 실행: JVM이 Hello.class를 읽어 실행
jshell             # Java 코드를 한 줄씩 실행해 보는 REPL
jcmd <pid> GC.heap_info   # 실행 중인 JVM의 힙 상태 보기

# 실행 결과 예시
# openjdk version "21.0.5" 2024-10-15 LTS
# javac 21.0.5`,
      },
      {
        file: "Dockerfile",
        lang: "Docker",
        code: `# 빌드할 때는 JDK, 운영 이미지에는 실행 환경만
FROM eclipse-temurin:21-jdk AS build      # javac, gradle 실행에 필요
# ... 빌드 ...

FROM eclipse-temurin:21-jre               # 실행만 하므로 JRE 이미지로 충분
COPY --from=build /app/app.jar /app.jar
ENTRYPOINT ["java", "-jar", "/app.jar"]`,
      },
    ],
    points: [
      "Oracle은 JDK 11부터 JRE를 따로 배포하지 않는다. 대신 jlink로 필요한 모듈만 담은 실행 환경을 만들거나, Eclipse Temurin처럼 JRE 이미지를 따로 제공하는 배포판을 쓴다.",
      "운영 서버 이미지에는 JRE(또는 jlink 결과물)를 넣으면 크기가 줄고 공격 표면도 작아진다. 다만 jcmd, jstack 같은 진단 도구가 빠지므로 장애 분석 방법을 미리 정해 둔다.",
      "JDK는 Oracle JDK, OpenJDK 기반 배포판(Temurin, Amazon Corretto, Zulu 등)이 있다. 기능은 거의 같고 라이선스와 지원 기간이 다르다.",
    ],
    qa: [
      {
        q: "JDK, JRE, JVM의 차이를 설명해 주세요.",
        a: "JVM은 바이트코드를 실행하는 가상 머신이고, JRE는 JVM에 표준 라이브러리를 더한 실행 환경, JDK는 JRE에 컴파일러 같은 개발 도구를 더한 개발 키트입니다. 포함 관계는 JDK ⊃ JRE ⊃ JVM입니다.",
      },
      {
        q: "Java가 플랫폼 독립적이라는 건 무슨 뜻인가요?",
        a: "소스를 특정 OS의 기계어가 아니라 바이트코드로 컴파일하고, 각 OS에 맞게 만들어진 JVM이 그 바이트코드를 실행하기 때문에 같은 .class 파일이 어느 OS에서나 동작한다는 뜻입니다. 대신 JVM 자체는 플랫폼마다 다릅니다.",
      },
    ],
    related: ["Java 코드 실행 과정", "JVM 전체 구조", "Java 버전과 LTS"],
  },

  "Java 코드 실행 과정": {
    summary: "javac가 소스를 바이트코드로 컴파일하고, JVM이 클래스를 메모리에 올린 뒤 인터프리터와 JIT 컴파일러로 실행한다.",
    level: "기초",
    tags: ["JVM", "컴파일", "JIT"],
    updated: "2026-12-10",
    analogy:
      "외국어 강연에 비유하면 javac는 원고를 국제 공용어(바이트코드)로 번역해 두는 번역가, JVM은 현장의 통역사다. 통역사는 처음엔 한 문장씩 통역(인터프리터)하다가, 자주 나오는 문장은 아예 외워 두고(JIT) 바로 말한다.",
    why: "\"Java는 컴파일 언어인가, 인터프리터 언어인가?\", \"서버를 켠 직후에는 왜 느리다가 점점 빨라지지?(워밍업)\", \"ClassNotFoundException은 언제 나지?\" 같은 질문은 모두 이 실행 과정을 알아야 답할 수 있다.",
    flow: [
      { title: "컴파일", desc: "javac가 Hello.java를 검사하고 JVM용 명령어인 바이트코드(Hello.class)로 바꾼다." },
      { title: "클래스 로딩", desc: "java Hello를 실행하면 클래스 로더가 .class 파일을 찾아 메모리(Metaspace)에 올린다." },
      { title: "링크와 초기화", desc: "바이트코드가 안전한지 검증하고, static 변수에 값을 넣고 static 블록을 실행한다." },
      { title: "실행", desc: "인터프리터가 한 줄씩 실행하다가, 자주 불리는 메서드는 JIT가 기계어로 컴파일해 빠르게 실행한다." },
    ],
    flowNote:
      "그래서 Java는 \"컴파일과 인터프리트를 둘 다 하는 언어\"다. 서버를 켠 직후에는 아직 JIT가 최적화하기 전이라 느리고, 요청을 받을수록 빨라지는 워밍업 현상이 생긴다.",
    concepts: [
      { term: "바이트코드", desc: "JVM이 이해하는 중간 명령어. 특정 CPU에 묶이지 않아 어느 JVM에서나 실행된다. javap -c로 직접 볼 수 있다." },
      { term: "클래스 로더", desc: "필요한 클래스를 처음 쓸 때 찾아서 메모리에 올린다(지연 로딩). 부모에게 먼저 맡기는 위임 방식으로 동작한다." },
      { term: "JIT 컴파일러", desc: "자주 실행되는 코드(핫스팟)를 실행 중에 기계어로 바꾸고, 실제 실행 정보를 보며 인라이닝 같은 최적화를 한다." },
    ],
    code: [
      {
        file: "Hello.java",
        lang: "Java 21",
        code: `public class Hello {
    static int count = init();          // 클래스 초기화 단계에서 실행된다

    static int init() {
        System.out.println("1. 클래스 초기화");
        return 0;
    }

    public static void main(String[] args) {
        System.out.println("2. main 실행");
        for (int i = 0; i < 100_000; i++) {
            count += square(i);          // 여러 번 불리면 JIT가 기계어로 컴파일
        }
        System.out.println("3. 결과 " + count);
    }

    static int square(int x) {
        return x * x;
    }
}`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `javac Hello.java              # 1) 컴파일 → Hello.class
javap -c Hello                # 2) 바이트코드 보기
java Hello                    # 3) 실행

# 클래스 로딩과 JIT 컴파일을 눈으로 보기
java -Xlog:class+load Hello | grep Hello
java -XX:+PrintCompilation Hello | grep square

# javap -c 출력 일부 (square 메서드)
#   0: iload_0      // x를 스택에 올림
#   1: iload_0      // x를 한 번 더
#   2: imul         // 곱하기
#   3: ireturn      // 결과 반환`,
      },
    ],
    points: [
      "Java 11부터는 java Hello.java처럼 소스 파일 하나를 컴파일 없이 바로 실행할 수 있다. 내부적으로 메모리에서 컴파일한 뒤 실행한다.",
      "ClassNotFoundException은 실행 중 클래스를 찾지 못할 때, NoClassDefFoundError는 컴파일 때는 있었는데 실행 시 클래스패스에 없거나 초기화에 실패했을 때 난다. 의존성 버전 충돌을 먼저 의심한다.",
      "배포 직후 응답이 느린 워밍업 문제는 트래픽을 천천히 늘리거나, 미리 요청을 보내 워밍업하거나, Java 24부터 들어온 AOT 캐시(JEP 483)로 줄일 수 있다.",
    ],
    qa: [
      {
        q: "Java는 컴파일 언어인가요, 인터프리터 언어인가요?",
        a: "둘 다입니다. 소스는 javac로 바이트코드까지 미리 컴파일하고, 실행할 때는 JVM이 바이트코드를 인터프리트하면서 자주 쓰이는 부분은 JIT로 기계어로 컴파일합니다.",
      },
      {
        q: "JIT 컴파일러가 있는데 왜 처음부터 전부 기계어로 바꾸지 않나요?",
        a: "전부 컴파일하면 시작이 느려지고, 실행해 보기 전에는 어떤 코드가 자주 쓰이는지 모릅니다. JIT는 실제 실행 정보를 보고 자주 쓰이는 코드만 더 공격적으로 최적화할 수 있어서 장기 실행 서버에서 유리합니다.",
      },
    ],
    related: ["JDK·JRE·JVM 차이", "JVM 전체 구조", "클래스 로더"],
  },

  "JVM 전체 구조": {
    summary: "JVM은 클래스를 불러오는 클래스 로더, 데이터를 담는 런타임 데이터 영역, 코드를 실행하는 실행 엔진 세 부분으로 이뤄진다.",
    level: "기초",
    tags: ["JVM", "구조"],
    updated: "2026-12-10",
    analogy:
      "식당 주방에 비유하면 클래스 로더는 레시피를 가져와 정리하는 사람, 런타임 데이터 영역은 재료와 조리 도구를 놓는 작업대와 창고, 실행 엔진은 실제로 요리하는 요리사, GC는 다 쓴 그릇을 치우는 사람이다.",
    why: "OutOfMemoryError가 \"Java heap space\"인지 \"Metaspace\"인지에 따라 원인이 다르고, StackOverflowError와 GC 지연은 각각 다른 영역의 문제다. 장애 로그를 읽고 JVM 옵션을 고르려면 각 부분이 무슨 일을 하는지 지도처럼 알고 있어야 한다.",
    flow: [
      { title: "클래스 로더", desc: "필요한 .class를 찾아 로딩하고, 검증과 초기화를 거쳐 사용할 수 있게 만든다." },
      { title: "메서드 영역", desc: "클래스 구조, 메서드 코드, static 변수를 Metaspace에 보관한다. 모든 스레드가 공유한다." },
      { title: "Heap과 Stack", desc: "객체는 공유 Heap에, 메서드 호출 프레임은 스레드마다 있는 Stack과 PC 레지스터에 둔다." },
      { title: "실행 엔진", desc: "인터프리터와 JIT가 바이트코드를 실행하고, GC가 Heap에서 쓰지 않는 객체를 회수한다." },
    ],
    flowNote:
      "스레드끼리 공유하는 영역(Heap, 메서드 영역)과 스레드마다 따로 있는 영역(Stack, PC 레지스터, 네이티브 메서드 스택)을 구분해 두면 동시성 문제와 메모리 오류를 훨씬 쉽게 읽을 수 있다.",
    concepts: [
      { term: "런타임 데이터 영역", desc: "공유: Heap, 메서드 영역(Metaspace). 스레드별: JVM Stack, PC 레지스터, 네이티브 메서드 스택." },
      { term: "실행 엔진", desc: "인터프리터, JIT 컴파일러, 가비지 컬렉터로 구성된다. 바이트코드를 실제 동작으로 바꾸는 부분이다." },
      { term: "JNI", desc: "Java Native Interface. C/C++로 만든 네이티브 라이브러리를 호출하는 통로. Java 22부터는 더 안전한 FFM API가 표준이다." },
    ],
    code: [
      {
        file: "JvmMap.java",
        lang: "Java 21",
        code: `public class JvmMap {
    static String greeting = "hi";                 // 메서드 영역: 클래스 정보와 static 변수

    public static void main(String[] args) {      // main 스레드의 Stack에 프레임 생성
        int local = 10;                            // Stack 프레임 안의 지역 변수
        Box box = new Box(local);                  // Box 객체 → Heap, box 변수(주소) → Stack

        Runtime rt = Runtime.getRuntime();
        System.out.println("최대 Heap  : " + rt.maxMemory() / 1024 / 1024 + "MB");
        System.out.println("사용 중 Heap: " + (rt.totalMemory() - rt.freeMemory()) / 1024 / 1024 + "MB");
    }
}

record Box(int value) {}`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `# 영역별 크기 지정
java -Xms512m -Xmx512m \\
     -XX:MaxMetaspaceSize=256m \\
     -Xss1m \\
     -jar app.jar

# 오류 메시지로 문제 영역 찾기
# java.lang.OutOfMemoryError: Java heap space   → Heap 부족, 객체 누수
# java.lang.OutOfMemoryError: Metaspace         → 클래스가 너무 많이 로딩됨
# java.lang.StackOverflowError                  → 재귀가 너무 깊음 (Stack)`,
      },
    ],
    points: [
      "컨테이너에서는 JVM이 컨테이너 메모리 제한을 인식한다. -Xmx를 고정하기보다 -XX:MaxRAMPercentage=75처럼 비율로 주면 이미지 하나로 여러 환경에 맞출 수 있다.",
      "Java 8부터 PermGen이 사라지고 Metaspace가 네이티브 메모리를 쓴다. 기본 상한이 없으므로 클래스를 동적으로 많이 만드는 앱은 MaxMetaspaceSize를 정해 둔다.",
      "OOM이 나면 원인 분석을 위해 -XX:+HeapDumpOnOutOfMemoryError로 힙 덤프를 남기도록 운영 옵션에 넣어 둔다.",
    ],
    qa: [
      {
        q: "JVM 메모리 구조를 설명해 주세요.",
        a: "모든 스레드가 공유하는 Heap과 메서드 영역, 스레드마다 생기는 JVM Stack, PC 레지스터, 네이티브 메서드 스택으로 나뉩니다. 객체는 Heap에, 클래스 정보와 static 변수는 메서드 영역(Metaspace)에, 메서드 호출과 지역 변수는 Stack에 저장됩니다.",
      },
      {
        q: "PermGen과 Metaspace의 차이는?",
        a: "Java 7까지는 클래스 정보를 Heap의 고정 크기 영역인 PermGen에 두어 OutOfMemoryError: PermGen space가 자주 났습니다. Java 8부터는 네이티브 메모리를 쓰는 Metaspace로 바뀌어 필요에 따라 늘어납니다.",
      },
    ],
    related: ["Heap과 Stack", "Metaspace", "GC 기본 원리"],
  },
};
