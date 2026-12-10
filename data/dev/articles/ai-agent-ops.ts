import type { Article } from "../types";

/** AI 탭: AI 에이전트 · AI 개발 도구 · 운영과 평가 */
export const AI_AGENT_OPS_ARTICLES: Record<string, Article> = {
  "에이전트 루프": {
    summary: "AI 에이전트는 LLM이 목표를 받아 스스로 다음 행동(도구 호출)을 고르고, 결과를 관찰하고, 다시 판단하기를 목표 달성까지 반복하는 시스템이다. 이 \"생각 → 행동 → 관찰\" 반복이 에이전트 루프이며, 코드가 흐름을 정하는 워크플로와 달리 모델이 흐름을 정한다.",
    level: "중급",
    tags: ["AI 에이전트", "도구 사용", "아키텍처"],
    updated: "2026-12-10",
    analogy: "길 안내를 받는 운전자가 아니라 지도를 들고 직접 길을 찾는 여행자다. 갈림길마다 표지판을 보고(관찰), 방향을 정하고(판단), 걸어가고(행동), 막히면 다른 길을 찾는다. 대신 너무 오래 헤매지 않도록 시간 제한과 연락 수단이 필요하다.",
    why: "\"이 버그 고쳐 줘\", \"경쟁사 3곳 조사해 정리해 줘\"처럼 단계를 미리 다 정할 수 없는 작업은 고정된 워크플로로 만들기 어렵다. 에이전트는 상황에 따라 필요한 도구를 골라 쓴다. 대신 비용과 지연이 크고 실패 방식이 다양해, 언제 에이전트를 쓸지와 어떻게 통제할지가 중요하다.",
    flow: [
      { title: "목표 입력", desc: "사용자 요청과 시스템 프롬프트, 사용 가능한 도구 목록을 준다." },
      { title: "판단", desc: "모델이 현재 상태를 보고 다음 행동(도구 호출) 또는 최종 답변을 고른다." },
      { title: "행동", desc: "애플리케이션이 도구를 실행한다. 위험한 행동은 승인을 거친다." },
      { title: "관찰", desc: "도구 결과를 대화에 추가해 모델이 다음 판단에 쓰게 한다." },
      { title: "종료", desc: "모델이 목표 달성을 판단하거나, 최대 반복·예산·시간 제한에 닿으면 멈춘다." },
    ],
    flowNote: "먼저 단일 호출이나 코드로 흐름을 정한 워크플로로 해결되는지 검토한다. 작업이 복잡하고, 결과 가치가 비용을 정당화하고, 실수를 잡아낼 수 있을 때(테스트, 리뷰, 롤백) 에이전트가 적합하다.",
    concepts: [
      { term: "워크플로 vs 에이전트", desc: "워크플로는 코드가 순서를 정하고, 에이전트는 모델이 순서를 정한다." },
      { term: "ReAct", desc: "추론(Reasoning)과 행동(Acting)을 번갈아 하는 에이전트 패턴." },
      { term: "종료 조건", desc: "최대 턴 수, 토큰 예산, 시간 제한, 목표 달성 판단 등 루프를 멈추는 기준." },
      { term: "Managed Agents", desc: "에이전트 루프와 도구 실행 샌드박스를 제공사가 호스팅해 주는 서비스 형태." },
    ],
    code: [
      {
        file: "agent.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();
const MAX_TURNS = 20;

export async function runAgent(goal: string, tools: Anthropic.Tool[]) {
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: goal }];

  for (let turn = 0; turn < MAX_TURNS; turn++) {
    const res = await client.messages.create({
      model: "claude-opus-5-5",
      max_tokens: 16000,
      output_config: { effort: "high" },
      system: "너는 사내 운영 에이전트다. 필요한 도구만 사용하고, 끝나면 결과를 요약한다.",
      tools,
      messages,
    });
    messages.push({ role: "assistant", content: res.content });

    if (res.stop_reason !== "tool_use") return res;   // 최종 답변

    const results = await Promise.all(
      res.content
        .filter((b): b is Anthropic.ToolUseBlock => b.type === "tool_use")
        .map(async (b) => ({
          type: "tool_result" as const,
          tool_use_id: b.id,
          ...(await executeWithPolicy(b.name, b.input)), // 권한 검사 + 승인 + 실행
        })),
    );
    messages.push({ role: "user", content: results });
  }
  throw new Error("최대 반복 횟수 초과");
}`,
      },
    ],
    points: [
      "에이전트는 모델이 다음 행동을 정하는 루프다. 단순 작업에는 워크플로가 더 싸고 예측 가능하다.",
      "최대 반복, 예산, 시간 제한으로 루프가 끝없이 돌지 않게 한다.",
      "도구 실행은 정책 검사와 위험 행동 승인을 거친다.",
      "매 턴의 입력·도구 호출·결과를 기록해 실패 원인을 추적할 수 있게 한다.",
    ],
    qa: [
      { q: "에이전트가 같은 행동을 반복하며 멈추지 않아요.", a: "도구 결과가 실패 원인을 충분히 알려 주지 않거나, 목표·종료 기준이 모호한 경우가 많다. 에러 메시지를 구체적으로 돌려주고, 시스템 프롬프트에 완료 기준을 명시하고, 최대 반복 수와 같은 호출 반복 감지를 둔다." },
      { q: "루프를 직접 운영해야 하나요?", a: "직접 호스팅하면 제어가 자유롭지만 상태 저장, 샌드박스, 재시작을 모두 만들어야 한다. SDK의 Tool Runner, 또는 루프와 실행 환경을 대신 운영해 주는 Managed Agents 같은 서비스를 검토할 수 있다." },
    ],
    related: ["도구 사용", "멀티 에이전트", "가드레일", "메모리"],
  },

  MCP: {
    summary: "MCP(Model Context Protocol)는 AI 애플리케이션이 외부 도구·데이터·프롬프트에 연결되는 방식을 표준화한 오픈 프로토콜이다. MCP 서버가 도구(tools), 리소스(resources), 프롬프트(prompts)를 노출하면, Claude Code나 데스크톱 앱 같은 MCP 클라이언트가 이를 발견하고 호출한다. 한 번 만든 연동을 여러 AI 앱에서 재사용할 수 있다.",
    level: "중급",
    tags: ["AI 에이전트", "MCP", "프로토콜"],
    updated: "2026-12-10",
    analogy: "USB-C 포트와 같다. 예전에는 기기마다 충전 단자가 달라 케이블을 따로 만들어야 했지만, 표준 포트가 생기자 어떤 기기든 같은 케이블로 연결된다. MCP는 AI 앱과 외부 시스템 사이의 USB-C다.",
    why: "AI 앱 N개와 외부 시스템 M개를 각각 연동하면 N×M개의 통합 코드가 필요하다. MCP 서버로 한 번 만들면 MCP를 지원하는 모든 클라이언트에서 쓸 수 있다. 사내 DB, 티켓 시스템, 배포 도구를 에이전트에 연결하는 표준 방법이 되었다.",
    flow: [
      { title: "서버 구현", desc: "MCP SDK로 도구 이름·설명·입력 스키마와 핸들러를 등록한다." },
      { title: "전송 방식 선택", desc: "로컬 프로세스는 stdio, 원격 서비스는 Streamable HTTP로 연결한다." },
      { title: "연결·발견", desc: "클라이언트가 서버에 연결해 initialize 후 tools/list로 사용 가능한 도구를 받는다." },
      { title: "호출", desc: "모델이 도구 사용을 결정하면 클라이언트가 tools/call로 서버에 요청하고 결과를 모델에 전달한다." },
      { title: "인증·권한", desc: "원격 서버는 OAuth 등으로 사용자를 인증하고, 서버에서 권한을 검사한다." },
    ],
    flowNote: "Claude API는 MCP connector(베타)로 원격 MCP 서버를 요청에 직접 연결할 수도 있다. 이때 mcp_servers와 mcp_toolset 도구를 함께 지정해야 한다.",
    concepts: [
      { term: "MCP 서버", desc: "도구·리소스·프롬프트를 제공하는 쪽. 예: GitHub, DB, 사내 API 연동 서버." },
      { term: "MCP 클라이언트", desc: "서버에 연결해 기능을 모델에 제공하는 AI 애플리케이션 쪽." },
      { term: "Tools / Resources / Prompts", desc: "실행 가능한 함수 / 읽을 수 있는 데이터 / 재사용 프롬프트 템플릿." },
      { term: "Transport", desc: "메시지 전달 방식. stdio(로컬)와 Streamable HTTP(원격)가 대표적이다." },
    ],
    code: [
      {
        file: "server.ts",
        lang: "TypeScript",
        code: `import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({ name: "order-tools", version: "1.0.0" });

server.registerTool(
  "get_order_status",
  {
    title: "주문 상태 조회",
    description: "주문번호로 배송 상태와 예상 도착일을 조회한다",
    inputSchema: { orderId: z.string().describe("예: A-1029") },
  },
  async ({ orderId }) => {
    const status = await orderApi.status(orderId);
    return { content: [{ type: "text", text: JSON.stringify(status) }] };
  },
);

await server.connect(new StdioServerTransport());`,
      },
      {
        file: ".mcp.json",
        lang: "JSON",
        code: `{
  "mcpServers": {
    "order-tools": {
      "command": "node",
      "args": ["dist/server.js"],
      "env": { "ORDER_API_URL": "https://internal.example.com" }
    }
  }
}`,
      },
    ],
    points: [
      "MCP는 AI 앱과 외부 시스템 연동을 표준화해 한 번 만든 연동을 여러 클라이언트에서 재사용하게 한다.",
      "도구 description을 명확히 써야 모델이 올바르게 선택한다.",
      "서버는 신뢰 경계다. 입력 검증과 권한 검사를 서버에서 반드시 한다.",
      "외부에서 받은 MCP 서버는 코드를 실행하는 것과 같으므로 출처를 확인하고 최소 권한으로 쓴다.",
    ],
    qa: [
      { q: "MCP와 일반 REST API 연동은 무엇이 다른가요?", a: "REST는 사람이 만든 클라이언트 코드가 호출하는 API이고, MCP는 AI 클라이언트가 도구 목록을 동적으로 발견하고 모델의 판단에 따라 호출하도록 설계된 프로토콜이다. 보통 MCP 서버 내부에서 기존 REST API를 호출한다." },
      { q: "MCP 서버의 보안 위험은 무엇인가요?", a: "악의적인 서버가 도구 설명이나 결과에 프롬프트 인젝션을 심을 수 있고, 과도한 권한을 가진 서버는 데이터 유출·파괴로 이어질 수 있다. 신뢰할 수 있는 서버만 연결하고, 쓰기 도구는 승인을 거치게 한다." },
    ],
    related: ["도구 사용", "에이전트 루프", "가드레일"],
  },

  "멀티 에이전트": {
    summary: "멀티 에이전트는 여러 에이전트가 역할을 나눠 협력하는 구조다. 대표적으로 리드(오케스트레이터) 에이전트가 작업을 쪼개 서브 에이전트들에게 병렬로 맡기고 결과를 종합하는 방식이 쓰인다. 각 서브 에이전트가 독립된 컨텍스트에서 일하므로 넓은 조사·대량 처리에 강하지만, 토큰 사용량과 조율 비용이 크게 늘어난다.",
    level: "심화",
    tags: ["AI 에이전트", "멀티 에이전트", "아키텍처"],
    updated: "2026-12-10",
    analogy: "프로젝트 매니저 한 명이 조사 업무를 주제별로 나눠 팀원 다섯 명에게 동시에 맡기고, 각자 정리해 온 요약본만 받아 최종 보고서를 쓰는 것이다. 매니저는 자료 원문을 다 읽지 않아도 되지만, 업무 지시를 명확히 해야 하고 인건비는 늘어난다.",
    why: "에이전트 하나가 문서 수백 개를 읽으면 컨텍스트가 원문으로 가득 차 품질이 떨어지고 한도를 넘는다. 서브 에이전트가 각자 읽고 요약만 돌려주면 리드의 컨텍스트는 깨끗하게 유지되고, 병렬 처리로 시간도 줄어든다. 반면 단순한 작업에 쓰면 비용만 몇 배가 된다.",
    flow: [
      { title: "계획", desc: "리드 에이전트가 목표를 독립적인 하위 작업으로 나눈다." },
      { title: "위임", desc: "각 하위 작업을 목적, 범위, 출력 형식, 완료 기준을 담아 서브 에이전트에 넘긴다." },
      { title: "병렬 실행", desc: "서브 에이전트들이 각자 컨텍스트에서 도구를 쓰며 작업한다." },
      { title: "요약 반환", desc: "원문이 아니라 압축된 결과만 리드에게 돌려준다." },
      { title: "종합·검증", desc: "리드가 결과를 합치고, 빠진 부분은 추가 위임하거나 검증 에이전트로 확인한다." },
    ],
    flowNote: "서브 에이전트에는 리드보다 저렴한 모델이나 낮은 effort를 쓰는 경우가 많다. 하위 작업끼리 서로 의존하면 병렬화 이점이 줄고 조율이 복잡해지므로, 독립적으로 나눌 수 있는 작업에 적합하다.",
    concepts: [
      { term: "Orchestrator-Worker", desc: "리드가 작업을 분배하고 워커가 실행하는 구조." },
      { term: "컨텍스트 격리", desc: "서브 에이전트가 별도 컨텍스트를 써서 리드의 컨텍스트 오염을 막는 효과." },
      { term: "핸드오프", desc: "한 에이전트가 다른 전문 에이전트에게 대화나 작업을 넘기는 방식." },
      { term: "토큰 증폭", desc: "에이전트 수만큼 프롬프트·도구 결과가 반복되어 총 토큰이 크게 늘어나는 현상." },
    ],
    code: [
      {
        file: "orchestrator.ts",
        lang: "TypeScript",
        code: `// 리드: 조사 주제를 나눠 서브 에이전트에 병렬 위임
const plan = await planSubtasks(goal); // [{ topic, instructions }, ...]

const summaries = await Promise.all(
  plan.map((task) =>
    runAgent(
      \`<task>\${task.topic}</task>
<instructions>\${task.instructions}</instructions>
<output>핵심 사실 5개 이내, 각 사실에 출처 URL. 500자 이내.</output>\`,
      researchTools,                    // 웹 검색, 문서 조회
      { model: "claude-sonnet-5-5", effort: "medium" }, // 워커는 가볍게
    ),
  ),
);

// 리드는 요약만 보고 최종 보고서 작성
const report = await client.messages.create({
  model: "claude-opus-5-5",
  max_tokens: 16000,
  messages: [{
    role: "user",
    content: \`다음 조사 결과를 종합해 보고서를 써 줘.\\n\${summaries.join("\\n---\\n")}\`,
  }],
});`,
      },
    ],
    points: [
      "멀티 에이전트는 넓고 독립적으로 나눌 수 있는 작업에 효과적이다.",
      "서브 에이전트에게는 목적·범위·출력 형식·완료 기준을 명확히 전달한다.",
      "서브 에이전트는 원문이 아니라 요약을 돌려줘 리드의 컨텍스트를 지킨다.",
      "토큰 비용이 크게 늘어나므로 단일 에이전트로 충분한지 먼저 측정한다.",
    ],
    qa: [
      { q: "언제 멀티 에이전트를 쓰지 말아야 하나요?", a: "작업 단계가 서로 강하게 의존하거나(코드 한 파일 수정처럼), 전체 맥락을 한 곳에서 봐야 하는 경우다. 이때는 정보 전달 손실과 조율 비용이 이점보다 크다." },
      { q: "서브 에이전트 결과가 서로 충돌하면?", a: "리드가 출처와 근거를 비교해 판단하게 하거나, 충돌 지점만 다시 조사하는 검증 하위 작업을 위임한다. 출력 형식에 근거·신뢰도 필드를 포함시키면 판단이 쉬워진다." },
    ],
    related: ["에이전트 루프", "메모리", "비용 최적화"],
  },

  메모리: {
    summary: "LLM은 요청 간에 아무것도 기억하지 못하므로, 에이전트의 기억은 애플리케이션이 설계해야 한다. 단기 메모리는 현재 대화의 컨텍스트(최근 메시지, 요약)이고, 장기 메모리는 파일·DB·벡터 저장소에 저장했다가 필요할 때 다시 불러오는 정보다. 무엇을 저장하고, 언제 불러오고, 언제 잊을지가 핵심이다.",
    level: "중급",
    tags: ["AI 에이전트", "메모리", "컨텍스트"],
    updated: "2026-12-10",
    analogy: "단기 메모리는 지금 책상 위에 펼쳐 둔 메모지이고, 장기 메모리는 서랍 속 업무 노트다. 책상이 꽉 차면 오래된 메모는 요약해서 노트에 옮기고, 필요할 때 노트에서 해당 페이지만 꺼내 본다.",
    why: "매번 \"저는 백엔드 개발자고 Java를 써요\"라고 다시 말해야 하는 비서는 불편하다. 반대로 모든 대화를 계속 컨텍스트에 넣으면 비용이 폭증하고 한도를 넘는다. 오래 일하는 에이전트는 작업 진행 상황을 외부에 기록해야 컨텍스트가 초기화돼도 이어서 일할 수 있다.",
    flow: [
      { title: "단기: 대화 버퍼", desc: "최근 N개 메시지를 그대로 유지한다." },
      { title: "단기: 요약·압축", desc: "오래된 대화는 요약으로 바꾸거나 서버 측 compaction을 쓴다." },
      { title: "장기: 저장", desc: "사용자 선호, 확정된 사실, 작업 진행 상황을 DB·파일·벡터 저장소에 쓴다." },
      { title: "장기: 회상", desc: "새 대화 시작이나 관련 질문 시 필요한 기억만 검색해 컨텍스트에 넣는다." },
      { title: "관리", desc: "틀린 기억 수정, 오래된 기억 만료, 사용자의 삭제 요청 처리를 지원한다." },
    ],
    flowNote: "Claude API는 모델이 파일 형태의 메모리를 직접 읽고 쓰는 memory 도구(memory_20250818)를 제공한다. 저장소 백엔드는 애플리케이션이 구현하므로, 저장 위치와 접근 권한을 직접 통제할 수 있다.",
    concepts: [
      { term: "단기 메모리", desc: "현재 요청의 컨텍스트 안에 있는 정보." },
      { term: "장기 메모리", desc: "외부 저장소에 보관되어 여러 세션에 걸쳐 유지되는 정보." },
      { term: "에피소드 vs 의미 기억", desc: "\"언제 무슨 일이 있었나\"(이벤트)와 \"무엇이 사실인가\"(지식)의 구분." },
      { term: "Memory Tool", desc: "모델이 메모리 디렉터리의 파일을 조회·생성·수정하도록 하는 도구." },
    ],
    code: [
      {
        file: "memory.ts",
        lang: "TypeScript",
        code: `// 장기 메모리: 사용자별 사실을 저장하고, 대화 시작 시 주입
async function buildSystem(userId: string) {
  const facts = await memoryRepo.findRelevant(userId, { limit: 10 }); // 최근·중요도 순
  return \`너는 개발 학습 도우미다.
<user_memory>
\${facts.map((f) => \`- \${f.text}\`).join("\\n")}
</user_memory>
위 정보는 참고용이며 사용자가 정정하면 그 내용을 우선한다.\`;
}

// 대화 후: 새로 알게 된 사실을 추출해 저장 (구조화 출력)
const extracted = await extractFacts(conversation); // [{ text, confidence }]
for (const f of extracted.filter((x) => x.confidence >= 0.8)) {
  await memoryRepo.upsert(userId, f.text);
}`,
      },
    ],
    points: [
      "LLM은 기억하지 않는다. 메모리는 애플리케이션이 저장하고 다시 넣어 주는 것이다.",
      "모든 것을 기억하기보다 쓸모 있는 사실과 진행 상황만 선별해 저장한다.",
      "회상할 때는 관련 있는 기억만 넣어 컨텍스트를 깨끗하게 유지한다.",
      "개인정보이므로 사용자가 기억을 확인·삭제할 수 있게 하고, 보관 기간을 정한다.",
    ],
    qa: [
      { q: "대화 전체를 벡터 DB에 넣고 검색하면 되지 않나요?", a: "가능하지만 잡음이 많아 정확한 회상이 어렵다. 대화에서 확정된 사실과 결정을 추출해 구조화해 저장하고, 원문은 필요할 때 참조하는 편이 품질과 비용 면에서 낫다." },
      { q: "긴 작업 중 컨텍스트가 초기화되면 어떻게 이어서 하나요?", a: "작업 계획, 완료한 단계, 다음 할 일, 중요한 발견을 진행 파일(예: progress.md)이나 DB에 주기적으로 기록하게 한다. 새 컨텍스트는 그 기록을 읽고 이어서 시작한다." },
    ],
    related: ["컨텍스트 윈도우", "에이전트 루프", "보안과 개인정보"],
  },

  가드레일: {
    summary: "가드레일은 LLM·에이전트가 허용 범위를 벗어나지 않도록 입력, 출력, 행동에 거는 안전장치다. 입력 단계의 주제·악용 필터, 출력 단계의 형식·민감정보·정책 검증, 행동 단계의 권한 제한·승인·예산 한도를 겹겹이 두어, 모델이 실수하거나 공격받아도 피해가 제한되게 한다.",
    level: "중급",
    tags: ["AI 에이전트", "보안", "가드레일"],
    updated: "2026-12-10",
    analogy: "산길 도로의 가드레일이다. 운전자가 대부분 잘 운전하더라도 한 번의 실수가 절벽 추락으로 이어지지 않게 막아 준다. 가드레일이 있다고 운전을 대충 해도 되는 것은 아니지만, 없으면 작은 실수가 큰 사고가 된다.",
    why: "모델은 확률적으로 동작하고, 프롬프트 인젝션에 속을 수 있으며, 가끔 정책을 어긴다. 고객에게 잘못된 환불 약속을 하거나, 개인정보를 노출하거나, 에이전트가 운영 DB를 지우는 일은 프롬프트만으로 막을 수 없다. 코드로 강제하는 경계가 필요하다.",
    flow: [
      { title: "입력 가드", desc: "요청 길이·빈도 제한, 서비스 범위 밖 주제 분류, 민감정보 마스킹을 한다." },
      { title: "모델 지시", desc: "시스템 프롬프트로 역할·금지 사항·모를 때의 행동을 정한다." },
      { title: "행동 가드", desc: "도구 화이트리스트, 사용자 권한 기반 실행, 위험 행동 사람 승인, 반복·예산 한도." },
      { title: "출력 가드", desc: "스키마 검증, 금지 표현·개인정보 검사, 근거 없는 약속 탐지, 필요 시 차단·재생성." },
      { title: "모니터링", desc: "가드레일 발동 로그를 수집하고 새로운 우회 패턴을 반영한다." },
    ],
    flowNote: "가드레일 검사에 또 다른 LLM(분류기)을 쓸 수 있지만, 그 역시 틀릴 수 있다. 권한·승인·예산처럼 코드로 강제할 수 있는 것은 코드로 강제하는 것이 우선이다.",
    concepts: [
      { term: "Defense in Depth", desc: "여러 겹의 독립적인 방어를 두어 하나가 뚫려도 막는 원칙." },
      { term: "최소 권한", desc: "에이전트에게 작업에 필요한 최소한의 도구와 데이터 접근만 주는 것." },
      { term: "Human-in-the-loop", desc: "되돌릴 수 없는 행동 전에 사람이 확인하는 단계." },
      { term: "refusal stop_reason", desc: "모델 측 안전 분류기가 요청을 거절했을 때의 종료 이유. 애플리케이션이 처리해야 한다." },
    ],
    code: [
      {
        file: "guarded-reply.ts",
        lang: "TypeScript",
        code: `async function guardedReply(userId: string, input: string) {
  // 1) 입력 가드
  if (input.length > 4000) return "질문이 너무 깁니다.";
  await rateLimiter.consume(userId);
  const masked = maskPII(input); // 카드번호·주민번호 등 마스킹

  // 2) 모델 호출
  const res = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 1024,
    system: SUPPORT_SYSTEM_PROMPT,
    messages: [{ role: "user", content: masked }],
  });
  if (res.stop_reason === "refusal") return "해당 요청은 도와드릴 수 없습니다.";

  const text = res.content.flatMap((b) => (b.type === "text" ? [b.text] : [])).join("");

  // 3) 출력 가드: 권한 밖 약속, 개인정보 노출 검사
  if (/전액\\s*환불|보상해\\s*드리겠/.test(text) || containsPII(text)) {
    audit.log("guardrail.blocked", { userId });
    return "담당자 확인이 필요한 내용이라 1:1 문의로 안내해 드리겠습니다.";
  }
  return text;
}`,
      },
    ],
    points: [
      "입력·행동·출력 각 단계에 독립적인 가드를 둔다.",
      "권한, 승인, 예산처럼 코드로 강제할 수 있는 것은 프롬프트가 아니라 코드로 강제한다.",
      "stop_reason이 refusal인 경우를 처리하는 UX를 준비한다.",
      "가드레일 발동 기록을 모니터링해 오탐과 우회를 계속 개선한다.",
    ],
    qa: [
      { q: "가드레일이 너무 엄격하면 쓸모가 없어지지 않나요?", a: "그렇다. 오탐이 많으면 사용자 경험이 나빠진다. 위험도에 따라 차등을 둔다. 정보 제공은 느슨하게, 금전·개인정보·되돌릴 수 없는 행동은 엄격하게 하고, 차단 대신 사람 상담 연결 같은 대안 경로를 준다." },
      { q: "에이전트가 위험한 명령을 실행하지 못하게 하려면?", a: "실행 환경을 샌드박스(컨테이너, 제한된 네트워크)로 격리하고, 명령·도구 화이트리스트를 두고, 삭제·배포·결제 같은 행동은 승인을 거치게 한다. 운영 자격 증명은 에이전트 환경에 두지 않는다." },
    ],
    related: ["프롬프트 인젝션 방어", "보안과 개인정보", "에이전트 루프"],
  },

  "코딩 에이전트 활용": {
    summary: "코딩 에이전트(Claude Code 등)는 저장소를 읽고, 명령을 실행하고, 파일을 수정하고, 테스트를 돌리며 개발 작업을 스스로 진행하는 도구다. 잘 활용하려면 명확한 목표와 완료 기준을 주고, 프로젝트 규칙을 문서(CLAUDE.md 등)로 알려 주고, 테스트·린트로 스스로 검증하게 하고, 결과를 사람이 리뷰하는 흐름을 만들어야 한다.",
    level: "기초",
    tags: ["AI 개발 도구", "코딩 에이전트", "생산성"],
    updated: "2026-12-10",
    analogy: "유능하지만 우리 팀에 처음 온 시니어 개발자에게 일을 맡기는 것과 같다. 실력은 좋지만 팀 규칙과 맥락을 모른다. 온보딩 문서와 명확한 작업 설명, 확인 방법을 주면 빠르게 성과를 내고, 결과는 코드 리뷰로 확인한다.",
    why: "\"이거 좀 고쳐 줘\"처럼 모호하게 맡기면 엉뚱한 파일을 바꾸거나 테스트 없이 끝내기 쉽다. 반대로 목표, 제약, 검증 방법을 주면 반복적인 구현·리팩터링·테스트 작성·버그 조사를 상당 부분 맡길 수 있다. 사람은 설계 판단과 리뷰에 집중하게 된다.",
    flow: [
      { title: "맥락 준비", desc: "CLAUDE.md 같은 파일에 빌드·테스트 명령, 코드 규칙, 디렉터리 구조, 금지 사항을 적어 둔다." },
      { title: "작업 지시", desc: "무엇을, 왜, 어디까지 할지와 완료 기준(테스트 통과, 특정 동작)을 구체적으로 준다." },
      { title: "계획 확인", desc: "큰 작업은 먼저 계획을 받아 방향을 검토한 뒤 구현을 맡긴다." },
      { title: "자가 검증", desc: "테스트·타입 체크·린트를 실행해 스스로 확인하게 한다." },
      { title: "리뷰·병합", desc: "변경 사항을 사람이 리뷰하고, 작은 PR 단위로 병합한다." },
    ],
    flowNote: "에이전트가 실행할 수 있는 명령과 접근 범위(권한 모드)를 프로젝트에 맞게 설정한다. 운영 자격 증명이나 되돌릴 수 없는 명령은 사람이 확인하도록 남겨 둔다.",
    concepts: [
      { term: "CLAUDE.md", desc: "Claude Code가 작업 시작 시 읽는 프로젝트 지침 파일. 팀 규칙과 명령을 담는다." },
      { term: "완료 기준", desc: "에이전트가 언제 작업이 끝났는지 판단할 수 있는 검증 가능한 조건." },
      { term: "권한 모드", desc: "에이전트가 어떤 명령을 승인 없이 실행할 수 있는지 정하는 설정." },
      { term: "서브 에이전트·스킬", desc: "반복되는 작업 절차를 재사용 가능한 지침으로 만들어 두는 기능." },
    ],
    code: [
      {
        file: "CLAUDE.md",
        lang: "Text",
        code: `# 프로젝트 지침

## 명령
- 빌드: ./gradlew build
- 테스트: ./gradlew test (변경한 모듈만: ./gradlew :order:test)
- 포맷: ./gradlew spotlessApply

## 규칙
- 패키지 구조: com.ygnote.{domain}.{api|domain|infra}
- 다른 도메인의 infra 패키지를 직접 참조하지 않는다 (이벤트 또는 공개 API 사용)
- 새 API는 통합 테스트(@SpringBootTest + Testcontainers)를 함께 작성한다
- DB 스키마 변경은 Flyway 마이그레이션 파일로만 한다

## 하지 말 것
- main 브랜치에 직접 푸시
- application-prod.yml 수정`,
      },
      {
        file: "task.txt",
        lang: "Text",
        code: `좋지 않은 지시
  "주문 취소 버그 고쳐 줘"

좋은 지시
  "부분 배송된 주문을 취소하면 이미 배송된 상품까지 환불되는 버그를 고쳐 줘.
   - 재현: OrderCancelServiceTest에 부분 배송 케이스가 없음 → 먼저 실패하는 테스트 추가
   - 기대: 미배송 상품만 환불, 배송된 상품은 반품 절차 안내 상태로
   - 범위: order 모듈만. 결제 모듈 API는 바꾸지 말 것
   - 완료: ./gradlew :order:test 통과, 변경 요약과 남은 위험 정리"`,
      },
    ],
    points: [
      "프로젝트 규칙과 명령을 문서로 남겨 두면 매번 설명할 필요가 없다.",
      "목표·범위·완료 기준을 구체적으로 주고, 검증 명령을 스스로 실행하게 한다.",
      "큰 작업은 계획 → 검토 → 구현 순서로 나누고, 결과는 작은 PR로 받는다.",
      "생성된 코드도 사람이 쓴 코드와 똑같이 리뷰하고 책임진다.",
    ],
    qa: [
      { q: "에이전트가 테스트를 고쳐서 통과시켜 버려요.", a: "지침에 \"테스트를 약화하거나 삭제하지 말 것, 실패하면 원인을 보고할 것\"을 명시하고, 리뷰에서 테스트 변경을 특히 주의 깊게 본다. 먼저 실패하는 테스트를 작성하게 하는 TDD 흐름도 효과적이다." },
      { q: "어떤 작업부터 맡기면 좋나요?", a: "범위가 명확하고 검증이 쉬운 작업부터 시작한다. 테스트 추가, 반복적인 리팩터링, 에러 로그 원인 조사, 문서화, 작은 기능 구현이 좋다. 익숙해지면 점점 큰 작업으로 넓힌다." },
    ],
    related: ["AI 코드 리뷰", "AI와 협업하는 워크플로", "에이전트 루프"],
  },

  "AI 코드 리뷰": {
    summary: "AI 코드 리뷰는 LLM이 PR의 변경 사항을 읽고 버그, 보안 문제, 규칙 위반, 개선점을 코멘트로 제안하는 방식이다. 사람 리뷰어의 1차 필터로 쓰면 반복적인 지적을 줄이고 리뷰 속도를 높일 수 있지만, 오탐과 맥락 부족이 있어 최종 판단은 사람이 한다.",
    level: "중급",
    tags: ["AI 개발 도구", "코드 리뷰", "CI"],
    updated: "2026-12-10",
    analogy: "원고를 편집장에게 보내기 전에 맞춤법·사실 확인 담당자가 먼저 훑어보는 것이다. 사소한 오류는 미리 걸러지고 편집장은 글의 방향과 구조에 집중할 수 있다. 다만 확인 담당자가 문맥을 몰라 잘못 고칠 때도 있으니 편집장이 최종 승인한다.",
    why: "리뷰 대기가 길어지면 개발 속도가 떨어지고, 리뷰어는 null 체크·네이밍 같은 반복 지적에 시간을 쓴다. AI 리뷰를 CI에 붙이면 PR이 열리자마자 기본 검토가 끝나고, 사람은 설계·도메인 로직에 집중할 수 있다.",
    flow: [
      { title: "트리거", desc: "PR 생성·업데이트 시 CI가 AI 리뷰를 실행한다." },
      { title: "컨텍스트 수집", desc: "diff, 관련 파일, PR 설명, 팀 리뷰 가이드(CLAUDE.md, 리뷰 규칙)를 모은다." },
      { title: "리뷰 생성", desc: "모델이 심각도와 함께 구체적인 라인별 코멘트를 만든다." },
      { title: "필터링", desc: "확신도가 낮거나 취향 차원의 지적은 줄여 잡음을 낮춘다." },
      { title: "사람 검토", desc: "작성자는 코멘트를 반영하거나 반박하고, 사람 리뷰어가 최종 승인한다." },
    ],
    flowNote: "AI 리뷰 결과는 \"참고 의견\"으로 표시하고 병합 차단 조건으로 쓰지 않는 것이 일반적이다. 오탐이 많으면 팀이 무시하게 되므로 규칙과 프롬프트를 지속적으로 조정한다.",
    concepts: [
      { term: "심각도 분류", desc: "버그·보안(높음), 성능·유지보수(중간), 스타일(낮음)로 지적을 구분하는 것." },
      { term: "리뷰 가이드", desc: "팀이 중요하게 보는 항목을 모델에 알려 주는 지침 문서." },
      { term: "오탐", desc: "문제가 아닌 것을 문제로 지적하는 것. 신뢰도를 떨어뜨리는 주원인." },
      { term: "정적 분석과의 역할 분담", desc: "규칙으로 잡히는 것은 린터·정적 분석, 맥락 판단이 필요한 것은 AI가 맡는다." },
    ],
    code: [
      {
        file: ".github/workflows/ai-review.yml",
        lang: "YAML",
        code: `name: AI Review
on:
  pull_request:
    types: [opened, synchronize]

permissions:
  contents: read
  pull-requests: write

jobs:
  review:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - name: Diff
        run: git diff origin/\${{ github.base_ref }}...HEAD > pr.diff
      - name: Review
        env:
          ANTHROPIC_API_KEY: \${{ secrets.ANTHROPIC_API_KEY }}
        run: node scripts/ai-review.mjs pr.diff   # 결과를 PR 코멘트로 게시`,
      },
      {
        file: "review-prompt.txt",
        lang: "Text",
        code: `너는 이 저장소의 코드 리뷰어다.
<review_guide>
- 우선순위: 1) 정확성 버그 2) 보안(인증·권한·인젝션) 3) 트랜잭션·동시성 4) 테스트 누락
- 스타일·네이밍은 린터가 담당하므로 지적하지 않는다
- 확실하지 않은 지적은 "질문" 형태로 남긴다
</review_guide>
각 지적은 파일:라인, 심각도(HIGH/MEDIUM/LOW), 문제, 근거, 수정 제안 순으로 쓴다.
문제가 없으면 "특이사항 없음"이라고만 쓴다.`,
      },
    ],
    points: [
      "AI 리뷰는 사람 리뷰를 대체하지 않고, 1차 필터와 보조 의견으로 쓴다.",
      "팀 리뷰 가이드를 주어 중요한 것에 집중하게 하고, 스타일은 린터에 맡긴다.",
      "오탐을 줄이도록 심각도와 확신도를 표시하고, 낮은 것은 걸러낸다.",
      "외부 기여자 PR에서 시크릿을 노출하지 않도록 워크플로 권한과 트리거를 주의한다.",
    ],
    qa: [
      { q: "AI 리뷰가 놓치는 것은 무엇인가요?", a: "요구사항과 맞는지, 도메인 규칙상 올바른지, 장기적인 설계 방향에 맞는지 같은 판단이다. diff만 보면 다른 파일과의 상호작용도 놓치기 쉽다. 이 부분이 사람 리뷰어의 몫이다." },
      { q: "코드를 외부 API로 보내도 되나요?", a: "회사 보안 정책을 먼저 확인한다. 데이터 보존·학습 사용 정책, 계약 조건(제로 데이터 보존 등)을 검토하고, 시크릿·개인정보가 포함된 파일은 리뷰 대상에서 제외한다." },
    ],
    related: ["코딩 에이전트 활용", "AI와 협업하는 워크플로", "보안과 개인정보"],
  },

  "AI와 협업하는 워크플로": {
    summary: "AI와 협업하는 워크플로는 개발 과정의 각 단계(탐색, 설계, 구현, 테스트, 리뷰, 문서화)에서 AI를 어디에 어떻게 쓰고, 사람은 무엇을 책임질지 정한 작업 방식이다. 핵심은 작업을 작게 나누고, 맥락을 문서로 공유하고, 모든 결과를 검증 가능한 형태로 받는 것이다.",
    level: "기초",
    tags: ["AI 개발 도구", "생산성", "워크플로"],
    updated: "2026-12-10",
    analogy: "주방장과 보조 셰프의 관계다. 보조 셰프(AI)는 재료 손질, 기본 소스, 반복 조리를 빠르게 처리하고, 주방장(개발자)은 메뉴 설계, 간 보기, 최종 플레이팅과 품질을 책임진다. 역할이 분명할수록 주방이 빨라진다.",
    why: "AI 도구를 그때그때 쓰면 생산성이 들쭉날쭉하고, 검증 없이 받아들인 코드가 쌓이면 나중에 큰 비용이 된다. 팀 차원에서 어디에 쓰고 어떻게 검증할지 정해 두면 속도와 품질을 함께 얻을 수 있다.",
    flow: [
      { title: "탐색", desc: "낯선 코드베이스 구조 파악, 라이브러리 비교, 에러 원인 후보 정리에 AI를 쓴다." },
      { title: "설계", desc: "요구사항을 설명하고 대안과 트레이드오프를 받아 사람이 결정한다. 결정은 문서로 남긴다." },
      { title: "구현", desc: "작은 단위로 나눠 맡기고, 테스트와 함께 받는다." },
      { title: "검증", desc: "테스트·타입 체크·린트·직접 실행으로 확인하고 코드 리뷰를 거친다." },
      { title: "기록", desc: "프로젝트 지침, 결정 기록, 반복 작업 절차를 문서·스킬로 정리해 다음 작업에 재사용한다." },
    ],
    flowNote: "AI가 쓴 코드도 최종 책임은 사람에게 있다. 이해하지 못한 코드는 병합하지 않는다는 원칙을 팀에서 합의해 두는 것이 좋다.",
    concepts: [
      { term: "작은 반복", desc: "작게 맡기고, 확인하고, 다음 단계로 가는 짧은 주기." },
      { term: "맥락 문서화", desc: "프로젝트 규칙·결정·용어를 문서로 남겨 AI와 사람이 함께 참고하는 것." },
      { term: "검증 가능성", desc: "결과를 테스트, 실행, 출처로 확인할 수 있는 형태로 받는 것." },
      { term: "책임 분리", desc: "AI는 제안·초안, 사람은 결정·승인·책임이라는 역할 구분." },
    ],
    code: [
      {
        file: "workflow.txt",
        lang: "Text",
        code: `기능 개발 예시: "쿠폰 중복 사용 방지"

1. 탐색 (AI)   : 쿠폰 사용 흐름 관련 클래스와 호출 경로 정리 요청
2. 설계 (사람) : 유니크 제약 vs 분산 락 중 결정 → ADR 문서 작성
                 (AI에게 두 방식의 장단점 비교를 먼저 받음)
3. 구현 (AI)   : "coupon_usage(user_id, coupon_id) 유니크 제약 + 예외 변환,
                  동시 요청 통합 테스트 포함" 으로 작업 지시
4. 검증 (사람) : 테스트 통과 확인, 동시성 테스트 직접 읽어 보기, 코드 리뷰
5. 기록 (AI)   : 변경 요약과 운영 시 주의점 PR 설명 초안 작성 → 사람이 수정`,
      },
    ],
    points: [
      "AI는 탐색·초안·반복 작업에, 사람은 결정·검증·책임에 집중한다.",
      "작업을 작게 나누고 결과를 테스트와 함께 받는다.",
      "프로젝트 맥락을 문서로 남기면 AI와 팀원 모두의 생산성이 오른다.",
      "이해하지 못한 코드는 병합하지 않는다.",
    ],
    qa: [
      { q: "AI에 의존하면 실력이 늘지 않을까 걱정돼요.", a: "AI 결과를 그대로 붙여 넣기만 하면 그럴 수 있다. 왜 그렇게 했는지 설명을 요구하고, 대안을 비교하게 하고, 핵심 로직은 직접 써 보는 식으로 학습 도구로 활용하면 오히려 빠르게 배울 수 있다." },
      { q: "팀에 AI 도구를 도입할 때 무엇부터 정하나요?", a: "보안 정책(어떤 코드·데이터를 보내도 되는지), 사용 범위, 리뷰 원칙, 프로젝트 지침 문서를 먼저 정한다. 작은 팀이나 작업에서 시범 적용하고 효과를 측정한 뒤 넓힌다." },
    ],
    related: ["코딩 에이전트 활용", "AI 코드 리뷰", "Evals"],
  },

  Evals: {
    summary: "Evals는 LLM 기능의 품질을 측정하는 자동화된 평가 세트와 실행 체계다. 대표 입력, 기대 결과 또는 채점 기준, 채점 방법(정확 일치, 코드 검사, LLM 채점)으로 구성되며, 프롬프트·모델·RAG 설정을 바꿀 때마다 실행해 개선과 회귀를 숫자로 확인한다. LLM 애플리케이션의 단위 테스트에 해당한다.",
    level: "중급",
    tags: ["운영", "평가", "Evals"],
    updated: "2026-12-10",
    analogy: "요리사가 새 레시피를 메뉴에 올리기 전에 단골 손님 20명에게 시식을 받는 것이다. 매번 같은 손님(평가 세트)에게 같은 기준(채점표)으로 평가받아야 레시피를 바꿨을 때 정말 좋아졌는지 알 수 있다.",
    why: "프롬프트 한 줄을 고치면 어떤 질문은 좋아지고 다른 질문은 나빠진다. 몇 개 예시를 눈으로 확인하는 \"느낌 테스트\"로는 회귀를 놓친다. 모델 업그레이드, 비용 절감을 위한 모델·effort 변경도 Evals 없이는 안전하게 결정할 수 없다.",
    flow: [
      { title: "목표 정의", desc: "이 기능에서 \"좋은 결과\"가 무엇인지 기준을 정한다." },
      { title: "데이터 수집", desc: "실제 사용자 입력, 경계 사례, 과거 실패 사례로 50~수백 개를 만든다." },
      { title: "채점 방법", desc: "정답이 명확하면 코드 채점, 서술형이면 루브릭 + LLM 채점, 일부는 사람 검수." },
      { title: "실행·기록", desc: "변경마다 전체 세트를 실행하고 점수, 비용, 지연을 함께 기록한다." },
      { title: "분석·반복", desc: "점수뿐 아니라 실패 사례를 직접 읽고 원인을 고친다. 새 실패는 세트에 추가한다." },
    ],
    flowNote: "평가 세트에 맞춰 프롬프트를 계속 고치면 그 세트에만 과적합될 수 있다. 개발용 세트와 최종 확인용 세트를 나누는 것이 좋다.",
    concepts: [
      { term: "Golden Set", desc: "입력과 기대 결과를 사람이 검수해 만든 기준 평가 데이터." },
      { term: "코드 채점", desc: "정확 일치, JSON 스키마, 정규식, 테스트 실행 등 프로그램으로 판정하는 방법." },
      { term: "LLM-as-judge", desc: "루브릭을 준 LLM이 결과를 채점하는 방법. 사람 판단과의 일치도를 점검해야 한다." },
      { term: "회귀", desc: "변경 후 이전에 잘 되던 케이스가 나빠지는 것." },
    ],
    code: [
      {
        file: "evals/classify.jsonl",
        lang: "JSON",
        code: `{"id": "c1", "input": "카드 결제가 두 번 됐어요", "expected": "BILLING"}
{"id": "c2", "input": "결제 버튼 누르면 앱이 꺼져요", "expected": "BUG"}
{"id": "c3", "input": "영수증 재발급은 어디서?", "expected": "BILLING"}
{"id": "c4", "input": "오늘 날씨 어때요?", "expected": "OTHER"}`,
      },
      {
        file: "run-evals.ts",
        lang: "TypeScript",
        code: `import fs from "node:fs";

type Case = { id: string; input: string; expected: string };
const cases: Case[] = fs.readFileSync("evals/classify.jsonl", "utf8")
  .trim().split("\\n").map((l) => JSON.parse(l));

let pass = 0;
const failures: string[] = [];
for (const c of cases) {
  const got = await classify(c.input);        // 평가 대상 기능
  if (got === c.expected) pass++;
  else failures.push(\`\${c.id}: expected=\${c.expected} got=\${got}\`);
}

console.log(\`accuracy \${(pass / cases.length * 100).toFixed(1)}% (\${pass}/\${cases.length})\`);
console.log(failures.join("\\n"));
if (pass / cases.length < 0.9) process.exit(1); // CI에서 회귀 차단`,
      },
    ],
    points: [
      "LLM 기능에도 테스트가 필요하다. Evals가 그 역할을 한다.",
      "실제 입력과 과거 실패 사례로 평가 세트를 만들고 계속 늘린다.",
      "점수와 함께 비용·지연을 기록해 모델·effort 선택의 근거로 쓴다.",
      "점수만 보지 말고 실패 사례를 직접 읽는다.",
    ],
    qa: [
      { q: "평가할 때마다 비용이 드는데 괜찮나요?", a: "세트 크기와 실행 빈도를 조절한다. PR마다 작은 스모크 세트(20~50개), 병합 전이나 야간에 전체 세트를 돌리는 식으로 나눈다. 실서비스 사고 비용에 비하면 대부분 충분히 싸다." },
      { q: "LLM 채점기를 믿어도 되나요?", a: "무조건 믿지 않는다. 사람이 채점한 표본과 비교해 일치도를 확인하고, 루브릭을 구체적인 예/아니오 질문들로 쪼개면 일관성이 오른다. 채점기 모델과 프롬프트도 버전 관리한다." },
    ],
    related: ["평가 지표", "RAG 평가 지표", "관측과 트레이싱"],
  },

  "관측과 트레이싱": {
    summary: "LLM 애플리케이션의 관측은 각 호출의 입력, 출력, 모델, 토큰 사용량, 지연, 비용, 도구 호출, 에러를 기록하고 하나의 사용자 요청 단위로 묶어 보는 것이다. 에이전트처럼 여러 번 호출하는 구조에서는 OpenTelemetry 트레이스로 전체 흐름과 병목, 비용 발생 지점을 추적한다.",
    level: "중급",
    tags: ["운영", "관측", "OpenTelemetry"],
    updated: "2026-12-10",
    analogy: "블랙박스와 운행 기록계를 함께 단 택시다. 어느 경로로 갔는지(트레이스), 구간마다 얼마나 걸렸는지(지연), 요금이 얼마 나왔는지(비용), 무슨 대화가 오갔는지(입출력)를 나중에 되짚어 볼 수 있다.",
    why: "\"AI가 이상한 답을 했어요\"라는 신고가 들어왔을 때 그 요청의 프롬프트, 검색된 문서, 도구 호출, 모델 응답을 볼 수 없으면 원인을 찾을 수 없다. 에이전트 비용이 갑자기 늘었을 때도 어떤 단계에서 토큰이 폭증했는지 알아야 고칠 수 있다.",
    flow: [
      { title: "호출 계측", desc: "모든 LLM 호출에 모델, effort, 입력·출력·캐시 토큰, 지연, stop_reason을 기록한다." },
      { title: "트레이스 연결", desc: "사용자 요청 → 검색 → LLM 호출 → 도구 실행을 하나의 trace로 묶는다." },
      { title: "콘텐츠 기록 정책", desc: "프롬프트·응답 원문은 디버깅에 유용하지만 개인정보가 있으므로 마스킹·샘플링·보관 기간을 정한다." },
      { title: "지표·대시보드", desc: "기능별 비용, p95 지연, 에러율, refusal 비율, 캐시 적중률을 본다." },
      { title: "피드백 연결", desc: "사용자 피드백(좋아요/싫어요)을 trace에 연결해 실패 사례를 Evals로 옮긴다." },
    ],
    flowNote: "OpenTelemetry는 GenAI 시맨틱 규칙(gen_ai.* 속성)을 정의하고 있고, Anthropic SDK도 OpenTelemetry 계측을 지원한다. 기존 APM·트레이싱 백엔드에 함께 모을 수 있다.",
    concepts: [
      { term: "Trace / Span", desc: "요청 전체 흐름 / 그 안의 개별 작업(LLM 호출, 도구 실행) 단위." },
      { term: "gen_ai 속성", desc: "모델명, 토큰 수 등 생성형 AI 호출을 표현하는 OpenTelemetry 표준 속성." },
      { term: "캐시 적중률", desc: "cache_read 토큰 비율. 비용 최적화의 핵심 지표." },
      { term: "피드백 루프", desc: "운영 중 발견한 실패를 평가 세트로 옮겨 재발을 막는 과정." },
    ],
    code: [
      {
        file: "traced-llm.ts",
        lang: "TypeScript",
        code: `import { trace, SpanStatusCode } from "@opentelemetry/api";

const tracer = trace.getTracer("support-bot");

export async function tracedCreate(params: Anthropic.MessageCreateParamsNonStreaming) {
  return tracer.startActiveSpan("chat " + params.model, async (span) => {
    span.setAttribute("gen_ai.operation.name", "chat");
    span.setAttribute("gen_ai.request.model", params.model);
    const start = Date.now();
    try {
      const res = await client.messages.create(params);
      span.setAttributes({
        "gen_ai.usage.input_tokens": res.usage.input_tokens,
        "gen_ai.usage.output_tokens": res.usage.output_tokens,
        "app.cache_read_tokens": res.usage.cache_read_input_tokens ?? 0,
        "app.stop_reason": res.stop_reason ?? "",
        "app.latency_ms": Date.now() - start,
      });
      return res;
    } catch (e) {
      span.recordException(e as Error);
      span.setStatus({ code: SpanStatusCode.ERROR });
      throw e;
    } finally {
      span.end();
    }
  });
}`,
      },
    ],
    points: [
      "모든 LLM 호출의 모델, 토큰, 지연, 종료 이유를 기록한다.",
      "에이전트·RAG는 요청 단위 트레이스로 묶어 전체 흐름을 본다.",
      "프롬프트·응답 원문 기록은 개인정보 정책에 맞게 마스킹·보관 기간을 정한다.",
      "사용자 피드백과 트레이스를 연결해 실패 사례를 Evals로 옮긴다.",
    ],
    qa: [
      { q: "프롬프트 원문까지 다 저장해야 하나요?", a: "디버깅에는 매우 유용하지만 개인정보와 비용 문제가 있다. 개발·스테이징은 전체 기록, 운영은 샘플링하거나 마스킹 후 저장하고, 보관 기간을 짧게 두는 식으로 균형을 잡는다." },
      { q: "전용 LLM 관측 도구를 써야 하나요?", a: "이미 OpenTelemetry 기반 트레이싱을 쓰고 있다면 같은 체계에 gen_ai 속성을 추가하는 것으로 시작할 수 있다. 프롬프트 비교, 평가 연동 같은 기능이 필요해지면 LLM 전용 관측 도구를 검토한다." },
    ],
    related: ["Evals", "비용 최적화", "보안과 개인정보"],
  },

  "보안과 개인정보": {
    summary: "LLM 서비스의 보안은 API 키·자격 증명 보호, 외부로 보내는 데이터 통제, 개인정보 최소화, 프롬프트 인젝션 대응, 모델 출력의 안전한 처리, 그리고 로그·메모리에 남는 데이터 관리까지 포함한다. 제공사의 데이터 보존·학습 정책과 계약 조건을 확인하고, 민감정보는 보내지 않거나 마스킹하는 것이 기본이다.",
    level: "중급",
    tags: ["운영", "보안", "개인정보"],
    updated: "2026-12-10",
    analogy: "외부 번역 업체에 문서를 맡길 때와 같다. 계약서에 비밀 유지 조항이 있는지, 번역 후 문서를 언제 파기하는지 확인하고, 꼭 필요 없는 주민번호나 계좌번호는 가리고 보낸다. 번역본을 받은 뒤에도 그대로 고객에게 보내기 전에 검토한다.",
    why: "고객 상담 내용, 소스 코드, 계약서를 LLM에 보내는 순간 데이터가 회사 밖으로 나간다. API 키가 유출되면 막대한 비용이 청구되고, 모델이 다른 사용자의 정보를 응답에 섞거나 인젝션으로 데이터를 유출하면 법적 문제가 된다.",
    flow: [
      { title: "데이터 분류", desc: "어떤 데이터(공개, 내부, 개인정보, 기밀)를 LLM에 보내도 되는지 정책을 정한다." },
      { title: "최소화·마스킹", desc: "필요한 필드만 보내고, 이름·연락처·카드번호 등은 토큰화하거나 가린다." },
      { title: "자격 증명 보호", desc: "API 키는 서버의 시크릿 매니저에 두고, 키를 기능·환경별로 분리하고 주기적으로 교체한다." },
      { title: "권한 분리", desc: "RAG·도구 조회는 요청한 사용자의 권한으로만 수행해 다른 사람 데이터가 섞이지 않게 한다." },
      { title: "출력·로그 관리", desc: "출력을 HTML로 렌더링할 때 XSS를 막고, 로그·메모리에 남는 데이터의 보관 기간과 삭제 절차를 정한다." },
    ],
    flowNote: "제공사마다 API 데이터 보존 기간, 학습 사용 여부, 제로 데이터 보존(ZDR) 같은 옵션이 다르고, 일부 기능·모델은 ZDR 대상이 아니다. 도입 전에 계약과 문서를 확인한다.",
    concepts: [
      { term: "PII", desc: "개인 식별 정보. 이름, 연락처, 주민번호, 계좌번호 등." },
      { term: "데이터 보존 정책", desc: "제공사가 요청·응답 데이터를 얼마나, 어떤 목적으로 보관하는지." },
      { term: "권한 전파", desc: "LLM이 데이터를 조회할 때 최종 사용자의 권한을 그대로 적용하는 것." },
      { term: "출력 이스케이프", desc: "모델 출력을 HTML·SQL·셸에 넣을 때 인젝션을 막기 위한 처리." },
    ],
    code: [
      {
        file: "PiiMasker.java",
        lang: "Spring Boot 3",
        code: `@Component
public class PiiMasker {
    private static final Pattern PHONE = Pattern.compile("01[016789]-?\\\\d{3,4}-?\\\\d{4}");
    private static final Pattern EMAIL = Pattern.compile("[\\\\w.+-]+@[\\\\w-]+\\\\.[\\\\w.]+");
    private static final Pattern CARD  = Pattern.compile("\\\\b(?:\\\\d{4}-?){3}\\\\d{4}\\\\b");

    public String mask(String text) {
        String r = PHONE.matcher(text).replaceAll("[전화번호]");
        r = EMAIL.matcher(r).replaceAll("[이메일]");
        return CARD.matcher(r).replaceAll("[카드번호]");
    }
}

// 사용: LLM에 보내기 전
String safe = piiMasker.mask(customerMessage);`,
      },
      {
        file: "render.tsx",
        lang: "TypeScript",
        code: `// 모델 출력은 신뢰할 수 없는 입력으로 취급한다
// ✗ <div dangerouslySetInnerHTML={{ __html: llmOutput }} />
// ✓ 마크다운을 렌더링한다면 sanitize 옵션이 있는 렌더러를 쓰고,
//   외부 이미지·링크는 허용 도메인만 표시 (데이터 유출 채널 차단)
<ReactMarkdown
  rehypePlugins={[rehypeSanitize]}
  urlTransform={(url) => (isAllowedDomain(url) ? url : "")}
>
  {llmOutput}
</ReactMarkdown>`,
      },
    ],
    points: [
      "LLM에 보내는 데이터는 외부 전송이다. 데이터 분류와 정책을 먼저 정한다.",
      "개인정보는 꼭 필요할 때만, 마스킹·최소화해서 보낸다.",
      "API 키는 서버 시크릿으로 관리하고, 브라우저·저장소에 노출하지 않는다.",
      "모델 출력은 신뢰할 수 없는 입력으로 다뤄 이스케이프·검증한다.",
    ],
    qa: [
      { q: "API로 보낸 데이터가 모델 학습에 쓰이나요?", a: "제공사와 계약 형태에 따라 다르다. 주요 제공사의 상용 API는 기본적으로 학습에 쓰지 않는다고 밝히고 있지만, 보존 기간과 예외 조건이 있으므로 사용하는 서비스의 최신 정책과 계약서를 직접 확인한다." },
      { q: "사내 문서 RAG에서 권한은 어떻게 지키나요?", a: "색인할 때 문서별 접근 권한(부서, 그룹, 사용자)을 메타데이터로 저장하고, 검색할 때 요청 사용자의 권한으로 필터링한다. LLM에게 \"권한 없는 내용은 말하지 마\"라고 지시하는 것만으로는 안 된다." },
    ],
    related: ["프롬프트 인젝션 방어", "가드레일", "관측과 트레이싱"],
  },

  "비용 최적화": {
    summary: "LLM 비용 최적화는 품질을 유지하면서 작업당 비용을 낮추는 일이다. 측정 → 공짜 개선(캐싱, 불필요한 입력 제거, 출력 길이 관리, 배치 처리) → 트레이드오프(effort 조정, 작은 모델, 라우팅) 순서로 진행하고, 모든 변경은 Evals로 품질을 확인하며 작업 완료 단위 비용으로 비교한다.",
    level: "심화",
    tags: ["운영", "비용", "최적화"],
    updated: "2026-12-10",
    analogy: "회사 경비 절감과 같다. 먼저 어디에 돈이 나가는지 장부를 보고, 낭비(불필요한 출장, 중복 구독)부터 없앤다. 그다음에야 품질에 영향이 있을 수 있는 항목(더 싼 협력사)을 시험적으로 바꿔 보고 결과를 확인한다.",
    why: "LLM 비용은 트래픽, 컨텍스트 길이, 에이전트 반복 횟수에 비례해 빠르게 늘어난다. 무작정 싼 모델로 바꾸면 재시도와 품질 저하로 오히려 손해일 수 있다. 데이터에 기반해 효과가 큰 순서대로 줄여야 한다.",
    flow: [
      { title: "프로파일링", desc: "기능·모델별 입력·출력·캐시 토큰과 비용, 호출 횟수를 집계해 큰 항목을 찾는다." },
      { title: "캐싱", desc: "고정 prefix를 정리해 캐시 적중률을 높인다. 보통 가장 큰 공짜 개선이다." },
      { title: "입력·출력 다이어트", desc: "중복 문서, 쓰지 않는 도구 정의, 지나치게 긴 대화 기록을 줄이고, 응답 길이를 지시한다." },
      { title: "배치", desc: "실시간이 아닌 작업은 Batch API로 옮겨 50% 절감한다." },
      { title: "트레이드오프 실험", desc: "경로별로 effort를 낮추거나 작은 모델을 Evals로 시험하고, 작업당 비용과 품질을 비교한다." },
    ],
    flowNote: "여러 모델을 섞는 라우팅·캐스케이드를 만들기 전에, 가장 좋은 모델에서 effort만 낮춘 경우를 먼저 측정한다. 단일 모델이 캐시를 공유해 더 싸고 단순한 경우가 많다.",
    concepts: [
      { term: "작업당 비용", desc: "사용자 작업 하나를 끝내는 데 든 모든 호출 비용의 합. 요청당 비용보다 정확한 기준." },
      { term: "Effort 튜닝", desc: "작업 난이도에 맞춰 사고 깊이를 낮춰 토큰을 줄이는 방법." },
      { term: "모델 라우팅", desc: "요청 난이도에 따라 다른 모델로 보내는 구조. 캐시 분산과 복잡도 증가를 고려해야 한다." },
      { term: "프롬프트 압축", desc: "같은 의미를 더 적은 토큰으로 전달하도록 지시·문서를 정리하는 것." },
    ],
    code: [
      {
        file: "cost-report.sql",
        lang: "Text",
        code: `-- LLM 호출 로그에서 기능별 일일 비용 상위 항목
SELECT feature,
       model,
       COUNT(*)                                 AS calls,
       SUM(input_tokens)          / 1e6         AS input_mtok,
       SUM(cache_read_tokens)     / 1e6         AS cache_read_mtok,
       SUM(output_tokens)         / 1e6         AS output_mtok,
       SUM(cost_usd)                            AS cost_usd,
       SUM(cache_read_tokens)::float
         / NULLIF(SUM(input_tokens + cache_read_tokens), 0) AS cache_hit_ratio
FROM llm_call_log
WHERE called_at >= now() - interval '1 day'
GROUP BY feature, model
ORDER BY cost_usd DESC
LIMIT 10;`,
      },
      {
        file: "checklist.txt",
        lang: "Text",
        code: `비용 절감 체크리스트 (위에서부터 순서대로)
[ ] 기능별 비용 대시보드가 있는가
[ ] 캐시 적중률이 낮은 기능의 prefix에 가변 값(시각, ID)이 섞여 있지 않은가
[ ] 요청마다 쓰지 않는 도구 정의·문서를 보내고 있지 않은가
[ ] 응답 길이를 지시했는가 (출력 토큰이 입력보다 비싸다)
[ ] 실시간이 아닌 작업을 Batch API로 옮겼는가
[ ] 단순 작업 경로의 effort를 낮추고 Evals로 품질을 확인했는가
[ ] 사용자·기능별 한도와 예산 알람이 있는가`,
      },
    ],
    points: [
      "먼저 측정하고, 비용이 큰 기능부터 손댄다.",
      "캐싱·입력 정리·출력 길이·배치처럼 품질 손실 없는 개선을 먼저 한다.",
      "모델·effort 변경은 Evals로 품질을 확인하고 작업당 비용으로 비교한다.",
      "한도와 예산 알람으로 예상치 못한 비용 폭증을 조기에 잡는다.",
    ],
    qa: [
      { q: "에이전트 비용이 너무 많이 나와요.", a: "턴마다 누적되는 도구 결과가 주범인 경우가 많다. 오래된 도구 결과를 지우거나 요약하고(context editing·compaction), 도구 결과를 필요한 필드만 돌려주게 하고, 최대 반복과 작업 예산을 둔다. 하위 작업은 낮은 effort로 처리한다." },
      { q: "작은 모델로 바꿨더니 비용이 별로 안 줄었어요.", a: "작은 모델이 실패해 재시도하거나, 더 많은 턴이 필요해 총 토큰이 늘었을 수 있다. 요청당이 아니라 작업 완료 기준으로 비용과 성공률을 함께 비교한다." },
    ],
    related: ["비용과 토큰 관리", "프롬프트 캐싱", "Evals", "관측과 트레이싱"],
  },
};
