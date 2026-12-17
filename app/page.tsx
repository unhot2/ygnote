import Image from "next/image";
import Link from "next/link";

interface ProjectItem {
  href: string;
  title: string;
  emoji: string;
  description: string;
  mobileImage: string;
  mobileRotateClass: string;
  tapeClass: string;
  desktopPosStyle: React.CSSProperties;
}

const PROJECTS: ProjectItem[] = [
  {
    href: "/japan",
    title: "고레와스폰사데스",
    emoji: "♨️",
    description: "후쿠오카·유후인 일정 · 지도 · 회화",
    mobileImage: "/images/polaroid-japan.jpg",
    mobileRotateClass: "-rotate-1",
    tapeClass: "bg-amber-200/80 -rotate-2",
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
    mobileImage: "/images/polaroid-division.jpg",
    mobileRotateClass: "rotate-1",
    tapeClass: "bg-orange-200/80 rotate-2",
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
    mobileImage: "/images/polaroid-dev.jpg",
    mobileRotateClass: "-rotate-1",
    tapeClass: "bg-sky-200/80 rotate-1",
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
    mobileImage: "/images/polaroid-gift.jpg",
    mobileRotateClass: "rotate-1",
    tapeClass: "bg-rose-200/80 -rotate-2",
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

      {/* 모바일(md 미만): 노트 페이지 위에 세로로 붙은 폴라로이드 사진 4장 */}
      <div
        className="flex w-full max-w-sm flex-col gap-7 rounded-2xl border border-[#cfc0ab] bg-[#fcfaf5] px-6 py-8 shadow-[0_18px_40px_-14px_rgba(43,33,24,0.35)] md:hidden"
        style={{
          backgroundImage: "radial-gradient(#dfd6c7 0.9px, transparent 0.9px)",
          backgroundSize: "18px 18px",
        }}
      >
        {PROJECTS.map((project) => (
          <Link
            key={project.href}
            href={project.href}
            className={`relative block rounded-[3px] bg-white p-3 pb-4 shadow-[0_10px_24px_-6px_rgba(43,33,24,0.28)] transition-transform active:scale-[0.98] ${project.mobileRotateClass}`}
          >
            {/* 상단 마스킹 테이프 */}
            <span
              aria-hidden
              className={`absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 shadow-xs ${project.tapeClass}`}
            />
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[2px] bg-[#efe9df]">
              <Image
                src={project.mobileImage}
                alt={project.title}
                fill
                sizes="(max-width: 640px) 85vw, 340px"
                className="object-cover"
              />
            </div>
            <div className="mt-3 px-0.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold tracking-tight text-[#25211d]">
                  {project.title}
                </span>
                <span aria-hidden className="text-base">
                  {project.emoji}
                </span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#6b6156]">{project.description}</p>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
