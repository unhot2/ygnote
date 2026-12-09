import type { Article } from "../types";

/** Infra 탭: Git과 협업 · Linux · 데이터베이스 */
export const INFRA_GIT_LINUX_DB_ARTICLES: Record<string, Article> = {
  "Git 기본 흐름": {
    summary: "Git은 작업 디렉터리 → 스테이징 영역(index) → 로컬 저장소(commit) → 원격 저장소(push) 순서로 변경을 기록하는 분산 버전 관리 시스템이다. 커밋은 전체 스냅숏이며, 브랜치는 특정 커밋을 가리키는 가벼운 포인터일 뿐이다.",
    level: "기초",
    tags: ["Git", "협업"],
    updated: "2026-12-10",
    analogy: "사진 앨범 만들기다. 책상 위 사진(작업 디렉터리) 중 앨범에 넣을 것을 골라 두고(add), 한 페이지로 붙여 날짜와 설명을 적고(commit), 가족 공용 앨범에 복사해 둔다(push).",
    why: "add와 commit의 차이, 원격과 로컬의 차이를 모르면 \"분명 커밋했는데 동료가 못 봐요\", \"실수로 비밀번호 파일을 올렸어요\" 같은 사고가 난다. 기본 흐름을 정확히 알아야 되돌리기도 안전하게 할 수 있다.",
    flow: [
      { title: "수정", desc: "파일 편집 → git status로 변경 확인." },
      { title: "스테이징", desc: "git add -p로 커밋할 변경만 골라 담기." },
      { title: "커밋", desc: "git commit -m \"feat: 주문 취소 API\" → 로컬에 스냅숏 기록." },
      { title: "동기화", desc: "git pull(fetch + merge/rebase)로 원격 변경 받기." },
      { title: "공유", desc: "git push origin 브랜치 → PR 생성." },
    ],
    flowNote: "되돌리기 도구: 작업 내용 버리기 git restore, 스테이징 취소 git restore --staged, 이미 공유한 커밋 되돌리기 git revert(새 커밋으로 상쇄).",
    concepts: [
      { term: "HEAD", desc: "지금 체크아웃한 커밋(보통 브랜치)을 가리키는 포인터." },
      { term: "origin", desc: "clone한 원격 저장소의 기본 이름." },
      { term: "fetch vs pull", desc: "fetch는 받기만, pull은 받고 현재 브랜치에 합치기." },
      { term: ".gitignore", desc: "추적하지 않을 파일 패턴(빌드 결과, .env)." },
    ],
    code: [
      {
        file: "git-basic.sh",
        lang: "Shell",
        code: `git switch -c feat/order-cancel        # 브랜치 만들고 이동
git status
git add -p                              # 변경 조각 단위로 골라 담기
git commit -m "feat: 주문 취소 API 추가"
git log --oneline --graph -10

git fetch origin
git rebase origin/main                  # 최신 main 위로 내 커밋 올리기
git push -u origin feat/order-cancel

# 되돌리기
git restore src/App.java                # 작업 중 변경 버리기
git restore --staged src/App.java       # add 취소
git commit --amend                      # 직전 커밋 수정 (push 전만!)
git revert a1b2c3d                      # 공유된 커밋을 새 커밋으로 상쇄
git reflog                              # 잃어버린 커밋 찾기 (최후의 보루)`,
      },
    ],
    points: [
      "커밋은 하나의 논리적 변경 단위로 작게. 메시지는 \"무엇을, 왜\".",
      "push한 커밋은 amend·reset으로 고치지 않는다. revert를 쓴다.",
      ".env, 키 파일은 처음부터 .gitignore. 이미 올렸다면 키를 폐기·교체한다(히스토리에 남는다).",
    ],
    qa: [
      { q: "git reset과 git revert의 차이는?", a: "reset은 브랜치 포인터를 과거 커밋으로 옮겨 이후 커밋을 히스토리에서 제거하므로 공유된 브랜치에서 쓰면 다른 사람의 히스토리와 어긋납니다. revert는 특정 커밋의 변경을 반대로 적용한 새 커밋을 만들어 히스토리를 보존하므로 공유된 브랜치에서 안전합니다." },
    ],
    related: ["브랜치 전략", "merge vs rebase", "충돌 해결"],
  },

  "브랜치 전략": {
    summary: "브랜치 전략은 팀이 브랜치를 언제 만들고 어디로 합치고 어떻게 배포할지 정한 규칙이다. 릴리스 주기가 긴 제품은 Git Flow, 자주 배포하는 웹 서비스는 GitHub Flow나 트렁크 기반 개발이 일반적이다.",
    level: "중급",
    tags: ["Git", "협업", "배포"],
    updated: "2026-12-10",
    analogy: "도로 교통 규칙이다. 규칙 없이 각자 달리면(아무 브랜치에서 배포) 사고가 난다. 고속도로(main)는 항상 달릴 수 있는 상태로, 공사(기능 개발)는 갓길(기능 브랜치)에서 하고 검사(PR 리뷰·CI)를 통과해야 합류한다.",
    why: "브랜치가 오래 살아 있을수록 충돌이 커지고, 배포 가능한 버전이 무엇인지 헷갈린다. 팀 규모와 배포 빈도에 맞는 전략을 정해야 통합 비용과 배포 사고가 줄어든다.",
    flow: [
      { title: "GitHub Flow", desc: "main + 짧은 기능 브랜치. PR 리뷰·CI 통과 → main 병합 → 배포." },
      { title: "Git Flow", desc: "main, develop, feature, release, hotfix. 버전 릴리스 관리에 적합." },
      { title: "트렁크 기반", desc: "모두 main에 하루 1번 이상 작은 단위로 병합, 미완성은 피처 플래그로 숨김." },
      { title: "릴리스 태그", desc: "배포 시점에 v1.4.0 태그로 버전 기록." },
    ],
    flowNote: "어떤 전략이든 \"main은 항상 배포 가능\"과 \"브랜치는 짧게\"가 공통 원칙이다.",
    concepts: [
      { term: "기능 브랜치", desc: "feat/order-cancel. 작업 단위로 만들고 병합 후 삭제." },
      { term: "핫픽스", desc: "운영 긴급 수정. main에서 분기해 빠르게 배포." },
      { term: "피처 플래그", desc: "코드는 배포하되 기능은 설정으로 켜고 끄기." },
      { term: "브랜치 보호 규칙", desc: "main 직접 push 금지, 리뷰·CI 필수." },
    ],
    code: [
      {
        file: "github-flow.sh",
        lang: "Shell",
        code: `# GitHub Flow 한 사이클
git switch main && git pull
git switch -c feat/coupon-apply
# ... 작업, 커밋 ...
git push -u origin feat/coupon-apply
# → PR 생성 → 리뷰 + CI 통과 → Squash merge → 브랜치 삭제 → 자동 배포

# 핫픽스 (Git Flow)
git switch -c hotfix/1.4.1 main
git commit -am "fix: 결제 금액 반올림 오류"
git switch main && git merge --no-ff hotfix/1.4.1 && git tag v1.4.1
git switch develop && git merge --no-ff hotfix/1.4.1

# 브랜치 이름 규칙 예
# feat/*, fix/*, refactor/*, chore/*, hotfix/*`,
      },
    ],
    points: [
      "작은 팀·지속 배포 → GitHub Flow. 앱스토어 릴리스처럼 버전 단위 → Git Flow.",
      "기능 브랜치는 며칠 이내로. 길어지면 작게 쪼개거나 피처 플래그를 쓴다.",
      "main에 브랜치 보호 규칙(리뷰·CI 필수)을 건다.",
    ],
    qa: [
      { q: "Git Flow와 GitHub Flow의 차이는?", a: "Git Flow는 main, develop, feature, release, hotfix 브랜치를 두어 버전 단위 릴리스를 체계적으로 관리하지만 복잡합니다. GitHub Flow는 main과 짧은 기능 브랜치만 두고 PR 리뷰 후 main에 병합하면 바로 배포하는 단순한 방식으로, 지속적으로 배포하는 웹 서비스에 적합합니다." },
    ],
    related: ["Git 기본 흐름", "merge vs rebase", "배포 전략"],
  },

  "merge vs rebase": {
    summary: "merge는 두 브랜치를 합치는 병합 커밋을 만들어 히스토리를 그대로 보존하고, rebase는 내 커밋들을 대상 브랜치 끝으로 옮겨 다시 쌓아 일직선 히스토리를 만든다. 공유된 브랜치는 rebase하지 않는 것이 황금률이다.",
    level: "중급",
    tags: ["Git", "협업"],
    updated: "2026-12-10",
    analogy: "merge는 두 갈래 강이 합류 지점에서 만나는 지도, rebase는 내 지류를 떼어 본류 하류 끝에 다시 이어 붙여 강이 한 줄인 것처럼 보이게 다시 그린 지도다. 다시 그린 지도를 이미 가진 사람이 있으면 지도가 서로 안 맞는다.",
    why: "히스토리가 병합 커밋으로 뒤엉키면 git log와 bisect로 원인을 찾기 어렵다. 반대로 이미 push한 브랜치를 rebase하면 커밋 해시가 바뀌어 동료의 작업이 꼬인다. 언제 무엇을 쓸지 알아야 한다.",
    flow: [
      { title: "상황", desc: "내 feat 브랜치를 만든 뒤 main에 새 커밋이 쌓였다." },
      { title: "merge", desc: "git merge main → 병합 커밋 생성, 기존 커밋 해시 유지." },
      { title: "rebase", desc: "git rebase main → 내 커밋을 main 끝에 새로 만듦(해시 변경)." },
      { title: "push", desc: "rebase 후에는 git push --force-with-lease 필요(내 브랜치만)." },
      { title: "PR 병합", desc: "GitHub의 Merge / Squash / Rebase 버튼 중 팀 규칙대로." },
    ],
    flowNote: "--force-with-lease는 원격이 내가 마지막으로 본 상태일 때만 덮어쓴다. 그냥 --force보다 안전하다.",
    concepts: [
      { term: "fast-forward", desc: "갈라진 적이 없으면 포인터만 앞으로 이동." },
      { term: "squash merge", desc: "PR의 커밋들을 하나로 합쳐 main에 기록." },
      { term: "interactive rebase", desc: "git rebase -i로 커밋 합치기·순서 변경·메시지 수정." },
      { term: "황금률", desc: "남과 공유한 커밋은 rebase하지 않는다." },
    ],
    code: [
      {
        file: "merge-rebase.sh",
        lang: "Shell",
        code: `# 내 기능 브랜치를 최신 main에 맞추기
git fetch origin
git rebase origin/main          # 충돌 시: 해결 → git add → git rebase --continue
git push --force-with-lease     # 내 브랜치이므로 OK

# 같은 일을 merge로
git merge origin/main           # 병합 커밋 생성, force push 불필요

# PR 올리기 전 커밋 정리 (push 전)
git rebase -i HEAD~4
# pick  a1 feat: 주문 취소
# fixup b2 오타 수정            ← a1에 합치기
# fixup c3 리뷰 반영
# pick  d4 test: 주문 취소 테스트

# 히스토리 비교
git log --oneline --graph --all -15`,
      },
    ],
    points: [
      "내 로컬·내 PR 브랜치 정리는 rebase, 공유 브랜치(main, develop) 통합은 merge.",
      "많은 팀이 PR은 squash merge로 main을 깔끔하게 유지한다.",
      "rebase 중 꼬이면 git rebase --abort로 시작 전으로 돌아간다.",
    ],
    qa: [
      { q: "merge와 rebase의 차이와 각각 언제 쓰나요?", a: "merge는 병합 커밋을 만들어 두 브랜치의 히스토리를 그대로 보존하고, rebase는 내 커밋을 대상 브랜치 끝에 다시 적용해 일직선 히스토리를 만들지만 커밋 해시가 바뀝니다. 아직 공유하지 않은 내 브랜치를 최신화하거나 정리할 때는 rebase, 공유된 브랜치를 합칠 때는 merge를 씁니다." },
    ],
    related: ["Git 기본 흐름", "충돌 해결", "브랜치 전략"],
  },

  "충돌 해결": {
    summary: "충돌은 두 브랜치가 같은 파일의 같은 부분을 다르게 고쳤을 때 Git이 자동으로 합칠 수 없어 사람에게 선택을 맡기는 상황이다. 충돌 표시(<<<<<<< ======= >>>>>>>)를 보고 올바른 최종 코드를 만든 뒤 add하고 병합을 계속한다.",
    level: "기초",
    tags: ["Git", "협업"],
    updated: "2026-12-10",
    analogy: "두 사람이 같은 문서의 같은 문장을 각자 고쳐서 제출한 상황이다. 편집자(Git)는 둘 중 무엇이 맞는지 모르니 두 버전을 나란히 표시해 돌려준다. 작성자가 내용을 이해하고 하나로 다듬어야 한다.",
    why: "충돌 표시만 지우고 한쪽을 무작정 선택하면 동료의 수정이 사라지거나 컴파일은 되지만 로직이 틀린 코드가 된다. 충돌을 줄이는 습관과 안전한 해결 절차가 필요하다.",
    flow: [
      { title: "발생", desc: "merge/rebase/pull 중 CONFLICT 메시지." },
      { title: "확인", desc: "git status로 충돌 파일 목록(both modified)." },
      { title: "이해", desc: "HEAD(내 쪽)와 들어오는 쪽이 각각 왜 바꿨는지 커밋·PR을 본다." },
      { title: "편집", desc: "최종 코드로 정리하고 표시 줄을 모두 삭제." },
      { title: "검증·계속", desc: "빌드·테스트 → git add → merge 커밋 또는 rebase --continue." },
    ],
    flowNote: "rebase 중에는 \"ours\"가 대상 브랜치(main), \"theirs\"가 내 커밋이라 merge 때와 반대다. 헷갈리면 IDE의 3-way 병합 화면을 쓴다.",
    concepts: [
      { term: "충돌 표시", desc: "<<<<<<< HEAD ~ ======= 내 쪽, ======= ~ >>>>>>> 상대 쪽." },
      { term: "3-way merge", desc: "공통 조상·내 쪽·상대 쪽 세 버전을 비교." },
      { term: "--ours / --theirs", desc: "파일 전체를 한쪽 버전으로 선택." },
      { term: "rerere", desc: "같은 충돌 해결을 기억해 재사용하는 Git 기능." },
    ],
    code: [
      {
        file: "conflict.sh",
        lang: "Shell",
        code: `git merge origin/main
# CONFLICT (content): Merge conflict in src/main/java/.../PriceService.java

git status                       # both modified: PriceService.java
git diff                         # 충돌 부분 보기

# 파일 안
# <<<<<<< HEAD
#     return price * 0.9;                 // 내 변경: 10% 할인
# =======
#     return price.multiply(rate);        // main 변경: BigDecimal로 리팩터링
# >>>>>>> origin/main
# → 둘의 의도를 합친 최종 코드
#     return price.multiply(new BigDecimal("0.9"));

./gradlew test                   # 해결 후 반드시 검증
git add src/main/java/.../PriceService.java
git commit                       # merge 커밋 완료 (rebase면 git rebase --continue)

# 파일 전체를 한쪽으로 (락 파일 등)
git checkout --theirs package-lock.json && npm install && git add package-lock.json

# 포기하고 처음으로
git merge --abort    # 또는 git rebase --abort`,
      },
    ],
    points: [
      "충돌을 줄이는 최선책은 작은 PR, 자주 main 받아오기, 짧은 브랜치다.",
      "해결 후 컴파일·테스트를 꼭 돌린다. 문법상 충돌이 없어도 의미 충돌이 있을 수 있다.",
      "package-lock 같은 생성 파일은 한쪽을 고른 뒤 다시 생성한다.",
    ],
    qa: [
      { q: "Git 충돌은 언제 발생하고 어떻게 해결하나요?", a: "두 브랜치가 공통 조상 이후 같은 파일의 같은 영역을 서로 다르게 수정했을 때 자동 병합이 불가능해 발생합니다. git status로 충돌 파일을 찾고, 양쪽 변경 의도를 확인해 최종 코드로 편집한 뒤 충돌 표시를 지우고, 테스트 후 add하고 병합이나 rebase를 계속합니다." },
    ],
    related: ["merge vs rebase", "Git 기본 흐름", "GitHub Actions"],
  },

  "필수 명령어": {
    summary: "서버 운영에서 매일 쓰는 리눅스 명령어는 파일 탐색(ls, cd, find), 내용 보기(cat, less, tail -f), 검색(grep), 텍스트 가공(awk, sed, sort, uniq), 네트워크(curl, ss), 디스크(df, du) 정도다. 파이프(|)로 조합하는 것이 핵심이다.",
    level: "기초",
    tags: ["Linux", "운영"],
    updated: "2026-12-10",
    analogy: "공구함이다. 각 공구(명령)는 한 가지 일만 잘하고, 파이프로 이어 붙이면 컨베이어 벨트처럼 \"로그에서 에러만 골라 → 시간별로 세고 → 많은 순으로 정렬\"하는 조립 라인이 된다.",
    why: "장애 상황에는 GUI도 모니터링 대시보드도 없을 수 있다. SSH로 접속해 로그를 뒤지고 디스크·포트를 확인하는 능력이 복구 시간을 좌우한다.",
    flow: [
      { title: "위치·파일", desc: "pwd, ls -alh, cd, find / -name '*.log' -mtime -1." },
      { title: "내용 보기", desc: "less(검색 /), tail -f(실시간), head -n 50." },
      { title: "검색", desc: "grep -n \"ERROR\" app.log, grep -r \"timeout\" ./config." },
      { title: "가공", desc: "awk로 열 추출 → sort → uniq -c → sort -nr." },
      { title: "상태", desc: "df -h(디스크), du -sh *(폴더 크기), free -h(메모리)." },
    ],
    flowNote: "명령 옵션은 man 명령 또는 명령 --help로 확인한다. tldr 명령을 설치하면 예제 위주로 보여 준다.",
    concepts: [
      { term: "파이프 |", desc: "앞 명령의 출력을 뒤 명령의 입력으로." },
      { term: "리다이렉트 > >> 2>&1", desc: "출력을 파일로(덮어쓰기/추가), 에러 출력 합치기." },
      { term: "grep", desc: "-i 대소문자 무시, -v 제외, -A/-B 앞뒤 줄, -c 개수." },
      { term: "awk", desc: "공백 기준 열 처리. '{print $1}'." },
    ],
    code: [
      {
        file: "daily.sh",
        lang: "Shell",
        code: `# 실시간 로그에서 에러만
tail -f /var/log/app/app.log | grep --line-buffered -E "ERROR|WARN"

# 에러 앞뒤 5줄 포함
grep -n -B5 -A5 "NullPointerException" app.log | less

# Nginx 접근 로그: 가장 많이 요청한 IP Top 10
awk '{print $1}' access.log | sort | uniq -c | sort -nr | head

# 상태 코드별 개수
awk '{print $9}' access.log | sort | uniq -c

# 5xx만, 최근 1000줄
tail -n 1000 access.log | awk '$9 ~ /^5/'

# 디스크 가득 참 → 큰 폴더 찾기
df -h
sudo du -xh / --max-depth=2 2>/dev/null | sort -h | tail -20

# 7일 지난 로그 압축 파일 삭제
find /var/log/app -name "*.gz" -mtime +7 -delete

# API 헬스 체크
curl -s -o /dev/null -w "%{http_code} %{time_total}s\\n" http://localhost:8080/actuator/health`,
      },
    ],
    points: [
      "rm -rf, find -delete는 먼저 출력만 해 보고(-print) 실행한다.",
      "큰 로그 파일은 cat 대신 less, tail로 본다.",
      "자주 쓰는 조합은 셸 스크립트나 alias로 저장한다.",
    ],
    qa: [
      { q: "운영 서버에서 디스크가 가득 찼을 때 확인 방법은?", a: "df -h로 어느 파티션이 찼는지 보고, du -sh나 du --max-depth로 용량이 큰 디렉터리를 찾습니다. 보통 로그나 임시 파일이 원인이므로 로그 로테이션을 확인하고, 삭제했는데도 공간이 안 돌아오면 lsof | grep deleted로 열린 채 삭제된 파일을 잡고 있는 프로세스를 찾아 재시작합니다." },
    ],
    related: ["권한", "프로세스와 메모리 확인", "셸 스크립트"],
  },

  "권한": {
    summary: "리눅스 파일 권한은 소유자(u)·그룹(g)·기타(o) 각각에 읽기(r=4)·쓰기(w=2)·실행(x=1)을 준다. chmod로 권한을, chown으로 소유자를 바꾸며, 서비스는 root가 아닌 전용 사용자로 실행하는 것이 기본 보안 원칙이다.",
    level: "기초",
    tags: ["Linux", "보안"],
    updated: "2026-12-10",
    analogy: "사무실 서랍 열쇠다. 주인(소유자)은 열고 넣고 꺼낼 수 있고, 같은 팀(그룹)은 보기만, 외부인(기타)은 손도 못 댄다. 마스터키(root)는 모든 서랍을 열 수 있어서 아무에게나 주면 안 된다.",
    why: "\"Permission denied\"는 배포·스크립트 실행에서 가장 흔한 오류다. 반대로 귀찮아서 chmod 777을 하면 누구나 파일을 바꿀 수 있어 보안 사고로 이어진다.",
    flow: [
      { title: "확인", desc: "ls -l → -rwxr-x--- 1 app app ..." },
      { title: "해석", desc: "소유자 rwx(7), 그룹 r-x(5), 기타 ---(0) = 750." },
      { title: "권한 변경", desc: "chmod 640 config.yml, chmod +x deploy.sh." },
      { title: "소유자 변경", desc: "sudo chown -R app:app /opt/app." },
      { title: "권한 상승", desc: "필요한 명령만 sudo로. sudoers로 범위 제한." },
    ],
    flowNote: "디렉터리의 x 권한은 \"들어갈 수 있다(cd)\"는 뜻이다. 디렉터리에 r만 있고 x가 없으면 목록은 보여도 안의 파일을 열 수 없다.",
    concepts: [
      { term: "숫자 표기", desc: "644 일반 파일, 755 실행 파일·디렉터리, 600 비밀 키." },
      { term: "umask", desc: "새 파일의 기본 권한에서 뺄 값(보통 022)." },
      { term: "SSH 키 권한", desc: "~/.ssh 700, 개인키 600. 넓으면 ssh가 거부한다." },
      { term: "최소 권한 원칙", desc: "필요한 만큼만 권한을 준다." },
    ],
    code: [
      {
        file: "perm.sh",
        lang: "Shell",
        code: `ls -l
# -rw-r----- 1 app app  1204 Dec 10 09:00 application.yml   (640)
# -rwxr-xr-x 1 app app   512 Dec 10 09:00 start.sh          (755)

chmod +x start.sh                 # 실행 권한 추가
chmod 600 ~/.ssh/id_ed25519       # 개인키는 본인만
chmod 640 application.yml         # 비밀 포함 설정은 기타 접근 금지

# 서비스 전용 사용자 만들기 (로그인 불가)
sudo useradd --system --no-create-home --shell /usr/sbin/nologin app
sudo chown -R app:app /opt/app

# 그룹으로 로그 읽기 권한 공유
sudo usermod -aG app deployer     # 재로그인 후 적용
id deployer

# ❌ chmod -R 777 /opt/app       # 절대 금지`,
      },
    ],
    points: [
      "애플리케이션은 root가 아닌 전용 계정으로 실행한다(컨테이너도 USER 지정).",
      "777은 문제를 숨길 뿐이다. 누가 접근해야 하는지 보고 소유자·그룹을 맞춘다.",
      "비밀 파일(.env, 키)은 600 또는 640.",
    ],
    qa: [
      { q: "chmod 755의 의미는?", a: "소유자는 읽기·쓰기·실행(4+2+1=7), 그룹과 기타 사용자는 읽기·실행(4+1=5) 권한을 갖는다는 뜻입니다. 실행 파일이나 디렉터리에 흔히 쓰며, 다른 사용자는 실행하거나 들어갈 수 있지만 수정할 수는 없습니다." },
    ],
    related: ["필수 명령어", "systemd와 로그", "IAM"],
  },

  "프로세스와 메모리 확인": {
    summary: "서버가 느리거나 죽을 때는 top/htop으로 CPU·메모리 상위 프로세스를, free로 전체 메모리를, ps로 특정 프로세스를, vmstat·iostat으로 스왑·디스크 I/O를 본다. Java 앱이면 jcmd·jstack으로 JVM 내부까지 들여다본다.",
    level: "중급",
    tags: ["Linux", "운영", "장애 대응"],
    updated: "2026-12-10",
    analogy: "병원 응급실의 활력 징후 측정이다. 체온(CPU), 혈압(메모리), 호흡(디스크 I/O), 맥박(load average)을 먼저 재서 어디가 문제인지 좁힌 다음 정밀 검사(jstack, 힙 덤프)를 한다.",
    why: "\"서버가 느려요\"의 원인이 CPU 포화인지, 메모리 부족으로 스왑 중인지, 디스크 I/O 대기인지, 특정 스레드가 무한 루프인지에 따라 조치가 다르다. 증상을 숫자로 확인해야 재시작 말고 원인 해결을 할 수 있다.",
    flow: [
      { title: "전체 상황", desc: "uptime(load average), top 첫 줄들." },
      { title: "CPU", desc: "top에서 %CPU 높은 PID, us/sy/wa(IO 대기) 비율." },
      { title: "메모리", desc: "free -h의 available, 스왑 사용량, OOM 킬 여부(dmesg)." },
      { title: "디스크·IO", desc: "iostat -x 1, vmstat 1의 wa·si/so." },
      { title: "프로세스 내부", desc: "top -H -p PID로 스레드, jstack으로 스택 확인." },
    ],
    flowNote: "load average는 CPU 코어 수와 비교한다. 4코어에서 load 4는 꽉 찬 것, 8이면 대기열이 생긴 것이다.",
    concepts: [
      { term: "load average", desc: "1·5·15분 평균 실행·대기 중 작업 수." },
      { term: "available 메모리", desc: "free보다 정확한 실제 사용 가능 메모리(캐시 포함)." },
      { term: "OOM Killer", desc: "메모리가 바닥나면 커널이 프로세스를 강제 종료." },
      { term: "iowait(wa)", desc: "CPU가 디스크 I/O를 기다리는 시간 비율." },
    ],
    code: [
      {
        file: "diag.sh",
        lang: "Shell",
        code: `uptime                               # load average: 3.10, 2.80, 1.95
nproc                                # 코어 수
top -o %MEM                          # 메모리 순 정렬 (htop이 더 보기 좋다)
free -h
ps aux --sort=-%cpu | head -5
vmstat 1 5                           # r(대기), si/so(스왑), wa(IO 대기)
iostat -x 1 3                        # %util, await

# OOM으로 죽었는지
dmesg -T | grep -i -E "killed process|out of memory"

# Java: CPU 높은 스레드 찾기
top -H -p <PID>                      # CPU 높은 스레드 TID 확인
printf '%x\\n' <TID>                  # 16진수로 변환 → nid
jstack <PID> | grep -A 20 "nid=0x<hex>"

# JVM 상태
jcmd <PID> GC.heap_info
jcmd <PID> Thread.print > threads.txt
jcmd <PID> GC.heap_dump /tmp/heap.hprof    # 메모리 누수 분석용`,
      },
    ],
    points: [
      "재시작 전에 증거(스레드 덤프, top 출력, 로그)를 먼저 남긴다.",
      "컨테이너 안에서는 cgroup 메모리 한도가 기준이다. 호스트 free와 다르다.",
      "스왑이 계속 오가면(si/so) 메모리 부족이다. 힙 크기·컨테이너 한도를 다시 본다.",
    ],
    qa: [
      { q: "Java 애플리케이션의 CPU 사용률이 갑자기 100%가 되면 어떻게 원인을 찾나요?", a: "top으로 해당 프로세스를 찾고 top -H로 CPU를 많이 쓰는 스레드 ID를 확인한 뒤 16진수로 바꿔, jstack 스레드 덤프에서 해당 nid의 스택을 봅니다. 무한 루프, 정규식 폭주, 과도한 GC 스레드 등이 흔한 원인이며, GC가 원인이면 GC 로그와 힙 상태를 함께 확인합니다." },
    ],
    related: ["필수 명령어", "장애 대응", "메트릭"],
  },

  "셸 스크립트": {
    summary: "셸 스크립트는 반복하는 터미널 작업(배포, 백업, 로그 정리)을 파일로 묶어 자동화하는 것이다. 맨 위에 #!/usr/bin/env bash와 set -euo pipefail을 두어 에러에서 바로 멈추게 하는 것이 안전한 스크립트의 출발점이다.",
    level: "기초",
    tags: ["Linux", "자동화", "Bash"],
    updated: "2026-12-10",
    analogy: "요리 레시피 카드다. 매번 기억에 의존해 순서를 틀리는 대신 카드에 적어 두고 그대로 따라 한다. set -e는 \"재료가 하나라도 없으면 요리를 중단\"하는 규칙이다.",
    why: "사람이 매번 명령을 손으로 치면 순서 실수, 오타, 빠뜨림이 생긴다. 반대로 에러 처리가 없는 스크립트는 중간 단계가 실패해도 계속 진행해 더 큰 사고(빈 디렉터리 삭제 등)를 낸다.",
    flow: [
      { title: "헤더", desc: "#!/usr/bin/env bash + set -euo pipefail." },
      { title: "입력 검증", desc: "인자 개수·값 확인, 사용법 출력." },
      { title: "변수·함수", desc: "따옴표로 감싼 \"$VAR\", 작은 함수로 단계 분리." },
      { title: "에러 처리", desc: "trap으로 실패 시 정리·알림." },
      { title: "검증", desc: "shellcheck로 정적 검사, 실행 권한 chmod +x." },
    ],
    flowNote: "변수는 항상 \"$VAR\"처럼 큰따옴표로 감싼다. 공백이 있는 값이나 빈 값에서 rm -rf $DIR/ 같은 명령이 / 를 지우는 사고를 막는다.",
    concepts: [
      { term: "set -e", desc: "명령이 실패하면 즉시 종료." },
      { term: "set -u", desc: "정의되지 않은 변수 사용 시 종료." },
      { term: "set -o pipefail", desc: "파이프 중간 명령 실패도 실패로 처리." },
      { term: "trap", desc: "종료·에러 시 실행할 정리 코드 등록." },
    ],
    code: [
      {
        file: "deploy.sh",
        lang: "Shell",
        code: `#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/opt/app"
JAR="\${1:?사용법: ./deploy.sh <jar 경로>}"
TS="$(date +%Y%m%d-%H%M%S)"

log() { echo "[$(date +%T)] $*"; }
on_error() { log "❌ 배포 실패 (line $1)"; }
trap 'on_error $LINENO' ERR

[[ -f "$JAR" ]] || { log "파일 없음: $JAR"; exit 1; }

log "백업"
cp "$APP_DIR/app.jar" "$APP_DIR/backup/app-$TS.jar"

log "교체"
cp "$JAR" "$APP_DIR/app.jar"
sudo systemctl restart app

log "헬스 체크"
for i in {1..30}; do
  if curl -fs http://localhost:8080/actuator/health > /dev/null; then
    log "✅ 배포 완료"; exit 0
  fi
  sleep 2
done

log "롤백"
cp "$APP_DIR/backup/app-$TS.jar" "$APP_DIR/app.jar"
sudo systemctl restart app
exit 1`,
      },
    ],
    points: [
      "모든 스크립트는 set -euo pipefail로 시작한다.",
      "shellcheck를 CI에 넣으면 따옴표 누락 같은 실수를 잡는다.",
      "길어지고 로직이 복잡해지면 Python 등 다른 언어로 옮긴다.",
    ],
    qa: [
      { q: "셸 스크립트에서 set -euo pipefail을 쓰는 이유는?", a: "-e는 명령 실패 시 즉시 종료해 실패한 상태로 다음 단계가 진행되는 것을 막고, -u는 오타 등으로 정의되지 않은 변수를 쓰면 종료해 빈 값으로 위험한 명령이 실행되는 것을 막으며, pipefail은 파이프 중간 명령의 실패도 감지하게 합니다." },
    ],
    related: ["필수 명령어", "systemd와 로그", "GitHub Actions"],
  },

  "systemd와 로그": {
    summary: "systemd는 리눅스에서 서비스(데몬)를 시작·중지·재시작하고 부팅 시 자동 실행하며, 죽으면 다시 띄워 주는 서비스 관리자다. 서비스 로그는 journald가 모으고 journalctl로 조회한다.",
    level: "중급",
    tags: ["Linux", "운영", "로그"],
    updated: "2026-12-10",
    analogy: "건물 관리 사무소다. 각 설비(서비스)의 운영 지침서(unit 파일)를 보관하고, 아침에 설비를 켜고(enable), 고장 나면 다시 가동하며(Restart), 모든 설비 일지(journal)를 한곳에 모아 둔다.",
    why: "nohup java -jar &로 띄운 앱은 서버가 재부팅되면 안 살아나고, 죽어도 아무도 모르며, 로그도 흩어진다. systemd unit으로 등록하면 자동 시작·재시작·로그 수집·리소스 제한을 표준 방식으로 얻는다.",
    flow: [
      { title: "unit 작성", desc: "/etc/systemd/system/app.service에 실행 명령·사용자·재시작 정책." },
      { title: "등록", desc: "systemctl daemon-reload → enable --now app." },
      { title: "상태 확인", desc: "systemctl status app (active, 최근 로그)." },
      { title: "로그 조회", desc: "journalctl -u app -f, --since \"10 min ago\"." },
      { title: "장애 시", desc: "Restart=on-failure가 자동 재시작, 반복 실패는 StartLimit으로 중단." },
    ],
    flowNote: "journal 용량이 디스크를 채우지 않도록 /etc/systemd/journald.conf의 SystemMaxUse를 설정하거나 journalctl --vacuum-size로 정리한다.",
    concepts: [
      { term: "unit 파일", desc: "[Unit] 의존성, [Service] 실행 방법, [Install] 부팅 타깃." },
      { term: "enable / start", desc: "부팅 시 자동 실행 등록 / 지금 실행." },
      { term: "Restart=", desc: "on-failure, always 등 재시작 정책." },
      { term: "logrotate", desc: "파일 로그를 주기적으로 회전·압축·삭제." },
    ],
    code: [
      {
        file: "app.service",
        lang: "Config",
        code: `[Unit]
Description=YGNOTE API
After=network-online.target
Wants=network-online.target

[Service]
User=app
WorkingDirectory=/opt/app
EnvironmentFile=/etc/app/app.env
ExecStart=/usr/bin/java -Xms512m -Xmx512m -jar /opt/app/app.jar
SuccessExitStatus=143
Restart=on-failure
RestartSec=5
LimitNOFILE=65535
MemoryMax=1G

[Install]
WantedBy=multi-user.target

# 명령
# sudo systemctl daemon-reload
# sudo systemctl enable --now app
# systemctl status app
# journalctl -u app -f
# journalctl -u app --since "2026-12-10 09:00" --until "09:30" -p err
# journalctl -u app -b            # 이번 부팅 이후`,
      },
    ],
    points: [
      "SuccessExitStatus=143은 SIGTERM으로 정상 종료한 JVM을 실패로 보지 않게 한다.",
      "비밀 값은 unit 파일 대신 권한 600의 EnvironmentFile로 분리한다.",
      "컨테이너·쿠버네티스 환경에서는 이 역할을 런타임이 대신한다.",
    ],
    qa: [
      { q: "리눅스 서버에서 애플리케이션을 서비스로 등록하는 이유는?", a: "systemd 서비스로 등록하면 부팅 시 자동 시작, 비정상 종료 시 자동 재시작, journald를 통한 로그 수집, 실행 사용자와 리소스 제한 설정을 표준화된 방식으로 관리할 수 있습니다. nohup으로 띄우는 것보다 운영 안정성과 관측성이 높습니다." },
    ],
    related: ["셸 스크립트", "로깅", "권한"],
  },

  "실행 계획": {
    summary: "실행 계획(EXPLAIN)은 DB 옵티마이저가 쿼리를 어떤 순서로, 어떤 인덱스를 써서, 몇 행을 읽을 것으로 예상하는지 보여 준다. type이 ALL(풀 스캔)이거나 rows가 크거나 Extra에 Using filesort·Using temporary가 있으면 개선 후보다.",
    level: "중급",
    tags: ["MySQL", "SQL", "성능"],
    updated: "2026-12-10",
    analogy: "내비게이션의 경로 미리보기다. 출발 전에 \"고속도로(인덱스)로 갈지, 골목길을 전부 훑을지(풀 스캔)\", 예상 소요 시간(rows)을 보여 준다. EXPLAIN ANALYZE는 실제로 달려 본 기록이다.",
    why: "느린 쿼리를 감으로 고치면 인덱스를 추가했는데 안 타거나, 오히려 쓰기 성능만 나빠진다. 실행 계획으로 옵티마이저의 선택을 확인해야 정확한 처방을 할 수 있다.",
    flow: [
      { title: "느린 쿼리 찾기", desc: "slow query log, APM에서 상위 쿼리." },
      { title: "EXPLAIN", desc: "type, key, rows, Extra 확인." },
      { title: "EXPLAIN ANALYZE", desc: "실제 실행 시간·행 수와 예상 비교(MySQL 8.0.18+)." },
      { title: "개선", desc: "인덱스 추가·순서 조정, 쿼리 재작성, 범위 축소." },
      { title: "재확인", desc: "다시 EXPLAIN과 실제 시간 비교." },
    ],
    flowNote: "type 성능 순서(좋음 → 나쁨): const > eq_ref > ref > range > index > ALL. index는 인덱스 전체를 훑는 것이라 생각보다 나쁠 수 있다.",
    concepts: [
      { term: "type", desc: "접근 방식. ALL이면 테이블 풀 스캔." },
      { term: "key / rows", desc: "실제 쓴 인덱스 / 읽을 것으로 예상한 행 수." },
      { term: "Using index", desc: "커버링 인덱스: 테이블 접근 없이 인덱스만으로 처리." },
      { term: "Using filesort", desc: "인덱스로 정렬 못 해 별도 정렬. ORDER BY 인덱스 검토." },
    ],
    code: [
      {
        file: "explain.sql",
        lang: "MySQL 8",
        code: `EXPLAIN
SELECT id, status, created_at
FROM orders
WHERE user_id = 42 AND status = 'PAID'
ORDER BY created_at DESC
LIMIT 20;
-- type: ALL, rows: 1,200,000, Extra: Using where; Using filesort   ❌

CREATE INDEX idx_orders_user_status_created ON orders (user_id, status, created_at);

EXPLAIN ANALYZE
SELECT id, status, created_at FROM orders
WHERE user_id = 42 AND status = 'PAID'
ORDER BY created_at DESC LIMIT 20;
-- type: ref, key: idx_orders_user_status_created, rows: 35
-- Extra: Backward index scan; Using index   ✅ 정렬·테이블 접근 없음

-- 인덱스를 못 타는 흔한 패턴
-- WHERE DATE(created_at) = '2026-12-10'      → 컬럼 가공 ❌
-- WHERE created_at >= '2026-12-10' AND created_at < '2026-12-11'  ✅
-- WHERE name LIKE '%윤규'                     → 앞 와일드카드 ❌
-- WHERE phone = 01012345678                   → 문자열 컬럼에 숫자 비교(형변환) ❌`,
      },
    ],
    points: [
      "WHERE의 컬럼을 함수로 감싸거나 형변환시키면 인덱스를 못 탄다.",
      "복합 인덱스는 등치 조건 컬럼 → 범위·정렬 컬럼 순으로.",
      "운영 데이터 분포가 다르면 계획도 다르다. 운영과 비슷한 데이터로 확인한다.",
    ],
    qa: [
      { q: "실행 계획에서 가장 먼저 확인하는 항목은?", a: "type에서 ALL(풀 테이블 스캔)이나 index(풀 인덱스 스캔)인지, key에 의도한 인덱스가 선택됐는지, rows가 결과 대비 과도하게 큰지, Extra에 Using filesort나 Using temporary가 있는지 확인합니다. 그다음 EXPLAIN ANALYZE로 실제 실행 시간과 예상치를 비교합니다." },
    ],
    related: ["인덱스", "정규화", "트랜잭션과 격리 수준"],
  },

  "정규화": {
    summary: "정규화는 중복 데이터를 없애고 이상 현상(삽입·수정·삭제 이상)을 막기 위해 테이블을 의미 단위로 나누는 설계 과정이다. 실무에서는 보통 3NF까지 정규화한 뒤, 조회 성능이 꼭 필요한 곳만 의도적으로 반정규화한다.",
    level: "중급",
    tags: ["데이터베이스", "설계", "면접"],
    updated: "2026-12-10",
    analogy: "주소록 관리다. 주문서마다 고객 주소를 직접 적으면, 고객이 이사할 때 수백 장의 주문서를 다 고쳐야 하고 하나라도 빠뜨리면 주소가 서로 달라진다. 고객 주소는 고객 카드 한 장에만 적고 주문서에는 고객 번호만 적는 것이 정규화다.",
    why: "중복이 있으면 같은 정보가 여러 곳에서 서로 다른 값을 갖게 된다(데이터 정합성 붕괴). 반대로 너무 잘게 나누면 조회마다 JOIN이 많아져 느려진다. 기준을 알고 균형을 잡아야 한다.",
    flow: [
      { title: "1NF", desc: "한 칸에 값 하나(원자값). \"태그: java,spring\" 같은 콤마 목록 금지." },
      { title: "2NF", desc: "복합 키의 일부에만 종속된 컬럼 분리(부분 종속 제거)." },
      { title: "3NF", desc: "키가 아닌 컬럼에 종속된 컬럼 분리(이행 종속 제거)." },
      { title: "BCNF", desc: "모든 결정자가 후보 키가 되도록." },
      { title: "반정규화", desc: "측정된 성능 문제가 있을 때만 중복 허용 + 동기화 방법 설계." },
    ],
    flowNote: "반정규화 예: 게시글 테이블에 comment_count 컬럼을 두어 매번 COUNT하지 않기. 대신 댓글 추가·삭제 시 함께 갱신해야 한다.",
    concepts: [
      { term: "함수 종속", desc: "A가 정해지면 B가 하나로 정해지는 관계(A → B)." },
      { term: "이상 현상", desc: "삽입·수정·삭제 시 의도치 않은 데이터 문제." },
      { term: "이행 종속", desc: "A → B → C 이면 C는 A에 간접 종속." },
      { term: "반정규화", desc: "성능을 위해 의도적으로 중복을 두는 것." },
    ],
    code: [
      {
        file: "normalize.sql",
        lang: "MySQL 8",
        code: `-- ❌ 정규화 전: 주문 행마다 고객 정보·상품 정보 중복
-- orders(order_id, customer_name, customer_phone, customer_grade, grade_discount,
--        product_name, product_price, qty)
-- 문제: 고객 전화번호 변경 시 모든 주문 수정, 등급 할인율이 주문마다 다를 수 있음

-- ✅ 3NF
CREATE TABLE grade (
  grade        VARCHAR(10) PRIMARY KEY,
  discount     DECIMAL(4,2) NOT NULL          -- grade → discount (이행 종속 분리)
);
CREATE TABLE customer (
  id     BIGINT PRIMARY KEY AUTO_INCREMENT,
  name   VARCHAR(50) NOT NULL,
  phone  VARCHAR(20) NOT NULL UNIQUE,
  grade  VARCHAR(10) NOT NULL REFERENCES grade(grade)
);
CREATE TABLE product (
  id    BIGINT PRIMARY KEY AUTO_INCREMENT,
  name  VARCHAR(100) NOT NULL,
  price INT NOT NULL
);
CREATE TABLE orders (
  id          BIGINT PRIMARY KEY AUTO_INCREMENT,
  customer_id BIGINT NOT NULL REFERENCES customer(id),
  ordered_at  DATETIME NOT NULL
);
CREATE TABLE order_item (
  order_id   BIGINT NOT NULL REFERENCES orders(id),
  product_id BIGINT NOT NULL REFERENCES product(id),
  qty        INT NOT NULL,
  unit_price INT NOT NULL,          -- 주문 시점 가격 "스냅숏" (의도된 중복: 이력 보존)
  PRIMARY KEY (order_id, product_id)
);`,
      },
    ],
    points: [
      "주문 당시 가격·주소처럼 \"그 시점의 값\"을 보존해야 하는 것은 중복이 아니라 이력이다.",
      "반정규화는 측정된 성능 문제가 있을 때, 동기화 방법(트리거, 이벤트, 배치)과 함께.",
      "조회용 집계는 반정규화 대신 캐시나 별도 읽기 모델로 해결하는 방법도 있다.",
    ],
    qa: [
      { q: "정규화의 목적과 반정규화를 하는 경우는?", a: "정규화는 데이터 중복을 제거해 삽입·수정·삭제 이상을 방지하고 정합성을 보장하기 위해 합니다. 반정규화는 정규화로 인해 JOIN이 많아져 조회 성능이 요구 수준을 못 맞출 때, 집계 컬럼이나 중복 컬럼을 의도적으로 두는 것이며 데이터 동기화 비용을 감수해야 합니다." },
    ],
    related: ["인덱스", "실행 계획", "트랜잭션과 격리 수준"],
  },

  "트랜잭션과 격리 수준": {
    summary: "트랜잭션은 여러 작업을 \"모두 성공 또는 모두 실패\"로 묶는 단위로 ACID를 보장한다. 격리 수준(READ UNCOMMITTED, READ COMMITTED, REPEATABLE READ, SERIALIZABLE)은 동시에 실행되는 트랜잭션끼리 서로의 변경을 얼마나 볼 수 있는지 정하며, MySQL InnoDB 기본은 REPEATABLE READ다.",
    level: "중급",
    tags: ["데이터베이스", "트랜잭션", "면접"],
    updated: "2026-12-10",
    analogy: "은행 창구에서 계좌 이체는 \"A에서 빼기 + B에 넣기\"가 한 세트(원자성)다. 격리 수준은 칸막이 높이다. 칸막이가 낮으면 옆 창구가 아직 확정 안 된 금액을 엿보고(더티 리드), 높을수록 안전하지만 줄이 길어진다(동시성 저하).",
    why: "격리 수준을 모르면 \"분명 재고를 확인했는데 마이너스가 됐어요\" 같은 동시성 버그를 이해할 수 없다. 높은 격리 수준이 모든 문제를 해결하는 것도 아니어서, 락·낙관적 락·제약 조건과 함께 설계해야 한다.",
    flow: [
      { title: "BEGIN", desc: "트랜잭션 시작(Spring은 @Transactional 진입 시)." },
      { title: "읽기", desc: "격리 수준에 따라 MVCC 스냅숏 또는 최신 커밋 값을 읽음." },
      { title: "쓰기", desc: "행에 락을 걸고 변경(undo 로그에 이전 값 보관)." },
      { title: "COMMIT", desc: "변경 확정, 다른 트랜잭션에 보이게 됨, 락 해제." },
      { title: "ROLLBACK", desc: "실패 시 undo 로그로 되돌림." },
    ],
    flowNote: "REPEATABLE READ에서 일반 SELECT는 스냅숏을 읽지만, UPDATE나 SELECT ... FOR UPDATE는 최신 값을 읽고 락을 건다. 그래서 \"읽고 계산해서 쓰기\"는 락 없이 하면 갱신 손실이 생길 수 있다.",
    concepts: [
      { term: "ACID", desc: "원자성·일관성·격리성·지속성." },
      { term: "더티 리드 / 반복 불가능 읽기 / 팬텀", desc: "커밋 안 된 값 읽기 / 같은 행 재조회 시 값 변경 / 같은 조건 재조회 시 행 추가." },
      { term: "MVCC", desc: "행의 여러 버전을 두어 읽기가 쓰기를 막지 않게." },
      { term: "갱신 손실", desc: "두 트랜잭션이 같은 값을 읽고 각자 덮어써 하나가 사라짐." },
    ],
    code: [
      {
        file: "StockService.java",
        lang: "Spring Data JPA",
        code: `// ❌ 갱신 손실: 두 요청이 동시에 stock=10을 읽고 각자 9로 저장
@Transactional
public void decreaseBad(Long id) {
    Product p = repo.findById(id).orElseThrow();
    p.setStock(p.getStock() - 1);
}

// ✅ 1) 비관적 락: SELECT ... FOR UPDATE
public interface ProductRepository extends JpaRepository<Product, Long> {
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findForUpdate(@Param("id") Long id);

    // ✅ 2) 원자적 UPDATE + 조건
    @Modifying
    @Query("update Product p set p.stock = p.stock - :qty where p.id = :id and p.stock >= :qty")
    int decrease(@Param("id") Long id, @Param("qty") int qty);    // 0이면 재고 부족
}

// ✅ 3) 낙관적 락: 충돌 시 예외 → 재시도
@Entity
class Product {
    @Id Long id;
    int stock;
    @Version Long version;        // UPDATE ... WHERE id=? AND version=?
}

// 격리 수준 확인 (MySQL)
// SELECT @@transaction_isolation;   -- REPEATABLE-READ`,
      },
    ],
    points: [
      "\"읽고 → 계산 → 쓰기\"는 락(FOR UPDATE), 조건부 원자 UPDATE, 낙관적 락 중 하나로 보호한다.",
      "트랜잭션은 짧게. 안에서 외부 API 호출을 하면 락을 오래 잡는다.",
      "격리 수준을 올리기 전에 유니크 제약·원자적 쿼리로 해결할 수 있는지 먼저 본다.",
    ],
    qa: [
      { q: "트랜잭션 격리 수준별로 발생할 수 있는 문제는?", a: "READ UNCOMMITTED는 커밋되지 않은 데이터를 읽는 더티 리드, READ COMMITTED는 같은 행을 다시 읽을 때 값이 달라지는 반복 불가능한 읽기, REPEATABLE READ는 같은 조건으로 다시 조회할 때 새 행이 보이는 팬텀 리드가 발생할 수 있습니다. SERIALIZABLE은 이를 모두 막지만 동시성이 가장 낮습니다. MySQL InnoDB는 REPEATABLE READ에서 MVCC와 넥스트 키 락으로 팬텀도 대부분 방지합니다." },
    ],
    related: ["인덱스", "Redis 분산 락", "읽기 복제와 샤딩"],
  },

  "읽기 복제와 샤딩": {
    summary: "읽기 복제(Replication)는 쓰기는 Primary 한 대에서, 읽기는 복제본(Replica) 여러 대로 분산해 읽기 부하를 나누는 방법이고, 샤딩(Sharding)은 데이터 자체를 키 기준으로 여러 DB에 나눠 저장해 쓰기와 용량까지 확장하는 방법이다. 샤딩은 복잡도가 매우 커서 마지막 수단이다.",
    level: "심화",
    tags: ["데이터베이스", "확장", "아키텍처"],
    updated: "2026-12-10",
    analogy: "복제는 원본 책(Primary)을 여러 권 복사해 도서관 지점마다 비치하는 것이다. 열람(읽기)은 어디서든 되지만 수정은 원본에서만 하고 복사본은 나중에 따라온다. 샤딩은 백과사전을 ㄱ~ㅁ, ㅂ~ㅅ, ㅇ~ㅎ 권으로 나눠 다른 건물에 보관하는 것이다.",
    why: "DB 한 대로 버티기 어려워질 때 무작정 샤딩하면 JOIN·트랜잭션·재분배 문제를 떠안는다. 보통 쿼리 튜닝 → 캐시 → 읽기 복제 → 수직 분할(서비스별 DB) → 샤딩 순으로 단계적으로 간다.",
    flow: [
      { title: "튜닝·캐시", desc: "인덱스, 쿼리 개선, Redis 캐시로 부하부터 줄인다." },
      { title: "읽기 복제", desc: "Primary의 binlog를 Replica가 받아 재생(비동기)." },
      { title: "읽기/쓰기 분리", desc: "readOnly 트랜잭션은 Replica로 라우팅." },
      { title: "수직 분할", desc: "주문 DB, 회원 DB처럼 도메인별로 분리." },
      { title: "샤딩", desc: "user_id 해시 등 샤드 키로 데이터 분산, 라우팅 계층 필요." },
    ],
    flowNote: "비동기 복제는 지연(replication lag)이 있다. 글을 쓰고 바로 목록을 읽으면 Replica에서는 안 보일 수 있으니, 쓴 직후 읽기는 Primary로 보낸다.",
    concepts: [
      { term: "복제 지연", desc: "Primary 커밋 후 Replica에 반영되기까지의 시간 차." },
      { term: "샤드 키", desc: "데이터를 나누는 기준. 고르게 분산되고 주로 함께 조회되는 키." },
      { term: "핫스팟", desc: "특정 샤드에 트래픽이 몰리는 현상." },
      { term: "리샤딩", desc: "샤드 수를 바꿀 때 데이터 재분배. 일관 해싱으로 이동 최소화." },
    ],
    code: [
      {
        file: "RoutingDataSource.java",
        lang: "Spring Boot 3",
        code: `// 읽기 전용 트랜잭션은 Replica로
public class RoutingDataSource extends AbstractRoutingDataSource {
    @Override
    protected Object determineCurrentLookupKey() {
        return TransactionSynchronizationManager.isCurrentTransactionReadOnly() ? "replica" : "primary";
    }
}

@Configuration
class DataSourceConfig {
    @Bean
    DataSource dataSource(@Qualifier("primaryDs") DataSource primary,
                          @Qualifier("replicaDs") DataSource replica) {
        RoutingDataSource routing = new RoutingDataSource();
        routing.setTargetDataSources(Map.of("primary", primary, "replica", replica));
        routing.setDefaultTargetDataSource(primary);
        routing.afterPropertiesSet();
        // 트랜잭션 시작 후 실제 커넥션을 얻도록 지연
        return new LazyConnectionDataSourceProxy(routing);
    }
}

@Service
class PostQueryService {
    @Transactional(readOnly = true)      // → replica
    public List<PostDto> list() { /* ... */ return List.of(); }
}

// 샤드 선택 (개념)
// int shard = Math.floorMod(userId.hashCode(), SHARD_COUNT);   // 단순 해시: 샤드 수 변경 시 대이동
// → 일관 해싱 또는 범위/디렉터리 기반 매핑 테이블 고려`,
      },
    ],
    points: [
      "LazyConnectionDataSourceProxy가 없으면 readOnly 판단 전에 커넥션을 잡아 라우팅이 안 된다.",
      "쓴 직후 읽기(read-your-writes)가 필요한 화면은 Primary에서 읽는다.",
      "샤딩 전에 정말 필요한지(데이터 크기·쓰기 TPS) 수치로 확인한다.",
    ],
    qa: [
      { q: "Replication과 Sharding의 차이는?", a: "Replication은 같은 데이터를 여러 서버에 복제해 읽기 부하를 분산하고 가용성을 높이지만 쓰기는 Primary 한 대에 몰립니다. Sharding은 데이터를 샤드 키 기준으로 여러 서버에 나눠 저장해 쓰기와 저장 용량까지 수평 확장하지만, 샤드 간 JOIN과 트랜잭션이 어렵고 재분배가 복잡합니다." },
    ],
    related: ["수평 확장", "트랜잭션과 격리 수준", "RDS"],
  },

  "Redis 자료구조": {
    summary: "Redis는 단순 키-값 저장소가 아니라 String, Hash, List, Set, Sorted Set, Stream 등 자료구조를 제공하는 인메모리 DB다. 용도에 맞는 자료구조를 고르면 캐시뿐 아니라 카운터, 랭킹, 중복 제거, 큐, 세션까지 원자적으로 빠르게 처리한다.",
    level: "중급",
    tags: ["Redis", "NoSQL", "자료구조"],
    updated: "2026-12-10",
    analogy: "만능 수납장이다. 서랍 하나에 물건 하나(String), 칸막이 서랍(Hash), 줄 세운 통(List), 중복 없는 바구니(Set), 점수 순으로 자동 정렬되는 진열대(Sorted Set)를 용도에 맞게 골라 쓴다.",
    why: "모든 것을 JSON 문자열로 넣으면 일부만 바꿀 때도 전체를 읽고 써야 하고 동시성 문제가 생긴다. INCR, ZINCRBY, SADD처럼 서버에서 원자적으로 처리되는 명령을 쓰면 락 없이도 정확하고 빠르다.",
    flow: [
      { title: "용도 파악", desc: "단순 값/카운터, 객체 필드, 순서, 중복 제거, 순위?" },
      { title: "자료구조 선택", desc: "String / Hash / List / Set / Sorted Set / Stream." },
      { title: "키 설계", desc: "서비스:엔티티:id:용도 (예: rank:daily:20261210)." },
      { title: "만료", desc: "EXPIRE로 TTL 설정, 메모리 관리." },
      { title: "원자 연산", desc: "INCR, HINCRBY, ZINCRBY 또는 Lua 스크립트." },
    ],
    flowNote: "Redis는 단일 스레드로 명령을 처리한다. KEYS *, 큰 컬렉션 전체 조회(SMEMBERS, HGETALL) 같은 O(N) 명령은 운영에서 서버를 멈출 수 있어 SCAN 계열을 쓴다.",
    concepts: [
      { term: "String", desc: "값·카운터(INCR)·분산 락(SET NX PX)." },
      { term: "Hash", desc: "객체 필드 저장(HSET user:1 name ...)." },
      { term: "Set / Sorted Set", desc: "중복 없는 집합 / 점수로 정렬된 집합(랭킹)." },
      { term: "Stream", desc: "로그형 메시지 큐. 컨슈머 그룹 지원." },
    ],
    code: [
      {
        file: "redis-structures.sh",
        lang: "Shell",
        code: `# String: 조회수 카운터 (원자적)
INCR post:42:views
# 1분 요청 제한 카운터
INCR rate:user:7:202612100931
EXPIRE rate:user:7:202612100931 60

# Hash: 사용자 프로필 일부만 수정
HSET user:7 name "윤규" grade "GOLD"
HINCRBY user:7 point 100
HGET user:7 grade

# Set: 일일 순 방문자(중복 제거)
SADD visit:20261210 user:7 user:8 user:7
SCARD visit:20261210            # 2

# Sorted Set: 실시간 인기글 랭킹
ZINCRBY rank:posts:20261210 1 post:42
ZREVRANGE rank:posts:20261210 0 9 WITHSCORES   # Top 10

# List: 최근 본 상품 (최대 20개)
LPUSH recent:user:7 product:100
LTRIM recent:user:7 0 19

# 운영 안전
SCAN 0 MATCH "post:*" COUNT 100   # KEYS * 대신
MEMORY USAGE user:7`,
      },
    ],
    points: [
      "카운터·랭킹은 DB 대신 Redis 원자 연산으로 처리하고 주기적으로 DB에 반영한다.",
      "모든 캐시 키에 TTL을 둔다. maxmemory-policy(allkeys-lru 등)도 설정한다.",
      "큰 키(수십만 원소 컬렉션)는 쪼갠다. 삭제는 UNLINK(비동기)로.",
    ],
    qa: [
      { q: "Redis로 실시간 랭킹을 구현하는 방법은?", a: "Sorted Set을 사용해 멤버(게시글 ID)와 점수(조회수·좋아요)를 저장하고, 이벤트마다 ZINCRBY로 점수를 원자적으로 올립니다. ZREVRANGE로 상위 N개를 O(log N + N)으로 조회하며, 날짜별 키와 TTL로 기간별 랭킹을 관리합니다." },
    ],
    related: ["Redis 캐시 전략", "Redis 분산 락", "Rate Limiting"],
  },

  "MongoDB 개요": {
    summary: "MongoDB는 JSON과 비슷한 BSON 문서를 컬렉션에 저장하는 문서형 NoSQL DB다. 스키마가 유연하고 함께 읽는 데이터를 한 문서에 내장(embed)해 JOIN 없이 읽을 수 있으며, 레플리카 셋과 샤딩으로 확장한다.",
    level: "중급",
    tags: ["MongoDB", "NoSQL"],
    updated: "2026-12-10",
    analogy: "RDB가 엑셀 표 여러 장을 번호로 연결하는 방식이라면, MongoDB는 서류철이다. 주문서 한 장 안에 배송지·상품 목록을 함께 적어 두면, 서류철 하나만 꺼내면 끝난다.",
    why: "게시글 + 댓글, 상품 + 옵션처럼 항상 함께 읽고 구조가 자주 바뀌는 데이터는 문서 모델이 자연스럽다. 하지만 관계가 복잡하고 여러 엔티티를 오가는 트랜잭션이 많다면 RDB가 더 맞다. 선택 기준을 알아야 한다.",
    flow: [
      { title: "접근 패턴 정의", desc: "어떤 화면에서 무엇을 함께 읽는가를 먼저 정한다." },
      { title: "임베드 vs 참조", desc: "함께 읽고 크기가 제한적이면 내장, 독립적이거나 무한히 커지면 참조." },
      { title: "인덱스", desc: "조회 조건에 맞는 단일·복합 인덱스." },
      { title: "레플리카 셋", desc: "Primary 1 + Secondary N, 자동 페일오버." },
      { title: "샤딩", desc: "샤드 키 기준으로 컬렉션 분산." },
    ],
    flowNote: "문서 하나는 최대 16MB다. 댓글처럼 끝없이 늘어나는 배열을 한 문서에 내장하면 한계에 부딪힌다.",
    concepts: [
      { term: "문서 / 컬렉션", desc: "RDB의 행 / 테이블에 해당." },
      { term: "임베딩", desc: "관련 데이터를 문서 안에 중첩. 읽기 빠름." },
      { term: "Aggregation Pipeline", desc: "$match → $group → $sort 단계로 집계." },
      { term: "다중 문서 트랜잭션", desc: "4.0+ 지원하지만 비용이 크다. 단일 문서 원자성이 기본." },
    ],
    code: [
      {
        file: "mongo.js",
        lang: "JavaScript",
        code: `// 주문: 배송지·상품을 내장 (함께 읽음)
db.orders.insertOne({
  userId: 42,
  status: "PAID",
  shipping: { name: "윤규", city: "서울", zip: "06000" },
  items: [
    { productId: 100, name: "키보드", price: 89000, qty: 1 },
    { productId: 200, name: "마우스", price: 39000, qty: 2 },
  ],
  createdAt: new Date(),
});

db.orders.createIndex({ userId: 1, createdAt: -1 });

// 내 최근 주문
db.orders.find({ userId: 42 }).sort({ createdAt: -1 }).limit(10);

// 일부 필드만 원자적으로 수정
db.orders.updateOne({ _id: id, status: "PAID" }, { $set: { status: "SHIPPED" } });

// 집계: 상품별 판매 수량
db.orders.aggregate([
  { $match: { status: { $in: ["PAID", "SHIPPED"] } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.productId", sold: { $sum: "$items.qty" } } },
  { $sort: { sold: -1 } },
  { $limit: 10 },
]);`,
      },
    ],
    points: [
      "스키마가 유연해도 애플리케이션에서 스키마 검증(JSON Schema validator, 코드 레벨)을 한다.",
      "RDB처럼 정규화해서 $lookup을 남발하면 MongoDB의 장점이 사라진다.",
      "돈·재고처럼 강한 일관성과 복잡한 트랜잭션이 핵심이면 RDB를 우선 고려한다.",
    ],
    qa: [
      { q: "RDB와 MongoDB는 각각 언제 쓰나요?", a: "데이터 간 관계가 복잡하고 여러 테이블에 걸친 트랜잭션과 강한 일관성이 중요하면 RDB가 적합합니다. 함께 읽는 데이터를 한 문서로 저장할 수 있고 스키마가 자주 바뀌거나 대량의 반정형 데이터를 수평 확장해야 하면 MongoDB 같은 문서형 DB가 적합합니다." },
    ],
    related: ["정규화", "읽기 복제와 샤딩", "Elasticsearch 기초"],
  },

  "Elasticsearch 기초": {
    summary: "Elasticsearch는 Lucene 기반의 분산 검색·분석 엔진이다. 문서를 저장할 때 텍스트를 형태소로 쪼개 역색인을 만들어 두기 때문에, LIKE '%검색어%'로는 느리고 부정확한 전문 검색을 빠르고 관련도 순으로 처리한다. 로그 분석(ELK)에도 많이 쓴다.",
    level: "중급",
    tags: ["Elasticsearch", "검색"],
    updated: "2026-12-10",
    analogy: "책 뒤의 색인(찾아보기)이다. \"트랜잭션 → 45, 120, 233쪽\"처럼 단어마다 등장 위치를 미리 정리해 두면, 책 전체를 넘기지 않고 바로 찾는다. 역색인은 이 색인을 모든 단어에 대해 자동으로 만든 것이다.",
    why: "RDB의 LIKE '%키워드%'는 인덱스를 못 타서 풀 스캔이고, \"자바 스프링\"과 \"스프링으로 자바\" 같은 유사도 순 정렬, 오타 허용, 동의어 처리가 안 된다. 검색 품질이 중요한 서비스는 전용 엔진이 필요하다.",
    flow: [
      { title: "매핑 정의", desc: "필드 타입: text(분석·검색), keyword(정확 일치·집계)." },
      { title: "분석", desc: "애널라이저가 문장을 토큰으로(한국어는 nori 형태소 분석기)." },
      { title: "역색인", desc: "토큰 → 문서 목록으로 저장. 샤드·레플리카로 분산." },
      { title: "검색", desc: "match(전문 검색), term(정확 일치), bool로 조합." },
      { title: "점수", desc: "BM25로 관련도 점수 계산 후 정렬." },
    ],
    flowNote: "Elasticsearch는 원본 데이터 저장소(Source of Truth)가 아니다. 원본은 RDB에 두고 CDC·이벤트로 색인을 동기화하는 구조가 일반적이다.",
    concepts: [
      { term: "인덱스 / 문서", desc: "RDB의 테이블 / 행에 해당." },
      { term: "역색인", desc: "단어 → 문서 ID 목록 매핑." },
      { term: "text vs keyword", desc: "분석해서 검색 vs 통째로 정확 일치·정렬·집계." },
      { term: "near real-time", desc: "색인 후 refresh(기본 1초) 뒤에 검색에 보인다." },
    ],
    code: [
      {
        file: "es.http",
        lang: "Text",
        code: `PUT /posts
{
  "settings": { "analysis": { "analyzer": { "ko": { "type": "custom", "tokenizer": "nori_tokenizer" } } } },
  "mappings": {
    "properties": {
      "title":    { "type": "text", "analyzer": "ko" },
      "body":     { "type": "text", "analyzer": "ko" },
      "tags":     { "type": "keyword" },
      "createdAt":{ "type": "date" }
    }
  }
}

POST /posts/_doc/42
{ "title": "스프링 트랜잭션 전파", "body": "트랜잭션 전파 속성 정리", "tags": ["spring"], "createdAt": "2026-12-10" }

GET /posts/_search
{
  "query": {
    "bool": {
      "must":   [{ "multi_match": { "query": "트랜잭션", "fields": ["title^2", "body"] } }],
      "filter": [{ "term": { "tags": "spring" } },
                 { "range": { "createdAt": { "gte": "now-1y" } } }]
    }
  },
  "highlight": { "fields": { "body": {} } }
}`,
      },
    ],
    points: [
      "정확 일치·집계·정렬 필드는 keyword, 전문 검색 필드는 text.",
      "점수와 무관한 조건은 filter에 넣으면 캐시되고 빠르다.",
      "매핑은 한번 정하면 바꾸기 어렵다. 변경 시 새 인덱스로 reindex + alias 전환.",
    ],
    qa: [
      { q: "Elasticsearch가 RDB의 LIKE 검색보다 빠른 이유는?", a: "문서를 저장할 때 텍스트를 토큰으로 분석해 단어별로 해당 문서 목록을 저장하는 역색인을 미리 만들어 두기 때문입니다. 검색 시 전체를 훑지 않고 역색인에서 바로 문서를 찾으며, BM25 같은 알고리즘으로 관련도 점수를 계산해 정렬합니다." },
    ],
    related: ["인덱스", "MongoDB 개요", "로깅"],
  },
};
