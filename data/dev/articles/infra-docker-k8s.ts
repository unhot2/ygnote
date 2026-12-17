import type { Article } from "../types";

/** Infra 탭: Docker · Kubernetes */
export const INFRA_DOCKER_K8S_ARTICLES: Record<string, Article> = {
  "컨테이너 vs 가상머신": {
    summary: "가상머신(VM)은 컴퓨터 안에 또 하나의 완전한 컴퓨터(운영체제 포함)를 통째로 띄우는 방식이고, 컨테이너는 내 컴퓨터의 핵심 엔진(운영체제 커널)을 함께 쓰면서 내 앱만 깔끔하게 칸막이로 분리해 실행하는 방식입니다. 그래서 컨테이너는 1초 만에 켜지고 용량도 훨씬 가볍습니다.",
    level: "기초",
    tags: ["Docker", "가상화", "면접"],
    updated: "2026-12-10",
    analogy: "가상머신은 '단독 주택'입니다. 집을 하나 지을 때마다 땅을 파고, 수도관과 전기선을 처음부터 다 따로 깔아야 합니다(운영체제 전체 설치). 반면 컨테이너는 '원룸 아파트'입니다. 건물의 뼈대와 수도·전기 배관(운영체제 핵심)은 건물 전체가 함께 쓰고, 각 세대(컨테이너)는 벽과 현관문으로만 구분해 훨씬 빠르고 싸게 여러 가구를 들일 수 있습니다.",
    why: "개발자가 가장 많이 겪는 문제가 '제 컴퓨터에서는 잘 되는데, 서버에 올리니 안 돼요'입니다. 내 컴퓨터와 서버의 자바 버전, 라이브러리, 설정이 조금씩 다르기 때문입니다. 앱과 실행 환경을 통째로 묶어 배포하려고 가상머신을 쓰자니 너무 무겁고 느려서, 가볍고 빠르게 어디서나 똑같이 돌아가는 컨테이너가 표준이 되었습니다.",
    flow: [
      { title: "가상머신(VM) 구조", desc: "실제 컴퓨터 위에 가상화 프로그램(하이퍼바이저)을 올리고, 그 위에 또 다른 운영체제(게스트 OS)를 통째로 설치한 뒤 앱을 실행합니다." },
      { title: "컨테이너 구조", desc: "실제 컴퓨터의 운영체제(호스트 OS) 위에서 컨테이너 실행 도구가 앱과 필요한 파일만 묶어 바로 실행합니다." },
      { title: "공간 분리 (namespace)", desc: "운영체제의 칸막이 기능(namespace)을 사용해 각 컨테이너가 자신만의 파일·네트워크·프로그램 목록을 가진 것처럼 보이게 분리합니다." },
      { title: "자원 제한 (cgroup)", desc: "운영체제의 할당량 기능(cgroup)으로 '이 컨테이너는 메모리 256MB까지만 써'처럼 CPU와 메모리 상한선을 정해 줍니다." },
    ],
    flowNote: "컨테이너는 호스트 운영체제의 핵심(커널)을 함께 쓰기 때문에, 완전히 다른 운영체제를 통째로 띄우는 가상머신보다는 격리 벽이 얇습니다. 보안 격리가 아주 중요할 때는 가상머신 위에 컨테이너를 올려 두 장점을 함께 씁니다.",
    concepts: [
      { term: "커널(Kernel)", desc: "운영체제에서 CPU·메모리·디스크 같은 하드웨어를 직접 다루는 가장 핵심 엔진입니다." },
      { term: "namespace (공간 분리)", desc: "실제로는 같은 컴퓨터에서 돌지만, 각 컨테이너가 서로의 존재를 못 보게 시야를 가려 주는 칸막이 기능입니다." },
      { term: "cgroup (자원 제한)", desc: "한 컨테이너가 컴퓨터의 CPU나 메모리를 혼자 다 써버리지 않도록 사용량 상한을 걸어 두는 기능입니다." },
      { term: "컨테이너 런타임", desc: "containerd, runc처럼 컨테이너 이미지를 받아 실제로 실행하고 멈추는 엔진 프로그램입니다." },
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
      "컨테이너는 '아주 작은 가상머신'이 아니라 '칸막이 쳐진 일반 프로그램(프로세스)'에 가깝습니다.",
      "리눅스 컨테이너는 호스트의 리눅스 커널을 공유하므로, 윈도우나 맥에서는 내부적으로 작은 리눅스 가상머신을 띄워 그 위에서 컨테이너를 돌립니다.",
      "실무 클라우드 환경(AWS 등)에서는 보안과 관리를 위해 가상머신(EC2) 위에서 컨테이너를 실행하는 조합을 가장 많이 씁니다.",
    ],
    qa: [
      { q: "컨테이너와 가상머신의 가장 큰 차이는 무엇인가요?", a: "운영체제(OS) 전체를 매번 새로 띄우느냐, 핵심 엔진(커널)을 공유하느냐의 차이입니다. 가상머신은 집마다 운영체제를 따로 설치해 무겁고 부팅이 오래 걸리지만 격리가 강합니다. 컨테이너는 운영체제 핵심을 공유하고 칸막이(namespace)와 사용량 제한(cgroup)만 씌워 실행하므로 1초 만에 켜질 만큼 가볍고 빠릅니다." },
    ],
    related: ["이미지와 레이어", "컨테이너 생명주기", "EC2"],
  },

  "이미지와 레이어": {
    summary: "Docker 이미지는 프로그램 실행에 필요한 파일들을 차곡차곡 쌓아 만든 '읽기 전용 설치판(템플릿)'입니다. 이 판은 여러 겹(레이어)으로 나뉘어 있어, 똑같은 겹은 새로 받지 않고 재사용하며, 컨테이너를 실행하면 그 맨 위에 메모장처럼 쓸 수 있는 얇은 층이 하나 올라갑니다.",
    level: "기초",
    tags: ["Docker", "이미지"],
    updated: "2026-12-10",
    analogy: "투명 필름(OHP 필름)을 여러 장 겹쳐 그림을 만드는 것과 같습니다. 맨 아래 필름에는 '리눅스 기본 파일', 두 번째 필름에는 '자바(Java)', 맨 위 필름에는 '내 앱 코드'를 그립니다. 다른 앱을 만들 때도 바닥의 리눅스·자바 필름이 같으면 새로 그리지 않고 그대로 재사용합니다. 컨테이너를 켜는 것은 그 위에 지웠다 썼다 할 수 있는 투명 낙서장을 한 장 더 올리는 셈입니다.",
    why: "이미지가 겹겹이 쌓인 구조(레이어)를 이해해야 '왜 이미지 용량이 갑자기 1GB가 넘었는지', '코드를 고쳤을 때 왜 빌드가 5초 만에 끝나는지', '컨테이너를 지웠더니 안에 저장한 파일이 왜 사라졌는지'를 단번에 이해할 수 있습니다.",
    flow: [
      { title: "바닥 레이어 (베이스 이미지)", desc: "FROM 명령으로 리눅스나 자바가 이미 설치된 기본 이미지를 가져옵니다. 이미 컴퓨터에 있으면 재사용합니다." },
      { title: "추가 레이어 쌓기", desc: "RUN(명령 실행), COPY(파일 복사)를 한 줄 실행할 때마다 바뀐 파일만 새로운 겹(레이어)으로 저장됩니다." },
      { title: "이름표 붙이기 (태그와 다이제스트)", desc: "app:1.4.0 같은 태그(이름표)를 붙입니다. 실제 이미지의 고유 지문은 sha256으로 시작하는 다이제스트 값입니다." },
      { title: "저장소로 주고받기 (push/pull)", desc: "이미지 저장소(레지스트리)에 올리거나 받을 때 전체를 다 보내지 않고, 상대방에게 없는 겹(레이어)만 골라 전송합니다." },
      { title: "컨테이너 실행", desc: "읽기 전용 이미지 맨 위에 쓰기 가능한 얇은 레이어 하나를 얹어 실행합니다. 컨테이너를 삭제하면 이 위층도 함께 사라집니다." },
    ],
    flowNote: "이전 겹(레이어)에서 큰 파일을 만들었다가 다음 겹에서 지워도, 아래 겹에는 그 파일이 그대로 남아 있어 이미지 전체 용량이 줄지 않습니다. 설치와 임시 파일 삭제는 반드시 같은 RUN 명령 한 줄 안에서 함께 해야 합니다.",
    concepts: [
      { term: "이미지 vs 컨테이너", desc: "이미지는 붕어빵 틀(바뀌지 않는 설계도), 컨테이너는 그 틀로 찍어내서 실제로 돌아가는 붕어빵입니다." },
      { term: "다이제스트 (Digest)", desc: "이미지 내용 전체를 암호화 해시로 계산한 고유 지문입니다. 태그(이름표)는 바뀔 수 있어도 다이제스트는 내용이 같으면 절대 변하지 않습니다." },
      { term: "Copy-on-Write (수정 시 복사)", desc: "아래쪽 읽기 전용 레이어의 파일을 수정해야 할 때, 원본은 건드리지 않고 맨 위 쓰기 레이어로 복사해 와서 수정하는 방식입니다." },
      { term: "레지스트리 (Registry)", desc: "Docker Hub, AWS ECR, GitHub GHCR처럼 만든 이미지를 보관하고 내려받는 온라인 이미지 창고입니다." },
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
      "자주 안 바뀌는 것(운영체제, 라이브러리)은 아래층에, 자주 바뀌는 것(내 소스 코드)은 위층에 두어야 빠릅니다.",
      "패키지 설치 후 캐시 파일 삭제는 별도 줄로 나누지 말고 같은 RUN 안에서 &&로 이어서 한 번에 정리하세요.",
      "실제 서비스 배포에서는 내용이 언제든 바뀔 수 있는 latest 태그 대신 1.4.0 같은 명확한 버전 태그나 다이제스트를 사용하세요.",
    ],
    qa: [
      { q: "Docker 이미지를 한 덩어리가 아니라 여러 레이어(겹)로 나누어 저장하는 이유는?", a: "첫째, 여러 이미지가 똑같은 기본 레이어(예: 리눅스, Node.js)를 공유해 디스크 용량을 크게 아낄 수 있습니다. 둘째, 코드 일부만 고쳐 다시 빌드할 때 바뀌지 않은 아래 레이어는 그대로 재사용해 속도가 빠릅니다. 셋째, 서버로 이미지를 보낼 때도 새로 바뀐 레이어만 전송하면 됩니다." },
    ],
    related: ["Dockerfile 작성", "레이어 캐시 최적화", "멀티스테이지 빌드"],
  },

  "컨테이너 생명주기": {
    summary: "컨테이너는 생성(created) → 실행 중(running) → 일시정지/종료(stopped) → 삭제(removed)의 과정을 거칩니다. 컨테이너 안의 대표 프로그램(PID 1)이 끝나면 컨테이너도 곧바로 꺼지며, 정지 명령을 내리면 프로그램이 하던 일을 마무리할 시간(기본 10초)을 준 뒤 강제로 끕니다.",
    level: "기초",
    tags: ["Docker", "운영"],
    updated: "2026-12-10",
    analogy: "연극 무대와 같습니다. 무대를 세팅하고(create), 막을 올려 공연을 시작하고(start), 중간에 잠시 멈추거나(pause), 공연이 끝나고(stop), 마지막에 무대를 철거합니다(rm). 여기서 가장 중요한 것은 '주연 배우(PID 1)'입니다. 주연 배우가 무대 밖으로 나가 버리면(프로세스 종료) 공연 전체가 그 즉시 끝납니다. stop은 '10초 안에 대사를 마무리하고 내려오세요'라고 안내한 뒤, 시간이 지나도 안 내려오면 무대 불을 꺼 버리는 것과 같습니다.",
    why: "초보자가 가장 당황하는 상황이 '컨테이너를 켰는데 1초 만에 꺼져 있어요', '배포할 때마다 진행 중이던 API 요청이 뚝 끊겨요', '종료된 컨테이너가 쌓여 디스크가 꽉 찼어요'입니다. 이 세 가지 모두 컨테이너가 어떻게 태어나고 죽는지(생명주기)를 알면 해결됩니다.",
    flow: [
      { title: "생성 (create)", desc: "이미지를 바탕으로 컨테이너 껍데기와 설정만 만듭니다. 아직 프로그램이 켜진 상태는 아닙니다." },
      { title: "실행 (start / run)", desc: "Dockerfile에 적은 실행 명령(CMD/ENTRYPOINT)이 컨테이너 안의 1번 프로그램(PID 1)으로 시작됩니다." },
      { title: "유지 (running)", desc: "1번 프로그램이 살아 있는 동안만 컨테이너가 켜져 있습니다. 꺼지면 재시작 정책(--restart)에 따라 다시 켜지기도 합니다." },
      { title: "종료 (stop)", desc: "먼저 '정상 종료하세요(SIGTERM)' 신호를 보내고, 기본 10초 동안 끝내지 않으면 '즉시 강제 종료(SIGKILL)'로 끕니다." },
      { title: "삭제 (rm)", desc: "멈춘 컨테이너와 그 안의 임시 쓰기 공간을 완전히 지웁니다. 따로 연결해 둔 저장소(볼륨) 데이터는 남습니다." },
    ],
    flowNote: "Dockerfile에서 CMD java -jar app.jar처럼 따옴표 없이 쓰면 셸(sh) 프로그램이 1번(PID 1) 자리를 차지해, 종료 신호가 실제 자바 앱에 전달되지 않을 수 있습니다. 반드시 대괄호 형태(CMD [\"java\", \"-jar\", \"app.jar\"])로 적어 앱이 직접 종료 신호를 받게 해야 합니다.",
    concepts: [
      { term: "PID 1 (1번 프로세스)", desc: "컨테이너 안에서 가장 먼저 실행되는 대장 프로그램입니다. 이 프로그램이 죽으면 컨테이너도 즉시 꺼집니다." },
      { term: "종료 코드 (Exit Code)", desc: "프로그램이 왜 꺼졌는지 알려 주는 숫자입니다. 0은 정상 종료, 137은 강제 종료(대부분 메모리 부족), 143은 정상 종료 신호(SIGTERM)를 받고 꺼졌다는 뜻입니다." },
      { term: "Graceful Shutdown (우아한 종료)", desc: "종료 신호를 받았을 때 바로 전원을 끄지 않고, 새 요청은 거절하되 이미 처리 중이던 작업은 끝까지 마친 뒤 안전하게 종료하는 방식입니다." },
      { term: "--restart 정책", desc: "컨테이너가 꺼졌을 때 자동으로 다시 켤지 정하는 옵션입니다(always, unless-stopped 등)." },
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
      "CMD와 ENTRYPOINT는 대괄호([\"실행파일\", \"인자\"]) 형식으로 써야 앱이 종료 신호를 제대로 받습니다.",
      "컨테이너가 종료 코드 137(OOMKilled)로 죽었다면, 할당된 메모리가 부족해 운영체제가 강제로 끈 것이니 메모리 제한을 확인하세요.",
      "docker stop -t 30처럼 대기 시간을 앱이 안전하게 마무리하는 시간(Graceful Shutdown)보다 넉넉하게 잡아 주세요.",
    ],
    qa: [
      { q: "컨테이너를 실행하자마자 바로 종료(Exited)되는 이유는 무엇인가요?", a: "컨테이너는 1번 프로그램(PID 1)이 화면 앞에서 계속 실행 중이어야 살아 있습니다. 실행하자마자 끝나는 명령(예: echo)을 넣었거나, 프로그램이 백그라운드로 숨어 버렸거나, 실행 직후 에러(설정 오류, 포트 충돌 등)로 프로그램이 죽었기 때문입니다. docker logs와 종료 코드로 정확한 원인을 확인하면 됩니다." },
    ],
    related: ["필수 명령어 모음", "헬스체크와 리소스 제한", "Pod와 Deployment"],
  },

  "필수 명령어 모음": {
    summary: "Docker를 매일 쓰다 보면 결국 이미지 만들기(build), 내려받기(pull), 컨테이너 켜고 확인하기(run, ps, logs, exec), 끄고 지우기(stop, rm, prune) 몇 가지만 반복해서 씁니다. 특히 실행할 때 붙이는 -d, -p, -v, -e, --name 다섯 가지 옵션만 익히면 절반은 끝입니다.",
    level: "기초",
    tags: ["Docker", "CLI"],
    updated: "2026-12-10",
    analogy: "자동차 기본 운전법과 같습니다. 시동 걸기(run), 계기판 확인(ps, stats), 블랙박스 보기(logs), 보닛 열어 점검하기(exec), 주차하기(stop), 폐차하기(rm). 이 기본 조작만 손에 익으면 웬만한 상황은 다 다룰 수 있습니다.",
    why: "장애가 났을 때 로그를 바로 띄워 보고, 컨테이너 내부에 들어가 설정 파일을 확인하고, 안 쓰는 파일을 정리하는 작업이 막히면 대응이 늦어집니다. 또 실행 옵션을 헷갈리면 포트가 안 열리거나 중요한 데이터가 날아갈 수 있습니다.",
    flow: [
      { title: "이미지 빌드 (build)", desc: "docker build -t my-api:1.4.0 . 명령으로 현재 폴더의 Dockerfile을 읽어 이미지를 만듭니다." },
      { title: "컨테이너 실행 (run)", desc: "docker run -d --name api -p 8080:8080 ... 명령으로 이름·포트·환경변수를 지정해 백그라운드에서 실행합니다." },
      { title: "상태·로그 확인 (ps, logs)", desc: "docker ps로 잘 켜져 있는지 보고, docker logs -f api로 실시간 로그를 추적합니다." },
      { title: "안으로 들어가 점검 (exec)", desc: "docker exec -it api sh 명령으로 실행 중인 컨테이너 내부 터미널에 접속해 파일이나 네트워크를 확인합니다." },
      { title: "중지·삭제·정리 (stop, rm, prune)", desc: "docker stop과 rm으로 컨테이너를 치우고, 쌓인 안 쓰는 이미지·컨테이너는 prune으로 비웁니다." },
    ],
    flowNote: "docker system prune -a --volumes 명령은 당장 쓰지 않는 이미지와 데이터 볼륨까지 한꺼번에 지워 버립니다. 실무 서버에서 함부로 실행하면 보관해 둔 데이터가 날아갈 수 있으니 주의하세요.",
    concepts: [
      { term: "-d / -it", desc: "-d는 백그라운드(뒤쪽)에서 조용히 실행, -it는 내 키보드와 화면을 연결해 대화형 터미널로 실행할 때 씁니다." },
      { term: "-p 호스트:컨테이너", desc: "내 컴퓨터(호스트)의 특정 포트로 들어온 요청을 컨테이너 내부 포트로 연결해 줍니다." },
      { term: "-v (볼륨/폴더 연결)", desc: "컨테이너가 지워져도 데이터가 남도록 외부 저장소나 내 폴더를 컨테이너에 연결합니다." },
      { term: "--rm", desc: "잠깐 테스트하고 끌 때 사용합니다. 컨테이너가 종료되면 자동으로 삭제해 주어 지저분하게 남지 않습니다." },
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
      "컨테이너를 켤 때는 항상 --name으로 알아보기 쉬운 이름을 붙이세요. 그래야 매번 긴 ID를 복사하지 않아도 됩니다.",
      "docker exec로 컨테이너 안에 들어가 파일을 고치더라도, 컨테이너를 새로 만들면 사라집니다. 영구적인 수정은 반드시 Dockerfile이나 코드에 반영하세요.",
      "DB·백엔드·프론트처럼 여러 컨테이너를 매번 긴 docker run 명령어로 띄우기 번거로워지면 Docker Compose 파일로 옮기세요.",
    ],
    qa: [
      { q: "docker run과 docker start는 무엇이 다른가요?", a: "docker run은 설계도(이미지)를 바탕으로 새 컨테이너를 아예 처음부터 만들고 바로 실행합니다. 반면 docker start는 이미 만들어져 있다가 멈춘(Exited) 기존 컨테이너를 다시 깨워 실행할 뿐입니다. 같은 설정으로 계속 run을 치면 컨테이너가 여러 개 새로 생깁니다." },
    ],
    related: ["컨테이너 생명주기", "Dockerfile 작성", "Compose로 개발 환경 구성"],
  },

  "Dockerfile 작성": {
    summary: "Dockerfile은 컨테이너 이미지를 만드는 '조리법(레시피)' 파일입니다. 어떤 기본 환경(FROM)에서 시작해, 어떤 파일을 복사하고(COPY), 어떤 준비 명령을 실행할지(RUN) 순서대로 적습니다. 용량은 작게, 빌드는 빠르게, 실행 권한은 안전하게 만드는 것이 핵심입니다.",
    level: "기초",
    tags: ["Docker", "Dockerfile"],
    updated: "2026-12-10",
    analogy: "도시락 조리법과 같습니다. 어떤 빈 도시락통(베이스 이미지)에, 어떤 반찬을 어떤 순서로 넣고(COPY, RUN), 먹기 전에 어떻게 데우는지(ENTRYPOINT) 순서대로 적어 두는 것입니다. 조리 순서를 잘 짜 두면 반찬 하나만 바꿀 때 밥부터 다시 짓지 않아도 됩니다.",
    why: "원칙 없이 Dockerfile을 쓰면 1GB가 넘는 거대한 이미지가 만들어져 배포가 느려지고, 코드 한 줄만 고쳐도 매번 몇 분씩 다시 빌드되며, 최고 관리자(root) 권한으로 실행되어 해킹에 취약해집니다. 몇 가지 기본 규칙만 지켜도 훨씬 빠르고 안전한 이미지를 만들 수 있습니다.",
    flow: [
      { title: "기본 판 고르기 (FROM)", desc: "공식 이미지 중 용량이 작고 꼭 필요한 기능만 담긴 버전(예: 21-jre, slim, alpine)을 고릅니다." },
      { title: "설치 목록 먼저 복사", desc: "package.json이나 build.gradle 같은 의존성 목록만 먼저 복사해 라이브러리를 설치합니다(캐시 활용)." },
      { title: "소스 복사 및 빌드", desc: "내 소스 코드를 복사해 빌드하고, 빌드 도구는 최종 이미지에서 빼는 멀티스테이지 빌드를 씁니다." },
      { title: "일반 사용자 지정 (USER)", desc: "보안을 위해 관리자(root) 대신 별도의 일반 사용자 계정을 만들어 앱을 실행하게 합니다." },
      { title: "실행 방법 지정 (ENTRYPOINT)", desc: "포트 안내(EXPOSE)와 함께 앱을 실행할 최종 명령을 대괄호 형식으로 적습니다." },
    ],
    flowNote: "ENTRYPOINT는 컨테이너가 켜질 때 무조건 실행되는 고정 명령이고, CMD는 그 뒤에 붙는 기본 옵션(실행할 때 덮어쓰기 가능)입니다. 자바나 웹 서버처럼 정해진 앱을 띄울 때는 ENTRYPOINT [\"java\", \"-jar\", \"/app/app.jar\"] 형태를 많이 씁니다.",
    concepts: [
      { term: "FROM / WORKDIR", desc: "FROM은 기반이 될 이미지를 지정하고, WORKDIR은 앞으로 명령을 실행할 기본 작업 폴더를 정합니다." },
      { term: "COPY vs ADD", desc: "둘 다 파일을 복사하지만 COPY가 훨씬 단순하고 예측 가능해서 권장됩니다. ADD는 압축 자동 해제나 URL 다운로드 기능이 있어 의도치 않게 동작할 수 있습니다." },
      { term: "ARG vs ENV", desc: "ARG는 이미지를 '만드는 중'에만 쓰는 변수이고, ENV는 컨테이너가 '실행될 때'까지 계속 살아 있는 환경 변수입니다." },
      { term: "USER", desc: "컨테이너 내부에서 최고 관리자(root)가 아닌 일반 권한 사용자로 실행하게 해, 뚫리더라도 피해를 줄이는 보안 설정입니다." },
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
      "FROM에는 latest 대신 eclipse-temurin:21-jre처럼 구체적인 버전을 적어 언제 빌드해도 똑같은 결과가 나오게 하세요.",
      "자바 앱을 컨테이너에서 돌릴 때는 -XX:MaxRAMPercentage=75처럼 컨테이너 메모리 한도에 맞춰 메모리를 쓰도록 설정하세요.",
      "hadolint 같은 검사 도구를 쓰면 Dockerfile의 실수나 비효율을 자동으로 찾아 줍니다.",
    ],
    qa: [
      { q: "Dockerfile을 작성할 때 이미지 용량을 줄이는 가장 효과적인 방법은?", a: "첫째, 빌드용 도구(JDK, 컴파일러 등)와 실행용 이미지를 나누는 멀티스테이지 빌드를 쓰세요. 둘째, slim이나 distroless처럼 가벼운 베이스 이미지를 고르세요. 셋째, 임시 파일이나 캐시 정리는 설치 명령과 같은 RUN 줄에서 처리하고, .dockerignore로 불필요한 파일이 복사되지 않게 막으세요." },
    ],
    related: ["멀티스테이지 빌드", "레이어 캐시 최적화", ".dockerignore"],
  },

  "레이어 캐시 최적화": {
    summary: "Docker는 Dockerfile을 위에서 아래로 한 줄씩 실행하면서, 명령어와 복사할 파일이 이전과 똑같으면 새로 작업하지 않고 예전 결과(캐시)를 그대로 꺼내 씁니다. 한 줄이 바뀌면 그 아래 줄은 전부 처음부터 다시 실행되므로, 잘 안 바뀌는 작업을 위쪽에 두고 자주 바뀌는 소스 코드는 아래쪽에 두어야 빌드가 빨라집니다.",
    level: "중급",
    tags: ["Docker", "빌드", "성능"],
    updated: "2026-12-10",
    analogy: "도미노 줄 세우기와 같습니다. 앞쪽 도미노 하나를 건드리면 그 뒤에 세워 둔 도미노까지 전부 다시 세워야 합니다. 매일 손대는 도미노(내 소스 코드)는 맨 마지막 줄에 두어야 앞쪽에 세워 둔 무거운 도미노(라이브러리 다운로드)를 다시 세울 필요가 없습니다.",
    why: "초보자가 흔히 COPY . . (전체 파일 복사)를 맨 위에 쓰고 그 아래에서 npm install을 실행합니다. 이렇게 하면 글자 오타 하나만 고쳐도 매번 수백 개 라이브러리를 새로 다운로드하느라 빌드가 몇 분씩 걸립니다. 순서를 바꾸는 것만으로 5분 걸리던 빌드가 10초로 줄어듭니다.",
    flow: [
      { title: "캐시 일치 검사", desc: "Docker는 각 줄의 명령어 글자와 복사 대상 파일의 내용이 이전 빌드와 100% 같은지 확인합니다." },
      { title: "라이브러리 목록만 먼저 복사", desc: "package.json이나 build.gradle처럼 잘 안 바뀌는 파일만 먼저 COPY한 뒤 라이브러리를 설치합니다." },
      { title: "소스 코드는 나중에 복사", desc: "그다음에 내 소스 코드를 COPY하고 빌드합니다. 코드만 고쳤다면 앞 단계 라이브러리 설치는 건너뜁니다." },
      { title: "캐시 폴더 유지 (--mount)", desc: "RUN --mount=type=cache를 쓰면 패키지 다운로드 임시 폴더를 이미지 밖 캐시에 보관해 재빌드 때도 빠르게 재사용합니다." },
      { title: "CI 서버에서도 캐시 공유", desc: "GitHub Actions 같은 배포 서버는 매번 새 컴퓨터에서 돌기 때문에, 원격 캐시(--cache-from/to) 옵션을 켜야 빨라집니다." },
    ],
    flowNote: "RUN apt-get update처럼 인터넷에서 최신 목록을 받아오는 명령이라도, Dockerfile 글자 자체가 바뀌지 않으면 Docker는 예전 캐시를 그대로 씁니다. OS 패키지를 최신으로 다시 받고 싶을 때는 --no-cache 옵션을 주거나 버전을 올려 캐시를 의도적으로 깨뜨려야 합니다.",
    concepts: [
      { term: "캐시 무효화", desc: "특정 단계의 파일이나 명령이 바뀌면 그 단계부터 그 아래 모든 단계까지 캐시를 버리고 새로 실행하는 현상입니다." },
      { term: "BuildKit", desc: "최신 Docker의 빌드 엔진입니다. 안 쓰는 단계를 건너뛰거나 병렬로 빌드하고 캐시 마운트를 지원합니다." },
      { term: "--mount=type=cache", desc: "최종 이미지 용량에는 포함시키지 않으면서, 빌드 속도만 높이기 위해 패키지 캐시 폴더를 잠깐 빌려 쓰는 기능입니다." },
      { term: "원격 캐시 (cache-from / cache-to)", desc: "빌드할 때마다 초기화되는 CI(자동 배포) 환경에서 이전 빌드의 레이어를 저장소에 올려 두고 다시 꺼내 쓰는 방식입니다." },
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
      "Dockerfile 작성 순서는 '가장 안 바뀌는 것 → 가장 자주 바뀌는 것' 순서가 철칙입니다.",
      ".dockerignore 파일이 없으면 로그 파일이나 README만 고쳐도 COPY . . 캐시가 깨져 버립니다.",
      "GitHub Actions 같은 CI 도구를 쓸 때는 type=gha 같은 원격 캐시 설정을 꼭 붙여 주세요.",
    ],
    qa: [
      { q: "Docker 빌드 캐시가 깨져서 처음부터 다시 빌드되는 이유는 무엇인가요?", a: "Docker는 위에서 아래로 내려오며 명령어 문자열이나 COPY로 가져오는 파일 내용이 조금이라도 바뀌었는지 검사합니다. 그중 하나라도 달라지면 그 줄부터 아래에 있는 모든 줄의 캐시가 한꺼번에 무효화됩니다. 그래서 자주 수정되는 소스 코드는 최대한 아래쪽에 복사해야 합니다." },
    ],
    related: ["이미지와 레이어", ".dockerignore", "GitHub Actions"],
  },

  ".dockerignore": {
    summary: ".dockerignore는 docker build를 실행할 때 Docker에게 보내는 작업 폴더(빌드 컨텍스트)에서 빼고 싶은 파일 목록을 적는 파일입니다. node_modules, 빌드 결과 폴더, .git, 그리고 비밀번호가 든 .env 파일을 제외하면 빌드 속도가 빨라지고 보안 사고도 막을 수 있습니다.",
    level: "기초",
    tags: ["Docker", "보안"],
    updated: "2026-12-10",
    analogy: "이삿짐을 쌀 때 이사업체에 미리 건네주는 '이건 싣지 마세요' 목록입니다. 목록을 안 주면 쓰레기통이나 집 현관 열쇠(.env 비밀번호)까지 트럭에 통째로 실려 가 버립니다.",
    why: "Dockerfile에 무심코 적은 COPY . . 한 줄 때문에 내 컴퓨터에 있던 .env 파일(DB 비밀번호, API 키)이나 .git 기록까지 이미지 안에 그대로 들어갈 수 있습니다. 이 이미지를 외부에 올리면 비밀번호가 그대로 유출됩니다. 또 수백 MB짜리 node_modules 폴더를 매번 전송하면 빌드 시작부터 한세월이 걸립니다.",
    flow: [
      { title: "빌드 시작", desc: "docker build . 을 실행하면 Docker가 현재 폴더 파일들을 모아 빌드 엔진으로 보낼 준비를 합니다." },
      { title: ".dockerignore 걸러내기", desc: "목록에 적힌 폴더나 파일(node_modules, .env 등)은 아예 보내지 않고 건너뜁니다." },
      { title: "COPY 실행", desc: "걸러지고 남은 파일들만 Dockerfile의 COPY 명령으로 이미지 안에 들어갑니다." },
      { title: "캐시 보호", desc: "README.md나 테스트 파일처럼 앱 실행과 무관한 파일을 고쳐도 빌드 캐시가 깨지지 않습니다." },
    ],
    flowNote: "빌드할 때 화면에 뜨는 'transferring context: 350MB' 같은 숫자를 보면 .dockerignore가 잘 작동하는지 바로 알 수 있습니다. 몇 MB 수준으로 줄어들어야 정상입니다.",
    concepts: [
      { term: "빌드 컨텍스트", desc: "docker build . 의 마지막 점(.) 위치에 있는 파일 묶음 전체를 말합니다." },
      { term: "제외 패턴 (!예외)", desc: ".gitignore와 같은 규칙으로 파일명이나 폴더를 적고, 꼭 넣어야 하는 파일(예: !.env.example)은 앞에 느낌표(!)를 붙입니다." },
      { term: "비밀 파일", desc: ".env, *.pem, credentials.json처럼 이미지에 들어가면 절대 안 되는 인증서나 비밀번호 파일입니다." },
      { term: "빌드 시크릿 (--secret)", desc: "비공개 라이브러리 설치 등 빌드 중에만 잠깐 비밀번호가 필요하다면, 이미지 레이어에 흔적이 남지 않는 --secret 옵션을 써야 합니다." },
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
      "새 프로젝트에 Dockerfile을 만들 때 무조건 .dockerignore도 세트로 같이 만드세요.",
      "혹시 비밀번호가 들어간 이미지가 이미 외부 저장소에 올라갔다면, 이미지를 지우는 것만으로는 부족하니 반드시 비밀번호를 새로 발급해 교체하세요.",
      "빌드할 때만 잠깐 쓰는 비밀번호는 ARG나 ENV에 적지 말고 build secret 기능으로 안전하게 넘기세요.",
    ],
    qa: [
      { q: ".dockerignore 파일을 꼭 만들어야 하는 이유는 무엇인가요?", a: "첫째, node_modules나 빌드 폴더 같은 거대한 찌꺼기를 빼서 빌드 속도를 높이기 위해서입니다. 둘째, .env나 개인 키 같은 민감한 정보가 COPY . . 에 휩쓸려 이미지에 유출되는 것을 막아 줍니다. 셋째, 상관없는 파일을 수정했을 때 빌드 캐시가 불필요하게 깨지는 것도 방지합니다." },
    ],
    related: ["Dockerfile 작성", "레이어 캐시 최적화", "환경 변수와 시크릿"],
  },

  "브리지 네트워크": {
    summary: "Docker 브리지 네트워크는 내 컴퓨터 안에 보이지 않는 가상 공유기(스위치)를 하나 만들어, 그 안에 연결된 컨테이너끼리 서로 통신하게 해 주는 기능입니다. 직접 만든 브리지 네트워크에 함께 넣어 두면 복잡한 IP 숫자 대신 컨테이너 이름(예: db)만으로 서로를 찾아 연결할 수 있습니다.",
    level: "중급",
    tags: ["Docker", "네트워크"],
    updated: "2026-12-10",
    analogy: "회사 사무실의 내선 전화망과 같습니다. 같은 부서(같은 네트워크) 직원끼리는 '김 대리님(컨테이너 이름)' 하고 내선 번호로 바로 통화할 수 있고, 다른 층(다른 네트워크) 직원은 연결되지 않아 보안이 지켜집니다. 건물 밖에서 걸려 오는 전화만 대표 번호(포트 매핑)를 통해 들어옵니다.",
    why: "초보자가 가장 많이 헷갈리는 부분이 '앱 컨테이너에서 DB에 접속하려고 localhost:5432를 적었는데 연결이 안 돼요'입니다. 컨테이너 안에서의 localhost는 내 컴퓨터 전체가 아니라 '그 컨테이너 자기 자신'을 뜻하기 때문입니다. 컨테이너끼리 통신하려면 같은 네트워크에 묶고 이름으로 불러야 합니다.",
    flow: [
      { title: "가상 네트워크 만들기", desc: "docker network create app-net 명령으로 우리 앱 전용 가상 공유기를 만듭니다(Docker Compose는 자동으로 만들어 줍니다)." },
      { title: "컨테이너 연결하기", desc: "앱(api)과 DB(db) 컨테이너를 실행할 때 --network app-net 옵션을 주어 같은 망에 꽂습니다." },
      { title: "이름으로 주소 찾기 (내장 DNS)", desc: "앱이 'db'라는 주소로 접속을 시도하면, Docker 내장 주소록(DNS)이 db 컨테이너의 실제 내부 IP(예: 172.18.0.3)를 자동으로 찾아 줍니다." },
      { title: "내부 통신", desc: "같은 네트워크 안에서는 외부에 포트를 열지(-p) 않아도 컨테이너 고유 포트(db:5432)로 바로 통신합니다." },
      { title: "외부 통신과 격리", desc: "다른 네트워크에 속한 컨테이너는 서로 볼 수 없으며, 밖에서 들어오는 요청은 -p로 열어 둔 포트만 통과합니다." },
    ],
    flowNote: "옵션 없이 실행할 때 기본으로 붙는 default bridge(docker0)에서는 컨테이너 이름으로 서로를 찾을 수 없습니다. 반드시 docker network create로 사용자 정의 네트워크를 만들어 연결하세요.",
    concepts: [
      { term: "bridge 네트워크", desc: "한 컴퓨터 안에서 컨테이너끼리 통신할 수 있도록 만들어 주는 가장 기본적인 가상 네트워크 방식입니다." },
      { term: "host 네트워크", desc: "컨테이너의 네트워크 칸막이를 아예 없애고 내 컴퓨터의 네트워크를 그대로 함께 쓰는 방식입니다(성능은 빠르지만 격리가 안 됩니다)." },
      { term: "내장 DNS (127.0.0.11)", desc: "사용자 정의 네트워크 안에서 'db'나 'redis' 같은 컨테이너 이름을 실제 IP 주소로 번역해 주는 Docker 내부 전화번호부입니다." },
      { term: "host.docker.internal", desc: "컨테이너 안에서 내 진짜 컴퓨터(호스트 PC)에 띄워 둔 프로그램에 접속해야 할 때 쓰는 특수 이름입니다." },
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
      "컨테이너끼리 연결할 때는 localhost가 아니라 '컨테이너 이름 + 컨테이너 원래 포트(예: db:5432)'를 쓰세요.",
      "DB나 Redis처럼 밖에서 직접 접속할 필요가 없는 컨테이너는 -p 옵션으로 포트를 열지 않아야 안전합니다.",
      "네트워크를 front-net, back-net처럼 나누어 두면, 해킹당하기 쉬운 앞단에서 DB로 직접 접근하는 것을 원천 차단할 수 있습니다.",
    ],
    qa: [
      { q: "Docker 컨테이너끼리 통신할 때 localhost를 쓰면 안 되는 이유와 올바른 방법은?", a: "각 컨테이너는 자기만의 독립된 네트워크 공간을 가지므로, 컨테이너 안에서 localhost는 그 컨테이너 자기 자신을 가리킵니다. 따라서 앱 컨테이너에서 DB 컨테이너로 접속하려면 둘을 같은 사용자 정의 브리지 네트워크(--network)에 연결한 뒤, localhost 대신 DB 컨테이너 이름(예: db:5432)으로 접속해야 합니다." },
    ],
    related: ["포트 매핑", "Compose로 개발 환경 구성", "Service와 Ingress"],
  },

  "포트 매핑": {
    summary: "포트 매핑(-p 바깥포트:안쪽포트)은 내 컴퓨터(호스트)의 특정 문으로 들어온 접속을 컨테이너 안쪽의 문으로 연결해 주는 다리입니다. 컨테이너는 기본적으로 외부와 차단되어 있어, 브라우저나 외부에서 접속하려면 반드시 포트를 연결해 주어야 합니다.",
    level: "기초",
    tags: ["Docker", "네트워크"],
    updated: "2026-12-10",
    analogy: "아파트 공동 현관의 인터폰 호출 번호와 같습니다. 외부 택배 기사가 공동 현관에서 '8081번'을 누르면, 경비실 시스템이 '101동 8080호(컨테이너 내부 포트)'로 전화를 연결해 줍니다. 집 안 호수(컨테이너 포트 8080)가 똑같은 컨테이너를 여러 개 띄워도, 공동 현관 호출 번호(8081, 8082)만 다르게 주면 겹치지 않습니다.",
    why: "'컨테이너는 에러 없이 떴는데 브라우저에서 localhost:8080 접속이 안 돼요'의 90%는 포트 매핑을 빠뜨렸거나, 앱이 127.0.0.1(자기 자신만 허용)으로 떠 있어서 발생합니다. 반대로 DB 포트(5432)를 무심코 -p 5432:5432로 열어 두면 전 세계 인터넷에 내 DB 문이 활짝 열릴 수 있습니다.",
    flow: [
      { title: "컨테이너 안 앱 대기", desc: "컨테이너 안의 웹 서버가 모든 접속을 받을 수 있도록 0.0.0.0:8080 주소로 귀를 열어 둡니다." },
      { title: "포트 연결 설정 (-p)", desc: "docker run -p 8081:8080을 주면 내 컴퓨터의 8081번 포트를 컨테이너의 8080번 포트와 이어 줍니다." },
      { title: "전달 규칙 자동 등록", desc: "Docker가 운영체제 네트워크 규칙(iptables)을 추가해 8081로 들어온 패킷을 컨테이너로 넘깁니다." },
      { title: "브라우저 접속", desc: "사용자가 http://내IP:8081로 접속하면 컨테이너 안의 8080번 앱이 응답합니다." },
    ],
    flowNote: "주의할 점! Docker가 자동으로 추가하는 네트워크 규칙은 리눅스 기본 방화벽(ufw)보다 먼저 작동할 때가 많습니다. 그래서 방화벽으로 5432 포트를 막아 뒀다고 생각해도 -p 5432:5432를 쓰면 외부에서 뚫릴 수 있습니다. 로컬에서만 쓸 포트는 -p 127.0.0.1:5432:5432처럼 앞을 막아 두세요.",
    concepts: [
      { term: "-p 8081:8080", desc: "내 컴퓨터(호스트)의 8081번 포트로 들어온 요청을 컨테이너 안의 8080번 포트로 전달합니다." },
      { term: "-p 127.0.0.1:5432:5432", desc: "외부 인터넷에서는 막고, 오직 내 컴퓨터 안에서만 접속할 수 있도록 제한하는 안전한 포트 매핑입니다." },
      { term: "0.0.0.0 vs 127.0.0.1", desc: "컨테이너 안 앱이 127.0.0.1에 묶여 있으면 외부 연결을 거부합니다. 바깥 요청을 받으려면 0.0.0.0으로 띄워야 합니다." },
      { term: "EXPOSE", desc: "Dockerfile에 '이 앱은 8080 포트를 씁니다'라고 적어 두는 안내 메모일 뿐, 실제로 포트를 열어 주지는 않습니다." },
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
      "컨테이너 안에서 실행하는 웹 서버는 127.0.0.1이 아니라 반드시 0.0.0.0 주소를 바라보게 띄우세요.",
      "DB나 Redis 같은 내부 도구는 아예 -p를 빼거나 127.0.0.1:5432:5432 형태로 로컬에서만 접근하게 막으세요.",
      "Dockerfile에 EXPOSE 8080을 적었더라도 실제 접속을 열려면 실행할 때 꼭 -p 옵션을 주어야 합니다.",
    ],
    qa: [
      { q: "Dockerfile의 EXPOSE와 docker run -p는 어떻게 다른가요?", a: "EXPOSE는 '이 이미지는 내부적으로 8080 포트를 사용합니다'라고 알려 주는 설명서(메모)일 뿐 실제로 문을 열어 주지는 않습니다. 실제로 내 컴퓨터나 외부에서 컨테이너로 들어올 수 있게 통로를 여는 것은 docker run -p 옵션입니다." },
    ],
    related: ["브리지 네트워크", "IP와 포트", "VPC와 보안그룹"],
  },

  "볼륨과 바인드 마운트": {
    summary: "컨테이너 안의 공간은 일회용이라, 컨테이너를 지우고 새로 만들면 그 안에 저장한 파일도 함께 사라집니다. DB 데이터나 로그를 영구히 남기려면 Docker가 관리하는 전용 창고(볼륨)를 붙이거나, 내 컴퓨터의 특정 폴더를 그대로 연결(바인드 마운트)해야 합니다.",
    level: "기초",
    tags: ["Docker", "스토리지"],
    updated: "2026-12-10",
    analogy: "컨테이너는 '렌터카'와 같습니다. 차를 반납(컨테이너 삭제)하면 조수석에 놓고 내린 물건도 함께 사라집니다. 반면 '볼륨'은 렌터카 회사가 따로 맡아 두는 개인 사물함이라 새 차를 빌려도 물건이 그대로 남아 있고, '바인드 마운트'는 내 집 창고 문을 차 트렁크에 직접 붙여 실시간으로 짐을 공유하는 방식입니다.",
    why: "DB 컨테이너를 볼륨 연결 없이 실행했다가, 버전 업그레이드를 하려고 컨테이너를 지우고 다시 띄우는 순간 그동안 쌓인 회원·주문 데이터가 전부 증발하는 사고가 납니다. 반대로 개발할 때는 코드를 고칠 때마다 이미지를 새로 굽기 번거로우니 내 컴퓨터 소스 폴더를 바인드 마운트로 연결해 바로 반영되게 합니다.",
    flow: [
      { title: "데이터 성격 나누기", desc: "계속 남아야 할 데이터(DB, 업로드 파일)인지, 개발 중 자주 고치는 소스 코드인지 구분합니다." },
      { title: "볼륨 연결 (Named Volume)", desc: "-v pgdata:/var/lib/postgresql/data처럼 이름 붙은 전용 저장소를 연결해 컨테이너를 지워도 데이터가 남게 합니다." },
      { title: "폴더 직접 연결 (Bind Mount)", desc: "-v $(pwd)/src:/app/src처럼 내 컴퓨터의 특정 폴더 경로를 컨테이너 폴더와 똑같이 동기화합니다." },
      { title: "읽기 전용 보호 (:ro)", desc: "설정 파일 등을 연결할 때 끝에 :ro(Read Only)를 붙이면 컨테이너가 실수로 원본 파일을 망가뜨리지 못합니다." },
      { title: "안전한 백업", desc: "임시 컨테이너를 잠깐 띄워 볼륨 안의 데이터를 압축 파일(tar)로 떠서 백업합니다." },
    ],
    flowNote: "바인드 마운트를 쓰면 내 컴퓨터 폴더가 컨테이너 내부 폴더를 '덮어써서' 가려 버립니다. 그래서 원래 이미지 안에 들어 있던 파일들은 마운트되어 있는 동안 보이지 않게 됩니다.",
    concepts: [
      { term: "Named Volume (볼륨)", desc: "Docker가 내 컴퓨터 어딘가에 안전하게 관리해 주는 전용 저장 공간입니다. 경로를 신경 쓰지 않아도 되어 운영 DB나 데이터 보관에 좋습니다." },
      { term: "Bind Mount (바인드 마운트)", desc: "내 컴퓨터의 원하는 폴더 경로를 컨테이너에 그대로 연결하는 방식입니다. 개발 중 소스 코드 실시간 반영이나 설정 파일 주입에 편리합니다." },
      { term: "tmpfs", desc: "디스크가 아니라 메모리(RAM)에만 잠깐 데이터를 저장하는 방식입니다. 속도가 아주 빠르고 컨테이너가 꺼지면 깔끔하게 사라집니다." },
      { term: "--mount 옵션", desc: "-v보다 길지만 type, source, target을 명확히 적어 실수를 줄여 주는 권장 문법입니다." },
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
      "DB 데이터나 사용자가 올린 이미지 파일처럼 사라지면 안 되는 데이터는 반드시 볼륨에 저장하세요.",
      "실제 서비스(운영 환경)의 DB는 직접 컨테이너 볼륨으로 관리하기보다 AWS RDS 같은 클라우드 관리형 DB를 쓰는 편이 백업·복구에 훨씬 안전합니다.",
      "docker volume prune이나 docker compose down -v 명령은 보관 중인 데이터까지 싹 지워 버리므로 실행 전 꼭 확인하세요.",
    ],
    qa: [
      { q: "Docker 볼륨(Volume)과 바인드 마운트(Bind Mount) 중 언제 무엇을 쓰나요?", a: "볼륨은 Docker가 자체적으로 관리하는 저장 공간이라 윈도우·맥·리눅스 어디서나 호환되고 백업이 쉬워 DB 데이터처럼 오래 보관해야 할 파일에 씁니다. 바인드 마운트는 내 컴퓨터의 특정 폴더를 그대로 연결하므로 개발 중 소스 코드를 고치자마자 컨테이너에 반영하거나 설정 파일을 직접 넣어 줄 때 유용합니다." },
    ],
    related: ["컨테이너 생명주기", "Compose로 개발 환경 구성", "RDS"],
  },

  "환경 변수와 시크릿": {
    summary: "똑같은 컨테이너 이미지 하나를 개발 서버에서도 쓰고 실제 운영 서버에서도 쓰려면, 환경마다 달라지는 값(DB 주소, 비밀번호 등)은 이미지 안에 박아 두지 말고 실행할 때 바깥에서 넣어 주어야 합니다. 일반 설정은 환경 변수로, 비밀번호·API 키 같은 민감한 정보는 시크릿(파일 마운트나 전용 관리 도구)으로 안전하게 전달합니다.",
    level: "중급",
    tags: ["Docker", "보안", "설정"],
    updated: "2026-12-10",
    analogy: "공유 자동차를 여러 사람이 타는 것과 같습니다. 자동차 자체(이미지)는 똑같지만, 운전자가 탈 때마다 의자 높이(일반 설정)는 버튼으로 조절합니다. 반면 내 집 현관 열쇠(비밀번호·시크릿)는 차 안에 붙여 두지 않고, 운전자가 그때그때 주머니에서 꺼내 씁니다.",
    why: "Dockerfile에 ENV DB_PASSWORD=1234처럼 비밀번호를 직접 적어 두면 이미지를 받아 본 사람 누구나 docker history 명령어로 비밀번호를 훔쳐볼 수 있습니다. 일반 환경 변수도 에러 로그나 시스템 점검 창에 통째로 찍혀 유출되는 일이 흔하므로, 중요도에 따라 전달 방식을 나누어야 합니다.",
    flow: [
      { title: "일반 설정과 비밀 구분", desc: "외부에 보여도 괜찮은 설정(프로필, 포트, 서버 주소)과 절대 새면 안 되는 시크릿(DB 비밀번호, API 키)을 나눕니다." },
      { title: "일반 설정 주입", desc: "실행 시 -e 옵션이나 .env 파일(--env-file)로 환경 변수를 넣어 줍니다." },
      { title: "시크릿 안전하게 전달", desc: "비밀번호는 환경 변수 대신 읽기 전용 파일(/run/secrets/...)로 마운트하거나, AWS Secrets Manager 같은 전용 보관함에서 실행 중에 받아옵니다." },
      { title: "앱에서 읽어 오기", desc: "Spring 같은 앱이 환경 변수나 마운트된 시크릿 파일을 읽어 DB에 접속합니다." },
      { title: "비밀번호 주기적 교체", desc: "비밀번호를 바꾸더라도 이미지를 다시 만들 필요 없이 시크릿만 갈아끼우고 컨테이너를 재시작합니다." },
    ],
    flowNote: "로컬 개발용으로 만든 .env 파일은 절대 Git에 올리지 마세요. 대신 비밀번호 값을 비워 둔 .env.example 파일만 공유해 어떤 항목이 필요한지만 알려 주어야 합니다.",
    concepts: [
      { term: "12-Factor 설정 원칙", desc: "실행 환경마다 바뀌는 설정은 코드 안에 적지 말고, 실행 시점의 환경에서 주입해야 한다는 현대 백엔드 표준 원칙입니다." },
      { term: "env_file (.env)", desc: "KEY=VALUE 형태로 적어 둔 설정 파일을 컨테이너 실행 시 한 번에 환경 변수로 불러오는 기능입니다." },
      { term: "Compose secrets", desc: "비밀번호가 담긴 파일을 컨테이너 안의 /run/secrets/ 경로에 읽기 전용으로 조용히 연결해 주어, 환경 변수 목록에 노출되지 않게 합니다." },
      { term: "시크릿 매니저", desc: "AWS Secrets Manager, HashiCorp Vault처럼 비밀번호를 암호화해 보관하고, 누가 언제 꺼내 갔는지 기록하며 주기적으로 바꿔 주는 전문 서비스입니다." },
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
      "이미지 안에는 어떤 비밀번호나 API 키도 넣지 마세요. 같은 이미지가 개발·테스트·운영 모두에서 돌아가야 합니다.",
      "에러 로그나 Spring Actuator(/env) 같은 진단 페이지에 비밀번호가 그대로 찍히지 않도록 마스킹 처리하세요.",
      "운영 서버의 비밀번호는 사람이 복사·붙여넣기 하지 않고, 자동 배포 파이프라인과 시크릿 매니저가 권한(IAM)을 확인해 직접 받아 오게 만드세요.",
    ],
    qa: [
      { q: "컨테이너에 DB 비밀번호 같은 민감한 정보를 안전하게 넣는 방법은?", a: "절대 Dockerfile이나 이미지 안에 직접 적지 말고 컨테이너를 실행할 때 바깥에서 넣어 줍니다. 환경 변수(-e)는 로그나 inspect 명령으로 노출될 위험이 있어, 가급적 파일 마운트 방식(Docker Compose secrets, 쿠버네티스 Secret 볼륨)이나 AWS Secrets Manager 같은 외부 시크릿 관리 도구를 통해 런타임에 가져오는 것이 안전합니다." },
    ],
    related: ["ConfigMap과 Secret", ".dockerignore", "IAM"],
  },

  "헬스체크와 리소스 제한": {
    summary: "헬스체크(Healthcheck)는 컨테이너가 단순히 켜져 있는 것을 넘어 '지금 실제로 손님 요청을 받을 수 있는 건강한 상태인지' 주기적으로 확인하는 기능이고, 리소스 제한은 컨테이너 하나가 컴퓨터의 CPU와 메모리를 혼자 다 써버려 옆 컨테이너까지 같이 죽는 사태를 막는 안전장치입니다.",
    level: "중급",
    tags: ["Docker", "운영", "안정성"],
    updated: "2026-12-10",
    analogy: "헬스체크는 직원이 사무실 책상에 앉아 있는지 출근 도장만 찍는 게 아니라, '지금 일할 수 있는 정신 상태인가요?'를 확인하는 건강검진입니다. 자리에 앉아 있어도(프로세스 실행 중) 기절해 있으면(무한 대기·데드락) 일을 못 하니까요. 리소스 제한은 공용 냉장고에 이름표 붙여서 칸을 나누는 것입니다. 한 사람이 냉장고를 독차지하면 다른 사람 음식이 다 상합니다.",
    why: "앱 내부에서 에러가 나 멈춰 버리거나 DB 연결이 끊어져도 프로그램 자체는 꺼지지 않고 '실행 중(Up)'으로 보입니다. 이때 헬스체크가 없으면 고장 난 컨테이너로 계속 손님 요청이 들어가 500 에러가 쏟아집니다. 또 메모리 누수가 난 컨테이너에 상한선을 걸어 두지 않으면 호스트 컴퓨터 메모리까지 다 먹어 치워 정상적인 다른 서비스까지 줄줄이 죽습니다.",
    flow: [
      { title: "건강 확인 주소 만들기", desc: "앱에 /actuator/health 같은 가벼운 상태 확인용 API를 만들어 둡니다." },
      { title: "헬스체크 설정", desc: "몇 초마다 확인할지(interval), 몇 번 연속 실패하면 비정상(unhealthy)으로 볼지(retries), 처음 켜질 때 몇 초를 기다려 줄지(start_period) 정합니다." },
      { title: "상태에 따른 연결 제어", desc: "준비 완료(healthy)가 된 뒤에야 다른 서비스(depends_on)가 켜지거나, 로드밸런서가 손님 요청을 보냅니다." },
      { title: "CPU·메모리 상한선 지정", desc: "--memory, --cpus 옵션이나 Compose의 limits 설정으로 컨테이너가 쓸 수 있는 최대 자원을 제한합니다." },
      { title: "JVM 메모리 비율 맞추기", desc: "자바 앱은 -XX:MaxRAMPercentage=75 옵션을 주어, 컨테이너에 할당된 메모리 안에서만 힙 메모리를 쓰도록 맞춥니다." },
    ],
    flowNote: "Docker 단독 실행 환경에서는 컨테이너가 '비정상(unhealthy)'으로 판정되어도 Docker가 자동으로 재시작해 주지는 않습니다. 비정상 컨테이너를 재시작하거나 손님 요청에서 빼는 일은 쿠버네티스나 AWS ECS 같은 오케스트레이터가 담당합니다.",
    concepts: [
      { term: "Liveness (생존 확인)", desc: "'앱이 살아 움직이고 있나?'를 확인합니다. 실패하면 먹통이 된 것이므로 컨테이너를 재시작합니다." },
      { term: "Readiness (준비 확인)", desc: "'지금 손님 요청을 처리할 준비가 됐나?'를 확인합니다. 실패하면 재시작하지는 않고 트래픽만 잠시 빼 둡니다." },
      { term: "start_period (시작 유예 시간)", desc: "자바나 스프링처럼 처음 켜지는 데 수십 초 걸리는 앱이 부팅 중에 '실패'로 오해받지 않도록 기다려 주는 시간입니다." },
      { term: "OOMKilled (종료 코드 137)", desc: "메모리 제한을 넘어섰을 때 운영체제가 컴퓨터 전체를 보호하기 위해 컨테이너를 강제 종료시킨 상태입니다." },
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
      "헬스체크 API는 아주 가볍게 만드세요. 체크할 때마다 무거운 DB 조회를 돌리면 헬스체크 자체가 서버를 마비시킬 수 있습니다.",
      "외부 DB 연결 확인은 Readiness에만 넣고 Liveness에는 넣지 마세요. DB가 잠깐 느려졌을 때 모든 앱 컨테이너가 일제히 재시작되는 대참사를 막을 수 있습니다.",
      "메모리 제한을 걸 때는 앱의 힙 메모리 외에 OS·스레드 등이 쓰는 여유분까지 감안해 넉넉히 잡으세요.",
    ],
    qa: [
      { q: "Liveness Probe와 Readiness Probe는 왜 따로 나누어 쓰나요?", a: "목적이 다르기 때문입니다. Liveness는 프로그램이 완전히 멈췄는지(데드락 등) 보고 실패 시 컨테이너를 재시작해 살려 놓는 용도입니다. 반면 Readiness는 앱은 살아 있지만 DB 연결이나 초기화 중이라 아직 요청을 받을 수 없을 때, 재시작하지 않고 잠시 트래픽만 보내지 않도록 빼 주는 용도입니다." },
    ],
    related: ["Pod와 Deployment", "컨테이너 생명주기", "장애 대응"],
  },

  "이미지 보안 스캔": {
    summary: "이미지 보안 스캔은 컨테이너 이미지 안에 들어 있는 리눅스 프로그램과 라이브러리 목록을 꺼내, 이미 세상에 알려진 보안 약점(취약점) 목록과 비교해 위험을 찾아내는 자동 검사입니다. Trivy 같은 도구를 자동 배포(CI) 단계에 넣어 두면, 심각한 구멍이 있는 이미지는 서버에 배포되지 않도록 자동으로 막아 줍니다.",
    level: "중급",
    tags: ["Docker", "보안", "CI/CD"],
    updated: "2026-12-10",
    analogy: "식품 공장의 출고 전 성분 검사입니다. 과자 한 봉지를 만들기 위해 들어간 모든 원재료 표(SBOM)를 뽑아서, 식약처의 리콜 대상 원료 목록(CVE)과 하나씩 대조합니다. 위험한 원료가 들어 있으면 출고 버튼을 멈추고 안전한 재료로 바꿉니다.",
    why: "내가 직접 짠 코드는 완벽하게 안전해도, Dockerfile 맨 위에 깔아 둔 기본 리눅스 이미지(베이스 이미지) 안에는 수백 개의 외부 프로그램이 들어 있습니다. 그중 하나에 해커가 악용할 수 있는 알려진 구멍(취약점)이 뚫려 있으면 내 서버 전체가 위험해질 수 있습니다.",
    flow: [
      { title: "이미지 만들기", desc: "자동 배포(CI) 과정에서 내 앱을 담은 Docker 이미지를 빌드합니다." },
      { title: "구성 재료 목록 뽑기 (SBOM)", desc: "스캔 도구가 이미지 안을 훑어 설치된 OS 패키지와 라이브러리 버전을 전부 목록으로 만듭니다." },
      { title: "알려진 취약점 대조 (CVE)", desc: "전 세계 보안 취약점 데이터베이스와 비교해 '이 버전에 어떤 위험이 있는지' 위험도(CRITICAL, HIGH 등)를 매깁니다." },
      { title: "배포 차단 판단", desc: "치명적(CRITICAL)이거나 높음(HIGH) 등급이고 이미 고쳐진 버전이 나와 있다면 빌드를 실패시켜 배포를 막습니다." },
      { title: "취약점 해결", desc: "더 최신의 베이스 이미지로 바꾸거나 라이브러리 버전을 올리고, 안 쓰는 도구는 이미지에서 뺍니다." },
    ],
    flowNote: "취약점 경고를 가장 쉽게 줄이는 방법은 애초에 불필요한 프로그램이 거의 없는 초경량 베이스 이미지(slim, distroless 등)를 쓰는 것입니다. 깔려 있는 프로그램이 적으면 뚫릴 구멍도 그만큼 줄어듭니다.",
    concepts: [
      { term: "CVE (알려진 보안 취약점 번호)", desc: "전 세계 보안 업계가 공유하는 취약점 신고 번호입니다(예: CVE-2026-12345). '어떤 프로그램 몇 버전에 무슨 구멍이 있다'고 기록됩니다." },
      { term: "SBOM (소프트웨어 재료 목록)", desc: "내 이미지 안에 어떤 오픈소스와 패키지가 몇 버전으로 들어 있는지 정리한 성분표입니다." },
      { term: "심각도 (CRITICAL / HIGH)", desc: "뚫렸을 때 얼마나 위험한지 점수로 나눈 등급입니다. 보통 치명적·높음 등급부터 우선 차단하고 고칩니다." },
      { term: "distroless 이미지", desc: "리눅스 명령어나 셸(bash)조차 빼 버리고 오직 내 앱을 실행하는 데 필요한 최소한의 엔진만 남긴 극소형·고보안 이미지입니다." },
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
      "코드를 올릴 때마다 CI에서 자동으로 스캔하고, 이미지 저장소(AWS ECR 등)의 주기적 스캔 기능도 켜 두세요.",
      "코드가 바뀌지 않았더라도 시간이 지나면 새 취약점이 발견되므로, 주기적으로 이미지를 다시 빌드해 OS 보안 패치를 반영하세요.",
      "당장 고칠 수 없어 예외로 넘기는 취약점은 .trivyignore 같은 파일에 '왜 괜찮은지'와 '언제까지 다시 볼지' 만료일을 꼭 적어 두세요.",
    ],
    qa: [
      { q: "컨테이너 이미지 보안을 위해 꼭 챙겨야 할 기본 수칙은 무엇인가요?", a: "첫째, 꼭 필요한 것만 담긴 작은 베이스 이미지를 쓰고 관리자(root)가 아닌 일반 사용자로 실행하세요. 둘째, 비밀번호를 이미지에 넣지 마세요. 셋째, 자동 배포(CI) 단계에서 Trivy 같은 도구로 알려진 취약점(CVE)을 검사해 심각한 문제가 있으면 배포를 막고, 베이스 이미지를 꾸준히 최신으로 다시 빌드하세요." },
    ],
    related: ["Dockerfile 작성", "GitHub Actions", "환경 변수와 시크릿"],
  },

  "Pod와 Deployment": {
    summary: "Pod(파드)는 쿠버네티스에서 컨테이너를 실행하는 가장 작은 단위로, 보통 컨테이너 1개(또는 아주 밀접하게 붙어 도는 보조 컨테이너 몇 개)를 감싼 캡슐입니다. 하지만 실무에서는 Pod를 직접 하나씩 만들지 않고, Deployment(디플로이먼트)라는 관리자에게 '이 Pod를 항상 3개 유지해 줘'라고 주문하면 알아서 개수를 맞추고 새 버전 교체(무중단 배포)까지 해 줍니다.",
    level: "중급",
    tags: ["Kubernetes", "배포"],
    updated: "2026-12-10",
    analogy: "Pod는 '배달 오토바이 한 대(기사 + 짐칸)'이고, Deployment는 '배달 대행 업체 사장님'입니다. 사장님에게 '우리 가게 앞에 오토바이 항상 3대 대기시켜 줘'라고 말해 두면, 1대가 고장 나도 사장님이 알아서 새 오토바이를 1대 보충해 3대를 맞춰 줍니다. 오토바이를 신형으로 바꿀 때도 한꺼번에 다 빼지 않고 1대씩 차례로 교체해 배달이 끊기지 않게 합니다.",
    why: "서버 한 대에 Docker만 써서 컨테이너를 띄워 두면, 서버가 꺼지거나 프로그램이 죽었을 때 사람이 직접 새벽에 일어나 다시 켜야 합니다. 쿠버네티스는 개발자가 '원하는 상태(예: 항상 3개 켜져 있기)'만 문서로 적어 내면, 시스템이 24시간 감시하면서 죽은 것을 살리고 트래픽 없이 새 버전으로 갈아끼워 줍니다.",
    flow: [
      { title: "원하는 상태 주문서 작성 (YAML)", desc: "Deployment 파일에 '어떤 이미지로 몇 개(replicas: 3)를 띄울지, 메모리·헬스체크는 어떻게 할지' 적어 둡니다." },
      { title: "쿠버네티스에 전달 (apply)", desc: "kubectl apply 명령을 치면 쿠버네티스 두뇌(API 서버)가 주문서를 저장합니다." },
      { title: "빈 서버에 배치 (스케줄링)", desc: "스케줄러가 여러 서버(노드) 중 CPU·메모리 여유가 있는 곳을 골라 Pod를 띄웁니다." },
      { title: "자동 복구 (자가 치유)", desc: "Pod 하나가 에러로 죽거나 서버가 꺼지면, 중간 관리자(ReplicaSet)가 즉시 감지해 다른 곳에 새 Pod를 띄워 3개를 맞춥니다." },
      { title: "무중단 교체 (롤링 업데이트)", desc: "이미지 버전을 올리면 새 버전 Pod를 먼저 띄워 준비 확인(readiness)을 통과한 뒤 옛날 Pod를 하나씩 끕니다. 문제 시 rollout undo로 즉시 되돌립니다." },
    ],
    flowNote: "Pod는 언제든 죽고 다른 서버에서 새로운 IP 주소로 다시 태어나는 '일회용품'입니다. 따라서 Pod의 IP 주소는 매번 바뀌므로 직접 연결하지 말고, 항상 고정된 대표 번호 역할을 하는 Service를 통해 접근해야 합니다.",
    concepts: [
      { term: "Pod (파드)", desc: "쿠버네티스가 다루는 최소 실행 단위입니다. 같은 IP와 저장 공간을 공유하는 1개 이상의 컨테이너 묶음입니다." },
      { term: "ReplicaSet (레플리카셋)", desc: "Deployment 밑에서 일하며, 지정된 개수(예: 3개)만큼 Pod가 항상 살아 있는지 감시하고 개수를 맞추는 역할입니다." },
      { term: "Deployment (디플로이먼트)", desc: "ReplicaSet을 관리하면서 새 버전으로 조금씩 바꾸는 롤링 업데이트와 이전 버전 되돌리기(롤백)를 담당합니다." },
      { term: "requests / limits", desc: "requests는 '최소 이만큼은 있는 서버에 배치해 줘'라는 자리 예약 기준이고, limits는 '아무리 바빠도 이 이상은 못 써'라는 최대 사용 상한선입니다." },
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
      "readinessProbe(준비 확인)를 꼭 넣어야 새 버전 배포 중 아직 켜지지도 않은 Pod로 손님 요청이 가는 사고를 막습니다.",
      "resources.requests를 빼먹으면 쿠버네티스가 서버 여유 공간을 제대로 계산하지 못해 한 서버에 Pod가 몰리거나 오토스케일링(HPA)이 작동하지 않습니다.",
      "종료 직전 preStop에 잠깐 대기(예: sleep 10)를 넣어 두면, 로드밸런서가 목록에서 빼기 전에 요청이 들어와 끊기는 현상을 막을 수 있습니다.",
    ],
    qa: [
      { q: "Deployment의 무중단 배포(롤링 업데이트)는 어떤 순서로 동작하나요?", a: "이미지 버전을 바꾸어 적용하면 Deployment가 새 버전용 ReplicaSet을 하나 더 만듭니다. 그다음 설정된 여유분(maxSurge)만큼 새 Pod를 먼저 띄우고, readinessProbe(준비 확인)를 통과해 손님을 받을 수 있게 되면 기존 Pod를 하나씩 안전하게 종료합니다. 배포 중 문제가 생기면 kubectl rollout undo로 즉시 이전 상태로 되돌릴 수 있습니다." },
    ],
    related: ["Service와 Ingress", "HPA 오토스케일링", "배포 전략"],
  },

  "Service와 Ingress": {
    summary: "Service(서비스)는 수시로 죽고 다시 태어나며 IP가 바뀌는 Pod들에게 고정된 대표 IP와 이름(DNS)을 붙여 주고 트래픽을 골고루 나눠 주는 내부 안내판입니다. Ingress(인그레스)는 클러스터 바깥(인터넷)에서 들어온 웹 요청(HTTP/HTTPS)을 도메인이나 주소 경로(/api, /)에 따라 알맞은 내부 Service로 연결해 주는 정문 수문장입니다.",
    level: "중급",
    tags: ["Kubernetes", "네트워크"],
    updated: "2026-12-10",
    analogy: "Service는 '콜센터 대표 번호'입니다. 상담원(Pod)이 퇴근하거나 새로 들어와 자리 번호(Pod IP)가 매번 바뀌어도, 손님은 대표 번호(Service)로만 전화하면 현재 일할 수 있는 상담원에게 자동으로 연결됩니다. Ingress는 건물 1층의 '종합 안내 데스크'입니다. 손님이 '결제 문의(/api)'라고 하면 3층 콜센터(api Service)로, '홈페이지(/)'라고 하면 5층 콜센터(web Service)로 안내해 줍니다.",
    why: "Pod는 재시작될 때마다 IP 주소가 바뀌므로, 백엔드나 프론트가 Pod IP를 외워서 접속할 수 없습니다. 그렇다고 서비스마다 외부용 로드밸런서를 따로 사서 붙이면 클라우드 비용이 눈덩이처럼 불어납니다. Service로 내부 주소를 고정하고, Ingress 하나로 외부 문은 하나만 열어 여러 서비스로 길을 나누어 줍니다.",
    flow: [
      { title: "Pod에 이름표 붙이기 (라벨)", desc: "Pod마다 app: api 같은 꼬리표(라벨)를 붙여 둡니다." },
      { title: "Service로 묶기", desc: "Service가 selector: app=api 설정으로 해당 꼬리표가 달린 Pod들을 찾아 고정 주소(ClusterIP)와 내부 이름(api)을 만듭니다." },
      { title: "건강한 Pod만 연결 (Endpoints)", desc: "준비 확인(readinessProbe)을 통과한 건강한 Pod IP만 자동으로 연결 목록에 담습니다." },
      { title: "Ingress 길 안내 규칙 적기", desc: "ygnote.dev/api 로 오면 api Service로, / 로 오면 web Service로 보내라는 규칙을 적습니다." },
      { title: "실제 문지기 작동 (Ingress Controller)", desc: "클러스터에 설치된 Nginx나 AWS ALB 컨트롤러가 Ingress 규칙을 읽어 실제로 외부 트래픽을 전달합니다." },
    ],
    flowNote: "Ingress 설정 파일(YAML)만 올린다고 바로 작동하지는 않습니다. 그 규칙을 읽어서 실제로 문을 열어 줄 일꾼인 'Ingress Controller'(예: ingress-nginx)가 클러스터에 미리 설치되어 있어야 합니다. 최근에는 더 세밀한 규칙을 다루는 차세대 표준(Gateway API)도 많이 쓰입니다.",
    concepts: [
      { term: "ClusterIP (기본 Service)", desc: "쿠버네티스 클러스터 안쪽에서만 접속할 수 있는 내부 전용 고정 주소입니다." },
      { term: "NodePort", desc: "모든 서버(노드)의 특정 포트 번호(예: 30080)를 열어 외부에서 들어올 수 있게 하는 테스트·기본 방식입니다." },
      { term: "LoadBalancer", desc: "AWS나 GCP 같은 클라우드의 실제 로드밸런서를 자동으로 하나 생성해 외부 IP로 연결해 주는 방식입니다." },
      { term: "Ingress vs Gateway API", desc: "Ingress는 HTTP 주소 기반 라우팅의 기존 표준이고, Gateway API는 더 다양한 프로토콜과 세밀한 권한 분리를 지원하는 최신 후속 표준입니다." },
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
      "Service의 selector 이름과 Pod의 labels 이름이 한 글자라도 틀리면 연결할 Pod를 못 찾아 503 에러가 납니다.",
      "외부 공개가 필요한 서비스마다 LoadBalancer를 각각 만들기보다, Ingress(또는 Gateway) 하나만 외부에 열고 안쪽 Service들은 ClusterIP로 두는 것이 비용과 관리 면에서 훨씬 좋습니다.",
      "HTTPS 인증서는 cert-manager를 함께 쓰면 무료 인증서(Let's Encrypt)를 자동으로 발급하고 갱신해 줍니다.",
    ],
    qa: [
      { q: "Kubernetes Service의 ClusterIP, NodePort, LoadBalancer는 언제 각각 쓰나요?", a: "ClusterIP는 클러스터 내부의 앱끼리(예: 백엔드 → DB) 통신할 때 쓰는 가장 기본적인 내부 전용 주소입니다. NodePort는 서버의 특정 포트를 직접 열어 주로 개발·테스트용으로 외부에서 접근할 때 씁니다. LoadBalancer는 클라우드에서 공인 IP와 로드밸런서를 받아 실제 서비스 트래픽을 받을 때 쓰며, 여러 웹 서비스를 한 번에 연결할 때는 LoadBalancer 앞단에 Ingress를 두어 주소를 나눕니다." },
    ],
    related: ["Pod와 Deployment", "로드밸런싱", "ALB"],
  },

  "ConfigMap과 Secret": {
    summary: "ConfigMap(컨피그맵)은 일반 설정값(프로필, 기능 켜고 끄기 등)을, Secret(시크릿)은 DB 비밀번호나 인증서 같은 민감한 정보를 컨테이너 이미지와 분리해서 넣어 주는 쿠버네티스 보관함입니다. 주의할 점은 기본 Secret이 암호화가 아니라 단순 글자 변환(Base64)일 뿐이므로, 실제 운영에서는 권한 제한과 추가 암호화를 꼭 챙겨야 합니다.",
    level: "중급",
    tags: ["Kubernetes", "설정", "보안"],
    updated: "2026-12-10",
    analogy: "ConfigMap은 사무실 벽에 붙여 둔 '공지사항 게시판'(누구나 봐도 괜찮은 규칙)이고, Secret은 '서랍 속 서류 봉투'(비밀번호, 도장)입니다. 다만 쿠버네티스의 기본 서류 봉투는 튼튼한 금고가 아니라 누구나 뜯어볼 수 있는 종이 봉투(Base64 인코딩)라서, 진짜 보안을 위해서는 서랍에 자물쇠(etcd 암호화·접근 권한 제한)를 따로 채워야 합니다.",
    why: "설정값이나 비밀번호를 이미지 안에 직접 넣어 두면, 테스트 서버용 이미지와 실제 서비스용 이미지를 매번 따로 만들어야 해서 관리가 엉망이 됩니다. ConfigMap과 Secret으로 설정을 바깥으로 빼두면, 똑같은 이미지 하나를 어느 서버에 올려도 설정만 갈아끼워 바로 실행할 수 있습니다.",
    flow: [
      { title: "설정 보관함 만들기", desc: "일반 설정은 ConfigMap으로, 비밀번호는 Secret으로 분리해 등록합니다." },
      { title: "전달 방식 고르기", desc: "Pod에 환경 변수(envFrom)로 줄지, 읽기 전용 파일(volumeMount)로 꽂아 줄지 결정합니다." },
      { title: "Pod에 값 전달", desc: "Pod가 켜질 때 쿠버네티스 에이전트(kubelet)가 해당 값을 컨테이너 안으로 넣어 줍니다." },
      { title: "설정 바꿨을 때 반영", desc: "파일(볼륨)로 연결한 값은 잠시 후 자동 갱신되지만, 환경 변수로 넣은 값은 Pod를 재시작(rollout restart)해야 새 값이 적용됩니다." },
      { title: "외부 금고와 연동", desc: "실무에서는 External Secrets 같은 도구를 써서 AWS Secrets Manager에 있는 진짜 비밀번호를 쿠버네티스 Secret으로 자동 동기화합니다." },
    ],
    flowNote: "Secret 설정 파일(YAML)을 그대로 Git에 올리면 안 됩니다! Base64로 바뀐 글자는 암호가 아니라 1초 만에 원래 비밀번호로 되돌릴 수 있기 때문입니다. Git에 올릴 때는 Sealed Secrets나 SOPS로 진짜 암호화를 하거나, 외부 시크릿 매니저에서 가져오는 방식을 써야 합니다.",
    concepts: [
      { term: "envFrom", desc: "ConfigMap이나 Secret 안에 있는 여러 항목을 한꺼번에 컨테이너의 환경 변수로 꽂아 넣는 간편한 방법입니다." },
      { term: "볼륨 마운트 (Volume)", desc: "인증서나 설정 파일을 컨테이너 내부의 특정 폴더(/etc/tls 등)에 파일 형태로 넣어 줍니다. 값이 바뀌면 파일도 자동으로 바뀝니다." },
      { term: "Base64 인코딩", desc: "데이터를 영문·숫자 문자열로 형태만 바꾼 것입니다. 비밀번호를 숨기는 '암호화'가 아니므로 누구나 원문을 복원할 수 있습니다." },
      { term: "External Secrets", desc: "AWS Secrets Manager나 Vault 같은 안전한 외부 금고에서 비밀번호를 읽어 쿠버네티스 Secret으로 자동 복사해 주는 도구입니다." },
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
      "Secret은 접근 권한(RBAC)을 꼭 필요한 사람과 앱에게만 주고, 쿠버네티스 저장소(etcd) 자체의 암호화 옵션을 켜 두세요.",
      "환경 변수로 넣은 ConfigMap/Secret을 수정했다면, 실행 중인 Pod에는 바로 적용되지 않으니 kubectl rollout restart로 재시작해야 합니다.",
      "운영 비밀번호의 원본은 Git이 아니라 AWS Secrets Manager 같은 외부 금고에 보관하고 동기화해서 쓰세요.",
    ],
    qa: [
      { q: "Kubernetes Secret에 비밀번호를 넣으면 자동으로 암호화되어 안전한가요?", a: "아니요, 기본 상태의 Secret은 암호화가 아니라 단순한 Base64 인코딩(글자 변환)일 뿐이라 클러스터 접근 권한만 있으면 누구나 1초 만에 원문을 볼 수 있습니다. 따라서 실제로 안전하게 쓰려면 저장소(etcd) 암호화를 켜고, 접근 권한(RBAC)을 좁히며, Git에는 평문 Secret을 올리지 말고 External Secrets나 Sealed Secrets 같은 도구를 함께 써야 합니다." },
    ],
    related: ["환경 변수와 시크릿", "Pod와 Deployment", "IAM"],
  },

  "HPA 오토스케일링": {
    summary: "HPA(Horizontal Pod Autoscaler, 수평 Pod 자동 확장기)는 접속자가 몰려 CPU나 메모리 사용량이 올라가면 Pod 개수를 자동으로 늘리고, 한가해지면 다시 줄여 주는 기능입니다. 만약 늘어난 Pod를 올릴 빈 서버(노드)마저 부족해지면, 노드 자동 확장기(Cluster Autoscaler, Karpenter)가 클라우드에서 새 서버까지 자동으로 빌려 옵니다.",
    level: "중급",
    tags: ["Kubernetes", "확장", "운영"],
    updated: "2026-12-10",
    analogy: "대형 마트 계산대 운영과 같습니다. 손님 줄이 길어지면(CPU 사용률 상승) 닫혀 있던 계산대를 더 열고(Pod 개수 증가), 손님이 빠지면 계산대를 닫아 인건비를 아낍니다(Pod 개수 감소). 만약 계산대를 더 열고 싶은데 매장 공간 자체가 꽉 찼다면, 옆 건물을 터서 매장을 넓히는 것(노드 추가)과 같습니다.",
    why: "웹 서비스 트래픽은 점심·저녁 피크 시간대나 이벤트 날에 평소보다 몇 배씩 급증합니다. 항상 최대 인원에 맞춰 Pod를 많이 띄워 두면 평소 클라우드 비용이 낭비되고, 반대로 적게 띄워 두면 피크 때 서버가 뻗어 버립니다. 상황에 맞춰 자동으로 늘고 줄어들게 해야 비용과 안정성을 모두 지킬 수 있습니다.",
    flow: [
      { title: "현재 사용량 수집", desc: "metrics-server가 15초마다 각 Pod가 CPU와 메모리를 얼마나 쓰고 있는지 수집합니다." },
      { title: "목표치와 비교", desc: "예약해 둔 자원(requests) 대비 현재 사용률이 목표(예: 60%)를 넘었는지 계산합니다." },
      { title: "필요한 Pod 수 계산", desc: "'현재 Pod 수 × (현재 사용률 / 목표 사용률)' 공식으로 몇 개가 필요한지 구합니다(예: 60% 목표인데 120%면 2배로 증가)." },
      { title: "천천히 줄이고 빠르게 늘리기", desc: "갑자기 트래픽이 튀면 빠르게 늘리고, 일시적으로 조용해졌을 때는 5분(stabilizationWindow) 정도 지켜본 뒤 천천히 줄여 들쭉날쭉함을 막습니다." },
      { title: "서버(노드) 부족 시 자동 추가", desc: "Pod를 늘렸는데 들어갈 서버가 부족해 대기(Pending) 상태가 되면, 노드 오토스케일러가 새 가상 서버를 자동으로 띄워 줍니다." },
    ],
    flowNote: "HPA가 CPU 사용률(%)을 계산할 때는 각 Pod에 적어 둔 resources.requests 값을 기준으로 나눕니다. 따라서 Deployment에 requests 설정이 빠져 있으면 HPA가 사용률을 계산하지 못해 아예 작동하지 않습니다.",
    concepts: [
      { term: "HPA (수평 확장)", desc: "같은 앱 Pod의 '개수'를 늘리거나 줄여 부하를 나누는 방식입니다(가장 흔히 씁니다)." },
      { term: "VPA (수직 확장)", desc: "Pod 개수는 그대로 두고, 한 Pod에 할당하는 CPU·메모리 '크기' 자체를 자동으로 조절하는 방식입니다." },
      { term: "KEDA", desc: "CPU 사용량뿐 아니라 메시지 큐(Kafka, SQS)에 쌓인 작업 개수 같은 이벤트 기준으로 Pod를 늘려 주는 확장 도구입니다." },
      { term: "stabilizationWindow (안정화 대기 시간)", desc: "사용량이 잠깐 오르내릴 때마다 Pod를 켰다 껐다 반복(플래핑)하지 않도록, 줄이기 전에 몇 분간 추세를 지켜보는 안전 시간입니다." },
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
      "자바/Spring처럼 처음 켜지는 데 수십 초 걸리는 앱은 최소 개수(minReplicas)를 넉넉히 두고, 정해진 시간(예: 출근 시간, 티켓팅)에 몰리는 트래픽은 미리 개수를 늘려 두세요.",
      "CPU는 남아도 대기열이 쌓이는 작업이라면 KEDA나 요청 수(RPS) 같은 커스텀 지표를 기준으로 삼아야 합니다.",
      "Pod가 20개로 늘어나면 DB에 연결하는 커넥션 수도 20배가 됩니다. DB가 버틸 수 있는 최대 연결 수도 반드시 함께 계산하세요.",
    ],
    qa: [
      { q: "HPA는 어떤 기준으로 Pod 개수를 늘리고 줄이나요?", a: "metrics-server 등에서 15초 주기로 모은 현재 사용량(CPU, 메모리 등)을 목표치와 비교해 '현재 Pod 수 × (현재값 ÷ 목표값)' 공식으로 필요한 개수를 계산합니다. 이때 CPU 사용률은 각 Pod의 requests 설정값을 기준으로 계산하므로 requests 지정이 필수이며, behavior 설정으로 늘리는 속도와 줄이기 전 대기 시간(안정화 기간)을 세밀하게 조절할 수 있습니다." },
    ],
    related: ["Pod와 Deployment", "수평 확장", "메트릭"],
  },
};
