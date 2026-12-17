import type { Article } from "../types";

/** Infra 탭: 면접에 자주 나오는 DB·캐시·메시지 큐 주제 */
export const INFRA_INTERVIEW_ARTICLES: Record<string, Article> = {
  "인덱스": {
    summary: "인덱스(Index)는 데이터베이스에서 원하는 데이터를 처음부터 끝까지 다 뒤지지 않고 한 번에 찾아낼 수 있게 미리 순서대로 정리해 둔 '목차'다. 덕분에 검색은 아주 빨라지지만, 데이터를 새로 넣거나 수정할 때마다 목차도 같이 고쳐야 해서 저장 속도는 조금 느려지고 공간도 더 쓴다.",
    level: "중급",
    tags: ["DB", "MySQL", "성능"],
    updated: "2026-12-10",
    analogy:
      "1,000쪽짜리 두꺼운 전공 책에서 '트랜잭션'이라는 단어를 찾는다고 생각해 보자. 1쪽부터 한 장씩 다 넘기면 몇 시간이 걸리겠지만, 책 맨 뒤의 '찾아보기(색인)'에서 가나다순으로 '트랜잭션 - 412쪽'을 확인하면 단 몇 초 만에 펼칠 수 있다. 대신 책에 새로운 내용이 추가될 때마다 맨 뒤 찾아보기의 쪽 번호도 함께 수정해야 하는 번거로움이 생긴다.",
    why: "서비스 초기에는 데이터가 몇백 건뿐이라 인덱스 없이도 금방 검색된다. 하지만 회원이 늘어나 데이터가 수백만, 수천만 건이 되면 인덱스가 없을 때 검색 한 번에 10초 넘게 걸리며 사이트 전체가 멈춘 것처럼 느려진다. 실제로 서비스가 느려져 원인을 찾아보면, 인덱스를 안 걸었거나 만들어 둔 인덱스를 활용하지 못하는 SQL(데이터베이스 질의어) 때문인 경우가 대부분이다.",
    flow: [
      { title: "1. 길 찾기 계획 세우기", desc: "사용자가 '이메일이 a@b.com인 회원 찾아줘'라고 요청하면, 데이터베이스의 똑똑한 안내원(옵티마이저)이 목차(인덱스)를 쓸지 아니면 표 전체를 다 훑을지 더 빠른 길을 계산한다." },
      { title: "2. 나무 꼭대기에서 방향 잡기", desc: "인덱스는 보통 'B+Tree(비플러스 트리)'라는 거꾸로 된 나무 모양 표지판으로 되어 있다. 맨 위 갈림길에서 'a로 시작하니까 왼쪽' 식으로 3~4번만 내려가면 수천만 건 중에서도 원하는 구역을 바로 좁혀낸다." },
      { title: "3. 맨 아래 쪽에서 번호표 찾기", desc: "나무의 맨 아래 줄(리프 노드)에는 값이 가나다/숫자 순서로 가지런히 정렬되어 있다. 여기서 'a@b.com'을 찾으면 그 옆에 적힌 실제 회원의 고유 번호(PK, 기본 키)를 얻는다." },
      { title: "4. 번호표로 실제 데이터 꺼내기", desc: "얻은 고유 번호(PK)를 들고 실제 데이터가 보관된 서랍으로 가서 회원의 이름, 나이 등 나머지 정보를 꺼낸다. 만약 내가 원한 정보(예: 이메일, 가입일)가 목차 안에 이미 다 들어 있다면 서랍까지 갈 필요 없이 여기서 바로 끝난다(이를 '커버링 인덱스'라고 한다)." },
    ],
    flowNote:
      "B+Tree 인덱스의 맨 아래 줄(리프 노드)은 서로 옆으로 기차처럼 이어져 있다. 그래서 '특정 날짜 이상'이나 '최신순 정렬'처럼 범위로 찾거나 줄을 세워야 할 때도 맨 앞 위치만 딱 찾은 뒤 옆 칸으로 쭉 따라가기만 하면 되어 아주 빠르다.",
    concepts: [
      { term: "B+Tree (비플러스 트리)", desc: "인덱스를 저장할 때 가장 널리 쓰는 나무 모양의 구조다. 위쪽 가지는 '어느 방향으로 갈지' 알려주는 이정표 역할만 하고, 맨 아래 줄에만 실제 값이 순서대로 모여 있어 검색과 범위 조회가 모두 빠르다." },
      { term: "클러스터드 인덱스 (Clustered Index)", desc: "실제 데이터 자체가 고유 번호(PK, 기본 키) 순서대로 차곡차곡 정렬되어 저장되는 본체 서랍장이다. 데이터가 실제로 줄 서 있는 방식이므로 한 테이블에 딱 하나만 존재할 수 있다." },
      { term: "보조 인덱스 (Secondary Index)", desc: "고유 번호(PK)가 아닌 다른 항목(이메일, 이름 등)으로 따로 만든 목차다. 목차에 적힌 고유 번호(PK)를 확인한 뒤 실제 서랍장을 한 번 더 열어보는 과정을 거친다." },
      { term: "복합 인덱스 (Composite Index)", desc: "두 개 이상의 항목을 묶어 만든 목차다. 예를 들어 (회원번호, 주문일) 순서로 묶으면 회원번호로 먼저 줄 세우고, 같은 회원 안에서 주문일로 정렬한다. 그래서 앞 순서인 회원번호 조건 없이 주문일만 검색하면 목차를 제대로 쓰기 어렵다." },
      { term: "카디널리티 (Cardinality)", desc: "값의 종류가 얼마나 다양한지를 뜻한다. 주민등록번호처럼 사람마다 값이 다르면 목차로 콕 집어내기 좋아 효과가 크지만, 성별(남/여)처럼 종류가 몇 개 없으면 목차를 봐도 절반을 다 뒤져야 해서 효과가 적다." },
    ],
    code: [
      {
        file: "index.sql",
        lang: "MySQL 8",
        code: `CREATE TABLE orders (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,   -- 클러스터드 인덱스
  member_id   BIGINT NOT NULL,
  status      VARCHAR(20) NOT NULL,
  created_at  DATETIME NOT NULL
);

-- 자주 쓰는 조회: 특정 회원의 주문을 최신순으로
CREATE INDEX idx_orders_member_created ON orders (member_id, created_at);

EXPLAIN SELECT id, created_at FROM orders
WHERE member_id = 42 ORDER BY created_at DESC LIMIT 20;
-- type: ref   key: idx_orders_member_created   Extra: Backward index scan; Using index
--  ↑ 인덱스 사용   ↑ 정렬도 인덱스 순서로 해결       ↑ 커버링 인덱스(테이블 안 읽음)`,
      },
      {
        file: "index-miss.sql",
        lang: "MySQL 8",
        code: `-- ❌ 인덱스를 못 타는 대표 패턴
SELECT * FROM orders WHERE created_at >= '2026-01-01';     -- 복합 인덱스 첫 컬럼(member_id)이 없음
SELECT * FROM orders WHERE DATE(created_at) = '2026-12-10'; -- 컬럼에 함수를 씌움
SELECT * FROM member WHERE name LIKE '%윤규';                -- 앞이 %인 LIKE
SELECT * FROM member WHERE phone = 01012345678;             -- 문자열 컬럼에 숫자 비교(형변환)

-- ✅ 고친 예
SELECT * FROM orders
WHERE created_at >= '2026-12-10' AND created_at < '2026-12-11';  -- 범위 조건으로 바꾸기
SELECT * FROM member WHERE phone = '01012345678';              -- 타입 맞추기`,
      },
    ],
    points: [
      "인덱스는 무작정 많이 만드는 게 아니라, 검색 조건(WHERE), 테이블 연결(JOIN), 정렬(ORDER BY)에 자주 쓰이는 항목을 먼저 보고 꼭 필요한 곳에만 만든다.",
      "여러 항목을 묶어 복합 인덱스를 만들 때는 '='로 딱 떨어지게 찾는 조건을 앞에 두고, 크거나 작다(>, <) 같은 범위 조건은 뒤에 두어야 정렬 효과를 온전히 누린다.",
      "인덱스를 너무 많이 걸면 데이터를 추가(INSERT), 수정(UPDATE), 삭제(DELETE)할 때마다 모든 목차를 다 고쳐야 해서 느려지고 저장 공간도 많이 차지한다. 안 쓰는 인덱스는 과감히 지운다.",
      "전체 데이터의 20~30% 이상을 한꺼번에 읽어야 할 때는, 목차를 보고 서랍을 여러 번 여는 것보다 그냥 처음부터 끝까지 한 번 쭉 읽는 게 더 빠르다. 데이터베이스가 알아서 전체 읽기를 선택한다면 정상이다.",
      "쿼리가 왜 느린지 감으로 추측하지 말고, SQL 앞에 EXPLAIN을 붙여 데이터베이스가 실제로 인덱스를 타고 있는지 실행 계획을 먼저 확인한다.",
    ],
    qa: [
      {
        q: "인덱스는 왜 해시(Hash) 대신 B+Tree라는 구조를 주로 쓰나요?",
        a: "해시 방식은 '이메일이 정확히 a@b.com인 것'처럼 딱 일치하는 값을 한 번에 찾을 때는 아주 빠르지만, 순서대로 정렬되어 있지 않아 '오늘 이후에 가입한 사람' 같은 범위 검색이나 정렬(ORDER BY)을 할 수 없습니다. 반면 B+Tree는 데이터가 순서대로 정렬되어 있고 맨 아래 칸들이 서로 연결되어 있어, 하나를 딱 찾든 범위로 쭉 찾든 모두 빠르기 때문에 범용적으로 씁니다.",
      },
      {
        q: "복합 인덱스 (a, b)를 만들었는데 WHERE b = 10처럼 뒤의 컬럼만 검색하면 인덱스를 타나요?",
        a: "대부분 제대로 활용하지 못합니다. 전화번호부가 '성(a)'으로 먼저 정렬된 뒤 그 안에서 '이름(b)'으로 정렬되어 있는 것과 같습니다. 성(a)을 모른 채 이름(b)만으로는 책의 어느 쪽을 펼쳐야 할지 좁힐 수 없기 때문입니다. (단, MySQL 8에서는 a의 값 종류가 아주 적을 때 건너뛰며 찾는 Skip Scan 기능을 일부 쓰기도 합니다.)",
      },
      {
        q: "커버링 인덱스(Covering Index)가 왜 좋은가요?",
        a: "보통 보조 인덱스를 타면 목차에서 번호표(PK)를 찾은 뒤 실제 데이터 서랍을 한 번 더 열어야 합니다. 하지만 조회하려는 모든 항목이 목차 안에 이미 다 들어 있다면, 굳이 실제 데이터 서랍까지 가지 않고 목차만 보고 결과를 바로 내줄 수 있어 속도가 훨씬 빨라집니다. EXPLAIN 결과에 'Using index'라고 표시되면 커버링 인덱스가 적용된 것입니다.",
      },
    ],
    related: ["실행 계획", "트랜잭션과 격리 수준", "읽기 복제와 샤딩", "정규화"],
  },

  "Redis 캐시 전략": {
    summary: "자주 조회되지만 잘 바뀌지 않는 데이터를 데이터베이스(DB)보다 훨씬 빠른 메모리 저장소인 Redis(레디스)에 잠시 복사해 두고 꺼내 쓰는 방법이다. 언제 복사본을 만들고, 원본이 바뀌었을 때 언제 지울지 정하는 것이 핵심이다.",
    level: "중급",
    tags: ["Redis", "캐시", "성능"],
    updated: "2026-12-10",
    analogy:
      "음식점 주방을 떠올려 보자. 멀리 떨어진 대형 냉동 창고가 데이터베이스(DB)라면, 요리사 바로 옆에 둔 작은 조리대 냉장고가 Redis(캐시)다. 손님이 맨날 시키는 인기 메뉴 재료는 조리대 냉장고에 미리 꺼내 두어야 주문이 들어왔을 때 1초 만에 요리를 시작할 수 있다. 대신 창고에 새 재료가 들어왔을 때 조리대 냉장고의 낡은 재료를 제때 비워주지 않으면 상한 재료로 요리하게 된다.",
    why: "인기 상품 상세 정보나 공지사항처럼 수천 명의 사용자가 똑같은 내용을 계속 열어보는 API는 매번 디스크 기반 DB까지 내려가서 읽어오면 DB가 금방 지쳐 느려진다. 이때 메모리 기반 캐시를 두면 DB 부담을 몇 분의 일로 줄이고 응답 속도도 10배 이상 빨라진다. 다만 원본 DB가 수정됐는데 캐시에 옛날 값이 남아 있거나, 캐시 수명이 한꺼번에 다 되어 수많은 요청이 동시에 DB로 몰리면 오히려 장애가 날 수 있어 전략이 필요하다.",
    flow: [
      { title: "1. 빠른 메모리(Redis) 먼저 확인하기", desc: "사용자가 42번 상품을 조회하면 서버는 DB로 가기 전에 먼저 Redis에서 'product:42' 데이터가 있는지 찾아본다." },
      { title: "2. 있으면 바로 응답 (Cache Hit)", desc: "Redis에 데이터가 있으면 DB를 건드리지 않고 즉시 꺼내 보여준다. 메모리에서 읽으므로 보통 0.001초(1ms) 안팎으로 끝난다." },
      { title: "3. 없으면 DB에서 읽어오기 (Cache Miss)", desc: "Redis에 없으면 그때 비로소 DB에 가서 42번 상품 정보를 읽어온다." },
      { title: "4. 다음 손님을 위해 Redis에 저장", desc: "DB에서 가져온 값을 사용자에게 보내주면서, 다음번엔 빠르게 줄 수 있도록 유효 시간(TTL, 예: 10분)을 정해 Redis에도 넣어둔다." },
      { title: "5. 원본이 수정되면 캐시 지우기", desc: "관리자가 상품 가격을 수정하면 먼저 DB 값을 바꾼 뒤, Redis에 있던 옛날 복사본('product:42')을 지운다. 그러면 다음 사람이 조회할 때 자연스럽게 새 값으로 다시 채워진다." },
    ],
    flowNote:
      "위와 같이 '먼저 캐시를 보고, 없으면 DB에서 가져와 채우는' 방식을 Cache-Aside(캐시 어사이드) 전략이라고 부르며 실무에서 가장 많이 쓴다. 서버가 캐시와 DB를 직접 다루기 때문에 혹시 Redis가 고장 나더라도 DB에서 데이터를 읽어 서비스를 이어갈 수 있다는 큰 장점이 있다.",
    concepts: [
      { term: "Cache-Aside (읽기 중심 전략)", desc: "데이터를 읽을 때 캐시를 먼저 확인하고, 없을 때만 DB에서 읽어와 캐시에 채워 넣는 가장 기본적이고 안전한 전략이다." },
      { term: "Write-Through (동시 쓰기 전략)", desc: "데이터를 저장할 때 DB와 캐시를 항상 함께 수정한다. 캐시가 항상 최신 상태로 유지되지만, 매번 두 곳에 다 써야 해서 저장 속도는 조금 느려진다." },
      { term: "Write-Behind (모아서 쓰기 전략)", desc: "일단 빠른 캐시에만 먼저 기록해 두고, 나중에 한꺼번에 모아서 DB에 반영한다. 쓰기 속도는 엄청나게 빠르지만, DB에 옮기기 전에 캐시 서버가 꺼지면 데이터가 날아갈 위험이 있다." },
      { term: "TTL (Time To Live, 유효 시간)", desc: "캐시에 넣어 둔 데이터가 살아있는 제한 시간이다. 개발자가 실수로 캐시 삭제 코드를 빼먹었더라도, 이 시간이 지나면 알아서 사라져 옛날 데이터가 영원히 남는 사고를 막아준다." },
      { term: "캐시 스탬피드 (Cache Stampede)", desc: "인기 있는 캐시 데이터의 유효 시간(TTL)이 끝나는 바로 그 순간, 수천 명의 요청이 한꺼번에 DB로 우르르 몰려가 DB가 마비되는 현상이다." },
    ],
    code: [
      {
        file: "ProductService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository repo;

    // Cache-Aside를 어노테이션으로: 키 "product::42"로 조회, 없으면 메서드 실행 후 저장
    @Cacheable(cacheNames = "product", key = "#id")
    public ProductDto get(Long id) {
        return ProductDto.from(repo.findById(id).orElseThrow());
    }

    // 수정 후 캐시 삭제 (갱신보다 삭제가 안전: 동시 수정 시 오래된 값으로 덮어쓰는 문제를 줄인다)
    @CacheEvict(cacheNames = "product", key = "#id")
    @Transactional
    public void update(Long id, ProductUpdate req) {
        repo.findById(id).orElseThrow().apply(req);
    }
}`,
      },
      {
        file: "CacheConfig.java",
        lang: "Spring Boot 3",
        code: `@Configuration
@EnableCaching
public class CacheConfig {

    @Bean
    RedisCacheManager cacheManager(RedisConnectionFactory cf) {
        RedisCacheConfiguration base = RedisCacheConfiguration.defaultCacheConfig()
            .entryTtl(Duration.ofMinutes(10))                       // 기본 TTL
            .disableCachingNullValues()
            .serializeValuesWith(RedisSerializationContext.SerializationPair
                .fromSerializer(new GenericJackson2JsonRedisSerializer())); // JSON으로 저장

        return RedisCacheManager.builder(cf)
            .cacheDefaults(base)
            .withCacheConfiguration("product", base.entryTtl(Duration.ofMinutes(30)))
            .build();
    }
}

// redis-cli 확인
// > GET "product::42"
// "{\\"@class\\":\\"com.yg.ProductDto\\",\\"id\\":42,\\"name\\":\\"키보드\\"}"
// > TTL "product::42"
// (integer) 1793`,
      },
    ],
    points: [
      "캐시에 넣기 좋은 데이터는 '읽는 사람은 엄청나게 많은데 내용은 잘 안 바뀌고, 수정사항이 몇 초~몇 분 늦게 보여도 큰일 나지 않는 데이터'다. 반면 은행 잔액이나 쇼핑몰 재고처럼 1원, 1개라도 틀리면 안 되는 값은 캐시를 원본처럼 믿고 쓰면 안 된다.",
      "모든 캐시 데이터에는 반드시 유효 시간(TTL)을 설정한다. 혹시 모를 버그로 옛날 값이 남더라도 피해를 TTL 시간 안으로 막아주는 안전장치다.",
      "새벽에 캐시 수천 개를 한 번에 채우면 나중에 만료되는 시각도 똑같아져서 DB에 부담이 몰린다. TTL에 몇 초씩 무작위 시간(지터, Jitter)을 더하거나 빼서 만료 시점을 흩뿌려 주는 것이 좋다.",
      "존재하지 않는 상품 번호를 누군가 계속 요청하면 캐시에 값이 없으니 매번 DB까지 내려가게 된다(캐시 관통). 없는 데이터라는 사실 자체를 아주 짧은 시간(예: 30초) 캐시하거나 잘못된 요청을 앞에서 걸러낸다.",
      "Redis도 네트워크 너머에 있는 별도 서버이므로 언제든 장애가 날 수 있다. 응답 대기 시간(타임아웃)을 짧게 잡아두고, Redis 연결이 안 될 때는 에러를 내는 대신 바로 DB를 조회하도록 만들어 서비스가 멈추지 않게 한다.",
    ],
    qa: [
      {
        q: "캐시 전략에는 어떤 것들이 있고, 보통 무엇을 쓰나요?",
        a: "가장 흔히 쓰는 것은 읽을 때 캐시를 먼저 확인하고 없으면 DB에서 채우는 Cache-Aside 방식입니다. 그 외에도 쓸 때마다 DB와 캐시를 동시에 고치는 Write-Through, 캐시에만 먼저 쓰고 나중에 DB로 몰아서 반영하는 Write-Behind 방식이 있습니다. 실시간으로 정확해야 하는지, 쓰기 속도가 중요한지, 유실되어도 되는지에 따라 골라 씁니다.",
      },
      {
        q: "DB의 내용과 Redis의 내용이 서로 달라지는 문제(불일치)는 어떻게 막나요?",
        a: "데이터가 수정될 때 DB를 먼저 고친 뒤 캐시를 '새 값으로 덮어쓰기'보다 '아예 삭제'해 버리는 것이 안전합니다. 동시에 여러 수정이 일어날 때 옛날 값으로 캐시를 덮어쓰는 꼬임을 막을 수 있기 때문입니다. 여기에 더해 모든 키에 유효 시간(TTL)을 꼭 걸어 두면 시간이 지나 자연스럽게 동기화됩니다.",
      },
      {
        q: "인기 데이터 캐시가 만료되는 순간 DB로 요청이 몰리는(캐시 스탬피드) 현상은 어떻게 막나요?",
        a: "크게 세 가지 방법을 씁니다. 첫째, 만료 직전 여러 요청이 몰릴 때 한 명에게만 락(잠금)을 주어 DB를 읽게 하고 나머지는 잠깐 기다리게 합니다. 둘째, 유효 시간이 끝나기 전에 백그라운드에서 미리 새 값으로 갱신해 둡니다. 셋째, 데이터마다 만료 시간에 랜덤한 차이를 두어 한꺼번에 만료되지 않게 분산합니다.",
      },
    ],
    related: ["Redis 자료구조", "캐시 계층", "Redis 분산 락", "수평 확장"],
  },

  "Ack와 메시지 유실 방지": {
    summary: "RabbitMQ 같은 메시지 큐를 쓸 때 주문이나 알림 메시지가 중간에 감쪽같이 사라지지 않게 지키는 방법이다. '보내는 쪽의 접수 확인(Publisher Confirm)', '큐의 안전한 디스크 보관', '받는 쪽의 처리 완료 서명(Ack)' 세 단계를 모두 챙겨야 완벽하다.",
    level: "중급",
    tags: ["RabbitMQ", "메시지 큐", "신뢰성"],
    updated: "2026-12-10",
    analogy:
      "중요한 계약서를 등기 우편으로 보내는 과정과 똑같다. ① 보내는 사람은 우체국에 편지를 맡기고 반드시 '접수 영수증(Publisher Confirm)'을 받아야 안심할 수 있다. ② 우체국은 정전이 나도 편지가 없어지지 않게 내화 금고(디스크)에 보관해야 한다. ③ 받는 사람은 편지를 다 읽고 업무를 끝낸 뒤에 '수령 확인 서명(Ack)'을 해야 배달이 완전히 끝난다. 만약 서명하기 전에 받는 사람이 쓰러지면 우체국은 다른 담당자에게 편지를 다시 배달한다.",
    why: "예를 들어 사용자가 결제를 마쳐 '주문 완료' 메시지를 보냈는데 중간에 서버가 꺼져 메시지가 증발하면, 돈은 빠져나갔는데 택배는 영영 안 오는 대형 사고가 난다. 메시지 큐는 기본 설정만 쓰면 브로커 재시작이나 작업자 장애 시 메시지가 사라질 수 있어서, 실무와 면접에서는 '메시지가 중간에 안 날아가게 어떻게 보장했나요?'를 반드시 묻는다.",
    flow: [
      { title: "1. 보내는 쪽: 안전 보관 딱지 붙여 발송", desc: "주문 서버(프로듀서)가 메시지를 보낼 때 '절대 지워지면 안 되는 영속(persistent) 메시지'로 표시해서 RabbitMQ 교환기(Exchange)로 보낸다." },
      { title: "2. 접수 확인 (Publisher Confirm)", desc: "RabbitMQ가 메시지를 큐에 안전하게 담았다면 '잘 받았어(ack)'라고 알려주고, 못 담았으면 '실패했어(nack)' 또는 '보낼 큐가 없어(Return)'라고 주문 서버에 회신한다." },
      { title: "3. 브로커: 금고(디스크)에 보관", desc: "큐가 'durable(지속성)' 옵션으로 만들어져 있어야 RabbitMQ 서버가 꺼졌다 켜져도 메시지가 살아남는다. 실무에서는 여러 서버에 복제해 두는 Quorum Queue(쿼럼 큐)를 권장한다." },
      { title: "4. 받는 쪽: 꺼내서 처리하기", desc: "배송 서버(컨슈머)가 메시지를 받아 실제 배송 준비 작업을 시작한다. 작업이 끝날 때까지 이 메시지는 큐에서 지워지지 않고 '처리 중(Unacked)' 상태로 남아 있다." },
      { title: "5. 처리 완료 서명 (Consumer Ack)", desc: "배송 준비가 무사히 끝나면 '다 했으니 지워도 돼(ack)'라고 알린다. 반대로 처리 도중 배송 서버가 꺼지면 서명을 못 받았으므로 RabbitMQ가 다른 서버에 메시지를 다시 보내준다. 계속 실패하는 메시지는 별도 실패 보관함(DLQ)으로 옮긴다." },
    ],
    flowNote:
      "유실을 완벽히 막다 보면 반대로 '같은 메시지가 두 번 오는 일(중복)'이 생길 수 있다. 배송 처리는 끝났는데 '다 했어요(ack)' 신호를 보내기 직전에 서버가 꺼지면, RabbitMQ는 처리가 안 된 줄 알고 똑같은 메시지를 다시 보내기 때문이다. 그래서 받는 쪽은 같은 메시지를 두 번 받아도 문제가 없도록(예: 이미 처리한 주문 번호면 무시하기) 멱등하게 만들어야 한다.",
    concepts: [
      { term: "Publisher Confirm (발행 확인)", desc: "내가 보낸 메시지가 RabbitMQ 브로커에 무사히 도착했는지 확인장을 돌려받는 기능이다. 이걸 꺼 두면 메시지가 중간에 끊겨도 보낸 쪽은 알 길이 없다." },
      { term: "Mandatory / Return (반송 옵션)", desc: "메시지가 브로커에 도착하긴 했는데 들어갈 큐를 못 찾았을 때, 그냥 조용히 버리지 말고 보낸 쪽으로 다시 돌려보내 달라고 하는 안전장치다." },
      { term: "durable 큐 + persistent 메시지", desc: "큐 설정(durable)과 메시지 설정(persistent) 둘 다 켜져 있어야 브로커가 재시작돼도 메시지가 디스크에서 살아남는다. 둘 중 하나라도 빠지면 날아간다." },
      { term: "Consumer Ack (수신 및 처리 확인)", desc: "메시지를 받은 서버가 실제 일을 끝낸 뒤 보내는 완료 신호다. 받자마자 완료 처리되는 autoAck 옵션을 켜 두면, 일하다가 서버가 죽었을 때 메시지가 영영 사라진다." },
      { term: "DLQ (Dead Letter Queue, 실패 보관함)", desc: "아무리 다시 시도해도 계속 에러가 나는 골칫덩이 메시지를 따로 빼두는 전용 큐다. 문제 있는 메시지 하나 때문에 뒤에 줄 선 정상 메시지들이 막히는 것을 막아준다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "Spring AMQP",
        code: `spring:
  rabbitmq:
    publisher-confirm-type: correlated   # ① 브로커 수신 확인(ack/nack) 콜백 받기
    publisher-returns: true              # ② 라우팅 실패 메시지 돌려받기
    template:
      mandatory: true
    listener:
      simple:
        acknowledge-mode: auto           # ③ 리스너가 정상 종료하면 ack, 예외면 nack
        default-requeue-rejected: false  #    실패 메시지는 다시 큐에 넣지 않고 DLQ로
        retry:
          enabled: true                  #    DLQ로 보내기 전 애플리케이션에서 3번 재시도
          max-attempts: 3
          initial-interval: 1000ms`,
      },
      {
        file: "OrderMessaging.java",
        lang: "Spring AMQP",
        code: `@Configuration
class QueueConfig {
    @Bean Queue orderQueue() {
        return QueueBuilder.durable("order.created")          // 디스크에 보관
            .quorum()                                          // 여러 노드에 복제
            .deadLetterExchange("order.dlx")                  // 실패 시 DLQ로
            .build();
    }
}

@Component
@RequiredArgsConstructor
class OrderPublisher {
    private final RabbitTemplate rabbit;

    void publish(OrderCreated event) {
        CorrelationData cd = new CorrelationData(event.orderId().toString());
        rabbit.convertAndSend("order.exchange", "order.created", event, cd); // 기본이 persistent
        cd.getFuture().thenAccept(confirm -> {
            if (!confirm.isAck()) {
                log.error("브로커 수신 실패, 재발행 필요: {}", confirm.getReason());
            }
        });
    }
}

@Component
@RequiredArgsConstructor
class ShippingConsumer {
    private final ProcessedMessageRepository processed;

    @RabbitListener(queues = "order.created")
    @Transactional
    public void handle(OrderCreated event) {
        if (processed.existsById(event.orderId())) return;   // 중복 수신 대비(멱등성)
        shippingService.prepare(event.orderId());
        processed.save(new ProcessedMessage(event.orderId()));
    }   // 정상 종료 → ack, 예외 → 재시도 후 DLQ
}`,
      },
    ],
    points: [
      "메시지 유실 방지는 ① 보내는 쪽 → 브로커, ② 브로커 내부 보관, ③ 브로커 → 받는 쪽 세 구간을 모두 잠가야 완성된다. 한 군데라도 구멍이 뚫리면 거기서 메시지가 사라진다.",
      "DB에 주문을 저장한 직후 메시지를 보내려다 서버가 죽으면 DB에는 주문이 있는데 메시지는 안 나가는 틈이 생긴다. 이때는 같은 DB 트랜잭션 안에 '보낼 이벤트 기록(Outbox 테이블)'을 함께 저장해 두고, 별도로 꺼내 발행하는 패턴을 쓴다.",
      "실패한 메시지를 곧바로 원래 큐 맨 앞에 다시 넣으면(requeue=true) 같은 에러가 1초에 수백 번씩 반복되며 큐를 마비시킨다. 정해진 횟수(예: 3번)만 재시도한 뒤에는 DLQ(실패 보관함)로 넘겨야 한다.",
      "유실 방지 구조에서는 네트워크 끊김 등으로 같은 메시지가 중복 배달될 수 있다. 받는 쪽에서 메시지 ID나 주문 번호를 기록해 두고 이미 처리한 건은 건너뛰도록 방어 코드를 꼭 넣는다.",
      "한 번에 너무 많은 메시지를 미리 당겨와 쥐고 있으면(Prefetch 값이 너무 크면), 그 서버가 죽었을 때 들고 있던 수백 개의 메시지가 한꺼번에 재전달되어 시스템이 출렁인다. 적당한 크기로 제한하는 것이 좋다.",
    ],
    qa: [
      {
        q: "RabbitMQ에서 메시지가 절대 유실되지 않게 하려면 무엇을 설정해야 하나요?",
        a: "세 구간을 모두 챙겨야 합니다. 먼저 보내는 쪽(프로듀서)에서는 Publisher Confirm과 Mandatory 옵션을 켜서 브로커가 잘 받고 큐에 넣었는지 확인합니다. 다음으로 브로커에서는 durable(권장: Quorum) 큐와 persistent(영속) 메시지를 써서 디스크에 안전하게 보관합니다. 마지막으로 받는 쪽(컨슈머)에서는 autoAck를 끄고, 비즈니스 로직이 완전히 성공했을 때만 완료 신호(ack)를 보내도록 설정합니다.",
      },
      {
        q: "Ack(완료 서명) 방식을 쓰면 오히려 중복 처리가 발생할 수 있지 않나요?",
        a: "맞습니다. 작업을 다 끝내고 ack 신호를 보내기 직전에 컨슈머 서버가 다운되면, 브로커는 완료되지 않았다고 판단해 같은 메시지를 다른 컨슈머에게 한 번 더 보냅니다. 그래서 RabbitMQ는 '최소 한 번(at-least-once)' 전달을 보장하며, 대신 컨슈머 쪽에서 이미 처리한 메시지 ID를 DB에 기록해 두거나 중복 방지를 해서 몇 번을 받아도 결과가 똑같도록(멱등성) 구현해야 합니다.",
      },
      {
        q: "autoAck와 manual ack(수동 확인)의 차이는 무엇인가요?",
        a: "autoAck는 브로커가 메시지를 컨슈머에게 건네주자마자 즉시 큐에서 지워버리는 방식이라, 컨슈머가 일을 처리하다가 죽으면 메시지가 영영 사라집니다. 반면 manual ack는 컨슈머가 일을 무사히 끝내고 ack를 보낼 때까지 브로커가 메시지를 지우지 않고 들고 있다가, 장애가 나면 다른 컨슈머에게 다시 보내줍니다. Spring AMQP의 기본 AUTO 모드는 메서드가 예외 없이 끝나면 프레임워크가 대신 ack를 보내주므로 실무에서 안전하게 쓰기 좋습니다.",
      },
    ],
    related: ["RabbitMQ 구조와 동작", "Dead Letter Queue와 재시도", "멱등성", "Outbox 패턴", "Prefetch와 작업 분배"],
  },
};
