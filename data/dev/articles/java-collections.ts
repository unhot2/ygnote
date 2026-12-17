import type { Article } from "../types";

/** Java 탭: 컬렉션과 스트림 */
export const JAVA_COLLECTION_ARTICLES: Record<string, Article> = {
  "List·Set·Map 비교": {
    summary: "List는 줄 세워 담는 목록(순서 유지·중복 허용), Set은 같은 값은 한 번만 담는 바구니(중복 제거), Map은 이름표(Key)로 내용물(Value)을 바로 꺼내는 서랍장이다. 데이터를 '어떻게 자주 꺼내 쓰는지'에 따라 셋 중 알맞은 것을 고른다.",
    level: "기초",
    tags: ["컬렉션", "자료구조"],
    updated: "2026-12-10",
    analogy:
      "List는 놀이공원 대기 줄(선 순서가 있고, 이름이 같은 사람도 여러 명 설 수 있음), Set은 이벤트 응모자 명단(한 사람이 두 번 응모해도 한 번만 인정), Map은 아파트 우편함(동·호수라는 열쇠만 알면 다른 칸을 뒤지지 않고 바로 내 우편물을 꺼냄)에 비유할 수 있다.",
    why: "개발하다 보면 '이 목록에 이 회원 ID가 이미 들어 있나?'를 수만 번 확인해야 할 때가 자주 온다. 이때 List를 쓰면 매번 맨 앞부터 끝까지 하나씩 확인해야 해서(O(n)) 데이터가 10만 건만 되어도 프로그램이 눈에 띄게 느려진다. 반면 Set이나 Map으로 바꿔 두면 몇 건이 있든 한 번에(O(1)) 찾아내기 때문에, 자료구조만 잘 골라도 심각한 성능 병목을 예방할 수 있다.",
    flow: [
      { title: "1. 순서와 중복이 필요한가?", desc: "넣은 순서대로 꺼내고 같은 값이 여러 번 들어가도 된다면 List(보통 ArrayList)를 고른다." },
      { title: "2. 중복 없이 '있나?'만 빨리 확인하나?", desc: "중복을 자동으로 걸러 내고 포함 여부를 즉시 확인하고 싶다면 Set(보통 HashSet)을 고른다." },
      { title: "3. 이름표(키)로 값을 바로 찾아야 하나?", desc: "회원 ID로 회원 정보를 찾는 것처럼 짝지어진 값을 한 번에 꺼낸다면 Map(보통 HashMap)을 고른다." },
      { title: "4. 넣은 순서나 크기순 정렬이 필요한가?", desc: "넣은 순서를 기억하고 싶으면 LinkedHashSet·LinkedHashMap, 가나다·숫자순으로 자동 정렬하려면 TreeSet·TreeMap을 쓴다." },
    ],
    flowNote:
      "LinkedList는 이론적으로 중간에 데이터를 끼워 넣기 좋다고 배우지만, 막상 그 자리까지 찾아가는 데 시간이 오래 걸리고 컴퓨터 메모리(캐시) 효율도 떨어져서 실무에서는 거의 항상 ArrayList가 더 빠르다. 앞에서 빼고 뒤로 넣는 대기열(큐)이 필요할 때는 LinkedList 대신 ArrayDeque를 쓰는 것이 좋다.",
    concepts: [
      { term: "ArrayList", desc: "칸이 나란히 붙어 있는 배열 기반 목록. 몇 번째 칸인지 알면 즉시(O(1)) 꺼내지만, 중간에 값을 끼워 넣거나 빼면 뒤의 값들을 한 칸씩 밀고 당겨야 해서 느려진다(O(n))." },
      { term: "HashSet / HashMap", desc: "값마다 고유한 숫자 주소(해시)를 계산해 저장하는 방식. 데이터가 아무리 많아져도 평균적으로 한 번에(O(1)) 넣고 찾지만, 넣은 순서는 뒤섞인다." },
      { term: "LinkedHashSet / LinkedHashMap", desc: "HashSet·HashMap처럼 빠르게 찾으면서도 내가 넣은 순서까지 그대로 기억해 주는 컬렉션. 오래 안 쓴 항목부터 비우는 캐시(LRU 캐시)를 만들 때도 자주 쓴다." },
      { term: "TreeSet / TreeMap", desc: "데이터를 넣을 때마다 자동으로 크기순·사전순 정렬을 유지해 주는 구조(O(log n), 데이터가 커져도 비교 횟수가 아주 완만하게 증가). '80점 이상 90점 이하' 같은 범위 검색도 편하게 할 수 있다." },
      { term: "불변 컬렉션 (List.of, Set.of, Map.of)", desc: "한 번 만든 뒤에는 추가·삭제·수정이 불가능한 읽기 전용 컬렉션. 실수로 값을 바꾸려 하면 오류(UnsupportedOperationException)가 나며, null(빈 값)도 넣을 수 없다." },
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
      "변수를 선언할 때는 List, Set, Map처럼 큰 틀(인터페이스)로 적어 두고, new ArrayList<>()처럼 실제 구현체만 오른쪽에서 정해 두면 나중에 다른 종류로 갈아타기 쉽다.",
      "for 반복문 안에서 list.contains()나 list.indexOf()를 계속 호출하고 있다면, 미리 Set이나 Map으로 바꿔서 속도를 크게 높일 수 없는지 확인한다.",
      "메서드 밖으로 목록을 돌려줄 때는 호출한 쪽에서 함부로 수정하지 못하도록 List.copyOf() 같은 불변 컬렉션으로 감싸서 내보내는 편이 안전하다.",
      "List.of()는 null을 허용하지 않고 수정도 안 되며, Arrays.asList()는 크기를 늘리거나 줄일 수 없다. 값을 추가·삭제해야 한다면 new ArrayList<>(...)로 새로 감싸서 쓴다.",
    ],
    qa: [
      {
        q: "ArrayList와 LinkedList는 언제 무엇을 쓰나요?",
        a: "대부분의 경우 ArrayList를 씁니다. ArrayList는 데이터가 메모리에 나란히 붙어 있어 몇 번째 데이터를 꺼내든 한 번에 찾고 CPU 캐시 효율도 좋습니다. 반면 LinkedList는 데이터마다 다음 위치를 가리키는 연결 고리를 따로 들고 있어 메모리를 더 쓰고, 중간 위치로 이동하는 데 시간이 오래 걸려 실무에서는 거의 쓰지 않습니다.",
      },
      {
        q: "HashMap과 TreeMap의 가장 큰 차이는 무엇인가요?",
        a: "HashMap은 속도에 집중해 평균 한 번(O(1))에 데이터를 찾지만 키의 순서가 보장되지 않습니다. TreeMap은 데이터를 넣을 때마다 정렬 상태를 유지하므로 조금 더 시간이 걸리지만(O(log n)), 정렬된 순서로 꺼내거나 특정 구간을 찾는 범위 조회가 가능합니다.",
      },
    ],
    related: ["HashMap 내부 동작", "equals와 hashCode", "배열", "Comparable과 Comparator"],
  },

  "equals와 hashCode": {
    summary: "equals는 두 객체가 '내용이 같은지' 비교하는 기준이고, hashCode는 HashMap·HashSet이 데이터를 어느 서랍(버킷)에 넣을지 정하는 번호표다. 내용이 같다고 판단된 두 객체(equals가 true)는 반드시 같은 번호표(hashCode)를 가져야 컬렉션이 제대로 동작한다.",
    level: "중급",
    tags: ["컬렉션", "객체지향"],
    updated: "2026-12-10",
    analogy:
      "큰 도서관에서 책을 찾는 과정을 떠올리면 쉽다. 사서는 먼저 책의 분류번호(hashCode)를 보고 해당 서가로 간 뒤, 그 서가 안에서 책 제목과 저자(equals)를 하나씩 확인해 원하는 책을 찾는다. 만약 내용도 제목도 똑같은 책인데 분류번호(hashCode)가 다르게 붙어 있으면, 사서는 엉뚱한 서가만 뒤지고 '그런 책은 없다'고 말하게 된다.",
    why: "실무에서 회원이나 상품 객체를 HashSet에 넣었는데 똑같은 데이터가 중복 제거되지 않거나, HashMap에 분명히 넣은 키로 꺼내려는데 null(없음)이 나오는 당황스러운 버그가 자주 생긴다. 대부분 equals만 고치고 hashCode를 같이 고치지 않았거나, 컬렉션에 넣은 뒤에 객체 안의 값(예: 가격, 이름)이 바뀌어 버린 경우다.",
    flow: [
      { title: "1. hashCode로 서랍(버킷) 위치 계산", desc: "set.contains(x)나 map.get(x)를 호출하면 먼저 x.hashCode() 값으로 어느 칸을 열어 볼지 정한다." },
      { title: "2. 그 서랍 안에서 equals로 정확히 비교", desc: "해당 칸에 들어 있는 객체들과 x.equals(...)를 하나씩 비교해 진짜 같은 객체가 있는지 확인한다." },
      { title: "3. 규약을 어겼을 때 생기는 일", desc: "equals는 true인데 hashCode가 다르면 아예 다른 서랍을 뒤지기 때문에 '같은 객체가 없다'는 잘못된 결과가 나온다." },
      { title: "4. 넣은 뒤 값이 바뀔 때 생기는 일", desc: "hashCode 계산에 쓰던 필드를 컬렉션에 넣은 뒤 수정하면, 객체는 옛날 서랍에 그대로 있는데 찾는 쪽은 새 서랍을 뒤져 영영 못 찾게 된다." },
    ],
    flowNote:
      "반대로 서로 다른 두 객체의 hashCode가 우연히 같을 수 있는데(해시 충돌), 이 경우에는 같은 서랍 안에서 equals로 다시 구분하므로 동작에는 문제가 없다. 다만 모든 객체가 똑같은 hashCode만 돌려주면 수만 개의 데이터가 한 서랍에 다 몰려 결국 하나씩 다 뒤져야 하므로 속도가 크게 느려진다.",
    concepts: [
      { term: "동일성(==) vs 동등성(equals)", desc: "동일성(==)은 메모리상 완전히 같은 하나의 객체인지(같은 집 주소인지)를 묻고, 동등성(equals)은 서로 다른 객체라도 안에 든 값이 같은지(같은 내용물인지)를 묻는다." },
      { term: "equals 규약", desc: "자기 자신과는 항상 true여야 하고, A가 B와 같으면 B도 A와 같아야 하며, null과 비교하면 무조건 false를 돌려주어야 한다는 기본 약속." },
      { term: "hashCode 규약", desc: "equals로 같다고 판단된 두 객체는 반드시 같은 정수(hashCode)를 반환해야 하고, 객체의 핵심 값이 바뀌지 않는 한 부를 때마다 같은 숫자가 나와야 한다." },
      { term: "JPA 엔티티에서의 동등성", desc: "데이터베이스 테이블과 연결되는 JPA 엔티티는 보통 기본 키(id)로 같고 다름을 판단하지만, DB에 저장하기 전에는 id가 null이고 프록시(가짜 대리 객체)가 끼어들 수 있어 일반 객체보다 훨씬 조심해서 작성해야 한다." },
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
      "equals와 hashCode를 만들 때는 상품 코드(sku)나 주민번호처럼 절대 바뀌지 않는 고유 식별 필드만 사용한다.",
      "직접 손으로 짜다 실수하기 쉬우므로 개발 도구(IDE)의 자동 생성 기능이나 Java의 record 문법을 활용하는 것이 안전하다. 단, JPA 엔티티에 Lombok(코드를 자동 생성해 주는 라이브러리)의 @EqualsAndHashCode나 @Data를 무턱대고 붙이면 연관된 다른 테이블 데이터까지 불러오다 무한 루프나 성능 문제가 생길 수 있으니 피한다.",
      "엔티티를 Set에 담아 중복을 거르거나 두 엔티티를 직접 비교할 일이 없다면, 굳이 equals/hashCode를 재정의하지 않고 기본 동작을 쓰는 것도 좋은 선택이다.",
    ],
    qa: [
      {
        q: "equals를 재정의할 때 왜 꼭 hashCode도 함께 재정의해야 하나요?",
        a: "HashMap이나 HashSet은 빠른 검색을 위해 먼저 hashCode로 저장 위치(버킷)를 찾고, 그 안에서만 equals로 비교하기 때문입니다. equals만 고치고 hashCode를 그대로 두면, 내용은 같아도 두 객체의 hashCode가 달라 서로 다른 칸에 들어가 버려 중복 제거도 안 되고 조회도 실패합니다.",
      },
    ],
    related: ["HashMap 내부 동작", "Object 클래스 메서드", "List·Set·Map 비교", "불변 객체"],
  },

  "Comparable과 Comparator": {
    summary: "Comparable은 객체 스스로 '우리의 기본 정렬 순서는 이거야'라고 정해 두는 규칙이고, Comparator는 필요할 때마다 밖에서 '이번엔 이 기준으로 줄 세워 줘'라고 건네는 임시 정렬 기준이다. Java가 기본 제공하는 Comparator 조합 메서드를 쓰면 여러 조건이 섞인 정렬도 한두 줄로 안전하게 짤 수 있다.",
    level: "기초",
    tags: ["컬렉션", "정렬"],
    updated: "2026-12-10",
    analogy:
      "학교에서 학생들의 기본 줄 서기 기준은 출석 번호(Comparable)다. 그런데 체육 시간에는 키 순서로, 성적 발표 날에는 점수 순서로 다시 줄을 세워야 할 때가 있다. 이렇게 상황에 따라 외부에서 새로 지정해 주는 다양한 기준이 바로 Comparator다.",
    why: "게시글 최신순, 상품 가격 낮은순, 리뷰 많은순처럼 목록 정렬은 어느 서비스에나 들어간다. 초보자가 자주 하는 실수가 두 수의 차(a.age - b.age)로 비교하다 큰 숫자에서 계산이 꼬이거나(오버플로), 날짜 같은 값에 null이 들어 있어 정렬 도중 프로그램이 멈추는(NullPointerException) 것이다. Comparator 도구를 제대로 알면 이런 버그 없이 깔끔한 정렬 코드를 짤 수 있다.",
    flow: [
      { title: "1. 정렬 숫자의 약속 이해하기", desc: "두 값 a, b를 비교해 음수가 나오면 a가 앞, 0이면 같은 순서, 양수가 나오면 b가 앞에 오도록 배치한다." },
      { title: "2. 기본 정렬 (Comparable)", desc: "String이나 Integer처럼 클래스 자체가 Comparable을 구현하고 있으면 별도 기준을 주지 않아도 sort()나 TreeSet이 알아서 정렬한다." },
      { title: "3. 상황별 정렬 (Comparator)", desc: "list.sort(Comparator.comparing(User::age))처럼 원하는 필드만 쏙 뽑아 정렬 기준을 즉석에서 전달한다." },
      { title: "4. 다중 조건과 역순", desc: "thenComparing()으로 2차·3차 정렬 기준을 꼬리처럼 이어 붙이고, reversed()로 내림차순으로 뒤집는다." },
    ],
    flowNote:
      "Java의 객체 정렬 방식(TimSort)은 값이 똑같은 원소들의 원래 앞뒤 순서를 망가뜨리지 않는 '안정 정렬'이다. 덕분에 '이름순으로 먼저 정렬한 뒤 나이순으로 정렬'해도 나이가 같은 사람들끼리는 이름순이 그대로 유지되어 결과를 예측하기 쉽다.",
    concepts: [
      { term: "Comparable<T>", desc: "클래스 내부에 compareTo(T o) 메서드를 구현해 '기본 순서'를 못 박아 두는 인터페이스. String, Integer, LocalDate 등이 이미 구현하고 있다." },
      { term: "Comparator<T>", desc: "클래스 바깥에서 compare(T a, T b) 규칙을 만들어 건네줄 때 쓰는 인터페이스. 메서드가 하나뿐이라 람다식이나 메서드 참조(::)로 짧게 적을 수 있다." },
      { term: "comparing / thenComparing", desc: "객체에서 비교할 값(나이, 이름 등)을 꺼내 정렬 기준을 만들고, 동점일 때 따질 다음 기준을 계속 이어 붙여 주는 편의 메서드." },
      { term: "nullsFirst / nullsLast", desc: "비교할 값 중에 null(빈 값)이 섞여 있어도 오류가 나지 않도록 null을 맨 앞이나 맨 뒤로 안전하게 보내 주는 보조 메서드." },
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
      "숫자를 비교할 때 (a, b) -> a - b처럼 뺄셈을 쓰면 음수와 양수가 섞일 때 정수 범위를 넘어(오버플로) 순서가 거꾸로 뒤집힐 수 있으니 반드시 Integer.compare나 Comparator.comparingInt를 쓴다.",
      "데이터베이스에서 가져오는 목록이라면 자바 메모리로 다 끌고 와서 정렬하기보다 DB 쿼리(ORDER BY) 단계에서 정렬해 가져오는 편이 훨씬 빠르다. 특히 페이지 나누기(페이징)가 들어간다면 DB 정렬이 필수다.",
      "TreeSet이나 TreeMap은 compareTo 결과가 0이면 두 객체를 '완전히 같은 것'으로 보고 하나를 버리므로, compareTo가 0을 주는 기준과 equals가 true를 주는 기준은 서로 맞추는 편이 안전하다.",
    ],
    qa: [
      {
        q: "Comparable과 Comparator의 차이는 무엇이고 언제 무엇을 쓰나요?",
        a: "Comparable은 클래스 자신이 compareTo를 구현해 딱 하나의 기본 정렬 기준을 가질 때 쓰고, Comparator는 외부에서 정렬 기준을 따로 만들어 넘겨줄 때 씁니다. 날짜나 버전 번호처럼 누가 봐도 기본 순서가 하나뿐이면 Comparable을 구현하고, 관리자 화면처럼 이름순·가입일순·나이순 등 상황에 따라 기준이 바뀐다면 Comparator를 씁니다.",
      },
    ],
    related: ["List·Set·Map 비교", "람다와 함수형 인터페이스", "중간·최종 연산"],
  },

  "중간·최종 연산": {
    summary: "Java의 Stream(스트림)은 목록의 데이터를 컨베이어 벨트처럼 흘려보내면서 걸러 내기(filter)와 모양 바꾸기(map) 같은 중간 작업을 연결해 두고, 마지막에 결과 모으기(collect 등)를 부르는 순간 한꺼번에 실행하는 도구다. 중간 작업들은 최종 작업이 호출되기 전까지 실제로 움직이지 않는다(게으른 연산).",
    level: "중급",
    tags: ["Stream", "함수형"],
    updated: "2026-12-10",
    analogy:
      "공장의 자동화 컨베이어 벨트를 떠올리면 된다. '불량품 빼기(filter)', '상표 붙이기(map)' 같은 작업대를 벨트 위에 미리 세팅해 두더라도, 마지막에 '출하 시작(collect)' 버튼을 누르기 전에는 벨트가 전혀 돌지 않는다. 버튼을 딱 누르는 순간 물건 하나가 모든 작업대를 차례로 지나간 뒤 다음 물건이 출발한다.",
    why: "예전에는 조건에 맞는 데이터를 골라 이름을 뽑아내려면 for 문과 if 문을 여러 겹 중첩해서 써야 했다. 스트림을 쓰면 '무엇을 걸러서 무엇으로 바꾼다'는 의도가 글 읽듯이 한눈에 들어온다. 하지만 마지막 버튼을 눌러야 실행된다는 점과 한 번 쓴 스트림은 재사용할 수 없다는 성질을 모르면 '디버깅용 peek 로그가 안 찍혀요', '스트림을 두 번 쓰니 에러가 나요' 같은 문제로 헤매게 된다.",
    flow: [
      { title: "1. 스트림 열기 (생성)", desc: "list.stream()이나 IntStream.range() 등으로 데이터를 흘려보낼 파이프를 만든다." },
      { title: "2. 중간 연산 연결하기", desc: "filter(조건 거르기), map(값 바꾸기), flatMap(중첩 목록 펼치기), sorted(정렬) 등을 점(.)으로 이어 붙인다. 아직은 계획만 세운 상태라 실행되지 않는다." },
      { title: "3. 최종 연산으로 실행하기", desc: "toList(), collect(), count(), sum(), findFirst(), forEach() 같은 최종 연산을 부르는 순간 비로소 파이프라인이 돌아간다." },
      { title: "4. 원소 하나씩 끝까지 통과하기", desc: "모든 데이터를 filter에 다 통과시킨 뒤 map으로 넘기는 게 아니라, 첫 번째 원소가 filter → map → 다음 단계를 끝까지 통과한 뒤 두 번째 원소가 들어온다(전체 정렬인 sorted 등은 예외)." },
    ],
    flowNote:
      "findFirst(첫 번째 찾기), anyMatch(하나라도 맞는지 보기), limit(앞에서 N개만 자르기) 같은 최종 연산은 원하는 답을 찾는 즉시 뒤의 데이터를 보지 않고 멈춘다(단락 연산). 덕분에 끝이 없는 무한 스트림에서도 안전하게 원하는 개수만 꺼내 쓸 수 있다.",
    concepts: [
      { term: "게으른 평가 (지연 연산)", desc: "중간 연산을 적어 둔 시점에는 아무 일도 하지 않고 기다렸다가, 최종 연산이 호출될 때 필요한 만큼만 계산을 수행하는 똑똑한 동작 방식." },
      { term: "일회성 소비", desc: "스트림은 물이 한 번 흘러가면 끝나는 파이프와 같아서, 최종 연산을 한 번 끝낸 스트림 변수를 다시 쓰려고 하면 오류(IllegalStateException)가 난다." },
      { term: "flatMap", desc: "원소 하나가 또 다른 목록을 품고 있을 때(예: 주문 1건 안에 상품 여러 개), 겹겹이 쌓인 목록을 평평하게 한 줄로 쫙 펼쳐 주는 연산." },
      { term: "기본형 스트림 (IntStream, LongStream)", desc: "일반 Stream<Integer>는 숫자를 객체 상자에 감싸느라(박싱) 메모리를 더 쓰지만, IntStream·LongStream은 순수 숫자로 바로 다루면서 sum(), average() 같은 합계 기능도 기본 제공한다." },
      { term: "toList() (Java 16+)", desc: "스트림 결과를 가장 간단하게 리스트로 받아 오는 최종 연산. 단, 이렇게 만들어진 리스트는 나중에 값을 추가하거나 수정할 수 없는 읽기 전용이다." },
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
      "스트림을 돌리면서 바깥에 만들어 둔 다른 리스트에 몰래 add() 하는 등 외부 상태를 건드리지 말고, 결과는 반드시 toList()나 collect()로 깨끗하게 받아 낸다.",
      "무조건 스트림이 좋은 것은 아니다. 중간에 조건을 만나면 바로 빠져나와야 하거나(break) 아주 단순한 반복문은 일반 for 문이 오히려 읽기 쉽고 빠를 수 있다.",
      "값 변환(map)보다 조건 거르기(filter)를 먼저 적으면, 애초에 버릴 데이터는 변환 작업까지 할 필요가 없어 성능상 유리하다.",
      "중간 과정을 눈으로 확인하고 싶을 때 peek()를 끼워 넣을 수 있는데, 마지막에 최종 연산이 없으면 peek()도 아예 실행되지 않는다는 점을 기억한다.",
    ],
    qa: [
      {
        q: "스트림의 지연 연산(게으른 평가)이란 무엇이고 어떤 장점이 있나요?",
        a: "filter나 map 같은 중간 연산은 부르자마자 데이터를 처리하지 않고 실행 계획만 세워 두었다가, collect나 findFirst 같은 최종 연산을 부를 때 원소를 하나씩 파이프에 통과시키며 실행하는 방식입니다. 이 덕분에 findFirst나 limit처럼 앞에서 몇 개만 찾으면 되는 경우 나머지 수만 개 데이터는 아예 건드리지 않고 바로 끝낼 수 있어 불필요한 계산을 크게 줄여 줍니다.",
      },
    ],
    related: ["Collectors", "람다와 함수형 인터페이스", "병렬 스트림 주의점"],
  },

  "Collectors": {
    summary: "Collectors는 스트림 파이프라인 끝에서 흘러나온 데이터를 리스트·집합·맵·그룹별 통계·하나의 문자열 등 원하는 그릇에 깔끔하게 담아 주는 마무리 도구 모음이다. groupingBy, toMap, joining 같은 메서드만 익혀도 복잡한 통계·분류 코드를 몇 줄 만에 짤 수 있다.",
    level: "중급",
    tags: ["Stream", "집계"],
    updated: "2026-12-10",
    analogy:
      "공장 컨베이어 벨트 끝자락에 놓인 '맞춤형 포장 상자 세트'다. 라인을 타고 나온 물건들을 '색깔별 칸막이 상자에 담기(groupingBy)', '합격·불합격 두 박스로만 나누기(partitioningBy)', '이름표 붙인 사물함에 하나씩 넣기(toMap)', '하나의 긴 줄로 묶어 포장하기(joining)' 중 원하는 포장 방식을 골라 collect()에 넘겨주는 것이다.",
    why: "실무에서 가장 많이 짜는 코드 중 하나가 '회원별 주문 금액 합계 구하기', '주문 상태별 건수 세기', '목록을 ID로 바로 찾을 수 있는 Map으로 바꾸기'다. 이걸 매번 for 문과 HashMap으로 직접 짜면 코드가 길어지고 키가 없을 때 빈 리스트를 새로 넣는 등 실수하기 쉽다. Collectors를 쓰면 의도가 명확하고 실수도 줄어든다(다만 toMap에서 같은 키가 겹칠 때 나는 오류는 꼭 대비해야 한다).",
    flow: [
      { title: "1. 목록이나 집합으로 모으기", desc: "toList(), toSet(), 혹은 특정 종류의 컬렉션(예: TreeSet)을 원할 땐 toCollection(TreeSet::new)을 쓴다." },
      { title: "2. 키-값 짝꿍(Map) 만들기", desc: "toMap(키 뽑기, 값 뽑기, 키가 겹칠 때 합치는 규칙)으로 빠른 조회용 사전을 만든다." },
      { title: "3. 기준별로 묶어서 통계 내기", desc: "groupingBy(묶을 기준, 묶은 뒤 처리할 방식)로 '상태별 건수', '사용자별 합계' 같은 그룹 결과를 만든다." },
      { title: "4. 두 그룹 나누기·문자열 합치기", desc: "참/거짓 딱 두 갈래로 나눌 땐 partitioningBy, 쉼표 등으로 이어 붙인 문자열을 만들 땐 joining(\", \")을 쓴다." },
    ],
    flowNote:
      "groupingBy를 쓸 때 두 번째 인자(하위 수집기)를 잘 활용하면 무궁무진하게 응용할 수 있다. 두 번째 인자를 비워 두면 기본으로 그룹별 리스트(List)가 만들어지지만, counting()을 넣으면 개수, summingLong()을 넣으면 합계, toSet()을 넣으면 중복 없는 집합이 바로 완성된다.",
    concepts: [
      { term: "toMap", desc: "스트림 원소를 Map의 키와 값으로 짝지어 담는다. 주의할 점은 같은 키가 두 번 등장하면 즉시 오류(IllegalStateException)가 난다는 것인데, 세 번째 인자로 '둘 중 무엇을 남길지(병합 함수)'를 적어 주면 안전하다." },
      { term: "groupingBy", desc: "지정한 기준(예: 주문 상태, 부서명)별로 데이터를 묶어 Map을 만든다. 두 번째 인자를 추가해 그룹 안의 개수나 합계까지 한 번에 구할 수 있다." },
      { term: "partitioningBy", desc: "조건(참 또는 거짓)에 따라 딱 두 그룹(Map<Boolean, List<T>>)으로 나눈다. '10만 원 이상 고액 주문 vs 일반 주문'처럼 이분법 분류에 딱 맞는다." },
      { term: "teeing (Java 12+)", desc: "스트림을 한 번만 돌면서 두 가지 다른 수집기에 동시에 넣은 뒤 마지막에 두 결과를 합친다. 예를 들어 한 번에 최솟값과 최댓값을 함께 구할 때 유용하다." },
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
      "toMap을 쓸 때는 키가 절대 겹치지 않는다고 100% 확신할 때만 인자 두 개짜리를 쓰고, 조금이라도 겹칠 가능성이 있다면 세 번째 인자(충돌 시 처리 방법)를 꼭 넣어 둔다. 또한 값(Value)으로 뽑은 데이터가 null이면 NullPointerException이 나니 주의한다.",
      "groupingBy 결과를 만든 뒤 넣은 순서나 키 정렬 순서가 중요하다면, 가운데 인자로 LinkedHashMap::new나 TreeMap::new를 지정해 원하는 Map 종류를 고를 수 있다.",
      "데이터가 수십만 건 이상으로 아주 많을 때는 자바 애플리케이션 메모리로 전부 가져와 Collectors로 집계하기보다, 데이터베이스 쿼리의 GROUP BY로 먼저 계산해서 결과만 받아 오는 편이 훨씬 효율적이다.",
    ],
    qa: [
      {
        q: "Collectors.toMap을 사용할 때 실무에서 가장 자주 겪는 함정은 무엇인가요?",
        a: "첫째는 키 중복입니다. 같은 키가 두 번 나오면 병합 규칙이 없을 때 IllegalStateException이 발생하므로 세 번째 인자로 기존 값과 새 값 중 무엇을 쓸지 지정해 두는 것이 안전합니다. 둘째는 값(Value)이 null일 때 내부적으로 HashMap.merge 동작 때문에 NullPointerException이 발생하는 점입니다. 순서 유지가 필요하면 네 번째 인자로 LinkedHashMap::new 등을 넘겨주어야 합니다.",
      },
    ],
    related: ["중간·최종 연산", "List·Set·Map 비교", "병렬 스트림 주의점"],
  },

  "병렬 스트림 주의점": {
    summary: "parallelStream()은 여러 일꾼(스레드)에게 데이터를 나눠 주어 동시에 계산하게 만드는 기능이다. 하지만 프로그램 전체가 함께 쓰는 공용 일꾼 대기실을 빌려 쓰고 데이터를 쪼개고 다시 합치는 준비 비용도 커서, 웹 서버에서는 오히려 전체 응답이 느려지거나 장애로 이어질 위험이 커 거의 쓰지 않는다.",
    level: "심화",
    tags: ["Stream", "동시성", "성능"],
    updated: "2026-12-10",
    analogy:
      "이삿짐을 친구 10명과 함께 나르면 무조건 빠를 것 같지만, 막상 상자가 3개뿐이라면 누가 뭘 들지 회의하고 다시 모으는 시간이 더 오래 걸린다. 더 큰 문제는 그 10명의 친구가 내 이사용 전담 인력이 아니라 회사 전체가 나눠 쓰는 공용 인력(공용 스레드 풀)이라는 점이다. 내가 오래 걸리는 이사에 친구들을 다 묶어 두면, 정작 급한 다른 부서 일까지 전부 멈춰 버린다.",
    why: "초보 개발자가 '데이터가 많으니 parallelStream()만 붙이면 공짜로 빨라지겠지'라고 생각하고 적용했다가, 오히려 순차 실행보다 느려지거나 바깥 리스트에 결과를 모으다 데이터가 몇 개씩 사라지는 버그를 겪는다. 심하면 외부 API 호출에 병렬 스트림을 썼다가 서버 전체의 공용 일꾼이 막혀 다른 요청까지 멈추는 대형 장애가 난다. 그래서 쓰는 법보다 '언제 쓰면 안 되는지' 아는 것이 훨씬 중요하다.",
    flow: [
      { title: "1. 데이터 조각내기 (분할)", desc: "원본 데이터를 여러 조각으로 나눈다. ArrayList나 배열은 반씩 뚝뚝 잘라 내기 쉽지만, LinkedList나 Stream.iterate는 한 칸씩 따라가야 해서 나누는 것 자체가 느리다." },
      { title: "2. 공용 일꾼 풀에서 처리하기", desc: "따로 지정하지 않는 한 JVM(자바 실행 환경) 전체가 공유하는 공용 대기실(ForkJoinPool.commonPool, 보통 CPU 코어 수 - 1개)의 스레드들이 작업을 나눠 맡는다." },
      { title: "3. 부분 결과 다시 합치기", desc: "각 일꾼이 계산한 조각 결과를 하나로 모은다. 모으는 과정이 복잡하거나 비용이 크면 나눠서 얻은 속도 이득이 사라진다." },
      { title: "4. 순서 보장 연산의 함정", desc: "forEachOrdered나 findFirst, limit처럼 원래 순서를 꼭 지켜야 하는 작업이 들어가면 일꾼들이 앞사람 끝날 때까지 기다려야 해서 병렬 효과가 크게 떨어진다." },
    ],
    flowNote:
      "웹 서버(Spring MVC 등)는 이미 사용자 요청이 들어올 때마다 각자 다른 스레드를 배정받아 동시에 일하고 있다. 그런데 한 요청이 병렬 스트림으로 공용 일꾼들을 싹 독차지하면, 동시에 들어온 다른 사용자의 요청들이 줄줄이 기다리게 된다. 특히 DB 조회나 외부 HTTP 호출처럼 응답을 기다리는 작업(I/O)을 병렬 스트림에 넣으면 공용 일꾼들이 아무것도 못 하고 묶여(블로킹) 서버 전체가 먹통이 될 수 있다.",
    concepts: [
      { term: "공용 풀 (ForkJoinPool.commonPool)", desc: "자바 프로그램 전체가 기본으로 함께 쓰는 병렬 작업자 모임. 별도 설정 없이 parallelStream()을 쓰면 모두 이곳의 일꾼을 데려다 쓴다." },
      { term: "NQ 모델 (경험칙)", desc: "데이터 개수(N) × 데이터 하나를 계산하는 비용(Q)이 대략 1만 이상으로 충분히 무거워야, 나누고 합치는 비용을 떼고도 병렬화가 이득이 된다는 기준." },
      { term: "스레드 안전하지 않은 부수효과", desc: "병렬 스트림 안에서 바깥에 있는 ArrayList에 값을 add()처럼 동시에 손대면 여러 일꾼이 한꺼번에 덮어쓰면서 데이터가 유실되거나 배열 오류(ArrayIndexOutOfBoundsException)가 터진다." },
      { term: "결합 법칙", desc: "여러 조각의 계산 결과를 나중에 합칠 때(reduce), 앞뒤로 어떻게 묶어 계산하든 항상 같은 답이 나와야 병렬 실행에서도 엉뚱한 값이 나오지 않는다(예: 덧셈은 성립, 뺄셈은 불가)." },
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
      "웹 애플리케이션의 일반적인 요청 처리 코드에서는 특별한 이유가 없는 한 병렬 스트림을 쓰지 않는다.",
      "정말 빨라지는지 감으로 추측하지 말고, JMH(자바 성능 측정 도구) 같은 벤치마크 도구로 일반 스트림과 속도를 직접 비교 측정해 본 뒤에 적용한다.",
      "외부 API 여러 곳을 동시에 호출하는 등 기다림이 긴 입출력(I/O) 작업을 병렬로 처리하고 싶다면, 병렬 스트림 대신 전용 스레드 풀(ExecutorService)이나 Java 21의 가상 스레드(Virtual Thread)를 사용한다.",
    ],
    qa: [
      {
        q: "병렬 스트림(parallelStream)을 함부로 쓰면 왜 위험한가요?",
        a: "첫째, JVM 전체가 공유하는 공용 스레드 풀(ForkJoinPool.commonPool)을 쓰기 때문에, 한 작업이 스레드를 오래 붙잡으면 다른 작업이나 다른 사용자 요청까지 지연됩니다. 둘째, 외부 API나 DB 호출 같은 I/O 대기 작업에 쓰면 공용 스레드가 블로킹되어 서버 전체 성능이 급락합니다. 셋째, 데이터를 나누고 합치는 비용 때문에 양이 적거나 연산이 가벼우면 일반 스트림보다 오히려 느리고, 공유 리스트를 직접 수정하면 데이터가 유실됩니다. 따라서 독립적이고 아주 무거운 CPU 계산에만 측정 후 제한적으로 써야 합니다.",
      },
    ],
    related: ["중간·최종 연산", "ExecutorService", "CompletableFuture", "Virtual Thread"],
  },
};
