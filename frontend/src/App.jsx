// App.jsx
import React, { useEffect, useMemo, useState } from "react";
import Sidebar from "./components/Sidebar";
import MainGrid from "./components/MainGrid";
import LandingPage from "./components/LandingPage";
import {
  loadThreads,
  saveThread,
  deleteThread as deleteThreadPersist,
  renameThread as renameThreadPersist,
} from "./services/threadService";

export default function App() {
  // Always normalize to an array to avoid crashes
  const [threads, setThreads] = useState(() => {
    const init = loadThreads();
    return Array.isArray(init) ? init : [];
  });

  // Start on LandingPage by default (null means show LandingPage)
  const [activeId, setActiveId] = useState(null);
  const [collapsed, setCollapsed] = useState(false);

  // Force LandingPage on first mount / hard reload
  useEffect(() => {
    setActiveId(null);
    try { delete window.__ACTIVE_CHAT_ID__; } catch {}
  }, []);

  const activeThread = useMemo(
    () => threads.find((t) => String(t.id) === String(activeId)),
    [threads, activeId]
  );

  const handleNewChat = () => {
    const newThread = {
      id: Date.now(),
      title: "New Chat",
      messages: [],
      updatedAt: Date.now(),
    };

    // Use functional update so we always append to latest state
    setThreads((prev) => {
      const next = [newThread, ...prev];
      // persist just the new thread (your service handles merging)
      saveThread(newThread);
      return next;
    });

    setActiveId(newThread.id); // open the new chat explicitly
  };

  const handleSelect = (id) => setActiveId(id);

  const handleRename = (id, newTitle) => {
    setThreads((prev) => {
      const next = prev.map((t) =>
        t.id === id ? { ...t, title: newTitle, updatedAt: Date.now() } : t
      );
      renameThreadPersist(id, newTitle);
      return next;
    });
  };

  const handleDelete = (id) => {
    setThreads((prev) => {
      const next = prev.filter((t) => t.id !== id);
      deleteThreadPersist(id);
      return next;
    });
    if (String(activeId) === String(id)) setActiveId(null); // back to LandingPage
  };

  // Safe setter passed to MainGrid that also persists the active thread
  const setActiveThreadMessages = (msgs) => {
    setThreads((prev) => {
      const safeMsgs = Array.isArray(msgs) ? msgs : [];
      const next = prev.map((t) =>
        String(t.id) === String(activeId)
          ? { ...t, messages: safeMsgs, updatedAt: Date.now() }
          : t
      );
      // Persist the updated active thread using the updated snapshot
      const updatedActive = next.find((t) => String(t.id) === String(activeId));
      if (updatedActive) saveThread(updatedActive);
      return next;
    });
  };

  return (
    <div
      className={[
        "h-screen min-h-0 min-w-0 overflow-hidden",
        collapsed ? "grid grid-cols-[72px_1fr]" : "grid grid-cols-[280px_1fr]",
      ].join(" ")}
    >
      <Sidebar
        threads={threads}
        activeId={activeId}
        onSelect={handleSelect}
        onNewChat={handleNewChat}
        onRename={handleRename}
        onDelete={handleDelete}
        collapsed={collapsed}
        onToggle={() => setCollapsed((v) => !v)}
      />

      <main className="h-full min-h-0 min-w-0 overflow-hidden">
        {activeThread ? (
          <MainGrid
            title={activeThread.title}
            threadId={activeThread.id}
            messages={Array.isArray(activeThread.messages) ? activeThread.messages : []}
            setMessages={setActiveThreadMessages}
            onNewChat={handleNewChat}
            // Rename the thread to the user's first prompt (like ChatGPT)
            onFirstUserMessage={(id, text) => handleRename(id, text)}
          />
        ) : (
          <LandingPage onStartChat={handleNewChat} />
        )}
      </main>
    </div>
  );
}
