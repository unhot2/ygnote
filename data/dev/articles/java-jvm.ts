import type { Article } from "../types";

/** Java 탭: JVM 메모리, GC, 튜닝 */
export const JAVA_JVM_ARTICLES: Record<string, Article> = {
  "Metaspace": {
    summary: "자바 프로그램이 돌아가려면 '이 클래스에는 어떤 변수와 기능이 있다'는 설계도 정보가 필요한데, 이 설계도를 보관하는 메모리 공간이 Metaspace(메타스페이스)다. 실제 데이터(객체)가 들어가는 Heap(힙 메모리)과는 별도로 운영체제(OS)의 여유 메모리를 가져다 쓴다.",
    level: "중급",
    tags: ["JVM", "메모리"],
    updated: "2026-12-10",
    analogy:
      "요리 레시피 책장과 냉장고에 비유할 수 있다. 냉장고(Heap)에는 실제 음식 재료와 완성된 요리(객체)가 들어가고, 책장(Metaspace)에는 '김치찌개 만드는 법' 같은 레시피(클래스 설계도)가 꽂혀 있다. 같은 요리를 100그릇 만들어도 레시피는 한 장만 있으면 되지만, 실행 중에 임시 레시피를 끝없이 복사해 꽂아 넣으면 책장이 가득 차 터져 버린다.",
    why: "서버 메모리가 넉넉해 보이는데도 갑자기 OutOfMemoryError: Metaspace(메모리 부족 에러)로 서버가 꺼질 수 있다. Spring이나 라이브러리가 실행 중에 클래스를 자동으로 계속 만들어 내거나, 서버를 재배포할 때 예전 설계도가 깨끗이 치워지지 않으면 Metaspace가 꽉 찬다. 또 Docker 같은 컨테이너의 메모리 한도를 잡을 때도 Heap만 계산하고 Metaspace 공간을 빼먹으면 서버가 강제 종료되기 쉽다.",
    flow: [
      { title: "클래스 설계도 읽기", desc: "프로그램이 어떤 클래스를 처음 쓸 때, 클래스 로더가 .class 파일을 읽어 구조 정보(이름, 메서드, 변수 목록 등)를 Metaspace에 올려둔다." },
      { title: "필요한 만큼 자동 확장", desc: "Metaspace는 자바의 Heap 밖(운영체제 메모리)에 있어서, 공간이 더 필요하면 정해진 한도 없이 자동으로 조금씩 늘어난다." },
      { title: "안 쓰는 설계도 정리", desc: "어떤 클래스를 불러온 관리 주체(클래스 로더)가 더 이상 필요 없어지면, 가비지 컬렉터(GC, 안 쓰는 메모리를 자동 청소하는 기능)가 그때 그 설계도들도 함께 치운다." },
      { title: "상한선을 넘으면 에러", desc: "미리 최대 크기(-XX:MaxMetaspaceSize)를 정해 두었는데 그 한도를 넘기면 OutOfMemoryError: Metaspace 에러를 내고 멈춘다." },
    ],
    flowNote:
      "예전 Java 7까지는 이 설계도 공간이 Heap 안에 고정 크기로 붙어 있는 PermGen(펌젠)이었다. 크기가 고정돼 있어 조금만 큰 프로젝트를 돌려도 금방 넘치곤 했다. Java 8부터 Metaspace로 바뀌면서 알아서 늘어나도록 편해졌지만, 반대로 최대 크기를 안 정해 두면 버그가 났을 때 서버의 남은 메모리를 전부 잡아먹고 다른 프로그램까지 망가뜨릴 수 있다.",
    concepts: [
      { term: "클래스 메타데이터", desc: "클래스 이름, 안에 들어 있는 함수(메서드) 코드, 변수 목록처럼 객체 하나하나가 아니라 '클래스 자체의 설명서'에 해당하는 정보." },
      { term: "PermGen", desc: "Java 7까지 쓰이던 옛날 설계도 보관 공간. Heap의 일부로 크기가 딱 고정되어 있어 메모리 부족 에러가 자주 발생했다." },
      { term: "MaxMetaspaceSize", desc: "Metaspace가 커질 수 있는 최대 한도. 따로 적어 주지 않으면 운영체제 메모리가 닿는 데까지 계속 늘어난다." },
      { term: "클래스 로더 누수", desc: "웹 서버를 새로 배포했는데도 예전 버전의 클래스를 관리하던 클래스 로더를 어딘가에서 붙잡고 있어서, 옛날 설계도가 청소되지 않고 계속 쌓이는 현상." },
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
      "보통 Spring Boot 웹 서버 하나를 띄우면 Metaspace는 100~200MB 정도 쓴다. 시간이 갈수록 이 숫자가 계속 올라간다면 실행 중에 클래스를 계속 새로 만들어 내는 코드(프록시나 스크립트 기능 등)를 의심해 봐야 한다.",
      "서버나 Docker 컨테이너의 전체 메모리를 계산할 때는 'Heap + Metaspace + 스레드 공간 + 기타 캐시'를 모두 더해야 한다. Heap 크기만 보고 컨테이너 메모리를 딱 맞춰 잡으면 메모리 초과로 강제 종료(OOMKilled)될 수 있다.",
      "운영 환경에서는 -XX:MaxMetaspaceSize로 적당한 상한선을 걸어 두는 편이 안전하다. 문제가 생겼을 때 서버 전체가 먹통이 되기 전에 자바 에러로 빨리 알아챌 수 있기 때문이다.",
    ],
    qa: [
      {
        q: "PermGen과 Metaspace의 차이는?",
        a: "가장 큰 차이는 위치와 크기 제한입니다. Java 7까지의 PermGen은 객체들이 사는 Heap 안에 고정 크기로 붙어 있어서 조금만 클래스가 많아져도 메모리 부족 에러가 자주 났습니다. Java 8부터 도입된 Metaspace는 Heap 바깥의 운영체제 메모리를 쓰면서 필요한 만큼 자동으로 늘어나 훨씬 여유로워졌고, 대신 문자열 상수 풀이나 static 변수는 Heap 안으로 옮겨졌습니다.",
      },
    ],
    related: ["JVM 전체 구조", "클래스 로더", "Heap과 Stack", "주요 JVM 옵션"],
  },

  "클래스 로더": {
    summary: "클래스 로더는 디스크에 저장된 .class 파일(자바 설계도)을 찾아서 프로그램이 실행할 수 있게 JVM(자바 가상 머신) 메모리에 올려주는 배달부다. 프로그램이 시작될 때 모든 파일을 한꺼번에 올리지 않고, 실제로 필요해지는 순간에 하나씩 안전하게 불러온다.",
    level: "중급",
    tags: ["JVM", "클래스"],
    updated: "2026-12-10",
    analogy:
      "회사의 결재 라인과 같다. 신입사원(애플리케이션 로더)에게 서류(클래스 요청)가 들어오면, 자기가 바로 처리하지 않고 먼저 팀장(플랫폼 로더)에게, 팀장은 사장(부트스트랩 로더)에게 '혹시 이 서류 처리하실 건가요?' 하고 물어본다. 위에서 못 찾는 서류일 때만 아래 직원이 직접 처리한다. 덕분에 누군가 악의적으로 가짜 String 클래스를 만들어 넣어도 사장이 이미 갖고 있는 진짜 String이 먼저 쓰여 안전하다.",
    why: "'분명히 코드가 있는데 ClassNotFoundException이 왜 뜨지?', '똑같은 이름의 클래스인데 왜 서로 다른 타입이라고 변환 에러(ClassCastException)가 나지?' 같은 문제를 풀려면 클래스 로더를 알아야 한다. Spring Boot가 실행 파일(jar) 하나로 모든 라이브러리를 실행하는 원리나, 개발 중 코드 수정 후 자동 재시작(핫 리로드)이 동작하는 이유도 모두 클래스 로더 덕분이다.",
    flow: [
      { title: "불러오기(로딩)", desc: "코드에서 어떤 클래스를 처음 쓰려고 하면, 클래스 로더가 .class 파일을 찾아 바이트 데이터를 메모리로 읽어들인다." },
      { title: "검사와 준비(링킹)", desc: "읽어온 파일이 망가지거나 위조되지 않았는지 검사하고, static 변수들의 자리를 미리 만든 뒤, 다른 클래스 이름들을 실제 메모리 위치와 연결한다." },
      { title: "초기화", desc: "static 변수에 실제 초기값을 채워 넣고 static { ... } 블록을 실행한다. 여러 요청이 동시에 와도 딱 한 번만 안전하게 실행된다." },
      { title: "사용과 정리", desc: "메모리에 올라온 클래스를 사용하다가, 그 클래스를 불러온 클래스 로더 자체가 더 이상 쓰이지 않게 되면 클래스도 함께 메모리에서 내려간다." },
    ],
    flowNote:
      "클래스의 static 초기화는 파일을 읽어온 직후가 아니라, 그 클래스로 객체를 만들거나(new) static 메서드·변수를 실제로 처음 건드리는 순간에 일어난다. 이 성질을 이용하면 필요할 때까지 객체 생성을 미루면서도 스레드에 안전한 싱글톤(Holder 패턴)을 아주 깔끔하게 만들 수 있다.",
    concepts: [
      { term: "Bootstrap ClassLoader", desc: "가장 꼭대기에 있는 기본 로더. String, Integer처럼 자바의 뼈대가 되는 핵심 클래스들을 불러온다." },
      { term: "Platform ClassLoader", desc: "자바 기본 기능 외에 JDK에 포함된 추가 표준 모듈들을 불러오는 중간 로더(Java 9부터 도입)." },
      { term: "Application ClassLoader", desc: "우리가 직접 작성한 코드와 프로젝트에 추가한 외부 라이브러리들을 불러오는 로더." },
      { term: "부모 위임 모델", desc: "클래스를 찾아달라는 요청을 받으면 자기가 바로 찾지 않고 부모 로더에게 먼저 맡긴 뒤, 부모가 끝내 못 찾을 때만 직접 찾는 규칙." },
      { term: "클래스의 정체성", desc: "JVM 안에서는 클래스 이름만 같다고 같은 클래스가 아니다. '클래스 이름 + 그걸 불러온 클래스 로더'가 둘 다 같아야 같은 타입으로 인정한다." },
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
      "Spring Boot를 빌드해 만든 실행 파일(fat jar)은 LaunchedClassLoader라는 자체 로더를 써서 jar 파일 안에 압축된 라이브러리들까지 한 번에 불러온다. 덕분에 java -jar 명령 한 줄로 서버가 뜬다.",
      "개발할 때 Spring Boot DevTools 같은 자동 재시작 기능을 쓰다 보면 '분명 같은 클래스인데 형변환 에러(ClassCastException)'가 날 때가 있다. 대부분 서로 다른 클래스 로더가 같은 이름의 클래스를 따로 불러와서 생긴 일이다.",
      "프로그램 시작 속도가 너무 느리다면 -Xlog:class+load 옵션으로 시작할 때 클래스를 몇 개나 불러오는지 확인해 보고, AppCDS(자주 쓰는 클래스 정보를 미리 파일로 저장해 두는 기능)로 시작 시간을 줄일 수 있다.",
    ],
    qa: [
      {
        q: "클래스 로더의 부모 위임 모델이란?",
        a: "클래스를 불러올 때 내가 먼저 찾지 않고 윗단계(부모) 로더에게 먼저 부탁하는 방식입니다. 최상위 Bootstrap 로더까지 올라갔다가 위에서 찾지 못했을 때만 아래 로더가 직접 찾습니다. 이렇게 하면 핵심 자바 클래스를 누군가 가짜로 바꿔치기하는 보안 문제를 막고, 똑같은 클래스를 여러 번 중복해서 올리는 일도 방지할 수 있습니다.",
      },
      {
        q: "클래스는 언제 로딩되나요?",
        a: "프로그램이 켜질 때 모든 클래스를 한꺼번에 올리지 않고, 코드에서 그 클래스를 실제로 처음 필요로 하는 순간에 하나씩 동적으로 불러옵니다. 특히 static 변수나 static 블록이 실행되는 초기화 단계는 new로 객체를 만들거나 static 메서드·변수를 실제로 처음 사용하는 시점에 딱 한 번만 일어납니다.",
      },
    ],
    related: ["JVM 전체 구조", "Metaspace", "클래스패스와 모듈", "실행 엔진과 JIT"],
  },

  "실행 엔진과 JIT": {
    summary: "자바 코드가 컴파일된 중간 파일(바이트코드)은 처음엔 실행 엔진의 인터프리터가 한 줄씩 통역하며 실행하다가, 자주 반복되는 핵심 코드는 JIT(Just-In-Time, 실행 중 즉시 번역) 컴파일러가 컴퓨터가 바로 알아듣는 기계어로 통째로 번역해 둔다. 이 덕분에 자바 프로그램은 처음 켰을 때보다 시간이 조금 지날수록 훨씬 빨라진다.",
    level: "심화",
    tags: ["JVM", "성능"],
    updated: "2026-12-10",
    analogy:
      "외국어 회의의 통역사와 같다. 처음에는 통역사(인터프리터)가 한 문장 들을 때마다 실시간으로 통역해서 시간이 좀 걸린다. 그런데 회의 중에 똑같은 문장이 수백 번 반복되면, 통역사가 아예 그 문장을 모국어 카드(기계어)로 적어 벽에 붙여 둔다(JIT 컴파일). 그다음부터는 통역할 필요 없이 카드만 보고 바로 읽으니 회의가 갈수록 엄청나게 빨라진다.",
    why: "서버를 막 배포한 직후 몇 분 동안만 응답이 유독 느린 현상(워밍업 문제)이 왜 생기는지, 혹은 단순히 for문 몇 번 돌려보는 속도 테스트가 왜 엉터리 결과를 내는지 이해하려면 JIT를 알아야 한다. 또 AWS Lambda 같은 서버리스 환경에서 자바가 첫 시작이 느려 불리한 이유와, 이를 해결하려 GraalVM 네이티브 이미지 같은 기술이 왜 나왔는지도 자연스럽게 이어진다.",
    flow: [
      { title: "한 줄씩 통역(인터프리터)", desc: "처음에는 바이트코드를 한 줄씩 해석해서 바로 실행한다. 덕분에 프로그램이 켜지자마자 기다리지 않고 실행을 시작할 수 있다." },
      { title: "자주 쓰는 코드 찾기(프로파일링)", desc: "실행하는 동안 어떤 메서드가 몇 번 불렸는지, 반복문이 몇 번 도는지, 조건문이 주로 어느 쪽으로 가는지 몰래 기록한다." },
      { title: "1차 빠른 번역(C1 컴파일)", desc: "꽤 자주 쓰이는 코드라고 판단되면 C1 컴파일러가 가볍고 빠르게 기본 최적화를 거쳐 기계어로 번역한다." },
      { title: "2차 고성능 번역(C2 컴파일)", desc: "정말 많이 호출되는 핵심 코드는 C2 컴파일러가 나서서 작은 함수를 합치고(인라이닝), 필요 없는 객체 생성을 줄이는 등(탈출 분석) 아주 강하게 최적화한다." },
      { title: "예상이 빗나가면 복귀(역최적화)", desc: "'여긴 항상 ArrayList만 들어오겠지' 하고 최적화해 뒀는데 갑자기 다른 타입이 들어오면, 번역을 취소하고 잠깐 인터프리터 상태로 돌아갔다가 다시 배운다." },
    ],
    flowNote:
      "이렇게 처음엔 통역으로 가볍게 시작해 C1, C2 단계를 거치며 점점 빨라지는 방식을 계층형 컴파일(Tiered Compilation)이라고 부르며, 요즘 자바에서는 기본으로 켜져 있다. 번역이 끝난 기계어 코드는 Code Cache(코드 캐시)라는 별도 메모리 공간에 저장해 두고 꺼내 쓴다.",
    concepts: [
      { term: "JIT(Just-In-Time)", desc: "프로그램을 실행하기 전이 아니라, 실행하는 도중에 자주 쓰이는 코드를 골라내 기계어로 번역하는 기술." },
      { term: "인라이닝(Inlining)", desc: "짧고 자주 호출되는 메서드를 굳이 점프해서 부르지 않고, 호출한 곳의 코드 안에 아예 붙여 넣어 호출 비용을 없애는 대표적인 최적화 기법." },
      { term: "탈출 분석(Escape Analysis)", desc: "메서드 안에서 잠깐 만든 객체가 메서드 밖으로 나가지 않는다는 게 확실하면, Heap 메모리에 만들지 않고 더 빠르고 청소가 필요 없는 공간(스택 등)에 두어 가비지 컬렉터 부담을 줄여 주는 기술." },
      { term: "워밍업(Warm-up)", desc: "프로그램이 막 시작된 뒤 JIT 컴파일러가 핵심 코드를 충분히 번역할 때까지 일시적으로 속도가 덜 나오는 구간." },
      { term: "AOT / 네이티브 이미지", desc: "실행 중에 번역하지 않고, 아예 배포 파일을 만들 때 미리 기계어로 다 번역해 두는 방식(예: GraalVM). 시작이 눈 깜짝할 새에 끝나고 메모리도 적게 쓰지만, 오래 도는 서버의 최고 속도는 JIT가 더 유리할 수 있다." },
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
      "서버를 새로 띄우자마자 실전 트래픽을 한꺼번에 몰아주면 아직 워밍업이 안 된 상태라 응답이 느려질 수 있다. 트래픽을 조금씩 나누어 넘기거나, 미리 가벼운 요청을 몇 번 보내 워밍업을 해 두는 것이 좋다.",
      "자바 코드의 속도를 재고 싶을 때 System.nanoTime()으로 대충 반복문을 돌리면 JIT가 결과를 안 쓰는 코드를 통째로 지워 버려 엉뚱한 숫자가 나온다. 정확한 성능 측정은 전용 도구인 JMH(Java Microbenchmark Harness)를 써야 한다.",
      "메서드를 잘게 나누면 함수 호출 비용 때문에 느려질까 걱정할 필요가 없다. 오히려 코드가 작고 단순할수록 JIT가 인라이닝 최적화를 훨씬 잘해 준다.",
      "서버리스 함수나 CLI 도구처럼 켜지자마자 0.1초 안에 끝나야 하는 프로그램이라면 GraalVM 네이티브 이미지나 CDS(클래스 데이터 공유)를 고려하는 편이 좋다.",
    ],
    qa: [
      {
        q: "JIT 컴파일러란?",
        a: "자바 프로그램이 실제로 돌아가는 중에 어떤 코드가 자주 쓰이는지 지켜보다가, 핵심 바이트코드를 컴퓨터가 바로 실행할 수 있는 기계어로 실시간 번역하고 저장해 두는 컴파일러입니다. 처음에는 한 줄씩 통역(인터프리터)해서 조금 느리지만, 자주 쓰이는 코드가 C1, C2 단계를 거쳐 기계어로 바뀌면 실행 속도가 크게 빨라집니다.",
      },
    ],
    related: ["JVM 전체 구조", "Java 코드 실행 과정", "주요 JVM 옵션", "클래스 로더"],
  },

  "G1과 ZGC": {
    summary: "자바로 만든 프로그램은 안 쓰는 메모리를 자동으로 청소(GC, 가비지 컬렉션)하는데, 이때 잠깐 프로그램이 멈추는 시간이 생긴다. G1은 메모리를 여러 구역으로 나눠 쓰레기가 많은 곳부터 치우며 멈춤 시간을 적당히 맞추는 현재 기본 청소 방식이고, ZGC는 거의 모든 청소를 프로그램이 일하는 중에 동시에 처리해서 멈춤 시간을 1밀리초(0.001초) 안팎으로 줄인 초저지연 청소 방식이다.",
    level: "심화",
    tags: ["JVM", "GC", "성능"],
    updated: "2026-12-10",
    analogy:
      "큰 쇼핑몰을 청소하는 두 가지 방법이다. G1은 쇼핑몰을 100개 구역으로 쪼개 둔 뒤, '오늘 문 닫고 청소할 수 있는 시간은 최대 0.2초!'라고 정해 놓고 쓰레기가 제일 많이 쌓인 구역부터 빠르게 치우고 문을 연다. 반면 ZGC는 손님들이 쇼핑을 계속하는 동안 투명 망토를 입은 청소부들이 옆에서 조용히 쓰레기를 치우고 물건 자리도 옮겨 놓는 방식이라, 아예 문을 닫는 시간이 거의 없다.",
    why: "평소엔 잘 되던 API 응답 속도가 가끔씩 뚝 끊기며 수백 밀리초씩 늦어지거나(p99 지연), 메모리를 수십 GB씩 크게 쓰는 서버에서 청소 때문에 서비스가 잠시 얼어붙는 문제를 겪을 때 어떤 GC를 고르느냐가 중요해진다. 내 서비스가 '처리량'이 중요한지 '안 끊기는 응답'이 중요한지에 따라 알맞은 GC를 고를 수 있다.",
    flow: [
      { title: "G1: 메모리를 잘게 쪼개기", desc: "전체 Heap 메모리를 1~32MB 크기의 작은 방(Region) 수천 개로 나눈다. 각 방을 신입 객체 방(Eden), 살아남은 방(Survivor), 오래된 방(Old)으로 그때그때 유연하게 바꿔 쓴다." },
      { title: "G1: 젊은 객체부터 빠르게(Young GC)", desc: "금방 생겼다 사라지는 객체들이 모인 방에서 살아남은 것만 다른 빈 방으로 싹 옮기고 방을 비운다. 이 순간엔 잠깐 멈춘다." },
      { title: "G1: 쓰레기 많은 오래된 방 골라 치우기(Mixed GC)", desc: "프로그램이 도는 동안 뒤에서 몰래 오래된 방들의 쓰레기 양을 조사해 두었다가, 쓰레기가 제일 많은 방부터 골라 치운다(그래서 이름이 Garbage First, G1이다)." },
      { title: "ZGC: 멈추지 않고 옮기기", desc: "ZGC는 쓸모없는 객체를 찾는 일뿐만 아니라 살아남은 객체를 새 자리로 옮기고 주소를 고쳐 주는 일까지 프로그램 스레드와 동시에 처리한다. 이동 중인 객체에 접근할 때만 아주 짧은 안내 코드(로드 배리어)로 새 위치를 알려 준다." },
    ],
    flowNote:
      "Java 21부터는 ZGC에도 '젊은 객체와 오래된 객체를 나눠서 치우는 기능(Generational ZGC)'이 들어왔고, Java 23부터는 이 방식이 ZGC의 기본값이 되었다. 덕분에 멈춤 시간이 거의 없으면서도 전체 처리 성능까지 훨씬 좋아졌다.",
    concepts: [
      { term: "Region(리전)", desc: "G1이 전체 Heap 메모리를 바둑판처럼 잘게 나눈 작은 단위. 용도가 고정돼 있지 않아 필요에 따라 변한다." },
      { term: "MaxGCPauseMillis", desc: "G1에게 '청소 한 번에 최대 이 시간(기본 200ms) 안에는 끝내도록 노력해 줘'라고 주는 목표치. 100% 보장하는 절대 규칙은 아니다." },
      { term: "Humongous(휴멍거스) 객체", desc: "작은 방(Region) 하나의 절반을 넘길 만큼 유난히 덩치가 큰 객체(예: 아주 큰 배열). 특별 취급되어 별도 공간에 들어가기 때문에 메모리 구멍이 나거나 큰 청소를 유발할 수 있다." },
      { term: "로드 배리어(Load Barrier)", desc: "ZGC에서 객체 주소를 읽을 때 몰래 실행되는 아주 작은 안전장치. 청소부가 객체를 다른 자리로 옮기는 중이어도 헷갈리지 않고 새 주소를 찾아가게 해 준다." },
      { term: "처리량 vs 지연 시간", desc: "한꺼번에 일을 많이 끝내는 게 중요한 배치 작업은 Parallel GC, 적당히 균형 잡힌 일반 웹 서버는 G1, 0.01초의 끊김도 민감한 실시간 서버는 ZGC가 유리하다." },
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
      "대부분의 Spring Boot 서버는 기본 설정인 G1에 메모리 크기만 알맞게 주면 별문제 없이 잘 돈다. 복잡한 GC 옵션을 검색해서 이것저것 넣기 전에, 코드에서 불필요한 큰 객체를 너무 많이 만들고 있지는 않은지 먼저 살펴보는 게 좋다.",
      "Heap 메모리를 8GB 이상 크게 쓰면서 가끔 응답이 튀는 것까지 잡아야 하는 서비스라면 ZGC를 써 볼 만하다. 다만 멈춤이 없는 대신 CPU를 조금 더 쓰고 전체 처리량이 살짝 줄어들 수 있다.",
      "새벽에 데이터를 한 번에 처리하는 배치 프로그램처럼 잠깐 멈춰도 총 작업 시간이 빠른 게 최고라면 Parallel GC가 더 나을 수 있다.",
      "G1을 쓸 때 Humongous 관련 경고가 자주 보이면 큰 배열이나 버퍼를 계속 새로 만들지 않도록 코드를 고치거나, 방 크기(-XX:G1HeapRegionSize)를 조금 키워 주는 것이 좋다.",
    ],
    qa: [
      {
        q: "G1 GC의 동작 방식은?",
        a: "전체 Heap 메모리를 똑같은 크기의 작은 방(Region)들로 나눈 뒤, 각 방에 그때그때 젊은 객체나 오래된 객체 역할을 유연하게 맡깁니다. 젊은 방은 살아 있는 객체만 다른 방으로 옮기며 빠르게 비우고(Young GC), 오래된 방은 뒤에서 미리 쓰레기 비율을 조사해 둔 뒤 쓰레기가 제일 많이 찬 방부터 골라서 치우기 때문에 목표 멈춤 시간 안에 효율적으로 청소할 수 있습니다.",
      },
      {
        q: "ZGC가 멈춤 시간이 짧은 이유는?",
        a: "일반적인 GC는 객체를 다른 자리로 옮기고 참조 주소를 고치는 동안 프로그램을 멈춰야 하지만, ZGC는 이 작업까지 프로그램이 실행되는 동시에 처리하기 때문입니다. 컬러 포인터와 로드 배리어라는 기술로 객체가 이동하는 중에도 코드가 안전하게 새 위치를 찾아갈 수 있어서, 프로그램 전체를 멈추는 시간은 메모리가 아무리 커도 1밀리초 안팎으로 매우 짧습니다.",
      },
    ],
    related: ["GC 기본 원리", "GC 로그 읽기", "주요 JVM 옵션", "Java 21 주요 기능"],
  },

  "GC 로그 읽기": {
    summary: "GC 로그는 가비지 컬렉터(자동 메모리 청소부)가 언제 청소를 시작했고, 그 때문에 프로그램이 몇 밀리초 멈췄으며, 메모리가 얼마나 비워졌는지 적어 둔 기록이다. 실행 시 -Xlog:gc* 옵션만 켜 두면 서버가 가끔 버벅이는 원인이 메모리 청소 때문인지, 아니면 메모리가 새고 있는지 한눈에 확인할 수 있다.",
    level: "중급",
    tags: ["JVM", "GC", "운영"],
    updated: "2026-12-10",
    analogy:
      "가게의 청소 일지와 같다. 일지에는 '오후 2시 1분에, 매장이 어질러져서, 15초 동안 문을 닫고 청소했고, 쓰레기 800g을 버려서 200g만 남았다'라고 적혀 있다. 만약 청소를 막 끝냈는데도 바닥에 남는 짐 무게가 어제보다 오늘 더 무겁고 계속 늘어난다면, 누군가 버리지 못할 물건을 몰래 쌓아 두고 있다(메모리 누수)는 신호다.",
    why: "운영 중에 '서버가 가끔 몇 초씩 먹통이 돼요'라는 문의를 받았을 때, 원인이 DB 문제인지 네트워크인지 아니면 GC가 서버를 멈춰 세운 건지 바로 판별해 주는 증거가 GC 로그다. 장애가 난 뒤에 켜면 이미 늦기 때문에, 운영 서버를 띄울 때는 처음부터 항상 켜 두는 것이 기본이다. (성능 부담은 거의 없다.)",
    flow: [
      { title: "로그 켜기", desc: "서버를 실행할 때 -Xlog:gc*:file=gc.log:... 옵션을 넣는다. 디스크가 꽉 차지 않게 파일 개수(filecount)와 용량(filesize)을 정해 자동으로 돌아가게(회전) 설정한다." },
      { title: "멈춘 시간 보기", desc: "로그 줄에 Pause라고 적힌 부분의 맨 마지막 ms 숫자가 프로그램이 실제로 멈춘 시간이다." },
      { title: "청소 전후 비교", desc: "1024M->210M(4096M) 같은 숫자는 '전체 4096MB 중에서 청소 전 1024MB 쓰던 걸 청소해서 210MB로 줄였다'는 뜻이다. 화살표 뒤의 숫자(210M)가 시간이 갈수록 계속 커진다면 메모리 누수 신호다." },
      { title: "청소한 이유 보기", desc: "괄호 안에 적힌 이유(G1 Evacuation Pause, Humongous Allocation, Metadata GC Threshold, System.gc() 등)를 보고 왜 청소가 자주 일어났는지 힌트를 얻는다." },
    ],
    flowNote:
      "로그에서 가장 조심해야 할 단어는 Pause Full이다. G1이 뒤에서 조용히 치우는 속도가 프로그램이 쓰레기를 만드는 속도를 따라가지 못해, 어쩔 수 없이 서버 전체를 오래 멈추고 대청소를 했다는 뜻이기 때문이다. 이런 줄이 보이면 메모리가 부족하거나, 메모리가 새고 있거나, 너무 큰 객체가 자주 만들어지고 있다는 뜻이다.",
    concepts: [
      { term: "Pause Young", desc: "새로 만들어진 젊은 객체들을 청소하느라 잠깐 멈춘 것. 보통 수 밀리초에서 수십 밀리초 정도로 짧다." },
      { term: "Concurrent Mark", desc: "프로그램이 멈추지 않고 일하는 동안, 백그라운드에서 어떤 객체가 살아 있는지 표시하는 작업. 멈춤 시간이 아니다." },
      { term: "Pause Full", desc: "전체 메모리를 다 멈춰 세우고 진행하는 대청소. 수백 밀리초에서 몇 초까지 걸릴 수 있어 서비스에 자주 뜨면 위험하다." },
      { term: "To-space exhausted", desc: "살아남은 객체를 옮겨 담을 빈 방(Region)이 모자라서 난 경고. 전체 Heap 메모리가 부족하다는 뜻이다." },
      { term: "GC 분석 도구", desc: "수만 줄짜리 로그 파일을 눈으로 다 읽기 힘들 때, GCeasy나 GCViewer 같은 도구에 올리면 그래프와 통계로 깔끔하게 그려 준다." },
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
      "운영 서버에는 GC 로그를 항상 켜 두고 파일 회전(로그가 일정 크기를 넘으면 새 파일로 바꾸고 오래된 건 지우는 설정)을 꼭 걸어 두자. 장애가 터진 다음에 옵션을 넣으려면 서버를 재시작해야 한다.",
      "평균 멈춤 시간이 짧다고 안심하면 안 된다. 사용자들이 체감하는 '사이트 버벅임'은 주로 가끔 한 번씩 길게 튀는 최대 멈춤 시간(Pause Full 등) 때문이다.",
      "청소가 끝난 뒤 남는 메모리 사용량이 그래프에서 바닥을 찍지 않고 계단처럼 계속 올라간다면, 즉시 힙 덤프를 떠서 어떤 객체가 안 지워지고 남는지 확인해야 한다.",
      "매번 서버에 접속해 로그 파일을 열어보기 번거롭다면 Prometheus + Micrometer 같은 모니터링 도구로 jvm_gc_pause_seconds 지표를 대시보드에 띄워 두면 이상 징후를 바로 알 수 있다.",
    ],
    qa: [
      {
        q: "GC 로그에서 무엇을 확인하나요?",
        a: "크게 세 가지를 봅니다. 첫째는 프로그램이 멈춘 시간(Pause 뒤에 나오는 ms)과 얼마나 자주 멈추는지, 둘째는 청소 전후의 메모리 변화량(전->후), 셋째는 괄호 안에 적힌 청소 원인입니다. 특히 대청소(Pause Full)가 발생했는지와 청소 후에도 남는 메모리 크기가 시간이 갈수록 계속 우상향하는지를 보면 메모리 부족이나 누수를 빠르게 판단할 수 있습니다.",
      },
    ],
    related: ["GC 기본 원리", "G1과 ZGC", "메모리 누수 진단", "주요 JVM 옵션"],
  },

  "메모리 누수 진단": {
    summary: "자바에는 쓰지 않는 메모리를 알아서 치워 주는 기능(GC)이 있지만, 더 이상 쓸모없는 객체를 코드 어딘가에서 계속 붙잡고(참조하고) 있으면 청소부가 치우지 못해 메모리가 서서히 차오른다. 이렇게 메모리가 새는 현상을 모니터링 지표로 눈치채고, 힙 덤프(메모리 사진)를 분석해 범인 코드를 찾아내는 과정이 메모리 누수 진단이다.",
    level: "심화",
    tags: ["JVM", "메모리", "장애 대응"],
    updated: "2026-12-10",
    analogy:
      "사무실 책상 위에 다 쓴 서류를 쓰레기통에 넣지 않고 '나중에 쓸지 몰라'라며 서랍에 계속 쌓아 두는 직원을 떠올리면 된다. 야간 청소부(GC)는 책상이나 서랍에 잘 보관된 서류는 중요한 업무 자료라고 생각해서 절대 버리지 않는다. 결국 서류가 방 천장까지 차서 아무 일도 못 하게 된다(OutOfMemoryError). 이때 CCTV와 서랍 검사로 '누가 무슨 서류를 안 버리고 있나'를 찾아내는 것이 진단이다.",
    why: "메모리 누수는 보통 서버를 배포한 직후엔 멀쩡하다가 며칠에 걸쳐 메모리가 야금야금 차오르고, 결국 청소(GC)만 하다가 메모리 부족 에러(OutOfMemoryError)로 서버가 죽는 식으로 나타난다. 서버를 껐다 켜면 당장은 해결된 것처럼 보여서 원인을 놓치기 쉬운데, 진단 순서만 알면 정확히 어떤 코드가 메모리를 붙잡고 있는지 찾아낼 수 있다.",
    flow: [
      { title: "그래프 모양 확인", desc: "모니터링 화면에서 Heap 메모리 그래프를 본다. 정상이라면 청소가 끝날 때마다 바닥선이 비슷해야 하는데, 누수가 있으면 톱니 모양 그래프의 바닥선이 계단처럼 계속 위로 올라간다." },
      { title: "메모리 사진 찍기(힙 덤프)", desc: "jcmd 명령으로 현재 메모리 상태를 파일로 저장하거나, 아예 서버 옵션(-XX:+HeapDumpOnOutOfMemoryError)을 켜서 메모리 부족으로 죽기 직전에 자동으로 저장되게 한다." },
      { title: "제일 무거운 범인 찾기", desc: "저장한 덤프 파일을 Eclipse MAT 같은 분석 프로그램으로 열면, 어떤 객체가 가장 많은 메모리를 차지하고 있는지(Leak Suspects, Dominator Tree) 순위로 보여 준다." },
      { title: "누가 붙잡고 있는지 추적", desc: "범인 객체에서 출발해 누가 이 객체를 참조하고 있는지 거꾸로 따라가면(Path to GC Roots), 내가 짠 코드의 어떤 변수나 캐시가 문제를 일으키는지 위치가 나온다." },
      { title: "고치고 확인하기", desc: "쓸모없어진 뒤엔 참조를 끊거나 크기를 제한하도록 코드를 고친 뒤, 같은 부하를 주었을 때 메모리 바닥선이 평평하게 유지되는지 확인한다." },
    ],
    flowNote:
      "시간 간격을 두고 힙 덤프를 두 번 찍어 비교하면, 그사이에 어떤 객체가 몇 개나 늘었는지 바로 드러난다. 다만 힙 덤프를 뜨는 몇 초~수십 초 동안은 프로그램이 멈추고 Heap 크기만큼 거대한 파일이 디스크에 쓰이므로, 가급적 실제 사용자 트래픽을 잠깐 뺀 서버에서 뜨는 편이 안전하다.",
    concepts: [
      { term: "Shallow Size / Retained Size", desc: "객체 하나 자체의 순수 크기 / 그 객체가 사라졌을 때 덩달아 같이 청소될 수 있는 연결된 객체들까지의 총크기. 누수를 찾을 때는 항상 Retained Size가 큰 걸 봐야 한다." },
      { term: "Dominator Tree", desc: "어떤 객체가 다른 객체들을 혼자 독점해서 붙잡고 있는지(이 놈만 없으면 밑에 딸린 메모리도 다 지워지는지) 보여 주는 나무 구조 표." },
      { term: "흔한 누수 원인", desc: "크기 제한 없이 무한정 쌓이는 static Map/캐시, 등록만 하고 해제 안 한 이벤트 리스너, 스레드 풀에서 사용 후 remove()를 빼먹은 ThreadLocal, 닫지 않은 파일/DB 연결, 소비 속도보다 빨리 쌓이는 무제한 대기열(큐)." },
      { term: "OOM(OutOfMemoryError) 종류", desc: "에러 메시지에 따라 원인이 다르다. Java heap space(일반 객체 가득 참), Metaspace(클래스 설계도 가득 참), GC overhead limit exceeded(청소만 하느라 CPU를 다 씀), Direct buffer memory(외부 버퍼 가득 참), unable to create native thread(스레드를 너무 많이 만듦)." },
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
      "운영 서버에는 무조건 -XX:+HeapDumpOnOutOfMemoryError 옵션을 켜 두자. 그래야 밤중에 서버가 죽어도 아침에 출근해서 죽기 직전 메모리 사진을 보고 원인을 찾을 수 있다. (단, 덤프 파일이 들어갈 디스크 여유 공간도 Heap 크기 이상 넉넉해야 한다.)",
      "서버가 메모리 부족으로 이상할 때 '일단 재시작부터 하자'라고 해서 바로 껐다 켜면 증거가 다 날아간다. 재시작하기 전에 덤프 파일부터 먼저 뽑아 두는 습관이 중요하다.",
      "캐시 용도로 평범한 HashMap이나 ConcurrentHashMap을 static으로 두면 데이터가 끝없이 쌓인다. 반드시 최대 개수나 만료 시간이 있는 Caffeine 같은 캐시 라이브러리를 쓰자.",
      "힙 덤프 파일 안에는 당시 메모리에 떠 있던 사용자의 개인정보, 토큰, 비밀번호 같은 민감한 데이터도 통째로 들어 있다. 외부 웹사이트에 분석을 맡기거나 다른 사람과 공유할 때는 보안을 각별히 조심해야 한다.",
    ],
    qa: [
      {
        q: "Java에서 메모리 누수는 왜 생기나요? GC가 있는데도요.",
        a: "가비지 컬렉터(GC)는 아무도 쓰지 않고 연결이 끊어진 객체만 치울 수 있기 때문입니다. 개발자가 실제로는 더 이상 안 쓸 생각인데도 static 리스트, 만료 없는 캐시, ThreadLocal 같은 곳에 객체를 넣어 두고 비우지 않으면, GC 입장에서는 '아직 어딘가에서 쓰고 있구나'라고 판단해 영원히 치우지 못합니다. 이것이 자바에서 메모리 누수가 생기는 이유입니다.",
      },
      {
        q: "메모리 누수를 어떻게 진단하나요?",
        a: "먼저 모니터링 그래프에서 GC가 돈 뒤에도 남는 Heap 메모리(바닥선)가 점점 올라가는지 확인합니다. 누수가 의심되면 jcmd나 OOM 자동 덤프 옵션으로 힙 덤프 파일을 얻은 뒤, Eclipse MAT 도구로 열어 Retained Size가 가장 큰 객체를 찾습니다. 그다음 '누가 이 객체를 붙잡고 있는지(Path to GC Roots)' 거슬러 올라가면 문제를 일으킨 코드 위치를 정확히 찾을 수 있습니다.",
      },
    ],
    related: ["GC 기본 원리", "힙 덤프와 스레드 덤프", "GC 로그 읽기", "Heap과 Stack"],
  },

  "힙 덤프와 스레드 덤프": {
    summary: "장애가 났을 때 찍는 두 가지 핵심 증거 사진이다. 힙 덤프는 '메모리 창고에 어떤 객체들이 얼마나 쌓여 있나'를 찍은 사진이고, 스레드 덤프는 '일하는 모든 스레드(직원)가 지금 이 순간 정확히 어떤 코드 줄에서 무엇을 하고 있나'를 찍은 사진이다. 메모리가 부족하거나 새는 문제는 힙 덤프를, 서버가 멈추거나 느리고 CPU가 치솟는 문제는 스레드 덤프를 본다.",
    level: "심화",
    tags: ["JVM", "장애 대응"],
    updated: "2026-12-10",
    analogy:
      "회사에 문제가 생겨 원인을 파악하는 두 가지 방법이다. 힙 덤프는 물류 창고 전체를 사진 찍어 '도대체 왜 창고가 꽉 찼지? 어떤 박스들이 쌓여 있나?'를 확인하는 것이다. 반면 스레드 덤프는 사무실 전체를 멈춰 찍은 CCTV 사진으로, '직원 100명이 지금 일하고 있나, 아니면 누가 누구 결재를 기다리느라 다 같이 멍때리고 있나?'를 한눈에 보는 것이다.",
    why: "실무에서 '서버가 갑자기 응답을 안 해요', 'CPU 사용률이 100%에서 안 내려와요', '요청이 처리 안 되고 계속 밀려요' 같은 장애를 만나면 로그만으로는 원인이 안 보일 때가 많다. 이때 스레드 덤프 몇 장만 떠 보면 DB 연결을 기다리며 줄 서 있는지(커넥션 풀 고갈), 두 스레드가 서로를 기다리며 얼어붙었는지(데드락), 외부 API 응답을 하염없이 기다리는지 바로 드러난다.",
    flow: [
      { title: "문제 유형 고르기", desc: "메모리가 계속 늘어나고 OutOfMemoryError가 나면 힙 덤프, 서버가 느려지거나 멈추고 CPU가 높으면 스레드 덤프를 뜬다." },
      { title: "스레드 덤프 여러 번 찍기", desc: "jcmd <pid> Thread.print 명령으로 5~10초 간격으로 최소 3번 이상 찍는다. 사진 한 장만 보면 잠깐 멈칫한 건지, 정말 같은 줄에서 10초 내내 꼼짝도 안 하고 갇혀 있는 건지 구분이 안 되기 때문이다." },
      { title: "스레드 상태 살펴보기", desc: "덤프 안에서 스레드들이 RUNNABLE(열심히 실행 중), BLOCKED(남이 가진 열쇠 기다리는 중), WAITING/TIMED_WAITING(조건이나 응답 기다리는 중) 중 어디에 몰려 있는지, 똑같은 코드 줄에 몇십 개씩 멈춰 있지는 않은지 찾는다." },
      { title: "CPU 범인 연결하기", desc: "CPU가 100%라면 리눅스 top -H 명령으로 유독 CPU를 많이 먹는 스레드 번호를 찾고, 이를 16진수로 바꾼 뒤 스레드 덤프의 nid 값과 맞추면 정확히 어떤 코드가 무한 루프를 도는지 찾을 수 있다." },
    ],
    flowNote:
      "예를 들어 웹 요청을 처리하는 스레드 200개가 전부 HikariPool.getConnection 줄에서 TIMED_WAITING 상태라면 DB 커넥션 풀이 꽉 차서 줄 서 있다는 뜻이다. 또 전부 SocketInputStream.read에 멈춰 있다면 외부 API 서버가 응답을 안 주고 있다는 뜻이다. 이처럼 스레드 덤프는 '지금 프로그램이 어디서 발목 잡혀 있는지'를 정확히 알려 준다.",
    concepts: [
      { term: "jcmd", desc: "실행 중인 자바 프로그램의 상태를 들여다보는 공식 명령어 도구. 스레드 덤프(Thread.print), 힙 덤프(GC.heap_dump), 적용된 옵션 확인 등을 다 할 수 있다." },
      { term: "스레드 상태", desc: "NEW(갓 생성), RUNNABLE(일하는 중), BLOCKED(다른 스레드가 잠근 synchronized 열쇠 대기), WAITING/TIMED_WAITING(신호나 시간을 기다리며 쉬는 중), TERMINATED(일 끝남)." },
      { term: "nid(Native ID)", desc: "운영체제(OS)가 스레드에 붙인 고유 번호를 16진수로 적은 값. top -H로 찾은 범인 스레드 번호와 짝지을 때 쓴다." },
      { term: "분석 도구", desc: "힙 덤프는 Eclipse MAT이나 VisualVM을 많이 쓰고, 스레드 덤프는 fastThread 웹사이트나 IntelliJ IDEA의 분석 기능을 쓰면 깔끔하게 정리해 준다." },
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
      "장애 대응의 철칙은 '증거(스레드 덤프 3장, 필요시 힙 덤프) 먼저 확보 → 그다음 서버 재시작 → 마지막에 원인 분석'이다. 당황해서 재시작부터 누르면 왜 죽었는지 영원히 모른 채 또 같은 장애를 겪는다.",
      "직접 만든 스레드 풀에는 order-worker-1처럼 알기 쉬운 이름을 꼭 붙여 두자. 나중에 스레드 덤프를 열었을 때 pool-1-thread-1보다 어디서 난 문제인지 훨씬 빨리 찾는다.",
      "Spring Boot를 쓴다면 Actuator의 /actuator/threaddump, /actuator/heapdump 주소로도 덤프를 받을 수 있다. 단, 누구나 접속해서 서버 내부 정보를 볼 수 있으면 큰일이므로 반드시 내부망이나 관리자 인증으로 잠가 두어야 한다.",
    ],
    qa: [
      {
        q: "서버가 응답하지 않을 때 어떻게 원인을 찾나요?",
        a: "가장 먼저 5~10초 간격으로 스레드 덤프를 3번 이상 찍어서, 요청을 처리하는 스레드들이 지금 어느 코드 줄에서 무슨 상태로 머물러 있는지 확인합니다. DB 커넥션 풀 대기, 외부 API 응답 지연, 락 경합이나 데드락, 무한 루프 등이 스택 기록에 그대로 나옵니다. 만약 CPU 사용률이 높다면 top -H로 CPU를 쓰는 스레드 번호를 찾아 덤프의 nid와 맞춰 보고, 메모리 문제라면 힙 덤프를 떠서 분석합니다.",
      },
    ],
    related: ["메모리 누수 진단", "GC 로그 읽기", "주요 JVM 옵션", "커넥션 풀(HikariCP)"],
  },

  "주요 JVM 옵션": {
    summary: "자바 프로그램을 실행할 때 붙이는 설정값(JVM 옵션) 중 실무에서 꼭 알아야 할 핵심은 네 가지다. 메모리 크기 정하기(-Xms, -Xmx 또는 MaxRAMPercentage), GC 방식 고르기, GC 로그 켜기, 메모리 부족 시 덤프 파일 남기기다. 특히 Docker 같은 컨테이너 환경에서는 고정 크기 대신 전체 메모리 대비 비율(%)로 주는 옵션이 안전하다.",
    level: "중급",
    tags: ["JVM", "운영", "튜닝"],
    updated: "2026-12-10",
    analogy:
      "새 차를 출고할 때 고르는 필수 옵션표와 같다. 기름통 크기(Heap 메모리), 엔진 타입(GC 종류), 사고 났을 때 확인할 블랙박스(GC 로그와 힙 덤프)만 제대로 챙겨 넣어도 대부분의 주행은 문제없이 잘 달린다. 서스펜션 강도를 미세하게 만지는 것 같은 세부 옵션들은 실제로 주행에 이상이 확인됐을 때만 건드리는 게 좋다.",
    why: "아무 옵션 없이 Docker나 Kubernetes 컨테이너에 자바 서버를 띄우면, 메모리를 너무 좁게 잡아서 제 성능을 못 내거나 반대로 컨테이너 한도를 넘겨 강제 종료(OOMKilled)당하기 쉽다. 또 블랙박스(로그, 덤프) 옵션을 빼먹고 운영하다가 새벽에 서버가 죽으면, 왜 죽었는지 아무 기록도 남지 않아 원인을 찾을 수 없다.",
    flow: [
      { title: "메모리 크기 정하기", desc: "컨테이너 환경이면 -XX:MaxRAMPercentage=75.0처럼 비율로 준다. 일반 서버(VM)라면 -Xms와 -Xmx를 같은 크기로 맞춰 실행 도중 메모리 크기가 들쭉날쭉 변하지 않게 한다." },
      { title: "청소 방식(GC) 고르기", desc: "별일 없으면 기본값인 G1을 그대로 쓴다. 멈춤 시간을 좀 더 줄이고 싶을 때만 -XX:MaxGCPauseMillis를 조절하거나, 아주 낮은 지연이 필요하면 -XX:+UseZGC를 켠다." },
      { title: "블랙박스 켜기", desc: "-Xlog:gc*로 GC 청소 기록을 남기고, -XX:+HeapDumpOnOutOfMemoryError로 메모리 부족 시 덤프를 자동 저장하게 한다." },
      { title: "제대로 적용됐는지 확인", desc: "실행한 뒤 jcmd <pid> VM.flags 명령으로 내가 준 옵션이 컨테이너 메모리와 함께 의도대로 잘 잡혔는지 확인한다." },
    ],
    flowNote:
      "요즘 자바(Java 10 이후)는 자신이 Docker 컨테이너 안에 있다는 걸 스스로 알아챈다. 그래서 -Xmx2g처럼 숫자를 박아 두면 컨테이너 메모리 스펙을 올릴 때마다 실행 명령도 같이 고쳐야 해서 번거롭다. -XX:MaxRAMPercentage=75.0을 쓰면 컨테이너 크기에 맞춰 알아서 75%를 Heap으로 쓰고, 나머지 25%는 Metaspace, 스레드 공간, 코드 캐시 등을 위해 여유분으로 남겨 두어 안전하다.",
    concepts: [
      { term: "-Xms / -Xmx", desc: "JVM이 처음 시작할 때 잡는 Heap 크기 / 최대로 늘릴 수 있는 Heap 크기. 서버에서는 불필요한 크기 조절 비용을 줄이려고 둘을 같게 맞추는 경우가 많다." },
      { term: "-XX:MaxRAMPercentage", desc: "컨테이너가 쓸 수 있는 전체 메모리 중 최대 몇 %까지를 Heap으로 쓸지 정하는 옵션. 기본값이 25%밖에 안 돼서, 실무에서는 보통 70~75% 정도로 올려 준다." },
      { term: "-Xss", desc: "스레드 하나가 함수 호출 기록(스택)을 쌓기 위해 쓰는 메모리 크기(보통 기본 1MB). 너무 깊은 재귀 호출 때문에 StackOverflowError가 날 때 늘리거나, 스레드가 아주 많을 때 줄이기도 한다." },
      { term: "-XX:+ExitOnOutOfMemoryError", desc: "메모리 부족 에러가 나면 JVM을 어정쩡하게 살려 두지 않고 즉시 종료시키는 옵션. 그래야 Kubernetes 같은 시스템이 '어, 죽었네' 하고 깨끗한 새 서버로 빨리 재시작해 준다." },
      { term: "JAVA_TOOL_OPTIONS", desc: "실행 명령어에 옵션을 길게 적지 않고 환경 변수로 한 번에 전달하는 표준 방법. Dockerfile이나 Kubernetes 설정에서 아주 편하다." },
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
      "컨테이너 환경에서는 보통 MaxRAMPercentage를 60~75% 사이로 잡는다. 전체 메모리가 큰 컨테이너(예: 8GB 이상)라면 비율을 75~80%까지 조금 더 높여도 안전하다.",
      "GC 로그와 OOM 힙 덤프 옵션은 서버를 띄울 때 기본 세트로 항상 넣어 두자. 특히 힙 덤프 저장 경로(/dumps 등)는 컨테이너가 죽어도 사라지지 않는 외부 저장소(영구 볼륨)로 연결해 두어야 파일을 건질 수 있다.",
      "블로그나 인터넷에서 본 복잡한 GC 튜닝 옵션 수십 줄을 의미도 모른 채 복사해서 붙이지 말자. 최신 자바의 기본값이 대부분 가장 똑똑하며, 옵션은 성능 테스트에서 문제를 확인한 뒤 하나씩 바꿔 보며 검증해야 한다.",
      "CPU 할당량이 1코어 미만(예: 0.5 vCPU)으로 아주 작은 컨테이너에서는 JVM이 알아서 구형 Serial GC를 골라 버릴 수도 있다. 컨테이너를 띄운 뒤 실제로 G1이 선택됐는지 로그로 한 번 확인하는 습관이 좋다.",
    ],
    qa: [
      {
        q: "컨테이너 환경에서 JVM 메모리는 어떻게 설정하나요?",
        a: "-Xmx로 용량을 직접 고정하기보다는 -XX:MaxRAMPercentage 옵션으로 컨테이너 전체 메모리의 일정 비율(보통 75% 전후)을 지정하는 것이 좋습니다. 자바 프로그램은 객체가 들어가는 Heap 외에도 Metaspace(클래스 정보), 스레드 스택, 코드 캐시 등 바깥 메모리를 함께 쓰기 때문에, 25% 정도의 여유를 남겨 두어야 컨테이너 전체 메모리 초과로 강제 종료(OOMKilled)되는 일을 피할 수 있습니다.",
      },
    ],
    related: ["G1과 ZGC", "GC 로그 읽기", "힙 덤프와 스레드 덤프", "Metaspace"],
  },
};
