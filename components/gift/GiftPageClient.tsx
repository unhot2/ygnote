"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import rawEvents from "@/data/gift/events.sample.json";
import { isExcludedPrize } from "@/lib/gift/eventFilter";
import type { GiftEvent } from "@/lib/gift/types";
import { EventCard } from "./EventCard";
import { EventDetailModal } from "./EventDetailModal";
import { FilterBar, type GiftSortBy } from "./FilterBar";
import "./gift.css";

const CATEGORIES = ["전체", "가전/IT", "상품권/현금", "식품/생활", "뷰티", "여행/티켓", "기타"];

// AC-16: 캐쉬백/숙박권/포인트 경품은 수집 단계에서 걸러내지만,
// 누락 대비 2차 방어선으로 화면 노출 전에 한 번 더 제외한다.
const events = (rawEvents as GiftEvent[]).filter((event) => !isExcludedPrize(event));

export function GiftPageClient() {
  const [searchText, setSearchText] = useState("");
  const [activeCategory, setActiveCategory] = useState("전체");
  const [sortBy, setSortBy] = useState<GiftSortBy>("deadline");
  const [selectedEvent, setSelectedEvent] = useState<GiftEvent | null>(null);

  const visibleEvents = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();

    const filtered = events.filter((event) => {
      const matchesCategory = activeCategory === "전체" || event.category === activeCategory;
      const matchesKeyword =
        !keyword ||
        event.title.toLowerCase().includes(keyword) ||
        event.prizeSummary.toLowerCase().includes(keyword);
      return matchesCategory && matchesKeyword;
    });

    const sorted = [...filtered];
    if (sortBy === "deadline") {
      sorted.sort((a, b) => new Date(a.endDate).getTime() - new Date(b.endDate).getTime());
    } else if (sortBy === "recent") {
      sorted.sort(
        (a, b) => new Date(b.collectedAt).getTime() - new Date(a.collectedAt).getTime()
      );
    }
    return sorted;
  }, [searchText, activeCategory, sortBy]);

  return (
    <div className="gift-page">
      <header className="app-header">
        <div className="logo">🎁 GIFT GROUND</div>
        <div className="search-box">
          🔍
          <input
            type="text"
            placeholder="이벤트, 브랜드, 경품 검색"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>
        <div className="header-right">
          <span>전체 {events.length}건</span>
          <Link href="/" className="home-link">
            ← 홈
          </Link>
        </div>
      </header>

      <FilterBar
        categories={CATEGORIES}
        activeCategory={activeCategory}
        onCategoryChange={setActiveCategory}
        sortBy={sortBy}
        onSortChange={setSortBy}
      />

      <main className="list-main">
        <div className="section-title">이벤트 목록 ({visibleEvents.length})</div>
        {visibleEvents.length === 0 ? (
          <div className="empty-state">조건에 맞는 이벤트가 없습니다.</div>
        ) : (
          <div className="grid">
            {visibleEvents.map((event) => (
              <EventCard key={event.id} event={event} onClick={setSelectedEvent} />
            ))}
          </div>
        )}
      </main>

      <EventDetailModal event={selectedEvent} onClose={() => setSelectedEvent(null)} />
    </div>
  );
}
