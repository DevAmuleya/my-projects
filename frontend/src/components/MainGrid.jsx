import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import Header from "./Header.jsx";
import AboutPanel from "./AboutPanel.jsx";
import { saveMessages } from "../services/storageService";
import { sendMessageToApi } from "../services/api";

export default function MainGrid({
  title,
  threadId,
  messages,
  setMessages,
  onNewChat,
  onFirstUserMessage,
}) {
  // --- always treat messages as array, and keep a local optimistic copy
  const toArr = (v) => (Array.isArray(v) ? v : []);
  const [localMessages, setLocalMessages] = useState(toArr(messages));
  useEffect(() => {
    // sync from parent when thread changes or parent updates
    setLocalMessages(toArr(messages));
  }, [messages, threadId]);

  const endRef = useRef(null);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  // single activity line (updates in place)
  const [activityLine, setActivityLine] = useState("");

  // measure composer for safe bottom padding
  const composerWrapRef = useRef(null);
  const [composerH, setComposerH] = useState(0);

  useLayoutEffect(() => {
    const el = composerWrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      for (const e of entries) setComposerH(Math.ceil(e.contentRect.height));
    });
    ro.observe(el);
    setComposerH(Math.ceil(el.getBoundingClientRect().height));
    return () => ro.disconnect();
  }, []);

  // autoscroll on any change
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [localMessages, loading, activityLine]);

  // textarea autosize (ChatGPT-like)
  const taRef = useRef(null);
  const MAX_PX = () => Math.round(window.innerHeight * 0.38);
  const autoSize = () => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.maxHeight = `${MAX_PX()}px`;
    ta.style.height = "auto";
    const next = Math.min(ta.scrollHeight, MAX_PX());
    ta.style.height = `${next}px`;
    ta.style.overflowY = ta.scrollHeight > MAX_PX() ? "auto" : "hidden";
  };
  useLayoutEffect(() => {
    autoSize();
    const onResize = () => autoSize();
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  useEffect(() => { autoSize(); }, [input]);

  // push to local UI immediately, and persist to parent state
  const pushMessage = (msg) => {
    setLocalMessages((prev) => {
      const next = [...prev, msg];
      // also tell parent so it saves to thread storage
      setMessages(next);
      // optional direct save for safety (keeps in sync with your existing storage service)
      try { saveMessages(threadId, next); } catch {}
      return next;
    });
  };

  const handleSendMessage = async (text) => {
    const value = (text ?? "").trim();
    if (!value || loading) return;

    // 1) show the user’s message instantly (no API)
    const userMsg = { id: Date.now(), who: "user", text: value };
    pushMessage(userMsg);

    // rename the thread with first user message if needed
    if (toArr(messages).length === 0 && onFirstUserMessage) {
      onFirstUserMessage(threadId, value);
    }

    // 2) kick off API with single live activity line
    setInput("");
    setLoading(true);
    setActivityLine("📝 Request received…");

    try {
      const res = await sendMessageToApi(value, {
        onActivity: (step) => setActivityLine(step), // updates in-place
      });

      // 3) final bot reply
      const botMsg = {
        id: Date.now() + 1,
        who: "bot",
        text: res?.message || "⚠️ No response from server",
      };
      pushMessage(botMsg);
    } catch (err) {
      const botErr = {
        id: Date.now() + 1,
        who: "bot",
        text: err?.userMessage || "❌ Failed to get a response. Please try again.",
      };
      pushMessage(botErr);
    } finally {
      setLoading(false);
      setActivityLine("");
    }
  };

  // keep clear of lifted composer (-translate-y-10 ≈ 40px)
  const EXTRA_GAP = 10;
  const liftPx = 40;
  const safeBottomPad = Math.max(composerH + liftPx + EXTRA_GAP, 24);

  return (
    <div className="grid grid-rows-[auto_1fr_auto] h-full min-h-0 min-w-0 overflow-hidden bg-gray-100">
      {/* Header */}
      <div className="row-start-1 row-end-2 sticky top-0 z-10">
        <Header title="CSOD" logoSrc="/assets/logo.jpg" onAboutClick={() => setShowAbout(true)} />
      </div>

      {/* Messages + single activity line */}
      <div
        className="
          row-start-2 row-end-3 min-h-0 overflow-y-auto p-4 space-y-4
          [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]
          [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full
          [&::-webkit-scrollbar-thumb]:bg-gray-300/70 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400/80
        "
        style={{ paddingBottom: safeBottomPad }}
      >
        <h2 className="sr-only">{title}</h2>

        {localMessages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-end gap-2 ${msg.who === "user" ? "justify-end" : "justify-start"}`}
          >
            {msg.who === "bot" && <img src="/assets/bot.svg" alt="Bot" className="w-8 h-8 rounded-full" />}
            <div
              className={`px-4 py-2 rounded-lg shadow text-sm max-w-[75%] break-words ${
                msg.who === "user" ? "bg-[#fa4516] text-white" : "bg-white text-gray-800"
              }`}
            >
              {msg.text}
            </div>
            {msg.who === "user" && <img src="/assets/user.svg" alt="User" className="w-8 h-8 rounded-full" />}
          </div>
        ))}

        {/* single live activity line */}
        {loading && activityLine && (
          <div className="flex items-start gap-2 text-sm text-gray-600">
            <img src="/assets/bot.svg" alt="Bot" className="w-5 h-5 mt-0.5 rounded-full opacity-80" />
            <div className="px-3 py-1.5 rounded-lg bg-white/70 border border-gray-200 italic">
              {activityLine}
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Composer */}
      <div
        ref={composerWrapRef}
        className="row-start-3 row-end-4 sticky bottom-0 z-10 p-3 -translate-y-10 bg-transparent"
      >
        <div className="mx-auto max-w-3xl flex gap-2 items-end">
          <textarea
            ref={taRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask questions about CVEs, vulnerabilities, and security ……"
            className="
              flex-1 rounded-xl border border-gray-200 bg-white px-3 py-2 outline-none
              focus:ring-2 focus:ring-[#fa4516]
              min-h-[44px] max-h-[38vh] overflow-y-hidden resize-none
              [scrollbar-width:thin] [scrollbar-color:#cbd5e1_transparent]
              [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:rounded-full
              [&::-webkit-scrollbar-thumb]:bg-gray-300/70 hover:[&::-webkit-scrollbar-thumb]:bg-gray-400/80
            "
            rows={1}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendMessage(input);
              }
            }}
          />
          <button
            onClick={() => handleSendMessage(input)}
            disabled={loading}
            className={`flex-none h-10 px-4 py-0 rounded-lg shadow text-sm transition
              ${loading ? "bg-gray-400 cursor-not-allowed" : "bg-[#fa4516] text-white hover:opacity-90"}`}
          >
            {loading ? "..." : "Send"}
          </button>
        </div>
      </div>

      {showAbout && <AboutPanel onClose={() => setShowAbout(false)} />}
    </div>
  );
}
