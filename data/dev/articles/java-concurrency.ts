import type { Article } from "../types";

/** Java 탭: 동시성 */
export const JAVA_CONCURRENCY_ARTICLES: Record<string, Article> = {
  "Thread와 Runnable": {
    summary: "스레드(Thread)는 프로그램 안에서 동시에 일을 처리하는 \"작업 흐름\" 하나이고, Runnable은 그 스레드가 해야 할 \"할 일 내용\"입니다. 실무에서는 스레드를 직접 하나씩 만들기보다, 할 일만 적어서 스레드 풀(미리 만들어 둔 작업자 묶음)에 맡깁니다.",
    level: "기초",
    tags: ["동시성", "스레드"],
    updated: "2026-12-10",
    analogy:
      "Runnable은 \"요리 레시피 메모\"이고, Thread는 \"그 메모를 들고 실제로 요리하는 직원\"입니다. 주문이 들어올 때마다 새 직원을 채용하면(new Thread) 채용 비용과 시간이 너무 큽니다. 그래서 주방에 직원 몇 명을 미리 뽑아 두고, 주문서(Runnable)만 건네주는 방식(스레드 풀)을 씁니다.",
    why: "사용자 요청이 올 때마다 new Thread()로 스레드를 계속 새로 만들면, 스레드 하나가 차지하는 메모리와 생성 시간 때문에 서버가 금방 느려지거나 멈출 수 있습니다. 또 start() 대신 run()을 잘못 부르거나 종료 신호(인터럽트)를 처리하지 않으면, 동시에 실행되지 않거나 프로그램이 꺼지지 않고 계속 남아 있는 버그가 생깁니다.",
    flow: [
      { title: "할 일 적기", desc: "Runnable(결과를 돌려주지 않는 일)이나 Callable(결과를 돌려주거나 에러를 알릴 수 있는 일)로 실행할 코드를 준비합니다." },
      { title: "작업자 출발", desc: "thread.start()를 부르면 운영체제가 새 스레드를 하나 만들고, 그 안에서 run()이 실행됩니다." },
      { title: "나란히 실행", desc: "원래 일하던 main 스레드와 새로 만든 스레드가 각자 동시에 움직입니다. 어느 쪽이 먼저 끝날지는 상황에 따라 매번 달라집니다." },
      { title: "마무리와 기다리기", desc: "run() 안의 코드가 다 끝나면 스레드도 종료됩니다. 다른 스레드가 끝날 때까지 기다려야 할 때는 join()을 부릅니다." },
    ],
    flowNote:
      "thread.run()을 직접 부르면 새 스레드가 만들어지지 않고, 지금 실행 중인 스레드가 혼자 순서대로 메서드를 실행해 버립니다. 새 스레드에서 동시에 돌리고 싶다면 반드시 start()를 호출해야 합니다.",
    concepts: [
      { term: "Runnable / Callable", desc: "둘 다 스레드에 맡길 \"할 일\"을 담는 인터페이스입니다. Runnable의 run()은 결과값을 돌려줄 수 없고, Callable의 call()은 결과값을 돌려줄 수 있어 Future(나중에 결과를 꺼낼 수 있는 교환권)로 받아옵니다." },
      { term: "start vs run", desc: "start()는 새 작업자(스레드)를 불러서 일을 시키는 것이고, run()은 새 작업자를 부르지 않고 내가 직접 그 일을 처리하는 일반 메서드 호출입니다." },
      { term: "데몬 스레드", desc: "일반 스레드가 모두 끝나면 프로그램이 종료될 때 함께 자동으로 꺼지는 \"보조\" 스레드입니다. 로그 기록이나 청소 작업처럼 혼자 남아 있으면 안 되는 일에 씁니다." },
      { term: "인터럽트", desc: "스레드에게 \"이제 그만 멈춰 줘\"라고 신호를 보내는 협조적 취소 방식입니다. 강제로 끄는 게 아니라 스레드가 스스로 신호를 확인하고 안전하게 정리한 뒤 멈춥니다." },
    ],
    code: [
      {
        file: "ThreadDemo.java",
        lang: "Java 21",
        code: `Runnable task = () -> System.out.println("작업 실행: " + Thread.currentThread().getName());

Thread t = new Thread(task, "worker-1");
t.run();     // 작업 실행: main       ← 새 스레드 아님
t.start();   // 작업 실행: worker-1   ← 새 스레드에서 실행
t.join();    // worker-1 종료까지 대기

// 인터럽트로 협조적 취소
Thread poller = new Thread(() -> {
    while (!Thread.currentThread().isInterrupted()) {
        try {
            poll();
            Thread.sleep(1000);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();   // ✅ 인터럽트 상태 복구 후 종료
            break;
        }
    }
});
poller.start();
poller.interrupt();

// ✅ 실무: 직접 만들지 말고 스레드 풀에 맡기기
ExecutorService pool = Executors.newFixedThreadPool(4);
Future<Integer> f = pool.submit(() -> 1 + 1);     // Callable
System.out.println(f.get());                       // 2
pool.shutdown();`,
      },
    ],
    points: [
      "실제 웹 서비스 코드에서는 new Thread()를 직접 쓰지 않고, 스레드 풀이나 Spring의 @Async, TaskExecutor 같은 도구에 작업을 맡깁니다.",
      "InterruptedException(대기 중 멈춤 신호가 왔다는 예외)을 잡았을 때 아무것도 안 하고 넘어가면 취소 신호가 사라집니다. 최소한 Thread.currentThread().interrupt()로 멈춤 요청을 받았다는 표시를 다시 남겨 두어야 합니다.",
      "스레드를 만들 때 \"worker-1\"처럼 의미 있는 이름을 붙여 두면, 나중에 오류가 났을 때 로그나 상태 화면(스레드 덤프)에서 어떤 작업이 문제인지 훨씬 빨리 찾을 수 있습니다.",
      "Java 21부터는 네트워크 통신이나 DB(데이터베이스) 조회처럼 기다리는 시간이 많은 작업을 아주 많이 처리할 때, 훨씬 가벼운 가상 스레드(Virtual Thread)를 쓰면 스레드 개수 걱정을 크게 줄일 수 있습니다.",
    ],
    qa: [
      {
        q: "start()와 run()의 차이는?",
        a: "start()는 JVM(자바 실행 환경)에 요청해 진짜 새 스레드를 하나 만들고, 그 새 스레드가 run()을 실행하게 합니다. 반면 run()을 직접 호출하면 새 스레드가 전혀 생기지 않고, 현재 스레드 안에서 평범한 메서드를 호출한 것처럼 순서대로 실행됩니다.",
      },
      {
        q: "Runnable과 Callable의 차이는?",
        a: "Runnable의 run()은 일을 끝낸 뒤 결과값을 돌려줄 수 없고, 체크 예외(Checked Exception, 반드시 처리해야 하는 예외)를 밖으로 던질 수도 없습니다. Callable의 call()은 결과를 반환할 수 있고 예외도 던질 수 있어서, 스레드 풀(ExecutorService)에 맡기면 Future라는 결과표로 결과나 예외를 받아볼 수 있습니다.",
      },
    ],
    related: ["ExecutorService", "synchronized", "Virtual Thread"],
  },

  "synchronized": {
    summary: "synchronized는 여러 스레드가 같은 데이터를 동시에 건드리지 못하도록, 한 번에 한 스레드만 코드 블록이나 메서드를 실행하게 막아 주는 자바의 기본 잠금장치입니다. 잠금을 풀고 나갈 때 바뀐 값도 다른 스레드에게 정확히 보이게 해 줍니다.",
    level: "중급",
    tags: ["동시성", "락"],
    updated: "2026-12-10",
    analogy:
      "열쇠가 딱 하나뿐인 1인용 카페 화장실과 같습니다. 열쇠(모니터 락)를 집은 손님만 문 안에 들어갈 수 있고, 그사이 다른 손님들은 문 앞에서 기다립니다(BLOCKED 상태). 먼저 들어간 사람이 나와서 열쇠를 제자리에 걸어야 다음 손님이 열쇠를 들고 들어갈 수 있습니다.",
    why: "예를 들어 count++처럼 간단해 보이는 코드도 실제로는 \"값 읽기 → 1 더하기 → 다시 저장하기\" 세 단계로 나뉩니다. 두 스레드가 동시에 실행하면 둘 다 0을 읽고 1을 저장해서, 두 번 더했는데 결과가 1이 되는 사고가 납니다. 반대로 꼭 필요하지 않은 코드까지 전부 잠그면 다른 스레드들이 줄줄이 기다리느라 서버 전체가 느려집니다.",
    flow: [
      { title: "열쇠 확인(락 획득 시도)", desc: "스레드가 synchronized 구간에 들어가려면 지정된 객체에 붙어 있는 열쇠(모니터 락)를 먼저 손에 넣어야 합니다." },
      { title: "줄 서서 대기", desc: "이미 다른 스레드가 열쇠를 가지고 있다면, 열쇠가 반납될 때까지 BLOCKED(잠금 대기) 상태로 멈춰 기다립니다." },
      { title: "안전하게 실행", desc: "열쇠를 얻은 스레드 딱 하나만 중괄호 안의 코드(동시에 실행되면 안 되는 구역, 즉 임계 영역)를 실행합니다." },
      { title: "열쇠 반납과 값 공유", desc: "블록이 끝나면(예외가 터져도) 열쇠는 자동으로 풀리고, 그 안에서 바꾼 데이터는 메인 메모리(공용 저장소)에 반영되어 다음 스레드도 최신 값을 보게 됩니다." },
    ],
    flowNote:
      "메서드 선언에 synchronized를 붙이면 인스턴스 메서드는 this(자기 자신 객체), static 메서드는 클래스 객체 전체를 열쇠로 씁니다. 대신 필요한 부분만 synchronized (전용락객체) { ... }로 감싸면 잠그는 범위를 좁혀서 성능 저하를 줄일 수 있습니다.",
    concepts: [
      { term: "모니터 락", desc: "모든 자바 객체가 기본으로 하나씩 가지고 있는 보이지 않는 열쇠입니다. synchronized는 이 열쇠를 얻고 반납하는 방식으로 동작합니다." },
      { term: "임계 영역", desc: "여러 스레드가 동시에 들어가면 값이 꼬이기 때문에, 반드시 한 번에 한 스레드만 실행해야 하는 코드 구역입니다." },
      { term: "재진입성", desc: "이미 열쇠를 쥔 스레드가 같은 열쇠가 필요한 다른 synchronized 메서드를 또 부를 때, 자기 자신한테 막히지 않고 바로 들어갈 수 있는 성질입니다." },
      { term: "가시성 보장", desc: "잠금을 풀기 전에 바꾼 값은, 다음에 같은 열쇠를 얻어 들어오는 스레드에게 무조건 최신 값으로 보인다는 규칙(happens-before)입니다." },
      { term: "wait / notify", desc: "열쇠를 쥔 상태에서 조건이 맞을 때까지 잠깐 비켜서 기다리거나(wait) 기다리는 스레드를 깨우는(notify) 오래된 방식입니다. 요즘은 concurrent 패키지의 편리한 도구를 더 많이 씁니다." },
    ],
    code: [
      {
        file: "SyncDemo.java",
        lang: "Java 21",
        code: `class Counter {
    private int count = 0;
    private final Object lock = new Object();        // 외부에 노출되지 않는 전용 락 객체

    public void increment() {
        synchronized (lock) {                        // 임계 영역을 최소 범위로
            count++;
        }
    }
    public int get() {
        synchronized (lock) { return count; }        // 읽기도 같은 락으로 (가시성)
    }
}

// ❌ 락 범위가 너무 넓음: 느린 I/O 동안 다른 스레드가 모두 대기
public synchronized void process(Request r) {
    validate(r);
    callExternalApi(r);     // 2초
    count++;
}

// ✅ 공유 상태를 건드리는 부분만 잠금
public void processBetter(Request r) {
    validate(r);
    callExternalApi(r);
    synchronized (lock) { count++; }
}

// ⚠️ 서버가 여러 대면 synchronized는 소용없다: JVM 하나 안에서만 동작
// → DB 락(SELECT ... FOR UPDATE), 원자적 UPDATE, Redis 분산 락으로 해결`,
      },
    ],
    points: [
      "잠그는 범위는 공유 변수를 읽고 고치는 최소한의 줄로만 좁힙니다. 잠금 안에서 외부 API(외부 서버 연동) 호출이나 DB 조회처럼 오래 기다리는 작업을 하면 다른 요청이 전부 멈춥니다.",
      "단순한 숫자 세기(count++)라면 synchronized로 줄 세우는 것보다 AtomicInteger나 LongAdder를 쓰는 것이 훨씬 빠릅니다.",
      "synchronized는 자바 프로그램(JVM) 한 대 안에서만 통합니다. 서버를 2대 이상 띄워 운영한다면 DB 잠금이나 Redis 분산 락 같은 외부 저장소 기반 잠금이 필요합니다.",
      "Java 21의 가상 스레드 환경에서는 synchronized 안에서 오래 기다리는 I/O(네트워크·DB 통신)를 하면 실제 OS 스레드까지 묶이는 문제(pinning)가 있었습니다. Java 24에서 해결됐고, 그 이전 버전에서는 ReentrantLock을 권장합니다.",
    ],
    qa: [
      {
        q: "synchronized의 동작 원리는?",
        a: "모든 자바 객체가 가진 내장 열쇠(모니터 락)를 사용합니다. 한 스레드가 그 열쇠를 얻어 보호 구역에 들어가면 다른 스레드들은 열쇠가 풀릴 때까지 기다립니다. 나갈 때는 열쇠를 자동으로 돌려주면서 바뀐 내용을 메인 메모리에 반영하므로, 동시에 겹치지 않게 실행하는 것(원자성)과 바뀐 값이 남에게도 보이는 것(가시성)을 한꺼번에 해결합니다.",
      },
    ],
    related: ["Atomic과 Lock", "volatile과 메모리 가시성", "Thread와 Runnable", "ConcurrentHashMap"],
  },

  "volatile과 메모리 가시성": {
    summary: "CPU(컴퓨터의 계산 두뇌)가 여러 개인 환경에서는 한 스레드가 변수 값을 바꿔도 CPU 개인 캐시(임시 메모장)에만 남아 다른 스레드에 바로 안 보일 수 있습니다. volatile은 \"이 변수는 항상 공용 메모리에서 최신 값으로 읽고 쓰라\"고 약속해 값 공유 문제(가시성)를 해결해 주지만, count++ 같은 복합 연산의 동시 충돌까지 막아 주지는 않습니다.",
    level: "심화",
    tags: ["동시성", "메모리 모델"],
    updated: "2026-12-10",
    analogy:
      "팀원들이 공용 엑셀 파일 사본을 각자 컴퓨터 바탕화면에 받아 놓고 일하는 상황과 같습니다. 팀장님이 자기 사본에 \"작업 중단!\"이라고 적어 놔도, 다른 팀원은 자기 바탕화면 사본만 보고 계속 일을 합니다. volatile은 \"이 칸만큼은 사본 쓰지 말고 무조건 공용 클라우드 원본에서 바로 보고 바로 고쳐라\"고 지정하는 표시입니다.",
    why: "스레드를 멈추려고 running = false로 바꿨는데도 작업 스레드가 끝없이 계속 도는 버그나, 싱글톤 객체를 만들 때 초기화가 반쯤만 끝난 객체가 다른 스레드에 노출되는 버그가 바로 이 메모리 가시성과 실행 순서 재배치 때문에 생깁니다. 내 컴퓨터에서는 잘 되다가 실제 서버에서 가끔 터지기 때문에 원리를 꼭 알아둬야 합니다.",
    flow: [
      { title: "캐시와 순서 바꾸기", desc: "CPU와 자바 실행기(JIT, 자주 쓰는 코드를 빠르게 번역하는 엔진)는 속도를 높이려고 변수를 임시 캐시에 보관하거나, 혼자 실행할 때 결과가 같으면 코드 순서를 몰래 바꾸기도 합니다." },
      { title: "안 보이는 문제", desc: "스레드 A가 running = false로 바꿔도 자기 캐시에만 머물러 있으면, 스레드 B는 자기 캐시에 있던 옛날 값 true를 계속 읽습니다." },
      { title: "volatile 적용", desc: "volatile을 붙이면 값을 쓸 때 바로 메인 메모리에 밀어 넣고, 읽을 때도 항상 메인 메모리 기준 최신 값을 가져옵니다. 앞뒤 코드 순서가 함부로 뒤섞이는 것도 막아 줍니다." },
      { title: "여전한 한계", desc: "count++(읽기 → 더하기 → 쓰기)처럼 여러 단계로 나뉜 작업은 volatile을 붙여도 중간에 다른 스레드가 끼어들 수 있습니다. 이런 연산은 Atomic 클래스나 락으로 보호해야 합니다." },
    ],
    flowNote:
      "자바 메모리 모델(JMM)에서는 \"먼저 일어난 작업의 결과가 다음 작업에 반드시 보인다\"는 약속을 happens-before 관계라고 부릅니다. volatile 쓰기 → 같은 변수 volatile 읽기, 잠금 해제 → 같은 잠금 획득, Thread.start() → 그 스레드 안의 실행 등이 모두 이 보장 관계에 속합니다.",
    concepts: [
      { term: "가시성", desc: "한 스레드가 바꾼 변수 값을 다른 스레드가 즉시 볼 수 있는지 여부입니다." },
      { term: "원자성", desc: "어떤 작업이 중간에 끊기거나 다른 스레드가 끼어들 틈 없이, 마치 한 번의 동작처럼 완전히 끝나는 성질입니다." },
      { term: "재정렬", desc: "컴파일러나 CPU가 성능을 높이기 위해 명령어 순서를 바꾸는 최적화입니다. 스레드 혼자 돌 때는 결과가 같지만, 다른 스레드가 중간에 보면 순서가 꼬인 것처럼 보일 수 있습니다." },
      { term: "happens-before", desc: "자바 메모리 모델이 보장하는 \"A 작업에서 바꾼 내용이 B 작업에서 반드시 보인다\"는 순서 규칙입니다." },
    ],
    code: [
      {
        file: "VisibilityDemo.java",
        lang: "Java 21",
        code: `// ❌ volatile 없음: JIT가 while(true)로 최적화해 영원히 안 멈출 수 있다
class Worker implements Runnable {
    private boolean running = true;
    public void stop() { running = false; }
    public void run() { while (running) { /* 작업 */ } }
}

// ✅ 상태 플래그에는 volatile
class SafeWorker implements Runnable {
    private volatile boolean running = true;
    public void stop() { running = false; }
    public void run() { while (running) { /* 작업 */ } }
}

// ❌ volatile은 원자성을 보장하지 않는다
private volatile int count;
void inc() { count++; }            // 여전히 경쟁 상태
// ✅
private final AtomicInteger safeCount = new AtomicInteger();
void incSafe() { safeCount.incrementAndGet(); }

// 더블 체크 락킹: volatile이 없으면 생성자가 끝나기 전 참조가 보일 수 있다
class Lazy {
    private static volatile Lazy instance;
    static Lazy get() {
        if (instance == null) {
            synchronized (Lazy.class) {
                if (instance == null) instance = new Lazy();
            }
        }
        return instance;
    }
}`,
      },
    ],
    points: [
      "volatile은 \"한 스레드가 상태 값을 바꾸고, 다른 스레드들은 그 값을 읽기만 하는\" 멈춤 플래그(running)나 설정 교체에 딱 맞습니다.",
      "여러 스레드가 동시에 값을 고치거나, 현재 값을 보고 계산해서 다시 넣는 작업(count++)은 반드시 Atomic 클래스나 락을 써야 합니다.",
      "일반적인 웹 서비스 코드를 짤 때는 volatile을 직접 쓸 일이 많지 않습니다. 이미 안전하게 만들어진 ConcurrentHashMap, Atomic 클래스, 불변 객체를 쓰는 편이 훨씬 실수가 적습니다.",
    ],
    qa: [
      {
        q: "volatile 키워드의 역할은?",
        a: "변수를 읽고 쓸 때 각 CPU의 임시 캐시에만 의존하지 않고 메인 메모리와 동기화해, 모든 스레드가 항상 최신 값을 보도록 보장합니다(가시성). 또한 volatile 변수 앞뒤로 컴파일러가 명령어 순서를 함부로 바꾸는 것도 막아 줍니다. 단, count++처럼 읽고 고쳐 쓰는 여러 단계가 섞인 작업의 동시 충돌(원자성)은 막지 못하므로 Atomic 클래스나 락이 따로 필요합니다.",
      },
    ],
    related: ["synchronized", "Atomic과 Lock", "Thread와 Runnable"],
  },

  "ExecutorService": {
    summary: "ExecutorService는 스레드를 미리 만들어 두고 관리하면서 우리가 맡긴 작업을 대신 실행해 주는 \"스레드 풀(작업자 관리소)\" 인터페이스입니다. 스레드를 매번 새로 만들지 않고 재사용해 주고, 동시에 돌 수 있는 작업 수 제한, 결과값 받기(Future), 안전한 종료 기능까지 한 번에 제공합니다.",
    level: "중급",
    tags: ["동시성", "스레드 풀"],
    updated: "2026-12-10",
    analogy:
      "고객센터(콜센터)와 같습니다. 상담원(스레드) 수를 10명으로 정해 두면, 전화(작업)가 왔을 때 쉬고 있는 상담원이 바로 받습니다. 10명이 모두 통화 중이면 다음 전화는 대기열(큐)에서 기다립니다. 대기열 자리마저 꽉 차면 \"잠시 후 다시 걸어 주세요\"라는 안내(거절 정책)를 내보냅니다.",
    why: "스레드 풀 설정을 대충 하면 서버가 느려지거나 메모리 부족(OOM, Out Of Memory)으로 서버가 다운됩니다. 예를 들어 Executors.newFixedThreadPool은 대기열 크기가 무제한이라 요청이 밀리면 메모리가 터질 때까지 쌓이고, newCachedThreadPool은 스레드를 제한 없이 만들어 서버를 마비시킵니다. Spring의 @Async와 TaskExecutor도 내부적으로는 이 구조를 씁니다.",
    flow: [
      { title: "작업 맡기기", desc: "submit(task)(결과표를 받고 싶을 때)나 execute(task)(실행만 시킬 때)로 스레드 풀에 할 일을 넘깁니다." },
      { title: "기본 인원 투입", desc: "현재 일하는 스레드가 기본 인원(core) 수보다 적으면, 대기열에 넣지 않고 바로 스레드를 만들어 실행합니다." },
      { title: "대기줄 서기", desc: "기본 스레드가 모두 바쁘면, 새로 들어온 작업은 대기열(큐)에 줄을 서서 빈 스레드가 날 때까지 기다립니다." },
      { title: "추가 인원 투입", desc: "대기열까지 꽉 차면 그때서야 최대 인원(max) 한도까지 임시 스레드를 추가로 더 만듭니다." },
      { title: "거절 처리", desc: "최대 스레드도 다 바쁘고 대기열도 꽉 찼다면, 미리 정해 둔 거절 정책(예외 던지기, 요청한 스레드가 직접 실행하기 등)대로 처리합니다." },
    ],
    flowNote:
      "주의할 점은 대기열(큐) 크기 제한을 두지 않고 무제한으로 설정하면, 큐가 절대 꽉 차지 않기 때문에 최대 인원(max)까지 추가 스레드가 평생 만들어지지 않고 대기열만 끝없이 커집니다. 실무에서 ThreadPoolExecutor를 만들 때는 반드시 큐 크기에 상한을 두어야 합니다.",
    concepts: [
      { term: "ThreadPoolExecutor", desc: "기본 스레드 수(core), 최대 스레드 수(max), 쉬는 스레드 유지 시간(keepAlive), 대기열 크기, 거절 정책을 직접 세밀하게 정할 수 있는 표준 스레드 풀 구현체입니다." },
      { term: "Future", desc: "비동기 작업이 끝난 뒤 결과를 꺼내 보는 \"교환권\"입니다. get()을 부르면 결과가 나올 때까지 멈춰 기다리므로, 무한 대기하지 않게 반드시 제한 시간(타임아웃)을 함께 적어야 합니다." },
      { term: "거절 정책", desc: "대기열과 스레드가 모두 꽉 찼을 때의 대응 규칙입니다. 예외를 내는 AbortPolicy(기본값) 외에, 작업을 맡긴 스레드가 직접 실행해 유입 속도를 늦추는 CallerRunsPolicy가 실무에서 자주 쓰입니다." },
      { term: "shutdown / awaitTermination", desc: "\"새 작업은 더 안 받고, 지금 하던 일만 마저 끝낸 뒤 종료해 달라\"는 안전한 종료 절차입니다. 서버가 꺼질 때 작업이 중간에 잘리지 않도록 꼭 호출해야 합니다." },
      { term: "풀 크기 기준", desc: "CPU 계산만 계속하는 작업은 CPU 코어 수와 비슷하게 잡고, DB 조회나 외부 API 호출처럼 기다리는 시간이 긴 I/O(입출력) 작업은 코어 수보다 더 크게 잡아 측정하며 맞춥니다." },
    ],
    code: [
      {
        file: "PoolConfig.java",
        lang: "Java 21",
        code: `// ❌ 무제한 큐: 처리보다 유입이 빠르면 큐가 끝없이 늘어 OOM
ExecutorService risky = Executors.newFixedThreadPool(10);

// ✅ 직접 구성: 큐 제한 + 거절 정책 + 이름
ThreadPoolExecutor pool = new ThreadPoolExecutor(
    10, 20,                                   // core, max
    60, TimeUnit.SECONDS,                     // max 초과분 유휴 시 정리
    new ArrayBlockingQueue<>(500),            // 큐 크기 제한
    Thread.ofPlatform().name("report-", 0).factory(),
    new ThreadPoolExecutor.CallerRunsPolicy() // 넘치면 호출자가 직접 실행 → 유입 속도 조절
);

// 여러 작업 결과 모으기 (타임아웃 필수)
List<Callable<Report>> tasks = ids.stream().<Callable<Report>>map(id -> () -> build(id)).toList();
List<Future<Report>> futures = pool.invokeAll(tasks, 5, TimeUnit.SECONDS);

// 종료
pool.shutdown();
if (!pool.awaitTermination(30, TimeUnit.SECONDS)) pool.shutdownNow();

// Java 19+: ExecutorService는 AutoCloseable → try-with-resources로 자동 종료·대기
try (ExecutorService es = Executors.newVirtualThreadPerTaskExecutor()) {
    es.submit(() -> sendMail(user));
}`,
      },
      {
        file: "AsyncConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@EnableAsync
class AsyncConfig {
    @Bean
    ThreadPoolTaskExecutor mailExecutor() {
        ThreadPoolTaskExecutor ex = new ThreadPoolTaskExecutor();
        ex.setCorePoolSize(5);
        ex.setMaxPoolSize(10);
        ex.setQueueCapacity(200);
        ex.setThreadNamePrefix("mail-");
        ex.setWaitForTasksToCompleteOnShutdown(true);   // 종료 시 남은 작업 처리
        ex.setAwaitTerminationSeconds(30);
        return ex;
    }
}`,
      },
    ],
    points: [
      "Executors.newFixedThreadPool이나 newCachedThreadPool 같은 간편 메서드는 대기열이나 스레드 수가 무제한이라 운영 서버에서는 위험합니다. ThreadPoolExecutor나 Spring의 ThreadPoolTaskExecutor로 상한을 꼭 정하세요.",
      "메일 발송용 풀, 리포트 생성용 풀처럼 성격이 다른 작업은 스레드 풀을 따로 나눕니다. 한쪽 작업이 외부 서버 장애로 막혀도 다른 기능까지 마비되지 않게 하기 위해서입니다.",
      "Future.get()으로 결과를 기다릴 때는 항상 get(5, TimeUnit.SECONDS)처럼 제한 시간(타임아웃)을 걸어 무한 대기를 막습니다.",
      "운영 중에는 현재 일하는 스레드 수, 대기열에 쌓인 작업 수, 거절된 횟수를 모니터링 지표로 확인해야 병목을 빨리 잡을 수 있습니다.",
    ],
    qa: [
      {
        q: "ThreadPoolExecutor의 동작 순서는?",
        a: "작업이 들어오면 먼저 기본 스레드(core) 수만큼은 바로 스레드를 만들어 실행합니다. 기본 스레드가 모두 바쁘면 대기열(큐)에 작업을 넣습니다. 대기열마저 가득 차면 그때 최대 스레드(max) 수까지 스레드를 추가로 생성하고, 최대 스레드와 대기열이 모두 꽉 차면 거절 정책을 실행합니다. 그래서 대기열을 무제한으로 두면 최대 스레드 설정이 아예 작동하지 않습니다.",
      },
    ],
    related: ["Thread와 Runnable", "CompletableFuture", "Virtual Thread", "@Async와 스케줄링"],
  },

  "CompletableFuture": {
    summary: "CompletableFuture는 시간이 걸리는 비동기 작업이 끝났을 때 이어서 할 일(콜백)을 연결하거나, 여러 작업을 동시에 시켜 놓고 \"모두 끝나면 합치기\", \"제일 먼저 끝난 것 쓰기\" 등을 쉽게 작성할 수 있게 해 주는 도구입니다. 결과를 기다리며 스레드를 멈춰 세우지 않고도 깔끔한 비동기 흐름을 만들 수 있습니다.",
    level: "중급",
    tags: ["동시성", "비동기"],
    updated: "2026-12-10",
    analogy:
      "배달 앱에서 치킨, 피자, 음료를 세 가게에 한꺼번에 주문(supplyAsync)하는 것과 같습니다. 치킨이 도착할 때까지 기다렸다가 피자를 시키는 게 아니라, 세 곳에 동시에 주문해 두고 다 도착하면(allOf) 한 상에 차려 먹습니다. 만약 한 가게가 품절로 취소되면 미리 정해 둔 대체 메뉴(exceptionally)로 대신 내놓을 수도 있습니다.",
    why: "상품 상세 페이지를 띄우기 위해 상품 정보(0.2초), 리뷰(0.3초), 재고(0.15초)를 각각 다른 서버에서 가져온다고 해 봅시다. 순서대로 하나씩 호출하면 총 0.65초가 걸리지만, 동시에 호출하면 가장 오래 걸리는 0.3초 남짓이면 화면을 그릴 수 있습니다. 외부 API(다른 서버 연동)를 여러 번 불러야 하는 백엔드 서비스에서 응답 속도를 크게 줄여 줍니다.",
    flow: [
      { title: "동시에 일 시작", desc: "supplyAsync(작업, 실행기)를 부르면 지정한 스레드 풀에서 작업이 바로 시작되고, 본체는 기다리지 않고 CompletableFuture(결과 약속표)를 즉시 받습니다." },
      { title: "결과 이어 붙이기", desc: "작업이 끝나면 실행할 후속 작업을 thenApply(결과값 변환), thenCompose(결과로 또 다른 비동기 작업 시작), thenCombine(두 작업 결과 합치기)으로 연결합니다." },
      { title: "여러 작업 묶기", desc: "allOf로 \"전부 다 끝날 때까지\", 또는 anyOf로 \"하나라도 먼저 끝날 때까지\" 여러 작업을 한데 묶습니다." },
      { title: "실패 대비와 시간 제한", desc: "exceptionally·handle로 에러가 났을 때 대신 줄 기본값을 정하고, orTimeout·completeOnTimeout으로 지정 시간 안에 안 끝나면 끊도록 안전장치를 답니다." },
    ],
    flowNote:
      "supplyAsync에 두 번째 인자로 전용 실행기(스레드 풀)를 넘기지 않으면 자바 공용 풀(ForkJoinPool.commonPool())을 씁니다. 이 공용 풀은 크기가 작아서, 여기에 외부 API 호출 같은 오래 기다리는 작업을 넣으면 병렬 스트림 등 프로그램의 다른 곳까지 함께 느려지므로 I/O(입출력)용 전용 스레드 풀을 따로 넘겨야 합니다.",
    concepts: [
      { term: "supplyAsync / runAsync", desc: "supplyAsync는 결과를 돌려주는 비동기 작업을, runAsync는 결과값 없이 실행만 하는 비동기 작업을 시작합니다." },
      { term: "thenApply vs thenCompose", desc: "값을 받아서 일반 값으로 바꾸면 thenApply(리스트의 map과 비슷), 값을 받아서 또 다른 CompletableFuture 비동기 작업을 이어서 해야 하면 thenCompose(flatMap과 비슷)를 씁니다." },
      { term: "join vs get", desc: "둘 다 작업이 끝날 때까지 기다려 결과를 꺼냅니다. get()은 예외 처리를 강제(try-catch 필수)하고, join()은 예외 처리를 강제하지 않는 런타임 예외(CompletionException)를 던져서 람다식 안에서 쓰기 편합니다." },
      { term: "orTimeout", desc: "Java 9부터 추가된 기능으로, 정한 시간 안에 작업이 끝나지 않으면 자동으로 TimeoutException(시간 초과 예외) 실패 처리로 끝내 줍니다." },
    ],
    code: [
      {
        file: "ProductPageService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class ProductPageService {
    private final ProductClient productClient;
    private final ReviewClient reviewClient;
    private final StockClient stockClient;
    private final Executor ioExecutor;          // I/O 전용 실행기 (또는 가상 스레드 실행기)

    public ProductPage get(long id) {
        var product = CompletableFuture.supplyAsync(() -> productClient.get(id), ioExecutor);
        var reviews = CompletableFuture.supplyAsync(() -> reviewClient.top(id), ioExecutor)
            .completeOnTimeout(List.of(), 300, TimeUnit.MILLISECONDS)   // 느리면 빈 리뷰로
            .exceptionally(e -> List.of());                             // 실패해도 페이지는 보여 줌
        var stock = CompletableFuture.supplyAsync(() -> stockClient.count(id), ioExecutor)
            .orTimeout(500, TimeUnit.MILLISECONDS);                     // 필수 정보: 실패 시 예외

        return CompletableFuture.allOf(product, reviews, stock)
            .thenApply(v -> new ProductPage(product.join(), reviews.join(), stock.join()))
            .join();
    }
}

// 순차 호출: 200ms + 300ms + 150ms = 650ms
// 동시 호출: max(200, 300, 150) ≈ 300ms`,
      },
    ],
    points: [
      "외부 통신이나 DB 조회를 할 때는 반드시 두 번째 인자로 I/O 전용 Executor(스레드 풀)를 넘겨 공용 풀이 막히지 않게 합니다.",
      "모든 비동기 호출에는 시간 제한(타임아웃)을 걸어야 합니다. 연결된 여러 작업 중 하나만 응답을 안 줘도 전체 요청이 무한정 멈출 수 있습니다.",
      "리뷰나 추천 상품 같은 부가 정보는 실패하거나 늦으면 빈 목록으로 대체하고, 재고나 결제처럼 꼭 필요한 정보만 예외를 던지게 설계하면 부분 장애가 전체 서비스 장애로 번지지 않습니다.",
      "작업이 다른 스레드로 넘어가기 때문에, 현재 스레드에만 저장되어 있던 정보(ThreadLocal: 로그인 사용자 정보, 트랜잭션, 로그 추적용 MDC 등)는 자동으로 따라가지 않습니다. 필요하면 값을 꺼내 명시적으로 넘겨주어야 합니다.",
      "Java 21 이상을 쓴다면 복잡한 콜백 체인 대신 가상 스레드(Virtual Thread) 위에서 평범한 동기 코드로 작성해도 비슷한 동시 처리 성능을 낼 수 있습니다.",
    ],
    qa: [
      {
        q: "Future와 CompletableFuture의 차이는?",
        a: "기본 Future는 작업 결과를 꺼내려면 get()을 불러 끝날 때까지 멈춰 기다려야 하고, 작업이 끝난 뒤 다음 일을 자동으로 이어 붙이거나 여러 Future를 묶어 조합하기 어렵습니다. CompletableFuture는 thenApply, thenCompose, allOf 같은 메서드로 후속 작업을 선언적으로 연결·조합할 수 있고, 예외 대체와 타임아웃 처리도 훨씬 깔끔하게 작성할 수 있습니다.",
      },
    ],
    related: ["ExecutorService", "Virtual Thread", "Structured Concurrency", "병렬 스트림 주의점"],
  },

  "ConcurrentHashMap": {
    summary: "ConcurrentHashMap은 여러 스레드가 동시에 값을 읽고 써도 데이터가 깨지지 않는 안전한 HashMap입니다. 읽을 때는 잠금 없이 빠르게 읽고, 쓸 때도 맵 전체가 아니라 데이터가 들어갈 칸(버킷) 단위만 살짝 잠그기 때문에 Hashtable이나 synchronizedMap보다 훨씬 빠릅니다.",
    level: "중급",
    tags: ["동시성", "컬렉션"],
    updated: "2026-12-10",
    analogy:
      "Hashtable은 사물함실 출입문 전체에 자물쇠 하나만 걸어 놓은 것과 같아서, 1번 사물함을 쓰는 동안 50번 사물함을 쓰려는 사람도 밖에서 기다려야 합니다. 반면 ConcurrentHashMap은 사물함 각 칸마다 자물쇠가 따로 달려 있어 서로 다른 칸을 쓰는 사람들은 동시에 여닫을 수 있고, 안에 뭐가 들었는지 보기만 하는 사람은 자물쇠 없이도 바로 들여다볼 수 있습니다.",
    why: "여러 사용자가 동시에 접속하는 서버에서 조회수 카운터, 임시 메모리 캐시, 세션 목록 등에 일반 HashMap을 쓰면 데이터가 중간에 사라지거나 내부 구조가 꼬여 에러가 날 수 있습니다. 그렇다고 ConcurrentHashMap을 쓰면서 get으로 꺼낸 뒤 계산해서 put으로 다시 넣는 식으로 두 단계로 나누면, 그 찰나의 틈에 다른 스레드가 끼어들어 숫자가 누락됩니다. 반드시 한 번에 처리되는 원자적 메서드를 써야 합니다.",
    flow: [
      { title: "잠금 없는 읽기", desc: "get(key)은 별도의 잠금을 걸지 않고 최신 메모리 값(volatile)을 바로 읽어 아주 빠릅니다." },
      { title: "빈 칸에 쓸 때", desc: "데이터를 넣으려는 칸(버킷)이 비어 있으면 잠금 대신 CPU의 CAS(예상 값과 같을 때만 교체) 명령으로 재빠르게 끼워 넣습니다." },
      { title: "겹친 칸에 쓸 때", desc: "이미 다른 데이터가 들어 있는 칸에 쓸 때는 그 칸의 맨 앞 노드에만 synchronized 잠금을 겁니다. 다른 칸에 접근하는 스레드는 전혀 방해받지 않습니다." },
      { title: "한 번에 읽고 쓰기", desc: "computeIfAbsent, merge, compute 같은 메서드는 \"확인하고 넣기\"를 키 단위로 묶어 한 번에 안전하게 처리해 줍니다." },
    ],
    flowNote:
      "size()를 호출하거나 맵 전체를 반복문으로 도는 동안에도 다른 스레드가 값을 바꿀 수 있습니다. 에러(ConcurrentModificationException)는 나지 않지만, 반환되는 크기나 목록은 \"그 시점의 대략적인 모습\"이므로 정확한 스냅샷이 필요할 때는 주의해야 합니다.",
    concepts: [
      { term: "CAS", desc: "Compare-And-Swap의 약자로, \"지금 메모리에 적힌 값이 내가 아까 본 그 값 그대로라면 새 값으로 바꿔라\"고 CPU에 요청하는 아주 빠른 단일 명령입니다. 무거운 잠금 없이 안전하게 값을 바꿀 때 쓰입니다." },
      { term: "computeIfAbsent", desc: "키가 없을 때만 계산 함수를 실행해서 값을 넣어 주는 원자적 메서드입니다. 단, 그 계산 함수 안에서 같은 맵의 다른 키를 수정하면 잠금이 엉킬 수 있어 피해야 합니다." },
      { term: "merge", desc: "키가 없으면 새 값을 넣고, 이미 있으면 기존 값과 새 값을 합쳐서 저장합니다. 조회수나 빈도수 세기에 가장 많이 씁니다." },
      { term: "null 불허", desc: "키(key)와 값(value) 모두 null을 넣을 수 없습니다. 여러 스레드가 동시에 쓰는 환경에서 get(key) 결과가 null일 때 \"원래 키가 없는 건지, 값이 null로 저장된 건지\" 확실히 구분할 수 없기 때문입니다." },
    ],
    code: [
      {
        file: "ConcurrentMapDemo.java",
        lang: "Java 21",
        code: `Map<String, Integer> counts = new ConcurrentHashMap<>();

// ❌ 두 단계로 나누면 경쟁 상태 (둘 다 0을 읽고 1을 씀)
Integer old = counts.get("java");
counts.put("java", old == null ? 1 : old + 1);

// ✅ 원자적 연산
counts.merge("java", 1, Integer::sum);

// 키별 리스트 만들기
ConcurrentHashMap<Long, List<Event>> byUser = new ConcurrentHashMap<>();
byUser.computeIfAbsent(userId, k -> new CopyOnWriteArrayList<>()).add(event);

// 높은 경합 카운터는 LongAdder
ConcurrentHashMap<String, LongAdder> hits = new ConcurrentHashMap<>();
hits.computeIfAbsent("/api/orders", k -> new LongAdder()).increment();
long total = hits.get("/api/orders").sum();

// ❌ computeIfAbsent 안에서 비싼 I/O: 같은 버킷의 다른 쓰기가 그동안 막힘
cache.computeIfAbsent(key, k -> callSlowApi(k));
// ✅ 캐시가 필요하면 Caffeine (비동기 로딩, 만료, 크기 제한 지원)`,
      },
    ],
    points: [
      "\"있는지 확인하고 → 없으면 넣거나 더한다\" 같은 작업은 get + put으로 쪼개지 말고 putIfAbsent, computeIfAbsent, merge, compute로 한 번에 처리하세요.",
      "computeIfAbsent 안에 넣는 계산 코드는 짧고 가벼워야 합니다. 그 안에서 느린 외부 API를 호출하면 같은 칸(버킷)을 쓰려는 다른 스레드들이 그 시간 동안 모두 멈춰 기다립니다.",
      "데이터 만료 시간이나 최대 저장 개수 제한이 필요한 진짜 캐시가 목적이라면 ConcurrentHashMap 대신 Caffeine 같은 전용 캐시 라이브러리를 쓰는 것이 좋습니다.",
      "Collections.synchronizedMap이나 Hashtable은 맵 전체에 자물쇠를 하나 거는 구식 방식이라 동시 요청이 많을 때 매우 느립니다. 새로 작성하는 코드에서는 쓰지 않습니다.",
    ],
    qa: [
      {
        q: "ConcurrentHashMap은 어떻게 스레드 안전성을 보장하나요?",
        a: "Java 8 기준으로 읽기는 잠금 없이 volatile 읽기로 바로 처리해 매우 빠르고, 쓰기는 비어 있는 칸이면 잠금 없는 CAS 연산으로, 이미 데이터가 있는 칸이면 그 칸의 첫 번째 노드에만 synchronized 잠금을 걸어 처리합니다. 맵 전체가 아니라 칸(버킷) 단위로 아주 작게 잠그기 때문에 여러 스레드가 동시에 안전하고 빠르게 작업할 수 있습니다.",
      },
      {
        q: "ConcurrentHashMap이 null을 허용하지 않는 이유는?",
        a: "동시 환경에서는 get(key)이 null을 돌려줬을 때 키가 없어서 null인지, 값이 null로 들어 있어서 null인지 판단하기 위해 containsKey()를 한 번 더 부르더라도, 그 아주 짧은 사이에 다른 스레드가 값을 지우거나 바꿔 버릴 수 있어 정확한 판별이 불가능합니다. 이런 모호함과 버그를 원천 차단하기 위해 null을 금지합니다.",
      },
    ],
    related: ["HashMap 내부 동작", "Atomic과 Lock", "synchronized"],
  },

  "Atomic과 Lock": {
    summary: "Atomic 클래스(AtomicInteger, AtomicReference, LongAdder 등)는 무거운 잠금 없이 CPU의 한 번에 교체(CAS) 기능으로 값 하나를 안전하게 바꾸고, Lock(ReentrantLock, ReadWriteLock 등)은 synchronized보다 더 정교하게 잠금을 다룰 수 있게 해 줍니다(기다리는 시간 제한, 읽기·쓰기 잠금 분리 등).",
    level: "심화",
    tags: ["동시성", "락"],
    updated: "2026-12-10",
    analogy:
      "Atomic은 은행 창구에서 줄 서지 않고 \"방금 전과 상황이 그대로면 내 요청만 슬쩍 처리하고, 누가 먼저 끼어들었으면 다시 확인해서 처리하는\" 낙관적인 방식입니다. 반면 Lock은 번호표 기계가 있는 창구입니다. 줄이 너무 길면 일정 시간만 기다리다 포기(tryLock)할 수도 있고, 잔액 조회만 하는 사람(읽기)은 여러 명이 동시에 들어가고 입출금하는 사람(쓰기)만 혼자 들어가게 창구를 나눌(ReadWriteLock) 수도 있습니다.",
    why: "방문자 수 카운터, 주문 번호 생성기, 상태 플래그처럼 딱 값 하나만 안전하게 바꾸면 되는 곳에 무거운 잠금을 걸면 스레드가 불필요하게 멈췄다 깨어나느라 느려집니다. 이럴 땐 Atomic이 훨씬 가볍고 빠릅니다. 반대로 여러 작업을 묶어 잠그면서 \"0.5초 안에 잠금을 못 얻으면 에러를 내고 포기하자(무한 대기·데드락 방지)\" 같은 세밀한 제어가 필요할 때는 ReentrantLock이 필요합니다.",
    flow: [
      { title: "Atomic의 시도(CAS)", desc: "AtomicInteger.incrementAndGet()은 먼저 현재 값을 읽은 뒤, \"메모리 값이 내가 읽은 값과 같다면 +1 한 값으로 바꿔라\"고 CPU에 한 번에 요청합니다." },
      { title: "겹치면 바로 재시도", desc: "그사이에 다른 스레드가 값을 먼저 바꿔서 실패했다면, 기다리며 잠들지 않고 곧바로 바뀐 새 값을 다시 읽어 재시도합니다." },
      { title: "Lock으로 잠그기", desc: "Lock을 쓸 때는 lock.lock()으로 잠금을 얻거나, tryLock(시간)으로 정해진 시간만 기다려 보고 못 얻으면 포기합니다." },
      { title: "반드시 직접 풀기", desc: "Lock은 synchronized처럼 중괄호가 끝난다고 자동으로 풀리지 않습니다. 반드시 finally 블록 안에서 lock.unlock()을 호출해 열쇠를 돌려줘야 합니다." },
    ],
    flowNote:
      "여러 스레드가 동시에 하나의 AtomicLong을 너무 치열하게 고치려고 하면 CAS 실패와 재시도가 계속 반복되어 오히려 CPU를 많이 쓰게 됩니다. 단순한 합계나 요청 수 카운터는 스레드마다 따로 더했다가 나중에 합쳐 주는 LongAdder가 훨씬 빠릅니다.",
    concepts: [
      { term: "AtomicInteger / AtomicLong", desc: "정수 값을 잠금 없이 안전하게 1 더하거나(incrementAndGet), 특정 값일 때만 새 값으로 바꾸는(compareAndSet) 클래스입니다." },
      { term: "AtomicReference", desc: "숫자가 아니라 객체 참조(주소) 자체를 원자적으로 갈아 끼울 때 씁니다. 값을 수정할 수 없는 불변 객체(record 등)와 함께 쓰면 여러 설정값을 한꺼번에 안전하게 교체할 수 있습니다." },
      { term: "LongAdder", desc: "수많은 스레드가 동시에 숫자를 올릴 때 쓰는 고성능 카운터입니다. 내부적으로 여러 칸(셀)에 흩어서 더해 두었다가, sum()을 부를 때 전체 합계를 계산해 충돌을 줄입니다." },
      { term: "ReentrantLock", desc: "기다릴 최대 시간 정하기(tryLock), 기다리는 중 취소 신호 받기(lockInterruptibly), 먼저 줄 선 스레드에게 우선권 주기(공정성), 대기 조건 나누기(Condition)까지 지원하는 명시적 잠금 도구입니다." },
      { term: "ReadWriteLock", desc: "\"읽기 잠금\"과 \"쓰기 잠금\"을 분리한 잠금입니다. 읽는 작업끼리는 여러 스레드가 동시에 들어갈 수 있고, 쓰는 작업이 들어올 때만 혼자 독점합니다. 읽기가 압도적으로 많은 캐시 등에 유리합니다." },
    ],
    code: [
      {
        file: "AtomicLockDemo.java",
        lang: "Java 21",
        code: `// Atomic: 단일 값
AtomicLong sequence = new AtomicLong();
long id = sequence.incrementAndGet();

// AtomicReference + 불변 객체: 설정 전체를 원자적으로 교체
record Config(int timeoutMs, int retries) {}
AtomicReference<Config> config = new AtomicReference<>(new Config(1000, 3));
config.updateAndGet(c -> new Config(c.timeoutMs() * 2, c.retries()));

// 높은 경합 카운터
LongAdder requests = new LongAdder();
requests.increment();
long total = requests.sum();

// ReentrantLock: 타임아웃으로 데드락·무한 대기 방지
private final ReentrantLock lock = new ReentrantLock();
public boolean transfer(Account from, Account to, long amount) throws InterruptedException {
    if (!lock.tryLock(500, TimeUnit.MILLISECONDS)) return false;   // 못 얻으면 포기
    try {
        from.withdraw(amount);
        to.deposit(amount);
        return true;
    } finally {
        lock.unlock();                                              // ✅ 반드시 finally
    }
}

// ReadWriteLock: 읽기 많은 설정 캐시
private final ReadWriteLock rw = new ReentrantReadWriteLock();
private Map<String, String> settings = Map.of();
String read(String k) { rw.readLock().lock();  try { return settings.get(k); } finally { rw.readLock().unlock(); } }
void reload(Map<String, String> m) { rw.writeLock().lock(); try { settings = Map.copyOf(m); } finally { rw.writeLock().unlock(); } }`,
      },
    ],
    points: [
      "변수 하나만 안전하게 바꾸면 될 때는 Atomic을, 여러 변수나 여러 단계의 동작을 한꺼번에 묶어 일관성을 지켜야 할 때는 Lock이나 synchronized(또는 AtomicReference + 불변 객체)를 씁니다.",
      "ReentrantLock은 unlock()을 한 번이라도 빼먹으면 다른 스레드들이 영원히 기다리게 됩니다. lock.lock() 바로 다음 줄에 try { ... } finally { lock.unlock(); }를 쓰는 습관을 들이세요.",
      "특별한 기능(타임아웃, 인터럽트 등)이 필요 없는 평범한 잠금이라면 synchronized가 코드도 짧고 자동 해제되어 실수할 위험이 적습니다.",
      "Atomic과 Lock 역시 자바 프로세스(서버 1대) 안에서만 동작합니다. 서버가 여러 대인 환경의 동시성 제어는 DB 잠금이나 Redis 분산 락으로 풀어야 합니다.",
    ],
    qa: [
      {
        q: "CAS란 무엇이고 장단점은?",
        a: "CAS(Compare-And-Swap)는 메모리에 있는 값이 내가 예상한 값과 같을 때만 새 값으로 바꾸는 CPU 수준의 단일 연산입니다. 잠금을 걸고 스레드를 재웠다 깨우는(컨텍스트 스위칭) 과정이 없어 가볍고 빠르다는 장점이 있습니다. 단, 동시에 바꾸려는 스레드가 너무 많으면 실패 후 재시도가 반복되어 CPU를 소모할 수 있고, 값이 A → B → A로 변했다가 돌아왔을 때 중간 변화를 눈치채지 못하는 ABA 문제가 생길 수 있습니다.",
      },
      {
        q: "synchronized와 ReentrantLock의 차이는?",
        a: "둘 다 같은 스레드가 다시 들어갈 수 있는(재진입 가능한) 1인용 잠금입니다. synchronized는 블록을 벗어나면 예외가 나도 자동으로 잠금이 풀려 쓰기 간단합니다. ReentrantLock은 tryLock()으로 일정 시간만 기다리고 포기하거나, 대기 중 인터럽트로 빠져나오기, 먼저 온 순서대로 잠금 주기 같은 고급 기능을 제공하지만, 개발자가 finally에서 직접 unlock()을 호출해야 하는 책임이 따릅니다.",
      },
    ],
    related: ["synchronized", "volatile과 메모리 가시성", "ConcurrentHashMap", "낙관적 락과 비관적 락"],
  },

  "Virtual Thread": {
    summary: "가상 스레드(Virtual Thread, Java 21 정식 도입)는 운영체제(OS)가 아니라 자바 가상 머신(JVM)이 직접 가볍게 만들어 관리하는 스레드입니다. DB 조회나 네트워크 응답을 기다리는 동안 실제 OS 스레드를 비워 다른 작업에 넘겨주기 때문에, 수만·수십만 개를 만들어도 부담이 적고 익숙한 동기식 코드 그대로 높은 동시 처리량을 낼 수 있습니다.",
    level: "중급",
    tags: ["동시성", "Java 21"],
    updated: "2026-12-10",
    analogy:
      "기존 방식은 식당 직원(OS 스레드) 한 명이 손님(요청) 한 명을 전담해서, 손님이 메뉴판을 보고 고민하는 시간(DB·네트워크 대기) 동안에도 옆에 꼼짝없이 서서 기다리는 것과 같습니다. 반면 가상 스레드는 손님마다 주문서(가상 스레드)를 하나씩 주고, 손님이 메뉴를 고르는 동안 직원은 다른 테이블 주문을 받으러 가는 방식입니다. 직원 몇 명만 있어도 손님 수천 명을 거뜬히 받을 수 있습니다.",
    why: "기존의 \"요청 1개당 OS 스레드 1개\" 방식은 OS 스레드가 메모리를 많이 먹고 무거워서, 동시에 처리할 수 있는 요청 수가 스레드 풀 크기(보통 200개 안팎)에 묶였습니다. 이 한계를 넘으려고 WebFlux 같은 리액티브 프로그래밍을 쓰기도 했지만 코드가 복잡하고 디버깅이 어렵습니다. 가상 스레드는 우리가 원래 쓰던 읽기 쉬운 동기식 코드 스타일 그대로 동시 접속량을 크게 끌어올려 줍니다.",
    flow: [
      { title: "가볍게 만들기", desc: "가상 스레드는 힙(Heap, 일반 객체들이 저장되는 메모리)에 작은 객체처럼 만들어집니다. 생성 비용이 아주 작아 스레드 풀에 모아 재사용하지 않고 작업이 생길 때마다 새로 만듭니다." },
      { title: "실제 스레드에 올라타기(마운트)", desc: "가상 스레드가 실제로 코드를 실행해야 할 때만, 소수의 실제 OS 스레드(캐리어 스레드, 기본 CPU 코어 수만큼 존재) 위에 잠시 올라타서 실행됩니다." },
      { title: "기다릴 때 내려오기(언마운트)", desc: "DB 조회, 외부 API 호출, Thread.sleep처럼 응답을 기다리는 지점을 만나면, 가상 스레드는 현재 상태를 메모리에 살짝 접어 두고 타고 있던 실제 OS 스레드를 즉시 비워 줍니다." },
      { title: "끝나면 다시 이어 달리기", desc: "기다리던 응답이 도착하면, 놀고 있는 아무 실제 OS 스레드 위에 다시 올라타서 아까 멈췄던 줄부터 이어서 실행합니다." },
    ],
    flowNote:
      "주의할 점은 CPU 계산만 쉼 없이 하는 작업(영상 인코딩, 복잡한 수학 계산 등)에는 가상 스레드가 빨라지지 않는다는 것입니다. 가상 스레드의 힘은 \"어딘가의 응답을 기다리며 노는 시간\"을 다른 작업에 재활용하는 데서 나오므로, DB나 외부 API를 많이 호출하는 일반 웹 서버에서 큰 효과를 발휘합니다.",
    concepts: [
      { term: "캐리어 스레드", desc: "가상 스레드를 실제로 등에 업고 CPU에서 실행해 주는 진짜 OS(플랫폼) 스레드입니다." },
      { term: "pinning", desc: "가상 스레드가 기다리는 동안 캐리어 스레드에서 내려오지 못하고 붙잡고 있는 현상(고정 현상)입니다. Java 21~23에서는 synchronized 블록 안에서 대기(I/O)할 때 이 문제가 발생했고, Java 24에서 대부분 해결되었습니다." },
      { term: "풀링 금지", desc: "기존 스레드는 비싸서 풀에 넣어 아껴 썼지만, 가상 스레드는 아주 싸기 때문에 풀에 모아 재사용하지 않고 매번 새로 만듭니다. 대신 동시에 실행되는 개수를 제한하고 싶을 때는 Semaphore(동시 입장 수 제한기)를 씁니다." },
      { term: "ThreadLocal 주의", desc: "가상 스레드는 수만 개 이상 생길 수 있으므로, 스레드마다 데이터를 붙잡고 있는 ThreadLocal에 무거운 객체를 넣으면 메모리가 크게 늘어날 수 있습니다. 읽기 전용 공유에는 ScopedValue가 새로운 대안으로 쓰입니다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "Spring Boot 3.2+",
        code: `spring:
  threads:
    virtual:
      enabled: true      # Tomcat 요청 처리, @Async, 스케줄러 등이 가상 스레드로 동작`,
      },
      {
        file: "VirtualThreadDemo.java",
        lang: "Java 21",
        code: `// 1만 개 작업을 동시에: 각자 1초 블로킹 → 전체 약 1초
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    IntStream.range(0, 10_000).forEach(i ->
        executor.submit(() -> {
            Thread.sleep(Duration.ofSeconds(1));    // 블로킹 동안 캐리어 반납
            return i;
        }));
}   // close()가 모든 작업 완료를 기다림

// 플랫폼 스레드 200개 풀이었다면: 10,000 / 200 × 1초 = 약 50초

// 외부 시스템 보호: 동시 호출 수 제한은 풀 크기 대신 Semaphore로
private final Semaphore paymentLimit = new Semaphore(50);
PaymentResult pay(Request r) throws InterruptedException {
    paymentLimit.acquire();
    try { return paymentClient.pay(r); }
    finally { paymentLimit.release(); }
}

// 직접 만들기
Thread vt = Thread.ofVirtual().name("vt-", 0).start(() -> System.out.println(Thread.currentThread()));
// VirtualThread[#21,vt-0]/runnable@ForkJoinPool-1-worker-1`,
      },
    ],
    points: [
      "Spring Boot 3.2 이상이라면 spring.threads.virtual.enabled=true 설정 한 줄만으로 가상 스레드를 켤 수 있습니다. 단, 요청을 훨씬 많이 받게 되면서 DB 커넥션 풀이 새로운 병목이 될 수 있으니 커넥션 수와 함께 점검하세요.",
      "가상 스레드는 절대 스레드 풀에 넣어 재사용하지 마세요. 외부 결제 API 등에 한 번에 너무 많은 요청이 몰리지 않게 막고 싶다면 스레드 풀 대신 Semaphore로 동시 호출 수만 제한합니다.",
      "Java 21~23 버전을 쓴다면 DB나 네트워크를 기다리는 코드를 감싼 synchronized를 ReentrantLock으로 바꾸는 것이 안전합니다(pinning 방지). 실행 옵션 -Djdk.tracePinnedThreads로 고정 현상이 일어나는 곳을 찾을 수 있습니다.",
      "기다림 없이 CPU만 100% 쓰는 무거운 계산 작업에는 도움이 되지 않으므로, 그런 작업은 기존 플랫폼 스레드 풀에 맡깁니다.",
    ],
    qa: [
      {
        q: "가상 스레드란 무엇이고 왜 빠른가요?",
        a: "OS가 아니라 JVM이 관리하는 아주 가벼운 스레드입니다. DB나 네트워크 응답을 기다리는(블로킹) 지점을 만나면, 실행 중이던 상태만 메모리에 저장하고 실제 OS 스레드(캐리어 스레드)를 반납합니다. 덕분에 소수의 OS 스레드만으로도 수만~수십만 개의 동시 요청을 멈춤 없이 번갈아 처리할 수 있습니다. 작업 하나 자체의 속도가 빨라지는 게 아니라, 기다리는 시간을 버리지 않고 다른 일을 해서 서버 전체의 동시 처리량이 늘어나는 원리입니다.",
      },
      {
        q: "가상 스레드와 WebFlux 중 무엇을 선택하나요?",
        a: "둘 다 I/O 대기가 많은 서비스의 처리량을 높이는 방법입니다. 가상 스레드는 기존에 익숙한 동기 코드와 일반 라이브러리(JDBC, JPA 등)를 거의 그대로 쓸 수 있고 에러 추적이 쉬워 대부분의 웹 서비스에 적합합니다. 반면 WebFlux는 실시간 데이터 스트리밍, 데이터 흐름 속도 조절(백프레셔) 같은 이벤트 중심 설계가 핵심일 때 여전히 강점이 있습니다.",
      },
    ],
    related: ["Thread와 Runnable", "Structured Concurrency", "ExecutorService", "Java 21 주요 기능"],
  },

  "Structured Concurrency": {
    summary: "구조적 동시성(Structured Concurrency)은 하나의 큰 작업 안에서 여러 하위 작업을 동시에 실행할 때, 그 시작과 끝, 실패와 취소까지 하나의 코드 블록(범위) 안에 깔끔하게 묶어 관리하는 방식입니다. Java 21부터 미리보기(Preview) API인 StructuredTaskScope로 제공되며, 버전업을 거치며 다듬어지고 있습니다.",
    level: "심화",
    tags: ["동시성", "Java 21", "미리보기"],
    updated: "2026-12-10",
    analogy:
      "팀장이 회의실 문을 닫아걸고(scope 범위) 팀원 세 명에게 일을 나눠 동시에 시킨 뒤, 다 끝날 때까지 밖으로 나가지 않고 기다리는 것과 같습니다. 만약 팀원 한 명이 \"이건 오류가 나서 불가능합니다\"라고 보고하면, 팀장은 즉시 나머지 팀원 두 명에게도 \"지금 하던 일 당장 중단해\"라고 취소 지시를 내리고 회의를 끝냅니다. 회의실 문이 닫히고 나면 몰래 뒤에서 혼자 일하는 팀원이 절대 남지 않습니다.",
    why: "CompletableFuture로 여러 작업을 동시에 돌리다 보면, 작업 중 하나가 실패해서 이미 요청을 끝내려 하는데도 나머지 작업 스레드들이 백그라운드에서 계속 돌며 서버 자원을 낭비하는 일이 생깁니다. 또 누가 누구를 호출했는지 스레드 관계가 흩어져 문제 추적이 어렵습니다. 구조적 동시성은 동시 실행 코드를 마치 일반 try 블록이나 메서드 호출처럼 \"들어가서 시작하고, 나올 때는 무조건 다 정리되는\" 예측 가능한 구조로 바꿔 줍니다.",
    flow: [
      { title: "작업 범위 열기", desc: "try (var scope = StructuredTaskScope.open())으로 하위 작업들을 담을 울타리(범위)를 엽니다." },
      { title: "하위 작업 쪼개기", desc: "scope.fork(() -> ...)를 부르면 각 하위 작업이 가벼운 가상 스레드 위에서 동시에 시작됩니다." },
      { title: "결과 모으기", desc: "scope.join()으로 하위 작업들이 끝나기를 기다립니다. 기본 규칙에서는 하나라도 실패하면 기다리는 즉시 나머지 작업들도 자동 취소하고 예외를 던집니다." },
      { title: "결과 꺼내고 닫기", desc: "subtask.get()으로 결과를 합쳐 반환합니다. try 블록을 빠져나오는 순간, 아직 뒤에서 돌고 있는 미완료 작업이 하나도 없음이 100% 보장됩니다." },
    ],
    flowNote:
      "StructuredTaskScope는 Java 21부터 여러 버전에 걸쳐 미리보기(Preview) 기능으로 개선되고 있으며, Java 25(다섯 번째 미리보기)에서 open() 정적 팩토리와 완료 정책(Joiner) 중심의 형태로 다듬어졌습니다. 실제로 실행하려면 컴파일·실행 시 --enable-preview 옵션이 필요하며, 정식 기능으로 확정되기 전까지는 문법이 조금 더 바뀔 수 있습니다.",
    concepts: [
      { term: "StructuredTaskScope", desc: "여러 하위 작업의 수명(시작부터 종료·취소까지)을 하나의 try 블록 범위에 묶어 관리해 주는 핵심 클래스입니다." },
      { term: "fork / join", desc: "fork는 새 하위 작업을 동시에 출발시키는 동작이고, join은 출발한 작업들이 정한 규칙대로 끝날 때까지 기다려 합류하는 동작입니다." },
      { term: "Joiner", desc: "Java 25 미리보기에서 도입된 완료 정책으로, \"모두 성공해야 통과\", \"여러 개 중 제일 빠른 하나만 성공하면 통과\" 같은 규칙을 고를 수 있게 해 줍니다." },
      { term: "취소 전파", desc: "부모 작업이 취소되거나 하위 작업 중 하나가 실패하면, 같은 범위 안에 있는 나머지 하위 작업들에도 자동으로 멈춤 신호(인터럽트)가 전달되어 자원 낭비를 막습니다." },
      { term: "관측성", desc: "JSON 스레드 덤프(스레드 상태 스냅샷)를 찍어 보면 어떤 부모 작업 밑에 어떤 하위 작업들이 매달려 있는지 나무(트리) 구조로 한눈에 보여 디버깅이 훨씬 쉬워집니다." },
    ],
    code: [
      {
        file: "OrderSummary.java",
        lang: "Java 25 (preview)",
        code: `// javac --release 25 --enable-preview, java --enable-preview
OrderSummary load(long orderId) throws InterruptedException {
    try (var scope = StructuredTaskScope.open()) {          // 기본: 모두 성공해야 함
        Subtask<Order>   order   = scope.fork(() -> orderClient.get(orderId));
        Subtask<Payment> payment = scope.fork(() -> paymentClient.get(orderId));
        Subtask<Delivery> delivery = scope.fork(() -> deliveryClient.get(orderId));

        scope.join();          // 하나라도 실패하면 나머지 취소 + 예외 (FailedException)

        return new OrderSummary(order.get(), payment.get(), delivery.get());
    }   // 여기를 지나면 남아 있는 하위 작업이 없다
}

// 가장 빠른 응답 하나만 쓰기 (여러 지역 서버에 동시 요청)
String fastest() throws InterruptedException {
    try (var scope = StructuredTaskScope.open(Joiner.<String>anySuccessfulResultOrThrow())) {
        scope.fork(() -> seoulApi.get());
        scope.fork(() -> tokyoApi.get());
        return scope.join();   // 하나 성공하면 나머지는 취소
    }
}`,
      },
    ],
    points: [
      "아직 정식 확정 전인 미리보기(Preview) 기능이므로 실제 운영 서비스에 바로 쓰기보다는 개념과 흐름을 익혀 두고, 정식 출시된 뒤 도입하는 것이 좋습니다.",
      "하위 작업들이 가벼운 가상 스레드(Virtual Thread)에서 실행되기 때문에, 복잡한 비동기 콜백 없이도 평범한 동기식 코드를 마음껏 쓸 수 있는 단짝 같은 기능입니다.",
      "현재 Java 버전에서는 CompletableFuture에 타임아웃과 실패 시 수동 cancel()을 조합해 비슷하게 구현할 수는 있지만, 코드가 길어지고 빠뜨려 작업이 새어 나가기(누수) 쉽습니다.",
    ],
    qa: [
      {
        q: "구조적 동시성이 해결하는 문제는?",
        a: "기존의 비구조적 동시성 방식에서는 하위 작업이 부모와 따로 놀기 때문에, 한 작업이 실패해 부모가 이미 끝났는데도 다른 하위 작업들이 계속 돌아 자원을 낭비하거나(스레드 누수), 어떤 작업이 어디서 파생됐는지 추적하기 어려웠습니다. 구조적 동시성은 하위 작업의 수명을 하나의 코드 블록(try 범위) 안에 가두어, 실패나 취소가 서로 즉시 전달되고 블록을 나갈 때 모든 하위 작업이 완전히 정리됨을 보장합니다.",
      },
    ],
    related: ["Virtual Thread", "CompletableFuture", "Java 25 주요 기능", "ExecutorService"],
  },
};
