import type { Article } from "../types";
import { AI_BASICS_ARTICLES } from "./ai-basics";
import { AI_API_RAG_ARTICLES } from "./ai-api-rag";
import { AI_AGENT_OPS_ARTICLES } from "./ai-agent-ops";

export const AI_ARTICLES: Record<string, Article> = {
  ...AI_BASICS_ARTICLES,
  ...AI_API_RAG_ARTICLES,
  ...AI_AGENT_OPS_ARTICLES,
  "청킹 전략": {
    summary: "문서를 검색 단위로 자르는 방법으로, RAG 답변 품질을 가장 크게 좌우하는 단계다.",
    level: "중급",
    tags: ["RAG", "검색"],
    updated: "2026-12-09",
    analogy:
      "두꺼운 책에 색인 카드를 만드는 일과 같다. 카드 한 장에 너무 많이 적으면 찾는 내용이 묻히고, 너무 짧게 적으면 앞뒤 맥락을 알 수 없다.",
    why: "조각이 너무 크면 관련 없는 내용이 섞여 들어가고, 너무 작으면 문맥이 끊긴다. 모델이 좋아도 잘못 자른 조각을 받으면 틀린 답을 한다.",
    flow: [
      { title: "구조로 나누기", desc: "제목, 문단, 코드 블록 경계를 따라 1차로 자른다." },
      { title: "길이 맞추기", desc: "긴 구간은 500토큰 안팎으로 다시 자르고 50토큰씩 겹친다." },
      { title: "문맥 붙이기", desc: "조각 앞에 문서 제목과 상위 제목을 붙인다." },
      { title: "임베딩 저장", desc: "조각을 벡터로 바꿔 출처 정보와 함께 벡터 DB에 저장한다." },
    ],
    flowNote:
      "질문이 들어오면 질문도 벡터로 바꿔 가장 가까운 조각 몇 개를 찾고, 그 조각을 프롬프트에 넣어 답하게 한다.",
    concepts: [
      { term: "고정 길이", desc: "토큰 수 기준으로 자르고 일부를 겹친다(overlap). 가장 단순한 기본값." },
      { term: "구조 기반", desc: "제목, 문단, 코드 블록 경계를 따라 자른다. 마크다운·문서에 잘 맞는다." },
      { term: "문맥 보강", desc: "각 조각 앞에 문서 제목과 상위 제목 같은 요약을 붙여 검색 정확도를 높인다." },
    ],
    code: [
      {
        file: "chunk.ts",
        lang: "TypeScript",
        code: `function chunkMarkdown(doc: string, title: string) {
  const sections = doc.split(/\\n(?=## )/);      // h2 경계로 1차 분할
  return sections.flatMap((section) => {
    const heading = section.match(/^## (.+)/)?.[1] ?? "";
    return splitByTokens(section, { max: 500, overlap: 50 })
      .map((text) => ({
        text: \`\${title} > \${heading}\\n\${text}\`,  // 문맥 보강
        meta: { title, heading },
      }));
  });
}`,
      },
    ],
    points: [
      "조각 크기는 감으로 정하지 말고, 질문 세트로 검색 적중률을 비교해 정한다.",
      "표와 코드는 중간에서 자르지 않는다.",
      "조각마다 출처(문서, 제목)를 메타데이터로 남겨 답변에 인용한다.",
    ],
    qa: [
      {
        q: "overlap은 왜 두나요?",
        a: "경계에서 문장이 잘려 의미가 나뉘는 것을 막기 위해서입니다. 대신 저장량과 중복 검색 결과가 늘어납니다.",
      },
      {
        q: "컨텍스트 윈도우가 크면 청킹이 필요 없지 않나요?",
        a: "전부 넣으면 비용과 지연이 커지고 관련 없는 내용 때문에 정확도가 떨어질 수 있습니다. 문서가 많으면 여전히 검색 단계가 필요합니다.",
      },
    ],
    related: ["임베딩", "벡터 DB", "리랭킹"],
  },
};
