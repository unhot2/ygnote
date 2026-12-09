import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ARTICLE_SECTIONS, ArticleView, EmptyTopic } from "@/components/dev/ArticleView";
import { DevSidebar } from "@/components/dev/DevSidebar";
import { TAB_STYLES } from "@/components/dev/tabStyles";
import { DEV_TABS } from "@/data/dev/tree";
import {
  findTopicBySlug,
  flattenTopics,
  getArticle,
  getProgress,
  getTabMeta,
  getTree,
  isDevTabId,
  topicHref,
} from "@/lib/dev/tree";

type Params = Promise<{ tab: string; topic: string }>;

export const dynamicParams = false;

export function generateStaticParams() {
  return DEV_TABS.flatMap((tab) => flattenTopics(tab.id).map((t) => ({ tab: tab.id, topic: t.leaf.slug })));
}

/** 한글 슬러그가 인코딩된 채로 들어와도 같은 주제를 찾도록 한 번 디코딩한다 */
function decodeSlug(slug: string): string {
  try {
    return decodeURIComponent(slug);
  } catch {
    return slug;
  }
}

function resolve(tabParam: string, topicParam: string) {
  if (!isDevTabId(tabParam)) return null;
  const location = findTopicBySlug(tabParam, decodeSlug(topicParam));
  return location ? { tab: tabParam, location } : null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { tab, topic } = await params;
  const found = resolve(tab, topic);
  if (!found) return {};
  return { title: `${found.location.leaf.title} · ${getTabMeta(found.tab).label} | 개발자 노트` };
}

export default async function DevTopicPage({ params }: { params: Params }) {
  const { tab: tabParam, topic } = await params;
  const found = resolve(tabParam, topic);
  if (!found) notFound();

  const { tab, location } = found;
  const meta = getTabMeta(tab);
  const style = TAB_STYLES[tab];
  const article = getArticle(tab, location.leaf.title);

  const topics = flattenTopics(tab);
  const index = topics.findIndex((t) => t.leaf.slug === location.leaf.slug);
  const prev = topics[index - 1];
  const next = topics[index + 1];

  return (
    <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col md:flex-row">
      <DevSidebar
        tab={tab}
        tabLabel={meta.label}
        tree={getTree(tab)}
        currentSlug={location.leaf.slug}
        progress={getProgress(tab)}
      />

      <div className="flex min-w-0 flex-1 gap-12 px-4 pb-16 pt-5 md:px-10 md:pt-7">
        <article className="min-w-0 max-w-3xl flex-1">
          <nav aria-label="경로" className="flex flex-wrap items-center gap-1.5 text-[13px] text-gray-500">
            <span className={`font-semibold ${style.text}`}>{meta.label}</span>
            <span aria-hidden>›</span>
            <span>{location.major}</span>
            <span aria-hidden>›</span>
            <span>{location.mid}</span>
          </nav>
          <h2 className="mb-3 mt-2.5 text-3xl font-bold leading-tight tracking-tight text-gray-900 md:text-[34px]">
            {location.leaf.title}
          </h2>

          {article ? <ArticleView tab={tab} article={article} /> : <EmptyTopic />}

          <div className="mt-12 grid grid-cols-2 gap-3">
            {prev ? (
              <Link href={topicHref(tab, prev.leaf.slug)} className="rounded-xl border border-gray-200 px-4 py-3.5 hover:bg-gray-50">
                <div className="text-xs text-gray-500">← 이전</div>
                <div className="mt-1 text-[15px] font-semibold text-gray-900">{prev.leaf.title}</div>
              </Link>
            ) : (
              <span />
            )}
            {next && (
              <Link href={topicHref(tab, next.leaf.slug)} className="rounded-xl border border-gray-200 px-4 py-3.5 text-right hover:bg-gray-50">
                <div className="text-xs text-gray-500">다음 →</div>
                <div className="mt-1 text-[15px] font-semibold text-gray-900">{next.leaf.title}</div>
              </Link>
            )}
          </div>
        </article>

        {article && (
          <nav aria-label="이 글의 목차" className="sticky top-20 hidden w-48 shrink-0 self-start text-[13px] xl:block">
            <div className="mb-2.5 font-semibold text-gray-900">이 글의 목차</div>
            <ul className="space-y-2 border-l border-gray-200 pl-3">
              {ARTICLE_SECTIONS.map((s) => (
                <li key={s.id}>
                  <a href={`#${s.id}`} className="text-gray-600 hover:text-gray-900">
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>
    </div>
  );
}
