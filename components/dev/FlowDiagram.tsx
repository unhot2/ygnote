import type { DevTabId, FlowStep } from "@/data/dev/types";
import { TAB_STYLES } from "./tabStyles";

/** 원리 그림: 단계 카드를 화살표로 잇는다. 넓은 화면은 가로, 좁은 화면은 세로로 놓인다. */
export function FlowDiagram({ tab, steps, note }: { tab: DevTabId; steps: FlowStep[]; note: string }) {
  const style = TAB_STYLES[tab];
  return (
    <figure className="m-0 rounded-2xl border border-gray-200 bg-gray-50 p-4 sm:p-5">
      <ol className="flex flex-col items-stretch sm:flex-row">
        {steps.map((step, i) => (
          <li key={step.title} className="flex flex-1 flex-col sm:flex-row">
            {i > 0 && (
              <div aria-hidden className="flex h-7 items-center justify-center text-gray-500 sm:h-auto sm:w-7 sm:shrink-0">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="rotate-90 sm:rotate-0">
                  <line x1="4" y1="12" x2="19" y2="12" />
                  <polyline points="13 6 19 12 13 18" />
                </svg>
              </div>
            )}
            <div className={`min-w-0 flex-1 rounded-xl border border-gray-200 border-t-[3px] ${style.borderTop} bg-white p-3.5`}>
              <div className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white ${style.dot}`}>
                {i + 1}
              </div>
              <div className="mt-2.5 text-[14.5px] font-bold text-gray-900">{step.title}</div>
              <div className="mt-1 text-[13px] leading-relaxed text-gray-700">{step.desc}</div>
            </div>
          </li>
        ))}
      </ol>
      <figcaption className="mt-3.5 text-sm leading-relaxed text-gray-700">{note}</figcaption>
    </figure>
  );
}
