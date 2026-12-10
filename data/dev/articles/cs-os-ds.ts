import type { Article } from "../types";

/** CS 탭: 운영체제 · 자료구조 */
export const CS_OS_DS_ARTICLES: Record<string, Article> = {
  "컨텍스트 스위칭": {
    summary: "컨텍스트 스위칭은 CPU가 실행 중인 프로세스나 스레드를 바꿀 때, 지금까지의 실행 상태(레지스터, 프로그램 카운터 등)를 저장하고 다음 대상의 상태를 불러오는 작업이다. 동시 실행처럼 보이게 해 주지만, 그 자체는 아무 일도 하지 않는 순수한 비용이다.",
    level: "기초",
    tags: ["운영체제", "성능", "동시성"],
    updated: "2026-12-10",
    analogy: "책 여러 권을 번갈아 읽는 사람과 같다. 다른 책으로 바꿀 때마다 지금 페이지에 책갈피를 꽂고(상태 저장), 다른 책의 책갈피를 찾아 앞 내용을 떠올린다(상태 복원). 너무 자주 바꾸면 읽는 시간보다 책갈피를 옮기는 시간이 더 길어진다.",
    why: "스레드 풀을 크게 잡으면 처리량이 오를 것 같지만, 코어 수보다 훨씬 많은 스레드가 CPU를 다투면 전환 비용과 캐시 손실로 오히려 느려진다. 스레드 풀 크기, 가상 스레드, 이벤트 루프(Node.js, Netty)가 왜 등장했는지를 이해하려면 이 비용을 알아야 한다.",
    flow: [
      { title: "전환 계기 발생", desc: "타임 슬라이스 만료(타이머 인터럽트), I/O 대기, 락 대기, 더 높은 우선순위 작업 도착 등으로 스케줄러가 호출된다." },
      { title: "현재 상태 저장", desc: "레지스터, 프로그램 카운터(PC), 스택 포인터 등을 현재 작업의 PCB(또는 TCB)에 저장한다." },
      { title: "다음 작업 선택", desc: "스케줄러가 준비 큐에서 다음에 실행할 프로세스나 스레드를 고른다." },
      { title: "상태 복원", desc: "다음 작업의 PCB에서 레지스터와 PC를 불러온다. 프로세스가 바뀌면 메모리 주소 공간(페이지 테이블)도 바뀐다." },
      { title: "실행 재개", desc: "복원된 PC 위치부터 실행이 이어진다. 처음엔 CPU 캐시가 비어 있어 한동안 느리다." },
    ],
    flowNote: "같은 프로세스 안의 스레드끼리 전환하면 주소 공간이 같아 페이지 테이블과 TLB를 바꿀 필요가 없다. 그래서 스레드 전환이 프로세스 전환보다 가볍다. 다만 어느 쪽이든 캐시가 식는(cold) 간접 비용은 생긴다.",
    concepts: [
      { term: "PCB (Process Control Block)", desc: "OS가 프로세스마다 유지하는 정보 묶음. 상태, PC, 레지스터, 메모리 정보, 열린 파일 등이 들어 있다." },
      { term: "타임 슬라이스", desc: "한 작업이 CPU를 연속으로 쓸 수 있는 시간. 끝나면 타이머 인터럽트로 전환이 일어난다." },
      { term: "TLB", desc: "가상 주소를 물리 주소로 바꾼 결과를 담는 캐시. 프로세스 전환 시 비워지거나 무효화되어 비용이 커진다." },
      { term: "자발적 / 비자발적 전환", desc: "I/O나 락을 기다리며 스스로 CPU를 내놓는 것과, 시간이 다 되어 강제로 빼앗기는 것." },
    ],
    code: [
      {
        file: "ContextSwitchDemo.java",
        lang: "Java 21",
        code: `import java.util.concurrent.*;

public class ContextSwitchDemo {
    // CPU만 쓰는 작업: I/O 대기가 없으니 스레드가 많을수록 전환만 늘어난다
    static long work() {
        long sum = 0;
        for (int i = 0; i < 50_000_000; i++) sum += i % 7;
        return sum;
    }

    static long run(int threads) throws Exception {
        ExecutorService pool = Executors.newFixedThreadPool(threads);
        long start = System.nanoTime();
        var futures = new java.util.ArrayList<Future<Long>>();
        for (int i = 0; i < 64; i++) futures.add(pool.submit(ContextSwitchDemo::work));
        for (var f : futures) f.get();
        pool.shutdown();
        return (System.nanoTime() - start) / 1_000_000;
    }

    public static void main(String[] args) throws Exception {
        int cores = Runtime.getRuntime().availableProcessors();
        System.out.println("코어 수 스레드: " + run(cores) + "ms");
        System.out.println("코어 x 32 스레드: " + run(cores * 32) + "ms"); // 대개 더 빠르지 않다
    }
}`,
      },
    ],
    points: [
      "CPU 바운드 작업은 스레드 수를 코어 수 근처로 두는 것이 보통 가장 빠르다.",
      "I/O 바운드 작업은 대기 시간이 길어 코어 수보다 많은 스레드가 도움이 된다. 가상 스레드는 이 대기를 싸게 만든다.",
      "직접 비용(상태 저장·복원)보다 캐시와 TLB가 식는 간접 비용이 더 클 때가 많다.",
      "리눅스에서는 vmstat의 cs 열, pidstat -w로 전환 횟수를 볼 수 있다.",
    ],
    qa: [
      { q: "스레드 전환이 프로세스 전환보다 빠른 이유는?", a: "같은 프로세스의 스레드는 주소 공간을 공유해서 페이지 테이블 교체와 TLB 무효화가 필요 없기 때문입니다. 저장·복원할 상태도 스택과 레지스터 정도로 적습니다." },
      { q: "컨텍스트 스위칭이 너무 많으면 어떤 증상이 보이나요?", a: "CPU 사용률은 높은데 처리량은 오르지 않고, 시스템(sys) CPU 비율이 커집니다. 스레드 수를 줄이거나, 락 경합을 줄이거나, 비동기·가상 스레드 모델로 바꾸는 것을 검토합니다." },
    ],
    related: ["프로세스 vs 스레드", "CPU 스케줄링", "캐시와 지역성"],
  },

  "CPU 스케줄링": {
    summary: "CPU 스케줄링은 실행 준비가 된 여러 프로세스·스레드 중 누구에게 언제, 얼마 동안 CPU를 줄지 정하는 OS의 규칙이다. 처리량, 응답 시간, 공정성 사이에서 균형을 잡는 것이 목표다.",
    level: "중급",
    tags: ["운영체제", "스케줄링"],
    updated: "2026-12-10",
    analogy: "은행 창구 번호표 시스템이다. 먼저 온 순서대로 처리할 수도 있고(FCFS), 간단한 업무부터 처리할 수도 있고(SJF), 한 사람당 5분씩 돌아가며 처리할 수도 있다(라운드 로빈). VIP 창구를 따로 두면 우선순위 스케줄링이다.",
    why: "서버의 응답 지연이 들쭉날쭉한 이유, 배치 작업이 API 응답을 느리게 만드는 이유, 컨테이너 CPU 제한(throttling)이 지연을 키우는 이유가 모두 스케줄링과 관련 있다. 운영 중 성능 문제를 해석할 때 기본 배경지식이 된다.",
    flow: [
      { title: "준비 큐 진입", desc: "새로 생성되거나 I/O가 끝난 작업이 준비(Ready) 상태로 큐에 들어간다." },
      { title: "선택", desc: "스케줄러가 알고리즘에 따라 다음 작업을 고른다." },
      { title: "디스패치", desc: "컨텍스트 스위칭으로 선택된 작업을 CPU에 올린다." },
      { title: "실행과 반납", desc: "작업이 끝나거나, I/O를 기다리거나, 타임 슬라이스가 끝나 선점되면 CPU를 내놓는다." },
    ],
    flowNote: "선점형(preemptive)은 OS가 실행 중인 작업을 중간에 빼앗을 수 있고, 비선점형은 작업이 스스로 내놓을 때까지 기다린다. 현대 범용 OS는 대부분 선점형이다.",
    concepts: [
      { term: "FCFS", desc: "도착 순서대로 처리. 단순하지만 긴 작업 뒤에 짧은 작업이 오래 기다리는 호위 효과(convoy effect)가 생긴다." },
      { term: "SJF / SRTF", desc: "실행 시간이 짧은 작업 먼저. 평균 대기 시간은 최소지만 실행 시간을 미리 알기 어렵고 긴 작업이 굶을 수 있다." },
      { term: "라운드 로빈", desc: "정해진 타임 슬라이스씩 돌아가며 실행. 응답성이 좋고 공정하지만 슬라이스가 너무 짧으면 전환 비용이 커진다." },
      { term: "우선순위 + 에이징", desc: "우선순위가 높은 작업 먼저. 낮은 작업이 영원히 밀리는 기아(starvation)를 막으려고 오래 기다리면 우선순위를 올린다(aging)." },
      { term: "CFS / EEVDF", desc: "리눅스의 공정 스케줄러. 각 작업이 받은 CPU 시간(vruntime)을 추적해 가장 덜 받은 작업을 먼저 실행한다. 리눅스 6.6부터는 EEVDF가 기본이다." },
    ],
    code: [
      {
        file: "RoundRobin.java",
        lang: "Java 21",
        code: `import java.util.ArrayDeque;

public class RoundRobin {
    record Job(String name, int remaining) {}

    public static void main(String[] args) {
        var queue = new ArrayDeque<Job>();
        queue.add(new Job("A", 5));
        queue.add(new Job("B", 2));
        queue.add(new Job("C", 4));
        int quantum = 2, time = 0;

        while (!queue.isEmpty()) {
            Job job = queue.poll();
            int run = Math.min(quantum, job.remaining());
            time += run;
            System.out.printf("t=%2d  %s 실행 %d%n", time, job.name(), run);
            if (job.remaining() > run) {
                queue.add(new Job(job.name(), job.remaining() - run)); // 남은 작업은 다시 줄 끝으로
            } else {
                System.out.printf("       %s 완료%n", job.name());
            }
        }
    }
}`,
      },
    ],
    points: [
      "처리량(throughput), 응답 시간, 대기 시간, 공정성은 서로 부딪히는 목표다. 모든 것을 최적화하는 알고리즘은 없다.",
      "I/O 바운드 작업은 CPU를 잠깐 쓰고 내놓으므로 우선 실행해 주면 전체 응답성이 좋아진다.",
      "쿠버네티스 CPU limit은 CFS 대역폭 제어로 구현된다. limit에 닿으면 주기 안에서 강제로 멈춰(throttling) 지연이 튈 수 있다.",
      "nice 값과 우선순위로 배치 작업이 온라인 요청을 방해하지 않게 조절할 수 있다.",
    ],
    qa: [
      { q: "라운드 로빈에서 타임 슬라이스는 어떻게 정해야 하나요?", a: "너무 길면 FCFS처럼 응답성이 나빠지고, 너무 짧으면 컨텍스트 스위칭 비용이 커집니다. 보통 대부분의 CPU 버스트가 한 슬라이스 안에 끝날 정도로 잡습니다." },
      { q: "기아(starvation) 문제는 어떻게 해결하나요?", a: "에이징처럼 오래 기다린 작업의 우선순위를 점점 올리거나, CFS처럼 받은 CPU 시간 기준으로 공정하게 나누는 방식으로 해결합니다." },
    ],
    related: ["컨텍스트 스위칭", "프로세스 vs 스레드", "힙과 우선순위 큐"],
  },

  "임계 영역과 뮤텍스·세마포어": {
    summary: "임계 영역은 여러 스레드가 공유 자원에 접근해서 동시에 실행되면 안 되는 코드 구간이다. 뮤텍스는 한 번에 하나만 들어가게 하는 잠금이고, 세마포어는 정해진 수(N)만큼만 동시에 들어가게 하는 카운터다.",
    level: "중급",
    tags: ["운영체제", "동시성", "동기화"],
    updated: "2026-12-10",
    analogy: "뮤텍스는 열쇠가 하나뿐인 화장실이다. 열쇠를 가진 사람만 들어가고, 나오면서 열쇠를 돌려준다. 세마포어는 자리가 3개인 주차장 입구의 \"남은 자리\" 전광판이다. 0이 되면 차가 기다리고, 한 대가 나가면 한 대가 들어간다.",
    why: "재고 차감, 포인트 적립, 캐시 초기화처럼 \"읽고 → 계산하고 → 쓰는\" 코드는 동시에 실행되면 값이 틀어진다(경쟁 조건). Java의 synchronized, ReentrantLock, Semaphore와 DB 락, 분산 락이 모두 같은 원리를 다른 범위에서 구현한 것이다.",
    flow: [
      { title: "진입 시도", desc: "스레드가 임계 영역 앞에서 락(뮤텍스)이나 허가(세마포어)를 요청한다." },
      { title: "획득 또는 대기", desc: "비어 있으면 바로 얻고, 아니면 대기 큐에서 잠들거나 잠시 스핀하며 기다린다." },
      { title: "임계 영역 실행", desc: "공유 자원을 읽고 쓴다. 이 구간은 짧을수록 좋다." },
      { title: "해제", desc: "락을 풀거나 허가를 반납한다. 대기 중인 스레드 하나가 깨어난다." },
    ],
    flowNote: "올바른 해결책은 상호 배제(한 번에 하나), 진행(비어 있으면 누군가 들어감), 한정 대기(무한정 기다리지 않음) 세 조건을 만족해야 한다.",
    concepts: [
      { term: "경쟁 조건 (Race Condition)", desc: "실행 순서에 따라 결과가 달라지는 상황. count++도 읽기, 더하기, 쓰기 세 단계라 끼어들 수 있다." },
      { term: "뮤텍스", desc: "소유권이 있는 잠금. 잠근 스레드만 풀 수 있다. Java의 synchronized, ReentrantLock이 해당한다." },
      { term: "세마포어", desc: "정수 카운터와 P(acquire)/V(release) 연산. 동시에 들어갈 수 있는 수를 제한한다. 소유권 개념이 없다." },
      { term: "스핀락", desc: "잠들지 않고 반복해서 확인하며 기다리는 락. 대기가 아주 짧을 때 전환 비용을 아낀다." },
      { term: "모니터", desc: "뮤텍스와 조건 변수(wait/notify)를 묶은 고수준 동기화 도구. Java 객체마다 모니터가 있다." },
    ],
    code: [
      {
        file: "LimitedApiClient.java",
        lang: "Java 21",
        code: `import java.util.concurrent.Semaphore;
import java.util.concurrent.locks.ReentrantLock;

public class LimitedApiClient {
    private final Semaphore permits = new Semaphore(3);    // 외부 API 동시 호출 최대 3개
    private final ReentrantLock lock = new ReentrantLock(); // 통계 갱신은 한 번에 하나만
    private long totalCalls = 0;

    public String call(String req) throws InterruptedException {
        permits.acquire();                                  // 자리가 없으면 대기
        try {
            String res = externalApi(req);
            lock.lock();
            try {
                totalCalls++;                               // 임계 영역: 짧게 유지
            } finally {
                lock.unlock();                              // 예외가 나도 반드시 해제
            }
            return res;
        } finally {
            permits.release();
        }
    }

    private String externalApi(String req) { return "ok:" + req; }
}`,
      },
    ],
    points: [
      "락은 반드시 finally에서 해제한다. 예외로 해제가 빠지면 다른 스레드가 영원히 기다린다.",
      "임계 영역 안에서 I/O나 원격 호출을 하지 않는다. 락을 쥔 시간이 길수록 경합이 커진다.",
      "단순한 카운터는 락보다 AtomicLong, LongAdder 같은 CAS 기반 도구가 빠르다.",
      "여러 서버가 같은 자원을 다루면 JVM 락으로는 부족하다. DB 락이나 분산 락이 필요하다.",
    ],
    qa: [
      { q: "뮤텍스와 이진 세마포어(값 1)의 차이는?", a: "둘 다 한 번에 하나만 들어가게 하지만, 뮤텍스는 소유권이 있어 잠근 스레드만 풀 수 있고, 세마포어는 다른 스레드가 release해도 됩니다. 그래서 세마포어는 신호 전달 용도로도 쓰입니다." },
      { q: "synchronized와 ReentrantLock 중 무엇을 쓰나요?", a: "단순한 경우는 synchronized로 충분합니다. 타임아웃(tryLock), 인터럽트 가능한 대기, 공정성 옵션, 여러 조건 변수가 필요하면 ReentrantLock을 씁니다." },
    ],
    related: ["데드락", "프로세스 vs 스레드", "컨텍스트 스위칭"],
  },

  "가상 메모리와 페이징": {
    summary: "가상 메모리는 각 프로세스에게 독립된 큰 주소 공간이 있는 것처럼 보이게 하고, 실제로는 필요한 부분만 물리 메모리(RAM)에 올리는 기법이다. 페이징은 이 주소 공간을 같은 크기의 조각(페이지)으로 나눠 물리 메모리의 프레임에 대응시키는 방식이다.",
    level: "중급",
    tags: ["운영체제", "메모리"],
    updated: "2026-12-10",
    analogy: "도서관의 좌석 번호 시스템과 같다. 각 학생은 \"내 책상 1번~100번\"이라는 자기만의 번호를 쓰지만, 실제 열람실의 어느 자리인지는 사서의 장부(페이지 테이블)가 정한다. 지금 안 보는 책은 서고(디스크)에 두었다가 필요할 때 가져온다.",
    why: "프로세스끼리 메모리를 침범하지 못하는 이유, RAM보다 큰 프로그램이 도는 이유, 서버에서 스왑이 생기면 갑자기 느려지는 이유, JVM 힙을 너무 크게 잡으면 안 되는 이유가 모두 가상 메모리에서 나온다.",
    flow: [
      { title: "가상 주소 사용", desc: "프로그램은 항상 가상 주소로 메모리에 접근한다." },
      { title: "주소 변환", desc: "MMU가 가상 주소를 페이지 번호와 오프셋으로 나누고, TLB 또는 페이지 테이블로 물리 프레임을 찾는다." },
      { title: "페이지 폴트", desc: "해당 페이지가 RAM에 없으면 예외가 발생하고 OS가 개입한다." },
      { title: "페이지 적재", desc: "OS가 디스크(스왑 또는 파일)에서 페이지를 읽어 빈 프레임에 올린다. 빈 프레임이 없으면 교체 알고리즘으로 하나를 내보낸다." },
      { title: "재실행", desc: "페이지 테이블을 갱신하고 중단된 명령을 다시 실행한다." },
    ],
    flowNote: "RAM 접근은 수십~수백 나노초, 디스크에서 페이지를 읽는 것은 수십 마이크로초에서 밀리초 단위다. 페이지 폴트가 잦아지면(스래싱) 시스템 전체가 급격히 느려진다.",
    concepts: [
      { term: "페이지 / 프레임", desc: "가상 메모리를 나눈 고정 크기 블록이 페이지, 물리 메모리를 나눈 같은 크기 블록이 프레임. 보통 4KB다." },
      { term: "페이지 테이블", desc: "페이지 번호를 프레임 번호로 바꾸는 표. 프로세스마다 하나씩 있다." },
      { term: "TLB", desc: "최근 변환 결과를 담는 하드웨어 캐시. 적중하면 페이지 테이블을 보지 않아도 된다." },
      { term: "페이지 교체 (LRU 등)", desc: "RAM이 가득 찼을 때 어떤 페이지를 내보낼지 정하는 알고리즘. 오래 안 쓴 페이지를 내보내는 LRU 계열이 흔하다." },
      { term: "스래싱", desc: "페이지 교체가 너무 잦아 실제 일보다 디스크 입출력에 시간을 더 쓰는 상태." },
    ],
    code: [
      {
        file: "memory-check.sh",
        lang: "Bash",
        code: `# 시스템 전체 메모리와 스왑 사용량
free -h

# si/so(스왑 인/아웃)가 계속 0이 아니면 메모리가 부족하다는 신호
vmstat 1 5

# 특정 프로세스의 가상 메모리(VSZ)와 실제 상주 메모리(RSS) 비교
ps -o pid,vsz,rss,comm -p $(pgrep -f java | head -1)

# 프로세스의 페이지 폴트 횟수 (minor: RAM 안에서 해결, major: 디스크 읽음)
ps -o pid,min_flt,maj_flt,comm -p $(pgrep -f java | head -1)`,
      },
    ],
    points: [
      "VSZ(가상 크기)는 예약한 주소 공간이라 크게 보여도 괜찮다. 실제 사용량은 RSS를 본다.",
      "major page fault가 계속 늘면 디스크에서 페이지를 읽고 있다는 뜻이다. 메모리 부족을 의심한다.",
      "JVM 힙은 컨테이너 메모리 제한보다 작게 잡아야 한다. 힙 외에도 메타스페이스, 스레드 스택, 다이렉트 버퍼가 메모리를 쓴다.",
      "지연에 민감한 서버는 스왑을 끄거나 최소화하는 경우가 많다. 느려지느니 빨리 죽고 재시작하는 편이 낫기 때문이다.",
    ],
    qa: [
      { q: "가상 메모리를 쓰는 이유는?", a: "프로세스마다 독립된 주소 공간을 줘서 서로 침범하지 못하게 보호하고, 물리 메모리보다 큰 프로그램을 실행할 수 있게 하며, 공유 라이브러리처럼 같은 페이지를 여러 프로세스가 함께 쓰게 해 메모리를 아끼기 위해서입니다." },
      { q: "페이징과 세그멘테이션의 차이는?", a: "페이징은 고정 크기로 나눠 외부 단편화가 없지만 내부 단편화가 조금 생깁니다. 세그멘테이션은 코드, 데이터, 스택처럼 논리 단위로 가변 크기로 나눠 외부 단편화가 생길 수 있습니다. 현대 OS는 주로 페이징을 씁니다." },
    ],
    related: ["캐시와 지역성", "프로세스 vs 스레드", "컨텍스트 스위칭"],
  },

  "캐시와 지역성": {
    summary: "CPU 캐시는 느린 메인 메모리 앞에 둔 작고 빠른 메모리다. 캐시가 효과적인 이유는 지역성 때문인데, 프로그램은 방금 쓴 데이터를 곧 다시 쓰고(시간 지역성), 가까운 주소의 데이터를 이어서 쓰는(공간 지역성) 경향이 있다.",
    level: "중급",
    tags: ["운영체제", "컴퓨터 구조", "성능"],
    updated: "2026-12-10",
    analogy: "자주 쓰는 공구는 허리 벨트에(L1), 가끔 쓰는 것은 작업대에(L2, L3), 나머지는 창고에(RAM) 둔다. 드라이버를 쓰고 나면 곧 다시 쓸 확률이 높고(시간 지역성), 창고에 갈 때는 옆에 있는 나사도 한 상자 통째로 가져온다(공간 지역성, 캐시 라인).",
    why: "같은 알고리즘, 같은 Big-O라도 메모리 접근 순서에 따라 몇 배씩 속도가 차이 난다. 배열이 연결 리스트보다 빠른 이유, 2차원 배열을 행 방향으로 돌아야 하는 이유, DB와 Redis 캐시 설계 원리까지 모두 지역성으로 설명된다.",
    flow: [
      { title: "메모리 요청", desc: "CPU가 어떤 주소의 데이터를 읽으려 한다." },
      { title: "캐시 확인", desc: "L1 → L2 → L3 순서로 찾는다. 찾으면 캐시 히트로 수 나노초 안에 끝난다." },
      { title: "캐시 미스", desc: "어디에도 없으면 RAM에서 가져온다. 약 100나노초가 걸려 CPU가 수백 사이클을 기다린다." },
      { title: "라인 단위 적재", desc: "요청한 바이트만이 아니라 주변 64바이트(캐시 라인)를 통째로 가져와 캐시에 넣는다." },
      { title: "교체", desc: "캐시가 가득 차면 오래 안 쓴 라인을 내보낸다." },
    ],
    flowNote: "캐시 히트율이 성능을 좌우한다. 데이터를 연속된 메모리에 두고 순서대로 접근하면 하드웨어 프리페처가 다음 라인을 미리 가져와 미스가 크게 줄어든다.",
    concepts: [
      { term: "시간 지역성", desc: "최근에 접근한 데이터에 곧 다시 접근하는 경향. 반복문 변수, 자주 쓰는 객체가 해당한다." },
      { term: "공간 지역성", desc: "접근한 주소 근처의 데이터에 이어서 접근하는 경향. 배열 순회가 대표적이다." },
      { term: "캐시 라인", desc: "캐시와 메모리 사이 전송 단위. x86에서 보통 64바이트다." },
      { term: "False Sharing", desc: "서로 다른 스레드가 같은 캐시 라인 안의 다른 변수를 고쳐서, 실제로 공유하지 않는데도 캐시가 계속 무효화되는 현상." },
    ],
    code: [
      {
        file: "LocalityDemo.java",
        lang: "Java 21",
        code: `public class LocalityDemo {
    public static void main(String[] args) {
        int n = 4096;
        int[][] grid = new int[n][n];

        long t1 = System.nanoTime();
        long sum1 = 0;
        for (int r = 0; r < n; r++)
            for (int c = 0; c < n; c++)
                sum1 += grid[r][c];          // 행 방향: 연속 메모리, 캐시 라인을 끝까지 활용
        long rowMs = (System.nanoTime() - t1) / 1_000_000;

        long t2 = System.nanoTime();
        long sum2 = 0;
        for (int c = 0; c < n; c++)
            for (int r = 0; r < n; r++)
                sum2 += grid[r][c];          // 열 방향: 매번 다른 배열로 점프, 캐시 미스 급증
        long colMs = (System.nanoTime() - t2) / 1_000_000;

        System.out.printf("행 우선 %dms, 열 우선 %dms (합 %d, %d)%n", rowMs, colMs, sum1, sum2);
    }
}`,
      },
    ],
    points: [
      "연속된 메모리(배열, ArrayList)를 순서대로 읽는 코드가 캐시 친화적이다.",
      "Java의 객체 배열은 참조만 연속이고 객체는 힙 여기저기에 흩어질 수 있다. 원시 타입 배열이 더 캐시 친화적이다.",
      "멀티스레드 카운터에서 False Sharing이 성능을 떨어뜨릴 수 있다. LongAdder나 @Contended가 이를 피한다.",
      "애플리케이션 캐시(Redis, 로컬 캐시)도 같은 원리다. 자주, 반복해서 읽는 데이터를 가까운 곳에 둔다.",
    ],
    qa: [
      { q: "배열 순회가 연결 리스트 순회보다 빠른 이유는?", a: "배열은 원소가 연속된 메모리에 있어 캐시 라인 하나로 여러 원소를 가져오고 프리페처도 잘 동작합니다. 연결 리스트는 노드가 흩어져 있어 노드마다 캐시 미스가 날 수 있습니다." },
      { q: "캐시 일관성 문제는 무엇인가요?", a: "코어마다 캐시가 따로 있어 한 코어가 값을 바꾸면 다른 코어 캐시의 복사본이 낡게 됩니다. 하드웨어는 MESI 같은 프로토콜로 맞추고, Java에서는 volatile과 메모리 배리어로 가시성을 보장합니다." },
    ],
    related: ["CPU와 메모리 계층", "배열 vs 연결 리스트", "가상 메모리와 페이징"],
  },

  "블로킹 vs 논블로킹": {
    summary: "블로킹과 논블로킹은 함수를 호출한 쪽이 결과가 준비될 때까지 멈춰서 기다리는지에 대한 구분이다. 블로킹 호출은 작업이 끝날 때까지 제어권을 돌려주지 않고, 논블로킹 호출은 준비되지 않았으면 즉시 \"아직\"이라고 반환해 호출자가 다른 일을 할 수 있게 한다.",
    level: "중급",
    tags: ["운영체제", "I/O", "네트워크"],
    updated: "2026-12-10",
    analogy: "식당에서 음식이 나올 때까지 카운터 앞에 서서 기다리면 블로킹이다. 주문하고 자리에 앉아 다른 일을 하다가 가끔 \"나왔어요?\" 하고 확인하거나 진동벨을 받으면 논블로킹이다.",
    why: "요청마다 스레드 하나를 쓰는 블로킹 서버(전통적인 Spring MVC)는 느린 외부 API를 기다리는 동안 스레드가 묶인다. Netty, Node.js, WebFlux 같은 논블로킹 서버나 Java 21 가상 스레드는 이 대기를 효율적으로 처리해 적은 자원으로 많은 연결을 감당한다.",
    flow: [
      { title: "I/O 요청", desc: "애플리케이션이 소켓 읽기 같은 시스템 콜을 호출한다." },
      { title: "블로킹이면", desc: "데이터가 올 때까지 스레드가 잠든다. 그동안 그 스레드는 다른 일을 못 한다." },
      { title: "논블로킹이면", desc: "데이터가 없으면 즉시 EAGAIN 같은 값을 반환한다. 스레드는 다른 소켓을 처리할 수 있다." },
      { title: "준비 알림", desc: "논블로킹은 보통 epoll, kqueue 같은 I/O 멀티플렉싱으로 \"읽을 준비가 된 소켓\" 목록을 받아 처리한다." },
    ],
    flowNote: "논블로킹 소켓을 반복해서 직접 확인(busy polling)하면 CPU를 낭비한다. 그래서 실제로는 하나의 스레드가 epoll로 수천 개 소켓의 준비 상태를 한꺼번에 기다리는 이벤트 루프 구조를 쓴다.",
    concepts: [
      { term: "블로킹 I/O", desc: "호출이 완료될 때까지 스레드가 멈춘다. 코드가 단순하지만 동시 연결 수만큼 스레드가 필요하다." },
      { term: "논블로킹 I/O", desc: "준비가 안 됐으면 즉시 반환한다. 적은 스레드로 많은 연결을 다룰 수 있지만 코드가 복잡해진다." },
      { term: "I/O 멀티플렉싱", desc: "select, poll, epoll로 여러 파일 디스크립터의 준비 상태를 한 번에 감시하는 방식." },
      { term: "이벤트 루프", desc: "준비된 이벤트를 꺼내 해당 핸들러를 실행하는 반복문. Node.js, Netty, Nginx가 이 구조다." },
    ],
    code: [
      {
        file: "BlockingVsVirtual.java",
        lang: "Java 21",
        code: `import java.net.URI;
import java.net.http.*;
import java.util.concurrent.Executors;

public class BlockingVsVirtual {
    public static void main(String[] args) throws Exception {
        HttpClient client = HttpClient.newHttpClient();
        HttpRequest req = HttpRequest.newBuilder(URI.create("https://example.com")).build();

        // 1) 블로킹: send()가 응답이 올 때까지 이 스레드를 붙잡는다
        HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
        System.out.println("블로킹 결과: " + res.statusCode());

        // 2) 논블로킹: sendAsync()는 즉시 반환하고, 완료되면 콜백 실행
        client.sendAsync(req, HttpResponse.BodyHandlers.ofString())
              .thenAccept(r -> System.out.println("비동기 결과: " + r.statusCode()))
              .join();

        // 3) 가상 스레드: 블로킹 코드를 그대로 쓰되, 대기 중엔 OS 스레드를 놓아준다
        try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 1000; i++) {
                exec.submit(() -> client.send(req, HttpResponse.BodyHandlers.discarding()));
            }
        }
    }
}`,
      },
    ],
    points: [
      "블로킹과 논블로킹은 \"호출자가 기다리는가\"의 문제이고, 동기와 비동기는 \"완료를 누가 확인하는가\"의 문제다. 둘은 다른 축이다.",
      "논블로킹 이벤트 루프 안에서 블로킹 호출(JDBC, Thread.sleep)을 하면 루프 전체가 멈춘다.",
      "Java 21 가상 스레드는 블로킹 스타일 코드로 논블로킹에 가까운 확장성을 준다.",
      "CPU를 많이 쓰는 작업에는 논블로킹이 이득이 없다. 대기 시간이 긴 I/O에서 효과가 크다.",
    ],
    qa: [
      { q: "논블로킹이 항상 더 빠른가요?", a: "아닙니다. 개별 요청 지연은 비슷하거나 오히려 약간 늘 수 있습니다. 이점은 적은 스레드로 많은 동시 연결을 처리하는 확장성에 있습니다. 동시 연결이 적다면 블로킹이 더 단순하고 충분합니다." },
      { q: "epoll이 select보다 나은 점은?", a: "select는 호출할 때마다 감시할 전체 목록을 커널에 넘기고 전부 훑어야 해서 연결이 많을수록 느립니다. epoll은 관심 목록을 커널에 등록해 두고 준비된 것만 돌려주므로 연결 수가 많아도 효율적입니다." },
    ],
    related: ["동기 vs 비동기", "컨텍스트 스위칭", "프로세스 vs 스레드"],
  },

  "동기 vs 비동기": {
    summary: "동기는 작업을 요청한 쪽이 그 작업의 완료를 직접 확인하고 다음으로 넘어가는 방식이고, 비동기는 요청만 해 두고 완료는 콜백, Future, 이벤트 같은 방법으로 나중에 통보받는 방식이다. 결과를 받는 시점과 책임이 누구에게 있는지가 핵심이다.",
    level: "중급",
    tags: ["운영체제", "I/O", "동시성"],
    updated: "2026-12-10",
    analogy: "동기는 전화 통화다. 질문하고 답을 들어야 다음 이야기로 넘어간다. 비동기는 문자 메시지다. 보내 놓고 다른 일을 하다가 답장이 오면 알림을 보고 처리한다.",
    why: "주문 완료 후 메일 발송, 이미지 리사이즈, 외부 결제 확인처럼 응답을 바로 줄 필요 없는 작업을 비동기로 빼면 API 응답 시간이 짧아진다. 반대로 비동기를 남용하면 에러 처리, 순서 보장, 트랜잭션 경계가 복잡해진다. 언제 무엇을 쓸지 판단하는 기준이 된다.",
    flow: [
      { title: "동기 호출", desc: "A가 B를 호출하고, B가 끝날 때까지 결과를 기다렸다가 받아서 다음 줄을 실행한다." },
      { title: "비동기 호출", desc: "A가 B에게 작업을 맡기고 바로 다음 줄로 넘어간다. 결과 대신 Future나 Promise를 받는다." },
      { title: "완료 통보", desc: "B가 끝나면 콜백을 호출하거나 Future를 완료 상태로 바꾸거나 이벤트를 발행한다." },
      { title: "결과 처리", desc: "A는 콜백, thenApply, await 등으로 결과를 이어서 처리한다." },
    ],
    flowNote: "블로킹/논블로킹과 조합하면 네 가지가 나온다. 동기+블로킹(일반 함수 호출), 동기+논블로킹(폴링으로 직접 확인), 비동기+논블로킹(콜백·이벤트 루프), 비동기+블로킹(비동기로 시작했지만 결국 get()으로 기다림, 대개 안티패턴)이다.",
    concepts: [
      { term: "Future / CompletableFuture", desc: "아직 끝나지 않은 결과를 나타내는 객체. thenApply, thenCompose로 후속 작업을 연결한다." },
      { term: "콜백", desc: "작업 완료 시 호출될 함수를 미리 넘기는 방식. 중첩되면 가독성이 떨어진다(콜백 지옥)." },
      { term: "async / await", desc: "비동기 코드를 동기처럼 위에서 아래로 읽히게 쓰는 문법. JavaScript, Kotlin 코루틴 등에 있다." },
      { term: "메시지 큐 기반 비동기", desc: "서비스 사이에서 Kafka, RabbitMQ로 작업을 넘겨 처리 시점을 분리하는 방식." },
    ],
    code: [
      {
        file: "OrderService.java",
        lang: "Java 21",
        code: `import java.util.concurrent.CompletableFuture;

public class OrderService {
    public String placeOrder(String orderId) {
        saveOrder(orderId);                                // 동기: 저장이 끝나야 다음 단계

        CompletableFuture
            .supplyAsync(() -> sendEmail(orderId))         // 비동기: 메일 발송은 따로 진행
            .thenAccept(ok -> log("메일 결과 " + ok))
            .exceptionally(e -> { log("메일 실패 " + e.getMessage()); return null; });

        return "주문 완료";                                 // 메일을 기다리지 않고 즉시 응답
    }

    // 여러 외부 호출을 동시에 시작하고 모두 끝나면 합치기
    public String dashboard(String userId) {
        var profile = CompletableFuture.supplyAsync(() -> fetch("profile", userId));
        var orders  = CompletableFuture.supplyAsync(() -> fetch("orders", userId));
        return profile.thenCombine(orders, (p, o) -> p + " / " + o).join();
    }

    void saveOrder(String id) {}
    boolean sendEmail(String id) { return true; }
    String fetch(String what, String id) { return what + ":" + id; }
    void log(String m) { System.out.println(m); }
}`,
      },
    ],
    points: [
      "비동기 작업은 실패를 반드시 처리한다. exceptionally나 handle이 없으면 예외가 조용히 사라진다.",
      "supplyAsync에 Executor를 지정하지 않으면 공용 ForkJoinPool을 쓴다. 블로킹 I/O 작업은 별도 Executor를 주는 것이 안전하다.",
      "서로 의존하지 않는 외부 호출 여러 개를 병렬로 보내면 전체 응답 시간이 가장 느린 호출 하나 수준으로 줄어든다.",
      "비동기로 넘긴 작업은 요청 트랜잭션 밖에서 실행된다. 트랜잭션 커밋 이후에 실행되어야 하는지 확인한다.",
    ],
    qa: [
      { q: "동기/비동기와 블로킹/논블로킹은 어떻게 다른가요?", a: "블로킹/논블로킹은 호출한 함수가 제어권을 바로 돌려주는지(호출자가 멈추는지)의 문제이고, 동기/비동기는 작업 완료를 호출자가 직접 확인하는지, 나중에 통보받는지의 문제입니다." },
      { q: "Spring의 @Async를 쓸 때 주의할 점은?", a: "같은 클래스 안에서 호출하면 프록시를 거치지 않아 비동기로 동작하지 않습니다. 기본 Executor 설정, 예외 처리(AsyncUncaughtExceptionHandler), 트랜잭션 전파도 함께 확인해야 합니다." },
    ],
    related: ["블로킹 vs 논블로킹", "프로세스 vs 스레드", "옵저버 패턴"],
  },

  "배열 vs 연결 리스트": {
    summary: "배열은 원소를 연속된 메모리에 저장해 인덱스로 O(1)에 바로 접근할 수 있고, 연결 리스트는 각 노드가 다음 노드의 주소를 가리켜 중간 삽입·삭제가 포인터 변경만으로 가능하다. 실무에서는 캐시 효율 덕분에 대부분 배열 기반(ArrayList)이 더 빠르다.",
    level: "기초",
    tags: ["자료구조", "성능"],
    updated: "2026-12-10",
    analogy: "배열은 번호가 매겨진 아파트 한 동이다. 703호는 바로 찾아가지만, 중간에 한 집을 끼워 넣으려면 뒷집들이 다 한 칸씩 이사해야 한다. 연결 리스트는 보물찾기 쪽지다. 다음 장소는 쪽지를 따라가야만 알 수 있지만, 중간에 쪽지 하나 끼워 넣는 건 쉽다.",
    why: "List 구현을 고를 때, 대량 데이터 처리 성능을 따질 때, 면접에서 시간 복잡도를 설명할 때 가장 먼저 나오는 비교다. 이론상 연결 리스트가 유리한 상황도 실제 측정하면 ArrayList가 이기는 경우가 많다는 것까지 알아야 실무 판단을 할 수 있다.",
    flow: [
      { title: "접근", desc: "배열은 시작 주소 + 인덱스 × 원소 크기로 바로 계산한다(O(1)). 연결 리스트는 처음부터 따라가야 한다(O(n))." },
      { title: "끝에 추가", desc: "ArrayList는 보통 O(1), 용량이 차면 1.5배 큰 배열로 복사한다(분할 상환 O(1)). LinkedList는 tail이 있으면 O(1)." },
      { title: "중간 삽입·삭제", desc: "배열은 뒤 원소를 옮겨야 해 O(n). 연결 리스트는 위치를 알면 O(1)이지만, 위치를 찾는 데 O(n)이 걸린다." },
      { title: "순회", desc: "둘 다 O(n)이지만 배열은 메모리가 연속이라 캐시 히트가 높아 실제로 훨씬 빠르다." },
    ],
    flowNote: "연결 리스트의 \"삽입 O(1)\"은 삽입 위치의 노드를 이미 들고 있을 때만 성립한다. 인덱스로 위치를 찾으면 결국 O(n)이다.",
    concepts: [
      { term: "동적 배열", desc: "가득 차면 더 큰 배열을 새로 만들어 복사하는 배열. Java의 ArrayList, Python의 list가 해당한다." },
      { term: "분할 상환 분석", desc: "가끔 비싼 연산(복사)이 있어도 전체 평균으로 보면 연산당 O(1)이라는 분석 방식." },
      { term: "단일 / 이중 연결 리스트", desc: "다음 노드만 가리키는 것과 이전·다음을 모두 가리키는 것. Java LinkedList는 이중 연결 리스트다." },
      { term: "노드 오버헤드", desc: "연결 리스트는 원소마다 포인터와 객체 헤더가 붙어 메모리를 훨씬 많이 쓴다." },
    ],
    code: [
      {
        file: "ListChoice.java",
        lang: "Java 21",
        code: `import java.util.*;

public class ListChoice {
    public static void main(String[] args) {
        // 대부분의 경우: ArrayList. 크기를 알면 초기 용량을 주어 복사를 줄인다
        List<Integer> scores = new ArrayList<>(10_000);
        for (int i = 0; i < 10_000; i++) scores.add(i);
        int third = scores.get(2);                  // O(1) 인덱스 접근

        // 앞뒤로 넣고 빼는 큐·덱: LinkedList보다 ArrayDeque가 빠르다
        Deque<String> deque = new ArrayDeque<>();
        deque.addFirst("a");
        deque.addLast("b");

        // 순회 중 조건 삭제: 인덱스 반복문 대신 removeIf (내부에서 한 번에 당김)
        scores.removeIf(s -> s % 2 == 0);

        System.out.println(third + " / " + scores.size() + " / " + deque);
    }
}`,
      },
    ],
    points: [
      "기본값은 ArrayList, 큐나 스택은 ArrayDeque를 쓴다. Java에서 LinkedList를 써야 할 이유는 거의 없다.",
      "크기를 미리 알면 ArrayList 초기 용량을 지정해 재할당과 복사를 줄인다.",
      "for 반복문에서 list.remove(i)를 반복하면 O(n²)이 된다. removeIf나 Iterator.remove를 쓴다.",
      "Big-O가 같아도 캐시 지역성 때문에 실제 성능은 크게 다를 수 있다. 의심되면 JMH로 측정한다.",
    ],
    qa: [
      { q: "ArrayList와 LinkedList 중 무엇을 언제 쓰나요?", a: "거의 항상 ArrayList입니다. 인덱스 접근과 순회가 빠르고 메모리도 적게 씁니다. LinkedList는 Iterator로 위치를 잡은 상태에서 중간 삽입·삭제가 매우 잦은 특수한 경우에만 고려하는데, 그마저도 측정해 보면 ArrayList가 빠른 경우가 많습니다." },
      { q: "ArrayList의 add가 O(1)인 이유는?", a: "대부분은 빈 칸에 넣기만 해서 O(1)이고, 가득 찼을 때만 1.5배 배열로 복사합니다. 복사 비용을 전체 add 횟수로 나누면 평균 O(1)이라서 분할 상환 O(1)이라고 합니다." },
    ],
    related: ["스택과 큐", "시간 복잡도와 Big-O", "캐시와 지역성"],
  },

  "스택과 큐": {
    summary: "스택은 마지막에 넣은 것을 먼저 꺼내는 LIFO 구조이고, 큐는 먼저 넣은 것을 먼저 꺼내는 FIFO 구조다. 함수 호출, 되돌리기, 괄호 검사에는 스택이, 작업 대기열, BFS, 메시지 처리에는 큐가 쓰인다.",
    level: "기초",
    tags: ["자료구조"],
    updated: "2026-12-10",
    analogy: "스택은 쌓아 놓은 접시다. 맨 위에 올린 접시를 먼저 집는다. 큐는 놀이공원 줄이다. 먼저 선 사람이 먼저 탄다.",
    why: "StackOverflowError가 왜 나는지(호출 스택), 브라우저 뒤로 가기와 에디터 실행 취소가 어떻게 동작하는지, 스레드 풀 작업 큐와 Kafka 같은 메시지 큐가 무엇을 하는지 이해하는 기초가 된다. 코딩 테스트에서도 가장 자주 쓰는 도구다.",
    flow: [
      { title: "스택 push", desc: "맨 위(top)에 원소를 올린다. O(1)." },
      { title: "스택 pop", desc: "맨 위 원소를 꺼낸다. 가장 최근에 넣은 것이 나온다. O(1)." },
      { title: "큐 offer", desc: "뒤(rear)에 원소를 넣는다. O(1)." },
      { title: "큐 poll", desc: "앞(front)에서 원소를 꺼낸다. 가장 오래 기다린 것이 나온다. O(1)." },
    ],
    flowNote: "배열로 큐를 만들면 앞에서 꺼낼 때마다 원소를 당겨야 해 O(n)이 된다. 그래서 앞뒤 인덱스를 돌려 쓰는 원형 버퍼로 구현한다. Java의 ArrayDeque가 이 방식이다.",
    concepts: [
      { term: "LIFO / FIFO", desc: "Last In First Out(스택), First In First Out(큐)." },
      { term: "호출 스택", desc: "함수 호출마다 지역 변수와 복귀 주소를 담은 프레임이 쌓이는 스택. 재귀가 너무 깊으면 넘친다." },
      { term: "덱 (Deque)", desc: "앞뒤 양쪽에서 넣고 뺄 수 있는 구조. 스택과 큐를 모두 대신할 수 있다." },
      { term: "블로킹 큐", desc: "비었을 때 꺼내려 하면 기다리고, 가득 찼을 때 넣으려 하면 기다리는 스레드 안전 큐. 생산자-소비자 패턴에 쓴다." },
    ],
    code: [
      {
        file: "StackQueue.java",
        lang: "Java 21",
        code: `import java.util.*;

public class StackQueue {
    // 스택 활용: 괄호 짝 검사
    static boolean balanced(String s) {
        Deque<Character> stack = new ArrayDeque<>();     // Stack 클래스 대신 ArrayDeque
        Map<Character, Character> pair = Map.of(')', '(', ']', '[', '}', '{');
        for (char c : s.toCharArray()) {
            if ("([{".indexOf(c) >= 0) stack.push(c);
            else if (pair.containsKey(c)) {
                if (stack.isEmpty() || stack.pop() != pair.get(c)) return false;
            }
        }
        return stack.isEmpty();
    }

    public static void main(String[] args) {
        System.out.println(balanced("{[()()]}"));     // true
        System.out.println(balanced("([)]"));         // false

        // 큐 활용: 들어온 순서대로 작업 처리
        Queue<String> jobs = new ArrayDeque<>(List.of("주문1", "주문2", "주문3"));
        while (!jobs.isEmpty()) System.out.println("처리: " + jobs.poll());
    }
}`,
      },
    ],
    points: [
      "Java의 Stack 클래스는 Vector를 상속해 모든 메서드가 동기화되어 느리다. ArrayDeque의 push/pop을 쓴다.",
      "멀티스레드 작업 대기열은 ArrayBlockingQueue, LinkedBlockingQueue를 쓴다. 크기 제한이 있는 큐를 써야 메모리 폭주를 막는다.",
      "재귀를 반복문 + 명시적 스택으로 바꾸면 깊은 입력에서도 StackOverflowError를 피할 수 있다.",
      "큐가 계속 쌓이기만 한다면 소비 속도가 생산 속도를 못 따라간다는 신호다. 큐 길이를 모니터링한다.",
    ],
    qa: [
      { q: "스택 두 개로 큐를 만들 수 있나요?", a: "넣을 때는 입력 스택에 push하고, 꺼낼 때 출력 스택이 비어 있으면 입력 스택의 원소를 모두 옮긴 뒤 pop합니다. 각 원소는 최대 두 번 옮겨지므로 분할 상환 O(1)입니다." },
      { q: "StackOverflowError는 왜 발생하나요?", a: "함수 호출마다 스레드의 호출 스택에 프레임이 쌓이는데, 종료 조건이 없는 재귀나 너무 깊은 재귀로 스택 크기 한도를 넘으면 발생합니다." },
    ],
    related: ["배열 vs 연결 리스트", "BFS와 DFS", "힙과 우선순위 큐"],
  },

  "해시 테이블": {
    summary: "해시 테이블은 키를 해시 함수로 숫자로 바꿔 배열 인덱스를 정하고, 그 칸에 값을 저장하는 자료구조다. 평균 O(1)에 찾기·넣기·지우기가 가능해 HashMap, HashSet, 캐시, DB 해시 인덱스 등 곳곳에 쓰인다.",
    level: "중급",
    tags: ["자료구조", "해시"],
    updated: "2026-12-10",
    analogy: "사물함 번호를 이름으로 정하는 규칙과 같다. \"이름 글자 수를 더해서 100으로 나눈 나머지\"번 사물함에 넣으면, 찾을 때도 같은 계산만 하면 바로 간다. 두 사람이 같은 번호가 나오면(충돌) 한 사물함에 같이 넣고 이름표로 구분한다.",
    why: "HashMap은 Java에서 가장 많이 쓰는 자료구조 중 하나다. equals와 hashCode를 함께 재정의해야 하는 이유, 키로 가변 객체를 쓰면 안 되는 이유, 특정 상황에서 HashMap이 느려지는 이유를 알아야 버그를 피할 수 있다.",
    flow: [
      { title: "해시 계산", desc: "key.hashCode()를 구하고, 상위 비트를 섞은 뒤 배열 크기로 나눠 버킷 인덱스를 정한다." },
      { title: "버킷 확인", desc: "해당 칸이 비어 있으면 바로 넣는다." },
      { title: "충돌 처리", desc: "이미 다른 키가 있으면 equals로 비교한다. 같으면 값을 덮어쓰고, 다르면 같은 버킷의 리스트에 붙인다." },
      { title: "트리화", desc: "Java 8+ HashMap은 한 버킷에 8개 넘게 몰리면(테이블 크기 64 이상일 때) 연결 리스트를 레드-블랙 트리로 바꿔 최악을 O(log n)으로 줄인다." },
      { title: "리사이즈", desc: "원소 수가 용량 × 부하율(0.75)을 넘으면 배열을 두 배로 늘리고 모든 원소를 다시 배치한다." },
    ],
    flowNote: "평균 O(1)은 해시가 고르게 퍼질 때의 이야기다. hashCode가 항상 같은 값을 돌려주는 나쁜 구현이면 모든 키가 한 버킷에 몰려 성능이 크게 떨어진다.",
    concepts: [
      { term: "해시 함수", desc: "임의의 입력을 고정 크기 숫자로 바꾸는 함수. 같은 입력은 항상 같은 값, 다른 입력은 가능한 한 다른 값을 내야 한다." },
      { term: "체이닝", desc: "충돌한 원소를 같은 버킷의 리스트(또는 트리)로 연결하는 방식. Java HashMap이 사용한다." },
      { term: "개방 주소법", desc: "충돌하면 다른 빈 칸을 찾아 넣는 방식(선형 탐사 등). Python dict가 사용한다." },
      { term: "부하율 (Load Factor)", desc: "원소 수 / 버킷 수. 높으면 충돌이 늘고, 낮으면 메모리를 낭비한다." },
    ],
    code: [
      {
        file: "Member.java",
        lang: "Java 21",
        code: `import java.util.*;

// record는 equals/hashCode를 모든 필드 기반으로 자동 생성한다
record MemberKey(String email, int tenantId) {}

public class Member {
    public static void main(String[] args) {
        Map<MemberKey, String> names = new HashMap<>(256); // 예상 크기를 알면 초기 용량 지정
        names.put(new MemberKey("a@x.com", 1), "홍길동");

        // 다른 객체지만 equals/hashCode가 같으므로 찾을 수 있다
        System.out.println(names.get(new MemberKey("a@x.com", 1)));   // 홍길동

        // 단어 빈도 세기: merge로 한 줄에
        Map<String, Integer> freq = new HashMap<>();
        for (String w : "a b a c b a".split(" ")) freq.merge(w, 1, Integer::sum);
        System.out.println(freq);                                     // {a=3, b=2, c=1}
    }
}`,
      },
    ],
    points: [
      "equals를 재정의하면 hashCode도 반드시 재정의한다. 같은 객체는 같은 해시를 내야 한다.",
      "HashMap 키로 가변 객체를 쓰지 않는다. 넣은 뒤 필드가 바뀌면 해시가 달라져 다시 찾을 수 없다.",
      "순서가 필요하면 LinkedHashMap(삽입 순서), 정렬이 필요하면 TreeMap을 쓴다.",
      "멀티스레드에서는 HashMap 대신 ConcurrentHashMap을 쓴다.",
    ],
    qa: [
      { q: "hashCode만 재정의하고 equals를 재정의하지 않으면?", a: "같은 버킷까지는 찾아가지만 equals가 기본 구현(주소 비교)이라 논리적으로 같은 객체를 다른 키로 봅니다. 결과적으로 중복 저장되거나 get이 null을 반환합니다." },
      { q: "HashMap의 최악 시간 복잡도는?", a: "모든 키가 한 버킷에 몰리면 Java 7까지는 O(n)이었고, Java 8부터는 트리화 덕분에 O(log n)입니다. 평균은 O(1)입니다." },
    ],
    related: ["이진 탐색 트리", "시간 복잡도와 Big-O", "배열 vs 연결 리스트"],
  },

  "이진 탐색 트리": {
    summary: "이진 탐색 트리(BST)는 각 노드의 왼쪽에는 더 작은 값, 오른쪽에는 더 큰 값만 오도록 정리한 트리다. 균형이 맞으면 찾기·넣기·지우기가 O(log n)이고, 중위 순회하면 정렬된 순서가 나온다.",
    level: "중급",
    tags: ["자료구조", "트리"],
    updated: "2026-12-10",
    analogy: "스무고개 숫자 맞히기다. \"50보다 커?\" \"75보다 커?\"처럼 매 질문마다 후보를 절반으로 줄인다. 다만 질문 순서가 엉망이면(편향 트리) \"1이야? 2야? 3이야?\"처럼 하나씩 물어보게 된다.",
    why: "Java의 TreeMap, TreeSet이 레드-블랙 트리로 구현되어 있다. 범위 검색(\"10~20 사이 값\"), 정렬 상태 유지, 가장 가까운 값 찾기(floor, ceiling)가 필요할 때 해시 대신 트리를 쓴다. DB 인덱스인 B+Tree를 이해하는 출발점이기도 하다.",
    flow: [
      { title: "탐색", desc: "루트에서 시작해 찾는 값이 작으면 왼쪽, 크면 오른쪽으로 내려간다." },
      { title: "삽입", desc: "탐색하듯 내려가다가 빈 자리에 새 노드를 붙인다." },
      { title: "삭제", desc: "자식이 없으면 그냥 제거, 하나면 자식으로 대체, 둘이면 오른쪽 서브트리의 최솟값(후계자)으로 바꾼 뒤 그 노드를 지운다." },
      { title: "균형 유지", desc: "AVL, 레드-블랙 트리는 삽입·삭제 후 회전으로 높이를 O(log n)으로 유지한다." },
    ],
    flowNote: "정렬된 데이터를 순서대로 넣으면 한쪽으로만 자라 연결 리스트처럼 되고 O(n)이 된다. 그래서 실무에서는 항상 자가 균형 트리를 쓴다.",
    concepts: [
      { term: "중위 순회", desc: "왼쪽 → 자신 → 오른쪽 순서로 방문. BST에서는 오름차순 정렬 결과가 나온다." },
      { term: "트리 높이", desc: "루트에서 가장 깊은 잎까지의 거리. 연산 비용이 높이에 비례한다." },
      { term: "AVL 트리", desc: "모든 노드에서 좌우 높이 차이를 1 이하로 유지하는 엄격한 균형 트리. 조회가 많을 때 유리하다." },
      { term: "레드-블랙 트리", desc: "색 규칙으로 느슨하게 균형을 맞추는 트리. 삽입·삭제 회전이 적어 TreeMap, HashMap 트리화 버킷에 쓰인다." },
    ],
    code: [
      {
        file: "PriceIndex.java",
        lang: "Java 21",
        code: `import java.util.*;

public class PriceIndex {
    public static void main(String[] args) {
        // TreeMap = 레드-블랙 트리. 키가 항상 정렬 상태로 유지된다
        TreeMap<Integer, String> byPrice = new TreeMap<>();
        byPrice.put(12000, "티셔츠");
        byPrice.put(35000, "청바지");
        byPrice.put(8000, "양말");
        byPrice.put(59000, "자켓");

        // 범위 검색: 1만 원 이상 4만 원 미만
        System.out.println(byPrice.subMap(10000, 40000));    // {12000=티셔츠, 35000=청바지}

        // 가장 가까운 값: 예산 30000원 이하 중 가장 비싼 것
        System.out.println(byPrice.floorEntry(30000));       // 12000=티셔츠

        // 최솟값·최댓값
        System.out.println(byPrice.firstKey() + " ~ " + byPrice.lastKey());
    }
}`,
      },
    ],
    points: [
      "단순 조회만 필요하면 HashMap(O(1))이 빠르고, 정렬·범위·근접 검색이 필요하면 TreeMap(O(log n))을 쓴다.",
      "TreeMap 키는 Comparable이거나 Comparator를 줘야 한다. compareTo가 equals와 일관되지 않으면 이상한 동작이 생긴다.",
      "BST의 성능은 높이가 결정한다. 균형이 깨지면 O(n)까지 떨어진다.",
      "디스크 기반 저장소는 노드 하나에 키를 많이 넣은 B-Tree 계열을 쓴다.",
    ],
    qa: [
      { q: "BST에서 노드를 삭제하는 방법은?", a: "자식이 없으면 바로 지우고, 자식이 하나면 그 자식을 부모에 연결합니다. 자식이 둘이면 오른쪽 서브트리의 최솟값(또는 왼쪽 최댓값)을 찾아 값을 옮긴 뒤, 그 노드를 지웁니다." },
      { q: "AVL과 레드-블랙 트리의 차이는?", a: "AVL은 더 엄격하게 균형을 맞춰 조회가 약간 빠르지만 삽입·삭제 시 회전이 많습니다. 레드-블랙은 균형이 느슨한 대신 수정 비용이 작아 범용 라이브러리에서 많이 씁니다." },
    ],
    related: ["B-Tree와 B+Tree", "이진 탐색", "해시 테이블"],
  },

  "B-Tree와 B+Tree": {
    summary: "B-Tree는 노드 하나에 키를 수백 개씩 담아 높이를 아주 낮게 유지하는 균형 트리다. B+Tree는 실제 데이터를 잎 노드에만 두고 잎끼리 연결 리스트로 이어 범위 검색을 빠르게 만든 변형으로, MySQL InnoDB를 비롯한 대부분의 DB 인덱스가 이 구조다.",
    level: "심화",
    tags: ["자료구조", "트리", "데이터베이스"],
    updated: "2026-12-10",
    analogy: "두꺼운 사전의 색인 탭과 같다. 첫 번째 탭에서 \"ㄱ~ㄷ / ㄹ~ㅂ / ...\"를 고르고, 다음 탭에서 더 좁히고, 세 번 만에 원하는 페이지에 도착한다. 페이지끼리는 순서대로 이어져 있어 \"가\"부터 \"나\"까지 넘기며 읽기도 쉽다.",
    why: "인덱스를 걸면 조회가 빨라지는 이유, 복합 인덱스에서 컬럼 순서가 중요한 이유, LIKE '%abc'가 인덱스를 못 타는 이유, 랜덤 UUID PK가 INSERT 성능을 떨어뜨리는 이유가 모두 B+Tree 구조에서 나온다.",
    flow: [
      { title: "루트에서 시작", desc: "루트 노드의 키들과 비교해 내려갈 자식을 고른다. 노드 하나가 디스크 페이지 하나(InnoDB 16KB)다." },
      { title: "내부 노드 통과", desc: "B+Tree의 내부 노드에는 길 안내용 키만 있어 한 페이지에 많이 담기고, 덕분에 높이가 3~4 정도로 유지된다." },
      { title: "잎 노드 도착", desc: "실제 레코드(클러스터드 인덱스) 또는 PK 값(보조 인덱스)을 찾는다." },
      { title: "범위 스캔", desc: "잎 노드끼리 연결되어 있어 시작 지점을 찾은 뒤 옆으로 쭉 읽기만 하면 된다." },
      { title: "분할과 병합", desc: "노드가 가득 차면 둘로 나누고(page split), 너무 비면 합친다. 그래서 항상 균형이 유지된다." },
    ],
    flowNote: "디스크나 SSD는 몇 바이트를 읽든 페이지 단위로 읽는다. 노드를 페이지 크기에 맞춰 크게 만들면 한 번 읽을 때 많은 키를 비교할 수 있어 디스크 접근 횟수(= 트리 높이)가 줄어든다. 수천만 건도 3~4번 읽기로 찾는다.",
    concepts: [
      { term: "차수 (Order)", desc: "노드 하나가 가질 수 있는 최대 자식 수. 수백 단위라 트리가 넓고 낮다." },
      { term: "B-Tree vs B+Tree", desc: "B-Tree는 내부 노드에도 데이터를 두고, B+Tree는 잎에만 둔다. B+Tree가 내부 노드를 더 촘촘히 채우고 범위 검색에 유리하다." },
      { term: "클러스터드 인덱스", desc: "InnoDB에서 PK 순서대로 실제 행이 잎 노드에 저장되는 인덱스. 테이블당 하나다." },
      { term: "보조 인덱스", desc: "잎에 PK 값을 담아, 찾은 뒤 클러스터드 인덱스를 한 번 더 타는 인덱스(커버링이면 생략)." },
      { term: "페이지 분할", desc: "가득 찬 페이지 중간에 삽입하면 페이지를 둘로 나누는 비용이 생긴다. 랜덤 키 삽입에서 자주 일어난다." },
    ],
    code: [
      {
        file: "index-examples.sql",
        lang: "SQL",
        code: `-- 복합 인덱스: (status, created_at) 순서로 정렬된 B+Tree
CREATE INDEX idx_orders_status_created ON orders (status, created_at);

-- 인덱스 탄다: 선두 컬럼 일치 + 범위 → 잎 노드를 옆으로 스캔
SELECT id, total FROM orders
WHERE status = 'PAID' AND created_at >= '2026-12-01'
ORDER BY created_at;

-- 인덱스 못 탄다(또는 비효율): 선두 컬럼 status 없이 created_at만 조건
SELECT id FROM orders WHERE created_at >= '2026-12-01';

-- 앞부분 와일드카드는 정렬 순서를 활용할 수 없다
SELECT id FROM users WHERE email LIKE '%@gmail.com';

-- 실행 계획 확인: type=range, key=idx_orders_status_created 인지 본다
EXPLAIN SELECT id, total FROM orders
WHERE status = 'PAID' AND created_at >= '2026-12-01';`,
      },
    ],
    points: [
      "복합 인덱스는 왼쪽 컬럼부터 정렬되어 있다. 선두 컬럼 조건 없이 뒤 컬럼만으로는 효율적으로 찾을 수 없다.",
      "PK는 순차 증가 값이 유리하다. 랜덤 UUID(v4)는 페이지 분할과 캐시 미스를 늘린다. UUID가 필요하면 시간 순서형(UUIDv7)을 고려한다.",
      "인덱스는 쓰기 비용과 저장 공간을 늘린다. 조회 패턴에 필요한 것만 만든다.",
      "필요한 컬럼을 모두 인덱스에 담으면(커버링 인덱스) 클러스터드 인덱스를 다시 읽지 않아 더 빠르다.",
    ],
    qa: [
      { q: "DB 인덱스에 해시 테이블이나 이진 트리 대신 B+Tree를 쓰는 이유는?", a: "해시는 등호 검색만 빠르고 범위 검색과 정렬을 못 합니다. 이진 트리는 높이가 깊어 디스크 접근이 많습니다. B+Tree는 노드 하나에 키를 많이 담아 높이가 낮고, 잎이 연결되어 범위 검색도 빠릅니다." },
      { q: "B-Tree와 B+Tree의 차이는?", a: "B-Tree는 모든 노드에 키와 데이터가 있고, B+Tree는 데이터를 잎 노드에만 두고 잎끼리 연결합니다. B+Tree는 내부 노드에 더 많은 키를 담아 높이가 낮고, 범위 검색 시 잎만 순차로 읽으면 됩니다." },
    ],
    related: ["이진 탐색 트리", "이진 탐색", "캐시와 지역성"],
  },

  "힙과 우선순위 큐": {
    summary: "힙은 부모가 항상 자식보다 작거나(최소 힙) 큰(최대 힙) 완전 이진 트리다. 가장 작은(큰) 값을 O(1)에 확인하고 O(log n)에 넣고 꺼낼 수 있어, 우선순위 큐를 구현하는 표준 방법이다.",
    level: "중급",
    tags: ["자료구조", "트리"],
    updated: "2026-12-10",
    analogy: "응급실 대기열이다. 도착 순서가 아니라 위급도 순서로 진료한다. 새 환자가 오면 위급도에 맞는 자리까지 올라가고(sift up), 가장 위급한 환자가 진료실에 들어가면 나머지가 자리를 다시 맞춘다(sift down).",
    why: "\"가장 급한 것부터\", \"상위 K개\", \"가장 가까운 것부터\" 같은 문제에 쓴다. 다익스트라 최단 경로, 작업 스케줄러, 타이머(ScheduledThreadPoolExecutor), 실시간 랭킹 상위 N개 유지가 대표적이다.",
    flow: [
      { title: "배열로 저장", desc: "완전 이진 트리라 빈칸 없이 배열에 담는다. i번 노드의 자식은 2i+1, 2i+2, 부모는 (i-1)/2다." },
      { title: "삽입 (offer)", desc: "배열 끝에 넣고 부모보다 작으면 자리를 바꾸며 위로 올린다. O(log n)." },
      { title: "꺼내기 (poll)", desc: "루트(최솟값)를 꺼내고, 마지막 원소를 루트로 옮긴 뒤 더 작은 자식과 바꾸며 아래로 내린다. O(log n)." },
      { title: "확인 (peek)", desc: "루트를 보기만 한다. O(1)." },
    ],
    flowNote: "힙은 전체가 정렬된 것이 아니라 부모-자식 관계만 보장한다. 그래서 정렬된 순서로 순회할 수는 없고, 하나씩 꺼내야 순서대로 나온다.",
    concepts: [
      { term: "완전 이진 트리", desc: "마지막 레벨을 빼고 모두 채워져 있고, 마지막 레벨은 왼쪽부터 채운 트리. 배열 표현이 가능하다." },
      { term: "최소 힙 / 최대 힙", desc: "루트가 최솟값인 힙과 최댓값인 힙. Java PriorityQueue는 기본이 최소 힙이다." },
      { term: "힙 정렬", desc: "힙을 만들고 하나씩 꺼내 정렬하는 알고리즘. O(n log n), 추가 메모리 O(1)." },
      { term: "Top-K", desc: "크기 K인 최소 힙을 유지하면 n개 중 가장 큰 K개를 O(n log K)에 구할 수 있다." },
    ],
    code: [
      {
        file: "TopK.java",
        lang: "Java 21",
        code: `import java.util.*;

public class TopK {
    record Product(String name, int sales) {}

    // 판매량 상위 k개: 크기 k짜리 최소 힙을 유지
    static List<Product> topK(List<Product> all, int k) {
        PriorityQueue<Product> heap =
            new PriorityQueue<>(Comparator.comparingInt(Product::sales));
        for (Product p : all) {
            heap.offer(p);
            if (heap.size() > k) heap.poll();          // 가장 작은 것을 버린다
        }
        List<Product> result = new ArrayList<>(heap);
        result.sort(Comparator.comparingInt(Product::sales).reversed());
        return result;
    }

    public static void main(String[] args) {
        var list = List.of(new Product("A", 30), new Product("B", 90),
                           new Product("C", 10), new Product("D", 70), new Product("E", 50));
        System.out.println(topK(list, 3));             // B, D, E
    }
}`,
      },
    ],
    points: [
      "PriorityQueue는 기본이 최소 힙이다. 최대 힙은 Comparator.reverseOrder()를 준다.",
      "PriorityQueue를 for-each로 돌면 정렬 순서가 아니다. 순서대로 쓰려면 poll로 꺼내야 한다.",
      "상위 K개는 전체 정렬(O(n log n)) 대신 크기 K 힙(O(n log K))이 효율적이다.",
      "멀티스레드에서는 PriorityBlockingQueue를 쓴다.",
    ],
    qa: [
      { q: "힙과 이진 탐색 트리의 차이는?", a: "힙은 부모-자식 간 크기 관계만 보장해서 최솟값(최댓값) 확인이 O(1)이지만 임의 값 검색은 O(n)입니다. BST는 좌우 관계를 보장해 임의 값 검색과 정렬 순회가 가능합니다." },
      { q: "배열로 힙을 만드는(heapify) 시간 복잡도는?", a: "하나씩 삽입하면 O(n log n)이지만, 아래쪽 내부 노드부터 sift down하는 방식은 O(n)입니다. 대부분의 노드가 아래쪽에 있어 이동 거리가 짧기 때문입니다." },
    ],
    related: ["스택과 큐", "정렬 알고리즘", "CPU 스케줄링"],
  },

  "그래프 표현 방법": {
    summary: "그래프는 정점(노드)과 간선(연결)으로 관계를 나타내는 자료구조다. 컴퓨터에서는 주로 인접 행렬(2차원 배열)이나 인접 리스트(정점마다 이웃 목록)로 표현하며, 간선이 적은 실무 그래프는 대부분 인접 리스트를 쓴다.",
    level: "중급",
    tags: ["자료구조", "그래프"],
    updated: "2026-12-10",
    analogy: "인접 행렬은 모든 도시 쌍을 칸으로 만든 거리표다. 서울-부산 칸만 보면 바로 연결 여부를 알지만, 도시가 1000개면 칸이 100만 개다. 인접 리스트는 도시마다 \"여기서 갈 수 있는 도시\" 목록을 적은 메모다. 공간을 적게 쓰고 이웃을 훑기 좋다.",
    why: "SNS 친구 관계, 지하철 노선도, 서비스 간 호출 관계, 빌드 의존성, 추천 시스템처럼 \"무엇이 무엇과 연결되어 있는가\"를 다루는 문제는 모두 그래프다. 표현 방법에 따라 메모리와 탐색 속도가 크게 달라진다.",
    flow: [
      { title: "그래프 종류 파악", desc: "방향이 있는지(팔로우 vs 친구), 가중치가 있는지(거리, 비용), 정점과 간선 수가 얼마인지 확인한다." },
      { title: "표현 선택", desc: "간선이 많고(조밀) 정점이 적으면 인접 행렬, 간선이 적으면(희소) 인접 리스트를 고른다." },
      { title: "구성", desc: "간선 목록을 읽어 행렬 칸을 채우거나 각 정점의 리스트에 이웃을 추가한다. 무방향이면 양쪽 모두에 넣는다." },
      { title: "탐색", desc: "BFS, DFS, 다익스트라 같은 알고리즘이 이웃을 순회하며 동작한다." },
    ],
    flowNote: "실제 데이터 대부분은 희소하다. 사용자 100만 명에 각자 친구 200명이면 간선은 2억 개지만, 인접 행렬은 1조 칸이 필요하다.",
    concepts: [
      { term: "인접 행렬", desc: "V×V 배열. 연결 확인 O(1), 공간 O(V²), 이웃 순회 O(V)." },
      { term: "인접 리스트", desc: "정점마다 이웃 목록. 공간 O(V+E), 이웃 순회는 실제 이웃 수만큼. 연결 확인은 O(이웃 수)." },
      { term: "방향 / 무방향", desc: "간선에 방향이 있는지. 팔로우는 방향, 친구는 무방향이다." },
      { term: "가중치 그래프", desc: "간선에 비용이나 거리가 붙은 그래프. 최단 경로 문제에 쓴다." },
      { term: "DAG", desc: "방향이 있고 순환이 없는 그래프. 빌드 순서, 작업 의존성 표현에 쓰고 위상 정렬로 순서를 정한다." },
    ],
    code: [
      {
        file: "Graphs.java",
        lang: "Java 21",
        code: `import java.util.*;

public class Graphs {
    public static void main(String[] args) {
        int n = 5;
        int[][] edges = {{0, 1}, {0, 2}, {1, 3}, {2, 3}, {3, 4}};

        // 1) 인접 행렬: 연결 여부를 O(1)에 확인
        boolean[][] matrix = new boolean[n][n];
        for (int[] e : edges) {
            matrix[e[0]][e[1]] = true;
            matrix[e[1]][e[0]] = true;                 // 무방향이면 양쪽
        }
        System.out.println("1-3 연결? " + matrix[1][3]);

        // 2) 인접 리스트: 공간 O(V+E), 이웃 순회에 유리
        List<List<Integer>> adj = new ArrayList<>();
        for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
        for (int[] e : edges) {
            adj.get(e[0]).add(e[1]);
            adj.get(e[1]).add(e[0]);
        }
        System.out.println("3의 이웃: " + adj.get(3));  // [1, 2, 4]

        // 3) 가중치 그래프: 이웃과 비용을 함께 저장
        record Edge(int to, int cost) {}
        Map<Integer, List<Edge>> weighted = new HashMap<>();
        weighted.computeIfAbsent(0, k -> new ArrayList<>()).add(new Edge(1, 7));
    }
}`,
      },
    ],
    points: [
      "기본은 인접 리스트다. 정점 수가 작고(수백 이하) 간선이 빽빽하거나 연결 확인이 잦을 때만 인접 행렬을 쓴다.",
      "무방향 그래프는 간선을 양쪽 리스트에 모두 넣어야 한다. 빠뜨리면 탐색 결과가 틀린다.",
      "정점이 문자열이면 Map<String, List<String>>로 표현하거나, 이름을 정수 ID로 바꿔 배열을 쓴다.",
      "관계 탐색이 핵심인 서비스는 Neo4j 같은 그래프 DB를 고려한다.",
    ],
    qa: [
      { q: "인접 행렬과 인접 리스트를 언제 쓰나요?", a: "간선이 적은 희소 그래프는 인접 리스트가 공간 O(V+E)로 효율적이고 이웃 순회도 빠릅니다. 간선이 정점 수의 제곱에 가까운 조밀 그래프이거나, 두 정점의 연결 여부를 자주 확인하면 인접 행렬이 낫습니다." },
      { q: "그래프에 사이클이 있는지 어떻게 확인하나요?", a: "무방향 그래프는 DFS 중 부모가 아닌 방문한 정점을 만나면 사이클입니다. 방향 그래프는 DFS에서 현재 경로 위의 정점을 다시 만나거나, 위상 정렬로 모든 정점을 처리하지 못하면 사이클이 있습니다." },
    ],
    related: ["BFS와 DFS", "동적 프로그래밍", "스택과 큐"],
  },
};
