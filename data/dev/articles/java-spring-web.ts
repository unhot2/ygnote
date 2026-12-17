import type { Article } from "../types";

/** Java 탭: Spring Web (MVC, REST, Security, WebFlux) */
export const JAVA_SPRING_WEB_ARTICLES: Record<string, Article> = {
  "DispatcherServlet 흐름": {
    summary: "사용자가 웹 브라우저에서 요청을 보내면, Spring 서버에서는 DispatcherServlet이라는 중앙 접수원이 모든 요청을 가장 먼저 받는다. 그다음 알맞은 담당 코드(컨트롤러)를 찾아 실행하고, 결과를 JSON(데이터 형식)이나 화면으로 포장해 돌려준다.",
    level: "중급",
    tags: ["Spring MVC", "웹"],
    updated: "2026-12-10",
    analogy:
      "큰 종합병원의 안내 데스크와 같다. 어떤 증상으로 오든 모든 환자(요청)는 먼저 안내 데스크(DispatcherServlet)를 거친다. 안내 직원은 증상을 듣고 내과·정형외과 중 어느 진료과(컨트롤러)로 갈지 연결해 주고, 진료가 끝나면 처방전과 결과지(응답)를 정리해 돌려준다. 각 진료과는 접수 업무를 신경 쓰지 않고 진료에만 집중할 수 있다.",
    why: "\"로그인 체크 코드는 어디서 실행되지?\", \"사용자가 보낸 JSON 글자를 누가 자바 객체로 바꿔 주지?\", \"에러가 나면 누가 잡아서 응답을 만들지?\" 같은 궁금증이 개발 중에 꼭 생긴다. 이 전체 순서를 알고 있으면 문제가 생겼을 때 어느 단계에서 막혔는지 바로 찾아낼 수 있다.",
    flow: [
      { title: "입구 필터 통과", desc: "요청이 Spring 안으로 들어오기 전, 웹 서버(Tomcat) 앞단의 필터들이 글자 깨짐 방지(인코딩), 보안, 기록(로깅) 같은 기본 검사를 먼저 한다." },
      { title: "중앙 접수원 도착 (DispatcherServlet)", desc: "모든 웹 요청을 한곳에서 받아 전체 순서를 지휘하는 Spring의 핵심 입구다." },
      { title: "담당자 찾기 (HandlerMapping)", desc: "요청 주소(/api/me 등)와 방식(GET, POST 등)을 보고 어떤 컨트롤러 메서드가 처리할지 찾는다." },
      { title: "컨트롤러 실행 전 검사 (인터셉터)", desc: "담당 메서드를 부르기 직전에 인터셉터의 preHandle이 실행된다. 권한이 없거나 문제가 있으면 false를 반환해 여기서 요청을 멈춘다." },
      { title: "재료 준비 및 실행 (HandlerAdapter)", desc: "매개변수 준비기(ArgumentResolver)가 주소 속 숫자나 요청 본문(JSON)을 자바 객체로 만들어 컨트롤러에 넘기고 실행한다." },
      { title: "결과 포장 및 예외 처리", desc: "컨트롤러가 반환한 자바 객체를 HttpMessageConverter가 JSON 글자로 바꿔 돌려준다. 중간에 에러가 나면 예외 처리기(@ControllerAdvice)가 대신 에러 응답을 만든다." },
    ],
    flowNote:
      "사용자가 보낸 JSON 데이터를 자바 객체로 바꾸거나(@RequestBody), 반대로 서버의 자바 객체를 JSON으로 바꿔 돌려주는 일은 모두 HttpMessageConverter(메시지 변환기)가 자동으로 처리한다. 날짜 모양이나 필드 이름이 이상하게 나온다면 이 변환을 담당하는 Jackson(제이슨 변환 라이브러리) 설정을 살펴보면 된다.",
    concepts: [
      { term: "프론트 컨트롤러 (Front Controller)", desc: "모든 요청을 하나의 창구에서 먼저 받아 공통 작업을 처리한 뒤, 알맞은 담당자에게 분배하는 설계 방식이다." },
      { term: "HandlerMapping (담당자 지도)", desc: "요청 주소와 방식에 맞는 컨트롤러 메서드를 찾아 연결해 주는 역할이다. 주로 RequestMappingHandlerMapping이 이 일을 한다." },
      { term: "ArgumentResolver (재료 준비기)", desc: "컨트롤러가 필요로 하는 재료(주소 값, JSON 본문, 로그인 정보 등)를 요청에서 꺼내 자바 객체로 만들어 준다. 직접 만들면 @LoginUser처럼 편하게 쓸 수도 있다." },
      { term: "HttpMessageConverter (번역기)", desc: "웹에서 오가는 텍스트(JSON 등)와 서버 내부의 자바 객체를 서로 변환해 준다. JSON 변환에는 주로 MappingJackson2HttpMessageConverter가 쓰인다." },
      { term: "HandlerExceptionResolver (사고 수습기)", desc: "요청을 처리하다 예외(에러)가 터졌을 때 프로그램이 멈추지 않도록, 깔끔한 에러 응답으로 바꿔 주는 단계다." },
    ],
    code: [
      {
        file: "LoginUserResolver.java",
        lang: "Spring Boot 3",
        code: `// 커스텀 ArgumentResolver: 컨트롤러 매개변수로 로그인 사용자 받기
@Target(ElementType.PARAMETER)
@Retention(RetentionPolicy.RUNTIME)
public @interface LoginUser {}

@Component
class LoginUserArgumentResolver implements HandlerMethodArgumentResolver {
    public boolean supportsParameter(MethodParameter p) {
        return p.hasParameterAnnotation(LoginUser.class) && p.getParameterType() == AuthUser.class;
    }
    public Object resolveArgument(MethodParameter p, ModelAndViewContainer m,
                                  NativeWebRequest req, WebDataBinderFactory f) {
        var auth = SecurityContextHolder.getContext().getAuthentication();
        return (AuthUser) auth.getPrincipal();
    }
}

@Configuration
@RequiredArgsConstructor
class WebConfig implements WebMvcConfigurer {
    private final LoginUserArgumentResolver resolver;
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> rs) { rs.add(resolver); }
}

@RestController
class MyPageController {
    @GetMapping("/api/me")
    MeResponse me(@LoginUser AuthUser user) { return new MeResponse(user.id(), user.name()); }
}`,
      },
    ],
    points: [
      "요청이 이상하게 동작하면 \"필터 → DispatcherServlet → 인터셉터 → 매개변수 변환 → 컨트롤러 → 응답 변환 → 예외 처리\" 순서 중 어디서 문제가 생겼는지 좁혀 가면 빨리 찾는다.",
      "설정 파일에 logging.level.org.springframework.web=DEBUG를 켜면, 내 요청이 어떤 컨트롤러와 연결되었는지 로그로 자세히 볼 수 있다.",
      "로그인한 사용자 정보나 페이지 번호처럼 여러 컨트롤러에서 반복해서 꺼내 쓰는 값은 ArgumentResolver로 분리하면 코드가 훨씬 깔끔해진다.",
    ],
    qa: [
      {
        q: "DispatcherServlet의 동작 과정을 쉽게 설명해 주세요.",
        a: "요청이 입구 필터를 지나 DispatcherServlet에 도착하면, 먼저 HandlerMapping으로 실행할 컨트롤러 메서드를 찾습니다. 그다음 인터셉터로 사전 검사를 한 뒤, HandlerAdapter가 ArgumentResolver를 통해 필요한 매개변수를 준비해서 컨트롤러를 실행합니다. 마지막으로 반환된 결과는 HttpMessageConverter가 JSON 등으로 바꿔 응답하고, 중간에 에러가 나면 예외 처리기(HandlerExceptionResolver)가 정리해 돌려줍니다.",
      },
    ],
    related: ["필터 vs 인터셉터", "@ControllerAdvice 예외 처리", "요청 검증"],
  },

  "필터 vs 인터셉터": {
    summary: "필터와 인터셉터는 둘 다 요청을 가로채 공통 작업을 처리하지만 일하는 위치가 다르다. 필터는 Spring 바깥(서버 입구)에서 가장 먼저 움직이고, 인터셉터는 Spring 안으로 들어온 뒤 컨트롤러 직전에 움직인다.",
    level: "중급",
    tags: ["Spring MVC", "웹"],
    updated: "2026-12-10",
    analogy:
      "필터는 아파트 단지 정문 경비실이다. 단지(Spring)에 들어가기 전에 모든 방문객을 상대로 출입 목적을 묻고 위험한 물건이 없는지 확인한다. 반면 인터셉터는 각 동 현관의 안내 데스크다. 방문객이 어느 집(어떤 컨트롤러 메서드)에 가려는지 정확히 알고 있어, \"이 집은 관계자 외 출입 금지\" 같은 세밀한 확인을 할 수 있다.",
    why: "로그인 확인, 요청 기록 남기기, 걸린 시간 측정 같은 공통 기능을 만들 때 \"필터에 넣을까, 인터셉터에 넣을까?\" 고민하게 된다. 위치를 잘못 고르면 Spring의 전역 예외 처리(@ControllerAdvice)가 에러를 잡지 못하거나, 지금 어떤 컨트롤러가 실행될 차례인지 알 수 없어서 막히게 된다.",
    flow: [
      { title: "필터 실행 (들어갈 때)", desc: "웹 서버(Tomcat)가 필터들을 차례대로 실행한다. Spring에 들어가기 전이라 요청·응답 데이터 자체를 감싸거나 수정할 수 있다." },
      { title: "DispatcherServlet 진입", desc: "필터를 무사히 통과한 요청이 Spring MVC의 중앙 접수원으로 들어온다." },
      { title: "인터셉터 사전 검사 (preHandle)", desc: "이제 어떤 컨트롤러 메서드가 실행될지 정해진 상태다. 메서드에 붙은 어노테이션 등을 보고 실행 여부를 결정하며, false를 주면 중단된다." },
      { title: "컨트롤러 실행", desc: "검사를 통과하면 실제 비즈니스 요청을 처리하는 컨트롤러가 실행된다." },
      { title: "인터셉터 사후 처리", desc: "컨트롤러가 정상적으로 끝나면 postHandle이, 에러가 나더라도 응답 직전에 afterCompletion이 꼭 실행된다." },
      { title: "필터 마무리 (나갈 때)", desc: "응답이 사용자에게 나가기 직전에 필터의 나머지 뒷정리 코드(예: 처리 시간 로그 기록)가 실행된다." },
    ],
    flowNote:
      "로그인과 보안을 담당하는 Spring Security는 필터 방식으로 만들어져 있다. 그래서 로그인 실패 같은 인증 에러는 컨트롤러 근처까지 가지도 못하고 입구 필터에서 바로 끝나 버린다. 이 때문에 Spring의 @ControllerAdvice로 잡히지 않으며, 보안 에러 응답은 Security의 AuthenticationEntryPoint에서 따로 만들어야 한다.",
    concepts: [
      { term: "Filter (필터)", desc: "자바 웹 표준(jakarta.servlet.Filter) 기능이다. 이미지·HTML 같은 정적 파일 요청까지 포함해 서버로 들어오는 거의 모든 요청에 적용된다." },
      { term: "OncePerRequestFilter", desc: "내부 포워딩 등으로 같은 요청이 여러 번 통과할 때도, 한 번의 요청당 딱 한 번만 실행되도록 보장해 주는 Spring의 편리한 필터 클래스다." },
      { term: "HandlerInterceptor (인터셉터)", desc: "preHandle(전), postHandle(후), afterCompletion(완료) 세 시점에 개입한다. 어떤 컨트롤러 메서드와 어노테이션이 붙어 있는지 확인할 수 있다." },
      { term: "적용 경로 설정", desc: "필터는 FilterRegistrationBean으로, 인터셉터는 WebMvcConfigurer의 addPathPatterns·excludePathPatterns로 적용할 주소를 정한다." },
    ],
    code: [
      {
        file: "WebConfig.java",
        lang: "Spring Boot 3",
        code: `// 필터: 요청·응답 원문이 필요한 일 (추적 ID, 요청 본문 캐싱, CORS, 보안)
@Component
class RequestLogFilter extends OncePerRequestFilter {
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        long start = System.currentTimeMillis();
        try { chain.doFilter(req, res); }
        finally { log.info("{} {} {} {}ms", req.getMethod(), req.getRequestURI(), res.getStatus(),
                           System.currentTimeMillis() - start); }
    }
}

// 인터셉터: 어떤 컨트롤러인지 알아야 하는 일 (어노테이션 기반 권한, 메뉴 접근)
@Component
class AdminOnlyInterceptor implements HandlerInterceptor {
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) {
        if (handler instanceof HandlerMethod hm && hm.hasMethodAnnotation(AdminOnly.class)) {
            if (!isAdmin(req)) throw new BusinessException(ErrorCode.FORBIDDEN, req.getRequestURI());
        }
        return true;
    }
}

@Configuration
@RequiredArgsConstructor
class WebConfig implements WebMvcConfigurer {
    private final AdminOnlyInterceptor adminOnly;
    public void addInterceptors(InterceptorRegistry r) {
        r.addInterceptor(adminOnly).addPathPatterns("/api/**").excludePathPatterns("/api/health");
    }
}`,
      },
    ],
    points: [
      "요청·응답 원문을 통째로 다루거나 보안(Spring Security), 글자 인코딩, 요청 추적 ID 발급 같은 일은 필터에 둔다.",
      "\"관리자 전용 어노테이션(@AdminOnly)이 붙었나?\"처럼 컨트롤러 정보가 필요한 작업은 인터셉터나 AOP(관점 지향 프로그래밍)가 알맞다.",
      "필터에서 에러가 발생하면 @ControllerAdvice가 잡지 못하므로, 필터 안에서 직접 에러 응답을 작성해 보내야 한다.",
      "요청 본문(JSON)은 한 번 읽으면 사라지는 스트림이라, 필터에서 로그를 남기려고 읽어 버리면 컨트롤러가 읽지 못한다. 이때는 ContentCachingRequestWrapper로 감싸서 재사용한다.",
    ],
    qa: [
      {
        q: "필터와 인터셉터의 차이를 쉽게 설명하면?",
        a: "필터는 Spring 바깥인 서블릿 영역에서 동작해 모든 요청의 앞단에서 요청·응답 자체를 검사하거나 바꿀 수 있습니다. 인터셉터는 Spring 안쪽에서 동작해 어떤 컨트롤러 메서드가 호출되는지 정보를 알 수 있고, 인터셉터에서 발생한 예외는 @ControllerAdvice로 처리할 수 있다는 점이 다릅니다.",
      },
    ],
    related: ["DispatcherServlet 흐름", "로깅과 MDC", "인증·인가 흐름", "@ControllerAdvice 예외 처리"],
  },

  "@ControllerAdvice 예외 처리": {
    summary: "코드 곳곳에서 에러(예외)가 터졌을 때 컨트롤러마다 try-catch를 쓰지 않고, @RestControllerAdvice라는 한곳으로 에러를 모아 통일된 에러 응답을 만들어 돌려주는 기능이다.",
    level: "중급",
    tags: ["Spring MVC", "예외"],
    updated: "2026-12-10",
    analogy:
      "회사의 통합 고객센터와 같다. 배송팀, 결제팀, 회원팀 등 어느 부서에서 문제가 생기든(어느 컨트롤러나 서비스에서 예외가 나든) 불만은 고객센터(@RestControllerAdvice) 한 곳으로 모인다. 고객센터는 정해진 표준 양식에 맞춰 \"무슨 문제가 왜 생겼는지\" 깔끔하게 정리해 고객에게 안내한다.",
    why: "컨트롤러마다 각자 try-catch로 에러를 처리하면 똑같은 코드가 수십 번 반복되고, API마다 에러 응답 모양이 제각각이 된다. 그러면 프론트엔드 개발자가 화면마다 다르게 에러를 처리해야 해서 힘들어진다. 또 우리가 예상한 에러(재고 부족 등)와 진짜 서버 장애(널 에러 등)의 로그 기록도 한곳에서 깔끔하게 나눌 수 있다.",
    flow: [
      { title: "예외(에러) 발생", desc: "입력값 검증, 서비스 로직, 컨트롤러 실행 중 문제가 생기면 예외를 던진다(throw)." },
      { title: "담당 핸들러 찾기", desc: "DispatcherServlet이 @RestControllerAdvice 안에서 방금 난 에러와 가장 딱 맞는 @ExceptionHandler 메서드를 찾는다." },
      { title: "표준 에러 응답 만들기", desc: "찾은 핸들러가 HTTP 상태 코드(400, 404, 500 등)와 에러 코드·메시지를 정해진 형식으로 포장해 돌려준다." },
      { title: "상황에 맞는 로그 남기기", desc: "잘못된 입력 같은 업무 에러는 경고(warn) 수준으로, 예상 못한 시스템 에러는 심각(error) 수준과 상세 위치(스택 트레이스)로 기록한다." },
    ],
    flowNote:
      "앞단의 필터(Spring Security 포함)에서 터진 에러는 DispatcherServlet 바깥쪽 일이라 @RestControllerAdvice까지 오지 않는다. 따라서 401(로그인 안 함), 403(권한 없음) 같은 보안 에러도 Security 설정의 entryPoint와 accessDeniedHandler에서 똑같은 응답 모양으로 맞춰 주어야 프론트엔드가 일관되게 처리할 수 있다.",
    concepts: [
      { term: "@RestControllerAdvice", desc: "프로젝트 전체 컨트롤러에서 발생하는 예외를 한곳에서 가로채 JSON 응답으로 바꿔 주는 전역 처리기다." },
      { term: "@ExceptionHandler", desc: "\"이 메서드에서는 BusinessException 에러만 처리할게\"처럼 특정 예외 종류를 담당하도록 지정하는 어노테이션이다." },
      { term: "ProblemDetail", desc: "Spring 6(Boot 3)부터 기본 제공하는 국제 표준(RFC 9457) 에러 응답 형식이다. type, title, status, detail 같은 정해진 칸을 가진다." },
      { term: "ResponseEntityExceptionHandler", desc: "잘못된 요청 값이나 지원하지 않는 HTTP 메서드 같은 Spring 기본 에러들을 ProblemDetail 형태로 자동 변환해 주는 부모 클래스다." },
    ],
    code: [
      {
        file: "GlobalExceptionHandler.java",
        lang: "Spring Boot 3",
        code: `@RestControllerAdvice
@Slf4j
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    @ExceptionHandler(BusinessException.class)
    ProblemDetail business(BusinessException e) {
        log.warn("[{}] {}", e.getErrorCode().getCode(), e.getMessage());
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(e.getErrorCode().getStatus(), e.getErrorCode().getMessage());
        pd.setProperty("code", e.getErrorCode().getCode());
        return pd;
    }

    // @Valid 실패: 필드별 오류 목록
    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e,
            HttpHeaders headers, HttpStatusCode status, WebRequest req) {
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "입력값이 올바르지 않습니다");
        pd.setProperty("code", "COMMON_001");
        pd.setProperty("errors", e.getBindingResult().getFieldErrors().stream()
            .map(f -> Map.of("field", f.getField(), "reason", String.valueOf(f.getDefaultMessage()))).toList());
        return ResponseEntity.badRequest().body(pd);
    }

    @ExceptionHandler(Exception.class)
    ProblemDetail unknown(Exception e) {
        log.error("unexpected", e);
        ProblemDetail pd = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "잠시 후 다시 시도해 주세요");
        pd.setProperty("code", "COMMON_999");
        return pd;
    }
}

// 응답 예 (400)
// {"type":"about:blank","title":"Bad Request","status":400,"detail":"입력값이 올바르지 않습니다",
//  "instance":"/api/orders","code":"COMMON_001","errors":[{"field":"quantity","reason":"1 이상이어야 합니다"}]}`,
      },
    ],
    points: [
      "에러 응답 모양(ProblemDetail 또는 팀 자체 규칙)을 하나로 통일하고, Security 필터에서 내보내는 에러 응답도 똑같은 모양으로 맞춘다.",
      "500 서버 에러 응답에 자바 내부 에러 메시지나 코드 위치(스택 트레이스)를 그대로 보내면 보안에 위험하고 사용자도 이해할 수 없으니, 친절한 안내 문구만 보낸다.",
      "모든 에러의 부모인 Exception.class를 잡는 핸들러를 마지막 안전망으로 두고, 여기에 걸리면 반드시 error 로그를 남겨 개발자가 바로 알 수 있게 한다.",
    ],
    qa: [
      {
        q: "전역 예외 처리는 왜 쓰고 어떻게 구현하나요?",
        a: "컨트롤러마다 중복되는 try-catch를 없애고 프론트엔드가 받기 편한 일관된 에러 응답 형식을 유지하기 위해 씁니다. @RestControllerAdvice 클래스 안에 예외 타입별 @ExceptionHandler 메서드를 만들어, 예상된 업무 에러와 예상치 못한 서버 에러를 구분해 알맞은 HTTP 상태 코드와 로그를 처리합니다.",
      },
    ],
    related: ["커스텀 예외 설계", "요청 검증", "응답 포맷", "필터 vs 인터셉터"],
  },

  "요청 검증": {
    summary: "사용자가 보낸 값(이메일 형식, 비밀번호 길이 등)이 올바른지 컨트롤러가 실행되기 전에 미리 확인하는 기능이다. 요청 DTO(데이터 전달 객체)에 @NotBlank, @Email 같은 딱지를 붙이고 @Valid를 쓰면, 이상한 값이 들어왔을 때 자동으로 400(잘못된 요청) 에러로 막아 준다.",
    level: "기초",
    tags: ["Spring MVC", "검증"],
    updated: "2026-12-10",
    analogy:
      "공항 체크인 카운터와 비슷하다. 카운터에서는 \"여권 유효기간이 지났나?\", \"수하물 무게가 초과됐나?\" 같은 기본 형식 검사를 입구에서 바로 걸러낸다. 반면 \"이 승객이 이미 다른 좌석을 예약했나?\"처럼 항공사 장부를 뒤져 봐야 아는 업무 규칙 확인은 안쪽 시스템에서 따로 확인한다.",
    why: "검증 없이 빈 글자나 null, 혹은 주문 수량 -5개 같은 이상한 값이 그대로 서비스 코드 안쪽까지 들어가면 NPE(NullPointerException, 빈 값 참조 에러)가 터지거나 DB에 엉망인 데이터가 저장된다. 입구에서 형식부터 단단히 막아 두면, 서비스 코드는 \"일단 형식은 제대로 들어왔다\"고 믿고 핵심 로직에만 집중할 수 있다.",
    flow: [
      { title: "요청 DTO에 규칙 붙이기", desc: "데이터를 받는 객체(SignUpRequest 등)의 각 필드 위에 @NotBlank, @Min, @Email 같은 검증 어노테이션을 붙인다." },
      { title: "컨트롤러에서 @Valid 켜기", desc: "컨트롤러 매개변수에 @Valid @RequestBody를 붙이면, 요청 JSON을 객체로 바꾼 직후 자동으로 규칙 검사를 실행한다." },
      { title: "규칙 위반 시 자동 차단", desc: "하나라도 틀리면 컨트롤러 안으로 들어가지 않고 MethodArgumentNotValidException이 발생해 400 에러 응답을 보낸다." },
      { title: "업무 규칙은 서비스에서 확인", desc: "\"이미 가입된 이메일인가?\", \"남은 재고가 충분한가?\"처럼 DB를 조회해야 아는 규칙은 서비스 계층에서 검사해 예외를 던진다." },
    ],
    flowNote:
      "JSON 본문(@RequestBody)이 아니라 주소에 들어가는 숫자(@PathVariable)나 물음표 뒤 조건(@RequestParam) 같은 단일 값을 검사할 때는, 컨트롤러 클래스 위에 @Validated를 붙이거나(Spring 6.1부터는 기본 지원도 가능) 매개변수 앞에 @Positive 같은 제약을 달아 검증한다.",
    concepts: [
      { term: "Bean Validation", desc: "자바에서 \"이 값은 비어 있으면 안 된다\" 같은 규칙을 어노테이션으로 쉽게 적는 표준 기술이다. spring-boot-starter-validation을 추가해 쓴다." },
      { term: "@NotNull / @NotEmpty / @NotBlank", desc: "@NotNull은 null만 막고, @NotEmpty는 빈 값(\"\")까지 막으며, @NotBlank는 띄어쓰기 공백(\"   \")만 있는 문자열까지 막아 가장 꼼꼼하다." },
      { term: "@Valid vs @Validated", desc: "@Valid는 자바 표준으로 요청 본문과 그 안의 중첩 객체까지 검사한다. @Validated는 Spring 기능으로 상황에 따라 검사 규칙 그룹을 나누거나 일반 메서드 검사에 쓴다." },
      { term: "커스텀 제약 만들기", desc: "기본 제공 규칙에 없는 휴대폰 번호 형식 같은 것은 @Constraint와 검증 클래스를 만들어 나만의 어노테이션(@Phone)으로 쓸 수 있다." },
    ],
    code: [
      {
        file: "SignUpRequest.java",
        lang: "Spring Boot 3",
        code: `public record SignUpRequest(
    @NotBlank @Email String email,
    @NotBlank @Size(min = 8, max = 64) String password,
    @NotBlank @Size(max = 20) String nickname,
    @Phone String phone,                                  // 커스텀 제약
    @Valid @NotNull AddressRequest address               // 중첩 객체도 검증
) {}

@RestController
@RequiredArgsConstructor
class MemberController {
    private final MemberService memberService;

    @PostMapping("/api/members")
    ResponseEntity<Void> signUp(@Valid @RequestBody SignUpRequest req) {   // 형식 검증
        memberService.signUp(req);                                         // 업무 검증(중복 등)
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    @GetMapping("/api/members/{id}")
    MemberResponse get(@PathVariable @Positive Long id) { return memberService.get(id); }
}

// 커스텀 제약
@Target(ElementType.FIELD) @Retention(RetentionPolicy.RUNTIME)
@Constraint(validatedBy = PhoneValidator.class)
public @interface Phone {
    String message() default "휴대폰 번호 형식이 아닙니다";
    Class<?>[] groups() default {};
    Class<? extends Payload>[] payload() default {};
}
class PhoneValidator implements ConstraintValidator<Phone, String> {
    public boolean isValid(String v, ConstraintValidatorContext c) {
        return v == null || v.matches("^01[016789]-?\\\\d{3,4}-?\\\\d{4}$");  // null은 @NotBlank가 담당
    }
}`,
      },
    ],
    points: [
      "형식 검증(빈 값, 길이, 이메일 모양)은 요청 DTO + @Valid에 맡기고, 업무 규칙 검증(중복 가입, 잔액 부족)은 서비스 코드에서 처리해 역할을 섞지 않는다.",
      "DB 테이블과 직접 연결된 엔티티(Entity)에 @Valid를 붙여 바로 요청을 받지 말고, 화면·API 목적에 맞는 요청 DTO를 꼭 따로 만든다.",
      "웹 화면(프론트엔드)에서 이미 검사했더라도 사용자가 우회해서 직접 요청을 보낼 수 있으므로, 서버 검증은 절대 생략하지 않는다.",
      "검증에 실패했을 때는 \"잘못된 요청\"이라고만 하지 말고, 어떤 필드(email, password)가 왜 틀렸는지 목록으로 알려 주면 프론트엔드 화면에 안내를 띄우기 좋다.",
    ],
    qa: [
      {
        q: "@Valid와 @Validated의 차이는 무엇인가요?",
        a: "@Valid는 자바 표준 어노테이션으로 주로 컨트롤러에서 @RequestBody 객체와 그 안의 중첩 객체를 검증할 때 씁니다. @Validated는 Spring이 제공하는 어노테이션으로, 생성·수정 등 상황별로 검증 그룹을 나눌 수 있고 컨트롤러 외 일반 서비스 클래스의 메서드 매개변수를 검증할 때도 사용합니다.",
      },
    ],
    related: ["@ControllerAdvice 예외 처리", "응답 포맷", "DispatcherServlet 흐름"],
  },

  "응답 포맷": {
    summary: "서버가 클라이언트에게 결과를 돌려줄 때는 약속된 HTTP 상태 코드(성공 200, 없음 404 등)와 일관된 JSON 데이터 모양을 사용해야 한다. 이때 DB와 연결된 엔티티 객체를 그대로 내보내지 않고, 필요한 정보만 담은 응답 DTO로 바꿔서 보내는 것이 원칙이다.",
    level: "기초",
    tags: ["REST API", "설계"],
    updated: "2026-12-10",
    analogy:
      "택배 송장 양식과 같다. 송장 겉면의 \"배송 완료 / 반송\" 도장이 HTTP 상태 코드라면, 정해진 칸에 깔끔하게 적힌 상품명과 수량은 응답 JSON 구조다. 매번 보내는 사람 마음대로 쪽지에 휘갈겨 보내면 받는 쪽(프론트엔드)에서 물건을 정리할 수가 없다.",
    why: "API마다 성공·실패 응답 모양이 다르면 프론트엔드 개발자가 API 하나 붙일 때마다 새로운 예외 처리 코드를 짜야 한다. 게다가 DB 엔티티를 그대로 반환하면 비밀번호 같은 민감한 정보가 밖으로 새어 나가거나, 연관된 객체들을 끝없이 불러오다 무한 루프 에러가 날 수 있다.",
    flow: [
      { title: "알맞은 HTTP 상태 코드 고르기", desc: "조회·수정 성공은 200, 새로 생성함은 201, 돌려줄 내용 없이 삭제 성공은 204, 입력 오류 400, 로그인 필요 401, 권한 없음 403, 없음 404, 충돌 409, 서버 오류 500을 쓴다." },
      { title: "응답 전용 DTO로 변환하기", desc: "엔티티에서 외부에 보여 줘도 되는 필드만 골라 record 같은 응답 DTO 객체로 옮겨 담는다." },
      { title: "목록과 페이지 정보 담기", desc: "여러 건을 돌려줄 때는 데이터 배열과 함께 현재 페이지, 전체 개수, 다음 페이지 여부 같은 안내 정보를 같이 준다." },
      { title: "에러 응답도 같은 틀로", desc: "실패했을 때는 에러 코드와 사유를 ProblemDetail 등 약속된 에러 양식에 맞춰 돌려준다." },
    ],
    flowNote:
      "모든 응답을 { success, data, error }처럼 겉포장지 객체로 한 번 더 감싸는 방식과, 성공 시엔 데이터만 깔끔하게 주고 실패 시엔 HTTP 상태 코드 + ProblemDetail로 구분하는 방식이 있다. 어느 쪽이 정답이라기보다 팀 안에서 한 가지 방식으로 통일해 지키는 것이 가장 중요하다.",
    concepts: [
      { term: "응답 DTO", desc: "클라이언트에게 보여 줄 데이터만 담은 전용 객체다. 내부 DB 구조가 바뀌어도 외부 API 약속이 깨지지 않게 보호막 역할을 한다." },
      { term: "201 Created + Location", desc: "게시글이나 주문을 새로 생성했을 때 201 상태 코드와 함께, \"방금 만든 데이터는 이 주소(/api/orders/5)로 볼 수 있어\"라고 Location 헤더로 알려 주는 좋은 관습이다." },
      { term: "null 값 처리 규칙", desc: "값이 없는 필드를 JSON에서 아예 뺄지(@JsonInclude(NON_NULL)), 아니면 null이라고 적어서 보낼지 팀 규칙을 정해 두면 혼란이 없다." },
      { term: "날짜·시간 형식", desc: "국가나 시간대(타임존) 혼동을 막기 위해 2026-12-10T02:00:00+09:00 같은 국제 표준(ISO-8601) 문자열로 통일하는 것이 안전하다." },
    ],
    code: [
      {
        file: "OrderController.java",
        lang: "Spring Boot 3",
        code: `public record OrderResponse(Long id, String status, long amount, OffsetDateTime orderedAt) {
    public static OrderResponse from(Order o) {
        return new OrderResponse(o.getId(), o.getStatus().name(), o.getAmount(), o.getOrderedAt());
    }
}

public record PageResponse<T>(List<T> content, int page, int size, long totalElements, boolean hasNext) {
    public static <T> PageResponse<T> of(Page<T> p) {
        return new PageResponse<>(p.getContent(), p.getNumber(), p.getSize(), p.getTotalElements(), p.hasNext());
    }
}

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
class OrderController {
    private final OrderService orderService;

    @PostMapping
    ResponseEntity<OrderResponse> create(@Valid @RequestBody OrderRequest req) {
        OrderResponse res = orderService.create(req);
        return ResponseEntity.created(URI.create("/api/orders/" + res.id())).body(res);   // 201 + Location
    }

    @GetMapping("/{id}")
    OrderResponse get(@PathVariable Long id) { return orderService.get(id); }            // 200

    @GetMapping
    PageResponse<OrderResponse> list(Pageable pageable) { return PageResponse.of(orderService.list(pageable)); }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> cancel(@PathVariable Long id) { orderService.cancel(id); return ResponseEntity.noContent().build(); }  // 204
}

// ❌ 엔티티 직접 반환: 내부 필드 노출, 지연 로딩·순환 참조 직렬화 오류
// @GetMapping("/{id}") Order get(@PathVariable Long id) { ... }`,
      },
    ],
    points: [
      "절대 DB 엔티티를 컨트롤러에서 직접 반환하지 말고, 꼭 응답 DTO로 변환해서 보낸다.",
      "요청은 실패했는데 HTTP 상태 코드를 200 OK로 주고 내용에만 \"success\": false라고 적으면 HTTP 표준과 어긋나 캐시나 모니터링 도구가 오작동할 수 있으니 상태 코드를 정확히 맞춘다.",
      "Spring Data JPA의 Page 객체를 그대로 반환하면 버전이 오를 때 JSON 구조가 바뀔 수 있다는 경고가 뜨므로, 직접 만든 PageResponse DTO나 PagedModel을 사용한다.",
      "필드 이름 규칙(camelCase 등)과 날짜 형식을 API 문서에 명확히 적어 프론트엔드와 맞춘다.",
    ],
    qa: [
      {
        q: "엔티티를 API 응답으로 직접 반환하면 안 되는 이유는 무엇인가요?",
        a: "첫째, 비밀번호나 내부 관리용 값처럼 노출되면 안 되는 필드가 그대로 나갈 수 있습니다. 둘째, DB 테이블 구조를 조금만 고쳐도 API 응답이 바뀌어 기존 앱이나 웹 화면이 깨집니다. 셋째, JPA의 지연 로딩(Lazy Loading)이나 양방향 참조가 얽혀 있으면 JSON 변환 중 무한 루프나 에러가 나기 쉽습니다. 따라서 응답 전용 DTO로 분리해야 합니다.",
      },
    ],
    related: ["페이징", "@ControllerAdvice 예외 처리", "버전 관리", "요청 검증"],
  },

  "버전 관리": {
    summary: "이미 출시된 앱이나 외부 파트너가 쓰고 있는 API가 고장 나지 않도록, 큰 변경이 필요할 때 /api/v1과 /api/v2처럼 버전을 나누어 운영하는 방법이다. 기존 사용자를 깨뜨리지 않는 작은 추가는 버전을 올리지 않고 그대로 확장한다.",
    level: "중급",
    tags: ["REST API", "설계"],
    updated: "2026-12-10",
    analogy:
      "스마트폰 앱을 생각해 보자. 서버 개발자가 새 기능을 올렸다고 해서 전 세계 사용자가 그 순간 모두 앱을 업데이트하지는 않는다. 구버전 앱을 쓰는 사람들을 위해 옛날 안내 창구(v1)를 당분간 열어 둔 채, 새로 바뀐 앱이 이용할 새 창구(v2)를 옆에 하나 더 여는 것과 같다.",
    why: "모바일 앱은 강제 업데이트를 하지 않는 이상 예전 버전이 몇 달씩 살아 있고, 다른 팀이나 외부 회사가 우리 API를 연결해 쓰고 있을 수도 있다. 이 상태에서 필드 이름을 바꾸거나 삭제하면 그 사람들의 서비스가 바로 장애가 난다. 그래서 언제 버전을 새로 파야 하고, 언제 기존 버전에서 해결할 수 있는지 기준이 필요하다.",
    flow: [
      { title: "호환성 따져 보기", desc: "새 필드를 하나 추가하거나 선택 값을 늘리는 건 기존 앱이 안 깨지므로 버전을 유지한다. 반대로 필드를 지우거나 이름·타입을 바꾸고 필수 입력을 늘리면 기존 앱이 깨진다." },
      { title: "웬만하면 기존 버전에서 확장", desc: "버전이 늘어나면 관리할 코드가 두 배가 되므로, 새 필드를 추가하고 옛 필드는 당분간 남겨 두는(deprecated 표시) 방식을 먼저 고려한다." },
      { title: "불가피할 때 새 버전(/v2) 열기", desc: "금액 숫자(1000)를 통화 단위 객체({ amount: 1000, currency: \"KRW\" })로 바꾸는 것처럼 구조가 크게 깨지면 /api/v2 경로를 새로 만든다." },
      { title: "옛 버전 안전하게 종료하기", desc: "v1 사용량이 거의 0으로 줄어들 때까지 모니터링하고, Deprecation·Sunset 응답 헤더와 사전 공지를 거쳐 천천히 내린다." },
    ],
    flowNote:
      "서버가 필드를 자유롭게 추가해도 기존 앱이 안 터지려면, 클라이언트 쪽도 \"내가 모르는 새 필드가 들어오면 그냥 무시한다\"는 규칙으로 만들어져 있어야 한다. Spring Boot의 기본 JSON 변환기(Jackson)는 이 옵션(FAIL_ON_UNKNOWN_PROPERTIES 끄기)이 기본으로 적용되어 있다.",
    concepts: [
      { term: "URL 경로 버전", desc: "/api/v1/orders, /api/v2/orders처럼 주소에 버전을 넣는다. 눈으로 보기 쉽고 라우팅·캐시 설정이 편해 실무에서 가장 많이 쓴다." },
      { term: "헤더 버전", desc: "X-API-Version: 2처럼 HTTP 헤더에 적는다. 주소가 깔끔하지만 브라우저 주소창에서 바로 테스트하기 번거롭다." },
      { term: "미디어 타입 버전", desc: "Accept: application/vnd.yg.v2+json처럼 데이터 형식 이름에 버전을 넣는다. 가장 HTTP 이론에 가깝지만 설정이 복잡하다." },
      { term: "Deprecation / Sunset 헤더", desc: "\"이 API는 곧 사라질 예정입니다(Deprecation)\", \"2027년 6월 30일에 완전히 종료됩니다(Sunset)\"라고 응답 헤더로 공식 안내하는 표준 방식이다." },
    ],
    code: [
      {
        file: "OrderControllerV2.java",
        lang: "Spring Boot 3",
        code: `// v1: 기존 클라이언트용 (유지)
@RestController
@RequestMapping("/api/v1/orders")
class OrderControllerV1 {
    @GetMapping("/{id}")
    ResponseEntity<OrderV1Response> get(@PathVariable Long id) {
        return ResponseEntity.ok()
            .header("Deprecation", "@1767225600")                          // 2026-01-01부터 폐기 예정
            .header("Sunset", "Wed, 30 Jun 2027 00:00:00 GMT")             // 이 날짜에 종료
            .body(OrderV1Response.from(orderService.get(id)));
    }
}

// v2: 금액을 숫자 → 통화 포함 객체로 바꾼 호환 깨짐 변경
@RestController
@RequestMapping("/api/v2/orders")
class OrderControllerV2 {
    @GetMapping("/{id}")
    OrderV2Response get(@PathVariable Long id) { return OrderV2Response.from(orderService.get(id)); }
}

record OrderV1Response(Long id, long amount) {}
record OrderV2Response(Long id, Money amount) {}          // { "amount": 1000, "currency": "KRW" }

// ✅ 하위 호환 확장이면 버전을 올리지 않는다
record OrderResponse(Long id, long amount, String couponCode /* 새로 추가: 옛 클라이언트는 무시 */) {}`,
      },
    ],
    points: [
      "단순한 필드 추가로는 버전을 올리지 않는다. 기존 필드의 삭제, 이름·타입·의미 변경처럼 클라이언트가 깨지는 변화일 때만 새 버전을 고려한다.",
      "v1과 v2가 실제 업무 처리 로직(Service)까지 복붙하면 유지보수가 힘들어진다. Service는 공유하고 Controller와 DTO만 버전별로 나눈다.",
      "옛 버전을 끄기 전에는 반드시 모니터링 지표로 실제 호출량이 남아 있는지 확인한다. 아무도 안 쓰는 줄 알고 껐다가 큰 장애가 나는 경우가 많다.",
      "참고로 Spring Framework 7부터는 @RequestMapping에 version 속성을 적는 공식 내장 버전 관리 기능이 추가되었다.",
    ],
    qa: [
      {
        q: "API 버전은 언제 새로 올려야 하나요?",
        a: "기존 클라이언트가 정상 동작하지 못하게 되는 변경(호환성이 깨지는 변경)이 생길 때 올립니다. 예를 들어 기존 필드를 삭제하거나 이름·자료형·의미를 바꿀 때, 혹은 원래 없던 필수 입력값을 추가할 때입니다. 단순히 응답 필드를 하나 더 추가하는 정도는 기존 버전을 유지하며 확장합니다.",
      },
    ],
    related: ["응답 포맷", "페이징", "API 문서화(Swagger·REST Docs)"],
  },

  "페이징": {
    summary: "게시판이나 상품 목록처럼 데이터가 많을 때 한 번에 다 보내지 않고 조금씩 끊어서 보내는 기술이다. 페이지 번호로 건너뛰는 오프셋(Offset) 방식과 마지막으로 본 글 다음부터 이어서 가져오는 커서(Cursor) 방식 두 가지가 대표적이다.",
    level: "중급",
    tags: ["REST API", "DB", "성능"],
    updated: "2026-12-10",
    analogy:
      "오프셋 방식은 두꺼운 책의 500쪽을 펼치기 위해 1쪽부터 499쪽까지 한 장씩 다 넘겨 세고 버린 뒤 500쪽을 읽는 방식이다. 반면 커서 방식은 어제 읽던 곳에 책갈피를 꽂아 두었다가, 오늘 책갈피 다음 장부터 한 번에 펼쳐 읽는 방식이다.",
    why: "주문 내역이나 피드에 글이 100만 개 쌓였는데 한 번에 다 보내면 서버도 멈추고 화면도 먹통이 된다. 그래서 페이징이 꼭 필요한데, 흔히 쓰는 오프셋 방식(OFFSET 1000000)은 뒤 페이지로 갈수록 DB가 앞 데이터를 다 읽고 버려야 해서 엄청나게 느려진다. 또 무한 스크롤을 내리는 도중에 새 글이 올라오면 방금 본 글이 또 나오는 현상도 생긴다.",
    flow: [
      { title: "오프셋 페이징 (페이지 번호 방식)", desc: "LIMIT 20 OFFSET 40처럼 40개를 건너뛰고 20개를 가져온다. 간단하지만 페이지 번호가 커질수록 DB 부담이 커진다." },
      { title: "전체 개수 세기 (COUNT)", desc: "화면 아래에 1, 2, 3 ... 50 페이지 번호를 그리려면 전체 글 개수를 세는 COUNT(*) 쿼리가 한 번 더 실행되어 데이터가 많을 때 느려진다." },
      { title: "커서 페이징 (더보기 / 무한 스크롤)", desc: "WHERE id < 마지막_글_id ORDER BY id DESC LIMIT 20처럼 인덱스(색인)를 타고 마지막으로 본 위치 바로 다음으로 점프해 언제나 빠르다." },
      { title: "다음 페이지 있는지 확인하기", desc: "20개가 필요할 때 딱 1개 더(LIMIT 21) 가져와서 21개가 나오면 \"다음 페이지 있음(hasNext = true)\"으로 판단하고 화면엔 20개만 보낸다. COUNT 쿼리가 필요 없다." },
    ],
    flowNote:
      "관리자 페이지처럼 \"5페이지로 바로 이동\" 기능이 꼭 필요하고 데이터가 아주 크지 않다면 오프셋 방식이 편하다. 반면 SNS 피드나 모바일 앱의 무한 스크롤처럼 데이터가 엄청 많고 \"계속 다음 글 보기\"만 필요하다면 커서 방식이 훨씬 빠르고 안정적이다.",
    concepts: [
      { term: "Pageable / Page", desc: "Spring Data JPA에서 \"몇 페이지, 몇 개, 어떤 정렬\"을 요청할 때 쓰는 Pageable과, 데이터 목록 + 전체 개수까지 담아 주는 Page 결과 객체다." },
      { term: "Slice", desc: "Page와 달리 전체 개수(COUNT(*))를 세지 않고 \"다음 페이지가 더 있는지\" 여부만 확인해서 알려 주는 가벼운 결과 객체다." },
      { term: "커서 (Cursor)", desc: "어디까지 봤는지 기억하는 책갈피 값(주로 마지막 항목의 고유 id)이다. 서버가 응답에 nextCursor로 주면 클라이언트가 다음 요청 때 넘긴다." },
      { term: "정렬 기준의 유일성", desc: "작성 시간(created_at)처럼 같은 값이 겹칠 수 있는 컬럼으로 커서를 잡으면 글이 빠지거나 중복될 수 있다. 겹치지 않는 id를 함께 정렬 기준에 넣어야 안전하다." },
    ],
    code: [
      {
        file: "PostRepository.java",
        lang: "Spring Data JPA",
        code: `public interface PostRepository extends JpaRepository<Post, Long> {

    // 오프셋: 페이지 번호가 필요한 관리자 화면
    Page<Post> findByBoardId(Long boardId, Pageable pageable);
    // SELECT ... LIMIT 20 OFFSET 40  +  SELECT COUNT(*) ...

    // 커서: 무한 스크롤 (id 내림차순)
    @Query("select p from Post p where p.boardId = :boardId and p.id < :cursor order by p.id desc")
    List<Post> findNext(@Param("boardId") Long boardId, @Param("cursor") Long cursor, Pageable limit);
}

@GetMapping("/api/boards/{boardId}/posts")
CursorResponse<PostDto> posts(@PathVariable Long boardId,
                              @RequestParam(required = false) Long cursor,
                              @RequestParam(defaultValue = "20") @Max(100) int size) {
    long c = cursor == null ? Long.MAX_VALUE : cursor;
    List<Post> rows = postRepository.findNext(boardId, c, PageRequest.ofSize(size + 1));  // 하나 더
    boolean hasNext = rows.size() > size;
    List<PostDto> items = rows.stream().limit(size).map(PostDto::from).toList();
    Long next = hasNext ? items.get(items.size() - 1).id() : null;
    return new CursorResponse<>(items, next, hasNext);
}

// 응답: { "items": [...], "nextCursor": 98123, "hasNext": true }
// 다음 요청: /api/boards/1/posts?cursor=98123

// 필요한 인덱스: CREATE INDEX idx_post_board_id ON post (board_id, id);`,
      },
    ],
    points: [
      "클라이언트가 size=100000처럼 무리한 개수를 요청해 서버가 뻗지 않도록, 한 번에 가져갈 수 있는 최대 개수(@Max(100) 등)를 꼭 제한한다.",
      "페이징 속도는 DB 인덱스가 결정하므로, 조회 조건과 정렬 기준 컬럼에 맞는 복합 인덱스를 반드시 만들어 둔다.",
      "화면에 전체 글 개수나 마지막 페이지 번호를 꼭 띄워야 하는 게 아니라면 Slice나 커서 방식을 써서 무거운 COUNT 쿼리를 없앤다.",
      "1:N(ToMany) 관계의 자식 리스트를 페치 조인(fetch join)으로 묶어 오면서 페이징을 걸면, DB가 아닌 서버 메모리에 데이터를 다 올려서 자르기 때문에 메모리 폭발 위험이 있다.",
    ],
    qa: [
      {
        q: "오프셋 페이징의 단점과 커서 페이징의 장점은 무엇인가요?",
        a: "오프셋 페이징은 앞의 OFFSET만큼 데이터를 실제로 읽은 뒤 버리기 때문에 뒷 페이지로 갈수록 느려지고, 스크롤 중에 새 데이터가 추가되면 순서가 밀려 같은 항목이 중복되거나 누락됩니다. 커서 페이징은 마지막으로 본 고유 키 다음부터 인덱스로 바로 찾아가므로 데이터가 몇 백만 건이어도 속도가 일정하고 중복·누락이 없습니다. 다만 10페이지처럼 중간 페이지로 바로 점프하기는 어렵습니다.",
      },
    ],
    related: ["응답 포맷", "N+1 문제", "페치 조인"],
  },

  "인증·인가 흐름": {
    summary: "인증(Authentication)은 \"네가 누구인지 증명해 봐\"라는 로그인 절차이고, 인가(Authorization)는 \"네가 이 방에 들어갈 자격이 있나?\"를 따지는 권한 확인이다. Spring Security는 입구 필터 체인에서 먼저 신분을 확인해 기록해 두고, 주소(URL)나 메서드 앞에서 권한을 검사한다.",
    level: "중급",
    tags: ["Spring Security", "보안"],
    updated: "2026-12-10",
    analogy:
      "큰 회사 건물 출입 시스템과 똑같다. 1층 로비에서 사원증을 태그해 직원이 맞는지 확인하는 과정이 '인증'(사원증이 없으면 401)이고, 직원인 건 확인됐지만 5층 서버실 문 앞에서 \"전산팀 직원만 출입 가능\" 조건에 걸리는 과정이 '인가'(권한 없으면 403)다.",
    why: "Spring Security는 처음 보면 설정 코드가 낯설고 어렵지만, \"필터들이 줄지어 서서 입구에서 신분을 확인하고, 그 결과를 보관함(SecurityContext)에 넣어 둔다\"는 큰 그림만 잡으면 거의 모든 동작이 이해된다. 인증(401)과 인가(403)의 차이, 세션과 토큰의 차이는 실무와 면접 모두에서 기본 중의 기본이다.",
    flow: [
      { title: "보안 필터 줄 서기", desc: "요청이 들어오면 SecurityFilterChain에 등록된 보안 필터들이 순서대로 검사를 시작한다." },
      { title: "신분증 꺼내기", desc: "쿠키에 담긴 세션 ID나 요청 헤더(Authorization: Bearer ...)에 들어 있는 로그인 토큰을 꺼낸다." },
      { title: "신분 확인 (인증)", desc: "AuthenticationManager가 DB의 회원 정보(UserDetailsService)와 암호화된 비밀번호(PasswordEncoder), 또는 토큰 서명을 확인해 진짜 사용자인지 검증한다." },
      { title: "출입증 보관함에 저장", desc: "확인이 끝나면 사용자 신분증(Authentication)을 SecurityContextHolder(현재 요청 스레드 전용 보관함)에 넣어 둔다. 이후 컨트롤러나 서비스 어디서든 꺼내 쓸 수 있다." },
      { title: "출입 권한 검사 (인가)", desc: "URL 규칙(hasRole)이나 메서드 위 @PreAuthorize로 권한이 맞는지 따져 보고, 실패하면 401이나 403 에러를 보낸다." },
    ],
    flowNote:
      "로그인 자체를 안 한 손님이면 401 Unauthorized(AuthenticationEntryPoint가 처리)를 주고, 로그인은 했는데 일반 회원이 관리자 페이지에 들어가려 하면 403 Forbidden(AccessDeniedHandler가 처리)을 준다. 401의 영어 이름이 'Unauthorized'라 헷갈리지만 실무에서는 \"인증 안 됨\"으로 이해하면 된다.",
    concepts: [
      { term: "SecurityFilterChain", desc: "보안 검사 필터들을 순서대로 묶어 둔 규칙표다. 일반 사용자용, 관리자용처럼 주소 패턴에 따라 여러 개를 둘 수도 있다." },
      { term: "Authentication", desc: "인증이 끝난 사용자의 아이디(principal), 권한 목록(authorities) 등을 담아 두는 신분증 객체다." },
      { term: "PasswordEncoder", desc: "비밀번호를 원래 글자로 저장하면 해킹당했을 때 큰일 나므로, 되돌릴 수 없는 암호화(BCrypt 해시 등)를 해 주고 로그인 때 비교해 주는 도구다." },
      { term: "세션 방식 vs 토큰 방식", desc: "세션은 서버 메모리에 로그인 장부를 두고 손님에겐 번호표(쿠키)만 주는 방식이고, 토큰(JWT)은 위조 방지 도장이 찍힌 출입증을 손님이 직접 들고 다니는 방식이다." },
      { term: "@PreAuthorize", desc: "서비스나 컨트롤러 메서드 실행 직전에 \"관리자이거나, 이 주문의 주인 본인일 때만 통과\" 같은 세밀한 권한 규칙을 검사한다." },
    ],
    code: [
      {
        file: "SecurityConfig.java",
        lang: "Spring Security 6",
        code: `@Configuration
@EnableWebSecurity
@EnableMethodSecurity
class SecurityConfig {

    @Bean
    SecurityFilterChain api(HttpSecurity http, JwtAuthFilter jwtFilter) throws Exception {
        return http
            .csrf(csrf -> csrf.disable())                                   // 토큰 기반 API (쿠키 세션이면 켜기)
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**", "/actuator/health").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/products/**").permitAll()
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .anyRequest().authenticated())
            .exceptionHandling(e -> e
                .authenticationEntryPoint((req, res, ex) -> res.sendError(401))    // 인증 없음
                .accessDeniedHandler((req, res, ex) -> res.sendError(403)))       // 권한 없음
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
            .build();
    }

    @Bean PasswordEncoder passwordEncoder() { return PasswordEncoderFactories.createDelegatingPasswordEncoder(); }
}

@Service
class OrderService {
    // 본인 주문이거나 관리자만 조회
    @PreAuthorize("hasRole('ADMIN') or @orderGuard.isOwner(#orderId, authentication.name)")
    public OrderResponse get(Long orderId) { /* ... */ return null; }
}`,
      },
    ],
    points: [
      "비밀번호는 절대 평문으로 저장하지 말고 BCrypt처럼 안전한 해시 알고리즘을 사용한다. Spring의 DelegatingPasswordEncoder를 쓰면 나중에 암호화 방식을 바꾸기도 쉽다.",
      "URL 접근 권한을 적을 때는 좁고 구체적인 경로(/api/admin/**)를 위에 적고, 나머지 전체(anyRequest)를 맨 아래에 적어야 위에서부터 순서대로 잘 걸린다.",
      "\"로그인했으니 통과\"만 검사하고 \"남의 주문 번호를 입력해서 훔쳐보는 것\"을 안 막는 실수(IDOR 취약점, 남의 데이터 무단 열람)가 매우 흔하다. 꼭 본인 소유 데이터인지 서비스나 @PreAuthorize에서 확인한다.",
      "토큰(헤더) 방식이 아니라 브라우저 쿠키 기반 세션을 쓴다면, 가짜 사이트에서 요청을 몰래 보내는 공격을 막는 CSRF(사이트 간 요청 위조) 보호 기능을 끄지 말아야 한다.",
    ],
    qa: [
      {
        q: "인증과 인가의 차이는 무엇인가요?",
        a: "인증(Authentication)은 로그인처럼 \"이 요청을 보낸 사람이 누구인지\" 신분을 확인하는 과정이고, 인가(Authorization)는 신분이 확인된 사용자가 \"이 기능이나 데이터에 접근할 권한이 있는지\" 확인하는 과정입니다. 보통 인증이 안 되면 401, 인증은 됐지만 권한이 부족하면 403 상태 코드로 응답합니다.",
      },
      {
        q: "Spring Security는 어떤 순서로 인증을 처리하나요?",
        a: "요청이 SecurityFilterChain을 통과할 때 인증 필터가 헤더나 쿠키에서 인증 정보를 꺼내 AuthenticationManager에게 검증을 맡깁니다. 검증에 성공하면 신분증 객체(Authentication)를 SecurityContextHolder에 저장하고, 뒤이어 AuthorizationFilter와 @PreAuthorize가 URL과 메서드 권한을 검사합니다.",
      },
    ],
    related: ["JWT", "OAuth2", "필터 vs 인터셉터"],
  },

  "JWT": {
    summary: "JWT(JSON Web Token)는 사용자 아이디와 만료 시간 같은 정보를 담고, 서버의 비밀키로 위조 방지 서명을 찍어 발급하는 디지털 출입증이다. 서버가 매번 로그인 장부(세션)를 보관하지 않아도 서명만 확인하면 누구인지 바로 알 수 있다.",
    level: "중급",
    tags: ["Spring Security", "보안", "인증"],
    updated: "2026-12-10",
    analogy:
      "놀이공원의 자유이용권 손목 밴드와 비슷하다. 정문 매표소에서 한 번 표를 확인하고 위조 방지 도장(서버 서명)이 찍힌 밴드를 채워 주면, 그다음부터 놀이기구 앞에서는 매표소에 전화해 물어보지 않고 손목 밴드만 보고 바로 태워 준다. 다만 밴드를 잃어버려 누가 주워 차도 유효 시간 동안은 쓸 수 있기 때문에, 유효 시간을 짧게 잡아 두는 것이 핵심이다.",
    why: "서버를 여러 대로 늘리거나 모바일 앱을 지원할 때, 모든 서버가 로그인 장부를 공유하는 세션 방식은 관리가 까다로워 토큰 방식을 많이 쓴다. 하지만 JWT의 작동 원리를 모르고 쓰면 비밀키가 유출되거나, 토큰 안에 비밀번호를 넣거나, \"로그아웃을 눌렀는데 토큰이 계속 살아 있는\" 난감한 문제를 겪게 된다.",
    flow: [
      { title: "로그인과 토큰 2개 발급", desc: "아이디·비밀번호가 맞으면 서버가 짧은 출입증(Access Token, 예: 15분)과 재발급용 교환권(Refresh Token, 예: 14일) 두 개를 만들어 준다." },
      { title: "API 요청할 때마다 제시", desc: "클라이언트는 요청을 보낼 때마다 Authorization: Bearer <토큰> 헤더에 Access Token을 붙여서 보낸다." },
      { title: "서명과 유효기간 검사", desc: "서버 필터가 비밀키로 \"우리가 찍은 도장이 맞나? 시간이 지나지 않았나?\"를 확인하고 사용자 정보를 꺼낸다. DB를 조회하지 않아도 된다." },
      { title: "만료 시 재발급", desc: "15분이 지나 Access Token이 만료되면, 클라이언트가 Refresh Token을 보내 새 Access Token을 받아 온다. Refresh Token은 DB나 Redis에 저장해 두어 로그아웃 시 지울 수 있게 한다." },
    ],
    flowNote:
      "JWT의 가운데 부분(Payload)은 비밀스럽게 암호화된 게 아니라, 누구나 쉽게 원래 글자로 돌릴 수 있는 단순 변환(Base64 인코딩)일 뿐이다. 따라서 비밀번호나 주민번호 같은 민감한 개인정보는 절대 JWT 안에 넣으면 안 된다. 서명은 \"내용을 숨기는 것\"이 아니라 \"중간에 남이 내용을 고치지 못하게 막는 도장\"이다.",
    concepts: [
      { term: "JWT의 3단 구조", desc: "Header(서명 방식).Payload(사용자 정보).Signature(위조 방지 서명) 세 부분이 점(.)으로 이어진 긴 문자열이다." },
      { term: "클레임 (Claim)", desc: "Payload 안에 들어가는 한 줄 한 줄의 정보다. sub(사용자 ID), exp(만료 시간), iat(발급 시간), roles(권한) 등을 담는다." },
      { term: "HS256 vs RS256", desc: "HS256은 하나의 비밀키로 도장도 찍고 검사도 하는 방식(단순하고 빠름)이고, RS256은 개인키로 도장을 찍고 공개키로 누구나 검사할 수 있어 여러 서버가 나뉘어 있을 때 유리하다." },
      { term: "Refresh Token Rotation", desc: "Refresh Token으로 새 토큰을 발급할 때마다 Refresh Token도 새것으로 바꿔 주고 옛것은 폐기하는 기법이다. 만약 해커가 옛 토큰을 훔쳐 쓰면 바로 눈치채고 모두 차단할 수 있다." },
      { term: "브라우저 저장 위치", desc: "브라우저의 localStorage에 토큰을 두면 악성 스크립트(XSS, Cross-Site Scripting) 공격에 쉽게 털릴 수 있다. 웹에서는 자바스크립트가 못 건드리는 HttpOnly + Secure + SameSite 쿠키에 담는 편이 안전하다." },
    ],
    code: [
      {
        file: "JwtProvider.java",
        lang: "Spring Boot 3 (jjwt 0.12)",
        code: `@Component
class JwtProvider {
    private final SecretKey key;
    private final Duration accessTtl = Duration.ofMinutes(15);

    JwtProvider(@Value("\${jwt.secret}") String secret) {           // 256비트 이상 비밀키, 환경 변수로 주입
        this.key = Keys.hmacShaKeyFor(Decoders.BASE64.decode(secret));
    }

    String createAccess(Long userId, List<String> roles) {
        Instant now = Instant.now();
        return Jwts.builder()
            .subject(String.valueOf(userId))
            .claim("roles", roles)
            .issuedAt(Date.from(now))
            .expiration(Date.from(now.plus(accessTtl)))
            .signWith(key)
            .compact();
    }

    Claims parse(String token) {                                    // 서명·만료 검증 실패 시 예외
        return Jwts.parser().verifyWith(key).build().parseSignedClaims(token).getPayload();
    }
}

@Component
@RequiredArgsConstructor
class JwtAuthFilter extends OncePerRequestFilter {
    private final JwtProvider jwt;
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String header = req.getHeader("Authorization");
        if (header != null && header.startsWith("Bearer ")) {
            try {
                Claims c = jwt.parse(header.substring(7));
                var authorities = ((List<?>) c.get("roles")).stream()
                    .map(r -> new SimpleGrantedAuthority("ROLE_" + r)).toList();
                var auth = new UsernamePasswordAuthenticationToken(c.getSubject(), null, authorities);
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (JwtException e) {
                // 인증 정보 없이 진행 → 보호된 URL이면 EntryPoint에서 401
            }
        }
        chain.doFilter(req, res);
    }
}`,
      },
    ],
    points: [
      "서명용 비밀키는 충분히 길게(HS256 기준 256비트 이상) 만들어 환경 변수나 비밀 관리 도구로 주입한다. 소스 코드에 직접 적어서 Git에 올리면 큰 사고가 난다.",
      "Access Token은 탈취 피해를 줄이기 위해 짧게(15~30분) 두고, Refresh Token만 서버(DB/Redis)에 저장해 로그아웃이나 차단 시 바로 지울 수 있게 만든다.",
      "JWT Payload는 누구나 열어 볼 수 있으므로 꼭 필요한 사용자 식별 번호와 권한 정도만 담는다.",
      "Spring Security의 oauth2-resource-server(JwtDecoder)를 활용하면 복잡한 검증 필터 코드를 직접 짜지 않고도 깔끔하게 처리할 수 있다.",
    ],
    qa: [
      {
        q: "세션 방식과 JWT 방식의 장단점은 무엇인가요?",
        a: "세션 방식은 서버가 로그인 상태를 직접 들고 있어서 강제 로그아웃이나 즉시 차단이 아주 쉽지만, 서버가 여러 대로 늘어나면 세션을 공유하는 Redis 같은 저장소가 필요합니다. JWT는 서명만 검증하면 되어 서버 확장과 모바일 앱 연동이 편하지만, 한 번 발급한 토큰을 만료 시간 전에 무효화하기 어렵고 매 요청마다 토큰 문자열을 실어 보내야 하는 부담이 있습니다.",
      },
      {
        q: "JWT를 쓸 때 로그아웃은 어떻게 구현하나요?",
        a: "먼저 서버(Redis/DB)에 저장해 둔 Refresh Token을 삭제해 더 이상 새 토큰을 발급받지 못하게 막습니다. Access Token은 수명이 짧아 금방 만료되지만, 그 몇 분 사이에도 즉시 막아야 한다면 로그아웃된 토큰의 고유 ID(jti)를 만료 시간까지만 Redis 블랙리스트에 올려 두고 필터에서 차단합니다.",
      },
    ],
    related: ["인증·인가 흐름", "OAuth2", "필터 vs 인터셉터"],
  },

  "OAuth2": {
    summary: "OAuth2는 사용자가 내 서비스에 다른 사이트(카카오, 구글 등)의 아이디·비밀번호를 직접 알려 주지 않고도, \"이 앱이 내 이메일과 프로필만 잠깐 읽어 가게 허락해 줄게\"라고 권한을 빌려주는 표준 약속이다. 흔히 보는 '소셜 로그인'은 여기에 신분 확인 기능을 더한 OIDC(OpenID Connect)로 만든다.",
    level: "중급",
    tags: ["Spring Security", "보안", "인증"],
    updated: "2026-12-10",
    analogy:
      "호텔의 발레파킹 자동차 키와 같다. 차 주인(사용자)은 집 열쇠와 트렁크까지 다 열리는 마스터 키(카카오 비밀번호)를 직원(우리 앱)에게 넘기지 않는다. 대신 주차와 이동만 할 수 있는 발레 키(Access Token)만 건네준다. 발레 키로는 트렁크를 열 수 없는 것처럼, 정해진 권한 범위(scope) 안에서만 움직일 수 있다.",
    why: "요즘 서비스 대부분에 들어가는 \"카카오로 시작하기\", \"Google로 로그인\"이 바로 이 기술이다. 그런데 브라우저가 카카오 페이지로 갔다가 우리 서버로 되돌아오는(리다이렉트) 순서가 여러 번 오가다 보니, 이 흐름을 모르면 redirect_uri 불일치 에러, state 검사 누락(위조 요청 공격), 혹은 중요한 토큰이 브라우저에 그대로 노출되는 보안 사고를 내기 쉽다.",
    flow: [
      { title: "소셜 로그인 페이지로 이동", desc: "사용자가 '카카오 로그인'을 누르면, 우리 앱 정보(client_id), 돌아올 주소(redirect_uri), 필요한 정보(scope), 위조 방지표(state)를 붙여 카카오 화면으로 보낸다." },
      { title: "사용자 로그인 및 정보 제공 동의", desc: "사용자는 카카오 공식 화면에서 안전하게 로그인한 뒤 \"닉네임, 이메일 제공에 동의\" 버튼을 누른다." },
      { title: "일회용 교환권(인가 코드) 전달", desc: "동의가 끝나면 카카오가 아까 적어 둔 redirect_uri로 사용자를 돌려보내면서 주소 뒤에 일회용 인가 코드(code)를 붙여 준다." },
      { title: "서버끼리 몰래 토큰 교환", desc: "우리 백엔드 서버가 이 일회용 code와 우리만의 비밀키(client_secret)를 카카오 서버에 직접 보내 진짜 Access Token(OIDC면 ID Token도 함께)을 받아 온다. 이 과정은 브라우저에 안 보인다." },
      { title: "우리 서비스 회원 연결 및 로그인 완료", desc: "받아 온 토큰으로 카카오에 사용자 정보를 물어본 뒤, 우리 DB에서 회원을 찾거나 새로 가입시키고 우리 서비스만의 세션이나 JWT를 발급해 로그인을 끝낸다." },
    ],
    flowNote:
      "이 5단계 방식이 가장 표준적이고 안전한 'Authorization Code Grant(인가 코드 방식)'다. 임시 교환권(code)을 진짜 출입증(토큰)으로 바꾸는 작업을 백엔드 서버끼리 직접 통신해서 처리하므로, 해커가 브라우저에서 토큰을 가로챌 수 없다. 만약 백엔드 없이 동작하는 앱(모바일 앱, 순수 프론트엔드 SPA(단일 페이지 앱))이라면 비밀키를 숨길 수 없어서 PKCE라는 추가 잠금장치를 꼭 함께 쓴다.",
    concepts: [
      { term: "OAuth2 4가지 등장인물", desc: "Resource Owner(사용자), Client(우리 앱), Authorization Server(로그인·토큰을 주는 카카오 인증 서버), Resource Server(프로필 정보를 가진 카카오 API 서버)로 나뉜다." },
      { term: "scope (권한 범위)", desc: "\"프로필 사진, 이메일만 볼게요\"처럼 요청할 정보의 범위다. 꼭 필요한 최소한만 요청해야 사용자가 거부감을 느끼지 않는다." },
      { term: "state (상태 확인표)", desc: "로그인 시작할 때 만든 무작위 비밀 값이다. 돌아왔을 때 이 값이 같은지 확인해 중간에 다른 사람이 끼어드는 공격(CSRF)을 막는다." },
      { term: "PKCE (코드 탈취 방지)", desc: "모바일 앱이나 프론트엔드처럼 비밀키(client_secret)를 안전하게 숨길 수 없는 환경에서, 일회용 인가 코드가 중간에 털려도 못 쓰게 막는 추가 검증 기술이다." },
      { term: "OIDC (OpenID Connect)", desc: "원래 OAuth2는 '권한 빌리기'용이라 \"이 사람이 누구인가\"를 알려 주는 표준이 부족했다. 그 위에 신분증 토큰(ID Token)을 얹어 완벽한 '로그인' 표준으로 만든 것이 OIDC다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "Spring Security 6",
        code: `spring:
  security:
    oauth2:
      client:
        registration:
          google:
            client-id: \${GOOGLE_CLIENT_ID}
            client-secret: \${GOOGLE_CLIENT_SECRET}
            scope: openid, profile, email
          kakao:
            client-id: \${KAKAO_CLIENT_ID}
            client-secret: \${KAKAO_CLIENT_SECRET}
            client-authentication-method: client_secret_post
            authorization-grant-type: authorization_code
            redirect-uri: "{baseUrl}/login/oauth2/code/{registrationId}"
            scope: profile_nickname, account_email
        provider:
          kakao:
            authorization-uri: https://kauth.kakao.com/oauth/authorize
            token-uri: https://kauth.kakao.com/oauth/token
            user-info-uri: https://kapi.kakao.com/v2/user/me
            user-name-attribute: id`,
      },
      {
        file: "OAuthConfig.java",
        lang: "Spring Security 6",
        code: `@Bean
SecurityFilterChain web(HttpSecurity http, SocialUserService socialUserService,
                        OAuthSuccessHandler successHandler) throws Exception {
    return http
        .authorizeHttpRequests(a -> a.requestMatchers("/", "/login/**").permitAll().anyRequest().authenticated())
        .oauth2Login(o -> o
            .userInfoEndpoint(u -> u.userService(socialUserService))   // 사용자 정보 → 회원 연결·가입
            .successHandler(successHandler))                            // 우리 JWT·세션 발급
        .build();
}

@Service
@RequiredArgsConstructor
class SocialUserService extends DefaultOAuth2UserService {
    private final MemberRepository members;
    @Override
    public OAuth2User loadUser(OAuth2UserRequest req) {
        OAuth2User user = super.loadUser(req);
        String provider = req.getClientRegistration().getRegistrationId();   // kakao, google
        String providerId = user.getName();
        members.findByProviderAndProviderId(provider, providerId)
               .orElseGet(() -> members.save(Member.social(provider, providerId)));
        return user;
    }
}`,
      },
    ],
    points: [
      "소셜 로그인을 붙일 때는 구글·애플처럼 OIDC를 지원하는 곳이라면 openid scope를 포함해 신분증(ID Token)을 받아 쓰는 것이 표준에 맞다.",
      "client_secret은 우리 앱의 마스터 비밀번호나 다름없으므로 백엔드 서버 환경 변수에만 두고, 프론트엔드 자바스크립트나 모바일 앱 코드 안에는 절대 넣지 않는다.",
      "redirect_uri는 카카오·구글 개발자 콘솔에 등록한 주소와 글자 하나, 슬래시(/) 하나까지 똑같아야 동작한다. 개발용(localhost)과 실제 운영 주소를 각각 등록해 둔다.",
      "우리 회원 DB와 소셜 계정을 연결할 때는 이메일 주소만으로 합치지 말고 (provider, providerId) 쌍으로 연결해야 한다. 인증 안 된 이메일로 남의 계정을 탈취할 위험이 있기 때문이다.",
    ],
    qa: [
      {
        q: "OAuth2 Authorization Code 방식이 왜 안전한가요?",
        a: "사용자 브라우저에는 잠깐 쓰고 버리는 일회용 인가 코드(code)만 전달되고, 실제 권한이 담긴 Access Token은 백엔드 서버가 client_secret과 함께 인증 서버에 직접 요청해서 받아 오기 때문입니다. 토큰이 브라우저 주소창이나 히스토리에 노출되지 않아 훨씬 안전합니다.",
      },
      {
        q: "OAuth2와 OIDC의 차이는 무엇인가요?",
        a: "OAuth2는 다른 서비스의 기능이나 데이터를 대신 쓸 수 있게 권한을 위임받는 '인가(Authorization)' 표준입니다. OIDC(OpenID Connect)는 그 OAuth2 위에 사용자 신원 정보를 담은 ID Token을 추가해 \"이 사용자가 누구인지 확인\"하는 '인증(Authentication)'까지 표준화한 기술로, 소셜 로그인을 구현할 때 쓰입니다.",
      },
    ],
    related: ["인증·인가 흐름", "JWT", "프로파일과 설정 바인딩"],
  },

  "WebFlux 개요": {
    summary: "Spring WebFlux는 적은 수의 일꾼(스레드)이 쉬지 않고 돌아가며 수많은 동시 접속 요청을 처리하는 '논블로킹(기다리지 않는)·리액티브' 웹 프레임워크다. 결과가 올 때까지 멍하니 기다리는 대신, 데이터가 준비되면 이어서 처리하는 Mono(0~1개)와 Flux(여러 개) 흐름으로 코드를 짠다.",
    level: "심화",
    tags: ["Spring", "리액티브", "비동기"],
    updated: "2026-12-10",
    analogy:
      "일반 Spring MVC가 손님 테이블마다 전담 웨이터가 한 명씩 붙어 주문받고, 음식이 나올 때까지 주방 앞에서 멍하니 서서 기다리는 식당이라면, WebFlux는 소수의 베테랑 웨이터가 여러 테이블 주문을 받고 주방에 넘긴 뒤 기다리지 않고 바로 다른 테이블 주문을 받다가, 주방 벨이 울리면(이벤트) 그때 음식을 날라다 주는 효율적인 식당이다.",
    why: "채팅 서버, 실시간 주가 알림, 수많은 외부 API를 동시에 부르는 게이트웨이처럼 동시 접속자가 수만 명에 달하는 서비스에서 스레드가 부족해지는 한계를 넘기 위해 등장했다. 하지만 코드 작성법이 어렵고 에러 추적이 힘들며, 일반 DB 연결(JDBC)처럼 기다림이 발생하는 코드가 하나라도 섞이면 오히려 전체가 멈추며 느려진다. 특히 Java 21에 '가상 스레드(Virtual Thread)'가 나온 뒤로는 무조건 WebFlux를 고르기보다 꼭 필요한 곳에만 쓰는 추세다.",
    flow: [
      { title: "소수의 일꾼이 대기 (이벤트 루프)", desc: "Tomcat 대신 Netty 서버의 아주 적은 스레드(보통 CPU 코어 개수만큼)가 모든 요청을 번갈아 받는다." },
      { title: "작업 조립도 반환 (Mono / Flux)", desc: "컨트롤러는 완성된 데이터 대신 \"나중에 데이터가 오면 이렇게 가공해서 줄게\"라는 작업 설계도(Mono 또는 Flux)를 돌려준다." },
      { title: "기다리지 않고 넘기기 (구독)", desc: "프레임워크가 설계도를 실행(구독)하면 DB나 외부 API 호출(I/O, 입출력 작업)을 시작해 두고, 스레드는 결과를 기다리지 않고 즉시 다른 손님 요청을 받으러 간다." },
      { title: "완료 알림이 오면 이어서 처리", desc: "외부에서 응답이 도착했다는 신호가 오면, 스레드가 돌아와 아까 조립해 둔 다음 단계(map, flatMap)를 마저 실행해 응답을 보낸다." },
    ],
    flowNote:
      "이벤트 루프를 돌리는 소수의 스레드는 절대 멈추면 안 된다. 만약 이 스레드 안에서 일반 JPA/JDBC 조회나 Thread.sleep()처럼 결과가 올 때까지 기다리는(블로킹) 코드를 실행하면, 그 스레드가 담당하던 다른 수천 명의 요청까지 전부 멈춰 버린다. 그래서 DB도 R2DBC 같은 기다리지 않는 전용 드라이버를 써야 효과가 난다.",
    concepts: [
      { term: "Mono / Flux", desc: "지금 당장 있는 값이 아니라, 앞으로 도착할 데이터 흐름을 뜻하는 상자다. Mono는 0~1개(단건), Flux는 0~여러 개(목록·스트림)를 다룬다." },
      { term: "구독 (subscribe)", desc: "파이프라인을 조립만 해 두면 아무 일도 일어나지 않고, 실제로 누군가 subscribe를 해야 비로소 요청과 데이터 흐름이 시작된다. WebFlux에서는 프레임워크가 알아서 해 준다." },
      { term: "백프레셔 (Backpressure)", desc: "데이터를 보내는 쪽이 너무 빠르면 받는 쪽이 터질 수 있으므로, 받는 쪽이 \"지금은 10개만 먼저 보내 줘\"라고 속도를 조절할 수 있는 안전장치다." },
      { term: "R2DBC", desc: "기존 DB 연결 방식(JDBC)은 기다림이 있어서 WebFlux와 맞지 않는다. 이를 해결하기 위해 나온 기다리지 않는(논블로킹) 관계형 DB 연결 표준이다. 단, JPA는 쓸 수 없다." },
      { term: "WebClient", desc: "WebFlux에서 외부 서버로 HTTP 요청을 보낼 때 쓰는 논블로킹 클라이언트다. 일반 Spring MVC 프로젝트에서도 비동기 호출이 필요할 때 가져다 쓸 수 있다." },
    ],
    code: [
      {
        file: "ProductHandler.java",
        lang: "Spring WebFlux",
        code: `@RestController
@RequiredArgsConstructor
class ProductController {
    private final WebClient webClient;
    private final ProductR2dbcRepository repository;   // R2DBC: 논블로킹 DB

    @GetMapping("/api/products/{id}")
    Mono<ProductPage> get(@PathVariable Long id) {
        Mono<Product> product = repository.findById(id);
        Mono<List<Review>> reviews = webClient.get().uri("/reviews/{id}", id)
            .retrieve().bodyToFlux(Review.class).collectList()
            .timeout(Duration.ofMillis(300))
            .onErrorReturn(List.of());                  // 실패 시 빈 리뷰
        return Mono.zip(product, reviews).map(t -> new ProductPage(t.getT1(), t.getT2()));
    }

    // 서버 전송 이벤트(SSE) 스트리밍
    @GetMapping(value = "/api/prices/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    Flux<Price> prices() {
        return Flux.interval(Duration.ofSeconds(1)).map(i -> priceService.current());
    }
}

// ❌ 이벤트 루프에서 블로킹
Mono.fromCallable(() -> jdbcTemplate.queryForList("select ..."));        // 이벤트 루프 스레드를 막음
// ✅ 불가피하면 블로킹 전용 스케줄러로 격리
Mono.fromCallable(() -> jdbcTemplate.queryForList("select ...")).subscribeOn(Schedulers.boundedElastic());`,
      },
    ],
    points: [
      "새 프로젝트를 시작할 때 단순히 \"성능이 좋을 것 같아서\" WebFlux를 고르기 전에, 익숙한 Spring MVC + Java 21 가상 스레드 조합으로 충분한지 먼저 따져 본다.",
      "WebFlux는 실시간 스트리밍(SSE, 서버에서 브라우저로 계속 데이터를 밀어주는 기술, WebSocket), API 게이트웨이(Spring Cloud Gateway), 아주 많은 동시 연결을 유지해야 할 때 가장 빛난다.",
      "DB, 캐시, 외부 API 라이브러리까지 전부 논블로킹으로 맞춰야 진짜 성능이 나온다. 어쩔 수 없이 기다리는(블로킹) 코드를 써야 한다면 Schedulers.boundedElastic() 같은 별도 스레드 풀로 격리한다.",
      "흐름이 끊어져 실행되므로 에러가 났을 때 어디서 터졌는지 추적하기 어렵다. 개발 중에는 Hooks.onOperatorDebug()나 checkpoint()로 디버깅 힌트를 남긴다.",
    ],
    qa: [
      {
        q: "Spring MVC와 WebFlux의 가장 큰 차이는 무엇인가요?",
        a: "Spring MVC는 요청 1개당 스레드 1개가 붙어 작업이 끝날 때까지 기다리는 블로킹 모델(Tomcat 서블릿 기반)이라 직관적이고 디버깅이 쉽습니다. 반면 WebFlux는 소수의 이벤트 루프 스레드가 기다리지 않고 여러 요청을 번갈아 처리하는 논블로킹·리액티브 모델(Netty 기반)로, 높은 동시성과 실시간 스트리밍에 강하지만 모든 I/O(입출력)를 논블로킹으로 맞춰야 하고 코드 난이도가 높습니다.",
      },
    ],
    related: ["Virtual Thread", "외부 API 호출(RestClient)", "I/O와 NIO", "CompletableFuture"],
  },
};
