import React, { useEffect, useMemo, useRef, useState } from "react";

export default function Sidebar({
  threads = [],
  activeId,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  collapsed,
  onToggle,
}) {
  const [q, setQ] = useState("");
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [tempTitle, setTempTitle] = useState("");
  const [confirm, setConfirm] = useState({ open: false, id: null, title: "" });

  const inputRef = useRef(null);
  const menuRef = useRef(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    const list = threads.slice().sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    if (!term) return list;
    return list.filter((t) => (t.title || "").toLowerCase().includes(term));
  }, [threads, q]);

  useEffect(() => {
    if (editingId && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editingId]);

  useEffect(() => {
    const clickAway = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpenId(null);
    };
    document.addEventListener("mousedown", clickAway);
    return () => document.removeEventListener("mousedown", clickAway);
  }, []);

  const beginRename = (thread) => {
    setMenuOpenId(null);
    setEditingId(thread.id);
    setTempTitle(thread.title || "Untitled");
  };
  const commitRename = (threadId) => {
    const next = (tempTitle || "").trim();
    setEditingId(null);
    if (!next) return;
    onRename?.(threadId, next);
  };
  const askDelete = (t) => {
    setMenuOpenId(null);
    setConfirm({ open: true, id: t.id, title: t.title || "Untitled" });
  };
  const performDelete = () => {
    if (confirm.id) onDelete?.(confirm.id);
    setConfirm({ open: false, id: null, title: "" });
  };
  const cancelDelete = () => setConfirm({ open: false, id: null, title: "" });
  const handleItemClick = (id) => {
    if (editingId) return;
    onSelect?.(id);
  };

  /* ============ COLLAPSED ============ */
  if (collapsed) {
    return (
      <>
        <aside className="bg-white border-r border-gray-200 h-full min-h-0 flex flex-col overflow-hidden">
          {/* top fixed */}
          <div className="shrink-0 sticky top-0 z-20 bg-white border-b border-gray-200">
            <div className="flex items-center justify-center py-3">
              <div className="relative w-10 h-10 group">
                <img
                  src="/assets/logo.jpg"
                  alt="company"
                  className="absolute inset-0 m-auto w-10 h-10 transition-opacity duration-150 group-hover:opacity-0"
                />
                <button
                  type="button"
                  onClick={onToggle}
                  className="absolute inset-0 inline-flex items-center justify-center
                            opacity-0 group-hover:opacity-100 transition-opacity duration-150
                            p-2 rounded-xl border border-gray-200 bg-gray-100 hover:bg-gray-200"
                >
                  <img src="/assets/hamburger.svg" alt="menu" className="w-5 h-5" />
                </button>
                
                {/* === NEW: "Open sidebar" Tooltip/Button Label === */}
                <span
                  className="absolute left-1/2 top-[calc(100%+8px)] -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none"
                >
                  Open sidebar
                </span>
                {/* ================================================= */}
              </div>
            </div>
          </div>

          {/* middle scroll area (kept empty in collapsed mode) */}
          <div className="flex-1 min-h-0 overflow-y-auto" />

          {/* bottom fixed */}
          <div className="shrink-0 border-t py-5 text-[11px] text-gray-500 text-center">
            SVA v1.0
          </div>
        </aside>

        {/* confirm modal */}
        {confirm.open && (
          <div className="fixed inset-0 z-[100]">
            <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={cancelDelete} />
            <div className="absolute left-1/2 top-8 -translate-x-1/2">
              <div className="mx-4 w-[min(92vw,520px)] rounded-2xl border border-gray-200 bg-white shadow-xl">
                <div className="px-4 py-3">
                  <div className="text-sm font-medium">Delete this chat?</div>
                  <div className="mt-1 text-xs text-gray-500 truncate">{confirm.title}</div>
                </div>
                <div className="flex justify-end gap-2 border-t border-gray-100 px-4 py-3">
                  <button onClick={cancelDelete} className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100">Cancel</button>
                  <button onClick={performDelete} className="px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700">Delete</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  /* ============ EXPANDED ============ */
  return (
    <>
      <aside className="bg-white border-r border-gray-200 h-full min-h-0 grid grid-rows-[64px_1fr_56px] overflow-hidden">
        {/* top (fixed) */}
        <div className="shrink-0 sticky top-0 z-20 bg-white border-b border-gray-200 flex items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <img src="/assets/logo.jpg" alt="company" className="h-10 w-10 shrink-0 rounded-full" />
            <span className="text-[#fa4516] font-semibold leading-none tracking-wide">CSOD</span>
          </div>
          
          <div className="relative w-10 h-10 group">
            <img src="/assets/hamburger.svg" alt="" role="presentation"
                 className="absolute inset-0 m-auto w-5 h-5 opacity-100 group-hover:opacity-0 transition-opacity duration-150 pointer-events-none" />
            <button
              type="button"
              onClick={onToggle}
              className="absolute inset-0 inline-flex items-center justify-center
                         opacity-0 group-hover:opacity-100 transition-opacity duration-150
                         p-2 rounded-xl border border-gray-200 bg-gray-100 hover:bg-gray-200 shadow-sm"
            >
              <img src="/assets/hamburger.svg" alt="" role="presentation" className="w-5 h-5" />
            </button>
            <span className="absolute left-1/2 top-[calc(100%+8px)] -translate-x-1/2 bg-gray-900 text-white text-xs px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 pointer-events-none">
              Close sidebar
            </span>
          </div>
        </div>

        {/* middle (scrollable) */}
        <div className="min-h-0 overflow-y-auto px-4 py-3 space-y-3">
          <button
            onClick={onNewChat}
            className="w-full rounded-xl bg-[#fa4516] text-white font-semibold px-3 py-2 hover:opacity-90"
          >
            + New Chat
          </button>

          <div className="flex items-center gap-2 rounded-xl bg-gray-100 px-3 py-2">
            <img src="/assets/search.svg" className="w-5 h-5" alt="search" />
            <input
              className="flex-1 bg-transparent outline-none text-sm"
              placeholder="Search chats..."
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            {filtered.map((t, idx) => {
              const active = String(t.id) === String(activeId);
              const isEditing = editingId === t.id;
              const menuBelow = idx < 2; // open menu down for the first two items

              return (
                <div
                  key={t.id}
                  className={`relative grid grid-cols-[1fr_auto] items-center gap-2 px-3 py-2 rounded-xl cursor-pointer ${active ? "bg-indigo-50" : "hover:bg-gray-100"}`}
                  onClick={() => handleItemClick(t.id)}
                >
                  {isEditing ? (
                    <input
                      ref={inputRef}
                      className="w-full rounded-md border border-gray-200 px-2 py-1 text-sm outline-none"
                      value={tempTitle}
                      onChange={(e) => setTempTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") commitRename(t.id);
                        if (e.key === "Escape") setEditingId(null);
                      }}
                      onBlur={() => commitRename(t.id)}
                    />
                  ) : (
                    <span className="truncate">{t.title || "Untitled"}</span>
                  )}

                  <div className="relative" onClick={(e) => e.stopPropagation()}>
                    <button
                      className="inline-flex items-center justify-center w-8 h-8 p-1 rounded-lg hover:bg-gray-100"
                      aria-label="chat options"
                      onClick={() => setMenuOpenId((id) => (id === t.id ? null : t.id))}
                    >
                      ⋯
                    </button>

                    {menuOpenId === t.id && (
                      <div
                        ref={menuRef}
                        className={[
                          "absolute right-0 z-20 bg-white border border-gray-200 rounded-xl shadow-lg p-1",
                          menuBelow ? "top-[calc(100%+8px)] origin-top" : "bottom-[calc(100%+8px)] origin-bottom",
                        ].join(" ")}
                      >
                        <button className="block w-full text-left px-3 py-2 rounded-md hover:bg-gray-100" onClick={() => beginRename(t)}>Rename</button>
                        <button className="block w-full text-left px-3 py-2 rounded-md hover:bg-gray-100 text-red-600" onClick={() => askDelete(t)}>Delete</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* bottom (fixed) */}
        <div className="shrink-0 border-t p-2 text-[11px] text-gray-500 text-center">
          Security Vulnerability Assistant v1.0 · Cornerstone OnDemand
        </div>
      </aside>

      {/* confirm modal */}
      {confirm.open && (
        <div className="fixed inset-0 z-[100]">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-[2px]" onClick={cancelDelete} />
          <div className="absolute left-1/2 top-8 -translate-x-1/2">
            <div className="mx-4 w-[min(92vw,520px)] rounded-2xl border border-gray-200 bg-white shadow-xl">
              <div className="px-4 py-3">
                <div className="text-sm font-medium">Delete this chat?</div>
                <div className="mt-1 text-xs text-gray-500 truncate">{confirm.title}</div>
              </div>
              <div className="flex justify-end gap-2 border-t border-gray-100 px-4 py-3">
                <button onClick={cancelDelete} className="px-3 py-1.5 rounded-lg border border-gray-200 bg-white hover:bg-gray-100">Cancel</button>
                <button onClick={performDelete} className="px-3 py-1.5 rounded-lg bg-red-600 text-white hover:bg-red-700">Delete</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
