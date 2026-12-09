/** 개발자 노트 상단 탭 */
export type DevTabId = "java" | "react" | "infra" | "ai" | "cs";

export interface DevTabMeta {
  id: DevTabId;
  label: string;
  description: string;
}

/** 원본 트리 데이터: [대주제, [[중주제, [소주제 제목...]]]] */
export type RawTree = [major: string, mids: [mid: string, leaves: string[]][]][];

export type ArticleLevel = "기초" | "중급" | "심화";

export interface FlowStep {
  title: string;
  desc: string;
}

export interface CodeExample {
  /** 파일 이름 (예: MemoryDemo.java) */
  file: string;
  /** 언어 표시 (예: Java 21) */
  lang: string;
  code: string;
}

/** 소주제 하나의 본문. 화면에는 아래 필드 순서대로 렌더된다. */
export interface Article {
  /** 한 줄 요약 */
  summary: string;
  level: ArticleLevel;
  tags: string[];
  /** 최종 수정일 YYYY-MM-DD */
  updated: string;
  /** 쉽게 비유하면 */
  analogy: string;
  /** 왜 필요한가 */
  why: string;
  /** 원리 그림: 단계별 흐름 */
  flow: FlowStep[];
  /** 그림 아래 설명 */
  flowNote: string;
  /** 핵심 개념 카드 */
  concepts: { term: string; desc: string }[];
  /** 코드 예시 (여러 개면 차례로 보여 준다) */
  code: CodeExample[];
  /** 실무 포인트 */
  points: string[];
  /** 면접 질문 */
  qa: { q: string; a: string }[];
  /** 관련 주제: 같은 탭의 소주제 제목 */
  related: string[];
}
