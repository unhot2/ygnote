import type { Article } from "../types";

/** React 탭: 상태 관리 · Next.js */
export const REACT_STATE_NEXT_ARTICLES: Record<string, Article> = {
  "로컬 vs 전역 상태": {
    summary: "상태는 \"누가 쓰는가\"에 따라 둘 곳을 정한다. 한 컴포넌트만 쓰면 로컬(useState), 가까운 몇 개가 쓰면 공통 부모로 끌어올리고, 앱 전역(로그인 사용자, 테마)만 Context나 전역 스토어에 둔다. 서버에서 온 데이터는 별도의 서버 상태로 다룬다.",
    level: "중급",
    tags: ["React", "상태 관리", "설계"],
    updated: "2026-12-10",
    analogy: "개인 책상 서랍(로컬), 팀 공용 캐비닛(끌어올린 상태), 회사 공지 게시판(전역), 외부 창고에서 빌려 온 물건(서버 상태)이다. 개인 메모를 회사 게시판에 붙이면 모두가 혼란스럽다.",
    why: "모든 상태를 전역 스토어에 넣으면 어디서 바뀌는지 추적이 어렵고, 관계없는 컴포넌트까지 리렌더된다. 반대로 서버 데이터를 useState+useEffect로 직접 관리하면 캐시, 중복 요청, 동기화를 다 손으로 짜야 한다.",
    flow: [
      { title: "서버 데이터인가?", desc: "예 → TanStack Query 같은 서버 상태 도구." },
      { title: "URL로 표현할 수 있나?", desc: "필터, 탭, 페이지 → 쿼리 스트링." },
      { title: "한 컴포넌트만?", desc: "예 → useState." },
      { title: "가까운 몇 개?", desc: "예 → 공통 부모로 끌어올려 props로." },
      { title: "앱 전역?", desc: "자주 안 바뀌면 Context, 자주 바뀌고 넓게 쓰면 Zustand 등." },
    ],
    flowNote: "상태를 처음엔 가장 가까운 곳에 두고, 공유가 필요해질 때 한 단계씩 올린다(colocation).",
    concepts: [
      { term: "클라이언트 상태", desc: "UI가 소유하는 값(모달 열림, 입력값, 테마)." },
      { term: "서버 상태", desc: "서버가 진실의 원천. 캐시·만료·재요청이 필요." },
      { term: "URL 상태", desc: "공유·새로고침·뒤로 가기에 살아남아야 하는 상태." },
      { term: "colocation", desc: "상태를 쓰는 곳 가까이에 둔다." },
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
      "서버 데이터는 전역 스토어가 아니라 서버 상태 라이브러리로.",
      "새로고침 후에도 유지되어야 하면 URL 또는 저장소에.",
      "전역 상태는 정말 앱 전체가 쓰는 것만. 대부분은 로컬로 충분하다.",
    ],
    qa: [
      { q: "전역 상태 관리 라이브러리는 언제 필요한가요?", a: "여러 화면에 흩어진 컴포넌트가 같은 클라이언트 상태를 자주 읽고 바꿀 때 필요합니다. 서버 데이터는 TanStack Query 같은 서버 상태 도구로, 공유 범위가 좁으면 상태 끌어올리기로, 자주 안 바뀌는 값은 Context로 충분한 경우가 많습니다." },
    ],
    related: ["Context", "Zustand", "TanStack Query"],
  },

  Context: {
    summary: "Context는 props를 여러 단계 거치지 않고 트리 아래 어디서든 값을 읽게 해 주는 React 내장 기능이다. 테마, 로그인 사용자, 언어처럼 자주 바뀌지 않는 값에 적합하며, 값이 바뀌면 그 Context를 읽는 모든 컴포넌트가 리렌더된다.",
    level: "중급",
    tags: ["React", "상태 관리", "Context"],
    updated: "2026-12-10",
    analogy: "건물 전체 방송 시스템이다. 층마다 사람을 거쳐 말을 전달하지 않고, 방송(Provider)하면 스피커가 있는 방(useContext)은 모두 듣는다. 다만 방송할 때마다 모든 스피커가 울린다.",
    why: "5단계 아래 컴포넌트에 사용자 정보를 주려고 중간 컴포넌트들이 쓰지도 않는 props를 계속 전달하는 prop drilling을 없앤다. 하지만 자주 바뀌는 큰 객체를 넣으면 성능 문제가 생기므로 쓰임새를 구분해야 한다.",
    flow: [
      { title: "생성", desc: "const ThemeContext = createContext<Theme>(\"light\")" },
      { title: "제공", desc: "<ThemeContext value={theme}>…</ThemeContext> (React 19)." },
      { title: "소비", desc: "useContext(ThemeContext) 또는 use(ThemeContext)." },
      { title: "변경", desc: "Provider의 value가 바뀌면(Object.is) 모든 소비자 리렌더." },
    ],
    flowNote: "React 19부터 <Context.Provider> 대신 <Context>를 바로 Provider로 쓸 수 있다.",
    concepts: [
      { term: "prop drilling", desc: "중간 컴포넌트가 쓰지도 않는 props를 계속 전달하는 것." },
      { term: "value 안정화", desc: "객체 value는 useMemo로 감싸 불필요한 리렌더 방지." },
      { term: "Context 분리", desc: "값과 setter, 자주/가끔 바뀌는 값을 다른 Context로." },
      { term: "커스텀 훅 래핑", desc: "useAuth()로 감싸 Provider 누락 시 에러를 낸다." },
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
      "Context는 상태 관리 도구가 아니라 \"전달\" 도구다. 상태는 useState/useReducer가 가진다.",
      "자주 바뀌는 값(마우스 위치, 입력값)은 Context에 넣지 않는다.",
      "선택적 구독이 필요하면 Zustand처럼 selector를 지원하는 스토어를 쓴다.",
    ],
    qa: [
      { q: "Context API의 단점은?", a: "Provider의 value가 바뀌면 그 Context를 사용하는 모든 컴포넌트가 리렌더되며, 일부 값만 구독하는 selector 기능이 없습니다. 자주 바뀌는 값을 넣으면 성능이 나빠지므로 Context를 나누거나 value를 메모이제이션하고, 필요하면 외부 상태 라이브러리를 씁니다." },
    ],
    related: ["로컬 vs 전역 상태", "Zustand", "리렌더가 일어나는 경우"],
  },

  Zustand: {
    summary: "Zustand는 훅 하나로 전역 스토어를 만드는 작은 상태 관리 라이브러리다. Provider 없이 어디서든 useStore(selector)로 필요한 값만 구독하므로, 그 값이 바뀔 때만 해당 컴포넌트가 리렌더된다.",
    level: "중급",
    tags: ["React", "상태 관리", "Zustand"],
    updated: "2026-12-10",
    analogy: "회사 공용 화이트보드다. 누구나 가서 필요한 칸만 쳐다보면(selector) 되고, 다른 칸이 바뀌어도 내 칸이 그대로면 신경 쓰지 않는다. 화이트보드를 설치하는 데 별도 절차(Provider)도 없다.",
    why: "Redux는 보일러플레이트가 많고, Context는 부분 구독이 안 된다. Zustand는 코드 몇 줄로 전역 상태를 만들고 selector로 렌더를 최소화해, 중소 규모 앱의 클라이언트 전역 상태에 가장 많이 쓰인다.",
    flow: [
      { title: "스토어 생성", desc: "create((set, get) => ({ 상태, 액션 }))" },
      { title: "구독", desc: "const count = useStore(s => s.count)" },
      { title: "액션 호출", desc: "useStore(s => s.inc)() → set으로 새 상태." },
      { title: "비교", desc: "각 구독자의 selector 결과를 이전과 Object.is로 비교." },
      { title: "선택적 리렌더", desc: "결과가 바뀐 컴포넌트만 리렌더." },
    ],
    flowNote: "selector가 매번 새 객체를 반환하면 항상 다르다고 판단한다. 여러 값을 한꺼번에 꺼낼 때는 useShallow로 감싼다.",
    concepts: [
      { term: "selector", desc: "스토어에서 필요한 부분만 고르는 함수." },
      { term: "useShallow", desc: "객체·배열 selector 결과를 얕게 비교." },
      { term: "persist 미들웨어", desc: "localStorage 등에 자동 저장·복원." },
      { term: "devtools 미들웨어", desc: "Redux DevTools로 상태 변화 추적." },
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
      "스토어 전체를 꺼내지 말고(useCart()) selector로 필요한 값만.",
      "서버 데이터는 넣지 말고 TanStack Query에 맡긴다.",
      "Next.js SSR에서는 요청 간 상태가 섞이지 않게 스토어를 요청마다 만드는 패턴을 쓴다.",
    ],
    qa: [
      { q: "Zustand와 Redux Toolkit 중 무엇을 고르나요?", a: "작은~중간 규모이고 보일러플레이트를 줄이고 싶으면 Zustand, 큰 팀에서 엄격한 패턴, 강력한 DevTools 시간 여행, RTK Query 같은 통합 도구가 필요하면 Redux Toolkit을 고릅니다." },
    ],
    related: ["Redux Toolkit", "Context", "로컬 vs 전역 상태"],
  },

  "Redux Toolkit": {
    summary: "Redux Toolkit(RTK)은 Redux의 공식 권장 방식으로, createSlice로 상태·리듀서·액션을 한 번에 만들고 Immer 덕분에 \"직접 수정하는 것처럼\" 불변 업데이트를 작성한다. 모든 변경이 액션으로 기록돼 추적과 디버깅이 쉽다.",
    level: "중급",
    tags: ["React", "상태 관리", "Redux"],
    updated: "2026-12-10",
    analogy: "은행 거래 장부다. 잔액(state)을 직접 고치지 않고 \"입금 1만 원\" 같은 거래 전표(action)를 제출하면 정해진 규칙(reducer)대로만 반영된다. 모든 전표가 남아 있어 언제 왜 바뀌었는지 되짚어 볼 수 있다.",
    why: "여러 팀이 큰 앱의 공용 상태를 건드리면 \"이 값을 누가 바꿨지?\"가 가장 큰 문제다. Redux는 변경 경로를 액션 하나로 통일해 예측 가능하게 만든다. 예전 Redux의 장황한 코드는 RTK가 대부분 없앴다.",
    flow: [
      { title: "slice 정의", desc: "createSlice({ name, initialState, reducers })" },
      { title: "store 구성", desc: "configureStore({ reducer: { cart: cartSlice.reducer } })" },
      { title: "Provider", desc: "<Provider store={store}>로 앱 감싸기." },
      { title: "dispatch", desc: "dispatch(addItem(id)) → 리듀서 실행 → 새 상태." },
      { title: "구독", desc: "useSelector(s => s.cart.items)로 필요한 값만." },
    ],
    flowNote: "서버 데이터는 RTK Query(createApi)를 쓰면 캐시·로딩·무효화를 자동으로 관리한다.",
    concepts: [
      { term: "action", desc: "{ type, payload }. 무슨 일이 일어났는지 기술." },
      { term: "reducer", desc: "(state, action) => 새 state. 순수 함수." },
      { term: "Immer", desc: "draft를 수정하는 코드로 불변 업데이트를 생성." },
      { term: "createAsyncThunk", desc: "비동기 작업의 pending/fulfilled/rejected 액션 자동 생성." },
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
      "새 프로젝트에서 Redux를 쓴다면 반드시 RTK로(legacy createStore는 비권장).",
      "리듀서 안에서만 Immer식 수정이 가능하다. 컴포넌트에서 state를 직접 고치면 안 된다.",
      "useSelector가 새 배열을 반환하면 매번 리렌더된다. createSelector로 메모이제이션한다.",
    ],
    qa: [
      { q: "Redux의 단방향 데이터 흐름을 설명해 주세요.", a: "뷰에서 액션을 dispatch하면 스토어가 리듀서를 실행해 이전 상태와 액션으로 새 상태를 만들고, 구독 중인 뷰가 새 상태로 다시 렌더됩니다. 상태 변경은 오직 액션과 리듀서를 통해서만 일어나 추적이 쉽습니다." },
    ],
    related: ["Zustand", "로컬 vs 전역 상태", "TanStack Query"],
  },

  "TanStack Query": {
    summary: "TanStack Query는 서버 데이터를 가져오고 캐시하고 최신으로 유지하는 서버 상태 라이브러리다. queryKey로 캐시를 구분하고, 같은 키 요청 중복 제거, 백그라운드 재요청, 로딩·에러 상태를 자동으로 관리한다.",
    level: "중급",
    tags: ["React", "서버 상태", "TanStack Query"],
    updated: "2026-12-10",
    analogy: "똑똑한 도서관 사서다. 같은 책(queryKey)을 여러 사람이 동시에 요청해도 서고에는 한 번만 가고, 받아 온 책은 잠시 데스크에 두고(캐시) 바로 빌려준다. 시간이 지나면(staleTime) 최신판이 있는지 몰래 확인해 바꿔 놓는다.",
    why: "useEffect + useState로 데이터를 받으면 로딩·에러 state, 경쟁 상태, 캐시, 화면 복귀 시 재요청, 중복 요청 제거를 모두 직접 만들어야 한다. TanStack Query는 이 반복을 없애고 \"서버가 진실의 원천\"이라는 모델을 제대로 구현한다.",
    flow: [
      { title: "useQuery", desc: "queryKey와 queryFn을 넘긴다." },
      { title: "캐시 확인", desc: "같은 키가 있으면 즉시 반환, 없으면 요청(중복 요청은 하나로)." },
      { title: "fresh/stale", desc: "staleTime 동안은 fresh(재요청 안 함), 이후 stale." },
      { title: "백그라운드 갱신", desc: "stale 데이터는 보여 주면서 창 포커스·재마운트 시 재요청." },
      { title: "가비지 컬렉션", desc: "아무도 안 쓰는 캐시는 gcTime(기본 5분) 후 삭제." },
    ],
    flowNote: "staleTime 기본값은 0이라 화면에 다시 들어올 때마다 재요청한다. 자주 안 바뀌는 데이터는 staleTime을 늘린다.",
    concepts: [
      { term: "queryKey", desc: "[\"posts\", { page }]처럼 캐시를 식별하는 배열." },
      { term: "staleTime", desc: "데이터를 신선하다고 보는 시간." },
      { term: "gcTime", desc: "미사용 캐시를 메모리에 남겨 두는 시간." },
      { term: "useMutation", desc: "생성·수정·삭제 요청과 후속 캐시 처리." },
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
      "queryFn이 쓰는 모든 변수는 queryKey에 넣는다(그래야 캐시가 구분된다).",
      "키는 팩토리 객체로 모아 관리하면 무효화할 때 실수가 줄어든다.",
      "isPending(첫 로딩)과 isFetching(백그라운드 갱신)을 구분해서 UI를 만든다.",
    ],
    qa: [
      { q: "TanStack Query의 staleTime과 gcTime의 차이는?", a: "staleTime은 데이터를 신선하다고 보고 재요청하지 않는 기간이고, gcTime은 그 쿼리를 쓰는 컴포넌트가 모두 사라진 뒤 캐시를 메모리에 유지하는 기간입니다. stale이어도 캐시는 남아 즉시 보여 주고 백그라운드에서 갱신합니다." },
    ],
    related: ["캐시 무효화", "낙관적 업데이트", "로컬 vs 전역 상태"],
  },

  "캐시 무효화": {
    summary: "캐시 무효화는 데이터를 바꾼 뒤 관련 캐시를 \"오래됨\"으로 표시해 다시 불러오게 하는 것이다. TanStack Query에서는 mutation 성공 후 invalidateQueries로 queryKey 접두사가 같은 캐시를 한 번에 갱신한다.",
    level: "중급",
    tags: ["TanStack Query", "캐시"],
    updated: "2026-12-10",
    analogy: "편의점 진열대에 \"재고 확인 필요\" 스티커를 붙이는 것이다. 지금 손님이 보는 상품(화면에 있는 쿼리)은 즉시 다시 확인하고, 아무도 안 보는 진열대는 다음에 손님이 올 때 확인한다.",
    why: "글을 수정했는데 목록에는 옛 제목이 남아 있는 버그는 캐시를 갱신하지 않아서 생긴다. 어떤 키를 무효화할지 체계가 없으면 \"모든 캐시 비우기\" 같은 과한 처방으로 성능을 잃는다.",
    flow: [
      { title: "변경 요청", desc: "useMutation으로 POST/PUT/DELETE." },
      { title: "성공", desc: "onSuccess(또는 onSettled)에서 무효화 실행." },
      { title: "접두사 매칭", desc: "invalidateQueries({ queryKey: [\"posts\"] }) → posts로 시작하는 모든 쿼리." },
      { title: "활성 쿼리 재요청", desc: "화면에 있는 쿼리는 즉시 refetch." },
      { title: "비활성 쿼리", desc: "stale 표시만, 다음에 사용될 때 refetch." },
    ],
    flowNote: "응답에 갱신된 데이터가 오면 setQueryData로 캐시를 바로 써 넣어 재요청을 생략할 수도 있다.",
    concepts: [
      { term: "invalidateQueries", desc: "stale 표시 + 활성 쿼리 재요청." },
      { term: "setQueryData", desc: "서버 응답으로 캐시를 직접 갱신." },
      { term: "키 계층 설계", desc: "[\"posts\"] ⊃ [\"posts\",\"list\"] ⊃ [\"posts\",\"list\",1]." },
      { term: "exact", desc: "접두사가 아니라 정확히 같은 키만 무효화." },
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
      "queryKey를 계층적으로 설계해야 범위를 골라 무효화할 수 있다.",
      "onSuccess에서 invalidate Promise를 return하면 재요청이 끝날 때까지 mutation이 pending이다.",
      "Next.js 서버 쪽 캐시는 revalidatePath/revalidateTag로 따로 무효화한다.",
    ],
    qa: [
      { q: "데이터를 수정한 뒤 목록을 최신으로 유지하는 방법은?", a: "mutation 성공 후 관련 queryKey를 invalidateQueries로 무효화해 다시 불러오게 하거나, 서버 응답 데이터로 setQueryData를 호출해 캐시를 직접 갱신합니다. 즉각 반영이 필요하면 낙관적 업데이트를 함께 사용합니다." },
    ],
    related: ["TanStack Query", "낙관적 업데이트", "fetch 캐싱"],
  },

  "낙관적 업데이트": {
    summary: "낙관적 업데이트는 서버 응답 전에 성공을 가정하고 캐시를 먼저 바꿔 화면을 즉시 반영한 뒤, 실패하면 이전 값으로 되돌리는 패턴이다. TanStack Query에서는 onMutate에서 스냅숏 저장 → 캐시 수정, onError에서 롤백, onSettled에서 무효화한다.",
    level: "심화",
    tags: ["TanStack Query", "UX"],
    updated: "2026-12-10",
    analogy: "식당에서 \"아메리카노 주세요\" 하자마자 직원이 진동벨부터 주는 것이다. 주방에서 원두가 떨어졌다고 하면(실패) 사과하고 주문을 되돌린다. 대부분은 성공하니까 기다리는 시간을 없앤다.",
    why: "좋아요, 체크박스 토글처럼 거의 항상 성공하는 작업에 로딩 스피너를 보여 주면 앱이 느리게 느껴진다. 롤백까지 정확히 구현하지 않으면 실패했는데 화면은 성공한 것처럼 남는 데이터 불일치가 생긴다.",
    flow: [
      { title: "onMutate", desc: "진행 중 재요청 취소(cancelQueries) → 현재 캐시 스냅숏 저장." },
      { title: "캐시 수정", desc: "setQueryData로 성공을 가정한 값 반영 → 화면 즉시 변경." },
      { title: "요청", desc: "mutationFn 실행." },
      { title: "onError", desc: "실패 시 스냅숏으로 캐시 복원 + 에러 안내." },
      { title: "onSettled", desc: "성공·실패 무관하게 invalidate로 서버와 최종 동기화." },
    ],
    flowNote: "캐시를 건드리지 않고 화면용 변수만 바꾸는 더 단순한 방법도 있다: mutation.variables와 isPending으로 임시 항목을 렌더한다(useOptimistic과 비슷).",
    concepts: [
      { term: "스냅숏", desc: "롤백을 위해 저장한 이전 캐시 값." },
      { term: "cancelQueries", desc: "진행 중 refetch가 낙관적 값을 덮어쓰지 않게 취소." },
      { term: "context", desc: "onMutate 반환값. onError/onSettled로 전달된다." },
      { term: "useOptimistic", desc: "React 19 내장 대안(Actions와 함께)." },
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
      "실패 확률이 낮고 되돌려도 혼란이 적은 작업에만 쓴다(결제·삭제 확정은 제외).",
      "cancelQueries를 빼먹으면 진행 중이던 refetch가 낙관적 값을 덮어쓴다.",
      "onSettled에서 항상 무효화해 서버 진실과 최종적으로 맞춘다.",
    ],
    qa: [
      { q: "낙관적 업데이트 구현 시 주의할 점은?", a: "진행 중인 쿼리를 취소해 낙관적 값이 덮어쓰이지 않게 하고, 이전 캐시를 스냅숏으로 저장해 실패 시 정확히 롤백해야 합니다. 완료 후에는 성공·실패와 무관하게 캐시를 무효화해 서버 상태와 동기화합니다." },
    ],
    related: ["useOptimistic", "캐시 무효화", "TanStack Query"],
  },

  "라우팅과 레이아웃": {
    summary: "Next.js App Router는 app 폴더 구조가 곧 URL이다. 폴더가 경로 세그먼트, page.tsx가 그 경로의 화면, layout.tsx가 하위 페이지를 감싸는 공통 틀이며, 페이지를 이동해도 레이아웃은 다시 마운트되지 않아 상태가 유지된다.",
    level: "중급",
    tags: ["Next.js", "App Router", "라우팅"],
    updated: "2026-12-10",
    analogy: "아파트 건물 구조다. 층(폴더)마다 공용 복도(layout)가 있고, 호수(page)만 바뀐다. 503호에서 505호로 가도 5층 복도는 그대로라 복도에 둔 화분(상태)도 그대로다.",
    why: "라우터 설정 파일 없이 폴더만 만들면 경로가 생기고, 레이아웃·로딩·에러 UI를 파일 규칙으로 선언할 수 있다. 레이아웃이 유지되므로 사이드바 스크롤 위치나 입력값이 페이지 이동에도 남는다.",
    flow: [
      { title: "폴더 = 세그먼트", desc: "app/dev/notes/page.tsx → /dev/notes" },
      { title: "layout.tsx", desc: "children을 받아 하위 모든 페이지를 감싼다(중첩 가능)." },
      { title: "특수 파일", desc: "loading.tsx(Suspense), error.tsx(에러 바운더리), not-found.tsx." },
      { title: "이동", desc: "<Link>는 뷰포트에 보이면 프리페치, 클릭 시 클라이언트 전환." },
      { title: "부분 렌더", desc: "바뀐 세그먼트만 새로 렌더, 공유 레이아웃은 유지." },
    ],
    flowNote: "(group) 괄호 폴더는 URL에 나타나지 않고 레이아웃만 나눌 때, _private 폴더는 라우트에서 제외할 때 쓴다.",
    concepts: [
      { term: "page.tsx", desc: "해당 경로를 공개 라우트로 만드는 파일." },
      { term: "layout.tsx", desc: "유지되는 공통 UI. 루트 레이아웃은 html·body 필수." },
      { term: "template.tsx", desc: "레이아웃과 비슷하지만 이동마다 새로 마운트." },
      { term: "Route Group", desc: "(marketing)/(app)처럼 URL 영향 없이 그룹화." },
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
      "레이아웃은 이동 시 다시 렌더되지 않는다. 경로에 따라 바뀌어야 하는 값은 usePathname을 쓰는 클라이언트 컴포넌트로.",
      "loading.tsx와 error.tsx를 세그먼트마다 두면 영역별 로딩·에러 처리가 된다.",
      "metadata 또는 generateMetadata로 페이지별 title·OG 태그를 설정한다.",
    ],
    qa: [
      { q: "Next.js App Router에서 layout과 template의 차이는?", a: "layout은 하위 페이지를 이동해도 다시 마운트되지 않아 상태와 DOM이 유지되고, template은 이동할 때마다 새 인스턴스로 마운트되어 상태가 초기화되고 effect가 다시 실행됩니다." },
    ],
    related: ["동적 세그먼트", "Server vs Client Component", "라우팅(React Router)"],
  },

  "동적 세그먼트": {
    summary: "동적 세그먼트는 [id]처럼 대괄호 폴더로 URL의 가변 부분을 받는 방법이다. Next.js 15부터 params는 Promise라 await로 꺼내며, generateStaticParams로 빌드 시 미리 만들 경로 목록을 지정할 수 있다.",
    level: "중급",
    tags: ["Next.js", "App Router", "라우팅"],
    updated: "2026-12-10",
    analogy: "호텔 객실 번호판이 비어 있는 틀이다. [room] 틀 하나로 101호, 202호 모든 방 안내문을 만들되, 번호만 바꿔 끼운다. 인기 객실 안내문은 미리 인쇄해 두는 것이 generateStaticParams다.",
    why: "글 상세, 상품 상세, 사용자 프로필처럼 같은 화면에 데이터만 다른 페이지가 대부분이다. 동적 세그먼트로 한 파일에 정의하고, 정적 생성 여부를 정해 성능과 SEO를 함께 잡는다.",
    flow: [
      { title: "폴더 생성", desc: "app/posts/[id]/page.tsx" },
      { title: "params 받기", desc: "const { id } = await params" },
      { title: "정적 경로 지정", desc: "generateStaticParams()가 [{ id: \"1\" }, …] 반환." },
      { title: "빌드", desc: "지정된 경로는 HTML로 미리 생성." },
      { title: "그 외 경로", desc: "dynamicParams=true면 요청 시 생성 후 캐시, false면 404." },
    ],
    flowNote: "이 블로그의 /dev/[tab]/[...topic]처럼 [...slug]는 여러 단계를 배열로 받는다(catch-all). [[...slug]]는 비어 있는 경로도 허용한다.",
    concepts: [
      { term: "[id]", desc: "한 세그먼트를 받는다." },
      { term: "[...slug]", desc: "여러 세그먼트를 배열로(catch-all)." },
      { term: "[[...slug]]", desc: "세그먼트가 없어도 매칭(optional catch-all)." },
      { term: "notFound()", desc: "데이터가 없으면 404 페이지로." },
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
      "Next.js 15부터 params·searchParams는 Promise다. await를 빼먹으면 타입 에러가 난다.",
      "인기 경로만 generateStaticParams로 미리 만들고 나머지는 요청 시 생성한다.",
      "같은 요청 안에서 generateMetadata와 page가 같은 fetch를 해도 자동으로 중복 제거된다.",
    ],
    qa: [
      { q: "generateStaticParams의 역할은?", a: "동적 세그먼트 라우트에서 빌드 시점에 정적으로 생성할 params 목록을 반환합니다. 반환된 경로는 미리 HTML로 만들어져 빠르게 제공되고, 목록에 없는 경로는 dynamicParams 설정에 따라 요청 시 생성하거나 404를 반환합니다." },
    ],
    related: ["라우팅과 레이아웃", "SSR·SSG·ISR", "fetch 캐싱"],
  },

  "Server vs Client Component": {
    summary: "App Router의 컴포넌트는 기본이 서버 컴포넌트로, 서버에서만 실행되어 DB 접근이 가능하고 JS 번들에 포함되지 않는다. useState·이벤트 핸들러·브라우저 API가 필요한 부분만 파일 맨 위에 \"use client\"를 붙여 클라이언트 컴포넌트로 만든다.",
    level: "중급",
    tags: ["Next.js", "RSC", "아키텍처"],
    updated: "2026-12-10",
    analogy: "서버 컴포넌트는 공장에서 완성해 배송하는 가구, 클라이언트 컴포넌트는 고객 집에서 조립해야 하는 움직이는 부품(서랍, 바퀴)이다. 대부분은 완성품으로 보내고, 움직여야 하는 부분만 조립 키트(JS)로 보낸다.",
    why: "모든 컴포넌트를 클라이언트에서 실행하면 마크다운 파서, 날짜 라이브러리 같은 코드까지 사용자에게 내려가 번들이 커진다. 서버 컴포넌트는 데이터 요청을 서버에서 끝내고 결과 UI만 보내 번들과 워터폴을 줄인다.",
    flow: [
      { title: "요청", desc: "서버가 서버 컴포넌트 트리를 실행(async/await 가능)." },
      { title: "RSC Payload", desc: "결과를 직렬화된 트리로 만든다. 클라이언트 컴포넌트 자리엔 참조와 props만." },
      { title: "HTML", desc: "첫 요청이면 RSC Payload + 클라이언트 컴포넌트로 HTML 생성." },
      { title: "하이드레이션", desc: "브라우저는 클라이언트 컴포넌트 JS만 받아 상호작용 연결." },
      { title: "이동", desc: "이후 페이지 이동은 RSC Payload만 받아 트리 병합." },
    ],
    flowNote: "\"use client\"는 경계다. 그 파일이 import하는 모든 것이 클라이언트 번들에 들어가므로, 경계는 트리의 잎(버튼, 입력) 쪽으로 최대한 내린다.",
    concepts: [
      { term: "서버 컴포넌트", desc: "async 가능, DB·비밀키 접근, 훅·이벤트 불가." },
      { term: "\"use client\"", desc: "이 파일부터 클라이언트 번들. 훅·이벤트 사용 가능." },
      { term: "직렬화 가능한 props", desc: "서버 → 클라이언트로는 함수·클래스 인스턴스를 넘길 수 없다(Server Action 제외)." },
      { term: "server-only", desc: "실수로 클라이언트에서 import하면 빌드 에러가 나게 하는 패키지." },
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
      "기본은 서버, 상호작용이 필요한 잎만 \"use client\".",
      "클라이언트 컴포넌트가 서버 컴포넌트를 import할 수는 없다. children/props로 넘긴다.",
      "비밀키·DB 코드는 server-only로 보호한다.",
    ],
    qa: [
      { q: "서버 컴포넌트의 장점은?", a: "서버에서만 실행되어 해당 코드가 JS 번들에 포함되지 않으므로 번들 크기가 줄고, DB나 내부 API에 직접 접근해 데이터 요청 워터폴을 줄이며, 비밀 정보를 클라이언트에 노출하지 않습니다. 대신 state, effect, 이벤트 핸들러는 사용할 수 없습니다." },
    ],
    related: ["SSR·SSG·ISR", "Server Actions", "하이드레이션 불일치"],
  },

  "SSR·SSG·ISR": {
    summary: "SSG는 빌드 때 HTML을 미리 만들고, SSR은 요청마다 서버에서 만들고, ISR은 미리 만든 HTML을 일정 주기나 요청에 따라 백그라운드에서 다시 만든다. CSR은 빈 HTML에 브라우저 JS가 화면을 그린다. 데이터가 얼마나 자주 바뀌고 사용자마다 다른지로 고른다.",
    level: "중급",
    tags: ["Next.js", "렌더링 전략", "SEO"],
    updated: "2026-12-10",
    analogy: "SSG는 미리 인쇄해 둔 전단지, SSR은 손님이 올 때마다 그 자리에서 쓰는 맞춤 편지, ISR은 전단지를 걸어 두되 하루에 한 번 새로 인쇄해 교체하는 것, CSR은 빈 종이와 펜을 주고 손님이 직접 쓰게 하는 것이다.",
    why: "모든 페이지를 SSR로 하면 서버 비용과 응답 시간이 늘고, 모두 SSG로 하면 데이터가 바뀔 때마다 재배포해야 한다. 페이지 성격에 맞춰 섞어 써야 빠르고 저렴하면서 최신 상태를 유지한다.",
    flow: [
      { title: "모두에게 같고 거의 안 바뀜", desc: "SSG (소개, 문서, 블로그 글)." },
      { title: "모두에게 같고 가끔 바뀜", desc: "ISR (상품 목록, 뉴스) — revalidate 주기 또는 태그 무효화." },
      { title: "사용자마다 다르거나 실시간", desc: "SSR (마이페이지, 검색 결과)." },
      { title: "로그인 후 대시보드 상호작용", desc: "CSR 부분 + 서버 상태 라이브러리." },
    ],
    flowNote: "App Router에서는 페이지 단위가 아니라 fetch·cookies() 사용 여부로 정적/동적이 결정된다. cookies(), headers(), searchParams를 쓰면 동적 렌더가 된다.",
    concepts: [
      { term: "TTFB", desc: "첫 바이트까지 시간. SSG/ISR이 가장 빠르다." },
      { term: "revalidate", desc: "export const revalidate = 3600 → 최대 1시간마다 재생성." },
      { term: "온디맨드 재검증", desc: "revalidatePath/revalidateTag로 데이터 변경 즉시 갱신." },
      { term: "PPR", desc: "정적 껍데기 + 동적 구멍을 스트리밍으로 채우는 부분 사전 렌더링." },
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
      "기본값은 가능한 한 정적으로, 꼭 필요한 부분만 동적으로.",
      "빌드 출력의 ○(Static), ●(SSG), ƒ(Dynamic) 표시로 각 라우트가 어떻게 렌더되는지 확인한다.",
      "SEO가 중요한 공개 페이지는 SSG/ISR/SSR, 로그인 뒤 화면은 CSR도 충분하다.",
    ],
    qa: [
      { q: "SSR과 SSG, ISR의 차이는?", a: "SSG는 빌드 시점에 HTML을 생성해 CDN에서 제공하고, SSR은 요청마다 서버에서 HTML을 생성하며, ISR은 정적으로 생성한 페이지를 지정한 주기나 온디맨드 요청에 따라 백그라운드에서 재생성합니다. 데이터 변경 빈도와 사용자별 차이 여부에 따라 선택합니다." },
    ],
    related: ["fetch 캐싱", "스트리밍", "동적 세그먼트"],
  },

  "스트리밍": {
    summary: "스트리밍은 서버가 페이지 전체가 준비될 때까지 기다리지 않고, 준비된 부분 HTML부터 먼저 보내고 느린 부분은 Suspense 경계 단위로 나중에 이어서 보내는 방식이다. loading.tsx와 <Suspense>가 경계가 된다.",
    level: "심화",
    tags: ["Next.js", "Suspense", "성능"],
    updated: "2026-12-10",
    analogy: "코스 요리다. 메인 스테이크(느린 데이터)가 구워질 때까지 손님을 굶기지 않고, 준비된 빵과 수프(헤더, 본문)를 먼저 내고 스테이크는 나오는 대로 가져온다.",
    why: "SSR은 가장 느린 API 하나 때문에 페이지 전체 응답이 늦어진다. 스트리밍은 TTFB와 첫 화면 표시를 빠르게 하고, 느린 위젯은 스켈레톤으로 보여 주다가 준비되면 끼워 넣는다.",
    flow: [
      { title: "요청", desc: "서버가 렌더를 시작한다." },
      { title: "껍데기 전송", desc: "Suspense 밖(레이아웃, 헤더)과 fallback HTML을 먼저 flush." },
      { title: "화면 표시", desc: "브라우저는 받은 만큼 바로 그린다." },
      { title: "청크 추가 전송", desc: "느린 컴포넌트가 끝나면 같은 연결로 HTML 조각 + 교체 스크립트 전송." },
      { title: "선택적 하이드레이션", desc: "도착한 부분부터, 사용자가 상호작용하는 부분을 우선 하이드레이션." },
    ],
    flowNote: "같은 Suspense 경계 안의 컴포넌트는 함께 기다린다. 독립적으로 보여도 되는 영역은 경계를 나눈다.",
    concepts: [
      { term: "loading.tsx", desc: "해당 세그먼트의 page를 자동으로 Suspense로 감싼다." },
      { term: "HTTP 청크 전송", desc: "Transfer-Encoding: chunked로 응답을 나눠 보냄." },
      { term: "선택적 하이드레이션", desc: "사용자가 클릭한 영역부터 하이드레이션 우선 처리." },
      { term: "병렬 요청", desc: "await를 순서대로 쓰면 워터폴, Promise.all이나 Suspense 분리로 병렬화." },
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
      "느린 데이터는 별도 async 컴포넌트로 분리하고 Suspense로 감싼다.",
      "fallback은 실제 레이아웃과 같은 크기의 스켈레톤으로 만들어 레이아웃 이동(CLS)을 막는다.",
      "스트리밍 중에는 상태 코드·헤더를 바꿀 수 없으므로 리다이렉트·404 판단은 Suspense 밖에서 한다.",
    ],
    qa: [
      { q: "스트리밍 SSR의 장점은?", a: "가장 느린 데이터를 기다리지 않고 준비된 HTML부터 보내므로 TTFB와 FCP가 빨라지고, 느린 영역은 fallback을 보여 주다가 준비되면 채워 넣습니다. 선택적 하이드레이션으로 사용자가 상호작용하는 부분부터 먼저 동작하게 됩니다." },
    ],
    related: ["Suspense", "SSR·SSG·ISR", "use()"],
  },

  "Server Actions": {
    summary: "Server Actions는 \"use server\"로 표시한 비동기 함수로, 클라이언트에서 호출하면 Next.js가 자동으로 POST 요청을 만들어 서버에서 실행한다. API 라우트 없이 폼 제출과 데이터 변경을 처리하고, 이후 revalidatePath·redirect로 화면을 갱신한다.",
    level: "중급",
    tags: ["Next.js", "Server Actions", "폼"],
    updated: "2026-12-10",
    analogy: "식당 테이블의 호출 벨이다. 손님(클라이언트)은 주방 위치나 주문 시스템(API 경로, fetch)을 몰라도 벨(함수 호출)만 누르면 주방(서버)에서 요리가 진행된다. 단, 벨은 누구나 누를 수 있으니 주방이 주문자를 확인해야 한다.",
    why: "데이터를 바꾸려면 API 라우트 작성, fetch 호출, 로딩·에러 처리, 캐시 갱신을 따로 해야 했다. Server Actions는 함수 하나로 이 과정을 묶고, JS가 로드되기 전에도 form이 동작하는 점진적 향상까지 제공한다.",
    flow: [
      { title: "정의", desc: "\"use server\" 파일의 async 함수(FormData 또는 인자 받음)." },
      { title: "연결", desc: "<form action={createPost}> 또는 useActionState." },
      { title: "호출", desc: "제출 시 Next.js가 액션 ID로 POST 요청 생성." },
      { title: "서버 실행", desc: "인증·검증 → DB 변경." },
      { title: "갱신", desc: "revalidatePath/Tag로 캐시 무효화, redirect로 이동 → 새 RSC Payload 반환." },
    ],
    flowNote: "Server Action은 사실상 공개 POST 엔드포인트다. 함수 안에서 반드시 인증·권한·입력 검증을 한다.",
    concepts: [
      { term: "\"use server\"", desc: "파일 또는 함수 맨 위. 서버 전용 함수로 표시." },
      { term: "FormData", desc: "form 제출 시 자동으로 전달되는 입력값." },
      { term: "revalidatePath", desc: "해당 경로의 캐시를 무효화해 최신 데이터로 다시 렌더." },
      { term: "bind", desc: "createPost.bind(null, id)로 추가 인자 전달." },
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
      "인증·권한·입력 검증을 액션 안에서 매번 한다(페이지에서 버튼을 숨긴 것과 무관).",
      "반환값은 직렬화 가능해야 한다. 에러는 throw보다 상태 객체로 돌려주면 다루기 쉽다.",
      "조회는 서버 컴포넌트에서, 변경은 Server Action으로 나누는 것이 기본 구조다.",
    ],
    qa: [
      { q: "Server Actions 사용 시 보안상 주의할 점은?", a: "Server Action은 외부에서 직접 호출 가능한 POST 엔드포인트와 같으므로 함수 내부에서 세션 인증, 권한 확인, 입력값 검증을 반드시 해야 합니다. 클라이언트에서 버튼을 숨기는 것은 보안이 아니며, 반환값에 민감 정보를 담지 않도록 주의합니다." },
    ],
    related: ["Actions", "fetch 캐싱", "Server vs Client Component"],
  },

  "fetch 캐싱": {
    summary: "Next.js는 서버에서 쓰는 fetch에 캐시·재검증 옵션을 붙여 데이터 캐시를 관리한다. Next.js 15부터 fetch는 기본적으로 캐시되지 않으며, cache: \"force-cache\"나 next.revalidate, next.tags로 명시해야 캐시된다. Next.js 16은 \"use cache\" 지시어 기반 Cache Components를 도입했다.",
    level: "심화",
    tags: ["Next.js", "캐시", "성능"],
    updated: "2026-12-10",
    analogy: "회사 자료실이다. 매번 외부 기관에 전화(API 요청)하지 않고, \"이 자료는 1시간 동안 자료실 사본을 써라\"(revalidate), \"이 자료는 '상품' 라벨을 붙여 두고 상품이 바뀌면 그 라벨 자료만 폐기해라\"(tags)라고 규칙을 정한다.",
    why: "캐시 동작을 모르면 \"분명 DB를 바꿨는데 화면이 안 바뀐다\" 또는 \"매 요청마다 외부 API를 호출해 느리다\" 같은 문제를 겪는다. 버전마다 기본값이 바뀌어 왔기 때문에 쓰는 버전의 기본 동작을 정확히 알아야 한다.",
    flow: [
      { title: "요청 메모이제이션", desc: "한 번의 렌더 안에서 같은 URL·옵션 fetch는 한 번만 실행(React)." },
      { title: "데이터 캐시", desc: "force-cache 또는 revalidate가 있으면 서버에 결과 저장(요청·배포 간 유지)." },
      { title: "재검증", desc: "시간 기반(revalidate: 60) 또는 온디맨드(revalidateTag)." },
      { title: "Full Route Cache", desc: "정적 라우트는 렌더 결과(HTML·RSC)까지 캐시." },
      { title: "Router Cache", desc: "브라우저 메모리에 방문한 세그먼트 보관." },
    ],
    flowNote: "Next.js 16의 Cache Components(cacheComponents 설정)를 켜면 함수·컴포넌트 단위로 \"use cache\"와 cacheLife, cacheTag로 캐시를 선언하는 방식으로 바뀐다.",
    concepts: [
      { term: "cache: \"no-store\"", desc: "항상 새로 요청(동적)." },
      { term: "cache: \"force-cache\"", desc: "데이터 캐시에 영구 저장(재검증 전까지)." },
      { term: "next.revalidate", desc: "N초 후 stale, 다음 요청 때 백그라운드 갱신." },
      { term: "next.tags + revalidateTag", desc: "태그 단위 온디맨드 무효화." },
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
      "Next.js 14까지는 fetch 기본이 캐시, 15부터는 기본이 캐시 안 함이다. 업그레이드 시 확인한다.",
      "데이터를 바꾸는 쪽(Server Action, 웹훅)에서 revalidateTag/Path를 호출하는 것을 잊지 않는다.",
      "개발 서버에서는 캐시 동작이 프로덕션과 다를 수 있어 next build && next start로 확인한다.",
    ],
    qa: [
      { q: "Next.js App Router의 캐시 계층을 설명해 주세요.", a: "한 렌더 안에서 같은 요청을 합치는 Request Memoization, 서버에 fetch 결과를 저장하는 Data Cache, 정적 라우트의 렌더 결과를 저장하는 Full Route Cache, 브라우저 메모리에 방문한 세그먼트를 보관하는 Router Cache가 있습니다. Data Cache는 revalidate 시간이나 revalidateTag·revalidatePath로 무효화합니다." },
    ],
    related: ["SSR·SSG·ISR", "Server Actions", "캐시 무효화"],
  },

  "미들웨어": {
    summary: "Next.js 미들웨어는 요청이 페이지나 API에 도달하기 전에 실행되어 리다이렉트, 리라이트, 헤더·쿠키 수정을 하는 코드다. Next.js 16에서 middleware.ts는 proxy.ts(함수 이름 proxy)로 이름이 바뀌었고 Node.js 런타임에서 실행된다.",
    level: "중급",
    tags: ["Next.js", "미들웨어", "인증"],
    updated: "2026-12-10",
    analogy: "건물 1층 안내 데스크다. 손님이 어느 층에 가든 먼저 데스크를 지나며, 출입증이 없으면 로그인 창구로 돌려보내고(redirect), 언어에 맞는 안내 층으로 보내고(rewrite), 방문증 스티커(헤더)를 붙여 준다.",
    why: "로그인 안 된 사용자를 보호 페이지에서 돌려보내기, 국가·언어별 경로 분기, A/B 테스트 쿠키 설정 같은 일을 페이지마다 반복하지 않고 한 곳에서 처리한다. 다만 모든 요청에 실행되므로 무거운 작업을 넣으면 사이트 전체가 느려진다.",
    flow: [
      { title: "요청 도착", desc: "matcher에 맞는 경로면 미들웨어(proxy) 실행." },
      { title: "검사", desc: "쿠키·헤더·경로를 읽는다(가벼운 확인만)." },
      { title: "분기", desc: "NextResponse.redirect / rewrite / next()." },
      { title: "헤더 수정", desc: "응답 헤더나 쿠키 설정." },
      { title: "라우트 실행", desc: "통과하면 페이지·API 렌더." },
    ],
    flowNote: "미들웨어의 인증 검사는 \"빠른 1차 필터\"일 뿐이다. 페이지·Server Action·API 안에서 세션을 다시 검증해야 한다(미들웨어 우회 취약점 사례가 있었다).",
    concepts: [
      { term: "matcher", desc: "실행할 경로 패턴. 정적 파일·이미지는 제외한다." },
      { term: "redirect", desc: "브라우저 URL이 바뀌는 이동(307/308)." },
      { term: "rewrite", desc: "URL은 그대로, 다른 경로의 내용을 보여 줌." },
      { term: "proxy.ts", desc: "Next.js 16에서 바뀐 미들웨어 파일 이름." },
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
      "matcher로 정적 리소스를 제외해 불필요한 실행을 줄인다.",
      "DB 조회 같은 무거운 작업은 넣지 않는다. 쿠키 존재·토큰 서명 확인 정도로.",
      "최종 권한 검사는 데이터에 접근하는 서버 코드에서 다시 한다.",
    ],
    qa: [
      { q: "Next.js 미들웨어에서 인증을 처리할 때 주의점은?", a: "미들웨어는 모든 요청 앞에서 빠르게 리다이렉트하는 1차 필터로만 쓰고, 실제 권한 검사는 서버 컴포넌트, Server Action, Route Handler에서 데이터에 접근할 때 다시 해야 합니다. 미들웨어만 믿으면 우회 시 보호가 무너지며, 무거운 작업을 넣으면 전체 요청이 느려집니다." },
    ],
    related: ["프론트엔드 인증 처리", "라우팅과 레이아웃", "Server Actions"],
  },
};
