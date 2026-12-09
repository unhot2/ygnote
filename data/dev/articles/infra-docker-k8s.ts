import type { Article } from "../types";

/** Infra 탭: Docker · Kubernetes */
export const INFRA_DOCKER_K8S_ARTICLES: Record<string, Article> = {
  "컨테이너 vs 가상머신": {
    summary: "가상머신(VM)은 하이퍼바이저 위에 OS 전체를 통째로 올려 하드웨어를 가상화하고, 컨테이너는 호스트 OS 커널을 공유하면서 프로세스를 격리(namespace)하고 자원을 제한(cgroup)한다. 그래서 컨테이너는 수 초 안에 뜨고 MB 단위로 가볍다.",
    level: "기초",
    tags: ["Docker", "가상화", "면접"],
    updated: "2026-12-10",
    analogy: "VM은 단독 주택이다. 집마다 기초 공사, 수도, 전기(OS 전체)를 따로 놓는다. 컨테이너는 아파트다. 건물 골조와 배관(커널)은 공유하고, 각 세대(컨테이너)는 벽과 현관문으로만 분리된다.",
    why: "\"내 컴퓨터에선 되는데 서버에선 안 돼요\"를 없애려면 실행 환경 전체를 함께 배포해야 한다. VM은 무겁고 느려서 자주 배포하기 어렵다. 컨테이너는 같은 이미지를 개발·테스트·운영에서 그대로 실행해 환경 차이를 없앤다.",
    flow: [
      { title: "VM", desc: "하드웨어 → 하이퍼바이저 → 게스트 OS(커널 포함) → 앱." },
      { title: "컨테이너", desc: "하드웨어 → 호스트 OS(커널) → 컨테이너 런타임 → 앱 + 라이브러리." },
      { title: "격리", desc: "namespace로 PID·네트워크·파일시스템을 분리해 보이게 한다." },
      { title: "자원 제한", desc: "cgroup으로 CPU·메모리 사용량 상한을 건다." },
    ],
    flowNote: "컨테이너는 커널을 공유하므로 격리 수준이 VM보다 약하다. 멀티테넌트 환경에서는 gVisor, Kata Containers, Firecracker 같은 강화 격리를 쓰기도 한다.",
    concepts: [
      { term: "namespace", desc: "프로세스가 볼 수 있는 자원 범위를 나누는 커널 기능." },
      { term: "cgroup", desc: "프로세스 그룹의 CPU·메모리·IO 사용량 제한." },
      { term: "컨테이너 런타임", desc: "containerd, runc 등 컨테이너를 실제로 실행하는 소프트웨어." },
      { term: "OCI", desc: "컨테이너 이미지·런타임 표준. Docker 이미지도 OCI 호환." },
    ],
    code: [
      {
        file: "compare.sh",
        lang: "Shell",
        code: `# 컨테이너는 그냥 격리된 프로세스다
docker run -d --name web nginx
ps aux | grep nginx                 # 호스트에서 nginx 프로세스가 보인다
docker exec web cat /etc/os-release # 컨테이너 안에서는 다른 OS 배포판처럼 보인다
uname -r; docker exec web uname -r  # 커널 버전은 같다 (커널 공유)

# 자원 제한 = cgroup
docker run -d --memory=256m --cpus=0.5 nginx
docker stats --no-stream

# 비교
#            VM                         컨테이너
# 부팅       수십 초~분                  1초 내외
# 크기       GB                         MB~수백 MB
# 격리       강함 (커널 분리)            약함 (커널 공유)
# 밀도       서버당 수십 개              서버당 수백 개`,
      },
    ],
    points: [
      "컨테이너는 \"가벼운 VM\"이 아니라 \"격리된 프로세스\"다.",
      "커널 기능에 의존하는 앱(커널 모듈 등)은 호스트 커널의 영향을 받는다.",
      "보통 클라우드에서는 VM 위에서 컨테이너를 돌린다. 둘은 경쟁보다 조합이다.",
    ],
    qa: [
      { q: "컨테이너와 가상머신의 차이는?", a: "가상머신은 하이퍼바이저로 하드웨어를 가상화하고 각 VM마다 게스트 OS 전체를 실행해 무겁지만 격리가 강합니다. 컨테이너는 호스트 커널을 공유하고 namespace로 격리, cgroup으로 자원을 제한하는 프로세스라 가볍고 빠르게 시작하지만 격리 수준은 VM보다 약합니다." },
    ],
    related: ["이미지와 레이어", "컨테이너 생명주기", "EC2"],
  },

  "이미지와 레이어": {
    summary: "Docker 이미지는 Dockerfile의 각 명령이 만든 읽기 전용 레이어를 쌓은 것이다. 같은 레이어는 이미지끼리 공유·캐시되며, 컨테이너를 실행하면 맨 위에 쓰기 가능한 얇은 레이어가 하나 더 붙는다.",
    level: "기초",
    tags: ["Docker", "이미지"],
    updated: "2026-12-10",
    analogy: "투명 필름을 겹쳐 놓은 그림이다. 바닥 필름(OS), 그 위 필름(JRE), 그 위(앱 jar)를 겹쳐 하나의 그림(이미지)을 만든다. 다른 그림도 같은 바닥 필름을 쓰면 복사하지 않고 공유한다. 컨테이너는 맨 위에 낙서용 필름 한 장을 더 올린 것이다.",
    why: "레이어 구조를 알면 이미지가 왜 큰지, 빌드가 왜 느린지, 왜 컨테이너 안에 쓴 파일이 사라지는지 이해된다. 바뀌지 않는 레이어를 아래에 두면 빌드·전송이 크게 빨라진다.",
    flow: [
      { title: "베이스 레이어", desc: "FROM eclipse-temurin:21-jre (이미 받은 레이어는 재사용)." },
      { title: "명령별 레이어", desc: "RUN, COPY, ADD마다 변경분이 새 레이어로." },
      { title: "태그", desc: "app:1.4.0 같은 이름은 이미지 다이제스트(sha256)를 가리키는 라벨." },
      { title: "push/pull", desc: "레지스트리와 레이어 단위로 주고받아 없는 것만 전송." },
      { title: "컨테이너 레이어", desc: "실행 시 쓰기 레이어 추가(Copy-on-Write). 컨테이너 삭제 시 사라짐." },
    ],
    flowNote: "한 레이어에서 파일을 만들고 다음 레이어에서 지워도 이미지 크기는 줄지 않는다. 지우는 일은 같은 RUN 안에서 해야 한다.",
    concepts: [
      { term: "다이제스트", desc: "이미지 내용의 해시. 태그는 바뀔 수 있지만 다이제스트는 불변." },
      { term: "Copy-on-Write", desc: "아래 레이어 파일을 수정할 때 위 레이어로 복사해 변경." },
      { term: "레지스트리", desc: "Docker Hub, ECR, GHCR 같은 이미지 저장소." },
      { term: "latest 태그", desc: "\"최신\"이 아니라 그냥 기본 태그 이름. 운영에서 쓰지 않는다." },
    ],
    code: [
      {
        file: "layers.sh",
        lang: "Shell",
        code: `docker history my-api:1.4.0            # 레이어별 명령과 크기
docker image inspect my-api:1.4.0 --format '{{json .RootFS.Layers}}'
docker images --digests | head

# 지운 파일도 이전 레이어에 남는다
# ❌ RUN apt-get update && apt-get install -y curl
#    RUN rm -rf /var/lib/apt/lists/*         ← 별도 레이어라 크기 안 줄어듦
# ✅ RUN apt-get update && apt-get install -y --no-install-recommends curl \\
#        && rm -rf /var/lib/apt/lists/*

# 이미지 크기 분석 도구
dive my-api:1.4.0

# 운영 배포는 태그보다 다이제스트로 고정하면 재현성이 높다
# image: 123456789.dkr.ecr.ap-northeast-2.amazonaws.com/my-api@sha256:3f9a...`,
      },
    ],
    points: [
      "자주 바뀌는 것(소스)은 위, 거의 안 바뀌는 것(OS, 의존성)은 아래 레이어에.",
      "설치와 정리는 같은 RUN 안에서 &&로 묶는다.",
      "운영에서는 latest 대신 버전 태그나 다이제스트를 쓴다.",
    ],
    qa: [
      { q: "Docker 이미지의 레이어 구조의 장점은?", a: "레이어가 읽기 전용이고 내용 해시로 식별되므로 여러 이미지가 같은 레이어를 공유해 저장 공간을 절약하고, 빌드 시 바뀌지 않은 레이어는 캐시를 재사용해 빠르며, push·pull 때도 없는 레이어만 전송해 배포가 빨라집니다." },
    ],
    related: ["Dockerfile 작성", "레이어 캐시 최적화", "멀티스테이지 빌드"],
  },

  "컨테이너 생명주기": {
    summary: "컨테이너는 created → running → paused/stopped(exited) → removed 상태를 거친다. 메인 프로세스(PID 1)가 끝나면 컨테이너도 끝나며, docker stop은 SIGTERM을 보내 정상 종료할 시간(기본 10초)을 준 뒤 SIGKILL로 강제 종료한다.",
    level: "기초",
    tags: ["Docker", "운영"],
    updated: "2026-12-10",
    analogy: "공연 무대다. 무대 세팅(create), 공연 시작(start), 휴식(pause), 공연 종료(stop), 무대 철거(rm). 주연 배우(PID 1)가 퇴장하면 공연이 끝난다. stop은 \"10분 안에 마무리하세요\" 안내 후 그래도 안 끝나면 조명을 꺼 버리는 것이다.",
    why: "컨테이너가 바로 종료되는 이유(PID 1이 끝남), 배포 중 요청이 끊기는 이유(SIGTERM 미처리), 디스크가 차는 이유(종료된 컨테이너 누적)를 생명주기로 설명할 수 있다.",
    flow: [
      { title: "create", desc: "이미지 + 설정으로 컨테이너 생성(아직 실행 안 함)." },
      { title: "start/run", desc: "CMD/ENTRYPOINT 프로세스가 PID 1로 실행." },
      { title: "running", desc: "PID 1이 살아 있는 동안 유지. 재시작 정책 적용." },
      { title: "stop", desc: "SIGTERM → 유예 시간 → SIGKILL. 종료 코드 기록." },
      { title: "rm", desc: "컨테이너와 쓰기 레이어 삭제(볼륨은 유지)." },
    ],
    flowNote: "셸 형식(CMD java -jar app.jar)으로 쓰면 sh가 PID 1이 되어 SIGTERM이 자바에 전달되지 않을 수 있다. exec 형식(CMD [\"java\",\"-jar\",\"app.jar\"])을 쓴다.",
    concepts: [
      { term: "PID 1", desc: "컨테이너의 메인 프로세스. 시그널 처리와 좀비 프로세스 정리 책임." },
      { term: "종료 코드", desc: "0 정상, 137 SIGKILL(OOM 포함), 143 SIGTERM." },
      { term: "--restart", desc: "no, on-failure, always, unless-stopped." },
      { term: "Graceful shutdown", desc: "SIGTERM을 받으면 새 요청 거부, 처리 중 요청 완료 후 종료." },
    ],
    code: [
      {
        file: "lifecycle.sh",
        lang: "Shell",
        code: `docker run -d --name api --restart unless-stopped -p 8080:8080 my-api:1.4.0
docker ps -a                                # STATUS: Up / Exited (137)
docker inspect api --format '{{.State.Status}} {{.State.ExitCode}} OOM={{.State.OOMKilled}}'
docker logs --tail 100 -f api

docker stop -t 30 api                       # SIGTERM 후 30초 대기
docker start api
docker rm -f api                            # 강제 삭제

# 정리
docker container prune                      # 종료된 컨테이너 일괄 삭제
docker system df                            # 디스크 사용량

# Spring Boot graceful shutdown
# server.shutdown=graceful
# spring.lifecycle.timeout-per-shutdown-phase=20s`,
      },
    ],
    points: [
      "CMD/ENTRYPOINT는 exec 형식으로 써서 앱이 PID 1로 SIGTERM을 받게 한다.",
      "종료 코드 137이면 메모리 제한 초과(OOMKilled)부터 의심한다.",
      "stop 유예 시간은 앱의 graceful shutdown 시간보다 길게 잡는다.",
    ],
    qa: [
      { q: "컨테이너가 실행되자마자 종료되는 이유는?", a: "컨테이너는 메인 프로세스(PID 1)가 실행되는 동안만 살아 있습니다. CMD가 즉시 끝나는 명령이거나, 백그라운드로 실행되는 데몬 모드로 시작해 포그라운드 프로세스가 없거나, 시작 중 에러로 프로세스가 종료되면 컨테이너도 바로 종료됩니다. docker logs와 종료 코드로 원인을 확인합니다." },
    ],
    related: ["필수 명령어 모음", "헬스체크와 리소스 제한", "Pod와 Deployment"],
  },

  "필수 명령어 모음": {
    summary: "Docker 일상 작업은 이미지(build, pull, push, images), 컨테이너(run, ps, logs, exec, stop, rm), 정리(prune), 디버깅(inspect, stats) 명령 몇 가지로 대부분 해결된다. run의 -d, -p, -v, -e, --name 옵션이 핵심이다.",
    level: "기초",
    tags: ["Docker", "CLI"],
    updated: "2026-12-10",
    analogy: "자동차 기본 조작법이다. 시동(run), 계기판 보기(ps, stats), 블랙박스 확인(logs), 보닛 열기(exec), 주차(stop), 폐차(rm). 이것만 알면 대부분 운전할 수 있다.",
    why: "장애 상황에서 로그를 보고, 컨테이너 안에 들어가 설정을 확인하고, 이미지를 다시 받는 작업을 빠르게 해야 한다. 옵션을 헷갈리면 포트가 안 열리거나 데이터가 사라진다.",
    flow: [
      { title: "빌드", desc: "docker build -t my-api:1.4.0 ." },
      { title: "실행", desc: "docker run -d --name api -p 8080:8080 -e SPRING_PROFILES_ACTIVE=prod my-api:1.4.0" },
      { title: "확인", desc: "docker ps, docker logs -f api, docker stats" },
      { title: "디버깅", desc: "docker exec -it api sh, docker inspect api" },
      { title: "정리", desc: "docker stop api && docker rm api, docker system prune" },
    ],
    flowNote: "docker system prune -a --volumes는 사용하지 않는 이미지·볼륨까지 지운다. 운영 서버에서는 볼륨 데이터 손실에 주의한다.",
    concepts: [
      { term: "-d / -it", desc: "백그라운드 실행 / 대화형 터미널." },
      { term: "-p 호스트:컨테이너", desc: "포트 매핑." },
      { term: "-v / --mount", desc: "볼륨·바인드 마운트 연결." },
      { term: "--rm", desc: "종료 시 컨테이너 자동 삭제(일회성 작업에)." },
    ],
    code: [
      {
        file: "docker-cheatsheet.sh",
        lang: "Docker",
        code: `# 이미지
docker build -t my-api:1.4.0 .
docker images
docker pull postgres:17
docker tag my-api:1.4.0 ghcr.io/ygnote/my-api:1.4.0
docker push ghcr.io/ygnote/my-api:1.4.0

# 컨테이너
docker run -d --name api -p 8080:8080 \\
  -e SPRING_PROFILES_ACTIVE=prod \\
  -v api-logs:/app/logs \\
  --memory=512m my-api:1.4.0
docker ps                       # 실행 중
docker ps -a                    # 전체
docker logs -f --since 10m api
docker exec -it api sh          # 안으로 들어가기
docker cp api:/app/logs/app.log ./app.log
docker restart api
docker stop api && docker rm api

# 일회성 실행
docker run --rm -it postgres:17 psql -h host.docker.internal -U app

# 디버깅·정리
docker inspect api | less
docker stats
docker system df
docker image prune -a           # 안 쓰는 이미지 삭제`,
      },
    ],
    points: [
      "컨테이너에는 항상 --name을 붙여 ID 대신 이름으로 다룬다.",
      "디버깅용 exec 안에서 바꾼 것은 컨테이너를 다시 만들면 사라진다. 수정은 이미지에.",
      "여러 컨테이너를 함께 띄우는 개발 환경은 Compose로 옮긴다.",
    ],
    qa: [
      { q: "docker run과 docker start의 차이는?", a: "docker run은 이미지로부터 새 컨테이너를 생성하고 바로 실행하며, docker start는 이미 생성되어 멈춰 있는 기존 컨테이너를 다시 실행합니다. run을 반복하면 컨테이너가 계속 새로 만들어집니다." },
    ],
    related: ["컨테이너 생명주기", "Dockerfile 작성", "Compose로 개발 환경 구성"],
  },

  "Dockerfile 작성": {
    summary: "Dockerfile은 이미지를 만드는 레시피다. FROM으로 베이스를 고르고, WORKDIR·COPY·RUN으로 앱을 준비하고, USER로 비루트 사용자를 지정하고, ENTRYPOINT/CMD로 실행 명령을 정한다. 작고 안전하고 캐시가 잘 되는 이미지가 목표다.",
    level: "기초",
    tags: ["Docker", "Dockerfile"],
    updated: "2026-12-10",
    analogy: "도시락 조리법이다. 어떤 도시락통(베이스 이미지)에, 무엇을 어떤 순서로 담고(COPY, RUN), 먹을 때 어떻게 데우는지(CMD) 적는다. 순서를 잘 짜면 매번 밥부터 다시 짓지 않아도 된다(캐시).",
    why: "아무렇게나 쓴 Dockerfile은 1GB가 넘는 이미지, 매번 처음부터 도는 느린 빌드, root로 실행되는 취약한 컨테이너를 만든다. 몇 가지 원칙만 지켜도 크기·속도·보안이 모두 좋아진다.",
    flow: [
      { title: "베이스 선택", desc: "공식 이미지 + 필요한 것만(jre, slim, alpine, distroless)." },
      { title: "의존성 먼저", desc: "빌드 파일만 COPY → 의존성 설치(캐시 재사용)." },
      { title: "소스 복사·빌드", desc: "COPY . . → 빌드(멀티스테이지로 분리)." },
      { title: "보안", desc: "USER로 비루트 실행, 불필요한 도구 제거." },
      { title: "실행", desc: "EXPOSE 문서화, ENTRYPOINT exec 형식." },
    ],
    flowNote: "CMD는 기본 인자(덮어쓰기 쉬움), ENTRYPOINT는 고정 실행 명령이다. 보통 ENTRYPOINT [\"java\",\"-jar\",\"app.jar\"] 형태로 쓴다.",
    concepts: [
      { term: "FROM / WORKDIR", desc: "베이스 이미지 / 작업 디렉터리 설정." },
      { term: "COPY vs ADD", desc: "COPY 권장. ADD는 압축 해제·URL 기능이 있어 예측이 어렵다." },
      { term: "ARG vs ENV", desc: "빌드 시점 변수 / 실행 시점 환경 변수." },
      { term: "USER", desc: "이후 명령과 실행을 지정 사용자로." },
    ],
    code: [
      {
        file: "Dockerfile",
        lang: "Dockerfile",
        code: `# syntax=docker/dockerfile:1
FROM eclipse-temurin:21-jdk AS build
WORKDIR /src
COPY gradlew settings.gradle build.gradle ./
COPY gradle ./gradle
RUN --mount=type=cache,target=/root/.gradle ./gradlew dependencies --no-daemon
COPY src ./src
RUN --mount=type=cache,target=/root/.gradle ./gradlew bootJar --no-daemon -x test

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system --uid 1001 app
COPY --from=build --chown=app:app /src/build/libs/*.jar app.jar
USER app
EXPOSE 8080
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=75 -XX:+ExitOnOutOfMemoryError"
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`,
      },
    ],
    points: [
      "베이스 이미지는 버전을 고정한다(eclipse-temurin:21-jre, latest ❌).",
      "MaxRAMPercentage로 컨테이너 메모리 한도에 맞춰 힙을 잡는다.",
      "hadolint로 Dockerfile을 정적 검사한다.",
    ],
    qa: [
      { q: "Dockerfile 작성 시 이미지 크기를 줄이는 방법은?", a: "멀티스테이지 빌드로 빌드 도구를 최종 이미지에서 제외하고, slim·distroless 같은 작은 베이스 이미지를 쓰며, 패키지 설치와 캐시 정리를 같은 RUN에서 처리하고, .dockerignore로 불필요한 파일이 빌드 컨텍스트에 들어가지 않게 합니다." },
    ],
    related: ["멀티스테이지 빌드", "레이어 캐시 최적화", ".dockerignore"],
  },

  "레이어 캐시 최적화": {
    summary: "Docker는 Dockerfile 명령을 위에서부터 실행하며, 명령과 입력 파일이 이전 빌드와 같으면 레이어를 재사용한다. 한 레이어가 바뀌면 그 아래 모든 레이어를 다시 만들므로, 잘 안 바뀌는 단계(의존성 설치)를 위에, 자주 바뀌는 단계(소스 복사)를 아래에 둔다.",
    level: "중급",
    tags: ["Docker", "빌드", "성능"],
    updated: "2026-12-10",
    analogy: "도미노다. 중간 하나를 건드리면 그 뒤로 전부 다시 세워야 한다. 자주 건드리는 도미노(소스 코드)는 맨 끝에 두어야 앞쪽(의존성 다운로드)을 다시 세우지 않는다.",
    why: "COPY . . 를 맨 위에 두면 코드 한 줄만 바꿔도 의존성을 매번 새로 받아 빌드가 몇 분씩 걸린다. CI에서 빌드 시간은 곧 비용이고 피드백 속도다.",
    flow: [
      { title: "캐시 키", desc: "명령 문자열 + (COPY/ADD는) 파일 내용 체크섬." },
      { title: "의존성 정의 먼저", desc: "package.json, build.gradle만 COPY → 설치." },
      { title: "소스는 나중", desc: "COPY src → 빌드. 소스 변경 시 여기부터만 재실행." },
      { title: "캐시 마운트", desc: "RUN --mount=type=cache로 패키지 캐시를 빌드 간 유지." },
      { title: "CI 캐시", desc: "--cache-from/--cache-to(레지스트리·GitHub Actions 캐시)." },
    ],
    flowNote: "RUN apt-get update처럼 외부 상태에 의존하는 명령도 문자열이 같으면 캐시된다. 최신 패키지가 필요하면 --no-cache나 베이스 이미지 갱신으로 의도적으로 깨야 한다.",
    concepts: [
      { term: "캐시 무효화", desc: "한 레이어가 바뀌면 이후 레이어 모두 재빌드." },
      { term: "BuildKit", desc: "Docker의 현재 빌드 엔진. 병렬 빌드·캐시 마운트 지원." },
      { term: "--mount=type=cache", desc: "레이어에 포함되지 않는 영구 캐시 디렉터리." },
      { term: "cache-from/to", desc: "원격 캐시로 CI 러너 간 캐시 공유." },
    ],
    code: [
      {
        file: "Dockerfile",
        lang: "Dockerfile",
        code: `# ❌ 소스 한 줄 변경에도 npm ci부터 다시
# COPY . .
# RUN npm ci && npm run build

# ✅ 의존성 정의만 먼저 → 캐시
FROM node:22-slim AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci
COPY . .
RUN npm run build

# GitHub Actions에서 레이어 캐시 공유
# - uses: docker/build-push-action@v6
#   with:
#     push: true
#     tags: ghcr.io/ygnote/web:\${{ github.sha }}
#     cache-from: type=gha
#     cache-to: type=gha,mode=max`,
      },
    ],
    points: [
      "Dockerfile 순서 = 변경 빈도 오름차순.",
      ".dockerignore가 없으면 무관한 파일 변경도 COPY 캐시를 깬다.",
      "CI에서는 원격 캐시를 설정해야 매 빌드가 처음부터 시작하지 않는다.",
    ],
    qa: [
      { q: "Docker 빌드 캐시가 깨지는 경우는?", a: "명령 문자열이 바뀌거나 COPY·ADD 대상 파일 내용이 바뀌면 해당 레이어의 캐시가 무효화되고, 그 이후의 모든 레이어도 다시 빌드됩니다. 그래서 의존성 정의 파일을 먼저 복사해 설치하고 소스는 나중에 복사하는 순서가 중요합니다." },
    ],
    related: ["이미지와 레이어", ".dockerignore", "GitHub Actions"],
  },

  ".dockerignore": {
    summary: ".dockerignore는 docker build 시 빌드 컨텍스트(Docker 데몬에 보내는 파일 묶음)에서 제외할 파일을 정한다. node_modules, build 결과물, .git, .env를 빼면 빌드가 빨라지고, 비밀 정보가 이미지에 들어가는 사고를 막는다.",
    level: "기초",
    tags: ["Docker", "보안"],
    updated: "2026-12-10",
    analogy: "이삿짐을 쌀 때 \"이건 가져가지 마세요\" 목록이다. 목록이 없으면 쓰레기통, 다른 집 열쇠(.env)까지 트럭에 실려 간다.",
    why: "COPY . . 한 줄이 .env의 DB 비밀번호와 .git 히스토리를 이미지에 넣는다. 공개 레지스트리에 올라가면 그대로 유출된다. 또 수백 MB의 node_modules를 매번 전송하면 빌드가 느려진다.",
    flow: [
      { title: "build 시작", desc: "현재 디렉터리(컨텍스트)를 BuildKit에 전송." },
      { title: ".dockerignore 적용", desc: "패턴에 맞는 파일은 전송 제외." },
      { title: "COPY", desc: "컨텍스트에 있는 파일만 복사 가능." },
      { title: "캐시", desc: "무관한 파일 변경이 COPY 캐시를 깨지 않음." },
    ],
    flowNote: "빌드 로그의 \"transferring context: 350MB\" 같은 크기를 보면 .dockerignore가 제대로 동작하는지 알 수 있다.",
    concepts: [
      { term: "빌드 컨텍스트", desc: "docker build 마지막 인자(.)의 디렉터리 내용." },
      { term: "패턴", desc: ".gitignore와 비슷한 glob. !로 예외 지정." },
      { term: "비밀 파일", desc: ".env, *.pem, credentials.json 등." },
      { term: "build secret", desc: "빌드 중 비밀이 필요하면 --secret으로 레이어에 남기지 않고 전달." },
    ],
    code: [
      {
        file: ".dockerignore",
        lang: "Config",
        code: `# 버전 관리·IDE
.git
.gitignore
.idea
.vscode

# 빌드 결과·의존성 (컨테이너 안에서 새로 만든다)
node_modules
build
.gradle
target
dist
.next

# 비밀·로컬 설정
.env
.env.*
!.env.example
*.pem
*.key

# 문서·테스트 산출물
coverage
*.md
docker-compose*.yml

# 빌드 중 비밀이 필요할 때 (레이어에 남지 않음)
# RUN --mount=type=secret,id=npmrc,target=/root/.npmrc npm ci
# docker build --secret id=npmrc,src=$HOME/.npmrc .`,
      },
    ],
    points: [
      "새 프로젝트에 Dockerfile을 만들 때 .dockerignore도 같이 만든다.",
      "이미지에 비밀이 들어갔다면 이미지 삭제만으로는 부족하다. 비밀을 교체한다.",
      "빌드에 필요한 비밀은 ARG/ENV가 아니라 build secret으로.",
    ],
    qa: [
      { q: ".dockerignore를 써야 하는 이유는?", a: "빌드 컨텍스트에서 불필요한 파일을 제외해 전송량과 빌드 시간을 줄이고, 무관한 파일 변경으로 레이어 캐시가 깨지는 것을 막으며, .env나 키 파일 같은 비밀 정보가 실수로 이미지에 포함되는 것을 방지하기 위해서입니다." },
    ],
    related: ["Dockerfile 작성", "레이어 캐시 최적화", "환경 변수와 시크릿"],
  },

  "브리지 네트워크": {
    summary: "Docker 브리지 네트워크는 호스트 안에 가상 스위치를 만들어 같은 네트워크의 컨테이너끼리 통신하게 한다. 사용자 정의 브리지에서는 컨테이너 이름으로 서로를 찾을 수 있고(내장 DNS), 다른 네트워크와는 격리된다.",
    level: "중급",
    tags: ["Docker", "네트워크"],
    updated: "2026-12-10",
    analogy: "사무실 내부 전화망이다. 같은 층 직원끼리는 이름(내선)으로 바로 통화하고, 외부에서 걸려 오는 전화는 대표 번호(포트 매핑)를 거쳐야 한다. 다른 층(다른 네트워크)과는 기본적으로 연결되지 않는다.",
    why: "앱 컨테이너에서 DB에 localhost로 접속하면 안 된다(컨테이너마다 자기 localhost가 있다). 컨테이너 간 통신 방법과 네트워크 격리를 알아야 연결 오류를 풀고 불필요한 노출을 막는다.",
    flow: [
      { title: "네트워크 생성", desc: "docker network create app-net (Compose는 자동 생성)." },
      { title: "연결", desc: "컨테이너를 --network app-net으로 실행." },
      { title: "이름 해석", desc: "내장 DNS가 db → 172.18.0.3 으로 해석." },
      { title: "내부 통신", desc: "컨테이너 포트로 직접(db:5432). 포트 매핑 불필요." },
      { title: "외부 통신", desc: "나갈 때는 NAT, 들어올 때는 -p 매핑만." },
    ],
    flowNote: "기본 bridge 네트워크(docker0)는 이름 해석이 안 된다. 항상 사용자 정의 네트워크를 만들어 쓴다.",
    concepts: [
      { term: "bridge", desc: "단일 호스트 내 컨테이너 네트워크(기본)." },
      { term: "host", desc: "컨테이너가 호스트 네트워크를 그대로 사용(격리 없음)." },
      { term: "내장 DNS", desc: "127.0.0.11. 서비스·컨테이너 이름을 IP로." },
      { term: "host.docker.internal", desc: "컨테이너에서 호스트 머신에 접근하는 이름(Docker Desktop)." },
    ],
    code: [
      {
        file: "network.sh",
        lang: "Docker",
        code: `docker network create app-net
docker run -d --name db  --network app-net -e POSTGRES_PASSWORD=secret postgres:17
docker run -d --name api --network app-net -p 8080:8080 \\
  -e SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/postgres my-api:1.4.0
#                                         ^^ 컨테이너 이름으로 접속

docker network inspect app-net
docker exec api getent hosts db          # 이름 해석 확인

# ❌ 컨테이너 안의 localhost는 그 컨테이너 자신
# jdbc:postgresql://localhost:5432  → 연결 거부

# 프론트·백·DB를 네트워크로 분리 (DB는 백엔드만 접근)
docker network create front-net
docker network create back-net
docker network connect front-net api     # api는 두 네트워크에 모두 연결`,
      },
    ],
    points: [
      "컨테이너 간 통신은 서비스 이름 + 컨테이너 포트.",
      "DB처럼 외부 노출이 필요 없는 컨테이너는 -p를 주지 않는다.",
      "여러 호스트에 걸친 네트워크는 쿠버네티스 같은 오케스트레이터가 맡는다.",
    ],
    qa: [
      { q: "Docker 컨테이너끼리 통신하는 방법은?", a: "같은 사용자 정의 브리지 네트워크에 컨테이너를 연결하면 Docker 내장 DNS가 컨테이너 이름을 IP로 해석해 주므로 이름과 컨테이너 포트로 바로 통신할 수 있습니다. 포트 매핑은 호스트 외부에서 접근할 때만 필요합니다." },
    ],
    related: ["포트 매핑", "Compose로 개발 환경 구성", "Service와 Ingress"],
  },

  "포트 매핑": {
    summary: "포트 매핑(-p 호스트포트:컨테이너포트)은 호스트의 포트로 들어온 요청을 컨테이너 내부 포트로 전달한다. 컨테이너 안의 앱은 0.0.0.0에 바인딩해야 하고, 호스트 IP를 127.0.0.1로 지정하면 외부 노출 없이 로컬에서만 접근하게 할 수 있다.",
    level: "기초",
    tags: ["Docker", "네트워크"],
    updated: "2026-12-10",
    analogy: "아파트 공동 현관의 호출 번호다. 외부 손님이 \"8081번\"을 누르면 관리실이 \"101동 1호(컨테이너 8080)\"로 연결해 준다. 내부 호수 번호는 같아도 외부 호출 번호는 겹치면 안 된다.",
    why: "\"컨테이너는 떴는데 브라우저에서 접속이 안 돼요\"의 대표 원인이 포트 매핑 누락, 앱이 127.0.0.1에만 바인딩, 이미 사용 중인 호스트 포트다. 반대로 DB 포트를 0.0.0.0으로 열어 두면 인터넷에 노출된다.",
    flow: [
      { title: "앱 바인딩", desc: "컨테이너 안 앱이 0.0.0.0:8080에서 LISTEN." },
      { title: "매핑 설정", desc: "-p 8081:8080 → 호스트 8081 → 컨테이너 8080." },
      { title: "NAT 규칙", desc: "Docker가 iptables(nftables) 규칙을 추가." },
      { title: "접속", desc: "http://호스트IP:8081 로 접근." },
    ],
    flowNote: "Docker가 추가한 iptables 규칙은 ufw 같은 호스트 방화벽 규칙보다 먼저 적용될 수 있다. -p로 연 포트는 방화벽으로 막았다고 생각해도 열려 있을 수 있으니 바인딩 IP를 제한한다.",
    concepts: [
      { term: "-p 8081:8080", desc: "호스트 8081 → 컨테이너 8080." },
      { term: "-p 127.0.0.1:5432:5432", desc: "로컬에서만 접근 가능." },
      { term: "-P", desc: "EXPOSE된 포트를 임의 호스트 포트에 매핑." },
      { term: "EXPOSE", desc: "문서화일 뿐, 실제로 포트를 열지 않는다." },
    ],
    code: [
      {
        file: "ports.sh",
        lang: "Docker",
        code: `# 같은 이미지를 포트만 바꿔 두 개 실행
docker run -d --name api-a -p 8081:8080 my-api:1.4.0
docker run -d --name api-b -p 8082:8080 my-api:1.4.0
docker port api-a                 # 8080/tcp -> 0.0.0.0:8081

# DB는 로컬에서만
docker run -d --name db -p 127.0.0.1:5432:5432 postgres:17

# 접속 안 될 때 점검
docker ps --format '{{.Names}} {{.Ports}}'
docker exec api-a ss -tlnp        # 앱이 0.0.0.0:8080 인가? 127.0.0.1:8080 이면 외부에서 안 됨
curl -v localhost:8081/actuator/health
sudo lsof -i :8081                # 호스트 포트 충돌 확인

# Compose
# ports:
#   - "127.0.0.1:5432:5432"`,
      },
    ],
    points: [
      "컨테이너 안 앱은 0.0.0.0에 바인딩한다.",
      "DB·Redis 같은 내부 서비스는 포트를 열지 않거나 127.0.0.1로 제한한다.",
      "EXPOSE는 문서일 뿐이다. 실제 공개는 -p.",
    ],
    qa: [
      { q: "Dockerfile의 EXPOSE와 docker run -p의 차이는?", a: "EXPOSE는 이 이미지가 어떤 포트를 사용하는지 알려 주는 메타데이터로 실제로 포트를 열지 않습니다. docker run -p는 호스트 포트와 컨테이너 포트를 연결하는 NAT 규칙을 만들어 외부에서 접근 가능하게 합니다." },
    ],
    related: ["브리지 네트워크", "IP와 포트", "VPC와 보안그룹"],
  },

  "볼륨과 바인드 마운트": {
    summary: "컨테이너의 쓰기 레이어는 컨테이너를 지우면 사라진다. 데이터를 보존하려면 Docker가 관리하는 볼륨(named volume)이나 호스트 디렉터리를 그대로 연결하는 바인드 마운트를 쓴다. DB 데이터는 볼륨, 개발 중 소스 코드 공유는 바인드 마운트가 일반적이다.",
    level: "기초",
    tags: ["Docker", "스토리지"],
    updated: "2026-12-10",
    analogy: "컨테이너는 렌터카다. 반납(삭제)하면 차 안에 둔 물건은 사라진다. 볼륨은 렌터카 회사가 관리하는 개인 사물함이라 다음 차를 빌려도 그대로 있고, 바인드 마운트는 내 집 창고 문을 차에 직접 연결한 것이다.",
    why: "DB 컨테이너를 볼륨 없이 띄우면 컨테이너 재생성(이미지 업데이트) 순간 데이터가 전부 사라진다. 반대로 바인드 마운트는 호스트 경로·권한에 의존해 환경마다 동작이 달라질 수 있다.",
    flow: [
      { title: "데이터 성격 파악", desc: "영속 데이터(DB), 설정 파일, 개발 소스, 임시 파일?" },
      { title: "볼륨", desc: "-v pgdata:/var/lib/postgresql/data (Docker가 위치 관리)." },
      { title: "바인드 마운트", desc: "-v $(pwd)/src:/app/src (호스트 경로 그대로)." },
      { title: "읽기 전용", desc: ":ro로 설정 파일을 수정 불가하게." },
      { title: "백업", desc: "볼륨을 임시 컨테이너로 tar 백업." },
    ],
    flowNote: "바인드 마운트는 호스트 디렉터리로 컨테이너 디렉터리를 \"덮는다\". 이미지 안에 있던 파일은 마운트하는 동안 보이지 않는다.",
    concepts: [
      { term: "named volume", desc: "docker volume create로 만든 Docker 관리 저장소." },
      { term: "bind mount", desc: "호스트의 특정 경로를 연결." },
      { term: "tmpfs", desc: "메모리에만 저장, 컨테이너 종료 시 삭제." },
      { term: "--mount", desc: "-v보다 명시적인 문법(type=, source=, target=)." },
    ],
    code: [
      {
        file: "volumes.sh",
        lang: "Docker",
        code: `# DB 데이터는 볼륨
docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:17
docker rm -f db && docker run -d --name db -v pgdata:/var/lib/postgresql/data postgres:17
# → 데이터 유지

# 설정 파일은 읽기 전용 바인드 마운트
docker run -d -v $(pwd)/nginx.conf:/etc/nginx/nginx.conf:ro -p 80:80 nginx

# 명시적 문법
docker run -d --mount type=volume,source=pgdata,target=/var/lib/postgresql/data postgres:17

# 볼륨 백업
docker run --rm -v pgdata:/data -v $(pwd):/backup alpine \\
  tar czf /backup/pgdata-$(date +%F).tgz -C /data .

docker volume ls
docker volume inspect pgdata
docker volume prune               # 연결 안 된 볼륨 삭제 (주의)`,
      },
    ],
    points: [
      "DB·업로드 파일 같은 상태는 반드시 볼륨에.",
      "운영 DB는 컨테이너 볼륨보다 관리형 DB(RDS 등)를 우선 고려한다.",
      "docker volume prune·compose down -v는 데이터를 지운다. 실행 전 확인한다.",
    ],
    qa: [
      { q: "Docker 볼륨과 바인드 마운트의 차이는?", a: "볼륨은 Docker가 관리하는 저장 영역으로 호스트 경로에 의존하지 않아 이식성이 좋고 백업·드라이버 지원이 있습니다. 바인드 마운트는 호스트의 특정 경로를 컨테이너에 직접 연결해 개발 중 소스 공유에 편하지만 호스트 디렉터리 구조와 권한에 의존합니다." },
    ],
    related: ["컨테이너 생명주기", "Compose로 개발 환경 구성", "RDS"],
  },

  "환경 변수와 시크릿": {
    summary: "같은 이미지를 개발·운영에서 쓰려면 환경마다 다른 설정은 이미지 밖에서 주입해야 한다. 일반 설정은 환경 변수(-e, env_file)로, 비밀번호·API 키 같은 시크릿은 파일 마운트나 시크릿 관리 도구(Compose secrets, AWS Secrets Manager, K8s Secret)로 넣는다.",
    level: "중급",
    tags: ["Docker", "보안", "설정"],
    updated: "2026-12-10",
    analogy: "같은 자동차(이미지)를 여러 운전자가 쓸 때, 좌석 위치(일반 설정)는 버튼으로 바꾸고, 집 열쇠(시크릿)는 차에 붙여 두지 않고 운전자가 그때 주머니에서 꺼내 쓴다.",
    why: "비밀번호를 Dockerfile ENV나 이미지에 넣으면 docker history·inspect로 누구나 볼 수 있다. 환경 변수도 docker inspect, /proc, 에러 로그로 새기 쉬워 민감도에 따라 전달 방식을 나눠야 한다.",
    flow: [
      { title: "분류", desc: "일반 설정(프로필, URL) vs 시크릿(비밀번호, 키)." },
      { title: "일반 설정", desc: "-e, --env-file, Compose environment." },
      { title: "시크릿", desc: "/run/secrets/파일로 마운트하거나 외부 관리 서비스에서 런타임 조회." },
      { title: "앱에서 읽기", desc: "Spring: ${DB_PASSWORD} 또는 spring.config.import=configtree:/run/secrets/." },
      { title: "교체", desc: "시크릿 로테이션 후 재시작 또는 동적 재로딩." },
    ],
    flowNote: ".env 파일은 git에 올리지 않고 .env.example만 커밋한다. 운영 시크릿은 사람 손을 거치지 않게 CI/CD와 시크릿 매니저로 주입한다.",
    concepts: [
      { term: "12-Factor 설정", desc: "설정은 코드가 아니라 환경에 저장." },
      { term: "env_file", desc: "KEY=VALUE 파일을 한 번에 주입." },
      { term: "Compose secrets", desc: "파일을 /run/secrets/ 아래 읽기 전용으로 마운트." },
      { term: "시크릿 매니저", desc: "AWS Secrets Manager, Vault 등. 접근 제어·감사·로테이션." },
    ],
    code: [
      {
        file: "compose.yml",
        lang: "YAML",
        code: `services:
  api:
    image: my-api:1.4.0
    environment:
      SPRING_PROFILES_ACTIVE: prod
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/app
      SPRING_DATASOURCE_USERNAME: app
      # 파일로 마운트된 시크릿을 Spring이 읽게
      SPRING_CONFIG_IMPORT: "optional:configtree:/run/secrets/"
    secrets:
      - spring.datasource.password      # → /run/secrets/spring.datasource.password
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD_FILE: /run/secrets/spring.datasource.password
    secrets:
      - spring.datasource.password

secrets:
  spring.datasource.password:
    file: ./secrets/db_password.txt     # git에 올리지 않는다

# ❌ Dockerfile
# ENV DB_PASSWORD=secret123            → docker history 에 그대로 노출`,
      },
    ],
    points: [
      "이미지에는 어떤 비밀도 넣지 않는다. 같은 이미지가 모든 환경에서 돌아야 한다.",
      "로그·에러 메시지·액추에이터(/env)에 시크릿이 찍히지 않게 마스킹한다.",
      "운영은 시크릿 매니저 + IAM 권한으로, 사람이 비밀 값을 복사해 다니지 않게.",
    ],
    qa: [
      { q: "컨테이너에 DB 비밀번호를 안전하게 전달하는 방법은?", a: "이미지나 Dockerfile에 넣지 않고 실행 시점에 주입합니다. 환경 변수보다 노출 위험이 낮은 파일 마운트 방식의 시크릿(Docker/Compose secrets, Kubernetes Secret 볼륨)을 쓰거나, AWS Secrets Manager·Vault 같은 시크릿 매니저에서 IAM 권한으로 런타임에 조회하며, 주기적으로 로테이션합니다." },
    ],
    related: ["ConfigMap과 Secret", ".dockerignore", "IAM"],
  },

  "헬스체크와 리소스 제한": {
    summary: "헬스체크는 컨테이너가 \"실행 중\"인 것을 넘어 실제로 요청을 처리할 수 있는지 주기적으로 확인하고, 리소스 제한은 컨테이너 하나가 CPU·메모리를 독식해 다른 서비스까지 죽이는 것을 막는다. 둘 다 운영 안정성의 기본이다.",
    level: "중급",
    tags: ["Docker", "운영", "안정성"],
    updated: "2026-12-10",
    analogy: "헬스체크는 직원 출근 체크가 아니라 \"지금 업무 가능한가\" 확인이다. 자리에 앉아 있어도(프로세스 실행) 잠들어 있으면(데드락) 소용없다. 리소스 제한은 공용 냉장고 칸 나누기다. 한 사람이 다 쓰면 모두 굶는다.",
    why: "JVM이 데드락에 빠지거나 DB 연결이 끊겨도 프로세스는 살아 있어 아무도 모른다. 메모리 제한이 없으면 누수 하나가 호스트 전체를 OOM으로 몰아 다른 컨테이너까지 죽인다.",
    flow: [
      { title: "헬스 엔드포인트", desc: "Spring Actuator /actuator/health (liveness·readiness 그룹)." },
      { title: "HEALTHCHECK", desc: "주기·타임아웃·재시도·시작 유예 시간 설정." },
      { title: "상태 반영", desc: "starting → healthy / unhealthy. Compose depends_on 조건으로 활용." },
      { title: "리소스 제한", desc: "--memory, --cpus 또는 Compose deploy.resources." },
      { title: "JVM 연동", desc: "MaxRAMPercentage로 힙을 컨테이너 한도에 맞춤." },
    ],
    flowNote: "Docker 단독 환경에서 unhealthy가 돼도 자동 재시작되지는 않는다. 재시작·트래픽 차단은 오케스트레이터(쿠버네티스 프로브, ECS)나 로드밸런서가 처리한다.",
    concepts: [
      { term: "liveness", desc: "살아 있나? 실패하면 재시작." },
      { term: "readiness", desc: "요청 받을 준비가 됐나? 실패하면 트래픽에서 제외." },
      { term: "start_period", desc: "시작 중 실패를 무시하는 유예 시간." },
      { term: "OOMKilled", desc: "메모리 한도 초과로 강제 종료(종료 코드 137)." },
    ],
    code: [
      {
        file: "compose.yml",
        lang: "YAML",
        code: `services:
  api:
    image: my-api:1.4.0
    environment:
      JAVA_TOOL_OPTIONS: "-XX:MaxRAMPercentage=75"
      MANAGEMENT_ENDPOINT_HEALTH_PROBES_ENABLED: "true"
    healthcheck:
      test: ["CMD", "curl", "-fs", "http://localhost:8080/actuator/health/readiness"]
      interval: 10s
      timeout: 3s
      retries: 3
      start_period: 40s
    deploy:
      resources:
        limits:   { cpus: "1.0", memory: 768M }
        reservations: { memory: 512M }
    depends_on:
      db:
        condition: service_healthy

  db:
    image: postgres:17
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s
      retries: 10

# 확인
# docker inspect --format '{{json .State.Health}}' api | jq
# docker stats`,
      },
    ],
    points: [
      "헬스체크는 가볍게. 무거운 DB 쿼리를 넣으면 헬스체크가 장애를 만든다.",
      "readiness에는 의존성(DB) 확인을, liveness에는 넣지 않는다(DB 장애 시 앱 재시작 폭주 방지).",
      "메모리 제한과 JVM 힙 설정을 함께 맞춘다. 힙 외 메모리(메타스페이스, 스레드)도 고려한다.",
    ],
    qa: [
      { q: "liveness probe와 readiness probe의 차이는?", a: "liveness는 애플리케이션이 살아 있는지 확인해 실패하면 컨테이너를 재시작하고, readiness는 요청을 처리할 준비가 됐는지 확인해 실패하면 재시작 없이 트래픽 대상에서만 제외합니다. DB 같은 외부 의존성 점검은 readiness에 넣어야 의존성 장애 시 불필요한 재시작 연쇄를 막을 수 있습니다." },
    ],
    related: ["Pod와 Deployment", "컨테이너 생명주기", "장애 대응"],
  },

  "이미지 보안 스캔": {
    summary: "이미지 보안 스캔은 컨테이너 이미지 안의 OS 패키지와 라이브러리를 알려진 취약점(CVE) 데이터베이스와 대조해 위험을 찾아 주는 것이다. Trivy, Grype, Docker Scout 같은 도구를 CI에 넣어 심각한 취약점이 있으면 배포를 막는다.",
    level: "중급",
    tags: ["Docker", "보안", "CI/CD"],
    updated: "2026-12-10",
    analogy: "식품 출고 전 성분 검사다. 재료 목록(SBOM)을 뽑아 리콜 대상 원료(CVE) 목록과 대조하고, 위험 등급이 높으면 출고를 멈춘다.",
    why: "베이스 이미지 하나에 수백 개 패키지가 들어 있고, 그중 일부는 이미 알려진 원격 코드 실행 취약점을 갖고 있을 수 있다. 직접 짠 코드가 안전해도 이미지가 뚫리면 소용없다.",
    flow: [
      { title: "이미지 빌드", desc: "CI에서 이미지 생성." },
      { title: "SBOM 생성", desc: "이미지 안 패키지·버전 목록 추출." },
      { title: "CVE 대조", desc: "취약점 DB와 비교해 심각도별 분류." },
      { title: "정책 판단", desc: "CRITICAL·HIGH이고 수정 버전이 있으면 실패 처리." },
      { title: "수정", desc: "베이스 이미지 업데이트, 라이브러리 버전 업, 불필요한 패키지 제거." },
    ],
    flowNote: "취약점 수를 가장 효과적으로 줄이는 방법은 패키지가 적은 베이스 이미지(slim, distroless, chainguard)를 쓰는 것이다.",
    concepts: [
      { term: "CVE", desc: "공개된 보안 취약점 식별 번호." },
      { term: "SBOM", desc: "소프트웨어 구성 목록(Software Bill of Materials)." },
      { term: "심각도", desc: "CRITICAL / HIGH / MEDIUM / LOW (CVSS 기반)." },
      { term: "distroless", desc: "셸·패키지 매니저 없이 런타임만 있는 최소 이미지." },
    ],
    code: [
      {
        file: "scan.yml",
        lang: "YAML",
        code: `# 로컬
# trivy image --severity HIGH,CRITICAL --ignore-unfixed my-api:1.4.0

# GitHub Actions
name: image-scan
on: [push]
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: docker build -t my-api:\${{ github.sha }} .
      - uses: aquasecurity/trivy-action@0.28.0
        with:
          image-ref: my-api:\${{ github.sha }}
          severity: CRITICAL,HIGH
          ignore-unfixed: true          # 수정 버전 없는 것은 제외
          exit-code: "1"                # 발견 시 실패 → 배포 중단
          format: table

# 예외 처리는 근거와 만료일을 남겨서 (.trivyignore)
# CVE-2026-12345   # 해당 기능 미사용, 2027-01-31까지 재검토`,
      },
    ],
    points: [
      "CI에서 자동 스캔하고, 레지스트리(ECR 등)에서 주기 스캔도 켠다.",
      "베이스 이미지를 정기적으로 다시 빌드해 OS 패치를 반영한다.",
      "예외는 근거와 만료일을 남겨 관리한다.",
    ],
    qa: [
      { q: "컨테이너 이미지 보안을 위해 하는 일은?", a: "최소한의 베이스 이미지를 쓰고, 비루트 사용자로 실행하며, 이미지에 비밀을 넣지 않습니다. CI에서 Trivy 같은 도구로 CVE를 스캔해 심각한 취약점이 있으면 배포를 막고, 베이스 이미지를 정기적으로 갱신해 패치를 반영하며, 이미지 서명과 다이제스트 고정으로 공급망 변조를 방지합니다." },
    ],
    related: ["Dockerfile 작성", "GitHub Actions", "환경 변수와 시크릿"],
  },

  "Pod와 Deployment": {
    summary: "Pod는 쿠버네티스에서 배포되는 가장 작은 단위로, 같은 네트워크·스토리지를 공유하는 하나 이상의 컨테이너 묶음이다. Pod는 직접 만들지 않고 Deployment로 \"이 Pod를 N개 유지하라\"고 선언하면, ReplicaSet이 개수를 맞추고 롤링 업데이트로 새 버전을 배포한다.",
    level: "중급",
    tags: ["Kubernetes", "배포"],
    updated: "2026-12-10",
    analogy: "Pod는 배달 오토바이 한 대(기사 + 짐칸), Deployment는 배달 업체 사장이다. 사장에게 \"항상 오토바이 3대 운행\"이라고 말해 두면, 한 대가 고장 나도 자동으로 새 오토바이를 투입하고, 신형으로 바꿀 때도 한 대씩 교체한다.",
    why: "서버에 직접 컨테이너를 띄우면 서버가 죽거나 컨테이너가 죽을 때 사람이 다시 띄워야 한다. 쿠버네티스는 원하는 상태(desired state)를 선언하면 컨트롤러가 현재 상태를 계속 맞춰 준다.",
    flow: [
      { title: "선언", desc: "Deployment YAML에 이미지, replicas, 리소스, 프로브 작성." },
      { title: "적용", desc: "kubectl apply → API 서버에 저장." },
      { title: "스케줄링", desc: "스케줄러가 자원이 맞는 노드에 Pod 배치." },
      { title: "자가 치유", desc: "Pod가 죽으면 ReplicaSet이 새로 생성." },
      { title: "롤링 업데이트", desc: "이미지 변경 시 maxSurge/maxUnavailable에 맞춰 순차 교체, 실패 시 rollout undo." },
    ],
    flowNote: "Pod는 언제든 죽고 새 IP로 다시 태어나는 일회용이다. 그래서 Pod IP로 직접 통신하지 않고 Service를 통해 접근한다.",
    concepts: [
      { term: "Pod", desc: "컨테이너 묶음. localhost와 볼륨을 공유." },
      { term: "ReplicaSet", desc: "지정한 수의 Pod 복제본을 유지." },
      { term: "Deployment", desc: "ReplicaSet을 관리하며 롤링 업데이트·롤백 제공." },
      { term: "requests / limits", desc: "스케줄링 기준 자원 / 사용 상한." },
    ],
    code: [
      {
        file: "deployment.yaml",
        lang: "YAML",
        code: `apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  strategy:
    type: RollingUpdate
    rollingUpdate: { maxSurge: 1, maxUnavailable: 0 }   # 무중단
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/ygnote/api:1.4.0
          ports: [{ containerPort: 8080 }]
          resources:
            requests: { cpu: 250m, memory: 512Mi }
            limits:   { memory: 768Mi }
          readinessProbe:
            httpGet: { path: /actuator/health/readiness, port: 8080 }
            periodSeconds: 5
          livenessProbe:
            httpGet: { path: /actuator/health/liveness, port: 8080 }
            initialDelaySeconds: 30
          lifecycle:
            preStop: { exec: { command: ["sh", "-c", "sleep 10"] } }  # LB에서 빠질 시간

# kubectl apply -f deployment.yaml
# kubectl rollout status deploy/api
# kubectl rollout undo deploy/api
# kubectl get pods -l app=api -o wide
# kubectl logs -f deploy/api`,
      },
    ],
    points: [
      "readinessProbe가 없으면 롤링 업데이트 중 준비 안 된 Pod로 트래픽이 간다.",
      "requests는 꼭 지정한다. 없으면 스케줄링과 HPA가 제대로 동작하지 않는다.",
      "preStop sleep + graceful shutdown으로 배포 중 요청 유실을 막는다.",
    ],
    qa: [
      { q: "Deployment의 롤링 업데이트 동작 방식은?", a: "새 이미지로 변경하면 새 ReplicaSet을 만들고 maxSurge만큼 새 Pod를 추가로 띄운 뒤, readiness를 통과하면 기존 Pod를 maxUnavailable 범위 안에서 하나씩 줄여 나갑니다. 문제가 생기면 kubectl rollout undo로 이전 ReplicaSet으로 되돌릴 수 있습니다." },
    ],
    related: ["Service와 Ingress", "HPA 오토스케일링", "배포 전략"],
  },

  "Service와 Ingress": {
    summary: "Service는 라벨로 선택한 Pod 묶음에 고정된 가상 IP와 DNS 이름을 주고 트래픽을 분산하는 쿠버네티스 리소스다. Ingress는 클러스터 밖의 HTTP(S) 요청을 호스트·경로 규칙에 따라 여러 Service로 라우팅하는 L7 진입점이다.",
    level: "중급",
    tags: ["Kubernetes", "네트워크"],
    updated: "2026-12-10",
    analogy: "Service는 콜센터 대표 번호다. 상담원(Pod)이 바뀌어도 번호는 그대로이고, 전화는 비어 있는 상담원에게 분배된다. Ingress는 건물 안내 데스크다. \"/api 문의는 3층, /admin은 5층\"처럼 방문 목적에 따라 대표 번호들로 연결한다.",
    why: "Pod IP는 재시작할 때마다 바뀌므로 직접 쓸 수 없다. 또 서비스마다 로드밸런서를 따로 만들면 비용이 커진다. Service로 내부 주소를 고정하고, Ingress 하나로 외부 트래픽을 여러 서비스에 나눈다.",
    flow: [
      { title: "Pod 라벨", desc: "app: api 라벨이 붙은 Pod들." },
      { title: "Service", desc: "selector: app=api → ClusterIP와 DNS(api.default.svc.cluster.local)." },
      { title: "엔드포인트", desc: "readiness 통과한 Pod만 대상 목록에 포함." },
      { title: "Ingress", desc: "host/path 규칙 → Service:port." },
      { title: "Ingress Controller", desc: "Nginx·ALB 컨트롤러가 규칙을 실제 프록시 설정으로." },
    ],
    flowNote: "Ingress 리소스만 만들면 아무 일도 안 일어난다. 클러스터에 Ingress Controller가 설치되어 있어야 한다. 최근에는 Ingress의 후속 표준인 Gateway API도 많이 쓴다.",
    concepts: [
      { term: "ClusterIP", desc: "클러스터 내부 전용(기본)." },
      { term: "NodePort", desc: "모든 노드의 특정 포트로 노출." },
      { term: "LoadBalancer", desc: "클라우드 로드밸런서를 생성해 외부 노출." },
      { term: "Gateway API", desc: "Ingress보다 표현력이 높은 차세대 라우팅 API." },
    ],
    code: [
      {
        file: "service-ingress.yaml",
        lang: "YAML",
        code: `apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports:
    - port: 80            # Service 포트
      targetPort: 8080    # 컨테이너 포트
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: web
  annotations:
    cert-manager.io/cluster-issuer: letsencrypt
spec:
  ingressClassName: nginx
  tls:
    - hosts: [ygnote.dev]
      secretName: ygnote-tls
  rules:
    - host: ygnote.dev
      http:
        paths:
          - path: /api
            pathType: Prefix
            backend: { service: { name: api, port: { number: 80 } } }
          - path: /
            pathType: Prefix
            backend: { service: { name: web, port: { number: 80 } } }

# 내부에서는 http://api (같은 네임스페이스) 또는 http://api.default.svc.cluster.local
# kubectl get endpoints api      # 실제 연결된 Pod IP 확인`,
      },
    ],
    points: [
      "Service selector와 Pod 라벨이 안 맞으면 엔드포인트가 비어 503이 난다.",
      "외부 노출은 서비스마다 LoadBalancer보다 Ingress(또는 Gateway) 하나로 모은다.",
      "TLS 인증서는 cert-manager로 자동 발급·갱신한다.",
    ],
    qa: [
      { q: "Kubernetes Service 타입별 차이는?", a: "ClusterIP는 클러스터 내부에서만 접근 가능한 가상 IP를 제공하고, NodePort는 모든 노드의 지정 포트로 외부에서 접근하게 하며, LoadBalancer는 클라우드 제공자의 로드밸런서를 생성해 외부 IP로 노출합니다. HTTP 라우팅이 필요하면 ClusterIP Service 앞에 Ingress를 둡니다." },
    ],
    related: ["Pod와 Deployment", "로드밸런싱", "ALB"],
  },

  "ConfigMap과 Secret": {
    summary: "ConfigMap은 일반 설정 값을, Secret은 비밀번호·토큰 같은 민감 정보를 이미지와 분리해 Pod에 환경 변수나 파일로 주입하는 쿠버네티스 리소스다. Secret은 기본적으로 Base64 인코딩일 뿐 암호화가 아니므로 etcd 암호화·RBAC·외부 시크릿 연동이 필요하다.",
    level: "중급",
    tags: ["Kubernetes", "설정", "보안"],
    updated: "2026-12-10",
    analogy: "ConfigMap은 게시판에 붙인 공지(누구나 봐도 되는 설정), Secret은 잠금 서랍 속 서류다. 다만 쿠버네티스 기본 서랍은 자물쇠가 아니라 봉투(Base64)라, 진짜 자물쇠(암호화·권한)를 따로 채워야 한다.",
    why: "설정을 이미지에 넣으면 환경마다 이미지를 따로 빌드해야 한다. ConfigMap·Secret으로 분리하면 같은 이미지를 dev·prod에 그대로 쓰고, 설정만 바꿔 배포할 수 있다.",
    flow: [
      { title: "생성", desc: "ConfigMap/Secret YAML 또는 kubectl create." },
      { title: "주입 방식 선택", desc: "env/envFrom(환경 변수) 또는 volume(파일)." },
      { title: "Pod 시작", desc: "kubelet이 값을 컨테이너에 전달." },
      { title: "변경", desc: "볼륨 마운트는 잠시 후 파일 갱신, 환경 변수는 재시작해야 반영." },
      { title: "외부 연동", desc: "External Secrets Operator로 AWS Secrets Manager 값을 Secret으로 동기화." },
    ],
    flowNote: "Secret YAML을 git에 그대로 커밋하면 Base64라 누구나 디코딩할 수 있다. Sealed Secrets, SOPS, External Secrets 같은 방식을 쓴다.",
    concepts: [
      { term: "envFrom", desc: "ConfigMap 전체 키를 환경 변수로 주입." },
      { term: "볼륨 마운트", desc: "키마다 파일로. 자동 갱신 지원." },
      { term: "immutable", desc: "변경 불가 설정으로 실수 방지·성능 향상." },
      { term: "External Secrets", desc: "외부 시크릿 매니저 → K8s Secret 동기화." },
    ],
    code: [
      {
        file: "config.yaml",
        lang: "YAML",
        code: `apiVersion: v1
kind: ConfigMap
metadata: { name: api-config }
data:
  SPRING_PROFILES_ACTIVE: prod
  APP_FEATURE_NEW_CHECKOUT: "true"
---
apiVersion: v1
kind: Secret
metadata: { name: api-secret }
type: Opaque
stringData:                     # 평문으로 쓰면 저장 시 Base64 (git 커밋 금지)
  SPRING_DATASOURCE_PASSWORD: change-me
---
# Deployment 일부
spec:
  template:
    spec:
      containers:
        - name: api
          envFrom:
            - configMapRef: { name: api-config }
            - secretRef:    { name: api-secret }
          volumeMounts:
            - { name: tls, mountPath: /etc/tls, readOnly: true }
      volumes:
        - name: tls
          secret: { secretName: api-tls }

# kubectl create secret generic api-secret --from-literal=SPRING_DATASOURCE_PASSWORD=...
# kubectl get secret api-secret -o jsonpath='{.data.SPRING_DATASOURCE_PASSWORD}' | base64 -d
# 설정 변경 후 반영: kubectl rollout restart deploy/api`,
      },
    ],
    points: [
      "Secret은 RBAC로 읽기 권한을 최소화하고 etcd 저장 암호화를 켠다.",
      "환경 변수로 주입한 값은 재시작해야 바뀐다. rollout restart를 배포 절차에 넣는다.",
      "운영 시크릿의 원본은 시크릿 매니저에 두고 클러스터로 동기화한다.",
    ],
    qa: [
      { q: "Kubernetes Secret은 안전한가요?", a: "기본 Secret은 Base64 인코딩일 뿐 암호화가 아니어서 권한만 있으면 쉽게 볼 수 있습니다. etcd 저장 시 암호화(Encryption at Rest)를 켜고, RBAC로 접근을 제한하며, git에는 Sealed Secrets나 SOPS로 암호화해 저장하거나 External Secrets로 외부 시크릿 매니저와 연동해 보완합니다." },
    ],
    related: ["환경 변수와 시크릿", "Pod와 Deployment", "IAM"],
  },

  "HPA 오토스케일링": {
    summary: "HPA(Horizontal Pod Autoscaler)는 CPU·메모리 사용률이나 커스텀 메트릭(요청 수, 큐 길이)을 보고 Deployment의 Pod 수를 자동으로 늘리고 줄인다. Pod를 올릴 노드가 부족하면 Cluster Autoscaler·Karpenter가 노드를 추가한다.",
    level: "중급",
    tags: ["Kubernetes", "확장", "운영"],
    updated: "2026-12-10",
    analogy: "마트 계산대 운영이다. 줄이 길어지면(사용률 상승) 계산대를 더 열고(Pod 증가), 한산하면 닫는다. 계산대를 놓을 공간 자체가 없으면 매장을 넓힌다(노드 추가).",
    why: "트래픽은 시간대·이벤트에 따라 몇 배씩 출렁인다. 고정 개수로 운영하면 피크 때 장애가 나거나 평소에 비용을 낭비한다. 자동 확장은 안정성과 비용을 동시에 잡는 방법이다.",
    flow: [
      { title: "메트릭 수집", desc: "metrics-server가 Pod CPU·메모리 사용량 수집(15초 주기)." },
      { title: "목표 비교", desc: "현재 사용률 / requests 대비 목표(예: 60%)." },
      { title: "복제 수 계산", desc: "desired = ceil(현재 수 × 현재값 / 목표값)." },
      { title: "스케일 조정", desc: "behavior 정책에 따라 증가는 빠르게, 감소는 천천히." },
      { title: "노드 확장", desc: "Pending Pod가 생기면 노드 오토스케일러가 노드 추가." },
    ],
    flowNote: "HPA의 CPU 사용률은 requests 대비 비율이다. requests를 지정하지 않으면 계산할 수 없다.",
    concepts: [
      { term: "HPA", desc: "Pod 수를 수평으로 조절." },
      { term: "VPA", desc: "Pod의 requests/limits 크기를 조절(수직)." },
      { term: "KEDA", desc: "Kafka 랙, SQS 길이 등 이벤트 기반 오토스케일링." },
      { term: "stabilizationWindow", desc: "급격한 증감(플래핑) 방지를 위한 관찰 기간." },
    ],
    code: [
      {
        file: "hpa.yaml",
        lang: "YAML",
        code: `apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata: { name: api }
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 3
  maxReplicas: 20
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }
  behavior:
    scaleUp:
      policies: [{ type: Percent, value: 100, periodSeconds: 30 }]   # 30초마다 최대 2배
    scaleDown:
      stabilizationWindowSeconds: 300                                # 5분 지켜보고 줄이기
      policies: [{ type: Pods, value: 2, periodSeconds: 60 }]

# kubectl get hpa api -w
# kubectl describe hpa api        # 현재 메트릭, 결정 이유

# 부하 테스트로 확인
# k6 run --vus 200 --duration 5m load.js`,
      },
    ],
    points: [
      "JVM은 시작이 느리다. 최소 개수를 넉넉히 두고, 예측 가능한 피크는 미리 늘린다(스케줄 스케일링).",
      "CPU가 아니라 대기열·지연이 병목이면 KEDA나 커스텀 메트릭을 쓴다.",
      "DB 같은 공유 자원은 Pod 수만큼 확장되지 않는다. 커넥션 풀 총량을 함께 계산한다.",
    ],
    qa: [
      { q: "HPA가 Pod 수를 계산하는 방식은?", a: "metrics-server 등에서 수집한 현재 메트릭 평균을 목표값과 비교해 desiredReplicas = ceil(currentReplicas × currentMetric / targetMetric)으로 계산합니다. CPU 사용률은 requests 대비 비율이므로 requests 설정이 필수이며, behavior 정책으로 증감 속도와 안정화 기간을 조절합니다." },
    ],
    related: ["Pod와 Deployment", "수평 확장", "메트릭"],
  },
};
