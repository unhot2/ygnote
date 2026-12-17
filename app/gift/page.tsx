import type { Metadata } from "next";
import { GiftPageClient } from "@/components/gift/GiftPageClient";

export const metadata: Metadata = {
  title: "기프트그라운드 | YGNOTE",
  description: "경품 이벤트 목록 및 응모 정보",
};

export default function GiftPage() {
  return <GiftPageClient />;
}
