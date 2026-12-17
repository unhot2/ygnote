import type { Article } from "../types";

/** Java 시작하기: 플랫폼 구성과 실행 원리 */
export const JAVA_BASICS_ARTICLES: Record<string, Article> = {
  "JDK·JRE·JVM 차이": {
    summary: "Java 프로그램을 실행해 주는 가상 컴퓨터인 JVM, 실행에 필요한 기본 부품을 묶은 JRE, 그리고 코드를 직접 작성하고 만드는 개발 도구 세트인 JDK의 차이다. 프로그램을 실행만 하려면 JRE로 충분하지만, 직접 개발하려면 JDK가 필요하다.",
    level: "기초",
    tags: ["JVM", "JDK", "JRE"],
    updated: "2026-12-10",
    analogy:
      "영상 감상에 비유하면 이해가 쉽다. JVM은 영상 파일을 해독해 화면에 띄워 주는 \"재생 엔진\", JRE는 재생 엔진에 코덱과 기본 재생 버튼까지 묶은 \"동영상 플레이어\", JDK는 거기에 촬영·자막·편집 기능까지 다 들어 있는 \"영상 제작 스튜디오\"다. 남이 만든 영상을 보기만 할 때는 플레이어(JRE)면 충분하지만, 직접 영상을 만들려면 제작 스튜디오(JDK)가 필요하다.",
    why: "Java를 처음 시작할 때 \"대체 뭘 설치해야 하지?\"에서 막히기 쉽다. 프로그램만 실행하는 서버에는 가벼운 JRE만 넣어도 되지만, 내 컴퓨터에서 코드를 작성해 실행 파일로 만들려면(빌드) 번역기(컴파일러)가 들어 있는 JDK를 설치해야 한다. 또 \"Java는 윈도우에서 짜도 리눅스에서 돌아간다\"는 말이 왜 가능한지도 이 세 가지의 관계에서 나온다.",
    flow: [
      { title: "JDK로 코드 작성 및 번역", desc: "개발자가 JDK 안에 들어 있는 번역기(javac)로 사람이 읽는 .java 파일을 컴퓨터가 처리하기 쉬운 중간 파일(.class)로 바꾼다." },
      { title: "JRE가 실행 환경 준비", desc: "프로그램이 돌아갈 때 꼭 필요한 기본 부품들(글자 처리, 날짜 계산 등 표준 라이브러리)과 JVM을 함께 묶어 실행할 준비를 한다." },
      { title: "JVM이 내 컴퓨터에 맞게 실행", desc: "JVM이 중간 파일(.class)을 읽어서 지금 사용 중인 컴퓨터(윈도우, 맥, 리눅스)가 알아듣는 실제 명령어로 바꿔 실행한다." },
      { title: "어느 컴퓨터에서나 같은 결과", desc: "운영체제(OS)마다 그 환경에 맞는 JVM만 설치되어 있으면, 똑같은 .class 파일을 그대로 가져와 실행할 수 있다." },
    ],
    flowNote:
      "크기로 비교하면 JDK 안에 JRE가 들어 있고, JRE 안에 JVM이 들어 있는 구조(JDK ⊃ JRE ⊃ JVM)다. 운영체제(OS)마다 다른 점은 각 환경에 맞는 JVM이 대신 맞춰 주기 때문에, 개발자는 코드를 한 번만 짜도 어디서나 똑같이 실행할 수 있다.",
    concepts: [
      { term: "JVM (Java Virtual Machine, 자바 가상 머신)", desc: "Java로 만든 중간 파일(.class)을 실제로 실행해 주는 가상의 컴퓨터다. 안 쓰는 메모리 정리와 속도 개선도 알아서 처리한다." },
      { term: "JRE (Java Runtime Environment, 자바 실행 환경)", desc: "JVM에 프로그램 실행 시 자주 쓰는 기본 기능(표준 라이브러리)을 더한 세트다. 이미 완성된 Java 프로그램을 실행만 할 때 필요하다." },
      { term: "JDK (Java Development Kit, 자바 개발 키트)", desc: "JRE에 개발자용 도구(코드를 번역하는 javac, 파일을 묶는 jar, 한 줄씩 시험해 보는 jshell 등)를 모두 넣은 패키지다. 개발과 빌드에는 JDK가 꼭 필요하다." },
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
      "Java 11부터는 JRE만 따로 내려받는 공식 설치 파일이 사라져서 보통 JDK를 설치한다. 다만 서버 배포용으로는 필요한 부품만 골라 가벼운 실행 환경을 만들거나(jlink), Eclipse Temurin처럼 JRE만 따로 묶어 주는 이미지를 골라 쓴다.",
      "실제 서비스 서버(Docker 이미지 등)에는 JRE만 넣으면 용량이 훨씬 줄고 불필요한 도구가 빠져 보안에도 유리하다. 다만 문제가 생겼을 때 내부 상태를 들여다보는 진단 도구(jcmd, jstack 등)도 함께 빠지므로, 장애를 어떻게 확인할지 미리 정해 두어야 한다.",
      "JDK는 Oracle JDK 외에도 무료 오픈소스 기반(OpenJDK)으로 만든 여러 배포판(Temurin, Amazon Corretto, Zulu 등)이 있다. 기능은 거의 같고 사용 허가 조건(라이선스)과 무료 지원 기간만 다르므로 팀 기준에 맞춰 고르면 된다.",
    ],
    qa: [
      {
        q: "JDK, JRE, JVM의 차이를 쉽게 설명해 주세요.",
        a: "JVM은 Java 프로그램을 실제로 돌려주는 가상 컴퓨터이고, JRE는 JVM에 실행에 꼭 필요한 기본 기능들을 묶어 둔 실행 환경입니다. JDK는 여기에 코드를 번역하고 만드는 개발 도구까지 모두 담은 개발자용 세트입니다. 즉, JDK 안에 JRE가 있고 그 안에 JVM이 들어 있습니다.",
      },
      {
        q: "Java가 운영체제(OS)에 상관없이 실행된다는 건 무슨 뜻인가요?",
        a: "보통 프로그램은 윈도우용, 맥용을 따로 만들어야 하지만, Java는 먼저 모든 JVM이 공통으로 읽는 중간 파일(.class)로 번역해 둡니다. 그리고 각 운영체제에 맞게 만들어진 JVM이 그 중간 파일을 대신 해석해 실행해 주기 때문에, 개발자가 만든 파일 하나를 어느 OS에서나 그대로 돌릴 수 있습니다.",
      },
    ],
    related: ["Java 코드 실행 과정", "JVM 전체 구조", "Java 버전과 LTS"],
  },

  "Java 코드 실행 과정": {
    summary: "내가 작성한 Java 코드는 먼저 번역기(javac)를 거쳐 중간 파일(.class)로 바뀌고, 실행할 때 JVM이 이 파일을 메모리에 불러온 뒤 한 줄씩 읽거나 자주 쓰는 부분만 빠르게 변환해 실행한다.",
    level: "기초",
    tags: ["JVM", "컴파일", "JIT"],
    updated: "2026-12-10",
    analogy:
      "해외 강연에 비유하면 이해가 쉽다. 먼저 번역가(javac)가 한국어 대본을 전 세계 통역사들이 공통으로 읽을 수 있는 \"국제 공용어 대본(바이트코드)\"으로 바꿔 둔다. 강연이 시작되면 현장 통역사(JVM)가 처음에는 한 문장씩 바로 통역(인터프리터)하다가, 여러 번 반복해서 나오는 단골 문장은 아예 통째로 외워서(JIT) 눈 깜짝할 새에 말해 준다.",
    why: "\"Java는 미리 다 번역하는 언어인가요, 실행하면서 한 줄씩 읽는 언어인가요?\", \"서버를 막 켰을 때는 왜 조금 느리다가 요청이 쌓이면 빨라지나요?(워밍업)\", \"내 컴퓨터에선 됐는데 서버에 올리니 클래스를 못 찾는다는 오류가 왜 뜨나요?\" 같은 실무에서 자주 부딪히는 궁금증과 에러가 모두 이 실행 순서에서 나온다.",
    flow: [
      { title: "중간 파일로 번역 (컴파일)", desc: "번역기(javac)가 Hello.java 파일에 문법 오류가 없는지 검사한 뒤, JVM이 읽을 수 있는 중간 명령어 파일(Hello.class)로 바꾼다." },
      { title: "파일 불러오기 (클래스 로딩)", desc: "java Hello를 실행하면 불러오기 담당(클래스 로더)이 필요한 .class 파일을 찾아 메모리(Metaspace라는 공간)에 올려 둔다." },
      { title: "안전 검사와 초기 값 채우기", desc: "불러온 파일이 위험하거나 망가지지 않았는지 검증하고, 프로그램 시작 전부터 준비돼 있어야 하는 공용 변수(static)에 초기 값을 넣는다." },
      { title: "한 줄씩 실행 + 자주 쓰는 코드 가속", desc: "처음에는 인터프리터가 명령어를 한 줄씩 해석해 실행하다가, 반복해서 많이 불리는 메서드는 JIT(실시간 최적화 도구)가 빠른 기계어로 바꿔 실행한다." },
    ],
    flowNote:
      "그래서 Java는 미리 중간 파일로 한 번 번역(컴파일)하고, 실행 중에는 한 줄씩 해석(인터프리트)하면서 필요한 부분만 빠르게 바꾸는(JIT) 하이브리드 언어다. 서버를 켠 직후에는 아직 자주 쓰는 코드가 파악되지 않아 살짝 느리다가, 요청을 받을수록 점점 빨라지는 워밍업(예열) 현상이 생긴다.",
    concepts: [
      { term: "바이트코드 (Bytecode)", desc: "사람이 쓴 Java 코드를 JVM이 이해하기 쉽게 바꾼 중간 단계 명령어(.class 파일)다. 특정 컴퓨터 CPU에 묶이지 않아 어느 JVM에서나 실행된다. javap -c 명령어로 직접 들여다볼 수도 있다." },
      { term: "클래스 로더 (Class Loader)", desc: "모든 파일을 처음부터 다 올리지 않고, 실제로 어떤 클래스를 처음 쓰는 순간에 찾아서 메모리에 올린다(지연 로딩). 상위 로더에게 먼저 찾아보라고 맡기는 방식으로 동작한다." },
      { term: "JIT 컴파일러 (Just-In-Time Compiler)", desc: "프로그램이 돌아가는 동안 자주 실행되는 핵심 코드(핫스팟)를 찾아내, 그 부분만 컴퓨터가 가장 빠르게 처리하는 기계어로 바꾸고 군더더기를 줄이는 가속기다." },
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
      "Java 11부터는 간단한 소스 파일 하나만 실행해 볼 때 javac로 미리 번역하지 않고 java Hello.java처럼 바로 실행할 수 있다. 내부에서 알아서 메모리 안에서 번역한 뒤 곧바로 돌려준다.",
      "실행 중 클래스를 못 찾는 오류는 크게 두 가지다. ClassNotFoundException은 실행 중 이름으로 클래스를 찾으려다 실패했을 때 나고, NoClassDefFoundError는 코드를 만들 때는 있었는데 막상 실행할 때 연결된 라이브러리 목록(클래스패스)에 없거나 초기화 중 에러가 났을 때 발생한다. 이런 오류가 나면 라이브러리 버전이 꼬였는지부터 의심해 봐야 한다.",
      "서버를 막 켠 직후 응답이 느린 워밍업 문제를 줄이려면, 처음엔 접속량(트래픽)을 천천히 늘리거나, 미리 테스트 요청을 몇 번 보내 예열해 두거나, Java 24부터 들어온 AOT 캐시(실행 전 미리 준비해 두는 실행 정보) 기능을 활용할 수 있다.",
    ],
    qa: [
      {
        q: "Java는 컴파일 언어인가요, 인터프리터 언어인가요?",
        a: "두 방식을 모두 섞어 씁니다. 먼저 javac로 소스코드를 바이트코드라는 중간 파일로 미리 번역(컴파일)해 두고, 실제 실행할 때는 JVM이 이를 한 줄씩 해석(인터프리트)하면서 자주 쓰이는 핵심 부분만 실시간으로 기계어로 바꿔(JIT) 속도를 높입니다.",
      },
      {
        q: "JIT 컴파일러가 그렇게 빠르다면 왜 처음부터 전부 기계어로 바꾸지 않나요?",
        a: "코드 전체를 처음부터 기계어로 다 바꾸면 프로그램이 켜지는 데 시간이 오래 걸리고, 실행해 보기 전에는 어떤 코드가 자주 쓰이는지 알기 어렵습니다. JIT는 실제 실행 모습을 보면서 정말 자주 쓰이는 코드만 골라 더 과감하게 최적화할 수 있어서, 오래 켜 두는 서버 환경에서 훨씬 유리합니다.",
      },
    ],
    related: ["JDK·JRE·JVM 차이", "JVM 전체 구조", "클래스 로더"],
  },

  "JVM 전체 구조": {
    summary: "JVM(자바 가상 머신)은 크게 세 부분으로 나뉜다. 코드 파일을 불러오는 '클래스 로더', 데이터를 보관하는 '메모리 영역(런타임 데이터 영역)', 그리고 코드를 돌리고 안 쓰는 메모리를 청소하는 '실행 엔진'이다.",
    level: "기초",
    tags: ["JVM", "구조"],
    updated: "2026-12-10",
    analogy:
      "식당 주방에 비유하면 이해하기 쉽다. '클래스 로더'는 오늘 만들 요리 레시피(.class 파일)를 꺼내 확인하는 매니저다. '메모리 영역'은 주방 안의 공간들로, 모든 요리사가 함께 쓰는 공용 냉장고(Heap)와 레시피 게시판(메서드 영역), 각 요리사 앞에 따로 놓인 개인 도마(Stack)로 나뉜다. '실행 엔진'은 레시피대로 실제로 요리하는 요리사이며, 그중 'GC(가비지 컬렉터)'는 다 쓴 그릇과 쓰레기를 알아서 치워 주는 설거지 담당이다.",
    why: "프로그램이 멈추면서 메모리 부족(OutOfMemoryError) 오류가 떴을 때, 뒤에 \"Java heap space\"가 붙었는지 \"Metaspace\"가 붙었는지에 따라 원인이 완전히 다르다. 또 함수가 끝없이 자기 자신을 부르다 터지는 StackOverflowError는 또 다른 공간의 문제다. JVM 내부의 어느 방에서 무슨 일이 벌어지는지 지도처럼 알고 있어야 에러 로그를 읽고 설정을 맞출 수 있다.",
    flow: [
      { title: "클래스 로더가 파일 준비", desc: "프로그램에 필요한 .class 파일을 찾아 불러오고, 문제가 없는지 검증한 뒤 바로 쓸 수 있게 초기화한다." },
      { title: "공용 게시판에 설계도 보관 (메서드 영역)", desc: "클래스의 구조, 메서드 코드, 공용 변수(static)를 Metaspace라는 공간에 보관한다. 모든 작업 흐름(스레드)이 함께 본다." },
      { title: "공용 창고(Heap)와 개인 작업대(Stack)", desc: "new로 만든 객체는 모두가 공유하는 큰 창고(Heap)에 두고, 함수 호출 기록과 임시 변수는 각 스레드마다 따로 갖는 작업대(Stack)와 현재 위치 기록지(PC 레지스터)에 둔다." },
      { title: "실행 엔진이 돌리고 청소하기", desc: "인터프리터와 JIT가 바이트코드를 실제로 실행하고, GC(가비지 컬렉터, 자동 메모리 청소기)가 Heap 창고에서 더 이상 쓰지 않는 객체를 회수한다." },
    ],
    flowNote:
      "핵심은 '함께 쓰느냐, 따로 쓰느냐'다. 모든 스레드가 공유하는 영역(Heap, 메서드 영역)과 스레드마다 따로 갖는 영역(Stack, PC 레지스터, 네이티브 메서드 스택)을 구분해 두면, 여러 작업이 동시에 돌 때 값이 꼬이는 문제나 메모리 오류 원인을 훨씬 쉽게 읽을 수 있다.",
    concepts: [
      { term: "런타임 데이터 영역 (JVM 메모리)", desc: "실행 중 데이터를 담는 공간이다. 다 같이 쓰는 'Heap'과 '메서드 영역(Metaspace)'이 있고, 각 스레드마다 따로 갖는 'JVM Stack', 'PC 레지스터(어느 줄 실행 중인지 기억)', '네이티브 메서드 스택'이 있다." },
      { term: "실행 엔진 (Execution Engine)", desc: "메모리에 올라온 바이트코드를 실제 동작으로 바꾸는 부분이다. 한 줄씩 읽는 인터프리터, 자주 쓰는 코드를 빠르게 바꾸는 JIT 컴파일러, 안 쓰는 객체를 치우는 가비지 컬렉터(GC)로 구성된다." },
      { term: "JNI (Java Native Interface)", desc: "Java 코드 안에서 C/C++ 등 다른 언어로 만든 빠른 기능(네이티브 라이브러리)을 호출해야 할 때 연결해 주는 통로다. Java 22부터는 더 안전한 FFM API(외부 함수·메모리를 연결하는 최신 표준 도구)를 쓴다." },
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
      "도커(Docker) 같은 컨테이너 환경에서는 JVM이 컨테이너에 정해진 메모리 한도를 스스로 알아차린다. 그래서 메모리 크기를 고정 숫자로 못 박기(-Xmx512m)보다 \"전체 메모리의 75%만 쓰라\"(-XX:MaxRAMPercentage=75)처럼 비율로 주면, 사양이 다른 여러 서버에서도 이미지 하나로 유연하게 맞출 수 있다.",
      "Java 8부터는 예전에 쓰던 고정 크기 공간(PermGen)이 사라지고, 운영체제(OS)의 일반 메모리를 탄력적으로 쓰는 Metaspace로 바뀌었다. 기본 상한선이 없기 때문에 실행 중에 클래스를 동적으로 엄청나게 많이 만들어 내는 앱이라면 최대 크기(MaxMetaspaceSize)를 정해 안전장치를 걸어 둔다.",
      "서버에서 메모리 부족(OOM, OutOfMemoryError)으로 프로그램이 죽었을 때 왜 죽었는지 나중에라도 추적하려면, 실행 옵션에 -XX:+HeapDumpOnOutOfMemoryError를 미리 넣어 두는 것이 좋다. 이 옵션이 있으면 문제가 터진 순간의 메모리 상태 파일(힙 덤프)을 자동으로 저장해 준다.",
    ],
    qa: [
      {
        q: "JVM 메모리 구조는 어떻게 나뉘어 있나요?",
        a: "크게 모든 스레드가 함께 쓰는 공간과 스레드마다 따로 갖는 공간으로 나뉩니다. 함께 쓰는 공간에는 new로 만든 객체가 사는 Heap과 클래스 설계도·static 변수가 들어 있는 메서드 영역(Metaspace)이 있습니다. 스레드마다 따로 갖는 공간에는 함수 호출 기록과 지역 변수가 쌓이는 JVM Stack, 현재 실행 위치를 기억하는 PC 레지스터, 네이티브 메서드 스택이 있습니다.",
      },
      {
        q: "예전 PermGen과 지금의 Metaspace는 무엇이 다른가요?",
        a: "Java 7까지는 클래스 설계도 정보를 Heap 안의 고정 크기 공간인 PermGen에 두었기 때문에, 클래스가 많아지면 공간이 금방 차서 OutOfMemoryError: PermGen space가 자주 났습니다. Java 8부터는 운영체제의 일반 메모리를 필요할 때 늘려 쓰는 Metaspace로 바뀌어 공간 부족으로 멈추는 일이 크게 줄었습니다.",
      },
    ],
    related: ["Heap과 Stack", "Metaspace", "GC 기본 원리"],
  },
};
