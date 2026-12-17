import {
  FUKUOKA_EXPENSE_RECORDS,
  FUKUOKA_RESTAURANTS,
  FUKUOKA_SETTLEMENT_OVERVIEW,
  FUKUOKA_SETTLEMENT_TARGETS,
  JAPAN_FUND_ROWS,
  JAPAN_FUND_SUMMARY,
  JAPAN_SETTLEMENT_MEMBERS,
  KOREA_EXPENSE_ROWS,
  KOREA_EXPENSE_SUMMARY,
} from "@/data/japan-settlement";

function formatNumber(value: number | null): string {
  if (value === null || value === 0) return "-";
  return value.toLocaleString("ko-KR");
}

function formatDiff(diff: number): { text: string; toneClass: string } {
  if (diff > 0) {
    return {
      text: `+${diff.toLocaleString("ko-KR")} (보낼 금액)`,
      toneClass: "text-rose-600 font-semibold",
    };
  }
  if (diff < 0) {
    return {
      text: `(${Math.abs(diff).toLocaleString("ko-KR")}) (받을 금액)`,
      toneClass: "text-emerald-600 font-semibold",
    };
  }
  return {
    text: "-",
    toneClass: "text-gray-400",
  };
}

/** /japan 정산 탭: 후쿠오카 여행 경비 총괄 정산, 일본 공금(엔화), 한국 비용(원화)을 보여준다. */
export function SettlementTab() {
  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-5 p-4 sm:p-6">
      {/* 맨 위: 후쿠오카 여행 · 경비 정산 */}
      <section className="overflow-hidden rounded-lg border border-emerald-900/20 bg-white">
        <div className="bg-[#153e35] px-4 py-3 text-white">
          <h3 className="text-base font-bold">후쿠오카 여행 · 경비 정산</h3>
          <p className="mt-0.5 text-xs text-emerald-100/90">
            경비와 이미 받은 입금을 반영한 각 사람의 남은 정산액입니다.
          </p>
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-gray-200 border-b border-gray-200 sm:grid-cols-4 sm:divide-y-0">
          <div className="p-3.5">
            <p className="text-xs font-medium text-gray-500">전체 여행경비</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-gray-900">
              {FUKUOKA_SETTLEMENT_OVERVIEW.totalExpense.toLocaleString("ko-KR")}원
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs font-medium text-gray-500">확정 비용</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-gray-900">
              {FUKUOKA_SETTLEMENT_OVERVIEW.confirmedExpense.toLocaleString("ko-KR")}원
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs font-medium text-gray-500">미확정 비용</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-gray-900">
              {FUKUOKA_SETTLEMENT_OVERVIEW.unconfirmedExpense.toLocaleString("ko-KR")}원
            </p>
          </div>
          <div className="p-3.5">
            <p className="text-xs font-medium text-gray-500">받은 입금 합계</p>
            <p className="mt-1 text-lg font-bold tabular-nums text-emerald-700">
              {FUKUOKA_SETTLEMENT_OVERVIEW.totalPaid.toLocaleString("ko-KR")}원
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[460px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#153e35] text-left text-xs font-semibold text-white">
                <th className="px-4 py-2.5">정산 대상</th>
                <th className="px-4 py-2.5 text-right">총 부담액</th>
                <th className="px-4 py-2.5 text-right">받은 입금</th>
                <th className="px-4 py-2.5 text-right">남은 정산액</th>
                <th className="px-4 py-2.5 text-center">정산 상태</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {FUKUOKA_SETTLEMENT_TARGETS.map((target) => (
                <tr key={target.name} className="hover:bg-gray-50/60">
                  <td className="px-4 py-2.5 font-medium text-gray-900">{target.name}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-700">
                    {target.totalShare.toLocaleString("ko-KR")}원
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-700">
                    {target.paidAmount.toLocaleString("ko-KR")}원
                  </td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-gray-700">
                    {target.remainingAmount === 0
                      ? "0원"
                      : `${target.remainingAmount.toLocaleString("ko-KR")}원`}
                  </td>
                  <td className="px-4 py-2.5 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        target.status === "완료"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {target.status}
                    </span>
                  </td>
                </tr>
              ))}
              <tr className="border-t border-gray-200 bg-emerald-50/60 font-semibold">
                <td className="px-4 py-2.5 text-gray-900">전체 합계</td>
                <td className="px-4 py-2.5 text-right tabular-nums text-gray-900">
                  {FUKUOKA_SETTLEMENT_OVERVIEW.totalExpense.toLocaleString("ko-KR")}원
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums text-gray-900">
                  {FUKUOKA_SETTLEMENT_OVERVIEW.totalPaid.toLocaleString("ko-KR")}원
                </td>
                <td className="px-4 py-2.5 text-right tabular-nums text-gray-900">
                  {FUKUOKA_SETTLEMENT_OVERVIEW.totalRemaining.toLocaleString("ko-KR")}원
                </td>
                <td className="px-4 py-2.5" />
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 그 아래: 경비 입력 · 원화/엔화 기록 */}
      <section className="overflow-hidden rounded-lg border border-emerald-900/20 bg-white">
        <div className="bg-[#153e35] px-4 py-3 text-white">
          <h3 className="text-base font-bold">경비 입력 · 원화/엔화 기록</h3>
          <p className="mt-0.5 text-xs text-emerald-100/90">
            금액·통화만 입력하면 자동 분담 | JPY: 환율(1엔당 원화)을 적고 실제 카드 청구액이 나오면 확정 원화에 입력
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#153e35] text-left text-xs font-semibold text-white">
                <th className="px-3 py-2.5">분류</th>
                <th className="px-3 py-2.5">사용처</th>
                <th className="px-3 py-2.5">통화</th>
                <th className="px-3 py-2.5 text-right">사용 금액</th>
                <th className="px-3 py-2.5 text-right">적용 환율</th>
                <th className="px-3 py-2.5 text-right">확정 원화</th>
                <th className="px-3 py-2.5 text-center">확정 여부</th>
                <th className="px-3 py-2.5 text-right">계산 금액(원)</th>
                <th className="px-3 py-2.5 text-right">이슬 부담</th>
                <th className="px-3 py-2.5 text-right">전병현 부담</th>
                <th className="px-3 py-2.5 text-right">최윤규 부담</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {FUKUOKA_EXPENSE_RECORDS.map((row) => (
                <tr key={`${row.category}-${row.merchant}`} className="hover:bg-gray-50/60">
                  <td className="px-3 py-2.5 text-gray-700">{row.category}</td>
                  <td className="px-3 py-2.5 font-medium text-gray-900">{row.merchant}</td>
                  <td className="px-3 py-2.5 text-gray-600">{row.currency}</td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-800">
                    {row.amount.toLocaleString("ko-KR")}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-400">
                    {formatNumber(row.exchangeRate)}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-400">
                    {formatNumber(row.confirmedKrw)}
                  </td>
                  <td className="px-3 py-2.5 text-center">
                    <span className="inline-flex rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800">
                      {row.status}
                    </span>
                  </td>
                  <td className="px-3 py-2.5 text-right font-medium tabular-nums text-gray-900">
                    {row.calculatedKrw.toLocaleString("ko-KR")}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-700">
                    {row.shares.이슬.toLocaleString("ko-KR")}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-700">
                    {row.shares.전병현.toLocaleString("ko-KR")}
                  </td>
                  <td className="px-3 py-2.5 text-right tabular-nums text-gray-700">
                    {row.shares.최윤규.toLocaleString("ko-KR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 그 아래: 공금현황 (일본 / 한국 나란히) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b border-gray-200 pb-2">
          <h3 className="text-base font-bold text-gray-900">공금현황</h3>
          <span className="text-xs text-gray-500">일본(엔화) · 한국(원화)</span>
        </div>

        <div className="grid gap-4 md:grid-cols-2 md:items-start">
          {/* 일본 공금 정산 표 */}
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 bg-blue-50/80 px-4 py-2.5 text-center">
              <h4 className="text-sm font-semibold text-gray-900">일본</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600">
                    <th className="px-3 py-2">항목</th>
                    {JAPAN_SETTLEMENT_MEMBERS.map((member) => (
                      <th key={member} className="px-3 py-2 text-right">
                        {member}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {JAPAN_FUND_ROWS.map((row) => (
                    <tr key={row.label} className="hover:bg-gray-50/60">
                      <td className="px-3 py-2 font-medium text-gray-800">{row.label}</td>
                      {JAPAN_SETTLEMENT_MEMBERS.map((member) => (
                        <td key={member} className="px-3 py-2 text-right tabular-nums text-gray-700">
                          {formatNumber(row.amounts[member])}
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="border-t border-gray-200 bg-gray-50/70 font-medium">
                    <td className="px-3 py-2 text-gray-700">sum</td>
                    {JAPAN_SETTLEMENT_MEMBERS.map((member) => (
                      <td key={member} className="px-3 py-2 text-right tabular-nums text-gray-900">
                        {JAPAN_FUND_SUMMARY.sum[member].toLocaleString("ko-KR")}
                      </td>
                    ))}
                  </tr>
                  <tr className="font-semibold">
                    <td className="px-3 py-2 text-gray-900">total</td>
                    <td
                      colSpan={JAPAN_SETTLEMENT_MEMBERS.length}
                      className="px-3 py-2 text-center tabular-nums text-gray-900"
                    >
                      {JAPAN_FUND_SUMMARY.total.toLocaleString("ko-KR")}
                    </td>
                  </tr>
                  <tr>
                    <td className="px-3 py-2 text-gray-700">each</td>
                    {JAPAN_SETTLEMENT_MEMBERS.map((member) => (
                      <td key={member} className="px-3 py-2 text-right tabular-nums text-gray-700">
                        {JAPAN_FUND_SUMMARY.each[member].toLocaleString("ko-KR")}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-t border-gray-200 bg-gray-50">
                    <td className="px-3 py-2 font-semibold text-gray-900">diff</td>
                    {JAPAN_SETTLEMENT_MEMBERS.map((member) => {
                      const { text, toneClass } = formatDiff(JAPAN_FUND_SUMMARY.diff[member]);
                      return (
                        <td key={member} className={`px-3 py-2 text-right text-xs tabular-nums ${toneClass}`}>
                          {text}
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* 한국 비용 정산 표 */}
          <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
            <div className="border-b border-gray-200 bg-rose-50/80 px-4 py-2.5 text-center">
              <h4 className="text-sm font-semibold text-gray-900">한국</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600">
                    <th className="px-3 py-2">항목</th>
                    <th className="px-3 py-2">상세</th>
                    <th className="px-3 py-2 text-right">금액</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {KOREA_EXPENSE_ROWS.map((row) => (
                    <tr key={row.item} className="hover:bg-gray-50/60">
                      <td className="px-3 py-2 font-medium text-gray-800">{row.item}</td>
                      <td className="px-3 py-2 text-gray-600">{row.detail}</td>
                      <td className="px-3 py-2 text-right tabular-nums text-gray-800">
                        {row.amount.toLocaleString("ko-KR")}
                      </td>
                    </tr>
                  ))}
                  <tr className="border-t border-gray-200 bg-gray-50/70 font-semibold">
                    <td className="px-3 py-2 text-gray-900">sum</td>
                    <td className="px-3 py-2" />
                    <td className="px-3 py-2 text-right tabular-nums text-gray-900">
                      {KOREA_EXPENSE_SUMMARY.sum.toLocaleString("ko-KR")}
                    </td>
                  </tr>
                  <tr className="bg-gray-50">
                    <td className="px-3 py-2 font-medium text-gray-700">each</td>
                    <td className="px-3 py-2 text-xs text-gray-500">3명 균등</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums text-gray-900">
                      {Math.round(KOREA_EXPENSE_SUMMARY.each).toLocaleString("ko-KR")}
                      <span className="ml-1 text-xs font-normal text-gray-500">
                        ({KOREA_EXPENSE_SUMMARY.each.toFixed(2)})
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 그 아래: 식당정보 */}
      <section className="overflow-hidden rounded-lg border border-gray-200 bg-white">
        <div className="border-b border-gray-200 bg-gray-50 px-4 py-3">
          <h3 className="text-base font-bold text-gray-900">식당정보</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-sm">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50 text-left text-xs font-semibold text-gray-600">
                <th className="w-12 px-3 py-2.5 text-center">No.</th>
                <th className="px-3 py-2.5">상호명</th>
                <th className="px-3 py-2.5">설명</th>
                <th className="w-28 px-3 py-2.5 text-center">주소</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {FUKUOKA_RESTAURANTS.map((restaurant) => (
                <tr key={restaurant.no} className="hover:bg-gray-50/60">
                  <td className="px-3 py-3 text-center tabular-nums text-gray-500">
                    {restaurant.no}
                  </td>
                  <td className="px-3 py-3 font-medium text-gray-900">{restaurant.name}</td>
                  <td className="px-3 py-3 text-gray-700">
                    <div className="space-y-0.5 leading-relaxed">
                      {restaurant.description.map((line) => (
                        <p key={line}>{line}</p>
                      ))}
                    </div>
                  </td>
                  <td className="px-3 py-3 text-center">
                    <a
                      href={restaurant.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-100"
                    >
                      지도 열기
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
