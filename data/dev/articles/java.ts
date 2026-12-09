import type { Article } from "../types";
import { JAVA_BASICS_ARTICLES } from "./java-basics";
import { JAVA_INTERVIEW_ARTICLES } from "./java-interview";
import { JAVA_LANG_ARTICLES } from "./java-lang";
import { JAVA_OOP_ARTICLES } from "./java-oop";
import { JAVA_SYNTAX_ARTICLES } from "./java-syntax";
import { JAVA_COLLECTION_ARTICLES } from "./java-collections";
import { JAVA_JVM_ARTICLES } from "./java-jvm";
import { JAVA_CONCURRENCY_ARTICLES } from "./java-concurrency";
import { JAVA_SPRING_CORE_ARTICLES } from "./java-spring-core";
import { JAVA_SPRING_WEB_ARTICLES } from "./java-spring-web";
import { JAVA_DATA_ARTICLES } from "./java-data";
import { JAVA_TEST_ARTICLES } from "./java-test";
import { JAVA_VERSION_ARTICLES } from "./java-versions";

export const JAVA_ARTICLES: Record<string, Article> = {
  ...JAVA_BASICS_ARTICLES,
  ...JAVA_VERSION_ARTICLES,
  ...JAVA_INTERVIEW_ARTICLES,
  ...JAVA_LANG_ARTICLES,
  ...JAVA_OOP_ARTICLES,
  ...JAVA_SYNTAX_ARTICLES,
  ...JAVA_COLLECTION_ARTICLES,
  ...JAVA_JVM_ARTICLES,
  ...JAVA_CONCURRENCY_ARTICLES,
  ...JAVA_SPRING_CORE_ARTICLES,
  ...JAVA_SPRING_WEB_ARTICLES,
  ...JAVA_DATA_ARTICLES,
  ...JAVA_TEST_ARTICLES,
  "Heap과 Stack": {
    summary: "객체는 Heap에, 메서드 호출 정보와 지역 변수는 스레드마다 하나씩 있는 Stack에 저장된다.",
    level: "기초",
    tags: ["JVM", "메모리"],
    updated: "2026-12-09",
    analogy:
      "Stack은 책상, Heap은 창고다. 지금 하는 일에 필요한 메모는 책상 위에 쌓았다가 일이 끝나면 바로 치운다. 큰 물건(객체)은 창고에 두고, 책상에는 창고 위치(참조값)만 적어 둔다.",
    why: "메모리 누수, StackOverflowError, OutOfMemoryError의 원인을 읽으려면 값이 어디에 저장되고 언제 사라지는지 알아야 한다. GC가 무엇을 정리하는지도 이 구분에서 시작한다.",
    flow: [
      { title: "main 호출", desc: "main 프레임이 Stack에 쌓이고 count = 3이 그 안에 저장된다." },
      { title: "new User()", desc: "User 객체는 Heap에 만들어지고, 변수 user에는 주소만 담긴다." },
      { title: "greet(user)", desc: "greet 프레임이 위에 쌓이고, 같은 주소가 복사돼 u로 들어간다." },
      { title: "메서드 종료", desc: "프레임이 위에서부터 사라진다. 아무도 가리키지 않는 User는 GC가 회수한다." },
    ],
    flowNote:
      "Stack은 위에서부터 쌓이고 빠지는 구조(LIFO)라 정리가 즉시 끝난다. Heap은 모든 스레드가 함께 쓰는 공간이라 GC가 주기적으로 쓰지 않는 객체를 찾아 치운다.",
    concepts: [
      { term: "Stack", desc: "스레드마다 따로 생기는 영역. 메서드를 호출할 때마다 프레임이 쌓이고, 끝나면 바로 사라진다." },
      { term: "Heap", desc: "모든 스레드가 공유하는 영역. new로 만든 객체가 저장되고, 참조가 끊기면 GC가 회수한다." },
      { term: "참조 변수", desc: "지역 변수 자체는 Stack에 있고, 그 안에는 Heap 객체의 주소(참조값)가 들어 있다." },
    ],
    code: [
      {
        file: "MemoryDemo.java",
        lang: "Java 21",
        code: `public class MemoryDemo {
    public static void main(String[] args) {
        int count = 3;                  // Stack: 기본형 값 그대로
        User user = new User("윤규");    // Stack: 참조값 / Heap: User 객체
        greet(user);                    // greet 프레임이 Stack에 쌓임
    }                                   // main 종료 → 프레임 제거, User는 GC 대상

    static void greet(User u) {
        System.out.println(u.name());
    }
}

record User(String name) {}

// 실행 결과
// 윤규`,
      },
    ],
    points: [
      "재귀 호출이 깊어지면 Stack 프레임이 쌓여 StackOverflowError가 난다. 반복문이나 명시적 스택으로 바꾼다.",
      "컬렉션에 객체를 계속 담아 두면 참조가 살아 있어 GC가 회수하지 못한다. static 컬렉션과 캐시를 먼저 의심한다.",
      "Heap 크기는 -Xms, -Xmx로, 스레드 Stack 크기는 -Xss로 조절한다.",
    ],
    qa: [
      {
        q: "Java는 Call by Value인가요, Call by Reference인가요?",
        a: "항상 Call by Value입니다. 참조 변수를 넘기면 참조값이 복사되므로, 메서드 안에서 객체 내용은 바꿀 수 있지만 원래 변수가 다른 객체를 가리키게 할 수는 없습니다.",
      },
      {
        q: "String을 + 연산으로 반복해서 합치면 왜 느린가요?",
        a: "String은 불변이라 합칠 때마다 Heap에 새 객체가 생기고 이전 객체는 GC 대상이 됩니다. 반복문에서는 StringBuilder를 씁니다.",
      },
    ],
    related: ["JVM 전체 구조", "GC 기본 원리", "String과 StringBuilder"],
  },
};
