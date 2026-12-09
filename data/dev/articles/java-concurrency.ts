import type { Article } from "../types";

/** Java 탭: 동시성 */
export const JAVA_CONCURRENCY_ARTICLES: Record<string, Article> = {
  "Thread와 Runnable": {
    summary: "Thread는 실행 흐름 하나이고, Runnable은 그 스레드가 실행할 작업이다. 실무에서는 Thread를 직접 만들기보다 작업(Runnable, Callable)만 정의해 스레드 풀(ExecutorService)에 맡긴다.",
    level: "기초",
    tags: ["동시성", "스레드"],
    updated: "2026-12-10",
    analogy:
      "Runnable은 \"할 일 메모\", Thread는 \"그 메모를 들고 일하는 직원\"이다. 할 일이 생길 때마다 직원을 새로 뽑으면(new Thread) 채용 비용이 크다. 그래서 직원 몇 명을 미리 두고 메모만 나눠 주는 것이 스레드 풀이다.",
    why: "요청마다 new Thread()를 만들면 스레드 생성 비용과 메모리 때문에 서버가 버티지 못한다. 그리고 start와 run의 차이, 데몬 스레드, 인터럽트를 모르면 스레드가 끝나지 않거나 작업이 순차 실행되는 버그가 생긴다.",
    flow: [
      { title: "작업 정의", desc: "Runnable(반환값 없음) 또는 Callable(반환값·예외 있음)로 할 일을 만든다." },
      { title: "스레드 시작", desc: "thread.start()를 호출하면 새 스레드가 생기고 그 안에서 run()이 실행된다." },
      { title: "병렬 실행", desc: "main 스레드와 새 스레드가 동시에 진행된다. 실행 순서는 보장되지 않는다." },
      { title: "종료·대기", desc: "run()이 끝나면 스레드가 종료된다. join()으로 다른 스레드의 종료를 기다린다." },
    ],
    flowNote:
      "run()을 직접 호출하면 새 스레드가 생기지 않고 현재 스레드에서 그냥 메서드가 실행된다. 반드시 start()를 호출해야 한다.",
    concepts: [
      { term: "Runnable / Callable", desc: "void run() / V call() throws Exception. Callable은 결과를 Future로 받는다." },
      { term: "start vs run", desc: "start는 새 스레드를 만들어 run을 실행, run은 그냥 메서드 호출." },
      { term: "데몬 스레드", desc: "일반 스레드가 모두 끝나면 JVM이 기다리지 않고 종료하는 보조 스레드." },
      { term: "인터럽트", desc: "스레드에 \"멈춰 달라\"는 신호를 보내는 협조적 취소 방식. 스레드가 스스로 확인하고 멈춘다." },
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
      "웹 애플리케이션 코드에서 new Thread()를 직접 쓰지 않는다. 스레드 풀이나 Spring의 @Async, TaskExecutor를 쓴다.",
      "InterruptedException을 잡고 무시하지 않는다. 최소한 Thread.currentThread().interrupt()로 상태를 복구한다.",
      "스레드에 이름을 붙이면 로그와 스레드 덤프에서 추적이 쉬워진다.",
      "Java 21부터는 많은 I/O 작업을 동시에 처리할 때 가상 스레드를 쓰면 스레드 수 걱정이 크게 줄어든다.",
    ],
    qa: [
      {
        q: "start()와 run()의 차이는?",
        a: "start()는 새 스레드를 생성하고 그 스레드에서 run()을 실행하게 합니다. run()을 직접 호출하면 새 스레드 없이 호출한 스레드에서 일반 메서드처럼 실행됩니다.",
      },
      {
        q: "Runnable과 Callable의 차이는?",
        a: "Runnable의 run은 반환값이 없고 Checked 예외를 던질 수 없습니다. Callable의 call은 결과를 반환하고 예외를 던질 수 있어, ExecutorService에 submit하면 Future로 결과나 예외를 받을 수 있습니다.",
      },
    ],
    related: ["ExecutorService", "synchronized", "Virtual Thread"],
  },

  "synchronized": {
    summary: "synchronized는 한 번에 한 스레드만 코드 블록이나 메서드를 실행하게 만드는 Java 기본 잠금이다. 공유 데이터의 경쟁 상태를 막고, 블록을 나갈 때 변경 내용이 다른 스레드에 보이게 한다.",
    level: "중급",
    tags: ["동시성", "락"],
    updated: "2026-12-10",
    analogy:
      "화장실 열쇠가 하나뿐인 카페다. 열쇠(모니터 락)를 가진 사람만 들어갈 수 있고, 다른 사람은 문 앞에서 기다린다(BLOCKED). 나올 때 열쇠를 반납하면 다음 사람이 들어간다.",
    why: "count++ 같은 단순한 코드도 여러 스레드가 동시에 실행하면 값이 틀어진다. 싱글톤 빈의 필드, static 변수, 공유 캐시를 건드리는 코드는 동기화가 필요하다. 반대로 불필요한 동기화는 성능을 크게 떨어뜨린다.",
    flow: [
      { title: "락 획득 시도", desc: "스레드가 synchronized 블록에 들어가려면 지정한 객체의 모니터 락을 얻어야 한다." },
      { title: "대기", desc: "다른 스레드가 이미 락을 가졌으면 BLOCKED 상태로 기다린다." },
      { title: "임계 영역 실행", desc: "락을 얻은 스레드만 블록 안의 코드를 실행한다." },
      { title: "락 해제", desc: "블록을 나가면(정상 종료나 예외 모두) 자동으로 락이 풀리고, 변경 내용이 메인 메모리에 반영된다." },
    ],
    flowNote:
      "synchronized 메서드는 this(인스턴스 메서드) 또는 클래스 객체(static 메서드)를 락으로 쓴다. 블록 형태로 쓰면 락 객체와 범위를 좁게 지정할 수 있어 더 유연하다.",
    concepts: [
      { term: "모니터 락", desc: "모든 Java 객체가 가진 내장 락. synchronized가 이것을 사용한다." },
      { term: "임계 영역", desc: "한 번에 한 스레드만 실행해야 하는 코드 구간." },
      { term: "재진입성", desc: "이미 락을 가진 스레드는 같은 락이 필요한 다른 synchronized 메서드에 다시 들어갈 수 있다." },
      { term: "가시성 보장", desc: "락 해제 전의 변경은 같은 락을 얻는 다음 스레드에 반드시 보인다(happens-before)." },
      { term: "wait / notify", desc: "락을 가진 상태에서 조건이 될 때까지 기다리고 깨우는 저수준 메커니즘. 요즘은 concurrent 패키지를 쓴다." },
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
      "락 범위는 공유 상태를 다루는 최소 코드로 좁힌다. 락 안에서 I/O나 외부 호출을 하지 않는다.",
      "단순한 카운터는 synchronized 대신 AtomicInteger, LongAdder가 더 빠르다.",
      "synchronized는 JVM 하나 안에서만 동작한다. 서버를 여러 대로 늘리면 DB나 Redis 기반 락이 필요하다.",
      "Java 21의 가상 스레드에서 synchronized 블록 안에서 블로킹하면 캐리어 스레드가 고정(pinning)되는 문제가 있었다. Java 24에서 해결됐고, 그 전 버전에서는 ReentrantLock을 권장한다.",
    ],
    qa: [
      {
        q: "synchronized의 동작 원리는?",
        a: "객체마다 있는 모니터 락을 이용해, 락을 얻은 스레드만 임계 영역을 실행하고 나머지는 대기하게 합니다. 락을 해제할 때 변경 사항이 메인 메모리에 반영되고 다음에 락을 얻는 스레드가 이를 보게 되므로, 원자성과 가시성을 함께 보장합니다.",
      },
    ],
    related: ["Atomic과 Lock", "volatile과 메모리 가시성", "Thread와 Runnable", "ConcurrentHashMap"],
  },

  "volatile과 메모리 가시성": {
    summary: "멀티코어 CPU에서는 한 스레드가 바꾼 값이 캐시에 머물러 다른 스레드에 바로 안 보일 수 있다. volatile은 변수 읽기·쓰기를 항상 메인 메모리 기준으로 보이게 해 가시성을 보장하지만, count++ 같은 원자성은 보장하지 않는다.",
    level: "심화",
    tags: ["동시성", "메모리 모델"],
    updated: "2026-12-10",
    analogy:
      "팀원들이 각자 공유 문서의 사본을 내려받아 일하는 상황이다. 한 명이 사본에서 \"작업 중지\"로 바꿔도 다른 사람은 자기 사본만 보고 계속 일한다. volatile은 \"이 칸은 항상 원본에서 직접 읽고 써라\"라는 표시다.",
    why: "플래그 변수로 스레드를 멈추려 했는데 영원히 안 멈추는 버그, 더블 체크 락킹 싱글톤이 가끔 반쯤 초기화된 객체를 돌려주는 버그가 가시성과 명령어 재정렬 때문에 생긴다. 재현이 어려워 원리를 알아야만 찾을 수 있다.",
    flow: [
      { title: "캐시와 재정렬", desc: "CPU와 JIT는 성능을 위해 값을 레지스터·캐시에 두고, 결과가 같다면 명령어 순서를 바꾸기도 한다." },
      { title: "가시성 문제", desc: "스레드 A가 running = false로 바꿔도 스레드 B는 캐시된 true를 계속 읽을 수 있다." },
      { title: "volatile 적용", desc: "volatile 변수의 쓰기는 즉시 메인 메모리에 반영되고, 읽기는 항상 최신 값을 본다. 앞뒤 명령어 재정렬도 제한된다." },
      { title: "한계", desc: "count++(읽기 → 더하기 → 쓰기)는 여러 단계라 volatile이어도 두 스레드가 끼어들 수 있다. 원자성은 Atomic이나 락으로." },
    ],
    flowNote:
      "Java 메모리 모델은 happens-before 관계로 가시성을 정의한다. volatile 쓰기 → 같은 변수 volatile 읽기, 락 해제 → 같은 락 획득, Thread.start → 그 스레드의 동작 등이 이 관계를 만든다.",
    concepts: [
      { term: "가시성", desc: "한 스레드의 변경이 다른 스레드에 보이는 것." },
      { term: "원자성", desc: "연산이 중간에 끼어들 틈 없이 한 번에 일어나는 것." },
      { term: "재정렬", desc: "컴파일러·CPU가 명령어 순서를 바꾸는 최적화. 단일 스레드 결과는 같지만 다른 스레드가 보면 순서가 달라 보인다." },
      { term: "happens-before", desc: "A의 결과가 B에 반드시 보인다는 Java 메모리 모델의 보장 관계." },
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
      "volatile은 \"한 스레드가 쓰고 여러 스레드가 읽는\" 상태 플래그, 설정 값 교체에 적합하다.",
      "여러 스레드가 함께 쓰거나, 읽고-계산하고-쓰는 연산은 Atomic 클래스나 락을 쓴다.",
      "대부분의 애플리케이션 코드는 직접 volatile을 다룰 필요 없이 ConcurrentHashMap, Atomic, 불변 객체로 충분하다.",
    ],
    qa: [
      {
        q: "volatile 키워드의 역할은?",
        a: "변수의 읽기와 쓰기가 CPU 캐시가 아닌 메인 메모리 기준으로 이루어지게 해 모든 스레드가 최신 값을 보도록 가시성을 보장하고, 해당 변수 전후의 명령어 재정렬을 제한합니다. 다만 count++ 같은 복합 연산의 원자성은 보장하지 않으므로 Atomic 클래스나 락이 필요합니다.",
      },
    ],
    related: ["synchronized", "Atomic과 Lock", "Thread와 Runnable"],
  },

  "ExecutorService": {
    summary: "ExecutorService는 스레드 풀을 관리하며 작업을 받아 실행해 주는 인터페이스다. 스레드 재사용, 동시 실행 수 제한, 결과(Future) 받기, 안전한 종료를 제공한다.",
    level: "중급",
    tags: ["동시성", "스레드 풀"],
    updated: "2026-12-10",
    analogy:
      "콜센터다. 상담원(스레드) 수를 정해 두고, 전화(작업)가 오면 놀고 있는 상담원이 받는다. 모두 통화 중이면 대기열(큐)에서 기다리고, 대기열까지 꽉 차면 \"잠시 후 다시 걸어 주세요\"(거절 정책)를 안내한다.",
    why: "스레드 풀 설정을 잘못하면 서버가 느려지거나 메모리가 터진다. Executors.newFixedThreadPool의 무제한 큐, newCachedThreadPool의 무제한 스레드는 운영에서 장애를 일으킨 대표적 원인이다. Spring의 @Async와 TaskExecutor도 결국 이 구조다.",
    flow: [
      { title: "작업 제출", desc: "submit(task)나 execute(task)로 작업을 넘긴다." },
      { title: "코어 스레드", desc: "실행 중인 스레드가 core 수보다 적으면 새 스레드를 만들어 실행한다." },
      { title: "큐 대기", desc: "core 스레드가 모두 바쁘면 작업을 큐에 넣는다." },
      { title: "최대 스레드", desc: "큐가 가득 차면 max 수까지 스레드를 더 만든다." },
      { title: "거절", desc: "max 스레드도 모두 바쁘고 큐도 가득하면 거절 정책(예외, 호출자가 직접 실행 등)을 적용한다." },
    ],
    flowNote:
      "큐가 무제한이면 max 스레드는 영원히 만들어지지 않고 큐만 끝없이 늘어난다. ThreadPoolExecutor를 직접 만들 때는 큐 크기를 꼭 제한한다.",
    concepts: [
      { term: "ThreadPoolExecutor", desc: "core, max, keepAlive, 큐, 거절 정책을 세밀하게 설정하는 표준 구현체." },
      { term: "Future", desc: "비동기 작업의 결과. get()은 완료될 때까지 블로킹한다(타임아웃 버전을 쓴다)." },
      { term: "거절 정책", desc: "AbortPolicy(예외, 기본), CallerRunsPolicy(제출한 스레드가 직접 실행해 자연스러운 속도 조절) 등." },
      { term: "shutdown / awaitTermination", desc: "새 작업을 받지 않고 진행 중인 작업을 마친 뒤 종료. 애플리케이션 종료 시 반드시 호출." },
      { term: "풀 크기 기준", desc: "CPU 작업은 코어 수 정도, I/O 대기가 많으면 더 크게. 측정으로 조정한다." },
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
      "Executors의 편의 팩토리(newFixedThreadPool, newCachedThreadPool)는 큐나 스레드가 무제한이다. 운영 코드에서는 ThreadPoolExecutor나 Spring ThreadPoolTaskExecutor로 상한을 둔다.",
      "용도별로 풀을 분리한다(메일 발송, 리포트 생성). 하나가 막혀도 다른 기능이 살아 있다.",
      "Future.get()은 항상 타임아웃과 함께 쓴다.",
      "풀의 활성 스레드 수, 큐 길이, 거절 횟수를 메트릭으로 모니터링한다.",
    ],
    qa: [
      {
        q: "ThreadPoolExecutor의 동작 순서는?",
        a: "작업이 들어오면 core 수까지는 새 스레드를 만들고, core가 모두 바쁘면 큐에 넣으며, 큐가 가득 차면 max까지 스레드를 늘리고, 그래도 처리할 수 없으면 거절 정책을 적용합니다. 그래서 무제한 큐를 쓰면 max 설정이 의미가 없어집니다.",
      },
    ],
    related: ["Thread와 Runnable", "CompletableFuture", "Virtual Thread", "@Async와 스케줄링"],
  },

  "CompletableFuture": {
    summary: "CompletableFuture는 비동기 작업의 결과를 콜백 체인으로 이어 붙이고, 여러 작업을 조합(모두 끝나면, 먼저 끝나면)할 수 있게 해 주는 API다. 블로킹 get() 없이 비동기 흐름을 표현한다.",
    level: "중급",
    tags: ["동시성", "비동기"],
    updated: "2026-12-10",
    analogy:
      "음식 배달 앱에서 여러 가게에 동시에 주문하는 것과 같다. 치킨, 피자, 음료를 동시에 주문(supplyAsync)하고, 모두 도착하면(allOf) 상을 차린다. 기다리는 동안 다른 일을 할 수 있고, 한 가게가 실패하면 대체 메뉴(exceptionally)를 준비한다.",
    why: "상품 상세 화면에 상품 정보, 리뷰, 추천, 재고를 각각 다른 서비스에서 가져온다면 순서대로 호출하면 합계 시간이, 동시에 호출하면 가장 느린 것의 시간만 걸린다. 외부 API 여러 개를 호출하는 서비스에서 응답 시간을 크게 줄인다.",
    flow: [
      { title: "비동기 시작", desc: "supplyAsync(작업, 실행기)로 다른 스레드에서 작업을 시작하고 즉시 CompletableFuture를 받는다." },
      { title: "변환·연결", desc: "thenApply(결과 변환), thenCompose(결과로 다음 비동기 작업), thenCombine(두 결과 합치기)." },
      { title: "조합", desc: "allOf(모두 완료), anyOf(하나라도 완료)로 여러 작업을 묶는다." },
      { title: "예외·타임아웃", desc: "exceptionally, handle로 실패를 처리하고, orTimeout, completeOnTimeout으로 시간 제한을 둔다." },
    ],
    flowNote:
      "실행기를 지정하지 않으면 ForkJoinPool.commonPool()을 쓴다. 외부 API 호출 같은 I/O 작업을 공용 풀에서 돌리면 병렬 스트림 등 다른 작업까지 막히므로, 항상 전용 실행기를 넘긴다.",
    concepts: [
      { term: "supplyAsync / runAsync", desc: "결과가 있는 / 없는 비동기 작업 시작." },
      { term: "thenApply vs thenCompose", desc: "map과 flatMap의 관계. 다음 작업이 CompletableFuture를 반환하면 thenCompose." },
      { term: "join vs get", desc: "둘 다 결과를 기다린다. join은 Unchecked(CompletionException), get은 Checked 예외를 던진다." },
      { term: "orTimeout", desc: "Java 9+. 지정 시간 안에 완료되지 않으면 TimeoutException으로 완료시킨다." },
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
      "항상 전용 Executor를 두 번째 인자로 넘긴다. 공용 풀에서 I/O를 하지 않는다.",
      "모든 비동기 호출에 타임아웃을 둔다. 하나가 멈추면 전체가 멈춘다.",
      "부가 정보(추천, 리뷰)는 실패 시 기본값으로 대체하고, 필수 정보만 예외로 처리하면 장애가 번지지 않는다.",
      "비동기 스레드에서는 ThreadLocal 기반 정보(트랜잭션, SecurityContext, MDC)가 전달되지 않는다. 필요하면 명시적으로 넘긴다.",
      "Java 21 이후에는 가상 스레드와 단순한 동기 코드로 같은 효과를 낼 수도 있다.",
    ],
    qa: [
      {
        q: "Future와 CompletableFuture의 차이는?",
        a: "Future는 결과를 얻으려면 get으로 블로킹해야 하고, 여러 작업을 조합하거나 콜백을 붙일 수 없습니다. CompletableFuture는 thenApply, thenCompose, allOf 같은 메서드로 비동기 작업을 연결·조합하고, 예외 처리와 타임아웃을 선언적으로 지정할 수 있습니다.",
      },
    ],
    related: ["ExecutorService", "Virtual Thread", "Structured Concurrency", "병렬 스트림 주의점"],
  },

  "ConcurrentHashMap": {
    summary: "ConcurrentHashMap은 여러 스레드가 동시에 읽고 써도 안전한 HashMap이다. 읽기는 락 없이, 쓰기는 버킷 단위로만 잠가서 Hashtable이나 synchronizedMap보다 훨씬 빠르다.",
    level: "중급",
    tags: ["동시성", "컬렉션"],
    updated: "2026-12-10",
    analogy:
      "Hashtable은 사물함 전체에 자물쇠 하나를 건 것이라, 한 명이 쓰는 동안 모두가 기다린다. ConcurrentHashMap은 사물함 칸마다 자물쇠가 따로 있어서, 다른 칸을 쓰는 사람들은 동시에 쓸 수 있고, 보기만 하는 사람은 자물쇠 없이 본다.",
    why: "로컬 캐시, 카운터, 세션 맵처럼 여러 요청 스레드가 공유하는 맵은 HashMap을 쓰면 값이 유실되거나 구조가 깨진다. 그런데 ConcurrentHashMap을 써도 get 후 put처럼 두 단계로 나누면 여전히 경쟁 상태가 생긴다. 원자적 메서드를 써야 한다.",
    flow: [
      { title: "읽기", desc: "get은 락 없이 volatile 읽기로 최신 값을 본다." },
      { title: "빈 버킷에 쓰기", desc: "CAS(비교 후 교체)로 락 없이 노드를 넣는다." },
      { title: "충돌 버킷에 쓰기", desc: "그 버킷의 첫 노드에만 synchronized를 걸고 수정한다. 다른 버킷은 영향 없음." },
      { title: "원자적 연산", desc: "computeIfAbsent, merge, compute는 키 단위로 원자적으로 실행된다." },
    ],
    flowNote:
      "size()나 순회 결과는 \"그 순간의 대략적인 상태\"다. 순회 중 다른 스레드가 수정해도 ConcurrentModificationException은 나지 않지만, 변경이 반영될 수도 안 될 수도 있다.",
    concepts: [
      { term: "CAS", desc: "Compare-And-Swap. 값이 예상과 같을 때만 바꾸는 CPU 원자 명령. 락 없는 동기화의 기반." },
      { term: "computeIfAbsent", desc: "키가 없을 때만 값을 계산해 넣는다. 원자적이다. 단 계산 함수 안에서 같은 맵을 수정하면 안 된다." },
      { term: "merge", desc: "있으면 합치고 없으면 넣는다. 카운터에 유용하다." },
      { term: "null 불허", desc: "키와 값 모두 null 불가. get 결과 null이 \"없음\"인지 \"null 값\"인지 구분할 수 없기 때문." },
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
      "\"확인 후 변경\"은 putIfAbsent, computeIfAbsent, merge, compute 같은 원자적 메서드로 한 번에 처리한다.",
      "computeIfAbsent의 계산 함수는 짧고 빠르게 유지한다. 오래 걸리는 계산은 같은 버킷 쓰기를 막는다.",
      "만료나 크기 제한이 필요한 캐시라면 ConcurrentHashMap 대신 Caffeine을 쓴다.",
      "Collections.synchronizedMap과 Hashtable은 전체 락이라 느리다. 새 코드에서는 쓰지 않는다.",
    ],
    qa: [
      {
        q: "ConcurrentHashMap은 어떻게 스레드 안전성을 보장하나요?",
        a: "Java 8 이후 읽기는 락 없이 volatile로 처리하고, 쓰기는 빈 버킷이면 CAS로, 이미 노드가 있으면 해당 버킷의 첫 노드에만 synchronized를 걸어 처리합니다. 전체 맵이 아닌 버킷 단위로 잠그기 때문에 동시성이 높습니다.",
      },
      {
        q: "ConcurrentHashMap이 null을 허용하지 않는 이유는?",
        a: "동시 환경에서 get이 null을 반환했을 때 키가 없는 것인지 값이 null인 것인지 구분할 수 없고, 그 사이 다른 스레드가 값을 바꿀 수 있어 containsKey로 다시 확인해도 의미가 없기 때문입니다.",
      },
    ],
    related: ["HashMap 내부 동작", "Atomic과 Lock", "synchronized"],
  },

  "Atomic과 Lock": {
    summary: "Atomic 클래스(AtomicInteger, AtomicReference, LongAdder)는 CAS로 락 없이 단일 값을 원자적으로 바꾸고, Lock(ReentrantLock, ReadWriteLock)은 synchronized보다 세밀한 잠금(타임아웃, 공정성, 읽기·쓰기 분리)을 제공한다.",
    level: "심화",
    tags: ["동시성", "락"],
    updated: "2026-12-10",
    analogy:
      "Atomic은 \"내가 본 값이 그대로면 바꾸고, 그새 바뀌었으면 다시 시도\"하는 낙관적인 방식이다. 줄을 서지 않고 빈틈에 슬쩍 처리한다. Lock은 번호표 기계가 있는 은행 창구로, 기다리다 너무 오래 걸리면 돌아갈 수도(tryLock) 있고, 조회 창구와 입출금 창구를 나눌 수도(ReadWriteLock) 있다.",
    why: "카운터, ID 생성기, 상태 플래그처럼 값 하나를 다루는 곳은 Atomic이 synchronized보다 빠르고 간단하다. 데드락이 걱정되거나 락 대기에 타임아웃이 필요하면 ReentrantLock을 쓴다. 상황에 맞는 도구를 고르는 것이 핵심이다.",
    flow: [
      { title: "CAS 시도", desc: "AtomicInteger.incrementAndGet은 현재 값을 읽고, 그 값이 그대로일 때만 +1로 바꾸는 CAS를 시도한다." },
      { title: "실패 시 재시도", desc: "그사이 다른 스레드가 바꿨다면 새 값을 읽어 다시 시도한다(락 없음)." },
      { title: "Lock 획득", desc: "lock.lock() 또는 tryLock(시간)으로 락을 얻는다. 못 얻으면 대기하거나 포기한다." },
      { title: "반드시 해제", desc: "finally에서 unlock()한다. synchronized와 달리 자동 해제되지 않는다." },
    ],
    flowNote:
      "경합이 아주 심하면 CAS 재시도가 많아져 오히려 느려진다. 단순 합계 카운터는 스레드별로 나눠 더하는 LongAdder가 훨씬 빠르다.",
    concepts: [
      { term: "AtomicInteger / AtomicLong", desc: "정수 값을 원자적으로 증가, 비교 교체(compareAndSet)." },
      { term: "AtomicReference", desc: "객체 참조를 원자적으로 교체. 불변 객체와 함께 쓰면 상태 전체를 안전하게 바꿀 수 있다." },
      { term: "LongAdder", desc: "경합이 심한 카운터용. 내부적으로 여러 셀에 나눠 더하고 sum()으로 합친다." },
      { term: "ReentrantLock", desc: "tryLock(타임아웃), lockInterruptibly, 공정 모드, Condition을 지원하는 명시적 락." },
      { term: "ReadWriteLock", desc: "읽기는 여러 스레드가 동시에, 쓰기는 혼자만. 읽기가 압도적으로 많을 때 유리." },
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
      "값 하나의 원자적 갱신은 Atomic, 여러 값을 함께 일관되게 바꿔야 하면 락(또는 AtomicReference + 불변 객체).",
      "ReentrantLock은 unlock을 잊으면 영원히 잠긴다. lock() 바로 다음 줄에 try, finally에 unlock을 쓰는 형태를 고정한다.",
      "단순한 경우엔 synchronized가 더 읽기 쉽고 실수가 적다. 타임아웃, 인터럽트, 공정성이 필요할 때 Lock을 쓴다.",
      "모든 JVM 내 락은 서버 한 대 안에서만 유효하다. 분산 환경의 동시성은 DB나 Redis로 해결한다.",
    ],
    qa: [
      {
        q: "CAS란 무엇이고 장단점은?",
        a: "메모리의 값이 예상한 값과 같을 때만 새 값으로 바꾸는 원자적 CPU 연산입니다. 락 없이 동기화해 스레드가 대기하지 않고 컨텍스트 스위칭이 없어 빠르지만, 경합이 심하면 재시도가 반복되어 CPU를 낭비하고, 값이 A→B→A로 바뀐 것을 감지하지 못하는 ABA 문제가 있습니다.",
      },
      {
        q: "synchronized와 ReentrantLock의 차이는?",
        a: "둘 다 재진입 가능한 상호 배제 락입니다. synchronized는 블록을 벗어나면 자동으로 해제되어 간단하고, ReentrantLock은 tryLock 타임아웃, 인터럽트 가능한 대기, 공정성 설정, 여러 Condition을 지원하지만 finally에서 직접 unlock해야 합니다.",
      },
    ],
    related: ["synchronized", "volatile과 메모리 가시성", "ConcurrentHashMap", "낙관적 락과 비관적 락"],
  },

  "Virtual Thread": {
    summary: "가상 스레드(Java 21 정식)는 JVM이 관리하는 아주 가벼운 스레드다. I/O를 기다리는 동안 OS 스레드를 놓아주기 때문에 수십만 개를 만들어도 되고, 익숙한 동기 코드 그대로 높은 동시 처리량을 얻는다.",
    level: "중급",
    tags: ["동시성", "Java 21"],
    updated: "2026-12-10",
    analogy:
      "식당 직원(OS 스레드)이 손님(요청)마다 한 명씩 붙어, 손님이 메뉴를 고르는 동안(I/O 대기)에도 옆에 서서 기다리는 게 기존 방식이다. 가상 스레드는 손님마다 주문서(가상 스레드)를 주고, 손님이 고민하는 동안 직원은 다른 테이블을 돈다. 직원 몇 명으로 손님 수천 명을 받는다.",
    why: "기존 \"요청당 스레드\" 모델은 스레드가 비싸서 동시 요청 수가 스레드 풀 크기(보통 200)에 묶였다. 이를 넘으려고 WebFlux 같은 리액티브 코드를 썼지만 어렵고 디버깅이 힘들다. 가상 스레드는 평범한 블로킹 코드로 같은 확장성을 준다.",
    flow: [
      { title: "생성", desc: "가상 스레드는 Heap에 작은 객체로 만들어진다. 생성 비용이 거의 없어 작업마다 새로 만든다(풀링하지 않는다)." },
      { title: "마운트", desc: "실행할 때 소수의 캐리어 스레드(ForkJoinPool, 기본 CPU 코어 수만큼) 위에 올라가 실행된다." },
      { title: "블로킹 시 언마운트", desc: "DB 조회, HTTP 호출, sleep 같은 블로킹 지점에서 스택을 Heap에 저장하고 캐리어 스레드를 놓아준다." },
      { title: "재개", desc: "I/O가 끝나면 아무 캐리어 스레드에 다시 올라가 이어서 실행한다." },
    ],
    flowNote:
      "CPU 계산만 하는 작업에는 이점이 없다. 가상 스레드의 이득은 \"기다리는 시간\"을 다른 작업에 쓰는 데서 나온다. 외부 API, DB 호출이 많은 일반적인 웹 서비스에 잘 맞는다.",
    concepts: [
      { term: "캐리어 스레드", desc: "가상 스레드를 실제로 실행하는 플랫폼(OS) 스레드." },
      { term: "pinning", desc: "가상 스레드가 캐리어에서 내려오지 못하고 붙잡는 상황. Java 21~23에서는 synchronized 블록 안 블로킹이 원인이었고 Java 24에서 대부분 해결됐다." },
      { term: "풀링 금지", desc: "가상 스레드는 싸기 때문에 재사용하지 않고 작업마다 새로 만든다. 동시 실행 수 제한은 Semaphore로 한다." },
      { term: "ThreadLocal 주의", desc: "가상 스레드가 수십만 개면 ThreadLocal에 큰 객체를 두는 것이 메모리 부담이 된다. Scoped Values가 대안이다." },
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
      "Spring Boot 3.2 이상이면 설정 한 줄로 켤 수 있다. 켠 뒤 DB 커넥션 풀 크기가 새 병목이 될 수 있으니 함께 확인한다.",
      "가상 스레드를 스레드 풀에 넣어 재사용하지 않는다. 동시 실행 수 제한은 Semaphore나 Bulkhead로 한다.",
      "Java 21~23을 쓴다면 블로킹 I/O를 감싸는 synchronized를 ReentrantLock으로 바꾸는 것을 고려한다(pinning 방지). -Djdk.tracePinnedThreads로 확인할 수 있다.",
      "CPU 바운드 작업에는 효과가 없다. 그런 작업은 기존 플랫폼 스레드 풀에서 처리한다.",
    ],
    qa: [
      {
        q: "가상 스레드란 무엇이고 왜 빠른가요?",
        a: "JVM이 관리하는 경량 스레드로, 블로킹 I/O를 만나면 자신의 스택을 Heap에 저장하고 실행하던 OS 스레드(캐리어)를 반납합니다. 그래서 적은 수의 OS 스레드로 수십만 개의 동시 작업을 처리할 수 있습니다. 개별 작업이 빨라지는 것이 아니라 대기 시간 동안 다른 일을 해서 처리량이 늘어나는 것입니다.",
      },
      {
        q: "가상 스레드와 WebFlux 중 무엇을 선택하나요?",
        a: "둘 다 I/O 대기가 많은 서비스의 처리량을 높입니다. 가상 스레드는 기존 동기 코드와 라이브러리(JDBC 등)를 그대로 쓰고 디버깅이 쉬워 대부분의 MVC 서비스에 적합합니다. WebFlux는 스트리밍, 백프레셔, 이벤트 기반 처리가 핵심인 경우에 여전히 강점이 있습니다.",
      },
    ],
    related: ["Thread와 Runnable", "Structured Concurrency", "ExecutorService", "Java 21 주요 기능"],
  },

  "Structured Concurrency": {
    summary: "구조적 동시성은 하나의 작업에서 시작한 하위 작업들을 하나의 범위(scope)로 묶어, 함께 시작하고 함께 끝나며 실패와 취소도 함께 처리하게 하는 방식이다. Java 21부터 미리보기 API(StructuredTaskScope)로 제공된다.",
    level: "심화",
    tags: ["동시성", "Java 21", "미리보기"],
    updated: "2026-12-10",
    analogy:
      "팀장이 팀원 세 명에게 동시에 일을 나눠 주고, 회의실(scope) 문을 닫고 모두 끝날 때까지 기다리는 것이다. 한 명이 \"이건 불가능해요\"라고 하면 팀장이 나머지에게 \"그만해도 돼\"라고 바로 알리고, 아무도 회의실 밖에서 몰래 일을 계속하지 않는다.",
    why: "CompletableFuture로 여러 작업을 병렬 실행하면, 하나가 실패해도 나머지는 계속 돌며 자원을 낭비하고, 누가 누구의 하위 작업인지 스레드 덤프에서 보이지 않는다. 구조적 동시성은 동시 코드를 일반 메서드 호출처럼 \"시작과 끝이 명확한 블록\"으로 만든다.",
    flow: [
      { title: "범위 열기", desc: "try (var scope = StructuredTaskScope.open()) 로 범위를 만든다." },
      { title: "하위 작업 분기", desc: "scope.fork(() -> ...)로 각 하위 작업을 가상 스레드에서 시작한다." },
      { title: "합류", desc: "scope.join()으로 모든 하위 작업을 기다린다. 기본 정책은 하나라도 실패하면 나머지를 취소하고 예외를 던진다." },
      { title: "결과 사용·정리", desc: "subtask.get()으로 결과를 꺼낸다. try 블록을 나가면 남은 작업이 없음이 보장된다." },
    ],
    flowNote:
      "이 API는 Java 21부터 여러 버전에 걸쳐 미리보기로 다듬어지고 있으며, Java 25(다섯 번째 미리보기)에서 정적 팩토리 open()과 Joiner 기반으로 형태가 바뀌었다. 사용하려면 --enable-preview가 필요하고 정식 확정 전까지 API가 바뀔 수 있다.",
    concepts: [
      { term: "StructuredTaskScope", desc: "하위 작업의 수명을 하나의 블록 범위로 묶는 API." },
      { term: "fork / join", desc: "하위 작업 시작 / 모두(또는 정책에 따라) 끝날 때까지 대기." },
      { term: "Joiner", desc: "Java 25 미리보기. 모두 성공해야 함, 하나만 성공하면 됨 같은 완료 정책." },
      { term: "취소 전파", desc: "부모가 취소되거나 한 하위 작업이 실패하면 나머지 하위 작업에 인터럽트가 전달된다." },
      { term: "관측성", desc: "스레드 덤프(JSON)에서 부모-자식 관계가 트리로 보인다." },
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
      "아직 미리보기 기능이다. 운영 코드에 쓰기보다는 개념을 익혀 두고, 정식화된 뒤 도입한다.",
      "가상 스레드와 짝을 이루는 기능이다. 하위 작업이 가상 스레드에서 돌기 때문에 블로킹 코드를 마음껏 쓴다.",
      "같은 아이디어는 지금도 CompletableFuture + 타임아웃 + 실패 시 cancel로 흉내 낼 수 있지만, 코드가 길고 누수가 생기기 쉽다.",
    ],
    qa: [
      {
        q: "구조적 동시성이 해결하는 문제는?",
        a: "비구조적 동시성에서는 하위 작업이 부모와 독립적으로 실행되어, 한 작업이 실패해도 나머지가 계속 실행되며 자원을 낭비하고 스레드 누수와 추적 어려움이 생깁니다. 구조적 동시성은 하위 작업의 수명을 코드 블록에 묶어, 실패와 취소가 전파되고 블록을 벗어나면 모든 하위 작업이 끝났음을 보장합니다.",
      },
    ],
    related: ["Virtual Thread", "CompletableFuture", "Java 25 주요 기능", "ExecutorService"],
  },
};
