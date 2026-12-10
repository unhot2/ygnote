import type { Article } from "../types";

/** AI 탭: LLM API 활용 · RAG */
export const AI_API_RAG_ARTICLES: Record<string, Article> = {
  "API 호출 기초": {
    summary: "LLM API는 HTTP로 모델에게 메시지를 보내고 응답을 받는 방식이다. Claude의 Messages API는 model, max_tokens, system, messages(사용자·어시스턴트 턴 배열)를 보내고, content 블록 배열과 stop_reason, usage(토큰 사용량)를 돌려준다. 공식 SDK를 쓰면 인증, 재시도, 타임아웃, 타입을 대신 처리해 준다.",
    level: "기초",
    tags: ["LLM API", "Claude", "SDK"],
    updated: "2026-12-10",
    analogy: "택배 접수 창구다. 받는 사람(model), 상자 크기 제한(max_tokens), 주의사항 메모(system), 내용물(messages)을 적어 보내면, 결과물(content)과 함께 왜 배송이 끝났는지(stop_reason), 요금 계산서(usage)가 돌아온다.",
    why: "API는 상태가 없어서 대화 기록을 매번 함께 보내야 하고, 응답이 여러 블록(text, thinking, tool_use)으로 오며, 잘림·거절·도구 호출 같은 종료 이유를 확인해야 한다. 이 기본 구조를 정확히 알아야 스트리밍, 도구 사용, 캐싱으로 확장할 수 있다.",
    flow: [
      { title: "인증", desc: "API 키를 환경 변수(ANTHROPIC_API_KEY)로 두거나 ant auth login으로 로그인한다. 코드에 키를 하드코딩하지 않는다." },
      { title: "요청 구성", desc: "model, max_tokens, system, messages를 채운다. 첫 메시지는 user여야 한다." },
      { title: "응답 처리", desc: "content 배열을 순회하며 type이 text인 블록을 읽는다." },
      { title: "종료 이유 확인", desc: "stop_reason이 end_turn인지, max_tokens로 잘렸는지, refusal인지, tool_use인지 확인한다." },
      { title: "에러 처리", desc: "SDK의 타입별 예외(RateLimitError 등)로 처리한다. SDK는 기본 2회 자동 재시도한다." },
    ],
    flowNote: "모델 ID는 날짜 접미사 없이 문서에 있는 정확한 문자열을 쓴다. 예: claude-opus-5-5, claude-sonnet-5-5, claude-haiku-5-5.",
    concepts: [
      { term: "messages", desc: "user와 assistant가 번갈아 나오는 대화 배열. 서버는 기억하지 않으므로 매번 보낸다." },
      { term: "content 블록", desc: "응답 내용의 단위. text, thinking, tool_use 등 type으로 구분한다." },
      { term: "stop_reason", desc: "생성이 멈춘 이유. end_turn, max_tokens, tool_use, refusal 등." },
      { term: "usage", desc: "input_tokens, output_tokens, 캐시 관련 토큰 수. 비용 계산의 기준." },
    ],
    code: [
      {
        file: "basic.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

try {
  const res = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 2048,
    system: "너는 백엔드 개발 멘토다. 핵심만 간결하게 답한다.",
    messages: [{ role: "user", content: "인덱스가 왜 조회를 빠르게 하나요?" }],
  });

  if (res.stop_reason === "max_tokens") console.warn("응답이 잘렸습니다");
  if (res.stop_reason === "refusal") console.warn("요청이 거절되었습니다", res.stop_details);

  for (const block of res.content) {
    if (block.type === "text") console.log(block.text);
  }
  console.log(res.usage); // { input_tokens, output_tokens, ... }
} catch (e) {
  if (e instanceof Anthropic.RateLimitError) console.error("요청 한도 초과, 잠시 후 재시도");
  else if (e instanceof Anthropic.APIError) console.error(e.status, e.message);
  else throw e;
}`,
      },
      {
        file: "curl.sh",
        lang: "Shell",
        code: `curl https://api.anthropic.com/v1/messages \\
  -H "x-api-key: $ANTHROPIC_API_KEY" \\
  -H "anthropic-version: 2023-06-01" \\
  -H "content-type: application/json" \\
  -d '{
    "model": "claude-opus-5-5",
    "max_tokens": 1024,
    "messages": [{"role": "user", "content": "안녕"}]
  }'`,
      },
    ],
    points: [
      "API는 상태가 없다. 대화 기록은 클라이언트가 관리해 매번 보낸다.",
      "응답은 블록 배열이다. type으로 좁혀서 text를 읽는다.",
      "stop_reason을 항상 확인해 잘림과 거절을 처리한다.",
      "API 키는 환경 변수나 시크릿 매니저로 관리하고, 서버 측에서만 호출한다. 브라우저에 키를 노출하지 않는다.",
    ],
    qa: [
      { q: "프런트엔드에서 바로 API를 호출해도 되나요?", a: "안 된다. API 키가 노출되어 누구나 내 계정으로 호출할 수 있다. 백엔드에 엔드포인트를 두고 인증·요청 제한을 건 뒤 서버에서 호출한다." },
      { q: "어떤 모델을 골라야 하나요?", a: "품질이 중요한 기본 작업은 Opus 계열, 대량·저지연 작업은 Sonnet·Haiku 계열을 고려한다. 실제 작업 표본으로 품질·비용·지연을 비교하고, 같은 모델에서 effort를 낮추는 방법도 함께 측정한다." },
    ],
    related: ["스트리밍", "도구 사용", "비용과 토큰 관리", "Spring AI로 LLM 연동"],
  },

  스트리밍: {
    summary: "스트리밍은 응답이 다 만들어질 때까지 기다리지 않고 생성되는 토큰을 SSE(Server-Sent Events)로 조금씩 받는 방식이다. 사용자는 첫 글자를 빨리 보고(TTFT 단축), 긴 응답에서도 HTTP 타임아웃을 피할 수 있다. 채팅 UI와 긴 출력에는 기본으로 쓴다.",
    level: "중급",
    tags: ["LLM API", "스트리밍", "SSE"],
    updated: "2026-12-10",
    analogy: "편지를 다 쓴 다음 보내는 대신 전화로 한 문장씩 불러 주는 것이다. 전체 내용이 전달되는 시간은 비슷해도 듣는 사람은 바로 내용을 듣기 시작한다.",
    why: "긴 답변은 생성에 수십 초가 걸린다. 그동안 빈 화면을 보여 주면 사용자는 고장 났다고 느낀다. 또 max_tokens가 큰 비스트리밍 요청은 HTTP 타임아웃에 걸릴 수 있다. 스트리밍은 체감 속도와 안정성을 함께 해결한다.",
    flow: [
      { title: "스트림 요청", desc: "SDK의 messages.stream() 또는 stream: true로 요청한다." },
      { title: "이벤트 수신", desc: "message_start → content_block_start → content_block_delta(여러 번) → content_block_stop → message_delta → message_stop 순으로 이벤트가 온다." },
      { title: "텍스트 표시", desc: "text_delta 이벤트의 조각을 화면에 이어 붙인다." },
      { title: "최종 메시지", desc: "끝나면 finalMessage()로 완성된 메시지와 usage, stop_reason을 얻는다." },
      { title: "클라이언트 전달", desc: "백엔드는 받은 조각을 SSE나 WebSocket으로 브라우저에 중계한다." },
    ],
    flowNote: "SDK는 긴 출력(예: max_tokens 수만 이상)에서 스트리밍을 요구하기도 한다. 이벤트를 직접 다룰 필요가 없으면 stream + finalMessage() 조합이 가장 간단하다.",
    concepts: [
      { term: "SSE", desc: "서버가 HTTP 연결을 유지하며 텍스트 이벤트를 계속 보내는 표준 방식." },
      { term: "TTFT", desc: "Time To First Token. 첫 토큰이 도착하기까지 걸린 시간. 체감 속도의 핵심 지표." },
      { term: "text_delta", desc: "텍스트 블록에 추가되는 조각을 담은 이벤트." },
      { term: "finalMessage()", desc: "스트림을 끝까지 받아 완성된 메시지를 돌려주는 SDK 헬퍼." },
    ],
    code: [
      {
        file: "stream.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const stream = client.messages.stream({
  model: "claude-opus-5-5",
  max_tokens: 32000,
  messages: [{ role: "user", content: "Spring 트랜잭션 전파 속성을 정리해 줘" }],
});

// 조각이 도착할 때마다 출력
for await (const event of stream) {
  if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
    process.stdout.write(event.delta.text);
  }
}

const final = await stream.finalMessage();
console.log("\\n", final.stop_reason, final.usage);`,
      },
      {
        file: "route.ts",
        lang: "TypeScript",
        code: `// Next.js Route Handler: 브라우저로 텍스트 스트림 중계
import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

export async function POST(req: Request) {
  const { question } = await req.json();
  const stream = client.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: 8000,
    messages: [{ role: "user", content: question }],
  });

  const body = new ReadableStream({
    async start(controller) {
      const enc = new TextEncoder();
      stream.on("text", (text) => controller.enqueue(enc.encode(text)));
      await stream.finalMessage();
      controller.close();
    },
    cancel() {
      stream.abort(); // 사용자가 페이지를 닫으면 생성 중단 → 비용 절약
    },
  });

  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}`,
      },
    ],
    points: [
      "채팅 UI와 긴 출력은 스트리밍을 기본으로 한다.",
      "사용자가 연결을 끊으면 스트림을 abort해 불필요한 토큰 생성을 멈춘다.",
      "스트림 중간에 오류가 날 수 있으므로 부분 결과 처리와 재시도 UX를 준비한다.",
      "프록시·로드밸런서의 버퍼링과 유휴 타임아웃 설정이 SSE를 막지 않는지 확인한다.",
    ],
    qa: [
      { q: "스트리밍하면 비용이 달라지나요?", a: "같은 토큰을 생성하므로 비용은 같다. 다만 사용자가 중간에 닫았을 때 abort하면 나머지 생성을 멈출 수 있어 오히려 절약될 수 있다." },
      { q: "Nginx 뒤에서 스트리밍이 한 번에 몰려서 와요.", a: "Nginx가 응답을 버퍼링하기 때문이다. 해당 location에 proxy_buffering off를 설정하거나 응답 헤더에 X-Accel-Buffering: no를 넣는다." },
    ],
    related: ["API 호출 기초", "도구 사용", "비용과 토큰 관리"],
  },

  "도구 사용": {
    summary: "도구 사용(Tool Use, Function Calling)은 개발자가 정의한 함수의 이름·설명·입력 스키마를 모델에 알려 주고, 모델이 필요하다고 판단하면 그 함수를 호출하도록 요청하게 하는 기능이다. 실제 실행은 애플리케이션이 하고 결과를 tool_result로 돌려주면 모델이 이어서 답한다. LLM이 실시간 데이터 조회, 계산, 외부 시스템 조작을 할 수 있게 하는 핵심 기능이다.",
    level: "중급",
    tags: ["LLM API", "Tool Use", "Function Calling"],
    updated: "2026-12-10",
    analogy: "팀장(모델)이 직접 시스템에 접속하지 않고 \"이 주문 상태 좀 조회해 줘\"라고 쪽지를 주면, 담당자(애플리케이션)가 조회한 결과를 쪽지로 돌려주고, 팀장이 그것을 보고 고객에게 답하는 구조다. 팀장은 어떤 담당자가 있는지(도구 목록)만 알면 된다.",
    why: "모델은 학습 시점 이후의 정보나 사내 DB를 모른다. 정확한 계산도 약하다. \"내 주문 언제 와요?\"에 답하려면 주문 조회 API를 불러야 한다. 도구 사용을 쓰면 모델이 질문을 이해하고 필요한 도구와 인자를 골라 주므로, 자연어 인터페이스를 기존 시스템에 연결할 수 있다.",
    flow: [
      { title: "도구 정의", desc: "name, description, input_schema(JSON Schema)로 도구를 정의해 요청에 넣는다." },
      { title: "모델 판단", desc: "모델이 도구가 필요하면 tool_use 블록(이름, 입력)을 담아 stop_reason: tool_use로 응답한다." },
      { title: "실행", desc: "애플리케이션이 입력을 검증하고 실제 함수를 실행한다. 권한 확인도 여기서 한다." },
      { title: "결과 전달", desc: "assistant 응답을 기록에 추가하고, user 메시지에 tool_result 블록(tool_use_id, 결과)을 담아 다시 요청한다." },
      { title: "반복", desc: "stop_reason이 tool_use가 아닐 때까지 반복하고 최종 답변을 얻는다." },
    ],
    flowNote: "모델이 한 번에 여러 도구를 병렬로 호출할 수 있다. 이때 모든 tool_result는 하나의 user 메시지에 함께 담아 보낸다. 실패한 도구는 is_error: true로 결과를 돌려준다.",
    concepts: [
      { term: "tool_use 블록", desc: "모델이 호출하려는 도구 이름과 입력 JSON, 고유 id를 담은 응답 블록." },
      { term: "tool_result 블록", desc: "도구 실행 결과를 tool_use_id와 함께 모델에 돌려주는 블록." },
      { term: "strict: true", desc: "도구 입력이 스키마를 정확히 따르도록 보장하는 옵션." },
      { term: "Tool Runner", desc: "SDK가 도구 실행 루프를 대신 돌려 주는 베타 헬퍼." },
    ],
    code: [
      {
        file: "tools.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

const tools: Anthropic.Tool[] = [{
  name: "get_order_status",
  description: "주문번호로 주문의 배송 상태와 예상 도착일을 조회한다.",
  strict: true,
  input_schema: {
    type: "object",
    properties: { orderId: { type: "string", description: "예: A-1029" } },
    required: ["orderId"],
    additionalProperties: false,
  },
}];

async function runTool(name: string, input: unknown): Promise<string> {
  if (name === "get_order_status") {
    const { orderId } = input as { orderId: string };
    return JSON.stringify(await orderApi.status(orderId)); // 실제 시스템 호출
  }
  throw new Error(\`unknown tool \${name}\`);
}

const messages: Anthropic.MessageParam[] = [
  { role: "user", content: "A-1029 주문 언제 도착해요?" },
];

while (true) {
  const res = await client.messages.create({
    model: "claude-opus-5-5", max_tokens: 4096, tools, messages,
  });
  messages.push({ role: "assistant", content: res.content });
  if (res.stop_reason !== "tool_use") break;

  const results: Anthropic.ToolResultBlockParam[] = [];
  for (const block of res.content) {
    if (block.type !== "tool_use") continue;
    try {
      results.push({ type: "tool_result", tool_use_id: block.id,
                     content: await runTool(block.name, block.input) });
    } catch (e) {
      results.push({ type: "tool_result", tool_use_id: block.id,
                     content: String(e), is_error: true });
    }
  }
  messages.push({ role: "user", content: results }); // 결과는 한 메시지에 모아서
}`,
      },
    ],
    points: [
      "모델은 도구를 \"요청\"만 하고, 실행과 권한 검사는 애플리케이션 책임이다.",
      "description을 구체적으로 써야 모델이 언제 어떤 도구를 쓸지 정확히 고른다.",
      "병렬 도구 호출 결과는 하나의 user 메시지에 모두 담고, 실패도 is_error로 알려 준다.",
      "최신 일부 모델은 tool_choice로 특정 도구를 강제하면 400 에러가 난다. auto + 명확한 지시나 구조화 출력을 쓴다.",
    ],
    qa: [
      { q: "도구가 수십 개면 어떻게 하나요?", a: "모든 도구 정의가 매 요청 토큰을 차지하고 선택 정확도도 떨어진다. 관련 도구만 동적으로 넣거나, 도구 검색 기능(defer_loading)을 써서 필요할 때만 정의를 불러오게 한다." },
      { q: "루프를 직접 짜야 하나요?", a: "SDK의 Tool Runner(베타)가 실행 루프를 대신 돌려 준다. 사람 승인, 커스텀 로깅, 조건부 실행이 필요하면 위처럼 직접 루프를 짜는 편이 제어하기 쉽다." },
    ],
    related: ["구조화 출력", "에이전트 루프", "MCP", "프롬프트 인젝션 방어"],
  },

  "프롬프트 캐싱": {
    summary: "프롬프트 캐싱은 요청의 앞부분(도구 정의, 시스템 프롬프트, 긴 문서, 이전 대화)이 이전 요청과 같을 때 그 처리 결과를 재사용해 입력 비용과 지연을 크게 줄이는 기능이다. cache_control로 캐시 지점을 표시하며, 앞부분이 한 바이트라도 바뀌면 그 뒤는 모두 캐시 미스가 된다.",
    level: "중급",
    tags: ["LLM API", "캐싱", "비용"],
    updated: "2026-12-10",
    analogy: "매일 같은 두꺼운 매뉴얼을 처음부터 읽고 업무를 시작하는 대신, 어제 읽은 부분에 책갈피를 꽂아 두고 바로 이어서 시작하는 것이다. 단, 매뉴얼 앞쪽 한 글자라도 바뀌면 처음부터 다시 읽어야 한다.",
    why: "RAG 챗봇, 코드 어시스턴트, 에이전트는 매 요청에 수천~수십만 토큰의 같은 시스템 프롬프트와 문서, 누적 대화를 보낸다. 캐싱하지 않으면 같은 내용에 매번 전액을 낸다. 캐시 읽기는 일반 입력보다 훨씬 저렴하고 TTFT도 짧아진다.",
    flow: [
      { title: "순서 고정", desc: "요청은 tools → system → messages 순으로 처리된다. 변하지 않는 내용을 앞에 둔다." },
      { title: "캐시 지점 표시", desc: "고정 부분의 마지막 블록에 cache_control: {type: \"ephemeral\"}을 붙인다. 최상위 자동 캐싱도 가능하다." },
      { title: "첫 요청", desc: "캐시를 쓰고(cache_creation_input_tokens) 약간의 추가 비용을 낸다." },
      { title: "이후 요청", desc: "앞부분이 같으면 캐시를 읽는다(cache_read_input_tokens). 기본 TTL은 5분이고, 1시간도 선택 가능하다." },
      { title: "검증", desc: "usage의 cache_read_input_tokens가 0이면 앞부분 어딘가가 바뀌고 있는 것이다." },
    ],
    flowNote: "흔한 캐시 파괴 원인은 시스템 프롬프트 속 현재 시각·요청 ID, 매번 순서가 바뀌는 도구 목록, 키 순서가 다른 JSON 직렬화다. 가변 값은 마지막 캐시 지점 뒤에 둔다.",
    concepts: [
      { term: "Prefix 매칭", desc: "캐시는 요청 처음부터 캐시 지점까지가 완전히 같을 때만 적중한다." },
      { term: "cache_control", desc: "캐시 지점을 표시하는 블록 속성. 요청당 최대 4개." },
      { term: "TTL", desc: "캐시 유지 시간. 기본 5분, 사용될 때마다 갱신된다." },
      { term: "최소 길이", desc: "모델별로 캐시 가능한 최소 토큰 수가 있어, 너무 짧은 prefix는 조용히 캐시되지 않는다." },
    ],
    code: [
      {
        file: "cache.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

// 고정: 긴 정책 문서 (예: 3만 토큰) → 캐시
const POLICY = await loadPolicyDocument();

async function ask(question: string) {
  const res = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 2048,
    system: [
      { type: "text", text: "너는 사내 정책 Q&A 도우미다. 아래 문서에 근거해 답한다." },
      { type: "text", text: POLICY, cache_control: { type: "ephemeral" } }, // 여기까지 캐시
    ],
    // 가변: 질문은 캐시 지점 뒤
    messages: [{ role: "user", content: question }],
  });

  const u = res.usage;
  console.log({
    write: u.cache_creation_input_tokens, // 첫 요청에서 큼
    read: u.cache_read_input_tokens,      // 이후 요청에서 큼
    uncached: u.input_tokens,             // 질문 부분만
  });
  return res;
}`,
      },
      {
        file: "anti-patterns.txt",
        lang: "Text",
        code: `캐시가 깨지는 흔한 실수
✗ system: "현재 시각: 2026-12-10 14:03:22 ..."   → 매 요청 prefix 변경
✗ tools: Object.values(toolMap)  (순서 불안정)     → 정렬해서 고정
✗ JSON.stringify(obj) 키 순서가 요청마다 다름       → 안정적 직렬화
✗ 대화 앞부분을 요약으로 교체                        → 이후 전부 미스 (필요할 때만)
✓ 고정 → 반고정 → 가변 순으로 배치, 가변 값은 마지막 user 메시지에`,
      },
    ],
    points: [
      "변하지 않는 내용을 앞에, 자주 바뀌는 내용을 뒤에 둔다.",
      "usage의 cache_read_input_tokens로 실제 적중 여부를 확인한다.",
      "시각, ID, 무작위 순서가 prefix에 섞이지 않게 한다.",
      "다중 턴 대화는 마지막 메시지 근처에 캐시 지점을 두어 누적 대화를 재사용한다.",
    ],
    qa: [
      { q: "캐시는 다른 사용자 요청과 공유되나요?", a: "같은 조직(워크스페이스) 안에서 prefix가 완전히 같으면 재사용될 수 있다. 사용자마다 다른 정보는 prefix 뒤쪽에 두어야 공통 부분을 여러 사용자가 함께 캐시로 쓸 수 있다." },
      { q: "모델을 바꾸면 캐시는 어떻게 되나요?", a: "캐시는 모델별로 따로 관리된다. 요청마다 모델을 바꾸는 구조라면 캐시 효과가 줄어든다. 같은 모델에서 effort를 조절하는 편이 캐시 측면에서 유리할 수 있다." },
    ],
    related: ["비용과 토큰 관리", "컨텍스트 윈도우", "시스템 프롬프트"],
  },

  "비용과 토큰 관리": {
    summary: "LLM 비용은 (입력 토큰 × 입력 단가) + (출력 토큰 × 출력 단가)이며, 캐시 쓰기·읽기 토큰은 별도 단가로 계산된다. 비용을 줄이는 순서는 캐싱·불필요한 입력 제거·출력 길이 관리 같은 공짜 개선을 먼저 하고, 그다음 effort 조정, 배치 API, 모델 선택 같은 품질 트레이드오프를 측정하며 적용하는 것이다.",
    level: "중급",
    tags: ["LLM API", "비용", "토큰"],
    updated: "2026-12-10",
    analogy: "택시비와 같다. 기본요금(입력)과 주행요금(출력)이 있고, 같은 길을 자주 가면 정기권(캐시)이 싸다. 급하지 않으면 합승(배치)으로 반값에 갈 수 있다. 무조건 싼 차를 부르기보다 목적지에 제대로 도착하는 것까지 따져야 한다.",
    why: "PoC에서는 몇 달러였던 비용이 실서비스 트래픽에서는 월 수천만 원이 될 수 있다. 에이전트는 한 작업에 수십 번 호출하며 컨텍스트가 누적되어 비용이 기하급수로 늘기도 한다. 요청 단위가 아니라 \"완료된 작업 단위 비용\"을 측정하고 관리해야 한다.",
    flow: [
      { title: "측정", desc: "모든 호출의 usage(입력·출력·캐시 토큰), 모델, 기능, 사용자를 로그·메트릭으로 남긴다." },
      { title: "공짜 개선", desc: "프롬프트 캐싱, 중복·불필요 컨텍스트 제거, 출력 길이 지시, 필요 없는 도구 정의 제거." },
      { title: "비동기 작업", desc: "실시간이 아닌 대량 작업은 Message Batches API로 처리해 비용을 절반으로 줄인다." },
      { title: "트레이드오프", desc: "작업별 effort 하향, 더 작은 모델 사용을 평가 세트로 품질을 확인하며 적용한다." },
      { title: "한도와 알람", desc: "사용자·기능별 요청 제한과 일일 예산 알람을 건다." },
    ],
    flowNote: "더 싼 모델로 바꿨는데 재시도와 추가 턴이 늘어 작업당 비용이 오히려 오르는 경우가 많다. 반드시 작업 완료 기준으로 비교한다.",
    concepts: [
      { term: "입력/출력 단가", desc: "백만 토큰(MTok)당 가격. 출력 단가가 입력보다 몇 배 높다. 예: Claude Opus 5.5 입력 $4, 출력 $20 /MTok." },
      { term: "Batch API", desc: "비동기로 처리하는 대신 표준 가격의 50%로 과금되는 대량 처리 API." },
      { term: "count_tokens", desc: "요청 전에 입력 토큰 수를 계산하는 무료 엔드포인트." },
      { term: "작업당 비용", desc: "하나의 사용자 작업을 끝내기까지 든 모든 호출 비용의 합." },
    ],
    code: [
      {
        file: "cost.ts",
        lang: "TypeScript",
        code: `// 모델별 단가 (USD / 1M tokens) - 실제 값은 가격 페이지에서 확인
const PRICE = {
  "claude-opus-5-5":   { in: 4.0, out: 20.0, cacheRead: 0.2 },
  "claude-sonnet-5-5": { in: 2.0, out: 10.0, cacheRead: 0.1 },
} as const;

function costOf(model: keyof typeof PRICE, u: Anthropic.Usage) {
  const p = PRICE[model];
  return (
    (u.input_tokens * p.in +
     (u.cache_read_input_tokens ?? 0) * p.cacheRead +
     u.output_tokens * p.out) / 1_000_000
  ); // 캐시 쓰기 비용은 별도 단가 (생략)
}

// 호출마다 기능·사용자 태그와 함께 기록
metrics.record("llm.cost.usd", costOf("claude-opus-5-5", res.usage), {
  feature: "support-chat",
});`,
      },
      {
        file: "batch.ts",
        lang: "TypeScript",
        code: `// 실시간이 필요 없는 대량 분류: Batch API로 50% 절감
const batch = await client.messages.batches.create({
  requests: reviews.map((r) => ({
    custom_id: \`review-\${r.id}\`,
    params: {
      model: "claude-opus-5-5",
      max_tokens: 64,
      output_config: { effort: "low" },
      messages: [{ role: "user", content: \`감성을 POS/NEG/NEU로: \${r.text}\` }],
    },
  })),
});
// 이후 batches.retrieve(batch.id)로 상태 확인 → 끝나면 results()로 custom_id 기준 매칭`,
      },
    ],
    points: [
      "먼저 측정한다. 기능·사용자별 토큰과 비용을 기록해야 어디를 줄일지 보인다.",
      "캐싱, 불필요 컨텍스트 제거, 출력 길이 관리는 품질 손실 없이 비용을 줄인다.",
      "실시간이 아닌 대량 작업은 Batch API로 처리한다.",
      "모델·effort 하향은 평가 세트로 품질을 확인하고, 작업 완료 단위 비용으로 비교한다.",
    ],
    qa: [
      { q: "사용자가 악용해 비용이 폭증하면 어떻게 막나요?", a: "사용자별 분당 요청 수와 일일 토큰 한도를 두고, 입력 길이를 제한하며, 비정상 패턴에 알람을 건다. 무료 사용자와 유료 사용자의 한도를 다르게 둔다." },
      { q: "max_tokens를 작게 잡으면 비용이 줄어드나요?", a: "실제로 생성한 토큰만 과금되므로 max_tokens 자체는 비용과 무관하다. 너무 작으면 응답이 잘려 재시도하게 되어 오히려 손해다. 길이는 프롬프트로 지시하고 max_tokens는 넉넉히 둔다." },
    ],
    related: ["프롬프트 캐싱", "토큰과 토크나이저", "비용 최적화"],
  },

  "Spring AI로 LLM 연동": {
    summary: "Spring AI는 Spring 애플리케이션에서 여러 LLM 제공사를 일관된 API로 쓰게 해 주는 프레임워크다. ChatClient의 fluent API로 프롬프트를 보내고, 응답을 문자열·자바 객체·스트림으로 받으며, @Tool 메서드로 도구 호출, Advisor로 RAG·메모리를 붙일 수 있다. Anthropic Claude용 스타터도 제공한다.",
    level: "중급",
    tags: ["Spring AI", "Spring Boot", "LLM API"],
    updated: "2026-12-10",
    analogy: "JDBC가 DB 제조사와 상관없이 같은 방식으로 SQL을 실행하게 해 주듯, Spring AI는 LLM 제공사와 상관없이 같은 방식으로 모델을 호출하게 해 주는 어댑터다.",
    why: "Java 백엔드에서 HTTP로 LLM API를 직접 호출하면 JSON 변환, 재시도, 스트리밍, 도구 호출 루프, 대화 메모리를 모두 직접 만들어야 한다. Spring AI는 이를 Spring 방식(자동 구성, Bean, 프로퍼티)으로 제공해 기존 서비스에 자연스럽게 붙일 수 있다.",
    flow: [
      { title: "의존성", desc: "Spring AI BOM과 Anthropic 스타터를 추가한다." },
      { title: "설정", desc: "spring.ai.anthropic.api-key와 기본 모델·옵션을 프로퍼티로 지정한다." },
      { title: "ChatClient 생성", desc: "자동 구성된 ChatClient.Builder로 기본 시스템 프롬프트·Advisor를 정한 ChatClient Bean을 만든다." },
      { title: "호출", desc: "prompt().user(...).call().content() 또는 .entity(Class)로 구조화된 결과를 받는다." },
      { title: "확장", desc: "@Tool 메서드로 도구 호출, ChatMemory Advisor로 대화 기억, VectorStore Advisor로 RAG를 붙인다." },
    ],
    flowNote: "Spring AI는 제공사 기능을 추상화하므로 최신 API 기능(예: 새 파라미터)이 반영되기까지 시간이 걸릴 수 있다. 특정 제공사의 최신 기능이 꼭 필요하면 공식 Java SDK(com.anthropic)를 직접 쓰는 것도 방법이다.",
    concepts: [
      { term: "ChatClient", desc: "프롬프트 구성, 호출, 응답 변환을 fluent API로 제공하는 핵심 인터페이스." },
      { term: "Advisor", desc: "요청 전후를 가로채 메모리, RAG, 로깅 등을 추가하는 인터셉터." },
      { term: "@Tool", desc: "자바 메서드를 모델이 호출할 수 있는 도구로 노출하는 애너테이션." },
      { term: "entity()", desc: "응답을 자바 레코드·클래스로 변환해 주는 구조화 출력 기능." },
    ],
    code: [
      {
        file: "build.gradle.kts",
        lang: "Config",
        code: `dependencies {
    implementation(platform("org.springframework.ai:spring-ai-bom:1.1.0"))
    implementation("org.springframework.ai:spring-ai-starter-model-anthropic")
}`,
      },
      {
        file: "application.yml",
        lang: "YAML",
        code: `spring:
  ai:
    anthropic:
      api-key: \${ANTHROPIC_API_KEY}
      chat:
        options:
          model: claude-opus-5-5
          max-tokens: 4096`,
      },
      {
        file: "SupportAssistant.java",
        lang: "Spring Boot 3",
        code: `@Configuration
class AiConfig {
    @Bean
    ChatClient chatClient(ChatClient.Builder builder) {
        return builder
            .defaultSystem("너는 온라인 서점의 고객 지원 상담원이다. 3문장 이내로 답한다.")
            .build();
    }
}

record InquirySummary(String category, String orderId, String summary) {}

@Component
@RequiredArgsConstructor
class OrderTools {
    private final OrderService orderService;

    @Tool(description = "주문번호로 배송 상태와 예상 도착일을 조회한다")
    String getOrderStatus(@ToolParam(description = "주문번호, 예: A-1029") String orderId) {
        return orderService.status(orderId).toString();
    }
}

@Service
@RequiredArgsConstructor
class SupportAssistant {
    private final ChatClient chatClient;
    private final OrderTools orderTools;

    String answer(String question) {
        return chatClient.prompt()
            .user(question)
            .tools(orderTools)          // 모델이 필요 시 getOrderStatus 호출
            .call()
            .content();
    }

    InquirySummary classify(String text) {
        return chatClient.prompt()
            .user(u -> u.text("다음 문의를 분류하고 요약해 줘: {text}").param("text", text))
            .call()
            .entity(InquirySummary.class); // 구조화 출력
    }

    Flux<String> stream(String question) {
        return chatClient.prompt().user(question).stream().content();
    }
}`,
      },
    ],
    points: [
      "ChatClient 하나로 단순 호출, 구조화 출력, 스트리밍, 도구 호출을 모두 다룬다.",
      "API 키는 프로퍼티에 직접 쓰지 말고 환경 변수·시크릿 매니저로 주입한다.",
      "@Tool 메서드에서도 권한 확인과 입력 검증은 직접 해야 한다.",
      "버전에 따라 패키지·스타터 이름이 바뀌어 왔으므로 사용하는 버전의 공식 문서를 확인한다.",
    ],
    qa: [
      { q: "Spring AI와 공식 Anthropic Java SDK 중 무엇을 쓰나요?", a: "여러 제공사를 바꿔 쓰거나 RAG·메모리 같은 Spring 통합 기능을 빠르게 쓰고 싶으면 Spring AI, Claude의 최신 기능(effort, 캐싱 세부 설정, 베타 기능)을 정확히 제어해야 하면 공식 SDK가 낫다." },
      { q: "대화 기억은 어떻게 붙이나요?", a: "ChatMemory(예: 메시지 윈도우 메모리)와 MessageChatMemoryAdvisor를 등록하고, 요청마다 대화 ID를 넘긴다. 저장소는 메모리, JDBC, Redis 등으로 바꿀 수 있다." },
    ],
    related: ["API 호출 기초", "도구 사용", "RAG란 무엇인가"],
  },

  "RAG란 무엇인가": {
    summary: "RAG(Retrieval-Augmented Generation)는 질문과 관련된 문서를 먼저 검색해 프롬프트에 넣고, LLM이 그 근거를 바탕으로 답하게 하는 구조다. 모델을 재학습하지 않고도 사내 문서·최신 정보를 활용할 수 있고, 출처를 함께 보여 줄 수 있어 환각을 줄인다.",
    level: "기초",
    tags: ["RAG", "검색", "LLM"],
    updated: "2026-12-10",
    analogy: "오픈북 시험이다. 모든 것을 외울 필요 없이, 질문을 보고 교재에서 관련 페이지를 찾아 펼친 다음 그 내용을 바탕으로 답을 쓴다. 답안에 \"교재 42쪽 참고\"라고 근거도 적을 수 있다.",
    why: "LLM은 우리 회사 규정, 어제 바뀐 가격, 고객 계약 내용을 모른다. 그렇다고 문서가 바뀔 때마다 모델을 학습시킬 수는 없다. RAG는 문서만 업데이트하면 답변이 바로 최신화되고, 권한에 따라 검색 범위를 제한할 수도 있다.",
    flow: [
      { title: "색인(오프라인)", desc: "문서를 수집 → 청크로 분할 → 임베딩 → 벡터 DB(및 키워드 색인)에 저장한다." },
      { title: "검색", desc: "사용자 질문을 임베딩해 관련 청크 상위 k개를 찾는다. 키워드 검색과 섞기도 한다." },
      { title: "재정렬", desc: "리랭커로 후보를 질문 관련도 순으로 다시 정렬해 상위 몇 개만 고른다." },
      { title: "생성", desc: "검색된 청크를 출처와 함께 프롬프트에 넣고, 그 안에서만 답하도록 지시한다." },
      { title: "후처리", desc: "인용 출처를 표시하고, 근거가 없으면 \"모른다\"고 답하게 한다." },
    ],
    flowNote: "RAG 품질의 대부분은 생성이 아니라 검색에서 결정된다. 정답이 담긴 청크가 검색되지 않으면 아무리 좋은 모델도 답할 수 없다.",
    concepts: [
      { term: "Retriever", desc: "질문에 맞는 문서 조각을 찾아오는 구성 요소." },
      { term: "Grounding", desc: "모델이 주어진 근거 문서에 기반해 답하도록 하는 것." },
      { term: "Citation", desc: "답변의 각 부분이 어떤 문서에서 왔는지 표시하는 인용." },
      { term: "메타데이터 필터", desc: "부서·날짜·권한 같은 속성으로 검색 범위를 좁히는 조건." },
    ],
    code: [
      {
        file: "rag.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic();

async function answer(question: string, user: User) {
  // 1) 검색: 권한 필터 + 하이브리드 검색 + 리랭킹 (별도 모듈)
  const chunks = await retrieve(question, { departmentIds: user.departments, topK: 5 });

  // 2) 근거를 태그로 감싸 컨텍스트 구성
  const context = chunks
    .map((c, i) => \`<doc id="\${i + 1}" source="\${c.source}">\\n\${c.text}\\n</doc>\`)
    .join("\\n");

  // 3) 근거 기반 생성
  const res = await client.messages.create({
    model: "claude-opus-5-5",
    max_tokens: 2048,
    system: \`사내 문서 Q&A 도우미다.
<docs> 안의 문서에 근거해서만 답하고, 문장 끝에 [doc id]로 출처를 표시한다.
문서에 답이 없으면 "관련 문서를 찾지 못했습니다"라고 답한다.\`,
    messages: [{ role: "user", content: \`<docs>\\n\${context}\\n</docs>\\n\\n질문: \${question}\` }],
  });
  return res;
}`,
      },
    ],
    points: [
      "RAG = 검색 + 근거 기반 생성. 모델 재학습 없이 최신·사내 지식을 쓴다.",
      "답변 품질은 검색 품질이 좌우한다. 청킹, 하이브리드 검색, 리랭킹에 공을 들인다.",
      "근거 밖의 내용은 답하지 않게 하고, 출처를 인용하게 해 검증 가능하게 만든다.",
      "문서 권한을 검색 단계에서 필터링해, 볼 수 없는 문서가 답변에 섞이지 않게 한다.",
    ],
    qa: [
      { q: "RAG를 써도 환각이 생기나요?", a: "줄어들지만 없어지지 않는다. 검색된 문서가 질문과 맞지 않으면 모델이 억지로 연결하기도 한다. 근거 없음 응답을 허용하고, 인용을 요구하고, 평가 세트로 충실도(faithfulness)를 측정한다." },
      { q: "문서가 많지 않으면 그냥 다 넣으면 안 되나요?", a: "수십 쪽 수준이라면 통째로 넣고 프롬프트 캐싱을 쓰는 편이 더 간단하고 정확할 수 있다. 문서가 많거나 자주 바뀌거나 권한별로 달라야 할 때 RAG가 필요해진다." },
    ],
    related: ["청킹 전략", "벡터 DB", "리랭킹", "파인튜닝 vs RAG"],
  },

  "파인튜닝 vs RAG": {
    summary: "파인튜닝은 모델 가중치를 추가 학습시켜 행동·형식·스타일을 바꾸는 방법이고, RAG는 모델은 그대로 두고 필요한 지식을 검색해 프롬프트에 넣는 방법이다. 지식을 넣는 데는 RAG, 일관된 형식·톤·특수 작업 능력을 몸에 익히게 하는 데는 파인튜닝이 맞다. 대부분은 프롬프트 → RAG → 파인튜닝 순으로 검토한다.",
    level: "중급",
    tags: ["RAG", "파인튜닝", "설계"],
    updated: "2026-12-10",
    analogy: "파인튜닝은 직원을 장기 교육해 일하는 방식 자체를 바꾸는 것, RAG는 직원 책상에 최신 매뉴얼을 놓아 주는 것이다. 매뉴얼 내용이 자주 바뀐다면 매번 교육하는 것보다 매뉴얼을 바꿔 주는 편이 훨씬 빠르고 싸다.",
    why: "\"우리 회사 데이터로 학습시키면 되지 않나요?\"는 흔한 오해다. 파인튜닝으로 사실 지식을 넣으면 업데이트가 어렵고, 출처를 댈 수 없고, 여전히 환각이 생긴다. 반대로 RAG로는 모델의 말투나 복잡한 출력 형식을 안정적으로 바꾸기 어렵다. 목적에 맞는 방법을 골라야 비용과 시간을 아낀다.",
    flow: [
      { title: "프롬프트 개선", desc: "시스템 프롬프트, few-shot, 구조화 출력으로 먼저 해결을 시도한다. 가장 싸고 빠르다." },
      { title: "지식 부족이면 RAG", desc: "모델이 모르는 사실·문서가 문제라면 검색으로 컨텍스트에 넣는다." },
      { title: "행동 문제면 파인튜닝 검토", desc: "프롬프트로도 형식·톤·특수 분류가 안정되지 않고, 고품질 학습 예시가 수백~수천 개 있을 때 고려한다." },
      { title: "조합", desc: "파인튜닝으로 형식과 도메인 어휘에 익숙하게 하고, RAG로 최신 지식을 공급하는 조합도 가능하다." },
    ],
    flowNote: "최신 대형 모델은 긴 컨텍스트와 강한 지시 수행 능력 덕분에, 예전에 파인튜닝이 필요했던 상당수 작업을 프롬프트와 RAG만으로 해결한다. 파인튜닝 지원 여부와 방식은 제공사·모델마다 다르므로 확인이 필요하다.",
    concepts: [
      { term: "파인튜닝", desc: "사전 학습된 모델을 특정 데이터로 추가 학습해 가중치를 조정하는 것." },
      { term: "LoRA", desc: "적은 수의 추가 파라미터만 학습해 파인튜닝 비용을 줄이는 기법." },
      { term: "지식 vs 행동", desc: "무엇을 아는가(RAG가 강함)와 어떻게 답하는가(파인튜닝이 강함)의 구분." },
      { term: "Catastrophic Forgetting", desc: "파인튜닝 후 원래 갖고 있던 일반 능력이 떨어지는 현상." },
    ],
    code: [
      {
        file: "decision.txt",
        lang: "Text",
        code: `                      프롬프트     RAG          파인튜닝
──────────────────── ─────────── ──────────── ────────────────
새 지식 추가           ✗           ✓ (즉시)      △ (재학습 필요)
지식 업데이트          -           문서만 교체    재학습
출처 제시              ✗           ✓             ✗
형식·톤 일관성         △           △             ✓
초기 비용·시간         매우 낮음    중간          높음 (데이터·학습)
필요 데이터            없음         문서          라벨된 예시 수백~수천
권한별 다른 답변        ✗           ✓ (필터)      ✗`,
      },
    ],
    points: [
      "사실 지식을 넣는 목적이라면 RAG, 행동·형식을 바꾸는 목적이라면 파인튜닝이다.",
      "항상 프롬프트 개선부터 시작하고, 평가 세트로 개선 여부를 측정한다.",
      "파인튜닝은 고품질 데이터 준비와 재학습·재평가 비용이 지속적으로 든다.",
      "자주 바뀌는 정보, 출처가 필요한 답변, 권한 제어가 필요한 경우 RAG가 유리하다.",
    ],
    qa: [
      { q: "면접에서 \"RAG와 파인튜닝 중 무엇을 쓰겠냐\"고 물으면?", a: "문제가 지식 부족인지 행동 문제인지 먼저 구분한다고 답한다. 사내 규정 Q&A처럼 지식이 자주 바뀌고 출처가 필요하면 RAG, 특정 출력 형식이나 도메인 분류 정확도가 프롬프트로 안 잡히면 파인튜닝을 검토한다고 근거와 함께 말한다." },
      { q: "작은 모델을 파인튜닝하면 큰 모델보다 싸지 않나요?", a: "좁고 반복적인 작업(특정 분류, 추출)에서는 그럴 수 있다. 하지만 학습·배포·모니터링 운영 비용과 범용성 손실을 함께 따져야 한다. 큰 모델의 low effort나 작은 모델 프롬프팅과 먼저 비교해 본다." },
    ],
    related: ["RAG란 무엇인가", "few-shot", "신경망과 역전파"],
  },

  "벡터 DB": {
    summary: "벡터 DB는 임베딩 벡터를 저장하고 \"이 벡터와 가장 가까운 벡터 k개\"를 빠르게 찾는 데 특화된 데이터베이스다. HNSW 같은 근사 최근접 이웃(ANN) 인덱스로 수백만 벡터에서도 밀리초 단위로 검색하며, 메타데이터 필터를 함께 지원한다. 전용 제품(Pinecone, Qdrant, Milvus)과 기존 DB 확장(pgvector, Elasticsearch, Redis)이 있다.",
    level: "중급",
    tags: ["RAG", "벡터 DB", "검색"],
    updated: "2026-12-10",
    analogy: "도서관 책을 제목 가나다순이 아니라 \"내용이 비슷한 책끼리 가까이\" 꽂아 둔 서가다. 찾고 싶은 내용과 비슷한 책 한 권만 알면 그 근처 선반만 둘러보면 된다. 모든 책을 다 펼쳐 볼 필요가 없다.",
    why: "벡터 수백만 개와 질문 벡터의 유사도를 하나하나 계산하면 너무 느리다. 일반 RDB 인덱스(B-Tree)는 \"가까운 벡터 찾기\"를 지원하지 않는다. 벡터 전용 인덱스가 있어야 실시간 RAG와 추천이 가능하다.",
    flow: [
      { title: "컬렉션 생성", desc: "벡터 차원, 거리 함수(코사인, 내적, 유클리드)를 정해 컬렉션(테이블)을 만든다." },
      { title: "적재", desc: "id, 벡터, 메타데이터(출처, 부서, 날짜), 원문을 함께 저장한다." },
      { title: "인덱스", desc: "HNSW 등 ANN 인덱스를 만든다. 정확도와 속도·메모리의 트레이드오프 파라미터가 있다." },
      { title: "검색", desc: "질문 벡터와 메타데이터 필터로 top-k를 조회한다." },
      { title: "갱신", desc: "문서가 바뀌면 해당 청크를 삭제·재삽입한다. 임베딩 모델을 바꾸면 전체 재색인한다." },
    ],
    flowNote: "이미 PostgreSQL을 쓰고 있고 벡터가 수백만 개 이하라면 pgvector로 시작하는 것이 운영 부담이 가장 적다. 트랜잭션, 조인, 권한 필터를 기존 SQL로 처리할 수 있다.",
    concepts: [
      { term: "ANN", desc: "근사 최근접 이웃 검색. 100% 정확하지 않지만 매우 빠르다." },
      { term: "HNSW", desc: "여러 층의 그래프로 가까운 이웃을 따라가며 검색하는 대표적인 ANN 인덱스." },
      { term: "Recall(인덱스)", desc: "ANN 결과가 정확한 최근접 결과와 얼마나 일치하는지. ef_search 등으로 조절." },
      { term: "Pre/Post 필터", desc: "메타데이터 조건을 벡터 검색 전·후에 적용하는 방식. 결과 수와 성능에 영향." },
    ],
    code: [
      {
        file: "pgvector.sql",
        lang: "Text",
        code: `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE doc_chunk (
    id          BIGSERIAL PRIMARY KEY,
    doc_id      BIGINT NOT NULL,
    department  TEXT   NOT NULL,
    content     TEXT   NOT NULL,
    embedding   vector(1024) NOT NULL
);

-- HNSW 인덱스 (코사인 거리)
CREATE INDEX ON doc_chunk USING hnsw (embedding vector_cosine_ops);

-- 권한 필터 + 유사도 상위 5개 (<=> : 코사인 거리)
SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM doc_chunk
WHERE department = ANY($2)
ORDER BY embedding <=> $1
LIMIT 5;`,
      },
      {
        file: "VectorConfig.java",
        lang: "Spring Boot 3",
        code: `// Spring AI: PgVectorStore 사용 예
@Service
@RequiredArgsConstructor
class DocSearch {
    private final VectorStore vectorStore;

    List<Document> search(String question, List<String> departments) {
        var b = new FilterExpressionBuilder();
        return vectorStore.similaritySearch(SearchRequest.builder()
            .query(question)
            .topK(5)
            .similarityThreshold(0.5)
            .filterExpression(b.in("department", departments.toArray()).build())
            .build());
    }
}`,
      },
    ],
    points: [
      "벡터 DB는 \"가까운 벡터 찾기\"를 빠르게 해 주는 ANN 인덱스가 핵심이다.",
      "규모가 크지 않으면 pgvector 같은 기존 DB 확장으로 시작해 운영 부담을 줄인다.",
      "권한·날짜 같은 메타데이터 필터를 함께 설계한다.",
      "임베딩 모델을 바꾸면 모든 벡터를 다시 만들어야 하므로 원문과 청크 정보를 함께 보관한다.",
    ],
    qa: [
      { q: "벡터 DB만으로 검색이 충분한가요?", a: "의미 검색에는 강하지만 고유명사, 에러 코드, 상품 코드 같은 정확한 키워드 매칭은 약하다. BM25 키워드 검색과 결합한 하이브리드 검색과 리랭킹을 함께 쓰는 것이 일반적이다." },
      { q: "필터를 걸었더니 결과가 너무 적게 나와요.", a: "ANN 검색 후 필터를 적용(post-filter)하면 상위 k개 중 조건에 맞는 것이 적을 수 있다. 필터 지원 인덱스(pre-filter)를 쓰거나, 후보 k를 늘리거나, ef_search를 키운다. pgvector는 iterative scan 옵션을 제공한다." },
    ],
    related: ["임베딩", "하이브리드 검색", "청킹 전략"],
  },

  리랭킹: {
    summary: "리랭킹은 1차 검색(벡터·키워드)으로 넉넉히 가져온 후보 문서를, 질문과 문서를 함께 읽는 더 정밀한 모델(크로스 인코더 리랭커 또는 LLM)로 다시 점수 매겨 정렬하는 단계다. 상위 몇 개의 정확도를 크게 끌어올려 RAG 답변 품질과 토큰 비용을 함께 개선한다.",
    level: "중급",
    tags: ["RAG", "리랭킹", "검색"],
    updated: "2026-12-10",
    analogy: "채용의 서류 전형과 면접이다. 서류 전형(1차 검색)은 빠르게 많은 지원자를 50명으로 추리고, 면접(리랭킹)은 시간이 걸려도 50명을 자세히 보고 최종 5명을 뽑는다. 처음부터 모두를 면접할 수는 없다.",
    why: "임베딩 검색은 질문과 문서를 따로 벡터로 만들어 비교하므로 미묘한 관련도를 놓친다. 상위 5개 중 2개가 엉뚱하면 LLM이 잘못된 근거로 답하거나 토큰을 낭비한다. 후보를 넓게 뽑고 정밀하게 다시 정렬하면 재현율과 정밀도를 동시에 얻는다.",
    flow: [
      { title: "1차 검색", desc: "벡터 + 키워드 검색으로 후보 30~100개를 빠르게 가져온다(재현율 중심)." },
      { title: "리랭커 점수", desc: "각 (질문, 문서) 쌍을 리랭커 모델에 넣어 관련도 점수를 계산한다." },
      { title: "정렬·절단", desc: "점수순으로 정렬하고 상위 3~8개, 또는 임계값 이상만 남긴다." },
      { title: "컨텍스트 구성", desc: "남은 문서를 LLM 프롬프트에 넣는다." },
      { title: "튜닝", desc: "후보 수, 최종 개수, 임계값을 평가 세트로 조정한다." },
    ],
    flowNote: "리랭커는 후보마다 모델을 돌리므로 지연이 늘어난다. 후보 수를 적절히 제한하고, 전용 리랭커 API(Cohere, Voyage 등)나 경량 크로스 인코더를 쓴다. LLM으로 리랭킹할 수도 있지만 비용과 지연이 더 크다.",
    concepts: [
      { term: "Bi-encoder", desc: "질문과 문서를 각각 벡터로 만들어 비교. 빠르지만 정밀도가 낮다. 임베딩 검색 방식." },
      { term: "Cross-encoder", desc: "질문과 문서를 함께 입력해 관련도를 직접 계산. 느리지만 정확하다. 리랭커 방식." },
      { term: "Two-stage Retrieval", desc: "넓게 찾고(recall) 정밀하게 거르는(precision) 2단계 검색 구조." },
      { term: "Score Threshold", desc: "일정 점수 미만은 버려 관련 없는 문서가 컨텍스트에 들어가지 않게 하는 기준." },
    ],
    code: [
      {
        file: "rerank.py",
        lang: "Python",
        code: `import voyageai

vo = voyageai.Client()

def retrieve(question: str, k_candidates: int = 50, k_final: int = 5):
    # 1차: 하이브리드 검색으로 넉넉히
    candidates = hybrid_search(question, top_k=k_candidates)

    # 2차: 리랭커로 정밀 재정렬
    rr = vo.rerank(
        query=question,
        documents=[c.text for c in candidates],
        model="rerank-2.5",
        top_k=k_final,
    )
    # 관련도 낮은 문서는 버림
    return [candidates[r.index] for r in rr.results if r.relevance_score >= 0.3]`,
      },
    ],
    points: [
      "1차 검색은 재현율, 리랭킹은 정밀도를 담당하는 2단계 구조로 설계한다.",
      "리랭킹 후 상위 소수만 넣으면 답변 정확도가 오르고 입력 토큰도 줄어든다.",
      "후보 수가 늘수록 지연이 커지므로 평가 세트로 최적 지점을 찾는다.",
      "점수 임계값으로 관련 없는 문서를 걸러 \"모른다\"고 답할 수 있게 한다.",
    ],
    qa: [
      { q: "리랭커 없이 top-k만 늘리면 안 되나요?", a: "정답 문서가 포함될 확률은 오르지만 관련 없는 문서도 함께 들어가 LLM이 헷갈리고 토큰 비용이 늘어난다. 리랭킹은 넓게 찾되 적게 넣는 방법이다." },
      { q: "LLM으로 리랭킹하면 더 좋지 않나요?", a: "정밀도는 높을 수 있지만 후보 수십 개를 LLM에 넣으면 비용과 지연이 크다. 전용 리랭커로 거른 뒤 최종 답변 단계에서 LLM이 판단하게 하는 것이 일반적이다." },
    ],
    related: ["하이브리드 검색", "RAG 평가 지표", "벡터 DB"],
  },

  "하이브리드 검색": {
    summary: "하이브리드 검색은 의미 기반 벡터 검색과 키워드 기반 BM25 검색을 함께 실행해 결과를 합치는 방식이다. 벡터 검색은 다른 표현의 같은 의미를, 키워드 검색은 고유명사·코드·정확한 용어를 잘 찾으므로 둘을 합치면 양쪽의 약점을 보완한다. 결과 병합에는 RRF(Reciprocal Rank Fusion)가 많이 쓰인다.",
    level: "중급",
    tags: ["RAG", "검색", "BM25"],
    updated: "2026-12-10",
    analogy: "물건을 찾을 때 \"이런 용도의 물건\"으로 찾는 직원(벡터)과 \"모델명 X-1029\"로 정확히 찾는 직원(키워드) 두 명에게 동시에 부탁하고, 둘 다 추천한 물건을 앞에 두는 것이다.",
    why: "\"ERR_4021 에러 해결법\"을 벡터 검색하면 비슷한 다른 에러 문서가 나올 수 있다. 반대로 \"돈 돌려받기\"를 키워드 검색하면 \"환불\" 문서를 못 찾는다. 사내 문서에는 두 유형의 질문이 섞여 있으므로 한 방식만으로는 재현율이 부족하다.",
    flow: [
      { title: "병렬 검색", desc: "같은 질문으로 벡터 검색(top-k)과 BM25 검색(top-k)을 동시에 실행한다." },
      { title: "점수 정규화 또는 순위 결합", desc: "점수 스케일이 달라 직접 더하기 어려우므로 RRF로 순위 기반 결합을 한다." },
      { title: "중복 제거", desc: "같은 청크는 하나로 합치고 점수를 누적한다." },
      { title: "리랭킹", desc: "합쳐진 후보를 리랭커로 다시 정렬한다." },
      { title: "가중치 튜닝", desc: "도메인에 따라 벡터·키워드 비중을 평가 세트로 조정한다." },
    ],
    flowNote: "Elasticsearch·OpenSearch는 BM25와 벡터(kNN)를 한 엔진에서 지원하고 RRF 결합 기능도 제공한다. PostgreSQL은 full-text search와 pgvector를 조합해 구현할 수 있다.",
    concepts: [
      { term: "BM25", desc: "단어 빈도와 문서 길이를 고려한 대표적인 키워드 검색 점수 함수." },
      { term: "RRF", desc: "각 검색 결과에서의 순위 r에 대해 1/(k + r)을 더해 합치는 방법. 점수 스케일에 무관하다." },
      { term: "Sparse vs Dense", desc: "키워드 기반 희소 표현과 임베딩 기반 밀집 표현." },
      { term: "형태소 분석", desc: "한국어 키워드 검색 품질을 좌우하는 단어 분리 처리(nori 등)." },
    ],
    code: [
      {
        file: "rrf.ts",
        lang: "TypeScript",
        code: `type Hit = { id: string; text: string };

function rrf(lists: Hit[][], k = 60): Hit[] {
  const score = new Map<string, { hit: Hit; s: number }>();
  for (const list of lists) {
    list.forEach((hit, rank) => {
      const prev = score.get(hit.id) ?? { hit, s: 0 };
      prev.s += 1 / (k + rank + 1);
      score.set(hit.id, prev);
    });
  }
  return [...score.values()].sort((a, b) => b.s - a.s).map((v) => v.hit);
}

const [vectorHits, keywordHits] = await Promise.all([
  vectorSearch(question, 30),
  bm25Search(question, 30),
]);
const candidates = rrf([vectorHits, keywordHits]).slice(0, 40); // → 리랭커로`,
      },
      {
        file: "es-hybrid.json",
        lang: "JSON",
        code: `{
  "retriever": {
    "rrf": {
      "retrievers": [
        { "standard": { "query": { "match": { "content": "ERR_4021 결제 실패" } } } },
        { "knn": { "field": "embedding", "query_vector": [0.12, -0.03, 0.88], "k": 30, "num_candidates": 100 } }
      ],
      "rank_window_size": 50
    }
  },
  "size": 20
}`,
      },
    ],
    points: [
      "벡터 검색은 의미, 키워드 검색은 정확한 용어를 잘 찾는다. 함께 쓰면 재현율이 오른다.",
      "점수 스케일이 다르므로 RRF 같은 순위 기반 결합이 간단하고 안정적이다.",
      "한국어 키워드 검색은 형태소 분석기 설정이 품질을 크게 좌우한다.",
      "합친 후보는 리랭킹으로 마무리하고, 가중치는 평가 세트로 조정한다.",
    ],
    qa: [
      { q: "어떤 질문에서 하이브리드가 특히 효과적인가요?", a: "에러 코드, 상품명, 사람 이름, 약어, 버전 번호가 섞인 질문이다. 기술 문서, 고객 지원 티켓, 법률·의료 문서처럼 정확한 용어가 중요한 도메인에서 효과가 크다." },
      { q: "벡터와 BM25 결과를 그냥 점수로 더하면 안 되나요?", a: "BM25 점수는 상한이 없고 코사인 유사도는 -1~1이라 그대로 더하면 한쪽이 지배한다. 정규화 후 가중합을 할 수도 있지만, RRF가 튜닝이 적고 안정적이라 기본값으로 많이 쓴다." },
    ],
    related: ["리랭킹", "벡터 DB", "임베딩"],
  },

  "RAG 평가 지표": {
    summary: "RAG는 검색과 생성 두 단계로 나눠 평가한다. 검색은 정답 문서가 후보에 들어왔는지(Recall@k, MRR), 생성은 답이 근거에 충실한지(Faithfulness), 질문에 맞는지(Answer Relevance), 정답과 일치하는지(Correctness)를 본다. 대표 질문과 정답·근거 문서로 평가 세트를 만들고, 변경할 때마다 자동으로 측정한다.",
    level: "심화",
    tags: ["RAG", "평가", "Evals"],
    updated: "2026-12-10",
    analogy: "요리 대회 심사다. 재료를 제대로 골라 왔는지(검색), 그 재료로만 요리했는지(충실도), 주문한 요리가 맞는지(관련성), 맛이 정답 레시피와 같은지(정확도)를 따로 채점해야 어디를 고칠지 알 수 있다.",
    why: "\"답변이 이상해요\"라는 피드백만으로는 청킹 문제인지, 검색 문제인지, 프롬프트 문제인지 알 수 없다. 단계별 지표가 있어야 원인을 좁히고, 청크 크기나 리랭커를 바꿨을 때 실제로 좋아졌는지 숫자로 확인할 수 있다.",
    flow: [
      { title: "평가 세트 구축", desc: "실제 사용자 질문에서 50~200개를 골라 정답과 근거 문서 ID를 붙인다. 답이 없는 질문도 포함한다." },
      { title: "검색 평가", desc: "Recall@k(정답 문서 포함 여부), MRR(첫 정답의 순위)을 계산한다. LLM 호출 없이 빠르다." },
      { title: "생성 평가", desc: "LLM 채점기(LLM-as-judge)에 루브릭을 주어 충실도·관련성·정확도를 채점한다." },
      { title: "사람 검수", desc: "채점기 판단의 일부를 사람이 확인해 채점기 신뢰도를 점검한다." },
      { title: "회귀 테스트", desc: "프롬프트·청킹·모델 변경마다 전체 세트를 돌려 이전 결과와 비교한다." },
    ],
    flowNote: "검색 Recall이 낮으면 생성 단계를 아무리 고쳐도 소용없다. 지표를 볼 때는 항상 검색 → 생성 순서로 원인을 찾는다.",
    concepts: [
      { term: "Recall@k", desc: "상위 k개 검색 결과에 정답 근거가 포함된 질문의 비율." },
      { term: "MRR", desc: "첫 번째 정답 문서 순위의 역수 평균. 정답이 위에 있을수록 높다." },
      { term: "Faithfulness", desc: "답변의 주장이 제공된 근거 문서로 뒷받침되는 정도. 환각 측정 지표." },
      { term: "LLM-as-judge", desc: "다른 LLM에게 채점 기준을 주고 답변을 평가하게 하는 방법." },
    ],
    code: [
      {
        file: "eval_retrieval.py",
        lang: "Python",
        code: `# 평가 세트: [{ "q": ..., "gold_doc_ids": [...], "answer": ... }, ...]
def recall_at_k(dataset, retrieve, k=5):
    hit = 0
    rr_sum = 0.0
    for item in dataset:
        ids = [d.id for d in retrieve(item["q"], top_k=k)]
        ranks = [i for i, doc_id in enumerate(ids) if doc_id in item["gold_doc_ids"]]
        if ranks:
            hit += 1
            rr_sum += 1 / (ranks[0] + 1)
    n = len(dataset)
    return {"recall@k": hit / n, "mrr": rr_sum / n}`,
      },
      {
        file: "judge.ts",
        lang: "TypeScript",
        code: `import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const client = new Anthropic();
const Verdict = z.object({
  faithful: z.boolean(),     // 모든 주장이 근거 문서에 있는가
  relevant: z.boolean(),     // 질문에 답했는가
  correct: z.boolean(),      // 기준 정답과 의미가 같은가
  reason: z.string(),
});

async function judge(q: string, docs: string, answer: string, gold: string) {
  const res = await client.messages.parse({
    model: "claude-opus-5-5",
    max_tokens: 1024,
    system: "너는 RAG 답변 채점자다. 근거 문서에 없는 주장이 하나라도 있으면 faithful=false.",
    messages: [{
      role: "user",
      content: \`<question>\${q}</question>\\n<docs>\${docs}</docs>\\n<answer>\${answer}</answer>\\n<gold>\${gold}</gold>\`,
    }],
    output_config: { format: zodOutputFormat(Verdict) },
  });
  return res.parsed_output;
}`,
      },
    ],
    points: [
      "검색과 생성을 분리해 평가해야 문제 위치를 찾을 수 있다.",
      "평가 세트에는 실제 질문, 어려운 질문, 답이 없는 질문을 고루 넣는다.",
      "LLM 채점기는 편리하지만 사람 판단과의 일치도를 주기적으로 확인한다.",
      "변경할 때마다 같은 세트로 측정하는 회귀 테스트를 CI에 넣는다.",
    ],
    qa: [
      { q: "평가 세트는 몇 개가 적당한가요?", a: "처음에는 50개 정도로 시작해도 큰 문제를 찾기에 충분하다. 개선 폭이 작아질수록 통계적으로 의미 있는 차이를 보려면 수백 개로 늘린다. 운영 중 실패한 질문을 계속 추가하는 것이 좋다." },
      { q: "RAGAS 같은 도구를 써도 되나요?", a: "충실도·관련성 같은 지표를 빠르게 계산하는 데 유용하다. 다만 내부적으로 LLM 채점을 쓰므로 비용이 들고, 지표 정의가 우리 서비스 목표와 맞는지 확인한 뒤 쓴다." },
    ],
    related: ["평가 지표", "Evals", "리랭킹", "청킹 전략"],
  },
};
