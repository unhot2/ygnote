"use client";

import Link from "next/link";
import { useState } from "react";
import {
  APPLY_STEPS,
  ELIGIBILITY_GROUPS,
  HOUSING_OVERVIEW,
  IMPORTANT_NOTICES,
  PORTAL_LINKS,
  PREPARATION_CHECKLIST,
  SEOUL_GYEONGGI_LISTINGS,
  type RegionalListing,
} from "@/data/housing";

type HousingTabId = "overview" | "prepare" | "apply" | "listings";

const TABS: { id: HousingTabId; label: string; icon: string }[] = [
  { id: "overview", label: "기본 · 자격", icon: "📋" },
  { id: "prepare", label: "준비 · 주의사항", icon: "🎒" },
  { id: "apply", label: "신청 방법", icon: "📝" },
  { id: "listings", label: "서울·경기 매물", icon: "🏙️" },
];

const STATUS_BADGE_CLASS: Record<RegionalListing["status"], string> = {
  접수예정: "bg-blue-100 text-blue-800",
  진행중: "bg-emerald-100 text-emerald-800",
  심사중: "bg-amber-100 text-amber-800",
  정기마감: "bg-gray-100 text-gray-600",
};

export function HousingPageClient() {
  const [activeTab, setActiveTab] = useState<HousingTabId>("overview");
  const [regionFilter, setRegionFilter] = useState<"전체" | "서울" | "경기">("전체");

  const filteredListings = SEOUL_GYEONGGI_LISTINGS.filter(
    (item) => regionFilter === "전체" || item.region === regionFilter,
  );

  return (
    <main className="flex min-h-screen flex-col bg-gray-50 text-gray-900">
      <header className="flex items-center justify-between gap-4 border-b border-gray-200 bg-white p-4">
        <div className="flex items-center gap-2">
          <h1 className="whitespace-nowrap text-lg font-bold">
            행복주택 가이드 <span aria-hidden>🏠</span>
          </h1>
          <span className="hidden rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 sm:inline">
            2026년 12월 기준
          </span>
        </div>
        <Link
          href="/"
          className="rounded-full border border-gray-200 px-3.5 py-1.5 text-sm font-medium text-gray-700 transition-colors hover:bg-gray-100"
        >
          ← 홈
        </Link>
      </header>

      <nav role="tablist" className="sticky top-0 z-10 flex border-b border-gray-200 bg-white md:gap-1 md:px-4">
        {TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`-mb-px flex flex-1 flex-col items-center justify-center gap-0.5 whitespace-nowrap border-b-2 px-1 py-2 text-xs font-medium transition-colors md:flex-none md:flex-row md:gap-1.5 md:px-4 md:py-3 md:text-sm ${
                isActive
                  ? "border-emerald-700 text-emerald-800"
                  : "border-transparent text-gray-500 hover:text-gray-800"
              }`}
            >
              <span aria-hidden>{tab.icon}</span>
              {tab.label}
            </button>
          );
        })}
      </nav>

      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-5 p-4 sm:p-6">
        {activeTab === "overview" ? (
          <>
            <section className="rounded-xl border border-emerald-200 bg-white p-5">
              <h2 className="text-base font-bold text-gray-900">행복주택이란?</h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-700">{HOUSING_OVERVIEW.summary}</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {HOUSING_OVERVIEW.keyPoints.map((point) => (
                  <div key={point.label} className="rounded-lg bg-emerald-50/70 p-3">
                    <p className="text-xs font-medium text-emerald-800">{point.label}</p>
                    <p className="mt-1 text-sm font-bold text-gray-900">{point.value}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="grid gap-4 md:grid-cols-3">
              {ELIGIBILITY_GROUPS.map((group) => (
                <div
                  key={group.id}
                  className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5"
                >
                  <div>
                    <h3 className="text-base font-bold text-gray-900">{group.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-600">{group.target}</p>

                    <dl className="mt-4 space-y-2.5 border-t border-gray-100 pt-3 text-xs">
                      <div>
                        <dt className="font-semibold text-gray-500">소득 기준</dt>
                        <dd className="mt-0.5 leading-relaxed text-gray-800">{group.incomeLimit}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-gray-500">자산 기준</dt>
                        <dd className="mt-0.5 leading-relaxed text-gray-800">{group.assetLimit}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-gray-500">최장 거주 기간</dt>
                        <dd className="mt-0.5 font-semibold text-emerald-700">{group.maxStay}</dd>
                      </div>
                    </dl>
                  </div>

                  <ul className="mt-4 space-y-1.5 border-t border-gray-100 pt-3 text-xs text-gray-600">
                    {group.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-1.5">
                        <span className="text-emerald-600">•</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          </>
        ) : null}

        {activeTab === "prepare" ? (
          <>
            <div className="grid gap-4 md:grid-cols-2">
              {PREPARATION_CHECKLIST.map((section) => (
                <section
                  key={section.title}
                  className="rounded-xl border border-gray-200 bg-white p-5"
                >
                  <h2 className="text-base font-bold text-gray-900">{section.title}</h2>
                  <ul className="mt-3 space-y-2.5 text-sm text-gray-800">
                    {section.items.map((item) => (
                      <li key={item}>
                        <label className="flex cursor-pointer items-start gap-2.5">
                          <input type="checkbox" className="mt-0.5 size-4 shrink-0 accent-emerald-600" />
                          <span className="leading-relaxed">{item}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                </section>
              ))}
            </div>

            <section className="rounded-xl border border-amber-200 bg-amber-50/50 p-5">
              <h2 className="text-base font-bold text-gray-900">꼭 알아야 할 주의사항</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {IMPORTANT_NOTICES.map((notice) => (
                  <div key={notice.title} className="rounded-lg border border-amber-200/70 bg-white p-4">
                    <h3 className="text-sm font-bold text-gray-900">{notice.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-gray-600">{notice.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          </>
        ) : null}

        {activeTab === "apply" ? (
          <section className="grid gap-3 md:grid-cols-2">
            {APPLY_STEPS.map((item) => (
              <div key={item.step} className="rounded-xl border border-gray-200 bg-white p-5">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-xs font-bold text-white">
                    {item.step}
                  </span>
                  <h2 className="text-base font-bold text-gray-900">{item.title}</h2>
                </div>
                <p className="mt-2 text-xs font-medium text-emerald-800">{item.summary}</p>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-gray-600">
                  {item.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-1.5">
                      <span>•</span>
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </section>
        ) : null}

        {activeTab === "listings" ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                {(["전체", "서울", "경기"] as const).map((region) => (
                  <button
                    key={region}
                    type="button"
                    onClick={() => setRegionFilter(region)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      regionFilter === region
                        ? "border-emerald-700 bg-emerald-700 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-100"
                    }`}
                  >
                    {region}
                  </button>
                ))}
              </div>
              <span className="text-xs text-gray-500">2026년 12월 기준 서울·경기 주요 동향</span>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {filteredListings.map((listing) => (
                <div
                  key={listing.id}
                  className="flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="rounded bg-gray-100 px-2 py-0.5 text-xs font-bold text-gray-800">
                          {listing.agency}
                        </span>
                        <span className="rounded bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-700">
                          {listing.region}
                        </span>
                      </div>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_BADGE_CLASS[listing.status]}`}
                      >
                        {listing.status}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-base font-bold text-gray-900">{listing.title}</h3>
                    <dl className="mt-3 space-y-1.5 text-xs text-gray-600">
                      <div>
                        <span className="font-semibold text-gray-700">일정: </span>
                        {listing.schedule}
                      </div>
                      <div>
                        <span className="font-semibold text-gray-700">대상: </span>
                        {listing.target}
                      </div>
                      <div className="leading-relaxed text-gray-500">{listing.note}</div>
                    </dl>
                  </div>

                  <a
                    href={listing.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center justify-center rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 transition-colors hover:bg-emerald-100"
                  >
                    {listing.agency} 공고 확인하러 가기 →
                  </a>
                </div>
              ))}
            </div>

            <section className="rounded-xl border border-gray-200 bg-white p-5">
              <h2 className="text-sm font-bold text-gray-900">공식 청약 · 매물 조회 사이트</h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {PORTAL_LINKS.map((portal) => (
                  <a
                    key={portal.name}
                    href={portal.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-gray-200 p-3 transition-colors hover:border-emerald-300 hover:bg-emerald-50/40"
                  >
                    <p className="text-sm font-bold text-gray-900">{portal.name}</p>
                    <p className="text-xs font-medium text-emerald-700">{portal.agency}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-600">
                      {portal.description}
                    </p>
                  </a>
                ))}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
