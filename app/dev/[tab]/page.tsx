import { notFound, redirect } from "next/navigation";
import { DEV_TABS } from "@/data/dev/tree";
import { getDefaultTopic, isDevTabId, topicHref } from "@/lib/dev/tree";

export const dynamicParams = false;

export function generateStaticParams() {
  return DEV_TABS.map((tab) => ({ tab: tab.id }));
}

/** 탭만 고른 경우: 그 탭의 첫 번째 작성된 글로 보낸다 */
export default async function DevTabPage({ params }: { params: Promise<{ tab: string }> }) {
  const { tab } = await params;
  if (!isDevTabId(tab)) notFound();
  redirect(topicHref(tab, getDefaultTopic(tab).leaf.slug));
}
