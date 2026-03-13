"use client";

import { useState, useEffect } from "react";

type Todo = {
  id: string;
  text: string;
  completed: boolean;
  createdAt: number;
};

const STORAGE_KEY = "todo-app-demo-items";

function loadTodos(): Todo[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTodos(todos: Todo[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

export default function Home() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [input, setInput] = useState("");
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setTodos(loadTodos());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (mounted) saveTodos(todos);
  }, [todos, mounted]);

  const addTodo = () => {
    const text = input.trim();
    if (!text) return;
    setTodos((prev) => [
      {
        id: crypto.randomUUID(),
        text,
        completed: false,
        createdAt: Date.now(),
      },
      ...prev,
    ]);
    setInput("");
  };

  const toggleTodo = (id: string) => {
    setTodos((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const deleteTodo = (id: string) => {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  };

  const clearCompleted = () => {
    setTodos((prev) => prev.filter((t) => !t.completed));
  };

  const filtered = todos.filter((t) => {
    if (filter === "active") return !t.completed;
    if (filter === "completed") return t.completed;
    return true;
  });

  const activeCount = todos.filter((t) => !t.completed).length;

  return (
    <div className="flex min-h-screen items-start justify-center bg-gradient-to-br from-indigo-50 to-blue-50 px-4 py-12 dark:from-zinc-950 dark:to-zinc-900">
      <main className="w-full max-w-lg">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-indigo-600 dark:text-indigo-400">
            Todo App
          </h1>
          <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
            <a
              href="https://zenn.dev/mii012345/books/vibe-coding-with-claude-code"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-indigo-500"
            >
              Claude Code実践ガイド
            </a>
            {" "}のバイブコーディングで作成
          </p>
        </div>

        {/* Input */}
        <div className="flex gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addTodo()}
            placeholder="タスクを入力..."
            className="flex-1 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-base shadow-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-200 dark:border-zinc-700 dark:bg-zinc-800 dark:text-white dark:focus:border-indigo-500 dark:focus:ring-indigo-800"
          />
          <button
            onClick={addTodo}
            className="rounded-lg bg-indigo-500 px-5 py-3 font-medium text-white shadow-sm transition hover:bg-indigo-600 active:scale-95"
          >
            追加
          </button>
        </div>

        {/* Filter */}
        <div className="mt-4 flex gap-1 rounded-lg bg-white p-1 shadow-sm dark:bg-zinc-800">
          {(["all", "active", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition ${
                filter === f
                  ? "bg-indigo-500 text-white shadow"
                  : "text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-700"
              }`}
            >
              {f === "all" ? "すべて" : f === "active" ? "未完了" : "完了済み"}
            </button>
          ))}
        </div>

        {/* Todo list */}
        <ul className="mt-4 space-y-2">
          {filtered.map((todo) => (
            <li
              key={todo.id}
              className="group flex items-center gap-3 rounded-lg bg-white px-4 py-3 shadow-sm transition hover:shadow dark:bg-zinc-800"
            >
              <button
                onClick={() => toggleTodo(todo.id)}
                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition ${
                  todo.completed
                    ? "border-indigo-500 bg-indigo-500 text-white"
                    : "border-zinc-300 hover:border-indigo-400 dark:border-zinc-600"
                }`}
              >
                {todo.completed && (
                  <svg
                    className="h-3 w-3"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={3}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                )}
              </button>
              <span
                className={`flex-1 text-base transition ${
                  todo.completed
                    ? "text-zinc-400 line-through dark:text-zinc-500"
                    : "text-zinc-800 dark:text-zinc-100"
                }`}
              >
                {todo.text}
              </span>
              <button
                onClick={() => deleteTodo(todo.id)}
                className="text-zinc-300 opacity-0 transition hover:text-red-400 group-hover:opacity-100 dark:text-zinc-600"
              >
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </li>
          ))}
        </ul>

        {/* Empty state */}
        {mounted && filtered.length === 0 && (
          <p className="mt-8 text-center text-sm text-zinc-400">
            {filter === "all"
              ? "タスクを追加してみましょう"
              : filter === "active"
                ? "未完了のタスクはありません"
                : "完了済みのタスクはありません"}
          </p>
        )}

        {/* Footer */}
        {todos.length > 0 && (
          <div className="mt-4 flex items-center justify-between rounded-lg bg-white px-4 py-2.5 text-sm text-zinc-500 shadow-sm dark:bg-zinc-800 dark:text-zinc-400">
            <span>{activeCount} 件の未完了タスク</span>
            {todos.some((t) => t.completed) && (
              <button
                onClick={clearCompleted}
                className="text-zinc-400 transition hover:text-red-400"
              >
                完了済みを削除
              </button>
            )}
          </div>
        )}

        {/* Book promo */}
        <div className="mt-10 rounded-lg border border-indigo-100 bg-indigo-50/50 p-5 text-center dark:border-indigo-900 dark:bg-indigo-950/30">
          <p className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
            このアプリはClaude Codeによるバイブコーディングで作成されました
          </p>
          <p className="mt-1 text-xs text-indigo-500 dark:text-indigo-400">
            作り方を学びたい方は書籍をご覧ください
          </p>
          <a
            href="https://zenn.dev/mii012345/books/vibe-coding-with-claude-code"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-block rounded-full bg-indigo-500 px-6 py-2 text-sm font-medium text-white shadow transition hover:bg-indigo-600 active:scale-95"
          >
            Claude Code実践ガイドを読む
          </a>
        </div>
      </main>
    </div>
  );
}
