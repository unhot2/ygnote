import type { Article } from "../types";

/** Infra 탭: Git과 협업 · Linux · 데이터베이스 */
export const INFRA_GIT_LINUX_DB_ARTICLES: Record<string, Article> = {
  "Git 기본 흐름": {
    summary: "Git(깃)은 코드의 변경 이력을 시간순으로 안전하게 저장하고, 여러 사람이 함께 작업할 수 있게 해 주는 도구다. 내 컴퓨터에서 고친 파일 중 남길 것만 골라(add) 사진 찍듯 기록하고(commit), 팀 공용 서버에 올리는(push) 3단계 흐름으로 움직인다.",
    level: "기초",
    tags: ["Git", "협업"],
    updated: "2026-12-10",
    analogy: "사진 앨범 만들기와 같다. 책상 위에 널린 사진들(작업 폴더) 중에서 앨범에 넣을 사진만 따로 바구니에 골라 담고(add), 날짜와 제목을 적어 앨범 한 페이지로 붙인 뒤(commit), 가족 단톡방 공유 앨범에 올리는(push) 과정이다.",
    why: "add, commit, push의 차이를 모르면 '분명 저장했는데 팀원이 못 봐요', '비밀번호가 적힌 파일까지 실수로 다 올라갔어요' 같은 사고가 자주 난다. 또 작업이 꼬였을 때 어제 상태로 안전하게 되돌리려면 이 기본 흐름을 정확히 알아야 한다.",
    flow: [
      { title: "1. 파일 수정", desc: "내 컴퓨터 작업 폴더에서 코드를 고치고, git status로 무엇이 바뀌었는지 확인한다." },
      { title: "2. 골라 담기 (add)", desc: "git add 명령으로 이번 기록에 포함할 변경 내용만 장바구니(스테이징 영역)에 담는다." },
      { title: "3. 내 컴퓨터에 기록 (commit)", desc: "git commit으로 '왜 바꿨는지' 설명을 적어 내 컴퓨터의 저장소에 스냅샷(사진)처럼 저장한다." },
      { title: "4. 팀 변경사항 받기 (pull)", desc: "내 작업을 올리기 전에 git pull로 다른 팀원이 먼저 올린 코드를 내 컴퓨터로 받아 합친다." },
      { title: "5. 공유 서버에 올리기 (push)", desc: "git push로 내 컴퓨터에 쌓아 둔 커밋을 GitHub 같은 원격 저장소에 올려 팀원에게 공유한다." },
    ],
    flowNote: "실수를 되돌릴 때도 단계에 따라 명령이 다르다. 수정 중인 파일 버리기는 git restore, 장바구니(add)에서 빼기는 git restore --staged, 이미 팀과 공유(push)한 커밋을 취소할 때는 기록을 지우지 않고 반대 내용의 새 커밋을 만드는 git revert를 쓴다.",
    concepts: [
      { term: "스테이징 영역 (Staging Area)", desc: "커밋하기 전에 '이번에 기록할 변경분'만 임시로 모아 두는 장바구니 공간이다." },
      { term: "HEAD (헤드)", desc: "내가 지금 보고 있는 현재 위치(보통 현재 작업 중인 브랜치의 최신 커밋)를 가리키는 표시다." },
      { term: "origin (오리진)", desc: "GitHub 등에서 내 컴퓨터로 코드를 복제(clone)해 올 때 자동으로 붙는 원격 저장소의 기본 별명이다." },
      { term: "fetch vs pull", desc: "fetch는 원격 서버의 변경사항을 확인만 하고 내 코드에 합치지는 않으며, pull은 받아와서 바로 내 코드와 합친다." },
      { term: ".gitignore", desc: "빌드 결과물이나 비밀번호 파일(.env)처럼 Git이 추적하지 말고 무시해야 할 파일 목록을 적어 두는 설정 파일이다." },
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
      "커밋 하나에는 '로그인 버튼 오류 수정'처럼 하나의 논리적인 작업만 담고, 메시지는 '무엇을 왜 고쳤는지' 적는다.",
      "이미 원격 서버에 push한 커밋은 기록을 덮어쓰는 amend나 reset으로 고치지 말고, 안전하게 revert로 되돌린다.",
      "비밀번호나 API 키가 담긴 .env 파일은 프로젝트 시작부터 .gitignore에 등록한다. 실수로 이미 올렸다면 기록에 남으므로 키 자체를 즉시 폐기하고 새로 발급받아야 한다.",
    ],
    qa: [
      { q: "git reset과 git revert의 차이는 무엇인가요?", a: "둘 다 과거로 되돌리는 기능이지만 방식이 다릅니다. reset은 아예 시간을 거슬러 올라가듯 이후 커밋 기록을 지워 버리기 때문에, 이미 팀원들과 공유한 브랜치에서 쓰면 서로의 기록이 어긋나 큰 혼란이 생깁니다. 반면 revert는 과거 커밋을 지우지 않고 그 변경을 정반대로 되돌리는 '새 커밋'을 하나 더 추가합니다. 기록이 깔끔하게 남기 때문에 팀과 공유된 브랜치에서도 안전하게 쓸 수 있습니다." },
    ],
    related: ["브랜치 전략", "merge vs rebase", "충돌 해결"],
  },

  "브랜치 전략": {
    summary: "브랜치 전략은 팀원들이 각자 독립된 작업 공간(브랜치)을 언제 만들고, 어디로 합치며, 어떤 기준으로 서비스에 배포할지 정한 팀의 약속이다. 앱처럼 버전별로 출시하는 서비스는 Git Flow를, 웹사이트처럼 하루에도 여러 번 배포하는 서비스는 GitHub Flow를 많이 쓴다.",
    level: "중급",
    tags: ["Git", "협업", "배포"],
    updated: "2026-12-10",
    analogy: "도로 교통 규칙과 같다. 규칙 없이 아무 차선에서나 끼어들면 사고가 나듯, 메인 고속도로(main 브랜치)는 항상 막힘없이 달릴 수 있게 비워 두고, 공사는 갓길(기능 브랜치)에서 진행한 뒤 안전 점검(코드 리뷰와 자동 테스트)을 통과해야 본선에 합류하게 하는 규칙이다.",
    why: "브랜치 규칙이 없으면 '지금 사용자에게 나가는 최신 코드가 어느 브랜치인지' 헷갈리거나, 테스트도 안 끝난 미완성 코드가 실수로 실제 서비스에 배포된다. 또 작업 브랜치를 너무 오래 열어 두면 나중에 합칠 때 코드 충돌이 눈덩이처럼 커진다.",
    flow: [
      { title: "GitHub Flow (가장 단순한 방식)", desc: "실제 서비스용 main 브랜치 하나를 두고, 작업마다 짧은 기능 브랜치를 만들어 PR(코드 합치기 요청) 리뷰와 자동 테스트를 통과하면 main에 합치고 바로 배포한다." },
      { title: "Git Flow (버전 출시용)", desc: "실서비스(main), 개발 통합(develop), 기능(feature), 출시 준비(release), 긴급 수정(hotfix)으로 브랜치를 엄격하게 나눠 정해진 주기마다 버전을 출시한다." },
      { title: "트렁크 기반 개발 (초고속 통합)", desc: "모든 개발자가 main 브랜치에 하루 1번 이상 아주 작은 단위로 코드를 합치고, 아직 공개하면 안 되는 미완성 기능은 설정 스위치(피처 플래그)로 가려 둔다." },
      { title: "릴리스 태그 남기기", desc: "실제로 서비스를 배포하는 순간의 커밋에 v1.4.0 같은 이름표(태그)를 붙여 언제든 그 버전 코드를 다시 찾을 수 있게 한다." },
    ],
    flowNote: "어떤 전략을 선택하든 핵심 원칙은 두 가지다. 첫째, main 브랜치는 언제 배포해도 문제없을 만큼 항상 정상 상태여야 하고, 둘째, 작업 브랜치는 최대한 짧게 유지해 자주 합쳐야 한다.",
    concepts: [
      { term: "기능 브랜치 (Feature Branch)", desc: "feat/order-cancel처럼 새 기능 하나를 만들기 위해 잠시 팠다가, main에 합친 뒤 바로 삭제하는 브랜치다." },
      { term: "핫픽스 (Hotfix)", desc: "실제 서비스에서 치명적인 버그가 터졌을 때, 개발 중인 다른 기능을 건드리지 않고 main에서 바로 갈라 나와 긴급히 고쳐 배포하는 브랜치다." },
      { term: "피처 플래그 (Feature Flag)", desc: "코드는 이미 서버에 배포했지만, 관리자 설정 값(ON/OFF)에 따라 사용자에게 기능을 보여 줄지 말지 켜고 끄는 기술이다." },
      { term: "브랜치 보호 규칙", desc: "GitHub 설정에서 main 브랜치에 직접 push하는 것을 막고, 반드시 팀원의 코드 리뷰 승인과 자동 테스트(CI)를 통과해야만 합칠 수 있게 잠그는 기능이다." },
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
      "소규모 팀이거나 수시로 배포하는 웹·API 서비스라면 단순한 GitHub Flow가 좋고, 앱스토어 심사를 거쳐야 하는 모바일 앱처럼 버전별 유지보수가 필요하면 Git Flow가 맞다.",
      "기능 브랜치는 길어도 며칠 안에 끝낼 크기로 쪼갠다. 작업이 길어지면 작은 단위로 나누어 먼저 합치고 피처 플래그로 숨기는 편이 훨씬 안전하다.",
      "실수로 main에 바로 올리는 사고를 원천 차단하려면 GitHub의 브랜치 보호 규칙을 꼭 켜 둔다.",
    ],
    qa: [
      { q: "Git Flow와 GitHub Flow는 어떻게 다르고 언제 쓰나요?", a: "Git Flow는 main, develop, release, hotfix 등 브랜치를 목적별로 세분화해 정해진 일정에 맞춰 버전을 출시할 때 체계적이지만, 절차가 복잡하고 관리할 브랜치가 많습니다. 반면 GitHub Flow는 기준 브랜치(main)와 임시 작업 브랜치 두 종류만 운영하며, 리뷰와 테스트가 끝나면 바로 합쳐서 배포하므로 빠르게 업데이트하는 웹 서비스에 잘 맞습니다." },
    ],
    related: ["Git 기본 흐름", "merge vs rebase", "배포 전략"],
  },

  "merge vs rebase": {
    summary: "merge(병합)와 rebase(리베이스)는 두 브랜치의 코드를 하나로 합치는 두 가지 방법이다. merge는 두 갈래가 만나는 '병합 기록'을 남겨 실제 작업 흐름을 그대로 보존하고, rebase는 내 커밋들을 상대 브랜치의 맨 끝으로 옮겨 달아 히스토리를 한 줄로 깔끔하게 정리한다.",
    level: "중급",
    tags: ["Git", "협업"],
    updated: "2026-12-10",
    analogy: "두 갈래로 나뉜 강물에 비유할 수 있다. merge는 두 물줄기가 합류 지점에서 만나 하나의 큰 강이 되는 지도 그대로 그리는 것이고, rebase는 내가 판 지류를 통째로 들어 올려 본류 맨 하류 끝에 이어 붙여서 마치 처음부터 강이 한 줄이었던 것처럼 지도를 깔끔하게 다시 그리는 것이다.",
    why: "여러 사람이 동시에 merge만 하면 커밋 기록이 거미줄처럼 얽혀서 나중에 어떤 변경 때문에 버그가 났는지 찾기가 힘들어진다. 반대로 남들과 이미 공유한 브랜치에 rebase를 쓰면 커밋의 고유 번호(해시)가 전부 바뀌어 팀원의 작업과 충돌하고 기록이 꼬인다.",
    flow: [
      { title: "상황 발생", desc: "내가 기능 브랜치에서 작업하는 동안, main 브랜치에 다른 팀원의 새 커밋이 올라왔다." },
      { title: "merge로 합치기", desc: "git merge main을 실행하면 두 갈래를 합쳤다는 '병합 커밋'이 하나 새로 생기며, 기존 커밋들의 고유 번호는 그대로 유지된다." },
      { title: "rebase로 합치기", desc: "git rebase main을 실행하면 내 커밋들을 잠시 떼어 두었다가 최신 main 끝에 하나씩 다시 적용한다. 기록이 한 줄이 되지만 내 커밋들의 고유 번호가 새로 바뀐다." },
      { title: "원격 서버에 올리기", desc: "rebase는 기존 커밋 기록을 새로 쓴 것이므로, 내 전용 브랜치를 push할 때 안전장치 옵션(--force-with-lease)을 붙여 덮어쓴다." },
      { title: "PR 최종 합치기", desc: "GitHub에서 PR(코드 합치기 요청)을 완료할 때는 팀 규칙에 따라 일반 Merge, 커밋을 하나로 뭉치는 Squash, 또는 Rebase 중 하나를 고른다." },
    ],
    flowNote: "rebase 뒤 강제 push가 필요할 때는 무조건 --force 대신 --force-with-lease를 써야 한다. 이 옵션은 내 마지막 확인 이후 원격 브랜치에 누군가 새 커밋을 올리지 않았을 때만 덮어쓰도록 막아 주는 안전장치다.",
    concepts: [
      { term: "fast-forward (빨리감기 병합)", desc: "두 브랜치가 갈라진 적 없이 한쪽만 앞서 나간 상태라면, 별도의 병합 커밋을 만들지 않고 브랜치 이름표만 앞으로 옮겨 합치는 방식이다." },
      { term: "squash merge (스쿼시 병합)", desc: "기능 브랜치에서 자잘하게 쌓은 여러 커밋('오타 수정', '테스트 추가' 등)을 PR을 합칠 때 깔끔한 커밋 1개로 뭉쳐서 main에 넣는 방식이다." },
      { term: "interactive rebase (대화형 리베이스)", desc: "git rebase -i 명령으로 커밋을 합치거나 순서를 바꾸고 메시지를 다듬어 PR 올리기 전에 기록을 정리하는 기능이다." },
      { term: "rebase의 황금률", desc: "이미 원격에 올려 다른 사람과 함께 쓰는 브랜치(main 등)에서는 절대 rebase를 하지 않는다는 원칙이다." },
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
      "아직 나 혼자만 쓰는 로컬·PR 브랜치를 최신 main에 맞추거나 커밋을 정리할 때는 rebase가 좋고, 이미 팀원이 함께 쓰는 공용 브랜치를 합칠 때는 merge를 쓴다.",
      "실무에서는 PR을 main에 합칠 때 자잘한 작업 커밋이 main에 남지 않도록 squash merge를 쓰는 팀이 많다.",
      "rebase 도중 충돌이 너무 복잡해서 꼬였다면 당황하지 말고 git rebase --abort를 입력해 시작 전 상태로 원상복구하면 된다.",
    ],
    qa: [
      { q: "merge와 rebase의 차이점은 무엇이고 각각 언제 쓰나요?", a: "merge는 두 브랜치가 합쳐졌다는 병합 커밋을 남기기 때문에 언제 누가 갈라져 작업했는지 실제 이력이 그대로 남지만 그래프가 복잡해질 수 있습니다. rebase는 내 커밋을 기준 브랜치 끝에 재배치해 일직선의 깔끔한 이력을 만들지만 커밋 번호가 바뀝니다. 따라서 아직 나만 쓰는 작업 브랜치를 정리할 때는 rebase를, 이미 팀과 공유된 브랜치의 기록을 보존하며 합칠 때는 merge를 사용합니다." },
    ],
    related: ["Git 기본 흐름", "충돌 해결", "브랜치 전략"],
  },

  "충돌 해결": {
    summary: "Git 충돌(Conflict)은 두 사람이 같은 파일의 똑같은 줄을 서로 다르게 고쳤을 때, Git이 어느 쪽을 남겨야 할지 스스로 판단할 수 없어 사람에게 결정을 맡기는 상황이다. 파일 안에 표시된 양쪽 코드를 확인해 올바른 최종 코드로 합친 뒤 다시 저장(add)하고 병합을 마무리하면 된다.",
    level: "기초",
    tags: ["Git", "협업"],
    updated: "2026-12-10",
    analogy: "두 직원이 같은 보고서의 똑같은 문장을 각자 다르게 고쳐서 제출한 상황이다. 편집장(Git)은 누구 말이 맞는지 마음대로 고를 수 없으니, 두 문장을 나란히 붙여 돌려주며 '둘이 상의해서 최종 문장 하나만 남기고 표시선은 지워서 다시 주세요'라고 요청하는 것과 같다.",
    why: "충돌이 났을 때 무슨 뜻인지 모르고 표시만 대충 지우거나 무조건 내 코드만 남기면, 동료가 열심히 고친 기능이 감쪽같이 사라지거나 문법은 멀쩡한데 계산이 틀리는 버그가 생긴다. 원인을 읽고 안전하게 합치는 순서를 익혀야 한다.",
    flow: [
      { title: "1. 충돌 발생", desc: "merge, rebase, pull을 실행하다가 CONFLICT 메시지와 함께 작업이 일시 정지된다." },
      { title: "2. 충돌 파일 찾기", desc: "git status를 입력해 양쪽이 함께 수정되어 충돌한 파일(both modified) 목록을 확인한다." },
      { title: "3. 양쪽 의도 파악", desc: "파일을 열어 내 코드(HEAD)와 들어온 코드가 각각 어떤 목적(예: 할인율 변경 vs 타입 변경)으로 바뀐 것인지 살펴본다." },
      { title: "4. 최종 코드 작성", desc: "두 의도를 모두 살린 올바른 코드로 직접 고쳐 쓰고, Git이 넣어 둔 구분선(<<<<<<<, =======, >>>>>>>)을 완전히 삭제한다." },
      { title: "5. 테스트 후 완료", desc: "코드가 정상 동작하는지 빌드·테스트로 검증한 뒤, git add로 해결 완료를 알리고 git commit(또는 git rebase --continue)으로 마무리한다." },
    ],
    flowNote: "주의할 점: merge할 때는 '내 코드'가 ours(우리 쪽)이고 '상대 코드'가 theirs(상대 쪽)지만, rebase 중에는 기준 브랜치(main)가 ours가 되고 '내 커밋'이 theirs로 뒤집힌다. 헷갈릴 때는 VS Code나 IntelliJ 같은 편집기의 3분할(3-way) 병합 화면을 쓰는 것이 가장 안전하다.",
    concepts: [
      { term: "충돌 표시 마커", desc: "<<<<<<< HEAD와 ======= 사이가 현재 내 위치의 코드, =======와 >>>>>>> 사이가 합치려는 상대방의 코드다." },
      { term: "3-way merge (3자 비교 병합)", desc: "내 코드와 상대 코드만 보는 게 아니라, 둘이 갈라지기 직전의 원래 코드(공통 조상)까지 세 버전을 비교해 누가 무엇을 바꿨는지 찾아내는 방식이다." },
      { term: "--ours / --theirs", desc: "직접 수정하지 않고 파일 전체를 아예 내 버전(ours)이나 상대 버전(theirs) 중 하나로 통째로 덮어쓰는 옵션이다." },
      { term: "rerere", desc: "똑같은 충돌을 예전에 어떻게 해결했는지 Git이 기억해 두었다가, 같은 충돌이 또 나오면 자동으로 적용해 주는 편의 기능이다." },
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
      "충돌을 줄이는 가장 확실한 방법은 한 번에 고치는 양(PR 크기)을 작게 유지하고, 매일 아침 최신 main을 자주 내 브랜치에 받아 오는 것이다.",
      "충돌을 해결한 뒤에는 반드시 프로그램이 정상 컴파일되고 테스트가 통과하는지 실행해 본다. 줄 위치는 안 겹쳐도 논리가 충돌했을 수 있다.",
      "package-lock.json처럼 도구가 자동으로 만들어 주는 잠금 파일에서 충돌이 나면 직접 손으로 고치지 말고, 한쪽 버전을 고른 뒤 npm install을 다시 실행해 깔끔하게 재생성한다.",
    ],
    qa: [
      { q: "Git 충돌은 왜 생기고 어떻게 해결해야 안전한가요?", a: "두 브랜치가 같은 파일의 같은 부분을 서로 다르게 수정해 Git이 자동으로 어느 쪽을 선택할지 결정할 수 없을 때 발생합니다. 해결할 때는 git status로 충돌 파일을 찾고, 양쪽 코드가 왜 바뀌었는지 의도를 확인해 두 변경이 모두 반영된 최종 코드를 작성한 뒤 충돌 표시 기호를 모두 지웁니다. 마지막으로 반드시 빌드와 테스트를 통과한 상태에서 git add와 병합 마무리를 진행해야 안전합니다." },
    ],
    related: ["merge vs rebase", "Git 기본 흐름", "GitHub Actions"],
  },

  "필수 명령어": {
    summary: "리눅스 서버를 다룰 때 가장 자주 쓰는 명령어는 파일 찾기(ls, cd, find), 내용과 실시간 로그 보기(less, tail -f), 글자 검색(grep), 데이터 뽑아 정렬하기(awk, sort, uniq), 디스크 용량 확인(df, du)이다. 특히 앞 명령의 결과를 파이프(|)로 뒷명령에 넘겨 조합해 쓰는 것이 핵심이다.",
    level: "기초",
    tags: ["Linux", "운영"],
    updated: "2026-12-10",
    analogy: "조립식 주방 도구 세트와 같다. 칼(검색), 채반(걸러내기), 저울(개수 세기) 각각은 단순한 한 가지 일만 하지만, 파이프(|)라는 컨베이어 벨트로 연결하면 '로그에서 에러 줄만 골라내서 → 시간대별로 묶어 → 가장 많은 순서대로 보여 줘'라는 자동화 라인이 1초 만에 완성된다.",
    why: "서버에 갑자기 장애가 나면 마우스로 클릭하는 관리자 화면(GUI)이나 모니터링 그래프조차 먹통이 될 때가 있다. 이때 검은 터미널 화면(SSH)으로 서버에 들어가 로그에서 에러 원인을 찾고 디스크가 꽉 찼는지 확인하는 속도가 곧 장애 복구 시간이다.",
    flow: [
      { title: "1. 위치와 파일 찾기", desc: "pwd(현재 폴더), ls -alh(숨김 파일·용량까지 목록 보기), cd(이동), find(조건으로 파일 검색)로 원하는 파일을 찾는다." },
      { title: "2. 파일·로그 읽기", desc: "용량이 큰 파일은 less로 페이지 넘기며 보고, 방금 들어오는 실시간 로그는 tail -f로 지켜본다." },
      { title: "3. 원하는 글자 검색", desc: "grep으로 로그 파일에서 'ERROR'나 특정 에러 메시지가 들어간 줄과 그 앞뒤 문맥을 뽑아낸다." },
      { title: "4. 결과 가공·통계", desc: "파이프(|)를 이어 awk로 원하는 칸(예: IP 주소나 상태 코드)만 떼어 내고 sort와 uniq -c로 빈도를 센다." },
      { title: "5. 서버 상태 점검", desc: "df -h로 디스크가 꽉 찼는지, du -sh로 어떤 폴더가 용량을 많이 먹는지, free -h로 메모리가 남았는지 확인한다." },
    ],
    flowNote: "명령어 옵션이 기억나지 않으면 터미널에 '명령어 --help' 또는 'man 명령어'를 치면 설명서가 나온다. 예제를 바로 보고 싶다면 tldr이라는 보조 도구를 설치해 두면 아주 편하다.",
    concepts: [
      { term: "파이프 (|)", desc: "앞 명령어가 화면에 출력할 결과를 다음 명령어의 입력 재료로 그대로 넘겨주는 연결 통로다." },
      { term: "리다이렉트 (>, >>, 2>&1)", desc: "화면 대신 파일에 결과를 저장한다. >는 덮어쓰기, >>는 이어 쓰기, 2>&1은 에러 메시지까지 일반 출력과 함께 모은다는 뜻이다." },
      { term: "grep", desc: "파일에서 특정 단어가 포함된 줄을 찾아 준다. -i는 대소문자 무시, -v는 해당 단어 제외, -A/-B는 앞뒤 몇 줄까지 같이 보여 준다." },
      { term: "awk", desc: "텍스트 한 줄을 공백이나 쉼표 기준으로 칸을 나누어 원하는 열(예: 첫 번째 칸 $1)만 쏙 뽑아낼 때 쓴다." },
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
      "파일을 지우는 rm -rf나 find -delete 명령은 실행하기 전에 먼저 -print 옵션 등으로 지워질 대상을 눈으로 확인하고 실행한다.",
      "수 기가바이트짜리 큰 로그 파일을 cat으로 한꺼번에 출력하면 터미널이 멈출 수 있으므로, 반드시 less나 tail로 필요한 부분만 읽는다.",
      "자주 조합해 쓰는 긴 명령어는 셸 스크립트 파일이나 짧은 별명(alias)으로 저장해 두면 장애 시 실수를 줄이고 빠르게 대응할 수 있다.",
    ],
    qa: [
      { q: "운영 서버에서 디스크가 꽉 찼다는 경고가 뜨면 어떤 순서로 확인하나요?", a: "먼저 df -h를 실행해 어느 디스크 영역이 100%에 가까운지 찾고, du -sh나 du --max-depth 명령으로 어떤 폴더가 용량을 가장 많이 차지하는지 범위를 좁혀 나갑니다. 대부분 오래된 로그나 임시 파일이 원인입니다. 만약 큰 파일을 지웠는데도 디스크 여유 공간이 늘어나지 않는다면, 실행 중인 프로그램이 그 파일을 계속 붙잡고 있는 상태이므로 lsof | grep deleted로 해당 프로그램을 찾아 재시작해야 공간이 반환됩니다." },
    ],
    related: ["권한", "프로세스와 메모리 확인", "셸 스크립트"],
  },

  "권한": {
    summary: "리눅스의 모든 파일과 폴더에는 '누가 무엇을 할 수 있는지' 정해 놓은 권한이 있다. 사용자를 소유자(u)·그룹(g)·기타(o) 세 부류로 나누고 각각에 읽기(r=4)·쓰기(w=2)·실행(x=1) 권한을 주며, 보안상 프로그램은 관리자(root)가 아닌 전용 계정으로 실행해야 안전하다.",
    level: "기초",
    tags: ["Linux", "보안"],
    updated: "2026-12-10",
    analogy: "회사 사무실의 서랍 열쇠와 같다. 서랍 주인(소유자)은 열고 넣고 수정할 수 있고, 같은 부서 동료(그룹)는 내용물을 읽기만 할 수 있으며, 외부 방문객(기타)은 아예 손댈 수 없다. 모든 서랍을 다 여는 마스터키(root)를 아무 직원에게나 맡기면 안 되는 것과 같은 이치다.",
    why: "서버에 파일을 올리고 실행할 때 가장 많이 만나는 오류가 'Permission denied(권한 거부)'다. 그렇다고 귀찮아서 모든 사람에게 모든 권한을 여는 chmod 777을 써 버리면, 해커나 실수로 외부인이 중요 설정 파일을 고치거나 지울 수 있는 심각한 보안 구멍이 생긴다.",
    flow: [
      { title: "1. 현재 권한 보기", desc: "ls -l을 입력하면 맨 앞에 -rwxr-x---처럼 파일 종류와 9글자의 권한 표시가 나온다." },
      { title: "2. 숫자 세 자리 이해", desc: "소유자(rwx=4+2+1=7), 그룹(r-x=4+0+1=5), 기타(---=0)처럼 3글자씩 더해 750 같은 세 자리 숫자로 읽는다." },
      { title: "3. 접근 권한 바꾸기", desc: "chmod 640 설정파일, chmod +x 실행스크립트처럼 필요한 권한만 정확히 부여한다." },
      { title: "4. 주인(소유자) 바꾸기", desc: "파일 주인이 잘못되어 있다면 sudo chown -R 사용자:그룹 폴더경로로 소유권을 넘긴다." },
      { title: "5. 관리자 권한 빌려 쓰기", desc: "평소에는 일반 계정으로 작업하고, 시스템 설정 변경처럼 꼭 필요한 순간에만 명령 앞에 sudo를 붙인다." },
    ],
    flowNote: "폴더(디렉터리)에서 실행(x) 권한은 프로그램을 돌린다는 뜻이 아니라 '그 폴더 안으로 들어갈 수 있다(cd)'는 뜻이다. 폴더에 읽기(r)만 있고 x가 없으면 파일 이름 목록은 보여도 정작 안의 파일을 열 수 없다.",
    concepts: [
      { term: "자주 쓰는 숫자 조합", desc: "일반 문서는 644(주인만 수정, 남들은 읽기), 실행 파일과 폴더는 755(주인만 수정, 남들은 실행·접속), 비밀번호·개인키는 600(주인만 읽고 쓰기)을 쓴다." },
      { term: "umask (기본 권한 필터)", desc: "새 파일이나 폴더를 만들 때 기본으로 너무 넓은 권한이 붙지 않도록 자동으로 빼 주는 설정 값(보통 022)이다." },
      { term: "SSH 키 권한 규칙", desc: "원격 접속용 비밀 키 파일(~/.ssh/id_ed25519)은 남이 볼 수 있는 상태(644 등)면 보안상 위험하다고 판단해 SSH 프로그램 자체가 접속을 거부한다. 반드시 600으로 잠가야 한다." },
      { term: "최소 권한 원칙", desc: "어떤 계정이나 프로그램이든 자기 일을 하는 데 꼭 필요한 최소한의 권한만 주고 나머지는 막아 두는 보안의 기본 규칙이다." },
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
      "웹 서버나 백엔드 프로그램은 절대 최고 관리자(root)로 띄우지 말고, app 같은 전용 계정을 만들어 실행한다(도커 컨테이너 안에서도 USER 설정을 둔다).",
      "권한 오류가 났을 때 chmod 777은 원인을 고치는 게 아니라 보안 문을 활짝 여는 것이다. 누가 이 파일을 읽어야 하는지 확인해 소유자와 그룹을 맞춰야 한다.",
      "데이터베이스 비밀번호가 적힌 .env 파일이나 개인키는 반드시 600이나 640으로 다른 사람의 접근을 막아 둔다.",
    ],
    qa: [
      { q: "리눅스에서 chmod 755는 정확히 무슨 뜻인가요?", a: "읽기(4), 쓰기(2), 실행(1) 점수를 더해 세 부류의 권한을 나타낸 것입니다. 첫 번째 7(4+2+1)은 파일 소유자가 읽고, 고치고, 실행까지 모두 할 수 있다는 뜻이고, 뒤의 두 5(4+1)는 같은 그룹 사용자와 그 외 다른 사용자는 파일을 읽고 실행(폴더라면 안으로 들어가기)만 할 수 있고 수정하거나 지울 수는 없다는 뜻입니다. 실행 파일이나 공용 폴더에 가장 흔히 씁니다." },
    ],
    related: ["필수 명령어", "systemd와 로그", "IAM"],
  },

  "프로세스와 메모리 확인": {
    summary: "서버가 갑자기 느려지거나 프로그램이 저절로 죽었을 때 원인을 찾아내는 진단 방법이다. top/htop으로 CPU와 메모리를 많이 쓰는 프로그램을 찾고, free로 남은 메모리를 확인하며, Java 프로그램이라면 jcmd·jstack으로 프로그램 내부의 어느 작업(스레드)이 막혔는지 들여다본다.",
    level: "중급",
    tags: ["Linux", "운영", "장애 대응"],
    updated: "2026-12-10",
    analogy: "병원 응급실에서 환자의 기초 활력 징후를 먼저 재는 것과 같다. 체온(CPU 사용량), 혈압(남은 메모리), 호흡(디스크 입출력 대기), 맥박(평균 대기 작업 수)을 먼저 체크해 어디가 아픈지 범위를 좁힌 뒤, 정밀 혈액 검사(스레드 덤프, 힙 덤프)로 정확한 병명을 찾는 과정이다.",
    why: "단순히 '서버가 느려졌으니 재시작하자'만 반복하면 똑같은 장애가 내일 또 터진다. 원인이 CPU 과부하인지, 메모리가 꽉 차서 디스크를 대신 쓰고 있는지(스왑), 디스크가 느려서 기다리는 것인지 숫자로 확인해야 근본적인 해결책을 세울 수 있다.",
    flow: [
      { title: "1. 전체 피로도 보기", desc: "uptime으로 서버의 최근 평균 부하(load average)를 보고, top으로 전체적인 CPU와 메모리 상태를 훑어본다." },
      { title: "2. CPU 범인 찾기", desc: "top에서 CPU 점유율이 비정상적으로 높은 프로그램의 번호(PID)를 찾고, 디스크를 기다리느라 노는 비율(wa)도 함께 본다." },
      { title: "3. 메모리·강제종료 확인", desc: "free -h로 실제로 쓸 수 있는 메모리(available)가 충분한지 보고, dmesg 명령으로 메모리가 바닥나 커널이 프로그램을 강제 종료(OOM)했는지 확인한다." },
      { title: "4. 디스크 병목 확인", desc: "vmstat과 iostat으로 메모리가 모자라 디스크를 빌려 쓰는 현상(스왑)이나 디스크 읽기/쓰기 지연이 없는지 본다." },
      { title: "5. 프로그램 내부 추적", desc: "범인 프로그램 안에서도 구체적으로 어떤 스레드가 CPU를 독식하는지 top -H로 찾고, Java라면 jstack으로 당시 실행 중인 코드 위치를 뽑아낸다." },
    ],
    flowNote: "uptime에 나오는 load average(평균 부하)는 서버의 CPU 코어 수와 나란히 놓고 봐야 한다. 예를 들어 4코어 서버에서 load가 4.0이면 일꾼 4명이 쉬지 않고 꽉 차게 일하는 상태이고, 8.0이면 일꾼 4명은 일하고 나머지 4개 작업은 줄 서서 기다리는 과부하 상태다.",
    concepts: [
      { term: "load average (시스템 부하)", desc: "최근 1분, 5분, 15분 동안 CPU를 쓰고 있거나 쓰려고 줄 서서 기다린 작업 수의 평균이다." },
      { term: "available 메모리", desc: "free 명령에서 '당장 새 프로그램에 내줄 수 있는 실질적인 여유 메모리'를 뜻한다. 운영체제가 잠시 빌려 쓰는 캐시까지 합쳐 보여 주므로 free 숫자보다 훨씬 정확하다." },
      { term: "OOM Killer (메모리 부족 강제 종료)", desc: "메모리가 완전히 바닥나 시스템 전체가 멈추는 것을 막기 위해, 리눅스 커널이 메모리를 가장 많이 차지하는 프로그램을 강제로 죽여 버리는 기능이다." },
      { term: "iowait (wa)", desc: "CPU가 할 일이 없어서가 아니라, 느린 디스크나 네트워크 응답을 기다리느라 멈춰 서 있는 시간의 비율이다." },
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
      "장애가 났을 때 급하게 서버를 재시작하면 원인 증거가 다 날아간다. 재시작하기 전에 스레드 덤프, top 화면, 에러 로그를 파일로 먼저 저장해 둔다.",
      "도커 같은 컨테이너 환경 안에서는 호스트 서버의 전체 메모리가 아니라, 컨테이너에 할당된 제한(cgroup 한도)을 기준으로 생각해야 한다.",
      "메모리가 부족해 디스크 영역(스왑)을 계속 끌어다 쓰는 수치(si/so)가 높으면 성능이 급격히 떨어지므로, 프로그램 메모리 설정이나 서버 사양을 다시 잡아야 한다.",
    ],
    qa: [
      { q: "Java 서버의 CPU 사용률이 갑자기 100%로 치솟으면 어떻게 원인을 찾나요?", a: "먼저 top으로 CPU를 많이 쓰는 Java 프로세스 번호(PID)를 찾고, top -H -p PID 명령으로 그 안에서 실제로 일을 독식하는 세부 스레드 번호(TID)를 찾습니다. 그 번호를 16진수로 바꾼 뒤 jstack으로 뽑은 스레드 목록(덤프)에서 같은 번호(nid)를 검색하면, 지금 무한 루프를 돌거나 과도한 작업을 하는 정확한 코드 위치가 보입니다. 만약 메모리 청소(GC) 스레드들이 바쁘다면 메모리 부족이 원인이므로 메모리 상태도 함께 봅니다." },
    ],
    related: ["필수 명령어", "장애 대응", "메트릭"],
  },

  "셸 스크립트": {
    summary: "셸 스크립트는 터미널에 매번 손으로 치던 배포, 백업, 로그 정리 같은 반복 작업을 하나의 파일에 순서대로 적어 두고 한 번에 자동 실행하는 것이다. 파일 맨 위에 안전장치(set -euo pipefail)를 넣어 작은 오류가 났을 때 즉시 멈추게 짜는 것이 중요하다.",
    level: "기초",
    tags: ["Linux", "자동화", "Bash"],
    updated: "2026-12-10",
    analogy: "요리 레시피 카드와 같다. 매번 머릿속 기억에 의존해 요리하다 보면 소금을 빼먹거나 순서를 헷갈리지만, 카드에 정확히 적어 두고 그대로 따라 하면 누가 만들어도 똑같은 결과가 나온다. 여기에 '재료가 하나라도 상했으면 요리를 바로 중단한다'는 규칙을 붙인 것이 안전 옵션(set -e)이다.",
    why: "사람이 직접 명령어를 수십 줄씩 치면 오타를 내거나 중요한 백업 순서를 건너뛰는 실수가 반드시 생긴다. 반대로 안전장치가 없는 스크립트는 앞 단계에서 폴더 이동이 실패했는데도 다음 줄의 삭제 명령을 그대로 실행해 서버 파일을 날리는 대형 사고를 낸다.",
    flow: [
      { title: "1. 실행 환경과 안전장치 선언", desc: "첫 줄에 Bash로 실행한다는 표시(#!/usr/bin/env bash)를 적고, 바로 아래 set -euo pipefail을 넣어 오류 시 즉시 멈추게 한다." },
      { title: "2. 입력값 검사", desc: "스크립트를 실행할 때 필요한 파일 경로나 옵션이 빠짐없이 들어왔는지 먼저 확인하고, 없으면 친절한 안내 문구를 띄운다." },
      { title: "3. 변수 보호와 단계 분리", desc: "변수를 쓸 때는 항상 큰따옴표(\"$VAR\")로 감싸 빈 칸 때문에 명령이 쪼개지는 것을 막고, 역할별로 작은 함수로 나눈다." },
      { title: "4. 실패 시 뒷정리 등록", desc: "trap 명령을 이용해 작업 도중 에러가 나거나 강제 종료되어도 알림을 보내거나 임시 파일을 지우고 끝나게 만든다." },
      { title: "5. 사전 문법 검사와 실행 권한", desc: "실제 서버에 돌리기 전에 shellcheck 같은 검사 도구로 위험한 문법이 없는지 확인하고, chmod +x로 실행 권한을 준다." },
    ],
    flowNote: "변수를 사용할 때는 습관처럼 \"$VAR\" 형태로 큰따옴표로 감싸야 한다. 만약 $DIR 변수가 실수로 비어 있거나 이름에 공백이 있을 때 따옴표가 없으면, rm -rf $DIR/ 같은 명령이 최상위 루트 폴더(/) 전체를 지우려 드는 끔찍한 사고로 이어질 수 있다.",
    concepts: [
      { term: "set -e", desc: "스크립트 실행 도중 어느 한 명령어라도 실패(0이 아닌 종료 코드)하면 다음 줄로 넘어가지 않고 즉시 멈춘다." },
      { term: "set -u", desc: "오타 등으로 인해 값이 정해지지 않은 빈 변수를 쓰려고 하면 조용히 넘어가지 않고 즉시 에러를 내며 멈춘다." },
      { term: "set -o pipefail", desc: "여러 명령을 파이프(|)로 연결했을 때, 맨 마지막 명령이 아니라 중간 단계에서 실패하더라도 전체를 실패로 인정한다." },
      { term: "trap", desc: "스크립트가 에러로 멈추거나 사용자가 취소(Ctrl+C)했을 때, 자동으로 실행될 뒷수습 함수를 미리 걸어 두는 기능이다." },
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
      "실무용 셸 스크립트는 예외 없이 첫머리에 set -euo pipefail을 넣고 시작한다.",
      "코드 자동 검사 파이프라인(CI)에 shellcheck 도구를 넣어 두면 따옴표 누락 같은 치명적 실수를 미리 잡아 준다.",
      "조건문이나 데이터 처리가 점점 복잡해지고 길어지면 셸 스크립트에 억지로 우겨 넣지 말고 Python 같은 일반 프로그래밍 언어로 옮기는 것이 훨씬 유지보수하기 좋다.",
    ],
    qa: [
      { q: "셸 스크립트 맨 위에 set -euo pipefail을 꼭 적는 이유는 무엇인가요?", a: "기본 상태의 셸 스크립트는 중간에 명령이 하나 실패해도 무시하고 끝까지 실행되기 때문에 더 큰 장애를 일으키기 쉽습니다. -e는 한 줄이라도 실패하면 즉시 중단하게 하고, -u는 선언하지 않은 변수(오타 등)를 쓰면 멈추게 해 빈 변수로 위험한 삭제 명령이 도는 것을 막습니다. 마지막으로 -o pipefail은 파이프(|)로 이어진 앞쪽 명령의 실패도 놓치지 않고 잡아내기 위해 함께 사용합니다." },
    ],
    related: ["필수 명령어", "systemd와 로그", "GitHub Actions"],
  },

  "systemd와 로그": {
    summary: "systemd(시스템디)는 리눅스 서버가 켜질 때 우리가 만든 웹 서버나 DB 같은 프로그램을 자동으로 실행해 주고, 프로그램이 에러로 갑자기 죽으면 다시 살려 주는 서비스 관리자다. 이렇게 실행된 서비스의 로그는 journald가 자동으로 모아 주며 journalctl 명령으로 쉽게 찾아볼 수 있다.",
    level: "중급",
    tags: ["Linux", "운영", "로그"],
    updated: "2026-12-10",
    analogy: "큰 빌딩의 중앙 관리 사무소와 같다. 각 층의 설비(프로그램)마다 작동 매뉴얼(unit 설정 파일)을 보관해 두고, 정전이 복구되면 알아서 전원을 켜 주며(enable), 설비가 멈추면 즉시 재가동하고(Restart), 모든 점검 일지(로그)를 한 권의 장부(journal)에 모아 두는 역할을 한다.",
    why: "단순히 터미널에서 'nohup java -jar &' 같은 명령으로 프로그램을 띄워 두면, 서버가 재부팅되었을 때 프로그램이 꺼진 채로 방치되고, 밤중에 에러로 죽어도 알아서 다시 켜지지 않으며, 로그 파일도 여기저기 흩어져 관리가 안 된다.",
    flow: [
      { title: "1. 설정 파일(unit) 작성", desc: "/etc/systemd/system/app.service 파일을 만들어 어떤 계정으로, 어떤 명령어를, 어떤 환경변수 파일로 실행하고 죽으면 몇 초 뒤 재시작할지 적는다." },
      { title: "2. 서비스 등록 및 시작", desc: "systemctl daemon-reload로 새 설정을 읽게 한 뒤, systemctl enable --now app으로 부팅 시 자동 실행 등록과 즉시 실행을 한 번에 한다." },
      { title: "3. 동작 상태 점검", desc: "systemctl status app을 쳐서 현재 정상 실행 중(active)인지, 최근에 남긴 몇 줄의 로그는 무엇인지 확인한다." },
      { title: "4. 로그 추적", desc: "journalctl -u app -f로 실시간 로그를 보거나 --since 옵션으로 특정 시간대(예: '10분 전')에 발생한 에러만 쏙 골라 본다." },
      { title: "5. 장애 시 자동 복구", desc: "프로그램이 예상치 못한 오류로 종료되면 설정해 둔 Restart 정책에 따라 systemd가 몇 초 뒤 자동으로 다시 띄워 준다." },
    ],
    flowNote: "journald가 모으는 로그가 계속 쌓여 디스크를 다 채우지 않도록 설정 파일(/etc/systemd/journald.conf)에서 최대 보관 용량(SystemMaxUse)을 제한하거나, journalctl --vacuum-size 명령으로 오래된 로그를 정리해 주어야 한다.",
    concepts: [
      { term: "unit 파일 (.service)", desc: "서비스의 설명과 실행 순서([Unit]), 실행 명령·계정·재시작 규칙([Service]), 부팅 등록 정보([Install])를 적어 둔 설정서다." },
      { term: "enable vs start", desc: "start는 당장 지금 프로그램을 켜는 것이고, enable은 서버가 재부팅될 때 자동으로 켜지도록 예약 명단에 올리는 것이다." },
      { term: "Restart 정책", desc: "프로그램이 멈췄을 때 언제 다시 켜 줄지 정하는 규칙이다. on-failure는 비정상 종료일 때만, always는 무조건 다시 시작한다." },
      { term: "logrotate", desc: "일반 텍스트 파일로 남기는 로그가 너무 커지지 않게 날짜별·크기별로 잘라 압축하고 오래된 것은 지워 주는 관리 도구다." },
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
      "Java 서버를 정상 종료 신호(SIGTERM)로 껐을 때 나오는 종료 코드 143을 오류가 아닌 정상 종료로 보도록 SuccessExitStatus=143을 적어 두면 깔끔하다.",
      "데이터베이스 비밀번호 같은 민감한 정보는 서비스 설정 파일(.service)에 직접 적지 말고, 권한이 600으로 잠긴 별도의 환경변수 파일(EnvironmentFile)로 분리한다.",
      "도커나 쿠버네티스 환경에서는 컨테이너 엔진과 쿠버네티스가 이러한 자동 실행과 재시작 역할을 대신 맡아 준다.",
    ],
    qa: [
      { q: "리눅스 서버에서 프로그램을 그냥 실행하지 않고 systemd 서비스로 등록하는 이유는 무엇인가요?", a: "단순히 백그라운드로 실행하면 서버 재부팅 시 자동으로 켜지지 않고, 프로그램이 죽었을 때 복구할 방법도 없기 때문입니다. systemd 서비스로 등록하면 부팅 시 자동 실행, 비정상 종료 시 자동 재시작, 전용 계정 및 메모리 한도 설정, 그리고 journalctl을 통한 통합 로그 조회까지 리눅스 표준 방식으로 안정적으로 관리할 수 있습니다." },
    ],
    related: ["셸 스크립트", "로깅", "권한"],
  },

  "실행 계획": {
    summary: "실행 계획(EXPLAIN)은 내가 작성한 SQL 쿼리를 데이터베이스(DB)가 어떤 순서로, 어떤 색인(인덱스)을 타고, 대략 몇 줄이나 뒤져서 처리할 것인지 미리 보여 주는 설계도다. 조회 방식(type)이 전체 훑기(ALL)로 나오거나 읽어야 할 줄 수(rows)가 너무 많다면 느린 쿼리의 신호이므로 개선해야 한다.",
    level: "중급",
    tags: ["MySQL", "SQL", "성능"],
    updated: "2026-12-10",
    analogy: "내비게이션의 경로 미리보기와 같다. 출발 버튼을 누르기 전에 '고속도로(인덱스)를 탈지, 골목길을 하나하나 다 뒤지며 갈지(풀 스캔)', 예상 시간과 거리(rows)를 미리 알려 준다. EXPLAIN ANALYZE는 내비게이션 안내대로 실제로 차를 몰고 달려 본 주행 기록표다.",
    why: "쿼리가 느리다고 감으로 아무 컬럼에나 인덱스를 추가하면, 정작 DB는 그 인덱스를 쓰지 않거나 오히려 데이터를 저장할 때만 느려지는 부작용이 생긴다. 실행 계획으로 DB의 판단을 직접 눈으로 확인해야 정확한 원인을 고칠 수 있다.",
    flow: [
      { title: "1. 느린 쿼리 발견", desc: "DB의 느린 쿼리 기록(slow query log)이나 모니터링 도구에서 유독 오래 걸리는 SQL을 찾아낸다." },
      { title: "2. EXPLAIN으로 계획 보기", desc: "SELECT 앞에 EXPLAIN을 붙여 실행해 보고, 접근 방식(type), 사용한 인덱스(key), 예상 탐색 줄 수(rows), 추가 작업(Extra)을 확인한다." },
      { title: "3. EXPLAIN ANALYZE로 실측하기", desc: "MySQL 8.0.18 이상에서 제공하는 EXPLAIN ANALYZE를 돌려 예측치가 아니라 실제로 몇 밀리초 걸렸고 몇 줄을 읽었는지 비교한다." },
      { title: "4. 원인 고치기", desc: "인덱스를 새로 만들거나 컬럼 순서를 바꾸고, 인덱스를 못 타게 방해하는 쿼리 문법을 수정한다." },
      { title: "5. 개선 확인", desc: "수정 후 다시 실행 계획을 뽑아 전체 훑기(ALL)가 사라졌고 실제 소요 시간이 줄었는지 검증한다." },
    ],
    flowNote: "접근 방식(type)의 성능 순서는 대략 'const(단건 PK) > eq_ref > ref > range(범위) > index(인덱스 전체 훑기) > ALL(테이블 전체 훑기)' 순이다. 참고로 index는 인덱스를 쓰긴 하지만 인덱스 처음부터 끝까지 다 읽는 것이라 데이터가 많으면 생각보다 꽤 느리다.",
    concepts: [
      { term: "type (접근 방식)", desc: "DB가 데이터를 찾는 방법이다. ALL이 뜨면 인덱스를 전혀 못 쓰고 테이블 처음부터 끝까지 다 읽는다는 위험 신호다." },
      { term: "key / rows", desc: "DB가 실제로 선택한 인덱스 이름과, 답을 찾기 위해 뒤질 것으로 예상하는 데이터 줄 수다." },
      { term: "Using index (커버링 인덱스)", desc: "원본 테이블까지 가지 않고, 미리 정리해 둔 인덱스 목차 안의 정보만으로 쿼리 결과를 바로 만들어 내는 가장 빠른 상태다." },
      { term: "Using filesort (별도 정렬)", desc: "인덱스 순서대로 정렬된 데이터를 그대로 못 쓰고, 데이터를 다 퍼 온 뒤 메모리나 디스크에서 따로 줄 세우기(정렬)를 했다는 뜻으로 부하가 크다." },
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
      "WHERE 조건에서 DATE(created_at)처럼 컬럼을 함수로 감싸거나, 문자열 컬럼에 숫자를 비교해 타입 변환이 일어나면 만들어 둔 인덱스를 전혀 타지 못한다.",
      "여러 컬럼을 묶은 복합 인덱스를 만들 때는 '= 조건'으로 딱 떨어지는 컬럼을 앞에 두고, 범위 조회(>, <)나 정렬(ORDER BY) 컬럼을 뒤에 두어야 효과가 크다.",
      "테스트 DB에는 데이터가 10건뿐이라 빨랐던 쿼리도, 수백만 건이 쌓인 실제 운영 환경에서는 완전히 다른 실행 계획으로 느려질 수 있으므로 운영과 비슷한 데이터양으로 확인해야 한다.",
    ],
    qa: [
      { q: "SQL 실행 계획(EXPLAIN)을 볼 때 가장 먼저 확인해야 할 항목은 무엇인가요?", a: "가장 먼저 type 컬럼을 봐서 테이블 전체를 다 읽는 ALL이나 인덱스 전체를 읽는 index가 뜨지 않았는지 확인합니다. 그다음 key에 내가 의도한 인덱스가 제대로 선택되었는지, rows가 최종 결과 개수에 비해 지나치게 크지 않은지 살피고, Extra 항목에 별도 정렬(Using filesort)이나 임시 테이블 생성(Using temporary) 같은 무거운 작업이 끼어 있지 않은지 확인합니다." },
    ],
    related: ["인덱스", "정규화", "트랜잭션과 격리 수준"],
  },

  "정규화": {
    summary: "정규화는 데이터베이스 테이블에 똑같은 정보가 여러 번 중복 저장되는 것을 막고, 데이터를 넣거나 고치고 지울 때 꼬이는 사고를 방지하기 위해 표를 역할별로 깔끔하게 나누는 설계 방법이다. 보통 3정규형(3NF)까지 나눈 뒤, 조회 속도가 꼭 필요한 곳만 예외적으로 다시 합치는(반정규화) 방식을 쓴다.",
    level: "중급",
    tags: ["데이터베이스", "설계", "면접"],
    updated: "2026-12-10",
    analogy: "고객 주소록 관리와 같다. 주문서 100장을 쓸 때마다 거기에 고객 이름·전화번호·주소를 매번 적어 넣으면, 고객이 이사했을 때 주문서 100장을 전부 찾아 고쳐야 하고 한 장이라도 빠뜨리면 주소가 서로 달라진다. 대신 고객 카드 한 장에만 주소를 적고, 주문서에는 '고객 번호'만 적어 연결해 두는 것이 바로 정규화다.",
    why: "데이터가 여기저기 중복되어 있으면 한쪽만 수정되고 다른 쪽은 옛날 값으로 남는 '데이터 불일치' 사고가 터진다. 반대로 무조건 잘게 쪼개기만 하면 화면 하나를 띄울 때마다 표를 여러 개 이어 붙여야(JOIN) 해서 느려지므로, 기준을 알고 균형을 잡아야 한다.",
    flow: [
      { title: "1정규형 (1NF): 한 칸에 값 하나만", desc: "한 칸 안에 '태그: java,spring'처럼 여러 값을 쉼표로 구겨 넣지 않고 각각 한 줄씩 분리한다." },
      { title: "2정규형 (2NF): 핵심 키 전체와 관련 있는 것만", desc: "두 개 이상의 컬럼이 합쳐져 대표 키를 이룰 때, 그중 한쪽 키에만 매달려 있는 정보는 별도 표로 떼어 낸다." },
      { title: "3정규형 (3NF): 건너뛰어 종속된 값 분리", desc: "대표 키가 아닌 일반 컬럼(예: 회원 등급)에 따라 결정되는 다른 컬럼(예: 등급별 할인율)도 별도 표로 분리한다." },
      { title: "BCNF: 모든 결정 기준 정리", desc: "테이블 안에서 다른 값을 결정짓는 모든 기준 컬럼이 대표 키(후보 키)가 되도록 한 번 더 다듬는다." },
      { title: "필요시 반정규화", desc: "실제로 서비스해 보니 표를 합쳐 읽는 속도가 너무 느릴 때만, 제한적으로 중복 컬럼을 허용하고 값을 같이 맞춰 주는 방법을 설계한다." },
    ],
    flowNote: "반정규화의 흔한 예시는 게시글 테이블에 '댓글 개수(comment_count)' 컬럼을 미리 저장해 두는 것이다. 매번 댓글 표에서 개수를 세지 않아도 되어 조회가 매우 빠르지만, 댓글이 달리거나 지워질 때마다 게시글의 숫자도 빼먹지 않고 같이 고쳐야 하는 수고가 따른다.",
    concepts: [
      { term: "함수 종속 (A → B)", desc: "회원 번호(A)를 알면 회원 이름(B)이 단 하나로 정해지는 것처럼, 앞의 값이 뒤의 값을 결정짓는 관계다." },
      { term: "이상 현상 (Anomaly)", desc: "중복 설계 때문에 생기는 오류다. 억지로 빈 값을 넣어야 하거나(삽입 이상), 하나만 고쳐져 값이 어긋나거나(수정 이상), 지우려다 필요한 정보까지 같이 날아가는(삭제 이상) 현상을 말한다." },
      { term: "이행 종속", desc: "주문 → 고객 → 고객등급처럼 징검다리를 건너간 관계다. 이런 정보는 한 표에 몰아 두지 말고 고객 표로 떼어 내야 한다." },
      { term: "반정규화 (역정규화)", desc: "데이터 중복을 피하는 원칙에서 한 발 물러나, 조회 성능을 높이기 위해 의도적으로 데이터를 겹쳐서 저장하는 기법이다." },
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
      "주문이 일어난 그 순간의 상품 가격이나 배송지 주소처럼 '시간이 지나도 바뀌면 안 되는 과거 기록'은 중복이 아니라 보존해야 할 이력이므로 주문 표에 따로 저장하는 것이 맞다.",
      "반정규화는 '느릴 것 같아서' 미리 하는 것이 아니라, 실제로 느린 문제가 측정되었을 때 적용하며 원본과 값을 똑같이 맞추는 동기화 방법(이벤트, 배치 등)을 반드시 함께 설계한다.",
      "단순 조회 통계나 카운트 때문에 테이블 구조를 무너뜨리기 전에, Redis 같은 캐시에 숫자를 두거나 조회 전용 테이블을 따로 두는 방법도 먼저 고민해 본다.",
    ],
    qa: [
      { q: "정규화를 하는 이유와, 반대로 반정규화를 선택하는 경우는 언제인가요?", a: "정규화는 불필요한 데이터 중복을 없애 데이터를 추가·수정·삭제할 때 정보가 서로 어긋나거나 유실되는 사고를 막기 위해 진행합니다. 하지만 표를 너무 잘게 나누면 조회할 때마다 여러 표를 합쳐야(JOIN) 해서 속도가 떨어질 수 있습니다. 따라서 실제로 조회 병목이 확인된 부분에 한해, 데이터를 함께 갱신해 주는 관리 비용을 감수하고서라도 성능을 얻기 위해 의도적으로 반정규화를 적용합니다." },
    ],
    related: ["인덱스", "실행 계획", "트랜잭션과 격리 수준"],
  },

  "트랜잭션과 격리 수준": {
    summary: "트랜잭션은 계좌 이체처럼 여러 작업을 '전부 성공하거나, 하나라도 틀어지면 전부 취소'하는 한 묶음의 작업 단위다. 격리 수준은 여러 사용자가 동시에 DB에 접근할 때 서로의 작업 중간 과정을 어디까지 보여 줄지 정하는 칸막이 높이를 말하며, MySQL 기본값은 REPEATABLE READ다.",
    level: "중급",
    tags: ["데이터베이스", "트랜잭션", "면접"],
    updated: "2026-12-10",
    analogy: "은행 창구의 계좌 이체와 칸막이다. 내 계좌에서 돈을 빼고(1단계) 상대 계좌에 돈을 넣는(2단계) 일은 둘 중 하나만 성공하면 안 되므로 한 묶음(트랜잭션)이어야 한다. 이때 격리 수준은 창구 사이 칸막이 높이다. 칸막이가 너무 낮으면 옆 창구에서 아직 확정 안 된 금액을 미리 보고 착각하고(동시성 오류), 칸막이를 너무 높이면 안전하지만 창구 줄이 길어져 처리 속도가 느려진다.",
    why: "동시성과 격리 수준 개념이 없으면 '재고가 분명 1개 남았는데 두 명이 동시에 결제에 성공해서 마이너스 재고가 되었어요' 같은 치명적인 버그를 이해할 수도, 고칠 수도 없다. 격리 수준만 올린다고 다 해결되는 것이 아니어서 잠금(락)과 함께 다뤄야 한다.",
    flow: [
      { title: "1. 트랜잭션 시작 (BEGIN)", desc: "여러 DB 작업을 한 묶음으로 묶기 시작한다(Spring에서는 @Transactional 메서드가 시작될 때 열린다)." },
      { title: "2. 데이터 읽기", desc: "정해진 격리 수준 규칙에 따라, 내 작업이 시작된 시점의 사진(스냅샷)을 보거나 방금 확정된 최신 값을 읽는다." },
      { title: "3. 잠금 후 수정 (쓰기)", desc: "수정하려는 줄에 다른 사람이 손대지 못하도록 잠금(락)을 걸고 값을 바꾼다. 실패 시 복구할 수 있게 이전 값도 몰래 적어 둔다(undo 로그)." },
      { title: "4. 최종 확정 (COMMIT)", desc: "모든 단계가 무사히 끝나면 변경을 영구 저장해 다른 사람에게도 보이게 만들고, 걸어 둔 잠금을 푼다." },
      { title: "5. 실패 시 원상복구 (ROLLBACK)", desc: "도중에 에러가 나면 적어 둔 이전 기록(undo 로그)을 꺼내 아무 일도 없었던 것처럼 전부 되돌린다." },
    ],
    flowNote: "MySQL 기본 격리 수준(REPEATABLE READ)에서는 일반 조회(SELECT)는 내 시작 시점의 옛날 사진을 보지만, 수정(UPDATE)이나 잠금 조회(SELECT ... FOR UPDATE)는 실제 최신 값을 보고 잠금을 건다. 그래서 먼저 일반 조회로 재고를 읽고 자바 코드에서 1을 뺀 뒤 저장하면 두 사람이 같은 값으로 덮어써 재고가 어긋나는 '갱신 손실'이 일어난다.",
    concepts: [
      { term: "ACID (트랜잭션 4대 원칙)", desc: "전부 되거나 전부 취소되는 원자성(A), 규칙을 지키는 일관성(C), 남의 작업에 방해받지 않는 격리성(I), 확정 후 날아가지 않는 지속성(D)을 말한다." },
      { term: "3가지 읽기 이상 현상", desc: "커밋 안 된 임시 값을 엿보는 '더티 리드', 같은 줄을 두 번 읽었는데 값이 달라지는 '반복 불가능 읽기', 같은 조건으로 두 번 검색했는데 없던 새 줄이 튀어나오는 '팬텀 리드'다." },
      { term: "MVCC (다중 버전 동시성 제어)", desc: "누군가 데이터를 고치는 중에도 다른 사람이 기다리지 않고 '고치기 직전의 안전한 버전'을 읽을 수 있도록 데이터 버전을 여러 개 유지하는 기술이다." },
      { term: "갱신 손실 (Lost Update)", desc: "A와 B가 동시에 재고 10을 읽은 뒤, 각자 1씩 빼서 9로 저장해 버려 실제로는 2개가 팔렸는데 재고가 9로 남는 현상이다." },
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
      "'읽고 → 계산하고 → 저장'하는 재고·포인트 차감 로직은 반드시 DB 잠금(FOR UPDATE), 한 줄로 계산하는 조건부 UPDATE 쿼리, 또는 버전 비교(낙관적 락)로 보호해야 한다.",
      "트랜잭션 안에는 꼭 필요한 DB 작업만 짧게 넣는다. 트랜잭션을 열어 둔 채 외부 결제 API나 이메일 전송을 기다리면 DB 잠금을 오래 쥐고 있어 전체 서버가 마비될 수 있다.",
      "무작정 격리 수준을 최고 단계(SERIALIZABLE)로 올려 성능을 떨어뜨리기 전에, DB의 유니크 제약 조건이나 안전한 한 줄 UPDATE 쿼리로 풀 수 있는지 먼저 본다.",
    ],
    qa: [
      { q: "트랜잭션 격리 수준 4단계와 각각에서 생길 수 있는 문제는 무엇인가요?", a: "가장 낮은 READ UNCOMMITTED는 아직 확정(커밋)되지 않은 남의 작업까지 읽어 버리는 '더티 리드'가 생깁니다. READ COMMITTED는 확정된 값만 읽지만 같은 트랜잭션 안에서 다시 읽을 때 값이 바뀔 수 있는 '반복 불가능 읽기'가 생깁니다. REPEATABLE READ는 같은 줄의 값은 유지되지만 조건 검색 시 새 줄이 추가되어 보이는 '팬텀 리드'가 생길 수 있습니다(단, MySQL InnoDB는 특수 잠금으로 이마저 거의 막아 줍니다). 가장 높은 SERIALIZABLE은 모든 문제를 막지만 줄 세워 처리하므로 동시 처리 성능이 크게 떨어집니다." },
    ],
    related: ["인덱스", "Redis 분산 락", "읽기 복제와 샤딩"],
  },

  "읽기 복제와 샤딩": {
    summary: "사용자가 많아져 DB 한 대로 버티기 힘들 때 쓰는 두 가지 확장 방법이다. '읽기 복제(Replication)'는 원본 DB를 복제한 읽기 전용 서버를 여러 대 두어 조회 트래픽을 나누는 것이고, '샤딩(Sharding)'은 데이터 자체를 사용자 ID 같은 기준에 따라 여러 DB 서버에 쪼개어 나눠 담는 것이다. 샤딩은 관리가 매우 복잡해 최후의 수단으로 쓴다.",
    level: "심화",
    tags: ["데이터베이스", "확장", "아키텍처"],
    updated: "2026-12-10",
    analogy: "복제는 인기 있는 백과사전 원본 1권(Primary)을 여러 권 복사해 동네 도서관 지점마다 비치하는 것이다. 읽으러 오는 사람(조회)은 아무 지점에나 가면 되지만, 내용 수정은 반드시 원본에서만 하고 복사본은 조금 뒤에 따라 바뀐다. 반면 샤딩은 백과사전 분량이 너무 커서 ㄱ~ㅁ은 강남점, ㅂ~ㅅ은 서초점, ㅇ~ㅎ은 송파점 건물에 아예 쪼개어 보관하는 것이다.",
    why: "서비스가 커지자마자 무조건 샤딩부터 도입하면 여러 DB에 흩어진 데이터를 합쳐 조회(JOIN)하거나 한꺼번에 트랜잭션으로 묶는 일이 지옥처럼 어려워진다. 실무에서는 보통 '쿼리·인덱스 최적화 → Redis 캐시 도입 → 읽기 복제 → 서비스별 DB 분리 → 마지막으로 샤딩' 순서로 단계를 밟는다.",
    flow: [
      { title: "1. 쿼리 개선과 캐시", desc: "서버를 늘리기 전에 느린 SQL과 인덱스를 고치고, 자주 읽히는 값은 Redis 캐시에 올려 DB 부하부터 줄인다." },
      { title: "2. 읽기 복제 (Replication)", desc: "원본 DB(Primary)에 변경된 내역을 복제본 DB(Replica)들이 비동기로 받아 똑같이 따라 적는다." },
      { title: "3. 읽기/쓰기 길 나누기", desc: "데이터를 저장·수정하는 요청은 원본으로 보내고, 단순 조회(readOnly) 요청은 여러 복제본으로 분산시킨다." },
      { title: "4. 기능별 DB 분리 (수직 분할)", desc: "회원 정보, 주문 내역, 로그처럼 성격이 다른 데이터끼리 아예 별도의 DB 서버로 나눈다." },
      { title: "5. 데이터 쪼개기 (샤딩)", desc: "단일 테이블이 수억 건을 넘어 한 대에 안 들어갈 때, user_id 같은 샤드 키를 기준으로 데이터를 여러 DB에 분산 저장한다." },
    ],
    flowNote: "읽기 복제는 대부분 비동기로 동작하기 때문에 원본에 저장한 직후 복제본에 반영되기까지 찰나의 지연 시간(복제 지연)이 있다. 따라서 사용자가 글을 쓰자마자 바로 자기 글 목록을 다시 불러오는 화면은 방금 쓴 글이 안 보일 수 있으므로 복제본이 아니라 원본 DB에서 읽도록 처리해야 한다.",
    concepts: [
      { term: "복제 지연 (Replication Lag)", desc: "원본 DB에 저장이 끝난 뒤, 복제본 DB까지 똑같이 복사되어 반영되기까지 걸리는 짧은 시간 차이(수 밀리초~수 초)다." },
      { term: "샤드 키 (Shard Key)", desc: "데이터를 어느 DB 조각(샤드)에 넣을지 결정하는 기준 열(예: 회원 번호)이다. 특정 서버에만 데이터가 몰리지 않게 고르게 퍼지는 값을 골라야 한다." },
      { term: "핫스팟 (Hotspot)", desc: "샤드 키를 잘못 골라 특정 한 대의 DB 서버에만 조회나 저장 요청이 몰려 과부하가 걸리는 현상이다." },
      { term: "리샤딩 (Resharding)", desc: "서버가 부족해져 샤드 개수를 3개에서 4개로 늘릴 때, 기존 데이터를 새 규칙에 맞게 서버 간에 대이동시키는 작업으로 매우 까다롭다." },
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
      "Spring에서 읽기/쓰기 DB를 자동으로 갈라 탈 때 LazyConnectionDataSourceProxy를 감싸지 않으면, 읽기 전용 트랜잭션인지 판단하기도 전에 원본 커넥션을 먼저 잡아 버려 분리가 안 된다.",
      "방금 결제하거나 글을 작성한 직후 그 결과를 바로 보여 주어야 하는 '즉시 확인' 화면은 지연이 없는 원본(Primary)에서 읽는다.",
      "샤딩은 운영 난이도를 몇 배로 높이므로, 실제로 데이터 크기나 초당 쓰기 횟수가 단일 DB의 한계를 넘었는지 수치로 먼저 확인하고 결정한다.",
    ],
    qa: [
      { q: "Replication(복제)과 Sharding(샤딩)은 어떻게 다르고 언제 쓰나요?", a: "Replication은 똑같은 전체 데이터를 여러 서버에 복사해 두고 읽기 요청만 나누어 처리하는 방식이라 구현이 비교적 쉽지만, 쓰기 작업과 전체 데이터 용량은 여전히 원본 한 대의 한계에 묶입니다. 반면 Sharding은 데이터를 기준 키로 쪼개 여러 서버에 분산 저장하므로 쓰기 성능과 저장 용량까지 무한히 늘릴 수 있지만, 나뉜 서버 간의 JOIN이나 트랜잭션 처리가 매우 어렵고 나중에 서버를 늘릴 때 데이터 재배치 비용이 큽니다." },
    ],
    related: ["수평 확장", "트랜잭션과 격리 수준", "RDS"],
  },

  "Redis 자료구조": {
    summary: "Redis(레디스)는 데이터를 하드디스크가 아닌 초고속 메모리(RAM)에 저장하는 데이터베이스로, 단순한 글자뿐 아니라 객체(Hash), 목록(List), 중복 없는 집합(Set), 점수순 랭킹(Sorted Set) 같은 다양한 자료구조를 자체 제공한다. 상황에 맞는 구조를 고르면 캐시, 실시간 조회수, 인기 순위, 요청 제한까지 매우 빠르게 처리한다.",
    level: "중급",
    tags: ["Redis", "NoSQL", "자료구조"],
    updated: "2026-12-10",
    analogy: "용도별 칸이 나뉜 만능 수납장과 같다. 쪽지 한 장 넣는 서랍(String), 이름표가 붙은 칸막이 서랍(Hash), 들어온 순서대로 줄 세우는 통(List), 똑같은 물건은 한 개만 들어가는 바구니(Set), 점수 순서대로 알아서 줄이 바뀌는 진열대(Sorted Set) 중에서 일의 성격에 맞는 칸을 골라 쓰면 된다.",
    why: "모든 데이터를 긴 JSON 글자로 뭉쳐 저장하면 숫자 하나만 올릴 때도 전체를 꺼내 고치고 다시 넣어야 하며, 여러 사용자가 동시에 누르면 숫자가 씹히는 동시성 사고가 난다. 반면 Redis가 제공하는 전용 명령(INCR, ZINCRBY 등)을 쓰면 한 번에 한 작업씩 안전하게 처리해 잠금 없이도 정확하고 빠르다.",
    flow: [
      { title: "1. 목적 정리", desc: "단순한 값이나 카운터인지, 여러 필드가 있는 객체인지, 순서나 중복 제거·랭킹이 필요한지 먼저 정한다." },
      { title: "2. 자료구조 고르기", desc: "조회수·잠금은 String, 회원 정보 일부 수정은 Hash, 최근 본 상품 목록은 List, 방문자 수 집계는 Set, 인기 순위는 Sorted Set을 고른다." },
      { title: "3. 이름 규칙 정하기", desc: "다른 데이터와 섞이지 않게 '서비스:대상:번호:용도'처럼 콜론(:)으로 구분한 일관된 키 이름(예: rank:daily:20261210)을 짓는다." },
      { title: "4. 만료 시간(TTL) 걸기", desc: "메모리는 비싸고 용량이 한정되어 있으므로, 영구 저장할 데이터가 아니라면 EXPIRE로 자동 삭제 시간을 꼭 정한다." },
      { title: "5. 한 번에 안전하게 연산", desc: "서버에서 숫자를 꺼내 더하지 말고 INCR, HINCRBY, ZINCRBY 같은 Redis 내장 원자 명령으로 안전하게 값을 바꾼다." },
    ],
    flowNote: "Redis는 들어온 명령을 한 줄씩 차례대로 처리하는 구조(단일 스레드)로 동작한다. 따라서 KEYS * 처럼 전체 키를 다 뒤지거나 수십만 건이 든 컬렉션을 통째로 꺼내는 명령을 운영 서버에서 치면, 그 명령이 끝날 때까지 다른 모든 사용자의 요청이 전부 멈출 수 있으므로 조금씩 나눠 찾는 SCAN을 써야 한다.",
    concepts: [
      { term: "String (문자열)", desc: "가장 기본 형태다. HTML/JSON 캐시 저장, 조회수 +1 카운터(INCR), 간단한 분산 락에 쓴다." },
      { term: "Hash (해시)", desc: "하나의 키 안에 '이름: 윤규, 등급: GOLD'처럼 여러 속성을 짝지어 저장해, 필요한 항목 하나만 쏙 꺼내거나 고칠 때 쓴다." },
      { term: "Set / Sorted Set", desc: "Set은 똑같은 값이 두 번 들어가지 않는 바구니(순방문자 수)이고, Sorted Set은 각 항목에 점수를 매겨 자동으로 1등부터 줄을 세워 주는 구조(실시간 랭킹)다." },
      { term: "Stream (스트림)", desc: "데이터가 들어온 시간순으로 차곡차곡 쌓이고 여러 작업자가 나누어 처리할 수 있는 메시지 큐 용도의 자료구조다." },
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
      "실시간 조회수나 좋아요 랭킹처럼 DB에 매번 UPDATE를 치면 부하가 심한 작업은 Redis에서 안전하게 먼저 세고, 주기적으로 DB에 반영하는 방식이 훨씬 효율적이다.",
      "메모리가 꽉 차서 서버가 죽지 않도록 캐시 키에는 가급적 만료 시간(TTL)을 걸고, 메모리가 찼을 때 오래 안 쓴 것부터 비우는 정책(maxmemory-policy)도 설정해 둔다.",
      "항목이 수십만 개 들어 있는 거대한 키를 DEL로 지우면 삭제하는 동안 Redis가 멈출 수 있으므로, 백그라운드에서 천천히 지우는 UNLINK 명령을 사용한다.",
    ],
    qa: [
      { q: "Redis를 이용해 실시간 인기글 랭킹을 어떻게 구현하나요?", a: "점수 기준으로 자동 정렬해 주는 Sorted Set 자료구조를 사용합니다. 게시글이 조회되거나 좋아요를 받을 때마다 ZINCRBY 명령으로 해당 게시글 ID의 점수를 1씩 원자적으로 올리고, 랭킹을 보여 줄 때는 ZREVRANGE로 상위 10개만 빠르게 꺼내 옵니다. 날짜별로 키를 나누고 만료 시간(TTL)을 걸어 두면 일간·주간 랭킹도 메모리 낭비 없이 깔끔하게 관리할 수 있습니다." },
    ],
    related: ["Redis 캐시 전략", "Redis 분산 락", "Rate Limiting"],
  },

  "MongoDB 개요": {
    summary: "MongoDB(몽고DB)는 표(테이블)에 칸을 맞춰 넣는 전통적인 DB와 달리, JSON과 비슷한 문서(Document) 형태로 데이터를 자유롭게 저장하는 대표적인 NoSQL 데이터베이스다. 함께 읽어야 하는 정보를 한 문서 안에 중첩해 넣어 둘 수 있어 여러 표를 합치는(JOIN) 과정 없이 한 번에 빠르게 읽어 올 수 있다.",
    level: "중급",
    tags: ["MongoDB", "NoSQL"],
    updated: "2026-12-10",
    analogy: "전통적인 관계형 DB(RDB)가 여러 장의 엑셀 시트를 만들어 회원 번호로 서로 찾아보는 방식이라면, MongoDB는 '서류철' 방식이다. 주문서 서류 한 장 안에 배송지와 주문한 상품 목록까지 통째로 적어 두기 때문에, 서류철 한 장만 꺼내면 다른 서류를 뒤적이지 않고도 모든 내용을 한눈에 볼 수 있다.",
    why: "상품마다 옵션 항목이 제각각이거나(의류는 사이즈·색상, 노트북은 CPU·램) 게시글과 댓글처럼 항상 한 화면에서 함께 읽는 데이터는 딱딱한 표보다 자유로운 문서 형태가 훨씬 다루기 편하다. 반면 은행 계좌나 재고처럼 여러 데이터를 동시에 묶어 엄격하게 일관성을 지켜야 하는 일에는 기존 관계형 DB가 더 유리하다.",
    flow: [
      { title: "1. 화면에서 읽는 패턴 파악", desc: "표 구조를 먼저 짜는 대신 '어떤 화면에서 어떤 데이터들을 한꺼번에 읽는가'를 먼저 정한다." },
      { title: "2. 문서 안에 넣기 vs 연결하기", desc: "항상 같이 읽고 크기가 크게 불어나지 않는 정보(예: 배송지)는 문서 안에 넣고(임베딩), 끝없이 늘어나는 데이터(예: 수만 개의 댓글)는 별도 문서로 빼서 ID로 연결한다." },
      { title: "3. 인덱스 걸기", desc: "자주 검색하고 정렬하는 조건(예: 특정 유저의 최근 주문 순)에 맞춰 단일·복합 인덱스를 만들어 둔다." },
      { title: "4. 레플리카 셋 구성", desc: "원본 서버 1대(Primary)와 복제 서버 여러 대(Secondary)를 묶어, 원본이 죽으면 복제 서버가 자동으로 대장이 되어 무중단 운영을 한다." },
      { title: "5. 샤딩으로 용량 확장", desc: "데이터가 너무 커지면 샤드 키를 기준으로 여러 서버에 문서를 쪼개어 나누어 담는다." },
    ],
    flowNote: "MongoDB의 문서 하나는 최대 16MB까지만 저장할 수 있다. 따라서 댓글이나 로그처럼 시간이 지날수록 끝없이 추가되는 목록을 한 문서 안의 배열에 계속 밀어 넣으면 나중에 용량 제한에 걸려 저장이 실패할 수 있다.",
    concepts: [
      { term: "문서(Document)와 컬렉션(Collection)", desc: "관계형 DB의 '한 줄(Row)'이 문서, '표(Table)'가 컬렉션에 해당한다." },
      { term: "임베딩 (Embedding)", desc: "주문 정보 문서 안에 상품 배열과 배송지 객체를 통째로 중첩해 담아 두는 방식이다. 한 번에 다 읽어 올 수 있어 매우 빠르다." },
      { term: "Aggregation Pipeline (집계 파이프라인)", desc: "조건으로 걸러내고($match), 묶어서 합산하고($group), 정렬하는($sort) 단계를 레고 블록처럼 순서대로 이어 붙여 통계 결과를 뽑아내는 기능이다." },
      { term: "다중 문서 트랜잭션", desc: "여러 문서를 한꺼번에 묶어 처리하는 기능도 지원하지만 성능 비용이 크다. 기본은 '한 문서 안의 변경은 안전하게 한 번에 처리된다'는 점을 살려 설계하는 것이다." },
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
      "DB가 자유로운 형태를 허용하더라도 잘못된 데이터 타입이 들어오는 것을 막기 위해, 애플리케이션 코드나 DB 스키마 검증 규칙으로 최소한의 형식 검사를 해 두는 것이 안전하다.",
      "MongoDB를 쓰면서 습관처럼 관계형 DB처럼 표를 다 쪼개 놓고 $lookup(JOIN과 유사)을 남발하면 느려지기만 하고 MongoDB의 장점이 사라진다.",
      "결제·정산·재고 관리처럼 데이터 간의 복잡한 관계와 1원도 틀리면 안 되는 엄격한 트랜잭션이 핵심이라면 처음부터 MySQL·PostgreSQL 같은 관계형 DB를 고르는 것이 맞다.",
    ],
    qa: [
      { q: "관계형 DB(RDB)와 MongoDB는 각각 어떤 상황에 쓰나요?", a: "데이터 간의 관계가 복잡하고 여러 테이블을 동시에 수정하며 완벽한 일관성(트랜잭션)을 지켜야 하는 결제, 회계, 재고 시스템에는 관계형 DB가 적합합니다. 반면 함께 조회하는 데이터를 한 문서에 담아 빠르게 읽어야 하거나, 상품 속성처럼 데이터 구조가 자주 바뀌고, 대량의 반정형 데이터를 여러 서버에 수평 확장해야 할 때는 MongoDB가 잘 맞습니다." },
    ],
    related: ["정규화", "읽기 복제와 샤딩", "Elasticsearch 기초"],
  },

  "Elasticsearch 기초": {
    summary: "Elasticsearch(엘라스틱서치)는 방대한 텍스트 속에서 원하는 단어를 순식간에 찾아 주는 전문 검색·분석 엔진이다. 문장을 단어 단위로 쪼개어 '이 단어가 몇 번 문서에 있는지' 색인표를 미리 만들어 두기 때문에, 일반 DB의 LIKE '%검색어%'보다 훨씬 빠르고 검색어와 가장 잘 어울리는 순서(관련도 순)로 결과를 뽑아 준다.",
    level: "중급",
    tags: ["Elasticsearch", "검색"],
    updated: "2026-12-10",
    analogy: "두꺼운 전공 서적 맨 뒤에 있는 '찾아보기(색인)' 페이지와 같다. '트랜잭션 → 45쪽, 120쪽, 233쪽'처럼 단어마다 어느 페이지에 나오는지 미리 정리해 두면 책 전체를 첫 장부터 넘기지 않아도 1초 만에 해당 페이지를 펼칠 수 있다. Elasticsearch는 저장되는 모든 글의 모든 단어에 대해 이 찾아보기 표를 자동으로 만들어 주는 시스템이다.",
    why: "일반 DB에서 LIKE '%스프링%'으로 검색하면 인덱스를 못 쓰고 수백만 건의 글을 처음부터 끝까지 다 읽어야 해서 서버가 뻗기 쉽다. 게다가 '자바 스프링'을 검색했을 때 '스프링으로 배우는 자바'를 찾아 주거나, 오타를 허용하고 제목에 나온 글에 더 높은 점수를 주는 똑똑한 검색은 전용 검색 엔진이 있어야 가능하다.",
    flow: [
      { title: "1. 필드 성격 정의 (매핑)", desc: "제목·본문처럼 단어를 쪼개 검색할 필드는 text로, 태그·카테고리처럼 글자 그대로 정확히 맞거나 집계할 필드는 keyword로 정한다." },
      { title: "2. 문장 쪼개기 (형태소 분석)", desc: "글이 들어오면 분석기(한국어는 nori)가 문장을 '스프링', '트랜잭션', '전파' 같은 핵심 단어 조각(토큰)으로 분해한다." },
      { title: "3. 역색인 저장", desc: "'단어 → 그 단어가 들어 있는 문서 번호 목록' 형태의 역색인 표를 만들어 여러 서버 조각(샤드)에 나누어 저장한다." },
      { title: "4. 조건 조합 검색", desc: "단어가 들어 있는지 찾는 match, 값이 정확히 같은지 거르는 term, 여러 조건을 묶는 bool 쿼리로 검색을 요청한다." },
      { title: "5. 관련도 점수 계산 및 정렬", desc: "검색어가 제목에 있거나 자주 등장한 글일수록 높은 점수(BM25 알고리즘)를 매겨 가장 어울리는 글부터 맨 위에 보여 준다." },
    ],
    flowNote: "Elasticsearch는 검색에 특화된 엔진이지 소중한 원본 데이터를 안전하게 보관하는 주 저장소(원본 DB)가 아니다. 보통 원본 데이터는 MySQL 같은 RDB에 안전하게 저장하고, 글이 쓰이거나 수정될 때마다 이벤트나 동기화 도구로 Elasticsearch에 복사해 검색용 색인을 맞추는 구조를 많이 쓴다.",
    concepts: [
      { term: "인덱스(Index) / 문서(Document)", desc: "관계형 DB의 '표(Table)'가 인덱스, '한 줄(Row)'이 문서에 해당한다." },
      { term: "역색인 (Inverted Index)", desc: "'문서 번호 → 내용'이 아니라, 반대로 '단어 → 그 단어가 포함된 문서 번호 목록'을 저장해 검색을 초고속으로 만드는 핵심 구조다." },
      { term: "text vs keyword", desc: "text는 문장을 단어별로 쪼개 검색하기 위한 타입이고, keyword는 쪼개지 않고 문자열 통째로 정확히 일치하는지 비교하거나 통계를 낼 때 쓰는 타입이다." },
      { term: "준실시간 (Near Real-time)", desc: "새 문서를 저장하자마자 0.001초 뒤에 바로 검색되는 것은 아니고, 내부적으로 색인을 정리하는 짧은 주기(기본 1초)가 지난 뒤 검색 결과에 나타난다는 뜻이다." },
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
      "태그, 상태 코드, 날짜처럼 정확히 일치하거나 통계·정렬에 쓰는 필드는 keyword로 두고, 본문 검색이 필요한 필드만 text로 지정한다.",
      "점수 계산이 필요 없는 필터 조건(예: '특정 태그만', '최근 1년 이내 글만')은 must가 아니라 filter 영역에 넣으면 결과를 캐시해 두어 검색 속도가 훨씬 빨라진다.",
      "한번 정한 필드 타입(매핑)은 중간에 바꾸기 어렵다. 구조를 바꿔야 할 때는 새 인덱스를 만들어 데이터를 옮겨 담은 뒤 별칭(alias)으로 무중단 교체한다.",
    ],
    qa: [
      { q: "Elasticsearch가 일반 DB의 LIKE 검색보다 훨씬 빠른 이유는 무엇인가요?", a: "일반 DB의 LIKE '%검색어%'는 글자 앞부분이 비어 있어 인덱스를 타지 못하고 모든 행을 처음부터 끝까지 읽어야 하므로 데이터가 늘어나면 급격히 느려집니다. 반면 Elasticsearch는 문서를 저장할 때 텍스트를 형태소 단위로 분석해 단어별로 해당 문서 목록을 정리해 둔 '역색인'을 미리 만들어 둡니다. 덕분에 검색 시 전체 문서를 훑지 않고 역색인에서 바로 일치하는 문서들을 찾아내고, 관련도 점수(BM25)까지 계산해 정렬해 줍니다." },
    ],
    related: ["인덱스", "MongoDB 개요", "로깅"],
  },
};
