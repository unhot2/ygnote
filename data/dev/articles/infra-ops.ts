import type { Article } from "../types";

/** Infra 탭: CI/CD와 운영 */
export const INFRA_OPS_ARTICLES: Record<string, Article> = {
  "GitHub Actions": {
    summary: "GitHub에 코드를 올리거나 합칠 때마다 테스트, 빌드, 서버 배포 같은 반복 작업을 대신 실행해 주는 자동화 도구입니다. 설정 파일 하나만 저장소에 넣어 두면, 사람이 매번 명령어를 치지 않아도 정해진 순서대로 알아서 돌아갑니다.",
    level: "기초",
    tags: ["CI/CD", "GitHub Actions", "자동화"],
    updated: "2026-12-10",
    analogy: "세차장의 자동 레일과 같습니다. 차(코드)를 입구에 올려놓기만 하면, 거품 세척(테스트) → 헹굼(빌드) → 건조(배포 준비) → 출고(서버 반영)까지 정해진 코스를 자동으로 통과합니다. 중간에 창문이 열려 있는 등 문제가 발견되면 레일이 바로 멈추고 운전자에게 알려 줍니다.",
    why: "개발자가 자기 컴퓨터에서 직접 빌드하고 서버에 파일을 올리면 '내 컴퓨터에선 잘 됐는데 서버에선 안 되네?' 같은 문제가 자주 생깁니다. 바쁠 때는 테스트를 깜빡하고 버그가 있는 코드를 그대로 배포해 서비스가 멈추기도 합니다. GitHub에 코드를 올릴 때마다 똑같은 가상 컴퓨터에서 자동으로 테스트하고 배포하게 만들면 실수를 크게 줄일 수 있습니다.",
    flow: [
      { title: "실행 조건 감지(트리거)", desc: "코드 올리기(push), 합치기 요청(PR, Pull Request), 정해진 시간(예약 실행) 같은 신호가 오면 작업이 시작됩니다." },
      { title: "가상 컴퓨터 빌리기", desc: "GitHub가 제공하는 깨끗한 임시 컴퓨터(러너, 예: 리눅스 서버)를 하나 배정받습니다." },
      { title: "차례대로 실행", desc: "코드를 내려받고(checkout), 자바 같은 실행 도구를 깐 뒤 테스트와 빌드를 순서대로 실행합니다." },
      { title: "결과물 포장", desc: "완성된 실행 파일이나 도커 이미지(프로그램을 실행 환경째로 묶은 상자)를 만들어 보관함에 올립니다." },
      { title: "운영 서버 배포", desc: "담당자 승인 같은 안전 장치를 통과하면 실제 서비스 서버에 새 버전을 반영합니다." },
    ],
    flowNote: "배포할 때 클라우드 비밀번호(고정 키)를 저장소에 그대로 적어 두면 유출 위험이 큽니다. 대신 그때그때 임시 출입증을 발급받는 방식(OIDC, 일회성 인증)을 쓰고, 권한(permissions)도 꼭 필요한 것만 열어 두는 것이 안전합니다.",
    concepts: [
      { term: "Workflow / Job / Step", desc: "Workflow(워크플로)는 '.github/workflows' 폴더에 적는 전체 자동화 설계도, Job(잡)은 가상 컴퓨터 한 대가 맡는 큰 덩어리, Step(스텝)은 그 안에서 한 줄씩 실행하는 세부 단계입니다." },
      { term: "Action (액션)", desc: "남들이 미리 만들어 둔 자동화 부품입니다. 'actions/checkout@v4'처럼 불러와 코드 내려받기 같은 흔한 작업을 한 줄로 끝낼 수 있습니다." },
      { term: "Matrix (매트릭스)", desc: "자바 17과 21, 윈도우와 리눅스처럼 여러 환경 조합을 표처럼 묶어 한꺼번에 동시에 테스트할 때 쓰는 기능입니다." },
      { term: "Environment (배포 환경)", desc: "테스트 서버, 실제 운영 서버처럼 배포 대상을 나누고, 운영 서버 배포 전에는 팀원 승인을 받도록 잠금장치를 거는 설정입니다." },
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
      "코드를 합치기 전(PR)에는 검사·테스트만 돌리고, 최종 합쳐진 뒤(main 브랜치)에 실제 배포가 돌아가도록 단계를 나누세요.",
      "매번 라이브러리를 처음부터 다시 내려받으면 느리므로, 이전 기록을 재사용하는 캐시(cache) 옵션을 꼭 켜세요.",
      "자동화 작업에 주는 권한(permissions)은 최소한으로 줄이고, 클라우드 접속은 고정 비밀번호 대신 임시 인증(OIDC)을 쓰는 편이 안전합니다.",
      "다른 사람이 만든 액션은 검증된 공식 액션 위주로 골라 쓰고, 가능하면 버전 번호 대신 특정 시점의 고유 주소(커밋 SHA)로 고정해 두세요.",
    ],
    qa: [
      { q: "pull_request_target 설정은 왜 조심해야 하나요?", a: "외부인이 내 저장소에 코드 수정 요청(포크 PR)을 보냈을 때, 일반 설정은 비밀 키를 숨긴 채 테스트합니다. 하지만 pull_request_target은 저장소 비밀 키와 수정 권한을 쥔 상태로 돌아가기 때문에, 외부인이 보낸 코드를 그대로 실행하면 비밀 키가 밖으로 빠져나갈 수 있습니다. 그래서 라벨 붙이기 같은 가벼운 작업에만 쓰고, 외부 코드는 절대 실행하지 말아야 합니다." },
      { q: "자동화 실행 시간이 너무 오래 걸려요. 어떻게 줄이나요?", a: "첫째, 라이브러리나 도커(컨테이너) 중간 결과물을 저장해 두는 캐시를 켜면 다운로드 시간이 크게 줄어듭니다. 둘째, 테스트와 코드 검사를 한 줄로 세우지 말고 동시에(병렬로) 실행하세요. 셋째, 문서(README)만 고쳤는데 서버 테스트까지 돌지 않도록 변경된 폴더를 확인하는 조건(paths)을 걸어 두면 불필요한 실행을 막을 수 있습니다." },
    ],
    related: ["배포 전략", "IAM", "Dockerfile 작성"],
  },

  "배포 전략": {
    summary: "새로 만든 프로그램 버전을 사용자들에게 서비스 끊김 없이 안전하게 내보내는 방법들입니다. 서버를 하나씩 바꾸기(롤링), 새 서버 묶음을 통째로 띄워 한 번에 갈아타기(블루-그린), 일부 사용자에게만 먼저 써 보게 하기(카나리) 중에서 서비스 상황에 맞게 고릅니다.",
    level: "중급",
    tags: ["CI/CD", "배포", "운영"],
    updated: "2026-12-10",
    analogy: "장사 중인 식당의 메뉴 개편과 같습니다. 롤링은 손님 테이블마다 차례로 새 메뉴판으로 바꾸는 것, 블루-그린은 바로 옆 가게에 새 인테리어와 주방을 똑같이 차려 두고 간판만 한 번에 옮겨 다는 것, 카나리는 단골손님 몇 분에게만 신메뉴를 먼저 내 보고 반응이 좋으면 전체에 파는 것입니다.",
    why: "모든 서버를 한꺼번에 끄고 새 버전을 올리면 그동안 사이트가 먹통이 됩니다. 또 새 버전에 치명적인 버그가 숨어 있으면 모든 사용자가 동시에 오류를 겪게 됩니다. 서비스를 멈추지 않고 새 버전을 올리면서도, 문제가 생겼을 때 피해 범위를 줄이고 순식간에 이전 버전으로 되돌릴(롤백) 방법이 필요합니다.",
    flow: [
      { title: "롤링(Rolling)", desc: "실행 중인 서버를 한두 대씩 차례대로 새 버전으로 바꿔 줍니다. 서버를 두 배로 띄울 필요가 없어 비용이 적게 들지만, 교체 중에는 옛날 버전과 새 버전이 잠시 함께 돌아갑니다." },
      { title: "블루-그린(Blue-Green)", desc: "기존 서버(블루)를 그대로 둔 채 새 버전 서버(그린)를 똑같은 수만큼 새로 띄워 테스트합니다. 문제가 없으면 입구 안내기(로드밸런서)의 방향만 그린으로 한 번에 돌립니다. 문제가 나면 방향만 다시 블루로 돌리면 즉시 복구됩니다." },
      { title: "카나리(Canary)", desc: "새 버전에 전체 사용자의 1% → 10% → 50%처럼 조금씩만 연결해 보면서 에러율과 속도를 지켜봅니다. 이상이 보이면 즉시 0%로 돌려 피해를 최소화합니다." },
      { title: "피처 플래그(기능 스위치)", desc: "새 코드는 미리 서버에 올려 두되, 기능만 스위치로 꺼 둡니다. 나중에 관리자 화면에서 특정 사용자나 비율에만 스위치를 켜서 기능을 공개합니다." },
    ],
    flowNote: "어떤 배포 방식을 쓰든 데이터베이스(DB) 구조를 바꿀 때는 조심해야 합니다. 옛날 버전 서버와 새 버전 서버가 동시에 같은 DB를 바라볼 수 있으므로, DB 변경은 '새 칸 추가 → 양쪽 다 기록 → 새 칸만 읽기 → 옛 칸 삭제'처럼 여러 번에 걸쳐 천천히 진행해야 언제든 이전 버전으로 되돌릴 수 있습니다.",
    concepts: [
      { term: "롤링 업데이트", desc: "쿠버네티스(컨테이너 관리 도구)의 기본 배포 방식입니다. 동시에 몇 대를 더 띄울지(maxSurge), 몇 대까지 비어도 되는지(maxUnavailable)로 교체 속도를 조절합니다." },
      { term: "블루-그린", desc: "똑같은 서버 환경을 두 세트 준비해 두고, 손님을 받는 입구 방향만 한 번에 바꾸는 방식입니다." },
      { term: "카나리", desc: "옛날 광부들이 유독가스를 감지하려고 카나리아 새를 먼저 데려간 데서 유래한 말로, 소수 트래픽에 새 버전을 먼저 시험해 보는 방식입니다." },
      { term: "확장-축소(Expand-Contract)", desc: "기존 컬럼을 바로 지우거나 이름을 바꾸지 않고, 새 컬럼을 추가해 옛 버전과 새 버전이 함께 작동하게 만든 뒤 나중에 옛 컬럼을 지우는 안전한 DB 변경 순서입니다." },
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
      "롤링은 추가 서버 비용이 거의 들지 않지만, 교체 도중 옛 버전과 새 버전이 섞여 일하므로 API 요청 형식과 DB가 서로 호환되게 짜야 합니다.",
      "블루-그린은 문제가 생겼을 때 이전 버전으로 되돌리는 속도가 가장 빠르지만, 배포하는 동안 서버 자원이 두 배로 필요합니다.",
      "카나리는 장애 위험을 가장 잘게 쪼개 주지만, 에러율이나 응답 속도를 실시간으로 감시하는 대시보드와 자동 판단 기준이 갖춰져 있어야 제 역할을 합니다.",
      "새 서버가 아직 준비되지 않았는데 트래픽을 보내거나(readiness probe 누락), 처리 중이던 요청을 끊고 꺼 버리면(graceful shutdown 누락) 어떤 배포 전략을 써도 배포 도중 에러가 발생합니다.",
    ],
    qa: [
      { q: "DB 테이블 구조(스키마)까지 바뀌는 배포는 어떻게 해야 안전한가요?", a: "기존 컬럼 이름을 한 번에 바꾸거나 지우면 아직 살아 있는 옛날 버전 서버가 바로 에러를 냅니다. 대신 ① 새 컬럼을 먼저 추가하고 ② 새 버전 서버가 옛 컬럼과 새 컬럼 둘 다에 값을 쓰게 한 뒤 ③ 옛 데이터를 옮기고 ④ 읽기를 새 컬럼으로 바꾸고 ⑤ 마지막에 옛 컬럼을 지우는 식으로 여러 번 나누어 배포해야 언제든 안전하게 되돌릴 수 있습니다." },
      { q: "피처 플래그(기능 스위치)와 카나리는 뭐가 다른가요?", a: "카나리는 '서버(인스턴스) 단위'로 트래픽을 나누어 새 프로그램 자체를 시험하는 방법이고, 피처 플래그는 이미 배포된 같은 프로그램 안에서 '사용자나 조건 단위'로 특정 기능만 켜고 끄는 방법입니다. 피처 플래그를 쓰면 코드를 다시 배포하거나 되돌리지 않고도 문제 기능만 스위치 내리듯 끌 수 있습니다." },
    ],
    related: ["GitHub Actions", "Pod와 Deployment", "ALB"],
  },

  Terraform: {
    summary: "클라우드 서버, 네트워크, 데이터베이스 같은 인프라 자원을 웹사이트에서 마우스로 클릭해 만드는 대신, 코드(설정 파일)로 적어서 자동으로 만들고 관리하는 도구입니다. 적용하기 전에 무엇이 바뀌고 지워지는지 미리 보여 주기 때문에 실수로 서버를 날리는 사고를 막아 줍니다.",
    level: "중급",
    tags: ["IaC", "Terraform", "AWS"],
    updated: "2026-12-10",
    analogy: "집을 짓는 설계도와 같습니다. 클라우드 화면에서 마우스로 클릭해 서버를 만드는 것은 현장에서 벽을 즉흥적으로 쌓는 것과 같아서 나중에 어떻게 지었는지 기억하기 어렵습니다. 반면 Terraform은 설계도 파일에 방 크기와 콘센트 위치를 적어 두는 방식이라, 설계도를 고치면 시공사가 바뀐 부분만 정확히 고쳐 주고, 똑같은 집을 다른 동네에 그대로 복제할 수도 있습니다.",
    why: "클라우드 관리자 화면에서 손으로 클릭해 서버를 만들다 보면 누가 언제 어떤 설정을 바꿨는지 기록이 남지 않습니다. 연습용 서버와 실제 운영 서버의 설정이 조금씩 달라져 '연습 서버에선 됐는데 운영에서 터지는' 일도 생깁니다. 인프라를 코드로 관리하면 변경 이력을 Git에 남기고 팀원이 리뷰한 뒤, 똑같은 환경을 몇 번이고 정확히 다시 만들 수 있습니다.",
    flow: [
      { title: "설계도 작성", desc: "'.tf' 확장자 파일에 어떤 클라우드(AWS 등)에 어떤 서버·네트워크를 몇 개 만들지 글로 적어 둡니다." },
      { title: "준비하기(init)", desc: "클라우드와 대화하는 데 필요한 플러그인을 내려받고, 현재 상태를 기록할 공용 저장소(원격 state)를 연결합니다." },
      { title: "미리보기(plan)", desc: "내가 고친 설계도와 실제 클라우드 상태를 비교해 '무엇이 새로 생기고, 바뀌고, 지워지는지' 미리 화면에 띄워 줍니다." },
      { title: "실제 반영(apply)", desc: "미리보기 결과를 확인하고 승인하면, 실제로 클라우드에 명령을 보내 인프라를 만들고 현재 상태 기록(state)을 업데이트합니다." },
      { title: "팀 협업", desc: "코드 수정 요청(PR)에서 'plan 미리보기' 결과를 팀원끼리 함께 검토하고, 승인되면 자동화 도구(CI)가 실제 반영까지 처리합니다." },
    ],
    flowNote: "Terraform은 현재 어떤 인프라가 만들어져 있는지 'state(상태)' 파일에 적어 기억합니다. 이 파일에 중요한 주소나 민감한 값이 들어갈 수 있고, 두 사람이 동시에 실행하면 꼬일 수 있으므로 내 컴퓨터가 아니라 S3 같은 공용 클라우드 저장소에 암호화해 두고 '동시 작업 잠금'을 켜서 관리해야 합니다.",
    concepts: [
      { term: "Provider (프로바이더)", desc: "AWS, 구글 클라우드(GCP), 쿠버네티스 같은 외부 서비스와 Terraform을 연결해 주는 번역기(플러그인)입니다." },
      { term: "State (상태 파일)", desc: "내가 작성한 코드와 실제 클라우드에 만들어진 서버를 1:1로 짝지어 기억해 두는 장부입니다." },
      { term: "Module (모듈)", desc: "자주 쓰는 인프라 묶음(예: 네트워크 + 서브넷 세트)을 하나의 부품처럼 포장해 재사용할 수 있게 만든 단위입니다." },
      { term: "Drift (드리프트)", desc: "누군가 코드가 아니라 클라우드 웹 화면에서 직접 손으로 설정을 바꿔 버려, 설계도(코드)와 실제 서버 상태가 어긋난 상태입니다." },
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
      "실제 적용(apply) 전에는 반드시 미리보기(plan)를 꼼꼼히 읽어 보세요. 특히 기존 것을 부수고 새로 만든다는 표시(destroy / replace)가 떴는지 꼭 확인해야 합니다.",
      "현재 상태 장부(state) 파일은 개인 컴퓨터에 두지 말고 원격 저장소에 암호화해 보관하고, 두 명이 동시에 고치지 못하도록 잠금(lock) 기능을 켜세요.",
      "개발용(dev)과 실제 서비스용(prod) 환경은 폴더나 작업 공간을 분리해 두고, 공통으로 쓰는 구조는 모듈로 묶어 재사용하세요.",
      "웹 화면에서 마우스로 급하게 설정을 바꾸면 코드와 실제가 어긋나(drift) 나중에 큰 사고가 납니다. 모든 인프라 변경은 코드로만 한다는 팀 규칙을 정하세요.",
    ],
    qa: [
      { q: "plan을 돌렸는데 리소스가 'replace(교체)'된다고 뜹니다. 위험한가요?", a: "네, 아주 조심해야 합니다. 서버 이름이나 설치 구역(AZ), 데이터베이스 엔진 버전처럼 한 번 만들면 못 바꾸는 속성을 고치면 Terraform이 기존 것을 삭제하고 새로 만듭니다. 만약 그게 데이터베이스라면 안에 있던 데이터가 통째로 날아갈 수 있습니다. 정말 교체해도 되는지 확인하고, 중요한 자원은 실수로 삭제되지 않게 보호 옵션(prevent_destroy = true)을 걸어 두세요." },
      { q: "Terraform과 AWS CloudFormation, CDK는 어떻게 다른가요?", a: "CloudFormation과 CDK는 AWS 전용 도구인 반면, Terraform은 AWS뿐 아니라 구글 클라우드(GCP), 클라우드플레어, GitHub 설정까지 여러 서비스를 하나의 문법으로 함께 다룰 수 있습니다. 또한 선언형 설정 파일에 익숙하다면 Terraform이 배우기 쉽고, TypeScript나 Java 같은 익숙한 프로그래밍 언어로 짜고 싶을 때는 CDK를 많이 고릅니다." },
    ],
    related: ["VPC와 보안그룹", "GitHub Actions", "IAM"],
  },

  로깅: {
    summary: "프로그램이 돌아가면서 무슨 일이 일어났는지 시간 순서대로 일기처럼 기록을 남기는 일입니다. 실제 서비스에서는 사람이 눈으로 읽기 좋은 문장 대신 검색하기 쉬운 JSON(키-값 쌍) 형식으로 남기고, 여러 서버의 기록을 한곳에 모아 에러 원인을 빠르게 찾아냅니다.",
    level: "기초",
    tags: ["관측", "로깅", "운영"],
    updated: "2026-12-10",
    analogy: "비행기 블랙박스입니다. 평소에 문제없이 날아갈 때는 아무도 열어 보지 않지만, 사고가 나면 언제, 어떤 순서로, 무엇이 고장 났는지 알려 주는 유일한 증거가 됩니다. 그래서 꼭 필요한 단서는 빠짐없이 남기되, 쓸데없는 잡담은 줄여야 진짜 단서를 빨리 찾을 수 있습니다.",
    why: "서버가 10대 이상으로 늘어나면 장애가 났을 때 서버마다 일일이 접속해서 로그 파일을 뒤질 수 없습니다. 기록 형식이 들쭉날쭉하면 '특정 주문 번호의 에러만 찾아줘' 같은 검색도 안 됩니다. 반대로 비밀번호나 주민등록번호 같은 민감한 개인정보를 로그에 그대로 남기면 심각한 보안 사고로 이어집니다.",
    flow: [
      { title: "등급 나누어 기록", desc: "프로그램 코드에서 상황의 심각도에 따라 ERROR(심각한 오류), WARN(주의), INFO(주요 흐름), DEBUG(개발용 상세 기록) 등급으로 로그를 남깁니다." },
      { title: "표준 틀로 정리(구조화)", desc: "시간, 등급, 메시지, 요청 추적 번호(traceId), 사용자 번호 등을 JSON 같은 정해진 칸(필드)에 담아 출력합니다." },
      { title: "중앙으로 모으기", desc: "각 서버나 컨테이너가 뱉어 내는 로그를 수집기(Fluent Bit, Vector 등)가 주워 담아 중앙 창고로 보냅니다." },
      { title: "검색하고 분석하기", desc: "로그 저장소(Elasticsearch, Loki, CloudWatch 등)에 쌓인 기록을 웹 화면에서 조건별로 빠르게 검색합니다." },
      { title: "자동 알림 받기", desc: "갑자기 ERROR 로그가 급증하거나 특정 치명적 에러 문구가 잡히면 슬랙 등으로 알림을 보냅니다." },
    ],
    flowNote: "Spring Boot 3.4 버전부터는 별도의 복잡한 추가 라이브러리 없이 설정 파일(application.yml)에 몇 줄만 적으면 표준 JSON 구조화 로그를 바로 출력할 수 있어 훨씬 편리해졌습니다.",
    concepts: [
      { term: "로그 레벨(등급)", desc: "기록의 중요도입니다. ERROR(당장 고쳐야 할 오류), WARN(당장은 돌아가지만 주의 필요), INFO(주문 완료 같은 주요 사건), DEBUG(개발할 때만 보는 자세한 값)로 나뉩니다." },
      { term: "구조화 로그", desc: "'주문이 실패했습니다' 같은 줄글 대신 '{\"event\":\"order_fail\", \"orderId\":123}'처럼 이름표(키)와 값을 짝지어 컴퓨터가 바로 검색·통계 낼 수 있게 만든 로그입니다." },
      { term: "MDC (요청별 메모장)", desc: "요청 하나를 처리하는 동안 스레드(작업 흐름)에 요청 번호(traceId)를 붙여 두어, 그 요청이 남기는 모든 로그에 자동으로 번호가 찍히게 해 주는 기능입니다." },
      { term: "마스킹(가리기)", desc: "비밀번호, 카드 번호, 연락처 같은 민감한 정보가 로그에 찍히지 않도록 빼거나 '****'로 가리는 처리입니다." },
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
      "실제 운영 환경에서는 줄글 대신 JSON 같은 구조화 로그를 쓰고, 한곳에 모아 검색할 수 있게 만드세요.",
      "모든 로그에 요청 번호(traceId)를 함께 찍어 두면, 사용자 한 명의 요청이 어디서부터 잘못됐는지 한 번에 엮어 볼 수 있습니다.",
      "에러 로그를 남길 때는 에러 문구(e.getMessage())만 적지 말고 예외 객체 자체를 넘겨야 몇 번째 줄에서 터졌는지(스택트레이스) 알 수 있습니다.",
      "비밀번호, 토큰, 개인정보는 절대 로그에 남기지 마세요. 객체 전체를 문자열로 찍다 보면 안의 개인정보가 통째로 노출될 수 있으니 주의해야 합니다.",
    ],
    qa: [
      { q: "로그를 너무 많이 남기면 서버가 느려지나요?", a: "네, 느려질 수 있습니다. 파일에 쓰거나 네트워크로 보내는 데 시간이 걸리고 문자열을 만드는 데 메모리도 쓰기 때문입니다. 문자열을 '+'로 직접 이어 붙이지 말고 '{}' 빈칸 채우기 방식을 쓰면 해당 등급이 꺼져 있을 때 불필요한 작업을 건너뜁니다. 또 자주 호출되는 API에는 불필요한 INFO 로그를 줄이는 게 좋습니다." },
      { q: "로그, 메트릭, 트레이스 세 가지는 어떻게 다른가요?", a: "로그는 '14시 05분에 123번 주문 결제가 잔액 부족으로 실패했다'는 사건 일기장입니다. 메트릭은 '1초에 요청 500건, 에러율 2%'처럼 숫자로 세어 둔 계기판이고, 트레이스는 '요청 하나가 게이트웨이 → 주문 서버 → 결제 서버를 거치며 각각 몇 초 걸렸는지' 그려 주는 이동 경로표입니다. 보통 계기판(메트릭)으로 이상을 눈치채고, 경로표(트레이스)로 느린 구간을 좁힌 뒤, 일기장(로그)으로 정확한 원인을 읽습니다." },
    ],
    related: ["메트릭", "분산 트레이싱", "systemd와 로그"],
  },

  메트릭: {
    summary: "서버와 서비스 상태를 시간에 따라 숫자로 재어 둔 건강 지표입니다. '1초에 요청이 몇 건 들어오는지', '에러가 몇 퍼센트인지', 'CPU나 DB 연결 통로가 얼마나 찼는지'를 숫자로 모아 그래프로 보고, 위험 기준을 넘으면 알림을 보냅니다.",
    level: "중급",
    tags: ["관측", "메트릭", "Prometheus", "Grafana"],
    updated: "2026-12-10",
    analogy: "자동차 계기판과 같습니다. 속도계, 남은 연료, 엔진 온도를 숫자로 계속 보여 주다가 엔진 온도가 너무 올라가면 빨간 경고등을 켜 줍니다. 엔진 안의 어떤 나사가 풀렸는지(정확한 코드 원인)까지 알려 주지는 못해도, 지금 차에 이상이 생겼다는 사실을 가장 먼저 눈치채게 해 줍니다.",
    why: "사용자가 고객센터에 '사이트가 너무 느려요'라고 항의하기 전에 우리가 먼저 알아차려야 합니다. 일기장(로그)만으로는 전체적인 흐름이나 속도 변화를 한눈에 보기 어렵습니다. 평소에 숫자로 된 기준을 모아 두어야 '방금 배포하고 나서 응답 속도가 갑자기 2배 느려졌네', 'DB 연결이 곧 꽉 차겠네' 같은 위험을 미리 막을 수 있습니다.",
    flow: [
      { title: "숫자 재기(계측)", desc: "Micrometer 같은 도구가 요청 수, 메모리 사용량, DB 연결 수 같은 기본 숫자를 자동으로 재고, '주문 완료 수' 같은 서비스 숫자도 추가로 잽니다." },
      { title: "창구 열기(노출)", desc: "서버가 '/actuator/prometheus' 같은 전용 주소로 측정한 숫자 목록을 공개합니다." },
      { title: "정기적으로 걷어 가기(수집)", desc: "Prometheus(프로메테우스)라는 수집 서버가 15초마다 각 서버 창구에 들러 숫자들을 긁어 와 시계열 데이터베이스에 저장합니다." },
      { title: "그래프로 그리기(시각화)", desc: "Grafana(그라파나) 화면에서 수집된 숫자를 꺾은선 그래프나 계기판 모양의 대시보드로 보기 좋게 띄워 둡니다." },
      { title: "위험 알림(알람)", desc: "5분 동안 에러율이 5%를 넘는 등 정해 둔 위험 조건에 걸리면 슬랙이나 문자, 전화로 담당자를 깨웁니다." },
    ],
    flowNote: "무슨 숫자를 봐야 할지 막막하다면 서비스 관점의 RED(요청 수 Rate, 에러 Errors, 걸린 시간 Duration)와 서버 자원 관점의 USE(사용률 Utilization, 대기 줄 Saturation, 에러 Errors) 두 가지 틀을 기준으로 고르면 핵심을 놓치지 않습니다.",
    concepts: [
      { term: "Counter (카운터)", desc: "줄어들지 않고 계속 올라가기만 하는 누적 숫자입니다. 누적 요청 수나 누적 에러 수에 쓰며, 보통 '1초당 몇 건 증가했는지(rate)'로 계산해 봅니다." },
      { term: "Gauge (게이지)", desc: "올라갔다 내려갔다 하는 현재 상태 숫자입니다. 현재 접속자 수, 사용 중인 DB 연결 수, 대기열 길이 같은 값에 씁니다." },
      { term: "Histogram / Timer", desc: "값들이 어느 구간에 얼마나 몰려 있는지 분포를 재는 지표입니다. 응답 시간에서 하위 50%(p50), 95%(p95), 99%(p99) 속도를 계산할 때 꼭 필요합니다." },
      { term: "카디널리티 (태그 가짓수)", desc: "지표에 붙이는 꼬리표(태그) 값의 종류 수입니다. 예를 들어 태그에 userId(회원 번호)를 넣으면 회원 수만큼 그래프 데이터가 수백만 개로 폭발해 수집 서버가 뻗을 수 있습니다." },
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
      "응답 속도를 볼 때는 '평균'에 속지 말고 p95(상위 95% 이내 속도), p99(가장 느린 1% 경계)를 보세요. 대부분 빨라도 100명 중 5명이 10초씩 기다리고 있으면 평균은 괜찮게 보일 수 있습니다.",
      "서비스마다 기본 대시보드에 초당 요청 수, 에러율, 응답 시간(RED) 세 가지는 꼭 띄워 두세요.",
      "지표 태그에는 주문 번호(orderId)나 회원 번호(userId)처럼 값이 끝없이 늘어나는 정보를 절대 넣지 마세요.",
      "알람은 'CPU가 70% 넘었다' 같은 시스템 내부 수치보다 '사용자가 보는 에러가 급증했다'처럼 실제 사용자 피해와 가까운 지표에 거는 것이 좋습니다.",
    ],
    qa: [
      { q: "알람이 너무 자주 울려서 팀원들이 다들 무시하게 됐어요.", a: "당장 손댈 필요 없는 원인 지표 알람(예: 일시적인 CPU 상승)이 많기 때문입니다. '실제 사용자에게 피해가 가는가'를 기준으로 알람을 줄이세요. 아무 조치 없이 지나가는 알람은 과감히 지우고, 살아남은 알람에는 '이 알람이 울리면 무엇을 확인하고 어떻게 조치할지' 안내 문서를 꼭 연결해 두어야 합니다." },
      { q: "Prometheus는 왜 서버가 밀어 주는(push) 대신 직접 긁어 오는(pull) 방식을 쓰나요?", a: "수집 서버(Prometheus)가 직접 주기적으로 들러 가져가면, 대상 서버가 아예 죽어서 대답이 없을 때도 '아, 지금 이 서버가 꺼졌구나(up=0)'라고 바로 알아챌 수 있기 때문입니다. 다만 잠깐 켜졌다 꺼지는 짧은 작업(배치)은 긁어 갈 시간이 없으므로, 그때는 예외적으로 Pushgateway 같은 중간 창고로 밀어 넣어 줍니다." },
    ],
    related: ["로깅", "분산 트레이싱", "장애 대응", "컨슈머 랙 모니터링"],
  },

  "분산 트레이싱": {
    summary: "사용자의 요청 하나가 여러 개의 서버, 데이터베이스, 외부 결제사 등을 거치며 이동할 때 전체 경로와 각 구간에서 걸린 시간을 하나의 타임라인으로 이어서 보여 주는 기술입니다. 여러 서버로 나뉜 구조(마이크로서비스)에서 '대체 어디서 느려졌는지' 한눈에 찾는 데 꼭 필요합니다.",
    level: "심화",
    tags: ["관측", "트레이싱", "OpenTelemetry", "MSA"],
    updated: "2026-12-10",
    analogy: "택배 배송 조회 화면과 같습니다. 송장번호(traceId) 하나만 입력하면 '집하 → 물류 허브 → 지역 센터 → 배송 기사'까지 어느 구간(span)을 언제 통과했고 거기서 몇 시간 머물렀는지 시간표로 쫙 나옵니다. 택배가 늦을 때 어느 창고에서 막혔는지 바로 알 수 있는 것과 같습니다.",
    why: "서버가 여러 개로 쪼개진 서비스에서는 '주문 API가 3초 걸린다'는 숫자만으로는 어디가 범인인지 알 수 없습니다. 주문 서버가 느린 건지, 재고 서버가 느린 건지, 결제 외부 API가 응답을 안 주는 건지, 아니면 DB를 50번이나 불필요하게 부른 건지 확인하려면 요청 하나가 지나간 발자국을 서비스 경계 너머까지 이어서 추적해야 합니다.",
    flow: [
      { title: "추적 번호 발급", desc: "요청이 맨 처음 들어온 입구 서버가 고유한 추적 번호(traceId)를 만들고 첫 번째 구간(루트 span) 기록을 시작합니다." },
      { title: "다음 서버로 꼬리표 넘기기", desc: "다른 서버를 부를 때 HTTP 요청 머리말(traceparent 헤더)이나 메시지 꼬리표에 추적 번호를 몰래 실어 보냅니다." },
      { title: "구간별 시간 재기", desc: "요청을 받은 다음 서버나 DB, 외부 API 호출도 똑같은 추적 번호 아래 자기 구간의 시작·끝 시간을 기록(자식 span)합니다." },
      { title: "모아서 일부만 저장하기", desc: "각 서버가 기록한 구간 데이터를 수집기(Collector)로 보내고, 저장 비용을 아끼기 위해 전체 중 일부 비율(샘플링)만 골라 저장합니다." },
      { title: "타임라인으로 보기", desc: "Jaeger나 Tempo 같은 화면에서 계단식 막대그래프(워터폴)를 보고 어느 구간이 가장 길었는지 찾아냅니다." },
    ],
    flowNote: "Spring Boot 3에서는 Micrometer Tracing을 붙이면 RestClient, WebClient, Kafka처럼 서버 밖으로 나가는 도구들이 알아서 추적 번호를 넘겨줍니다. 로그 출력 설정에 traceId까지 같이 찍어 두면, 느린 구간을 찾은 뒤 곧바로 그 요청의 로그까지 이어서 볼 수 있습니다.",
    concepts: [
      { term: "Trace (트레이스)", desc: "사용자 요청 한 건이 처음부터 끝까지 지나간 전체 여행 경로입니다. traceId라는 송장번호로 구분합니다." },
      { term: "Span (스팬)", desc: "전체 여행 경로를 쪼갠 각각의 작은 작업 구간(예: DB 조회 1회, 결제 API 호출 1회)입니다. 시작 시간, 걸린 시간, 성공/실패 정보를 담습니다." },
      { term: "컨텍스트 전파", desc: "한 서버에서 만든 추적 번호(traceId)를 네트워크 건너편의 다른 서버나 비동기 작업 스레드로 빠뜨리지 않고 넘겨주는 과정입니다." },
      { term: "샘플링 (Sampling)", desc: "하루에 수억 건씩 들어오는 요청을 전부 저장하면 비용이 너무 커지므로, 평소 요청은 10%만 저장하거나, 대신 에러가 나거나 유독 느린 요청만 골라 남기는(tail 샘플링) 전략입니다." },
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
      "로그에도 traceId가 함께 찍히게 설정해 두면, 트레이싱 화면에서 느린 구간을 찾은 뒤 해당 로그만 쏙 뽑아 보기 좋습니다.",
      "다른 서버를 부르는 통신 도구는 `new RestTemplate()`처럼 직접 새로 만들지 말고, Spring이 만들어 주는 빌더(Builder)를 받아 써야 추적 번호가 자동으로 실려 나갑니다.",
      "비동기 처리(`@Async` 등)로 다른 일꾼(스레드)에게 일을 넘길 때는 추적 번호가 끊어지기 쉬우므로, 전파 설정을 챙겨야 합니다.",
      "운영 서버에서는 비용을 줄이기 위해 샘플링 비율을 조절하되, 에러가 난 요청은 놓치지 않도록 보존하는 정책을 검토하세요.",
    ],
    qa: [
      { q: "분산 트레이싱을 붙였는데 서버 사이에서 추적이 뚝 끊겨 보입니다.", a: "가장 흔한 원인 두 가지는 첫째, 통신 도구를 Spring이 관리하는 객체가 아니라 'new' 키워드로 직접 만들어 추적 기능이 빠진 경우입니다. 둘째, 비동기 작업이나 별도 스레드 풀로 일을 넘기면서 현재 스레드가 쥐고 있던 추적 번호(컨텍스트)를 다음 스레드로 복사해 주지 않아 번호가 사라진 경우입니다." },
      { q: "왜 특정 회사 제품 대신 OpenTelemetry라는 표준을 많이 쓰나요?", a: "OpenTelemetry는 여러 도구가 함께 약속한 공통 표준입니다. 이 표준으로 한 번 코드에 심어 두면, 나중에 저장·시각화 도구를 Jaeger에서 Grafana Tempo나 Datadog 같은 다른 제품으로 바꾸더라도 프로그램 코드는 고칠 필요 없이 수집기 설정만 바꾸면 되기 때문입니다." },
    ],
    related: ["로깅", "메트릭", "MSA vs 모놀리식"],
  },

  "장애 대응": {
    summary: "서비스에 문제가 생겼을 때 이를 빨리 알아차리고, 피해를 줄여 정상 상태로 되돌린 뒤, 같은 실수가 반복되지 않게 고쳐 나가는 전체 과정입니다. 가장 중요한 원칙은 '왜 고장 났는지 파헤치기 전에 서비스부터 먼저 살려 놓기'와 '사람을 탓하지 않는 회고'입니다.",
    level: "중급",
    tags: ["운영", "장애 대응", "SRE"],
    updated: "2026-12-10",
    analogy: "건물 화재 대응과 같습니다. 불이 났을 때 '누가 콘센트를 잘못 꽂았나' 조사부터 하면 불이 번집니다. 먼저 사람들을 대피시키고(피해 줄이기) 불부터 꺼야(복구) 합니다. 현장 지휘관이 한 명 서서 역할을 나누어야 우왕좌왕하지 않으며, 불을 다 끈 뒤에야 원인을 찾아 소방 설비를 보강합니다.",
    why: "장애가 터졌을 때 여러 개발자가 각자 서버에 들어가 이것저것 건드리면 상황이 더 꼬입니다. 또 '원인을 100% 찾을 때까지 기다리자'며 복구를 미루면 그 시간 동안 사용자 피해만 커집니다. 복구 후에도 반성이나 보완 없이 넘어가면 몇 달 뒤 똑같은 장애가 또 터집니다. 그래서 평소 정해 둔 순서와 역할이 필요합니다.",
    flow: [
      { title: "감지와 선언", desc: "모니터링 알람이나 고객 문의를 통해 이상을 확인하면 '지금 장애 상황이다'라고 팀에 알립니다." },
      { title: "역할 나누기", desc: "총괄 지휘자(IC), 고객 공지 담당, 실제 원인 파악·조치 담당으로 역할을 나누고 전용 대화방을 엽니다." },
      { title: "피해 줄이기(완화)", desc: "방금 한 배포 되돌리기(롤백), 문제 기능 스위치 끄기, 서버 늘리기 등으로 원인 분석 전에 서비스부터 살립니다." },
      { title: "정상 확인", desc: "에러율과 응답 속도 그래프가 평상시 수준으로 돌아왔는지 확인하고, 공지 페이지에 복구 완료를 알립니다." },
      { title: "비난 없는 회고", desc: "시간대별 사건 일지, 피해 규모, 근본 원인, 앞으로 고칠 할 일을 문서로 정리해 재발을 막습니다." },
    ],
    flowNote: "실무에서 장애의 상당수는 새로운 코드를 배포하거나 설정을 바꾼 직후에 터집니다. 따라서 장애가 나면 가장 먼저 던질 질문은 '방금 무엇이 바뀌었는가?'이고, 가장 빠르고 확실한 응급처치는 바로 직전 버전으로 되돌리기(롤백)입니다.",
    concepts: [
      { term: "MTTD / MTTR", desc: "MTTD는 장애가 터진 뒤 우리가 알아차리기까지 걸린 평균 시간, MTTR은 알아차린 뒤 완전히 복구하기까지 걸린 평균 시간입니다." },
      { term: "지휘자 (Incident Commander)", desc: "장애 상황에서 직접 코드를 고치거나 DB를 만지지 않고, 전체 상황을 보며 '지금 롤백합시다' 같은 의사결정과 교통정리를 맡는 한 사람입니다." },
      { term: "런북 (Runbook)", desc: "특정 알람이 울렸을 때 당황하지 않고 순서대로 따라 할 수 있도록 확인 방법과 응급처치를 적어 둔 매뉴얼입니다." },
      { term: "비난 없는 회고 (Blameless Postmortem)", desc: "'누가 실수했는가' 사람을 혼내는 대신 '왜 실수가 장애로 이어질 수밖에 없었는가' 시스템과 절차의 빈틈을 찾아 고치는 회고 문화입니다." },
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
      "원인 분석보다 서비스 복구(완화)가 무조건 먼저입니다. 최근 배포가 의심되면 망설이지 말고 롤백부터 하세요.",
      "지휘자 한 명이 결정을 내리고, 누가 어떤 조치를 했는지 대화방에 하나씩 기록하며 중복 작업을 막아야 합니다.",
      "개발팀이 복구에 매달리는 동안 사용자나 내부 팀에게 현재 상황을 알리는 소통 담당자를 따로 두는 것이 좋습니다.",
      "회고 문서의 마지막 할 일(재발 방지책)에는 '앞으로 조심하자' 같은 다짐 대신, 누가 언제까지 어떤 테스트나 자동 안전장치를 넣을지 담당자와 기한을 적으세요.",
    ],
    qa: [
      { q: "면접에서 장애 대응 경험을 물어보면 어떻게 대답하는 게 좋나요?", a: "① 언제 어떤 장애가 났고 ② 어떻게 처음 알았으며 ③ 서비스부터 살리려고 어떤 응급처치를 했고 ④ 진짜 원인이 무엇이었으며 ⑤ 같은 일이 안 생기게 시스템(알람, 테스트, 배포 절차 등)을 어떻게 고쳤는지 순서대로 말하면 됩니다. 특히 마지막 '시스템을 어떻게 개선했는지'가 가장 중요합니다." },
      { q: "방금 배포했는데 DB까지 바뀌어서 이전 버전으로 되돌릴(롤백) 수 없을 때는 어떡하나요?", a: "그래서 애초에 DB 구조를 바꿀 때는 이전 버전도 같이 돌아가도록 여러 번에 나눠 배포하는 습관이 중요합니다. 만약 이미 되돌릴 수 없는 상태라면, 문제가 된 부분만 급히 고쳐서 새 버전을 바로 올리거나(핫픽스), 기능 스위치(피처 플래그)로 문제 기능만 잠시 꺼 두어 피해를 막아야 합니다." },
    ],
    related: ["메트릭", "로깅", "배포 전략", "부하 테스트"],
  },

  "부하 테스트": {
    summary: "수천 명의 사용자가 한꺼번에 몰리는 상황을 가짜로 미리 만들어 보고, 우리 서버가 어디까지 버티는지, 어느 부분이 가장 먼저 막히는지 시험해 보는 테스트입니다. k6나 JMeter 같은 도구로 가짜 요청을 쏘면서 응답 속도와 서버 상태를 함께 관찰합니다.",
    level: "중급",
    tags: ["성능", "부하 테스트", "k6"],
    updated: "2026-12-10",
    analogy: "새로 지은 다리를 개통하기 전에 모래를 가득 실은 트럭을 잔뜩 올려 보는 안전 검사와 같습니다. 실제 차들이 달리기 전에 다리가 몇 톤까지 버티는지, 어느 기둥이 먼저 흔들리는지 미리 확인해 두면 개통 날 사고를 막을 수 있습니다.",
    why: "선착순 이벤트나 대규모 오픈 당일에 처음으로 많은 트래픽을 받아 보면 준비되지 않은 곳이 순식간에 터집니다. DB 연결 통로(커넥션 풀) 부족, 느린 쿼리, CPU 과부하 같은 약점은 평소 테스트 몇 번으로는 절대 드러나지 않고, 실제로 많은 요청을 동시에 부어 봐야 모습을 드러냅니다.",
    flow: [
      { title: "합격 기준 정하기", desc: "'초당 500개 요청이 들어와도 95%는 0.3초 안에 답하고, 에러는 0.1% 미만이어야 한다'처럼 목표 숫자를 먼저 정합니다." },
      { title: "사용자 행동 흉내 내기", desc: "로그인 → 상품 목록 보기 → 주문하기처럼 실제 사용자가 움직이는 순서와 비율대로 테스트 대본(시나리오)을 짭니다." },
      { title: "비슷한 연습 환경 만들기", desc: "실제 서비스와 사양이나 데이터 크기가 비슷한 테스트 서버를 준비하고, 외부 결제 API 등은 가짜 응답(mock)으로 대체합니다." },
      { title: "강도를 높여 가며 시험", desc: "가볍게 동작 확인(스모크) → 목표치 시험(부하) → 한계점 찾기(스트레스) → 오래 틀어 누수 찾기(소크) 순으로 돌립니다." },
      { title: "막힌 곳(병목) 찾아 고치기", desc: "속도가 갑자기 느려지거나 에러가 터지는 지점에서 서버 CPU, DB 상태를 보고 원인을 고친 뒤 다시 측정합니다." },
    ],
    flowNote: "가짜 요청을 쏘는 컴퓨터 자체가 힘이 달려 느려지면 서버 성능을 잘못 잰 꼴이 되므로, 요청을 보내는 컴퓨터의 CPU·네트워크 상태도 함께 확인해야 합니다. 실제 운영 중인 서버에 바로 부하를 줄 때는 반드시 팀 공지와 즉시 중단 기준을 정해 두고 진행해야 합니다.",
    concepts: [
      { term: "VU (가상 사용자)", desc: "Virtual User의 줄임말로, 테스트 대본을 따라 동시에 사이트를 이용하는 가짜 사용자 한 명 한 명을 뜻합니다." },
      { term: "Throughput (TPS / RPS)", desc: "서버가 1초 동안 처리해 낸 요청 수(Requests Per Second)입니다. 시스템의 처리 능력(체력)을 나타냅니다." },
      { term: "스트레스 테스트", desc: "목표치보다 훨씬 더 많은 요청을 계속 부어 보면서 시스템이 정확히 몇 명에서 한계에 부딪히고 어떻게 무너지는지 확인하는 테스트입니다." },
      { term: "소크 테스트 (Soak Test)", desc: "엄청나게 큰 부하 대신 적당한 부하를 몇 시간 이상 오래 유지해 보면서, 시간이 지날수록 메모리가 조금씩 새거나(누수) DB 연결이 고갈되는지 찾는 테스트입니다." },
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
      "'초당 몇 건 버티고 응답은 몇 초 이내'라는 합격 기준 숫자를 먼저 정해야 테스트가 성공인지 실패인지 판단할 수 있습니다.",
      "결과를 볼 때는 평균 시간보다 상위 95%(p95)·99%(p99) 응답 시간과 에러율을 반드시 확인하세요.",
      "요청 도구 화면에 나온 응답 속도만 보지 말고, 같은 시간대에 서버의 CPU, 메모리 청소(GC), DB 연결 대기 수가 어떻게 변했는지 나란히 펼쳐 봐야 병목 원인이 보입니다.",
      "개선 작업을 할 때는 한 번에 여러 설정을 동시에 바꾸지 말고, 딱 하나만 고친 뒤 다시 테스트해야 무엇 덕분에 빨라졌는지 정확히 알 수 있습니다.",
    ],
    qa: [
      { q: "제 노트북이나 PC에서 바로 부하 테스트를 돌려도 되나요?", a: "작성한 테스트 코드가 잘 돌아가는지 잠깐 확인하는 용도로는 괜찮습니다. 하지만 본격적인 성능 측정은 안 됩니다. 서버가 버티기 전에 내 PC의 인터넷 회선이나 CPU가 먼저 한계에 닿아 실제 서버 성능보다 훨씬 나쁘게 측정되기 때문입니다. 테스트 서버와 가까운 클라우드 환경에 별도 컴퓨터를 띄워 실행하는 것이 정확합니다." },
      { q: "요청 수를 늘려도 어느 순간부터 초당 처리량(RPS)이 더 안 올라가요.", a: "바로 그 지점이 시스템에서 가장 좁은 통로(병목)입니다. 이때 서버 CPU가 100% 꽉 찼다면 코드 연산이나 메모리 문제가 원인일 가능성이 크고, CPU는 널널한데 응답만 느리다면 DB가 느리거나, DB 연결 통로(커넥션 풀)가 꽉 차서 줄을 서고 있거나, 외부 API 응답을 하염없이 기다리고 있을 가능성이 높습니다." },
    ],
    related: ["메트릭", "장애 대응", "수평 확장"],
  },
};
