import type { Article } from "../types";

/** CS 탭: 알고리즘 · 컴퓨터 구조 */
export const CS_ALGO_ARCH_ARTICLES: Record<string, Article> = {
  "시간 복잡도와 Big-O": {
    summary: "시간 복잡도는 입력 크기 n이 커질 때 알고리즘의 실행 시간이 얼마나 빠르게 늘어나는지를 나타낸다. Big-O 표기법은 상수와 작은 항을 버리고 가장 크게 늘어나는 항만 남겨, 최악의 경우 증가 속도를 간단히 표현한다.",
    level: "기초",
    tags: ["알고리즘", "성능"],
    updated: "2026-12-10",
    analogy: "택배 분류 방식을 비교하는 것과 같다. 박스 하나당 1초면 1000박스는 1000초(O(n))다. 박스마다 나머지 모든 박스와 비교하면 100만 초(O(n²))다. 물량이 10배 늘었을 때 몇 배 더 걸리는지가 핵심이지, 직원 손이 빠른지(상수)는 부차적이다.",
    why: "테스트 데이터 100건에서는 빠르던 코드가 운영 데이터 100만 건에서 멈추는 이유가 대부분 복잡도다. 반복문 안의 list.contains(), N+1 쿼리, 중첩 루프 조인 같은 문제를 코드 리뷰에서 잡아내려면 Big-O 감각이 필요하다.",
    flow: [
      { title: "기본 연산 찾기", desc: "비교, 대입, 메서드 호출처럼 반복해서 실행되는 핵심 연산을 정한다." },
      { title: "반복 횟수 세기", desc: "입력 크기 n에 대해 그 연산이 몇 번 실행되는지 식으로 쓴다. 예: 3n² + 5n + 2." },
      { title: "최고차항만 남기기", desc: "n이 충분히 크면 가장 큰 항이 지배하므로 n²만 남긴다." },
      { title: "상수 버리기", desc: "계수 3을 버려 O(n²)으로 표기한다." },
    ],
    flowNote: "Big-O는 증가 추세를 말할 뿐 실제 시간이 아니다. n이 작으면 O(n²) 알고리즘이 O(n log n)보다 빠를 수도 있다. Java의 정렬도 작은 구간은 삽입 정렬을 섞어 쓴다.",
    concepts: [
      { term: "O(1)", desc: "입력 크기와 상관없이 일정. 배열 인덱스 접근, HashMap 조회(평균)." },
      { term: "O(log n)", desc: "매 단계 문제를 절반으로 줄임. 이진 탐색, 균형 트리 조회." },
      { term: "O(n) / O(n log n)", desc: "전체를 한 번 훑기 / 효율적인 정렬. 대부분의 실무 처리는 여기 안에 있어야 한다." },
      { term: "O(n²) / O(2ⁿ)", desc: "이중 반복 / 모든 부분집합 탐색. n이 커지면 현실적으로 쓸 수 없다." },
      { term: "공간 복잡도", desc: "추가로 쓰는 메모리가 n에 따라 늘어나는 정도. 시간과 공간은 자주 맞바꾼다." },
    ],
    code: [
      {
        file: "Duplicates.java",
        lang: "Java 21",
        code: `import java.util.*;

public class Duplicates {
    // O(n²): 이중 반복. 10만 건이면 약 50억 번 비교
    static boolean hasDupSlow(List<String> ids) {
        for (int i = 0; i < ids.size(); i++)
            for (int j = i + 1; j < ids.size(); j++)
                if (ids.get(i).equals(ids.get(j))) return true;
        return false;
    }

    // O(n): HashSet으로 한 번만 훑는다. 대신 메모리 O(n)을 쓴다
    static boolean hasDupFast(List<String> ids) {
        Set<String> seen = new HashSet<>();
        for (String id : ids) {
            if (!seen.add(id)) return true;   // add가 false면 이미 있음
        }
        return false;
    }

    // 숨은 O(n²): 반복문 안의 List.contains는 O(n)
    static List<String> commonSlow(List<String> a, List<String> b) {
        return a.stream().filter(b::contains).toList();       // O(n·m)
    }

    static List<String> commonFast(List<String> a, List<String> b) {
        Set<String> setB = new HashSet<>(b);                  // O(m)
        return a.stream().filter(setB::contains).toList();    // O(n)
    }
}`,
      },
    ],
    points: [
      "n이 10만을 넘으면 O(n²)은 위험 신호다. 1초에 대략 1억 번 연산을 기준으로 어림한다.",
      "반복문 안에서 List.contains, indexOf, remove(0), DB 쿼리를 호출하는지 확인한다.",
      "평균, 최악, 분할 상환 복잡도를 구분한다. HashMap은 평균 O(1), 최악 O(log n)이다.",
      "복잡도를 낮추는 가장 흔한 방법은 해시나 정렬로 미리 정리해 두는 것이다(공간을 써서 시간을 산다).",
    ],
    qa: [
      { q: "O(n log n)이 O(n²)보다 얼마나 빠른가요?", a: "n이 100만이면 n log n은 약 2천만, n²은 1조입니다. 5만 배 정도 차이가 나서, 전자는 1초 안에 끝나지만 후자는 몇 시간이 걸릴 수 있습니다." },
      { q: "Big-O, Big-Θ, Big-Ω의 차이는?", a: "Big-O는 상한(이보다 느려지지 않음), Big-Ω는 하한(이보다 빨라지지 않음), Big-Θ는 상한과 하한이 같은 정확한 증가율입니다. 실무에서는 관례적으로 Big-O로 최악의 경우를 이야기합니다." },
    ],
    related: ["정렬 알고리즘", "이진 탐색", "해시 테이블"],
  },

  "정렬 알고리즘": {
    summary: "정렬 알고리즘은 원소를 정해진 순서로 늘어놓는 방법이다. 버블·선택·삽입 정렬은 O(n²)로 단순하고, 병합·퀵·힙 정렬은 O(n log n)으로 빠르다. 실무에서는 언어가 제공하는 정렬(Java의 TimSort, Dual-Pivot QuickSort)을 쓰고, 안정성과 비교 기준을 이해하는 것이 더 중요하다.",
    level: "중급",
    tags: ["알고리즘", "정렬"],
    updated: "2026-12-10",
    analogy: "카드 패를 정리하는 방법들이다. 한 장씩 집어 이미 정리된 패 사이 알맞은 자리에 끼우면 삽입 정렬, 패를 반으로 계속 나눴다가 정리된 두 묶음을 앞에서부터 비교하며 합치면 병합 정렬, 기준 카드 하나를 골라 작은 것은 왼쪽, 큰 것은 오른쪽으로 나누면 퀵 정렬이다.",
    why: "직접 정렬을 구현할 일은 드물지만, Comparator를 잘못 써서 정렬이 깨지거나, 안정 정렬 여부를 몰라 다중 기준 정렬이 틀어지거나, 이미 정렬된 데이터에서 성능이 튀는 문제는 자주 겪는다. 분할 정복 사고방식은 다른 알고리즘 설계에도 그대로 쓰인다.",
    flow: [
      { title: "삽입 정렬", desc: "앞쪽을 정렬된 구간으로 보고, 다음 원소를 알맞은 위치에 끼워 넣는다. 거의 정렬된 데이터에서 O(n)에 가깝다." },
      { title: "병합 정렬", desc: "반으로 나눠 각각 정렬한 뒤 합친다. 항상 O(n log n), 안정 정렬, 추가 메모리 O(n)." },
      { title: "퀵 정렬", desc: "피벗을 골라 작은 쪽과 큰 쪽으로 나누고 각각 재귀 정렬한다. 평균 O(n log n), 최악 O(n²), 제자리 정렬." },
      { title: "힙 정렬", desc: "힙을 만들고 최댓값을 하나씩 꺼낸다. 항상 O(n log n), 제자리, 불안정." },
      { title: "실무 정렬", desc: "Java는 객체에 TimSort(병합+삽입, 안정), 원시 타입에 Dual-Pivot QuickSort를 쓴다." },
    ],
    flowNote: "비교 기반 정렬은 이론적으로 O(n log n)보다 빠를 수 없다. 값의 범위가 작은 정수라면 계수 정렬이나 기수 정렬로 O(n)도 가능하다.",
    concepts: [
      { term: "안정 정렬", desc: "값이 같은 원소의 원래 순서가 유지되는 정렬. 여러 기준으로 차례로 정렬할 때 중요하다." },
      { term: "제자리 정렬 (in-place)", desc: "추가 메모리를 거의 쓰지 않는 정렬. 퀵, 힙 정렬이 해당한다." },
      { term: "분할 정복", desc: "문제를 작게 나눠 풀고 합치는 설계 방식. 병합·퀵 정렬의 기반이다." },
      { term: "TimSort", desc: "이미 정렬된 구간(run)을 찾아 병합하는 하이브리드 정렬. 실제 데이터에서 매우 빠르다." },
    ],
    code: [
      {
        file: "SortExamples.java",
        lang: "Java 21",
        code: `import java.util.*;

public class SortExamples {
    record Order(String user, int amount, long createdAt) {}

    public static void main(String[] args) {
        List<Order> orders = new ArrayList<>(List.of(
            new Order("kim", 3000, 3), new Order("lee", 5000, 1),
            new Order("kim", 5000, 2), new Order("park", 3000, 4)));

        // 다중 기준: 금액 내림차순, 같으면 생성 시각 오름차순
        orders.sort(Comparator.comparingInt(Order::amount).reversed()
                              .thenComparingLong(Order::createdAt));
        orders.forEach(System.out::println);

        // 잘못된 Comparator: 뺄셈은 오버플로로 부호가 뒤집힐 수 있다
        // (a, b) -> a.amount() - b.amount()   // 피한다
        // Integer.compare 또는 Comparator.comparingInt 사용
    }

    // 병합 정렬 직접 구현 (학습용)
    static void mergeSort(int[] a, int[] tmp, int lo, int hi) {
        if (hi - lo < 2) return;
        int mid = (lo + hi) >>> 1;
        mergeSort(a, tmp, lo, mid);
        mergeSort(a, tmp, mid, hi);
        int i = lo, j = mid, k = lo;
        while (i < mid && j < hi) tmp[k++] = a[i] <= a[j] ? a[i++] : a[j++]; // <= 로 안정성 유지
        while (i < mid) tmp[k++] = a[i++];
        while (j < hi) tmp[k++] = a[j++];
        System.arraycopy(tmp, lo, a, lo, hi - lo);
    }
}`,
      },
    ],
    points: [
      "Comparator에서 뺄셈(a - b)을 쓰지 않는다. 오버플로로 잘못 정렬될 수 있다. Integer.compare나 comparingInt를 쓴다.",
      "Comparator는 일관성 규칙(추이성 등)을 지켜야 한다. 어기면 TimSort가 \"Comparison method violates its general contract\" 예외를 던진다.",
      "DB에서 정렬할 수 있다면 ORDER BY + 인덱스로 처리하는 편이 애플리케이션 메모리 정렬보다 낫다.",
      "상위 몇 개만 필요하면 전체 정렬 대신 힙이나 DB의 LIMIT을 쓴다.",
    ],
    qa: [
      { q: "퀵 정렬의 최악이 O(n²)인 이유와 대처법은?", a: "피벗이 매번 최솟값이나 최댓값이면 한쪽으로만 나뉘어 n단계가 필요합니다. 랜덤 피벗, 세 값의 중앙값 선택, 재귀가 깊어지면 힙 정렬로 전환(인트로 정렬) 등으로 피합니다." },
      { q: "안정 정렬이 필요한 경우는?", a: "먼저 이름순으로 정렬한 뒤 부서별로 다시 정렬할 때, 같은 부서 안에서 이름순이 유지되려면 안정 정렬이어야 합니다. Java의 List.sort와 Arrays.sort(Object[])는 안정 정렬입니다." },
    ],
    related: ["시간 복잡도와 Big-O", "힙과 우선순위 큐", "이진 탐색"],
  },

  "이진 탐색": {
    summary: "이진 탐색은 정렬된 배열에서 가운데 값과 비교해 찾는 범위를 매번 절반으로 줄이는 알고리즘이다. O(log n)이라 10억 개 중에서도 약 30번 비교로 찾는다. 값 찾기뿐 아니라 \"조건을 만족하는 최솟값\"을 찾는 문제(파라메트릭 서치)에도 널리 쓰인다.",
    level: "기초",
    tags: ["알고리즘", "탐색"],
    updated: "2026-12-10",
    analogy: "두꺼운 사전에서 단어를 찾을 때 첫 장부터 넘기지 않고 가운데를 펼쳐 앞쪽인지 뒤쪽인지 판단하고, 다시 그 절반의 가운데를 펼치는 것과 같다.",
    why: "정렬된 데이터에서 범위 찾기, 시간순 로그에서 특정 시각 찾기, git bisect로 버그가 생긴 커밋 찾기, \"최소 몇 대의 서버면 처리 가능한가\" 같은 최적화 문제 모두 이진 탐색이다. DB 인덱스(B+Tree)의 노드 내부 탐색도 같은 원리다.",
    flow: [
      { title: "범위 설정", desc: "lo = 0, hi = n - 1로 전체 범위를 잡는다." },
      { title: "가운데 비교", desc: "mid = lo + (hi - lo) / 2의 값과 목표를 비교한다." },
      { title: "범위 축소", desc: "목표가 더 크면 lo = mid + 1, 작으면 hi = mid - 1로 줄인다." },
      { title: "종료", desc: "같은 값을 찾거나 lo > hi가 되면 멈춘다. 후자면 값이 없다." },
    ],
    flowNote: "이진 탐색의 핵심 조건은 정렬이 아니라 단조성이다. \"x에서 조건이 참이면 x보다 큰 모든 값에서도 참\"이면 정렬된 배열이 아니어도 이진 탐색으로 경계를 찾을 수 있다.",
    concepts: [
      { term: "lower bound", desc: "목표 이상인 첫 위치. 중복 값이 있을 때 첫 번째 위치나 삽입 위치를 구할 때 쓴다." },
      { term: "upper bound", desc: "목표 초과인 첫 위치. upper - lower로 같은 값의 개수를 구한다." },
      { term: "파라메트릭 서치", desc: "최적값을 직접 구하는 대신 \"x로 가능한가?\"를 판별하며 답을 이진 탐색하는 기법." },
      { term: "오버플로 주의", desc: "(lo + hi) / 2는 int 범위를 넘을 수 있다. lo + (hi - lo) / 2나 (lo + hi) >>> 1을 쓴다." },
    ],
    code: [
      {
        file: "BinarySearch.java",
        lang: "Java 21",
        code: `import java.util.Arrays;

public class BinarySearch {
    // lower bound: target 이상이 처음 나오는 위치 (없으면 a.length)
    static int lowerBound(int[] a, int target) {
        int lo = 0, hi = a.length;                     // [lo, hi) 반열린 구간
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (a[mid] < target) lo = mid + 1;
            else hi = mid;
        }
        return lo;
    }

    // 파라메트릭 서치: 하루 처리량 capacity로 days일 안에 모든 작업을 끝낼 최소 capacity
    static int minCapacity(int[] jobs, int days) {
        int lo = Arrays.stream(jobs).max().orElse(0);
        int hi = Arrays.stream(jobs).sum();
        while (lo < hi) {
            int mid = (lo + hi) >>> 1;
            if (canFinish(jobs, days, mid)) hi = mid;  // 가능하면 더 작은 값 시도
            else lo = mid + 1;
        }
        return lo;
    }

    static boolean canFinish(int[] jobs, int days, int cap) {
        int used = 1, load = 0;
        for (int j : jobs) {
            if (load + j > cap) { used++; load = 0; }
            load += j;
        }
        return used <= days;
    }

    public static void main(String[] args) {
        int[] a = {1, 3, 3, 3, 7, 9};
        System.out.println(lowerBound(a, 3));                         // 1
        System.out.println(minCapacity(new int[]{3, 2, 4, 1, 4}, 3)); // 6
    }
}`,
      },
    ],
    points: [
      "반드시 정렬된(또는 단조성이 있는) 데이터에만 쓴다. 정렬이 깨져 있으면 조용히 틀린 결과가 나온다.",
      "구간을 [lo, hi]로 잡을지 [lo, hi)로 잡을지 하나를 정하고 일관되게 쓰면 경계 버그가 줄어든다.",
      "Java의 Arrays.binarySearch는 값이 없으면 -(삽입 위치) - 1을 반환한다. 중복이 있으면 어느 위치를 줄지 보장하지 않는다.",
      "한 번 정렬하고 여러 번 찾는 상황에서 효과가 크다. 한 번만 찾는다면 선형 탐색이 더 단순하다.",
    ],
    qa: [
      { q: "이진 탐색의 시간 복잡도가 O(log n)인 이유는?", a: "매 비교마다 남은 범위가 절반으로 줄어듭니다. n을 1이 될 때까지 반으로 나누는 횟수가 log₂ n이므로 O(log n)입니다." },
      { q: "연결 리스트에서도 이진 탐색이 효율적인가요?", a: "아닙니다. 가운데 원소에 가려면 처음부터 따라가야 해서 접근 자체가 O(n)입니다. 이진 탐색은 임의 접근이 O(1)인 배열에서 효율적입니다." },
    ],
    related: ["시간 복잡도와 Big-O", "정렬 알고리즘", "이진 탐색 트리"],
  },

  "BFS와 DFS": {
    summary: "BFS(너비 우선 탐색)는 시작점에서 가까운 정점부터 한 겹씩 넓혀 가며 탐색하고, DFS(깊이 우선 탐색)는 한 방향으로 끝까지 들어갔다가 막히면 되돌아와 다른 길로 간다. BFS는 큐, DFS는 스택(또는 재귀)으로 구현하며, 둘 다 O(V+E)다.",
    level: "중급",
    tags: ["알고리즘", "그래프", "탐색"],
    updated: "2026-12-10",
    analogy: "호수에 돌을 던지면 물결이 가까운 곳부터 동그랗게 퍼진다. 이게 BFS다. 미로에서 한쪽 벽을 짚고 막다른 길까지 가 본 뒤, 마지막 갈림길로 돌아와 다른 길로 가는 것이 DFS다.",
    why: "SNS의 \"친구의 친구\" 추천(BFS 2단계), 최소 환승 경로, 웹 크롤러, 순환 의존성 검출(DFS), 폴더 트리 순회, 권한 상속 계산처럼 연결 구조를 훑는 작업은 대부분 둘 중 하나다.",
    flow: [
      { title: "시작 정점 등록", desc: "시작점을 방문 표시하고 BFS면 큐에, DFS면 스택에 넣는다." },
      { title: "하나 꺼내기", desc: "BFS는 큐 앞에서(가장 먼저 들어온 것), DFS는 스택 위에서(가장 최근 것) 꺼낸다." },
      { title: "이웃 확인", desc: "꺼낸 정점의 이웃 중 아직 방문하지 않은 것을 방문 표시하고 넣는다." },
      { title: "반복", desc: "큐나 스택이 빌 때까지 반복한다." },
    ],
    flowNote: "방문 표시는 넣을 때 해야 같은 정점이 여러 번 들어가지 않는다. 가중치가 없는 그래프에서 BFS로 처음 도달한 거리가 곧 최단 거리다. 가중치가 있으면 다익스트라를 쓴다.",
    concepts: [
      { term: "BFS", desc: "가까운 순서로 탐색. 무가중치 최단 경로, 레벨별 처리에 쓴다. 메모리는 한 레벨의 폭만큼 필요하다." },
      { term: "DFS", desc: "깊이 먼저 탐색. 경로 탐색, 사이클 검출, 위상 정렬, 백트래킹에 쓴다. 재귀로 간결하게 쓸 수 있다." },
      { term: "방문 집합", desc: "이미 본 정점을 기록하는 배열이나 Set. 없으면 사이클이 있는 그래프에서 무한 반복한다." },
      { term: "위상 정렬", desc: "DAG에서 선행 작업이 항상 먼저 오도록 순서를 정하는 것. DFS나 진입 차수 기반 BFS로 구한다." },
    ],
    code: [
      {
        file: "GraphSearch.java",
        lang: "Java 21",
        code: `import java.util.*;

public class GraphSearch {
    // BFS: 시작점에서 각 정점까지의 최소 간선 수
    static int[] bfs(List<List<Integer>> adj, int start) {
        int[] dist = new int[adj.size()];
        Arrays.fill(dist, -1);
        Deque<Integer> queue = new ArrayDeque<>();
        dist[start] = 0;
        queue.add(start);
        while (!queue.isEmpty()) {
            int cur = queue.poll();
            for (int next : adj.get(cur)) {
                if (dist[next] == -1) {              // 넣을 때 방문 표시
                    dist[next] = dist[cur] + 1;
                    queue.add(next);
                }
            }
        }
        return dist;
    }

    // DFS(반복형): 깊은 그래프에서도 StackOverflowError 없음
    static List<Integer> dfs(List<List<Integer>> adj, int start) {
        boolean[] seen = new boolean[adj.size()];
        Deque<Integer> stack = new ArrayDeque<>();
        List<Integer> order = new ArrayList<>();
        stack.push(start);
        while (!stack.isEmpty()) {
            int cur = stack.pop();
            if (seen[cur]) continue;
            seen[cur] = true;
            order.add(cur);
            for (int next : adj.get(cur)) if (!seen[next]) stack.push(next);
        }
        return order;
    }

    public static void main(String[] args) {
        List<List<Integer>> adj = List.of(
            List.of(1, 2), List.of(0, 3), List.of(0, 3), List.of(1, 2, 4), List.of(3));
        System.out.println(Arrays.toString(bfs(adj, 0)));  // [0, 1, 1, 2, 3]
        System.out.println(dfs(adj, 0));
    }
}`,
      },
    ],
    points: [
      "최단 거리(가중치 없음)는 BFS, 모든 경로 탐색이나 사이클 검출은 DFS가 자연스럽다.",
      "재귀 DFS는 깊이가 수만을 넘으면 StackOverflowError가 날 수 있다. 명시적 스택으로 바꾼다.",
      "2차원 격자(지도, 게임 맵)도 상하좌우를 이웃으로 보는 그래프다.",
      "트리 구조 데이터(카테고리, 조직도)를 DB에서 다룰 때는 재귀 CTE(WITH RECURSIVE)로 같은 탐색을 할 수 있다.",
    ],
    qa: [
      { q: "BFS가 최단 경로를 보장하는 이유는?", a: "BFS는 거리 1인 정점을 모두 본 뒤 거리 2를 보는 식으로 거리 순서대로 방문합니다. 그래서 어떤 정점에 처음 도착한 순간의 거리가 가장 짧은 거리입니다. 단, 모든 간선의 가중치가 같을 때만 성립합니다." },
      { q: "BFS와 DFS의 시간·공간 복잡도는?", a: "인접 리스트 기준 둘 다 시간 O(V+E)입니다. 공간은 BFS가 가장 넓은 레벨만큼, DFS가 가장 깊은 경로만큼 필요해서 그래프 모양에 따라 유불리가 갈립니다." },
    ],
    related: ["그래프 표현 방법", "스택과 큐", "동적 프로그래밍"],
  },

  "동적 프로그래밍": {
    summary: "동적 프로그래밍(DP)은 큰 문제를 작은 하위 문제로 나누고, 같은 하위 문제의 답을 저장해 두었다가 다시 계산하지 않고 재사용하는 기법이다. 하위 문제가 겹치고(중복 부분 문제), 작은 답으로 큰 답을 만들 수 있을 때(최적 부분 구조) 쓴다.",
    level: "심화",
    tags: ["알고리즘", "최적화"],
    updated: "2026-12-10",
    analogy: "계단 오르는 방법을 세는데, 10번째 계단에 오르는 방법은 9번째와 8번째 계단에 오르는 방법의 합이다. 매번 처음부터 다시 세지 않고 \"5번째 계단: 8가지\"처럼 메모장에 적어 두면 같은 계산을 반복하지 않는다.",
    why: "지수 시간이 걸리던 문제를 다항 시간으로 바꿔 준다. 최소 비용 경로, 문자열 편집 거리(맞춤법 추천, diff), 배낭 문제(예산 안에서 최적 조합), 캐싱 전략 같은 실무 문제의 바탕이다. 코딩 테스트의 단골 유형이기도 하다.",
    flow: [
      { title: "상태 정의", desc: "dp[i]가 무엇을 뜻하는지 한 문장으로 정한다. 예: dp[i] = i원을 만드는 최소 동전 수." },
      { title: "점화식 세우기", desc: "dp[i]를 더 작은 상태로 표현한다. 예: dp[i] = min(dp[i - coin] + 1)." },
      { title: "초기값 설정", desc: "가장 작은 문제의 답을 정한다. 예: dp[0] = 0." },
      { title: "계산 순서 정하기", desc: "작은 상태부터 채우는 상향식(반복문) 또는 필요할 때 계산하고 저장하는 하향식(메모이제이션)." },
      { title: "답 읽기", desc: "목표 상태 dp[n]을 반환한다." },
    ],
    flowNote: "DP가 어려운 이유는 대부분 상태 정의에 있다. \"이 값만 알면 다음을 계산할 수 있다\"는 최소한의 정보를 찾는 것이 핵심이다.",
    concepts: [
      { term: "중복 부분 문제", desc: "같은 하위 문제가 여러 번 등장하는 성질. 없으면 단순 분할 정복으로 충분하다." },
      { term: "최적 부분 구조", desc: "전체 최적해가 하위 문제의 최적해로 구성되는 성질." },
      { term: "메모이제이션 (Top-down)", desc: "재귀로 풀되 계산한 결과를 캐시에 저장해 재사용한다. 필요한 상태만 계산한다." },
      { term: "타뷸레이션 (Bottom-up)", desc: "작은 문제부터 표를 채워 올라간다. 재귀 깊이 문제가 없고 공간 최적화가 쉽다." },
    ],
    code: [
      {
        file: "CoinChange.java",
        lang: "Java 21",
        code: `import java.util.*;

public class CoinChange {
    // Bottom-up: amount원을 만드는 최소 동전 수 (불가능하면 -1)
    static int minCoins(int[] coins, int amount) {
        int[] dp = new int[amount + 1];
        Arrays.fill(dp, Integer.MAX_VALUE);
        dp[0] = 0;                                         // 초기값
        for (int i = 1; i <= amount; i++) {
            for (int c : coins) {
                if (c <= i && dp[i - c] != Integer.MAX_VALUE) {
                    dp[i] = Math.min(dp[i], dp[i - c] + 1); // 점화식
                }
            }
        }
        return dp[amount] == Integer.MAX_VALUE ? -1 : dp[amount];
    }

    // Top-down: 피보나치 메모이제이션. 재귀 O(2^n) → O(n)
    static Map<Integer, Long> memo = new HashMap<>();
    static long fib(int n) {
        if (n <= 1) return n;
        Long cached = memo.get(n);
        if (cached != null) return cached;
        long v = fib(n - 1) + fib(n - 2);
        memo.put(n, v);
        return v;
    }

    public static void main(String[] args) {
        System.out.println(minCoins(new int[]{1, 5, 10, 50}, 68));  // 50+10+5+1+1+1 = 6개
        System.out.println(fib(80));
    }
}`,
      },
    ],
    points: [
      "먼저 완전 탐색(재귀)으로 풀어 보고, 같은 인자로 반복 호출되는지 확인하면 DP 대상인지 판단하기 쉽다.",
      "dp[i]가 dp[i-1]만 참조하면 배열 대신 변수 두세 개로 공간을 O(1)로 줄일 수 있다.",
      "그리디로 풀리는지 먼저 의심하되, 반례가 하나라도 있으면 DP로 간다. 동전 단위가 1, 4, 6이면 그리디가 틀린다.",
      "애플리케이션 캐시(@Cacheable)도 \"같은 입력의 결과를 저장해 재사용\"한다는 점에서 메모이제이션과 같은 아이디어다.",
    ],
    qa: [
      { q: "분할 정복과 DP의 차이는?", a: "둘 다 문제를 작게 나누지만, 분할 정복(병합 정렬 등)은 하위 문제가 겹치지 않고, DP는 같은 하위 문제가 반복되어 답을 저장해 재사용합니다." },
      { q: "메모이제이션과 타뷸레이션 중 무엇을 쓰나요?", a: "점화식이 자연스럽게 재귀로 표현되고 일부 상태만 필요하면 메모이제이션이 편합니다. 모든 상태를 계산해야 하거나 재귀 깊이가 깊으면 타뷸레이션이 안전하고 빠릅니다." },
    ],
    related: ["그리디", "BFS와 DFS", "시간 복잡도와 Big-O"],
  },

  "그리디": {
    summary: "그리디(탐욕) 알고리즘은 매 순간 지금 가장 좋아 보이는 선택을 하고 뒤돌아보지 않는 방식이다. 빠르고 구현이 간단하지만, 지역 최적 선택이 전체 최적으로 이어진다는 것이 증명될 때만 정답을 보장한다.",
    level: "중급",
    tags: ["알고리즘", "최적화"],
    updated: "2026-12-10",
    analogy: "거스름돈을 줄 때 큰 동전부터 최대한 쓰는 계산원과 같다. 500원, 100원, 50원, 10원 체계에서는 이 방법이 항상 최소 개수다. 하지만 동전이 1원, 4원, 6원이라면 8원을 6+1+1(3개)로 주게 되는데, 4+4(2개)가 정답이다.",
    why: "회의실 배정, 작업 스케줄링, 최소 신장 트리(네트워크 비용 최소화), 허프만 압축, 다익스트라 최단 경로가 모두 그리디다. 동시에 \"그럴듯해 보이지만 틀린\" 그리디를 알아보는 능력이 실무 의사결정에서도 중요하다.",
    flow: [
      { title: "선택 기준 정하기", desc: "매 단계에서 무엇을 \"가장 좋다\"고 볼지 정한다. 예: 가장 빨리 끝나는 회의." },
      { title: "정렬 또는 우선순위 큐", desc: "기준에 맞게 후보를 정렬하거나 힙에 넣는다." },
      { title: "하나씩 선택", desc: "가장 좋은 후보를 고르고, 조건에 맞으면 확정한다. 한 번 고른 것은 되돌리지 않는다." },
      { title: "정당성 확인", desc: "교환 논증 등으로 이 선택이 항상 최적임을 보이거나, 반례를 찾아본다." },
    ],
    flowNote: "그리디가 맞으려면 탐욕적 선택 속성(지금의 최선이 전체 최적해의 일부가 됨)과 최적 부분 구조가 필요하다. 증명이 어려우면 작은 입력으로 완전 탐색 결과와 비교해 본다.",
    concepts: [
      { term: "탐욕적 선택 속성", desc: "각 단계의 국소 최적 선택이 전체 최적해로 이어지는 성질." },
      { term: "활동 선택 문제", desc: "겹치지 않게 가장 많은 회의를 배정하는 문제. 끝나는 시간이 빠른 순으로 고르면 최적이다." },
      { term: "최소 신장 트리", desc: "모든 정점을 최소 비용으로 잇는 트리. 크루스칼(가장 싼 간선부터), 프림 알고리즘이 그리디다." },
      { term: "다익스트라", desc: "아직 확정되지 않은 정점 중 가장 가까운 것을 확정해 나가는 그리디 최단 경로 알고리즘. 음수 가중치에서는 틀린다." },
    ],
    code: [
      {
        file: "MeetingRooms.java",
        lang: "Java 21",
        code: `import java.util.*;

public class MeetingRooms {
    record Meeting(String name, int start, int end) {}

    // 회의실 1개에 겹치지 않게 최대한 많은 회의 배정
    static List<Meeting> maxMeetings(List<Meeting> all) {
        List<Meeting> sorted = new ArrayList<>(all);
        sorted.sort(Comparator.comparingInt(Meeting::end));  // 빨리 끝나는 순
        List<Meeting> picked = new ArrayList<>();
        int lastEnd = Integer.MIN_VALUE;
        for (Meeting m : sorted) {
            if (m.start() >= lastEnd) {                      // 이전 회의와 안 겹치면 선택
                picked.add(m);
                lastEnd = m.end();
            }
        }
        return picked;
    }

    public static void main(String[] args) {
        var meetings = List.of(
            new Meeting("A", 1, 4), new Meeting("B", 3, 5), new Meeting("C", 0, 6),
            new Meeting("D", 5, 7), new Meeting("E", 8, 9), new Meeting("F", 5, 9));
        System.out.println(maxMeetings(meetings));           // A, D, E
    }
}`,
      },
    ],
    points: [
      "그리디는 보통 \"정렬 + 한 번 훑기\"라 O(n log n)으로 빠르다.",
      "선택 기준을 잘못 잡으면 틀린다. 회의 문제에서 \"짧은 회의 순\"이나 \"빨리 시작하는 순\"은 반례가 있다.",
      "정답 보장이 어려운 문제(배낭 0/1, 일반 동전 문제)는 DP를 쓰거나, 근사해로 충분한지 판단한다.",
      "실무의 휴리스틱(로드 밸런서의 최소 연결 선택 등)도 그리디다. 최적이 아니어도 빠르고 충분히 좋은 경우가 많다.",
    ],
    qa: [
      { q: "그리디와 DP는 어떻게 구분하나요?", a: "그리디는 매 단계 하나의 선택만 하고 되돌리지 않습니다. DP는 가능한 선택을 모두 고려하되 하위 결과를 재사용합니다. 그리디의 반례가 있으면 DP를 써야 합니다." },
      { q: "다익스트라가 음수 가중치에서 틀리는 이유는?", a: "다익스트라는 한 번 확정한 정점의 거리가 더 줄지 않는다고 가정합니다. 음수 간선이 있으면 나중에 더 짧은 경로가 생길 수 있어 그 가정이 깨집니다. 이때는 벨만-포드를 씁니다." },
    ],
    related: ["동적 프로그래밍", "정렬 알고리즘", "힙과 우선순위 큐"],
  },

  "CPU와 메모리 계층": {
    summary: "컴퓨터의 저장 장치는 빠르고 작고 비싼 것(레지스터, CPU 캐시)부터 느리고 크고 싼 것(RAM, SSD, HDD)까지 계층을 이룬다. CPU는 명령어를 가져와 해석하고 실행하는 일을 반복하며, 성능은 대부분 필요한 데이터를 얼마나 가까운 계층에서 찾느냐에 달려 있다.",
    level: "기초",
    tags: ["컴퓨터 구조", "성능"],
    updated: "2026-12-10",
    analogy: "요리사의 작업 공간이다. 손에 든 재료(레지스터), 도마 위(L1 캐시), 조리대(L2·L3), 냉장고(RAM), 창고(SSD), 다른 동네 마트(네트워크) 순서로 멀어진다. 창고에 한 번 다녀올 시간이면 도마 위에서 수천 번 칼질을 할 수 있다.",
    why: "\"DB 쿼리 하나가 왜 메서드 호출 수백만 번보다 느린가\", \"왜 캐시를 두는가\", \"왜 배치로 묶어 보내는가\"에 대한 답이 모두 계층 간 속도 차이다. 성능 개선의 우선순위를 정할 때 가장 기본이 되는 감각이다.",
    flow: [
      { title: "명령어 인출 (Fetch)", desc: "프로그램 카운터가 가리키는 주소에서 다음 명령어를 가져온다." },
      { title: "해석 (Decode)", desc: "명령어가 무엇을 하는지, 어떤 데이터가 필요한지 파악한다." },
      { title: "실행 (Execute)", desc: "ALU가 연산을 하거나, 메모리에서 데이터를 읽고 쓴다." },
      { title: "저장 (Write back)", desc: "결과를 레지스터나 메모리에 기록하고 다음 명령어로 넘어간다." },
    ],
    flowNote: "현대 CPU는 파이프라이닝, 비순차 실행, 분기 예측으로 여러 명령어를 겹쳐 처리한다. 그래도 데이터가 RAM에 있으면 수백 사이클을 기다려야 해서, 메모리 접근 패턴이 연산량보다 성능에 더 큰 영향을 줄 때가 많다.",
    concepts: [
      { term: "레지스터", desc: "CPU 안의 가장 빠른 저장소. 1사이클 이내, 수십 개 정도." },
      { term: "L1 / L2 / L3 캐시", desc: "대략 1ns / 4ns / 10~20ns. 크기는 수십 KB에서 수십 MB. L3는 보통 코어들이 공유한다." },
      { term: "RAM", desc: "약 100ns. 수 GB~수백 GB. 전원이 꺼지면 내용이 사라진다." },
      { term: "SSD / 네트워크", desc: "NVMe SSD 랜덤 읽기 수십~100μs, 같은 데이터센터 왕복 약 0.5ms, 대륙 간 왕복 100ms 이상." },
      { term: "분기 예측", desc: "if 결과를 미리 추측해 실행하는 기능. 예측이 틀리면 파이프라인을 비우는 비용이 생긴다." },
    ],
    code: [
      {
        file: "latency-cheatsheet.txt",
        lang: "Text",
        code: `대략적인 지연 시간 (1ns를 1초로 늘리면?)

L1 캐시 참조                 1 ns        →  1초
L2 캐시 참조                 4 ns        →  4초
L3 캐시 참조                15 ns        →  15초
RAM 참조                   100 ns        →  1분 40초
NVMe SSD 랜덤 읽기      ~100,000 ns      →  1일
같은 데이터센터 왕복     ~500,000 ns      →  6일
HDD 탐색             ~5,000,000 ns      →  2개월
서울 ↔ 미국 서부 왕복  ~150,000,000 ns    →  5년

결론
- 네트워크 왕복 1번 = 메모리 접근 수천 번
- N+1 쿼리, 반복문 안 원격 호출이 치명적인 이유
- 묶어서(batch) 보내고, 가까이(cache) 두고, 순서대로(sequential) 읽는다`,
      },
    ],
    points: [
      "성능 개선은 가장 느린 계층 접근(네트워크, 디스크)을 줄이는 것부터 시작한다.",
      "반복문 안의 DB 조회와 HTTP 호출은 한 번에 묶어 처리(IN 쿼리, 배치 API)한다.",
      "순차 접근은 랜덤 접근보다 모든 계층에서 빠르다. 로그 파일, Kafka가 순차 쓰기를 쓰는 이유다.",
      "숫자를 외울 필요는 없지만 \"캐시 ≪ RAM ≪ SSD ≪ 네트워크\"의 자릿수 차이는 기억해 둔다.",
    ],
    qa: [
      { q: "메모리 계층 구조가 필요한 이유는?", a: "빠른 저장 장치는 비싸고 작으며, 크고 싼 장치는 느립니다. 지역성 덕분에 자주 쓰는 소량의 데이터만 빠른 계층에 두어도 대부분의 접근을 빠르게 처리할 수 있어, 비용 대비 성능을 극대화할 수 있습니다." },
      { q: "CPU 코어 수를 늘리면 프로그램이 항상 빨라지나요?", a: "아닙니다. 병렬로 나눌 수 있는 부분만 빨라지고(암달의 법칙), 락 경합, 메모리 대역폭, 캐시 일관성 비용 때문에 오히려 이득이 줄어들 수 있습니다." },
    ],
    related: ["캐시와 지역성", "가상 메모리와 페이징", "2진수와 문자 인코딩"],
  },

  "2진수와 문자 인코딩": {
    summary: "컴퓨터는 모든 데이터를 0과 1(비트)로 저장한다. 정수는 2의 보수, 실수는 IEEE 754 부동소수점으로 표현하고, 문자는 유니코드 코드 포인트를 UTF-8 같은 인코딩 규칙으로 바이트에 담는다. 한글 깨짐, 금액 계산 오차, 오버플로 버그가 모두 여기서 나온다.",
    level: "기초",
    tags: ["컴퓨터 구조", "인코딩"],
    updated: "2026-12-10",
    analogy: "유니코드는 전 세계 모든 글자에 붙인 주민번호(코드 포인트)이고, UTF-8은 그 번호를 택배 상자(바이트)에 담는 포장 규칙이다. 영어는 작은 상자 하나(1바이트), 한글은 상자 세 개(3바이트)에 나눠 담는다. 보낸 쪽과 받는 쪽의 포장 규칙이 다르면 내용물이 깨진다.",
    why: "0.1 + 0.2가 0.3이 아닌 이유, 금액을 double로 다루면 안 되는 이유, int 덧셈이 갑자기 음수가 되는 이유, 엑셀에서 CSV를 열면 한글이 깨지는 이유, VARCHAR(10)에 한글이 몇 자 들어가는지가 모두 이 주제다.",
    flow: [
      { title: "정수 표현", desc: "부호 있는 정수는 2의 보수로 저장한다. int는 32비트라 약 ±21억까지 표현한다." },
      { title: "실수 표현", desc: "부호, 지수, 가수로 나눈 IEEE 754 형식. 0.1처럼 2진수로 딱 떨어지지 않는 수는 근삿값이 저장된다." },
      { title: "문자 → 코드 포인트", desc: "'가'는 유니코드 U+AC00이다." },
      { title: "코드 포인트 → 바이트", desc: "UTF-8은 U+AC00을 EA B0 80, 3바이트로 저장한다." },
      { title: "바이트 → 문자 (디코딩)", desc: "읽는 쪽이 같은 인코딩으로 해석해야 원래 글자가 나온다." },
    ],
    flowNote: "문자열을 바이트로 바꾸거나 바이트를 문자열로 바꾸는 모든 지점(파일, HTTP, DB 연결, 메시지 큐)에서 인코딩을 명시해야 한다. 기본값에 기대면 환경마다 결과가 달라진다.",
    concepts: [
      { term: "2의 보수", desc: "음수를 \"비트 반전 + 1\"로 표현하는 방식. 덧셈 회로 하나로 뺄셈까지 처리할 수 있다." },
      { term: "오버플로", desc: "표현 범위를 넘으면 값이 반대쪽 끝으로 돌아간다. Integer.MAX_VALUE + 1은 음수가 된다." },
      { term: "부동소수점 오차", desc: "2진수로 정확히 표현할 수 없는 소수는 근삿값으로 저장되어 오차가 쌓인다." },
      { term: "UTF-8", desc: "가변 길이 유니코드 인코딩. ASCII는 1바이트, 한글은 3바이트, 이모지는 4바이트. 웹의 사실상 표준이다." },
      { term: "엔디언", desc: "여러 바이트로 된 값을 큰 쪽부터(빅 엔디언) 저장할지 작은 쪽부터(리틀 엔디언) 저장할지의 규칙." },
    ],
    code: [
      {
        file: "BitsAndBytes.java",
        lang: "Java 21",
        code: `import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;

public class BitsAndBytes {
    public static void main(String[] args) {
        // 1) 부동소수점 오차: 금액은 BigDecimal(문자열 생성자) 또는 정수(원 단위)로
        System.out.println(0.1 + 0.2);                                  // 0.30000000000000004
        BigDecimal price = new BigDecimal("19900");
        BigDecimal total = price.multiply(new BigDecimal("0.1"))
                                .setScale(0, RoundingMode.HALF_UP);
        System.out.println(total);                                      // 1990

        // 2) 오버플로: 조용히 음수가 된다. Math.addExact는 예외를 던진다
        int big = Integer.MAX_VALUE;
        System.out.println(big + 1);                                    // -2147483648
        // Math.addExact(big, 1);  → ArithmeticException

        // 3) 문자 인코딩: 글자 수와 바이트 수는 다르다
        String s = "가A😀";
        System.out.println(s.length());                                 // 4 (UTF-16 코드 유닛, 이모지는 2)
        System.out.println(s.codePointCount(0, s.length()));            // 3 (실제 글자 수)
        System.out.println(s.getBytes(StandardCharsets.UTF_8).length);  // 3 + 1 + 4 = 8

        // 4) 항상 인코딩을 명시한다
        byte[] bytes = "한글".getBytes(StandardCharsets.UTF_8);
        System.out.println(new String(bytes, StandardCharsets.UTF_8));  // 한글
        System.out.println(Integer.toBinaryString(-1));                 // 2의 보수: 1이 32개
    }
}`,
      },
    ],
    points: [
      "금액 계산에 float, double을 쓰지 않는다. BigDecimal(문자열 생성자)이나 최소 단위 정수(long, 원·센트)를 쓴다.",
      "ID, 카운터, 금액 합계는 int 범위(약 21억)를 넘을 수 있다. long을 기본으로 고려한다.",
      "MySQL은 utf8이 아니라 utf8mb4를 써야 이모지(4바이트)까지 저장된다.",
      "Java String.length()는 글자 수가 아니라 UTF-16 단위 수다. 이모지가 섞이면 codePointCount로 센다.",
    ],
    qa: [
      { q: "0.1 + 0.2가 0.3이 아닌 이유는?", a: "0.1과 0.2는 2진수로 무한히 반복되는 소수라 64비트 double에 근삿값으로 저장됩니다. 두 근삿값을 더한 결과가 0.3의 근삿값과 미세하게 달라서 0.30000000000000004가 나옵니다." },
      { q: "UTF-8과 UTF-16의 차이는?", a: "둘 다 유니코드를 표현하는 인코딩입니다. UTF-8은 1~4바이트 가변 길이로 ASCII와 호환되어 웹과 파일에 주로 쓰입니다. UTF-16은 2바이트 또는 4바이트를 쓰며 Java와 JavaScript의 내부 문자열 표현에 쓰입니다." },
    ],
    related: ["CPU와 메모리 계층", "해시 테이블", "시간 복잡도와 Big-O"],
  },
};
