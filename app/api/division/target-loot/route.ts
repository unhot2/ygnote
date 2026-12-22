import { NextResponse } from "next/server";
import { getTargetLoot } from "@/lib/division/target-loot";

// 빌드 시점 값으로 굳지 않게 요청마다 실행한다. 외부 요청은 lib에서 캐시한다.
export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(await getTargetLoot());
}
