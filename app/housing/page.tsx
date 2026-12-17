import type { Metadata } from "next";
import { HousingPageClient } from "@/components/housing/HousingPageClient";

export const metadata: Metadata = {
  title: "행복주택 가이드 | YGNOTE",
  description: "2026년 행복주택 자격조건, 입주 준비, 신청 방법, 서울·경기 매물 현황",
};

export default function HousingPage() {
  return <HousingPageClient />;
}
