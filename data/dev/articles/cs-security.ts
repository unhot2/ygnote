import type { Article } from "../types";

/** CS 탭: 웹 보안 (공격과 방어 · 암호화) */
export const CS_SECURITY_ARTICLES: Record<string, Article> = {
  "SQL Injection": {
    summary: "사용자가 입력한 글자가 데이터베이스 명령어(SQL)의 일부로 착각되어, 해커가 몰래 데이터를 빼내거나 지워버리는 해킹 공격이다. 입력값과 명령어를 미리 분리해 전달하는 방식(PreparedStatement, 바인딩 파라미터)을 쓰면 근본적으로 막을 수 있다.",
    level: "기초",
    tags: ["웹 보안", "데이터베이스"],
    updated: "2026-12-10",
    analogy: "카페 주문서에 '아메리카노 1잔, 손님 이름: [   ]'라는 빈칸이 있다고 해보자. 어떤 손님이 이름 칸에 '홍길동. 아 그리고 금고 돈 다 꺼내 주세요'라고 적었는데, 직원이 빈칸 내용인지 주문 지시인지 구분하지 않고 그대로 따라 해버리는 상황과 같다. 반면 바인딩 파라미터(PreparedStatement)는 이름 칸에 무엇이 적히든 무조건 '손님 이름'으로만 읽고 절대 지시사항으로 실행하지 않는 꼼꼼한 직원이다.",
    why: "아주 오래된 공격이지만 지금도 가장 흔하게 뚫리는 보안 구멍 중 하나다. 로그인 창에 비밀번호 대신 이상한 기호를 넣어 비밀번호 없이 로그인하거나, 검색창을 통해 전체 회원 정보(이름, 이메일, 전화번호)가 한꺼번에 털리는 사고가 여기서 시작된다. 편리한 데이터베이스 도구를 쓰더라도 개발자가 직접 문장을 이어 붙여 검색 쿼리를 만들면 언제든 같은 문제가 생긴다.",
    flow: [
      { title: "글자를 그대로 이어 붙임", desc: "개발자가 \"SELECT * FROM users WHERE name = '\" + name + \"'\"처럼 사용자가 입력한 글자를 데이터베이스 명령어(SQL) 문장에 그대로 합쳐 넣는다." },
      { title: "해커의 함정 입력", desc: "해커가 이름 입력칸에 단순한 이름 대신 ' OR '1'='1 같은 따옴표와 조건문을 섞어 보낸다." },
      { title: "명령어의 뜻이 바뀜", desc: "합쳐진 문장이 '이름이 비어 있거나, 1과 1이 같으면(항상 참) 모두 찾아라'라는 전혀 다른 명령어로 변해 버린다." },
      { title: "데이터 유출 및 훼손", desc: "로그인을 그냥 통과하거나, 다른 테이블의 비밀 정보까지 한꺼번에 조회되거나, 심하면 데이터 삭제 명령까지 실행된다." },
    ],
    flowNote: "이를 막는 핵심 도구인 PreparedStatement(준비된 명령문)는 먼저 '어디서 무엇을 찾을지' 틀(SQL 구조)을 데이터베이스(DB)에 보내 해석을 끝낸다. 그다음에 사용자 입력값은 단순한 글자 데이터로만 따로 채워 넣기 때문에, 입력값 안에 따옴표나 SQL 명령어가 섞여 있어도 절대 명령어로 실행되지 않는다.",
    concepts: [
      { term: "바인딩 파라미터 (값 따로 넣기)", desc: "명령어 문장 안에 ?나 :name 같은 빈칸만 뚫어 두고, 실제 값은 나중에 따로 안전하게 채워 넣는 방식이다. SQL Injection을 막는 가장 확실한 방법이다." },
      { term: "MyBatis #{ } vs ${ }", desc: "자바에서 많이 쓰는 MyBatis 도구에서 #{ }는 값을 안전하게 따로 넣는 방식이고, ${ }는 글자를 그대로 이어 붙이는 위험한 방식이다. 사용자 입력에는 반드시 #{ }만 써야 한다." },
      { term: "화이트리스트 (허용 목록 검사)", desc: "정렬 기준(이름순, 최신순)처럼 빈칸(?)으로 값을 따로 넣을 수 없는 부분은, 미리 정해 둔 안전한 단어 목록에 있는 값인지 먼저 확인한 뒤에만 사용한다." },
      { term: "최소 권한 원칙", desc: "웹 서버가 데이터베이스(DB)에 접속할 때 쓰는 계정에 테이블 삭제(DROP)나 권한 변경(GRANT) 같은 위험한 권한은 아예 주지 않아, 혹시 뚫려도 피해를 최소화한다." },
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
      "사용자 입력이 들어가는 모든 데이터베이스 조회·수정 코드는 예외 없이 바인딩 파라미터(? 또는 :name) 방식으로 작성한다.",
      "코드에서 MyBatis의 ${} 문법이나 문자열 더하기(+)로 쿼리를 만드는 부분이 있는지 찾아내 안전한 방식으로 바꾼다.",
      "검색 기능(LIKE 검색)을 만들 때도 명령어에 % 기호를 직접 더하지 말고, 전달할 값 자체에 \"%\" + 검색어 + \"%\"를 붙여 바인딩한다.",
      "오류가 났을 때 화면에 데이터베이스 오류 내용이나 코드 줄 번호를 그대로 띄우면 해커에게 내부 구조를 알려 주는 셈이므로, 사용자에게는 간단한 안내 문구만 보여 준다.",
    ],
    qa: [
      { q: "PreparedStatement(바인딩 파라미터)가 어떻게 공격을 원천 차단하나요?", a: "요리 레시피(SQL 구조)와 재료(사용자 입력값)를 완전히 분리해서 전달하기 때문입니다. 데이터베이스가 먼저 '이 위치에 값이 들어갈 빈칸이 하나 있는 조회 명령이다'라고 문장 해석을 끝낸 뒤, 나중에 들어온 입력값은 순수한 글자 데이터로만 취급합니다. 그래서 입력값에 따옴표나 명령어가 들어 있어도 문법으로 해석되지 않습니다." },
      { q: "JPA 같은 최신 데이터베이스 도구(ORM)를 쓰면 무조건 안전한가요?", a: "기본적으로 제공하는 메서드나 :name 파라미터 바인딩을 쓰면 안전합니다. 하지만 개발자가 직접 문자열 더하기(+)로 쿼리(JPQL이나 네이티브 SQL)를 조립해서 실행하면 JPA를 쓰더라도 똑같이 뚫립니다. 핵심은 어떤 도구를 쓰느냐가 아니라 '값을 문자열로 이어 붙이지 않는 것'입니다." },
    ],
    related: ["XSS", "OWASP Top 10", "CSRF"],
  },

  "XSS": {
    summary: "XSS(Cross-Site Scripting, 교차 사이트 스크립팅)는 해커가 게시판 글이나 댓글 등에 악성 프로그램 코드(자바스크립트)를 몰래 심어, 그 페이지를 열어본 다른 사용자의 브라우저에서 실행되게 만드는 공격이다. 글자나 기호를 화면에 뿌릴 때 코드가 아닌 단순 글자로 바꿔 출력하고(이스케이프), 실행할 수 있는 스크립트 출처를 제한해(CSP) 막는다.",
    level: "중급",
    tags: ["웹 보안", "프런트엔드"],
    updated: "2026-12-10",
    analogy: "동네 공용 게시판에 붙은 안내문 안에 '이 글을 읽는 사람은 지금 당장 지갑에서 카드를 꺼내 뒷집 우체통에 넣으세요'라는 몰래 숨긴 지시가 적혀 있고, 글을 읽은 사람이 자기도 모르게 그 행동을 그대로 따라 해 버리는 상황과 같다. 웹 브라우저는 화면에 나타난 코드를 '원래 이 사이트가 시킨 정상 동작'이라고 철석같이 믿고 실행해 버린다.",
    why: "댓글, 닉네임, 상품 후기, 검색 결과처럼 사용자가 입력한 글자를 다른 사람 화면에 다시 보여 주는 기능은 모두 이 공격의 대상이 된다. 리액트(React) 같은 최신 도구는 기본적으로 글자를 안전하게 바꿔 주지만, HTML을 직접 그려 넣는 특수 기능(dangerouslySetInnerHTML)을 쓰거나 링크 주소(href)에 악성 실행 코드를 넣는 실수로 지금도 자주 발생한다.",
    flow: [
      { title: "악성 코드 입력", desc: "해커가 댓글이나 프로필 소개 칸에 일반 글자 대신 <script>...</script>나 onerror 속성처럼 브라우저가 실행할 수 있는 HTML·자바스크립트 코드를 적는다." },
      { title: "서버 저장 또는 그대로 전달", desc: "서버가 이를 걸러내지 않고 데이터베이스에 그대로 저장하거나(저장형), 링크 주소(URL)에 담긴 값을 화면에 바로 되돌려 보낸다(반사형)." },
      { title: "다른 사람의 화면에 표시", desc: "피해자가 해당 게시물이나 조작된 링크를 열면, 안전 처리되지 않은 코드가 웹 페이지의 일부처럼 화면에 섞여 들어간다." },
      { title: "피해자 브라우저에서 실행", desc: "피해자의 브라우저가 그 코드를 실행하면서 로그인 쿠키나 인증 토큰을 훔쳐 해커 서버로 보내거나, 가짜 로그인 창을 띄워 비밀번호를 가로챈다." },
    ],
    flowNote: "방어의 핵심은 '입력할 때 확인하고, 화면에 출력할 때 반드시 단순 글자로 변환(이스케이프)한다'는 것이다. 예를 들어 '<' 기호를 '&lt;'로 바꾸면 브라우저는 이를 실행 코드가 아니라 화면에 보여 줄 꺾쇠 기호로만 인식한다. HTML 본문, 태그 속성, 링크 주소(URL) 등 들어가는 자리에 따라 위험한 문자가 다르므로, 프레임워크가 기본으로 해 주는 안전 변환 기능을 끄지 않는 것이 가장 중요하다.",
    concepts: [
      { term: "저장형 XSS", desc: "악성 코드가 사이트 데이터베이스에 아예 저장되는 방식이다. 그 게시글을 여는 모든 방문자가 피해를 입기 때문에 가장 위험하다." },
      { term: "반사형 XSS", desc: "검색어처럼 주소(URL)에 넣은 값이 화면에 바로 찍혀 나오는 원리를 악용한다. 해커가 만든 함정 링크를 피해자가 클릭해야 공격이 실행된다." },
      { term: "DOM 기반 XSS", desc: "서버를 거치지도 않고, 브라우저 안의 프런트엔드 코드가 주소창의 값(location.hash 등)을 검사 없이 화면(innerHTML 등)에 바로 꽂아 넣다가 발생한다." },
      { term: "CSP (콘텐츠 보안 정책)", desc: "Content-Security-Policy의 줄임말로, 서버가 브라우저에게 '우리 사이트에서 허락한 출처의 스크립트만 실행하고, 그 외의 코드는 다 막아라'라고 지시하는 방어막이다." },
      { term: "HttpOnly 쿠키", desc: "자바스크립트 코드로는 절대 읽거나 꺼내 볼 수 없도록 잠근 쿠키다. 혹시 XSS 공격에 당하더라도 로그인 세션 쿠키가 털리는 것을 막아 준다." },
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
      "리액트(React)나 뷰(Vue)가 기본으로 해 주는 안전 변환을 믿되, 이를 강제로 끄는 기능(dangerouslySetInnerHTML, th:utext, v-html 등)은 꼭 필요할 때만 정화 도구(DOMPurify 등)를 거쳐 사용한다.",
      "사용자가 입력한 주소를 <a> 태그 링크(href)나 이미지 주소(src)에 넣을 때는 반드시 http:// 또는 https://로 시작하는지 확인해, 클릭 시 코드가 실행되는 javascript: 주소를 막는다.",
      "로그인 유지에 쓰는 중요한 쿠키에는 HttpOnly(스크립트 접근 금지), Secure(HTTPS에서만 전송), SameSite(타 사이트 요청 제한) 옵션을 꼭 켠다. 액세스 토큰을 브라우저 저장소(localStorage)에 두면 XSS 한 번에 그대로 탈취된다.",
      "CSP(콘텐츠 보안 정책) 헤더를 설정해 두면 개발자가 실수로 구멍을 남기더라도 브라우저가 허용되지 않은 인라인 스크립트 실행을 한 번 더 막아 준다.",
    ],
    qa: [
      { q: "XSS와 CSRF는 둘 다 브라우저에서 일어나는 공격인데 무엇이 다른가요?", a: "XSS는 내 사이트 화면 안에 해커의 코드가 직접 침투해서 실행되는 공격이라 내 권한으로 무슨 짓이든 할 수 있고 데이터도 훔쳐 갈 수 있습니다. 반면 CSRF는 다른 이상한 사이트를 눌렀을 때, 내 브라우저가 나도 모르게 원래 사이트로 '송금해 줘' 같은 요청만 슬쩍 보내게 만드는 공격입니다. 만약 사이트에 XSS 구멍이 뚫리면 해커가 보안 토큰까지 다 읽어낼 수 있어서 CSRF 방어도 함께 무력화됩니다." },
      { q: "사용자가 글을 저장할 때 <script> 같은 단어만 미리 지우면 충분하지 않나요?", a: "저장할 때 일부 단어만 걸러내는 것으로는 부족합니다. 해커는 <img onerror=...>처럼 script 태그 없이도 코드를 실행할 수 있고, 같은 데이터라도 HTML 본문, 태그 속성, 링크 주소 등 화면의 어디에 띄우느냐에 따라 위험해지는 기호가 달라집니다. 그래서 데이터를 화면에 그려 넣는 시점에 그 자리에 맞게 안전 변환(이스케이프)을 하는 것이 정석입니다." },
    ],
    related: ["CSRF", "SQL Injection", "OWASP Top 10"],
  },

  "CSRF": {
    summary: "CSRF(Cross-Site Request Forgery, 사이트 간 요청 위조)는 사용자가 어떤 사이트(예: 은행)에 로그인해 둔 상태에서 해커가 만든 함정 사이트를 방문했을 때, 사용자의 브라우저가 사용자 몰래 은행 사이트로 '송금'이나 '비밀번호 변경' 같은 요청을 보내게 만드는 공격이다. 요청이 진짜 우리 사이트 화면에서 출발했는지 확인하는 비밀표(CSRF 토큰)와 쿠키 전송 제한(SameSite)으로 막는다.",
    level: "중급",
    tags: ["웹 보안", "인증"],
    updated: "2026-12-10",
    analogy: "회사 출입증을 목에 걸고 다니는 직원에게 어떤 낯선 사람이 '죄송한데 이 봉투 좀 총무팀에 대신 내주세요'라고 부탁하는 상황과 같다. 총무팀 담당자는 직원의 출입증(로그인 쿠키)만 보고 믿어서 처리해 주지만, 사실 그 봉투 안에는 '내 월급을 사기꾼 계좌로 이체해 주세요'라는 서류가 들어 있고 직원은 내용도 모른 채 심부름만 한 셈이다.",
    why: "웹 브라우저는 어떤 사이트로 요청을 보낼 때 그 사이트의 로그인 쿠키를 자동으로 함께 실어 보내는 편리한 습관이 있다. 이 편리함 때문에 쿠키로 로그인을 유지하는 서비스라면 송금, 회원 탈퇴, 이메일 변경, 관리자 설정 변경 같은 중요한 기능이 모두 공격 대상이 된다. 스프링 시큐리티(Spring Security) 같은 도구가 기본적으로 CSRF 방어를 켜 두는 이유를 이해해야 필요할 때 안전하게 설정할 수 있다.",
    flow: [
      { title: "정상 사이트 로그인", desc: "사용자가 평소처럼 은행 사이트(bank.com)에 로그인하고, 브라우저는 로그인 증명서(세션 쿠키)를 보관한다." },
      { title: "해커의 함정 페이지 방문", desc: "로그아웃하지 않은 채 같은 브라우저로 해커가 이메일이나 메신저로 보낸 낯선 링크(악성 사이트)를 연다." },
      { title: "몰래 위조 요청 발송", desc: "함정 페이지 안에 숨겨진 자동 전송 양식(form)이나 이미지 태그가 사용자 눈치채지 못하게 은행 사이트로 송금 요청을 보낸다." },
      { title: "쿠키가 자동으로 따라감", desc: "브라우저는 요청이 어디서 시작됐든 은행 사이트로 가는 요청이므로 보관 중이던 은행 로그인 쿠키를 자동으로 붙여 보낸다(제한 설정이 없을 때)." },
      { title: "서버가 진짜 요청으로 착각", desc: "은행 서버는 유효한 로그인 쿠키가 들어왔으니 사용자가 직접 누른 송금 요청이라고 믿고 그대로 처리해 버린다." },
    ],
    flowNote: "다행히 브라우저의 기본 규칙(동일 출처 정책, SOP) 덕분에 해커의 사이트는 은행 서버가 돌려준 응답 내용(계좌 잔액 등)을 훔쳐 읽지는 못한다. 그래서 CSRF 공격은 데이터를 훔쳐 보는 것보다 '비밀번호 변경, 송금, 글 삭제'처럼 서버 상태를 바꾸는 행동을 몰래 실행시키는 데 쓰인다. 만약 조회 전용인 GET 요청으로 상태를 바꾸게 만들면 이미지 태그 하나만 심어도 공격이 성공한다.",
    concepts: [
      { term: "CSRF 토큰 (진짜 페이지 증명표)", desc: "서버가 우리 사이트 화면을 열어 준 사용자에게만 몰래 발급하는 예측 불가능한 암호표다. 데이터를 바꾸는 요청을 보낼 때 이 증명표가 함께 와야만 처리하며, 다른 사이트는 이 값을 훔쳐볼 수 없다." },
      { term: "SameSite 쿠키 옵션", desc: "다른 사이트에서 출발한 요청에는 로그인 쿠키를 자동으로 붙이지 않도록 브라우저에 지시하는 설정이다. Lax는 링크 클릭 이동 정도만 허용하고 폼 전송 등은 막으며, Strict는 모든 외부 출발 요청에서 쿠키를 차단한다." },
      { term: "Origin / Referer 헤더 검사", desc: "요청을 보낸 출처 주소가 우리 사이트 도메인이 맞는지 서버가 한 번 더 확인하는 보조 방어 수단이다." },
      { term: "동일 출처 정책 (SOP)", desc: "Same-Origin Policy의 줄임말로, A 사이트에서 실행된 스크립트가 B 사이트의 응답 내용을 함부로 읽지 못하게 막는 브라우저의 기본 안전장치다. (CORS는 이 규칙을 허락된 사이트에 한해 열어 주는 방법이다.)" },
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
      "결제, 삭제, 수정처럼 서버의 데이터를 바꾸는 요청은 절대 GET 방식(주소창만 열어도 실행되는 방식)으로 만들지 말고 POST, PUT, PATCH, DELETE만 사용한다.",
      "로그인 유지에 쿠키를 쓰고 있다면 서버의 CSRF 방어 기능을 끄지 않는다. 반면 브라우저가 자동으로 붙이지 않는 Authorization 헤더에 직접 토큰을 실어 보내는 API 방식이라면 CSRF 위험이 거의 없다.",
      "세션 쿠키에 SameSite=Lax 옵션을 켜면 대부분의 CSRF 공격을 막을 수 있지만, 구형 브라우저나 특수 상황까지 대비하려면 CSRF 토큰과 함께 쓰는 것이 안전하다.",
      "다른 사이트의 요청을 허용하는 CORS(교차 출처 리소스 공유) 설정을 할 때, 모든 사이트 허용(*)과 쿠키 허용(credentials)을 동시에 켜면 보안 구멍이 생기므로 절대 함께 쓰지 않는다.",
    ],
    qa: [
      { q: "요즘 많이 쓰는 JWT(토큰 방식 로그인)를 쓰면 CSRF 걱정을 안 해도 되나요?", a: "토큰을 어디에 담아 보내느냐에 따라 다릅니다. 자바스크립트가 직접 Authorization 헤더에 JWT를 실어 보내면 브라우저가 다른 사이트 요청에 자동으로 붙여 주지 않으므로 CSRF에서 안전합니다. 하지만 JWT를 쿠키에 넣어 두고 브라우저가 자동으로 보내게 만들었다면 일반 세션 쿠키와 똑같이 CSRF 방어가 필요합니다. 핵심은 토큰 종류가 아니라 '브라우저의 자동 전송 여부'입니다." },
      { q: "CSRF 토큰을 쓰면 왜 해커가 요청을 위조할 수 없나요?", a: "해커의 함정 사이트가 은행 사이트로 요청을 몰래 보낼 수는 있어도, 은행 페이지 안에 들어 있는 CSRF 토큰 값을 미리 읽어낼 수는 없기 때문입니다. 브라우저의 동일 출처 정책(SOP)이 다른 사이트의 내용을 읽지 못하게 막아 주므로, 해커는 올바른 토큰이 없는 요청밖에 만들지 못해 서버에서 거절당합니다." },
    ],
    related: ["XSS", "OWASP Top 10", "SQL Injection"],
  },

  "OWASP Top 10": {
    summary: "OWASP Top 10은 전 세계 보안 전문가들이 모인 비영리 단체(OWASP)가 실제 해킹 사고 데이터를 바탕으로 정리한 '웹 서비스에서 가장 자주 터지고 위험한 보안 구멍 10가지' 목록이다. 2025년 최신판에서는 권한 없는 접근(접근 제어 실패)이 1위를 차지했고, 외부 라이브러리 문제(소프트웨어 공급망 실패)와 오류 처리 실수(예외 상황 처리 미흡)가 새롭게 추가되었다.",
    level: "중급",
    tags: ["웹 보안", "체크리스트"],
    updated: "2026-12-10",
    analogy: "소방청이 실제 화재 통계를 모아 발표한 '가장 흔한 대형 화재 원인 10가지 체크리스트'와 같다. 세상의 모든 화재 원인을 다 적지는 못하지만, 건물을 지을 때 이 10가지만 꼼꼼히 점검해도 대부분의 큰 사고를 미리 막을 수 있다.",
    why: "보안에 대해 막막할 때 '대체 무엇부터 챙겨야 하지?'라는 질문에 가장 현실적인 기준과 우선순위를 알려 준다. 실제 회사의 보안 점검 기준, 모의 해킹 보고서, 개발자 면접에서도 모두가 공통으로 사용하는 기준표다. 2025년판은 남이 만든 오픈소스 패키지를 통한 해킹이나 에러 처리 중 보안이 뚫리는 최신 사고 흐름까지 반영하고 있다.",
    flow: [
      { title: "A01 접근 제어 실패 (1위)", desc: "내 주문 번호(/orders/123)를 남의 번호(/orders/124)로만 바꿔서 남의 주문을 보거나(IDOR), 일반 회원이 관리자 기능에 들어가는 등 '누가 무엇을 할 수 있는지' 검사가 빠진 문제다. 서버가 대신 외부 주소를 찌르는 공격(SSRF)도 여기에 통합되었다." },
      { title: "A02 보안 설정 오류 (2위)", desc: "초기 비밀번호를 안 바꾸거나, 불필요한 관리자 페이지가 외부에 열려 있거나, 에러 화면에 서버 내부 정보까지 그대로 노출하는 실수다." },
      { title: "A03 소프트웨어 공급망 실패 (2025 신규)", desc: "내가 짠 코드가 아니라 가져다 쓴 오픈소스 라이브러리, 빌드 도구, 자동 배포(CI/CD) 파이프라인에 취약점이나 악성 코드가 심어져 있어 당하는 공격이다." },
      { title: "A04 암호화 실패", desc: "HTTPS 없이 데이터를 그대로 보내거나, 비밀번호를 암호화 없이 저장하거나, 비밀키를 소스 코드에 그대로 적어 두는 문제다." },
      { title: "A05 인젝션", desc: "SQL Injection이나 XSS처럼 사용자가 입력한 글자가 프로그램 명령어로 착각되어 실행되는 모든 취약점이다." },
      { title: "A06~A10 (설계·인증·무결성·로그·예외 처리)", desc: "안전하지 않은 기능 설계(A06), 허술한 로그인·인증(A07), 검증 없는 데이터·코드 신뢰(A08), 해킹 징후 기록 누락(A09), 에러가 났을 때 오히려 통과시켜 버리는 예외 상황 처리 미흡(A10, 2025 신규)이 포함된다." },
    ],
    flowNote: "이 순위는 '얼마나 자주 발생하는지'와 '뚫렸을 때 피해가 얼마나 큰지'를 합쳐 매긴 것이다. 인젝션(A05) 순위가 예전보다 내려간 것은 공격이 사라져서가 아니라, 최신 프레임워크들이 기본 방어를 잘해 주기 때문이다. 반대로 누가 어떤 데이터에 접근할 수 있는지는 서비스마다 규칙이 달라서 개발자가 직접 챙겨야 하므로 접근 제어 실패(A01)가 계속 1위다.",
    concepts: [
      { term: "IDOR (남의 정보 훔쳐보기)", desc: "Insecure Direct Object Reference의 줄임말로, 주소나 번호(/orders/123 -> 124)만 바꿔 남의 데이터를 조회·수정할 수 있는 취약점이다. 서버가 '이 데이터의 주인이 맞는지' 확인하지 않아 생긴다." },
      { term: "SSRF (서버 속여 내부망 찌르기)", desc: "Server-Side Request Forgery의 줄임말로, 사용자가 입력한 주소(URL)로 서버가 대신 접속하게 해 외부에서는 못 들어가는 회사 내부 서버나 클라우드 비밀 정보를 캐내는 공격이다." },
      { term: "의존성 점검 (SCA / SBOM)", desc: "우리 프로젝트에 설치된 수많은 외부 라이브러리 목록을 관리하고(SBOM), 그중 보안 구멍이 알려진 버전이 있는지 자동 도구(Dependabot 등)로 찾아내는 활동이다(SCA)." },
      { term: "Fail Closed (실패 시 안전하게 닫기)", desc: "권한 확인 서버가 잠깐 고장 나거나 예외 오류가 터졌을 때, 기본값을 '허용(true)'이 아니라 '거부(false)'로 처리해 보안이 뚫리지 않게 막는 원칙이다. A10 항목과 직결된다." },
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
      "화면에서 수정·삭제 버튼을 숨기는 것은 보안이 아니다. 모든 서버 API 안에서 '로그인한 이 사람이 정말 이 데이터의 주인인가'를 반드시 다시 검사한다.",
      "Dependabot이나 Renovate 같은 자동 점검 도구를 켜 두고, 사용한 라이브러리 버전을 고정하는 lock 파일을 함께 관리한다.",
      "실제 서비스 서버(운영 환경)에서는 상세한 에러 내용(스택 트레이스), 개발용 API 문서(Swagger UI), 서버 상태 확인 페이지(Actuator 전체 엔드포인트) 등을 외부인이 보지 못하게 막는다.",
      "로그인 반복 실패, 권한 거부, 관리자 작업은 서버 로그로 남겨 이상 징후에 알림을 받되, 비밀번호나 인증 토큰 같은 비밀 정보는 절대 로그에 적지 않는다.",
    ],
    qa: [
      { q: "OWASP Top 10 중에서 개발자가 가장 신경 써야 할 1순위는 무엇인가요?", a: "1위인 '접근 제어 실패'입니다. SQL Injection 같은 공격은 도구가 어느 정도 자동으로 막아 주지만, '이 게시글을 이 사용자가 지울 수 있는가' 같은 규칙은 우리 서비스만의 비즈니스 로직이라 개발자가 API마다 직접 검사 코드를 넣어야 합니다. 실수로 한 줄만 빼먹어도 남의 개인정보가 그대로 열리고, 자동 보안 검사기로도 잘 잡히지 않아 가장 조심해야 합니다." },
      { q: "2025년 개정판에서 새롭게 강조된 변화는 무엇인가요?", a: "외부 라이브러리나 빌드·배포 도구에서 시작되는 '소프트웨어 공급망 실패(A03)'와, 오류가 났을 때 안전하게 막지 못하는 '예외 상황 처리 미흡(A10)'이 새로 추가되었습니다. 또한 서버가 대신 외부 요청을 보내는 취약점(SSRF)이 접근 제어 실패(A01) 안으로 통합되었고, 보안 설정 오류(A02)가 2위로 올라갔습니다." },
    ],
    related: ["SQL Injection", "XSS", "CSRF"],
  },

  "대칭키와 공개키 암호화": {
    summary: "대칭키 암호화는 암호를 걸고 풀 때 똑같은 열쇠 하나를 쓰는 방식으로 속도가 매우 빠르지만 열쇠를 상대에게 안전하게 전달하기가 어렵다. 공개키 암호화는 누구나 잠글 수 있는 '공개키'와 주인만 열 수 있는 '개인키' 한 쌍을 쓰는 방식으로, 처음 만나는 상대와 안전하게 비밀 열쇠를 나누거나 진짜 본인임을 증명(전자 서명)할 때 쓴다. 우리가 쓰는 HTTPS 웹사이트는 둘의 장점만 합쳐, 공개키 방식으로 먼저 안전하게 열쇠를 나눈 뒤 실제 대화는 빠른 대칭키로 암호화한다.",
    level: "중급",
    tags: ["웹 보안", "암호화", "네트워크"],
    updated: "2026-12-10",
    analogy: "대칭키는 똑같은 열쇠 두 개를 만들어 하나씩 나눠 갖는 자물쇠다. 여닫기는 빠르고 편하지만, 멀리 떨어진 상대에게 도둑맞지 않고 열쇠를 어떻게 보내줄지가 고민이다. 반면 공개키는 길거리에 놓인 '우체통'과 같다. 편지 넣는 구멍(공개키)은 누구나 쓸 수 있게 열려 있지만, 안에 들어간 편지를 꺼내는 열쇠(개인키)는 우체통 주인만 가지고 있다.",
    why: "웹사이트 자물쇠 표시(HTTPS), 로그인 토큰(JWT) 서명, 서버 원격 접속(SSH), 데이터베이스에 저장하는 개인정보 암호화, 결제 알림(웹훅) 검증까지 개발을 하다 보면 암호화를 안 쓸 수가 없다. 상황에 따라 어떤 암호화를 골라야 하는지, 왜 수학 공식을 직접 짜지 말고 검증된 도구를 써야 하는지, 그리고 열쇠(키)를 코드에 적으면 왜 큰일이 나는지 알아야 보안 사고를 막을 수 있다.",
    flow: [
      { title: "대칭키 암호화 (같은 열쇠)", desc: "보내는 사람과 받는 사람이 같은 비밀키를 가지고 AES-GCM 같은 방식으로 빠르게 잠그고 푼다. 큰 데이터를 암호화할 때 알맞다." },
      { title: "공개키 암호화 (두 개의 열쇠)", desc: "받는 사람의 공개키로 잠그면 오직 받는 사람의 개인키로만 열 수 있다. 계산이 느려서 큰 데이터 전체가 아니라 작은 비밀키를 전달할 때 주로 쓴다." },
      { title: "전자 서명 (도장 찍기)", desc: "반대로 보내는 사람이 자기만의 개인키로 서명을 찍으면, 누구나 공개키로 '진짜 그 사람이 보낸 것이고 중간에 글자가 안 바뀌었음'을 확인할 수 있다." },
      { title: "HTTPS의 합작 방식 (TLS)", desc: "브라우저와 서버가 처음 연결할 때 공개키 방식 키 교환(ECDHE)과 인증서 서명으로 안전하게 '이번 대화용 임시 대칭키'를 합의하고, 그 뒤 모든 웹 페이지 데이터는 빠른 대칭키로 암호화해 주고받는다." },
    ],
    flowNote: "목적에 따라 쓰는 도구가 다르다. '남이 못 읽게 감추기(기밀성)'는 암호화가 담당하고, '내용이 안 바뀌었는지·진짜 그 사람이 보냈는지 확인하기(무결성과 인증)'는 전자 서명이나 메시지 인증 코드(HMAC)가 담당한다. 참고로 비밀번호를 저장할 때 쓰는 해시(Hash)는 한 번 바꾸면 원래 글자로 되돌릴 수 없는 단방향 방식이라, 열쇠로 다시 풀 수 있는 암호화와는 완전히 다르다.",
    concepts: [
      { term: "AES-GCM (대표 대칭키 방식)", desc: "가장 표준적으로 쓰이는 빠른 대칭키 암호화 방식이다. 내용을 잠그는 것뿐 아니라 중간에 누군가 내용을 고쳤는지도 함께 검사해 준다. 같은 키를 쓸 때 매번 넣는 랜덤값(nonce/IV)을 절대 재사용하면 안 된다." },
      { term: "RSA와 ECC (대표 공개키 방식)", desc: "공개키·개인키를 만드는 대표적인 방식이다. 최신 방식인 ECC(타원곡선 암호)는 RSA보다 훨씬 짧은 열쇠 길이로도 똑같이 튼튼한 보안을 제공해 모바일과 HTTPS(TLS)에서 널리 쓰인다." },
      { term: "HMAC (비밀키 도장)", desc: "서로 알고 있는 비밀키와 해시 함수를 섞어 만드는 위조 방지 도장이다. 결제 알림(웹훅)이 진짜 결제사에서 온 것인지 검증하거나, JWT 토큰 서명(HS256)에 자주 쓰인다." },
      { term: "인증서와 CA (공인 인증 기관)", desc: "'이 공개키는 진짜 해당 도메인의 것이 맞다'라고 모두가 믿는 보증 기관(CA, Certificate Authority)이 전자 서명으로 보증해 준 디지털 신분증이다." },
      { term: "KMS / Secrets Manager (열쇠 금고)", desc: "암호화 열쇠나 데이터베이스 비밀번호를 소스 코드나 깃(Git)에 적지 않고, 클라우드(AWS 등)의 안전한 전용 금고에 보관·교체·기록해 주는 관리 서비스다." },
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
      "암호화 기능을 직접 수학적으로 구현하지 말고, 언어와 라이브러리가 검증해 둔 표준 방식(AES-GCM, Ed25519, ECDHE 등)을 그대로 사용한다.",
      "오래되어 이미 뚫린 약한 방식(AES-ECB 모드, DES, MD5, SHA-1 서명)은 절대 새로 쓰지 않는다.",
      "암호화 열쇠나 API 비밀키는 소스 코드, 설정 파일, 깃(Git) 저장소에 절대 올리지 말고, 환경 변수나 KMS·Secrets Manager 같은 비밀 관리 금고에서 읽어 와 주기적으로 교체한다.",
      "전자 서명이나 HMAC 도장이 일치하는지 비교할 때는 앞에서부터 한 글자씩 비교하고 바로 멈추는 일반 비교 대신, 항상 같은 시간이 걸리는 전용 비교 함수(MessageDigest.isEqual 등)를 써서 시간 차이를 이용한 해킹(타이밍 공격)을 막는다.",
    ],
    qa: [
      { q: "HTTPS 통신에서 대칭키와 공개키를 번거롭게 둘 다 쓰는 이유가 뭔가요?", a: "각각의 약점을 서로 보완하기 위해서입니다. 공개키 방식은 처음 만나는 서버와도 열쇠를 안전하게 나눌 수 있지만 계산이 너무 느려 웹 페이지 데이터를 계속 주고받기엔 무리입니다. 대칭키 방식은 아주 빠르지만 처음에 열쇠를 어떻게 안전하게 건네줄지가 문제입니다. 그래서 처음 인사할 때(핸드셰이크)만 공개키 기반 키 교환(ECDHE)과 인증서 서명으로 이번 통신용 임시 대칭키를 안전하게 정하고, 실제 데이터 통신은 빠른 대칭키로 처리합니다." },
      { q: "암호화와 해싱(Hashing)은 어떻게 다른가요?", a: "가장 큰 차이는 '원래 글자로 되돌릴 수 있는가'입니다. 암호화는 열쇠(키)만 있으면 언제든 원래 글자로 복원(복호화)할 수 있어서, 나중에 다시 꺼내 봐야 하는 개인정보 같은 데이터에 씁니다. 반면 해싱은 믹서기로 갈아 버리는 것처럼 원래 글자로 되돌릴 수 없는 일방통행 변환이라, 원문을 알 필요 없이 입력값이 맞는지 대조만 하면 되는 비밀번호 저장에 씁니다." },
    ],
    related: ["비밀번호 해싱", "OWASP Top 10", "2진수와 문자 인코딩"],
  },

  "비밀번호 해싱": {
    summary: "사용자의 비밀번호는 데이터베이스에 원래 글자 그대로나 풀 수 있는 암호로 저장하면 절대 안 되며, 다시 되돌릴 수 없고 일부러 계산 속도를 느리게 만든 '비밀번호 전용 해시 함수'(Argon2id, bcrypt, scrypt, PBKDF2)로 뭉개서 저장해야 한다. 이때 사람마다 서로 다른 무작위 값(솔트)을 섞어 저장해, 데이터베이스가 통째로 유출되더라도 해커가 원래 비밀번호를 알아내기 매우 어렵게 만든다.",
    level: "중급",
    tags: ["웹 보안", "암호화", "인증"],
    updated: "2026-12-10",
    analogy: "비밀번호라는 반죽을 금고에 그대로 보관하는 대신, 오븐에 구워 특정 모양의 쿠키만 남기는 것과 같다. 같은 반죽을 넣으면 늘 같은 쿠키가 나오니 로그인할 때 비밀번호가 맞는지 비교할 수는 있지만, 쿠키만 보고 반죽 재료를 거꾸로 되돌려 알 수는 없다. 여기에 '솔트'는 사람마다 반죽에 조금씩 다르게 뿌리는 무작위 향신료라서 같은 비밀번호를 써도 완전히 다른 모양의 쿠키가 나오고, 굽는 시간을 일부러 아주 길게 만들어서 해커가 수억 개를 한꺼번에 구워 대조해 보지 못하게 막는다.",
    why: "해킹이나 실수로 데이터베이스(DB)가 유출되는 사고는 언제든 일어날 수 있다. 만약 비밀번호를 일반 빠른 해시(SHA-256)로 한 번만 뭉개서 저장하면, 해커는 고성능 그래픽카드(GPU)를 돌려 1초에 수십억 개의 비밀번호를 대입해 금방 원래 비밀번호를 찾아낸다. 게다가 많은 사람이 여러 사이트에서 같은 비밀번호를 돌려 쓰기 때문에, 우리 서비스가 뚫리면 사용자의 다른 은행이나 메일 계정까지 연쇄 피해를 입게 된다.",
    flow: [
      { title: "회원가입 시 랜덤 값(솔트) 섞기", desc: "사용자가 비밀번호를 입력하면, 서버가 매번 새로 만든 무작위 글자(솔트)를 비밀번호에 덧붙여 느린 해시 함수로 계산한다." },
      { title: "설정과 함께 결과 저장", desc: "사용한 방식, 계산 난이도(비용 인자), 솔트, 최종 해시값을 하나의 문자열로 묶어 저장한다. 예: $argon2id$v=19$m=19456,t=2,p=1$솔트$해시." },
      { title: "로그인 시 같은 방식으로 계산", desc: "사용자가 로그인을 시도하면, 저장된 문자열에서 솔트와 난이도 설정을 꺼내 방금 입력한 비밀번호를 똑같이 해시한다." },
      { title: "결과 비교", desc: "방금 계산한 해시값과 저장된 해시값이 같으면 인증에 성공한다. 이때도 시간 차이를 노린 해킹을 막는 상수 시간 비교를 쓴다." },
      { title: "성능 발전에 맞춘 업그레이드", desc: "세월이 지나 컴퓨터가 빨라져 난이도나 알고리즘을 올려야 할 때는, 사용자가 로그인에 성공하는 순간 새 기준에 맞춰 다시 계산해 덮어쓴다." },
    ],
    flowNote: "파일 검사 등에 쓰이는 일반 해시(SHA-256)는 속도가 아주 빠르도록 설계되어 있어서, 해커가 비밀번호를 무작위로 대입할 때도 초고속으로 계산해 버린다. 반면 비밀번호 전용 해시는 계산 반복 횟수와 메모리 사용량을 크게 잡아 한 번 확인하는 데 수십~수백 밀리초가 걸리게 만든다. 정상 사용자가 로그인할 때 잠깐의 시간은 거의 느껴지지 않지만, 수억 번을 찍어 맞춰야 하는 해커에게는 현실적으로 불가능할 만큼 시간이 늘어난다.",
    concepts: [
      { term: "솔트 (Salt, 소금 치기)", desc: "비밀번호를 변환하기 전에 사용자마다 다르게 덧붙이는 무작위 값이다. 덕분에 똑같은 비밀번호라도 전혀 다른 해시값이 되어, 미리 계산해 둔 해킹 표(레인보우 테이블)를 무력화한다. 비밀일 필요는 없어 결과와 함께 저장한다." },
      { term: "페퍼 (Pepper, 후추 치기)", desc: "모든 비밀번호에 공통으로 몰래 섞어 넣는 비밀 값이다. 솔트와 달리 데이터베이스가 아닌 별도의 안전한 곳(클라우드 금고 KMS 등)에 보관하므로, 데이터베이스만 유출되었을 때 한 겹 더 막아 준다." },
      { term: "Argon2id (최신 권장 방식)", desc: "계산할 때 CPU뿐만 아니라 메모리를 많이 쓰도록 만들어져, 그래픽카드(GPU)나 전용 해킹 기계를 동원한 대량 대입 공격에 가장 강한 최신 표준 방식이다. 국제 보안 기구(OWASP)의 1순위 권장 알고리즘이다." },
      { term: "bcrypt (검증된 대표 방식)", desc: "오랫동안 널리 쓰여 신뢰성이 검증된 방식이며 스프링 시큐리티(Spring Security)의 기본 설정이다. 다만 비밀번호가 72바이트(영문 72자)를 넘으면 뒷부분이 잘리는 제약이 있다." },
      { term: "비용 인자 (Cost Factor)", desc: "해시 계산을 몇 번 반복할지, 메모리를 얼마나 쓸지 정하는 난이도 숫자다. 컴퓨터 성능이 좋아질수록 이 숫자를 함께 올려 주어야 보안 수준이 유지된다." },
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
      "비밀번호는 반드시 Argon2id(최선)나 bcrypt 같은 비밀번호 전용 해시로 저장한다. MD5, SHA-1, SHA-256 같은 일반 빠른 해시나 복호화가 가능한 암호화(AES)로 저장하면 안 된다.",
      "솔트를 직접 고정된 문자열로 정해 넣지 말고, 보안 라이브러리가 매번 알아서 새로운 무작위 솔트를 만들도록 맡긴다.",
      "로그인에 실패했을 때 '없는 아이디입니다'와 '비밀번호가 틀렸습니다'를 구분해 알려 주면 해커가 가입된 이메일 목록을 알아낼 수 있으므로, 항상 \"아이디 또는 비밀번호가 올바르지 않습니다\"처럼 같은 문구로 안내한다.",
      "안전한 저장만으로 끝내지 말고, 로그인 시도 횟수 제한, 이미 유출된 흔한 비밀번호 사용 금지, 2단계 인증(OTP 등)을 함께 적용한다.",
    ],
    qa: [
      { q: "SHA-256도 되돌릴 수 없는 해시 함수인데, 왜 비밀번호 저장에 쓰면 안 되나요?", a: "SHA-256은 원래 파일이 변조되지 않았는지 빠르게 확인하려고 만든 함수라 계산 속도가 엄청나게 빠릅니다. 요즘 컴퓨터나 그래픽카드(GPU)를 이용하면 1초에 수십억 개의 비밀번호를 대입해 볼 수 있어서, 흔한 비밀번호는 몇 초 만에 다 풀립니다. 비밀번호 전용 해시는 일부러 계산을 느리고 무겁게 만들어 해커의 대입 공격 비용을 크게 높입니다." },
      { q: "솔트(Salt)는 해시 결과와 함께 데이터베이스에 그대로 저장한다면서요? 그럼 솔트도 같이 유출되면 소용없는 것 아닌가요?", a: "솔트는 비밀번호처럼 숨겨야 하는 비밀 값이 아니라, '사람마다 서로 다르게 만드는 고유한 꼬리표' 역할입니다. 솔트가 유출되더라도 모든 사용자의 솔트가 다 다르기 때문에, 해커는 미리 만들어 둔 해킹 표(레인보우 테이블)를 쓰지 못하고 수만 명의 계정을 하나씩 처음부터 따로 계산해 대입해야 합니다. 공격에 드는 시간과 비용을 크게 늘리는 것이 솔트의 목적입니다." },
    ],
    related: ["대칭키와 공개키 암호화", "OWASP Top 10", "해시 테이블"],
  },
};
