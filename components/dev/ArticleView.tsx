import Link from "next/link";
import type { Article, DevTabId } from "@/data/dev/types";
import { findTopicByTitle, topicHref, type TopicLocation } from "@/lib/dev/tree";
import { CodeBlock } from "./CodeBlock";
import { FlowDiagram } from "./FlowDiagram";
import { TAB_STYLES } from "./tabStyles";

export const ARTICLE_SECTIONS = [
  { id: "why", label: "왜 필요한가" },
  { id: "flow", label: "원리 그림" },
  { id: "concept", label: "핵심 개념" },
  { id: "code", label: "코드 예시" },
  { id: "practice", label: "실무 포인트" },
  { id: "interview", label: "면접 질문" },
  { id: "related", label: "관련 주제" },
] as const;

function SectionTitle({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 id={id} className="mb-3 mt-10 scroll-mt-16 text-xl font-bold text-gray-900">
      {children}
    </h2>
  );
}

/** 소주제 본문. 고정된 순서(요약 → 비유 → 왜 → 그림 → 개념 → 코드 → 실무 → 면접 → 관련)로 그린다. */
export function ArticleView({ tab, article }: { tab: DevTabId; article: Article }) {
  const style = TAB_STYLES[tab];
  const related = article.related
    .map((title) => findTopicByTitle(tab, title))
    .filter((t): t is TopicLocation => Boolean(t));

  return (
    <>
      <p className="mb-4 text-[17px] leading-relaxed text-gray-700">{article.summary}</p>
      <div className="flex flex-wrap items-center gap-2 border-b border-gray-200 pb-6">
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${style.softBg} ${style.text}`}>{article.level}</span>
        {article.tags.map((tag) => (
          <span key={tag} className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-700">
            #{tag}
          </span>
        ))}
        <span className="ml-auto text-xs text-gray-500">최종 수정 {article.updated}</span>
      </div>

      <div className={`mt-6 flex gap-3 rounded-xl px-4 py-4 ${style.softBg}`}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className={`mt-0.5 shrink-0 ${style.text}`}>
          <path d="M9 18h6" />
          <path d="M10 22h4" />
          <path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z" />
        </svg>
        <div>
          <div className={`text-sm font-bold ${style.text}`}>쉽게 비유하면</div>
          <p className="mt-1 text-[15px] leading-relaxed text-gray-800">{article.analogy}</p>
        </div>
      </div>

      <SectionTitle id="why">왜 필요한가</SectionTitle>
      <p className="text-[15.5px] leading-7 text-gray-700">{article.why}</p>

      <SectionTitle id="flow">원리 그림</SectionTitle>
      <FlowDiagram tab={tab} steps={article.flow} note={article.flowNote} />

      <SectionTitle id="concept">핵심 개념</SectionTitle>
      <div className="grid gap-3 sm:grid-cols-3">
        {article.concepts.map((c) => (
          <div key={c.term} className="rounded-xl border border-gray-200 bg-gray-50 p-4">
            <div className={`mb-1.5 text-[14.5px] font-bold ${style.text}`}>{c.term}</div>
            <div className="text-[13.5px] leading-relaxed text-gray-700">{c.desc}</div>
          </div>
        ))}
      </div>

      <SectionTitle id="code">코드 예시</SectionTitle>
      <div className="space-y-4">
        {article.code.map((example) => (
          <CodeBlock key={example.file + example.lang} example={example} />
        ))}
      </div>

      <SectionTitle id="practice">실무 포인트</SectionTitle>
      <ul className="list-disc space-y-2 pl-5 text-[15px] leading-7 text-gray-700">
        {article.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>

      <SectionTitle id="interview">면접 질문</SectionTitle>
      <div className="space-y-2.5">
        {article.qa.map((item) => (
          <details key={item.q} className="group rounded-xl border border-gray-200 px-4 py-3.5">
            <summary className="cursor-pointer text-[15px] font-semibold text-gray-900">Q. {item.q}</summary>
            <p className="mt-2.5 text-[14.5px] leading-7 text-gray-700">{item.a}</p>
          </details>
        ))}
      </div>

      {related.length > 0 && (
        <>
          <SectionTitle id="related">관련 주제</SectionTitle>
          <div className="flex flex-wrap gap-2">
            {related.map((t) => (
              <Link
                key={t.leaf.slug}
                href={topicHref(tab, t.leaf.slug)}
                className="rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 hover:bg-gray-50"
              >
                {t.leaf.title} →
              </Link>
            ))}
          </div>
        </>
      )}
    </>
  );
}

/** 아직 본문이 없는 소주제 */
export function EmptyTopic() {
  return (
    <div className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-7">
      <div className="text-base font-semibold text-gray-900">아직 작성하지 않은 주제입니다</div>
      <p className="mb-4 mt-1.5 text-sm leading-relaxed text-gray-600">
        글을 추가하면 아래 순서대로 채워집니다. data/dev/articles 폴더의 탭 파일에 이 소주제 제목으로 글을 추가하면 트리와 이 화면에 바로 나타납니다.
      </p>
      <ol className="list-decimal space-y-1 pl-5 text-sm text-gray-700">
        <li>한 줄 요약</li>
        <li>쉽게 비유하면</li>
        <li>왜 필요한가</li>
        <li>원리 그림</li>
        <li>핵심 개념</li>
        <li>코드 예시</li>
        <li>실무 포인트</li>
        <li>면접 질문</li>
        <li>관련 주제</li>
      </ol>
    </div>
  );
}
