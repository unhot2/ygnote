import Image from "next/image";
import Link from "next/link";

interface ProjectItem {
  href: string;
  title: string;
  emoji: string;
  description: string;
  accentClass: string;
  desktopPosStyle: React.CSSProperties;
}

const PROJECTS: ProjectItem[] = [
  {
    href: "/japan",
    title: "고레와스폰사데스",
    emoji: "♨️",
    description: "후쿠오카·유후인 일정 · 지도 · 회화",
    accentClass: "bg-zinc-900 text-white",
    desktopPosStyle: {
      left: "23.8%",
      top: "15.8%",
      width: "19.2%",
      height: "33.2%",
      transform: "rotate(-4deg)",
    },
  },
  {
    href: "/division",
    title: "디비전 시뮬레이터",
    emoji: "🟧",
    description: "장비·무기·전문화 스탯 시뮬레이션",
    accentClass: "bg-orange-600 text-white",
    desktopPosStyle: {
      left: "28.2%",
      top: "51.5%",
      width: "19%",
      height: "32.5%",
      transform: "rotate(3deg)",
    },
  },
  {
    href: "/dev",
    title: "개발자 노트",
    emoji: "📘",
    description: "Java · React · Infra · CS · AI 정리",
    accentClass: "bg-slate-900 text-white",
    desktopPosStyle: {
      left: "53.6%",
      top: "15.5%",
      width: "19.2%",
      height: "32.5%",
      transform: "rotate(-2.5deg)",
    },
  },
  {
    href: "/gift",
    title: "기프트그라운드",
    emoji: "🎁",
    description: "마감임박·신규 경품 이벤트 모음",
    accentClass: "bg-[#ff5b4e] text-white",
    desktopPosStyle: {
      left: "57.2%",
      top: "51.2%",
      width: "19.2%",
      height: "32.8%",
      transform: "rotate(4deg)",
    },
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-[#d7c3a8] px-4 py-6 sm:px-6 md:py-8">
      {/* 상단 타이틀 바 */}
      <div className="mb-4 flex w-full max-w-6xl items-center justify-between px-1">
        <div className="flex items-baseline gap-3">
          <h1 className="text-2xl font-extrabold tracking-tight text-[#2b2118] sm:text-3xl">
            YGNOTE
          </h1>
          <span className="hidden text-sm font-medium text-[#5c4a38] sm:inline">
            폴라로이드 사진을 클릭해 노트로 이동하세요
          </span>
        </div>
        <span className="rounded-full bg-[#2b2118]/10 px-3 py-1 text-xs font-semibold text-[#3f3124]">
          4 Projects
        </span>
      </div>

      {/* 데스크톱(md 이상): 고해상도 일러스트 + 폴라로이드 인터랙티브 오버레이 */}
      <div className="relative hidden w-full max-w-6xl overflow-hidden rounded-2xl shadow-[0_24px_60px_-15px_rgba(43,33,24,0.45)] md:block aspect-video">
        <Image
          src="/images/ygnote-home-book.jpg"
          alt="YGNOTE 펼쳐진 노트와 프로젝트 폴라로이드"
          fill
          sizes="(max-width: 1152px) 100vw, 1152px"
          className="object-cover select-none"
          priority
        />

        {PROJECTS.map((project) => (
          <Link
            key={project.href}
            href={project.href}
            style={project.desktopPosStyle}
            className="group absolute flex flex-col justify-end rounded-[2px] transition-all duration-200 hover:z-20 hover:scale-[1.04] hover:shadow-[0_14px_28px_rgba(0,0,0,0.28)] hover:ring-2 hover:ring-amber-400/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500"
          >
            {/* 폴라로이드 하단 흰 여백 캡션 영역 */}
            <div className="mx-[4%] mb-[4%] rounded-[2px] bg-white/95 px-2.5 py-1.5 backdrop-blur-[1px] transition-colors group-hover:bg-white">
              <div className="flex items-center justify-between gap-1">
                <span className="truncate text-[13px] font-bold tracking-tight text-[#25211d] lg:text-sm">
                  {project.title}
                </span>
                <span aria-hidden className="shrink-0 text-sm">
                  {project.emoji}
                </span>
              </div>
              <p className="mt-0.5 truncate text-[11px] font-medium text-[#6b6156] lg:text-xs">
                {project.description}
              </p>
            </div>
          </Link>
        ))}
      </div>

      {/* 모바일(md 미만): 상단 일러스트 배너 + 폴라로이드 스타일 카드 리스트 */}
      <div className="flex w-full max-w-md flex-col gap-4 md:hidden">
        <div className="relative aspect-video w-full overflow-hidden rounded-xl shadow-md">
          <Image
            src="/images/ygnote-home-book.jpg"
            alt="YGNOTE 펼쳐진 노트와 프로젝트 폴라로이드"
            fill
            sizes="100vw"
            className="object-cover"
            priority
          />
        </div>

        <div className="grid grid-cols-1 gap-3">
          {PROJECTS.map((project) => (
            <Link
              key={project.href}
              href={project.href}
              className="flex items-center justify-between gap-3 rounded-xl border border-[#e3d9ca] bg-[#fcfaf5] p-4 shadow-sm transition-transform active:scale-[0.99]"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-base font-bold text-[#25211d]">{project.title}</span>
                  <span aria-hidden>{project.emoji}</span>
                </div>
                <p className="mt-1 truncate text-xs text-[#6b6156]">{project.description}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${project.accentClass}`}
              >
                열기
              </span>
            </Link>
          ))}
        </div>
      </div>
    </main>
  );
}
