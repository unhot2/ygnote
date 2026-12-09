import type { Article } from "../types";

/** Java 탭: 컬렉션과 스트림 */
export const JAVA_COLLECTION_ARTICLES: Record<string, Article> = {
  "List·Set·Map 비교": {
    summary: "List는 순서가 있고 중복을 허용하는 목록, Set은 중복 없는 집합, Map은 키로 값을 찾는 사전이다. 무엇을 자주 하느냐(인덱스 접근, 포함 여부 검사, 키 조회)에 따라 고른다.",
    level: "기초",
    tags: ["컬렉션", "자료구조"],
    updated: "2026-12-10",
    analogy:
      "List는 줄 선 사람들(순서 있음, 같은 이름 여러 명 가능), Set은 출석부(같은 사람은 한 번만), Map은 전화번호부(이름으로 번호를 바로 찾음)다.",
    why: "contains를 List로 하면 O(n), Set으로 하면 O(1)이다. 10만 건 중복 검사를 List로 하면 수십억 번 비교가 된다. 알맞은 컬렉션을 고르는 것만으로 성능 문제가 사라지는 경우가 많다.",
    flow: [
      { title: "순서·중복 필요?", desc: "순서가 중요하고 중복도 있다면 List(대부분 ArrayList)." },
      { title: "중복 제거·포함 검사?", desc: "중복 없이 빠르게 \"있나?\"를 묻는다면 Set(HashSet)." },
      { title: "키로 조회?", desc: "ID, 코드로 값을 찾는다면 Map(HashMap)." },
      { title: "정렬·순서 유지?", desc: "넣은 순서는 Linked*, 정렬 순서는 Tree*(TreeSet, TreeMap)." },
    ],
    flowNote:
      "LinkedList는 이론상 중간 삽입이 빠르지만, 위치를 찾는 데 O(n)이 걸리고 캐시 효율이 나빠 실무에서는 거의 항상 ArrayList가 더 빠르다. 큐가 필요하면 ArrayDeque를 쓴다.",
    concepts: [
      { term: "ArrayList", desc: "배열 기반. 인덱스 조회 O(1), 끝에 추가 O(1)(가끔 확장), 중간 삽입·삭제 O(n)." },
      { term: "HashSet / HashMap", desc: "해시 기반. 추가·조회·삭제 평균 O(1). 순서 보장 없음." },
      { term: "LinkedHashMap / LinkedHashSet", desc: "넣은 순서를 유지하는 해시 컬렉션. LRU 캐시를 만들 때도 쓴다." },
      { term: "TreeMap / TreeSet", desc: "레드-블랙 트리. 정렬 유지, O(log n). 범위 조회(subMap, ceiling)가 가능하다." },
      { term: "불변 컬렉션", desc: "List.of, Set.of, Map.of. 수정하면 UnsupportedOperationException. null 불가." },
    ],
    code: [
      {
        file: "CollectionChoice.java",
        lang: "Java 21",
        code: `// ❌ List로 중복 검사: O(n²)
List<Long> seen = new ArrayList<>();
for (Long id : ids) { if (!seen.contains(id)) seen.add(id); }

// ✅ Set: O(n)
Set<Long> unique = new HashSet<>(ids);

// ✅ ID로 조회: 리스트를 Map으로 바꿔 두면 반복 검색이 O(1)
Map<Long, Member> byId = members.stream()
    .collect(Collectors.toMap(Member::id, m -> m));
Member m = byId.get(42L);

// 넣은 순서 유지 + 중복 제거
Set<String> tags = new LinkedHashSet<>(List.of("java", "spring", "java"));  // [java, spring]

// 정렬된 범위 조회
TreeMap<Integer, String> grades = new TreeMap<>(Map.of(90, "A", 80, "B", 70, "C"));
System.out.println(grades.floorEntry(85).getValue());   // B (85 이하 중 가장 큰 키)

// Map 편의 메서드
Map<String, Integer> count = new HashMap<>();
for (String w : words) count.merge(w, 1, Integer::sum);           // 단어 수 세기
Map<String, List<Order>> byUser = new HashMap<>();
byUser.computeIfAbsent("윤규", k -> new ArrayList<>()).add(order); // 그룹 만들기`,
      },
    ],
    points: [
      "변수 타입은 인터페이스(List, Set, Map)로 선언하고 구현체는 생성할 때만 정한다.",
      "반복문 안에서 list.contains, list.indexOf를 쓰고 있다면 Set이나 Map으로 바꿀 수 있는지 본다.",
      "외부에 돌려주는 컬렉션은 List.copyOf 같은 불변 컬렉션으로 반환한다.",
      "List.of는 null을 허용하지 않고, Arrays.asList는 크기 고정이다. 수정이 필요하면 new ArrayList<>(...)로 감싼다.",
    ],
    qa: [
      {
        q: "ArrayList와 LinkedList의 차이는?",
        a: "ArrayList는 배열 기반이라 인덱스 조회가 O(1)이고 메모리가 연속돼 캐시 효율이 좋습니다. LinkedList는 노드 연결 기반이라 양 끝 삽입·삭제는 O(1)이지만 인덱스 조회가 O(n)이고 노드마다 추가 메모리가 듭니다. 실무에서는 대부분 ArrayList가 빠릅니다.",
      },
      {
        q: "HashMap과 TreeMap의 차이는?",
        a: "HashMap은 해시 기반으로 평균 O(1)이지만 순서를 보장하지 않고, TreeMap은 레드-블랙 트리로 O(log n)이지만 키가 정렬되어 범위 조회가 가능합니다.",
      },
    ],
    related: ["HashMap 내부 동작", "equals와 hashCode", "배열", "Comparable과 Comparator"],
  },

  "equals와 hashCode": {
    summary: "equals는 두 객체가 논리적으로 같은지, hashCode는 해시 컬렉션에서 어느 칸에 넣을지 정한다. equals가 같으면 hashCode도 반드시 같아야 하며, 이 규약을 어기면 HashMap과 HashSet이 오동작한다.",
    level: "중급",
    tags: ["컬렉션", "객체지향"],
    updated: "2026-12-10",
    analogy:
      "도서관에서 책을 찾을 때 먼저 분류번호(hashCode)로 서가를 찾고, 그 서가 안에서 제목(equals)으로 정확한 책을 고른다. 같은 책인데 분류번호가 다르게 붙어 있으면 엉뚱한 서가를 찾아서 \"그런 책 없음\"이 된다.",
    why: "DTO나 값 객체를 Set에 넣었는데 중복이 제거되지 않거나, Map에 넣은 값을 같은 키로 못 꺼내는 버그가 이 규약 위반 때문에 생긴다. JPA 엔티티의 equals/hashCode는 프록시와 ID 생성 시점 때문에 더 까다롭다.",
    flow: [
      { title: "hashCode로 버킷 찾기", desc: "set.contains(x)면 x.hashCode()로 버킷 위치를 계산한다." },
      { title: "버킷 안에서 equals", desc: "그 버킷의 원소들과 equals로 하나씩 비교한다." },
      { title: "규약 위반 시", desc: "equals는 같은데 hashCode가 다르면 다른 버킷을 찾아 \"없음\"이 된다." },
      { title: "가변 필드 위반 시", desc: "넣은 뒤 equals·hashCode에 쓰이는 필드가 바뀌면, 원래 버킷에 남아 다시 찾을 수 없다." },
    ],
    flowNote:
      "hashCode가 같다고 equals가 같을 필요는 없다(충돌 허용). 하지만 모든 객체가 같은 hashCode를 돌려주면 한 버킷에 몰려 성능이 O(n)으로 떨어진다.",
    concepts: [
      { term: "equals 규약", desc: "반사성, 대칭성, 추이성, 일관성, null 비교 시 false." },
      { term: "hashCode 규약", desc: "equals가 같은 객체는 같은 hashCode. 같은 객체는 여러 번 호출해도 같은 값." },
      { term: "동일성 vs 동등성", desc: "동일성(==)은 같은 객체, 동등성(equals)은 같은 값." },
      { term: "엔티티 동등성", desc: "JPA 엔티티는 DB 식별자(id)로 판단하는 것이 일반적이지만, 저장 전 id가 null인 문제를 고려해야 한다." },
    ],
    code: [
      {
        file: "EqualsHashCode.java",
        lang: "Java 21",
        code: `class Product {
    private final String sku;
    private int price;          // 바뀔 수 있는 필드

    Product(String sku, int price) { this.sku = sku; this.price = price; }

    @Override public boolean equals(Object o) {
        return o instanceof Product p && sku.equals(p.sku);     // ✅ 불변 식별 필드만 사용
    }
    @Override public int hashCode() { return sku.hashCode(); }
}

Set<Product> cart = new HashSet<>();
cart.add(new Product("KB-01", 50_000));
System.out.println(cart.contains(new Product("KB-01", 45_000)));  // true (sku 기준 같음)

// JPA 엔티티 (Hibernate 권장 패턴 중 하나)
@Entity
class Member {
    @Id @GeneratedValue Long id;

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Member other)) return false;            // 프록시도 instanceof 통과
        return id != null && id.equals(other.getId());             // 필드 직접 접근 대신 getter(프록시 대비)
    }
    @Override public int hashCode() { return getClass().hashCode(); }  // 저장 전후 값이 바뀌지 않도록 고정
    Long getId() { return id; }
}`,
      },
    ],
    points: [
      "equals와 hashCode에는 불변이거나 바뀌지 않는 식별 필드만 쓴다.",
      "IDE 생성 기능, record, Lombok @EqualsAndHashCode를 쓰되 JPA 엔티티에 Lombok @EqualsAndHashCode/@Data를 그대로 쓰지 않는다(연관 필드까지 비교해 지연 로딩·순환 문제).",
      "엔티티를 Set에 담거나 비교할 일이 없다면 equals/hashCode를 재정의하지 않는 것도 선택지다.",
    ],
    qa: [
      {
        q: "equals를 재정의할 때 hashCode도 재정의해야 하는 이유는?",
        a: "HashMap과 HashSet은 hashCode로 버킷을 먼저 찾고 그 안에서 equals로 비교합니다. equals만 재정의하면 논리적으로 같은 객체가 서로 다른 hashCode를 가져 다른 버킷에 들어가므로, 중복 제거와 조회가 실패합니다.",
      },
    ],
    related: ["HashMap 내부 동작", "Object 클래스 메서드", "List·Set·Map 비교", "불변 객체"],
  },

  "Comparable과 Comparator": {
    summary: "Comparable은 객체가 스스로 가진 \"기본 정렬 기준\"(compareTo)이고, Comparator는 밖에서 넘겨주는 \"상황별 정렬 기준\"이다. Comparator.comparing 체인으로 여러 기준 정렬을 간단히 쓸 수 있다.",
    level: "기초",
    tags: ["컬렉션", "정렬"],
    updated: "2026-12-10",
    analogy:
      "학생의 기본 순서는 출석 번호(Comparable)다. 하지만 시험 결과를 발표할 땐 점수순, 체육 시간엔 키순으로 줄을 세운다. 이런 상황별 기준이 Comparator다.",
    why: "목록 정렬은 거의 모든 화면에 있다. 뺄셈으로 비교하다 오버플로가 나거나, null 때문에 정렬이 터지는 버그가 흔하다. Comparator 조합 메서드를 알면 안전하고 읽기 쉬운 정렬 코드를 쓸 수 있다.",
    flow: [
      { title: "비교 규칙", desc: "compare(a, b)가 음수면 a가 앞, 0이면 같음, 양수면 b가 앞." },
      { title: "기본 정렬", desc: "Comparable을 구현한 클래스는 Collections.sort(list), TreeSet에서 compareTo를 쓴다." },
      { title: "상황별 정렬", desc: "list.sort(Comparator.comparing(User::age))처럼 기준을 넘긴다." },
      { title: "여러 기준", desc: "thenComparing으로 2차, 3차 기준을 붙이고 reversed로 뒤집는다." },
    ],
    flowNote:
      "Java의 객체 정렬(TimSort)은 안정 정렬이다. 같은 값의 원소는 원래 순서를 유지한다. 그래서 \"이름순 정렬 후 나이순 정렬\"처럼 단계별로 정렬해도 결과가 예측 가능하다.",
    concepts: [
      { term: "Comparable<T>", desc: "compareTo(T o)를 구현. String, Integer, LocalDate 등이 구현하고 있다." },
      { term: "Comparator<T>", desc: "compare(T a, T b)를 가진 함수형 인터페이스. 람다로 쓴다." },
      { term: "comparing / thenComparing", desc: "키를 뽑아 비교하는 Comparator를 만들고 이어 붙인다." },
      { term: "nullsFirst / nullsLast", desc: "null 값을 앞이나 뒤로 보내 NPE를 막는다." },
    ],
    code: [
      {
        file: "SortDemo.java",
        lang: "Java 21",
        code: `record User(String name, int age, LocalDate joinedAt) {}

// ❌ 뺄셈 비교: 큰 값에서 오버플로 위험
users.sort((a, b) -> a.age() - b.age());

// ✅ 조합 메서드
users.sort(Comparator.comparingInt(User::age));                     // 나이 오름차순
users.sort(Comparator.comparing(User::joinedAt).reversed());         // 가입일 최신순
users.sort(Comparator.comparingInt(User::age).reversed()             // 나이 내림차순,
        .thenComparing(User::name));                                // 같으면 이름순

// null 안전
users.sort(Comparator.comparing(User::joinedAt, Comparator.nullsLast(Comparator.naturalOrder())));

// Comparable: 기본 순서를 가진 값 객체
record Version(int major, int minor) implements Comparable<Version> {
    public int compareTo(Version o) {
        return Comparator.comparingInt(Version::major)
                .thenComparingInt(Version::minor)
                .compare(this, o);
    }
}
TreeSet<Version> versions = new TreeSet<>(List.of(new Version(2, 1), new Version(1, 9)));
System.out.println(versions.first());   // Version[major=1, minor=9]`,
      },
    ],
    points: [
      "비교는 뺄셈 대신 Integer.compare나 Comparator.comparingInt를 쓴다.",
      "DB에서 가져올 수 있는 데이터라면 정렬도 DB(ORDER BY + 인덱스)에서 하는 편이 효율적이다. 페이징과 함께라면 필수다.",
      "compareTo가 0을 반환하는 기준은 equals와 일관되게 맞추는 것이 좋다. TreeSet은 compareTo가 0이면 같은 원소로 보고 버린다.",
    ],
    qa: [
      {
        q: "Comparable과 Comparator의 차이는?",
        a: "Comparable은 클래스 자신이 compareTo를 구현해 기본 정렬 기준을 정의하는 것이고, Comparator는 외부에서 compare를 구현한 객체를 넘겨 상황별 정렬 기준을 정의하는 것입니다. 기본 순서가 하나로 명확하면 Comparable, 여러 기준이 필요하면 Comparator를 씁니다.",
      },
    ],
    related: ["List·Set·Map 비교", "람다와 함수형 인터페이스", "중간·최종 연산"],
  },

  "중간·최종 연산": {
    summary: "Stream은 중간 연산(filter, map, sorted)을 이어 붙여 파이프라인을 만들고, 최종 연산(collect, count, forEach)을 호출하는 순간 한꺼번에 실행된다. 중간 연산은 게으르게(lazy) 동작한다.",
    level: "중급",
    tags: ["Stream", "함수형"],
    updated: "2026-12-10",
    analogy:
      "공장 컨베이어 벨트다. \"불량품 빼기(filter)\", \"포장하기(map)\" 같은 작업대를 미리 설치해 두지만, 마지막에 \"출하(collect)\" 버튼을 누르기 전까지 벨트는 돌지 않는다. 버튼을 누르면 물건이 하나씩 모든 작업대를 차례로 지나간다.",
    why: "for 문으로 쓰던 필터링·변환·집계를 선언적으로 쓰면 의도가 잘 드러난다. 하지만 실행 순서와 게으른 평가를 모르면 \"peek가 안 찍혀요\", \"스트림을 두 번 썼더니 예외가 나요\" 같은 문제에 부딪힌다.",
    flow: [
      { title: "소스", desc: "list.stream(), Stream.of(...), IntStream.range(...)로 스트림을 만든다." },
      { title: "중간 연산", desc: "filter, map, flatMap, distinct, sorted, limit. 새 스트림을 돌려주며 아직 실행되지 않는다." },
      { title: "최종 연산", desc: "collect, toList, count, sum, findFirst, anyMatch, forEach. 호출 시 파이프라인이 실행된다." },
      { title: "원소별 처리", desc: "원소 하나가 filter → map → ...을 끝까지 통과한 뒤 다음 원소가 들어온다(sorted 같은 상태 연산 제외)." },
    ],
    flowNote:
      "limit, findFirst, anyMatch는 결과가 정해지면 나머지 원소를 처리하지 않는다(단락). 그래서 무한 스트림에서도 쓸 수 있다.",
    concepts: [
      { term: "게으른 평가", desc: "최종 연산 전까지 중간 연산은 실행되지 않는다." },
      { term: "일회성", desc: "스트림은 한 번만 소비할 수 있다. 다시 쓰면 IllegalStateException." },
      { term: "flatMap", desc: "원소 하나를 여러 원소의 스트림으로 바꿔 평평하게 합친다(주문 목록 → 주문 상품 전체)." },
      { term: "기본형 스트림", desc: "IntStream, LongStream은 sum, average, max를 박싱 없이 제공한다." },
      { term: "toList()", desc: "Java 16+. 수정 불가능한 리스트를 반환한다(collect(Collectors.toList())와 달리)." },
    ],
    code: [
      {
        file: "StreamDemo.java",
        lang: "Java 21",
        code: `record Order(String user, OrderStatus status, List<Item> items) {}
record Item(String name, long price) {}

// for 문
List<String> names = new ArrayList<>();
for (Order o : orders) {
    if (o.status() == OrderStatus.PAID) {
        for (Item i : o.items()) if (i.price() >= 10_000) names.add(i.name());
    }
}

// 스트림
List<String> names2 = orders.stream()
    .filter(o -> o.status() == OrderStatus.PAID)       // 중간
    .flatMap(o -> o.items().stream())                  // 중간: 주문 → 상품들
    .filter(i -> i.price() >= 10_000)                  // 중간
    .map(Item::name)                                   // 중간
    .distinct()                                        // 중간
    .toList();                                         // 최종 → 이때 실행

long total = orders.stream()
    .flatMap(o -> o.items().stream())
    .mapToLong(Item::price)                            // LongStream: 박싱 없음
    .sum();

// 게으른 평가 확인
Stream.of("a", "b", "c")
    .peek(s -> System.out.println("peek " + s))
    .filter(s -> !s.equals("b"))
    .findFirst();       // 출력: peek a  ← 첫 원소에서 결과가 나와 나머지는 처리 안 함`,
      },
    ],
    points: [
      "스트림 안에서 외부 변수를 바꾸는 부수효과(리스트에 add 등)를 만들지 않는다. 결과는 collect로 받는다.",
      "단순한 반복이나 중간에 break가 필요한 로직은 for 문이 더 읽기 쉬울 수 있다. 무조건 스트림이 정답은 아니다.",
      "filter를 map보다 앞에 두면 변환할 원소 수가 줄어 효율적이다.",
      "디버깅할 때는 peek로 중간 값을 확인할 수 있지만, 최종 연산이 없으면 아무것도 출력되지 않는다.",
    ],
    qa: [
      {
        q: "스트림의 지연 연산이란?",
        a: "filter, map 같은 중간 연산은 호출할 때 실행되지 않고 파이프라인만 구성하며, collect 같은 최종 연산이 호출될 때 원소를 하나씩 전체 파이프라인에 통과시키며 실행됩니다. 덕분에 findFirst나 limit처럼 필요한 만큼만 처리할 수 있습니다.",
      },
    ],
    related: ["Collectors", "람다와 함수형 인터페이스", "병렬 스트림 주의점"],
  },

  "Collectors": {
    summary: "Collectors는 스트림 결과를 리스트, 맵, 그룹, 통계, 문자열로 모아 주는 도구 모음이다. groupingBy, toMap, joining, partitioningBy를 알면 대부분의 집계 코드를 한 줄로 쓸 수 있다.",
    level: "중급",
    tags: ["Stream", "집계"],
    updated: "2026-12-10",
    analogy:
      "분류 상자 세트다. 컨베이어 벨트 끝에서 물건을 \"색깔별 상자에(groupingBy)\", \"합격·불합격 두 상자에(partitioningBy)\", \"번호표 붙여 사물함에(toMap)\" 넣는 방식을 고르는 것이다.",
    why: "\"사용자별 주문 합계\", \"상태별 건수\", \"ID → 객체 맵\" 같은 집계는 매일 쓴다. for 문과 Map을 손으로 다루면 길고 실수가 잦다. 특히 toMap의 키 중복 예외는 운영에서 자주 터진다.",
    flow: [
      { title: "모으기", desc: "toList(), toSet(), toCollection(TreeSet::new)." },
      { title: "맵 만들기", desc: "toMap(키 함수, 값 함수, 충돌 시 병합 함수)." },
      { title: "그룹화", desc: "groupingBy(분류 함수, 하위 수집기)로 그룹별 리스트, 개수, 합계를 만든다." },
      { title: "문자열·통계", desc: "joining(\", \"), summingLong, averagingInt, summarizingLong." },
    ],
    flowNote:
      "groupingBy의 두 번째 인자(하위 수집기)가 핵심이다. counting(), summingLong(), mapping(), toSet() 등을 넣어 그룹별 결과의 모양을 정한다.",
    concepts: [
      { term: "toMap", desc: "키가 중복되면 IllegalStateException. 세 번째 인자로 병합 방법을 꼭 정한다." },
      { term: "groupingBy", desc: "분류 키별로 Map<K, List<T>>를 만든다. 하위 수집기로 값의 형태를 바꾼다." },
      { term: "partitioningBy", desc: "조건에 따라 true/false 두 그룹으로 나눈다." },
      { term: "teeing", desc: "Java 12+. 두 수집기 결과를 합친다(최솟값과 최댓값 동시에 등)." },
    ],
    code: [
      {
        file: "CollectorsDemo.java",
        lang: "Java 21",
        code: `record Order(Long id, String user, OrderStatus status, long amount) {}

// ID → 주문 맵
Map<Long, Order> byId = orders.stream()
    .collect(Collectors.toMap(Order::id, Function.identity()));

// ❌ 키 중복 시 IllegalStateException: Duplicate key
Map<String, Order> byUserBad = orders.stream().collect(Collectors.toMap(Order::user, o -> o));
// ✅ 병합 규칙 지정 (금액이 큰 주문 남기기)
Map<String, Order> byUser = orders.stream().collect(Collectors.toMap(
    Order::user, o -> o, (a, b) -> a.amount() >= b.amount() ? a : b));

// 상태별 건수
Map<OrderStatus, Long> countByStatus = orders.stream()
    .collect(Collectors.groupingBy(Order::status, Collectors.counting()));
// {PAID=12, CANCELED=3, SHIPPED=7}

// 사용자별 금액 합계 (정렬된 맵으로)
Map<String, Long> sumByUser = orders.stream()
    .collect(Collectors.groupingBy(Order::user, TreeMap::new, Collectors.summingLong(Order::amount)));

// 고액·일반 나누기
Map<Boolean, List<Order>> big = orders.stream()
    .collect(Collectors.partitioningBy(o -> o.amount() >= 100_000));

// 문자열 합치기
String ids = orders.stream().map(o -> String.valueOf(o.id())).collect(Collectors.joining(",", "[", "]"));
// [1,2,3]`,
      },
    ],
    points: [
      "toMap은 키가 유일하다고 확신할 때만 두 인자로 쓰고, 아니면 병합 함수를 넣는다. 값이 null이면 NPE가 나는 점도 주의한다.",
      "그룹 결과의 순서가 중요하면 groupingBy의 두 번째 인자로 LinkedHashMap::new나 TreeMap::new를 넘긴다.",
      "수십만 건 이상의 집계는 애플리케이션 메모리에서 하기보다 DB의 GROUP BY로 처리하는 것이 효율적이다.",
    ],
    qa: [
      {
        q: "toMap 사용 시 주의할 점은?",
        a: "같은 키가 두 번 나오면 IllegalStateException이 발생하므로 병합 함수를 지정해야 하고, 값이 null이면 NullPointerException이 납니다. 순서가 필요하면 맵 생성자도 지정합니다.",
      },
    ],
    related: ["중간·최종 연산", "List·Set·Map 비교", "병렬 스트림 주의점"],
  },

  "병렬 스트림 주의점": {
    summary: "parallelStream()은 작업을 여러 스레드로 나눠 처리하지만, 공용 ForkJoinPool을 쓰고 분할·합치기 비용이 있어 오히려 느려지거나 서버 전체를 막을 수 있다. 웹 서버에서는 거의 쓰지 않는다.",
    level: "심화",
    tags: ["Stream", "동시성", "성능"],
    updated: "2026-12-10",
    analogy:
      "이삿짐을 친구 10명과 나르면 빠를 것 같지만, 짐이 상자 3개뿐이면 누가 뭘 들지 정하는 시간이 더 든다. 게다가 그 친구들이 회사 전체가 함께 쓰는 공용 인력(공용 풀)이라면, 내 이사 때문에 다른 부서 일이 멈춘다.",
    why: "\"병렬로 하면 빨라지겠지\"라고 parallelStream을 붙였다가 응답이 느려지거나, 공유 리스트에 add하다 데이터가 사라지는 문제가 실제로 일어난다. 언제 쓰면 안 되는지 아는 것이 더 중요하다.",
    flow: [
      { title: "분할", desc: "Spliterator가 소스를 여러 조각으로 나눈다. ArrayList, 배열은 잘 나뉘고 LinkedList, Stream.iterate는 잘 안 나뉜다." },
      { title: "공용 풀에서 실행", desc: "ForkJoinPool.commonPool()의 스레드(코어 수 - 1개)가 조각을 처리한다. 애플리케이션 전체가 이 풀을 공유한다." },
      { title: "합치기", desc: "각 조각의 결과를 합친다. 합치는 비용이 크면 이득이 사라진다." },
      { title: "결과", desc: "순서가 필요한 연산(forEachOrdered, findFirst, sorted)은 병렬 이점이 줄어든다." },
    ],
    flowNote:
      "웹 서버는 이미 요청마다 스레드가 있어 CPU를 나눠 쓰고 있다. 한 요청이 병렬 스트림으로 코어를 모두 차지하면 다른 요청이 기다린다. I/O(DB, HTTP 호출)를 병렬 스트림으로 하면 공용 풀 스레드가 블로킹되어 더 나쁘다.",
    concepts: [
      { term: "ForkJoinPool.commonPool", desc: "JVM 전체가 공유하는 병렬 작업 풀. 병렬 스트림, CompletableFuture 기본 실행기가 쓴다." },
      { term: "NQ 모델", desc: "원소 수(N) × 원소당 연산 비용(Q)이 충분히 커야(대략 1만 이상) 병렬화 이득이 있다는 경험칙." },
      { term: "스레드 안전하지 않은 수집", desc: "병렬 스트림에서 ArrayList.add 같은 부수효과는 데이터 유실과 예외를 만든다." },
      { term: "결합 법칙", desc: "reduce 연산은 결합 법칙이 성립해야 병렬에서도 결과가 같다." },
    ],
    code: [
      {
        file: "ParallelPitfalls.java",
        lang: "Java 21",
        code: `// ❌ 1) 공유 컬렉션에 부수효과: 원소 유실, ArrayIndexOutOfBoundsException
List<Integer> result = new ArrayList<>();
IntStream.range(0, 10_000).parallel().forEach(result::add);
System.out.println(result.size());   // 9871 같은 값 (매번 다름)

// ✅ collect로 모으기 (스레드별로 모은 뒤 안전하게 합침)
List<Integer> ok = IntStream.range(0, 10_000).parallel().boxed().toList();

// ❌ 2) I/O를 병렬 스트림으로: 공용 풀 스레드가 블로킹 → 다른 병렬 작업까지 멈춤
userIds.parallelStream().map(id -> restClient.get().uri("/users/{id}", id).retrieve().body(User.class)).toList();

// ✅ I/O 병렬은 전용 실행기 + CompletableFuture 또는 가상 스레드
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    List<Future<User>> futures = userIds.stream()
        .map(id -> executor.submit(() -> userClient.get(id))).toList();
}

// ✅ 3) 병렬이 효과적인 경우: 큰 배열 + CPU 연산 + 부수효과 없음
long primes = LongStream.rangeClosed(2, 5_000_000).parallel().filter(Primes::isPrime).count();`,
      },
    ],
    points: [
      "웹 요청 처리 코드에서는 병렬 스트림을 기본적으로 쓰지 않는다.",
      "쓰기 전에 JMH 같은 도구로 순차 대비 실제로 빠른지 측정한다. 감으로 판단하지 않는다.",
      "I/O 작업을 동시에 하고 싶다면 병렬 스트림이 아니라 전용 스레드 풀이나 가상 스레드를 쓴다.",
    ],
    qa: [
      {
        q: "병렬 스트림을 쓸 때 주의할 점은?",
        a: "공용 ForkJoinPool을 공유하므로 서버에서 다른 작업에 영향을 주고, 분할과 병합 비용 때문에 데이터가 적거나 연산이 가벼우면 오히려 느립니다. 공유 상태를 바꾸는 부수효과는 데이터 손상을 일으키고, I/O 작업은 풀 스레드를 블로킹합니다. 큰 데이터의 CPU 연산에만 측정 후 사용합니다.",
      },
    ],
    related: ["중간·최종 연산", "ExecutorService", "CompletableFuture", "Virtual Thread"],
  },
};
