import type { Article } from "../types";

/** AI 탭: LLM API 활용 · RAG */
export const AI_API_RAG_ARTICLES: Record<string, Article> = {
  "API 호출 기초": {
    summary: "내 프로그램에서 AI(인공지능) 모델에게 질문을 보내고 답변을 받아 오는 가장 기본적인 방법이다. 마치 웹사이트가 서버에 데이터를 요청하듯, 정해진 형식(HTTP)에 맞춰 '어떤 모델에게, 어떤 질문을, 최대 몇 글자까지 답해 달라고' 적어서 보내면 AI가 답변과 사용량 정보를 돌려준다.",
    level: "기초",
    tags: ["LLM API", "Claude", "SDK"],
    updated: "2026-12-10",
    analogy: "편지나 택배를 보내는 것과 똑같다. 받는 사람(어떤 AI 모델인지), 상자 크기 제한(최대 답변 길이), 안내 메모(AI의 역할 설정), 편지 내용(내 질문)을 적어 보내면, AI가 답장과 함께 '이번에 글자를 얼마나 썼는지(요금 계산용)' 영수증을 같이 보내 준다.",
    why: "챗GPT나 클로드 웹 화면에서만 쓰던 AI를 내가 만드는 앱이나 웹사이트 안에 넣으려면 코드로 직접 AI 서버와 대화해야 한다. 이때 가장 많이 겪는 문제가 'AI가 이전 대화를 기억하지 못한다'는 점이다. API(프로그램끼리 대화하는 창구)는 이전 대화를 서버에 저장하지 않기 때문에, 대화를 이어 가려면 지금까지 나눈 대화 목록을 매번 통째로 다시 보내야 한다는 원리를 꼭 알아야 한다.",
    flow: [
      { title: "열쇠 챙기기 (인증)", desc: "AI 회사가 발급해 준 비밀 열쇠(API 키)를 환경 변수(코드 밖에 따로 숨겨 두는 설정값)에 저장한다. 코드에 직접 적어 두면 깃허브 등에 올라갔을 때 남이 내 돈으로 AI를 쓸 수 있어 절대 안 된다." },
      { title: "주문서 작성 (요청 구성)", desc: "사용할 AI 이름(model), 최대 답변 길이(max_tokens), AI의 성격·역할(system), 대화 내용(messages)을 채운다. 대화는 항상 사용자(user)의 말로 시작해야 한다." },
      { title: "답장 꺼내기 (응답 처리)", desc: "AI의 답장은 글자 덩어리(content 블록)들이 담긴 목록으로 온다. 그중에서 종류(type)가 'text(글자)'인 조각을 꺼내 화면에 보여 준다." },
      { title: "왜 멈췄는지 확인", desc: "AI가 말을 끝까지 해서 멈춘 건지(end_turn), 최대 글자 수 제한에 걸려 중간에 잘린 건지(max_tokens), 위험한 질문이라 거절한 건지(refusal) 종료 이유(stop_reason)를 꼭 확인한다." },
      { title: "오류 대비 (에러 처리)", desc: "요청이 너무 몰려 잠시 거절되거나 통신이 끊길 수 있다. 공식 SDK(개발을 쉽게 해 주는 도구 모음)를 쓰면 알아서 몇 번 다시 시도해 주고, 오류 종류별로 깔끔하게 처리할 수 있다." },
    ],
    flowNote: "모델 이름은 문서에 적힌 정확한 문자열(예: claude-opus-5-5)을 그대로 써야 오타로 인한 오류를 막을 수 있다. SDK(공식 개발 도구)를 쓰면 복잡한 HTTP 통신이나 인증 헤더를 직접 짜지 않아도 된다.",
    concepts: [
      { term: "messages (대화 기록)", desc: "사용자(user)와 AI(assistant)가 번갈아 말한 내용을 순서대로 담은 목록이다. AI 서버는 과거 대화를 기억하지 않으므로, 대화를 이어 가려면 매번 이 목록을 함께 보내야 한다." },
      { term: "content 블록 (답변 조각)", desc: "AI의 응답이 담긴 상자다. 일반 글자(text)뿐만 아니라 생각 과정(thinking)이나 도구 실행 요청(tool_use) 같은 여러 종류의 조각이 들어올 수 있어 종류를 보고 구분한다." },
      { term: "stop_reason (종료 이유)", desc: "AI가 답변을 멈춘 이유다. 정상 완료(end_turn), 길이 제한으로 잘림(max_tokens), 도구 사용 요청(tool_use), 거절(refusal) 등이 있다." },
      { term: "usage (사용량 영수증)", desc: "내가 보낸 글자량(input_tokens)과 AI가 만든 글자량(output_tokens)을 알려 주는 정보다. 이걸 보고 이번 요청에 요금이 얼마나 나왔는지 계산한다." },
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
      "AI API는 과거 대화를 기억하지 못한다. 대화를 이어 가려면 내 서버나 앱이 대화 기록을 저장해 두고 매번 함께 보내야 한다.",
      "AI 응답은 여러 조각이 섞인 배열로 온다. 조각의 종류(type)를 확인해 일반 텍스트만 안전하게 꺼내 쓴다.",
      "답변이 중간에 잘리거나 거절당할 수 있으므로 종료 이유(stop_reason)를 항상 검사한다.",
      "비밀 열쇠(API 키)는 절대 브라우저(프론트엔드) 코드에 넣지 말고, 반드시 내 백엔드 서버에서만 안전하게 호출한다.",
    ],
    qa: [
      { q: "웹사이트 프론트엔드(브라우저)에서 바로 AI API를 호출하면 안 되나요?", a: "절대 안 된다. 브라우저에서 보내는 요청은 개발자 도구로 누구나 훔쳐볼 수 있어서 내 비밀 열쇠(API 키)가 그대로 유출된다. 남이 내 열쇠로 AI를 마음대로 써서 요금 폭탄을 맞을 수 있으므로, 반드시 백엔드 서버를 거쳐서 호출해야 한다." },
      { q: "비싼 모델과 싼 모델 중 어떤 걸 골라야 하나요?", a: "복잡한 추론이나 코딩처럼 정확도가 최우선이면 성능이 높은 모델(Opus 계열)을, 단순 요약·분류처럼 빠르고 싸게 많이 처리해야 하면 가벼운 모델(Sonnet·Haiku 계열)을 쓴다. 실제 서비스 데이터 몇 개로 직접 비교해 보고 정하는 것이 가장 좋다." },
    ],
    related: ["스트리밍", "도구 사용", "비용과 토큰 관리", "Spring AI로 LLM 연동"],
  },

  스트리밍: {
    summary: "AI가 답변 전체를 다 만들 때까지 하염없이 기다리지 않고, 만들어지는 글자를 실시간으로 한 조각씩 바로바로 받아 화면에 띄우는 방식이다. 챗GPT처럼 글자가 타자기 치듯 스르륵 나타나게 만들어 사용자가 훨씬 빠르다고 느끼게 해 준다.",
    level: "중급",
    tags: ["LLM API", "스트리밍", "SSE"],
    updated: "2026-12-10",
    analogy: "장문의 편지를 다 쓴 뒤에 우편으로 한 번에 부치는 대신, 전화로 한 문장씩 바로 불러 주는 것과 같다. 전체 내용을 다 듣는 총 시간은 비슷해도, 듣는 사람은 기다리지 않고 1초 만에 첫 마디를 들을 수 있다.",
    why: "AI가 긴 글을 쓰려면 10초~30초 이상 걸릴 때도 많다. 그 시간 동안 화면이 아무 반응 없이 빙글빙글 돌기만 하면 사용자는 '앱이 멈췄나?' 하고 뒤로 가기를 눌러 버린다. 게다가 서버 통신 대기 시간 제한(타임아웃)에 걸려 연결이 끊어지기도 한다. 스트리밍을 쓰면 첫 글자가 금방 뜨고 연결도 끊어지지 않는다.",
    flow: [
      { title: "스트리밍 모드로 요청", desc: "AI에게 요청할 때 '한 번에 주지 말고 생기는 대로 보내 줘(stream: true)' 옵션을 켠다." },
      { title: "작은 조각들(이벤트) 수신", desc: "서버가 HTTP 연결을 열어 두고(SSE 방식), 시작 알림 → 글자 조각(text_delta) 여러 번 → 종료 알림 순서로 데이터를 흘려보낸다." },
      { title: "화면에 바로 이어 붙이기", desc: "글자 조각이 도착할 때마다 기다리지 않고 화면의 말풍선 끝에 바로 덧붙여 보여 준다." },
      { title: "마무리 정보 확인", desc: "모든 조각이 다 오면 완성된 전체 문장과 사용량(usage), 종료 이유(stop_reason)를 최종 정리해서 받는다." },
      { title: "브라우저로 전달", desc: "백엔드 서버가 AI에게 받은 글자 조각을 그대로 브라우저(프론트엔드)로 실시간 토스해 준다." },
    ],
    flowNote: "답변 길이를 아주 길게(수만 토큰 이상) 설정할 때는 연결이 끊어지는 걸 막기 위해 SDK가 스트리밍 사용을 필수로 요구하기도 한다. 복잡한 이벤트를 일일이 다루기 귀찮다면 SDK의 stream()과 finalMessage() 도우미를 쓰면 훨씬 간단하다.",
    concepts: [
      { term: "SSE (Server-Sent Events)", desc: "서버가 브라우저와 연결을 끊지 않고 계속 열어 둔 채, 새 데이터가 생길 때마다 일방적으로 밀어 넣어 주는 표준 통신 방식이다." },
      { term: "TTFT (첫 글자 도착 시간)", desc: "Time To First Token의 약자로, 질문 버튼을 누르고 화면에 첫 글자가 뜰 때까지 걸리는 시간이다. 사용자가 느끼는 '빠르다/느리다'는 이 시간이 결정한다." },
      { term: "text_delta (글자 조각)", desc: "스트리밍 중에 날아오는 작은 글자 단위(한 글자~한 단어 정도)를 담은 데이터 조각이다." },
      { term: "finalMessage()", desc: "조각들을 따로 모으지 않아도 스트림이 끝났을 때 완성된 답변과 사용량 정보를 한 번에 돌려주는 SDK 편의 기능이다." },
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
      "채팅 화면이나 긴 글을 생성하는 기능이라면 무조건 스트리밍을 기본으로 적용한다.",
      "사용자가 답변을 보다가 브라우저 창을 닫으면 즉시 생성을 중단(abort)시켜 쓸데없는 토큰 요금이 나가는 걸 막는다.",
      "글자가 오는 도중에 네트워크가 끊길 수 있으므로, 지금까지 받은 글자를 지우지 말고 오류 안내와 다시 시도 버튼을 준비한다.",
      "중간에 Nginx 같은 웹 서버(프록시)가 데이터를 한꺼번에 모았다가 보내려는 습관(버퍼링)이 있으면 스트리밍이 끊겨 보이므로 버퍼링 끄기 설정을 확인한다.",
    ],
    qa: [
      { q: "스트리밍으로 받으면 일반 호출보다 요금이 더 비싼가요?", a: "아니다. 결국 똑같은 글자(토큰)를 만들어 내기 때문에 요금은 완전히 같다. 오히려 사용자가 중간에 페이지를 닫았을 때 생성을 중단(abort)하면 남은 글자만큼 요금을 아낄 수 있다." },
      { q: "코드는 스트리밍으로 짰는데, 화면에서는 몇 초 동안 멈춰 있다가 글자가 한꺼번에 팍 떠요.", a: "중간에 끼어 있는 Nginx나 클라우드 로드밸런서 같은 중계 서버가 작은 조각들을 모았다가 한 번에 보내는 '버퍼링' 기능을 켜 둬서 그렇다. Nginx 설정에서 proxy_buffering off를 켜거나 응답 헤더에 X-Accel-Buffering: no를 넣으면 즉시 해결된다." },
    ],
    related: ["API 호출 기초", "도구 사용", "비용과 토큰 관리"],
  },

  "도구 사용": {
    summary: "AI가 스스로 못 하는 일(최신 날씨 조회, 회사 DB 검색, 주문 취소 등)을 할 수 있도록, 개발자가 미리 만들어 둔 함수 목록을 AI에게 알려 주고 필요할 때 대신 실행해 달라고 요청하게 만드는 기능이다. AI는 '어떤 함수를 어떤 값으로 불러 달라'고 요청만 하고, 실제 실행은 내 서버 코드가 맡아서 결과를 AI에게 돌려준다.",
    level: "중급",
    tags: ["LLM API", "Tool Use", "Function Calling"],
    updated: "2026-12-10",
    analogy: "고객센터 AI 상담원에게 '사내 전산 조회 직원'을 붙여 주는 것과 같다. 손님이 '내 택배 어디 있어요?'라고 물으면, 상담원(AI)은 전산에 직접 못 들어가니 '주문번호 A-1029 조회해 주세요'라고 메모를 넘긴다. 그러면 전산 직원(내 서버)이 조회 결과를 알려 주고, 상담원이 그걸 보고 손님에게 친절히 답해 준다.",
    why: "AI는 과거 데이터로만 학습되어 있어서 방금 들어온 주문 상태나 오늘 날씨, 우리 회사 내부 데이터베이스 내용을 전혀 모른다. 복잡한 숫자 계산도 자주 틀린다. 도구 사용(Tool Use)을 연결해야 비로소 AI가 단순한 말동무를 넘어 '실제 데이터를 찾아보고 일을 처리하는 비서'가 된다.",
    flow: [
      { title: "도구 명단 알려 주기", desc: "내 서버에 있는 함수들의 이름, 언제 쓰는지 설명, 필요한 입력값 형식을 적어서 AI 요청에 함께 보낸다." },
      { title: "AI의 실행 요청", desc: "AI가 질문을 읽고 '이건 주문 조회 함수가 필요하겠다'고 판단하면, 답변 대신 '이 함수를 이 입력값으로 실행해 줘(tool_use)'라는 요청을 보낸다." },
      { title: "내 서버에서 실제 실행", desc: "내 백엔드 코드가 그 요청을 받아서, 사용자가 권한이 있는지 확인한 뒤 실제 DB나 외부 API를 호출한다." },
      { title: "실행 결과 돌려주기", desc: "함수를 실행해서 얻은 결과(예: '배송 중, 내일 도착')를 tool_result라는 딱지를 붙여 AI에게 다시 보낸다." },
      { title: "최종 답변 완성", desc: "결과를 받은 AI가 추가 도구가 더 필요한지 보고, 충분하면 사용자에게 자연스러운 문장으로 최종 답변을 해 준다." },
    ],
    flowNote: "AI가 한 번에 여러 도구를 동시에 불러 달라고 할 수도 있다(예: 서울 날씨와 부산 날씨 동시 요청). 이때는 모든 실행 결과를 하나의 user 메시지 안에 모아서 한 번에 돌려줘야 하며, 실행 중 에러가 나면 is_error: true로 실패 사실도 알려 줘야 AI가 대처할 수 있다.",
    concepts: [
      { term: "tool_use 블록", desc: "AI가 '이 도구를 실행해 주세요'라며 보내는 요청서다. 도구 이름, 넣을 값(JSON), 요청 번호(id)가 들어 있다." },
      { term: "tool_result 블록", desc: "내 서버가 도구를 실행한 뒤 결과를 담아 AI에게 돌려주는 답장이다. 아까 받은 요청 번호(tool_use_id)를 맞춰서 보내야 한다." },
      { term: "strict: true (형식 엄격 모드)", desc: "AI가 도구 입력값을 만들 때 오타를 내거나 정해진 JSON 형식을 어기지 않도록 강제로 맞춰 주는 안전장치다." },
      { term: "Tool Runner", desc: "개발자가 while 반복문을 직접 짜지 않아도 SDK가 알아서 도구 실행과 결과 전달을 반복해 주는 편리한 도우미 기능이다." },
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
      "AI가 직접 DB를 건드리는 게 아니다. AI는 '실행해 달라고 요청'만 하고, 실제 실행 전 권한 검사와 안전 확인은 반드시 내 서버 코드가 해야 한다.",
      "도구 설명(description)을 사람에게 설명하듯 구체적으로 적어야 AI가 헷갈리지 않고 알맞은 순간에 도구를 고른다.",
      "도구를 여러 개 실행했을 때는 결과를 하나의 user 메시지에 모두 묶어서 보내고, 실패했을 때도 숨기지 말고 에러 표시(is_error)로 알려 준다.",
      "일부 최신 모델은 특정 도구를 무조건 쓰라고 강제하면 오류(400)가 날 수 있으므로, 평소에는 자동 선택(auto)으로 두고 프롬프트로 명확히 지시하는 편이 안전하다.",
    ],
    qa: [
      { q: "연결해야 할 도구가 50개, 100개씩 많아지면 어떻게 하나요?", a: "도구 설명을 매번 다 보내면 입력 글자 수(토큰)만 잔뜩 늘어나 요금이 많이 나오고, AI도 선택을 헷갈려 한다. 질문과 관련된 도구 몇 개만 골라서 넣어 주거나, 필요할 때만 도구 목록을 검색해 불러오는 방식(defer_loading 등)을 쓴다." },
      { q: "도구 실행 반복문(while 루프)을 개발자가 매번 직접 짜야 하나요?", a: "간단한 작업은 SDK에서 제공하는 자동 실행기(Tool Runner)를 쓰면 편하다. 하지만 '결제하기 전에 사람에게 확인 받기'나 '특정 조건에서 로그 남기기'처럼 중간 제어가 필요하면 예제처럼 직접 반복문을 짜는 게 훨씬 안전하고 제어하기 좋다." },
    ],
    related: ["구조화 출력", "에이전트 루프", "MCP", "프롬프트 인젝션 방어"],
  },

  "프롬프트 캐싱": {
    summary: "매번 AI에게 똑같이 보내는 긴 앞부분(역할 설명, 도구 목록, 참고 문서 등)의 계산 결과를 AI 서버 쪽에 잠깐 저장해 두고 재사용하는 기능이다. 똑같은 글을 매번 새로 읽지 않으니 입력 요금이 크게 줄고 첫 글자가 뜨는 속도도 빨라진다.",
    level: "중급",
    tags: ["LLM API", "캐싱", "비용"],
    updated: "2026-12-10",
    analogy: "두꺼운 회사 규정집을 들고 매일 팀장님께 질문하러 가는 상황이다. 매번 1페이지부터 끝까지 다시 읽어 달라고 하면 시간도 오래 걸리고 힘든데, 어제 읽은 데까지 책갈피(캐시)를 꽂아 두고 바뀐 질문만 바로 물어보는 것과 같다. 단, 규정집 앞쪽 한 글자라도 고치면 책갈피가 무효가 되어 처음부터 다시 읽어야 한다.",
    why: "사내 문서 챗봇이나 코딩 도우미를 만들면 매번 질문할 때마다 수만 글자짜리 매뉴얼과 시스템 설정을 함께 보내야 한다. 캐싱을 안 하면 사용자가 '안녕?' 한마디 할 때도 매뉴얼 전체 읽기 요금을 매번 내야 해서 비용이 감당 안 된다. 캐싱을 켜 두면 재사용하는 앞부분 요금이 90% 가까이 싸지고 응답 속도도 확 빨라진다.",
    flow: [
      { title: "변하지 않는 내용을 맨 앞으로", desc: "AI는 도구 정의 → 시스템 설정 → 대화 목록 순서로 읽는다. 항상 똑같은 고정 내용을 앞쪽에 배치한다." },
      { title: "책갈피 꽂기 (캐시 지점 표시)", desc: "고정되는 내용의 맨 마지막 블록에 '여기까지 기억해 둬(cache_control)'라는 표시를 붙인다." },
      { title: "첫 번째 요청 (캐시 만들기)", desc: "처음 보낼 때는 서버가 내용을 읽고 저장하느라(cache_creation) 평소보다 약간의 저장 비용이 든다." },
      { title: "다음 요청 (캐시 꺼내 쓰기)", desc: "약 5분 안에 같은 앞부분으로 다시 요청하면 저장된 걸 바로 읽어 와서(cache_read) 요금도 싸지고 속도도 빨라진다." },
      { title: "제대로 적용됐는지 확인", desc: "응답 영수증(usage)에서 cache_read_input_tokens 숫자가 0이면 앞부분 어딘가가 자꾸 바뀌고 있다는 뜻이니 점검한다." },
    ],
    flowNote: "캐싱이 자꾸 실패하는 가장 흔한 실수는 고정 부분에 '현재 시각(예: 14시 03분 22초)'이나 '랜덤 요청 ID'를 섞어 넣는 것이다. 매번 달라지는 값은 반드시 책갈피(cache_control) 뒤쪽에 있는 사용자 질문 쪽에 넣어야 한다.",
    concepts: [
      { term: "앞부분 일치 (Prefix 매칭)", desc: "요청의 맨 처음부터 책갈피를 꽂은 곳까지 토씨 하나 안 틀리고 100% 똑같아야만 캐시가 작동한다." },
      { term: "cache_control (책갈피)", desc: "'여기까지 저장해 주세요'라고 표시하는 옵션이다. 한 요청 안에 최대 4군데까지 꽂을 수 있다." },
      { term: "TTL (유지 시간)", desc: "책갈피가 살아 있는 시간이다. 기본 5분이며, 5분 안에 다시 호출하면 유지 시간이 또 5분 연장된다(1시간 옵션도 있음)." },
      { term: "최소 길이 조건", desc: "너무 짧은 문장(몇백 글자 수준)은 저장하는 수고가 더 커서 캐싱이 적용되지 않는다. 모델마다 정해진 최소 토큰 수 이상이어야 작동한다." },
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
      "절대 안 바뀌는 내용(규칙, 긴 문서)은 맨 앞에, 매번 바뀌는 질문은 맨 뒤에 둔다.",
      "응답의 usage 안에 있는 cache_read_input_tokens 값을 보고 실제로 할인을 받고 있는지 꼭 확인한다.",
      "현재 시간, 요청 번호, 순서가 매번 뒤바뀌는 도구 목록이 앞부분에 섞이지 않게 조심한다.",
      "대화가 길어지는 챗봇에서는 마지막 대화 근처에 책갈피를 옮겨 꽂아 지금까지 나눈 대화를 계속 재사용한다.",
    ],
    qa: [
      { q: "내가 만든 캐시를 다른 사용자가 질문할 때도 같이 쓸 수 있나요?", a: "같은 회사(워크스페이스) 계정 안에서는 앞부분이 완전히 똑같다면 다른 사용자의 요청에서도 재사용될 수 있다. 그래서 사용자 이름이나 개인정보 같은 건 앞부분에 넣지 말고 뒤쪽 사용자 메시지에 넣는 게 좋다." },
      { q: "질문마다 AI 모델을 바꾸면 캐시도 유지되나요?", a: "아니다. 캐시는 모델마다 따로 저장된다. 요청할 때마다 다른 모델로 갈아타면 매번 새로 읽어야 하므로 캐시 할인 효과를 보기 어렵다." },
    ],
    related: ["비용과 토큰 관리", "컨텍스트 윈도우", "시스템 프롬프트"],
  },

  "비용과 토큰 관리": {
    summary: "AI API 요금은 '내가 보낸 글자 수(입력 토큰) × 단가'와 'AI가 만든 글자 수(출력 토큰) × 단가'를 더해서 나온다. 비용을 아끼려면 먼저 프롬프트 캐싱과 불필요한 글자 줄이기처럼 품질 손해가 없는 방법부터 쓰고, 그다음에 가벼운 모델 선택이나 배치(묶음) 처리를 검토하는 순서가 좋다.",
    level: "중급",
    tags: ["LLM API", "비용", "토큰"],
    updated: "2026-12-10",
    analogy: "택시 요금과 비슷하다. 내가 보낸 글자는 기본요금, AI가 답변을 길게 쓰는 건 주행요금(보통 몇 배 더 비쌈)이다. 매일 같은 길을 가면 정기권(프롬프트 캐싱)으로 크게 할인받을 수 있고, 급하지 않은 짐은 합승 화물(배치 API)로 보내면 반값에 처리할 수 있다.",
    why: "혼자 테스트할 때는 몇백 원밖에 안 나오던 AI 비용이, 실제 사용자가 몰리거나 AI가 스스로 여러 번 도구를 부르는 에이전트가 되면 한 달에 수백만~수천만 원으로 불어날 수 있다. '한 번 호출할 때 얼마'가 아니라 '사용자 요청 하나를 끝낼 때까지 총 얼마가 들었는지'를 계산하고 통제해야 서비스가 적자를 보지 않는다.",
    flow: [
      { title: "어디서 돈이 나가는지 기록", desc: "모든 API 호출마다 모델명, 어떤 기능인지, 어떤 사용자인지, 토큰 사용량(usage)을 로그로 남긴다." },
      { title: "품질 손해 없는 절약부터", desc: "프롬프트 캐싱을 켜고, 쓸데없는 설명이나 안 쓰는 도구 목록을 지우며, 답변을 쓸데없이 길게 하지 말라고 지시한다." },
      { title: "급하지 않은 일은 묶음 처리", desc: "밤사이에 리뷰 수만 개를 분류하는 것처럼 실시간 응답이 필요 없는 작업은 배치(Batch) API를 써서 요금을 절반으로 낮춘다." },
      { title: "가벼운 모델·옵션 테스트", desc: "단순한 작업은 더 저렴한 모델을 쓰거나 생각 깊이(effort)를 낮춘다. 단, 품질이 망가지지 않는지 꼭 테스트해 본다." },
      { title: "안전장치 걸기", desc: "사용자별 하루 호출 제한과 회사 전체 일일 예산 알람을 설정해 요금 폭탄을 막는다." },
    ],
    flowNote: "무조건 싼 모델로 바꿨다가 AI가 엉뚱한 답을 해서 사용자가 다시 물어보거나 에러가 나면, 결국 여러 번 호출하게 되어 전체 비용이 오히려 더 늘어날 수 있다. 반드시 '작업 하나를 성공적으로 끝내는 총비용'으로 비교해야 한다.",
    concepts: [
      { term: "입력/출력 단가", desc: "보통 100만 토큰(약 영단어 75만 개, 한국어 약 40~50만 자)당 달러($)로 계산한다. AI가 말을 만들어 내는 '출력 단가'가 읽는 '입력 단가'보다 보통 3~5배 비싸다." },
      { term: "Batch API (묶음 처리)", desc: "당장 답을 주지 않고 최대 24시간 안에 비동기로 처리해 주는 대신 요금을 50% 깎아 주는 대량 작업 전용 API다." },
      { term: "count_tokens", desc: "AI에게 실제로 질문을 보내기 전에 '이 문장이 몇 토큰인지' 돈 안 내고 미리 세어 보는 기능이다." },
      { term: "작업당 비용", desc: "한 명의 사용자가 질문하고 최종 답을 얻을 때까지(재시도, 도구 호출 포함) 들어간 모든 API 비용의 합계다." },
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
      "줄이기 전에 먼저 기록한다. 어떤 기능에서 토큰을 제일 많이 쓰는지 숫자로 봐야 개선할 곳이 보인다.",
      "캐싱 켜기, 안 쓰는 문서 빼기, 답변 길이 제한하기는 답변 품질을 해치지 않으면서 바로 돈을 아끼는 최고의 방법이다.",
      "사용자가 화면 앞에서 기다리지 않아도 되는 대량 분석·분류 작업은 무조건 Batch API로 50% 할인받는다.",
      "모델을 저렴한 걸로 내릴 때는 성능 평가 데이터로 정확도가 떨어지지 않는지 확인하고 바꾼다.",
    ],
    qa: [
      { q: "악의적인 사용자가 질문을 무한정 보내서 요금 폭탄이 터지면 어떡하죠?", a: "사용자별로 1분에 보낼 수 있는 횟수와 하루 최대 토큰 한도를 정해 두어야 한다. 한 번에 보낼 수 있는 질문 글자 수도 제한하고, 평소보다 비용이 갑자기 튀면 슬랙이나 메일로 바로 알람이 오게 설정한다." },
      { q: "max_tokens(최대 길이) 숫자를 작게 적으면 요금이 줄어드나요?", a: "아니다. 요금은 '설정한 최대치'가 아니라 'AI가 실제로 만든 글자 수'만큼만 나온다. 오히려 max_tokens를 너무 작게 잡으면 답변이 중간에 뚝 끊겨서 다시 요청하게 되므로 손해다. 답변 길이는 '3줄로 요약해 줘'처럼 프롬프트로 지시하고 max_tokens는 여유롭게 두는 게 맞다." },
    ],
    related: ["프롬프트 캐싱", "토큰과 토크나이저", "비용 최적화"],
  },

  "Spring AI로 LLM 연동": {
    summary: "자바(Java)와 스프링 부트(Spring Boot) 서버에서 복잡한 HTTP 통신 코드를 직접 짜지 않고, 스프링 스타일 그대로 AI 모델을 불러 쓸 수 있게 해 주는 공식 프레임워크다. 데이터베이스를 다룰 때처럼 설정 파일에 키만 넣고 ChatClient라는 객체로 질문을 보내고 답변을 받을 수 있다.",
    level: "중급",
    tags: ["Spring AI", "Spring Boot", "LLM API"],
    updated: "2026-12-10",
    analogy: "데이터베이스 회사(MySQL, Oracle, PostgreSQL)가 달라도 자바에서는 JDBC라는 공통 표준으로 똑같이 SQL을 날리는 것과 같다. Spring AI도 AI 회사(Anthropic, OpenAI, Google 등)가 달라도 똑같은 자바 코드로 모델을 바꿔 가며 부를 수 있게 해 주는 만능 어댑터다.",
    why: "자바 백엔드에서 AI API를 생으로 직접 호출하려면 JSON 변환, 에러 재시도, 스트리밍 처리, 도구 호출 반복문, 대화 기억 저장을 전부 처음부터 직접 코딩해야 한다. Spring AI를 쓰면 이런 번거로운 기능을 스프링 빈(Bean)과 애너테이션(@Tool 등)으로 깔끔하게 붙일 수 있어 개발 속도가 훨씬 빨라진다.",
    flow: [
      { title: "라이브러리 추가", desc: "build.gradle 같은 설정 파일에 Spring AI와 사용할 AI 모델용 스타터(예: Anthropic)를 추가한다." },
      { title: "키와 모델 설정", desc: "application.yml에 환경 변수로 API 키를 연결하고 기본으로 쓸 모델 이름과 옵션을 적는다." },
      { title: "ChatClient 준비", desc: "스프링이 자동으로 만들어 주는 빌더(Builder)를 받아서 기본 역할(System 프롬프트)을 정한 ChatClient를 등록한다." },
      { title: "질문하고 답 받기", desc: "prompt().user(질문).call() 형태로 호출한다. .content()로 글자만 받거나 .entity()로 자바 객체(Record)에 바로 담을 수 있다." },
      { title: "고급 기능 붙이기", desc: "자바 메서드에 @Tool을 붙여 AI가 실행할 수 있게 하고, Advisor라는 기능을 끼워 대화 기억이나 문서 검색(RAG)을 추가한다." },
    ],
    flowNote: "Spring AI는 여러 AI 회사의 기능을 공통으로 묶어 주기 때문에, 특정 AI 회사가 어제 새로 출시한 따끈따끈한 최신 옵션은 바로 지원되지 않을 수도 있다. 최신 기능이 꼭 필요하다면 해당 AI 회사의 공식 자바 SDK를 직접 쓰는 게 낫다.",
    concepts: [
      { term: "ChatClient", desc: "Spring AI에서 AI에게 말을 걸 때 쓰는 핵심 도구다. 체인처럼 메서드를 이어 붙여(.prompt().user().call()) 읽기 쉽게 호출한다." },
      { term: "Advisor (어드바이저)", desc: "AI에게 요청을 보내기 전후에 중간에 끼어들어 '이전 대화 기억 붙여 주기', '관련 문서 찾아서 넣어 주기', '로그 남기기' 같은 일을 자동으로 해 주는 도우미다." },
      { term: "@Tool", desc: "평범한 자바 메서드 위에 이 딱지만 붙이면, AI가 알아서 '아, 이 자바 함수를 실행하면 되겠구나' 하고 찾아서 쓸 수 있게 해 주는 애너테이션이다." },
      { term: "entity() (자바 객체 변환)", desc: "AI의 줄글 답변을 일일이 자르지 않아도, 미리 만들어 둔 자바 클래스나 Record 모양에 딱 맞춰 자동으로 값을 채워서 돌려주는 기능이다." },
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
      "ChatClient 하나만 익히면 일반 답변, 스트리밍, 자바 객체 변환, 도구 연결까지 모두 일관된 코드로 짤 수 있다.",
      "application.yml에 API 키를 글자 그대로 적지 말고, 반드시 환경 변수(${ANTHROPIC_API_KEY})로 불러오게 만든다.",
      "@Tool로 연결한 자바 함수도 결국 내 서버에서 도는 코드이므로, 권한 확인과 입력값 검증을 빼먹으면 안 된다.",
      "Spring AI는 버전이 올라가면서 설정 이름이나 패키지명이 자주 바뀌는 편이니, 쓰는 버전에 맞는 공식 문서를 확인해야 한다.",
    ],
    qa: [
      { q: "Spring AI를 쓸까요, 아니면 AI 회사 공식 Java SDK를 쓸까요?", a: "나중에 OpenAI에서 Claude로 모델을 쉽게 갈아타고 싶거나, 스프링 부트의 RAG·메모리 기능을 빠르게 조립하고 싶다면 Spring AI가 좋다. 반대로 특정 AI의 최신 고급 기능(프롬프트 캐싱 세밀한 제어 등)을 100% 다 활용해야 한다면 공식 SDK를 직접 쓰는 편이 깔끔하다." },
      { q: "사용자가 이전에 했던 말을 AI가 기억하게 하려면 어떻게 하나요?", a: "Spring AI에서 제공하는 ChatMemory와 MessageChatMemoryAdvisor를 연결하면 된다. 대화방 ID(conversationId)만 넘겨주면 이전 대화를 메모리나 DB(JDBC, Redis 등)에서 꺼내서 매번 함께 보내 준다." },
    ],
    related: ["API 호출 기초", "도구 사용", "RAG란 무엇인가"],
  },

  "RAG란 무엇인가": {
    summary: "RAG(검색 증강 생성)는 AI에게 질문을 던지기 전에, 먼저 우리 회사 문서나 데이터베이스에서 관련 내용을 검색해 찾아온 다음 '이 자료를 보고 답해 줘'라고 함께 건네주는 방식이다. AI 모델을 새로 학습시키지 않고도 최신 정보나 비공개 사내 자료를 정확하게 답하게 만들고, 거짓말(환각)도 크게 줄여 준다.",
    level: "기초",
    tags: ["RAG", "검색", "LLM"],
    updated: "2026-12-10",
    analogy: "시험을 볼 때 내용을 전부 머릿속에 외워서 푸는 대신, 책을 펴고 푸는 '오픈북 시험'과 같다. AI가 모든 사내 규정을 외울 필요 없이, 질문이 들어오면 규정집에서 딱 맞는 페이지를 먼저 찾아 펼쳐 준 뒤 그 페이지를 읽고 답을 적게 하는 것이다. 덕분에 '규정집 42쪽 참고'라고 출처도 같이 적어 줄 수 있다.",
    why: "챗GPT나 클로드 같은 AI는 인터넷 공개 글로만 학습했기 때문에, 어제 바뀐 우리 서비스 요금표나 회사 내부 보안 문서, 고객별 주문 내역을 전혀 알지 못한다. 그렇다고 매일 문서가 바뀔 때마다 수억 원을 들여 AI를 새로 학습시킬 수는 없다. RAG를 쓰면 문서만 갈아 끼우면 답변이 즉시 최신화되고, '신입사원이 볼 수 없는 기밀문서는 검색에서 빼기' 같은 권한 제어까지 가능하다.",
    flow: [
      { title: "문서 준비하기 (색인)", desc: "PDF, 노션, 사내 위키 같은 문서를 모아서 읽기 좋은 크기(청크)로 잘게 자른 뒤, 검색하기 쉽게 벡터 DB(의미 검색 창고)에 저장해 둔다." },
      { title: "관련 내용 찾기 (검색)", desc: "사용자가 질문을 하면 질문의 의미와 가장 비슷한 문서 조각 몇 개를 DB에서 빠르게 찾아온다." },
      { title: "알짜배기 추리기 (재정렬)", desc: "찾아온 후보 조각들 중에서 진짜 질문의 정답이 들어 있을 만한 상위 몇 개만 정밀하게 다시 골라낸다." },
      { title: "자료 건네고 답변 만들기 (생성)", desc: "골라낸 문서 조각들을 AI 질문지 안에 '참고 자료'로 같이 넣으면서 '반드시 이 자료 안에서만 답해'라고 지시한다." },
      { title: "출처 달고 거짓말 막기", desc: "어느 문서에서 찾았는지 출처를 표시해 주고, 자료에 답이 없으면 억지로 지어내지 말고 '모른다'고 답하게 한다." },
    ],
    flowNote: "RAG에서 답변이 엉망으로 나오는 이유의 80%는 AI 모델이 멍청해서가 아니라 '검색 단계에서 엉뚱한 문서를 찾아와서'다. 정답이 담긴 문서 조각을 못 찾아오면 아무리 똑똑한 AI도 답을 맞힐 수 없다.",
    concepts: [
      { term: "Retriever (검색기)", desc: "사용자의 질문을 받아 수많은 문서 중에서 가장 관련 있는 조각을 찾아오는 역할을 하는 부품이다." },
      { term: "Grounding (근거 기반 답변)", desc: "AI가 자기 머릿속 기억으로 아무 말이나 지어내지 않고, 우리가 건네준 참고 문서에만 발을 딛고 답하게 묶어 두는 것이다." },
      { term: "Citation (출처 인용)", desc: "AI가 만든 답변의 각 문장이 참고 자료 중 몇 번 문서에서 왔는지 [1], [2]처럼 꼬리표를 달아 사용자가 믿고 확인할 수 있게 하는 기능이다." },
      { term: "메타데이터 필터", desc: "문서에 붙어 있는 부서, 작성일, 열람 권한 같은 꼬리표를 보고 '인사팀 문서만 검색해', '2026년 자료만 찾아'처럼 검색 범위를 미리 좁혀 주는 조건이다." },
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
      "RAG = 먼저 찾아오고(검색) + 그 자료를 보고 답하기(생성)다. 비싼 모델 재학습 없이 사내 정보와 최신 정보를 다루는 표준 방법이다.",
      "AI가 답변을 잘 못하면 프롬프트를 고치기 전에 '검색기가 진짜 필요한 문서를 제대로 찾아왔는지'부터 확인해야 한다.",
      "참고 자료에 없는 내용은 절대로 추측해서 답하지 말고 '관련 문서가 없습니다'라고 솔직하게 말하게 지시해야 안전하다.",
      "사용자가 볼 권한이 없는 문서는 AI에게 건네주기 전 검색 단계에서부터 철저히 걸러 내야 보안 사고가 안 난다.",
    ],
    qa: [
      { q: "RAG를 쓰면 AI가 거짓말(환각)을 아예 안 하나요?", a: "확실히 줄어들지만 0%가 되지는 않는다. 검색기가 잘못된 문서를 가져왔거나, 문서에 없는 내용을 AI가 눈치껏 이어 붙이려 할 때 거짓말이 생긴다. 그래서 '자료에 없으면 모른다고 해라'라고 명확히 시키고, 출처를 꼭 적게 해서 검증할 수 있게 만들어야 한다." },
      { q: "우리 회사 문서가 A4 20장 정도로 적으면 굳이 RAG를 안 쓰고 그냥 프롬프트에 다 넣어도 되나요?", a: "맞다! 문서가 그렇게 적다면 복잡한 검색 DB를 만들 필요 없이 질문할 때마다 문서 전체를 프롬프트에 통째로 넣고 '프롬프트 캐싱'만 켜는 게 훨씬 간단하고 정확도도 높다. 문서가 수백~수만 장으로 늘어나거나, 자주 바뀌거나, 사람마다 볼 수 있는 문서가 다를 때 RAG가 필요하다." },
    ],
    related: ["청킹 전략", "벡터 DB", "리랭킹", "파인튜닝 vs RAG"],
  },

  "파인튜닝 vs RAG": {
    summary: "파인튜닝(미세 조정)은 AI 모델 자체에 데이터를 추가로 공부시켜 말투나 작업 방식을 바꾸는 것이고, RAG는 모델은 그대로 둔 채 필요한 정보만 그때그때 검색해서 참고 자료로 넣어 주는 방식이다. 새로운 지식이나 문서를 알려 주려면 RAG를, 특정 출력 형식이나 말투를 몸에 배게 하려면 파인튜닝을 쓴다.",
    level: "중급",
    tags: ["RAG", "파인튜닝", "설계"],
    updated: "2026-12-10",
    analogy: "파인튜닝은 신입사원을 몇 달간 연수원에 보내 일하는 습관과 말투 자체를 새로 교육하는 것이고, RAG는 직원 책상 위에 최신 업무 매뉴얼을 놓아 두고 필요할 때마다 펼쳐 보게 하는 것이다. 가격표나 규정이 매주 바뀐다면 직원을 매주 연수원에 보내는 것(파인튜닝)보다 매뉴얼 종이 한 장을 바꿔 끼우는 것(RAG)이 훨씬 싸고 빠르다.",
    why: "처음 AI 프로젝트를 시작할 때 많은 사람들이 '우리 회사 데이터를 AI에게 학습(파인튜닝)시키면 다 알겠지?'라고 오해한다. 하지만 파인튜닝으로 사실을 외우게 하면 정보가 바뀔 때마다 처음부터 다시 학습시켜야 하고, 여전히 거짓말도 하며 출처도 못 댄다. 문제의 성격에 따라 프롬프트 → RAG → 파인튜닝 순서로 알맞은 도구를 골라야 시간과 돈을 아낀다.",
    flow: [
      { title: "1단계: 프롬프트로 먼저 해결", desc: "역할 설정, 예시 몇 개 보여 주기(few-shot), 출력 형식 지정만으로 해결되는지 먼저 시도한다. 가장 빠르고 공짜에 가깝다." },
      { title: "2단계: 지식이 부족하면 RAG", desc: "AI가 우리 회사 정보나 최신 사실을 몰라서 못 맞히는 거라면, 문서를 검색해서 프롬프트에 넣어 주는 RAG를 붙인다." },
      { title: "3단계: 말투·형식 문제면 파인튜닝", desc: "프롬프트로 아무리 시켜도 독특한 말투, 복잡한 특수 분류, 정해진 양식이 잘 안 지켜지고, 정답 예시 데이터가 수백~수천 개 쌓여 있을 때 파인튜닝을 검토한다." },
      { title: "둘을 같이 쓰기", desc: "파인튜닝으로 우리 회사 전문 용어와 보고서 말투를 익히게 한 뒤, 최신 사실 정보는 RAG로 실시간 공급하는 식으로 합쳐 쓸 수도 있다." },
    ],
    flowNote: "요즘 나오는 최신 대형 모델들은 지시를 워낙 잘 알아듣고 한 번에 읽을 수 있는 글자 수도 매우 길어서, 예전에는 파인튜닝이 꼭 필요했던 작업들도 대부분 프롬프트와 RAG만으로 깔끔하게 해결된다.",
    concepts: [
      { term: "파인튜닝 (Fine-tuning)", desc: "이미 똑똑하게 학습된 AI 모델에 우리만의 연습문제(질문-정답 쌍)를 추가로 공부시켜 모델의 뇌(가중치)를 조금 수정하는 작업이다." },
      { term: "LoRA (로라)", desc: "거대한 AI 모델 전체를 다 다시 공부시키면 컴퓨터 비용이 어마어마하므로, 아주 작은 부분만 떼어내 효율적으로 추가 학습시키는 기술이다." },
      { term: "지식 vs 행동", desc: "'무엇을 아느냐(사실 정보)'는 RAG가 담당하고, '어떤 말투와 형식으로 답하느냐(습관·스타일)'는 파인튜닝이 담당한다고 구분하면 쉽다." },
      { term: "치명적 망각 (Catastrophic Forgetting)", desc: "특정 데이터만 너무 과하게 추가 학습시켰더니, 정작 AI가 원래 잘하던 일반적인 상식이나 코딩 능력이 떨어져 버리는 부작용이다." },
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
      "새로운 정보나 자주 바뀌는 문서를 넣으려는 거면 무조건 RAG, 일관된 말투나 특수 작업 습관을 들이려는 거면 파인튜닝이다.",
      "무조건 프롬프트 다듬기부터 시작하고, 정말 안 될 때만 다음 단계(RAG → 파인튜닝)로 넘어간다.",
      "파인튜닝은 한 번 하고 끝이 아니라 고품질 학습 데이터를 계속 만들고 관리해야 해서 유지 보수 비용이 크다.",
      "답변에 근거 출처가 꼭 필요하거나, 사용자 권한별로 다른 내용을 보여 줘야 한다면 무조건 RAG가 답이다.",
    ],
    qa: [
      { q: "면접에서 'RAG와 파인튜닝 중 무엇을 선택하겠냐'고 물어보면 어떻게 답할까요?", a: "먼저 'AI에게 부족한 게 지식인지, 행동(형식/말투)인지'부터 따진다고 답한다. 사내 규정 챗봇처럼 내용이 계속 바뀌고 출처가 중요하면 RAG를 쓰고, 프롬프트로도 도저히 안 잡히는 특수한 분류나 말투를 고정해야 하며 학습 데이터가 충분할 때 파인튜닝을 고려한다고 설명하면 된다." },
      { q: "작은 오픈소스 모델을 파인튜닝해서 쓰면 대형 API보다 돈을 아낄 수 있지 않나요?", a: "특정 단순 반복 작업(예: 리뷰 긍정/부정 분류)만 수백만 건 처리할 때는 그럴 수 있다. 하지만 학습 데이터 준비, GPU 서버 운영, 모델 관리 비용까지 다 따져 보면 최신 모델의 가벼운 옵션을 쓰는 게 훨씬 싸고 성능도 좋은 경우가 많다." },
    ],
    related: ["RAG란 무엇인가", "few-shot", "신경망과 역전파"],
  },

  "벡터 DB": {
    summary: "벡터 DB(Vector Database)는 문장이나 이미지의 '의미'를 숫자 배열(벡터)로 바꿔 저장해 두고, 질문과 뜻이 가장 비슷한 데이터를 눈 깜짝할 새에 찾아 주는 특수 데이터베이스다. 일반 DB가 단어가 똑같은지 찾는데 강하다면, 벡터 DB는 단어는 달라도 의미가 비슷한 문서를 찾는 데 최적화되어 있다.",
    level: "중급",
    tags: ["RAG", "벡터 DB", "검색"],
    updated: "2026-12-10",
    analogy: "도서관 책장에 책을 제목 '가나다순'으로 꽂는 대신, '내용과 분위기가 비슷한 책끼리' 가까이 모아 둔 특수 서가다. 내가 찾고 싶은 느낌의 책 한 권 위치만 알면, 도서관 전체 책 수백만 권을 다 뒤질 필요 없이 그 책 주변 선반만 훑어봐도 딱 원하는 책들을 금방 찾을 수 있다.",
    why: "문서가 수백만 개일 때, 사용자 질문과 모든 문서를 일일이 하나씩 비교해서 '의미가 얼마나 비슷한지' 계산하면 몇 초씩 걸려 서비스가 멈춘다. 일반 DB(MySQL 등)의 인덱스(B-Tree)는 '정확히 일치하거나 크고 작은 숫자'는 잘 찾지만 '비슷한 의미의 숫자 묶음'을 찾는 기능은 없다. 그래서 0.01초 만에 비슷한 문서를 찾아 주는 벡터 전용 DB가 필요하다.",
    flow: [
      { title: "저장 공간 만들기 (컬렉션 생성)", desc: "저장할 숫자 배열(벡터)의 길이(예: 1024개)와 거리를 재는 방법(코사인 유사도 등)을 정해 테이블을 만든다." },
      { title: "문서와 의미 숫자 함께 저장", desc: "문서 조각(원문)과 그 뜻을 숫자로 바꾼 벡터, 그리고 부서·날짜 같은 부가 정보(메타데이터)를 한꺼번에 넣는다." },
      { title: "빠른 지도 만들기 (ANN 인덱스)", desc: "나중에 비슷한 걸 빨리 찾을 수 있도록 HNSW 같은 특수 지도(인덱스)를 미리 그려 둔다." },
      { title: "비슷한 문서 찾기 (검색)", desc: "사용자 질문도 똑같이 숫자 배열로 바꾼 뒤, '인사팀 문서 중에서 이 질문과 제일 가까운 5개만 줘'라고 요청한다." },
      { title: "문서 수정 및 갈아 끼우기", desc: "문서가 수정되면 옛날 조각은 지우고 새 조각을 넣는다. 만약 의미를 숫자로 바꾸는 AI(임베딩 모델)를 교체하면 모든 문서를 처음부터 다시 숫자로 바꿔 저장해야 한다." },
    ],
    flowNote: "처음 시작할 때부터 무거운 전용 벡터 DB를 새로 깔 필요는 없다. 이미 PostgreSQL을 쓰고 있고 문서가 수백만 개 이하라면 pgvector라는 확장 기능만 켜서 쓰는 게 관리할 서버도 늘어나지 않고 기존 권한 테이블과 조인(JOIN)하기도 훨씬 편하다.",
    concepts: [
      { term: "ANN (근사 최근접 이웃 검색)", desc: "수백만 개를 다 비교해서 완벽한 100점을 찾는 대신, 99% 정확도로 가장 비슷할 법한 후보를 100배 빠르게 찾아 주는 똑똑한 지름길 검색 기술이다." },
      { term: "HNSW", desc: "고속도로(상위 층)로 대충 근처 동네까지 빠르게 이동한 뒤 골목길(하위 층)에서 정확한 집을 찾는 것처럼, 여러 층의 지도를 타고 순식간에 비슷한 벡터를 찾아가는 가장 인기 있는 검색 구조다." },
      { term: "Recall (검색 재현율)", desc: "지름길(ANN)로 빠르게 찾았을 때, 일일이 다 비교했을 때의 진짜 정답을 얼마나 놓치지 않고 잘 찾아왔는지 나타내는 비율이다." },
      { term: "Pre/Post 필터 (전후 필터링)", desc: "'인사팀 문서만' 같은 조건을 벡터 검색하기 전에 먼저 거를지(Pre), 아니면 일단 비슷한 걸 찾은 뒤에 거를지(Post)의 차이다. 순서에 따라 검색 결과 개수와 속도가 크게 달라진다." },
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
      "벡터 DB의 핵심은 '의미가 비슷한 숫자 덩어리를 0.01초 만에 찾아 주는 지도(ANN 인덱스)'다.",
      "처음부터 거창한 전용 DB를 도입하기보다, 기존에 쓰던 PostgreSQL의 pgvector 같은 확장 기능으로 가볍게 시작하는 게 실무에서 운영하기 편하다.",
      "문서를 저장할 때 본문과 벡터만 넣지 말고, 누가 볼 수 있는지(권한), 언제 썼는지(날짜) 같은 메타데이터를 꼭 같이 저장해 둬야 한다.",
      "의미를 숫자로 바꾸는 임베딩 모델을 바꾸면 기존 숫자들과 기준이 달라져서 비교가 안 되므로, 나중에 다시 계산할 수 있게 원문 텍스트를 반드시 함께 보관해야 한다.",
    ],
    qa: [
      { q: "벡터 DB 하나만 쓰면 모든 검색이 완벽하게 되나요?", a: "아니다. 벡터 DB는 '돈 돌려받기 → 환불 규정'처럼 뜻을 파악하는 건 기가 막히게 잘하지만, 'ERR_4021 에러'나 '모델명 A-1029'처럼 글자가 토씨 하나 안 틀리고 딱 맞아떨어져야 하는 검색은 의외로 약하다. 그래서 일반 키워드 검색과 같이 쓰는 하이브리드 검색을 많이 쓴다." },
      { q: "'인사팀 문서만' 필터를 걸었더니 검색 결과가 5개도 안 나오고 텅 비어서 나와요.", a: "일단 전체 문서에서 가장 비슷한 5개를 먼저 뽑은 뒤 '인사팀 것만 남기기(Post-filter)'를 해서 그렇다. 5개 중에 인사팀 문서가 1개뿐이었다면 1개만 나오는 식이다. 조건을 먼저 거는 방식(Pre-filter)을 쓰거나, 처음 후보를 50개쯤 넉넉히 뽑은 뒤 거르도록 설정을 조정해야 한다." },
    ],
    related: ["임베딩", "하이브리드 검색", "청킹 전략"],
  },

  리랭킹: {
    summary: "리랭킹(Reranking)은 1차 검색으로 넉넉히 뽑아 온 문서 후보 30~50개를 더 정밀하고 똑똑한 채점 모델에게 넘겨서, 질문과 진짜 관련 있는 순서대로 다시 줄을 세워 상위 몇 개만 골라내는 단계다. 검색은 빠르게 하면서도 최종 정확도는 확 끌어올리는 핵심 비법이다.",
    level: "중급",
    tags: ["RAG", "리랭킹", "검색"],
    updated: "2026-12-10",
    analogy: "회사 신입사원 채용의 '서류 전형'과 '면접'과 똑같다. 지원자 1,000명을 처음부터 다 면접 볼 수 없으니 서류 전형(1차 검색)으로 빠르게 50명만 추린다. 그다음 50명은 면접관(리랭커)이 질문과 답변을 꼼꼼히 따져 보고 최종 합격자 5명만 뽑는다. 빠르고 정확하게 뽑기 위한 2단계 거름망이다.",
    why: "일반 벡터 검색은 질문과 문서를 각자 따로 숫자로 바꿔 둔 상태에서 거리만 재기 때문에, 단어의 미묘한 문맥 차이를 놓칠 때가 많다. 그래서 상위 5개 중 2~3개가 엉뚱한 문서로 채워지면 AI가 헷갈려서 이상한 답을 하거나 불필요한 토큰 요금만 나간다. 1차로 넓게 50개를 가져온 뒤 리랭커로 진짜 알짜 5개만 골라 주면 답변 품질이 눈에 띄게 좋아진다.",
    flow: [
      { title: "1차로 넓게 훑기 (후보 수집)", desc: "빠른 벡터 검색과 키워드 검색을 이용해 정답이 들어 있을 만한 후보 30~100개를 넉넉하게 가져온다." },
      { title: "정밀하게 다시 채점 (리랭킹)", desc: "후보 문서를 하나씩 질문과 나란히 붙여 리랭커 모델에 넣고, '이 질문에 이 문서가 얼마나 직접적인 답이 되는지' 0~1점 점수를 매긴다." },
      { title: "알짜배기만 남기기", desc: "높은 점수 순서대로 다시 줄을 세운 뒤 상위 3~5개만 남기고, 점수가 기준 이하로 낮은 엉뚱한 문서는 아예 버린다." },
      { title: "AI에게 전달", desc: "엄선된 소수의 문서만 최종 프롬프트에 넣어 AI가 헷갈리지 않고 정확하게 답하게 한다." },
      { title: "개수·점수 기준 조율", desc: "1차로 몇 개를 뽑을지, 최종 몇 개를 남길지 테스트 문제집으로 확인하며 가장 잘 맞는 숫자를 찾는다." },
    ],
    flowNote: "리랭커는 질문과 후보 문서를 하나하나 같이 읽으며 채점하기 때문에 1차 검색보다는 시간이 조금 더 걸린다. 그래서 보통 후보를 30~50개 정도로 제한해서 넘기며, Cohere나 Voyage 같은 전용 리랭커 API를 쓰는 것이 일반 LLM으로 채점하는 것보다 훨씬 빠르고 싸다.",
    concepts: [
      { term: "Bi-encoder (1차 빠른 검색)", desc: "질문과 문서를 각자 따로 숫자로 바꿔 두고 비교하는 방식이다. 엄청나게 빠르지만 둘 사이의 미묘한 관계까지는 깊게 보지 못한다." },
      { term: "Cross-encoder (정밀 리랭커)", desc: "질문과 문서 한 쌍을 한꺼번에 읽고 '둘이 얼마나 찰떡궁합인지' 직접 점수를 매기는 방식이다. 조금 느리지만 정확도가 훨씬 높다." },
      { term: "2단계 검색 (Two-stage Retrieval)", desc: "1단계에서 빠짐없이 넓게 찾고(재현율), 2단계에서 진짜 정답만 날카롭게 골라내는(정밀도) 실무 RAG의 표준 구조다." },
      { term: "점수 커트라인 (Score Threshold)", desc: "관련도 점수가 일정 기준(예: 0.3점) 미만인 문서는 아예 AI에게 주지 않고 버리는 기준선이다. 엉뚱한 문서 때문에 AI가 거짓말하는 걸 막아 준다." },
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
      "1차 검색은 '정답을 놓치지 않게 넓게 찾기', 리랭킹은 '엉뚱한 걸 쳐내고 알짜만 남기기'로 역할을 나누면 검색 품질이 확 올라간다.",
      "최종적으로 AI에게 꼭 필요한 문서 몇 개만 주니까 답변 정확도도 높아지고 입력 토큰 요금도 오히려 줄어든다.",
      "후보를 너무 많이 넘기면 응답 속도가 느려지므로, 30~50개 선에서 속도와 정확도의 균형을 맞춘다.",
      "점수 커트라인을 걸어 두면 관련 문서가 아예 없을 때 빈 목록이 남아서 AI가 깔끔하게 '모르겠습니다'라고 답할 수 있다.",
    ],
    qa: [
      { q: "리랭커 없이 1차 검색에서 그냥 5개 대신 20개를 한꺼번에 AI한테 주면 안 되나요?", a: "정답 문서가 포함될 확률은 올라가지만, 쓸데없는 문서 15개도 같이 들어가서 AI가 헷갈리기 쉽고(Lost in the Middle 현상) 토큰 비용도 4배로 늘어난다. 리랭킹은 많이 찾아서 딱 필요한 5개만 깔끔하게 추려 주는 역할을 한다." },
      { q: "전용 리랭커 모델 대신 그냥 Claude나 GPT한테 '이 50개 중에 관련 있는 거 골라 줘'라고 시키면 더 좋지 않나요?", a: "정확도는 비슷할 수 있지만, 문서 50개를 대형 AI에게 매번 읽히면 비용도 많이 들고 답변이 시작되기까지 몇 초씩 기다려야 한다. 리랭킹 전용 경량 모델은 그 일만 하도록 훈련되어 있어서 훨씬 빠르고 저렴하다." },
    ],
    related: ["하이브리드 검색", "RAG 평가 지표", "벡터 DB"],
  },

  "하이브리드 검색": {
    summary: "하이브리드 검색은 문장의 '의미'를 파악해 찾는 벡터 검색과, '정확한 단어'가 들어 있는지 찾는 키워드 검색(BM25)을 동시에 돌린 뒤 두 결과를 합쳐서 보여 주는 방식이다. 의미는 잘 통하지만 고유명사나 에러 코드에 약한 벡터 검색의 단점을 키워드 검색이 완벽하게 메워 준다.",
    level: "중급",
    tags: ["RAG", "검색", "BM25"],
    updated: "2026-12-10",
    analogy: "도서관에서 책을 찾을 때 두 명의 사서에게 동시에 부탁하는 것과 같다. 한 명(벡터 검색)은 '마음이 따뜻해지는 이야기'처럼 느낌과 뜻을 잘 찾아오고, 다른 한 명(키워드 검색)은 'ISBN-978-89'나 '에러코드 404'처럼 글자가 정확히 박혀 있는 책을 기가 막히게 찾아온다. 두 사서가 공통으로 추천한 책을 맨 앞에 두면 실패할 일이 없다.",
    why: "사용자가 '결제할 때 ERR_4021 뜨는데 어떻게 해요?'라고 물었을 때 벡터 검색만 쓰면 '비슷한 다른 결제 오류 문서(ERR_4019)'를 가져오는 실수를 자주 한다. 반대로 '돈 돌려받고 싶어요'라고 물었을 때 키워드 검색만 쓰면 문서 제목이 '환불 안내'로 되어 있어서 못 찾아온다. 실제 서비스에서는 두 가지 질문이 다 들어오기 때문에 둘을 섞어 쓰는 하이브리드 검색이 필수다.",
    flow: [
      { title: "두 검색 동시에 출발", desc: "사용자 질문을 받자마자 벡터 검색(의미 찾기)과 키워드 검색(단어 일치)을 나란히 동시에 실행한다." },
      { title: "순위 기준으로 점수 합치기 (RRF)", desc: "두 검색의 점수 계산법이 완전히 달라서 그냥 더할 수 없다. 그래서 '몇 등 했는지(순위)'만 보고 점수를 주는 RRF 공식을 써서 공정하게 합친다." },
      { title: "중복된 문서 합치기", desc: "양쪽 검색에서 모두 상위권으로 뽑힌 문서는 중복을 없애고 두 점수를 더해 순위를 맨 위로 올린다." },
      { title: "최종 정밀 채점 (리랭킹)", desc: "이렇게 합쳐진 후보 목록을 리랭커에게 넘겨 질문에 딱 맞는 최종 몇 개만 다시 고른다." },
      { title: "비율 조절", desc: "우리 서비스 질문들이 전문 용어·코드가 많은지, 일상 문장이 많은지에 따라 두 검색의 가중치를 조금씩 조절한다." },
    ],
    flowNote: "Elasticsearch나 OpenSearch 같은 검색 엔진은 키워드 검색과 벡터 검색, 그리고 결과를 합쳐 주는 RRF 기능까지 한 번에 기본으로 제공한다. PostgreSQL을 쓴다면 자체 텍스트 검색(Full-Text Search)과 pgvector를 함께 조합해서 구현할 수 있다.",
    concepts: [
      { term: "BM25 (키워드 검색)", desc: "찾으려는 단어가 문서에 얼마나 자주 나오는지, 그리고 '이, 그, 것' 같은 흔한 단어보다 희귀하고 중요한 단어가 맞았는지 따져서 점수를 매기는 전통적이고 강력한 검색 방식이다." },
      { term: "RRF (순위 기반 결합)", desc: "Reciprocal Rank Fusion의 약자로, 점수 숫자가 아니라 '검색 결과 몇 등인지(1등, 2등...)' 순위에 따라 1/(60+순위) 식으로 점수를 매겨 두 목록을 깔끔하게 합치는 공식이다." },
      { term: "희소 표현 vs 밀집 표현 (Sparse vs Dense)", desc: "단어 하나하나가 들어 있는지 표시하는 방식이 희소 표현(키워드), 문장 전체의 뜻을 수백 개 숫자로 꾹꾹 눌러 담은 것이 밀집 표현(벡터)이다." },
      { term: "형태소 분석기", desc: "한국어는 '환불하고'를 '환불 + 하고'로 잘라 줘야 키워드 검색이 잘 된다. 한국어 검색에서는 nori 같은 형태소 분석기 설정이 검색 품질을 크게 좌우한다." },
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
      "벡터 검색은 '비슷한 뜻', 키워드 검색은 '정확한 단어·코드' 담당이다. 둘을 합치면 못 찾는 문서가 확 줄어든다.",
      "두 검색 결과의 점수 단위가 다르므로 억지로 더하지 말고 순위 기반 공식(RRF)으로 합치는 게 가장 간편하고 안정적이다.",
      "한국어 문서를 키워드 검색할 때는 형태소 분석기(예: 은전한닢, nori)가 제대로 설정되어 있는지 꼭 확인해야 '환불을'과 '환불'을 같은 단어로 인식한다.",
      "하이브리드로 후보를 합친 뒤 마지막에 리랭킹을 한 번 거쳐 주면 최상의 검색 결과를 얻을 수 있다.",
    ],
    qa: [
      { q: "하이브리드 검색이 특히 빛을 발하는 상황은 언제인가요?", a: "에러 코드, 제품 모델명, 사람 이름, 법 조항 번호, 영어 약어 같은 '정확히 일치해야 하는 단어'와 일상적인 질문 문장이 섞여 있을 때다. IT 기술 문서나 고객센터, 쇼핑몰 검색에서 효과가 엄청나다." },
      { q: "벡터 검색 점수랑 키워드 검색 점수를 그냥 바로 더하면 왜 안 되나요?", a: "벡터 유사도는 보통 0에서 1 사이 숫자가 나오고, 키워드(BM25) 점수는 15.8이나 32.4처럼 끝없이 큰 숫자가 나온다. 둘을 그냥 더해 버리면 숫자가 큰 키워드 검색이 무조건 이겨 버리기 때문에, 점수 대신 순위를 쓰는 RRF 방식을 많이 사용한다." },
    ],
    related: ["리랭킹", "벡터 DB", "임베딩"],
  },

  "RAG 평가 지표": {
    summary: "RAG 시스템이 잘 작동하는지 감으로 판단하지 않고, '검색 단계'와 '답변 생성 단계'로 나누어 숫자로 채점해 보는 방법이다. 검색에서는 정답 문서를 잘 찾아왔는지(Recall@k, MRR)를 보고, 생성에서는 AI가 엉뚱한 소리 없이 근거 문서 안에서 성실하게 답했는지(충실도·관련성·정확도)를 측정한다.",
    level: "심화",
    tags: ["RAG", "평가", "Evals"],
    updated: "2026-12-10",
    analogy: "요리 대회를 심사할 때 최종 음식 맛만 보고 점수를 주는 게 아니라, '장보기 단계에서 필요한 재료를 빠뜨리지 않고 잘 사 왔는지(검색 평가)', '사 온 재료로만 요리했는지(충실도)', '손님이 주문한 메뉴가 맞는지(관련성)', '레시피 맛과 똑같은지(정확도)'를 항목별로 나눠 채점하는 것과 같다. 그래야 장보기를 고칠지 요리법을 고칠지 알 수 있다.",
    why: "사용자한테 '챗봇 답변이 좀 이상해요'라는 불만이 들어왔을 때, 문서를 잘못 자른 건지, 검색이 엉뚱한 걸 가져온 건지, AI 프롬프트가 문제인지 감으로는 절대 찾을 수 없다. 단계별 평가 지표와 테스트 문제집(평가 세트)이 있어야, 내가 설정을 바꿨을 때 실제로 성능이 좋아졌는지 나빠졌는지 숫자로 확인하고 안심하고 배포할 수 있다.",
    flow: [
      { title: "모범 답안 문제집 만들기", desc: "실제 사용자들이 자주 묻는 질문 50~200개를 모아서 '이 질문의 정답은 무엇이고, 몇 번 문서에 답이 있다'고 표시한 평가 세트를 만든다. 문서에 답이 없는 질문도 일부러 섞어 둔다." },
      { title: "검색 성적표 확인", desc: "먼저 검색기만 돌려서 상위 몇 개 안에 정답 문서가 들어왔는지(Recall@k), 몇 번째에 떴는지(MRR) 계산한다. AI 호출 없이 1초 만에 끝난다." },
      { title: "답변 성적표 확인 (AI 채점기)", desc: "다른 똑똑한 AI에게 채점 기준표를 주고(LLM-as-judge), 우리 챗봇의 답변이 근거 문서 내용과 일치하는지, 질문에 제대로 답했는지 채점하게 한다." },
      { title: "사람이 중간 점검", desc: "AI 채점기가 매긴 점수가 사람 눈으로 봤을 때도 맞는지 일부 샘플을 직접 읽어 보며 채점 기준을 다듬는다." },
      { title: "바꿀 때마다 자동 시험", desc: "프롬프트나 문서 자르는 크기, 모델을 바꿀 때마다 이 문제집을 자동으로 다시 풀려서 점수가 떨어지지 않았는지 확인한다(회귀 테스트)." },
    ],
    flowNote: "문제를 찾을 때는 무조건 '검색 성적표 → 답변 성적표' 순서로 봐야 한다. 검색 단계에서 정답 문서를 못 찾아왔다면, 아무리 답변 프롬프트를 밤새 고쳐도 점수가 오르지 않기 때문이다.",
    concepts: [
      { term: "Recall@k (검색 재현율)", desc: "검색해서 가져온 상위 k개(예: 5개) 문서 안에 진짜 정답 문서가 들어 있는 질문이 전체 중 몇 퍼센트인지 보여 주는 지표다." },
      { term: "MRR (정답 순위 점수)", desc: "정답 문서가 검색 결과 몇 번째에 떴는지를 점수로 매긴 것이다. 1등에 뜨면 1점, 2등에 뜨면 0.5점, 3등이면 0.33점 식으로 정답이 위쪽에 나올수록 점수가 높다." },
      { term: "Faithfulness (근거 충실도)", desc: "AI가 한 말 중에 참고 문서에 없는 내용을 자기 멋대로 지어낸 건 없는지 따지는 지표다. 즉 '거짓말(환각) 안 하기 점수'다." },
      { term: "LLM-as-judge (AI 채점기)", desc: "사람이 매번 수백 개 답변을 다 읽고 채점할 수 없으므로, 더 똑똑한 AI에게 채점 기준표를 줘서 자동으로 점수를 매기게 하는 방식이다." },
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
      "검색 점수와 답변 점수를 따로 떼어서 재야 어디가 고장 났는지 정확히 고칠 수 있다.",
      "테스트 문제집에는 쉬운 질문뿐만 아니라 꼬아 낸 질문, 그리고 '문서에 답이 없어서 모른다고 답해야 하는 질문'도 꼭 넣어야 한다.",
      "AI 채점기(LLM-as-judge)가 편리하긴 하지만 가끔 실수할 수 있으므로, 가끔 사람이 직접 채점 결과를 눈으로 검수해야 한다.",
      "코드를 배포하기 전(CI 과정)에 자동으로 이 평가 문제집을 돌려 기존보다 점수가 떨어지면 배포를 막는 안전장치를 둔다.",
    ],
    qa: [
      { q: "처음 평가 문제집(테스트 세트)을 만들 때 질문을 몇 개나 모아야 할까요?", a: "처음에는 실제 나올 법한 질문 50개 정도만 모아도 큰 문제점들은 바로 다 잡힌다. 이후 서비스 성능이 90점 이상으로 올라가서 미세한 차이를 비교하고 싶을 때 수백 개로 늘리고, 실제 운영 중에 실패했던 질문들을 계속 문제집에 추가하면 된다." },
      { q: "RAGAS 같은 오픈소스 평가 도구를 바로 써도 괜찮을까요?", a: "충실도나 관련성 같은 기본 지표를 빠르게 뽑아 보는 데 아주 좋다. 다만 내부적으로 AI를 불러서 채점하기 때문에 평가할 때마다 API 요금이 나가고, 그 도구의 채점 방식이 우리 서비스 목적과 맞는지 샘플로 꼭 확인하고 써야 한다." },
    ],
    related: ["평가 지표", "Evals", "리랭킹", "청킹 전략"],
  },
};
