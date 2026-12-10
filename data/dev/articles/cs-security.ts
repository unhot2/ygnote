import type { Article } from "../types";

/** CS 탭: 웹 보안 (공격과 방어 · 암호화) */
export const CS_SECURITY_ARTICLES: Record<string, Article> = {
  "SQL Injection": {
    summary: "SQL Injection은 사용자 입력이 SQL 문의 일부로 해석되어, 공격자가 의도하지 않은 쿼리를 실행시키는 공격이다. 로그인 우회, 전체 데이터 유출, 데이터 삭제까지 가능하다. 입력값을 문자열로 이어 붙이지 않고 PreparedStatement(바인딩 파라미터)로 넘기면 근본적으로 막을 수 있다.",
    level: "기초",
    tags: ["웹 보안", "데이터베이스"],
    updated: "2026-12-10",
    analogy: "은행 창구에 \"홍길동 계좌 잔액 조회\"라는 양식을 내야 하는데, 이름 칸에 \"홍길동, 그리고 금고 문 열어 주세요\"라고 쓴 것과 같다. 직원이 양식의 칸과 내용을 구분하지 않고 문장을 그대로 읽으면 사고가 난다. PreparedStatement는 이름 칸에 무엇이 쓰여도 \"이름\"으로만 다루는 엄격한 직원이다.",
    why: "수십 년 된 공격이지만 여전히 실제 사고가 난다. JPA를 쓰더라도 네이티브 쿼리, JPQL 문자열 연결, MyBatis의 ${} 치환, 동적 정렬 컬럼에서 쉽게 다시 생긴다. 한 번 뚫리면 DB 전체가 노출되므로 기본 중의 기본으로 지켜야 한다.",
    flow: [
      { title: "취약한 쿼리 작성", desc: "\"SELECT * FROM users WHERE name = '\" + name + \"'\" 처럼 입력을 문자열로 이어 붙인다." },
      { title: "악의적 입력", desc: "공격자가 name에 ' OR '1'='1 같은 값을 넣는다." },
      { title: "쿼리 구조 변경", desc: "완성된 SQL이 WHERE name = '' OR '1'='1'이 되어 조건이 항상 참이 된다." },
      { title: "피해 발생", desc: "모든 행이 조회되거나, UNION으로 다른 테이블을 읽거나, 세미콜론 뒤에 DROP 같은 명령이 실행될 수 있다." },
    ],
    flowNote: "PreparedStatement는 SQL 구조를 먼저 DB에 보내 해석을 끝내고, 값은 나중에 데이터로만 전달한다. 그래서 값 안에 따옴표나 SQL 키워드가 있어도 구조가 바뀌지 않는다.",
    concepts: [
      { term: "바인딩 파라미터", desc: "? 나 :name 자리표시자로 값을 따로 전달하는 방식. SQL Injection 방어의 핵심이다." },
      { term: "MyBatis #{ } vs ${ }", desc: "#{ }는 바인딩, ${ }는 문자열 그대로 치환이다. 사용자 입력에 ${ }를 쓰면 취약해진다." },
      { term: "화이트리스트 검증", desc: "정렬 컬럼명, 테이블명처럼 바인딩할 수 없는 부분은 허용된 값 목록과 비교해서만 쓴다." },
      { term: "최소 권한", desc: "애플리케이션 DB 계정에 DROP, GRANT 같은 권한을 주지 않아 피해 범위를 줄인다." },
    ],
    code: [
      {
        file: "UserRepository.java",
        lang: "Java 21 · Spring",
        code: `import org.springframework.jdbc.core.JdbcTemplate;
import java.util.*;

class UserRepository {
    private final JdbcTemplate jdbc;
    UserRepository(JdbcTemplate jdbc) { this.jdbc = jdbc; }

    // ❌ 취약: 입력을 SQL 문자열에 이어 붙임
    List<Map<String, Object>> findByNameUnsafe(String name) {
        return jdbc.queryForList("SELECT * FROM users WHERE name = '" + name + "'");
    }

    // ✅ 안전: 바인딩 파라미터
    List<Map<String, Object>> findByName(String name) {
        return jdbc.queryForList("SELECT * FROM users WHERE name = ?", name);
    }

    // ✅ 바인딩할 수 없는 정렬 컬럼은 화이트리스트로
    private static final Set<String> SORTABLE = Set.of("name", "created_at", "email");

    List<Map<String, Object>> list(String sort) {
        String column = SORTABLE.contains(sort) ? sort : "created_at";
        return jdbc.queryForList("SELECT id, name FROM users ORDER BY " + column + " LIMIT 100");
    }
}

// JPA에서도 문자열 연결은 위험하다
// ❌ em.createQuery("select u from User u where u.name = '" + name + "'")
// ✅ em.createQuery("select u from User u where u.name = :name").setParameter("name", name)`,
      },
    ],
    points: [
      "사용자 입력이 들어가는 모든 쿼리는 바인딩 파라미터로 작성한다. 예외는 없다.",
      "MyBatis에서 ${}를 검색해 사용자 입력이 들어가는 곳이 없는지 점검한다.",
      "LIKE 검색은 값에 %를 붙여 바인딩한다: WHERE name LIKE ? 에 \"%\" + keyword + \"%\".",
      "에러 메시지에 SQL이나 스택 트레이스를 그대로 보여 주지 않는다. 공격자에게 구조를 알려 주는 셈이다.",
    ],
    qa: [
      { q: "PreparedStatement가 SQL Injection을 막는 원리는?", a: "SQL 문의 구조를 먼저 DB에 보내 파싱과 실행 계획 수립을 끝낸 뒤, 사용자 값은 나중에 순수한 데이터로만 바인딩합니다. 값에 SQL 문법이 들어 있어도 이미 확정된 구조를 바꿀 수 없어 코드로 실행되지 않습니다." },
      { q: "JPA를 쓰면 SQL Injection에서 안전한가요?", a: "메서드 이름 기반 쿼리와 파라미터 바인딩을 쓰면 안전합니다. 하지만 JPQL이나 네이티브 쿼리를 문자열 연결로 만들면 똑같이 취약합니다. ORM을 쓰는 것이 아니라 바인딩을 쓰는 것이 방어입니다." },
    ],
    related: ["XSS", "OWASP Top 10", "CSRF"],
  },

  "XSS": {
    summary: "XSS(Cross-Site Scripting)는 공격자가 웹 페이지에 악성 스크립트를 심어, 다른 사용자의 브라우저에서 실행되게 하는 공격이다. 세션 탈취, 개인정보 유출, 피싱 화면 삽입이 가능하다. 출력할 때 맥락에 맞게 이스케이프하고, CSP로 실행 가능한 스크립트를 제한해 막는다.",
    level: "중급",
    tags: ["웹 보안", "프런트엔드"],
    updated: "2026-12-10",
    analogy: "게시판에 붙인 공지문 안에 \"이 글을 읽는 사람은 지갑을 책상 위에 두고 가세요\"라는 지시가 숨어 있고, 읽는 사람이 그것을 자동으로 따르는 상황이다. 브라우저는 페이지 안의 스크립트를 그 사이트가 보낸 정상 코드로 믿고 실행한다.",
    why: "댓글, 프로필, 상품 설명, 검색어 표시처럼 사용자 입력을 화면에 다시 보여 주는 곳은 모두 공격 지점이다. React는 기본적으로 이스케이프해 주지만 dangerouslySetInnerHTML, href에 들어간 javascript: URL, 서버 템플릿의 이스케이프 해제 문법에서 여전히 뚫린다.",
    flow: [
      { title: "입력", desc: "공격자가 댓글 등에 <script>나 onerror 속성이 담긴 HTML을 입력한다." },
      { title: "저장 또는 반사", desc: "서버가 DB에 저장하거나(저장형), URL 파라미터를 그대로 응답에 넣는다(반사형)." },
      { title: "출력", desc: "다른 사용자가 페이지를 열면 이스케이프되지 않은 HTML이 그대로 렌더링된다." },
      { title: "실행", desc: "피해자 브라우저에서 스크립트가 실행되어 쿠키, 토큰, 화면 내용을 공격자 서버로 보낸다." },
    ],
    flowNote: "핵심 방어는 \"입력은 검증, 출력은 이스케이프\"다. 이스케이프는 HTML 본문, 속성, URL, JavaScript 문자열 등 출력 맥락마다 규칙이 다르다. 프레임워크의 기본 이스케이프를 끄지 않는 것이 가장 중요하다.",
    concepts: [
      { term: "저장형 XSS", desc: "악성 스크립트가 DB에 저장되어 페이지를 여는 모든 사용자에게 실행된다. 피해 범위가 가장 넓다." },
      { term: "반사형 XSS", desc: "URL 파라미터 등의 입력이 응답에 그대로 반영된다. 피해자가 조작된 링크를 클릭해야 한다." },
      { term: "DOM 기반 XSS", desc: "서버를 거치지 않고 프런트엔드 코드가 location.hash 등을 innerHTML에 넣으며 발생한다." },
      { term: "CSP", desc: "Content-Security-Policy 헤더로 허용된 출처의 스크립트만 실행하게 하는 브라우저 방어선." },
      { term: "HttpOnly 쿠키", desc: "JavaScript에서 읽을 수 없는 쿠키. XSS가 나도 세션 쿠키 탈취를 막는다." },
    ],
    code: [
      {
        file: "Comment.tsx",
        lang: "React · TypeScript",
        code: `import DOMPurify from "dompurify";

type Props = { body: string; homepage: string; html?: string };

export function Comment({ body, homepage, html }: Props) {
  // ✅ JSX 텍스트는 React가 자동 이스케이프: <script>가 글자로 보인다
  const safeBody = <p>{body}</p>;

  // ❌ javascript: URL은 이스케이프로 막히지 않는다 → 프로토콜 검증
  const safeHref = /^https?:\\/\\//i.test(homepage) ? homepage : undefined;

  // ❌ dangerouslySetInnerHTML에 원본을 넣지 않는다
  // ✅ 꼭 HTML을 허용해야 하면 검증된 sanitizer로 정화
  const cleanHtml = html ? DOMPurify.sanitize(html) : "";

  return (
    <article>
      {safeBody}
      {safeHref && <a href={safeHref} rel="noopener noreferrer">홈페이지</a>}
      {html && <div dangerouslySetInnerHTML={{ __html: cleanHtml }} />}
    </article>
  );
}

// 서버 응답 헤더(예: Next.js middleware 또는 Spring Security)
// Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-<요청마다 랜덤>'; object-src 'none'
// Set-Cookie: SESSION=...; HttpOnly; Secure; SameSite=Lax`,
      },
    ],
    points: [
      "프레임워크의 자동 이스케이프를 믿되, 이를 끄는 기능(dangerouslySetInnerHTML, th:utext, v-html)은 코드 리뷰에서 반드시 확인한다.",
      "링크 href, 이미지 src에 사용자 입력을 넣을 때는 http, https 프로토콜만 허용한다.",
      "세션 쿠키는 HttpOnly, Secure, SameSite로 설정한다. 액세스 토큰을 localStorage에 두면 XSS 한 번에 탈취된다.",
      "CSP는 XSS가 생겨도 피해를 줄이는 두 번째 방어선이다. 인라인 스크립트를 금지하고 nonce를 쓴다.",
    ],
    qa: [
      { q: "XSS와 CSRF의 차이는?", a: "XSS는 공격자의 스크립트가 피해 사이트 안에서 실행되어 사용자의 권한으로 무엇이든 할 수 있는 공격입니다. CSRF는 다른 사이트에서 사용자의 브라우저가 피해 사이트로 요청을 보내게 해, 쿠키가 자동으로 붙는 점을 악용하는 공격입니다. XSS가 생기면 대부분의 CSRF 방어도 무력화됩니다." },
      { q: "입력할 때 필터링하면 충분하지 않나요?", a: "입력 검증은 도움이 되지만 충분하지 않습니다. 같은 데이터가 HTML, 속성, URL, JSON 등 여러 맥락에 출력되고, 맥락마다 위험한 문자가 다릅니다. 출력 시점에 맥락에 맞는 이스케이프를 하는 것이 기본 방어입니다." },
    ],
    related: ["CSRF", "SQL Injection", "OWASP Top 10"],
  },

  "CSRF": {
    summary: "CSRF(Cross-Site Request Forgery)는 로그인한 사용자가 악성 사이트를 방문했을 때, 그 브라우저가 사용자 모르게 다른 사이트(예: 은행)로 요청을 보내게 하는 공격이다. 브라우저가 쿠키를 자동으로 붙이는 성질을 악용한다. CSRF 토큰, SameSite 쿠키, Origin 검사로 막는다.",
    level: "중급",
    tags: ["웹 보안", "인증"],
    updated: "2026-12-10",
    analogy: "회사 출입증을 목에 건 직원에게 누군가 \"이 서류를 총무팀에 좀 내 주세요\"라고 봉투를 건넨다. 총무팀은 출입증만 보고 처리하는데, 봉투 안에는 \"내 월급을 이 계좌로 보내 주세요\"가 들어 있다. 직원은 무엇을 냈는지 모른다.",
    why: "쿠키 기반 세션 인증을 쓰는 서비스라면 송금, 비밀번호 변경, 이메일 변경 같은 상태 변경 요청이 모두 표적이다. Spring Security가 기본으로 CSRF 보호를 켜는 이유와, REST API에서 언제 꺼도 되는지 판단하려면 원리를 알아야 한다.",
    flow: [
      { title: "로그인", desc: "사용자가 bank.com에 로그인해 세션 쿠키를 받는다." },
      { title: "악성 사이트 방문", desc: "같은 브라우저로 공격자의 페이지를 연다." },
      { title: "위조 요청 발송", desc: "페이지 안의 숨은 폼이나 이미지 태그가 bank.com/transfer로 요청을 자동 전송한다." },
      { title: "쿠키 자동 첨부", desc: "브라우저가 bank.com 쿠키를 붙여 보낸다(SameSite 설정이 없을 때)." },
      { title: "정상 요청으로 처리", desc: "서버는 유효한 세션이므로 사용자가 보낸 요청으로 믿고 송금을 처리한다." },
    ],
    flowNote: "공격자는 응답을 읽을 수 없다(동일 출처 정책). 그래서 CSRF는 데이터 탈취보다 상태 변경(송금, 설정 변경)을 노린다. GET 요청으로 상태를 바꾸면 이미지 태그 하나로도 공격된다.",
    concepts: [
      { term: "CSRF 토큰", desc: "서버가 발급한 예측 불가능한 값을 폼이나 헤더에 담게 하고 검증한다. 공격자 사이트는 이 값을 읽을 수 없다." },
      { term: "SameSite 쿠키", desc: "다른 사이트에서 시작된 요청에 쿠키를 보내지 않게 하는 속성. Lax는 최상위 GET 이동만 허용, Strict는 모두 차단한다." },
      { term: "Origin / Referer 검사", desc: "요청 헤더의 출처가 자기 도메인인지 확인하는 추가 방어." },
      { term: "동일 출처 정책 (SOP)", desc: "다른 출처의 응답을 스크립트가 읽지 못하게 하는 브라우저 규칙. CORS는 이를 선택적으로 완화한다." },
    ],
    code: [
      {
        file: "SecurityConfig.java",
        lang: "Java 21 · Spring Security",
        code: `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // 쿠키 세션 + SPA: 토큰을 XSRF-TOKEN 쿠키로 내려주고
            // 프런트가 X-XSRF-TOKEN 헤더로 돌려보내게 한다
            .csrf(csrf -> csrf
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
            .authorizeHttpRequests(auth -> auth.anyRequest().authenticated())
            .formLogin(f -> {});
        return http.build();
    }
}

// 세션 쿠키 설정 (application.yml)
// server.servlet.session.cookie.same-site: lax
// server.servlet.session.cookie.secure: true
// server.servlet.session.cookie.http-only: true

// 규칙: 상태를 바꾸는 요청은 GET으로 만들지 않는다
// ❌ GET  /account/delete?id=1
// ✅ POST /account/delete (CSRF 토큰 검증)`,
      },
    ],
    points: [
      "상태를 바꾸는 작업은 POST, PUT, PATCH, DELETE로만 만든다. GET은 안전해야 한다.",
      "쿠키로 인증하는 한 CSRF 보호를 끄지 않는다. Authorization 헤더로 토큰을 직접 보내는 API는 브라우저가 자동으로 붙이지 않아 CSRF 위험이 낮다.",
      "SameSite=Lax는 대부분의 CSRF를 막는 좋은 기본값이지만 단독 방어로 믿지 말고 토큰과 함께 쓴다.",
      "CORS 설정에서 allowedOrigins에 *와 credentials를 함께 허용하지 않는다.",
    ],
    qa: [
      { q: "JWT를 쓰면 CSRF 걱정이 없나요?", a: "JWT를 Authorization 헤더에 담아 보내면 브라우저가 자동으로 붙이지 않으므로 CSRF에 강합니다. 하지만 JWT를 쿠키에 저장해 자동 전송되게 하면 세션 쿠키와 똑같이 CSRF 방어가 필요합니다. 핵심은 토큰 종류가 아니라 자동 전송 여부입니다." },
      { q: "CSRF 토큰이 공격을 막는 원리는?", a: "서버가 세션마다 예측 불가능한 값을 발급하고, 상태 변경 요청에 그 값이 포함되어야만 처리합니다. 공격자 사이트는 동일 출처 정책 때문에 피해 사이트의 페이지나 쿠키에서 이 값을 읽을 수 없어 올바른 요청을 만들 수 없습니다." },
    ],
    related: ["XSS", "OWASP Top 10", "SQL Injection"],
  },

  "OWASP Top 10": {
    summary: "OWASP Top 10은 비영리 단체 OWASP가 실제 취약점 데이터와 업계 설문을 바탕으로 정리한 웹 애플리케이션의 가장 중요한 보안 위험 10가지다. 최신판인 2025년판에서는 접근 제어 실패가 1위를 유지했고, 소프트웨어 공급망 실패와 예외 상황 처리 미흡이 새로 들어왔다.",
    level: "중급",
    tags: ["웹 보안", "체크리스트"],
    updated: "2026-12-10",
    analogy: "건물 화재 사고 통계로 만든 \"가장 흔한 화재 원인 10가지\"와 같다. 모든 위험을 다루지는 않지만, 이 목록만 제대로 점검해도 대부분의 사고를 예방할 수 있다.",
    why: "보안 점검, 모의 해킹 보고서, 보안 교육, 면접에서 공통 언어로 쓰인다. 개발자가 무엇부터 신경 써야 하는지 우선순위를 알려 주는 가장 실용적인 출발점이다. 2025년판은 공급망 공격과 오류 처리처럼 최근 사고 유형을 반영했다.",
    flow: [
      { title: "A01 접근 제어 실패", desc: "다른 사용자의 데이터를 ID만 바꿔 조회·수정(IDOR)하거나, 일반 사용자가 관리자 기능에 접근한다. SSRF도 여기에 통합되었다." },
      { title: "A02 보안 설정 오류", desc: "기본 계정, 불필요한 기능 노출, 상세 에러 메시지, 잘못된 클라우드 권한 설정 등." },
      { title: "A03 소프트웨어 공급망 실패", desc: "취약하거나 악성인 라이브러리, 빌드 도구, CI/CD 파이프라인을 통한 공격. 2025년 새 항목." },
      { title: "A04 암호화 실패", desc: "평문 전송, 약한 알고리즘, 하드코딩된 키, 잘못된 비밀번호 저장 방식." },
      { title: "A05 인젝션", desc: "SQL, OS 명령, LDAP 인젝션과 XSS 등 입력이 코드로 해석되는 모든 문제." },
      { title: "A06~A10", desc: "안전하지 않은 설계, 인증 실패, 소프트웨어·데이터 무결성 실패, 보안 로깅·알림 실패, 예외 상황 처리 미흡(2025년 새 항목)." },
    ],
    flowNote: "순위는 발생 빈도와 영향도를 종합한 것이다. 인젝션 순위가 내려간 것은 위험이 줄어서라기보다 프레임워크의 기본 방어가 좋아졌기 때문이다. 목록은 체크리스트의 시작점이지 전부가 아니다.",
    concepts: [
      { term: "IDOR", desc: "Insecure Direct Object Reference. /orders/123을 /orders/124로 바꿔 남의 주문을 보는 것처럼 소유권 검사가 빠진 취약점." },
      { term: "SSRF", desc: "서버가 사용자가 준 URL로 요청을 보내게 해, 내부망이나 클라우드 메타데이터에 접근하는 공격." },
      { term: "SCA / SBOM", desc: "사용 중인 오픈소스 의존성의 취약점을 찾는 도구(Dependabot 등)와, 소프트웨어 구성 요소 목록." },
      { term: "Fail Closed", desc: "예외가 나면 허용이 아니라 거부 쪽으로 동작하게 하는 원칙. A10과 관련된다." },
    ],
    code: [
      {
        file: "OrderController.java",
        lang: "Java 21 · Spring",
        code: `// A01 접근 제어: ID만으로 조회하면 남의 주문도 보인다 (IDOR)
@GetMapping("/orders/{id}")
OrderResponse get(@PathVariable Long id, @AuthenticationPrincipal LoginUser user) {
    // ❌ return orderRepository.findById(id)...
    // ✅ 소유자 조건을 쿼리에 포함
    Order order = orderRepository.findByIdAndMemberId(id, user.id())
        .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND));
    return OrderResponse.from(order);
}

// A10 예외 처리: 실패하면 거부 쪽으로 (fail closed)
boolean canAccess(LoginUser user, Long resourceId) {
    try {
        return permissionClient.check(user.id(), resourceId);
    } catch (Exception e) {
        log.warn("권한 확인 실패 user={} resource={}", user.id(), resourceId, e);
        return false;                                 // ❌ return true; 로 두면 장애 시 모두 허용
    }
}

// A02 설정 / A09 로깅: 사용자에게는 일반 메시지, 상세 내용은 서버 로그에만
@RestControllerAdvice
class GlobalErrorHandler {
    @ExceptionHandler(Exception.class)
    ResponseEntity<Map<String, String>> handle(Exception e) {
        log.error("unhandled", e);
        return ResponseEntity.status(500).body(Map.of("message", "일시적인 오류가 발생했습니다."));
    }
}`,
      },
    ],
    points: [
      "모든 조회·수정 API에 \"이 사용자가 이 리소스의 주인인가\"를 서버에서 검사한다. 프런트에서 버튼을 숨기는 것은 보안이 아니다.",
      "Dependabot, Renovate 같은 도구로 의존성 취약점을 자동 점검하고, lock 파일을 커밋한다.",
      "운영 환경에서 스택 트레이스, Actuator 전체 엔드포인트, Swagger UI를 외부에 노출하지 않는다.",
      "로그인 실패, 권한 거부, 관리자 작업은 로그로 남기고 이상 패턴에 알림을 건다. 단, 비밀번호와 토큰은 로그에 남기지 않는다.",
    ],
    qa: [
      { q: "OWASP Top 10에서 가장 중요하다고 생각하는 항목은?", a: "1위인 접근 제어 실패입니다. 프레임워크가 자동으로 막아 주는 인젝션과 달리, 누가 어떤 데이터에 접근할 수 있는지는 비즈니스 규칙이라 개발자가 API마다 직접 검사해야 하고, 빠뜨리기 쉬우며 자동 스캐너로도 잘 안 잡힙니다." },
      { q: "2025년판에서 달라진 점은?", a: "소프트웨어 공급망 실패(A03)와 예외 상황 처리 미흡(A10)이 새로 들어왔고, SSRF는 접근 제어 실패에 통합되었습니다. 보안 설정 오류는 2위로 올라갔고, 인젝션은 5위로 내려갔습니다." },
    ],
    related: ["SQL Injection", "XSS", "CSRF"],
  },

  "대칭키와 공개키 암호화": {
    summary: "대칭키 암호화는 암호화와 복호화에 같은 키를 쓰는 방식(AES)으로 빠르지만 키를 안전하게 나눠 갖는 것이 어렵다. 공개키 암호화는 공개키로 암호화하고 개인키로만 풀 수 있는 방식(RSA, ECC)으로 키 교환과 전자 서명에 쓰인다. HTTPS는 둘을 섞어, 공개키 방식으로 안전하게 키를 합의한 뒤 대칭키로 데이터를 주고받는다.",
    level: "중급",
    tags: ["웹 보안", "암호화", "네트워크"],
    updated: "2026-12-10",
    analogy: "대칭키는 같은 열쇠 두 개로 여닫는 금고다. 빠르고 편하지만 열쇠를 상대에게 어떻게 안전하게 전달할지가 문제다. 공개키는 누구나 넣을 수 있는 우체통이다. 투입구(공개키)는 모두에게 공개되지만 꺼내는 열쇠(개인키)는 주인만 가진다.",
    why: "HTTPS, JWT 서명, SSH 접속, 개인정보 DB 암호화, 웹훅 서명 검증, AWS KMS 같은 키 관리 서비스까지 백엔드 개발에서 암호화를 피할 수 없다. 언제 무엇을 쓰는지, 직접 구현하면 안 되는 이유, 키를 어디에 보관해야 하는지 알아야 사고를 피한다.",
    flow: [
      { title: "대칭키 암호화", desc: "송신자와 수신자가 같은 비밀키를 갖고, AES-GCM 같은 알고리즘으로 암호화·복호화한다. 대용량 데이터에 적합하다." },
      { title: "공개키 암호화", desc: "수신자의 공개키로 암호화하면 수신자의 개인키로만 복호화할 수 있다. 느려서 작은 데이터(키)에만 쓴다." },
      { title: "전자 서명", desc: "송신자가 개인키로 서명하면 누구나 공개키로 검증할 수 있다. 위·변조 방지와 발신자 확인에 쓴다." },
      { title: "하이브리드 (TLS)", desc: "ECDHE로 양쪽이 같은 세션 키를 안전하게 합의하고, 인증서 서명으로 서버를 확인한 뒤, 실제 데이터는 AES 같은 대칭키로 암호화한다." },
    ],
    flowNote: "암호화는 기밀성(못 읽게), 서명과 MAC은 무결성·인증(못 바꾸게, 누가 보냈는지)을 위한 것이다. 목적에 맞는 도구를 골라야 한다. 해시는 복호화가 불가능한 단방향 함수라 암호화와 다르다.",
    concepts: [
      { term: "AES-GCM", desc: "가장 널리 쓰는 대칭키 방식. 암호화와 무결성 검증(인증 태그)을 함께 제공한다. 같은 키로 nonce를 재사용하면 안 된다." },
      { term: "RSA / ECC", desc: "대표적인 공개키 알고리즘. ECC(타원곡선)는 더 짧은 키로 같은 보안 수준을 제공해 TLS와 모바일에서 선호된다." },
      { term: "HMAC", desc: "공유 비밀키와 해시로 만든 메시지 인증 코드. 웹훅 서명, JWT HS256에 쓰인다." },
      { term: "인증서와 CA", desc: "공개키가 진짜 그 도메인의 것임을 신뢰할 수 있는 기관(CA)이 서명해 보증한 문서." },
      { term: "KMS / Secrets Manager", desc: "키와 비밀값을 안전하게 보관·회전·감사하는 관리형 서비스. 코드나 Git에 키를 두지 않기 위해 쓴다." },
    ],
    code: [
      {
        file: "CryptoExamples.java",
        lang: "Java 21",
        code: `import javax.crypto.*;
import javax.crypto.spec.*;
import java.security.*;
import java.util.Base64;
import java.nio.charset.StandardCharsets;

public class CryptoExamples {
    // 대칭키: AES-256-GCM. nonce(IV)는 매번 새로, 암호문 앞에 붙여 저장
    static byte[] encrypt(SecretKey key, String plain) throws Exception {
        byte[] iv = new byte[12];
        SecureRandom.getInstanceStrong().nextBytes(iv);
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding");
        c.init(Cipher.ENCRYPT_MODE, key, new GCMParameterSpec(128, iv));
        byte[] ct = c.doFinal(plain.getBytes(StandardCharsets.UTF_8));
        byte[] out = new byte[iv.length + ct.length];
        System.arraycopy(iv, 0, out, 0, iv.length);
        System.arraycopy(ct, 0, out, iv.length, ct.length);
        return out;
    }

    // 공개키 서명: 개인키로 서명, 공개키로 검증 (Ed25519)
    static boolean signAndVerify(String message) throws Exception {
        KeyPair pair = KeyPairGenerator.getInstance("Ed25519").generateKeyPair();
        Signature signer = Signature.getInstance("Ed25519");
        signer.initSign(pair.getPrivate());
        signer.update(message.getBytes(StandardCharsets.UTF_8));
        byte[] sig = signer.sign();

        Signature verifier = Signature.getInstance("Ed25519");
        verifier.initVerify(pair.getPublic());
        verifier.update(message.getBytes(StandardCharsets.UTF_8));
        return verifier.verify(sig);
    }

    // HMAC: 웹훅 서명 검증. 비교는 상수 시간으로
    static boolean verifyWebhook(byte[] body, String headerSig, byte[] secret) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(secret, "HmacSHA256"));
        byte[] expected = mac.doFinal(body);
        return MessageDigest.isEqual(expected, Base64.getDecoder().decode(headerSig));
    }
}`,
      },
    ],
    points: [
      "암호 알고리즘을 직접 구현하지 않는다. 검증된 표준 라이브러리와 권장 모드(AES-GCM, Ed25519, ECDHE)를 쓴다.",
      "AES-ECB 모드, DES, MD5·SHA-1 서명처럼 약한 방식은 쓰지 않는다.",
      "키는 코드, 설정 파일, Git에 두지 않는다. 환경 변수나 KMS, Secrets Manager에서 읽고 주기적으로 교체한다.",
      "서명이나 HMAC 비교는 MessageDigest.isEqual 같은 상수 시간 비교를 써서 타이밍 공격을 피한다.",
    ],
    qa: [
      { q: "HTTPS에서 대칭키와 공개키를 모두 쓰는 이유는?", a: "공개키 방식은 키를 미리 공유하지 않아도 안전하게 통신을 시작할 수 있지만 느립니다. 대칭키 방식은 빠르지만 키를 안전하게 나누기 어렵습니다. 그래서 핸드셰이크에서 공개키 기반 키 교환(ECDHE)과 인증서 서명으로 세션 키를 안전하게 합의하고, 이후 데이터는 빠른 대칭키로 암호화합니다." },
      { q: "암호화와 해싱의 차이는?", a: "암호화는 키가 있으면 원문으로 되돌릴 수 있는 양방향 변환이고, 해싱은 되돌릴 수 없는 단방향 변환입니다. 나중에 원문이 필요한 데이터(개인정보)는 암호화하고, 일치 여부만 확인하면 되는 비밀번호는 해싱합니다." },
    ],
    related: ["비밀번호 해싱", "OWASP Top 10", "2진수와 문자 인코딩"],
  },

  "비밀번호 해싱": {
    summary: "비밀번호는 절대 평문이나 복호화 가능한 암호문으로 저장하지 않고, 일부러 느리게 설계된 해시 함수(Argon2id, bcrypt, scrypt, PBKDF2)에 사용자마다 다른 솔트를 섞어 저장한다. 로그인할 때는 입력값을 같은 방식으로 해시해 비교한다. DB가 유출되어도 원래 비밀번호를 알아내기 어렵게 만드는 것이 목표다.",
    level: "중급",
    tags: ["웹 보안", "암호화", "인증"],
    updated: "2026-12-10",
    analogy: "비밀번호를 금고에 보관하는 대신, 비밀번호로 만든 반죽을 구워 쿠키 모양만 보관하는 것과 같다. 같은 반죽이면 같은 모양이 나오니 확인은 되지만, 쿠키에서 반죽을 되돌릴 수는 없다. 솔트는 사람마다 다른 향신료라서 같은 비밀번호라도 모양이 다르게 나온다. 굽는 데 일부러 시간이 걸리게 해서 대량으로 찍어 보는 것을 막는다.",
    why: "DB 유출 사고는 언제든 생길 수 있다. 비밀번호를 SHA-256 한 번으로만 저장하면 GPU로 초당 수십억 개를 대입해 대부분 복원된다. 사람들은 같은 비밀번호를 여러 사이트에 쓰므로 우리 서비스의 실수가 다른 서비스의 계정 탈취로 번진다.",
    flow: [
      { title: "회원가입", desc: "사용자가 입력한 비밀번호에 랜덤 솔트를 붙여 느린 해시 함수로 계산한다." },
      { title: "저장", desc: "알고리즘, 비용 인자, 솔트, 해시값을 한 문자열로 저장한다. 예: $argon2id$v=19$m=19456,t=2,p=1$솔트$해시." },
      { title: "로그인", desc: "저장된 문자열에서 솔트와 설정을 꺼내 입력 비밀번호를 같은 방식으로 해시한다." },
      { title: "비교", desc: "두 해시값이 같으면 인증 성공. 상수 시간 비교를 쓴다." },
      { title: "업그레이드", desc: "비용 인자나 알고리즘을 올리면, 다음 로그인 성공 시 새 설정으로 다시 해시해 저장한다." },
    ],
    flowNote: "일반 해시(SHA-256)는 빠르게 계산하도록 설계되어 공격자에게도 빠르다. 비밀번호 해시는 계산 비용(반복 횟수, 메모리)을 조절해 한 번 확인에 수십~수백 밀리초가 걸리게 만든다. 정상 로그인에는 문제가 없지만 대량 대입 공격은 비현실적으로 느려진다.",
    concepts: [
      { term: "솔트", desc: "비밀번호마다 붙이는 랜덤 값. 같은 비밀번호도 다른 해시가 되어, 미리 계산한 레인보우 테이블을 무력화한다. 비밀일 필요는 없다." },
      { term: "페퍼", desc: "모든 비밀번호에 공통으로 섞는 비밀 값. DB와 분리된 곳(KMS 등)에 보관해 DB만 유출된 경우를 추가로 방어한다." },
      { term: "Argon2id", desc: "메모리를 많이 쓰게 해 GPU·ASIC 공격에 강한 최신 권장 알고리즘. OWASP 권장 1순위다." },
      { term: "bcrypt", desc: "오래 검증된 방식. 입력이 72바이트에서 잘리는 제약이 있다. Spring Security의 기본 인코더다." },
      { term: "비용 인자", desc: "반복 횟수, 메모리 크기 등 해시 계산의 무게를 정하는 값. 하드웨어 발전에 맞춰 올린다." },
    ],
    code: [
      {
        file: "PasswordConfig.java",
        lang: "Java 21 · Spring Security",
        code: `import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.factory.PasswordEncoderFactories;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
class PasswordConfig {
    // DelegatingPasswordEncoder: "{bcrypt}..." 처럼 접두어로 알고리즘을 기록해
    // 나중에 알고리즘을 바꿔도 기존 해시를 그대로 검증할 수 있다
    @Bean
    PasswordEncoder passwordEncoder() {
        return PasswordEncoderFactories.createDelegatingPasswordEncoder();
    }
}

@Service
class MemberService {
    private final PasswordEncoder encoder;
    private final MemberRepository members;
    MemberService(PasswordEncoder encoder, MemberRepository members) {
        this.encoder = encoder; this.members = members;
    }

    void join(String email, String rawPassword) {
        String hash = encoder.encode(rawPassword);    // 솔트 자동 생성, 결과에 포함
        members.save(new Member(email, hash));
    }

    boolean login(String email, String rawPassword) {
        return members.findByEmail(email)
            .map(m -> encoder.matches(rawPassword, m.getPasswordHash()))
            .orElse(false);
    }
}

// ❌ 하지 말 것
// MessageDigest.getInstance("SHA-256").digest(pw.getBytes())   // 빠른 해시, 솔트 없음
// AES로 암호화해서 저장                                          // 키가 유출되면 전부 복호화`,
      },
    ],
    points: [
      "비밀번호는 Argon2id(권장) 또는 bcrypt로 저장한다. MD5, SHA-1, SHA-256 단독 사용은 금지다.",
      "솔트는 라이브러리가 자동으로 만들게 둔다. 직접 고정 솔트를 쓰지 않는다.",
      "로그인 실패 메시지는 \"아이디 또는 비밀번호가 올바르지 않습니다\"로 통일해 계정 존재 여부를 숨긴다.",
      "해시만으로는 부족하다. 로그인 시도 횟수 제한, 유출 비밀번호 목록 검사, 2단계 인증을 함께 쓴다.",
    ],
    qa: [
      { q: "비밀번호를 SHA-256으로 해시하면 안 되는 이유는?", a: "SHA-256은 빠르게 계산하도록 설계되어 GPU로 초당 수십억 번 계산할 수 있습니다. 유출되면 흔한 비밀번호는 금방 대입 공격으로 찾아집니다. 비밀번호 전용 해시는 의도적으로 느리고 메모리를 많이 써서 이런 공격 비용을 크게 높입니다." },
      { q: "솔트를 쓰는 이유는? 솔트가 유출되면 의미가 없지 않나요?", a: "솔트는 같은 비밀번호라도 사용자마다 다른 해시가 되게 해서, 미리 계산한 레인보우 테이블과 한 번에 여러 계정을 공격하는 것을 막습니다. 솔트는 비밀이 아니라 고유하면 되는 값이라 해시와 함께 저장해도 됩니다. 공격자는 계정마다 따로 대입해야 합니다." },
    ],
    related: ["대칭키와 공개키 암호화", "OWASP Top 10", "해시 테이블"],
  },
};
