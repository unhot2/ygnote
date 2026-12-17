import type { Article } from "../types";

/** React 탭: 상태 관리 · Next.js */
export const REACT_STATE_NEXT_ARTICLES: Record<string, Article> = {
  "로컬 vs 전역 상태": {
    summary: "리액트 앱에서 데이터(상태)를 어디에 저장할지는 '이 값을 누가 쓰느냐'로 정해요. 버튼 하나만 알면 되는 값은 그 컴포넌트 안에(로컬 상태), 여러 화면이 함께 쓰는 로그인 정보 같은 값은 앱 전체가 보는 곳(전역 상태)에 두고, 서버에서 받아온 목록 같은 데이터는 서버 상태 전용 도구에 맡기는 게 좋아요.",
    level: "중급",
    tags: ["React", "상태 관리", "설계"],
    updated: "2026-12-10",
    analogy: "집 안 물건 정리와 같아요. 나만 쓰는 일기장은 내 책상 서랍(로컬 상태)에, 같이 자취하는 룸메이트와 쓰는 가위는 거실 테이블(부모 컴포넌트로 끌어올리기)에, 아파트 공지사항은 현관 게시판(전역 상태)에 붙여 두는 거죠. 반대로 도서관에서 빌려 온 책(서버 데이터)은 내 물건이 아니라서 도서관 반납·대여 기록(서버 상태 관리 도구)으로 따로 관리해야 헷갈리지 않아요.",
    why: "처음 리액트를 배울 때 '관리하기 편하겠지' 하고 모든 데이터를 전역 저장소에 다 몰아넣는 실수를 많이 해요. 그러면 값이 어디서 바뀌었는지 찾기 힘들어지고, 관계없는 화면까지 덩달아 다시 그려져 앱이 느려져요. 반대로 서버에서 받아온 데이터를 일반 변수나 useState로만 직접 관리하면 로딩 화면, 에러 처리, 새로고침·중복 요청 막기까지 매번 손으로 다 짜야 해서 코드가 금방 복잡해져요.",
    flow: [
      { title: "1. 서버에서 받아온 데이터인가요?", desc: "게시글 목록이나 상품 정보처럼 백엔드 서버에 원본이 있는 데이터라면 TanStack Query 같은 서버 상태 전용 도구를 쓰세요." },
      { title: "2. 주소창(URL)에 남길 수 있는 값인가요?", desc: "검색어, 정렬 기준, 현재 페이지 번호처럼 새로고침하거나 링크를 공유해도 유지돼야 하는 값은 URL 뒷부분(쿼리 스트링)에 넣어요." },
      { title: "3. 이 컴포넌트 혼자만 쓰는 값인가요?", desc: "드롭다운 열림/닫힘이나 입력창 글자처럼 다른 곳이 알 필요 없는 값은 그 컴포넌트 안에서 useState로 관리해요." },
      { title: "4. 가까운 형제 컴포넌트 몇 개만 같이 쓰나요?", desc: "둘을 감싸고 있는 가장 가까운 부모 컴포넌트로 상태를 한 칸 올려서 props(부모가 자식에게 넘겨주는 값)로 내려 주세요." },
      { title: "5. 앱 전체 여러 화면에서 다 쓰나요?", desc: "다크 모드처럼 거의 안 바뀌는 값은 리액트 기본 Context에, 장바구니처럼 자주 바뀌고 여기저기서 수정하는 값은 Zustand 같은 전역 상태 도구에 둬요." },
    ],
    flowNote: "상태는 처음부터 크게 만들지 말고 '가장 좁은 범위(컴포넌트 내부)'에 두었다가, 정말 다른 화면에서도 필요해질 때만 한 단계씩 위로 올리는 습관(코로케이션, 가까이 두기)이 가장 안전해요.",
    concepts: [
      { term: "클라이언트 상태", desc: "브라우저 화면 쪽에서 잠깐 기억하는 값이에요. 모달 창이 열렸는지, 체크박스가 눌렸는지, 다크 모드인지 같은 화면용 상태가 여기 해당해요." },
      { term: "서버 상태", desc: "진짜 원본 데이터가 백엔드 서버(DB)에 있는 값이에요. 내 브라우저에 잠깐 복사해 온 것이라 시간이 지나면 낡을 수 있고, 다시 불러오거나 캐시(임시 저장) 관리가 필요해요." },
      { term: "URL 상태", desc: "브라우저 주소창(?sort=price&page=2)에 기록해 두는 상태예요. 뒤로 가기를 누르거나 친구에게 링크를 보내도 똑같은 화면을 보여 줄 수 있어요." },
      { term: "가까이 두기 (colocation)", desc: "상태를 무조건 맨 위나 전역에 두지 않고, 그 값을 실제로 쓰는 컴포넌트 바로 가까이에 두어 코드 수정 범위를 작게 유지하는 원칙이에요." },
    ],
    code: [
      {
        file: "where-state.tsx",
        lang: "TypeScript",
        code: `// 1) 로컬: 이 컴포넌트만
function Dropdown() { const [open, setOpen] = useState(false); /* ... */ }

// 2) URL: 공유 가능한 필터
const [params, setParams] = useSearchParams();      // ?sort=price&page=2
const sort = params.get("sort") ?? "new";

// 3) 서버 상태: 캐시·재요청은 라이브러리에
const { data: products } = useQuery({ queryKey: ["products", sort], queryFn: () => fetchProducts(sort) });

// 4) 전역 클라이언트 상태: 장바구니처럼 여러 화면이 쓰는 값
const useCart = create<{ items: string[]; add: (id: string) => void }>(set => ({
  items: [],
  add: id => set(s => ({ items: [...s.items, id] })),
}));

// ❌ 서버 데이터를 전역 스토어에 복사해 두고 직접 동기화
// useEffect(() => { fetchProducts().then(p => store.setProducts(p)); }, []);

import { useState } from "react";
import { useSearchParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { create } from "zustand";
declare function fetchProducts(s?: string): Promise<unknown[]>;`,
      },
    ],
    points: [
      "서버에서 가져온 데이터는 Zustand나 Redux 같은 클라이언트 전역 저장소에 복사해 넣지 말고, TanStack Query 같은 서버 상태 도구에 맡기는 게 훨씬 깔끔해요.",
      "새로고침해도 살아남아야 하는 필터·탭·페이지 번호는 state 대신 URL 쿼리 스트링에 저장하면 브라우저 뒤로 가기까지 자연스럽게 동작해요.",
      "실제로 앱을 만들어 보면 전체 상태의 대부분은 useState 같은 로컬 상태로 해결되고, 진짜 전역 상태는 로그인 사용자나 장바구니처럼 몇 개 안 돼요.",
    ],
    qa: [
      { q: "전역 상태 관리 라이브러리는 언제 꼭 필요한가요?", a: "서로 멀리 떨어진 여러 화면에서 같은 클라이언트 상태를 자주 읽고 바꿔야 할 때 필요해요. 예를 들어 헤더, 상품 목록, 결제창이 모두 장바구니 개수를 보고 수량을 바꿀 때죠. 반면 서버에서 받아온 데이터는 TanStack Query 같은 서버 상태 도구가 해결해 주고, 테마나 로그인 여부처럼 자주 안 바뀌는 값은 Context만으로도 충분한 경우가 많아요." },
    ],
    related: ["Context", "Zustand", "TanStack Query"],
  },

  Context: {
    summary: "Context는 부모에서 자식으로 값을 일일이 전달(props)하지 않고, 컴포넌트 트리 아래 어디서든 필요한 값을 바로 꺼내 쓸 수 있게 해 주는 리액트 기본 기능이에요. 다크 모드나 현재 로그인한 사용자 정보처럼 자주 바뀌지 않는 값을 앱 전체에 공유할 때 주로 써요.",
    level: "중급",
    tags: ["React", "상태 관리", "Context"],
    updated: "2026-12-10",
    analogy: "건물 전체에 울리는 안내 방송 시스템과 같아요. 1층에서 5층까지 사람들을 일일이 거쳐 '오늘 불 끕니다'라고 말을 전하지 않고, 중앙 방송실(Provider)에서 마이크를 잡으면 스피커가 설치된 방(useContext)에서 바로 들을 수 있죠. 다만 방송이 한 번 나올 때마다 스피커가 켜진 모든 방이 동시에 반응한다는 점은 주의해야 해요.",
    why: "맨 위 부모에 있는 로그인 정보를 5단계 아래 버튼에 전달하려고, 중간에 있는 4개 컴포넌트가 쓰지도 않는 값을 받아서 또 넘겨주는 일명 '프롭 드릴링(prop drilling)'이 벌어지곤 해요. Context를 쓰면 중간 다리를 건너뛰어 코드가 깔끔해지지만, 반대로 마우스 좌표처럼 1초에도 수십 번 바뀌는 값을 넣으면 연결된 모든 화면이 계속 다시 그려져 느려질 수 있어요.",
    flow: [
      { title: "1. 방송 채널 만들기 (createContext)", desc: "createContext로 공유할 데이터의 빈 틀(기본값 포함)을 하나 만들어요." },
      { title: "2. 방송 범위 감싸기 (Provider)", desc: "값을 받아 볼 컴포넌트들을 <ThemeContext value={theme}>...</ThemeContext>처럼 감싸서 실제 값을 방송해요." },
      { title: "3. 필요한 곳에서 꺼내 쓰기 (useContext)", desc: "아무리 깊숙이 있는 자식 컴포넌트라도 useContext(ThemeContext) 한 줄로 값을 바로 읽어 와요." },
      { title: "4. 값이 바뀌면 구독자 다시 그리기", desc: "방송하는 value가 이전과 달라지면(Object.is 비교), useContext로 그 값을 읽고 있던 모든 컴포넌트가 자동으로 다시 그려져요." },
    ],
    flowNote: "예전 리액트에서는 <AuthContext.Provider value={value}>처럼 .Provider를 꼭 붙였지만, React 19부터는 <AuthContext value={value}>처럼 바로 쓸 수 있어요.",
    concepts: [
      { term: "프롭 드릴링 (prop drilling)", desc: "실제로 그 값을 쓰지도 않는 중간 컴포넌트들이 단지 아래 자식에게 전달해 주기 위해 props를 계속 받아 넘기는 불편한 구조예요." },
      { term: "value 안정화 (useMemo)", desc: "Provider에 { user, login } 같은 새 객체를 매번 만들어 넘기면 내용이 같아도 매번 '새 값'으로 오해해 모두가 다시 그려져요. useMemo로 객체를 기억해 두면 불필요한 재렌더링을 막을 수 있어요." },
      { term: "Context 쪼개기", desc: "바뀌는 값(state)과 바꾸는 함수(setter)를 따로 분리하거나, 자주 바뀌는 값과 가끔 바뀌는 값을 다른 Context로 나누면 불필요하게 화면이 다시 그려지는 걸 줄일 수 있어요." },
      { term: "커스텀 훅으로 감싸기", desc: "useContext(AuthContext)를 직접 쓰지 않고 useAuth() 같은 훅으로 한 번 감싸면, 실수로 Provider 밖에서 썼을 때 친절한 에러 메시지를 바로 띄울 수 있어요." },
    ],
    code: [
      {
        file: "AuthContext.tsx",
        lang: "TypeScript",
        code: `import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

type User = { id: string; name: string } | null;
type AuthCtx = { user: User; login: (u: User) => void; logout: () => void };

const AuthContext = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User>(null);

  // ✅ value를 메모이제이션: Provider 부모가 렌더돼도 소비자 리렌더 방지
  const value = useMemo<AuthCtx>(
    () => ({ user, login: setUser, logout: () => setUser(null) }),
    [user],
  );

  return <AuthContext value={value}>{children}</AuthContext>;   // React 19 문법
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth는 AuthProvider 안에서만 사용하세요.");
  return ctx;
}

// 사용
// function Header() { const { user, logout } = useAuth(); ... }`,
      },
    ],
    points: [
      "Context는 상태를 직접 저장하고 계산하는 도구가 아니라, useState나 useReducer가 가진 값을 멀리까지 '배달'해 주는 통로예요.",
      "검색어 입력값이나 마우스 위치, 타이머처럼 쉴 새 없이 바뀌는 값을 Context에 넣으면 앱 전체가 버벅거릴 수 있으니 피하세요.",
      "큰 객체에서 '일부 속성만 바뀔 때 그 속성을 쓰는 컴포넌트만 다시 그리게' 하고 싶다면 Context 대신 Zustand처럼 필요한 값만 골라 구독할 수 있는 도구를 쓰세요.",
    ],
    qa: [
      { q: "Context API만 쓰지 않고 외부 상태 관리 라이브러리를 따로 쓰는 이유는 무엇인가요?", a: "Context는 전달된 객체 안의 속성 하나만 바뀌어도 그 Context를 읽고 있는 모든 컴포넌트가 전부 다시 그려진다는 한계가 있어요. 특정 값 하나만 골라서 지켜보는(selector) 기능이 없기 때문이죠. 그래서 자주 바뀌는 복잡한 전역 상태는 필요한 컴포넌트만 정확히 골라 다시 그려 주는 Zustand나 Redux 같은 도구를 씁니다." },
    ],
    related: ["로컬 vs 전역 상태", "Zustand", "리렌더가 일어나는 경우"],
  },

  Zustand: {
    summary: "Zustand는 복잡한 설정이나 감싸는 컴포넌트(Provider) 없이 짧은 코드 몇 줄로 전역 상태 저장소를 만드는 가벼운 라이브러리예요. 컴포넌트가 저장소에서 내가 필요한 값 하나만 콕 집어서(selector) 가져다 쓰기 때문에, 다른 값이 바뀌어도 내 화면은 쓸데없이 다시 그려지지 않아요.",
    level: "중급",
    tags: ["React", "상태 관리", "Zustand"],
    updated: "2026-12-10",
    analogy: "사무실 한가운데 놓인 공용 화이트보드와 같아요. 누구든 자리에서 일어나 화이트보드의 내가 맡은 칸(selector)만 보면 되고, 옆 팀 칸의 숫자가 바뀌어도 내 칸이 그대로면 일을 멈추고 다시 확인할 필요가 없죠. Context처럼 건물 전체를 방송망으로 감싸는 공사(Provider)도 필요 없어요.",
    why: "Redux는 초기 설정 코드가 길어 작은 프로젝트엔 부담스럽고, Context는 값이 하나만 바뀌어도 연결된 모든 화면이 다시 그려져요. Zustand는 문법이 단순하면서도 필요한 값만 골라 구독할 수 있어, 요즘 리액트 프로젝트에서 클라이언트 전역 상태를 관리할 때 가장 많이 선택돼요.",
    flow: [
      { title: "1. 저장소 만들기 (create)", desc: "create 함수 안에 공유할 상태 값과 그 값을 바꾸는 함수(액션)를 한꺼번에 적어요." },
      { title: "2. 필요한 값만 골라 쓰기 (selector)", desc: "컴포넌트에서 useCart(s => s.items.length)처럼 내가 쓸 값만 콕 집어서 꺼내 와요." },
      { title: "3. 상태 바꾸기 (set)", desc: "버튼을 눌렀을 때 저장소 안의 add 같은 함수를 호출하면 set이 새 상태 객체를 만들어 저장해요." },
      { title: "4. 값이 진짜 바뀌었는지 비교", desc: "Zustand가 각 컴포넌트가 골라 간 값의 이전 결과와 새 결과를 비교(Object.is)해요." },
      { title: "5. 바뀐 컴포넌트만 다시 그리기", desc: "내가 구독한 값이 실제로 달라진 컴포넌트만 골라서 화면을 새로 그려요." },
    ],
    flowNote: "useCart(s => ({ add: s.add, remove: s.remove }))처럼 여러 값을 새 객체로 묶어 꺼내면 매번 '새 객체'가 만들어져서 값이 같아도 계속 다시 그려져요. 여러 값을 함께 꺼낼 땐 useShallow로 감싸서 안의 내용물이 같은지 비교하게 해 주세요.",
    concepts: [
      { term: "셀렉터 (selector)", desc: "s => s.count처럼 큰 저장소에서 내가 관심 있는 값 하나만 골라내는 함수예요." },
      { term: "useShallow", desc: "여러 값을 객체나 배열로 묶어 꺼낼 때, 겉껍질이 아니라 안의 내용물이 바뀌었을 때만 화면을 다시 그리게 도와주는 도구예요." },
      { term: "persist 미들웨어", desc: "장바구니나 다크 모드 설정처럼 새로고침해도 날아가면 안 되는 값을 브라우저의 localStorage 등에 자동으로 저장하고 꺼내 와 줘요." },
      { term: "devtools 미들웨어", desc: "브라우저 개발자 도구(Redux DevTools)에서 상태가 언제 어떤 함수 때문에 바뀌었는지 시간순으로 눈으로 확인할 수 있게 연결해 줘요." },
    ],
    code: [
      {
        file: "cartStore.ts",
        lang: "TypeScript",
        code: `import { create } from "zustand";
import { persist, devtools } from "zustand/middleware";
import { useShallow } from "zustand/react/shallow";

type Item = { id: string; qty: number };
type CartState = {
  items: Item[];
  add: (id: string) => void;
  remove: (id: string) => void;
  clear: () => void;
};

export const useCart = create<CartState>()(
  devtools(
    persist(
      set => ({
        items: [],
        add: id =>
          set(s => {
            const found = s.items.find(i => i.id === id);
            return {
              items: found
                ? s.items.map(i => (i.id === id ? { ...i, qty: i.qty + 1 } : i))
                : [...s.items, { id, qty: 1 }],
            };
          }),
        remove: id => set(s => ({ items: s.items.filter(i => i.id !== id) })),
        clear: () => set({ items: [] }),
      }),
      { name: "cart" },                 // localStorage key
    ),
  ),
);

// 컴포넌트
// const count = useCart(s => s.items.length);                       // 개수만 구독
// const { add, remove } = useCart(useShallow(s => ({ add: s.add, remove: s.remove })));`,
      },
    ],
    points: [
      "const store = useCart()처럼 저장소 전체를 통째로 꺼내면 저장소의 아무 값이나 바뀔 때마다 컴포넌트가 다시 그려지니, 반드시 useCart(s => s.items)처럼 필요한 것만 꺼내세요.",
      "서버에서 받아오는 목록·상세 데이터는 Zustand에 넣지 말고 TanStack Query로 관리하는 게 역할 분리가 깔끔해요.",
      "Next.js처럼 서버에서도 코드가 실행되는 환경(SSR, 서버 사이드 렌더링)에서는 여러 사용자의 상태가 서버에서 섞이지 않도록 요청마다 저장소를 새로 만드는 패턴을 써야 안전해요.",
    ],
    qa: [
      { q: "Zustand와 Redux Toolkit 중에 어떤 기준으로 선택하나요?", a: "설정이 간단하고 코드를 적게 쓰면서 빠르게 개발하고 싶다면 Zustand가 좋아요. 반대로 팀 규모가 커서 '반드시 이런 규칙으로만 상태를 바꿔라'는 엄격한 틀이 필요하거나, 상태 변화 기록을 되감아 보는 디버깅과 RTK Query 같은 통합 기능이 필요하다면 Redux Toolkit을 선택하는 편이에요." },
    ],
    related: ["Redux Toolkit", "Context", "로컬 vs 전역 상태"],
  },

  "Redux Toolkit": {
    summary: "Redux Toolkit(줄여서 RTK)은 오랫동안 쓰여 온 전역 상태 관리 도구인 Redux를 훨씬 짧고 쓰기 쉽게 만든 공식 표준 도구예요. 상태를 직접 건드리지 않고 '무슨 일이 일어났다'는 알림(액션)을 보내 정해진 규칙(리듀서)으로만 바꾸기 때문에, 앱이 커져도 상태가 언제 왜 바뀌었는지 추적하기가 아주 좋아요.",
    level: "중급",
    tags: ["React", "상태 관리", "Redux"],
    updated: "2026-12-10",
    analogy: "은행의 거래 장부와 창구 시스템 같아요. 통장 잔액(state)을 내가 볼펜으로 쓱 고칠 수 없고, '1만 원 입금'이라는 거래 전표(action)를 창구 직원(reducer)에게 내야만 규칙대로 잔액을 계산해 새 숫자를 적어 줘요. 모든 전표가 장부에 남아 있어서 나중에 문제가 생겨도 언제 누가 바꿨는지 100% 되짚어 볼 수 있죠.",
    why: "수십 명의 개발자가 함께 만드는 큰 서비스에서는 '도대체 누가 이 값을 바꿨지?'를 찾는 게 제일 큰 골칫거리예요. Redux는 값을 바꾸는 길을 하나로 통일해 예측 가능하게 만들지만 예전엔 준비 코드가 너무 길었어요. Redux Toolkit은 그 복잡한 코드를 대폭 줄여 주고, 원래는 직접 하면 까다로운 불변성 유지(원본을 건드리지 않고 복사해 수정)까지 자동으로 처리해 줘요.",
    flow: [
      { title: "1. 조각 정의 (createSlice)", desc: "createSlice로 관련 있는 상태의 초기값과 그 상태를 바꾸는 함수들을 한 파일에 모아 정의해요." },
      { title: "2. 중앙 저장소 조립 (configureStore)", desc: "만들어 둔 여러 조각(slice)을 configureStore에 모아 앱 전체의 큰 저장소를 만들어요." },
      { title: "3. 앱 전체에 연결 (Provider)", desc: "앱 최상단을 <Provider store={store}>로 감싸서 어디서든 저장소에 접근할 수 있게 해요." },
      { title: "4. 변경 요청 보내기 (dispatch)", desc: "화면에서 버튼을 누르면 dispatch(added('공부'))처럼 '할 일 추가해 줘!'라는 액션을 보내고, 리듀서가 새 상태를 만들어요." },
      { title: "5. 필요한 값 읽어 오기 (useSelector)", desc: "useAppSelector로 저장소에서 화면에 그릴 값만 꺼내서 보여 줘요." },
    ],
    flowNote: "Redux Toolkit 안에는 서버 데이터를 캐싱하고 로딩 상태까지 알아서 관리해 주는 RTK Query(createApi)도 기본으로 들어 있어요.",
    concepts: [
      { term: "액션 (action)", desc: "{ type: 'todos/added', payload: '공부' }처럼 '어떤 일이 일어났는지'를 적은 주문서예요." },
      { term: "리듀서 (reducer)", desc: "'이전 상태'와 '액션(주문서)'을 받아서 '다음 상태'를 계산해 내놓는 순수한 함수예요." },
      { term: "Immer (이머)", desc: "리액트와 Redux에서는 원본 배열을 push로 직접 고치면 안 되지만, RTK 내부에 Immer가 들어 있어서 state.push(...)처럼 직관적으로 써도 알아서 안전한 새 복사본을 만들어 줘요." },
      { term: "createAsyncThunk", desc: "서버 API 호출처럼 시간이 걸리는 작업에서 '요청 시작(pending) / 성공(fulfilled) / 실패(rejected)' 세 가지 액션을 자동으로 만들어 주는 도우미예요." },
    ],
    code: [
      {
        file: "store.ts",
        lang: "TypeScript",
        code: `import { configureStore, createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { useDispatch, useSelector } from "react-redux";

type Todo = { id: string; text: string; done: boolean };

const todoSlice = createSlice({
  name: "todos",
  initialState: [] as Todo[],
  reducers: {
    added(state, action: PayloadAction<string>) {
      state.push({ id: crypto.randomUUID(), text: action.payload, done: false });  // Immer
    },
    toggled(state, action: PayloadAction<string>) {
      const t = state.find(t => t.id === action.payload);
      if (t) t.done = !t.done;
    },
  },
});

export const { added, toggled } = todoSlice.actions;

export const store = configureStore({ reducer: { todos: todoSlice.reducer } });

export type RootState = ReturnType<typeof store.getState>;
export const useAppDispatch = useDispatch.withTypes<typeof store.dispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

// 컴포넌트
// const remaining = useAppSelector(s => s.todos.filter(t => !t.done).length);
// const dispatch = useAppDispatch();
// <button onClick={() => dispatch(added("공부"))}>추가</button>`,
      },
    ],
    points: [
      "새 프로젝트에 Redux를 도입할 때는 예전 방식(createStore) 말고 반드시 공식 권장인 Redux Toolkit으로 작성하세요.",
      "state.push(...)처럼 값을 직접 고치는 것처럼 보이는 코드는 createSlice의 리듀서 안에서만 작동해요. 일반 컴포넌트 안에서 상태를 직접 수정하면 안 돼요.",
      "useSelector 안에서 .filter() 등으로 매번 새 배열을 만들어 돌려주면 값이 같아도 계속 리렌더링될 수 있으니 createSelector로 결과를 기억해 두세요.",
    ],
    qa: [
      { q: "Redux의 '단방향 데이터 흐름'이 왜 좋은가요?", a: "화면(UI) → 액션 전달(dispatch) → 리듀서 계산 → 저장소 갱신 → 화면 다시 그리기 순서로 데이터가 오직 한 방향으로만 흐르기 때문이에요. 아무 컴포넌트나 마음대로 전역 값을 수정할 수 없고 반드시 정해진 액션과 리듀서를 거쳐야 해서, 버그가 생겼을 때 어느 액션에서 값이 잘못됐는지 바로 찾아낼 수 있습니다." },
    ],
    related: ["Zustand", "로컬 vs 전역 상태", "TanStack Query"],
  },

  "TanStack Query": {
    summary: "TanStack Query(예전 이름 React Query)는 서버에서 데이터를 받아오고, 잠시 기억해 두고(캐시), 오래되면 알아서 새 데이터로 바꿔 주는 서버 상태 관리 라이브러리예요. 데이터를 불러오는 동안의 로딩 화면, 에러 처리, 같은 요청 중복 제거까지 자동으로 해 줘요.",
    level: "중급",
    tags: ["React", "서버 상태", "TanStack Query"],
    updated: "2026-12-10",
    analogy: "똑똑한 도서관 사서와 같아요. 손님 3명이 동시에 같은 책(queryKey)을 달라고 해도 서고에는 한 번만 다녀오고, 한 번 가져온 책은 데스크 옆에 잠시 두고(캐시) 다음 손님에게 1초 만에 바로 내어줘요. 그리고 일정 시간(staleTime)이 지나면 '혹시 개정판 나왔나?' 하고 조용히 새 책을 확인해서 바꿔 놓죠.",
    why: "useEffect와 useState만으로 API를 호출하면 로딩 중 표시, 에러 상태, 화면을 껐다 켰을 때 중복 요청 막기, 사용자가 빠르게 페이지를 넘길 때 이전 응답이 나중에 도착해 화면을 덮어쓰는 버그(경쟁 상태)까지 전부 직접 짜야 해요. TanStack Query를 쓰면 이 복잡한 반복 코드를 몇 줄의 설정으로 끝낼 수 있어요.",
    flow: [
      { title: "1. 이름표와 가져오는 방법 등록 (useQuery)", desc: "이 데이터를 구분할 이름표(queryKey)와 서버에서 받아오는 함수(queryFn)를 넘겨요." },
      { title: "2. 캐시에 있는지 먼저 확인", desc: "같은 이름표로 저장해 둔 데이터가 있으면 로딩 없이 즉시 화면에 보여 주고, 없으면 서버에 요청해요(동시에 여러 곳에서 부르면 요청은 한 번만 보내요)." },
      { title: "3. 신선함(fresh) vs 오래됨(stale) 판단", desc: "staleTime 동안은 방금 받아온 신선한 데이터로 보고 서버에 다시 묻지 않아요. 그 시간이 지나면 '오래된 데이터(stale)' 표시를 붙여요." },
      { title: "4. 뒤에서 몰래 최신화", desc: "데이터가 오래됐더라도 일단 화면엔 캐시된 값을 보여 줘서 빈 화면을 없애고, 브라우저 창을 다시 클릭하거나 화면에 재진입할 때 조용히 새 데이터를 받아와 바꿔치기해요." },
      { title: "5. 안 쓰는 데이터 정리 (gcTime)", desc: "그 데이터를 보는 화면이 모두 닫히면 일정 시간(gcTime, 기본 5분)만 기다렸다가 메모리에서 깔끔하게 지워요." },
    ],
    flowNote: "기본 설정에서는 staleTime이 0초예요! 즉, 받아오자마자 바로 '오래된 데이터'로 취급해서 다른 탭 갔다 돌아오면 곧바로 다시 요청해요. 자주 안 바뀌는 목록이라면 staleTime을 30초나 몇 분으로 늘려 주는 게 좋아요.",
    concepts: [
      { term: "queryKey (쿼리 키)", desc: "['posts', { page: 1 }]처럼 캐시된 데이터를 구분하는 고유한 배열 이름표예요. 페이지 번호가 바뀌면 다른 키로 인식해 따로 저장해요." },
      { term: "staleTime (신선 유지 시간)", desc: "받아온 데이터를 '아직 새것이다'라고 믿고 서버에 다시 요청하지 않는 시간이에요." },
      { term: "gcTime (메모리 보관 시간)", desc: "화면에서 더 이상 이 데이터를 안 쓰게 된 뒤에도, 혹시 사용자가 뒤로 가기로 금방 돌아올까 봐 캐시를 메모리에 남겨 두는 시간이에요." },
      { term: "useMutation", desc: "조회가 아니라 서버에 새 글을 쓰거나 수정·삭제할 때 쓰는 훅이에요. 성공 후 관련 목록을 새로고침하는 뒷정리까지 깔끔하게 이어서 할 수 있어요." },
    ],
    code: [
      {
        file: "Posts.tsx",
        lang: "TypeScript",
        code: `import { QueryClient, QueryClientProvider, useQuery, keepPreviousData } from "@tanstack/react-query";
import { useState } from "react";

const queryClient = new QueryClient({
  defaultOptions: { queries: { staleTime: 30_000, retry: 1 } },
});

type Post = { id: number; title: string };

const postKeys = {
  all: ["posts"] as const,
  list: (page: number) => [...postKeys.all, "list", page] as const,
  detail: (id: number) => [...postKeys.all, "detail", id] as const,
};

function PostList() {
  const [page, setPage] = useState(1);
  const { data, isPending, isError, error, isFetching } = useQuery({
    queryKey: postKeys.list(page),
    queryFn: async ({ signal }) => {
      const res = await fetch(\`/api/posts?page=\${page}\`, { signal });   // 키가 바뀌면 자동 취소
      if (!res.ok) throw new Error("목록을 불러오지 못했습니다.");
      return (await res.json()) as Post[];
    },
    placeholderData: keepPreviousData,      // 페이지 이동 중 이전 목록 유지
  });

  if (isPending) return <p>로딩…</p>;
  if (isError) return <p>{error.message}</p>;
  return (
    <>
      <ul style={{ opacity: isFetching ? 0.6 : 1 }}>{data.map(p => <li key={p.id}>{p.title}</li>)}</ul>
      <button onClick={() => setPage(p => p + 1)}>다음</button>
    </>
  );
}

export const App = () => (
  <QueryClientProvider client={queryClient}><PostList /></QueryClientProvider>
);`,
      },
    ],
    points: [
      "queryFn 안에서 사용하는 변수(예: page, keyword)는 빠짐없이 queryKey 배열 안에 넣어야 조건별로 캐시가 섞이지 않아요.",
      "postKeys.list(page)처럼 키를 만들어 주는 작은 객체(키 팩토리)를 따로 만들어 두면, 나중에 캐시를 지우거나 새로고침할 때 오타를 낼 일이 줄어들어요.",
      "아예 데이터가 하나도 없는 첫 로딩(isPending)과, 옛날 데이터를 화면에 띄워 둔 채 뒤에서 새로 받아오는 중(isFetching)을 구분하면 화면이 깜빡이지 않는 부드러운 UI를 만들 수 있어요.",
    ],
    qa: [
      { q: "TanStack Query에서 staleTime과 gcTime은 어떻게 다른가요?", a: "staleTime은 '이 데이터가 아직 최신이라 다시 요청할 필요가 없는 시간'이고, gcTime은 '이 데이터를 쓰는 컴포넌트가 화면에서 사라진 뒤에도 캐시를 지우지 않고 메모리에 남겨 두는 시간'이에요. staleTime이 지나서 오래된 데이터가 되어도 캐시 자체가 사라진 건 아니기 때문에, 먼저 화면에 보여 준 뒤 뒤에서 조용히 새 데이터로 갱신해 줍니다." },
    ],
    related: ["캐시 무효화", "낙관적 업데이트", "로컬 vs 전역 상태"],
  },

  "캐시 무효화": {
    summary: "캐시 무효화는 글 수정이나 삭제처럼 서버 데이터를 바꾼 뒤, 브라우저가 임시 저장(캐시)해 둔 옛날 데이터에 '이제 오래됐으니 다시 받아와!'라고 표시해 화면을 최신으로 맞추는 작업이에요. TanStack Query에서는 invalidateQueries로 관련 키를 한 번에 새로고침해요.",
    level: "중급",
    tags: ["TanStack Query", "캐시"],
    updated: "2026-12-10",
    analogy: "편의점 진열대에 '재고 다시 확인 필요' 스티커를 붙이는 것과 같아요. 지금 손님이 보고 있는 진열대(현재 화면에 떠 있는 쿼리)는 직원이 즉시 창고에 가서 새 물건으로 채워 넣고, 지금 아무도 안 보고 있는 진열대는 스티커만 붙여 두었다가 나중에 손님이 올 때 확인해서 채워 넣는 방식이에요.",
    why: "게시글 제목을 수정하고 목록으로 돌아왔는데 예전 제목이 그대로 떠 있는 버그는 대부분 캐시를 무효화하지 않아서 생겨요. 반대로 어떤 데이터를 다시 불러올지 기준이 없으면 '그냥 저장된 캐시 전부 삭제!' 같은 극단적인 방법을 쓰게 되어, 안 바뀌어도 될 데이터까지 전부 다시 요청하느라 앱이 느려져요.",
    flow: [
      { title: "1. 데이터 변경 요청 (useMutation)", desc: "글 수정이나 삭제처럼 서버 값을 바꾸는 요청을 보내요." },
      { title: "2. 성공 확인 (onSuccess)", desc: "서버가 정상적으로 바꿨다는 응답을 받으면 캐시 정리 단계를 실행해요." },
      { title: "3. 이름표 앞부분으로 한 번에 찾기", desc: "invalidateQueries({ queryKey: ['posts'] })를 호출하면 ['posts']로 시작하는 목록, 상세 등 관련 캐시를 전부 찾아내요." },
      { title: "4. 지금 화면에 있는 것은 즉시 재요청", desc: "사용자가 현재 보고 있는 화면의 데이터는 백그라운드에서 바로 서버에 다시 요청해 최신 값으로 바꿔요." },
      { title: "5. 안 보이는 것은 표시만 남기기", desc: "현재 화면에 없는 캐시는 '오래됨' 표시만 해 두고, 나중에 그 화면으로 이동할 때 새로 받아와요." },
    ],
    flowNote: "수정 API 응답에 방금 고친 최신 글 데이터가 그대로 담겨 온다면, 굳이 서버에 한 번 더 요청하지 않고 setQueryData로 캐시 내용을 직접 바꿔 끼울 수도 있어요.",
    concepts: [
      { term: "invalidateQueries", desc: "지정한 키의 캐시를 '오래됨(stale)'으로 표시하고, 지금 화면에 쓰이고 있는 쿼리는 즉시 다시 불러오게 만드는 함수예요." },
      { term: "setQueryData", desc: "서버에 다시 요청하는 대신, 내가 이미 알고 있는 새 데이터로 캐시 내용을 손으로 직접 덮어쓰는 함수예요." },
      { term: "키 계층 설계", desc: "['posts'] → ['posts', 'list'] → ['posts', 'list', 1]처럼 큰 범위에서 작은 범위 순서로 키를 짜 두면, 목록 전체만 지우거나 특정 글 하나만 골라 지우기 쉬워져요." },
      { term: "exact 옵션", desc: "기본값은 앞부분만 같아도 모두 무효화하지만, exact: true를 주면 이름표가 토씨 하나 안 틀리고 완전히 똑같은 캐시만 골라서 무효화해요." },
    ],
    code: [
      {
        file: "useUpdatePost.ts",
        lang: "TypeScript",
        code: `import { useMutation, useQueryClient } from "@tanstack/react-query";

type Post = { id: number; title: string };

export function useUpdatePost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (post: Post) => {
      const res = await fetch(\`/api/posts/\${post.id}\`, { method: "PUT", body: JSON.stringify(post) });
      if (!res.ok) throw new Error("수정 실패");
      return (await res.json()) as Post;
    },
    onSuccess: updated => {
      // 1) 상세는 응답으로 바로 갱신 (재요청 없음)
      qc.setQueryData(["posts", "detail", updated.id], updated);
      // 2) 목록은 모두 무효화 (페이지별 캐시 전부)
      return qc.invalidateQueries({ queryKey: ["posts", "list"] });   // return하면 끝날 때까지 isPending 유지
    },
  });
}

// 로그아웃 시: 사용자별 데이터 전체 제거
// qc.clear();`,
      },
    ],
    points: [
      "queryKey를 계층 구조로 규칙 있게 정해 둬야 '글을 고쳤을 때 목록 캐시만 싹 갱신하기' 같은 범위 조절이 편해져요.",
      "onSuccess 안에서 return qc.invalidateQueries(...)처럼 Promise를 반환해 주면, 목록을 다시 불러오는 작업이 다 끝날 때까지 버튼의 로딩(isPending) 상태가 유지돼요.",
      "Next.js를 함께 쓴다면 브라우저의 TanStack Query 캐시뿐만 아니라 서버 쪽 캐시(revalidatePath, revalidateTag)도 따로 무효화해야 해요.",
    ],
    qa: [
      { q: "데이터를 수정한 뒤 목록 화면을 항상 최신 상태로 유지하려면 어떻게 해야 하나요?", a: "수정 요청(useMutation)이 성공한 뒤 invalidateQueries로 목록에 해당하는 queryKey를 무효화해서 서버에서 다시 받아오게 하거나, 서버가 돌려준 수정 결과로 setQueryData를 호출해 캐시를 직접 업데이트하면 돼요. 버튼 클릭 즉시 화면이 바뀌길 원한다면 낙관적 업데이트도 함께 씁니다." },
    ],
    related: ["TanStack Query", "낙관적 업데이트", "fetch 캐싱"],
  },

  "낙관적 업데이트": {
    summary: "낙관적 업데이트는 서버에 요청을 보내자마자 '당연히 성공할 거야'라고 가정하고 화면부터 먼저 바꾼 뒤, 만약 서버에서 실패가 돌아오면 몰래 원래 상태로 되돌리는 기법이에요. 좋아요 버튼이나 할 일 체크박스처럼 기다리는 느낌 없이 바로 반응해야 하는 화면에 써요.",
    level: "심화",
    tags: ["TanStack Query", "UX"],
    updated: "2026-12-10",
    analogy: "단골 카페에서 '아메리카노 한 잔 주세요' 하자마자 직원이 진동벨부터 내어주며 주문을 받아 주는 것과 비슷해요. 보통은 당연히 커피가 나오니까 손님은 기다리는 답답함 없이 바로 자리에 앉을 수 있죠. 다만 아주 가끔 원두가 다 떨어졌다(서버 에러)고 주방에서 연락이 오면, 그때 정중히 사과하고 주문을 취소(롤백)하는 거예요.",
    why: "좋아요 하트를 눌렀는데 서버 응답이 올 때까지 0.5초 동안 빙글빙글 로딩 아이콘이 돌고 하트가 안 켜지면 앱이 엄청나게 답답하고 느리게 느껴져요. 그렇다고 무작정 화면만 바꿔 두고 실패 시 되돌리는(롤백) 코드를 안 짜 두면, 실제로는 저장이 안 됐는데 내 화면에는 좋아요가 눌린 채로 남는 가짜 상태가 돼 버려요.",
    flow: [
      { title: "1. 기존 요청 막고 백업하기 (onMutate)", desc: "혹시 뒤에서 돌고 있던 옛날 데이터 조회가 덮어쓰지 못하게 멈추고(cancelQueries), 실패 시 돌아갈 수 있게 현재 캐시를 사진 찍듯 복사해 둬요(스냅숏)." },
      { title: "2. 화면부터 즉시 바꾸기 (setQueryData)", desc: "성공했을 때의 모습으로 캐시를 먼저 고쳐서 사용자가 누르자마자 하트나 체크박스가 바로 바뀌게 해요." },
      { title: "3. 실제 서버 요청 보내기", desc: "사용자가 눈치채지 못하는 사이에 백그라운드로 서버에 수정 요청을 보내요." },
      { title: "4. 실패하면 원상 복구 (onError)", desc: "서버에서 에러가 돌아오면 아까 찍어 둔 백업(스냅숏)으로 캐시를 되돌리고 실패 안내를 띄워요." },
      { title: "5. 마지막엔 서버와 맞추기 (onSettled)", desc: "성공했든 실패했든 요청이 끝나면 캐시를 무효화(invalidateQueries)해서 서버의 진짜 데이터와 한 번 더 확실히 동기화해요." },
    ],
    flowNote: "캐시 전체를 백업하고 되돌리는 게 복잡하게 느껴진다면, 실제 캐시는 건드리지 않고 요청이 진행 중(isPending)일 때만 mutation.variables(방금 보낸 값)를 이용해 임시 UI를 보여 주는 더 간단한 방법도 있어요(리액트 19의 useOptimistic과 비슷한 원리예요).",
    concepts: [
      { term: "스냅숏 (snapshot)", desc: "요청이 실패했을 때 감쪽같이 이전 화면으로 되돌리기 위해 바꾸기 직전에 미리 복사해 두는 캐시 원본이에요." },
      { term: "cancelQueries", desc: "내가 막 낙관적으로 새 값을 그려 놨는데, 그 직전에 출발했던 예전 조회 요청이 뒤늦게 도착해 내 화면을 다시 옛날 값으로 덮어쓰지 않도록 취소해 주는 안전장치예요." },
      { term: "context", desc: "onMutate에서 return { prev }처럼 돌려준 값이 onError와 onSettled의 세 번째 인자로 그대로 전달되어 롤백할 때 쓸 수 있어요." },
      { term: "useOptimistic", desc: "별도 라이브러리 없이 리액트 19에 기본으로 들어온 훅으로, 서버 액션이나 폼 전송 중 임시 낙관적 상태를 간단히 보여 줄 때 써요." },
    ],
    code: [
      {
        file: "useToggleTodo.ts",
        lang: "TypeScript",
        code: `import { useMutation, useQueryClient } from "@tanstack/react-query";

type Todo = { id: number; text: string; done: boolean };
const key = ["todos"];

export function useToggleTodo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (t: Todo) =>
      fetch(\`/api/todos/\${t.id}\`, { method: "PATCH", body: JSON.stringify({ done: !t.done }) })
        .then(r => { if (!r.ok) throw new Error("실패"); }),

    onMutate: async t => {
      await qc.cancelQueries({ queryKey: key });                 // 1) 덮어쓰기 방지
      const prev = qc.getQueryData<Todo[]>(key);                  // 2) 스냅숏
      qc.setQueryData<Todo[]>(key, old =>                         // 3) 즉시 반영
        old?.map(x => (x.id === t.id ? { ...x, done: !x.done } : x)),
      );
      return { prev };
    },
    onError: (_err, _t, ctx) => {
      if (ctx?.prev) qc.setQueryData(key, ctx.prev);              // 4) 롤백
      alert("변경하지 못했습니다.");
    },
    onSettled: () => qc.invalidateQueries({ queryKey: key }),     // 5) 서버와 동기화
  });
}`,
      },
    ],
    points: [
      "실패 확률이 낮고 잠깐 바뀌었다 돌아가도 큰 혼란이 없는 좋아요·북마크·체크박스에만 쓰세요. 결제나 영구 삭제처럼 되돌리면 위험한 기능엔 절대 쓰면 안 돼요.",
      "cancelQueries를 빼먹으면 타이밍이 엇갈렸을 때 방금 바꾼 값이 옛날 서버 응답으로 덮어씌워지는 황당한 버그가 생겨요.",
      "마지막 onSettled에서 무효화를 꼭 해 줘야 혹시 서버 쪽 계산 결과(예: 좋아요 총개수)가 내 예상과 달랐더라도 정확히 맞춰져요.",
    ],
    qa: [
      { q: "낙관적 업데이트를 구현할 때 꼭 챙겨야 할 안전장치는 무엇인가요?", a: "첫째, 진행 중이던 데이터 조회 요청을 cancelQueries로 취소해서 낙관적으로 바꾼 값이 옛날 응답에 덮어쓰이지 않게 막아야 해요. 둘째, 바꾸기 전의 상태를 스냅숏으로 꼭 저장해 두었다가 onError에서 정확히 되돌려야 합니다. 마지막으로 성공 여부와 상관없이 onSettled에서 캐시를 무효화해 서버의 진짜 상태와 맞춰야 해요." },
    ],
    related: ["useOptimistic", "캐시 무효화", "TanStack Query"],
  },

  "라우팅과 레이아웃": {
    summary: "Next.js App Router에서는 app 폴더 안에 폴더와 파일을 만드는 구조가 그대로 웹사이트 주소(URL)가 돼요. page.tsx는 그 주소의 실제 화면을 담당하고, layout.tsx는 여러 하위 페이지를 감싸는 공통 껍데기(상단바·사이드바)를 맡으며 페이지를 이동해도 그대로 유지돼요.",
    level: "중급",
    tags: ["Next.js", "App Router", "라우팅"],
    updated: "2026-12-10",
    analogy: "아파트 건물 구조와 같아요. 층(폴더)마다 공용 복도(layout.tsx)가 있고, 각 호수(page.tsx) 방 안의 인테리어만 달라지죠. 503호에서 505호로 걸어갈 때 방 안만 바뀌고 5층 복도는 그대로라, 복도에 내놓은 화분(스크롤 위치나 입력 중이던 검색어)도 날아가지 않고 그대로 남아 있어요.",
    why: "예전에는 주소 하나 추가할 때마다 설정 파일에 경로를 일일이 등록해야 했지만, App Router에서는 정해진 규칙대로 폴더와 파일만 만들면 주소와 공통 레이아웃, 로딩 화면, 에러 화면까지 자동으로 연결돼요. 게다가 페이지를 옮겨도 공통 레이아웃이 처음부터 다시 그려지지 않아 화면 전환이 부드럽고 사이드바 상태가 유지돼요.",
    flow: [
      { title: "1. 폴더 이름이 곧 주소", desc: "app/dev/notes/page.tsx 파일을 만들면 별도 설정 없이 바로 /dev/notes 주소로 접속할 수 있어요." },
      { title: "2. 공통 틀 감싸기 (layout.tsx)", desc: "layout.tsx는 children 자리에 하위 page.tsx들을 끼워 넣는 액자 역할을 하며, 폴더 깊이마다 여러 겹으로 중첩할 수 있어요." },
      { title: "3. 특수 파일로 상태 화면 자동 연결", desc: "같은 폴더에 loading.tsx(로딩 중), error.tsx(에러 났을 때), not-found.tsx(없는 주소)만 두면 Next.js가 알아서 감싸 줘요." },
      { title: "4. 빠른 페이지 이동 (<Link>)", desc: "<Link>가 화면에 보이면 Next.js가 다음 페이지 데이터를 미리 슬쩍 받아 두고(프리페치), 클릭 시 새로고침 없이 부드럽게 갈아 끼워요." },
      { title: "5. 바뀐 부분만 교체 (부분 렌더링)", desc: "페이지를 이동할 때 공통 layout.tsx는 그대로 둔 채, 실제로 주소가 달라진 하위 영역만 새로 그려요." },
    ],
    flowNote: "(marketing)처럼 괄호로 감싼 폴더는 주소(URL)에 나타나지 않고 레이아웃만 따로 묶고 싶을 때 쓰고, _components처럼 밑줄(_)로 시작하는 폴더는 주소로 만들지 않을 내부용 파일들을 모아 둘 때 써요.",
    concepts: [
      { term: "page.tsx", desc: "이 파일이 있어야 비로소 해당 폴더 주소가 실제 웹페이지로 외부에 열려요. 없으면 주소로 접속할 수 없어요." },
      { term: "layout.tsx", desc: "여러 페이지가 함께 쓰는 공통 UI예요. 가장 바깥(app/layout.tsx)에는 반드시 <html>과 <body> 태그가 들어가야 해요." },
      { term: "template.tsx", desc: "겉보기엔 layout.tsx와 비슷하지만, 페이지를 이동할 때마다 상태를 유지하지 않고 매번 새것으로 다시 만들고 싶을 때(예: 페이지 진입 애니메이션) 써요." },
      { term: "Route Group ((폴더명))", desc: "URL 주소를 바꾸지 않으면서 파일들을 그룹으로 묶어 서로 다른 레이아웃을 적용하고 싶을 때 괄호를 씌워 만들어요." },
    ],
    code: [
      {
        file: "app/dev/layout.tsx",
        lang: "TypeScript",
        code: `// 폴더 구조
// app/
// ├─ layout.tsx            ← 루트 (html, body)
// ├─ page.tsx              ← /
// ├─ (marketing)/about/page.tsx   ← /about (그룹은 URL에 없음)
// └─ dev/
//    ├─ layout.tsx         ← /dev 이하 공통 (사이드바)
//    ├─ loading.tsx        ← 하위 페이지 로딩 중 표시
//    ├─ error.tsx          ← 하위 페이지 에러 처리
//    └─ [tab]/page.tsx     ← /dev/java, /dev/react ...

import Link from "next/link";
import type { ReactNode } from "react";

export default function DevLayout({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[240px_1fr] gap-6">
      <nav>
        <Link href="/dev/java">Java</Link>
        <Link href="/dev/react">React</Link>
      </nav>
      <main>{children}</main>          {/* 페이지만 교체, nav는 유지 */}
    </div>
  );
}`,
      },
    ],
    points: [
      "layout.tsx는 페이지가 바뀌어도 다시 실행되지 않으므로, 현재 어느 주소에 있는지 메뉴에 표시하려면 클라이언트 컴포넌트 안에서 usePathname() 훅을 써야 해요.",
      "페이지 전체가 먹통이 되지 않게 구역별 폴더마다 loading.tsx와 error.tsx를 두면, 한쪽에서 에러가 나도 나머지 레이아웃과 메뉴는 멀쩡히 살아 있어요.",
      "각 page.tsx나 layout.tsx에서 metadata 객체나 generateMetadata 함수를 내보내면 브라우저 탭 제목과 카카오톡/SNS 공유 미리보기(OG 태그)를 쉽게 설정할 수 있어요.",
    ],
    qa: [
      { q: "Next.js App Router에서 layout과 template의 가장 큰 차이는 무엇인가요?", a: "layout은 하위 페이지를 이동하더라도 기존 컴포넌트를 지우지 않고 그대로 유지하기 때문에 내부 상태나 스크롤 위치가 보존돼요. 반면 template은 페이지가 바뀔 때마다 완전히 새로운 인스턴스로 다시 만들기 때문에 상태가 초기화되고 useEffect도 매번 새로 실행됩니다." },
    ],
    related: ["동적 세그먼트", "Server vs Client Component", "라우팅(React Router)"],
  },

  "동적 세그먼트": {
    summary: "동적 세그먼트는 [id]처럼 폴더 이름을 대괄호로 감싸서 주소의 바뀌는 부분(예: /posts/1, /posts/2)을 변수처럼 받아오는 기능이에요. Next.js 15부터는 이 params 값이 비동기(Promise)로 전달되므로 await로 꺼내 써야 해요.",
    level: "중급",
    tags: ["Next.js", "App Router", "라우팅"],
    updated: "2026-12-10",
    analogy: "호텔 방문 앞에 걸린 빈 번호판 틀과 같아요. [room]이라는 틀 하나만 만들어 두면 101호, 202호, 305호 방 안내문을 수백 개 만들 필요 없이 번호만 바꿔 끼워 넣으면 되죠. 그리고 손님이 제일 많이 찾는 인기 객실 안내문은 미리 인쇄해 두는 것이 generateStaticParams예요.",
    why: "블로그 글 수천 개, 쇼핑몰 상품 수만 개를 주소마다 폴더와 파일을 따로 만들 수는 없어요. 동적 세그먼트 파일 하나로 모든 상세 페이지를 처리하면서, 동시에 자주 방문되는 인기 페이지는 빌드할 때 미리 HTML로 구워 놓아 속도까지 빠르게 만들 수 있어요.",
    flow: [
      { title: "1. 대괄호 폴더 만들기", desc: "app/posts/[id]/page.tsx처럼 바뀔 부분의 폴더 이름을 대괄호로 감싸요." },
      { title: "2. 주소 값 꺼내기 (await params)", desc: "컴포넌트 안에서 const { id } = await params로 지금 접속한 주소의 id 값을 읽어 와요." },
      { title: "3. 미리 만들 목록 알려 주기 (선택)", desc: "generateStaticParams() 함수에서 [{ id: '1' }, { id: '2' }]처럼 미리 구워 놓을 경로 목록을 돌려줘요." },
      { title: "4. 빌드 시 HTML 미리 생성", desc: "알려 준 목록의 페이지들은 서버가 배포 전 빌드할 때 미리 HTML 파일로 완성해 둬요." },
      { title: "5. 목록에 없는 주소 처리", desc: "미리 만들지 않은 주소로 손님이 들어오면, dynamicParams 설정이 켜져(true) 있을 땐 그때 서버가 만들어 보여 주고 캐시하며, 꺼져(false) 있으면 바로 404 페이지를 띄워요." },
    ],
    flowNote: "[...slug]처럼 점 세 개를 붙이면 /docs/a/b/c처럼 깊이가 여러 단계인 주소도 배열(['a', 'b', 'c'])로 한 번에 다 받을 수 있고, [[...slug]]처럼 대괄호를 두 겹으로 감싸면 뒤에 아무것도 없는 기본 경로(/docs)까지 함께 처리할 수 있어요.",
    concepts: [
      { term: "[id]", desc: "주소의 딱 한 칸(/posts/123의 '123')을 변수로 받아와요." },
      { term: "[...slug] (Catch-all)", desc: "뒤에 몇 단계가 이어지든 전부 배열로 묶어서 받아와요(단, 한 칸 이상 있어야 매칭돼요)." },
      { term: "[[...slug]] (Optional Catch-all)", desc: "[...slug]와 같지만, 뒤에 아무 경로도 안 붙은 루트 주소까지 포함해서 받아와요." },
      { term: "notFound()", desc: "받은 id로 DB를 조회했는데 글이 없을 때 호출하면 가장 가까운 not-found.tsx(404 페이지) 화면을 띄워 줘요." },
    ],
    code: [
      {
        file: "app/posts/[id]/page.tsx",
        lang: "TypeScript",
        code: `import { notFound } from "next/navigation";
import type { Metadata } from "next";

type Props = { params: Promise<{ id: string }> };   // Next.js 15+: Promise

async function getPost(id: string) {
  const res = await fetch(\`https://api.example.com/posts/\${id}\`);
  if (res.status === 404) return null;
  return res.json() as Promise<{ title: string; body: string }>;
}

// 빌드 시 미리 만들 경로
export async function generateStaticParams() {
  const posts: { id: number }[] = await fetch("https://api.example.com/posts?top=50").then(r => r.json());
  return posts.map(p => ({ id: String(p.id) }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const post = await getPost(id);
  return { title: post?.title ?? "글 없음" };
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;
  const post = await getPost(id);
  if (!post) notFound();
  return <article><h1>{post.title}</h1><p>{post.body}</p></article>;
}

// 한글 slug는 URL 인코딩되어 들어오므로 decodeURIComponent가 필요할 수 있다`,
      },
    ],
    points: [
      "Next.js 15부터 params와 searchParams는 바로 꺼낼 수 있는 일반 객체가 아니라 Promise예요. await params를 빼먹으면 에러가 나니 꼭 기억하세요.",
      "데이터가 수만 개라면 빌드 시간이 너무 길어지지 않도록 인기 상품이나 최근 글 몇십 개만 generateStaticParams로 미리 만들고 나머지는 요청 시 생성되게 두세요.",
      "페이지 제목을 정하는 generateMetadata와 본문을 그리는 PostPage에서 같은 fetch 주소를 두 번 호출해도 Next.js가 알아서 한 번만 요청하고 결과를 재사용해 줘요.",
    ],
    qa: [
      { q: "generateStaticParams는 언제, 왜 사용하나요?", a: "[id] 같은 동적 경로 중에서도 자주 접속되거나 검색 엔진 노출(SEO)이 중요한 페이지들을 배포 전 빌드 시점에 미리 HTML로 만들어 두기 위해 써요. 미리 만들어 둔 페이지는 사용자가 들어왔을 때 DB를 기다리지 않고 곧바로 뜰 수 있어 응답 속도가 훨씬 빨라집니다." },
    ],
    related: ["라우팅과 레이아웃", "SSR·SSG·ISR", "fetch 캐싱"],
  },

  "Server vs Client Component": {
    summary: "Next.js App Router의 모든 컴포넌트는 기본이 '서버 컴포넌트'예요. 서버에서만 실행되기 때문에 DB에 직접 접근할 수 있고 자바스크립트 코드가 브라우저로 넘어가지 않아 가벼워요. 반면 클릭 이벤트나 useState처럼 사용자와 상호작용해야 하는 부분만 파일 맨 위에 'use client'를 적어 '클라이언트 컴포넌트'로 만들어요.",
    level: "중급",
    tags: ["Next.js", "RSC", "아키텍처"],
    updated: "2026-12-10",
    analogy: "가구 배송과 같아요. 책장이나 식탁 뼈대처럼 굳이 움직일 필요 없는 부분(서버 컴포넌트)은 공장에서 완전히 조립한 완성품으로 바로 배송하고, 서랍 레일이나 회전 바퀴처럼 사용자 집에서 직접 움직여야 하는 부품(클라이언트 컴포넌트)만 조립 설명서(자바스크립트)를 함께 보내는 거예요. 전부 조립 키트로 보내면 짐이 너무 무겁고 조립 시간도 오래 걸리니까요.",
    why: "모든 화면 코드를 브라우저로 보내면 날짜 계산 라이브러리나 마크다운 변환기 같은 무거운 코드까지 사용자 폰으로 다운로드되어 첫 화면이 늦게 떠요. 또 브라우저에서 API를 부르고, 받은 뒤 또 다른 API를 부르는 '데이터 요청 줄 세우기(워터폴)'도 느려요. 서버에서 데이터를 다 모아서 완성된 화면을 보내고, 꼭 클릭·입력이 필요한 버튼만 브라우저로 보내면 훨씬 빠르고 보안도 안전해요.",
    flow: [
      { title: "1. 서버에서 먼저 실행", desc: "사용자가 접속하면 서버가 서버 컴포넌트들을 실행해요(여기서 async/await로 DB나 API 데이터를 바로 가져올 수 있어요)." },
      { title: "2. 화면 설계도 만들기 (RSC Payload)", desc: "서버 컴포넌트의 결과를 브라우저가 이해하기 쉬운 특수한 데이터(RSC Payload, 리액트 서버 컴포넌트 데이터)로 변환해요. 클라이언트 컴포넌트 자리엔 '여긴 브라우저가 채울 자리'라는 표시와 전달값(props)만 남겨 둬요." },
      { title: "3. 첫 방문용 HTML 완성", desc: "처음 접속한 요청이라면 서버가 클라이언트 컴포넌트까지 미리 한 번 그려서 완성된 HTML을 브라우저에 먼저 띄워 줘요." },
      { title: "4. 버튼에 생명 불어넣기 (하이드레이션)", desc: "브라우저는 클라이언트 컴포넌트에 해당하는 가벼운 자바스크립트만 내려받아, 미리 떠 있는 HTML 버튼에 클릭 기능을 연결해요." },
      { title: "5. 이후 페이지 이동", desc: "링크를 눌러 다른 페이지로 갈 땐 전체 HTML을 새로 받지 않고 바뀐 설계도(RSC Payload)만 받아서 화면에 자연스럽게 합쳐요." },
    ],
    flowNote: "'use client'는 경계선이에요. 그 파일에서 import로 불러오는 다른 컴포넌트나 라이브러리까지 모두 클라이언트 번들(브라우저가 내려받는 파일)에 들어가니까, 'use client'는 페이지 전체가 아니라 '좋아요 버튼', '검색 입력창'처럼 트리의 가장 끝부분에만 작게 붙이는 게 좋아요.",
    concepts: [
      { term: "서버 컴포넌트 (기본값)", desc: "async 함수로 만들어 await로 DB나 비밀 API 키를 직접 쓸 수 있어요. 대신 useState, useEffect, onClick 같은 브라우저 전용 기능은 못 써요." },
      { term: "\"use client\"", desc: "파일 맨 첫 줄에 적으면 '이 파일과 여기서 불러오는 것들은 브라우저에서도 실행된다'고 선언하는 표시예요. 훅과 이벤트를 쓸 수 있어요." },
      { term: "직렬화 가능한 props", desc: "서버에서 클라이언트로 값을 넘길 때는 글자, 숫자, 배열, 일반 객체처럼 네트워크를 타고 글자로 변환할 수 있는 값만 넘길 수 있어요(일반 함수나 클래스 인스턴스는 못 넘겨요)." },
      { term: "server-only", desc: "DB 비밀번호 같은 서버 전용 코드를 실수로 클라이언트 파일에서 import하면 아예 빌드가 실패하게 막아 주는 안전장치 패키지예요." },
    ],
    code: [
      {
        file: "app/products/page.tsx",
        lang: "TypeScript",
        code: `// 서버 컴포넌트 (기본)
import "server-only";
import { LikeButton } from "./LikeButton";
import { db } from "@/lib/db";

export default async function Products() {
  const products = await db.product.findMany();     // DB 직접 접근, 번들에 안 들어감
  return (
    <ul>
      {products.map(p => (
        <li key={p.id}>
          {p.name} — {p.price.toLocaleString()}원
          <LikeButton productId={p.id} />             {/* 상호작용 부분만 클라이언트 */}
        </li>
      ))}
    </ul>
  );
}

// ./LikeButton.tsx
// "use client";
// import { useState } from "react";
// export function LikeButton({ productId }: { productId: number }) {
//   const [liked, setLiked] = useState(false);
//   return <button onClick={() => setLiked(v => !v)}>{liked ? "♥" : "♡"}</button>;
// }

// 클라이언트 컴포넌트 안에 서버 컴포넌트를 넣으려면 children으로 전달
// <ClientTabs><ServerContent /></ClientTabs>`,
      },
    ],
    points: [
      "별 생각 없이 페이지 맨 위에 'use client'를 붙이지 말고, 기본은 서버 컴포넌트로 두었다가 진짜 클릭·입력·훅이 필요한 작은 버튼이나 폼만 분리해 'use client'를 붙이세요.",
      "클라이언트 컴포넌트 파일 안에서 서버 컴포넌트를 직접 import하면 그 서버 컴포넌트도 클라이언트로 끌려 들어가 버려요. 클라이언트 컴포넌트 안에 서버 컴포넌트를 넣고 싶다면 <ClientTabs><ServerContent /></ClientTabs>처럼 children으로 넘겨야 해요.",
      "비밀 API 키나 DB 연결 파일에는 import 'server-only'를 맨 위에 넣어 두면 실수로 브라우저에 유출되는 사고를 원천 차단할 수 있어요.",
    ],
    qa: [
      { q: "서버 컴포넌트를 쓰면 어떤 점이 좋아지나요?", a: "첫째, 서버에서만 실행되는 코드와 무거운 라이브러리가 브라우저 자바스크립트 파일에 포함되지 않아 사용자가 내려받을 용량이 확 줄어요. 둘째, 브라우저가 아니라 서버가 DB나 내부 API에 바로 접근해 데이터를 한 번에 가져오므로 네트워크 왕복 시간이 줄고, 비밀 키가 외부에 노출될 위험도 없어집니다." },
    ],
    related: ["SSR·SSG·ISR", "Server Actions", "하이드레이션 불일치"],
  },

  "SSR·SSG·ISR": {
    summary: "웹페이지를 HTML로 만드는 시점에 따라 세 가지로 나뉘어요. SSG(정적 생성)는 배포 전 빌드할 때 미리 다 만들어 두는 방식, SSR(서버 사이드 렌더링)은 사용자가 들어올 때마다 서버가 새로 만들어 주는 방식, ISR(증분 정적 재생성)은 미리 만들어 둔 페이지를 정해진 시간마다 또는 필요할 때 백그라운드에서 새것으로 바꿔 끼우는 방식이에요.",
    level: "중급",
    tags: ["Next.js", "렌더링 전략", "SEO"],
    updated: "2026-12-10",
    analogy: "가게 홍보물과 같아요. SSG는 미리 인쇄소에 맡겨 천 장 찍어 둔 전단지(누가 와도 똑같고 제일 빨리 줌), SSR은 손님이 올 때마다 직원이 손님 이름과 맞춤 내용을 적어서 바로 내어주는 맞춤 안내장, ISR은 전단지를 걸어 두되 하루에 한 번씩 최신 가격으로 새로 인쇄해 갈아 끼우는 거예요. 참고로 CSR(클라이언트 사이드 렌더링)은 빈 종이와 펜을 주고 손님(브라우저)이 직접 그려서 보게 하는 방식이에요.",
    why: "모든 페이지를 요청마다 새로 만들면(SSR) 방문자가 몰릴 때 서버가 뻗거나 응답이 느려지고, 반대로 모든 페이지를 빌드 때 고정해 버리면(SSG) 오타 하나나 상품 가격 하나만 바뀌어도 사이트 전체를 다시 빌드해서 배포해야 해요. 페이지의 성격(누구에게나 같은가? 얼마나 자주 바뀌는가?)에 맞춰 알맞은 방식을 섞어 써야 빠르면서도 최신 정보를 보여 줄 수 있어요.",
    flow: [
      { title: "1. 모두에게 같고 거의 안 바뀌는 글 (SSG)", desc: "회사 소개, 이용약관, 기술 블로그 글처럼 한 번 쓰면 잘 안 바뀌는 페이지는 빌드할 때 미리 HTML을 만들어 둬요." },
      { title: "2. 모두에게 같지만 가끔 바뀌는 글 (ISR)", desc: "쇼핑몰 상품 목록이나 뉴스처럼 모두에게 같은 화면이지만 몇 시간마다 갱신돼야 하면 revalidate 주기를 주거나 수정 시 갱신 함수를 불러요." },
      { title: "3. 사람마다 다르거나 실시간 정보 (SSR)", desc: "마이페이지, 장바구니, 실시간 검색 결과처럼 로그인한 사람마다 달라야 하는 페이지는 요청이 들어올 때마다 서버에서 새로 그려요." },
      { title: "4. 로그인 후 복잡한 작업 화면 (CSR 혼합)", desc: "검색 엔진(SEO)에 노출될 필요가 없고 버튼 조작이 많은 관리자 대시보드 내부는 브라우저 자바스크립트(TanStack Query 등)로 화면을 그리는 것도 좋아요." },
    ],
    flowNote: "Next.js App Router에서는 개발자가 페이지마다 '넌 SSG, 넌 SSR'이라고 따로 선언하지 않아도, 코드 안에서 cookies(), headers(), searchParams를 쓰거나 캐시를 끄는 순간 Next.js가 '아, 이건 사람마다 다르네' 하고 자동으로 동적 렌더링(SSR)으로 전환해 줘요.",
    concepts: [
      { term: "TTFB (첫 바이트 도착 시간)", desc: "브라우저가 주소를 입력한 뒤 서버로부터 첫 번째 응답 조각을 받기까지 걸리는 시간이에요. 미리 만들어 둔 SSG/ISR 페이지가 가장 빨라요." },
      { term: "revalidate (재검증 주기)", desc: "export const revalidate = 3600처럼 적어 두면 최대 1시간 동안은 미리 만든 페이지를 쓰고, 1시간이 지난 뒤 누가 들어오면 뒤에서 조용히 새 페이지로 바꿔 놔요." },
      { term: "온디맨드 재검증 (On-demand)", desc: "정해진 시간을 기다리지 않고, 관리자가 상품을 수정하는 순간 revalidatePath나 revalidateTag를 호출해 곧바로 페이지를 새로 굽는 기능이에요." },
      { term: "PPR (부분 사전 렌더링)", desc: "페이지의 겉 껍데기(헤더·틀)는 SSG처럼 미리 만들어 0.1초 만에 띄우고, 장바구니 개수처럼 개인마다 다른 구멍만 SSR로 스트리밍해서 채워 넣는 최신 방식이에요." },
    ],
    code: [
      {
        file: "rendering.tsx",
        lang: "TypeScript",
        code: `// SSG: 외부 데이터 없음 또는 빌드 시 고정
// app/about/page.tsx
export default function About() { return <h1>소개</h1>; }

// ISR: 1시간마다 백그라운드 재생성
// app/products/page.tsx
export const revalidate = 3600;
export async function ProductsPage() {
  const products = await fetch("https://api.example.com/products").then(r => r.json());
  return <ul>{products.map((p: { id: number; name: string }) => <li key={p.id}>{p.name}</li>)}</ul>;
}

// SSR: 요청마다 (쿠키 = 사용자별)
// app/me/page.tsx
import { cookies } from "next/headers";
export async function MyPage() {
  const session = (await cookies()).get("session")?.value;
  const me = await fetch("https://api.example.com/me", {
    headers: { Cookie: \`session=\${session}\` },
    cache: "no-store",
  }).then(r => r.json());
  return <h1>{me.name}님</h1>;
}

// 온디맨드 ISR: 관리자 수정 후 즉시 갱신 (Server Action 안에서)
// import { revalidatePath } from "next/cache";
// revalidatePath("/products");`,
      },
    ],
    points: [
      "특별히 사용자마다 달라지거나 초 단위로 바뀌어야 하는 게 아니라면 기본은 정적(SSG/ISR)으로 두는 게 서버 비용도 아끼고 속도도 가장 빨라요.",
      "npm run build를 실행했을 때 터미널에 나오는 기호(○ 정적, ● 미리 만든 동적 경로, ƒ 요청마다 실행되는 동적)를 보고 내 페이지가 의도대로 동작하는지 꼭 확인하세요.",
      "검색 결과에 잘 나와야 하는 공개 페이지(상품 소개, 블로그)는 SSG/ISR/SSR로 HTML을 채워 보내고, 로그인해야 들어가는 관리 화면은 CSR로 만들어도 충분해요.",
    ],
    qa: [
      { q: "SSR, SSG, ISR의 차이를 간단히 정리해 주세요.", a: "SSG는 배포 전 빌드 시점에 HTML을 한 번만 만들어 두고 그대로 보여 주기 때문에 가장 빠릅니다. SSR은 사용자가 접속할 때마다 서버가 데이터를 받아 HTML을 새로 만들기 때문에 실시간·개인화 화면에 알맞습니다. ISR은 SSG처럼 미리 만든 페이지를 쓰되, 지정한 시간이나 데이터 변경 시점에 백그라운드에서 새 HTML로 교체해 두 방식의 장점을 합친 전략입니다." },
    ],
    related: ["fetch 캐싱", "스트리밍", "동적 세그먼트"],
  },

  "스트리밍": {
    summary: "스트리밍은 서버가 페이지의 모든 데이터가 다 모일 때까지 기다렸다가 한꺼번에 화면을 보내지 않고, 먼저 준비된 뼈대 HTML부터 바로 브라우저에 띄워 준 뒤 오래 걸리는 데이터 영역만 준비되는 대로 이어서 보내 채워 넣는 기술이에요.",
    level: "심화",
    tags: ["Next.js", "Suspense", "성능"],
    updated: "2026-12-10",
    analogy: "레스토랑 코스 요리와 같아요. 메인 스테이크(3초 걸리는 매출 통계)가 다 구워질 때까지 손님을 빈 테이블에 앉혀 두고 굶기지 않고, 바로 나올 수 있는 식전 빵과 수프(제목, 메뉴, 빠른 공지사항)를 먼저 내어드린 뒤 스테이크가 익는 대로 가져다드리는 거죠.",
    why: "일반 SSR에서는 페이지 안에 0.1초 걸리는 공지사항과 3초 걸리는 매출 차트가 같이 있으면, 3초짜리 차트가 끝날 때까지 사용자는 아무것도 없는 하얀 화면만 보며 기다려야 해요. 스트리밍(<Suspense>)을 쓰면 빠른 부분부터 즉시 보여 주고 느린 자리에만 '불러오는 중' 박스를 띄워 두어 체감 속도가 훨씬 빨라져요.",
    flow: [
      { title: "1. 서버가 화면 그리기 시작", desc: "사용자가 페이지에 접속하면 서버가 전체 컴포넌트들을 실행하기 시작해요." },
      { title: "2. 준비된 껍데기 먼저 전송", desc: "로딩이 필요 없는 제목·레이아웃과 <Suspense>의 대기 화면(fallback) HTML을 기다림 없이 즉시 브라우저로 보내요." },
      { title: "3. 브라우저가 첫 화면 즉시 표시", desc: "사용자는 3초를 기다리지 않고 페이지 틀과 로딩 스켈레톤을 바로 볼 수 있어요." },
      { title: "4. 느린 영역 끝나는 대로 조각 추가 전송", desc: "3초 걸리던 매출 데이터가 도착하면 서버가 같은 연결을 통해 매출 HTML 조각과 교체용 짧은 스크립트를 마저 보내요." },
      { title: "5. 클릭한 곳부터 우선 활성화 (선택적 하이드레이션)", desc: "화면이 다 오기 전이라도 사용자가 이미 도착한 메뉴 버튼을 클릭하면 리액트가 그 부분부터 우선으로 동작하게 처리해요." },
    ],
    flowNote: "같은 <Suspense> 태그 안에 여러 컴포넌트를 함께 넣어 두면 그중 가장 느린 것이 끝날 때까지 같이 기다려요. 서로 상관없이 따로 보여 줄 수 있는 위젯들은 각각 다른 <Suspense>로 나누어 감싸는 게 좋아요.",
    concepts: [
      { term: "loading.tsx", desc: "폴더 안에 이 파일을 하나 만들어 두기만 하면, Next.js가 자동으로 그 폴더의 page.tsx 전체를 <Suspense>로 감싸서 이동 즉시 로딩 화면을 보여 줘요." },
      { term: "HTTP 청크 전송 (Chunked Transfer)", desc: "서버가 응답을 한 번에 끊지 않고, 데이터가 준비되는 족족 여러 조각(청크)으로 쪼개서 같은 통로로 계속 흘려보내는 HTTP 통신 방식이에요." },
      { term: "선택적 하이드레이션", desc: "페이지 전체 자바스크립트가 다 연결될 때까지 기다리지 않고, 먼저 도착한 영역이나 사용자가 방금 클릭한 버튼부터 우선으로 상호작용을 연결해 주는 리액트의 똑똑한 기능이에요." },
      { term: "병렬 요청", desc: "한 컴포넌트 안에서 await a(); await b();처럼 순서대로 적으면 앞이 끝날 때까지 뒤가 출발하지 않아 느려져요(워터폴). 서로 독립된 데이터는 컴포넌트를 쪼개 <Suspense>로 감싸거나 Promise.all로 동시에 출발시켜야 해요." },
    ],
    code: [
      {
        file: "app/dashboard/page.tsx",
        lang: "TypeScript",
        code: `import { Suspense } from "react";

async function Sales() {
  const data = await fetch("https://api.example.com/sales", { cache: "no-store" }).then(r => r.json()); // 3초
  return <section>매출 {data.total}</section>;
}
async function Notices() {
  const list = await fetch("https://api.example.com/notices", { next: { revalidate: 60 } }).then(r => r.json()); // 0.2초
  return <ul>{list.map((n: { id: number; title: string }) => <li key={n.id}>{n.title}</li>)}</ul>;
}

export default function Dashboard() {
  return (
    <>
      <h1>대시보드</h1>                                      {/* 즉시 전송 */}
      <Suspense fallback={<p>공지 불러오는 중…</p>}>
        <Notices />                                          {/* 0.2초 후 */}
      </Suspense>
      <Suspense fallback={<div className="skeleton h-40" />}>
        <Sales />                                            {/* 3초 후, 공지를 막지 않음 */}
      </Suspense>
    </>
  );
}

// app/dashboard/loading.tsx → 페이지 전체 fallback (네비게이션 즉시 피드백)
// export default function Loading() { return <p>대시보드 준비 중…</p>; }`,
      },
    ],
    points: [
      "오래 걸리는 API 호출은 별도의 async 컴포넌트로 빼낸 뒤 <Suspense fallback={...}>로 감싸면 다른 빠른 영역을 붙잡지 않아요.",
      "fallback으로 보여 주는 로딩 회색 박스(스켈레톤)는 실제 데이터가 들어왔을 때의 높이와 비슷하게 맞춰야 나중에 화면이 덜컹거리며 밀리는 현상(CLS, 누적 레이아웃 이동)을 막을 수 있어요.",
      "이미 화면 일부를 브라우저로 내보낸 뒤에는 '404 페이지로 바꾸기'나 '다른 주소로 이동(redirect)' 같은 응답 헤더 수정이 불가능하니, 로그인 체크나 글 존재 여부 확인은 <Suspense> 바깥에서 먼저 끝내세요.",
    ],
    qa: [
      { q: "스트리밍 SSR을 쓰면 일반 SSR보다 어떤 점이 좋아지나요?", a: "가장 느린 API 응답 때문에 페이지 전체가 멈춰 있는 병목이 사라져 첫 화면이 뜨는 시간(TTFB, FCP)이 크게 줄어들어요. 사용자는 준비된 메뉴와 틀을 즉시 보면서 대기하고, 늦게 도착한 부분만 스켈레톤에서 실제 데이터로 자연스럽게 바뀌기 때문에 체감 속도와 사용자 경험이 훨씬 좋아집니다." },
    ],
    related: ["Suspense", "SSR·SSG·ISR", "use()"],
  },

  "Server Actions": {
    summary: "Server Actions는 함수 위나 파일 맨 위에 'use server'라고 적어 두면, 브라우저(클라이언트)에서 그 함수를 일반 함수처럼 호출했을 때 Next.js가 알아서 백엔드 POST 요청을 만들어 서버에서 안전하게 실행해 주는 기능이에요. 별도의 API 주소를 일일이 만들지 않고도 폼 제출과 DB 저장, 화면 새로고침까지 한 번에 처리할 수 있어요.",
    level: "중급",
    tags: ["Next.js", "Server Actions", "폼"],
    updated: "2026-12-10",
    analogy: "식당 테이블 위에 놓인 호출 벨과 같아요. 손님(브라우저)은 주방이 몇 층에 있는지, 어떤 내선 번호로 전화해야 하는지(API 경로 작성과 fetch 호출) 몰라도 벨(createPost 함수 호출)만 누르면 곧바로 주방(서버)에서 요리가 시작되죠. 다만 호출 벨은 테이블에 앉은 누구나 누를 수 있기 때문에, 주방 직원이 '정말 정당한 손님이 보낸 주문인가?'를 꼭 다시 확인해야 해요.",
    why: "원래 글쓰기 기능 하나를 만들려면 백엔드 API 라우트 파일 만들고, 프론트에서 fetch로 JSON 보내고, 로딩 중·에러 상태 변수 만들고, 저장 끝나면 목록 캐시 다시 불러오는 코드를 매번 따로 짜야 했어요. Server Actions를 쓰면 폼(<form action={...}>)과 서버 함수를 바로 연결할 수 있고, 심지어 브라우저 자바스크립트가 아직 다 안 켜진 상태에서도 폼 전송이 작동해요.",
    flow: [
      { title: "1. 서버 함수 만들기 (\"use server\")", desc: "파일 맨 위에 'use server'를 적고 DB를 수정하는 async 함수를 만들어요." },
      { title: "2. 폼이나 버튼에 연결", desc: "<form action={createPost}>처럼 폼에 연결하거나, useActionState 훅으로 로딩·에러 상태와 함께 묶어 줘요." },
      { title: "3. 자동 POST 요청 전송", desc: "사용자가 저장 버튼을 누르면 Next.js가 알아서 고유한 액션 ID를 담아 서버로 POST 요청을 보내요." },
      { title: "4. 서버에서 검증 및 DB 저장", desc: "서버에서 로그인 여부와 입력값이 올바른지 검사한 뒤 DB에 데이터를 저장해요." },
      { title: "5. 캐시 갱신과 화면 이동", desc: "revalidatePath로 목록 캐시를 최신으로 갱신하고 redirect로 새 페이지로 이동시키면, 최신 화면 설계도까지 한 번에 돌아와요." },
    ],
    flowNote: "Server Action은 겉보기엔 그냥 함수 같지만, 실제로는 외부 인터넷에서 누구든 주소를 알아내 직접 호출할 수 있는 공개 POST API와 똑같아요! 따라서 함수 안에서 반드시 '로그인했는지', '수정 권한이 있는지', '이상한 값이 들어오진 않았는지' 매번 검사해야 해요.",
    concepts: [
      { term: "\"use server\"", desc: "파일 맨 위나 함수 안에 적어 '이 함수는 절대 브라우저로 보내지 말고 서버에서만 실행하라'고 표시하는 지시어예요." },
      { term: "FormData", desc: "<form> 태그로 전송할 때 <input name='title' />에 적힌 값들이 자동으로 담겨 오는 웹 표준 데이터 보따리예요." },
      { term: "revalidatePath", desc: "데이터를 추가·수정한 뒤, 그 목록을 보여 주던 주소(예: /posts)의 캐시를 무효화해서 새 글이 바로 보이게 만들어 주는 함수예요." },
      { term: "bind", desc: "createPost.bind(null, postId)처럼 폼 입력값 외에 글 번호(postId) 같은 추가 값을 서버 액션에 미리 묶어서 넘길 때 사용해요." },
    ],
    code: [
      {
        file: "app/posts/actions.ts",
        lang: "TypeScript",
        code: `"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

const PostSchema = z.object({
  title: z.string().min(1, "제목을 입력하세요.").max(100),
  body: z.string().min(10, "본문은 10자 이상"),
});

export type FormState = { errors?: Record<string, string[]>; message?: string };

export async function createPost(_prev: FormState, formData: FormData): Promise<FormState> {
  const session = await auth();                                   // 1) 인증
  if (!session) return { message: "로그인이 필요합니다." };

  const parsed = PostSchema.safeParse(Object.fromEntries(formData)); // 2) 검증
  if (!parsed.success) return { errors: parsed.error.flatten().fieldErrors };

  const post = await db.post.create({ data: { ...parsed.data, authorId: session.userId } });
  revalidatePath("/posts");                                       // 3) 목록 캐시 갱신
  redirect(\`/posts/\${post.id}\`);                                 // 4) 이동
}

// app/posts/new/page.tsx (Client Component)
// "use client";
// const [state, action, pending] = useActionState(createPost, {});
// <form action={action}><input name="title" />{state.errors?.title}<button disabled={pending}>저장</button></form>`,
      },
    ],
    points: [
      "화면에서 수정/삭제 버튼을 숨겼다고 안전한 게 아니에요. 서버 액션 함수 첫 줄에서 세션 로그인 확인, 작성자 본인 권한 확인, zod 같은 도구로 입력값 검사를 매번 빠짐없이 하세요.",
      "예상 가능한 검증 에러('제목이 너무 짧아요')는 throw new Error()로 앱을 터뜨리기보다 { errors: ... } 같은 일반 객체로 돌려주면 폼 아래에 예쁜 빨간 안내 문구를 띄우기 쉬워요.",
      "화면을 보여 줄 때 데이터를 읽어 오는 건 서버 컴포넌트에서 하고, 버튼을 눌러 데이터를 바꾸는 건 Server Action으로 나누는 게 App Router의 기본 설계예요.",
    ],
    qa: [
      { q: "Server Actions를 사용할 때 보안상 가장 주의해야 할 점은 무엇인가요?", a: "Server Action은 컴파일되면 외부에서 요청을 보낼 수 있는 HTTP POST 엔드포인트로 동작해요. 그래서 클라이언트 화면에서 버튼을 감추는 것만으로는 절대 안전하지 않으며, 반드시 서버 액션 함수 내부에서 로그인 세션 확인, 해당 데이터에 대한 수정/삭제 권한 체크, 입력값 형식 검증을 모두 수행해야 합니다." },
    ],
    related: ["Actions", "fetch 캐싱", "Server vs Client Component"],
  },

  "fetch 캐싱": {
    summary: "Next.js는 서버 컴포넌트에서 fetch로 데이터를 가져올 때 결과를 임시 저장(캐시)했다가 재사용하는 다양한 옵션을 제공해요. 특히 Next.js 15부터는 fetch의 기본값이 '캐시 안 함'으로 바뀌어서, 캐시를 원한다면 force-cache나 revalidate 시간을 직접 적어 줘야 해요.",
    level: "심화",
    tags: ["Next.js", "캐시", "성능"],
    updated: "2026-12-10",
    analogy: "회사 공용 자료실 규칙과 같아요. 매번 외부 기관에 전화(API 요청)해서 물어보는 대신, '이 통계표는 1시간 동안은 자료실 복사본을 쓰자'(revalidate: 3600), '이 파일엔 상품 라벨을 붙여 뒀다가 상품 정보가 바뀔 때만 라벨 붙은 서류를 폐기하자'(tags)라고 미리 규칙을 정해 두는 거예요.",
    why: "캐시 규칙을 모르고 개발하면 '분명 관리자 페이지에서 글을 고쳤는데 메인 화면이 몇 시간째 안 바뀌네?' 하거나, 반대로 '한 번만 받아오면 될 메뉴판 데이터를 접속할 때마다 매번 외부 서버에 요청해서 느리고 요금이 많이 나오네' 하는 문제를 겪게 돼요. 게다가 Next.js 14 → 15 → 16을 거치면서 캐시 기본 동작이 크게 달라져 버전을 정확히 알아야 해요.",
    flow: [
      { title: "1. 한 번 그리는 동안 중복 합치기 (Request Memoization)", desc: "한 페이지를 그리는 도중 여러 컴포넌트가 똑같은 주소를 fetch하면 리액트가 알아서 한 번만 요청하고 결과를 나눠 줘요." },
      { title: "2. 서버에 결과 저장하기 (Data Cache)", desc: "cache: 'force-cache'나 next: { revalidate } 옵션을 붙이면 서버 저장소에 응답을 보관해 다른 사용자가 들어와도 재사용해요." },
      { title: "3. 시간 또는 태그로 새 데이터 받기", desc: "정해 둔 시간이 지나거나, 데이터 수정 시 revalidateTag를 호출하면 그때 저장된 데이터를 새로 받아와요." },
      { title: "4. 완성된 페이지 통째로 저장 (Full Route Cache)", desc: "개인화 요소가 없는 정적 페이지는 아예 완성된 HTML 결과물까지 서버에 저장해 두고 즉시 꺼내 줘요." },
      { title: "5. 브라우저 메모리 캐시 (Router Cache)", desc: "사용자가 한 번 방문했던 페이지는 브라우저가 잠시 기억해 두어 뒤로 가기 시 빠르게 보여 줘요." },
    ],
    flowNote: "Next.js 16에서 새로 들어온 Cache Components(cacheComponents 설정)를 켜면, fetch 옵션뿐만 아니라 일반 함수나 컴포넌트 맨 위에 'use cache'를 적고 cacheLife, cacheTag로 캐시 수명을 정하는 훨씬 직관적인 방식으로 쓸 수 있어요.",
    concepts: [
      { term: "cache: \"no-store\"", desc: "캐시를 전혀 쓰지 않고, 사용자가 들어올 때마다 무조건 새로 데이터를 받아와요(실시간 재고, 내 정보 등)." },
      { term: "cache: \"force-cache\"", desc: "한 번 받아온 결과를 서버에 계속 저장해 두고 재사용해요(수동으로 무효화하기 전까지 유지)." },
      { term: "next.revalidate", desc: "{ next: { revalidate: 60 } }처럼 적으면 60초 동안은 저장된 값을 쓰고, 60초가 지나면 다음 요청 시 뒤에서 새 데이터로 갈아 끼워요." },
      { term: "next.tags + revalidateTag", desc: "데이터에 'products' 같은 이름표를 붙여 둔 뒤, 상품이 수정되는 Server Action에서 revalidateTag('products')를 불러 해당 캐시만 즉시 비우는 기능이에요." },
    ],
    code: [
      {
        file: "lib/data.ts",
        lang: "TypeScript",
        code: `// Next.js 15 기준
export async function getProducts() {
  const res = await fetch("https://api.example.com/products", {
    next: { revalidate: 3600, tags: ["products"] },     // 1시간 캐시 + 태그
  });
  return res.json();
}

export async function getStock(id: string) {
  return fetch(\`https://api.example.com/stock/\${id}\`, { cache: "no-store" }).then(r => r.json()); // 실시간
}

// 상품 수정 Server Action에서
// import { revalidateTag } from "next/cache";
// revalidateTag("products");          // products 태그 캐시만 무효화

// fetch가 아닌 DB 조회 캐시: unstable_cache (15) 또는 "use cache" (16)
// Next.js 16 + cacheComponents: true
// export async function getCategories() {
//   "use cache";
//   cacheLife("hours");
//   cacheTag("categories");
//   return db.category.findMany();
// }`,
      },
    ],
    points: [
      "Next.js 14까지는 fetch가 기본적으로 무조건 캐시됐지만, 15부터는 기본적으로 캐시하지 않아요. 예전 블로그 글이나 버전을 업그레이드할 때 이 차이를 꼭 확인하세요.",
      "next: { tags: [...] }로 캐시를 걸어 뒀다면, 데이터를 고치는 Server Action이나 웹훅 코드에서 revalidateTag나 revalidatePath 호출하는 걸 절대 잊지 마세요.",
      "npm run dev 개발 모드에서는 캐시가 실제 서비스와 다르게 동작할 때가 많으니, 캐시 테스트는 npm run build 후 npm run start로 확인하는 게 정확해요.",
    ],
    qa: [
      { q: "Next.js App Router의 여러 캐시 단계는 어떻게 구분되나요?", a: "크게 네 층으로 나뉘어요. 1) 한 번의 화면 렌더링 안에서 같은 fetch 호출을 하나로 합쳐 주는 Request Memoization, 2) 여러 사용자 요청에 걸쳐 fetch 응답을 서버에 저장하는 Data Cache, 3) 정적 페이지의 완성된 HTML/RSC 결과를 저장하는 Full Route Cache, 4) 사용자가 이동한 경로를 브라우저 메모리에 잠깐 보관하는 Router Cache가 있습니다. 서버에 저장된 Data Cache는 시간(revalidate)이나 revalidateTag·revalidatePath로 갱신할 수 있어요." },
    ],
    related: ["SSR·SSG·ISR", "Server Actions", "캐시 무효화"],
  },

  "미들웨어": {
    summary: "Next.js 미들웨어는 사용자의 요청이 실제 페이지나 API에 도착하기 바로 직전에 실행되어, 다른 페이지로 보내거나(리다이렉트), 주소는 그대로 두고 다른 화면을 보여 주거나(리라이트), 요청 헤더·쿠키를 검사하고 수정하는 문지기 코드예요. 참고로 Next.js 16에서는 파일 이름이 middleware.ts에서 proxy.ts(함수명 proxy)로 바뀌었어요.",
    level: "중급",
    tags: ["Next.js", "미들웨어", "인증"],
    updated: "2026-12-10",
    analogy: "건물 1층 로비의 안내 데스크와 같아요. 손님이 몇 층(어떤 페이지)으로 가든 무조건 1층 데스크를 먼저 지나가게 되어 있어요. 직원은 출입증(쿠키)이 없으면 로그인 창구로 돌려보내고(redirect), 외국인이 오면 영어 안내 층으로 슬쩍 연결해 주며(rewrite), 옷에 방문증 스티커(공통 헤더)를 붙여 위층으로 올려보내는 일을 해요.",
    why: "로그인 안 한 사람을 /login으로 보내거나, 브라우저 언어 설정에 따라 /ko나 /en으로 보내는 일을 수십 개 페이지마다 복붙할 수는 없어요. 미들웨어 한 곳에 적어 두면 페이지가 열리기도 전에 입구에서 한 번에 정리할 수 있죠. 다만 사이트의 거의 모든 요청이 여기를 지나가므로, DB 조회처럼 오래 걸리는 작업을 넣으면 사이트 전체가 느려져요.",
    flow: [
      { title: "1. 요청 도착 및 대상 확인", desc: "사용자가 페이지에 접속하면 먼저 matcher 규칙을 보고 미들웨어를 거칠 경로인지 확인해요(이미지나 CSS 같은 정적 파일은 건너뛰어요)." },
      { title: "2. 가벼운 검사", desc: "요청에 담긴 쿠키나 헤더, 접속한 주소를 빠르게 확인해요." },
      { title: "3. 길 안내 결정 (분기)", desc: "권한이 없으면 NextResponse.redirect()로 다른 주소로 보내고, 주소는 유지한 채 다른 폴더를 보여 줄 땐 rewrite(), 그냥 통과시킬 땐 next()를 호출해요." },
      { title: "4. 스티커 붙이기 (헤더·쿠키)", desc: "필요하다면 응답에 요청 ID 헤더나 언어 설정 쿠키를 추가해요." },
      { title: "5. 실제 페이지 실행", desc: "문지기를 통과한 요청만 비로소 page.tsx나 API 라우트로 들어가 화면을 그려요." },
    ],
    flowNote: "미들웨어에서의 로그인 검사는 어디까지나 사용자를 편하게 안내하는 '빠른 1차 문지기'로만 써야 해요! 실제로 중요한 데이터를 읽거나 수정하는 서버 컴포넌트, Server Action, API 안에서는 반드시 세션을 한 번 더 제대로 검증해야 보안 우회 사고를 막을 수 있어요.",
    concepts: [
      { term: "matcher", desc: "미들웨어가 어떤 주소에서만 작동할지 정하는 필터 규칙이에요. 이미지(.png, .jpg)나 _next/static 파일까지 미들웨어가 검사하지 않도록 빼 주는 게 중요해요." },
      { term: "redirect", desc: "브라우저 주소창의 URL 자체를 /login처럼 아예 다른 주소로 바꾸며 이동시키는 거예요." },
      { term: "rewrite", desc: "브라우저 주소창에는 /about이 그대로 떠 있지만, 실제로는 내부적으로 /ko/about 화면을 몰래 꺼내서 보여 주는 거예요." },
      { term: "proxy.ts", desc: "Next.js 16부터 기존 middleware.ts의 역할과 이름이 바뀐 파일명이에요(실행 환경도 Node.js 런타임으로 바뀌었어요)." },
    ],
    code: [
      {
        file: "proxy.ts",
        lang: "TypeScript",
        code: `// Next.js 16: proxy.ts / export function proxy
// Next.js 15 이하: middleware.ts / export function middleware
import { NextResponse, type NextRequest } from "next/server";

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const session = req.cookies.get("session")?.value;

  // 1) 보호 경로: 세션 쿠키가 없으면 로그인으로 (1차 필터)
  if (pathname.startsWith("/admin") && !session) {
    const url = new URL("/login", req.url);
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  // 2) 언어 분기: /ko 또는 /en 접두사가 없으면 rewrite
  if (!/^\\/(ko|en)(\\/|$)/.test(pathname)) {
    const lang = req.headers.get("accept-language")?.startsWith("en") ? "en" : "ko";
    return NextResponse.rewrite(new URL(\`/\${lang}\${pathname}\`, req.url));
  }

  // 3) 공통 헤더
  const res = NextResponse.next();
  res.headers.set("x-request-id", crypto.randomUUID());
  return res;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\\\.(?:png|jpg|svg)$).*)"],
};`,
      },
    ],
    points: [
      "config.matcher 설정에서 정적 이미지, 파비콘, _next 내부 파일들을 제외해야 불필요하게 미들웨어가 여러 번 실행되지 않아요.",
      "모든 요청의 입구이기 때문에 미들웨어 안에서 무거운 DB 조회나 외부 API 호출을 하지 말고, 쿠키가 있는지·토큰 모양이 맞는지 정도만 가볍게 확인하세요.",
      "진짜 보안 권한 검사는 미들웨어만 믿지 말고, DB 데이터를 실제로 꺼내거나 바꾸는 서버 코드 안에서 한 번 더 철저히 검사하세요.",
    ],
    qa: [
      { q: "Next.js 미들웨어로 로그인 인증을 처리할 때 주의할 점은 무엇인가요?", a: "미들웨어는 로그인하지 않은 사용자를 빠르게 로그인 페이지로 돌려보내는 '1차 안내원' 역할로만 사용해야 해요. 실제로 중요한 데이터에 접근하는 서버 컴포넌트나 Server Action, API Route 내부에서 세션을 한 번 더 검증하지 않으면, 미들웨어를 우회하는 공격에 데이터가 그대로 노출될 수 있고, 미들웨어 안에서 DB까지 조회하면 모든 페이지 요청이 느려지기 때문이에요." },
    ],
    related: ["프론트엔드 인증 처리", "라우팅과 레이아웃", "Server Actions"],
  },
};
