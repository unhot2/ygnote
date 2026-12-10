import type { Article } from "../types";

/** Infra 탭: 클라우드 (AWS) */
export const INFRA_AWS_ARTICLES: Record<string, Article> = {
  EC2: {
    summary: "EC2(Elastic Compute Cloud)는 AWS에서 빌려 쓰는 가상 서버다. 인스턴스 유형으로 CPU·메모리를 고르고, AMI로 OS 이미지를 정하고, EBS 디스크와 보안그룹을 붙여 띄운다. 필요할 때 늘리고 줄일 수 있고 쓴 만큼 비용을 낸다.",
    level: "기초",
    tags: ["AWS", "EC2", "클라우드"],
    updated: "2026-12-10",
    analogy: "컴퓨터를 사는 대신 렌터카처럼 빌리는 것이다. 차종(인스턴스 유형)을 고르고, 필요한 만큼 탄 뒤 반납한다. 오래 탈 거라면 장기 계약(Savings Plans)으로 싸게, 잠깐 남는 차(Spot)는 아주 싸게 빌릴 수 있다.",
    why: "직접 서버를 사면 구매·설치에 몇 주가 걸리고, 트래픽이 줄어도 비용은 그대로다. EC2는 몇 분 만에 서버를 띄우고, 오토스케일링으로 트래픽에 맞춰 대수를 조절할 수 있다. 컨테이너·서버리스가 늘었지만 그 아래에서 돌아가는 기본 단위를 이해하는 것이 중요하다.",
    flow: [
      { title: "AMI 선택", desc: "Amazon Linux 2023, Ubuntu 같은 OS 이미지를 고른다." },
      { title: "인스턴스 유형", desc: "t4g(버스트), m7g(범용), c7g(컴퓨팅), r7g(메모리) 등에서 고른다. g는 ARM Graviton." },
      { title: "네트워크·보안", desc: "VPC 서브넷, 보안그룹, IAM 역할(Instance Profile)을 지정한다." },
      { title: "스토리지", desc: "루트 볼륨과 데이터용 EBS(gp3)를 붙인다." },
      { title: "실행·확장", desc: "User Data로 초기 설정을 하고, Launch Template + Auto Scaling Group으로 대수를 관리한다." },
    ],
    flowNote: "서버에 SSH 키로 들어가기보다 Systems Manager Session Manager로 접속하면 22번 포트를 열 필요가 없고 접속 기록도 남는다.",
    concepts: [
      { term: "인스턴스 유형", desc: "CPU·메모리·네트워크 성능 조합. 예: m7g.large = 2 vCPU, 8GiB." },
      { term: "EBS", desc: "EC2에 붙이는 네트워크 블록 스토리지. 인스턴스를 꺼도 데이터가 남는다." },
      { term: "구매 옵션", desc: "온디맨드, Savings Plans/예약(장기 할인), Spot(최대 90% 할인, 회수될 수 있음)." },
      { term: "Auto Scaling Group", desc: "지표에 따라 인스턴스 수를 자동으로 늘리고 줄이며, 죽은 인스턴스를 교체한다." },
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
      "인스턴스는 언제든 사라질 수 있는 가축처럼 다룬다. 설정은 AMI·User Data·코드로 재현 가능하게 만든다.",
      "Graviton(ARM) 인스턴스는 같은 성능에 비용이 저렴한 경우가 많다. Java·Node는 대부분 그대로 동작한다.",
      "AWS 자격 증명은 서버에 키를 두지 말고 IAM 역할로 받는다.",
      "배치·테스트처럼 중단돼도 되는 작업은 Spot으로 비용을 크게 줄일 수 있다.",
    ],
    qa: [
      { q: "EC2, ECS, EKS, Lambda 중 무엇을 써야 하나요?", a: "서버를 세밀하게 제어해야 하면 EC2, 컨테이너를 간단히 운영하려면 ECS(Fargate), Kubernetes 생태계가 필요하면 EKS, 이벤트 단위 짧은 작업이면 Lambda가 맞다. 팀 규모와 운영 역량에 따라 관리 부담이 적은 쪽을 고른다." },
      { q: "인스턴스를 중지하면 비용이 안 나오나요?", a: "컴퓨팅 비용은 멈추지만 EBS 볼륨, 탄력적 IP(사용하지 않을 때), 스냅샷 비용은 계속 나온다. 필요 없는 리소스는 종료하고 정리해야 한다." },
    ],
    related: ["VPC와 보안그룹", "ALB", "수평 확장"],
  },

  "VPC와 보안그룹": {
    summary: "VPC는 AWS 안에 만드는 나만의 격리된 가상 네트워크다. 서브넷으로 나누고, 라우팅 테이블로 인터넷 게이트웨이(퍼블릭)나 NAT 게이트웨이(프라이빗)로 길을 정한다. 보안그룹은 인스턴스 단위 상태 기반 방화벽, 네트워크 ACL은 서브넷 단위 무상태 방화벽이다.",
    level: "중급",
    tags: ["AWS", "VPC", "네트워크", "보안"],
    updated: "2026-12-10",
    analogy: "VPC는 회사 건물이다. 로비(퍼블릭 서브넷)는 외부인이 드나들 수 있고, 사무실(프라이빗 서브넷)은 사원증이 있어야 들어간다. 보안그룹은 각 방의 출입 명단, NAT 게이트웨이는 사무실 직원이 외부로 나갈 때만 쓰는 뒷문이다.",
    why: "DB를 퍼블릭 서브넷에 두고 3306 포트를 0.0.0.0/0에 열면 몇 시간 안에 무차별 대입 공격을 받는다. VPC 설계로 외부에 노출할 것(로드밸런서)과 숨길 것(앱 서버, DB)을 나누고, 보안그룹으로 필요한 통신만 허용해야 한다.",
    flow: [
      { title: "VPC 생성", desc: "10.0.0.0/16 같은 사설 IP 대역을 정한다." },
      { title: "서브넷 분리", desc: "가용 영역(AZ)마다 퍼블릭·프라이빗(앱)·프라이빗(DB) 서브넷을 만든다." },
      { title: "라우팅", desc: "퍼블릭은 인터넷 게이트웨이로, 프라이빗은 NAT 게이트웨이로 0.0.0.0/0 경로를 둔다." },
      { title: "보안그룹", desc: "ALB는 443만 외부 허용, 앱은 ALB 보안그룹에서 오는 8080만, DB는 앱 보안그룹에서 오는 3306만 허용한다." },
      { title: "AWS 서비스 접근", desc: "S3·ECR 등은 VPC 엔드포인트로 NAT를 거치지 않고 사설 경로로 접근한다." },
    ],
    flowNote: "보안그룹은 IP 대신 다른 보안그룹을 출처로 지정할 수 있다. 인스턴스가 늘거나 IP가 바뀌어도 규칙을 고칠 필요가 없다.",
    concepts: [
      { term: "퍼블릭 서브넷", desc: "인터넷 게이트웨이로 가는 경로가 있는 서브넷. ALB, NAT, 배스천을 둔다." },
      { term: "프라이빗 서브넷", desc: "외부에서 직접 들어올 수 없는 서브넷. 앱 서버, DB를 둔다." },
      { term: "보안그룹", desc: "상태 기반(Stateful) 방화벽. 허용 규칙만 있고, 들어온 요청의 응답은 자동 허용된다." },
      { term: "NACL", desc: "서브넷 단위 무상태(Stateless) 방화벽. 허용·거부 규칙과 번호 순서가 있다." },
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
      "외부에 노출하는 것은 로드밸런서뿐이고, 앱·DB는 프라이빗 서브넷에 둔다.",
      "보안그룹은 최소 권한으로, 가능하면 IP 대신 다른 보안그룹을 출처로 지정한다.",
      "고가용성을 위해 서브넷을 2개 이상의 AZ에 나눠 만든다.",
      "NAT 게이트웨이는 시간·데이터 처리 비용이 크다. S3·ECR 트래픽은 VPC 엔드포인트로 돌린다.",
    ],
    qa: [
      { q: "보안그룹과 NACL의 차이는?", a: "보안그룹은 인스턴스(ENI)에 붙는 상태 기반 방화벽으로 허용 규칙만 있고 응답 트래픽은 자동 허용된다. NACL은 서브넷 경계의 무상태 방화벽으로 거부 규칙을 쓸 수 있지만 응답용 임시 포트까지 직접 열어야 한다. 대부분 보안그룹으로 충분하고 NACL은 특정 IP 차단 같은 보조 용도로 쓴다." },
      { q: "프라이빗 서브넷의 서버에는 어떻게 접속하나요?", a: "예전에는 퍼블릭 서브넷에 배스천 호스트를 두었지만, 요즘은 SSM Session Manager나 EC2 Instance Connect Endpoint로 포트를 열지 않고 접속하는 방식을 권장한다." },
    ],
    related: ["EC2", "IP와 포트", "프록시와 리버스 프록시(Nginx)"],
  },

  S3: {
    summary: "S3(Simple Storage Service)는 파일을 객체로 저장하는 무제한 용량의 스토리지다. 버킷 안에 키(경로)로 객체를 저장하며, 99.999999999%(11 nines)의 내구성을 제공한다. 이미지·업로드 파일·로그·백업·정적 웹사이트 저장에 쓴다.",
    level: "기초",
    tags: ["AWS", "S3", "스토리지"],
    updated: "2026-12-10",
    analogy: "끝없이 큰 물품 보관 창고다. 물건마다 고유 보관 번호(키)를 붙여 넣고, 번호로 찾는다. 자주 꺼내는 물건은 입구 근처(Standard), 거의 안 꺼내는 물건은 싼 지하 창고(Glacier)에 둔다.",
    why: "업로드 파일을 서버 로컬 디스크에 저장하면 서버를 늘리거나 교체할 때 파일이 흩어지거나 사라진다. S3에 두면 모든 서버가 같은 파일에 접근하고, 디스크 용량·백업·복제를 신경 쓰지 않아도 된다.",
    flow: [
      { title: "버킷 생성", desc: "리전과 전역 고유 이름으로 버킷을 만든다. 퍼블릭 액세스 차단이 기본이다." },
      { title: "업로드", desc: "서버가 직접 올리거나, Presigned URL을 발급해 브라우저가 S3로 바로 올린다." },
      { title: "접근 제어", desc: "IAM 정책과 버킷 정책으로 누가 어떤 키에 접근할지 정한다." },
      { title: "배포", desc: "공개 콘텐츠는 CloudFront를 앞에 두고 OAC로만 S3에 접근하게 한다." },
      { title: "수명 주기", desc: "Lifecycle 규칙으로 오래된 객체를 저렴한 클래스로 옮기거나 삭제한다." },
    ],
    flowNote: "Presigned URL 업로드를 쓰면 대용량 파일이 애플리케이션 서버를 거치지 않아 서버 부하와 네트워크 비용이 크게 줄어든다.",
    concepts: [
      { term: "버킷 / 키", desc: "버킷은 최상위 컨테이너, 키는 객체의 전체 경로(uploads/2026/a.png)." },
      { term: "스토리지 클래스", desc: "Standard, Intelligent-Tiering, Standard-IA, Glacier 등 접근 빈도별 요금제." },
      { term: "Presigned URL", desc: "일정 시간 동안만 유효한 서명된 URL. 비공개 객체를 임시로 업로드·다운로드하게 한다." },
      { term: "버전 관리", desc: "같은 키에 덮어써도 이전 버전을 보관해 실수로 지운 파일을 복구할 수 있다." },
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
      "업로드 파일은 서버 디스크가 아니라 S3에 둔다. 수평 확장의 전제 조건이다.",
      "버킷은 비공개로 두고, 공개가 필요하면 CloudFront + OAC나 Presigned URL을 쓴다.",
      "대용량 업로드는 Presigned URL로 클라이언트가 S3에 직접 올리게 한다.",
      "Lifecycle 규칙과 Intelligent-Tiering으로 저장 비용을 줄인다.",
    ],
    qa: [
      { q: "S3는 파일 시스템인가요?", a: "아니다. 폴더처럼 보이는 것은 키의 접두사일 뿐이고, 파일 일부만 수정하거나 append할 수 없다. 객체 전체를 다시 써야 한다. 파일 시스템이 필요하면 EFS를 쓴다." },
      { q: "S3 데이터 일관성은 어떤가요?", a: "2020년부터 모든 PUT, DELETE 이후 읽기에 대해 강한 일관성을 제공한다. 쓰자마자 바로 읽어도 최신 데이터가 보인다." },
    ],
    related: ["CloudFront", "IAM", "CDN"],
  },

  RDS: {
    summary: "RDS(Relational Database Service)는 MySQL, PostgreSQL 같은 관계형 DB를 AWS가 대신 운영해 주는 관리형 서비스다. 설치·패치·백업·장애 조치를 자동화해 준다. Multi-AZ로 고가용성을, 읽기 복제본으로 읽기 확장을 구성한다. Aurora는 AWS가 만든 고성능 호환 엔진이다.",
    level: "중급",
    tags: ["AWS", "RDS", "데이터베이스"],
    updated: "2026-12-10",
    analogy: "DB 전담 관리인을 고용하는 것이다. 정기 점검(패치), 매일 금고 복사(백업), 정전 시 예비 발전기 전환(Multi-AZ 장애 조치)을 관리인이 해 준다. 대신 금고 내부 구조(OS)는 직접 손댈 수 없다.",
    why: "EC2에 MySQL을 직접 설치하면 백업 스크립트, 복제 구성, 장애 시 수동 전환, 보안 패치를 모두 팀이 책임져야 한다. 새벽 장애에 DBA 없이 대응하기 어렵다. RDS는 이 운영 부담을 크게 줄여 개발에 집중하게 해 준다.",
    flow: [
      { title: "인스턴스 생성", desc: "엔진(MySQL 8.4, PostgreSQL 17 등), 인스턴스 크기, 스토리지(gp3)를 정한다." },
      { title: "네트워크", desc: "프라이빗 DB 서브넷 그룹에 두고, 앱 보안그룹에서만 접근을 허용한다." },
      { title: "Multi-AZ", desc: "다른 AZ에 동기 복제 대기 인스턴스를 두어, 장애 시 1~2분 내 자동 전환한다." },
      { title: "읽기 복제본", desc: "비동기 복제본을 만들어 조회 트래픽을 분산한다." },
      { title: "백업·복구", desc: "자동 백업과 PITR(특정 시점 복구)로 최대 35일 이내 시점으로 복원한다." },
    ],
    flowNote: "Multi-AZ 대기 인스턴스는 읽기를 받지 않는다(Multi-AZ DB Cluster 제외). 가용성용과 읽기 확장용은 목적이 다르다.",
    concepts: [
      { term: "Multi-AZ", desc: "다른 가용 영역에 동기 복제 대기 DB를 두는 고가용성 구성." },
      { term: "Read Replica", desc: "비동기 복제 읽기 전용 DB. 복제 지연이 있을 수 있다." },
      { term: "Parameter Group", desc: "my.cnf 같은 DB 엔진 설정 묶음." },
      { term: "RDS Proxy", desc: "커넥션 풀을 대신 관리해 Lambda처럼 연결이 많은 환경에서 DB를 보호하는 프록시." },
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
      "RDS는 프라이빗 서브넷에 두고 퍼블릭 접근을 끈다.",
      "운영 DB는 Multi-AZ로 구성하고, 자동 백업 보존 기간을 충분히 둔다.",
      "읽기 복제본은 복제 지연이 있으므로 방금 쓴 데이터를 바로 읽어야 하는 곳은 Primary를 쓴다.",
      "DB 비밀번호는 Secrets Manager로 관리하고 자동 교체를 켠다.",
    ],
    qa: [
      { q: "RDS MySQL과 Aurora MySQL은 무엇이 다른가요?", a: "Aurora는 스토리지를 3개 AZ에 6벌로 분산 저장하는 자체 스토리지 계층을 써서 장애 조치가 빠르고, 복제본을 최대 15개까지 지연이 적게 만들 수 있다. 대신 비용이 더 높다. 소규모는 RDS, 고가용성·읽기 확장 요구가 크면 Aurora를 고려한다." },
      { q: "장애 조치 시 애플리케이션에서 주의할 점은?", a: "엔드포인트 DNS가 새 Primary로 바뀌므로 JVM DNS 캐시 TTL을 짧게 하고, 커넥션 풀이 끊긴 연결을 빨리 버리도록 설정한다. AWS JDBC Driver를 쓰면 장애 조치를 더 빠르게 감지한다." },
    ],
    related: ["읽기 복제와 샤딩", "VPC와 보안그룹", "트랜잭션과 격리 수준"],
  },

  IAM: {
    summary: "IAM(Identity and Access Management)은 AWS에서 누가(사용자, 역할) 어떤 리소스에 무엇을(Action) 할 수 있는지 정하는 권한 관리 서비스다. 정책(Policy)은 JSON으로 허용·거부를 적고, 사람은 SSO로, 서버·서비스는 역할(Role)로 임시 자격 증명을 받는 것이 원칙이다.",
    level: "중급",
    tags: ["AWS", "IAM", "보안", "권한"],
    updated: "2026-12-10",
    analogy: "회사 출입 카드 시스템이다. 직원(사용자)이나 직무(역할)마다 들어갈 수 있는 층과 방(리소스), 할 수 있는 일(Action)이 카드에 등록된다. 외부 기사(EC2, Lambda)에게는 오늘 하루만 쓰는 임시 출입증(역할)을 준다.",
    why: "Access Key를 소스 코드나 서버에 넣어 두었다가 GitHub에 유출되면 몇 분 안에 채굴용 인스턴스가 수백 대 생긴다. 모든 권한(AdministratorAccess)을 주면 실수 한 번으로 운영 DB가 삭제된다. 최소 권한 원칙과 임시 자격 증명이 클라우드 보안의 기본이다.",
    flow: [
      { title: "주체 정의", desc: "사람은 IAM Identity Center(SSO), 워크로드는 IAM Role로 신원을 만든다." },
      { title: "정책 작성", desc: "Effect, Action, Resource, Condition으로 권한을 JSON에 적는다." },
      { title: "연결", desc: "역할에 정책을 붙이고, EC2·ECS·Lambda에 역할을 지정한다." },
      { title: "임시 자격 증명", desc: "STS가 만료 시간이 있는 키를 발급하고 SDK가 자동으로 갱신한다." },
      { title: "평가", desc: "명시적 Deny > 명시적 Allow > 기본 Deny 순으로 요청을 판단한다." },
    ],
    flowNote: "GitHub Actions에서 AWS에 배포할 때도 Access Key를 시크릿에 저장하지 말고 OIDC 페더레이션으로 역할을 맡게(AssumeRole) 하는 것이 권장 방식이다.",
    concepts: [
      { term: "Policy", desc: "권한을 정의하는 JSON 문서. 관리형 정책과 인라인 정책이 있다." },
      { term: "Role", desc: "누군가 잠시 맡을 수 있는 권한 묶음. 장기 키가 없다." },
      { term: "최소 권한", desc: "업무에 꼭 필요한 Action과 Resource만 허용하는 원칙." },
      { term: "Trust Policy", desc: "누가 이 역할을 맡을 수 있는지 정하는 역할 측 정책." },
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
      "루트 계정은 MFA를 걸고 일상 업무에 쓰지 않는다.",
      "서버·CI에는 장기 Access Key 대신 역할과 OIDC로 임시 자격 증명을 준다.",
      "Resource에 *를 쓰기보다 버킷·경로·ARN 단위로 좁힌다.",
      "IAM Access Analyzer와 마지막 사용 정보를 보고 쓰지 않는 권한을 주기적으로 걷어낸다.",
    ],
    qa: [
      { q: "Access Key가 유출되면 어떻게 하나요?", a: "즉시 키를 비활성화·삭제하고, CloudTrail로 그 키로 수행된 작업을 조사한다. 생성된 리소스를 정리하고 AWS Support에 알린다. 이후 키 대신 역할 기반으로 바꾸고 git-secrets 같은 도구로 커밋 전에 검사한다." },
      { q: "Deny 정책은 언제 쓰나요?", a: "넓은 권한을 주면서 특정 위험 작업만 막을 때 쓴다. 예를 들어 운영 계정에서 특정 리전 외 사용 금지, MFA 없는 삭제 금지 같은 가드레일을 SCP나 정책의 명시적 Deny로 건다. 명시적 Deny는 어떤 Allow보다 우선한다." },
    ],
    related: ["S3", "EC2", "GitHub Actions"],
  },

  ALB: {
    summary: "ALB(Application Load Balancer)는 HTTP/HTTPS 요청을 경로·호스트·헤더 기준으로 여러 대상에 분배하는 L7 로드밸런서다. TLS 종료, 헬스체크, 타깃 그룹, WebSocket·gRPC를 지원하며 EC2, ECS, Lambda, IP를 대상으로 쓸 수 있다.",
    level: "중급",
    tags: ["AWS", "ALB", "로드밸런서"],
    updated: "2026-12-10",
    analogy: "큰 병원의 안내 데스크다. 환자의 증상(URL 경로)을 보고 내과·외과 창구(타깃 그룹)로 안내하고, 쉬고 있는 의사(헬스체크 실패)에게는 보내지 않는다.",
    why: "서버를 여러 대 두면 사용자가 어느 서버로 가야 할지 정해 줄 입구가 필요하다. 서버 한 대가 죽었을 때 자동으로 빼 주고, HTTPS 인증서를 한곳에서 관리하고, /api와 /admin을 다른 서비스로 보내는 일을 ALB가 맡는다.",
    flow: [
      { title: "리스너", desc: "443 리스너가 ACM 인증서로 TLS를 종료한다. 80은 443으로 리다이렉트한다." },
      { title: "규칙 평가", desc: "호스트(api.example.com), 경로(/api/*), 헤더 조건을 우선순위대로 평가한다." },
      { title: "타깃 그룹", desc: "조건에 맞는 타깃 그룹으로 요청을 보낸다." },
      { title: "분배", desc: "라운드로빈 또는 최소 미처리 요청 알고리즘으로 건강한 대상 중 하나를 고른다." },
      { title: "헬스체크", desc: "주기적으로 /actuator/health를 호출해 실패한 대상을 제외한다." },
    ],
    flowNote: "배포 시 대상이 빠질 때는 등록 해제 지연(deregistration delay) 동안 진행 중인 요청을 마무리한다. 애플리케이션도 graceful shutdown을 켜야 요청이 끊기지 않는다.",
    concepts: [
      { term: "리스너", desc: "포트·프로토콜과 라우팅 규칙의 묶음." },
      { term: "타깃 그룹", desc: "요청을 받을 대상 묶음과 헬스체크 설정." },
      { term: "ALB vs NLB", desc: "ALB는 L7(HTTP) 라우팅, NLB는 L4(TCP/UDP) 초저지연·고정 IP." },
      { term: "X-Forwarded-For", desc: "ALB가 원래 클라이언트 IP를 담아 전달하는 헤더." },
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
      "HTTPS는 ALB에서 종료하고 인증서는 ACM으로 자동 갱신한다.",
      "헬스체크 경로는 가볍지만 핵심 의존성 상태를 반영하게 만든다.",
      "애플리케이션은 X-Forwarded-For로 실제 클라이언트 IP를 얻는다.",
      "graceful shutdown과 등록 해제 지연을 맞춰야 배포 중 502가 나지 않는다.",
    ],
    qa: [
      { q: "배포할 때 502가 잠깐씩 나요.", a: "대상이 빠지기 전에 애플리케이션이 먼저 종료되거나, 앱의 keep-alive 타임아웃이 ALB 유휴 타임아웃(기본 60초)보다 짧아 ALB가 끊긴 연결을 재사용하는 경우가 흔하다. graceful shutdown을 켜고, 앱 keep-alive를 ALB 유휴 타임아웃보다 길게 둔다." },
      { q: "sticky session은 써야 하나요?", a: "가능하면 쓰지 않는다. 특정 서버에 부하가 몰리고 그 서버가 죽으면 세션이 사라진다. 세션은 Redis로 옮기고, WebSocket처럼 연결 유지가 필요한 경우에만 제한적으로 쓴다." },
    ],
    related: ["로드밸런싱", "VPC와 보안그룹", "배포 전략"],
  },

  Lambda: {
    summary: "Lambda는 서버를 관리하지 않고 함수 단위 코드를 이벤트가 올 때만 실행하는 서버리스 컴퓨팅 서비스다. API 요청, S3 업로드, SQS 메시지, 스케줄 같은 이벤트로 실행되며, 실행 시간(ms)과 메모리만큼만 비용을 낸다. 최대 실행 시간은 15분이다.",
    level: "중급",
    tags: ["AWS", "Lambda", "서버리스"],
    updated: "2026-12-10",
    analogy: "필요할 때만 부르는 호출형 대리기사다. 차(서버)를 소유하지 않고, 부를 때만 와서 운전하고 그 시간만큼 돈을 낸다. 다만 처음 부르면 도착까지 시간이 좀 걸린다(콜드 스타트).",
    why: "이미지 업로드 시 썸네일 생성, 매일 새벽 리포트 메일, 웹훅 수신처럼 가끔 실행되는 작업을 위해 서버를 24시간 켜 두면 대부분의 시간 동안 비용이 낭비된다. Lambda는 실행될 때만 과금되고, 트래픽이 몰리면 자동으로 동시에 수천 개가 실행된다.",
    flow: [
      { title: "이벤트 발생", desc: "S3 업로드, API Gateway 요청, SQS 메시지, EventBridge 스케줄 등이 발생한다." },
      { title: "실행 환경 준비", desc: "따뜻한 환경이 없으면 새로 만들고 코드를 로드한다(콜드 스타트)." },
      { title: "핸들러 실행", desc: "이벤트를 인자로 핸들러 함수를 호출한다." },
      { title: "재사용", desc: "실행 환경은 잠시 유지되어 다음 요청에 재사용된다(웜 스타트)." },
      { title: "확장", desc: "동시 요청만큼 실행 환경을 늘린다. 계정·함수별 동시성 한도가 있다." },
    ],
    flowNote: "Java는 콜드 스타트가 길어 SnapStart(초기화된 스냅샷에서 시작)를 켜면 크게 줄일 수 있다. 핸들러 밖에서 SDK 클라이언트를 만들어 두면 웜 실행 때 재사용된다.",
    concepts: [
      { term: "콜드 스타트", desc: "새 실행 환경을 만들고 초기화하는 지연. 런타임과 패키지 크기에 영향을 받는다." },
      { term: "동시성", desc: "동시에 실행 중인 환경 수. Reserved·Provisioned Concurrency로 제어한다." },
      { term: "이벤트 소스 매핑", desc: "SQS, Kinesis, Kafka 같은 스트림을 Lambda가 폴링해 배치로 전달하는 설정." },
      { term: "SnapStart", desc: "초기화 완료 상태를 스냅샷으로 저장해 Java 콜드 스타트를 줄이는 기능." },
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
      "가끔 실행되거나 트래픽 변동이 큰 이벤트 처리에 적합하다.",
      "15분 제한, 콜드 스타트, 동시성 한도를 설계 단계에서 고려한다.",
      "DB에 직접 붙으면 동시 실행 수만큼 커넥션이 생기므로 RDS Proxy를 앞에 둔다.",
      "같은 버킷에 결과를 쓰는 S3 트리거는 무한 루프에 빠지지 않게 접두사로 걸러낸다.",
    ],
    qa: [
      { q: "Spring Boot API를 Lambda로 돌려도 되나요?", a: "가능하지만 콜드 스타트와 메모리 사용이 크다. SnapStart나 GraalVM 네이티브 이미지로 줄일 수 있다. 꾸준한 트래픽의 API라면 ECS Fargate가 비용과 예측성 면에서 더 나은 경우가 많다." },
      { q: "Lambda가 실패하면 재시도되나요?", a: "비동기 호출(S3, EventBridge)은 기본 2번 재시도하고 실패하면 DLQ나 실패 대상으로 보낼 수 있다. SQS 이벤트 소스는 가시성 타임아웃 후 다시 전달된다. 따라서 핸들러는 멱등하게 작성해야 한다." },
    ],
    related: ["S3", "IAM", "멱등성"],
  },

  CloudFront: {
    summary: "CloudFront는 AWS의 CDN으로, 전 세계 엣지 로케이션에 콘텐츠를 캐시해 사용자와 가까운 곳에서 응답한다. 원본(Origin)으로 S3, ALB, 임의의 HTTP 서버를 둘 수 있고, 캐시 정책·OAC·WAF·엣지 함수로 성능과 보안을 함께 챙긴다.",
    level: "중급",
    tags: ["AWS", "CloudFront", "CDN"],
    updated: "2026-12-10",
    analogy: "본사 창고(원본)의 인기 상품을 동네 편의점(엣지)마다 미리 진열해 두는 것이다. 손님은 가까운 편의점에서 바로 사고, 편의점에 없을 때만 본사에서 가져온다.",
    why: "서울 리전 서버에서 미국 사용자에게 이미지를 보내면 왕복 지연만 150ms가 넘는다. 정적 파일까지 원본 서버가 모두 처리하면 서버 비용과 트래픽 비용도 커진다. CloudFront를 앞에 두면 지연이 줄고, 원본 부하와 데이터 전송 비용도 내려간다.",
    flow: [
      { title: "DNS", desc: "사용자가 cdn.example.com을 조회하면 가장 가까운 엣지 IP를 받는다." },
      { title: "캐시 확인", desc: "엣지가 캐시 키(경로, 필요한 쿼리·헤더)로 캐시를 찾는다." },
      { title: "히트", desc: "있으면 엣지에서 바로 응답한다." },
      { title: "미스", desc: "없으면 리전 엣지 캐시 → 원본 순으로 가져와 TTL 동안 저장한다." },
      { title: "무효화", desc: "배포 후 바뀐 파일은 invalidation으로 지우거나, 파일명에 해시를 넣어 새 URL로 바꾼다." },
    ],
    flowNote: "S3 원본은 OAC(Origin Access Control)를 설정해 CloudFront를 통해서만 읽게 하고, 버킷은 비공개로 유지한다.",
    concepts: [
      { term: "Origin", desc: "원본 콘텐츠를 가진 서버. S3, ALB, 외부 도메인 등." },
      { term: "Cache Policy", desc: "캐시 키에 포함할 쿼리·헤더·쿠키와 TTL을 정하는 정책." },
      { term: "OAC", desc: "CloudFront만 S3 버킷에 접근하도록 서명 요청을 보내는 기능." },
      { term: "Invalidation", desc: "엣지 캐시를 강제로 지우는 요청. 경로 수에 따라 비용이 든다." },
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
      "파일명에 콘텐츠 해시를 넣으면 무효화 없이 오래 캐시할 수 있다.",
      "캐시 키에 불필요한 쿼리·쿠키를 넣으면 히트율이 떨어진다. 꼭 필요한 것만 포함한다.",
      "API처럼 사용자별 응답은 캐시를 끄고, 원본 보호와 TLS 종료 용도로만 쓴다.",
      "S3 원본은 OAC로 잠그고, WAF를 붙여 봇과 공격 트래픽을 엣지에서 막는다.",
    ],
    qa: [
      { q: "배포했는데 사용자에게 예전 화면이 보여요.", a: "HTML이 엣지나 브라우저에 오래 캐시된 경우다. HTML은 짧은 TTL이나 no-cache로 두고, JS·CSS는 해시 파일명으로 오래 캐시하는 전략으로 바꾼다. 급하면 해당 경로를 invalidation한다." },
      { q: "CloudFront Functions와 Lambda@Edge의 차이는?", a: "CloudFront Functions는 아주 가볍고 빠른 JS로 헤더 조작·리다이렉트·URL 재작성에 쓴다. Lambda@Edge는 실행 시간과 기능이 넓어 원본 요청·응답 단계에서 외부 호출이나 복잡한 로직이 필요할 때 쓴다." },
    ],
    related: ["CDN", "S3", "캐시 계층"],
  },
};
