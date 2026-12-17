import { NextResponse } from "next/server";

const UBISOFT_GAME_STATUS_URL =
  "https://public-ubiservices.ubi.com/v1/applications/gameStatuses?applicationIds=6c6b8cd7-d901-4cd5-8279-07ba92088f06";
const UBISOFT_HELP_APP_ID = "4391c956-8943-48eb-8859-07b0778f47b9";

interface UbisoftGameStatus {
  applicationId: string;
  name: string;
  platformType: string;
  status: string;
  isMaintenance: boolean;
}

interface UbisoftGameStatusesResponse {
  lastModifiedAt?: string;
  gameStatuses?: UbisoftGameStatus[];
}

export async function GET() {
  try {
    const res = await fetch(UBISOFT_GAME_STATUS_URL, {
      headers: {
        "ubi-appid": UBISOFT_HELP_APP_ID,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        {
          status: "unknown",
          isMaintenance: false,
          isOnline: null,
          lastModifiedAt: null,
        },
        { status: 200 },
      );
    }

    const data = (await res.json()) as UbisoftGameStatusesResponse;
    const pc =
      data.gameStatuses?.find((item) => item.platformType === "PC") ?? data.gameStatuses?.[0];

    if (!pc) {
      return NextResponse.json({
        status: "unknown",
        isMaintenance: false,
        isOnline: null,
        lastModifiedAt: data.lastModifiedAt ?? null,
      });
    }

    const isOnline = pc.status === "online" && !pc.isMaintenance;

    return NextResponse.json({
      status: pc.status,
      isMaintenance: pc.isMaintenance,
      isOnline,
      lastModifiedAt: data.lastModifiedAt ?? null,
      name: pc.name,
    });
  } catch {
    return NextResponse.json({
      status: "unknown",
      isMaintenance: false,
      isOnline: null,
      lastModifiedAt: null,
    });
  }
}
