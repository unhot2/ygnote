import type { Article } from "../types";

/** Java 탭: JVM 메모리, GC, 튜닝 */
export const JAVA_JVM_ARTICLES: Record<string, Article> = {
  "Metaspace": {
    summary: "Metaspace는 클래스의 구조 정보(메서드, 필드, 상수 풀 등 메타데이터)를 저장하는 영역으로, Java 8부터 Heap 밖의 네이티브 메모리에 있다. 예전 PermGen을 대체했다.",
    level: "중급",
    tags: ["JVM", "메모리"],
    updated: "2026-12-10",
    analogy:
      "Heap이 물건(객체)을 두는 창고라면, Metaspace는 물건의 설계도(클래스 정보)를 보관하는 서류 캐비닛이다. 설계도가 한 장이면 같은 물건을 몇 개 만들든 캐비닛 공간은 그대로다. 하지만 설계도를 계속 새로 찍어 내면(동적 클래스 생성) 캐비닛이 넘친다.",
    why: "OutOfMemoryError: Metaspace는 Heap이 넉넉해도 발생한다. 프록시나 람다, 스크립트 엔진이 클래스를 계속 만들거나, 재배포할 때 클래스 로더가 해제되지 않으면 생긴다. 컨테이너 메모리 계산에서도 Heap 외 영역으로 포함해야 한다.",
    flow: [
      { title: "클래스 로딩", desc: "클래스 로더가 .class를 읽으면 그 구조 정보가 Metaspace에 저장된다." },
      { title: "네이티브 메모리 사용", desc: "Metaspace는 OS 메모리에서 필요한 만큼 늘어난다. 기본 상한이 없다." },
      { title: "GC 대상", desc: "클래스를 로딩한 클래스 로더가 더 이상 참조되지 않으면, 그 로더의 클래스 메타데이터가 함께 회수된다." },
      { title: "상한 초과", desc: "-XX:MaxMetaspaceSize를 넘으면 OutOfMemoryError: Metaspace." },
    ],
    flowNote:
      "PermGen(Java 7까지)은 Heap 안에 고정 크기로 있어 자주 넘쳤다. Metaspace로 바뀌면서 자동으로 늘어나지만, 상한이 없으면 누수가 있을 때 서버 메모리 전체를 먹을 수 있다.",
    concepts: [
      { term: "클래스 메타데이터", desc: "클래스 이름, 메서드 바이트코드, 필드 정보, 상수 풀 등." },
      { term: "PermGen", desc: "Java 7까지의 클래스 정보 영역. Heap의 일부로 크기가 고정돼 있었다." },
      { term: "MaxMetaspaceSize", desc: "Metaspace 상한. 설정하지 않으면 사실상 무제한." },
      { term: "클래스 로더 누수", desc: "재배포한 웹 애플리케이션의 클래스 로더가 어딘가에서 참조되어 회수되지 않는 현상." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# Metaspace 사용량 보기
$ jcmd <pid> VM.metaspace | head -20
Total Usage - 1324 loaders, 21987 classes (1103 shared):
  Non-Class: ... 118.40 MB committed
      Class: ...  15.20 MB committed

$ jstat -gc <pid> 1000          # MC(Metaspace Capacity), MU(Metaspace Used) 열 확인

# 운영 권장: 상한을 두어 누수가 서버 전체를 잠식하지 않게
$ java -XX:MaxMetaspaceSize=256m -jar app.jar

# 로딩되는 클래스 수가 계속 늘어나는지 확인
$ jcmd <pid> VM.classloader_stats`,
      },
    ],
    points: [
      "Spring Boot 애플리케이션의 Metaspace는 보통 100~200MB 정도다. 계속 증가한다면 동적 클래스 생성(프록시, Groovy, 리플렉션 남용)을 의심한다.",
      "컨테이너 메모리 = Heap + Metaspace + 스레드 스택 + 코드 캐시 + 다이렉트 버퍼. Heap만 보고 메모리 제한을 정하면 컨테이너가 OOMKilled된다.",
      "MaxMetaspaceSize를 설정해 누수가 있을 때 서버 전체가 아니라 JVM 오류로 드러나게 하는 것이 낫다.",
    ],
    qa: [
      {
        q: "PermGen과 Metaspace의 차이는?",
        a: "PermGen은 Java 7까지 Heap 안에 고정 크기로 있던 클래스 메타데이터 영역으로 OutOfMemoryError가 잦았습니다. Java 8부터는 네이티브 메모리의 Metaspace로 옮겨져 필요에 따라 자동으로 늘어나며, 문자열 상수 풀과 static 변수는 Heap으로 이동했습니다.",
      },
    ],
    related: ["JVM 전체 구조", "클래스 로더", "Heap과 Stack", "주요 JVM 옵션"],
  },

  "클래스 로더": {
    summary: "클래스 로더는 .class 파일을 찾아 JVM 메모리에 올리는 컴포넌트다. 부모에게 먼저 맡기는 위임 모델로 동작해 핵심 클래스가 바꿔치기되지 않게 하고, 클래스는 처음 쓰일 때 로딩된다.",
    level: "중급",
    tags: ["JVM", "클래스"],
    updated: "2026-12-10",
    analogy:
      "회사의 결재 라인이다. 신입(애플리케이션 로더)은 서류(클래스)를 받으면 먼저 팀장(플랫폼 로더)에게, 팀장은 사장(부트스트랩 로더)에게 \"이거 처리하실 건가요?\"라고 올린다. 위에서 처리할 수 없을 때만 아래에서 직접 처리한다. 그래서 누군가 가짜 \"java.lang.String\"을 들고 와도 사장이 가진 진짜가 쓰인다.",
    why: "ClassNotFoundException, ClassCastException(같은 이름인데 다른 로더가 로딩), 개발 도구의 핫 리로드, Spring Boot fat jar 실행 방식이 모두 클래스 로더로 설명된다. static 초기화가 언제 실행되는지도 여기에 달려 있다.",
    flow: [
      { title: "로딩", desc: "클래스가 처음 필요할 때 로더가 .class 바이트를 찾아 읽는다." },
      { title: "링킹", desc: "검증(바이트코드가 안전한가), 준비(static 필드 기본값), 해석(심볼 참조를 실제 주소로)." },
      { title: "초기화", desc: "static 필드에 값을 대입하고 static 블록을 실행한다. 한 번만, 스레드 안전하게." },
      { title: "사용·언로드", desc: "로딩한 클래스 로더가 회수되면 클래스도 함께 언로드된다." },
    ],
    flowNote:
      "초기화는 클래스가 처음 \"능동적으로\" 쓰일 때(new, static 메서드 호출, static 필드 접근) 일어난다. 이 성질을 이용한 것이 지연 초기화 홀더(Holder) 싱글톤 패턴이다.",
    concepts: [
      { term: "Bootstrap ClassLoader", desc: "JVM 내장. java.base 같은 핵심 모듈(java.lang.String 등)을 로딩한다." },
      { term: "Platform ClassLoader", desc: "Java 9+. 그 밖의 JDK 모듈을 로딩한다(예전 Extension 로더)." },
      { term: "Application ClassLoader", desc: "클래스패스의 애플리케이션 클래스와 라이브러리를 로딩한다." },
      { term: "부모 위임 모델", desc: "로딩 요청을 먼저 부모에게 위임하고, 부모가 못 찾을 때만 자신이 로딩한다." },
      { term: "클래스의 정체성", desc: "JVM에서 클래스는 \"이름 + 로딩한 로더\"로 구분된다. 같은 이름도 로더가 다르면 다른 클래스다." },
    ],
    code: [
      {
        file: "ClassLoaderDemo.java",
        lang: "Java 21",
        code: `System.out.println(String.class.getClassLoader());          // null (Bootstrap은 null로 표시)
System.out.println(java.sql.Driver.class.getClassLoader());  // PlatformClassLoader
System.out.println(MyApp.class.getClassLoader());            // AppClassLoader

// 초기화 시점 확인
class Config {
    static { System.out.println("Config 초기화"); }
    static final String NAME = "yg";         // 컴파일 상수: 참조해도 초기화 안 됨
    static String loadedAt = Instant.now().toString();
}
System.out.println(Config.NAME);             // yg  (초기화 메시지 없음)
System.out.println(Config.loadedAt);         // Config 초기화 → 시각 출력

// 지연 초기화 홀더 패턴: 처음 getInstance() 호출 때 한 번, 스레드 안전하게 생성
public class Registry {
    private Registry() {}
    private static class Holder { static final Registry INSTANCE = new Registry(); }
    public static Registry getInstance() { return Holder.INSTANCE; }
}

// 클래스 로딩 로그
// $ java -Xlog:class+load:file=classload.log -jar app.jar`,
      },
    ],
    points: [
      "Spring Boot fat jar는 자체 LaunchedClassLoader로 BOOT-INF/lib 안의 jar를 로딩한다. 그래서 java -jar 하나로 실행된다.",
      "개발 중 DevTools 재시작 시 \"같은 클래스인데 ClassCastException\"이 나면, 서로 다른 클래스 로더가 로딩한 클래스일 가능성이 크다.",
      "애플리케이션 시작이 느리면 -Xlog:class+load로 로딩되는 클래스 수를 확인하고, AppCDS(클래스 데이터 공유)로 시작 시간을 줄일 수 있다.",
    ],
    qa: [
      {
        q: "클래스 로더의 부모 위임 모델이란?",
        a: "클래스 로딩 요청을 받으면 먼저 부모 로더에게 위임하고, 최상위 Bootstrap 로더까지 올라간 뒤 부모가 찾지 못할 때만 자신이 로딩하는 방식입니다. 핵심 클래스가 사용자 클래스로 대체되는 것을 막고, 같은 클래스가 중복 로딩되지 않게 합니다.",
      },
      {
        q: "클래스는 언제 로딩되나요?",
        a: "JVM 시작 시 전부 로딩되지 않고, 클래스가 처음 참조될 때 동적으로 로딩됩니다. 초기화(static 블록 실행)는 인스턴스 생성, static 메서드 호출, static 필드 접근처럼 처음 능동적으로 사용될 때 한 번 일어납니다.",
      },
    ],
    related: ["JVM 전체 구조", "Metaspace", "클래스패스와 모듈", "실행 엔진과 JIT"],
  },

  "실행 엔진과 JIT": {
    summary: "JVM 실행 엔진은 바이트코드를 처음엔 인터프리터로 한 줄씩 실행하다가, 자주 실행되는 코드(핫스팟)를 JIT 컴파일러가 기계어로 번역해 빠르게 실행한다. 그래서 Java는 시간이 지날수록 빨라진다(워밍업).",
    level: "심화",
    tags: ["JVM", "성능"],
    updated: "2026-12-10",
    analogy:
      "외국어 회의에서 처음엔 통역사가 문장마다 통역(인터프리터)한다. 그런데 같은 표현이 수백 번 나오면 아예 번역 카드(기계어)를 만들어 두고 바로 읽는다(JIT). 회의가 길어질수록 진행이 빨라진다.",
    why: "배포 직후 몇 분간 응답이 느린 현상(콜드 스타트), 마이크로 벤치마크 결과가 이상한 이유, 서버리스에서 Java가 불리한 이유가 모두 JIT 워밍업과 관련 있다. GraalVM 네이티브 이미지, CDS, CRaC 같은 기술이 왜 나왔는지도 이해할 수 있다.",
    flow: [
      { title: "인터프리터", desc: "바이트코드를 하나씩 해석해 실행한다. 시작은 빠르지만 실행은 느리다." },
      { title: "프로파일링", desc: "메서드 호출 횟수, 반복 횟수, 분기 방향, 실제 타입을 센다." },
      { title: "C1 컴파일", desc: "어느 정도 자주 쓰이면 C1(클라이언트 컴파일러)이 빠르게 기본 최적화를 한 기계어를 만든다." },
      { title: "C2 컴파일", desc: "아주 자주 쓰이면 C2가 인라이닝, 탈출 분석, 루프 최적화 등 공격적인 최적화를 한다." },
      { title: "역최적화", desc: "최적화 가정(이 자리엔 항상 ArrayList만 온다)이 깨지면 다시 인터프리터로 돌아간다." },
    ],
    flowNote:
      "이 단계적 방식을 계층형 컴파일(Tiered Compilation)이라고 하며 기본으로 켜져 있다. 컴파일된 기계어는 Code Cache라는 네이티브 메모리 영역에 저장된다.",
    concepts: [
      { term: "JIT(Just-In-Time)", desc: "실행 중에 자주 쓰이는 바이트코드를 기계어로 컴파일하는 것." },
      { term: "인라이닝", desc: "작은 메서드 호출을 호출한 쪽 코드에 펼쳐 넣어 호출 비용을 없애는 최적화. 다른 최적화의 출발점이다." },
      { term: "탈출 분석", desc: "객체가 메서드 밖으로 나가지 않으면 Heap 대신 스택이나 레지스터에 두어 GC 부담을 줄인다." },
      { term: "워밍업", desc: "JIT 최적화가 충분히 끝나기 전의 느린 구간." },
      { term: "AOT / 네이티브 이미지", desc: "실행 전에 미리 기계어로 컴파일하는 방식(GraalVM). 시작이 빠르고 메모리가 적지만 최고 성능과 유연성은 JIT가 유리할 수 있다." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# 어떤 메서드가 JIT 컴파일되는지 보기
$ java -XX:+PrintCompilation -jar app.jar | head
    112   35       3       java.lang.String::hashCode (60 bytes)
    118   41       4       java.lang.String::equals (56 bytes)
#  시각  ID    단계(3=C1, 4=C2)  메서드

# Code Cache가 가득 차면 JIT가 멈춰 성능이 갑자기 떨어진다
$ jcmd <pid> Compiler.codecache
CodeCache: size=245760Kb used=61234Kb max_used=61500Kb free=184526Kb

# 시작 시간 단축: AppCDS (클래스 데이터를 미리 덤프해 재사용)
$ java -XX:ArchiveClassesAtExit=app.jsa -jar app.jar   # 1회 실행 후 종료
$ java -XX:SharedArchiveFile=app.jsa -jar app.jar      # 다음부터 빠르게 시작`,
      },
      {
        file: "BenchmarkPitfall.java",
        lang: "Java 21",
        code: `// ❌ 직접 만든 마이크로 벤치마크: 워밍업·죽은 코드 제거 때문에 결과를 믿을 수 없다
long start = System.nanoTime();
for (int i = 0; i < 1000; i++) compute(i);          // 결과를 안 쓰면 JIT가 통째로 지울 수도
System.out.println(System.nanoTime() - start);

// ✅ JMH 사용
@BenchmarkMode(Mode.AverageTime)
@Warmup(iterations = 5) @Measurement(iterations = 5)
public class MyBench {
    @Benchmark public int compute() { return Calculator.run(42); }  // 반환값으로 제거 방지
}`,
      },
    ],
    points: [
      "배포 직후 트래픽을 한꺼번에 받으면 워밍업 전이라 응답이 느리다. 점진적 트래픽 전환이나 워밍업 요청을 고려한다.",
      "성능 측정은 JMH로 하고, 운영 성능은 충분히 워밍업된 뒤의 지표로 판단한다.",
      "작고 단순한 메서드가 인라이닝되기 쉽다. \"메서드 호출 비용\" 때문에 코드를 길게 합칠 필요는 없다.",
      "빠른 시작이 중요한 서버리스나 CLI는 GraalVM 네이티브 이미지나 CDS, Spring Boot의 AOT 처리를 검토한다.",
    ],
    qa: [
      {
        q: "JIT 컴파일러란?",
        a: "실행 중에 자주 호출되는 바이트코드를 감지해 기계어로 컴파일하고 캐시해 두는 컴파일러입니다. 처음에는 인터프리터로 실행하다가 C1, C2 단계로 점점 더 최적화된 코드를 만들기 때문에 Java 애플리케이션은 실행 시간이 지날수록 빨라집니다.",
      },
    ],
    related: ["JVM 전체 구조", "Java 코드 실행 과정", "주요 JVM 옵션", "클래스 로더"],
  },

  "G1과 ZGC": {
    summary: "G1은 Heap을 여러 영역(Region)으로 나눠 쓰레기가 많은 곳부터 치우며 목표 멈춤 시간을 맞추는 기본 GC이고, ZGC는 거의 모든 작업을 애플리케이션과 동시에 수행해 멈춤을 1ms 안팎으로 줄인 저지연 GC다.",
    level: "심화",
    tags: ["JVM", "GC", "성능"],
    updated: "2026-12-10",
    analogy:
      "G1은 큰 건물을 구역별로 나눠, 쓰레기가 가장 많은 구역부터 잠깐 문을 닫고 청소하는 방식이다. 정해진 시간 안에 끝낼 만큼만 청소한다. ZGC는 사람들이 일하는 동안 청소부가 옆에서 조용히 계속 치우는 방식이라, 문을 닫는 시간이 거의 없다.",
    why: "API 응답 시간 p99가 가끔 튀거나, 큰 Heap(수십 GB)에서 GC 멈춤이 수백 ms씩 나는 문제는 GC 선택으로 해결되기도 한다. 어떤 GC가 어떤 상황에 맞는지 알아야 튜닝 방향을 잡을 수 있다.",
    flow: [
      { title: "G1: 영역 분할", desc: "Heap을 1~32MB 크기의 Region 수천 개로 나누고, 각 Region에 Eden, Survivor, Old 역할을 동적으로 준다." },
      { title: "G1: Young GC", desc: "Eden과 Survivor Region의 살아 있는 객체를 다른 Region으로 복사(Evacuation)한다. 멈춤이 발생한다." },
      { title: "G1: Mixed GC", desc: "동시 마킹으로 Old Region의 쓰레기 비율을 파악한 뒤, 쓰레기가 많은 Old Region을 Young과 함께 회수한다(Garbage First)." },
      { title: "ZGC: 동시 처리", desc: "마킹, 이동(재배치), 참조 갱신을 애플리케이션 스레드와 동시에 한다. 컬러 포인터와 로드 배리어로 이동 중인 객체를 안전하게 찾는다." },
    ],
    flowNote:
      "Java 21에서 세대별(Generational) ZGC가 추가됐고, Java 23부터 ZGC는 세대별 모드가 기본이 됐다. 세대별 ZGC는 젊은 객체를 자주 회수해 처리량이 크게 좋아졌다.",
    concepts: [
      { term: "Region", desc: "G1이 Heap을 나눈 단위. 역할이 고정되지 않아 유연하게 쓰인다." },
      { term: "MaxGCPauseMillis", desc: "G1의 목표 멈춤 시간(기본 200ms). 보장이 아니라 목표다." },
      { term: "Humongous 객체", desc: "Region 크기의 절반을 넘는 큰 객체. 별도로 할당돼 단편화와 Full GC의 원인이 될 수 있다." },
      { term: "로드 배리어", desc: "ZGC가 객체 참조를 읽을 때 끼워 넣는 작은 코드. 이동 중인 객체의 새 주소를 찾게 해 준다." },
      { term: "처리량 vs 지연", desc: "Parallel GC는 처리량(배치), G1은 균형, ZGC는 낮은 지연(실시간 API)에 강하다." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# 기본(G1). 목표 멈춤 시간만 조정하는 경우가 많다
$ java -XX:MaxGCPauseMillis=100 -Xmx4g -jar app.jar

# ZGC (Java 21이면 세대별 옵션 추가, 23+는 기본이 세대별)
$ java -XX:+UseZGC -XX:+ZGenerational -Xmx16g -jar app.jar   # Java 21
$ java -XX:+UseZGC -Xmx16g -jar app.jar                      # Java 23+

# 어떤 GC를 쓰고 있는지 확인
$ java -Xlog:gc -version
[0.005s][info][gc] Using G1

# GC 비교 로그 (같은 부하에서 멈춤 시간)
# G1 : Pause Young (Normal) 512M->120M(4096M) 18.432ms
# ZGC: Pause Mark Start 0.012ms / Pause Mark End 0.025ms / Pause Relocate Start 0.009ms`,
      },
    ],
    points: [
      "대부분의 Spring Boot 서비스는 기본값 G1과 적절한 Heap 크기만으로 충분하다. GC 옵션을 많이 만지기 전에 메모리 할당 패턴(불필요한 객체 생성)을 먼저 본다.",
      "Heap이 크고(8GB 이상) p99 지연이 중요한 서비스는 ZGC를 검토한다. 대신 CPU를 조금 더 쓰고 처리량이 약간 줄 수 있다.",
      "배치처럼 처리량이 중요하고 멈춤이 상관없으면 Parallel GC가 유리할 수 있다.",
      "G1에서 Humongous 할당이 잦으면 큰 배열·버퍼 생성을 줄이거나 -XX:G1HeapRegionSize를 키운다.",
    ],
    qa: [
      {
        q: "G1 GC의 동작 방식은?",
        a: "Heap을 동일한 크기의 Region으로 나누고 각 Region에 Eden, Survivor, Old 역할을 동적으로 부여합니다. Young GC로 살아 있는 객체를 다른 Region으로 복사하고, 동시 마킹으로 Old Region별 쓰레기 비율을 계산해 쓰레기가 가장 많은 Region부터 회수하는 Mixed GC를 수행하며, 목표 멈춤 시간 안에 끝낼 만큼만 처리합니다.",
      },
      {
        q: "ZGC가 멈춤 시간이 짧은 이유는?",
        a: "마킹뿐 아니라 객체 이동과 참조 갱신까지 애플리케이션 스레드와 동시에 수행하기 때문입니다. 컬러 포인터와 로드 배리어로 이동 중인 객체에 접근해도 새 위치를 찾을 수 있어, 멈춤은 루트 스캔 같은 짧은 단계뿐이며 Heap 크기와 거의 무관합니다.",
      },
    ],
    related: ["GC 기본 원리", "GC 로그 읽기", "주요 JVM 옵션", "Java 21 주요 기능"],
  },

  "GC 로그 읽기": {
    summary: "GC 로그는 GC가 언제, 왜, 얼마나 멈췄고, 메모리가 얼마나 회수됐는지 기록한다. -Xlog:gc*로 켜고, 멈춤 시간과 GC 후 남은 메모리 추이를 보면 누수와 튜닝 포인트를 찾을 수 있다.",
    level: "중급",
    tags: ["JVM", "GC", "운영"],
    updated: "2026-12-10",
    analogy:
      "청소 일지다. \"몇 시에, 어느 구역을, 몇 분 동안 문 닫고 청소했고, 쓰레기 몇 kg을 버렸는지\" 적혀 있다. 청소 후에도 남는 짐이 날마다 늘어난다면 누군가 버리지 않고 쌓아 두고 있다는 뜻이다.",
    why: "\"서버가 가끔 느려요\"의 원인이 GC인지 아닌지는 GC 로그를 보면 바로 안다. 운영 서버에는 항상 GC 로그를 켜 두어야 장애가 났을 때 거슬러 올라가 확인할 수 있다. 오버헤드는 매우 작다.",
    flow: [
      { title: "로그 켜기", desc: "-Xlog:gc*:file=gc.log:time,uptime,level,tags:filecount=10,filesize=20m 처럼 파일 회전과 함께 켠다." },
      { title: "멈춤 확인", desc: "Pause Young, Pause Remark, Pause Full 줄의 마지막 ms 값이 멈춘 시간이다." },
      { title: "메모리 추이", desc: "512M->120M(4096M)은 GC 전 → GC 후(전체 Heap 크기). GC 후 값이 계속 오르면 누수 신호다." },
      { title: "원인 확인", desc: "괄호 안 원인(G1 Evacuation Pause, Allocation Failure, Metadata GC Threshold, System.gc())을 본다." },
    ],
    flowNote:
      "가장 위험한 신호는 Pause Full이다. G1에서 Full GC가 난다는 건 동시 회수가 할당 속도를 따라가지 못했다는 뜻으로, Heap 부족, 누수, Humongous 객체를 의심한다.",
    concepts: [
      { term: "Pause Young", desc: "Young 영역 회수. 보통 수~수십 ms." },
      { term: "Concurrent Mark", desc: "애플리케이션과 동시에 진행되는 마킹. 멈춤이 아니다." },
      { term: "Pause Full", desc: "전체 Heap을 멈추고 정리. 수백 ms~수 초. 자주 나면 문제다." },
      { term: "To-space exhausted", desc: "G1이 객체를 옮길 빈 Region이 없음. Heap 부족 신호." },
      { term: "GC 분석 도구", desc: "GCeasy, GCViewer 같은 도구에 로그를 올리면 그래프로 보여 준다." },
    ],
    code: [
      {
        file: "gc.log",
        lang: "Log",
        code: `# 실행 옵션
# java -Xlog:gc*:file=/logs/gc.log:time,uptime:filecount=10,filesize=20m -jar app.jar

[2026-12-10T10:00:01.123+0900][12.345s] GC(41) Pause Young (Normal) (G1 Evacuation Pause) 1024M->210M(4096M) 15.234ms
#                                         ↑번호  ↑종류              ↑원인                  ↑전→후(전체)       ↑멈춤
[2026-12-10T10:00:31.456+0900][42.678s] GC(42) Pause Young (Concurrent Start) (G1 Humongous Allocation) 1300M->260M(4096M) 21.871ms
[2026-12-10T10:00:31.500+0900][42.722s] GC(43) Concurrent Mark Cycle 410.112ms         ← 동시 진행, 멈춤 아님
[2026-12-10T10:00:31.920+0900][43.142s] GC(43) Pause Remark 300M->290M(4096M) 4.010ms
[2026-12-10T10:05:12.001+0900][323.2s]  GC(98) Pause Full (G1 Compaction Pause) 4090M->3950M(4096M) 2840.552ms
#   ⚠️ Full GC 2.8초 + GC 후에도 3950M → 살아 있는 객체가 Heap을 거의 다 차지: 누수 또는 Heap 부족

# 추세 확인: GC 후 사용량(→ 뒤 값)이 시간이 지날수록 계속 오르면 누수
# 210M → 260M → 290M → ... → 3950M`,
      },
    ],
    points: [
      "운영 JVM에는 GC 로그를 항상 켜 두고 파일 회전을 설정한다. 문제가 생긴 뒤에 켜면 늦다.",
      "평균 멈춤보다 최대 멈춤과 빈도를 본다. 사용자는 p99 지연으로 느낀다.",
      "GC 후 사용량이 계속 오르면 힙 덤프를 떠서 무엇이 남아 있는지 확인한다.",
      "Prometheus + Micrometer로 jvm_gc_pause_seconds 지표를 대시보드에 올려 두면 로그를 열지 않고도 이상을 알 수 있다.",
    ],
    qa: [
      {
        q: "GC 로그에서 무엇을 확인하나요?",
        a: "멈춤 시간과 빈도, GC 전후 Heap 사용량, GC 원인을 봅니다. 특히 Full GC 발생 여부와 GC 후에도 남는 메모리가 시간이 지남에 따라 계속 증가하는지를 확인해 Heap 부족이나 메모리 누수를 판단합니다.",
      },
    ],
    related: ["GC 기본 원리", "G1과 ZGC", "메모리 누수 진단", "주요 JVM 옵션"],
  },

  "메모리 누수 진단": {
    summary: "Java의 메모리 누수는 더 이상 필요 없는 객체를 누군가 계속 참조해 GC가 회수하지 못하는 상황이다. GC 후 메모리 추이로 의심하고, 힙 덤프를 떠서 무엇이 메모리를 붙잡고 있는지 찾는다.",
    level: "심화",
    tags: ["JVM", "메모리", "장애 대응"],
    updated: "2026-12-10",
    analogy:
      "사무실 책상에 다 쓴 서류를 버리지 않고 \"혹시 몰라\" 쌓아 두는 직원이다. 청소부(GC)는 책상 위에 있는 건 쓰는 것이라고 보고 건드리지 않는다. 결국 책상이 무너진다(OutOfMemoryError). 누구 책상인지, 무슨 서류인지 찾는 것이 진단이다.",
    why: "누수는 배포 후 며칠에 걸쳐 서서히 메모리가 차다가 GC가 점점 잦아지고, 결국 OOM으로 서버가 죽는 형태로 나타난다. 재시작하면 잠시 괜찮아져 원인을 놓치기 쉽다. 진단 순서를 알면 몇 시간 안에 원인을 찾을 수 있다.",
    flow: [
      { title: "증상 확인", desc: "모니터링에서 GC 후 Heap 사용량(바닥선)이 계속 올라가는지 본다. 톱니 모양의 바닥이 계단처럼 오른다." },
      { title: "힙 덤프 수집", desc: "jcmd <pid> GC.heap_dump로 덤프를 뜨거나, -XX:+HeapDumpOnOutOfMemoryError로 OOM 순간 자동 수집." },
      { title: "분석", desc: "Eclipse MAT로 열어 Leak Suspects 보고서와 Dominator Tree에서 가장 많은 메모리를 붙잡은 객체를 찾는다." },
      { title: "참조 경로", desc: "Path to GC Roots로 그 객체를 누가 참조하는지 따라가 코드 위치를 찾는다." },
      { title: "수정·검증", desc: "참조를 끊는 코드로 고치고, 같은 부하에서 바닥선이 평평해지는지 확인한다." },
    ],
    flowNote:
      "덤프 두 개를 시간차를 두고 떠서 비교하면, 계속 늘어나는 객체 종류가 바로 보인다. 단 힙 덤프는 수 초~수십 초 JVM을 멈추고 Heap 크기만큼 디스크를 쓰므로, 트래픽을 뺀 인스턴스에서 뜨는 것이 안전하다.",
    concepts: [
      { term: "Shallow / Retained Size", desc: "객체 자신의 크기 / 그 객체가 사라지면 함께 회수될 전체 크기. 누수 분석은 Retained로 본다." },
      { term: "Dominator Tree", desc: "어떤 객체가 다른 객체들을 \"지배\"(유일한 참조 경로)하는지 보여 주는 트리." },
      { term: "흔한 누수 원인", desc: "static 컬렉션·캐시, 해제 안 한 리스너, ThreadLocal 미정리, 닫지 않은 자원, 무제한 큐." },
      { term: "OOM 종류", desc: "Java heap space, Metaspace, GC overhead limit exceeded, Direct buffer memory, unable to create native thread." },
    ],
    code: [
      {
        file: "LeakExamples.java",
        lang: "Java 21",
        code: `// ❌ 1) 만료 없는 static 캐시
private static final Map<String, Report> CACHE = new HashMap<>();
Report get(String key) { return CACHE.computeIfAbsent(key, this::build); }   // 키가 무한히 늘어남
// ✅ 크기·시간 제한 캐시
private final Cache<String, Report> cache = Caffeine.newBuilder()
    .maximumSize(10_000).expireAfterWrite(Duration.ofMinutes(10)).build();

// ❌ 2) 스레드 풀에서 ThreadLocal 정리 누락 → 스레드가 재사용되며 값이 계속 남음
private static final ThreadLocal<UserContext> CTX = new ThreadLocal<>();
void handle(Request r) {
    CTX.set(new UserContext(r.user()));
    process();
    // CTX.remove() 누락
}
// ✅ finally에서 반드시 정리
try { CTX.set(...); process(); } finally { CTX.remove(); }

// ❌ 3) 무제한 큐: 소비보다 생산이 빠르면 계속 쌓임
ExecutorService pool = Executors.newFixedThreadPool(10);   // 내부 큐가 무제한(LinkedBlockingQueue)`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `# 운영 JVM 기본 옵션: OOM 시 자동 덤프
$ java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps -jar app.jar

# 수동 덤프 (live: 덤프 전에 Full GC로 살아 있는 객체만)
$ jcmd <pid> GC.heap_dump -all=false /dumps/heap-$(date +%H%M).hprof

# 덤프 없이 빠르게: 클래스별 인스턴스 수 상위
$ jcmd <pid> GC.class_histogram | head -8
 num   #instances    #bytes  class name
   1:     4821933  192877320  [B
   2:     4820112  115682688  java.lang.String
   3:     1205021   48200840  com.yg.report.ReportRow     ← 비정상적으로 많은 업무 객체`,
      },
    ],
    points: [
      "운영 JVM에는 -XX:+HeapDumpOnOutOfMemoryError를 항상 켜 둔다. 디스크 공간도 Heap 크기 이상 확보한다.",
      "누수가 의심되면 재시작 전에 먼저 덤프부터 뜬다. 재시작하면 증거가 사라진다.",
      "캐시는 반드시 크기 또는 시간 제한을 둔다. Map을 캐시로 쓰지 않는다.",
      "힙 덤프에는 개인정보와 비밀번호가 들어 있을 수 있다. 외부 도구에 올리거나 공유할 때 주의한다.",
    ],
    qa: [
      {
        q: "Java에서 메모리 누수는 왜 생기나요? GC가 있는데도요.",
        a: "GC는 GC Root에서 도달할 수 없는 객체만 회수합니다. 더 이상 쓰지 않는 객체를 static 컬렉션, 캐시, 리스너, ThreadLocal 등이 계속 참조하고 있으면 GC는 살아 있는 객체로 판단해 회수하지 못합니다. 이것이 Java의 메모리 누수입니다.",
      },
      {
        q: "메모리 누수를 어떻게 진단하나요?",
        a: "모니터링에서 GC 후 Heap 사용량이 계속 증가하는지 확인하고, 힙 덤프를 떠서 Eclipse MAT으로 Retained Size가 큰 객체와 Dominator Tree를 분석합니다. 그 객체의 GC Root까지의 참조 경로를 따라가 어떤 코드가 참조를 유지하는지 찾아 수정합니다.",
      },
    ],
    related: ["GC 기본 원리", "힙 덤프와 스레드 덤프", "GC 로그 읽기", "Heap과 Stack"],
  },

  "힙 덤프와 스레드 덤프": {
    summary: "힙 덤프는 특정 순간 Heap의 모든 객체를 파일로 찍은 사진이고, 스레드 덤프는 모든 스레드가 지금 무엇을 하고 있는지(스택 트레이스) 찍은 사진이다. 메모리 문제엔 힙 덤프, 멈춤·느림·CPU 문제엔 스레드 덤프를 본다.",
    level: "심화",
    tags: ["JVM", "장애 대응"],
    updated: "2026-12-10",
    analogy:
      "힙 덤프는 창고 전체를 찍은 사진으로 \"무엇이 얼마나 쌓여 있나\"를 본다. 스레드 덤프는 사무실 CCTV 한 장면으로 \"직원들이 지금 각자 무엇을 하고 있나, 누가 누굴 기다리고 있나\"를 본다.",
    why: "\"서버가 응답이 없어요\", \"CPU가 100%예요\", \"요청이 쌓이기만 해요\" 같은 장애에서 스레드 덤프 몇 장이면 원인(데드락, 커넥션 풀 대기, 무한 루프, 외부 API 지연)이 바로 보이는 경우가 많다. 장애 대응의 가장 기본 도구다.",
    flow: [
      { title: "증상 분류", desc: "메모리 증가·OOM이면 힙 덤프, 멈춤·지연·CPU 과다면 스레드 덤프." },
      { title: "스레드 덤프 수집", desc: "jcmd <pid> Thread.print를 5~10초 간격으로 3번 이상 뜬다. 한 장으로는 \"계속 그 상태\"인지 알 수 없다." },
      { title: "상태 분석", desc: "RUNNABLE(실행 중), BLOCKED(락 대기), WAITING/TIMED_WAITING(조건 대기) 분포와 같은 스택이 반복되는 곳을 찾는다." },
      { title: "CPU 원인 매칭", desc: "top -H로 CPU를 많이 쓰는 스레드 ID를 찾아 16진수로 바꾼 뒤 덤프의 nid와 맞춘다." },
    ],
    flowNote:
      "요청 스레드 200개가 모두 HikariPool.getConnection에서 TIMED_WAITING이라면 커넥션 풀 고갈, 모두 SocketInputStream.read에서 대기라면 외부 시스템 응답 지연이다. 덤프는 \"누가 어디서 기다리는지\"를 알려 준다.",
    concepts: [
      { term: "jcmd", desc: "JVM 진단 명령의 표준 도구. Thread.print, GC.heap_dump, VM.flags 등을 실행한다." },
      { term: "스레드 상태", desc: "NEW, RUNNABLE, BLOCKED(모니터 락 대기), WAITING, TIMED_WAITING, TERMINATED." },
      { term: "nid", desc: "OS 수준 스레드 ID(16진수). top -H의 PID와 매칭해 CPU 사용 스레드를 찾는다." },
      { term: "분석 도구", desc: "힙 덤프는 Eclipse MAT, VisualVM. 스레드 덤프는 fastThread, IntelliJ 분석 기능." },
    ],
    code: [
      {
        file: "terminal",
        lang: "Shell",
        code: `# 스레드 덤프 3번 (컨테이너 안이라면 kubectl exec 후 실행)
$ for i in 1 2 3; do jcmd <pid> Thread.print > /tmp/td-$i.txt; sleep 5; done

# CPU 많이 쓰는 스레드 찾기
$ top -H -p <pid>            # 예: 스레드 PID 23817 이 CPU 98%
$ printf '%x\\n' 23817        # 5d09
$ grep -A 15 'nid=0x5d09' /tmp/td-1.txt

# 가상 스레드까지 포함한 덤프 (Java 21+)
$ jcmd <pid> Thread.dump_to_file -format=json /tmp/threads.json

# 힙 덤프
$ jcmd <pid> GC.heap_dump /dumps/heap.hprof`,
      },
      {
        file: "thread-dump.txt",
        lang: "Text",
        code: `"http-nio-8080-exec-37" #92 daemon prio=5 tid=0x... nid=0x5c1a waiting on condition
   java.lang.Thread.State: TIMED_WAITING (parking)
        at jdk.internal.misc.Unsafe.park(Native Method)
        at java.util.concurrent.locks.LockSupport.parkNanos(LockSupport.java:269)
        at com.zaxxer.hikari.util.ConcurrentBag.borrow(ConcurrentBag.java:151)
        at com.zaxxer.hikari.pool.HikariPool.getConnection(HikariPool.java:181)
        ...
        at com.yg.order.OrderService.order(OrderService.java:42)
# → 같은 스택의 스레드가 수십 개: 커넥션 풀 고갈. 커넥션을 오래 쥔 쿼리·트랜잭션을 찾는다.

"pool-1-thread-2" #31 prio=5 nid=0x5d11 waiting for monitor entry
   java.lang.Thread.State: BLOCKED (on object monitor)
        - waiting to lock <0x000000071a2b3c40> (a com.yg.Account)
        - locked <0x000000071a2b3c50> (a com.yg.Account)
# → 맨 아래 "Found one Java-level deadlock" 이 있으면 데드락`,
      },
    ],
    points: [
      "장애 대응 순서: 증거 수집(스레드 덤프 3장, 필요하면 힙 덤프) → 재시작 → 분석. 재시작부터 하면 원인을 영영 모른다.",
      "스레드 이름을 의미 있게 지정하면(스레드 풀 이름 설정) 덤프 분석이 훨씬 쉬워진다.",
      "Spring Boot Actuator의 /actuator/threaddump, /actuator/heapdump 엔드포인트로도 수집할 수 있다. 단 외부에 노출되지 않게 보안을 설정한다.",
    ],
    qa: [
      {
        q: "서버가 응답하지 않을 때 어떻게 원인을 찾나요?",
        a: "먼저 몇 초 간격으로 스레드 덤프를 여러 번 떠서 요청 처리 스레드들이 어디서 어떤 상태로 머물러 있는지 봅니다. 커넥션 풀 대기, 외부 API 소켓 읽기 대기, 락 경합이나 데드락, 무한 루프 등을 스택으로 확인하고, CPU가 높다면 top -H로 스레드를 찾아 nid와 매칭합니다. 메모리 문제라면 힙 덤프를 분석합니다.",
      },
    ],
    related: ["메모리 누수 진단", "GC 로그 읽기", "주요 JVM 옵션", "커넥션 풀(HikariCP)"],
  },

  "주요 JVM 옵션": {
    summary: "실무에서 꼭 아는 JVM 옵션은 Heap 크기(-Xms, -Xmx 또는 MaxRAMPercentage), GC 선택, GC 로그, OOM 시 힙 덤프 정도다. 컨테이너에서는 비율 기반 옵션을 쓰는 것이 안전하다.",
    level: "중급",
    tags: ["JVM", "운영", "튜닝"],
    updated: "2026-12-10",
    analogy:
      "자동차 출고 옵션표다. 연료 탱크 크기(Heap), 엔진 종류(GC), 블랙박스(GC 로그, 힙 덤프)만 제대로 고르면 대부분 잘 달린다. 서스펜션 미세 조정 같은 세부 옵션은 문제가 확인됐을 때만 만진다.",
    why: "옵션 없이 컨테이너에서 실행하면 Heap이 너무 작게 잡히거나, 반대로 너무 크게 잡혀 OOMKilled가 난다. 장애가 났을 때 GC 로그와 힙 덤프가 없으면 원인을 찾을 수 없다.",
    flow: [
      { title: "메모리", desc: "컨테이너: -XX:MaxRAMPercentage=75. VM: -Xms와 -Xmx를 같게 지정해 Heap 크기 변동을 없앤다." },
      { title: "GC", desc: "기본 G1을 쓰고 필요하면 -XX:MaxGCPauseMillis로 목표를 조정. 저지연이 필요하면 -XX:+UseZGC." },
      { title: "관측", desc: "-Xlog:gc*로 GC 로그, -XX:+HeapDumpOnOutOfMemoryError로 OOM 덤프." },
      { title: "확인", desc: "jcmd <pid> VM.flags나 -XX:+PrintFlagsFinal로 실제 적용 값을 확인한다." },
    ],
    flowNote:
      "JVM은 컨테이너의 메모리 제한을 인식한다(Java 10+). -Xmx를 직접 고정하면 컨테이너 크기를 바꿀 때마다 옵션도 바꿔야 하므로 비율 옵션이 편하다. 75% 정도를 Heap으로 주고 나머지는 Metaspace, 스레드 스택, 코드 캐시, 다이렉트 메모리에 남긴다.",
    concepts: [
      { term: "-Xms / -Xmx", desc: "초기 / 최대 Heap 크기. 서버에서는 같게 두는 경우가 많다." },
      { term: "-XX:MaxRAMPercentage", desc: "가용 메모리(컨테이너 제한) 대비 최대 Heap 비율. 기본 25%라 꼭 올려 준다." },
      { term: "-Xss", desc: "스레드당 스택 크기(기본 보통 1MB). 깊은 재귀에서 StackOverflowError가 나면 조정." },
      { term: "-XX:+ExitOnOutOfMemoryError", desc: "OOM 시 JVM을 바로 종료해 오케스트레이터가 재시작하게 한다. 반쯤 죽은 상태로 남는 것을 막는다." },
      { term: "JAVA_TOOL_OPTIONS", desc: "환경 변수로 JVM 옵션을 넘기는 방법. Docker, Kubernetes에서 편하다." },
    ],
    code: [
      {
        file: "Dockerfile",
        lang: "Dockerfile",
        code: `FROM eclipse-temurin:21-jre
COPY build/libs/app.jar /app/app.jar

ENV JAVA_TOOL_OPTIONS="\\
 -XX:MaxRAMPercentage=75.0 \\
 -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps \\
 -XX:+ExitOnOutOfMemoryError \\
 -Xlog:gc*:file=/logs/gc.log:time,uptime:filecount=5,filesize=20m \\
 -Duser.timezone=Asia/Seoul -Dfile.encoding=UTF-8"

ENTRYPOINT ["java", "-jar", "/app/app.jar"]`,
      },
      {
        file: "terminal",
        lang: "Shell",
        code: `# 실제 적용된 값 확인
$ jcmd <pid> VM.flags | tr ' ' '\\n' | grep -E 'MaxHeapSize|UseG1GC|MaxRAMPercentage'
-XX:MaxHeapSize=1610612736         # 2GB 컨테이너 × 75% = 1.5GB
-XX:MaxRAMPercentage=75.000000
-XX:+UseG1GC

# 어떤 GC, 몇 개의 CPU를 인식했는지
$ java -Xlog:os+container=info -version 2>&1 | grep -i 'memory limit'
[0.002s][info][os,container] Memory Limit is: 2147483648`,
      },
    ],
    points: [
      "컨테이너에서는 MaxRAMPercentage를 60~75%로 두고, 메모리가 큰 컨테이너일수록 비율을 높여도 된다.",
      "GC 로그와 OOM 힙 덤프는 기본 옵션으로 항상 켠다. 덤프 경로는 영구 볼륨에 둔다.",
      "인터넷에서 본 튜닝 옵션을 그대로 복사하지 않는다. 기본값이 대부분 최선이며, 옵션은 측정 결과를 근거로 하나씩 바꾼다.",
      "CPU 제한이 1코어 미만인 작은 컨테이너에서는 JVM이 Serial GC를 고를 수 있다. 의도한 GC인지 확인한다.",
    ],
    qa: [
      {
        q: "컨테이너 환경에서 JVM 메모리는 어떻게 설정하나요?",
        a: "-Xmx를 고정하기보다 -XX:MaxRAMPercentage로 컨테이너 메모리 제한 대비 비율(보통 75% 전후)을 지정합니다. Heap 외에도 Metaspace, 스레드 스택, 코드 캐시, 다이렉트 버퍼가 메모리를 쓰므로 여유를 남겨야 OOMKilled를 피할 수 있습니다.",
      },
    ],
    related: ["G1과 ZGC", "GC 로그 읽기", "힙 덤프와 스레드 덤프", "Metaspace"],
  },
};
