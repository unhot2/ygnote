import type { Article } from "../types";

/** CS 기초 탭 본문 */
export const CS_ARTICLES: Record<string, Article> = {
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
};
