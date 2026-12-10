import type { Article } from "../types";

/** Infra 탭: CI/CD와 운영 */
export const INFRA_OPS_ARTICLES: Record<string, Article> = {
  "GitHub Actions": {
    summary: "GitHub Actions는 저장소 이벤트(push, PR, 태그, 스케줄)에 맞춰 YAML로 정의한 워크플로를 실행하는 CI/CD 서비스다. 워크플로는 잡(job)으로, 잡은 스텝(step)으로 나뉘며, 마켓플레이스의 액션을 조합해 빌드·테스트·배포를 자동화한다.",
    level: "기초",
    tags: ["CI/CD", "GitHub Actions", "자동화"],
    updated: "2026-12-10",
    analogy: "공장의 자동 생산 라인이다. 원자재(코드)가 들어오면 검수(테스트), 조립(빌드), 포장(이미지), 출고(배포)가 정해진 순서대로 자동으로 진행되고, 어느 단계에서 불량이 나면 라인이 멈추고 알려 준다.",
    why: "사람이 로컬에서 빌드해 서버에 올리면 \"내 PC에선 됐는데\"가 반복되고, 테스트를 깜빡하고 배포하는 사고가 난다. PR마다 자동으로 테스트하고, main에 합쳐지면 자동으로 배포하면 품질과 배포 속도가 함께 올라간다.",
    flow: [
      { title: "트리거", desc: "on: pull_request, push, workflow_dispatch, schedule로 실행 조건을 정한다." },
      { title: "러너 할당", desc: "GitHub 호스티드 러너(ubuntu-latest 등)나 셀프 호스티드 러너에서 잡이 시작된다." },
      { title: "스텝 실행", desc: "checkout → 언어 설정(캐시 포함) → 테스트 → 빌드 순으로 실행한다." },
      { title: "아티팩트·이미지", desc: "빌드 결과를 업로드하거나 컨테이너 이미지를 레지스트리에 푸시한다." },
      { title: "배포", desc: "environment 보호 규칙(승인자)을 거쳐 운영에 배포한다." },
    ],
    flowNote: "클라우드 배포 자격 증명은 장기 키를 시크릿에 넣기보다 OIDC로 AWS·GCP 역할을 맡는 방식을 쓴다. permissions도 필요한 만큼만 연다.",
    concepts: [
      { term: "Workflow / Job / Step", desc: "워크플로는 .github/workflows/*.yml, 잡은 러너 하나에서 실행되는 단위, 스텝은 명령 또는 액션." },
      { term: "Action", desc: "재사용 가능한 스텝. uses: actions/checkout@v4처럼 쓴다." },
      { term: "Matrix", desc: "여러 버전·OS 조합으로 잡을 병렬 실행하는 전략." },
      { term: "Environment", desc: "배포 대상별 시크릿과 승인 규칙을 묶는 단위." },
    ],
    code: [
      {
        file: ".github/workflows/ci.yml",
        lang: "YAML",
        code: `name: CI
on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: "21"
          cache: gradle
      - run: ./gradlew test --no-daemon

  deploy:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production          # 승인 규칙 적용
    permissions:
      id-token: write                # OIDC
      contents: read
    steps:
      - uses: actions/checkout@v4
      - uses: aws-actions/configure-aws-credentials@v4
        with:
          role-to-assume: arn:aws:iam::123456789012:role/gha-deploy
          aws-region: ap-northeast-2
      - uses: aws-actions/amazon-ecr-login@v2
        id: ecr
      - run: |
          IMAGE=\${{ steps.ecr.outputs.registry }}/api:\${{ github.sha }}
          docker build -t $IMAGE .
          docker push $IMAGE`,
      },
    ],
    points: [
      "PR에서는 테스트·린트, main에서는 빌드·배포로 단계를 나눈다.",
      "의존성 캐시(setup-* 의 cache 옵션)로 빌드 시간을 크게 줄인다.",
      "permissions를 최소로 두고, 클라우드 인증은 OIDC로 한다.",
      "서드파티 액션은 신뢰할 수 있는 것만 쓰고, 가능하면 커밋 SHA로 고정한다.",
    ],
    qa: [
      { q: "pull_request_target은 언제 조심해야 하나요?", a: "pull_request_target은 포크 PR에서도 저장소 시크릿과 쓰기 권한으로 실행된다. 여기서 PR 코드를 체크아웃해 실행하면 외부인이 시크릿을 탈취할 수 있다. 라벨 붙이기 같은 메타데이터 작업에만 쓰고 PR 코드는 실행하지 않는다." },
      { q: "빌드가 너무 느려요.", a: "의존성·Docker 레이어 캐시를 켜고, 잡을 병렬로 나누고, 변경된 경로에만 워크플로가 돌도록 paths 필터를 쓴다. 그래도 느리면 더 큰 러너나 셀프 호스티드 러너를 고려한다." },
    ],
    related: ["배포 전략", "IAM", "Dockerfile 작성"],
  },

  "배포 전략": {
    summary: "배포 전략은 새 버전을 사용자에게 내보내는 방식이다. 서버를 차례로 교체하는 롤링, 새 환경을 통째로 준비해 한 번에 전환하는 블루-그린, 일부 트래픽에만 먼저 내보내는 카나리가 대표적이다. 다운타임, 롤백 속도, 비용, 위험의 균형으로 고른다.",
    level: "중급",
    tags: ["CI/CD", "배포", "운영"],
    updated: "2026-12-10",
    analogy: "식당 메뉴 교체와 같다. 롤링은 테이블마다 차례로 새 메뉴판으로 바꾸는 것, 블루-그린은 옆에 새 식당을 차려 두고 간판만 옮기는 것, 카나리는 단골 몇 명에게만 신메뉴를 먼저 내 보는 것이다.",
    why: "모든 서버를 한꺼번에 내리고 새 버전을 올리면 그동안 서비스가 멈추고, 버그가 있으면 모든 사용자가 동시에 피해를 본다. 무중단으로 배포하고, 문제가 생기면 빨리 되돌리고, 피해 범위를 좁히는 방법이 필요하다.",
    flow: [
      { title: "롤링", desc: "인스턴스를 N대씩 새 버전으로 교체한다. 추가 비용이 적지만 두 버전이 잠시 공존한다." },
      { title: "블루-그린", desc: "새 버전(그린)을 완전히 띄워 검증한 뒤 로드밸런서를 한 번에 전환한다. 롤백은 다시 블루로 돌리면 끝." },
      { title: "카나리", desc: "트래픽 1% → 10% → 50% → 100%로 늘리며 에러율·지연을 비교한다. 이상하면 즉시 0%로 되돌린다." },
      { title: "피처 플래그", desc: "코드는 배포하되 기능은 플래그로 꺼 두고, 사용자 일부에게만 켠다." },
    ],
    flowNote: "어떤 전략이든 DB 스키마 변경은 구버전·신버전이 동시에 동작할 수 있게(확장 → 이전 → 축소) 여러 번에 나눠 진행해야 롤백이 가능하다.",
    concepts: [
      { term: "롤링 업데이트", desc: "Kubernetes Deployment의 기본 방식. maxSurge, maxUnavailable로 속도를 조절." },
      { term: "블루-그린", desc: "두 개의 동일한 환경을 두고 트래픽을 통째로 전환." },
      { term: "카나리", desc: "일부 트래픽에만 새 버전을 노출해 위험을 검증." },
      { term: "Expand-Contract", desc: "컬럼 추가 → 양쪽 쓰기 → 읽기 전환 → 옛 컬럼 삭제 순으로 스키마를 안전하게 바꾸는 방법." },
    ],
    code: [
      {
        file: "deployment.yaml",
        lang: "YAML",
        code: `# Kubernetes 롤링 업데이트
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 6
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 2          # 최대 2대 추가로 띄움
      maxUnavailable: 0    # 가용 대수는 줄이지 않음
  template:
    spec:
      containers:
        - name: api
          image: registry/api:1.8.0
          readinessProbe:  # 준비된 Pod에만 트래픽
            httpGet: { path: /actuator/health/readiness, port: 8080 }`,
      },
      {
        file: "rollout.yaml",
        lang: "YAML",
        code: `# Argo Rollouts 카나리
apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: api
spec:
  strategy:
    canary:
      steps:
        - setWeight: 5
        - pause: { duration: 10m }
        - analysis:
            templates: [{ templateName: error-rate }]  # 에러율 기준 자동 판정
        - setWeight: 50
        - pause: { duration: 10m }
        - setWeight: 100`,
      },
    ],
    points: [
      "롤링은 단순하고 저렴하지만 두 버전이 공존하므로 API·DB 호환성을 지켜야 한다.",
      "블루-그린은 롤백이 가장 빠르지만 일시적으로 자원이 두 배 필요하다.",
      "카나리는 위험을 가장 작게 나누지만 지표 기반 판단 체계가 있어야 의미가 있다.",
      "readiness probe와 graceful shutdown이 없으면 어떤 전략이든 배포 중 에러가 난다.",
    ],
    qa: [
      { q: "DB 마이그레이션이 포함된 배포는 어떻게 하나요?", a: "컬럼 이름 변경 같은 파괴적 변경을 한 번에 하지 않는다. 새 컬럼 추가(구버전 무해) → 새 버전 배포(양쪽 쓰기) → 데이터 이전 → 읽기 전환 → 옛 컬럼 삭제로 여러 배포에 나눈다. 그래야 어느 단계에서든 이전 버전으로 롤백할 수 있다." },
      { q: "피처 플래그와 카나리는 어떻게 다른가요?", a: "카나리는 배포 단위(서버·Pod)로 버전을 나누고, 피처 플래그는 같은 버전 안에서 기능을 사용자 단위로 켜고 끈다. 피처 플래그는 배포와 출시를 분리해 롤백 없이 기능만 끌 수 있다." },
    ],
    related: ["GitHub Actions", "Pod와 Deployment", "ALB"],
  },

  Terraform: {
    summary: "Terraform은 클라우드 인프라를 HCL 코드로 선언하고 plan으로 변경 내용을 미리 본 뒤 apply로 적용하는 IaC(Infrastructure as Code) 도구다. 현재 상태를 state 파일에 저장해 코드와 실제 인프라의 차이를 계산한다. 오픈소스 포크로 OpenTofu도 있다.",
    level: "중급",
    tags: ["IaC", "Terraform", "AWS"],
    updated: "2026-12-10",
    analogy: "건물 설계도와 같다. 콘솔에서 손으로 만드는 것은 현장에서 즉흥적으로 벽을 쌓는 것이고, Terraform은 설계도를 고치면 시공사가 바뀐 부분만 정확히 공사하는 것이다. 설계도가 있으니 똑같은 건물을 또 지을 수도 있다.",
    why: "콘솔 클릭으로 만든 인프라는 누가 언제 무엇을 바꿨는지 알 수 없고, 스테이징과 운영 환경이 조금씩 달라진다. 장애로 리전을 옮기거나 새 환경을 만들 때 재현이 불가능하다. 코드로 관리하면 리뷰, 이력, 재현이 가능해진다.",
    flow: [
      { title: "작성", desc: "provider, resource, variable, output을 .tf 파일에 선언한다." },
      { title: "init", desc: "provider 플러그인과 모듈을 내려받고 원격 state 백엔드를 설정한다." },
      { title: "plan", desc: "코드·state·실제 리소스를 비교해 생성·변경·삭제될 내용을 보여 준다." },
      { title: "apply", desc: "승인한 plan대로 API를 호출해 인프라를 바꾸고 state를 갱신한다." },
      { title: "협업", desc: "PR에서 plan 결과를 리뷰하고, 머지 후 CI에서 apply한다." },
    ],
    flowNote: "state 파일에는 리소스 ID와 때로는 민감한 값이 들어간다. 로컬이 아니라 S3 같은 원격 백엔드에 암호화해 저장하고, 동시 apply를 막는 잠금을 켠다.",
    concepts: [
      { term: "Provider", desc: "AWS, GCP, Kubernetes 등 대상 API와 통신하는 플러그인." },
      { term: "State", desc: "Terraform이 관리하는 리소스와 실제 ID의 매핑 정보." },
      { term: "Module", desc: "재사용 가능한 리소스 묶음. VPC 모듈, RDS 모듈 등." },
      { term: "Drift", desc: "콘솔 수동 변경 등으로 코드와 실제 인프라가 달라진 상태." },
    ],
    code: [
      {
        file: "main.tf",
        lang: "Config",
        code: `terraform {
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 6.0" }
  }
  backend "s3" {
    bucket       = "ygnote-tfstate"
    key          = "prod/network.tfstate"
    region       = "ap-northeast-2"
    encrypt      = true
    use_lockfile = true      # S3 네이티브 잠금
  }
}

provider "aws" {
  region = "ap-northeast-2"
  default_tags { tags = { Project = "ygnote", Env = var.env } }
}

module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  name    = "\${var.env}-vpc"
  cidr    = "10.0.0.0/16"
  azs             = ["ap-northeast-2a", "ap-northeast-2c"]
  public_subnets  = ["10.0.0.0/24", "10.0.1.0/24"]
  private_subnets = ["10.0.10.0/24", "10.0.11.0/24"]
  enable_nat_gateway = true
}

variable "env" { type = string }
output "vpc_id" { value = module.vpc.vpc_id }`,
      },
      {
        file: "tf.sh",
        lang: "Shell",
        code: `terraform init
terraform fmt -check && terraform validate
terraform plan -var env=prod -out=tfplan   # 변경 사항 확인
terraform apply tfplan                      # plan 그대로 적용

# 콘솔에서 만든 기존 리소스를 코드로 가져오기
terraform import aws_s3_bucket.uploads ygnote-uploads`,
      },
    ],
    points: [
      "apply 전에 반드시 plan을 리뷰한다. 특히 destroy/replace 표시를 확인한다.",
      "state는 원격 백엔드 + 암호화 + 잠금으로 관리한다.",
      "환경(dev, prod)은 디렉터리나 워크스페이스로 분리하고, 공통 구성은 모듈로 재사용한다.",
      "콘솔 수동 변경은 drift를 만든다. 변경은 코드로만 한다는 팀 규칙이 필요하다.",
    ],
    qa: [
      { q: "plan에서 리소스가 replace된다고 나와요.", a: "이름, AZ, 엔진 버전처럼 변경 불가 속성을 바꾸면 삭제 후 재생성된다. DB라면 데이터가 사라질 수 있다. 꼭 필요한 변경인지 확인하고, lifecycle { prevent_destroy = true }로 중요한 리소스를 보호한다." },
      { q: "Terraform과 CloudFormation, CDK는 어떻게 다른가요?", a: "CloudFormation은 AWS 전용 선언형 템플릿, CDK는 TypeScript 등 프로그래밍 언어로 CloudFormation을 생성하는 도구다. Terraform은 여러 클라우드와 SaaS를 하나의 도구로 다룰 수 있다는 점이 강점이다." },
    ],
    related: ["VPC와 보안그룹", "GitHub Actions", "IAM"],
  },

  로깅: {
    summary: "로깅은 애플리케이션에서 무슨 일이 일어났는지 시간순 기록을 남기는 일이다. 운영 환경에서는 사람이 읽는 문장보다 JSON 같은 구조화 로그로 남기고, traceId를 넣어 요청 단위로 추적하며, ELK·Loki·CloudWatch 같은 중앙 저장소로 모아 검색한다.",
    level: "기초",
    tags: ["관측", "로깅", "운영"],
    updated: "2026-12-10",
    analogy: "비행기 블랙박스다. 평소에는 아무도 안 보지만, 사고가 나면 무엇이 언제 어떤 순서로 일어났는지 알려 주는 유일한 증거다. 그래서 필요한 정보는 빠짐없이, 쓸데없는 잡음은 적게 기록해야 한다.",
    why: "서버가 10대면 장애 원인을 찾으려고 서버마다 접속해 grep할 수는 없다. 로그 형식이 제각각이면 검색이 안 되고, 요청 하나가 여러 서비스를 거치면 로그를 이어 붙일 수 없다. 비밀번호나 개인정보가 로그에 남으면 보안 사고가 된다.",
    flow: [
      { title: "기록", desc: "SLF4J + Logback으로 레벨(ERROR, WARN, INFO, DEBUG)에 맞게 남긴다." },
      { title: "구조화", desc: "JSON 형식으로 timestamp, level, logger, message, traceId, userId 등을 필드로 남긴다." },
      { title: "수집", desc: "컨테이너 stdout을 Fluent Bit, Vector, OpenTelemetry Collector가 수집한다." },
      { title: "저장·검색", desc: "Elasticsearch/OpenSearch, Loki, CloudWatch Logs에 저장하고 필드로 검색한다." },
      { title: "알람", desc: "ERROR 급증, 특정 예외 메시지 패턴에 알람을 건다." },
    ],
    flowNote: "Spring Boot 3.4부터 logging.structured.format.console로 ECS, Logstash, GELF 형식의 구조화 로그를 별도 라이브러리 없이 출력할 수 있다.",
    concepts: [
      { term: "로그 레벨", desc: "ERROR(즉시 조치), WARN(주의), INFO(주요 흐름), DEBUG(개발용 상세)." },
      { term: "구조화 로그", desc: "키-값 필드로 남겨 기계가 파싱·검색하기 쉬운 로그." },
      { term: "MDC", desc: "Mapped Diagnostic Context. 스레드별로 traceId 같은 값을 로그에 자동으로 붙이는 기능." },
      { term: "마스킹", desc: "비밀번호, 카드번호, 주민번호 등 민감정보를 로그에 남기지 않거나 가리는 처리." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `logging:
  structured:
    format:
      console: ecs          # JSON(Elastic Common Schema) 출력
  level:
    root: INFO
    com.ygnote: INFO
    org.hibernate.SQL: WARN # 운영에서 SQL 로그는 끈다`,
      },
      {
        file: "OrderService.java",
        lang: "Spring Boot 3",
        code: `@Slf4j
@Service
public class OrderService {
    public void cancel(Long orderId, String reason) {
        // 좋은 예: 무엇을, 어떤 대상에, 왜
        log.info("주문 취소 orderId={} reason={}", orderId, reason);
        try {
            paymentClient.refund(orderId);
        } catch (PaymentException e) {
            // 예외 객체를 마지막 인자로 → 스택트레이스 포함
            log.error("환불 실패 orderId={}", orderId, e);
            throw e;
        }
    }
}

// 나쁜 예
// log.info("cancel: " + order);          문자열 연결, 엔티티 전체(개인정보) 출력
// log.error(e.getMessage());             스택트레이스 유실
// log.info("login pw={}", password);     민감정보`,
      },
    ],
    points: [
      "운영 로그는 JSON 구조화 로그로 남기고 중앙에서 검색한다.",
      "traceId를 모든 로그에 넣어 요청 하나의 흐름을 서비스 간에 이어 본다.",
      "예외는 메시지만이 아니라 예외 객체를 넘겨 스택트레이스를 남긴다.",
      "민감정보는 절대 남기지 않는다. 엔티티 toString 출력도 조심한다.",
    ],
    qa: [
      { q: "로그를 많이 남기면 성능에 영향이 있나요?", a: "있다. 디스크·네트워크 I/O와 문자열 생성 비용이 든다. 플레이스홀더({})를 써서 레벨이 꺼져 있으면 문자열을 만들지 않게 하고, 고빈도 경로의 INFO 로그는 줄이며, 필요하면 비동기 appender를 쓴다." },
      { q: "로그, 메트릭, 트레이스는 어떻게 다른가요?", a: "로그는 개별 사건의 상세 기록, 메트릭은 숫자로 집계된 추세(초당 요청 수, 에러율), 트레이스는 요청 하나가 여러 서비스를 거친 경로와 시간이다. 메트릭으로 이상을 감지하고, 트레이스로 위치를 좁히고, 로그로 원인을 확인한다." },
    ],
    related: ["메트릭", "분산 트레이싱", "systemd와 로그"],
  },

  메트릭: {
    summary: "메트릭은 시간에 따라 수집하는 숫자 지표다. 요청 수, 에러율, 응답 시간 분포, CPU, JVM 힙, DB 커넥션 사용량 등을 수집해 대시보드로 보고 알람을 건다. Spring Boot는 Micrometer로 지표를 만들고, Prometheus가 수집하고, Grafana로 시각화하는 조합이 일반적이다.",
    level: "중급",
    tags: ["관측", "메트릭", "Prometheus", "Grafana"],
    updated: "2026-12-10",
    analogy: "자동차 계기판이다. 속도, 연료, 엔진 온도를 숫자로 계속 보여 주고, 위험 수준이 되면 경고등을 켠다. 어디가 고장 났는지 정확히 알려 주지는 않지만, 무언가 이상하다는 것을 가장 빨리 알려 준다.",
    why: "사용자가 \"느려요\"라고 말하기 전에 알아야 한다. 로그만으로는 전체 추세를 보기 어렵다. 메트릭으로 평소 패턴을 알고 있어야 배포 후 p99 지연이 2배가 된 것, DB 커넥션 풀이 고갈되기 직전인 것을 감지할 수 있다.",
    flow: [
      { title: "계측", desc: "Micrometer가 HTTP, JVM, Hikari, 캐시 지표를 자동 수집하고, 비즈니스 지표는 직접 만든다." },
      { title: "노출", desc: "/actuator/prometheus 엔드포인트로 지표를 텍스트 형식으로 노출한다." },
      { title: "수집", desc: "Prometheus가 15초마다 스크랩해 시계열 DB에 저장한다." },
      { title: "시각화", desc: "Grafana 대시보드에서 PromQL로 그래프를 그린다." },
      { title: "알람", desc: "Alertmanager가 조건을 만족하면 Slack·PagerDuty로 알린다." },
    ],
    flowNote: "서비스 상태는 RED(Rate, Errors, Duration), 자원 상태는 USE(Utilization, Saturation, Errors) 관점으로 지표를 고르면 빠짐이 적다.",
    concepts: [
      { term: "Counter", desc: "증가만 하는 값. 요청 수, 에러 수. rate()로 초당 값을 구한다." },
      { term: "Gauge", desc: "오르내리는 현재 값. 활성 커넥션 수, 큐 길이." },
      { term: "Histogram / Timer", desc: "값의 분포. 응답 시간의 p50, p95, p99를 계산한다." },
      { term: "카디널리티", desc: "태그 값 조합의 수. userId 같은 값을 태그로 쓰면 시계열이 폭발한다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `management:
  endpoints:
    web:
      exposure:
        include: health, prometheus
  metrics:
    tags:
      application: order-api
    distribution:
      percentiles-histogram:
        http.server.requests: true   # p95, p99 계산용 히스토그램`,
      },
      {
        file: "OrderMetrics.java",
        lang: "Spring Boot 3",
        code: `@Component
public class OrderMetrics {
    private final Counter created;
    private final Timer paymentTimer;

    public OrderMetrics(MeterRegistry registry) {
        this.created = Counter.builder("orders.created")
            .description("생성된 주문 수")
            .register(registry);
        this.paymentTimer = Timer.builder("payment.duration")
            .publishPercentileHistogram()
            .register(registry);
    }

    public void onCreated() { created.increment(); }

    public <T> T timePayment(Supplier<T> call) {
        return paymentTimer.record(call);
    }
}`,
      },
      {
        file: "queries.promql",
        lang: "Text",
        code: `# 초당 요청 수
sum(rate(http_server_requests_seconds_count{application="order-api"}[5m]))

# 5xx 에러율
sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))
  / sum(rate(http_server_requests_seconds_count[5m]))

# p99 응답 시간
histogram_quantile(0.99,
  sum by (le) (rate(http_server_requests_seconds_bucket[5m])))

# Hikari 커넥션 대기 중인 스레드
hikaricp_connections_pending{pool="HikariPool-1"}`,
      },
    ],
    points: [
      "평균 응답 시간보다 p95, p99를 본다. 평균은 느린 사용자를 가린다.",
      "에러율·지연·처리량(RED)을 서비스마다 기본 대시보드로 만든다.",
      "태그에 userId, orderId처럼 값 종류가 무한한 것을 넣지 않는다.",
      "알람은 사용자 영향(에러율, 지연) 중심으로 걸고, 원인 지표는 대시보드로 본다.",
    ],
    qa: [
      { q: "알람이 너무 많이 와서 다들 무시해요.", a: "CPU 70% 같은 원인 지표 알람을 줄이고, SLO 기반(에러 예산 소진 속도) 알람으로 바꾼다. 조치가 필요 없는 알람은 삭제하고, 모든 알람에 대응 절차(런북) 링크를 붙인다." },
      { q: "Prometheus가 pull 방식인 이유는?", a: "수집 대상과 주기를 중앙에서 제어하고, 대상이 죽었는지(up=0)도 바로 알 수 있기 때문이다. 짧게 실행되는 배치 작업처럼 스크랩이 어려운 경우에는 Pushgateway나 OpenTelemetry로 push한다." },
    ],
    related: ["로깅", "분산 트레이싱", "장애 대응", "컨슈머 랙 모니터링"],
  },

  "분산 트레이싱": {
    summary: "분산 트레이싱은 요청 하나가 게이트웨이, 여러 마이크로서비스, DB, 메시지 큐를 거치는 전체 경로와 구간별 시간을 하나의 트레이스로 이어 보여 주는 기술이다. traceId와 spanId를 서비스 간에 헤더로 전파하며, 표준은 OpenTelemetry와 W3C Trace Context다.",
    level: "심화",
    tags: ["관측", "트레이싱", "OpenTelemetry", "MSA"],
    updated: "2026-12-10",
    analogy: "택배 배송 조회다. 송장번호(traceId) 하나로 집하 → 허브 → 지역 센터 → 배송 기사까지 각 구간(span)을 언제 지났고 얼마나 걸렸는지 한눈에 본다. 어느 구간에서 늦어졌는지 바로 알 수 있다.",
    why: "MSA에서 \"주문 API가 3초 걸린다\"는 것만으로는 원인을 알 수 없다. 주문 → 재고 → 결제 → 외부 PG 중 어디가 느린지, 같은 요청이 DB를 몇 번 호출했는지 보려면 서비스를 넘나드는 추적이 필요하다. 로그에 traceId를 함께 남기면 트레이스에서 로그로 바로 넘어갈 수 있다.",
    flow: [
      { title: "트레이스 시작", desc: "첫 서비스가 traceId를 만들고 루트 span을 시작한다." },
      { title: "전파", desc: "HTTP는 traceparent 헤더, Kafka는 메시지 헤더로 컨텍스트를 다음 서비스에 넘긴다." },
      { title: "자식 span", desc: "각 서비스와 DB 호출, 외부 API 호출이 부모 span 아래 자식 span을 만든다." },
      { title: "수집·샘플링", desc: "span을 OTLP로 Collector에 보내고, 샘플링 정책에 따라 일부만 저장한다." },
      { title: "분석", desc: "Jaeger, Tempo, Zipkin, X-Ray 등에서 타임라인(워터폴)으로 본다." },
    ],
    flowNote: "Spring Boot 3는 Micrometer Tracing으로 트레이싱을 지원하고, Spring Boot 4에서는 spring-boot-starter-opentelemetry로 OpenTelemetry 연동이 더 간단해졌다. RestClient, WebClient, KafkaTemplate 전파는 자동으로 계측된다.",
    concepts: [
      { term: "Trace", desc: "요청 하나의 전체 경로. traceId로 식별." },
      { term: "Span", desc: "트레이스 안의 작업 단위. 이름, 시작·종료 시간, 속성, 부모 spanId를 가진다." },
      { term: "Context Propagation", desc: "trace 컨텍스트를 프로세스 경계를 넘어 전달하는 것." },
      { term: "샘플링", desc: "모든 요청이 아닌 일부만 저장해 비용을 줄이는 정책. 에러·느린 요청을 우선 보존하는 tail 샘플링도 있다." },
    ],
    code: [
      {
        file: "build.gradle.kts",
        lang: "Config",
        code: `dependencies {
    implementation("org.springframework.boot:spring-boot-starter-actuator")
    implementation("io.micrometer:micrometer-tracing-bridge-otel")
    implementation("io.opentelemetry:opentelemetry-exporter-otlp")
}`,
      },
      {
        file: "application.yml",
        lang: "YAML",
        code: `management:
  tracing:
    sampling:
      probability: 0.1            # 10% 샘플링
  otlp:
    tracing:
      endpoint: http://otel-collector:4318/v1/traces

logging:
  pattern:
    correlation: "[%X{traceId:-},%X{spanId:-}] "   # 로그에 traceId 포함`,
      },
      {
        file: "PaymentClient.java",
        lang: "Spring Boot 3",
        code: `@Component
@RequiredArgsConstructor
public class PaymentClient {
    private final RestClient restClient;   // Builder로 만든 Bean → 자동 전파
    private final Tracer tracer;

    public PaymentResult approve(PaymentRequest req) {
        Span span = tracer.nextSpan().name("pg.approve").start();
        try (Tracer.SpanInScope ws = tracer.withSpan(span)) {
            span.tag("pg.provider", req.provider());
            return restClient.post().uri("/approve").body(req)
                .retrieve().body(PaymentResult.class);
        } catch (Exception e) {
            span.error(e);
            throw e;
        } finally {
            span.end();
        }
    }
}`,
      },
    ],
    points: [
      "로그에 traceId를 함께 남겨 트레이스와 로그를 연결한다.",
      "RestClient·WebClient·KafkaTemplate은 Spring이 만든 Builder로 생성해야 자동 전파된다.",
      "비동기 스레드로 넘길 때는 컨텍스트 전파(Context Propagation)를 설정해야 트레이스가 끊기지 않는다.",
      "운영에서는 샘플링으로 비용을 조절하고, 에러 요청은 놓치지 않도록 tail 샘플링을 고려한다.",
    ],
    qa: [
      { q: "트레이스가 서비스 사이에서 끊겨요.", a: "대부분 클라이언트를 new RestTemplate()처럼 직접 생성해 계측이 빠졌거나, @Async·CompletableFuture로 스레드를 바꾸면서 컨텍스트를 전달하지 않은 경우다. Spring 관리 Builder를 쓰고, ContextSnapshot이나 TaskDecorator로 컨텍스트를 넘긴다." },
      { q: "OpenTelemetry를 쓰는 이유는?", a: "벤더 중립 표준이라 계측 코드는 한 번만 작성하고 백엔드(Jaeger, Tempo, Datadog 등)는 Collector 설정만 바꿔 교체할 수 있다. 로그·메트릭·트레이스를 같은 방식으로 다룰 수 있다." },
    ],
    related: ["로깅", "메트릭", "MSA vs 모놀리식"],
  },

  "장애 대응": {
    summary: "장애 대응은 서비스 이상을 감지하고, 영향을 줄이고, 복구한 뒤, 재발을 막는 전 과정이다. 핵심은 원인 분석보다 복구를 먼저 하는 것(롤백, 트래픽 차단, 증설), 역할을 나눈 소통, 그리고 비난 없는 회고(Postmortem)다.",
    level: "중급",
    tags: ["운영", "장애 대응", "SRE"],
    updated: "2026-12-10",
    analogy: "화재 대응과 같다. 불이 나면 원인 조사보다 먼저 사람을 대피시키고(영향 최소화) 불을 끈다(복구). 지휘자가 한 명이고 역할이 나뉘어 있어야 혼란이 없다. 진화 후에야 원인을 조사하고 소방 설비를 보강한다.",
    why: "장애 중 여러 사람이 각자 서버에 들어가 설정을 바꾸면 상황이 더 나빠진다. 원인을 완벽히 찾을 때까지 복구를 미루면 피해 시간이 길어진다. 회고 없이 넘어가면 같은 장애가 반복된다. 정해진 절차가 있어야 압박 속에서도 침착하게 움직일 수 있다.",
    flow: [
      { title: "감지", desc: "알람, 사용자 문의, 대시보드로 이상을 인지하고 장애를 선언한다." },
      { title: "역할 지정", desc: "지휘자(IC), 커뮤니케이션 담당, 조사 담당을 정하고 장애 채널을 연다." },
      { title: "완화", desc: "최근 배포 롤백, 피처 플래그 끄기, 문제 트래픽 차단, 증설로 영향부터 줄인다." },
      { title: "복구 확인", desc: "에러율·지연 지표가 평소로 돌아왔는지 확인하고 상태 페이지를 갱신한다." },
      { title: "회고", desc: "타임라인, 영향, 근본 원인, 재발 방지 액션 아이템을 문서로 남긴다." },
    ],
    flowNote: "장애의 상당수는 배포·설정 변경 직후에 발생한다. \"최근에 무엇이 바뀌었나?\"가 가장 먼저 던질 질문이고, 롤백은 가장 빠른 완화 수단이다.",
    concepts: [
      { term: "MTTD / MTTR", desc: "장애 감지까지 걸린 평균 시간 / 복구까지 걸린 평균 시간." },
      { term: "Incident Commander", desc: "장애 중 의사결정과 조율을 맡는 한 사람. 직접 디버깅하지 않는다." },
      { term: "런북", desc: "알람별 확인 항목과 조치 절차를 정리한 문서." },
      { term: "Blameless Postmortem", desc: "개인 탓이 아니라 시스템과 프로세스의 개선점을 찾는 회고." },
    ],
    code: [
      {
        file: "runbook-db-connection.md",
        lang: "Text",
        code: `# 알람: HikariCP 커넥션 대기 증가 (pending > 10, 5분)

1. 영향 확인
   - API 에러율·p99 대시보드 확인, 상태 페이지 갱신 여부 판단
2. 최근 변경 확인
   - 최근 1시간 배포/설정 변경 → 있으면 롤백 우선
3. 원인 후보
   - DB 슬로우 쿼리:   SHOW PROCESSLIST; performance_schema 상위 쿼리
   - 락 대기:          information_schema.innodb_trx / data_lock_waits
   - 외부 API 지연으로 트랜잭션이 커넥션을 오래 점유
4. 완화
   - 문제 쿼리 KILL, 해당 기능 피처 플래그 OFF
   - 읽기 트래픽을 복제본으로 전환
5. 복구 확인 후 회고 문서 작성`,
      },
      {
        file: "postmortem-template.md",
        lang: "Text",
        code: `## 요약
2026-12-10 14:05~14:32 (27분) 주문 API 5xx 38%

## 영향
주문 실패 약 4,200건, 결제 중복 없음

## 타임라인
14:00 v1.8.0 배포 (쿠폰 조회 쿼리 변경)
14:05 에러율 알람 발생, 장애 선언
14:12 IC 지정, 최근 배포 롤백 결정
14:20 롤백 완료, 14:32 지표 정상화

## 근본 원인
인덱스를 타지 않는 쿼리로 커넥션 풀 고갈

## 재발 방지
- [ ] PR에 실행 계획 확인 체크리스트 추가 (담당: 백엔드)
- [ ] 커넥션 대기 알람 임계값 하향 (담당: SRE)
- [ ] 카나리 배포 도입 (담당: 플랫폼)`,
      },
    ],
    points: [
      "원인 분석보다 복구(완화)가 먼저다. 롤백을 주저하지 않는다.",
      "지휘자 한 명이 결정하고, 조치는 채널에 기록하며 한 번에 하나씩 한다.",
      "고객 소통(상태 페이지, 공지)은 별도 담당자가 주기적으로 한다.",
      "회고는 사람이 아니라 시스템을 고친다. 액션 아이템에는 담당자와 기한을 둔다.",
    ],
    qa: [
      { q: "면접에서 장애 경험을 물으면 어떻게 답하나요?", a: "상황(언제, 어떤 영향), 감지 방법, 완화 조치, 근본 원인, 재발 방지책 순서로 말한다. 특히 \"그래서 무엇을 바꿨는가\"(알람, 테스트, 배포 방식 개선)를 구체적으로 말하면 좋은 평가를 받는다." },
      { q: "롤백이 불가능한 경우는 어떻게 하나요?", a: "되돌릴 수 없는 DB 마이그레이션이 포함된 경우다. 그래서 스키마 변경은 하위 호환되게 나눠 배포한다. 이미 그런 상황이라면 핫픽스를 빠르게 배포하거나 피처 플래그로 문제 기능만 끄는 방식으로 완화한다." },
    ],
    related: ["메트릭", "로깅", "배포 전략", "부하 테스트"],
  },

  "부하 테스트": {
    summary: "부하 테스트는 실제와 비슷한 트래픽을 인위적으로 만들어 시스템이 얼마나 버티는지, 어디가 먼저 병목이 되는지 미리 확인하는 테스트다. k6, Gatling, nGrinder, JMeter 같은 도구로 시나리오를 만들고, 처리량·응답 시간·에러율과 함께 서버 자원 지표를 관찰한다.",
    level: "중급",
    tags: ["성능", "부하 테스트", "k6"],
    updated: "2026-12-10",
    analogy: "다리를 개통하기 전에 모래를 실은 트럭을 잔뜩 올려 보는 것이다. 몇 톤까지 버티는지, 어느 기둥이 먼저 흔들리는지 미리 알아 두면 실제 차량이 몰려도 당황하지 않는다.",
    why: "이벤트 오픈 당일에 처음으로 트래픽을 받아 보면 어디서 터질지 알 수 없다. 커넥션 풀, 스레드 풀, DB 락, 외부 API 한도 같은 병목은 부하를 줘야만 드러난다. 미리 측정해야 서버를 몇 대 준비할지, 무엇을 고칠지 근거를 갖고 결정할 수 있다.",
    flow: [
      { title: "목표 정의", desc: "\"초당 500 요청에서 p95 300ms 이하, 에러율 0.1% 이하\"처럼 수치로 정한다." },
      { title: "시나리오 작성", desc: "로그인 → 상품 조회 → 주문처럼 실제 사용자 흐름과 비율을 반영한다." },
      { title: "환경 준비", desc: "운영과 비슷한 사양·데이터량의 환경을 쓰고, 외부 연동은 목(mock)으로 대체한다." },
      { title: "단계적 실행", desc: "스모크 → 부하(목표치) → 스트레스(한계) → 소크(장시간) 순으로 실행한다." },
      { title: "분석·개선", desc: "처리량이 꺾이는 지점의 병목(CPU, DB, 풀)을 찾아 고치고 다시 측정한다." },
    ],
    flowNote: "부하 발생기 자체가 병목이 되지 않도록 발생기의 CPU·네트워크도 함께 확인한다. 운영 환경에 직접 부하를 줄 때는 반드시 사전 공지와 중단 기준을 정한다.",
    concepts: [
      { term: "VU", desc: "Virtual User. 동시에 시나리오를 실행하는 가상 사용자." },
      { term: "Throughput(TPS/RPS)", desc: "초당 처리한 요청 수." },
      { term: "스트레스 테스트", desc: "목표를 넘어 한계점과 장애 양상을 확인하는 테스트." },
      { term: "소크 테스트", desc: "수 시간 이상 부하를 유지해 메모리 누수, 커넥션 누수를 찾는 테스트." },
    ],
    code: [
      {
        file: "order-load.js",
        lang: "JavaScript",
        code: `import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  scenarios: {
    ramp: {
      executor: "ramping-arrival-rate",   // 초당 요청 수 기준
      startRate: 50,
      timeUnit: "1s",
      preAllocatedVUs: 200,
      stages: [
        { target: 500, duration: "3m" },  // 500 RPS까지 증가
        { target: 500, duration: "10m" }, // 유지
        { target: 0, duration: "1m" },
      ],
    },
  },
  thresholds: {
    http_req_duration: ["p(95)<300"],     // p95 300ms 미만
    http_req_failed: ["rate<0.001"],      // 에러율 0.1% 미만
  },
};

export default function () {
  const res = http.get(\`\${__ENV.BASE_URL}/api/products?page=1\`);
  check(res, { "status 200": (r) => r.status === 200 });
  sleep(1);
}`,
      },
      {
        file: "run.sh",
        lang: "Shell",
        code: `k6 run -e BASE_URL=https://staging.example.com order-load.js

# 결과를 Prometheus로 보내 Grafana에서 서버 지표와 함께 보기
k6 run -o experimental-prometheus-rw order-load.js`,
      },
    ],
    points: [
      "목표 수치(RPS, p95, 에러율)를 먼저 정해야 테스트 결과를 판단할 수 있다.",
      "평균이 아니라 p95·p99와 에러율을 본다.",
      "응답 지표만 보지 말고 같은 시간대의 CPU, GC, DB, 커넥션 풀 지표를 함께 본다.",
      "한 번에 하나씩 고치고 다시 측정한다. 여러 개를 동시에 바꾸면 무엇이 효과였는지 모른다.",
    ],
    qa: [
      { q: "로컬 PC에서 부하 테스트를 해도 되나요?", a: "스크립트 검증 정도는 괜찮지만, PC의 네트워크·CPU가 먼저 한계에 닿아 서버 성능을 제대로 측정할 수 없다. 테스트 대상과 같은 리전의 별도 머신이나 k6 Cloud 같은 분산 발생기를 쓴다." },
      { q: "처리량이 어느 순간부터 안 늘어나요.", a: "그 지점이 병목이다. 서버 CPU가 100%면 코드·GC, CPU가 여유로운데 응답이 느리면 DB·외부 API·락·커넥션 풀 대기를 의심한다. 스레드 덤프와 Hikari pending 지표가 원인 파악에 도움이 된다." },
    ],
    related: ["메트릭", "장애 대응", "수평 확장"],
  },
};
