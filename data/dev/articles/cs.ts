import type { Article } from "../types";
import { CS_OS_DS_ARTICLES } from "./cs-os-ds";
import { CS_ALGO_ARCH_ARTICLES } from "./cs-algo-arch";
import { CS_DESIGN_ARTICLES } from "./cs-design";
import { CS_SECURITY_ARTICLES } from "./cs-security";

/** CS 기초 탭 본문 */
export const CS_ARTICLES: Record<string, Article> = {
  ...CS_OS_DS_ARTICLES,
  ...CS_ALGO_ARCH_ARTICLES,
  ...CS_DESIGN_ARTICLES,
  ...CS_SECURITY_ARTICLES,
  "프로세스 vs 스레드": {
    summary: "프로세스는 실행 중인 프로그램 하나로 자기만의 메모리를 갖고, 스레드는 프로세스 안에서 메모리를 함께 쓰며 일을 나눠 하는 실행 단위다.",
    level: "기초",
    tags: ["운영체제", "동시성"],
    updated: "2026-12-10",
    analogy:
      "프로세스는 각자 사무실을 따로 쓰는 회사, 스레드는 한 사무실 안에서 일하는 직원들이다. 회사끼리는 서로의 서류를 볼 수 없지만(메모리 분리), 같은 사무실 직원들은 책상 위 서류를 함께 본다(메모리 공유). 그래서 협업은 빠르지만, 두 사람이 같은 서류를 동시에 고치면 사고가 난다.",
    why: "Java 서버는 프로세스 하나 안에서 요청마다 스레드를 써서 동시에 처리한다. 동시성 버그, 스레드 풀 크기, 가상 스레드, \"서버 여러 대로 늘리기 vs 스레드 늘리기\" 같은 결정이 모두 이 차이에서 출발한다. 면접 단골 질문이기도 하다.",
    flow: [
      { title: "프로그램 실행", desc: "OS가 실행 파일을 메모리에 올리고 프로세스를 만든다. Code, Data, Heap, Stack 영역이 따로 생긴다." },
      { title: "스레드 생성", desc: "프로세스 안에 스레드를 여러 개 만든다. 각 스레드는 자기 Stack과 실행 위치(PC)만 따로 갖는다." },
      { title: "메모리 공유", desc: "같은 프로세스의 스레드들은 Code, Data, Heap을 함께 쓴다. 그래서 객체를 주고받는 비용이 없다." },
      { title: "번갈아 실행", desc: "CPU는 스레드를 번갈아 실행한다(컨텍스트 스위칭). 스레드 전환은 프로세스 전환보다 가볍다." },
    ],
    flowNote:
      "프로세스끼리 데이터를 주고받으려면 파이프, 소켓 같은 IPC를 거쳐야 한다. 스레드는 같은 Heap을 보니 바로 공유되지만, 그만큼 동기화(synchronized, Lock)가 필요하다.",
    concepts: [
      { term: "프로세스", desc: "OS로부터 독립된 메모리 공간을 받은 실행 단위. 하나가 죽어도 다른 프로세스에 영향이 없다." },
      { term: "스레드", desc: "프로세스 안의 실행 흐름. Stack과 PC 레지스터만 따로 갖고 나머지 메모리는 공유한다." },
      { term: "컨텍스트 스위칭", desc: "CPU가 실행 대상을 바꿀 때 지금 상태를 저장하고 다음 상태를 불러오는 일. 너무 잦으면 성능이 떨어진다." },
    ],
    code: [
      {
        file: "SharedCounter.java",
        lang: "Java 21",
        code: `public class SharedCounter {
    static int count = 0;                              // Heap(공유 영역)에 있는 값

    public static void main(String[] args) throws InterruptedException {
        Runnable task = () -> {
            for (int i = 0; i < 100_000; i++) {
                count++;                               // 읽기 → 더하기 → 쓰기, 세 단계라 끼어들 틈이 있다
            }
        };

        Thread t1 = new Thread(task);                  // 같은 프로세스 안의 스레드 2개
        Thread t2 = new Thread(task);
        t1.start(); t2.start();
        t1.join();  t2.join();

        System.out.println(count);                     // 200000이 아니라 매번 다른 값
    }
}

// 실행 결과 예시
// 137482   ← 두 스레드가 같은 값을 동시에 고쳐 일부 증가가 사라짐(경쟁 상태)

// 해결: AtomicInteger 또는 synchronized
// static AtomicInteger count = new AtomicInteger();
// count.incrementAndGet();   → 항상 200000`,
      },
    ],
    points: [
      "스레드는 많을수록 좋은 게 아니다. 플랫폼 스레드는 하나에 보통 1MB 안팎의 Stack을 쓰고, 너무 많으면 컨텍스트 스위칭 비용이 커진다. 그래서 스레드 풀로 개수를 제한한다.",
      "여러 스레드가 함께 쓰는 값은 불변으로 만들거나, Atomic 클래스, ConcurrentHashMap, synchronized로 보호한다.",
      "Spring의 싱글톤 빈은 모든 요청 스레드가 공유한다. 빈에 요청별 상태를 필드로 두면 다른 사용자의 값이 섞이는 버그가 난다.",
      "서버 여러 대(프로세스 여러 개)로 늘릴 때는 메모리가 공유되지 않으므로, 세션과 캐시를 Redis 같은 외부 저장소로 옮겨야 한다.",
    ],
    qa: [
      {
        q: "프로세스와 스레드의 차이를 설명해 주세요.",
        a: "프로세스는 OS로부터 독립된 메모리를 받은 실행 중인 프로그램이고, 스레드는 프로세스 안에서 Code, Data, Heap을 공유하며 각자 Stack만 따로 갖는 실행 단위입니다. 스레드는 생성과 전환이 가볍고 데이터 공유가 쉽지만, 공유 자원에 대한 동기화가 필요합니다.",
      },
      {
        q: "멀티 프로세스 대신 멀티 스레드를 쓰는 이유는?",
        a: "스레드는 메모리를 공유해 통신 비용이 거의 없고, 생성과 컨텍스트 스위칭이 프로세스보다 가볍기 때문입니다. 대신 한 스레드의 오류가 프로세스 전체에 영향을 줄 수 있고 동기화 문제가 생깁니다. 크롬 브라우저처럼 안정성이 중요하면 탭마다 프로세스를 나누기도 합니다.",
      },
    ],
    related: ["컨텍스트 스위칭", "임계 영역과 뮤텍스·세마포어", "데드락"],
  },

  "데드락": {
    summary: "데드락(교착 상태)은 둘 이상의 스레드나 트랜잭션이 서로가 가진 자원을 기다리며 영원히 멈춘 상태다. 네 가지 조건이 모두 맞을 때 생기고, 하나만 깨도 막을 수 있다.",
    level: "중급",
    tags: ["운영체제", "동시성", "DB"],
    updated: "2026-12-10",
    analogy:
      "좁은 외길 다리 양쪽에서 차 두 대가 동시에 들어와 가운데서 마주쳤다. 둘 다 \"상대가 먼저 비키면 지나가겠다\"며 버티면 영원히 못 지나간다. 한쪽이 후진하거나(자원 양보), 처음부터 \"홀수 분엔 동쪽부터\" 같은 규칙(락 순서)을 정하면 해결된다.",
    why: "데드락은 테스트에서는 잘 안 보이다가 트래픽이 몰릴 때 갑자기 나타난다. Java 스레드라면 요청이 멈춘 채 스레드 풀이 바닥나고, DB라면 Deadlock found when trying to get lock 오류로 트랜잭션이 실패한다. 계좌 이체, 재고 차감처럼 자원 두 개를 함께 잠그는 코드에서 특히 자주 생긴다.",
    flow: [
      { title: "스레드 A: 락1 획득", desc: "A가 계좌 1의 락을 잡는다." },
      { title: "스레드 B: 락2 획득", desc: "거의 동시에 B가 계좌 2의 락을 잡는다." },
      { title: "A가 락2 요청", desc: "A는 계좌 2로 송금하려고 락2를 기다린다. 락2는 B가 갖고 있다." },
      { title: "B가 락1 요청", desc: "B는 계좌 1로 송금하려고 락1을 기다린다. 락1은 A가 갖고 있다." },
      { title: "서로 대기 = 데드락", desc: "누구도 먼저 놓지 않으니 둘 다 영원히 멈춘다. Java는 자동으로 풀어 주지 않는다. DB는 감지해 한쪽 트랜잭션을 롤백시킨다." },
    ],
    flowNote:
      "가장 실용적인 해결책은 \"항상 같은 순서로 잠그기\"다. 예를 들어 계좌 ID가 작은 쪽부터 잠그면 A와 B 모두 락1 → 락2 순서로 요청하게 되어 순환 대기가 생길 수 없다.",
    concepts: [
      { term: "상호 배제", desc: "자원을 한 번에 하나만 쓸 수 있다. (조건 1)" },
      { term: "점유 대기", desc: "자원을 쥔 채로 다른 자원을 기다린다. (조건 2)" },
      { term: "비선점", desc: "남이 쥔 자원을 강제로 빼앗을 수 없다. (조건 3)" },
      { term: "순환 대기", desc: "A는 B를, B는 A를 기다리는 식으로 대기가 원을 이룬다. (조건 4)" },
      { term: "예방·회피·탐지", desc: "예방은 조건 하나를 구조적으로 없애는 것(락 순서), 회피는 위험할 때 할당을 미루는 것(은행원 알고리즘), 탐지는 생긴 뒤 찾아서 하나를 희생시키는 것(DB 방식)이다." },
    ],
    code: [
      {
        file: "TransferDeadlock.java",
        lang: "Java 21",
        code: `class Account {
    final long id;
    long balance;
    Account(long id, long balance) { this.id = id; this.balance = balance; }
}

// ❌ 데드락이 나는 코드: 잠그는 순서가 호출마다 다르다
void transfer(Account from, Account to, long amount) {
    synchronized (from) {
        synchronized (to) {                 // A: (1→2), B: (2→1) 동시 실행 시 서로 대기
            from.balance -= amount;
            to.balance += amount;
        }
    }
}

// ✅ 해결 1: 항상 ID가 작은 계좌부터 잠근다 (순환 대기 제거)
void safeTransfer(Account from, Account to, long amount) {
    Account first  = from.id < to.id ? from : to;
    Account second = from.id < to.id ? to : from;
    synchronized (first) {
        synchronized (second) {
            from.balance -= amount;
            to.balance += amount;
        }
    }
}

// ✅ 해결 2: tryLock + 타임아웃 (점유 대기 제거: 못 얻으면 쥔 것도 놓고 재시도)
// if (lock1.tryLock(100, MILLISECONDS)) {
//     try { if (lock2.tryLock(100, MILLISECONDS)) { try { ... } finally { lock2.unlock(); } } }
//     finally { lock1.unlock(); }
// }`,
      },
      {
        file: "jstack 출력",
        lang: "Shell",
        code: `$ jstack <pid>
Found one Java-level deadlock:
=============================
"pool-1-thread-2":
  waiting to lock monitor 0x00007f... (object 0x0000000712, a Account),
  which is held by "pool-1-thread-1"
"pool-1-thread-1":
  waiting to lock monitor 0x00007f... (object 0x0000000713, a Account),
  which is held by "pool-1-thread-2"

# 스레드 덤프에서 데드락을 자동으로 찾아 준다. 서버가 멈췄을 때 가장 먼저 떠 볼 것`,
      },
    ],
    points: [
      "여러 자원을 함께 잠글 때는 순서를 하나로 정한다. 코드 리뷰에서 중첩된 synchronized나 lock을 보면 순서부터 확인한다.",
      "락을 쥔 상태에서 외부 API 호출, 다른 서비스의 메서드 호출처럼 무엇을 잠글지 모르는 코드를 실행하지 않는다.",
      "DB에서는 여러 행을 업데이트할 때 PK 순으로 정렬해서 처리하면 데드락이 크게 줄어든다. 감지된 데드락은 한쪽이 롤백되므로 재시도 로직을 둔다.",
      "MySQL은 SHOW ENGINE INNODB STATUS의 LATEST DETECTED DEADLOCK에서 마지막 데드락의 두 쿼리를 확인할 수 있다.",
    ],
    qa: [
      {
        q: "데드락이 발생하는 조건은?",
        a: "상호 배제, 점유 대기, 비선점, 순환 대기 네 가지가 동시에 성립할 때 발생합니다. 이 중 하나라도 깨면 데드락을 막을 수 있고, 실무에서는 락 획득 순서를 통일해 순환 대기를 없애는 방법을 가장 많이 씁니다.",
      },
      {
        q: "Java에서 데드락을 어떻게 찾고 해결하나요?",
        a: "jstack이나 스레드 덤프로 Found one Java-level deadlock 메시지와 서로 기다리는 스레드를 확인합니다. 해결은 락 순서 통일, ReentrantLock.tryLock에 타임아웃을 줘서 못 얻으면 쥔 락을 놓고 재시도, 락 범위 축소 등이 있습니다.",
      },
      {
        q: "DB 데드락은 어떻게 처리되나요?",
        a: "InnoDB 같은 DB는 대기 그래프로 데드락을 감지하면 비용이 작은 트랜잭션 하나를 롤백시켜 풀어 줍니다. 애플리케이션은 해당 예외를 받아 재시도하고, 근본적으로는 업데이트 순서를 일정하게 맞추고 트랜잭션을 짧게 유지합니다.",
      },
    ],
    related: ["임계 영역과 뮤텍스·세마포어", "프로세스 vs 스레드", "컨텍스트 스위칭"],
  },
};
