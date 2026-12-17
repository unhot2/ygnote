import type { Article } from "../types";

/** Infra 탭: 클라우드 (AWS) */
export const INFRA_AWS_ARTICLES: Record<string, Article> = {
  EC2: {
    summary: "AWS에서 내 컴퓨터처럼 빌려 쓰는 가상 서버입니다. 비싼 컴퓨터를 직접 사지 않아도 몇 분 만에 원하는 사양의 서버를 켜서 웹사이트나 프로그램을 돌리고, 쓴 시간만큼만 요금을 냅니다.",
    level: "기초",
    tags: ["AWS", "EC2", "클라우드"],
    updated: "2026-12-10",
    analogy: "자동차를 직접 사는 대신 렌터카를 빌리는 것과 비슷합니다. 가족 여행이면 큰 SUV, 혼자 잠깐 탈 거면 경차처럼 상황에 맞는 차종(사양)을 골라 타고 반납합니다. 오래 쓸 계획이면 장기 렌트(약정 할인)로 싸게 빌리고, 당장 남는 차를 아주 싸게 빌리되 급하면 반납해야 하는 특가 차량(스팟)도 있습니다.",
    why: "서비스를 열기 위해 직접 서버 컴퓨터를 사면 배송과 설치에만 몇 주가 걸리고, 막상 방문자가 줄어도 이미 산 컴퓨터 값을 돌려받을 수 없습니다. 반대로 갑자기 손님이 몰리면 서버를 당장 늘릴 수도 없죠. EC2를 쓰면 몇 분 만에 서버를 띄우고, 방문자가 많을 때는 자동으로 대수를 늘렸다가 한가할 때는 줄여서 비용을 아낄 수 있습니다.",
    flow: [
      { title: "운영체제 고르기 (AMI)", desc: "새 컴퓨터에 윈도우나 맥을 깔듯, Amazon Linux나 Ubuntu 같은 운영체제 설치 이미지를 고릅니다." },
      { title: "성능 고르기 (인스턴스 유형)", desc: "CPU와 메모리 크기를 정합니다. 연습용이나 소규모는 t4g, 일반 웹 서버는 m7g, 계산이 많으면 c7g처럼 용도별 모델을 고릅니다(끝에 g가 붙으면 가성비 좋은 ARM 칩입니다)." },
      { title: "네트워크와 출입 권한 정하기", desc: "어느 가상 네트워크(VPC)에 둘지, 어떤 문(포트)을 열어 둘지(보안그룹), 그리고 AWS의 다른 서비스에 접근할 권한(IAM 역할)을 지정합니다." },
      { title: "하드디스크 붙이기 (EBS)", desc: "운영체제와 파일을 저장할 가상 하드디스크(EBS)를 연결합니다. 서버를 잠깐 꺼도 여기 저장된 파일은 사라지지 않습니다." },
      { title: "자동 시작 설정과 대수 관리", desc: "서버가 켜지자마자 실행할 명령어(User Data)를 적어 두면 사람이 접속하지 않아도 앱이 자동으로 실행됩니다. 방문자가 늘어나면 자동으로 서버 대수를 늘려 주는 기능(Auto Scaling Group)도 붙일 수 있습니다." },
    ],
    flowNote: "예전에는 서버에 들어가기 위해 비밀번호 파일(SSH 키)을 챙기고 22번 문을 외부에 열어 두곤 했지만, 요즘은 AWS가 제공하는 Session Manager로 접속하는 게 훨씬 안전합니다. 22번 문을 열지 않아도 되고 누가 언제 접속했는지 기록도 남습니다.",
    concepts: [
      { term: "인스턴스 유형", desc: "서버의 CPU, 메모리, 네트워크 속도 조합입니다. 예를 들어 m7g.large는 중간급 성능에 가상 CPU 2개, 메모리 8GB짜리 서버를 뜻합니다." },
      { term: "EBS (가상 하드디스크)", desc: "EC2 서버에 꽂아 쓰는 네트워크 저장 장치입니다. 컴퓨터 본체를 껐다 켜도 하드디스크의 자료가 남는 것처럼 서버를 중지해도 데이터가 유지됩니다." },
      { term: "구매 옵션 (요금 방식)", desc: "쓴 만큼 내는 일반 요금(온디맨드), 1~3년 쓰겠다고 약속하고 할인받는 장기 약정(Savings Plans), 남는 자원을 최대 90% 싸게 쓰는 대신 AWS가 필요하면 회수해 가는 특가(Spot)가 있습니다." },
      { term: "Auto Scaling Group (자동 확장 그룹)", desc: "CPU 사용량 같은 지표를 보다가 서버가 바빠지면 자동으로 새 서버를 추가하고, 한가해지면 줄이며, 고장 난 서버는 알아서 새것으로 바꿔 주는 관리자입니다." },
    ],
    code: [
      {
        file: "user-data.sh",
        lang: "Shell",
        code: `#!/bin/bash
# 인스턴스 최초 부팅 시 실행
dnf install -y java-21-amazon-corretto
aws s3 cp s3://my-deploy-bucket/app.jar /opt/app/app.jar
cat > /etc/systemd/system/app.service <<'EOF'
[Unit]
Description=Spring Boot App
After=network.target
[Service]
User=ec2-user
ExecStart=/usr/bin/java -Xms512m -Xmx1g -jar /opt/app/app.jar
Restart=always
[Install]
WantedBy=multi-user.target
EOF
systemctl enable --now app`,
      },
      {
        file: "ec2.sh",
        lang: "Shell",
        code: `# AWS CLI로 인스턴스 실행
aws ec2 run-instances \\
  --image-id ami-0abc1234def567890 \\
  --instance-type m7g.large \\
  --subnet-id subnet-0123 \\
  --security-group-ids sg-0456 \\
  --iam-instance-profile Name=app-ec2-role \\
  --user-data file://user-data.sh \\
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=api-1}]'

# Session Manager로 접속 (SSH 키, 22번 포트 불필요)
aws ssm start-session --target i-0123456789abcdef0`,
      },
    ],
    points: [
      "EC2 서버는 언제든 고장 나거나 교체될 수 있는 소모품처럼 다뤄야 합니다. 서버 안에 수동으로 설정하지 말고, 시작 스크립트(User Data)나 코드로 똑같이 다시 띄울 수 있게 만드세요.",
      "같은 성능이라면 AWS의 ARM 기반 칩(Graviton, 이름에 g 포함) 서버가 더 저렴한 경우가 많고, Java나 Node.js 같은 프로그램도 대부분 수정 없이 잘 돌아갑니다.",
      "서버 코드 안에 AWS 비밀번호 키를 직접 적지 말고, IAM 역할(Role)을 연결해 안전하게 권한을 받아 쓰세요.",
      "데이터 정리나 테스트처럼 중간에 끊겨도 다시 돌리면 되는 작업은 스팟(Spot) 옵션을 쓰면 요금을 크게 아낄 수 있습니다.",
    ],
    qa: [
      { q: "EC2, ECS, EKS, Lambda 중에서 도대체 뭘 써야 하나요?", a: "운영체제 설정까지 직접 세세하게 만져야 하면 EC2, 도커(Docker) 컨테이너를 서버 관리 없이 간편하게 돌리고 싶으면 ECS(Fargate), 여러 서버를 묶어 관리하는 쿠버네티스(Kubernetes) 환경이 꼭 필요하면 EKS, 짧은 작업만 이벤트에 맞춰 가끔 실행하면 Lambda가 알맞습니다. 처음이거나 팀이 작다면 관리할 게 적은 쪽을 고르는 편이 좋습니다." },
      { q: "EC2 인스턴스를 중지하면 요금이 전혀 안 나오나요?", a: "아닙니다. 서버 본체(CPU·메모리) 사용료는 멈추지만, 서버에 붙여 둔 하드디스크(EBS) 보관료와 백업 스냅샷 비용, 그리고 서버에 연결되지 않은 채 놀고 있는 고정 IP(탄력적 IP) 요금은 계속 청구됩니다. 더 이상 안 쓰는 서버는 중지가 아니라 종료(삭제)하고 연결된 디스크와 IP도 함께 정리해야 요금이 안 나옵니다." },
    ],
    related: ["VPC와 보안그룹", "ALB", "수평 확장"],
  },

  "VPC와 보안그룹": {
    summary: "VPC는 AWS 안에 나만의 울타리를 쳐서 만드는 독립된 가상 네트워크이고, 보안그룹은 그 안의 서버마다 달아 주는 출입문 잠금장치입니다. 외부에 공개할 입구와 안에 숨겨야 할 DB를 분리해 해킹을 막는 기초 설계입니다.",
    level: "중급",
    tags: ["AWS", "VPC", "네트워크", "보안"],
    updated: "2026-12-10",
    analogy: "VPC는 우리 회사 전용 건물 전체입니다. 1층 로비(퍼블릭 서브넷)는 손님도 들어올 수 있는 열린 공간이고, 안쪽 사무실과 금고실(프라이빗 서브넷)은 사원증이 있어야만 들어갈 수 있습니다. 보안그룹은 각 방문 앞을 지키는 경비원(출입 명부 확인)이고, NAT 게이트웨이는 사무실 직원이 바깥으로 자료나 업데이트를 가지러 나갈 때만 잠깐 쓰는 직원 전용 뒷문입니다.",
    why: "만약 데이터베이스(DB)를 외부에서 누구나 들어올 수 있는 공간에 두고 DB 문(3306번 포트)까지 전체 개방(0.0.0.0/0)해 두면, 몇 시간도 안 되어 전 세계 자동 해킹 봇이 비밀번호를 무작위로 찍어 대며 공격합니다. 그래서 외부 손님을 맞는 창구(로드밸런서)만 바깥에 두고, 실제 앱 서버와 DB는 외부에서 직접 닿지 않는 안쪽 방에 숨긴 뒤 꼭 필요한 통로만 열어 두어야 합니다.",
    flow: [
      { title: "건물 부지 정하기 (VPC 생성)", desc: "내부에서 쓸 사설 IP 주소 대역(예: 10.0.0.0/16)을 정해 다른 사람과 겹치지 않는 나만의 네트워크 공간을 만듭니다." },
      { title: "방 나누기 (서브넷 분리)", desc: "건물을 역할에 따라 구역(서브넷)으로 나눕니다. 장애에 대비해 서로 다른 데이터센터 구역(AZ, 가용 영역)마다 외부 공개용(퍼블릭), 앱 서버용(프라이빗), DB용(프라이빗) 방을 각각 만듭니다." },
      { title: "길 연결하기 (라우팅 테이블)", desc: "퍼블릭 구역은 인터넷 정문(인터넷 게이트웨이)으로 통하게 하고, 프라이빗 구역은 밖에서 들어오진 못하지만 안에서 바깥으로 나갈 수 있게 뒷문(NAT 게이트웨이)으로 길을 연결합니다." },
      { title: "출입문 잠그기 (보안그룹 설정)", desc: "정문 로드밸런서(ALB)는 일반 웹 접속(443번)만 모두에게 열고, 앱 서버는 로드밸런서에서 오는 요청(8080번)만 받게 합니다. DB는 오직 앱 서버에서 오는 연결(3306번)만 허용합니다." },
      { title: "내부 지름길 뚫기 (VPC 엔드포인트)", desc: "S3 저장소 같은 AWS 내부 서비스를 쓸 때는 비싼 인터넷 뒷문(NAT 게이트웨이)을 거치지 않고 AWS 내부 전용 통로(VPC 엔드포인트)로 바로 연결합니다." },
    ],
    flowNote: "보안그룹에서 출입을 허용할 때 상대방의 IP 숫자 대신 '저 보안그룹에 속한 서버'라고 그룹 이름을 지정할 수 있습니다. 이렇게 해 두면 서버가 늘어나거나 IP가 바뀌어도 방화벽 규칙을 일일이 수정할 필요가 없습니다.",
    concepts: [
      { term: "퍼블릭 서브넷 (Public Subnet)", desc: "인터넷 정문(인터넷 게이트웨이)과 직접 연결되어 외부에서 들어올 수 있는 구역입니다. 로드밸런서나 NAT 게이트웨이를 둡니다." },
      { term: "프라이빗 서브넷 (Private Subnet)", desc: "외부 인터넷에서 직접 접속할 수 없는 안쪽 구역입니다. 중요한 앱 서버와 데이터베이스를 안전하게 숨겨 둡니다." },
      { term: "보안그룹 (Security Group)", desc: "서버(인스턴스) 하나하나에 붙는 똑똑한 방화벽입니다. 누가 들어올 수 있는지(허용)만 적으면, 들어온 요청에 대한 응답이 나갈 때는 자동으로 문을 열어 줍니다(상태 기반, Stateful)." },
      { term: "NACL (네트워크 ACL)", desc: "서브넷(구역) 전체 입구에서 검사하는 단순 방화벽입니다. 허용과 차단을 번호 순서대로 적고, 들어오는 문과 나가는 문을 따로따로 다 열어 줘야 합니다(무상태, Stateless)." },
    ],
    code: [
      {
        file: "vpc-layout.txt",
        lang: "Text",
        code: `VPC 10.0.0.0/16
├─ AZ-a
│  ├─ public-a   10.0.0.0/24   ALB, NAT GW      → IGW
│  ├─ app-a      10.0.10.0/24  EC2/ECS 앱       → NAT GW
│  └─ db-a       10.0.20.0/24  RDS Primary      (외부 경로 없음)
└─ AZ-c
   ├─ public-c   10.0.1.0/24
   ├─ app-c      10.0.11.0/24
   └─ db-c       10.0.21.0/24  RDS Standby

보안그룹
sg-alb : in 443  from 0.0.0.0/0
sg-app : in 8080 from sg-alb
sg-db  : in 3306 from sg-app`,
      },
      {
        file: "security-group.tf",
        lang: "Config",
        code: `resource "aws_security_group" "app" {
  name   = "sg-app"
  vpc_id = aws_vpc.main.id

  ingress {
    from_port       = 8080
    to_port         = 8080
    protocol        = "tcp"
    security_groups = [aws_security_group.alb.id] # IP가 아니라 SG로 허용
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }
}`,
      },
    ],
    points: [
      "바깥세상에 직접 문을 여는 것은 로드밸런서 하나로 줄이고, 앱 서버와 DB는 반드시 외부에서 직접 못 들어오는 프라이빗 서브넷에 두세요.",
      "보안그룹은 꼭 필요한 문(포트)만 최소한으로 열고, 가능하면 IP 주소 대신 다른 보안그룹 이름을 지정해 연결하세요.",
      "한 건물(가용 영역, AZ)에 정전이 나도 서비스가 멈추지 않게 최소 2개 이상의 구역(AZ)에 서브넷을 나누어 배치하세요.",
      "프라이빗 서버가 밖으로 나갈 때 쓰는 NAT 게이트웨이는 시간당 요금과 데이터 전송 요금이 꽤 비쌉니다. S3나 컨테이너 이미지 저장소(ECR) 통신은 VPC 엔드포인트로 빼면 비용을 크게 아낄 수 있습니다.",
    ],
    qa: [
      { q: "보안그룹과 NACL은 둘 다 방화벽 같은데 뭐가 다른가요?", a: "보안그룹은 개별 서버 문 앞의 경비원이라 허용 규칙만 적어 두면 나가는 응답은 알아서 통과시켜 줍니다. 반면 NACL은 구역 전체 게이트라 특정 악성 IP를 아예 막는 차단(Deny) 규칙을 쓸 수 있지만, 나가는 응답용 임시 포트 범위까지 직접 다 열어 줘야 해서 관리가 까다롭습니다. 평상시에는 보안그룹만 잘 써도 충분하고, NACL은 특정 공격자 IP를 급히 막아야 할 때 보조로 씁니다." },
      { q: "외부에서 직접 못 들어오는 프라이빗 서브넷 서버에 개발자는 어떻게 접속하나요?", a: "예전에는 퍼블릭 구역에 징검다리용 서버(배스천 호스트)를 한 대 두고 그걸 거쳐 들어갔지만, 관리할 서버가 하나 더 늘어 번거롭습니다. 요즘은 외부 포트를 하나도 열지 않고 AWS 콘솔이나 CLI로 안전하게 터널을 뚫어 들어가는 SSM Session Manager나 EC2 Instance Connect Endpoint를 쓰는 것이 표준입니다." },
    ],
    related: ["EC2", "IP와 포트", "프록시와 리버스 프록시(Nginx)"],
  },

  S3: {
    summary: "이미지, 동영상, 백업 파일, 웹사이트 정적 파일 등을 원하는 만큼 안전하게 저장하는 클라우드 파일 창고입니다. 컴퓨터 하드디스크처럼 용량을 미리 정할 필요 없이 넣은 만큼만 내고, 데이터가 거의 유실되지 않도록 여러 곳에 자동으로 복제해 줍니다.",
    level: "기초",
    tags: ["AWS", "S3", "스토리지"],
    updated: "2026-12-10",
    analogy: "끝없이 넓은 물품 보관 센터입니다. 물건(파일)을 맡길 때마다 고유한 보관 번호표(키)를 붙여서 넣어 두고, 나중에 그 번호표로 꺼냅니다. 자주 꺼내는 물건은 문 바로 앞 선반(Standard)에 두고, 몇 달에 한 번 볼까 말까 한 물건은 보관료가 아주 싼 지하 창고(Glacier)에 옮겨 두는 식입니다.",
    why: "사용자가 올린 프로필 사진이나 첨부파일을 웹 서버 컴퓨터의 하드디스크에 그냥 저장하면 큰 문제가 생깁니다. 방문자가 늘어서 서버를 2대, 3대로 늘리면 1번 서버에 올린 사진이 2번 서버에는 없어서 엑스박스가 뜨고, 서버를 교체하면 파일이 다 날아갑니다. S3라는 공용 창고에 저장해 두면 모든 서버가 똑같은 파일을 볼 수 있고 용량 걱정이나 백업 걱정도 사라집니다.",
    flow: [
      { title: "창고 만들기 (버킷 생성)", desc: "지역(리전)을 고르고 전 세계에서 겹치지 않는 고유한 이름으로 큰 보관함(버킷)을 만듭니다. 기본 설정은 외부인이 못 보도록 비공개로 잠겨 있습니다." },
      { title: "파일 올리기 (직접 또는 임시 링크)", desc: "백엔드 서버가 파일을 받아 대신 올릴 수도 있지만, 보통은 서버가 5분짜리 임시 업로드 링크(Presigned URL)만 발급해 주고 사용자의 브라우저가 S3로 바로 올리게 합니다." },
      { title: "권한 정하기 (접근 제어)", desc: "누가 어떤 폴더(경로)의 파일을 읽고 지울 수 있는지 IAM 권한 정책과 버킷 정책으로 잠급니다." },
      { title: "사용자에게 보여주기 (배포)", desc: "웹사이트 이미지처럼 누구나 봐야 하는 파일은 앞에 CloudFront(CDN)를 세우고, CloudFront만 S3 창고에서 파일을 꺼내 갈 수 있게(OAC) 연결합니다." },
      { title: "오래된 파일 정리 (수명 주기)", desc: "30일 지난 로그는 싼 보관 등급으로 옮기고, 1년 지나면 자동 삭제하는 규칙(Lifecycle)을 걸어 비용을 아낍니다." },
    ],
    flowNote: "사용자가 대용량 사진이나 영상을 올릴 때 백엔드 서버를 거치지 않고 '임시 업로드 허가증(Presigned URL)'을 받아 S3로 바로 보내게 하면, 우리 서버가 파일을 받아 넘기느라 느려지거나 다운되는 일을 막고 통신 비용도 줄일 수 있습니다.",
    concepts: [
      { term: "버킷(Bucket)과 키(Key)", desc: "버킷은 최상위 파일 창고 이름이고, 키는 그 안에서 파일이 위치한 전체 경로 이름(예: uploads/2026/a.png)입니다." },
      { term: "스토리지 클래스 (보관 등급)", desc: "파일을 얼마나 자주 꺼내 보느냐에 따라 요금을 다르게 고르는 옵션입니다. 자주 쓰는 Standard, 알아서 요금을 맞춰 주는 Intelligent-Tiering, 장기 보관용 저가 등급인 Glacier 등이 있습니다." },
      { term: "Presigned URL (임시 서명 URL)", desc: "원래 비공개로 잠긴 파일을 정해진 시간(예: 5분) 동안만 업로드하거나 다운로드할 수 있게 허락해 주는 일회성·시한부 보안 링크입니다." },
      { term: "버전 관리 (Versioning)", desc: "같은 이름으로 파일을 덮어쓰거나 실수로 지워도 예전 버전을 몰래 남겨 두어 언제든 되살릴 수 있는 안전장치입니다." },
    ],
    code: [
      {
        file: "PresignService.java",
        lang: "Spring Boot 3",
        code: `@Service
@RequiredArgsConstructor
public class PresignService {
    private final S3Presigner presigner;   // AWS SDK v2

    public String uploadUrl(Long userId, String fileName, String contentType) {
        String key = "uploads/%d/%s-%s".formatted(userId, UUID.randomUUID(), fileName);

        PutObjectRequest put = PutObjectRequest.builder()
            .bucket("ygnote-uploads")
            .key(key)
            .contentType(contentType)
            .build();

        PresignedPutObjectRequest req = presigner.presignPutObject(b -> b
            .signatureDuration(Duration.ofMinutes(5))
            .putObjectRequest(put));

        return req.url().toString(); // 브라우저가 이 URL로 PUT 업로드
    }
}`,
      },
      {
        file: "upload.ts",
        lang: "TypeScript",
        code: `// 프런트: 서버에서 받은 URL로 S3에 직접 업로드
const { url } = await fetch("/api/uploads/presign", {
  method: "POST",
  body: JSON.stringify({ fileName: file.name, contentType: file.type }),
}).then((r) => r.json());

await fetch(url, {
  method: "PUT",
  headers: { "Content-Type": file.type },
  body: file,
});`,
      },
      {
        file: "lifecycle.json",
        lang: "JSON",
        code: `{
  "Rules": [
    {
      "ID": "logs-archive",
      "Filter": { "Prefix": "logs/" },
      "Status": "Enabled",
      "Transitions": [
        { "Days": 30, "StorageClass": "STANDARD_IA" },
        { "Days": 90, "StorageClass": "GLACIER" }
      ],
      "Expiration": { "Days": 365 }
    }
  ]
}`,
      },
    ],
    points: [
      "사용자가 올리는 파일은 절대 서버 디스크에 저장하지 말고 S3에 두세요. 그래야 서버를 여러 대로 늘려도 문제가 없습니다.",
      "S3 버킷 자체는 항상 비공개로 잠가 두고, 외부에 보여줘야 할 때는 CloudFront(CDN)나 임시 보안 링크(Presigned URL)를 통해 전달하세요.",
      "큰 파일을 업로드할 때는 서버를 거치지 말고 Presigned URL로 브라우저가 S3에 직접 올리게 설계하세요.",
      "로그나 백업처럼 시간이 지나면 안 보는 파일은 Lifecycle(수명 주기) 규칙을 설정해 자동으로 싼 등급으로 옮기거나 지우면 요금을 아낄 수 있습니다.",
    ],
    qa: [
      { q: "S3는 내 컴퓨터 폴더나 외장하드처럼 쓰는 파일 시스템인가요?", a: "겉보기엔 폴더처럼 보이지만 실제 동작은 다릅니다. 예를 들어 문서 파일 맨 끝에 한 줄만 추가하고 싶어도 S3에서는 파일 전체를 새로 덮어써야 합니다. 여러 서버가 동시에 같은 파일을 조금씩 수정하며 공유하는 진짜 네트워크 하드디스크가 필요하다면 S3 대신 EFS(Elastic File System)를 써야 합니다." },
      { q: "S3에 파일을 방금 올렸는데 바로 조회하면 아직 안 보일 수도 있나요?", a: "예전에는 반영까지 잠깐 시간 차가 있기도 했지만, 2020년 말부터는 파일을 올리거나 지운 직후에 바로 읽어도 항상 최신 상태가 100% 반영되도록(강한 일관성) 개선되었으니 안심하고 쓰셔도 됩니다." },
    ],
    related: ["CloudFront", "IAM", "CDN"],
  },

  RDS: {
    summary: "MySQL이나 PostgreSQL 같은 데이터베이스를 AWS가 대신 설치하고, 매일 백업하고, 보안 업데이트와 고장 복구까지 맡아 주는 관리형 데이터베이스 서비스입니다. 개발자가 DB 서버 관리에 밤새우지 않고 서비스 개발에 집중하게 해 줍니다.",
    level: "중급",
    tags: ["AWS", "RDS", "데이터베이스"],
    updated: "2026-12-10",
    analogy: "건물 안에 금고(DB)를 두고 전담 관리 업체에 맡기는 것과 같습니다. 매일 밤 금고 내용물을 복사해 두고(자동 백업), 정기적으로 잠금장치 점검(패치)을 하며, 정전이 나면 1~2분 만에 예비 발전기 금고(Multi-AZ)로 자동 연결해 줍니다. 대신 관리 업체가 책임지므로 금고 안쪽 기계(OS)를 개발자가 마음대로 뜯어고칠 수는 없습니다.",
    why: "일반 EC2 서버에 MySQL을 직접 깔아 쓰면 처음엔 싸 보이지만, 매일 백업하는 스크립트를 짜야 하고 보안 패치도 직접 해야 합니다. 특히 새벽에 DB 서버가 갑자기 고장 나면 전문 DB 관리자(DBA) 없이 손으로 복구하다 몇 시간씩 서비스가 마비되기 쉽습니다. RDS를 쓰면 클릭 몇 번으로 이중화와 자동 백업이 갖춰집니다.",
    flow: [
      { title: "DB 사양 정하기", desc: "사용할 DB 종류(MySQL, PostgreSQL 등)와 CPU·메모리 크기, 디스크 용량을 고릅니다." },
      { title: "안전한 방에 숨기기", desc: "외부에서 직접 접속할 수 없는 프라이빗 DB 서브넷에 두고, 오직 우리 앱 서버(보안그룹)에서만 들어오도록 잠급니다." },
      { title: "고장 대비 이중화 (Multi-AZ)", desc: "다른 데이터센터 구역(AZ)에 똑같은 데이터를 실시간으로 복사해 두는 예비 DB를 둡니다. 주 DB가 고장 나면 1~2분 안에 예비 DB가 자동으로 주인 자리를 이어받습니다." },
      { title: "읽기 전용 복제본 추가 (Read Replica)", desc: "조회 요청이 너무 많아 DB가 버거우면 읽기 전용 복사본을 따로 만들어 쓰기는 원본으로, 읽기는 복사본으로 분산합니다." },
      { title: "자동 백업과 시간 되돌리기", desc: "매일 자동 백업을 남기고, 실수로 데이터를 지웠을 때는 최근 35일 이내의 특정 몇 시 몇 분 상태로 새 DB를 통째로 되살릴 수 있습니다(PITR)." },
    ],
    flowNote: "고장 대비용 예비 DB(Multi-AZ Standby)는 평소에 비상 대기로만 대기하고 읽기 요청을 처리하지 않습니다(특수 클러스터형 제외). 반면 읽기 복제본(Read Replica)은 조회 성능을 늘리기 위해 만드는 것이라 둘의 목적이 다릅니다.",
    concepts: [
      { term: "Multi-AZ (다중 가용 영역)", desc: "서로 떨어진 다른 데이터센터에 실시간 복제본을 대기시켜, 한쪽 서버나 건물에 장애가 나도 자동으로 전환되어 서비스가 끊기지 않게 하는 고가용성 기능입니다." },
      { term: "Read Replica (읽기 전용 복제본)", desc: "원본 DB의 데이터를 뒤따라 복사하면서 조회(SELECT) 요청만 대신 처리해 주는 DB입니다. 복사하는 데 아주 짧은 시간 차(복제 지연)가 생길 수 있습니다." },
      { term: "Parameter Group (파라미터 그룹)", desc: "DB의 문자 인코딩(UTF-8), 타임아웃, 메모리 설정 같은 세부 옵션을 모아 둔 설정판입니다." },
      { term: "RDS Proxy", desc: "Lambda처럼 순간적으로 수많은 연결이 몰리는 환경에서 중간에 연결을 모아 조절해 주어 DB가 연결 초과로 뻗지 않게 지켜 주는 중계기입니다." },
    ],
    code: [
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  datasource:
    # 쓰기: 클러스터(Primary) 엔드포인트 - 장애 조치 시 DNS가 새 Primary로 바뀜
    url: jdbc:mysql://app-db.cluster-xxxx.ap-northeast-2.rds.amazonaws.com:3306/app
    username: app
    password: \${DB_PASSWORD}          # Secrets Manager에서 주입
    hikari:
      maximum-pool-size: 20
      max-lifetime: 1740000          # DB wait_timeout보다 짧게

# JVM DNS 캐시를 짧게 해야 장애 조치 후 새 IP로 빨리 붙는다
# -Dnetworkaddress.cache.ttl=5`,
      },
      {
        file: "rds.sh",
        lang: "Shell",
        code: `# 특정 시점으로 새 인스턴스 복구 (실수로 데이터를 지웠을 때)
aws rds restore-db-instance-to-point-in-time \\
  --source-db-instance-identifier app-db \\
  --target-db-instance-identifier app-db-restore-1405 \\
  --restore-time 2026-12-10T05:05:00Z

# 읽기 복제본 생성
aws rds create-db-instance-read-replica \\
  --db-instance-identifier app-db-replica-1 \\
  --source-db-instance-identifier app-db`,
      },
    ],
    points: [
      "운영 DB는 반드시 외부 인터넷에서 직접 접속할 수 없는 프라이빗 서브넷에 두세요.",
      "실제 서비스용 DB라면 고장에 대비해 Multi-AZ를 켜고, 자동 백업 보관 기간도 넉넉히(예: 7~35일) 잡아 두세요.",
      "읽기 전용 복제본은 원본에서 복사해 오는 데 미세한 시간 차가 있으므로, 글 작성 직후 방금 쓴 글을 바로 조회해야 하는 화면은 반드시 원본(Primary) DB에서 읽어야 합니다.",
      "DB 비밀번호는 코드에 적어 두지 말고 AWS Secrets Manager에 보관해 자동으로 주기적 변경이 되게 설정하세요.",
    ],
    qa: [
      { q: "RDS MySQL과 Aurora MySQL은 둘 다 MySQL인데 뭐가 다른가요?", a: "RDS MySQL은 일반 MySQL을 AWS가 관리만 대신해 주는 것이고, Aurora는 AWS가 클라우드 환경에 맞게 저장 엔진을 완전히 새로 짠 고성능 버전입니다. Aurora는 데이터를 3개 구역에 6벌씩 나눠 저장해 장애 복구가 훨씬 빠르고 읽기 복제본도 최대 15개까지 빠르게 붙일 수 있지만, 그만큼 비용이 더 비쌉니다. 보통 규모는 RDS로 시작하고, 트래픽이 크고 장애 복구 속도가 중요해지면 Aurora를 선택합니다." },
      { q: "DB 장애가 나서 예비 DB로 자동 전환(Failover)될 때 앱 서버에서 주의할 점이 있나요?", a: "장애가 나면 DB 도메인 주소가 가리키는 IP가 새 주인 DB의 IP로 바뀝니다. 그런데 Java 같은 프로그램이 예전 IP를 오래 기억하고(DNS 캐시) 있으면 바뀐 DB로 못 넘어가고 계속 에러가 납니다. 그래서 DNS 캐시 유지 시간(TTL)을 짧게(예: 5초) 줄이고, 커넥션 풀에서 끊긴 연결을 빨리 버리고 새로 연결하도록 설정해 두어야 합니다." },
    ],
    related: ["읽기 복제와 샤딩", "VPC와 보안그룹", "트랜잭션과 격리 수준"],
  },

  IAM: {
    summary: "AWS 안에서 누가(사용자나 서버) 어떤 자원에(S3, DB 등) 무슨 일(읽기, 쓰기, 삭제)을 할 수 있는지 출입 권한을 정하는 보안 관리 서비스입니다. 꼭 필요한 최소한의 권한만 주고, 서버에는 고정 비밀번호 대신 임시 출입증을 발급하는 것이 핵심입니다.",
    level: "중급",
    tags: ["AWS", "IAM", "보안", "권한"],
    updated: "2026-12-10",
    analogy: "회사 건물의 사원증 출입 시스템과 같습니다. 신입사원(사용자)이나 개발팀 직무(역할)별로 3층 회의실은 출입 가능하고 대표실 금고는 출입 불가처럼 카드에 권한을 입력해 둡니다. 외부에서 온 기사나 서버 프로그램(EC2, Lambda)에는 평생 쓰는 마스터키 대신 오늘 이 창고 문만 열 수 있는 일일 임시 출입증(Role)을 건네줍니다.",
    why: "초보자가 가장 많이 겪는 해킹 사고가 바로 AWS 접속 키(Access Key)를 소스 코드에 적어 GitHub에 실수로 올리는 것입니다. 공개된 키를 해킹 봇이 몇 분 만에 주워가서 비싼 채굴용 서버를 수백 대 켜면 수천만 원의 요금 폭탄을 맞습니다. 또 모든 권한(AdministratorAccess)을 주면 실수 한 번으로 운영 DB를 통째로 지울 수 있기 때문에 최소 권한 원칙이 필수입니다.",
    flow: [
      { title: "신분 정하기 (주체)", desc: "사람은 회사 통합 로그인(IAM Identity Center/SSO)으로, 실행되는 서버나 프로그램은 역할(IAM Role)로 신원을 만듭니다." },
      { title: "권한 문서 적기 (Policy)", desc: "JSON 형식의 문서에 허용할지 말지(Effect), 무슨 행동인지(Action), 어떤 대상인지(Resource)를 적습니다." },
      { title: "권한 연결하기", desc: "작성한 권한 문서를 역할(Role)에 붙인 뒤, 그 역할을 EC2나 Lambda 같은 서버에 연결합니다." },
      { title: "임시 출입증 자동 발급", desc: "서버가 실행될 때 AWS 보안 토큰 서비스(STS)가 몇 시간만 유효한 임시 비밀번호를 알아서 발급하고 만료 전에 자동으로 갱신해 줍니다." },
      { title: "최종 허가 판단", desc: "누군가 요청을 보내면 AWS는 명시적 차단(Deny)이 있으면 무조건 거절 → 명시적 허용(Allow)이 있으면 통과 → 아무 말도 없으면 기본 거절 순서로 검사합니다." },
    ],
    flowNote: "GitHub Actions 같은 배포 도구에서 AWS에 접속할 때도 고정 Access Key를 비밀 변수에 복붙해 넣기보다, OIDC 연동 방식으로 '이 저장소의 main 브랜치 배포일 때만 잠깐 역할을 빌려주는' 방식이 훨씬 안전합니다.",
    concepts: [
      { term: "Policy (정책)", desc: "누가 무엇을 할 수 있는지 적어 둔 JSON 규칙 문서입니다. AWS가 미리 만들어 둔 관리형 정책과 직접 짜는 정책이 있습니다." },
      { term: "Role (역할)", desc: "특정 사람에게 묶이지 않고, 필요한 서버나 작업이 잠시 빌려 입는 권한 조끼입니다. 유출될 장기 비밀번호가 따로 없습니다." },
      { term: "최소 권한 원칙", desc: "업무에 꼭 필요한 행동(Action)과 특정 폴더·자원(Resource)만 딱 짚어서 허용하고 나머지는 막아 두는 보안 기본 원칙입니다." },
      { term: "Trust Policy (신뢰 정책)", desc: "이 역할(권한 조끼)을 아무나 빌려 입지 못하게 오직 EC2 서버만 또는 특정 GitHub 저장소만 입을 수 있다고 적어 두는 제한 규칙입니다." },
    ],
    code: [
      {
        file: "upload-policy.json",
        lang: "JSON",
        code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "UploadsOnly",
      "Effect": "Allow",
      "Action": ["s3:PutObject", "s3:GetObject"],
      "Resource": "arn:aws:s3:::ygnote-uploads/uploads/*"
    },
    {
      "Sid": "ReadDbSecret",
      "Effect": "Allow",
      "Action": "secretsmanager:GetSecretValue",
      "Resource": "arn:aws:secretsmanager:ap-northeast-2:123456789012:secret:prod/app-db-*"
    }
  ]
}`,
      },
      {
        file: "github-oidc-trust.json",
        lang: "JSON",
        code: `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "Federated": "arn:aws:iam::123456789012:oidc-provider/token.actions.githubusercontent.com"
      },
      "Action": "sts:AssumeRoleWithWebIdentity",
      "Condition": {
        "StringEquals": { "token.actions.githubusercontent.com:aud": "sts.amazonaws.com" },
        "StringLike": { "token.actions.githubusercontent.com:sub": "repo:my-org/my-app:ref:refs/heads/main" }
      }
    }
  ]
}`,
      },
    ],
    points: [
      "가입할 때 만든 최고 관리자(루트) 계정은 반드시 2단계 인증(MFA)을 걸어 금고에 넣어 두고, 평소 작업에는 쓰지 마세요.",
      "서버나 자동 배포(CI) 환경에는 절대 장기 Access Key를 넣지 말고, Role(역할)이나 OIDC를 통해 자동으로 바뀌는 임시 권한을 쓰세요.",
      "권한 범위를 적을 때 모든 대상을 뜻하는 * 대신, 특정 S3 버킷의 특정 폴더 경로처럼 최대한 좁혀 적으세요.",
      "IAM Access Analyzer 같은 점검 도구를 주기적으로 확인해 안 쓰는 오래된 권한이나 과한 권한을 정리하세요.",
    ],
    qa: [
      { q: "만약 Access Key를 GitHub에 실수로 올려 유출됐다면 당장 뭘 해야 하나요?", a: "1초도 지체하지 말고 AWS 콘솔에서 그 키를 즉시 비활성화하고 삭제해야 합니다. 그다음 CloudTrail(활동 기록)을 열어 그 키로 이상한 서버가 켜지지는 않았는지 확인하고, 생성된 리소스가 있다면 지운 뒤 AWS 고객센터에 상황을 알리세요. 앞으로는 키 대신 Role을 쓰고 커밋 전 검사 도구로 실수를 막는 게 좋습니다." },
      { q: "어차피 기본이 거절인데 명시적 차단(Deny) 규칙은 왜 따로 쓰나요?", a: "여러 팀에 넓은 권한을 한꺼번에 주면서도 이것만큼은 절대 못 하게 막아야 하는 안전장치(가드레일)를 걸 때 씁니다. 예를 들어 운영 서버에서는 한국 리전 외에 생성 금지나 2단계 인증 없이는 삭제 금지 같은 규칙을 명시적 Deny로 걸어 두면, 다른 곳에서 실수로 Allow를 줬더라도 Deny가 무조건 이겨서 사고를 막아 줍니다." },
    ],
    related: ["S3", "EC2", "GitHub Actions"],
  },

  ALB: {
    summary: "사용자가 보낸 웹 요청(HTTP/HTTPS)을 받아 주소나 경로를 살펴본 뒤, 뒤에서 일하는 여러 서버 중 건강한 서버에 골고루 나누어 주는 L7(웹 주소 기준) 로드밸런서입니다. HTTPS 보안 인증서 처리와 서버 상태 점검(헬스체크)도 도맡아 해 줍니다.",
    level: "중급",
    tags: ["AWS", "ALB", "로드밸런서"],
    updated: "2026-12-10",
    analogy: "대형 병원의 1층 접수·안내 데스크와 같습니다. 환자가 '배가 아파요(/api/stomach)'라고 하면 내과 창구로, '눈이 아파요(/api/eye)'라고 하면 안과 창구로 안내해 줍니다. 또 의사 선생님이 잠시 자리를 비웠거나 쓰러졌으면(헬스체크 실패) 그 방으로는 환자를 보내지 않고 멀쩡한 다른 의사에게 안내합니다.",
    why: "사용자가 몰려 서버를 3대로 늘려 놓았는데, 사용자가 직접 1번·2번·3번 서버 주소를 골라 들어올 수는 없습니다. 하나의 대표 주소로 들어오면 요청을 고르게 나누어 줄 교통정리 담당이 필요하고, 서버 한 대가 죽었을 때 자동으로 빼 주어야 장애가 안 납니다. 게다가 모든 서버마다 HTTPS 인증서를 따로 깔지 않고 앞단 한 곳에서 처리할 수 있어 관리가 훨씬 편해집니다.",
    flow: [
      { title: "정문에서 손님 맞기 (리스너)", desc: "443번(HTTPS) 문으로 들어온 암호화된 요청을 AWS 인증서(ACM)로 풀어 주고, 일반 80번(HTTP)으로 오면 자동으로 443번 보안 주소로 넘겨줍니다." },
      { title: "주소 보고 갈래 나누기 (규칙 평가)", desc: "접속한 도메인(admin.example.com)이나 URL 경로(/api/*)를 우선순위대로 확인해 어디로 보낼지 결정합니다." },
      { title: "담당 서버 묶음 고르기 (타깃 그룹)", desc: "규칙에 맞는 서버 묶음(타깃 그룹, 예: API 서버 그룹 또는 웹 서버 그룹)을 선택합니다." },
      { title: "한가한 서버에 전달하기 (분배)", desc: "묶음 안에서 정상 작동 중인 서버 중 하나를 골라(순서대로 또는 지금 처리 중인 요청이 가장 적은 쪽으로) 요청을 넘깁니다." },
      { title: "살아있는지 확인하기 (헬스체크)", desc: "몇 초마다 각 서버의 상태 확인 주소(/actuator/health)를 두드려 보고, 응답이 없는 서버는 명단에서 빼서 에러가 나지 않게 합니다." },
    ],
    flowNote: "새 버전을 배포하려고 기존 서버를 명단에서 뺄 때, 이미 처리 중이던 손님 요청이 뚝 끊기면 안 됩니다. ALB가 '기존 손님 마저 끝낼 때까지 기다려 주는 시간(등록 해제 지연)'을 주고, 앱 서버도 곧바로 꺼지지 않고 하던 일을 마친 뒤 종료(graceful shutdown)하도록 맞춰 두어야 무중단 배포가 됩니다.",
    concepts: [
      { term: "리스너 (Listener)", desc: "ALB가 손님을 기다리는 문(포트와 프로토콜, 예: 443 HTTPS)과 그 문으로 들어온 요청을 어디로 보낼지 적은 규칙 세트입니다." },
      { term: "타깃 그룹 (Target Group)", desc: "요청을 실제로 받아서 처리할 서버들(EC2, 컨테이너, Lambda 등)의 묶음과, 이들이 살아있는지 검사하는 헬스체크 설정입니다." },
      { term: "ALB vs NLB", desc: "ALB는 웹 주소(/api, 헤더 등) 내용까지 들여다보고 똑똑하게 나누는 L7 로드밸런서이고, NLB는 내용물은 안 보고 IP·포트 단위로 빛처럼 빠르게 넘겨주며 고정 IP가 필요할 때 쓰는 L4 로드밸런서입니다." },
      { term: "X-Forwarded-For", desc: "ALB가 대신 요청을 받아 뒤의 앱 서버로 넘기면 앱 서버 눈에는 모두 ALB가 보낸 것처럼 보입니다. 그래서 ALB가 원래 손님의 실제 IP를 이 이름의 헤더에 따로 적어 전달해 줍니다." },
    ],
    code: [
      {
        file: "alb-rules.txt",
        lang: "Text",
        code: `리스너 :443 (ACM 인증서)
  우선순위 10  Host = admin.example.com          → tg-admin
  우선순위 20  Path = /api/*                     → tg-api
  우선순위 30  Path = /ws/*                      → tg-chat (stickiness on)
  기본                                            → tg-web

리스너 :80
  기본 → 301 redirect https://#{host}:443/#{path}?#{query}`,
      },
      {
        file: "application.yml",
        lang: "YAML",
        code: `server:
  shutdown: graceful                 # 진행 중 요청 마무리 후 종료
  forward-headers-strategy: framework # X-Forwarded-* 를 신뢰해 원래 IP·스킴 사용
spring:
  lifecycle:
    timeout-per-shutdown-phase: 30s
management:
  endpoint:
    health:
      probes:
        enabled: true                # /actuator/health/readiness`,
      },
    ],
    points: [
      "HTTPS 보안 인증서(TLS)는 ALB 앞단에서 한 번에 처리하고, 인증서는 무료로 자동 갱신되는 AWS ACM을 쓰세요.",
      "헬스체크 주소는 가볍게 응답하되, DB 연결 등 핵심 기능이 살아있는지 최소한으로 확인할 수 있게 만드세요.",
      "접속자 IP를 기록하거나 차단해야 할 때는 ALB가 붙여 주는 X-Forwarded-For 헤더를 읽도록 앱을 설정하세요.",
      "배포 중에 502 에러가 잠깐씩 뜨지 않게 하려면 앱의 안전 종료(graceful shutdown) 설정과 ALB의 등록 해제 대기 시간을 꼭 맞춰야 합니다.",
    ],
    qa: [
      { q: "새 버전을 배포할 때마다 잠깐씩 502 Bad Gateway 에러가 뜨는 이유가 뭔가요?", a: "보통 두 가지 이유 때문입니다. 첫째는 ALB가 서버를 명단에서 아직 빼기 전에 앱이 먼저 꺼져 버려서이고, 둘째는 앱 서버의 연결 유지 시간(keep-alive timeout)이 ALB(기본 60초)보다 짧아서 앱이 먼저 연결을 끊었는데 ALB가 그 끊긴 줄에 요청을 보냈기 때문입니다. 앱의 안전 종료(graceful shutdown)를 켜고, 앱의 keep-alive 시간을 ALB의 60초보다 길게(예: 65초) 잡아 주면 해결됩니다." },
      { q: "한 사용자가 계속 같은 서버로만 가게 하는 Sticky Session을 켜는 게 좋나요?", a: "웬만하면 끄는 것이 좋습니다. 특정 서버에만 사람이 몰려 과부하가 걸릴 수 있고, 그 서버가 고장 나면 로그인 상태가 날아가기 때문입니다. 로그인 세션 정보는 모든 서버가 같이 보는 Redis 같은 외부 저장소에 두고, 실시간 채팅(WebSocket)처럼 연결을 계속 쥐고 있어야 하는 경우에만 제한적으로 씁니다." },
    ],
    related: ["로드밸런싱", "VPC와 보안그룹", "배포 전략"],
  },

  Lambda: {
    summary: "서버를 미리 켜 두고 관리할 필요 없이, 필요한 순간에만 내 코드가 잠깐 실행되고 꺼지는 서버리스 실행 서비스입니다. 사진이 올라오거나 API 요청이 올 때만 동작하며, 실제로 코드가 돌아간 시간(0.001초 단위)만큼만 비용을 냅니다(한 번에 최대 15분 실행).",
    level: "중급",
    tags: ["AWS", "Lambda", "서버리스"],
    updated: "2026-12-10",
    analogy: "자차를 사서 주차비와 보험료를 매달 내는 대신, 필요할 때만 부르는 호출형 대리기사나 퀵서비스와 같습니다. 부를 때만 와서 일을 처리하고 그 시간만큼만 돈을 내면 됩니다. 다만 처음 부르면 기사가 출발해서 도착할 때까지 잠깐 기다리는 시간(콜드 스타트)이 생깁니다.",
    why: "예를 들어 '사용자가 사진을 올릴 때마다 작은 썸네일을 만든다'거나 '매일 새벽 6시에 정산 메일을 보낸다' 같은 작업은 하루 중 대부분 아무 일도 안 합니다. 이런 일을 하려고 24시간 돌아가는 EC2 서버를 켜 두면 돈이 아깝죠. Lambda를 쓰면 일이 들어올 때만 실행돼 요금이 거의 안 나오고, 동시에 1,000명이 사진을 올려도 AWS가 알아서 동시에 1,000개를 띄워 처리해 줍니다.",
    flow: [
      { title: "일거리 발생 (이벤트 트리거)", desc: "S3에 파일이 올라오거나, API Gateway로 웹 요청이 오거나, 예약된 시간(EventBridge)이 되는 등 시작 신호가 울립니다." },
      { title: "실행 공간 준비 (콜드 스타트)", desc: "쉬고 있는 실행 공간이 없으면 AWS가 새 가상 환경을 만들고 내 코드를 불러옵니다. 이때 잠깐의 첫 지연(콜드 스타트)이 생깁니다." },
      { title: "함수 실행 (핸들러)", desc: "들어온 이벤트 데이터를 코드의 메인 함수(핸들러)에 넘겨 일을 처리합니다." },
      { title: "공간 재활용 (웜 스타트)", desc: "일이 끝나도 실행 공간을 바로 버리지 않고 몇 분간 따뜻하게 유지해 두었다가, 다음 요청이 오면 준비 시간 없이 바로 실행합니다." },
      { title: "동시 확장", desc: "동시에 100개의 요청이 들어오면 실행 공간을 100개까지 알아서 복제해 동시에 처리합니다(계정별 동시 실행 한도 내)." },
    ],
    flowNote: "Java나 Spring처럼 시작이 무거운 언어는 첫 실행(콜드 스타트)이 몇 초씩 걸릴 수 있는데, 초기화 상태를 사진 찍듯 저장해 두었다가 바로 깨우는 SnapStart 기능을 켜면 훨씬 빨라집니다. 또 DB나 S3 연결 객체는 함수 밖(전역 위치)에 만들어 두어야 다음 실행 때 그대로 재사용됩니다.",
    concepts: [
      { term: "콜드 스타트 (Cold Start)", desc: "오랫동안 실행이 없어서 잠들어 있던 함수를 처음 깨울 때 실행 환경을 만들고 코드를 불러오는 데 걸리는 첫 지연 시간입니다." },
      { term: "동시성 (Concurrency)", desc: "같은 순간에 동시에 돌아가고 있는 Lambda 실행 환경의 개수입니다. 너무 많이 돌다 DB를 마비시키지 않게 최대치를 제한하거나, 지연을 없애기 위해 미리 몇 개를 켜 둘 수도 있습니다." },
      { term: "이벤트 소스 매핑", desc: "메시지 대기열(SQS)이나 데이터 스트림(Kafka 등)에 새 데이터가 쌓였는지 Lambda가 대신 계속 확인해서 묶음으로 코드를 실행해 주는 연결 장치입니다." },
      { term: "SnapStart", desc: "Java 기반 Lambda가 처음 켜질 때 걸리는 초기화 시간을 줄이기 위해, 미리 초기화를 마친 메모리 상태를 저장해 두고 순식간에 복제해 띄워 주는 기능입니다." },
    ],
    code: [
      {
        file: "thumbnail.mjs",
        lang: "JavaScript",
        code: `import { S3Client, GetObjectCommand, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

const s3 = new S3Client({}); // 핸들러 밖: 웜 실행 시 재사용

export const handler = async (event) => {
  for (const record of event.Records) {
    const bucket = record.s3.bucket.name;
    const key = decodeURIComponent(record.s3.object.key.replace(/\\+/g, " "));
    if (key.startsWith("thumbs/")) continue; // 무한 트리거 방지

    const obj = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
    const input = Buffer.from(await obj.Body.transformToByteArray());
    const thumb = await sharp(input).resize(320).webp().toBuffer();

    await s3.send(new PutObjectCommand({
      Bucket: bucket,
      Key: \`thumbs/\${key}.webp\`,
      Body: thumb,
      ContentType: "image/webp",
    }));
  }
};`,
      },
    ],
    points: [
      "하루 종일 바쁘지 않고 가끔 실행되거나, 특정 시간대에만 트래픽이 확 몰리는 이벤트 처리에 아주 좋습니다.",
      "한 번 실행 시 최대 15분까지만 돌 수 있고 첫 실행 지연(콜드 스타트)과 동시 실행 제한이 있으므로, 오래 걸리는 영상 인코딩 같은 작업엔 맞지 않습니다.",
      "트래픽이 몰려 Lambda가 동시에 수백 개 켜지면 DB에 연결도 수백 개가 동시에 꽂혀 DB가 뻗을 수 있으니, 앞단에 RDS Proxy를 두어 연결을 조절하세요.",
      "S3에 사진이 올라올 때 썸네일을 다시 같은 S3 버킷에 저장하는 구조라면, 저장된 썸네일이 또 Lambda를 부르는 무한 루프에 빠지지 않게 경로(thumbs/)를 꼭 걸러내세요.",
    ],
    qa: [
      { q: "일반 웹 서비스(Spring Boot 백엔드) 전체를 Lambda로 돌려도 괜찮나요?", a: "기술적으로는 가능하지만 Spring Boot는 프로그램 덩치가 커서 첫 실행 지연(콜드 스타트)이 길고 메모리도 많이 먹습니다. SnapStart 등으로 줄일 순 있지만, 사람들이 꾸준히 접속하는 일반 API 서버라면 ECS Fargate 같은 컨테이너 서비스로 띄워 두는 편이 응답 속도도 일정하고 비용도 더 저렴한 경우가 많습니다." },
      { q: "Lambda 함수가 실행 도중 에러가 나서 실패하면 요청은 그냥 사라지나요?", a: "호출 방식에 따라 다릅니다. S3 업로드처럼 비동기로 부른 경우엔 AWS가 알아서 2번 더 재시도해 보고, 그래도 실패하면 실패 보관함(DLQ)으로 보낼 수 있습니다. SQS 대기열에서 꺼낸 작업은 잠시 뒤 다시 큐에 나타나 재시도됩니다. 그래서 같은 요청이 두 번 실행돼도 데이터가 망가지지 않도록(멱등성) 코드를 짜야 합니다." },
    ],
    related: ["S3", "IAM", "멱등성"],
  },

  CloudFront: {
    summary: "AWS의 전 세계 콘텐츠 전송 네트워크(CDN) 서비스입니다. 웹사이트 이미지나 JS 파일 등을 전 세계 주요 도시에 있는 임시 보관소(엣지)에 미리 복사해 두었다가, 사용자와 가장 가까운 곳에서 빛처럼 빠르게 보내 주고 원본 서버의 부담도 덜어 줍니다.",
    level: "중급",
    tags: ["AWS", "CloudFront", "CDN"],
    updated: "2026-12-10",
    analogy: "서울 본사 공장(원본 서버)에서만 빵을 파는 대신, 전국 동네 편의점(전 세계 엣지 로케이션)마다 인기 있는 빵을 미리 진열해 두는 것과 같습니다. 부산 손님은 서울까지 오지 않고 집 앞 편의점에서 바로 사 가고, 편의점에 재고가 다 떨어졌을 때만 본사에서 새로 받아옵니다.",
    why: "서울에 있는 서버에서 미국이나 유럽 사용자에게 큰 이미지와 웹사이트 파일을 직접 보내면 바다를 건너느라 왕복 시간만 해도 화면이 버벅거립니다. 게다가 수만 명이 동시에 접속할 때마다 모든 정적 파일을 우리 서버나 S3가 직접 보내면 트래픽 비용도 많이 나오고 서버도 지칩니다. CloudFront를 앞에 세우면 전 세계 어디서나 빠르고 원본 서버도 안전하게 보호할 수 있습니다.",
    flow: [
      { title: "가장 가까운 곳 찾기 (DNS)", desc: "사용자가 도메인(cdn.example.com)에 접속하면 현재 위치에서 가장 가까운 전 세계 엣지(지점) 서버로 안내받습니다." },
      { title: "보관함에 있는지 확인 (캐시 검사)", desc: "엣지 서버가 요청된 파일 주소(캐시 키)를 보고 자기 창고에 복사본이 있는지 확인합니다." },
      { title: "있으면 바로 전달 (캐시 히트)", desc: "복사본이 남아 있으면 본사(원본 서버)까지 가지 않고 엣지 서버가 즉시 응답합니다." },
      { title: "없으면 받아와서 저장 (캐시 미스)", desc: "복사본이 없으면 원본(S3 또는 ALB)에서 파일을 한 번 가져와 사용자에게 주고, 정해진 보관 기간(TTL) 동안 엣지에 저장해 둡니다." },
      { title: "새 버전 배포 시 교체 (무효화)", desc: "코드를 고쳐 배포했는데 예전 파일이 계속 보이면 캐시를 강제로 지우는 명령(Invalidation)을 내리거나, 파일 이름 뒤에 해시값(버전 코드)을 붙여 새 파일로 인식하게 합니다." },
    ],
    flowNote: "S3에 담긴 파일을 CloudFront로 배포할 때는 S3 버킷을 모두에게 열어 두지 말고 비공개로 잠근 뒤, 오직 CloudFront만 출입할 수 있는 통행증(OAC, Origin Access Control)을 설정하는 것이 보안상 정석입니다.",
    concepts: [
      { term: "Origin (원본 서버)", desc: "진짜 파일이나 데이터를 들고 있는 출발지입니다. S3 버킷, 로드밸런서(ALB), 또는 일반 웹 서버가 됩니다." },
      { term: "Cache Policy (캐시 정책)", desc: "어떤 요청을 같은 파일로 취급해 저장할지(URL 뒤의 쿼리나 쿠키를 구분할지), 그리고 엣지에 몇 초 동안 보관할지(TTL) 정하는 규칙입니다." },
      { term: "OAC (Origin Access Control)", desc: "사용자가 S3 주소를 알아내어 직접 들어오지 못하도록 막고, 오직 CloudFront가 보낸 인증된 요청만 S3가 통과시켜 주는 잠금장치입니다." },
      { term: "Invalidation (캐시 무효화)", desc: "보관 기간이 아직 남았더라도 엣지 서버들에 퍼져 있는 옛날 캐시 파일을 강제로 비워 새로 받아오게 만드는 명령입니다." },
    ],
    code: [
      {
        file: "behaviors.txt",
        lang: "Text",
        code: `배포: cdn.example.com
Behavior                 Origin    Cache Policy
/_next/static/*          S3        CachingOptimized (1년, 파일명에 해시)
/images/*                S3        CachingOptimized
/api/*                   ALB       CachingDisabled + AllViewer 헤더 전달
기본(*)                  ALB       짧은 TTL (HTML)`,
      },
      {
        file: "deploy.sh",
        lang: "Shell",
        code: `# 정적 파일 업로드: 해시 파일은 오래 캐시, HTML은 짧게
aws s3 sync ./out/_next/static s3://web-bucket/_next/static \\
  --cache-control "public,max-age=31536000,immutable"
aws s3 sync ./out s3://web-bucket --exclude "_next/static/*" \\
  --cache-control "public,max-age=60"

# 바뀐 HTML만 무효화
aws cloudfront create-invalidation --distribution-id E123ABC \\
  --paths "/index.html" "/blog/*"`,
      },
    ],
    points: [
      "CSS나 JS 파일 이름에 내용 기반의 해시값(app.a1b2c3.js)을 붙여 빌드하면 파일이 바뀔 때마다 이름이 달라지므로, 캐시를 1년으로 길게 잡으면서도 무효화 작업 없이 바로 새 파일이 적용됩니다.",
      "캐시 구분 기준(캐시 키)에 쓸데없는 쿠키나 쿼리 문자열을 포함하면 사람마다 다른 파일로 취급해 캐시 재사용률(히트율)이 떨어집니다. 꼭 필요한 것만 넣으세요.",
      "개인정보가 담긴 API 응답처럼 사람마다 다른 내용은 캐시 기능을 끄고, 대신 앞단에서 접속 속도와 보안(HTTPS·방화벽)만 돕도록 설정하세요.",
      "S3 원본은 OAC로 잠그고, CloudFront 앞에 웹 방화벽(AWS WAF)을 붙이면 악성 봇이나 DDoS 공격을 본사 서버까지 오기 전에 엣지에서 막아낼 수 있습니다.",
    ],
    qa: [
      { q: "웹사이트를 새로 배포했는데 사용자 화면에는 왜 계속 옛날 화면이 보이나요?", a: "HTML 파일(index.html)이 CloudFront나 브라우저에 너무 오래 캐시(저장)되어 있기 때문입니다. 보통 JS·CSS 파일은 이름에 해시값을 넣어 1년씩 오래 저장하고, 입구 역할을 하는 HTML 파일은 저장 시간을 아주 짧게(예: 60초) 두거나 저장하지 않게 설정합니다. 당장 급할 때는 해당 HTML 경로에 캐시 무효화(Invalidation)를 실행하면 바로 바뀝니다." },
      { q: "엣지에서 코드를 실행한다는 CloudFront Functions와 Lambda@Edge는 뭐가 다른가요?", a: "CloudFront Functions는 아주 가볍고 빠르게(0.001초 이하) 실행되는 작은 자바스크립트 코드로, 헤더를 조금 고치거나 모바일 접속자를 다른 주소로 넘기는(리다이렉트) 간단한 일에 쓰며 비용도 훨씬 쌉니다. 반면 Lambda@Edge는 실행 시간도 길고 외부 네트워크 호출도 할 수 있어, 이미지를 즉석에서 변환하거나 복잡한 인증 로직을 처리할 때 씁니다." },
    ],
    related: ["CDN", "S3", "캐시 계층"],
  },
};
