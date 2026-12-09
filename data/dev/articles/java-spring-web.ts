import type { Article } from "../types";

/** Java 탭: Spring Web (MVC, REST, Security, WebFlux) */
export const JAVA_SPRING_WEB_ARTICLES: Record<string, Article> = {
  "DispatcherServlet 흐름": {
    summary: "Spring MVC의 모든 HTTP 요청은 DispatcherServlet 하나가 받아서, 알맞은 컨트롤러 메서드를 찾고(HandlerMapping), 실행하고(HandlerAdapter), 결과를 JSON이나 뷰로 바꿔 응답한다. 이를 프론트 컨트롤러 패턴이라고 한다.",
    level: "중급",
    tags: ["Spring MVC", "웹"],
    updated: "2026-12-10",
    analogy:
      "큰 병원의 접수처다. 모든 환자(요청)는 접수처(DispatcherServlet)를 먼저 거친다. 접수처는 증상을 보고 진료과(컨트롤러)를 찾아 안내하고, 진료가 끝나면 처방전(응답)을 정리해 돌려준다. 각 진료과는 진료에만 집중한다.",
    why: "인터셉터는 어디서 실행되는지, @RequestBody는 누가 변환하는지, 예외는 어디서 잡히는지 같은 질문의 답이 이 흐름에 있다. 요청 처리 중 문제가 생겼을 때 어느 단계에서 생겼는지 추적하는 기준이 된다.",
    flow: [
      { title: "필터 체인", desc: "서블릿 컨테이너(Tomcat)의 필터들을 먼저 통과한다(인코딩, 보안, 로깅)." },
      { title: "DispatcherServlet", desc: "모든 요청을 받는 단일 진입점." },
      { title: "HandlerMapping", desc: "URL과 HTTP 메서드로 실행할 컨트롤러 메서드(@GetMapping 등)를 찾는다." },
      { title: "인터셉터 preHandle", desc: "컨트롤러 실행 전 인터셉터가 실행된다. false를 반환하면 여기서 멈춘다." },
      { title: "HandlerAdapter 실행", desc: "ArgumentResolver가 @PathVariable, @RequestBody 등 매개변수를 만들고 컨트롤러를 호출한다." },
      { title: "응답 변환", desc: "@RestController의 반환값을 HttpMessageConverter(Jackson)가 JSON으로 바꿔 응답 본문에 쓴다. 예외가 나면 HandlerExceptionResolver(@ControllerAdvice)가 처리한다." },
    ],
    flowNote:
      "@RequestBody의 JSON → 객체 변환, 반환 객체 → JSON 변환은 모두 HttpMessageConverter가 한다. 날짜 형식이나 필드 이름 문제가 있다면 Jackson 설정을 보면 된다.",
    concepts: [
      { term: "프론트 컨트롤러", desc: "모든 요청을 하나의 진입점이 받아 공통 처리 후 분배하는 패턴." },
      { term: "HandlerMapping", desc: "요청 → 핸들러(컨트롤러 메서드) 매핑. RequestMappingHandlerMapping이 대표." },
      { term: "ArgumentResolver", desc: "컨트롤러 매개변수를 만들어 주는 전략. 직접 만들면 @LoginUser 같은 커스텀 매개변수도 가능." },
      { term: "HttpMessageConverter", desc: "HTTP 본문 ↔ 객체 변환. JSON은 MappingJackson2HttpMessageConverter." },
      { term: "HandlerExceptionResolver", desc: "컨트롤러에서 던진 예외를 응답으로 바꾸는 단계." },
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
      "요청 처리 문제가 생기면 \"필터 → DispatcherServlet → 인터셉터 → 매개변수 변환 → 컨트롤러 → 응답 변환 → 예외 처리\" 중 어디인지 먼저 좁힌다.",
      "logging.level.org.springframework.web=DEBUG로 어떤 핸들러가 매핑됐는지 로그로 볼 수 있다.",
      "반복되는 매개변수 처리(로그인 사용자, 페이지 정보)는 ArgumentResolver로 빼면 컨트롤러가 깔끔해진다.",
    ],
    qa: [
      {
        q: "DispatcherServlet의 동작 과정을 설명해 주세요.",
        a: "요청이 필터를 거쳐 DispatcherServlet에 도착하면 HandlerMapping으로 처리할 컨트롤러 메서드를 찾고, 인터셉터의 preHandle을 실행한 뒤, HandlerAdapter가 ArgumentResolver로 매개변수를 준비해 컨트롤러를 호출합니다. 반환값은 HttpMessageConverter가 JSON 등으로 변환해 응답하고, 예외가 발생하면 HandlerExceptionResolver가 처리합니다.",
      },
    ],
    related: ["필터 vs 인터셉터", "@ControllerAdvice 예외 처리", "요청 검증"],
  },

  "필터 vs 인터셉터": {
    summary: "필터는 서블릿 컨테이너 수준에서 DispatcherServlet 앞에 동작하고, 인터셉터는 Spring MVC 안에서 컨트롤러 앞뒤에 동작한다. 요청 자체를 다루는 공통 처리는 필터, 컨트롤러 정보가 필요한 처리는 인터셉터에 둔다.",
    level: "중급",
    tags: ["Spring MVC", "웹"],
    updated: "2026-12-10",
    analogy:
      "필터는 건물 정문 보안 검색대다. 건물(Spring)에 들어오기 전에 모든 사람을 검사한다. 인터셉터는 각 사무실 앞의 안내 데스크로, 어느 부서(컨트롤러)에 가는지 알고 그에 맞게 확인한다.",
    why: "로깅, 인증, 권한 체크, 요청 시간 측정 같은 공통 기능을 어디에 넣을지 매번 고민한다. 위치를 잘못 고르면 예외 처리가 @ControllerAdvice로 안 넘어가거나, 필요한 정보(어떤 컨트롤러인지)를 얻지 못한다.",
    flow: [
      { title: "Filter.doFilter (전)", desc: "서블릿 컨테이너가 필터 체인을 실행한다. 요청·응답 객체를 감싸거나 바꿀 수 있다." },
      { title: "DispatcherServlet", desc: "필터를 통과한 요청이 Spring MVC로 들어온다." },
      { title: "Interceptor.preHandle", desc: "핸들러(컨트롤러 메서드) 정보를 받아 실행 전 검사. false면 중단." },
      { title: "컨트롤러 실행", desc: "실제 요청 처리." },
      { title: "postHandle → afterCompletion", desc: "postHandle은 정상 완료 시, afterCompletion은 예외가 나도 항상 실행된다." },
      { title: "Filter.doFilter (후)", desc: "응답이 나가기 전 필터의 나머지 코드가 실행된다." },
    ],
    flowNote:
      "Spring Security는 필터 체인으로 구현되어 있다. 그래서 인증 실패는 컨트롤러까지 오지 않고 필터에서 처리되며, @ControllerAdvice로 잡히지 않는다. 인증 오류 응답은 Security의 AuthenticationEntryPoint에서 만든다.",
    concepts: [
      { term: "Filter", desc: "jakarta.servlet.Filter. 모든 요청(정적 리소스 포함)에 적용. Spring 빈으로 등록 가능." },
      { term: "OncePerRequestFilter", desc: "한 요청에 한 번만 실행되도록 보장하는 Spring의 필터 기반 클래스." },
      { term: "HandlerInterceptor", desc: "preHandle, postHandle, afterCompletion. 핸들러 메서드와 어노테이션 정보에 접근 가능." },
      { term: "적용 경로", desc: "필터는 FilterRegistrationBean으로, 인터셉터는 addPathPatterns/excludePathPatterns로 지정." },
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
      "인증·보안은 Spring Security(필터)에 맡기고, 업무 권한 체크처럼 컨트롤러 정보가 필요한 것은 인터셉터나 AOP로 한다.",
      "필터에서 던진 예외는 @ControllerAdvice가 잡지 못한다. 필터 안에서 직접 응답을 쓰거나 오류 처리 경로를 따로 둔다.",
      "요청 본문을 필터에서 읽으면 컨트롤러에서 다시 읽을 수 없다. ContentCachingRequestWrapper로 감싼다.",
    ],
    qa: [
      {
        q: "필터와 인터셉터의 차이는?",
        a: "필터는 서블릿 스펙으로 DispatcherServlet 앞에서 모든 요청에 대해 동작하며 요청·응답 객체 자체를 바꿀 수 있습니다. 인터셉터는 Spring MVC 기능으로 DispatcherServlet 이후 컨트롤러 호출 전후에 동작하며 어떤 핸들러가 실행되는지 알 수 있고, 인터셉터에서 던진 예외는 @ControllerAdvice로 처리됩니다.",
      },
    ],
    related: ["DispatcherServlet 흐름", "로깅과 MDC", "인증·인가 흐름", "@ControllerAdvice 예외 처리"],
  },

  "@ControllerAdvice 예외 처리": {
    summary: "@RestControllerAdvice와 @ExceptionHandler로 컨트롤러에서 발생한 예외를 한곳에서 잡아 일관된 오류 응답으로 바꾼다. Spring 6부터는 표준 오류 형식인 ProblemDetail(RFC 9457)도 기본 지원한다.",
    level: "중급",
    tags: ["Spring MVC", "예외"],
    updated: "2026-12-10",
    analogy:
      "고객센터의 민원 접수 창구다. 어느 부서에서 문제가 생기든(어느 컨트롤러에서 예외가 나든) 민원은 한 창구로 모이고, 정해진 양식(오류 응답 형식)으로 답변이 나간다.",
    why: "컨트롤러마다 try-catch를 쓰면 중복이 많고 응답 형식이 제각각이 된다. 프론트엔드는 오류 응답 형식이 일관돼야 화면 처리를 할 수 있다. 예상한 오류와 예상 못한 오류의 로그 레벨도 여기서 구분한다.",
    flow: [
      { title: "예외 발생", desc: "컨트롤러, 서비스, 검증 단계에서 예외가 던져진다." },
      { title: "핸들러 탐색", desc: "DispatcherServlet이 예외 타입에 맞는 @ExceptionHandler를 찾는다. 가장 구체적인 타입이 우선이다." },
      { title: "응답 생성", desc: "핸들러가 상태 코드와 본문(에러 코드, 메시지)을 만든다." },
      { title: "로깅", desc: "업무 예외는 warn, 예상 못한 예외는 error + 스택 트레이스로 남긴다." },
    ],
    flowNote:
      "필터(Spring Security 포함)에서 발생한 예외는 DispatcherServlet 밖이라 여기서 잡히지 않는다. 401/403 응답은 Security 설정의 entryPoint, accessDeniedHandler에서 같은 형식으로 맞춘다.",
    concepts: [
      { term: "@RestControllerAdvice", desc: "모든 컨트롤러에 적용되는 전역 예외 처리 클래스. basePackages로 범위 제한 가능." },
      { term: "@ExceptionHandler", desc: "처리할 예외 타입을 지정한 메서드." },
      { term: "ProblemDetail", desc: "type, title, status, detail, instance 필드를 가진 표준 오류 응답 형식(RFC 9457)." },
      { term: "ResponseEntityExceptionHandler", desc: "Spring MVC 표준 예외(검증 실패, 메서드 미지원 등)를 ProblemDetail로 처리하는 기본 클래스." },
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
      "오류 응답 형식을 하나로 정하고(ProblemDetail 또는 팀 표준), 모든 예외 경로(필터, Security 포함)에서 같은 형식을 쓴다.",
      "500 응답에는 내부 메시지와 스택 트레이스를 노출하지 않는다.",
      "Exception.class 전체를 잡는 핸들러는 마지막 방어선으로 두고 반드시 error 로그를 남긴다.",
    ],
    qa: [
      {
        q: "전역 예외 처리는 어떻게 구현하나요?",
        a: "@RestControllerAdvice 클래스에 예외 타입별 @ExceptionHandler 메서드를 두어 컨트롤러에서 발생한 예외를 한곳에서 일관된 오류 응답으로 변환합니다. 업무 예외, 검증 예외, 예상 못한 예외를 구분해 상태 코드와 로그 레벨을 다르게 처리하고, Spring 6부터는 ProblemDetail 표준 형식을 활용할 수 있습니다.",
      },
    ],
    related: ["커스텀 예외 설계", "요청 검증", "응답 포맷", "필터 vs 인터셉터"],
  },

  "요청 검증": {
    summary: "Bean Validation(@NotNull, @Size, @Email 등)을 요청 DTO에 붙이고 컨트롤러에서 @Valid를 쓰면, 컨트롤러 실행 전에 입력값을 검사해 잘못된 요청을 400으로 막는다. 업무 규칙 검증은 서비스나 도메인에서 따로 한다.",
    level: "기초",
    tags: ["Spring MVC", "검증"],
    updated: "2026-12-10",
    analogy:
      "공항 체크인 카운터다. 여권 유효기간, 짐 무게 같은 형식 검사(Bean Validation)는 카운터에서 바로 걸러낸다. \"이 승객이 이 항공편 좌석을 이미 가졌는지\" 같은 업무 확인(도메인 검증)은 시스템을 조회해서 따로 한다.",
    why: "검증 없이 들어온 null, 빈 문자열, 음수 수량이 서비스 깊숙이 들어가면 NPE나 잘못된 데이터 저장으로 이어진다. 입구에서 형식을 막으면 서비스 코드는 \"입력은 올바르다\"는 전제로 단순해진다.",
    flow: [
      { title: "DTO에 제약 선언", desc: "필드에 @NotBlank, @Min, @Email 같은 어노테이션을 붙인다." },
      { title: "@Valid", desc: "컨트롤러 매개변수에 @Valid @RequestBody를 붙이면 바인딩 직후 검증한다." },
      { title: "실패 시 예외", desc: "MethodArgumentNotValidException이 발생하고 400 응답으로 바뀐다." },
      { title: "업무 검증", desc: "이메일 중복, 재고 부족 같은 규칙은 서비스에서 확인하고 업무 예외를 던진다." },
    ],
    flowNote:
      "@PathVariable, @RequestParam 같은 단일 값은 컨트롤러 클래스에 @Validated를 붙이거나(Spring 6.1+는 메서드 검증이 기본 지원) 메서드 매개변수에 제약을 붙여 검증한다.",
    concepts: [
      { term: "Bean Validation", desc: "Jakarta Validation 표준. 구현체는 Hibernate Validator. spring-boot-starter-validation으로 추가." },
      { term: "@NotNull / @NotEmpty / @NotBlank", desc: "null 불가 / null·빈 값 불가 / null·빈 값·공백만 불가(문자열)." },
      { term: "@Valid vs @Validated", desc: "@Valid는 표준, 중첩 객체 검증. @Validated는 Spring 것으로 그룹 지정과 클래스 단위 메서드 검증." },
      { term: "커스텀 제약", desc: "@Constraint와 ConstraintValidator로 전화번호 형식 같은 규칙을 어노테이션으로 만든다." },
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
      "형식 검증은 DTO + @Valid, 업무 규칙 검증은 서비스·도메인에서. 두 역할을 섞지 않는다.",
      "엔티티에 직접 @Valid를 걸어 요청을 받지 않는다. 요청 DTO를 따로 만든다.",
      "프론트엔드 검증이 있어도 서버 검증은 반드시 한다. 클라이언트 검증은 우회할 수 있다.",
      "검증 실패 응답에는 어떤 필드가 왜 틀렸는지 목록으로 담아 프론트엔드가 바로 표시하게 한다.",
    ],
    qa: [
      {
        q: "@Valid와 @Validated의 차이는?",
        a: "@Valid는 Jakarta 표준 어노테이션으로 컨트롤러의 @RequestBody나 중첩 객체 검증에 씁니다. @Validated는 Spring 어노테이션으로 검증 그룹을 지정할 수 있고, 클래스에 붙이면 AOP로 메서드 매개변수와 반환값 검증을 적용합니다.",
      },
    ],
    related: ["@ControllerAdvice 예외 처리", "응답 포맷", "DispatcherServlet 흐름"],
  },

  "응답 포맷": {
    summary: "REST API 응답은 HTTP 상태 코드로 결과를 표현하고, 본문은 일관된 구조(성공 데이터, 오류 코드·메시지, 목록이면 페이지 정보)를 갖게 한다. 엔티티를 그대로 반환하지 않고 응답 DTO로 변환한다.",
    level: "기초",
    tags: ["REST API", "설계"],
    updated: "2026-12-10",
    analogy:
      "택배 송장 양식이다. 회사마다 양식이 같으면 받는 사람이 어디를 봐야 할지 바로 안다. 상태(배송 완료, 반송)는 겉면 도장(HTTP 상태 코드)으로, 내용물 목록은 정해진 칸(응답 본문 구조)에 적는다.",
    why: "API마다 응답 모양이 다르면 프론트엔드는 화면마다 다른 처리 코드를 써야 한다. 엔티티를 그대로 반환하면 비밀번호 같은 내부 필드가 노출되고, 지연 로딩과 순환 참조로 직렬화 오류가 난다.",
    flow: [
      { title: "상태 코드 선택", desc: "200(조회·수정 성공), 201(생성), 204(본문 없음), 400(입력 오류), 401(인증 필요), 403(권한 없음), 404(없음), 409(충돌), 500(서버 오류)." },
      { title: "응답 DTO 변환", desc: "엔티티를 필요한 필드만 가진 record DTO로 바꾼다." },
      { title: "목록 응답", desc: "데이터 배열과 페이지 정보(page, size, totalElements 또는 nextCursor)를 함께 준다." },
      { title: "오류 응답", desc: "에러 코드와 메시지를 표준 형식(ProblemDetail 등)으로 준다." },
    ],
    flowNote:
      "모든 응답을 { success, data, error }로 감싸는 방식과, 성공은 데이터 그대로 + 실패는 ProblemDetail로 HTTP 상태 코드에 의존하는 방식이 있다. 어느 쪽이든 팀 안에서 하나로 통일하는 것이 가장 중요하다.",
    concepts: [
      { term: "응답 DTO", desc: "API 계약을 표현하는 객체. 엔티티 변경이 API에 바로 영향을 주지 않게 분리한다." },
      { term: "201 + Location", desc: "생성 성공 시 새 리소스의 URL을 Location 헤더로 준다." },
      { term: "null 필드 처리", desc: "@JsonInclude(NON_NULL)로 생략할지, 항상 포함할지 팀 규칙으로 정한다." },
      { term: "날짜 형식", desc: "ISO-8601 문자열(2026-12-10T02:00:00+09:00)로 통일한다." },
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
      "엔티티를 API 응답으로 직접 반환하지 않는다. 응답 DTO를 둔다.",
      "성공인데 본문에 \"success: false\"를 담아 200을 주는 식으로 상태 코드와 내용이 어긋나지 않게 한다.",
      "Spring Data의 Page 객체를 그대로 직렬화하면 구조가 바뀔 수 있다는 경고가 나온다(Spring Data 3.3+). 직접 만든 페이지 DTO나 PagedModel을 쓴다.",
      "응답 필드 이름 규칙(camelCase 등)과 날짜 형식을 문서에 명시한다.",
    ],
    qa: [
      {
        q: "엔티티를 API 응답으로 직접 반환하면 안 되는 이유는?",
        a: "엔티티의 모든 필드(비밀번호 등)가 노출될 수 있고, 엔티티 구조 변경이 곧 API 변경이 되어 클라이언트가 깨지며, 지연 로딩 프록시나 양방향 연관관계 때문에 직렬화 오류나 무한 순환이 발생할 수 있습니다. 응답 전용 DTO로 변환해 API 계약을 분리해야 합니다.",
      },
    ],
    related: ["페이징", "@ControllerAdvice 예외 처리", "버전 관리", "요청 검증"],
  },

  "버전 관리": {
    summary: "API 버전 관리는 이미 쓰고 있는 클라이언트를 깨뜨리지 않고 API를 바꾸기 위한 방법이다. URL 경로(/api/v1), 헤더, 미디어 타입 방식이 있고, 가장 흔한 것은 URL 경로 방식이다. 하위 호환을 지키면 버전을 올릴 일이 줄어든다.",
    level: "중급",
    tags: ["REST API", "설계"],
    updated: "2026-12-10",
    analogy:
      "앱 스토어에 올라간 모바일 앱을 생각하자. 사용자 모두가 바로 업데이트하지 않는다. 서버 API를 바꿀 때 예전 앱도 계속 동작하도록 구 버전 창구(v1)를 일정 기간 열어 두고, 새 창구(v2)를 따로 여는 것이다.",
    why: "모바일 앱은 강제 업데이트 전까지 옛 버전이 오래 살아 있고, 다른 팀이나 외부 회사가 우리 API를 쓸 수도 있다. 필드 이름 하나 바꾸는 것도 누군가에겐 장애가 된다. 언제 버전을 올리고 언제 그냥 확장할지 판단 기준이 필요하다.",
    flow: [
      { title: "변경 분류", desc: "필드 추가, 선택적 매개변수 추가는 하위 호환(버전 유지). 필드 삭제·이름 변경·타입 변경·필수값 추가는 호환 깨짐." },
      { title: "확장 우선", desc: "가능하면 새 필드를 추가하고 옛 필드는 유지(deprecated 표시)한다." },
      { title: "새 버전", desc: "호환을 깰 수밖에 없으면 /api/v2 경로를 새로 만든다." },
      { title: "폐기 계획", desc: "옛 버전 사용량을 모니터링하고, Deprecation·Sunset 헤더와 공지로 종료 일정을 알린 뒤 내린다." },
    ],
    flowNote:
      "클라이언트도 \"모르는 필드는 무시\"하도록 만들어야 서버가 필드를 자유롭게 추가할 수 있다. Jackson은 FAIL_ON_UNKNOWN_PROPERTIES를 끄는 것이 Spring Boot 기본값이다.",
    concepts: [
      { term: "URL 버전", desc: "/api/v1/orders. 눈에 잘 보이고 라우팅·캐시가 쉽다. 가장 널리 쓰인다." },
      { term: "헤더 버전", desc: "X-API-Version: 2. URL이 깔끔하지만 브라우저에서 테스트하기 불편하다." },
      { term: "미디어 타입 버전", desc: "Accept: application/vnd.yg.v2+json. REST 원칙에 가깝지만 복잡하다." },
      { term: "Deprecation / Sunset 헤더", desc: "곧 사라질 API임을 응답 헤더로 알리는 표준 방식." },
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
      "필드 추가는 버전을 올리지 않는다. 삭제, 이름 변경, 타입 변경, 의미 변경일 때만 새 버전을 고려한다.",
      "서비스 로직은 버전 간에 공유하고, 컨트롤러와 DTO 계층에서만 버전별 변환을 한다.",
      "옛 버전 호출량을 메트릭으로 확인한 뒤 종료한다. 사용량을 모르고 내리면 장애가 난다.",
      "Spring Framework 7부터는 API 버전 관리를 위한 내장 지원(@RequestMapping의 version 속성)이 추가됐다.",
    ],
    qa: [
      {
        q: "API 버전은 언제 올리나요?",
        a: "기존 클라이언트가 깨지는 변경, 즉 필드 삭제나 이름·타입·의미 변경, 필수 매개변수 추가가 있을 때 올립니다. 필드 추가처럼 하위 호환되는 변경은 같은 버전에서 처리하고, 옛 버전은 사용량을 보며 공지와 Sunset 일정을 거쳐 종료합니다.",
      },
    ],
    related: ["응답 포맷", "페이징", "API 문서화(Swagger·REST Docs)"],
  },

  "페이징": {
    summary: "목록 API는 한 번에 일부만 돌려주는 페이징이 필수다. 페이지 번호로 건너뛰는 오프셋 페이징은 간단하지만 뒤 페이지일수록 느려지고, 마지막으로 본 ID 다음부터 가져오는 커서(키셋) 페이징은 데이터가 많아도 일정하게 빠르다.",
    level: "중급",
    tags: ["REST API", "DB", "성능"],
    updated: "2026-12-10",
    analogy:
      "오프셋 페이징은 책의 500쪽을 보려고 1쪽부터 499쪽까지 한 장씩 넘겨 세는 것이다. 커서 페이징은 책갈피를 꽂아 두고 그 다음 쪽부터 바로 읽는 것이다.",
    why: "주문 목록, 게시판, 피드 화면 모두 페이징이 필요하다. 데이터가 수백만 건이 되면 OFFSET 1000000 쿼리는 수 초씩 걸리고, 무한 스크롤 중에 새 글이 추가되면 같은 글이 두 번 보이거나 빠지는 문제가 생긴다.",
    flow: [
      { title: "오프셋 페이징", desc: "LIMIT 20 OFFSET 40. 3페이지를 보려면 DB가 앞의 40건을 읽고 버린다." },
      { title: "전체 개수", desc: "총 페이지 수를 보여 주려면 COUNT(*) 쿼리가 추가로 필요하다. 큰 테이블에서는 이것도 비싸다." },
      { title: "커서 페이징", desc: "WHERE id < 마지막으로_본_id ORDER BY id DESC LIMIT 20. 인덱스로 바로 그 위치를 찾는다." },
      { title: "다음 페이지 판단", desc: "LIMIT 21로 하나 더 가져와 21건이면 hasNext = true. COUNT 없이 판단한다." },
    ],
    flowNote:
      "관리자 화면처럼 페이지 번호가 꼭 필요하고 데이터가 많지 않으면 오프셋, 모바일 피드나 무한 스크롤처럼 데이터가 많고 \"다음\"만 필요하면 커서 방식이 맞다.",
    concepts: [
      { term: "Pageable / Page", desc: "Spring Data의 페이지 요청(page, size, sort)과 결과(내용 + 전체 개수)." },
      { term: "Slice", desc: "전체 개수 없이 다음 페이지 존재 여부만 아는 결과. COUNT 쿼리가 없다." },
      { term: "커서", desc: "마지막으로 본 항목의 정렬 키(id, 생성 시각+id). 응답에 nextCursor로 준다." },
      { term: "정렬 안정성", desc: "정렬 키가 중복될 수 있으면(created_at) 유일한 id를 함께 정렬 키로 써야 누락·중복이 없다." },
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
      "page size에 상한(예: 100)을 둔다. size=100000 요청 한 번으로 서버가 멈출 수 있다.",
      "정렬 기준 컬럼에 맞는 인덱스를 만든다. 페이징 쿼리 성능은 인덱스가 좌우한다.",
      "전체 개수가 꼭 필요하지 않으면 Slice나 커서 방식으로 COUNT 쿼리를 없앤다.",
      "ToMany 컬렉션 페치 조인과 페이징을 함께 쓰지 않는다(메모리 페이징 경고).",
    ],
    qa: [
      {
        q: "오프셋 페이징의 문제와 커서 페이징의 장점은?",
        a: "오프셋 페이징은 앞의 OFFSET만큼 행을 읽고 버리므로 뒤 페이지로 갈수록 느려지고, 조회 중 데이터가 추가·삭제되면 항목이 중복되거나 누락됩니다. 커서 페이징은 마지막으로 본 키 이후를 인덱스로 바로 찾으므로 데이터 양과 무관하게 일정한 속도를 내고 중복·누락이 없습니다. 대신 임의 페이지로 건너뛸 수 없습니다.",
      },
    ],
    related: ["응답 포맷", "N+1 문제", "페치 조인"],
  },

  "인증·인가 흐름": {
    summary: "인증은 \"누구인지 확인\"(로그인), 인가는 \"무엇을 할 수 있는지 확인\"(권한)이다. Spring Security는 필터 체인에서 요청의 인증 정보를 확인해 SecurityContext에 저장하고, URL과 메서드 단위로 권한을 검사한다.",
    level: "중급",
    tags: ["Spring Security", "보안"],
    updated: "2026-12-10",
    analogy:
      "회사 출입 시스템이다. 정문에서 사원증을 찍어 신원을 확인하는 것이 인증(401: 사원증 없음), 서버실 문 앞에서 \"이 사람이 서버실 출입 권한이 있나\"를 보는 것이 인가(403: 권한 없음)다.",
    why: "Spring Security는 설정이 복잡해 보이지만, 필터 체인 구조와 인증 객체가 어디에 저장되는지만 알면 대부분의 문제를 해결할 수 있다. 401과 403의 차이, 세션 방식과 토큰 방식의 차이는 면접 단골 질문이다.",
    flow: [
      { title: "요청 도착", desc: "SecurityFilterChain의 필터들이 순서대로 실행된다." },
      { title: "인증 정보 추출", desc: "세션 쿠키, Authorization 헤더(Bearer 토큰) 등에서 자격 증명을 꺼낸다." },
      { title: "인증", desc: "AuthenticationManager가 사용자 정보(UserDetailsService)와 비밀번호(PasswordEncoder) 또는 토큰 서명을 검증한다." },
      { title: "SecurityContext 저장", desc: "인증된 Authentication 객체를 SecurityContextHolder(ThreadLocal)에 저장한다. 이후 어디서든 꺼낼 수 있다." },
      { title: "인가", desc: "AuthorizationFilter가 URL 규칙(hasRole)을, @PreAuthorize가 메서드 규칙을 검사한다. 실패 시 401 또는 403." },
    ],
    flowNote:
      "인증이 없으면 401 Unauthorized(AuthenticationEntryPoint), 인증은 됐지만 권한이 없으면 403 Forbidden(AccessDeniedHandler)이다. 이름이 헷갈리지만 401은 사실상 \"인증 안 됨\"이다.",
    concepts: [
      { term: "SecurityFilterChain", desc: "보안 필터 묶음. URL별로 여러 체인을 둘 수 있다." },
      { term: "Authentication", desc: "인증 주체(principal), 자격 증명, 권한(authorities)을 담은 객체." },
      { term: "PasswordEncoder", desc: "비밀번호를 단방향 해시(BCrypt 등)로 저장·비교한다. 평문 저장 금지." },
      { term: "세션 vs 토큰", desc: "세션은 서버가 로그인 상태를 저장(쿠키로 세션 ID), 토큰(JWT)은 클라이언트가 서명된 토큰을 들고 다닌다." },
      { term: "@PreAuthorize", desc: "메서드 실행 전 권한 검사. 리소스 소유자 확인 같은 세밀한 규칙에 쓴다." },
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
      "비밀번호는 BCrypt 같은 느린 해시로 저장한다. DelegatingPasswordEncoder는 알고리즘 교체도 지원한다.",
      "URL 규칙은 구체적인 것을 위에, anyRequest를 마지막에 둔다. 순서대로 매칭된다.",
      "\"내 주문만 볼 수 있다\" 같은 리소스 소유권 검사를 빠뜨리기 쉽다(IDOR 취약점). 서비스나 @PreAuthorize에서 반드시 확인한다.",
      "쿠키 기반 세션 인증이라면 CSRF 보호를 끄지 않는다.",
    ],
    qa: [
      {
        q: "인증과 인가의 차이는?",
        a: "인증은 사용자가 누구인지 확인하는 과정(로그인)이고, 인가는 인증된 사용자가 특정 자원이나 기능에 접근할 권한이 있는지 확인하는 과정입니다. 인증 실패는 401, 인가 실패는 403으로 응답합니다.",
      },
      {
        q: "Spring Security의 인증 흐름은?",
        a: "요청이 SecurityFilterChain을 지나며 인증 필터가 자격 증명을 추출하고 AuthenticationManager가 UserDetailsService와 PasswordEncoder로 검증합니다. 성공하면 Authentication 객체를 SecurityContextHolder에 저장하고, 이후 AuthorizationFilter와 @PreAuthorize가 권한을 검사합니다.",
      },
    ],
    related: ["JWT", "OAuth2", "필터 vs 인터셉터"],
  },

  "JWT": {
    summary: "JWT(JSON Web Token)는 사용자 정보와 만료 시간을 담고 서버의 비밀키로 서명한 토큰이다. 서버는 세션 저장 없이 서명만 검증해 인증할 수 있다. 대신 발급한 토큰을 중간에 무효화하기 어려워 짧은 Access Token과 Refresh Token을 함께 쓴다.",
    level: "중급",
    tags: ["Spring Security", "보안", "인증"],
    updated: "2026-12-10",
    analogy:
      "놀이공원 손목 밴드다. 입구에서 한 번 확인하고 위조 방지 도장(서명)이 찍힌 밴드를 채워 주면, 놀이기구마다 다시 매표소에 물어보지 않고 밴드만 본다. 하지만 밴드를 잃어버리면 주운 사람도 쓸 수 있으니 유효 시간을 짧게 둔다.",
    why: "서버가 여러 대이거나 모바일 앱이 있는 서비스는 세션 공유 대신 토큰 인증을 많이 쓴다. JWT 구조를 모르고 쓰면 비밀키 노출, 토큰 탈취, 로그아웃이 안 되는 문제, localStorage 저장으로 인한 XSS 위험이 생긴다.",
    flow: [
      { title: "로그인", desc: "아이디·비밀번호를 확인하고 Access Token(짧게, 예: 15분)과 Refresh Token(길게, 예: 14일)을 발급한다." },
      { title: "API 요청", desc: "클라이언트가 Authorization: Bearer <access token> 헤더를 붙여 보낸다." },
      { title: "검증", desc: "서버 필터가 서명과 만료 시간을 검증하고, 클레임(sub, roles)으로 Authentication을 만든다. DB 조회가 필요 없다." },
      { title: "만료 시 재발급", desc: "Access Token이 만료되면 Refresh Token으로 새 토큰을 받는다. Refresh Token은 서버(DB, Redis)에 저장해 폐기할 수 있게 한다." },
    ],
    flowNote:
      "JWT의 Payload는 암호화가 아니라 Base64 인코딩일 뿐이라 누구나 읽을 수 있다. 비밀번호, 개인정보를 넣지 않는다. 서명은 \"위조되지 않았음\"만 보장한다.",
    concepts: [
      { term: "구조", desc: "Header(알고리즘).Payload(클레임).Signature(서명). 점으로 구분된 세 부분." },
      { term: "클레임", desc: "sub(사용자 식별자), exp(만료), iat(발급 시각), roles 같은 정보." },
      { term: "HS256 vs RS256", desc: "대칭키(하나의 비밀키로 서명·검증) vs 비대칭키(개인키로 서명, 공개키로 검증). 여러 서비스가 검증하면 RS256이 유리." },
      { term: "Refresh Token Rotation", desc: "재발급할 때마다 Refresh Token도 새로 바꾸고 옛것은 폐기해, 탈취된 토큰의 재사용을 감지한다." },
      { term: "저장 위치", desc: "localStorage는 XSS에 취약하다. 웹에서는 HttpOnly·Secure·SameSite 쿠키가 더 안전하다." },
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
      "비밀키는 충분히 길게(HS256이면 256비트 이상) 만들고 환경 변수나 시크릿 저장소로 관리한다. 코드에 하드코딩하지 않는다.",
      "Access Token은 짧게, Refresh Token은 서버에 저장해 로그아웃·탈취 시 폐기할 수 있게 한다.",
      "Payload에 민감 정보를 넣지 않는다. 누구나 디코딩해 읽을 수 있다.",
      "Spring Security의 oauth2-resource-server(JwtDecoder)를 쓰면 검증 필터를 직접 만들지 않아도 된다.",
    ],
    qa: [
      {
        q: "세션 방식과 JWT 방식의 차이는?",
        a: "세션 방식은 서버가 로그인 상태를 저장하고 클라이언트는 세션 ID만 쿠키로 들고 다니므로 즉시 무효화가 쉽지만 서버가 여러 대면 세션 공유가 필요합니다. JWT는 서명된 토큰에 정보를 담아 서버가 상태를 저장하지 않아도 되어 확장이 쉽지만, 발급된 토큰을 만료 전에 무효화하기 어렵고 토큰이 커서 매 요청 부담이 있습니다.",
      },
      {
        q: "JWT 로그아웃은 어떻게 구현하나요?",
        a: "Access Token은 짧게 두어 만료를 기다리고, 서버에 저장한 Refresh Token을 삭제해 재발급을 막습니다. 즉시 차단이 필요하면 로그아웃된 Access Token의 ID(jti)를 만료 시간까지 Redis 블랙리스트에 저장해 검증 시 확인합니다.",
      },
    ],
    related: ["인증·인가 흐름", "OAuth2", "필터 vs 인터셉터"],
  },

  "OAuth2": {
    summary: "OAuth2는 사용자가 비밀번호를 넘기지 않고 다른 서비스(카카오, 구글)에 \"내 정보 일부를 이 앱이 쓰게 해 줘\"라고 권한을 위임하는 표준이다. 소셜 로그인은 주로 OAuth2 위에 신원 정보를 더한 OpenID Connect(OIDC)로 구현한다.",
    level: "중급",
    tags: ["Spring Security", "보안", "인증"],
    updated: "2026-12-10",
    analogy:
      "호텔 발레파킹 키다. 차 주인(사용자)은 마스터 키(비밀번호)를 주지 않고, 주차와 이동만 가능한 발레 키(Access Token)를 직원(우리 앱)에게 준다. 발레 키로는 트렁크를 열 수 없다(scope 제한).",
    why: "\"카카오로 시작하기\", \"Google로 로그인\"은 대부분의 서비스에 있다. 리다이렉트가 여러 번 오가는 흐름을 이해하지 못하면 redirect_uri 불일치, state 누락(CSRF), 토큰을 프론트엔드에 노출하는 보안 문제를 만든다.",
    flow: [
      { title: "로그인 버튼", desc: "사용자를 카카오 인증 서버로 보낸다(client_id, redirect_uri, scope, state 포함)." },
      { title: "동의", desc: "사용자가 카카오에 로그인하고 \"닉네임, 이메일 제공\"에 동의한다." },
      { title: "인가 코드", desc: "카카오가 redirect_uri로 일회용 인가 코드(code)를 붙여 돌려보낸다." },
      { title: "토큰 교환", desc: "우리 서버가 code + client_secret으로 카카오에 요청해 Access Token(OIDC면 ID Token도)을 받는다. 브라우저를 거치지 않는다." },
      { title: "사용자 조회·가입", desc: "토큰으로 사용자 정보를 가져와 우리 회원과 연결하거나 새로 가입시키고, 우리 서비스의 세션이나 JWT를 발급한다." },
    ],
    flowNote:
      "이 흐름이 Authorization Code Grant다. 코드와 토큰 교환을 서버끼리 하기 때문에 토큰이 브라우저에 노출되지 않는다. SPA나 모바일 앱은 client_secret을 안전하게 둘 수 없어 PKCE를 함께 쓴다.",
    concepts: [
      { term: "Resource Owner / Client / Authorization Server / Resource Server", desc: "사용자 / 우리 앱 / 카카오 인증 서버 / 카카오 API 서버." },
      { term: "scope", desc: "요청하는 권한 범위(profile, email). 필요한 최소 범위만 요청한다." },
      { term: "state", desc: "요청과 콜백을 짝짓는 무작위 값. CSRF 공격을 막는다." },
      { term: "PKCE", desc: "코드 탈취 공격을 막기 위해 code_verifier/challenge를 함께 쓰는 확장. 공개 클라이언트에 필수." },
      { term: "OIDC", desc: "OAuth2에 ID Token(JWT, 사용자 신원 정보)을 더한 인증 표준. 로그인에는 OIDC가 맞다." },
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
      "로그인 목적이면 OIDC를 지원하는 제공자는 openid scope로 ID Token을 받아 쓴다.",
      "client_secret은 서버에만 두고, 프론트엔드나 앱 코드에 넣지 않는다.",
      "redirect_uri는 제공자 콘솔에 등록한 값과 정확히 일치해야 한다. 프로파일별(로컬, 운영)로 각각 등록한다.",
      "소셜 계정과 우리 회원은 (provider, providerId)로 연결하고, 이메일만으로 자동 병합하지 않는다(이메일 미인증 계정 탈취 위험).",
    ],
    qa: [
      {
        q: "OAuth2 Authorization Code 방식의 흐름은?",
        a: "클라이언트가 사용자를 인증 서버로 리다이렉트하고, 사용자가 로그인·동의하면 인증 서버가 인가 코드를 redirect_uri로 전달합니다. 클라이언트 서버는 이 코드와 client_secret으로 인증 서버에서 Access Token을 교환하고, 그 토큰으로 리소스 서버의 사용자 정보를 조회합니다. 토큰이 브라우저를 거치지 않아 안전합니다.",
      },
      {
        q: "OAuth2와 OIDC의 차이는?",
        a: "OAuth2는 자원 접근 권한을 위임하는 인가 프레임워크이고, OIDC는 OAuth2 위에 ID Token과 표준 사용자 정보 엔드포인트를 더해 사용자가 누구인지 확인하는 인증 계층입니다. 소셜 로그인은 OIDC가 목적에 맞습니다.",
      },
    ],
    related: ["인증·인가 흐름", "JWT", "프로파일과 설정 바인딩"],
  },

  "WebFlux 개요": {
    summary: "Spring WebFlux는 적은 수의 스레드로 많은 동시 요청을 처리하는 논블로킹·리액티브 웹 프레임워크다. Mono(0~1개)와 Flux(0~N개)로 비동기 데이터 흐름을 다룬다. 모든 I/O가 논블로킹이어야 효과가 있다.",
    level: "심화",
    tags: ["Spring", "리액티브", "비동기"],
    updated: "2026-12-10",
    analogy:
      "Spring MVC는 손님마다 웨이터가 한 명씩 붙어 주문부터 식사 끝까지 곁에서 기다린다. WebFlux는 웨이터 몇 명이 \"주문 받기 → 주방에 전달 → 다른 테이블\"을 돌며, 음식이 나왔다는 알림(이벤트)이 오면 그때 가져다준다. 웨이터는 기다리지 않는다.",
    why: "수만 개의 동시 연결(채팅, 스트리밍, 게이트웨이), 외부 API를 많이 기다리는 서비스에서 스레드 수 한계를 넘기 위해 등장했다. 하지만 코드가 어렵고 디버깅이 힘들며, JDBC 같은 블로킹 라이브러리를 섞으면 오히려 느려진다. Java 21 가상 스레드 이후 선택 기준이 바뀌었다.",
    flow: [
      { title: "이벤트 루프", desc: "Netty의 소수 스레드(CPU 코어 수 정도)가 요청을 받는다." },
      { title: "파이프라인 조립", desc: "컨트롤러는 결과 대신 Mono/Flux(앞으로 올 데이터의 흐름)를 반환한다." },
      { title: "구독과 실행", desc: "프레임워크가 구독하면 I/O가 시작되고, 스레드는 기다리지 않고 다른 요청을 처리한다." },
      { title: "콜백으로 이어서", desc: "I/O가 끝나면 이벤트로 다음 연산(map, flatMap)이 실행되고 응답이 쓰인다." },
    ],
    flowNote:
      "이벤트 루프 스레드에서 블로킹 호출(JDBC, Thread.sleep, 블로킹 HTTP)을 하면 그 스레드가 맡은 모든 요청이 멈춘다. DB도 R2DBC 같은 논블로킹 드라이버를 써야 한다.",
    concepts: [
      { term: "Mono / Flux", desc: "0~1개 / 0~N개 요소를 비동기로 내보내는 Publisher (Project Reactor)." },
      { term: "구독(subscribe)", desc: "구독하기 전까지 아무 일도 일어나지 않는다. 게으른 실행." },
      { term: "백프레셔", desc: "소비자가 처리할 수 있는 만큼만 요청해 생산 속도를 조절하는 메커니즘." },
      { term: "R2DBC", desc: "리액티브 관계형 DB 드라이버. JPA를 쓸 수 없다." },
      { term: "WebClient", desc: "WebFlux의 논블로킹 HTTP 클라이언트. MVC에서도 쓸 수 있다." },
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
      "새 프로젝트에서 \"성능\" 때문에 WebFlux를 고르기 전에, Spring MVC + 가상 스레드로 충분한지 먼저 검토한다.",
      "WebFlux는 스트리밍(SSE, WebSocket), API 게이트웨이(Spring Cloud Gateway), 대량 동시 연결에 강점이 있다.",
      "모든 의존성(DB, 캐시, HTTP)이 논블로킹이어야 한다. 하나라도 블로킹이면 boundedElastic으로 격리한다.",
      "디버깅이 어렵다. Hooks.onOperatorDebug()나 checkpoint()로 스택 추적 정보를 보강한다.",
    ],
    qa: [
      {
        q: "Spring MVC와 WebFlux의 차이는?",
        a: "Spring MVC는 요청당 스레드 하나를 쓰는 블로킹 모델로 서블릿 기반입니다. WebFlux는 소수의 이벤트 루프 스레드로 논블로킹 I/O를 처리하는 리액티브 모델로 Netty 기반이며, Mono와 Flux로 비동기 흐름을 표현합니다. WebFlux는 높은 동시성과 스트리밍에 유리하지만 모든 I/O가 논블로킹이어야 하고 코드와 디버깅이 복잡합니다.",
      },
    ],
    related: ["Virtual Thread", "외부 API 호출(RestClient)", "I/O와 NIO", "CompletableFuture"],
  },
};
