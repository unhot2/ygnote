import type { Article, DevTabId } from "../types";
import { AI_ARTICLES } from "./ai";
import { CS_ARTICLES } from "./cs";
import { INFRA_ARTICLES } from "./infra";
import { JAVA_ARTICLES } from "./java";
import { REACT_ARTICLES } from "./react";

/** 탭별 본문. 키는 data/dev/tree.ts의 소주제 제목과 같아야 한다. */
export const DEV_ARTICLES: Record<DevTabId, Record<string, Article>> = {
  java: JAVA_ARTICLES,
  react: REACT_ARTICLES,
  infra: INFRA_ARTICLES,
  ai: AI_ARTICLES,
  cs: CS_ARTICLES,
};
