import { DEV_ARTICLES } from "@/data/dev/articles";
import { DEV_TABS, DEV_TREES } from "@/data/dev/tree";
import type { Article, DevTabId, DevTabMeta } from "@/data/dev/types";

export interface LeafNode {
  title: string;
  slug: string;
  /** 본문이 작성된 주제인지 */
  written: boolean;
}

export interface MidNode {
  title: string;
  leaves: LeafNode[];
}

export interface MajorNode {
  title: string;
  mids: MidNode[];
}

/** 화면 이동에 쓰는 소주제 위치 정보 */
export interface TopicLocation {
  tab: DevTabId;
  major: string;
  mid: string;
  leaf: LeafNode;
}

/**
 * 소주제 제목을 URL 슬러그로 바꾼다.
 * 한글은 그대로 두고, 글자·숫자가 아닌 문자 묶음은 하이픈 하나로 바꾼다.
 * 예) "@Transactional 동작 원리" → "transactional-동작-원리"
 */
export function toSlug(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-+|-+$/g, "");
}

export function isDevTabId(value: string): value is DevTabId {
  return DEV_TABS.some((tab) => tab.id === value);
}

export function getTabMeta(tab: DevTabId): DevTabMeta {
  return DEV_TABS.find((t) => t.id === tab)!;
}

const treeCache = new Map<DevTabId, MajorNode[]>();

/** 탭의 트리를 슬러그와 작성 여부를 붙인 형태로 돌려준다 */
export function getTree(tab: DevTabId): MajorNode[] {
  const cached = treeCache.get(tab);
  if (cached) return cached;

  const seen = new Set<string>();
  const tree = DEV_TREES[tab].map(([major, mids]) => ({
    title: major,
    mids: mids.map(([mid, leaves]) => ({
      title: mid,
      leaves: leaves.map((title) => {
        const slug = toSlug(title);
        if (seen.has(slug)) {
          throw new Error(`[dev] ${tab} 탭에 슬러그가 겹치는 소주제가 있습니다: ${title}`);
        }
        seen.add(slug);
        return { title, slug, written: Boolean(DEV_ARTICLES[tab][title]) };
      }),
    })),
  }));
  treeCache.set(tab, tree);
  return tree;
}

/** 트리 순서대로 펼친 소주제 목록 (이전/다음 이동용) */
export function flattenTopics(tab: DevTabId): TopicLocation[] {
  return getTree(tab).flatMap((major) =>
    major.mids.flatMap((mid) =>
      mid.leaves.map((leaf) => ({ tab, major: major.title, mid: mid.title, leaf })),
    ),
  );
}

export function findTopicBySlug(tab: DevTabId, slug: string): TopicLocation | undefined {
  return flattenTopics(tab).find((t) => t.leaf.slug === slug);
}

export function findTopicByTitle(tab: DevTabId, title: string): TopicLocation | undefined {
  return flattenTopics(tab).find((t) => t.leaf.title === title);
}

export function getArticle(tab: DevTabId, title: string): Article | undefined {
  return DEV_ARTICLES[tab][title];
}

export function topicHref(tab: DevTabId, slug: string): string {
  return `/dev/${tab}/${encodeURIComponent(slug)}`;
}

/** 탭에 처음 들어왔을 때 보여 줄 주제: 처음으로 작성된 글, 없으면 첫 소주제 */
export function getDefaultTopic(tab: DevTabId): TopicLocation {
  const topics = flattenTopics(tab);
  return topics.find((t) => t.leaf.written) ?? topics[0];
}

/** 탭별 작성 진행 현황 */
export function getProgress(tab: DevTabId): { written: number; total: number } {
  const topics = flattenTopics(tab);
  return { written: topics.filter((t) => t.leaf.written).length, total: topics.length };
}
